import { readFileSync } from "node:fs";
import { validateNetwork } from "../app/runtime.mjs";
for (const [dir, name] of [
  ["app", "renewal_relay"],
  ["app/peer", "buyer_relay"],
]) {
  const m = JSON.parse(readFileSync(dir + "/agent-manifest.json", "utf8"));
  const entry = m.networks.find((x) => x.name === name);
  if (!entry) throw Error("Missing entry");
  validateNetwork(
    JSON.parse(readFileSync(dir + "/" + entry.hocon, "utf8")),
    entry.front_man,
  );
  console.log(
    "PASS",
    name,
    "basic data-only graph / entry / references / cycles",
  );
}
console.log(
  "NOT VERIFIED: official November 11 specification, complete Neuro SAN schema, MCP, streaming, site action schemas, public HTTPS/CORS, live provider, full interoperability.",
);
