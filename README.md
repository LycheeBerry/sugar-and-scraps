# Sugar & Scraps

An interactive recipe scrapbook styled like a handmade kitchen journal, with spiral-bound pages, lace trim, taped Polaroids and notes in the margins. Browse recipes by mood, scale servings, check off steps as you cook, and keep your own tweaks and memories beside each recipe.

Built with Vite, React, TypeScript and Tailwind CSS v4.

## What's here right now

| Route | Who sees it | What it is |
| --- | --- | --- |
| `/` | everyone | Animated "coming soon" landing page |
| `/admin` | everyone (link in the footer) | Admin sign-in |
| `/preview` | signed-in admins only | Dashboard of every piece being built |
| `/preview/:piece` | signed-in admins only | One piece, full screen |

To add a new piece to the preview area, build the component and add an entry to
[`src/preview/pieces.ts`](src/preview/pieces.ts). The project name lives in
[`src/lib/brand.ts`](src/lib/brand.ts).

## Run it on your computer

1. Install [Node.js](https://nodejs.org) (the LTS version).
2. In a terminal, inside this folder:
   ```bash
   npm install
   npm run dev
   ```
3. Open the address it prints (usually http://localhost:5173).

Without any settings, `/admin` shows a **local dev mode** button so you can step
into the preview straight away. That button only exists in `npm run dev`; it is
removed from the live site.

## Turn on real admin sign-in (Supabase)

1. Make a free account at [supabase.com](https://supabase.com) and create a new project.
2. **Authentication → Sign In / Providers**: keep *Email* on, and turn **off** "Allow new users to sign up".
   This is what stops strangers from making accounts.
3. **Authentication → Users → Add user → Create new user**: enter your email and a password
   (tick "Auto confirm user").
4. **Project Settings → API Keys** (or the **Connect** button): copy the *Project URL* and the
   *publishable* key (older projects call it the *anon public* key).
5. Copy `.env.example` to `.env.local` and paste those values in. Optionally set
   `VITE_ADMIN_EMAILS` to your email.
6. Restart `npm run dev` and sign in at `/admin`.

## Put it online (Vercel)

1. Make a free account at [vercel.com](https://vercel.com) using "Continue with GitHub".
2. **Add New → Project**, pick `sugar-and-scraps`. Vercel detects Vite automatically.
3. Under **Environment Variables**, add `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`
   and (optionally) `VITE_ADMIN_EMAILS`, then **Deploy**.
4. Every push to `main` redeploys. Pull requests get their own preview link.

Netlify works too: build command `npm run build`, publish directory `dist`
(`public/_redirects` already handles page routing).

## How safe is the admin area?

Sign-in is checked by Supabase, so nobody gets in without your password. The
preview pages are split into separate files that the public page never loads,
but because this is a static site, someone determined and technical could still
download those files and read the unfinished code. That's fine for work-in-progress
designs; just don't put secrets or private data in the preview pieces. When real
recipe data lands in Supabase, it will be protected properly with database rules.
