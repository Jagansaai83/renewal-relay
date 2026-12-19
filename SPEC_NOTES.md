# Working specification checklist (not a certification)
Source: https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md (MVP 0.3, 18 Nov 2026, retrieved 19 Dec). Competition requires the version at submission-period start; that snapshot is unresolved. The following is a paraphrase of retrieved sections; not a complete normative extraction.

1. Portable data model, named graph, public JSON / HOCON, front agent and callable definitions: basic graph checks pass; complete Neuro SAN schema unverified.
2. Public network artifact without local path, unresolved substitutions or executable code: original examples use JSON; limited validator rejects executable definitions and unsupported tool references.
3. Schema-compatible inputs and outputs: starter agent parameters declared; full input/output validation not implemented.
4. Browser execution, validation, internal delegation, bounded history, tool calls, streaming, error propagation: internal delegation and limits tested; streaming and full model-driven selection unimplemented.
5. Grounded MCP baseline, discovery consent, tool arguments, and authenticated invocation: not implemented.
6. Registered local site actions, typed args, user-confirmed writes and receipts: no model actions implemented; UI review is browser-local only.
7. Peer URL resolution exact export name, manifest and resolved artifact, use caller model and budget: tested with mocked HTTP and separate network definitions. Runtime supports limited graphs; no general remote execution.
8. Peer per-contact consent, origin policy, redirect handling, credentials omission: consent displayed for each cross-origin fetch; redirects rejected. Manifest allowed_peers policy enforcement not fully implemented.
9. Private context deny by default, explicit allow rules and destination-specific scopes: no private context is forwarded or accepted by the implementation; named allow rules not implemented.
10. CORS/HTTPS publication and links.json: local/public JSON planned; public reachability must be verified. links.json included; symbolic bindings not consumed by limited runtime.
11. Router model portability; caller's selected endpoint, key and credential isolation; missing key stops: mocked OpenAI client test passes; Anthropic/Otari direct adapters unverified, real CORS and live inference untested.
12. Optional coded-tool bundling and isolation, SRI: unsupported, rejected by limited graph validation; general schema support incomplete.
13. Execution depth, time, concurrency, and size ceilings: graph cycles rejected, call budget and timeout in code, bounded response/metadata sizes; adversarial timeout test and comprehensive limits incomplete.
14. Outcome truthfulness, no unsafe retries, fail closed, telemetry and human reviews: modeled errors are surfaced; no external writes. Broader hostile definition and prompt injection hardening pending.
15. Demonstrate two-agent network on HTTPS, browser default router, real grounded tool, approved second origin, private-context isolation and negative cases: partial unit/mock demonstration only; full gate OPEN.

Validator command: npm run validate. It checks a limited subset and prints unverified items explicitly; it does not certify compliance.
