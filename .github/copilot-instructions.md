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
Frontend design system (follow strictly):
- Always import UI building blocks from src/components/ui.jsx (Button, Card, StatCard,
  Badge, StatusBadge, Field, Input, Select, Textarea, Alert, EmptyState, Skeleton,
  PageHeader, Modal). Do not hand-roll buttons, inputs, badges or modals.
- Icons: lucide-react only. Charts: recharts only. Toasts: sonner (toast.success / toast.error).
- Colors: slate neutrals, brand-* accent (never raw indigo/blue for primary actions).
  Status colors: green = success/selected, amber = warning/shortlisted, red = error/rejected,
  blue = applied, purple = interview.
- Layout: content container "mx-auto max-w-6xl px-4 sm:px-6", vertical rhythm "space-y-6",
  every page starts with <PageHeader>. Cards are rounded-xl with a light border.
- Tables: inside a Card with overflow-x-auto; thead "bg-slate-50 text-xs uppercase
  tracking-wide text-slate-500"; rows "hover:bg-slate-50"; cells "px-4 py-3 text-sm".
- Loading = Skeleton placeholders, not the word "Loading". Empty lists = EmptyState.
- Icon-only buttons need aria-label. Every input needs a Field label. Never use color alone
  to convey meaning. Everything must work at 375px width.
- Presentation changes only: never change API calls, state logic, validation rules, routes
  or response handling unless the prompt says so.