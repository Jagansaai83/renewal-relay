const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE || "/tmp/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const requests = [];
    let modelCalls = 0;
    let mode = "account";
    let buyerCalls = 0;
    let buyerReceipt = false;
    await context.route("**/*", async (route) => {
      const req = route.request(),
        url = new URL(req.url());
      if (
        ["http://127.0.0.1:8891", "http://localhost:8892"].includes(url.origin)
      ) {
        requests.push({
          url: req.url(),
          authorization: !!(await req.allHeaders()).authorization,
          cookie: !!(await req.allHeaders()).cookie,
        });
        return route.continue();
      }
      if (
        url.origin === "https://api.otari.ai" &&
        url.pathname.endsWith("/chat/completions")
      ) {
        modelCalls++;
        const body = req.postDataJSON();
        const headers = await req.allHeaders();
        assert.equal(headers.authorization, "Bearer synthetic-test-key");
        const hasReceipt = body.messages.some((m) => m.role === "tool");
        const names = (body.tools || []).map((t) => t.function?.name);
        const isBuyer = names.includes("website_get_buyer_checklist");
        if (isBuyer) {
          buyerCalls++;
          if (hasReceipt) buyerReceipt = true;
        }
        const chosen =
          mode === "account"
            ? "website_read_account_evidence"
            : isBuyer
              ? "website_get_buyer_checklist"
              : "buyer_relay";
        const args =
          chosen === "buyer_relay"
            ? JSON.stringify({
                request:
                  mode === "unsafe"
                    ? "PRIVATE_MARKER"
                    : "Return the public procurement checklist.",
              })
            : "{}";
        const answer =
          mode === "account"
            ? "Mock model received the account evidence via the website tool."
            : isBuyer
              ? "Mock buyer received public checklist."
              : "Mock seller received partner result.";
        const delta = hasReceipt
          ? { content: answer }
          : {
              tool_calls: [
                {
                  index: 0,
                  id: "test_call_" + modelCalls,
                  type: "function",
                  function: { name: chosen, arguments: args },
                },
              ],
            };
        const packet = {
          id: "synthetic",
          object: "chat.completion.chunk",
          model: body.model,
          choices: [
            {
              index: 0,
              delta,
              finish_reason: hasReceipt ? "stop" : "tool_calls",
            },
          ],
        };
        return route.fulfill({
          status: 200,
          headers: {
            "content-type": "text/event-stream",
            "access-control-allow-origin": "*",
            "x-nsdeploy-llm-route": "mock",
          },
          body: "data: " + JSON.stringify(packet) + "\n\ndata: [DONE]\n\n",
        });
      }
      return route.abort();
    });
    await page.goto("http://127.0.0.1:8891/");
    await page.waitForSelector("#ns-input");
    await page
      .locator("#assistant-status")
      .filter({ hasText: "Assistant ready" })
      .waitFor();
    assert.match(await page.locator("#result").innerText(), /High/);
    await page.locator("#usage").fill("90");
    assert.match(await page.locator("#result").innerText(), /High|Moderate/);
    await page.locator("#ns-key").fill("synthetic-test-key");
    await page.locator("#ns-apply").click();
    await page.locator("#ns-input").fill("Review the account evidence");
    await page.locator("#ns-send").click();
    await page
      .getByText(
        "Mock model received the account evidence via the website tool.",
        { exact: false },
      )
      .first()
      .waitFor({ timeout: 20000 });
    assert.ok(modelCalls >= 2);
    assert.equal(errors.length, 0, errors.join("; "));
    assert.ok(!requests.some((r) => r.authorization));
    console.log(
      "PASS: Reference browser boot, evidence form, provider tool-call/receipt loop with intercepted mock SSE, no key sent to site artifacts.",
    );
    await page.locator("#ns-newchat").click();
    mode = "unsafe";
    await page.locator("#ns-input").fill("Ask Buyer Relay");
    await page.locator("#ns-send").click();
    await page
      .getByText("Mock seller received partner result.", { exact: false })
      .first()
      .waitFor({ timeout: 20000 });
    assert.equal(
      requests.filter((r) => r.url.startsWith("http://localhost:8892/")).length,
      0,
    );
    assert.match(
      await page.locator("#assistant-status").innerText(),
      /rejected/,
    );
    console.log(
      "PASS: Non-allowlisted peer request blocked before any peer contact.",
    );
    await page.locator("#ns-newchat").click();
    mode = "peer";
    await page
      .locator("#ns-input")
      .fill("Ask Buyer Relay for the public procurement checklist");
    await page.locator("#ns-send").click();
    await page.locator(".ns-consent-actions").waitFor({ timeout: 20000 });
    assert.equal(
      requests.filter((r) => r.url.startsWith("http://localhost:8892/")).length,
      0,
    );
    await page.locator(".ns-consent-actions button[data-d='decline']").click();
    await page
      .getByText("Mock seller received partner result.", { exact: false })
      .first()
      .waitFor({ timeout: 25000 });
    assert.equal(
      requests.filter((r) => r.url.startsWith("http://localhost:8892/")).length,
      0,
    );
    console.log("PASS: Visitor denial caused zero partner requests.");
    await page.locator("#ns-newchat").click();
    await page
      .locator("#ns-input")
      .fill("Ask Buyer Relay for the public procurement checklist");
    await page.locator("#ns-send").click();
    await page.locator(".ns-consent-actions").waitFor({ timeout: 20000 });
    assert.equal(
      await page.locator(".ns-consent-actions button[data-d='always']").count(),
      0,
    );
    await page.locator(".ns-consent-actions button[data-d='allow']").click();
    await page
      .getByText("Mock seller received partner result.", { exact: false })
      .first()
      .waitFor({ timeout: 25000 });
    assert.ok(buyerCalls > 0, "buyer model not invoked");
    assert.ok(buyerReceipt, "buyer public tool receipt not observed");
    assert.ok(
      requests.some(
        (r) =>
          r.url.startsWith("http://localhost:8892/") &&
          r.url.includes("agent-manifest.json"),
      ),
    );
    assert.ok(
      !requests
        .filter((r) => r.url.startsWith("http://localhost:8892/"))
        .some((r) => r.authorization || r.cookie),
      "key/cookie at peer",
    );
    console.log(
      "PASS: Approved peer network fetched after consent; buyer model and public read tool exercised; no authorization or cookie sent to peer.",
    );

    await page.screenshot({
      path: "evidence/reference/local-reference-browser.png",
      fullPage: false,
    });
    await page.setViewportSize({ width: 390, height: 844 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
      "Mobile horizontal overflow",
    );
    console.log("PASS: 390px viewport no horizontal overflow.");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
