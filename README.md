# LMS Portal Frontend

Enterprise-grade Phase 1 frontend for a multi-institute LMS platform, built with Next.js App Router and integrated against real backend APIs.

## Phase 1 scope

- Authentication for `SUPER_ADMIN` and `INSTITUTE_ADMIN`
- Super admin dashboard
- Institute listing, search, pagination, detail view, and status activation/deactivation
- Institute creation
- Institute admin creation
- Institute admin dashboard
- Institute admin profile management
- Role-based route protection with session-aware redirects

## Tech stack

- Next.js 16 with App Router
- TypeScript
- Tailwind CSS v4
- React Hook Form
- Zod
- Axios
- TanStack Query
- Zustand
- Sonner toasts
- ESLint + Prettier

## Environment

Create a local env file from the example below.

```bash
cp .env.example .env.local
```

Required variables:

```env
NEXT_PUBLIC_APP_NAME=LMS Portal
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
```

## Getting started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run typecheck
npm run format
npm run format:check
```

## Authentication and authorization

- Login is handled through `POST /api/v1/auth/login`.
- Session restoration is validated with `GET /api/v1/auth/me`.
- JWT access tokens are attached through a centralized Axios interceptor.
- `401` responses clear the session and redirect the user to `/login`.
- Middleware and client-side guards both enforce role-scoped access.

Role routing:

- `SUPER_ADMIN` -> `/super-admin/dashboard`
- `INSTITUTE_ADMIN` -> `/institute-admin/dashboard`

## API integration

The frontend is wired for real backend integration only. No mock API layer is used as the primary data source.

Centralized runtime pieces:

- Axios client: [src/lib/api/client.ts](/Users/mounishpv/Desktop/LMS-Frontend/src/lib/api/client.ts)
- Error normalization: [src/lib/api/error.ts](/Users/mounishpv/Desktop/LMS-Frontend/src/lib/api/error.ts)
- Auth storage and cookie sync: [src/lib/auth/storage.ts](/Users/mounishpv/Desktop/LMS-Frontend/src/lib/auth/storage.ts)
- Auth store: [src/store/auth-store.ts](/Users/mounishpv/Desktop/LMS-Frontend/src/store/auth-store.ts)

## Project structure

```text
src/
  app/
    login/
    super-admin/
    institute-admin/
  components/
    layout/
    shared/
    ui/
  features/
    auth/
    super-admin/
    institute-admin/
  hooks/
  lib/
    api/
    auth/
    constants/
    utils/
  store/
  types/
```

## Key feature modules

- Auth: login, session bootstrap, auth guards
- Super Admin:
  - dashboard summary
  - institute list and filters
  - institute detail and status control
  - create institute
  - create institute admin
- Institute Admin:
  - dashboard
  - editable profile

## Notes for backend integration

- All requests target `${NEXT_PUBLIC_API_BASE_URL}/api/v1/...`
- Form validation surfaces backend field errors inline when the API returns an `errors` object
- Server state is managed with TanStack Query and invalidated after successful mutations
- The type system is ready for future `TEACHER` and `STUDENT` roles, but their flows are intentionally not implemented in Phase 1

## Verification

The project has been verified with:

```bash
npm run lint
npm run typecheck
npm run build
```
