# Renewal Relay — Devpost description draft (not yet submission-ready)

Renewal Relay is a browser-first renewal preparation workspace for SaaS customer success managers and procurement reviewers. It connects evidence-based account preparation with a buyer-side checklist while keeping commercial decisions under human control.

## Technological Implementation
Two HTTPS-hosted websites publish public agent definitions and execute the currently supported declarative graph locally in the browser; the scripted demo requires no login or key. Consent-based cross-origin discovery, separate minimized handoff, bounded execution, public metadata retrieval without credentials, and a local read-only evidence action have been implemented and tested; the required official specification revision, genuine model-driven execution and independent reference-runtime compatibility remain to be verified.

## Design
A first-time visitor can load a fictional account, inspect four evidence cards, generate a prioritized action plan and unsent email, request a buyer checklist, and review or export a combined decision packet. Desktop/mobile Chromium journeys, keyboard navigation, light/dark themes, accessibility checks, and three local Lighthouse runs support the design; real-device and other-browser testing are still pending.

## Potential Impact
The audience is SaaS renewal managers who reconcile renewal deadlines, adoption signals, support cases and stakeholder concerns before contacting a customer. The demonstrated workflow consolidates those four signals into one inspectable plan and buyer checklist; time savings and user outcomes have not yet been measured, and the reusable graph/contract checker must be published in the public source repository before submission.

## Quality of the Idea
Rather than providing a generic chatbot, Renewal Relay lets distinct seller and buyer sites expose their own browser-executable networks and review the same minimized attention categories. Consent and privacy boundaries preserve organizational independence; independently authored peer compatibility and stronger network identity/provenance are still important next steps.

## Links
- Live seller: https://renewal-relay-prototype.vercel.app/
- Live buyer: https://buyer-relay-prototype.vercel.app/peer/
- Seller public network: https://renewal-relay-prototype.vercel.app/renewal_relay.network.json
- Official specification: https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md
- Reusable checker: community/validate-spec.mjs and community/validate-contracts.mjs in development source; public link pending.

Development assistance included AI. The entrant must review the project, confirm original contributions and eligibility, and narrate the demonstration personally. This description must be revised after outstanding checks; do not submit it as evidence of full conformance.
