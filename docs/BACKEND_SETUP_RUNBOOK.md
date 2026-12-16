# Backend setup runbook (state 16 Dec 2026)

Done in the Firebase console on 16 Dec (project `jlm-website-41b37`, Spark plan, no billing):
Firestore `(default)` in eur3 (production mode, no backups: they need Blaze), Auth with Email/Password,
authorised domain `jlm-website-lilac.vercel.app`, web app `jlm-website-web`, admin user created
(email and password are in `Desktop\jlm-secrets\CREDENTIALS.md`). Repo: `.firebaserc`,
`firestore.indexes.json` (3 pledge composite indexes), `firebase.json` now references them,
`scripts/make-prod-env.mjs`.

Not done: everything that has to reach Google APIs, Vercel or Stripe from a terminal. The Claude
sandbox that ran this work can only reach npm and GitHub. Run these on the Windows machine, from the
repo root, in PowerShell:

1. `corepack pnpm exec firebase login` (Google login in the browser).
2. Console > Project settings > Service accounts > Generate new private key. Move the JSON to
   `C:\Users\taham\Desktop\jlm-secrets\`.
3. `node scripts/make-prod-env.mjs "C:\Users\taham\Desktop\jlm-secrets\<key>.json" "C:\Users\taham\Desktop\jlm-secrets\CREDENTIALS.md"`
   writes the git-ignored `.env.production.local` without printing anything.
4. `corepack pnpm exec firebase deploy --only firestore:rules,firestore:indexes --project jlm-website-41b37`
   (indexes take a few minutes to build; wait for "Enabled" in the console).
5. Seed (target is the real project, check `FIREBASE_ADMIN_PROJECT_ID` first):
   `corepack pnpm exec tsx --env-file=.env.production.local scripts/seed.ts`
6. Admin claim:
   `corepack pnpm exec tsx --env-file=.env.production.local scripts/make-admin.ts taha.mahha21@gmail.com admin`
7. Then Phases 3 to 5 of `DEPLOYMENT_AND_HANDOVER_PLAN.md`.

`seed.ts` and `make-admin.ts` do not load dotenv themselves, hence `--env-file`.
