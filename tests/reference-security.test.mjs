import test from "node:test";
import assert from "node:assert/strict";
import { TraceBus } from "../reference-app/seller/runtime/trace.js";
import { ToolSandbox } from "../reference-app/seller/runtime/sandbox.js";

test("reference trace redacts sensitive credentials", () => {
  const t = new TraceBus();
  t.note("security-test", {apiKey: "SYNTHETIC_SECRET", nested: {password: "SYNTHETIC_PASSWORD"}});
  const output = JSON.stringify(t.export());
  assert.equal(output.includes("SYNTHETIC_SECRET"), false);
  assert.equal(output.includes("SYNTHETIC_PASSWORD"), false);
});

test("reference sandbox rejects oversized bundles", async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async () => new Response(new Uint8Array(6 * 1024 * 1024));
    const s = new ToolSandbox({});
    await assert.rejects(s._bundleSource("mock"), /size limit exceeded/);
    assert.equal(s.bundles.size, 0);
  } finally { globalThis.fetch = original; }
});

test("reference sandbox terminates timed-out worker", async () => {
  const original = globalThis.Worker;
  let terminated = false;
  globalThis.Worker = class {
    postMessage() {}
    terminate() { terminated = true; }
  };
  const s = new ToolSandbox({workerUrl: "mock-worker.js"});
  try {
    s._bundleSource = async () => "";
    await assert.rejects(s.invoke({bundleUrl: "mock", className: "Test", timeoutMs: 50}), /timed out/);
    assert.equal(terminated, true);
    assert.equal(s.pending.size, 0);
    assert.equal(s.worker, null);
  } finally { s.dispose(); globalThis.Worker = original; }
});

test("reference removes legacy persistent credentials", async () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const store = new Map();
  Object.defineProperty(globalThis, "localStorage", {configurable: true, value: {getItem: k => store.get(k) || null, setItem: (k,v) => store.set(k,v)}});
  try {
    store.set("nsweb-byok-profiles-v1", JSON.stringify({version:1,selectedId:"test",profiles:[{id:"test",key:"OLD_SYNTHETIC_KEY",model:"gpt-4o",router:"https://api.openai.com/v1"}]}));
    const m = await import("../reference-app/seller/runtime/byok.js");
    m.loadByokStore();
    assert.equal([...store.values()].join("").includes("OLD_SYNTHETIC_KEY"), false);
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  }
});

test("reference MCP rejects mismatched JSON response IDs", async () => {
  for (const site of ["seller","peer"]) {
    const {parseMaybeSse} = await import(`../reference-app/${site}/runtime/mcp.js`);
    const response = JSON.stringify({jsonrpc:"2.0",id:1,result:"ok"});
    assert.equal(parseMaybeSse(response,1).result,"ok");
    assert.throws(() => parseMaybeSse(response,2));
  }
});

test("reference MCP rejects mismatched SSE response IDs", async () => {
  for (const site of ["seller","peer"]) {
    const {readJsonRpcResponse} = await import(`../reference-app/${site}/runtime/mcp.js`);
    const body = "data: " + JSON.stringify({jsonrpc:"2.0",id:1,result:"ok"}) + "\n\n";
    const response = () => new Response(body,{headers:{"Content-Type":"text/event-stream"}});
    assert.equal((await readJsonRpcResponse(response(),1)).result,"ok");
    await assert.rejects(readJsonRpcResponse(response(),2));
  }
});
