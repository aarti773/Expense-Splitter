# Expense Splitter 

A full-stack web app for splitting shared expenses in IIT-R hostel life—a clean, practical Splitwise made for your room, mess table, trip, or club event. Users can create groups, log expenses with equal, exact amount, or percentage splits, track live balances of who owes whom, and get a Settle-Up plan that minimizes the total number of payments needed.


## Tech Stack
- **Frontend:** React (JavaScript)
- **Backend:** Node.js, Express
- **Database:** MySQL
- Or any other techstack that you may be comfortable with

## Proposed Implementation Approach

Milestone 1 includes the responsive dashboard and empty section views. Milestone 2 Phase 1 adds authentication and a database migration. Group management screens, expense splitting and settlements are still planned.

For local development, use Node.js 24 and run `npm ci`, then `npm run dev`. Run `npm run lint` and `npm run build` before submitting changes.

- Build a responsive interface with React (JavaScript), Vite and Tailwind CSS.
- Use Supabase Authentication and PostgreSQL with row-level security so signed-in students can create groups and only authorized members can manage membership.
- Let members add, edit and delete shared expenses, from mess snacks to trip fares, and review expense history.
- Split bills equally, by exact amount or by percentage. Calculate in integer paise and allocate any remainder so shares always total the bill.
- Show live balances, greedily match the largest debtors and creditors to reduce transfers, and record settlements.
- Develop in small, meaningful commits, run unit and integration tests, then deploy.

After the core features are complete, optional additions include UPI payment links, spending analytics and CSV export.

## Supabase setup

1. Create a hosted development project. Apply `supabase/migrations/20261213000100_auth_foundation.sql` once through the SQL Editor as the project database owner. Keep the `splitter_private` schema outside the exposed API schemas.
2. Enable email/password sign-in and email confirmation. Set the minimum password length to at least eight. For local development set the Site URL and allowed redirect URL to `http://localhost:5173/` (adjust for the actual Vite port).
3. Copy `.env.example` to ignored `.env.local`. Set `VITE_SUPABASE_URL` to the HTTPS project URL and `VITE_SUPABASE_PUBLISHABLE_KEY` to its publishable key. Vite values are public. Never use privileged keys or database passwords here.
4. Restart `npm run dev`. Open confirmation emails in the same browser used for signup so PKCE can finish. Without configuration the dashboard stays locked.
5. Run `npm test` for offline checks. Verify signup, confirmation, reload and logout on the configured project. Use separate owner, member and outsider accounts to verify roster visibility, owner-only membership changes and isolation before release.

## 4-Week Roadmap (Learn + Build)
- **Week 1 — Web & Database Basics:** Learn the stack, design the 4 core tables (`users`, `groups`, `expenses`, `splits`), and build basic login/signup + creating a group saved to the database.
- **Week 2 — Expense Tracking (Core MVP):** Build the "Add Expense" form supporting Equal, Exact, and Percentage splits (storing amounts in integer paise to avoid rounding errors), plus group expense history and edit/delete.
- **Week 3 — Settle-Up Plan & UI:** Implement the Settle-Up logic that reduces group debts into the fewest possible transfers, add a "Record Settlement" button, and build a clean, mobile-friendly UI.
- **Week 4 — Testing, Stretch & Demo:** Test with 3–4 friends on real hostel/trip bills, fix edge cases, deploy live, and record a 2-minute demo video. *(Optional stretch: UPI payment links or CSV export.)*

## How to Get Started & Contribute
1. **Fork** this repository to your own GitHub account.
2. Open an **initial Pull Request (PR) against `main`** containing just a `README.md` (with your brief plan/proposed approach—it doesn't need to be final yet).
3. Once your initial PR is submitted, a separate branch named after your **GitHub username** will be created in this repository, and your PR will be redirected to that branch.
4. For all subsequent work, submit PRs targeting **your own branch** (not `main`) with small, clear commits.

## Deliverables
- Deployed web app with user accounts, groups, and equal/exact/percentage splits
- Working Settle-Up flow that minimizes payments and records settlements
- Clean GitHub repository with `README.md`, short project notes (tools used, what broke, what you learned), and a 2-minute demo video
