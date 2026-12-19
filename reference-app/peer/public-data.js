export const guidance = Object.freeze([
  {
    "id": "B1",
    "title": "Budget and authority",
    "detail": "Confirm written budget approval and identify the authorized approver."
  },
  {
    "id": "B2",
    "title": "Seat demand",
    "detail": "Reconcile requested licenses with actual business need and expected adoption."
  },
  {
    "id": "B3",
    "title": "Support status",
    "detail": "Confirm unresolved issues, escalation owner, and support obligations."
  },
  {
    "id": "B4",
    "title": "Timeline",
    "detail": "Verify contract notice dates and procurement lead time."
  }
]);
export function getGuidance(){return {ok:true, source:"Public Buyer Relay guidance", items:structuredClone(guidance), limitation:"No approval, pricing or outbound action is inferred."};}
