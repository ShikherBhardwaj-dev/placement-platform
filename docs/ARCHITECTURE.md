# Placement Platform – Architecture

## Overview
Microservices backend (Node.js + Express + MongoDB), React (Vite) frontend,
Nginx API gateway, Redis for cache/rate-limit/token blacklist, all run via Docker Compose.

## Services and ports
| Service | Port | Database | Responsibility |
|---|---|---|---|
| gateway (Nginx) | 4000 | – | Single entry point, routes /api/* to services |
| auth-service | 4001 | auth_db | Register, login, JWT, roles |
| user-service | 4002 | user_db | Student profiles (branch, CGPA, skills, resume) |
| placement-service | 4003 | placement_db | Companies, drives, eligibility, applications |
| prep-service | 4004 | prep_db | Question bank, tests, attempts, progress |
frontend (Nginx, built React) | 3000 | – | React UI, talks only to the gateway (Vite dev server on 5173 for development)
| mongo | 27017 | – | One MongoDB container, separate DB per service |
| redis | 6379 | – | Cache, rate limiting, token blacklist |

## Rules
1. Each service owns its database. A service NEVER reads another service's collections.
2. Services talk to each other only through REST calls.
3. The frontend only calls the gateway (http://localhost:4000), never a service directly.
4. All services share the same JWT_SECRET, so any service can verify a token itself.
5. Roles: `student` | `admin`. Registration always creates a student. Admins are created by editing the DB or a seed script.
6. Users are referenced across services by `userId` (the auth-service user _id as a string). No cross-service joins.

## Auth
- Header: `Authorization: Bearer <jwt>`
- JWT payload: `{ id, role, jti, exp }`, expires in 1 day; each token has a unique `jti`.
- `POST /api/auth/logout` blacklists the authenticated token's `jti` in Redis until its `exp`.
- Every service's `verifyToken` middleware checks `blacklist:<jti>` in Redis and rejects revoked tokens with 401. If Redis is unavailable, the check fails open and logs the error.

## Service-to-service calls
- placement-service → user-service: when a student applies, forward the student's own
  JWT and call `GET /api/users/me` to get CGPA, branch, backlogs, skills for the eligibility check.
- Admin views of applicants: placement-service calls `GET /api/users/internal/:id`
  with header `x-internal-key: <INTERNAL_API_KEY>` (env var shared by services; route not exposed through the gateway).

## Gateway routing
| Path prefix | Goes to |
|---|---|
| /api/auth | auth-service:4001 |
| /api/users | user-service:4002 |
| /api/companies, /api/drives, /api/applications | placement-service:4003 |
| /api/questions, /api/tests, /api/progress | prep-service:4004 |

The gateway also load-balances. Auth, placement and prep services run as two replicas each
(`deploy.replicas: 2` in docker-compose.yml). Nginx spreads requests across the replicas
(round robin) and skips a replica that stops responding. Replicas share state through Redis
(cache, rate-limit counters, token blacklist, test sessions) and MongoDB, so any replica can
serve any request. The `X-Upstream` response header shows which replica answered.

Block `/api/users/internal` at the gateway.

## Standard response format
Success: `{ "success": true, "data": ... }`
Error: `{ "success": false, "message": "..." }`
Status codes: 200, 201, 400 validation, 401 no/invalid token, 403 wrong role, 404, 409 duplicate, 500.

## Folder layout per service
```
service-name/
  server.js
  .env
  Dockerfile
  package.json
  src/
    app.js
    config/db.js
    controllers/
    middleware/
    models/
    routes/
```
Each service exposes `GET /health`.

## Env vars (each service's .env)
PORT, MONGO_URI (own database), JWT_SECRET (same everywhere), INTERNAL_API_KEY (same everywhere),
USER_SERVICE_URL (placement-service only), REDIS_URL (auth, user, placement, prep services).

## Redis usage
- Rate-limit login attempts per IP and email (auth-service; 5 failed attempts per 15 minutes)
- Cache the final `GET /api/drives` list response in placement-service for 60 seconds.
  Keys include the `drives:version` value (missing means `0`) and a SHA-256 hash of
  the normalized query and user role. Drive and company create/update/delete writes
  increment `drives:version` after success to invalidate all cached list pages.
  Redis errors are logged and caching fails open to MongoDB. Drive details,
  eligibility responses, and company lists are not cached. The drive list contains
  no application-derived data, so applying to a drive does not invalidate this cache.
- Blacklist JWTs on logout until their expiration (all services check the blacklist)
- Track prep-service test sessions with `testsession:<userId>:<testId>` in Redis.
  The TTL is the test duration in seconds + the submission grace period (10 seconds
  by default, configurable with `TEST_SUBMIT_GRACE_SECONDS`) + 300 seconds.
  Timer enforcement fails open when Redis is unavailable; submissions are accepted
  without enforcement and the start response reports `enforced: false`.

## Build status
- [x] auth-service
- [x] user-service
- [x] gateway
- [x] placement-service
- [x] prep-service
- [x] frontend
- [x] Redis
- [x] Dockerize all services