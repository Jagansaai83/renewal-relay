# Current architecture and boundaries
```mermaid
flowchart LR
 F[Account form] --> E[Evidence ledger]
 E --> G[Typed local evidence reader]
 G --> R[Bounded browser runtime]
 J[Public manifest and graph] --> R
 R --> D[Scripted adapter]
 R -->|explicit consent| M[Selected inference provider]
 U[User-approved peer URL] --> P[Public artifacts without credentials]
 P --> R
 E -->|category and boolean only| H[Optional handoff]
 H --> R
 R --> V[Human review and export]
```
No backend, no credential persistence or outbound business writes. Runtime is a constrained subset,
not the upstream reference runtime. Refuse unknown agent fields and cyclic graphs; bounded streamed
artifact downloads, model responses and execution deadlines. Denied consent means no contact.
HTTP errors, malformed responses or failures leave no previous plan available as a fresh result.
Cross-origin metadata fetches omit credentials and reject redirects. Inference sends text only to
the selected provider after consent. Browser offline after initial page load still supports demo;
offline reload not implemented. No claim that private customer data may safely be used.
