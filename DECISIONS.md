# Project decisions (technical assistance; entrant review required)
Date: 19 December 2026. Scores are internal assumptions, not judging results.

| Candidate | Technical | Design | Impact | Idea | Feasible | Total |
|---|---:|---:|---:|---:|---:|---:|
| Renewal Relay / buyer peer | 8 | 8 | 9 | 8 | 9 | 42 |
| Community service navigator | 8 | 7 | 9 | 7 | 8 | 39 |
| Source attribution exchange | 8 | 7 | 8 | 8 | 7 | 38 |
| Agent network validator | 9 | 6 | 8 | 7 | 8 | 38 |
| Local shop guide | 7 | 8 | 7 | 6 | 9 | 37 |
| Skills learning peer | 7 | 8 | 7 | 6 | 8 | 36 |

Selected Renewal Relay because the entrant's real SaaS renewal background can inform the product and the standalone buyer-side checklist demonstrates different organizations' incentives. This is a technical proposal, not evidence of the entrant having conceived all aspects or customer validation. The entrant should contribute their own scenarios and review the product.
- No backend; no user account or secret required for scripted demo.
- Evidence IDs are tied to form facts; flags are not probabilities.
- Peer exchange: fetch public data after consent, execute limited graph locally. No remote actions.
- Rules and spec as supplied/retrieved prevail; upstream Git clone failed certificate verification and baseline at start of competition not reconstructed. Use upstream runtime for full conformance.
- BYOK stored in memory, cleared on request; no persisted key.
- No actual customer data; no outbound email, purchase, or financial commitments.

## QA iteration
- Keep dependency-free static production app; use pin-locked developer tooling only.
- Add property-based testing and separate Ajv contract validator; state explicitly that local schema is not the upstream schema.
- Browser CDN denied; use npm-distributed Chromium locally, preserve normal multi-browser CI configuration.
- Fix accessibility contrast and UI overflow, add peer receipt to export and invalidate prior review.
- Network deadline starts after human consent; no attempt to bypass GitHub certificate validation.
