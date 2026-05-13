# Flowboard Kanban

A complete learning-friendly Kanban app built with Next.js, Zustand, TanStack Query, Supabase Auth, Supabase Postgres, and dnd-kit.

## What you built

- Home page with register/login entry points.
- Supabase email/password authentication.
- Dashboard where each user creates private boards.
- Board page with TODO, IN PROGRESS, and DONE columns.
- Drag and drop task movement between columns.
- Admin panel for app-wide user, board, and task visibility.

## Setup

1. Create a Supabase project.
2. Open the Supabase SQL editor and run `supabase/schema.sql`.
3. Copy `.env.local.example` to `.env.local`.
4. Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. Install dependencies and run the app:

```bash
npm install
npm run dev
```

For local learning, disable email confirmation in Supabase Auth settings so registration immediately creates a usable session.

To make your first user an admin, sign up once and run this in Supabase SQL:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```
