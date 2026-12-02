# MedTrack

Add your medicines, set a schedule for taking them, and check off each dose every day.

Built with the Next.js App Router, Neon Postgres and Neon Auth (email/password).

## Environment variables (server-only)

- `DATABASE_URL` – Neon Postgres connection string
- `NEON_AUTH_BASE_URL` – Neon Auth base URL
- `NEON_AUTH_COOKIE_SECRET` – secret (32+ chars) for signing session cookies

## Database

App-owned SQL migrations live in `migrations/` and are applied by `npm run migrate`
(also run automatically by `npm run build` when `DATABASE_URL` is set). The managed
`neon_auth` schema is never modified.

## Development

```bash
npm install
npm run dev
```
