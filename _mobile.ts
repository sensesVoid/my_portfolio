import { chromium, devices } from "@playwright/test";

const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices["Pixel 7"], isMobile: true, hasTouch: true });
const page = await ctx.newPage();
let apiStatus = 0;
page.on("response", (r) => { if (r.url().includes("/api/chat")) apiStatus = r.status(); });
page.on("console", (m) => { if (m.type() === "error") console.log("CONSOLE ERR:", m.text().slice(0, 180)); });
await page.goto("https://gerald-aton.vercel.app/playground/", { waitUntil: "networkidle" });
await page.waitForTimeout(2000);
await page.screenshot({ path: "C:/Users/geral/AppData/Local/Temp/opencode/mobile-1-loaded.png" });

// Open the chat drawer if a button exists; otherwise the composer is visible.
const openChat = page.getByRole("button", { name: /open chat/i });
if (await openChat.count()) { await openChat.first().click(); await page.waitForTimeout(800); }
await page.screenshot({ path: "C:/Users/geral/AppData/Local/Temp/opencode/mobile-2-composer.png" });

const chip = page.getByRole("button", { name: "A boutique cybersecurity firm" });
console.log("[mobile] chips visible:", await chip.count());
if (await chip.count()) await chip.first().click();
else {
  const buildTab = page.getByRole("tab", { name: "Build" });
  if (await buildTab.count()) await buildTab.first().click();
  await page.waitForTimeout(600);
  await page.getByPlaceholder(/describe your business/i).fill("A boutique cybersecurity firm for small healthcare clinics");
}
await page.waitForTimeout(400);
console.log("[mobile] input:", JSON.stringify(await page.locator("#chat-input").inputValue().catch(() => "(no #chat-input)")));
await page.screenshot({ path: "C:/Users/geral/AppData/Local/Temp/opencode/mobile-3-filled.png" });
await page.getByRole("button", { name: "Send" }).click();
await page.waitForTimeout(5000);
await page.screenshot({ path: "C:/Users/geral/AppData/Local/Temp/opencode/mobile-4-streaming.png" });
await page.waitForTimeout(40000);
console.log("[mobile] api:", apiStatus, "| canvas count:", await page.locator('section[aria-label="Generated view"]').count(), "| banner:", await page.getByText(/didn't render cleanly/i).count(), "| alerts:", await page.getByRole("alert").count());
console.log("[mobile] drawer still open?", await page.getByRole("button", { name: /close chat/i }).count());
const view = await page.evaluate(() => sessionStorage.getItem("genui-view"));
console.log("[mobile] view saved:", view ? JSON.parse(view).view.slice(0, 150).replace(/\n/g, " ") : "none");
await page.screenshot({ path: "C:/Users/geral/AppData/Local/Temp/opencode/mobile-5-after.png" });
await browser.close();
console.log("done");
