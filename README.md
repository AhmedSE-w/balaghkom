# balaghkom
Balaghkom is a website where people can report street problems.
Each report goes to the responsible authority.
The authority receives the report and works on it.
People can follow their report on our website until it is fixed.

## How it works
- Sara sees a pothole and opens Balaghkom
- She fills the report
- Balaghkom checks the report and saves it
- Sara gets a link
- Balaghkom sends the report to the authority
- Staff starts work and marks it in progress
- The pothole is fixed, Staff marks it done
- Sara opens her link and sees --> Done

## Tech
- Backend: Node.js
- Website: React

## Run it
Backend:
1. Copy `.env.example` and name the copy `.env`. Change `change_me` to your own password in both places (letters and numbers only)
2. Open Docker Desktop, then run `docker compose up -d --build` in the main folder
3. In `backend`, run `pnpm install`, then `pnpm run migrate` to create the tables

To check it, open http://localhost:3000/health

Website: in `frontend`, run `pnpm install`, then `pnpm dev`

Open http://localhost:5173

## Test it
In `backend`, run `pnpm test`. It runs all the tests.