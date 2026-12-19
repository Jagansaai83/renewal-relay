import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  validateNetwork,
  loadNetwork,
  executeNetwork,
  demoAdapter,
  createModelAdapter,
  createKeySession,
  evidencePlan,
} from "../app/runtime.mjs";
const graph = JSON.parse(
    readFileSync(new URL("../app/renewal_relay.network.json", import.meta.url)),
  ),
  peergraph = JSON.parse(
    readFileSync(
      new URL("../app/peer/buyer_relay.network.json", import.meta.url),
    ),
  );
test("data graph validates and rejects duplicate/cyclic agents", () => {
  assert.equal(validateNetwork(graph, "coordinator"), true);
  const g = structuredClone(graph);
  g.tools.push(g.tools[0]);
  assert.throws(() => validateNetwork(g, "coordinator"));
  const c = structuredClone(graph);
  c.tools[1].tools = ["coordinator"];
  assert.throws(() => validateNetwork(c, "coordinator"), /Cyclic/);
});
test("executes delegated agents before front agent", async () => {
  const events = [];
  const out = await executeNetwork({ graph, front: "coordinator" }, "sample", {
    adapter: async ({ name }) => {
      events.push(name);
      return name;
    },
  });
  assert.deepEqual(events, [
    "risk_analyst",
    "engagement_planner",
    "coordinator",
  ]);
  assert.equal(out, "coordinator");
});
test("budget exhaustion and provider error propagate", async () => {
  await assert.rejects(
    executeNetwork({ graph, front: "coordinator" }, "sample", {
      adapter: demoAdapter,
      maxCalls: 1,
    }),
    /budget/,
  );
  await assert.rejects(
    executeNetwork({ graph, front: "coordinator" }, "sample", {
      adapter: async () => {
        throw Error("provider failed");
      },
    }),
    /provider failed/,
  );
});
const files = {
  "https://a.example/agent-manifest.json": {
    networks: [
      {
        name: "renewal_relay",
        front_man: "coordinator",
        hocon: "network.json",
      },
    ],
  },
  "https://a.example/network.json": graph,
  "https://b.example/agent-manifest.json": {
    networks: [
      {
        name: "buyer_relay",
        front_man: "buyer_planner",
        hocon: "network.json",
      },
    ],
  },
  "https://b.example/network.json": peergraph,
};
test("two-site mock composition both directions with approval and no credentials", async () => {
  const calls = [];
  const fetcher = async (url, opt) => {
    calls.push([url, opt]);
    return new Response(JSON.stringify(files[url] || {}), {
      status: files[url] ? 200 : 404,
    });
  };
  for (const [name, base, own] of [
    ["buyer_relay", "https://b.example", "https://a.example"],
    ["renewal_relay", "https://a.example", "https://b.example"],
  ]) {
    const n = await loadNetwork(base + "/" + name, {
      fetcher,
      ownOrigin: own,
      consent: async () => true,
    });
    assert.ok(
      await executeNetwork(n, "fictional request", { adapter: demoAdapter }),
    );
  }
  assert.equal(calls.length, 4);
  for (const [, o] of calls) {
    assert.equal(o.credentials, "omit");
    assert.equal(o.redirect, "error");
    assert.equal(o.headers.Authorization, undefined);
  }
  await assert.rejects(
    loadNetwork("https://b.example/buyer_relay", {
      fetcher,
      ownOrigin: "https://a.example",
      consent: async () => false,
    }),
    /denied/,
  );
  assert.equal(calls.length, 4);
  await assert.rejects(
    loadNetwork("https://b.example/nope", {
      fetcher,
      ownOrigin: "https://a.example",
      consent: async () => true,
    }),
    /Exact/,
  );
});
test("model adapter key used only for selected endpoint; no redirect", async () => {
  let called;
  const a = createModelAdapter(
    {
      provider: "openai",
      endpoint: "https://model.example/v1/chat/completions",
      model: "mock",
      key: "fake-test-key",
    },
    async (url, opt) => {
      called = { url, opt };
      return new Response(
        JSON.stringify({ choices: [{ message: { content: "answer" } }] }),
      );
    },
  );
  assert.equal(
    await a({ instructions: "test", request: "fictional" }),
    "answer",
  );
  assert.equal(called.url, "https://model.example/v1/chat/completions");
  assert.equal(called.opt.headers.Authorization, "Bearer fake-test-key");
  assert.equal(called.opt.redirect, "error");
});
test("key session clear and deterministic risk evidence", () => {
  const s = createKeySession();
  s.set({ provider: "openai", key: "fake-test-key" });
  assert.ok(s.get());
  s.clear();
  assert.equal(s.get(), null);
  const v = evidencePlan({
    name: "Fictional",
    days: 20,
    usage: 30,
    cases: 2,
    sentiment: "Concerned",
  });
  assert.equal(v.priority, "High");
  assert.equal(v.evidence.length, 4);
  assert.throws(() =>
    evidencePlan({ name: "X", days: -1, usage: 20, cases: 0 }),
  );
});
import {
  createEvidenceAction,
  readEvidence,
  buildHandoff,
  validateHandoff,
} from "../app/grounding.mjs";
test("grounded local read action enforces typed evidence inputs and stays immutable", () => {
  const p = evidencePlan({
    name: "Fictional",
    days: 20,
    usage: 30,
    cases: 2,
    sentiment: "Concerned",
  });
  const action = createEvidenceAction(p.evidence);
  const events = [];
  const out = readEvidence(action, { ids: ["E1"] }, (a) => events.push(a));
  assert.equal(out[0].id, "E1");
  assert.equal(events[0], "Read-only site action");
  out[0].fact = "changed";
  assert.notEqual(readEvidence(action, { ids: ["E1"] })[0].fact, "changed");
  assert.throws(() => readEvidence(action, { ids: ["unknown"] }));
  assert.throws(() =>
    readEvidence(action, { ids: ["E1"], key: "fake-test-key" }),
  );
});
test("minimal handoff excludes name, free text and exact metrics; rejects extras", () => {
  const p = evidencePlan({
    name: "Acme Confidential",
    days: 21,
    usage: 42,
    cases: 2,
    sentiment: "Concerned",
  });
  const h = buildHandoff(p);
  assert.equal(validateHandoff(h), true);
  const raw = JSON.stringify(h);
  assert.ok(!raw.includes("Acme"));
  assert.ok(!raw.includes("42"));
  assert.ok(!raw.includes("21"));
  assert.throws(() => validateHandoff({ ...h, notes: "private" }));
});
test("peer checklist changes with approved categories without customer details", async () => {
  const h = buildHandoff(
    evidencePlan({
      name: "Fictional",
      days: 60,
      usage: 20,
      cases: 0,
      sentiment: "Positive",
    }),
  );
  const result = await executeNetwork(
    { graph: peergraph, front: "buyer_planner" },
    JSON.stringify(h),
    { adapter: demoAdapter },
  );
  assert.match(result, /Validate expected seat demand/);
  assert.doesNotMatch(result, /Confirm procurement deadline/);
  assert.doesNotMatch(result, /Fictional/);
});
test("four fictional renewal scenarios produce expected evidence-ranked priority", () => {
  for (const [days, usage, cases, sentiment, priority] of [
    [7, 20, 2, "Concerned", "High"],
    [90, 90, 0, "Positive", "Routine"],
    [21, 90, 0, "Positive", "Moderate"],
    [95, 35, 0, "Neutral", "Moderate"],
  ])
    assert.equal(
      evidencePlan({ name: "Synthetic", days, usage, cases, sentiment })
        .priority,
      priority,
    );
});

test("Anthropic adapter sends only intended test key, checks provider error and parses text", async () => {
  const config = {
    provider: "anthropic",
    endpoint: "https://model.example/v1/messages",
    model: "test-model",
    key: "synthetic-test-key",
  };
  const adapter = createModelAdapter(config, async (url, opts) => {
    assert.equal(url, config.endpoint);
    assert.equal(opts.headers["x-api-key"], config.key);
    assert.equal(opts.headers.Authorization, undefined);
    assert.equal(opts.credentials, "omit");
    assert.equal(opts.redirect, "error");
    const body = JSON.parse(opts.body);
    assert.equal(body.system, "instruction");
    assert.equal(body.messages[0].content, "fictional request");
    return new Response(
      JSON.stringify({
        content: [
          { type: "text", text: "one" },
          { type: "other" },
          { type: "text", text: "two" },
        ],
      }),
    );
  });
  assert.equal(
    await adapter({
      instructions: "instruction",
      request: "fictional request",
    }),
    "one\ntwo",
  );
  const unavailable = createModelAdapter(
    config,
    async () => new Response(null, { status: 503 }),
  );
  await assert.rejects(
    unavailable({ instructions: "instruction", request: "fictional request" }),
    /503/,
  );
});
