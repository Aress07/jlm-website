# Handover note

Updated at every gate and whenever the PM role rotates (risk #13). Read this before picking up the project.

## 2026-12-17: content translated, fallback note removed

- **Done** (branch `feat/content-translations`): Arabic and English for all 146 French-only content fields (pôles, projects and their stats, platforms, impact stats, flagship actions, campaigns). Written into `content/seed/*.json` and into production Firestore with `pnpm translate:content` (fills only empty `ar`/`en` values matched on the seed French; dry run by default, `--apply` to write; re-run shows 0 left).
- **Removed:** the visible "Traduction en cours" note (`FallbackNote`) and its `fallback.translationInProgress` key. French fallback still works and keeps `lang="fr" dir="ltr"` via `src/components/ui/fallbackAttrs.ts`.
- **Still open:** native review of these drafts and of the interface strings. Brand names (SmartED, GODEM, etc.) stay in Latin script in Arabic. `TODO(board)` markers in campaign texts were kept in all three languages.

## 2026-12-16 (evening): backend live, site in database mode

- **Live:** https://jlm-website-lilac.vercel.app now reads Firestore (`jlm-website-41b37`, Spark). Admin login works, the "Phase 4 / no database" notice is gone, all 78 sitemap URLs return 200, security headers present. Lighthouse mobile (live, unloaded run): `/fr` perf 1.0, LCP 1.3 s, TBT 70 ms; `/ar` perf 0.99, LCP 1.3 s; accessibility 1.0 on both.
- **Done:** rules and 3 pledge indexes deployed; real DB seeded; first admin granted; 50 public e2e + 11 admin e2e green against the real project; Stripe test card pledge marked `received` by the live webhook (endpoint registered on the "taha sandbox" account for the live URL); French guide PDF built (`docs/handover/`, git-ignored, see DECISIONS).
- **Bug found and fixed on Vercel:** `firebase-admin/auth` crashed with `ERR_REQUIRE_ESM` (jwks-rsa 4 needs ESM-only jose 6), so every Firestore read returned null and content pages 404ed. Fixed with a `jwks-rsa ^3.2.0` override in `pnpm-workspace.yaml`. Not caused by the Node version (project Node was also set to 24.x).
- **Pitfall:** `vercel link --project <wrong name>` silently CREATES a new project. The real project is `jlm-website` (domain `jlm-website-lilac.vercel.app`). An empty stray project `jlm-website-lilac` was created by mistake and still needs deleting from the Vercel dashboard (the CLI wants a human to confirm). `vercel link` also appends `VERCEL_OIDC_TOKEN` to `.env.local`.
- **Donations are OFF** (`donationsEnabled=false`): the bank fields are still `TODO(board)`. The Settings form refuses to save until real values exist. The demo campaign is published; test pledges were deleted.
- **Not done:** preview-deployment env vars (production only), Cloudflare Turnstile, SMTP, numbered callouts on the guide screenshots, `test:rules` and the other four Playwright browser projects, manual pass of every admin screen in Arabic. `origin` untouched.
- **Local dev:** `.env.local` still holds the emulator setup. For production-mode checks move it aside and use `.env.production.local` (see `docs/BACKEND_SETUP_RUNBOOK.md`).

## 2026-12-16: Firebase project created, deployment partly done

- **Done (console):** Firebase project `jlm-website-41b37` (Spark, Analytics and Gemini off), Firestore eur3 production mode, Email/Password auth, authorised domain `jlm-website-lilac.vercel.app`, web app, first admin user. Secrets are in `Desktop\jlm-secrets\CREDENTIALS.md` (outside the repo).
- **Done (repo, uncommitted):** `.firebaserc`, `firestore.indexes.json` (the 3 pledge composite indexes the emulator does not enforce), `firebase.json` reference, `scripts/make-prod-env.mjs`.
- **Blocked:** the cloud sandbox that ran this can only reach npm and GitHub, so rules/indexes deploy, seeding, `make-admin`, local QA, Vercel env, Stripe webhook and the PDF were not run. Exact steps: `docs/BACKEND_SETUP_RUNBOOK.md`.
- An unused empty project `jlm-ensam-staging` already existed in the same Google account (left untouched).

## 2026-12-11: post-closure check

- **Deploy:** live site (`fork/main`, Vercel) matches local `main` (`17a1cea`). Smoke test: 14 routes in fr/ar/en, sitemap, robots and `/admin/login` all 200; CSP, HSTS and `X-Frame-Options` headers present. `origin` (`anicekarim06-commits/jlm-website`) is 38 commits behind and is not what Vercel deploys.
- **Home LCP:** local Lighthouse 12 (mobile, live `/fr`). The only run on an unloaded machine (benchmark index 2273): score 0.97, LCP 2.5 s, CLS 0, TBT 90 ms, so the budget is met. Five later runs were on a throttled CPU (index ~520) and are not valid. The LCP element is the hero photo; 56 % of its LCP is render delay. The PageSpeed Insights API was over its anonymous daily quota; confirm there when it resets.
- **Firebase:** still not connected. The Firebase CLI is not logged in and `.env.local` only has emulator values. Next steps: `firebase login`, create the project, then follow the 2026-12-04 entry below.
- Deleted the stale local branches `feat/admin-payments` and `fix/admin-no-database` (their work is on `main` in a newer form).

## 2026-12-04 (end of day): Phase 4 closed as a prototype

**Read `docs/CLOSURE.md` first**: what was delivered, the handover checklist, lessons learned and the items that need people. Test results and how to re-run them are in `docs/PHASE4_QA.md`; the announcement texts and QR codes in `docs/LAUNCH_KIT.md`.

Live: https://jlm-website-lilac.vercel.app (`main` of `Aress07/jlm-website`, no-database mode). Development work from this day's list is done; T4.1 is ticked in the plan. T4.2 to T4.8 acceptance criteria now depend on people, real devices or board decisions (see CLOSURE "Still open"), except Home's LCP (2.8–3.1 s vs 2.5 s), to re-measure with PageSpeed Insights.

## 2026-12-04: Phase 4 status and remaining work

**Where we are.** Phase 4 (30 Nov to 18 Dec, Gate 4). `feat/gate3-remaining-modules` is level with `main`. The live prototype runs on Vercel in no-database mode (public site + Stripe test-mode card payments, admin shows "Phase 4"). No plan checkboxes are ticked (rule: tick only after merge and an AC shown with real data).

**Decisions taken today** (see `docs/DECISIONS.md`, `docs/BACKLOG.md`):
- Keep Next.js route handlers / Server Actions as the backend and Firestore as the database. No separate Express backend, no Postgres.
- CI/CD pipeline (T2.12) dropped. Run `pnpm lint`, `pnpm lint:logical`, `pnpm typecheck`, `pnpm test`, `pnpm e2e` locally before each merge.
- The live site **will** get a Firebase project in Phase 4, so admin work is worth doing. The user (Taha) is creating the project; steps given: Firestore (eur3/europe-west1), Auth email/password, Storage (flag it if Blaze is required), web app config → `NEXT_PUBLIC_FIREBASE_*`, service-account key → `FIREBASE_ADMIN_*` in Vercel and `.env.local` (never in chat or git). Next: deploy `firestore.rules`, `pnpm seed`, `pnpm make-admin`.

**Done today:** board/admin user guide written in English as a Claude Doc: https://claude.ai/artifact/GZ3VNM1Zihe6cgSt3h38n5 (T4.6 manual, minus screenshots). It describes the admin as it is now; update it when admin features below ship. Found while writing it: bank-transfer "mark received" (`Reçu` button + `recomputeCampaignTotal`) already works in database mode.


**Phase 4 fixes verified (4 Dec):** admin without a database (proxy rewrite, 0 server errors), security headers + CSP, FinalCta contrast; 20/20 admin e2e, 247/248 public e2e on Chromium, Firefox, WebKit, Android and iPhone (the one WebKit failure was a timing flake, fixed), 14/14 Firestore rules tests, 72 unit tests.

**Card payments from the admin** (branch `feat/admin-payments`, stacked on `fix/admin-no-database`): /admin/payments saves Stripe test keys to server-only `secrets/payments`; env vars stay the fallback. Unit tested (72 pass). Browser test `tests/e2e/admin-payments.spec.ts`: 4/4 pass. Deploy the updated `firestore.rules` (new `secrets` rule) with the Firebase project.

**Remaining development work, in order:**
1. ~~403 screen for wrong-role access~~ **Done** (branch `feat/admin-403-screen`). Also fixed: 4 admin list pages crashed with "No intl context found", and `pnpm emulators` now pins `--project demo-jlm`. Opt-in test: `E2E_AUTH_EMULATOR_HOST=127.0.0.1:9099 pnpm e2e tests/e2e/admin-roles.spec.ts`. Run e2e on `pnpm build && pnpm start`, not `pnpm dev` (see DECISIONS).
2. ~~Image uploader~~ **Dropped for the prototype** (Firebase Storage needs the Blaze plan; see DECISIONS 2026-12-04). **Done instead** (branch `fix/external-image-links`): project logos and platform screenshots accept `https://` links; external images render `unoptimized` (on a production build the old code showed a broken image; in dev it threw).
3. ~~Real form fields instead of raw JSON~~ **Done** (branch `feat/admin-repeater-fields`, stacked on `feat/admin-403-screen`): `RepeaterField` rows for project figures and leads and the campaign budget; validation errors now name the field and line in French (`src/lib/admin/form-errors.ts`, used by every admin action). Opt-in e2e: `tests/e2e/admin-repeater.spec.ts`. Board guide updated.
4. ~~CRUD for stats, flagship actions, partners, users~~ **Done** (branch `feat/admin-more-crud`, stacked on the two above): impact figures, flagship actions, partners, users (create with a password-setup link, change role, deactivate, delete, no self-lockout). Team members skipped: no public page (BACKLOG). Run admin e2e with `pnpm e2e:admin` (needs emulators + seed + `E2E_AUTH_EMULATOR_HOST`).
5. ~~Autosave and preview~~ **Done** (branch `feat/admin-autosave-preview`): local drafts (this browser) on post, platform, stat, flagship and partner forms; post preview in FR/AR/EN at `/admin/posts/<slug>/preview`. Also fixed: a validation error wiped every admin form (React 19 form reset). Not on project/campaign forms (rows added in the editor cannot be restored).
6. Public site: ~~Home "Latest news" + pinned announcement~~ **done** (branch `feat/home-latest-news`, with the other missing Home blueprint sections: active-campaign banner #2, platforms teaser #8, partners strip #9; post and partner saves now refresh Home); per-page OG images (Arabic font); ~~`BreadcrumbList` JSON-LD~~ **done** (branch `feat/seo-breadcrumbs`: project, pôle, news post, campaign pages); ~~JS budget~~ **done** (branch `perf/js-budget`: every page 144–149 KB gz, check with `pnpm build && pnpm start` then `pnpm measure:js`); cookie-less analytics; Impact caravan map (blocked on content).

**Remaining Phase 4 tasks (T4.1–T4.8):** cross-browser incl. iOS Safari; mobile/slow-3G + Lighthouse (never run); manual keyboard + screen-reader pass; security checklist (dependency audit, headers, form abuse, privacy review); production deploy (domain, DNS, analytics, uptime, backups, rollback); admin training session + guide screenshots; launch kit (announcement, QR flyer, ID card print files); closure (credentials to the board, lessons learned).

**The site is a free prototype** (DECISIONS 2026-12-04): `*.vercel.app` address, no domain, Vercel Hobby, Firebase Spark, Stripe test mode.

**Blocked on the board (not code):** RIB/IBAN + reference convention (donations stay off); legal name, address, publication director; CNDP; contact email/phone/WhatsApp/socials; brand colours + vector logos; domain; photo consent; real campaign goals (demo campaign Ramadan 2027 must be unpublished before launch); native AR/EN review (236 UI keys + 149 French-only content fields); final texts from 9 project leads; GODEM TLS and Get a Plet 404; who holds each technical account.

## 2026-11-26: remaining Gate 3 modules built, Gate 3 pack assembled

**Start with `docs/GATE3_PACK.md`.** It has module status, test numbers, content status, the risk review and the ordered demo-prep list for 27 Nov.

**Built on branch `feat/gate3-remaining-modules` (not merged):** News and ads with RSS per locale (T3.4); digital ID card `/id`, `/id/print` (A6) and `/api/vcard` (J5); Impact page with reduced-motion-safe counters (T3.8); per-page translated metadata, hreflang, sitemap, robots and JSON-LD (T3.9); a visible "Traduction en cours" note on project, pôle and news pages (T3.7). The ComingSoon placeholders are gone. Admin post writes now revalidate the public News pages directly.

**Bugs fixed on the way:** the Contact page rendered `TODO(board): …` settings verbatim (`isConfigured()` in `src/lib/id-card/contact.ts` now guards every contact value); 4 WCAG AA failures (contrast + label-in-name); and in Arabic on phones, the header site name wrapped to three lines and overflowed.

**Verified:** typecheck, lint, 32 unit tests, and 62 Playwright tests (FR+AR, desktop+mobile, axe), all against a local production build **with no Firebase data**. **Not verified:** anything with real data, the rules emulator suite (needs Java 21+), Lighthouse, WebKit, and the manual passes.

**Environment notes for the next person:** pnpm is not on PATH on this machine, so use `corepack pnpm …`. The `corepack` shim on Windows breaks on paths containing `(protected)`; call `node node_modules/prettier/bin/prettier.cjs` directly for those. `.env.example` now exists (it was referenced before but never committed), including the new `SITE_NOINDEX` flag for staging.

**Biggest gap found:** there is no CI at all (`.github/workflows/` does not exist), so nothing runs on pull requests. Make this the first Phase 4 task.

## 2026-11-19 — foundation + Phase 3 build started (this session)

**What exists:** repo scaffolded from scratch (Next.js 16 App Router, TypeScript, Tailwind v4, `next-intl`, Firebase client + Admin SDK, zod). See `docs/DECISIONS.md` for why — the repo was empty when this session started despite the plan assuming Gate 2 was passed.

**What to check next session:** run `git log --oneline` and read this file's latest entry before doing anything; it will say exactly which T-numbered task was last completed and demonstrated, and which is in progress.

**Known gaps that are not code problems:** see `docs/OPEN_QUESTIONS.md` — bank details, Arabic native review, legal/CNDP contact, and brand colors all need a real person on the JLM board or team, not more development time.

## 2026-11-20 — Admin CRUD built for Posts, Campaigns, Projects, Platforms, Settings

The biggest remaining T3.6 gap from the previous entry is closed: `/admin/posts`, `/admin/campaigns` (admin-only), `/admin/projects`, `/admin/platforms` (editor+admin) and `/admin/settings` (admin-only) now have working list + create + edit + delete + publish-toggle, all going through `requireEditorOrAdmin`/`requireAdmin` (`src/lib/security/require-role.ts`) and logging `updatedBy`/`updatedAt` on every write. Not run against real data — same caveat as everything else, no Firebase project configured in this session.

**Known gaps against the full T3.6 AC** (`JLM_PHASE3_DEMO_EXECUTION_PLAN.md`), left for a follow-up session, not silently dropped:

- No image uploader — cover/logo/screenshot fields are plain URL text inputs, same as the seed data. Firebase Storage client exists but nothing uploads to it yet.
- No autosave, no preview.
- Nested array-of-object fields (campaign `breakdown`, project `stats`/`leads`) are edited as raw JSON in a textarea, not a dynamic repeater UI — functional for a technical admin, not friendly for a non-technical board member.
- Wrong-role access redirects to `/admin` (same pattern the existing Pledges page already used), not the dedicated "403 screen" the day-by-day plan's AC names.
- CRUD for the smaller entities the write-matrix also covers (stats, flagship actions, team, partners, users) isn't built — only the five entities `docs/BACKLOG.md`/this file previously flagged as missing.

## 2026-11-20 — Stripe webhook gotchas found while testing locally

- The Stripe CLI (`stripe listen`) must be switched to the **same Stripe account as `STRIPE_SECRET_KEY`** (`stripe switch <acct_id>`). `stripe login` authorizes both sandboxes ("jlm web" and "jlm web sandbox") and defaults to one of them; a payment made in the other account never reaches the forwarder, and the pledge stays `pledged`. `whsec_...` differs per account, so update `STRIPE_WEBHOOK_SECRET` and restart `pnpm dev` after switching.
- The CLI login token expires after a few hours; `stripe listen` then dies with a 401 and needs `stripe login` again.
- "Mark pledge received" now lives in `src/lib/payments/reconcile.ts` (idempotent, only acts on a paid session), used by the webhook — a missed event can be replayed by retrieving the session from Stripe and calling it.
- Verified end to end against the Firebase emulator on 2026-11-20: a real test payment and a `stripe trigger checkout.session.completed` both flipped the pledge to `received` and updated the campaign total.

## 2026-11-20 — Stripe test-mode card payment added to the pledge flow

At the user's explicit request (not part of the frozen Gate 3 scope — see `docs/BACKLOG.md` and `docs/DECISIONS.md`), the pledge form now offers a second payment method: a Stripe Checkout redirect, **test mode only**. It only appears/works when `STRIPE_SECRET_KEY` is set in the environment; without it the site behaves exactly as before (bank-transfer only). `src/app/api/webhooks/stripe/route.ts` is new — needs `STRIPE_WEBHOOK_SECRET` and a webhook pointed at `/api/webhooks/stripe` registered in the Stripe dashboard (test mode) to actually flip a card pledge from `pledged` to `received`; untested end-to-end since there's no Stripe account configured in this session. Not run against a real Firebase project, same as the rest of T3.5.

## 2026-11-19 — T3.5 (donation module) + minimal admin panel done

Pledge flow (campaign page → amount/in-kind → form → `/api/pledges` → thank-you with reference + RIB) works end to end against whatever Firestore project is configured; it's just gated `donationsEnabled: false` so nothing can actually be donated until the board confirms bank details. Admin login (Firebase Auth + session cookie) and a Pledges table (mark received/cancelled, CSV export) exist, but that's the only admin screen — Posts/Campaigns/Projects/Platforms/Settings CRUD (the rest of T3.6) is not built yet.

**Not done, and genuinely blocked without a real Firebase project:** nothing in this repo has been run against real data. `pnpm seed`, the admin login, and the Playwright J1 test all need `FIREBASE_ADMIN_*`/`NEXT_PUBLIC_FIREBASE_*` env vars pointing at an actual Firebase project before they can be exercised for real — see `.env.example`.

**Still open from the Phase 3 task list (T3.1–T3.11):** core pages (About/Contact/Join/Partners/Legal), pôle/project/platform pages, news/ads, the rest of the admin panel, multilingual completion review, Impact page, SEO/sharing metadata, final content load, and the Gate 3 pack.
