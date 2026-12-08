# Chore Roster

Chore Roster helps housemates share recurring chores. Each chore has its own roster, so only the housemates who opted in take a turn. The dashboard shows who's on duty and who's up next.

## What you can do

- Set up a share house with rooms and residents.
- Create recurring chores, choose who takes part and review or advance the current round.
- Share an invitation link so a housemate can select their resident profile on their device.
- Switch between light and dark themes and save notification preferences.

## How it works

The Next.js App Router renders the dashboard and house settings. Server Actions handle changes to Supabase Postgres. Rotation logic lives in `lib/rotation.ts` and `lib/task-round.ts`. Participants are ordered by room and then by when they joined, with IDs breaking ties. Supabase migrations define tasks, participants and the rotation checkpoint.

## Run locally

Use Node.js 22, npm and a dedicated Supabase demo project with sample data.

1. Run `npm ci`.
2. Copy `.env.example` to `.env.local`. Set the Supabase project URL and its public anon key.
3. Apply the SQL files in `supabase/migrations/` to the demo project in filename order.
4. Run `npm run dev` and open [localhost:3000](http://localhost:3000).
5. Create a house, add rooms and residents, then create a chore to see the roster.

## Scope

This portfolio prototype supports one house. Resident selection is stored on the device and there is no account authentication or database row-level access control. Use an isolated demo database with synthetic data. Notification preferences are stored, and push delivery is outside the current scope.
