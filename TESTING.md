# Verification results
- npm test (Node v24.24): 6 passed, 0 failed: graph validation, internal delegation, error/budget limits, reverse mock peer flow plus consent, selected provider auth isolation, credential clearing and rules.
- npm run validate: both graphs pass BASIC validator; official schema and full conformance remain unverified.
- Chromium Playwright attempt failed before launch: /usr/lib/chromium/chromium executable absent. Firefox/WebKit, responsive visual QA, screenshot capture, axe and Lighthouse: unverified, not passed.
- No installed external runtime dependencies. No package audit or formal secret scanner completed.
- Upstream Git clone failed certificate verification; GitHub CLI is unauthenticated. No public repository created.
- No paid/live LLM calls made. Model adapters tested only via mock (OpenAI-compatible). Live CORS unverified.

## Hosted prototype checks
Vercel production deployments returned READY for https://renewal-relay-prototype.vercel.app/ and https://buyer-relay-prototype.vercel.app/peer/.
A fresh cloud Chrome session verified first deployment: fictional data, High priority, evidence list, unsent email, review status, same-origin companion workflow. Subsequent tests confirmed consent-before-contact and two public JSON artifact fetches in each direction across these independent origins. This verifies selected desktop flows only, not the full test matrix.

## Improvement iteration
10 Node tests passed after adding schema-constrained local read capability, minimum-data handoff validation, category-specific peer output and four fictional priority cases. Cases validate rule behavior, not real-world effectiveness. Live model and full spec gates remain open.

Improved deployments both returned READY. A fresh page reload of Renewal Relay verified the demo, local read-only evidence action in trace, default second public origin, per-artifact consent, separate minimized-handoff approval, and buyer checklist customized to all four approved risk categories. No API key or live LLM call was used. This desktop smoke test does not establish full browser compliance.

## Production-quality iteration (19 Dec 2026)
- Installed exact-version dev tools and committed a package-lock; no third-party browser runtime dependencies.
- Node tests: 21 passed, including 1,100 seeded generated cases from fast-check. Deadline and response byte limits, integer/range validation, privacy packet schema, unknown fields, denial and slow consent regression covered.
- ESLint: zero errors, HTML Validate: zero errors after matching formatter style and documenting one API-key autocomplete exception; Ajv: all four local contract files pass. These are local contracts, not official conformance.
- npm audit returned zero known vulnerabilities at audit time (345 total dependencies, mostly development). This is not a full security certification.
- npm Playwright browser downloads returned 403. Used npm-distributed Chromium 158.0.8127.0 for actual local desktop/mobile emulation; 8 Playwright journeys pass, with consent denial before contact, export, keyboard skip, offline-after-load, dark/light and layout widths 360/390/768/1024/1440. Also separate browser.cjs smoke covered reverse direction.
- axe-core: dark theme badge contrast failure found and fixed; serious/critical violations zero on tested results in both themes. Manual screen-reader review and WCAG certification pending.
- Lighthouse CI: 3 mobile-profile local runs, performance/accessibility/best practices/SEO 100 each; median LCP 754.654 ms, CLS 0. No real-user metrics; desktop Lighthouse separate profile not run. Results pre final timeout-only patch.
- Screenshots visually inspected in desktop and mobile; mobile heading concatenation corrected after review and re-tested.
- Live deployment b21bd73: both Vercel targets READY, fresh Chrome demo and evidence cards verified; cross-origin flow found a timeout during human consent. Fixed per-artifact deadline creation after consent (469d990); local test added. Final production post-fix smoke not yet confirmed.
- Firefox/WebKit, real Android/iOS devices, Windows/macOS runner execution, full license audit, Gitleaks/OSV/Semgrep/ZAP scans, tested live inference, official reference conformance, external independent peer, and real user study: NOT VERIFIED. CI matrix is configured, not yet executed remotely.
- Official Git clone still fails certificate validation. No unsafe TLS bypass. Need official source ZIP and required revision. No public GitHub repo yet.
- Final timeout fix: 8/8 local Playwright journeys passed again; Node coverage 95.35% lines, 84.54% branches, 92.73% functions (business/runtime modules, UI excluded from Node coverage). Branch target 85% narrowly missed.
- Both post-fix Vercel deployments READY (dpl_GjV8Kouxjjzd7X8FLwpr9Rq83bze and dpl_2o1m5AnjNyHEQcdLcJ9bargDYQRE). Fresh reload in cloud Chrome verified demo, both approved public artifact fetches, separate minimized handoff, buyer checklist and renewed review requirement. This is a real production scripted-mode smoke test, not live-model verification or independent peer conformance.

## GitHub handover preparation
- 24 of 24 Node tests passed after new URL/response/deadline and mocked Anthropic transport/error coverage. Coverage for tested core modules: 100% lines, 90.65% branches, 96.36% functions; UI is excluded. ESLint passed.
- Four actual local Chromium screenshots captured with synthetic example data (desktop landing, demo, consented peer output, mobile emulation). They are draft submission previews, not evidence of live model inference or final production screenshots.
- Official conformance checker instructions documented in submission/GITHUB_AND_CONFORMANCE.md; checker still not run.
