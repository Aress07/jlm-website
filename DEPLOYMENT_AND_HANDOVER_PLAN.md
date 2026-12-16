# JLM website: backend setup, free Vercel deployment and team handover PDF

Status: **plan only, nothing done yet.**

**Mode (user decision, 16 Dec): run everything end to end on the user's behalf**, including creating the Firebase project, the Vercel settings and the Stripe webhook. Gates are self-checks: verify them, log the result, carry on. Act like a worker: the user is not watching. Every choice is already made in "Decisions" at the end of this file; do not ask about them. Claude may type passwords it generated itself. Stop and ask the user **only** for: signing in to an account that is not already signed in (Claude never types the user's own account passwords and cannot pass 2-step verification), a step that would cost money or ask for a payment card (any "upgrade to Blaze/Pro" prompt = stop), or a failed gate you cannot fix after trying. Batch any such requests so the user is interrupted as rarely as possible. At the end, send one summary and the PDF.

**Credentials file:** record everything created in `C:\Users\taham\Desktop\jlm-secrets\CREDENTIALS.md` (outside the repo, never committed, never pasted in chat): Firebase project ID and console link, the admin login email and generated password, editor test account if kept, path of the service-account key JSON, `REVALIDATE_SECRET`, Stripe test keys and webhook secret (or where they are stored), Vercel project, Turnstile keys, which account owns each service. It is a plain-text file: tell the user at the end to move it to a password manager.
Written 2026-12-16. Source of truth for project rules stays `JLM_WEBSITE_EXECUTION_PLAN.md` and `CLAUDE.md`.

## Goal

1. Give the site a real backend (Firebase: Firestore database + Auth for admin login).
2. Connect it to the frontend and prove it works **locally** before anything goes live.
3. Deploy everything on Vercel, **free** (proof of concept).
4. Produce a **PDF handover** so a non-technical team can run the site from the admin panel, with screenshots.

## State on 16 Dec (checked before writing this plan)

- Local `main` = `efefa7a` = what Vercel serves. Vercel deploys from the git remote **`fork`** (`Aress07/jlm-website`), not `origin`.
- Typecheck, lint, logical-properties check: pass. Unit tests: 72/72. `pnpm build` and Playwright e2e were **not** re-run (last green 4 Dec; only docs/deps changed since).
- Live site: all 78 sitemap URLs return 200 (fr/ar/en); `/api/vcard`, robots, `/admin/login` OK; CSP, HSTS, `X-Frame-Options: DENY` present. Admin still shows the no-database "Phase 4" notice.
- `.env.local` points at the emulator (`demo-jlm`). No real Firebase project exists yet.
- Machine quirks: `pnpm` is not on PATH, use `corepack pnpm …`; `gh` and global `firebase`/`vercel` CLIs are not installed (`firebase-tools` is in `node_modules`). Not checked: how `scripts/seed.ts` and `make-admin.ts` load env vars (they have no dotenv import). Check before Phase 2 step 4, e.g. run them with `node --env-file`/`tsx --env-file`.
- Interpretations to confirm with the user: "add their credit card" = connect the team's Stripe account in `/admin/payments` (no card is stored); "events" = news posts/announcements (no events type exists).

## Constraints

- **Free tiers only:** Vercel Hobby (`*.vercel.app` address, no domain), Firebase **Spark** plan (Firestore + Auth are free; Storage needs the paid Blaze plan, so it stays off, as decided in `docs/DECISIONS.md` 2026-12-04), Stripe **test mode** (no real money), Cloudflare Turnstile free tier, optional free SMTP.
- **No secret passes through chat, git or a screenshot.** Keys are downloaded to disk, read by a local script, written to `.env.production.local` (git-ignored) and pushed to Vercel with the CLI. I never print them.
- **Where the work runs:** Claude Code in the **Claude desktop app (Code tab)** with Computer use turned on (Settings → System → Computer use), opened on this folder. Terminal for Firebase, seeding, tests and the Vercel CLI; computer use for native apps; the Claude in Chrome extension for clicking in web consoles (Firebase, Vercel, Stripe), because computer use only gets read access to browsers.
- **You do:** every login, 2-step verification, account creation and anything asking for a password or a payment card. I stop and hand over at each of these.

## Who does what

| Step | Me (computer use / terminal) | You |
|---|---|---|
| Sign in once in Chrome to Google, Vercel, GitHub, Stripe, Cloudflare (before starting) | | ✔ |
| Everything else: consoles, keys, accounts, passwords Claude generates, terminal, deploy, PDF | ✔ | |
| Approve the computer-use / Chrome permission prompts | | ✔ (once) |

---

## Phase 0: prerequisites (about 15 min)

- [ ] Enable computer use (Claude desktop app) or confirm the Chrome-extension fallback.
- [ ] Check which Google account is signed in in Chrome: it owns the Firebase project (see Decisions). Record it in the credentials file.
- [ ] Create `C:\Users\taham\Desktop\jlm-secrets\` and `CREDENTIALS.md` in it.
- [ ] Confirm the Vercel project `jlm-website-lilac` keeps deploying from `Aress07/jlm-website` `main`.
- [ ] Tools: `firebase-tools` is already in `node_modules` (`corepack pnpm exec firebase`); install the Vercel CLI with `corepack pnpm dlx vercel` (no global install); Java 21 is present for the rules emulator.
- [ ] Baseline green: `corepack pnpm typecheck lint lint:logical test` (done 16 Dec: all pass, 72 unit tests).

**Gate 0:** you approve the plan and answer the open questions at the end.

## Phase 1: create the backend (Firebase, Spark plan)

1. `corepack pnpm exec firebase login` (you complete the Google login in the browser).
2. Firebase console → **Add project** `jlm-website` (or the name you choose). Google Analytics: **off** (not needed, avoids cookies).
3. **Firestore** → Create database → production mode → location **eur3 (europe-west)**. This can never be changed afterwards.
4. **Authentication** → Get started → enable **Email/Password** only.
   Settings → Authorized domains → add `jlm-website-lilac.vercel.app` (localhost is there by default).
5. Project settings → **Your apps** → add a **Web app** → copy the config (API key, auth domain, project ID, storage bucket, app ID). These are public `NEXT_PUBLIC_*` values, not secrets.
6. Project settings → **Service accounts** → Generate new private key → save the JSON to a folder **outside the repo** (for example `Desktop\jlm-secrets\`). This one is secret.
7. Write `.firebaserc` with the project ID (no secret, commit it).

**Gate 1:** project exists on the Spark plan (the console shows "Spark" and no billing account).

## Phase 2: connect the code to the backend

1. **Missing Firestore indexes (found while writing this plan).** There is no `firestore.indexes.json`. The emulator does not enforce composite indexes, but real Firestore does, so these will fail live:
   - `pledges`: `status ==` + `campaignSlug ==` + `orderBy createdAt` (admin Pledges filters, `src/app/admin/(protected)/pledges/page.tsx:25-28`)
   - `pledges`: `status ==` + `orderBy createdAt`, and `campaignSlug ==` + `orderBy createdAt`
   - `pledges`: `campaignSlug ==` + `status ==` (`src/lib/pledges/recompute-campaign-total.ts`), checked live
   Add `firestore.indexes.json`, reference it in `firebase.json`, and record the reason in `docs/DECISIONS.md`.
2. `.env.production.local` (git-ignored, generated by a small local script from the downloaded JSON + web config, never printed):
   - `NEXT_PUBLIC_FIREBASE_*` (5 values), `FIREBASE_ADMIN_PROJECT_ID`, `FIREBASE_ADMIN_CLIENT_EMAIL`, `FIREBASE_ADMIN_PRIVATE_KEY`
   - `NEXT_PUBLIC_SITE_URL=https://jlm-website-lilac.vercel.app`
   - `REVALIDATE_SECRET` (random), `PLEDGE_MIN_AMOUNT_MAD` / `PLEDGE_MAX_AMOUNT_MAD` (existing defaults)
   - **No** emulator variables. `.env.local` keeps the emulator setup for day-to-day development.
3. Deploy rules and indexes: `firebase deploy --only firestore:rules,firestore:indexes` (no Storage rules: Storage stays off).
4. Seed the real database once: `pnpm seed` with the production env loaded. Content comes from `content/seed/*.json`; nothing is invented. The demo campaign "Ramadan 2027" is seeded **unpublished** or clearly marked as a demo (OPEN_QUESTIONS).
5. Create the first admin: Firebase console → Authentication → Add user with the admin email from Decisions and a generated strong password (20+ chars), saved in the credentials file; then `pnpm make-admin -- <email> admin`.

**Gate 2:** the Firestore console shows the seeded collections, and the admin user has the `admin` claim.

## Phase 3: test locally against the real backend

All on a production build: `pnpm build && pnpm start` with `.env.production.local` (DECISIONS: e2e runs on a production build, not `pnpm dev`).

- [ ] Automated: `pnpm typecheck`, `lint`, `lint:logical`, `test` (72 unit), `test:rules` (14 rules tests, emulator), `e2e` (public suite in fr/ar/en with axe).
- [ ] Manual, through computer use, in **fr and ar**:
  - [ ] `/admin/login` with the real admin account; dashboard counts load (no index error in the server log).
  - [ ] Create, edit, preview, publish and unpublish a news post; it appears on Home "Latest news" and the News page.
  - [ ] Create a campaign; check the public campaign page and the Home banner.
  - [ ] Edit a project, a platform, an impact figure, a flagship action and a partner.
  - [ ] Users: create an editor, check the 403 screen on admin-only pages, delete the editor.
  - [ ] Settings: contact details and the donations switch (`donationsEnabled`).
  - [ ] Payments: paste Stripe **test** keys in `/admin/payments`; make a test card pledge with `4242 4242 4242 4242`; with `stripe listen` forwarding, the pledge turns `received` and the campaign total goes up.
  - [ ] Pledges: filter by status and campaign, mark a transfer received, CSV export.
- [ ] Remove the test data afterwards (or keep it clearly labelled "test").

**Gate 3:** every box above ticked, results written to `docs/PHASE4_QA.md`. Nothing is deployed before this gate.

## Phase 4: deploy on Vercel (free)

1. Vercel CLI login (you), `vercel link` to the existing project.
2. Push the Phase 2 variables to Vercel **Production** with `vercel env add` (values piped from the local file, never shown on screen). Preview deployments get the same Firebase values plus `SITE_NOINDEX=true`.
3. Stripe (test mode): either env vars or `/admin/payments` after deploy (admin values win). Register a webhook in the Stripe dashboard → `https://jlm-website-lilac.vercel.app/api/webhooks/stripe`, event `checkout.session.completed`; put its `whsec_…` in `/admin/payments`.
4. Optional, free: Cloudflare Turnstile keys (spam protection on forms) and SMTP for board notification emails. Without SMTP the site still works; emails are only logged.
5. Commit the code changes (indexes, `.firebaserc`, docs) on a branch, one pull request, Conventional Commits, merge to `main` → Vercel builds automatically. Also push `main` to `origin` if you want that repo in sync (it is 39 commits behind).
6. Live smoke test: the 78 sitemap URLs return 200; admin login works; one Stripe test payment is marked received through the live webhook; security headers present; Lighthouse on `/fr` and `/ar` within budget.
7. Free-tier watch: Firestore Spark limits (50k reads / 20k writes a day) are far above PoC traffic; note them in the handover.

**Gate 4:** the live site runs in database mode and the "Phase 4 / no database" notice is gone from `/admin`.

## Phase 5: handover PDF for the team

**Content** (builds on the existing board guide, https://claude.ai/artifact/GZ3VNM1Zihe6cgSt3h38n5, and `docs/CONTENT_GUIDE.md`):

1. What the site is, its address, who to call.
2. Logging in, forgotten password, roles (admin vs editor).
3. **News and announcements** (this is where "events" go: there is no separate events type), pinned announcements, preview in fr/ar/en, publish/unpublish.
4. **Campaigns** (fundraising goals, budget lines, dates, the Home banner).
5. Projects, pôles, platforms, impact figures, flagship actions, partners.
6. **Payments ("adding the card"):** the team does not store a credit card. Donors pay by card through Stripe. The team connects its Stripe account in `/admin/payments` (keys + webhook), step by step with screenshots, and learns test mode vs live mode. Going live needs a verified Stripe account and is outside this free PoC.
7. Pledges: following donations, marking bank transfers received, CSV export.
8. Settings: contact details, opening/closing donations and membership.
9. Users: adding a team member, changing a role, removing access.
10. Writing in three languages (Arabic is right-to-left; what "Traduction en cours" means).
11. What not to do, limits of the free plan, and who holds each account.
12. Troubleshooting and FAQ.

**Screenshots:** taken with a Playwright script against the local production build with seeded demo data, not the live site, so no real donor data appears. Desktop at 1440 px plus a few mobile shots; numbered callouts on the key buttons. Stored in `docs/handover/screenshots/`.

**PDF:** written in Markdown/HTML (`docs/handover/`), printed to PDF with Playwright (A4, table of contents, page numbers). Output: `docs/handover/JLM_Guide_Equipe.pdf`. The source stays in the repo so the guide can be regenerated when the admin changes.

**Gate 5:** you read the PDF and approve it.

## Phase 6: wrap-up

- Update `docs/HANDOVER.md` (new entry), `docs/DECISIONS.md`, `docs/CLOSURE.md` (accounts now exist and who holds them), `docs/OPEN_QUESTIONS.md`.
- List every account created and the email that owns it (not the passwords).

---

## Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Composite indexes missing in real Firestore | Admin Pledges page errors live | Phase 2 step 1; check the server log in Phase 3 |
| Firestore location chosen wrongly | Cannot be changed | Fixed at eur3 in Phase 1 |
| Private key leaks (chat, screenshot, git) | Full database access | Key stays on disk; CLI piping; `.gitignore` check before every commit |
| Seed run against the wrong project | Emulator or prod polluted | Print the target project ID and ask before seeding |
| Firebase project owned by a personal account | Board loses access later | Decide the owner in Phase 0; add a second owner |
| Vercel Hobby terms (non-commercial use) | Fine for a PoC; a nonprofit's production site may need a review | Noted in the handover |
| Demo content shown as real | Misleads visitors | Demo campaign unpublished or labelled |

## Decisions (made on the user's behalf, 16 Dec; the user asked Claude to decide)

1. **Firebase owner:** the Google account already signed in in Chrome. Later, add a JLM board account as second Owner (noted in the handover, not blocking).
2. **First admin login:** the same Google account's email address, with a generated password (Firebase email/password login, not Google sign-in). Read the address from the Chrome profile; do not write it into the repo.
3. **PDF language:** French (the site's default language and the board's working language).
4. **Turnstile (spam protection):** set up now if the Cloudflare account is already signed in or can be created with "Sign in with Google"; otherwise skip and note it. **SMTP:** later (it needs a mailbox password; emails are logged until then).
5. **Demo campaign "Ramadan 2027":** keep it visible on the PoC so the team can see how campaigns look; the PDF says it is a demo.
6. **`origin` repo (`anicekarim06-commits/jlm-website`):** do not push to it. It belongs to someone else; pushing there is the user's call.
7. **Stripe:** use the existing test-mode sandbox already used for local testing (see docs/HANDOVER 2026-11-20); never switch to live mode.
8. **Vercel:** keep the existing project `jlm-website-lilac`, Hobby plan, deploy by pushing to the `fork` remote's `main` after the pull request is merged.
