export const guidance = Object.freeze([
  {
    "id": "R1",
    "title": "Adoption",
    "detail": "Review utilization and identify onboarding blockers."
  },
  {
    "id": "R2",
    "title": "Support",
    "detail": "Confirm outstanding cases and named escalation owner."
  },
  {
    "id": "R3",
    "title": "Timing",
    "detail": "Confirm the renewal decision date and contract notice deadline."
  },
  {
    "id": "R4",
    "title": "Stakeholders",
    "detail": "Validate sentiment and agree next steps in writing."
  }
]);
export function getGuidance(){return {ok:true, source:"Public Renewal Relay guidance", items:structuredClone(guidance), limitation:"No approval, pricing or outbound action is inferred."};}
