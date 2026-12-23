# IS LOOPX website

React + Vite + TypeScript · Tailwind · Three.js / React Three Fiber · GSAP · Netlify Functions · Supabase (PostgreSQL)

## 1. Run locally
```bash
npm install
cp .env.example .env        # fill in the values
npm run dev                 # site only (forms/agent need the functions, see below)
npx netlify dev             # site + /api/contact, /api/feedback, /api/agent  (npm i -g netlify-cli)
```

## 2. Supabase (database + admin login) — SQL files in `supabase/`
1. Create a project at supabase.com.
2. SQL Editor → New query → paste **`01_schema.sql`** → Run.
3. Authentication → Users → **Add user** → email `contactishvitainnovations@gmail.com` + strong password, tick *Auto Confirm User*.
4. SQL Editor → paste **`02_make_admin.sql`** → Run (it should show 1 row).
5. Project Settings → API: copy **Project URL**, **anon** key and **service_role** key.

Security: visitors can never read or write the database directly (Row Level Security, no public policies). The forms use Netlify Functions with the service-role key on the server only. Only users listed in `admin_users` can use `/admin`.

## 3. Host on Netlify (step by step)
Forms, agent and admin need Netlify Functions, so deploy from GitHub (recommended) or the CLI. Drag-and-drop of the `dist` folder will NOT include the functions.

**Option A: GitHub (recommended)**
1. Unzip, then in the folder: `git init && git add . && git commit -m "IS LOOPX"` and push to a new GitHub repository.
2. netlify.com → *Add new site* → *Import an existing project* → GitHub → choose the repo.
3. Build settings are read from `netlify.toml` (build `npm run build`, publish `dist`, functions `netlify/functions`). Click *Deploy*.
4. Site configuration → Environment variables → add all of these, then *Deploys → Trigger deploy → Clear cache and deploy site*:
   `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `IP_HASH_SALT`, `GROQ_API_KEY` (optional), `VITE_SITE_URL`, plus any link variables from `.env.example`.
5. Open `https://YOUR-SITE.netlify.app/admin` and sign in.

**Option B: CLI**
```bash
npm i -g netlify-cli
netlify login
netlify init            # or: netlify link
netlify env:import .env # uploads your .env values
netlify deploy --build --prod
```
Finally replace `your-site.netlify.app` in `public/robots.txt` and `public/sitemap.xml` with your real domain and redeploy. Custom domain: Domain management → Add a domain.

## Admin password (important)
There is NO default password. You choose it yourself in Supabase:
Supabase → Authentication → Users → **Add user → Create new user** → email `contactishvitainnovations@gmail.com`, your own strong password, tick *Auto Confirm User*. Then run `supabase/02_make_admin.sql`.
Login at `https://YOUR-SITE/admin` with that email and that password. Forgot it? Supabase → Authentication → Users → click the user → *Send password recovery* (or delete and re-create the user, then run `02_make_admin.sql` again).

## Troubleshooting forms
Open `https://YOUR-SITE/api/health`. It shows if the functions run, which environment variables are set (true/false only) and whether each database table is reachable. Fix whatever says false / missing, then redeploy. If it says permissions are missing, run `supabase/04_grants.sql` in the Supabase SQL Editor (no redeploy needed).

## 4. Things you control
- **Intro video:** the bundled file is `public/media/company-intro.mp4`. Or set `VITE_COMPANY_VIDEO_URL` to a hosted MP4 (or a YouTube `/embed/…` URL).
- **Project links:** `VITE_KAREWA_HONEY_URL`, `VITE_GOONJ_WEBSITE_URL`, `VITE_GOONJ_PLAY_STORE_URL` (empty = button hidden), `VITE_PIXI_PROJECT_URL` (empty = button hidden).
- **Project content / screenshots:** `src/data/projects.ts` and `public/assets/`.
- **Social links:** `VITE_LINKEDIN_URL`, `VITE_INSTAGRAM_URL`, `VITE_GITHUB_URL` (empty = not shown).
- **Website agent:** add a free `GROQ_API_KEY` for AI replies. Without it the agent answers from a built-in FAQ. Conversations appear in Admin → Agent chats.
