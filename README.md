# Job Memory (Next.js + MongoDB)

Needs Node.js 20+ and MongoDB (local, or a free MongoDB Atlas cluster).

1. Set `MONGODB_URI` and `JWT_SECRET` (32+ characters) in `.env.local`.
   With Atlas, put the database name in the URI: `...mongodb.net/jobmemory`.
2. Set `ADMIN_PASSWORD` in `.env.local` to enable the minimal `/admin` user count page.
3. To use AI job extraction, add `GEMINI_API_KEY` to `.env.local`. Optionally set
   `GEMINI_MODEL`; the default is `gemini-3.5-flash-lite`. Keep the key server-side.
4. `npm install`
5. `npm run dev`, then open http://localhost:3000

Each account has a separate user ID. Application queries and uploaded-file queries
are scoped to that ID, and an application can only attach files owned by the same
account. There is no hard-coded account limit; total capacity depends on the
hosting environment and MongoDB plan.

## Not built yet
Google Calendar OAuth sync (events are added by link), charts, reminders sent by
email or push, DOCX preview, password reset, email verification, login rate limiting.
Add rate limiting before opening sign-up to the public.
