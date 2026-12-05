# Return Day

Return Day is a clearance log for a clinic date. A person records an activity name and the date a clinic wrote. The CLEAR_DAY job counts whole days until that date and files one sentence.

Before the date, the filed sentence is: Wait for the date your clinic wrote.

On the date, and after it, the filed sentence is: The date your clinic wrote has arrived. Confirm with your clinician before you start.

The `dayEnabled` setting controls filing. When it is off, the date stays stored and no sentence is filed. Paused and closed marks are skipped.

Confirm with your clinician before you start an activity. Return Day keeps the record. It does not make the clinical decision.

## Stack

Next.js 15 App Router, TypeScript, Tailwind CSS, ESLint, Prisma with SQLite at `prisma/dev.db`, bcryptjs password hashes, and jose HS256 sessions in an httpOnly cookie. Route protection lives in `src/middleware.ts`.

Roles are ADMIN, STAFF, and USER. Staff can work the desk. Server actions refuse role edits and user deletion for staff.

There is no Redis, no outbound email, no checkout, no file upload, and no live model call.

## Setup

```bash
npm install
npx prisma migrate deploy
npx prisma db seed
npm run jobs
npm run dev
```

`npm run jobs` processes due CLEAR_DAY jobs. The same action is the **Run CLEAR_DAY** button on the admin overview and the jobs page.

Copy `.env.example` to `.env` if you are setting up a fresh machine. `JWT_SECRET` must be at least 32 characters. `DATABASE_URL` should stay `file:./dev.db`.

## Seed

The seed dates are relative to the day the seed runs.

- Front-desk shifts at North Dock Clinic, six whole days ahead. CLEAR_DAY files the wait sentence.
- School-run driving at North Dock Clinic, dated yesterday. CLEAR_DAY files the arrival sentence.

`dayEnabled` is on. The seed runs the job before it finishes, so both sentences are already on the marks.

## Accounts

| Role | Email | Password |
| --- | --- | --- |
| ADMIN | admin@returnday.test | Admin12345! |
| STAFF | staff@returnday.test | Staff12345! |
| USER | user@returnday.test | User12345! |

## Desk

Members keep their own activity names, clinic dates, filings, notices, and CSV export. Staff and admins can read every mark. The public site has a journal, pricing list, contact form, and the pages that explain the stamp and the whole-day count.

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
