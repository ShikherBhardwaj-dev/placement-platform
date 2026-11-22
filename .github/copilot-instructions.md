# Placement Platform – Project Rules
Stack: React (Vite), Node.js + Express, MongoDB (Mongoose), Redis, Docker Compose, Nginx gateway.
Architecture: microservices in /services (auth, user, placement, prep). Each has its own MongoDB database.
Services never access another service's DB; they call its REST API.
Conventions: CommonJS, async/await, try/catch, input validation,
JSON responses as { success, message, data }. Folder layout per service:
src/{config,controllers,routes,models,middleware}, app.js, server.js.
Auth: JWT in the Authorization: Bearer header, payload { id, role }, roles: student | admin.
Always follow docs/ARCHITECTURE.md and docs/API.md. Do not invent endpoints or change the contract; if a change is needed, say so and update the docs.
Frontend: React (Vite) + react-router-dom + axios + Tailwind in /frontend. Always use the existing src/api.js axios instance (baseURL /api) and useAuth() from src/context/AuthContext.jsx. Never call fetch or axios directly. Follow docs/API.md.