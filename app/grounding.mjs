// Read-only, schema-constrained local capability. Never includes account names or free text.
export function createEvidenceAction(evidence) {
  if (!Array.isArray(evidence) || evidence.length > 20)
    throw Error("Evidence ledger invalid");
  const snapshot = evidence.map((e) => ({
    id: String(e.id),
    fact: String(e.fact),
    flag: Boolean(e.flag),
  }));
  const allowed = new Set(snapshot.map((e) => e.id));
  return {
    name: "website_read_evidence",
    description:
      "Read selected non-sensitive evidence records from the current local account ledger.",
    effect: "read",
    parameters: {
      type: "object",
      properties: {
        ids: {
          type: "array",
          items: { type: "string" },
          minItems: 1,
          maxItems: 20,
        },
      },
      required: ["ids"],
      additionalProperties: false,
    },
    handler(args) {
      if (
        !args ||
        Object.keys(args).length !== 1 ||
        !Array.isArray(args.ids) ||
        !args.ids.length ||
        args.ids.length > 20 ||
        new Set(args.ids).size !== args.ids.length ||
        args.ids.some((id) => typeof id !== "string" || !allowed.has(id))
      )
        throw Error("Invalid evidence action arguments");
      return args.ids.map((id) => ({ ...snapshot.find((e) => e.id === id) }));
    },
  };
}
export function readEvidence(action, args, trace = () => {}) {
  if (
    !action ||
    action.name !== "website_read_evidence" ||
    action.effect !== "read"
  )
    throw Error("Capability unavailable");
  const result = action.handler(args);
  trace(
    "Read-only site action",
    action.name + " · " + result.map((x) => x.id).join(", "),
  );
  return result;
}
export function validateHandoff(packet) {
  if (
    !packet ||
    Object.keys(packet).some(
      (k) => !["version", "evidence", "questions"].includes(k),
    ) ||
    packet.version !== 1 ||
    !Array.isArray(packet.evidence) ||
    !Array.isArray(packet.questions) ||
    packet.evidence.length !== 4 ||
    packet.questions.length !== 3
  )
    throw Error("Invalid handoff packet");
  const expected = {
    E1: "timing",
    E2: "adoption",
    E3: "support",
    E4: "sentiment",
  };
  if (
    new Set(packet.evidence.map((e) => e?.id)).size !== 4 ||
    packet.evidence.some(
      (e) =>
        !e ||
        Object.keys(e).some(
          (k) => !["id", "category", "attention"].includes(k),
        ) ||
        !/^E[1-4]$/.test(e.id) ||
        expected[e.id] !== e.category ||
        typeof e.attention !== "boolean",
    ) ||
    packet.questions.some((q, i) => q !== QUESTIONS[i])
  )
    throw Error("Invalid handoff packet");
  return true;
}
const QUESTIONS = [
  "Who owns the renewal decision?",
  "What documentation is needed before approval?",
  "What licensing and support assumptions need confirmation?",
];
export function buildHandoff(plan) {
  const category = {
    E1: "timing",
    E2: "adoption",
    E3: "support",
    E4: "sentiment",
  };
  const questions = [...QUESTIONS];
  const packet = {
    version: 1,
    evidence: plan.evidence.map((e) => ({
      id: e.id,
      category: category[e.id],
      attention: e.flag,
    })),
    questions,
  };
  validateHandoff(packet);
  return packet;
}
