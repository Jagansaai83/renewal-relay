# Reference-runtime candidate (local development only)
The original deployed prototype is unchanged. This separate directory integrates the Cognizant reference browser runtime without edits, from official checkout b33d11b22326668f030ab7496083980b0b6fc5db. The archive does not contain commit history, so challenge-start specification revision remains to be established.

The seller form derives four anonymous risk flags from editable signals. The website action reads only the flags and priority, not names, notes or exact numeric values. No account-specific action is shared via a bridge. Seller and buyer each offer a public checklist action that the exact other origin can read after consent. Requests to partners are restricted to a single public query in each direction with a visitor approval every time; no account data is forwarded. No writes, orders, emails, or external commitments. The reference runtime sends messages and selected tool data to the visitor's model provider and stores provider profiles in the browser, including a loopback-host cookie; use only a synthetic key for local tests. Delete any saved setup and close the tab after using the real model on production.

## Run on the developer's computer
Requires Node 24 and the official repository checked out next to this project's folder (the user has `agentic-web-official`). In separate terminals, from the root of this project's repository:
```
node ../agentic-web-official/skills/agentify-website/scripts/serve_site.mjs reference-app/seller --port 8891
node ../agentic-web-official/skills/agentify-website/scripts/serve_site.mjs reference-app/peer --host localhost --port 8892
```
Open http://127.0.0.1:8891/ and http://localhost:8892/. Do not use the same host name for both on loopback. For scripted local conformance (requires Chrome):
```
node ../agentic-web-official/conformance/check_site.mjs http://127.0.0.1:8891/ --local-site --scripted-only
node ../agentic-web-official/conformance/check_site.mjs http://localhost:8892/ --local-site --scripted-only
```
Alternatively, manually trigger the "Official reference conformance (local scripted)" GitHub Actions workflow after publishing this branch. It checks the pinned reference code before running both. This is not the final judging run or a live model test.
## Evidence
Both official network builds and generated-file checks pass; the build emits a no-CRUSE warning (optional generative UI disabled intentionally). Browser test used an intercepted synthetic model stream: actual tool receipt, blocked out-of-policy request before contact, approved cross-site network fetch and buyer read receipt, no authorization or cookie sent to buyer origin. The official full local checker failed to initialize because the execution environment denied os.networkInterfaces(); not a verdict on either site. The error log is preserved. UI screenshot is a mock-model test artifact, not submission footage. Both runtime trees are byte-identical to upstream. Apache 2.0 runtime and upstream license are retained; original app MIT.
## Remaining
Validate real model behavior and actual external interoperability; consent denial/reverse path in reference runtime, mobile/cross-browser, trust and security review; verify exact challenge-start specification, change both partner URLs/origin allowlists/bridge callers to HTTPS production, build generated files again; configure CORS on public artifacts, allow framing on bridge only, worker isolation as official hosting guide. Deploy to two origins and run official checker on hosted sites. Do not submit this local candidate as-is.

Latest regression: explicit visitor denial sends no requests to peer; 390px viewport fits without horizontal overflow. No persistent "Always allow" button is offered by our mount; each approved request is one-time. Reverse direction and real provider are still unverified.
