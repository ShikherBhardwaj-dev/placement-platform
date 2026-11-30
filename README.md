# Placement Management & Preparation Platform

A full-stack campus placement portal. Students browse placement drives, check eligibility, apply, and practise with timed tests. Admins manage companies, drives, applicants, and the question bank.

Built as a microservices system: React frontend, an Nginx API gateway, four Node/Express services (each with its own MongoDB database), and Redis for rate limiting, caching, token revocation, and test timing. Everything runs with Docker Compose.

---

## Features

**Students**
- Register and log in (JWT), manage a profile (branch, CGPA, backlogs, skills, resume PDF)
- Browse open drives with an eligibility hint on each card, then apply (server-side eligibility, deadline, and duplicate checks)
- Track application status (Applied, Shortlisted, Interview, Selected, Rejected)
- Take timed practice tests with server-side scoring and per-question explanations after submission
- See topic-wise accuracy and overall progress

**Admins**
- Manage companies and drives (with eligibility criteria)
- Review applications and move candidates through the pipeline
- Manage the question bank and create tests
- Dashboard with application funnel and drive statistics

**Platform**
- Light and dark theme
- Redis-backed login rate limiting, logout token revocation, drives-list caching, and a server-enforced test timer (all fail open if Redis is down)

---

## Architecture

```mermaid
flowchart LR
  Browser["Browser<br/>React (Vite build)<br/>:3000"] --> GW["Nginx gateway<br/>:4000"]
  GW --> AUTH["auth-service :4001<br/>auth_db"]
  GW --> USER["user-service :4002<br/>user_db"]
  GW --> PLACE["placement-service :4003<br/>placement_db"]
  GW --> PREP["prep-service :4004<br/>prep_db"]
  PLACE -- "REST: profile for eligibility" --> USER
  AUTH & USER & PLACE & PREP --> REDIS[("Redis")]
  AUTH & USER & PLACE & PREP --> MONGO[("MongoDB<br/>one DB per service")]
```

| Component | Port | Responsibility |
|---|---|---|
| frontend (Nginx serving the React build) | 3000 | UI. Talks only to the gateway |
| gateway (Nginx) | 4000 | Single API entry point, routes `/api/*` to services, blocks `/api/users/internal` |
| auth-service | 4001 | Register, login, JWT, logout (token revocation), roles |
| user-service | 4002 | Student profiles and resume upload |
| placement-service | 4003 | Companies, drives, eligibility, applications |
| prep-service | 4004 | Question bank, tests, attempts, progress |
| MongoDB | 27017 | One container, a separate database per service |
| Redis | 6379 | Rate limiting, cache, token blacklist, test sessions |

Design rules (full detail in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)):
1. Each service owns its database and never reads another service's collections.
2. Services talk to each other only through REST.
3. The frontend only calls the gateway.
4. All services share one `JWT_SECRET`, so each can verify tokens itself.
5. Services publish no ports. Only the gateway (4000) and frontend (3000) are reachable from the host. (MongoDB's 27017 is also published for development tools.)

---

## Tech stack

- **Frontend:** React, Vite, Tailwind CSS v4, React Router, Axios, Recharts, lucide-react, sonner
- **Backend:** Node.js 22, Express, Mongoose, jsonwebtoken
- **Data:** MongoDB 7, Redis 7
- **Infra:** Docker Compose, Nginx

---

## Quick start

Requirements: Docker Desktop and Node.js 22 (Node is only needed for the seed script and the dev server).

```bash
# 1. Each service needs a .env file (see "Environment variables" below)

# 2. Build and start everything
docker compose up -d --build

# 3. Seed demo data (through the API; the stack must be running)
node scripts/seed.mjs
```

Open:
- App: http://localhost:3000
- API (through the gateway): http://localhost:4000/api

> **Never run `docker compose down -v`.** The `-v` flag deletes the `mongo_data` volume and with it all your data. Use plain `docker compose down` to stop the stack.

> **After rebuilding a service, run `docker compose restart gateway`.** Nginx resolves service addresses once at startup, so a recreated container can leave the gateway pointing at an old IP and returning 502.

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Student | t@t.com | 123456 |
| Admin | admin@t.com | 123456 |
| Demo students (from the seed) | aarav@demo.com, meera@demo.com, ... | Demo@123 |

Registration always creates a student. To promote a user to admin, update the role in the database, for example:

```bash
docker compose exec mongo mongosh auth_db --eval 'db.users.updateOne({ email: "someone@example.com" }, { $set: { role: "admin" } })'
```

(Adjust the collection name if yours differs.)

### Frontend development

For UI work use the Vite dev server, which proxies `/api` to the gateway:

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

The stack must be running (`docker compose up -d`) so the proxy has a gateway to talk to. Rebuild the container image with `docker compose up -d --build frontend` when you want port 3000 to reflect UI changes.

---

## Environment variables

Each service reads its own `.env` (loaded by Docker Compose via `env_file`). Compose overrides `MONGO_URI`, `REDIS_URL`, and `USER_SERVICE_URL` for the container network.

| Variable | Used by | Notes |
|---|---|---|
| `PORT` | all services | 4001, 4002, 4003, 4004 |
| `MONGO_URI` | all services | Own database (`auth_db`, `user_db`, `placement_db`, `prep_db`) |
| `JWT_SECRET` | all services | Must be identical everywhere |
| `INTERNAL_API_KEY` | user, placement | Shared secret for service-to-service calls |
| `USER_SERVICE_URL` | placement-service | e.g. `http://user-service:4002` |
| `REDIS_URL` | all services | `redis://redis:6379` |
| `TEST_SUBMIT_GRACE_SECONDS` | prep-service | Optional, default 10 |

---

## Redis features

All four features degrade gracefully: if Redis is unreachable the error is logged and the request is served normally, just without that feature.

| Feature | Where | How it works |
|---|---|---|
| Login rate limiting | auth-service | Failed logins counted per IP + email (hashed key `login:failed:*`). The 6th attempt within 15 minutes returns `429` with `Retry-After`. A successful login clears the counter |
| Logout / token revocation | all services | JWTs carry a unique `jti`. `POST /api/auth/logout` stores `blacklist:<jti>` until the token's expiry. Every service rejects blacklisted tokens with `401 Token has been revoked` |
| Drives list cache | placement-service | Final `GET /api/drives` response cached 60 s. Key includes a version number, the normalized query, and the role. Any drive or company write increments `drives:version`, invalidating all cached pages at once. Response header `X-Cache: HIT \| MISS` |
| Server-side test timer | prep-service | `POST /api/tests/:id/start` records the deadline in `testsession:<userId>:<testId>`. Refreshing resumes the same deadline. `submit` is rejected with `403` if there is no session or time has run out (10 s grace) |

---

## API

Full contract in [docs/API.md](docs/API.md). All responses use `{ success, data | message }`; paginated lists return `data: { items, page, limit, total }`.

Main groups: `/api/auth`, `/api/users`, `/api/companies`, `/api/drives`, `/api/applications`, `/api/questions`, `/api/tests`, `/api/progress`.

---

## Project structure

```
placement-platform/
├── docker-compose.yml
├── gateway/                 # Nginx config (nginx.conf, proxy_params.conf)
├── frontend/                # React app (src/pages, src/components, src/context)
├── services/
│   ├── auth-service/
│   ├── user-service/
│   ├── placement-service/
│   └── prep-service/        # each: server.js, Dockerfile, src/{config,controllers,middleware,models,routes,utils}
├── scripts/seed.mjs         # demo data through the API
└── docs/                    # ARCHITECTURE.md, API.md
```

---

## Known limitations and future work

- **Gateway DNS:** Nginx looks up replica addresses only at startup or reload, so after rebuilding a service or changing the number of replicas run `docker compose exec gateway nginx -s reload`. A fix is Docker's resolver (`resolver 127.0.0.11`) with variable-based `proxy_pass`
- **Redis persistence is off** (`--save "" --appendonly no`). Restarting Redis clears rate-limit counters, the cache, the token blacklist (revoked tokens become valid again until they expire), and in-flight test sessions. Enabling AOF persistence would fix this
- **JWT in localStorage** is simple but exposed to XSS. Production hardening would use httpOnly cookies and refresh tokens
- **No HTTPS** in the local setup. A real deployment would terminate TLS at the gateway
- **Automated tests** are not part of the project yet (behaviour was verified manually and with scripted API checks)
- Planned: notification service (email on new drive, deadline reminders), aggregated admin stats endpoint
