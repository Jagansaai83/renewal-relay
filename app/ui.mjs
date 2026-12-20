import {
  createEvidenceAction,
  readEvidence,
  buildHandoff,
} from "./grounding.mjs";
import {
  loadNetwork,
  executeNetwork,
  demoAdapter,
  createModelAdapter,
  createKeySession,
  evidencePlan,
} from "./runtime.mjs";
const $ = (id) => document.getElementById(id),
  session = createKeySession();
let network = null,
  plan = null,
  busy = false,
  handoff = null;
const isPeer =
  location.pathname.endsWith("/peer/") ||
  location.pathname.endsWith("/peer/index.html");
const origin = location.origin;
const base = new URL("./", location.href);
const elem = (tag, text) => {
  const e = document.createElement(tag);
  e.textContent = text;
  return e;
};
function renderAI(text) {
  const root = elem("div", "");
  root.className = "ai-response";
  for (const raw of text.split(String.fromCharCode(10))) {
    const line = raw.trim();
    if (line) root.append(elem("p", line.replaceAll("**", "")));
  }
  return root;
}
function trace(action, detail) {
  const li = elem("li", action + " · " + detail);
  $("trace").append(li);
  while ($("trace").children.length > 30) $("trace").firstChild.remove();
}
const consent = async ({ origin, purpose, url }) =>
  window.confirm(
    purpose +
      "\nDestination: " +
      origin +
      "\nArtifact: " +
      url +
      "\nAllow this contact?",
  );
const opts = () => ({
  ownOrigin: origin,
  consent,
  trace,
});
const adapter = () =>
  session.get() ? createModelAdapter(session.get()) : demoAdapter;
const showError = (e) => {
  $("status").textContent = "Error: " + e.message;
  trace("Error", e.message);
};
function setBusy(value) {
  busy = value;
  $("approve").disabled = value;
  $("download").disabled = value;
  $("clear").disabled = value;
  $("run").disabled = value || !network;
  $("peer").disabled = value || !network;
  $("demo").disabled = value || !network;
}
function render() {
  const o = $("output");
  o.replaceChildren(
    elem("h3", "Priority: " + plan.priority),
    elem("p", plan.disclaimer),
  );
  const list = elem("ul", "");
  list.className = "evidence-list";
  for (const e of plan.evidence) {
    const item = elem("li", "");
    const fact = elem("span", e.id + " · " + e.fact);
    const flag = elem("strong", e.flag ? "Needs review" : "Stable");
    flag.className = e.flag ? "flag attention" : "flag stable";
    item.append(fact, flag);
    list.append(item);
  }
  o.append(list, elem("h3", "Recommended next actions"));
  const a = elem("ol", "");
  plan.actions.forEach((x) => a.append(elem("li", x)));
  o.append(a, elem("h3", "Email draft — not sent"), elem("pre", plan.email));
  $("actions").hidden = false;
}
async function run() {
  if (busy || !network) return;
  setBusy(true);
  plan = null;
  handoff = null;
  $("peerresult").replaceChildren();
  $("status").textContent = "Running…";
  $("trace").replaceChildren();
  $("actions").hidden = true;
  $("output").replaceChildren(
    elem("p", "Preparing evidence and agent suggestions…"),
  );
  try {
    if (!$("case").reportValidity()) throw Error("Check account details");
    const config = session.get();
    if (
      config &&
      !confirm(
        "Send account details and notes to " +
          new URL(config.endpoint).origin +
          " for live inference? Use authorized data only. Provider charges may apply.",
      )
    )
      throw Error("Live inference declined");
    const facts = {
      name: $("account").value.trim(),
      days: Number($("days").value),
      usage: Number($("usage").value),
      cases: Number($("cases").value),
      sentiment: $("sentiment").value,
      notes: $("notes").value,
    };
    plan = {
      ...evidencePlan(facts),
      reviewed: false,
      mode: session.get() ? "Live provider" : "Scripted demo",
    };
    const action = createEvidenceAction(plan.evidence);
    const grounded = readEvidence(
      action,
      { ids: plan.evidence.map((e) => e.id) },
      trace,
    );
    handoff = buildHandoff(plan);
    const result = await executeNetwork(
      network,
      JSON.stringify({ facts, evidence: grounded }),
      { adapter: adapter(), trace },
    );
    plan.agentSummary = result;
    plan.handoff = handoff;
    render();
    $("output").append(
      elem("h3", "Coordinator suggestions"),
      renderAI(result),
    );
    $("status").textContent = "Awaiting review";
  } catch (e) {
    plan = null;
    handoff = null;
    showError(e);
    $("output").replaceChildren(
      elem(
        "p",
        "Check the error above and try again. No business action was taken; any approved inference request may already have reached the provider.",
      ),
    );
  } finally {
    setBusy(false);
  }
}
$("case").addEventListener("submit", (e) => {
  e.preventDefault();
  run();
});
$("demo").onclick = () => {
  $("account").value = "Acme Studio (fictional)";
  $("days").value = 21;
  $("usage").value = 42;
  $("cases").value = 2;
  $("sentiment").value = "Concerned";
  $("notes").value = "Customer asked for onboarding help.";
  session.clear();
  $("key").value = "";
  $("provider").value = "demo";
  $("mode").textContent = "Demo · no API key";
  run();
};
$("settingsform").onsubmit = (e) => {
  e.preventDefault();
  if (busy) return;
  try {
    if ($("provider").value === "demo") {
      session.clear();
      $("mode").textContent = "Demo · no API key";
    } else {
      const c = {
        provider: $("provider").value,
        endpoint: $("endpoint").value,
        model: $("model").value,
        key: $("key").value,
      };
      createModelAdapter(c);
      session.set(c);
      $("mode").textContent = "Live · " + c.provider;
    }
    $("key").value = "";
    $("status").textContent = "Settings applied";
  } catch (err) {
    showError(err);
  }
};
$("clear").onclick = () => {
  if (busy) return;
  session.clear();
  $("key").value = "";
  $("provider").value = "demo";
  $("mode").textContent = "Demo · no API key";
  $("status").textContent = "Credentials cleared";
};
$("approve").onclick = () => {
  if (plan) {
    plan.reviewed = true;
    $("status").textContent = "Reviewed locally";
    trace("Human review", "Plan marked reviewed; no message sent");
  }
};
$("download").onclick = () => {
  if (!plan) return;
  const u = URL.createObjectURL(
    new Blob([JSON.stringify(plan, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = u;
  a.download = "renewal-plan.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1500);
};
$("peer").onclick = async () => {
  if (busy) return;
  setBusy(true);
  $("peerresult").replaceChildren(
    elem("p", "Obtaining approval and loading peer…"),
  );
  try {
    const target = new URL($("peerurl").value);
    const shared = Boolean(handoff && $("shareflags").checked);
    if (
      target.origin === origin &&
      !confirm("Load the companion network from " + target.href + "?")
    )
      throw Error("Peer contact denied");
    const peer = await loadNetwork(target, opts());
    const payload =
      handoff && $("shareflags").checked
        ? JSON.stringify(handoff)
        : "Prepare a fictional software renewal procurement checklist. No customer facts or private context provided.";
    if (handoff && $("shareflags").checked) {
      if (
        !confirm(
          "Use this minimized handoff in the locally executing peer? It contains risk categories and boolean flags, not account names, notes, or exact metrics. In live mode the selected model provider receives it.",
        )
      )
        throw Error("Handoff declined");
      trace("Handoff approved", "4 categories only; no account name or notes");
    }
    if (
      session.get() &&
      !confirm(
        "Run this peer definition using your selected model provider at " +
          new URL(session.get().endpoint).origin +
          "? No key is sent to the peer host. Provider charges may apply.",
      )
    )
      throw Error("Live peer inference declined");
    const result = await executeNetwork(peer, payload, {
      adapter: adapter(),
      trace,
    });
    $("peerresult").replaceChildren(
      elem("h3", "Peer response (run locally)"),
      renderAI(result),
    );
    if (plan && shared) {
      plan.peerReview = {
        network: peer.name,
        origin: peer.origin,
        disclosure: "Four evidence categories and boolean attention flags only",
        mode: session.get() ? "Live provider" : "Scripted demo",
        summary: result,
        receivedAt: new Date().toISOString(),
        outcome: "Checklist returned; no purchase or approval inferred",
      };
      plan.reviewed = false;
      $("peerresult").append(
        elem(
          "p",
          "Peer checklist is included in your export. Review the combined plan again before using it.",
        ),
      );
      trace(
        "Review required",
        "New peer checklist added to the decision packet",
      );
    }
    $("status").textContent = "Peer completed";
  } catch (e) {
    showError(e);
    $("peerresult").replaceChildren(
      elem("p", "Peer not completed. Check URL, CORS, or consent."),
    );
  } finally {
    setBusy(false);
  }
};
$("theme").onclick = () => {
  const dark =
    document.documentElement.dataset.theme === "dark" ||
    (!document.documentElement.dataset.theme &&
      matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "light" : "dark";
};
async function init() {
  setBusy(true);
  try {
    const n = isPeer ? "buyer_relay" : "renewal_relay";
    if (isPeer) {
      $("brand").textContent = "Buyer Relay";
      $("subtitle").textContent = "Procurement companion";
      $("headline").textContent = "Prepare the buyer-side renewal review.";
      $("definition").href = "buyer_relay.network.json";
      $("peerurl").value =
        origin === "https://buyer-relay-prototype.vercel.app"
          ? "https://renewal-relay-prototype.vercel.app/renewal_relay"
          : new URL("../renewal_relay", base).href;
    } else
      $("peerurl").value =
        origin === "https://renewal-relay-prototype.vercel.app"
          ? "https://buyer-relay-prototype.vercel.app/peer/buyer_relay"
          : new URL("peer/buyer_relay", base).href;
    network = await loadNetwork(new URL(n, base), opts());
    $("graph").replaceChildren(
      ...network.graph.tools.map((a) =>
        elem("span", a.name.replaceAll("_", " ")),
      ),
    );
    $("status").textContent = "Network loaded";
  } catch (e) {
    showError(e);
  } finally {
    setBusy(false);
  }
}
init();
