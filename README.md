# Job Memory

Job Memory is a private workspace for organizing a job search. Keep job postings, application statuses, resumes, referrals, interview notes, and follow-up dates together so you can see what you applied for and what needs attention next.

## What it does

- Create and update job applications, then track them from interested through interviews and decisions.
- Search and filter applications, or view them as a table or status board.
- Paste a job posting and use Gemini to extract a draft. Review and edit the results before saving; missing details stay blank.
- Keep the original pasted posting on the application for reference.
- Upload PDF or DOCX resumes and job descriptions up to 4 MB, then attach the relevant files to each application.
- Track referrals, recruiter details, interview preparation, assessment deadlines, and follow-ups.
- Add interview and deadline events to Google Calendar.
- Switch between light and dark themes. The chosen theme is saved in the browser.
- View submitted applications and open their saved details and attached resume.

## Accounts and data

Users create an account with an email and password. Passwords are hashed before they are stored. Sign-in sessions last 30 days.

Applications and uploaded files are scoped to the signed-in account. The server checks file ownership when attaching a resume or job description, so one account cannot attach another account’s files. The admin page at `/admin` only shows the total number of accounts and requires `ADMIN_PASSWORD`.

There is no hard-coded user limit. The number of users and stored files the app can support depends on its hosting resources and MongoDB plan.

## Requirements

- Node.js 20 or newer
- MongoDB, running locally or hosted with MongoDB Atlas
- A Gemini API key to use AI extraction

## Configure

Create a `.env.local` file in the project root:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/jobmemory
JWT_SECRET=replace-with-a-random-secret-at-least-32-characters-long
ADMIN_PASSWORD=choose-a-private-admin-password
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-3.5-flash-lite
```

For MongoDB Atlas, use your Atlas connection string and include a database name, for example `...mongodb.net/jobmemory`. Keep the Gemini key, admin password, and JWT secret in the server environment. Do not put them in frontend code or commit `.env.local`.

`GEMINI_MODEL` is optional; the default is `gemini-3.5-flash-lite`. The rest of the app works without `GEMINI_API_KEY`, but AI extraction will be unavailable.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). On Windows PowerShell, use `npm.cmd` if the execution policy blocks `npm.ps1`:

```powershell
npm.cmd install
npm.cmd run dev
```

For a production build:

```bash
npm run build
npm start
```

## Main routes

| Route | Purpose |
| --- | --- |
| `/` | Public landing page, sign-in, and application dashboard |
| `/submitted` | Applications with a status beyond Interested, with resume links and expanded details |
| `/admin` | Password-protected total account count |

## Current limitations

- Calendar support creates Google Calendar event links; it does not sync a calendar account.
- No password reset or email verification flow.
- No built-in login or sign-up rate limiting.
- DOCX files can be downloaded, but the app does not preview them in the browser.
- No reminders are sent by email or push notifications.

Before opening public sign-up broadly, add rate limiting and email verification, and configure production backups and monitoring for MongoDB and uploaded files.
