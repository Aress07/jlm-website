# Project closure (T4.8)

Prepared 4 December 2026 for the JLM board. The project ends as a **working prototype**: deployed, tested, documented, free to run. Launching it for real is a board decision listed at the end.

## What was delivered

| Area | State |
| --- | --- |
| Public site, FR / AR / EN | Home, About, 3 pôles, 9 projects, platforms hub, news + RSS, Impact, Partners, Donate, Join, Contact, legal pages, digital ID card (`/id`, printable A6, vCard). Live at https://jlm-website-lilac.vercel.app |
| Donations | Campaign pages with progress; bank-transfer pledges with a reference; card payments through Stripe in **test mode only**; payment settings managed from the admin (`/admin/payments`). |
| Admin panel | Roles (editor, admin) with a 403 screen; news with scheduling, expiry, drafts, preview and local autosave; projects, platforms, impact figures, flagship actions, campaigns, partners, pledges (mark received, CSV), settings, payments, user accounts. Off on the live prototype until a Firebase project is connected. |
| Quality | 72 unit tests, 14 Firestore rules tests, about 80 end-to-end tests across 5 browser profiles with axe in FR and AR; every public page under the 150 KB JS budget; Lighthouse accessibility and best practices 100. See `docs/PHASE4_QA.md`. |
| Security | Server-only pledges and payment secrets, security headers and CSP, rate limits and Turnstile on forms, live Stripe keys refused, clean dependency audit. |
| Documentation | Board guide with screenshots (Claude Doc: https://claude.ai/artifact/GZ3VNM1Zihe6cgSt3h38n5), `docs/HANDOVER.md`, `docs/DECISIONS.md`, `docs/PHASE4_QA.md`, `docs/LAUNCH_KIT.md`, `docs/OPEN_QUESTIONS.md`, `docs/BACKLOG.md`. |

## Budget

0 € spent. The prototype runs on free plans: Vercel Hobby, Firebase Spark (when connected), Stripe test mode, Gmail for email. No domain (DECISIONS, 4 Dec). A real launch would add: a domain (about 10–20 € a year), probably Vercel Pro or another host (Vercel Hobby is for non-commercial use), the Firebase Blaze plan if image uploads are wanted, and CMI or PayPal fees for real card payments.

## Handover checklist

Credentials are handed over in person or through a password manager, never in the repository, email or chat.

| Item | Holder today | To hand to |
| --- | --- | --- |
| GitHub repository `Aress07/jlm-website` (the deployed one) | Taha (Aress07) | To be named by the board |
| GitHub repository `anicekarim06-commits/jlm-website` (behind the deployed repository; it has none of the Phase 4 work) | Its owner | Decide whether to update it or archive it |
| Vercel project `aress07s-projects/jlm-website` | Taha | To be named by the board |
| Stripe test account | Taha | Treasurer |
| Firebase project | Not created yet | To be named by the board |
| SMTP (Gmail) account for form notifications, if configured in Vercel | Unconfirmed | To be named by the board |
| Admin accounts on the site | None in production yet | Created from Utilisateurs once Firebase is connected |

- [ ] Every account above has a named holder on the board.
- [ ] Two people can deploy (Vercel) and two can administer the site.
- [ ] The board guide has been walked through with at least one board member (T4.6).

## Lessons learned

1. **Check the starting point before planning.** The plan assumed Gate 2 was done; the repository was empty on 19 Nov. Building the foundation and Phase 3 at once is why CI was never set up.
2. **Run against real data early.** Several bugs only showed up when the stack first ran with the emulators: seeding could not run, every pledge would have failed on optional fields, editors could write campaigns, four admin list pages crashed, and one validation error wiped every admin form.
3. **Automated accessibility and performance checks pay off.** axe in FR and AR caught contrast and labelling issues; Lighthouse caught a 0.99 layout shift that only Arabic pages had.
4. **Framework upgrades change defaults quietly.** Next 16 renamed middleware to proxy, deprecated `priority` on images, and React 19 resets forms after an action; each caused a real bug here.
5. **Measure performance off the development laptop.** Local Lighthouse runs varied by 30+ points; use PageSpeed Insights or a dedicated machine for budget decisions.
6. **Board inputs are on the critical path.** Bank details, legal name, translations, photos and project texts never arrived; the site ships with fallbacks, and launch waits on them.

## Still open

| Item | Who | Notes |
| --- | --- | --- |
| Connect a Firebase project | Dev + board | Turns the admin on; deploy `firestore.rules`, `pnpm seed`, `pnpm make-admin`. |
| Home LCP 2.8–3.1 s vs 2.5 s budget | Dev | Re-measure with PageSpeed Insights first (`docs/PHASE4_QA.md`). |
| Manual keyboard and screen-reader pass (T4.3) | A member with NVDA or VoiceOver | |
| Real-device check: Android on slow 3G, Samsung Internet (T4.1/T4.2) | A member with a phone | |
| Security checklist sign-off by two members (T4.4) | Two members | `docs/PHASE4_QA.md` |
| Admin training session; a member publishes a post alone in under 15 minutes (T4.6) | Board + dev | Board guide with screenshots is ready |
| Approve and post the announcement (T4.7) | Board | `docs/LAUNCH_KIT.md` |
| Bank details, legal name, CNDP, contacts, brand colours, photo consent, translations, project texts | Board | `docs/OPEN_QUESTIONS.md` |
| Signed handover (this document) | Board | Below |

## Sign-off

| Role | Name | Date | Signature |
| --- | --- | --- | --- |
| Board (president or delegate) | | | |
| Project lead | | | |

## Update 2026-12-16: accounts now exist

| Account | Owner (email only, passwords are in the private credentials file) | Notes |
|---|---|---|
| Firebase `jlm-website-41b37` (Spark) | taha.mahha21@gmail.com | add a board account as second Owner |
| Vercel `jlm-website-lilac` (Hobby) | aress07 (taha.mahha21@gmail.com) | deploys from GitHub `Aress07/jlm-website` main |
| Stripe test sandbox "taha sandbox" | taha.mahha21@gmail.com | test mode only |
| First site admin | taha.mahha21@gmail.com | Firebase email/password, role `admin` |

French team guide: `docs/handover/guide.html` (PDF built with `node scripts/build-handover-pdf.mjs`).
