# LMS Control Center

Production frontend for a secure multi-institute LMS. The app supports role-based workspaces for super admins, institute admins, teachers, and students across institute operations, courses, batches, content, live classes, recordings, and assessments.

## Setup

1. Copy `.env.example` to `.env.local`.
2. Set `NEXT_PUBLIC_API_BASE_URL` to your backend origin.
3. Use `http://localhost:8080` for local development, not `http://localhost:8080/api`.
4. Restart `npm run dev` after changing env values.

## Notes

- Role-based protected routes are handled in [`src/proxy.ts`](/Users/mounishpv/Desktop/LMS-Frontend/src/proxy.ts).
- Auth state is stored in [`src/store/auth-store.ts`](/Users/mounishpv/Desktop/LMS-Frontend/src/store/auth-store.ts).
- API paths are centralized in [`src/lib/api/endpoints.ts`](/Users/mounishpv/Desktop/LMS-Frontend/src/lib/api/endpoints.ts) in case your backend route names differ from the defaults used here.
