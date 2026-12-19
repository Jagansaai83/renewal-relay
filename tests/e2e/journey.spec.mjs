import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) =>
    console.error("Browser error:", error.message),
  );
  page.on("console", (message) => {
    if (message.type() === "error")
      console.error("Browser console:", message.text());
  });
  const module = await page.request.get("/ui.mjs");
  expect(module.ok()).toBe(true);
  expect(module.headers()["content-type"]).toMatch(
    /(?:text|application)\/javascript/i,
  );
  await page.goto("/");
  await expect(page.locator("#status")).toHaveText("Network loaded");
});
test("demo, review and download", async ({ page }) => {
  await page.locator("#demo").click();
  await expect(page.locator("#status")).toHaveText("Awaiting review");
  await expect(page.locator("#output")).toContainText("Priority: High");
  await page.locator("#approve").click();
  await expect(page.locator("#status")).toHaveText("Reviewed locally");
  const download = page.waitForEvent("download");
  await page.locator("#download").click();
  expect((await download).suggestedFilename()).toBe("renewal-plan.json");
});
test("denied peer never contacts destination, then recovers", async ({
  page,
}) => {
  const requests = [];
  page.on("request", (r) => {
    if (r.url().includes(":8766")) requests.push(r.url());
  });
  const deny = (d) => d.dismiss();
  page.on("dialog", deny);
  await page.locator("#peerurl").fill("http://127.0.0.1:8766/peer/buyer_relay");
  await page.locator("#peer").click();
  await expect(page.locator("#status")).toContainText("denied");
  expect(requests).toHaveLength(0);
  page.off("dialog", deny);
  page.on("dialog", (d) => d.accept());
  await page.locator("#demo").click();
  await expect(page.locator("#status")).toHaveText("Awaiting review");
  await page.locator("#shareflags").check();
  await page.locator("#peer").click();
  await expect(page.locator("#status")).toHaveText("Peer completed");
  await expect(page.locator("#peerresult")).toContainText(
    "Confirm procurement deadline",
  );
  expect(requests).toHaveLength(2);
  const download = page.waitForEvent("download");
  await page.locator("#download").click();
  const exported = JSON.parse(
    await readFile(await (await download).path(), "utf8"),
  );
  expect(exported.peerReview.network).toBe("buyer_relay");
  expect(exported.reviewed).toBe(false);
});
test("keyboard, viewport, theme and accessible result", async ({
  page,
  browserName,
}) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.keyboard.press("Tab");
  // WebKit may restrict default Tab traversal to form controls (including on
  // Windows runners). Exercise its alternate full keyboard navigation from
  // a fresh page when Tab did not focus the explicit skip link.
  if (
    browserName === "webkit" &&
    !(await page
      .locator(".skip")
      .evaluate((link) => link === document.activeElement))
  ) {
    await page.reload();
    await expect(page.locator("#status")).toHaveText("Network loaded");
    await page.keyboard.press("Alt+Tab");
  }
  await expect(page.locator(".skip")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#workspace$/);
  await expect(page.locator("#workspace")).toBeFocused();
  await page.locator("#demo").click();
  await expect(page.locator("#status")).toHaveText("Awaiting review");
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  for (let i = 0; i < 2; i++) {
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(
      results.violations.filter((v) =>
        ["serious", "critical"].includes(v.impact),
      ),
    ).toEqual([]);
    await page.locator("#theme").click();
  }
});
test("offline after load core demo remains functional", async ({
  page,
  context,
}) => {
  await context.setOffline(true);
  await page.locator("#demo").click();
  await expect(page.locator("#status")).toHaveText("Awaiting review");
  await context.setOffline(false);
});
