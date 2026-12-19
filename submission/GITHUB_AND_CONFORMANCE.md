# GitHub handover and Stage 1 release gates

## GitHub repository
Create an empty repository under the entrant's GitHub account, named `renewal-relay`. Review source and contribution/eligibility first; publish as public with the included MIT license only after approval. Do not add credentials, real account information, or personal assessment notes. Keep the two Vercel preview URLs until verified final endpoints exist.

Local clone or extracted release:
1. Install Git, Node.js 24 and Python 3.
2. In a terminal in the source directory, run `npm ci`, `npm run coverage`, `npm run validate`, `npm run lint`, `npm run html` and `npm run contracts`.
3. If extracted from an archive without .git, initialize: `git init -b main`, `git add .`, `git commit -m "Renewal Relay development candidate"`.
4. Authenticate GitHub through Git Credential Manager or `gh auth login` locally; never paste a password or token in chat.
5. Add the empty repository as origin: `git remote add origin https://github.com/YOUR_USERNAME/renewal-relay.git` (inspect any existing remote first), then `git push -u origin main`.
6. Confirm the code and Actions workflows are visible. Check the OS/browser CI jobs; do not claim a pass until the runs finish.

## Official Stage 1 gate

Sources (checked Dec 19): upstream README, conformance/how_it_works.md, agentify-website/SKILL.md, challenge rules.
- https://github.com/cognizant-ai-labs/agentic-web
- https://github.com/cognizant-ai-labs/agentic-web/tree/main/conformance
- https://cognizant-agenticweb.devpost.com/rules

Obtain an unmodified official repository checkout, record the exact commit hash and determine the required challenge-start specification revision. Verify license and preserve attribution.
Existing prototype stays intact. Build a new reference-runtime integration in a separate directory/branch, then migrate the reviewed UI and site actions. The agentify documentation builds published artifacts from site actions, network and manifest; do not hand-wave discovery or bridge functionality. Validate grounded capability calls, model streaming, permitted peers, user approval and key isolation. Preserve no-cost scripted demo as a clearly identified fallback; it cannot establish model conformance.

From the trusted official checkout (Node >=22, Chrome/Chromium):
```sh
node conformance/check_site.mjs https://renewal-relay-prototype.vercel.app/
node conformance/check_site.mjs https://buyer-relay-prototype.vercel.app/peer/
```
These are commands to run once official code is available, not executed results. Use the official instructions for any optional test key; do not reuse a production key, commit it, or pay without explicit approval. Record full output, exit status, checker commit, exact URLs and whether the real model request was skipped. Resolve every failure and repeat after deployment. A skipped real request is not proof of live inference.
Official source acquisition is still blocked by certificate verification in this environment. Do not disable TLS verification. The official checker must be downloaded or obtained through an authorized GitHub connection.

## Video and feedback
The entrant should run a fictional example and supply one authentic original renewal scenario or product improvement to implement, review the resulting code, and personally record the final under-two-minute browser demo with narration. Collect real voluntary feedback separately; do not fabricate adoption or time-saved evidence. Four local draft UI captures are included in previews; replace them with screenshots from the final tested deployed site. Submit only after the entrant approves the final public repository, site URL, description, video and evidence.
