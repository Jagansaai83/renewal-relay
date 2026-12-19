import test from "node:test";
import assert from "node:assert/strict";
import { readJson, withDeadline } from "../app/safety.mjs";
import {
  executeNetwork,
  evidencePlan,
  loadNetwork,
  readPublic,
  validateNetwork,
} from "../app/runtime.mjs";
const graph = {
  tools: [
    { name: "front", function: { description: "Test" }, instructions: "Test" },
  ],
};
test("stream byte budget rejects chunked multibyte payloads", async () => {
  await assert.rejects(
    readJson(new Response(JSON.stringify("é".repeat(100))), 100),
    /size/,
  );
  assert.deepEqual(await readJson(new Response('{"a":1}'), 100), { a: 1 });
});
test("malformed JSON is rejected", async () => {
  await assert.rejects(readJson(new Response("{no}")), SyntaxError);
});
test("uncooperative adapter cannot hang the runtime", async () => {
  await assert.rejects(
    executeNetwork({ graph, front: "front" }, "x", {
      adapter: () => new Promise(() => {}),
      timeout: 20,
    }),
    /timeout/,
  );
});
test("deadline cancels signal", async () => {
  let signal;
  await assert.rejects(
    withDeadline((s) => {
      signal = s;
      return new Promise(() => {});
    }, 10),
    /timeout/,
  );
  assert.equal(signal.aborted, true);
});
test("non-text, empty and oversized responses are rejected", async () => {
  for (const v of [null, {}, "", "x".repeat(12001)])
    await assert.rejects(
      executeNetwork({ graph, front: "front" }, "x", {
        adapter: async () => v,
      }),
      /response/,
    );
});
test("reject unknown executable fields before execution", () => {
  assert.throws(
    () =>
      validateNetwork(
        { tools: [{ ...graph.tools[0], handler: "alert(1)" }] },
        "front",
      ),
    /unsupported/,
  );
});
test("deny cross-origin metadata before network access", async () => {
  let calls = 0;
  await assert.rejects(
    loadNetwork("https://peer.example/x", {
      ownOrigin: "https://first.example",
      consent: async () => false,
      fetcher: async () => {
        calls++;
      },
    }),
    /denied/,
  );
  assert.equal(calls, 0);
});
test("reject invalid evidence values", () => {
  const valid = {
    name: "Test",
    days: 30,
    usage: 50,
    cases: 0,
    sentiment: "Positive",
  };
  for (const v of [
    { days: 1.5 },
    { days: 3651 },
    { cases: 0.5 },
    { cases: 10001 },
    { sentiment: "extra" },
    { name: " " },
    { usage: Infinity },
  ])
    assert.throws(() => evidencePlan({ ...valid, ...v }));
});

test("human consent time does not consume per-artifact network budget", async () => {
  const result = await readPublic("https://peer.example/manifest.json", {
    ownOrigin: "https://own.example",
    timeoutMs: 10,
    consent: async () => {
      await new Promise((r) => setTimeout(r, 25));
      return true;
    },
    fetcher: async (_, options) => {
      assert.equal(options.signal.aborted, false);
      return new Response('{"okay":true}');
    },
  });
  assert.deepEqual(result, { okay: true });
});

test("artifact transport rejects insecure external HTTP and URL credentials", async () => {
  for (const url of [
    "http://example.test/agent.json",
    "https://name:password@example.test/agent.json",
    "https://example.test/agent.json?token=secret",
  ]) {
    await assert.rejects(
      readPublic(url, {
        ownOrigin: "https://example.test",
        fetcher: () => {
          throw Error("Unexpected request");
        },
      }),
      /HTTPS required|clean URL/,
    );
  }
});

test("declared oversize, missing body and invalid deadline fail closed", async () => {
  await assert.rejects(
    readJson(new Response("{}", { headers: { "content-length": "200" } }), 100),
    /size/,
  );
  await assert.rejects(readJson(new Response(null)), /Missing response body/);
  await assert.rejects(
    withDeadline(() => "no", 0),
    /Invalid execution deadline/,
  );
});
