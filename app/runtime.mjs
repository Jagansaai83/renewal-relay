import { readJson, withDeadline } from "./safety.mjs";
const isObject = (v) =>
  v !== null && typeof v === "object" && !Array.isArray(v);
export function validateNetwork(graph, front) {
  if (
    !isObject(graph) ||
    !Array.isArray(graph.tools) ||
    !graph.tools.length ||
    graph.tools.length > 20
  )
    throw Error("Invalid agent network");
  const names = new Set();
  for (const a of graph.tools) {
    if (
      !isObject(a) ||
      typeof a.name !== "string" ||
      !/^[a-zA-Z][a-zA-Z0-9_]{0,63}$/.test(a.name) ||
      names.has(a.name) ||
      typeof a.function?.description !== "string" ||
      typeof a.instructions !== "string" ||
      a.instructions.length > 12000 ||
      Object.keys(a).some(
        (k) => !["name", "function", "instructions", "tools"].includes(k),
      )
    )
      throw Error("Invalid or unsupported agent definition");
    names.add(a.name);
    if (a.tools && !Array.isArray(a.tools)) throw Error("Invalid tool list");
  }
  if (!names.has(front)) throw Error("Missing front agent");
  for (const a of graph.tools)
    for (const t of a.tools || [])
      if (typeof t !== "string" || !names.has(t))
        throw Error("Unsupported or missing tool: " + String(t));
  const by = new Map(graph.tools.map((a) => [a.name, a]));
  const path = new Set(),
    done = new Set();
  function visit(n) {
    if (path.has(n)) throw Error("Cyclic network");
    if (done.has(n)) return;
    path.add(n);
    for (const t of by.get(n).tools || []) visit(t);
    path.delete(n);
    done.add(n);
  }
  for (const n of names) visit(n);
  return true;
}
function urlSafe(s, base) {
  const u = new URL(s, base);
  if (u.username || u.password || u.hash || u.search)
    throw Error("Use a clean URL without credentials, queries, or fragments");
  if (
    u.protocol !== "https:" &&
    !(
      u.protocol === "http:" &&
      ["localhost", "127.0.0.1", "[::1]"].includes(u.hostname)
    )
  )
    throw Error("HTTPS required outside local development");
  return u;
}
export async function readPublic(
  url,
  {
    fetcher = fetch,
    consent = async () => false,
    ownOrigin,
    signal,
    timeoutMs = 15000,
    trace = () => {},
  } = {},
) {
  const u = urlSafe(url);
  if (u.origin !== ownOrigin) {
    if (
      !(await consent({
        origin: u.origin,
        url: u.href,
        purpose: "Download public agent metadata (no credentials)",
      }))
    ) {
      trace("Consent denied", u.origin);
      throw Error("Peer contact denied");
    }
    trace("Consent granted", u.origin);
  }
  const requestDeadline = AbortSignal.timeout(timeoutMs);
  const requestSignal = signal
    ? AbortSignal.any([signal, requestDeadline])
    : requestDeadline;
  const r = await fetcher(u.href, {
    method: "GET",
    credentials: "omit",
    redirect: "error",
    signal: requestSignal,
    headers: { Accept: "application/json" },
  });
  if (!r.ok) throw Error("Public artifact could not be loaded");
  const json = await readJson(r);
  trace("Public artifact loaded", u.pathname);
  return json;
}
export async function loadNetwork(networkURL, opts = {}) {
  const u = urlSafe(networkURL);
  const name = u.pathname.split("/").filter(Boolean).at(-1);
  if (!name) throw Error("Network name required");
  const base = new URL("./", u);
  const m = await readPublic(new URL("agent-manifest.json", base), opts);
  if (!Array.isArray(m.networks)) throw Error("Invalid manifest");
  const matches = m.networks.filter((x) => x.name === name);
  if (matches.length !== 1) throw Error("Exact network not found");
  const n = matches[0];
  if (typeof n.hocon !== "string" || typeof n.front_man !== "string")
    throw Error("Invalid manifest entry");
  const g = await readPublic(urlSafe(n.hocon, base), opts);
  validateNetwork(g, n.front_man);
  return { graph: g, front: n.front_man, name, origin: u.origin };
}
export function createKeySession() {
  let config = null;
  return {
    set(c) {
      config = {
        provider: c.provider,
        endpoint: c.endpoint,
        model: c.model,
        key: c.key,
      };
    },
    get() {
      return config ? { ...config } : null;
    },
    clear() {
      config = null;
    },
  };
}
export function createModelAdapter(config, fetcher = fetch) {
  const endpoint = urlSafe(config.endpoint);
  if (!config.key || !config.model) throw Error("Model and key are required");
  if (!["openai", "anthropic", "otari"].includes(config.provider))
    throw Error("Unsupported provider");
  return async ({ instructions, request, signal }) => {
    const anth = config.provider === "anthropic";
    const headers = anth
      ? {
          "x-api-key": config.key,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
          "Content-Type": "application/json",
        }
      : {
          Authorization: "Bearer " + config.key,
          "Content-Type": "application/json",
        };
    const body = anth
      ? {
          model: config.model,
          max_tokens: 1500,
          system: instructions,
          messages: [{ role: "user", content: request }],
        }
      : {
          model: config.model,
          max_tokens: 1500,
          messages: [
            { role: "system", content: instructions },
            { role: "user", content: request },
          ],
        };
    const r = await fetcher(endpoint.href, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      credentials: "omit",
      redirect: "error",
      signal,
    });
    if (!r.ok)
      throw Error(
        "Model request failed (HTTP " +
          r.status +
          "). Check model, key and provider CORS.",
      );
    const j = await readJson(r, 1000000);
    const output = anth
      ? j.content
          ?.filter((x) => x.type === "text")
          .map((x) => x.text)
          .join("\n")
      : j.choices?.[0]?.message?.content;
    if (typeof output !== "string" || !output.trim())
      throw Error("Model returned no text");
    return output.slice(0, 12000);
  };
}
export async function executeNetwork(
  network,
  request,
  { adapter, trace = () => {}, maxCalls = 8, timeout = 45000 } = {},
) {
  validateNetwork(network.graph, network.front);
  if (typeof request !== "string" || request.length > 12000)
    throw Error("Invalid request");
  const by = new Map(network.graph.tools.map((a) => [a.name, a]));
  let count = 0;
  const control = new AbortController();
  if (
    !Number.isInteger(maxCalls) ||
    maxCalls < 1 ||
    maxCalls > 50 ||
    typeof adapter !== "function"
  )
    throw Error("Invalid execution options");
  async function execute(name) {
    if (++count > maxCalls || control.signal.aborted)
      throw Error("Execution budget exceeded");
    const agent = by.get(name);
    trace("Agent started", name);
    const results = [];
    for (const t of agent.tools || [])
      results.push({ agent: t, result: await execute(t) });
    const safeRequest = JSON.stringify({ request, delegated: results });
    const answer = await adapter({
      name,
      instructions: agent.instructions,
      request: safeRequest,
      signal: control.signal,
    });
    if (control.signal.aborted) throw Error("Execution timeout");
    if (typeof answer !== "string" || !answer.trim() || answer.length > 12000)
      throw Error("Invalid agent response");
    trace("Agent completed", name);
    return answer;
  }
  return withDeadline(() => execute(network.front), timeout, control);
}
export function evidencePlan(v) {
  if (
    typeof v.name !== "string" ||
    !v.name.trim() ||
    v.name.length > 150 ||
    !Number.isInteger(v.days) ||
    !Number.isFinite(v.usage) ||
    !Number.isInteger(v.cases) ||
    v.days < 0 ||
    v.days > 3650 ||
    v.usage < 0 ||
    v.usage > 100 ||
    v.cases < 0 ||
    v.cases > 10000 ||
    !["Unknown", "Concerned", "Positive", "Neutral"].includes(v.sentiment)
  )
    throw Error("Check account details");
  const evidence = [
    { id: "E1", fact: "Renewal in " + v.days + " days", flag: v.days <= 30 },
    {
      id: "E2",
      fact: "License utilization " + v.usage + "%",
      flag: v.usage < 50,
    },
    { id: "E3", fact: v.cases + " open support case(s)", flag: v.cases > 0 },
    {
      id: "E4",
      fact: "Sentiment: " + v.sentiment,
      flag: ["Concerned", "Unknown"].includes(v.sentiment),
    },
  ];
  const points = evidence.filter((x) => x.flag).length;
  return {
    priority: points >= 3 ? "High" : points >= 1 ? "Moderate" : "Routine",
    evidence,
    actions: [
      ...(v.cases > 0 ? ["[E3] Assign a support owner and next update."] : []),
      ...(v.usage < 50 ? ["[E2] Schedule adoption discovery."] : []),
      ...(v.days <= 30
        ? ["[E1] Confirm procurement dates and renewal owner."]
        : []),
      "[E4] Ask customer to confirm their priorities.",
    ],
    email:
      "Hello " +
      v.name +
      ",\n\nCould we schedule a short renewal review to confirm your priorities, support needs and procurement timeline? No pricing changes are assumed.\n\nThank you.",
    disclaimer: "Rule-based planning, not a prediction of churn.",
  };
}
export async function demoAdapter({ name, request }) {
  const input = JSON.parse(request);
  if (name === "buyer_reviewer")
    return "Confirm license count, deployment scope, support obligations and actual budget approval. No approval is inferred.";
  if (name === "buyer_planner") {
    let context;
    try {
      context = JSON.parse(input.request);
    } catch {
      /* ordinary free-text request */
    }
    if (context?.version === 1 && Array.isArray(context.evidence)) {
      const flags = context.evidence
        .filter((e) => e.attention)
        .map((e) => e.category);
      const actionMap = {
        timing: "Confirm procurement deadline and authorized approver.",
        adoption: "Validate expected seat demand with the business owner.",
        support: "Obtain support status and escalation owner.",
        sentiment: "Confirm stakeholder concerns in writing.",
      };
      const steps = flags
        .filter((f) => Object.hasOwn(actionMap, f))
        .map((f) => actionMap[f]);
      return (
        "Buyer checklist based on approved categories: " +
        (steps.join(" ") ||
          "No elevated categories; confirm standard renewal documents.") +
        " No purchase approval is inferred."
      );
    }
    return "Buyer checklist: document current contract and renewal date; identify approvers; confirm support commitments; verify license need; obtain written approval before any commitment.";
  }
  if (name === "risk_analyst")
    return "Review supplied E1–E4 evidence. Distinguish flags from facts and confirm uncertainties.";
  if (name === "engagement_planner")
    return "Prioritize support, adoption and a transparent renewal discussion. Draft only; no outbound communication.";
  return "Renewal review assembled from specialist suggestions. Use the evidence-backed plan below and obtain a human decision before contacting anyone.";
}
