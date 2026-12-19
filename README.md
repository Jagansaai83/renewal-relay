# Renewal Relay / Buyer Relay
Evidence-led SaaS renewal preparation and a buyer-side procurement companion. Development candidate for the Open Agentic Web Challenge; **not yet submission-ready or certified conforming**.

## Quick start
Requires Python 3 or a static server. From this repository:
```
python -m http.server 8000 --directory app
```
Open http://localhost:8000/ and press Load fictional demo. Buyer companion is /peer/. Press Review & load peer and approve the shown public artifact contact. The scripted demo is free; no data is sent to an LLM. Selecting a live model sends text to that chosen provider and may cost money. Keys stay in tab memory only. Do not use real confidential customer data.

## Architecture
User form → evidence ledger → declarative agent network → browser runtime → specialist outputs → coordinator → human review/export.
Peer call: identify public export → consent → fetch manifest/JSON without credential → validate → run in caller browser with caller adapter.
The peer site is separate in path; different origins can host copies. Full protocol conformance requires reference runtime and current schema validation. No MCP or model-driven tool selection in this version. Do not describe scripted mode as live AI.

## Reuse
`community/validate-spec.mjs` is a limited portable graph sanity checker. Reuse `validateNetwork` and `loadNetwork` from `app/runtime.mjs` in other browser applications. No external dependencies.

## Tests
`npm test`, `npm run validate`. Browser smoke test: install Playwright and compatible browsers separately; run `node tests/browser.cjs`. See TESTING.md.

## Deploy
Deploy only the `app/` directory as a static website; Vercel config permits public JSON CORS. For GitHub Pages use repository settings → Pages → GitHub Actions (static workflow in this repo). Check actual CORS of your host.
Create public repo from this ZIP only after reviewing license and your contributions:
```
git init
git add .
git commit -m "Renewal Relay development candidate"
gh auth login
gh repo create renewal-relay --public --source=. --push
```
Then enable Pages in GitHub Settings. GitHub credentials are not required for local demo.

See DECISIONS.md, SPEC_NOTES.md, RULES_NOTES.md, TESTING.md, and submission/.

## Hosted development previews
- [Renewal Relay](https://renewal-relay-prototype.vercel.app/)
- [Buyer Relay](https://buyer-relay-prototype.vercel.app/peer/)
- [Public manifest](https://renewal-relay-prototype.vercel.app/agent-manifest.json)
These are development links, not a claim of official conformance. See JUDGING_REVIEW.md.

## Development quality tools
Node 24 and Python 3 are required for development (not for the hosted app).
Run `npm ci`, then `npm run lint`, `npm run html`, `npm run contracts`, `npm run coverage`,
`npm run validate`, `npm audit`, `npx playwright install`, `npm run e2e`, and `npm run lighthouse`.
The GitHub Actions matrix is configured but has not run remotely. In constrained Linux environments,
npm-distributed Chromium is an optional local fallback: extract with
`node --input-type=module -e "import chromium from '@sparticuz/chromium'; console.log(await chromium.executablePath())"`
then set CHROMIUM_EXECUTABLE to that path for Chromium-only Playwright tests. Use CHROME_PATH for Lighthouse.
See TESTING.md, JUDGING_REVIEW.md, ARCHITECTURE.md, REQUIREMENTS.md and USER_STUDY.md.

## GitHub handover
See [GitHub and official conformance steps](submission/GITHUB_AND_CONFORMANCE.md). The latest local core coverage is recorded in `evidence/node-coverage.log`. Draft screenshot previews are under `submission/previews/`; final screenshots must be captured after official conformance and deployment.
