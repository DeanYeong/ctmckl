# Club Meeting Manager

A small web app for running Toastmasters club meetings end to end: schedule meetings, auto-suggest role assignments based on fairness/rotation history, build and print the agenda, and track a meeting-day checklist. Officers share one URL and one password — no individual accounts needed.

Stack: Next.js (App Router) + Supabase (Postgres) + Vercel hosting.

## Already have this app running?

If you previously ran `supabase/schema.sql` and your app is already live, do **not** run `schema.sql` again — it won't remove your data, but it's meant for a brand-new project. Instead, open your existing Supabase project's **SQL Editor**, paste in the entire contents of `supabase/migration_001.sql`, and click **Run**. This safely updates your existing database in place (adds the new member fields, the external-members feature, Speaker 1-4 / Evaluator 1-4, Table Topics Evaluator, and removes Listener/Vote Counter) without losing any data already entered. It's safe to run more than once.

After running the migration, redeploy on Vercel (Deployments tab → ⋯ → Redeploy) so the updated code goes live, then skip straight to step 4 below.

## One-time setup checklist

Do these in order. Total time: roughly 15-20 minutes.

### 1. Create the Supabase project

1. Go to [supabase.com](https://supabase.com) and sign in (or create a free account).
2. Click **New project**. Pick any name (e.g. "club-meeting-manager") and a database password — save that password somewhere, you won't need it again for this app but Supabase will ask.
3. Once the project is ready, open **SQL Editor** in the left sidebar.
4. Open the file `supabase/schema.sql` from this project, copy its entire contents, paste into the SQL Editor, and click **Run**. This creates all the tables (members, roles, meetings, role assignments) and seeds the 10 standard Toastmasters roles.
5. Go to **Project Settings → API**. You'll need two values from this page in step 3 below:
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - **service_role key** (under "Project API keys" — click reveal). Keep this secret; it has full database access.

### 2. Push the code to GitHub

1. Create a new repository on [github.com](https://github.com/new) (e.g. `club-meeting-manager`). Leave it empty (no README/license).
2. From inside this project folder on your computer, run:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/club-meeting-manager.git
   git push -u origin main
   ```

### 3. Deploy on Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import the GitHub repo you just pushed.
2. Before clicking Deploy, expand **Environment Variables** and add these four:

   | Name | Value |
   |---|---|
   | `SUPABASE_URL` | Your Supabase Project URL from step 1.5 |
   | `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase service_role key from step 1.5 |
   | `SITE_PASSWORD` | The shared password officers will use to log in — pick anything |
   | `SESSION_SECRET` | Any long random string (e.g. mash the keyboard for 30+ characters) |

3. Click **Deploy**. After a minute or two you'll get a live URL like `club-meeting-manager.vercel.app`.
4. Share that URL and the `SITE_PASSWORD` with your fellow officers. That's their login.

### 4. Add your members and start scheduling

1. Open the deployed URL, log in with the shared password.
2. Go to **Members** and add your roster (name, email, Pathways path/level, join date, induction status, mentor, and a second Pathways path if applicable — all optional except name).
3. Go to **External members** to add Toastmasters from other clubs who occasionally fill a role at your meetings (e.g. a visiting evaluator). They'll show up as a separate group in the role-assignment dropdown.
4. Go to **Meetings**, create your next meeting, and use **Auto-suggest roles** to fill the agenda based on who hasn't done a role recently. Adjust manually as needed, then **Save agenda**.
5. Use **Print agenda** on meeting day for a clean printable/PDF version.

## Changing the password later

Update the `SITE_PASSWORD` environment variable in Vercel (Project Settings → Environment Variables), then redeploy (Vercel does this automatically when you save the variable, or trigger a redeploy from the Deployments tab).

## Local development (optional)

If you want to run this on your own machine before/instead of deploying:

```bash
npm install
cp .env.local.example .env.local   # fill in your Supabase values
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Exporting your data

Since the database lives in Supabase, you can always get your raw data out: open your Supabase project → **Table Editor** → select a table (members, meetings, roles, role_assignments) → **Export to CSV**. No lock-in.
