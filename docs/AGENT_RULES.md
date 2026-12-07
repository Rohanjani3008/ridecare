RideCare = multi-tenant SaaS for local 2-wheeler garages (India, INR, IST).
Roles: PLATFORM_ADMIN, GARAGE_OWNER, STAFF, CLIENT.
Stack: React+Vite+Tailwind (frontend/), Node+Express+TypeScript+PostgreSQL+Prisma (backend/), Redis+BullMQ (jobs), Socket.IO (realtime), Razorpay (payments), zod (validation).
Rules:
1. Every garage-owned table has garage_id. Every owner/staff query MUST be scoped by the caller's garage_id from the auth token; client routes carry the garage slug in the path and the server verifies membership via client_garage_links. Never trust garage_id from the request body.
2. Never log or commit secrets. All config via .env; keep .env.example updated.
3. Validate all inputs with zod. Return errors as { error: { code, message } }.
4. Passwords: argon2 or bcrypt. Never store plaintext.
5. Work only on the task given. Do not refactor unrelated files.
6. Before coding: show a plan and list files you'll touch. After coding: list what to run to verify, and stop.
7. Money is stored as integer paise. Dates stored UTC, shown in IST.
8. Update docs/API_CONTRACT.md whenever an endpoint changes.
