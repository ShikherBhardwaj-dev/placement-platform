# Placement Platform – UI rules (always follow)

## Hard limits
- NEVER edit: frontend/src/api.js, frontend/src/context/AuthContext.jsx,
  frontend/src/components/ProtectedRoute.jsx, frontend/src/components/ui.jsx,
  or any hooks/effects/logic in frontend/src/pages/TakeTest.jsx.
- NEVER edit anything outside frontend/ (no services/, gateway/, scripts/, docker files).
- Do NOT add npm packages. Available: react, react-router, tailwindcss v4,
  lucide-react, recharts, sonner.
- Do NOT run docker commands. Never run `docker compose down -v`.
- Do NOT change API calls, request/response shapes, routes, or state logic.
  This is a visual task: className, markup structure, and new presentational components only.

## Design system
- Use components from src/components/ui.jsx: Button, Card, StatCard, Badge,
  StatusBadge, Field, Input, Select, Textarea, Alert, EmptyState, Skeleton,
  PageHeader, Modal. Do not re-implement them. If a visual needs something
  ui.jsx lacks, create a NEW file in src/components/ (e.g. extras.jsx).
- Theme tokens live in src/index.css. Use the existing theme colours and
  Tailwind v4 utilities. New tokens may be ADDED to index.css, not renamed.
- Icons: lucide-react only. Toasts: sonner. Charts: recharts.
- Spacing: 4/8 scale (gap-2, gap-4, gap-6, p-4, p-6). Rounded-xl for cards.
- Every interactive element gets `transition` + a hover state.
- Support loading (Skeleton), empty (EmptyState) and error (Alert) states.

## Working style
- Make small, scoped changes. Touch only the files named in the task.
- When finished, list every file changed and confirm no protected file was touched.
- Verify with `npm run dev` (localhost:5173) and `npm run build` in frontend/.