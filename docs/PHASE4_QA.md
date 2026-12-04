# Phase 4 QA record (T4.1 to T4.5)

Results from 4 December 2026, against the live prototype (https://jlm-website-lilac.vercel.app, no-database mode) and a local production build backed by the Firebase emulators. Commands are in the last section so anyone can re-run them.

## T4.1 Functional and cross-browser testing

| Suite | Browsers | Result |
| --- | --- | --- |
| Public routes in FR and AR with axe (`gate3-routes`), Home sections, structured data, locale navigation, security headers | Chromium, Firefox, WebKit (Safari), Pixel 7 (Android Chrome), iPhone 14 (Safari iOS) | 247 / 248 passed. The one failure was a WebKit timing flake under load; it passed 3/3 on re-run and the wait was lengthened. |
| Admin: roles and 403, row editors, figures / flagship / partners / users, drafts and preview, payments, sign-in through the login page | Chromium (desktop) | 20 / 20 passed |
| J1 pledge journey (FR and AR) with donations switched on | Chromium, Pixel 7 | 4 / 4 passed (Arabic test locator fixed; it had never run before) |
| Unit tests | Node | 72 / 72 passed |
| Firestore rules | Emulator | 14 / 14 passed |

Found and fixed during T4.1: the Contact button of the closing call-to-action fell to 4.19:1 contrast on narrow iPhones (axe), and `/admin` returned a 500 on the live site.

Not covered: Samsung Internet cannot be driven by Playwright; it is Chromium-based, so the Pixel 7 run is the closest stand-in. A check on a real Samsung phone is still worth doing.

## T4.2 Mobile and low-bandwidth (Lighthouse, mobile profile)

Lighthouse 12.6.1, simulated mid-range phone on slow 4G, run from a laptop against the live site. Scores are medians of 3 runs unless noted.

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| `/fr` (Home) | 65–96 (noisy) | 100 | 100 | 69 | 2.8–3.1 s | 0 |
| `/ar` (Home) | 54–80 (noisy) | 100 | 100 | 69 | 3.1 s | 0 (was 0.99) |
| `/fr/projects/iqraa` | 74–98 | 100 | 100 | 69 | 2.3–3.0 s | 0 |
| `/ar/projects/iqraa` | 98 | 100 | 100 | 69 | 2.3–2.4 s | 0 |
| `/fr/donate/ramadan-2027` | 97–98 | 100 | 100 | 69 | 2.2 s | 0 |
| `/fr/id` | 83–98 | 100 | 100 | 69 | 2.3–2.5 s | 0 |

JavaScript per page: 144–149 KB gzipped on every public page (budget 150 KB; `pnpm measure:js`).

- **SEO 69 is intended**: the prototype is deliberately not indexed (`SITE_NOINDEX=true`, `robots.txt` disallows all). Turning it off for a real launch lifts this score.
- **Fixed**: Arabic pages shifted by up to 0.99 CLS when the Cairo font swapped in late. Cairo now uses `display: "optional"` and includes the latin subset; 12/12 runs at CLS 0.
- **Fixed**: the hero image used Next's deprecated `priority` prop, which no longer sets `fetchpriority="high"`.
- **Open**: Home's LCP (the hero photo on phones) is 2.8–3.1 s against the 2.5 s budget, almost all "render delay" after the image has loaded. Total blocking time on this laptop swung from 60 ms to 2.4 s between identical runs, so the cause cannot be pinned down here. Re-measure with PageSpeed Insights (Google's machines; the keyless daily quota was exhausted on 4 Dec). If confirmed, the likely fix is a smaller hero image on phones so the headline becomes the largest element.
- **Not done**: a check on a real mid-range Android phone over throttled 3G (needs a person and a device).

## T4.3 Accessibility

- axe (WCAG 2.2 AA tags) passes on every public route in FR and AR, on five browser profiles.
- Lighthouse accessibility: 100 on every page measured.
- Admin forms: every FR/AR/EN input now has an accessible name; validation errors are announced (`role="alert"`) and name the field and line.
- **Not done**: a manual keyboard and screen-reader pass on Home, a campaign page, Join and the admin post editor. This needs a person with NVDA or VoiceOver.

## T4.4 Security and privacy checklist

| Check | Result |
| --- | --- |
| Firestore rules tests | 14/14 pass. Pledges, contact messages and join requests are server-only; payment secrets (`secrets/payments`) are unreadable even by an admin's browser. |
| Security headers | CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` on every response; HSTS from Vercel. No CSP violations on public pages or the admin sign-in. |
| Dependency audit | `pnpm audit --prod`: 4 high + 1 low advisories (transitive, via firebase) fixed with overrides; now clean. |
| Form abuse | Turnstile on contact, join and pledge forms; IP rate limit confirmed on pledges (5 per 10 minutes returned "Too many requests" during testing); honeypot field. |
| Pledge access | Pledge data only through the Admin SDK; the CSV export returns 403 to non-admins; admin pages enforce roles server-side (403 screen). |
| Secrets | No secrets in the repository; Stripe keys only in Vercel env vars or `secrets/payments`; only Stripe test keys are accepted; GitHub push protection is on. |
| Admin accounts | One account per person; role changes and deactivation revoke sessions; no self-lockout. |
| Privacy policy review | **Not done**: needs the board (legal name, CNDP question, OPEN_QUESTIONS #1 and #8). |
| Sign-off by two members | **Not done**: needs two people. |

## T4.5 Deployment

- Live at https://jlm-website-lilac.vercel.app (Vercel Hobby, production branch `main` of the `Aress07/jlm-website` repository). No domain: it is a prototype (DECISIONS, 4 Dec).
- No-database mode: public site, Stripe test-mode card payments, admin shows "prévue en phase 4". Connecting a Firebase project (env vars on Vercel, deploy `firestore.rules`, `pnpm seed`, `pnpm make-admin`) turns the admin on with no code change.
- Rollback: Vercel keeps every deployment; Project > Deployments > a previous one > "Instant Rollback" restores it. Not exercised on production.
- Not set up: analytics (needs a Cloudflare account; BACKLOG), uptime monitoring, backups (no production database yet).

## How to re-run

```
pnpm build && pnpm start                    # local production build
pnpm emulators && pnpm seed                 # Firebase emulators + content
pnpm test                                   # unit
FIRESTORE_EMULATOR_HOST=127.0.0.1:8081 npx vitest run tests/unit/firestore.rules.test.ts
pnpm e2e                                    # public suites, every browser project
E2E_AUTH_EMULATOR_HOST=127.0.0.1:9099 pnpm e2e:admin
pnpm measure:js                             # JS budget
E2E_BASE_URL=https://jlm-website-lilac.vercel.app pnpm e2e --project=chromium
pnpm audit --prod
```
