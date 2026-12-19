import Ajv from "ajv";
import { readFileSync } from "node:fs";
const ajv = new Ajv({ allErrors: true });
const str = { type: "string", minLength: 1 };
const schemas = {
  manifest: {
    type: "object",
    required: ["networks", "allowed_peers"],
    properties: {
      networks: {
        type: "array",
        minItems: 1,
        items: {
          type: "object",
          required: ["name", "front_man", "hocon"],
          properties: { name: str, front_man: str, hocon: str },
          additionalProperties: false,
        },
      },
      allowed_peers: { type: "array", items: str },
    },
    additionalProperties: false,
  },
  graph: {
    type: "object",
    required: ["metadata", "tools"],
    properties: {
      metadata: {
        type: "object",
        required: ["description"],
        properties: { description: str },
      },
      max_steps: { type: "integer", minimum: 1, maximum: 50 },
      max_execution_seconds: { type: "integer", minimum: 1, maximum: 120 },
      tools: {
        type: "array",
        minItems: 1,
        maxItems: 20,
        items: {
          type: "object",
          required: ["name", "function", "instructions"],
          properties: {
            name: str,
            function: {
              type: "object",
              required: ["description", "parameters"],
              properties: { description: str, parameters: { type: "object" } },
            },
            instructions: str,
            tools: { type: "array", items: str },
          },
          additionalProperties: false,
        },
      },
    },
    additionalProperties: false,
  },
};
for (const [dir, file] of [
  ["app", "renewal_relay"],
  ["app/peer", "buyer_relay"],
]) {
  for (const [kind, name] of [
    ["manifest", "agent-manifest.json"],
    ["graph", file + ".network.json"],
  ]) {
    const data = JSON.parse(readFileSync(dir + "/" + name, "utf8"));
    const validate = ajv.compile(schemas[kind]);
    if (!validate(data)) throw Error(JSON.stringify(validate.errors));
    console.log("PASS local contract", dir + "/" + name);
  }
}
console.log("Local schema only; not official Neuro SAN conformance.");
