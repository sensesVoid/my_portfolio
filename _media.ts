import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("https://gerald-aton.vercel.app/playground/", { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
await page.evaluate(() => sessionStorage.clear());
await page.reload({ waitUntil: "networkidle" });
await page.waitForTimeout(1800);
const t0 = Date.now();
await page.getByPlaceholder(/describe your business/i).fill("A boutique cybersecurity firm for small healthcare clinics");
await page.getByRole("button", { name: "Send" }).click();
await page.waitForFunction(() => !!sessionStorage.getItem("genui-view"), null, { timeout: 150000 });
await page.waitForTimeout(2500);
const view = await page.evaluate(() => JSON.parse(sessionStorage.getItem("genui-view")!).view as string);
const imgInfo = await page.evaluate(() => {
  const img = document.querySelector('section[aria-label="Generated view"] img');
  return img ? { src: (img as HTMLImageElement).src, loaded: (img as HTMLImageElement).naturalWidth > 0, w: (img as HTMLImageElement).naturalWidth } : null;
});
console.log("gen secs:", ((Date.now() - t0) / 1000).toFixed(1), "| MediaPanel:", /MediaPanel\(/.test(view), "| img:", JSON.stringify(imgInfo));
await page.screenshot({ path: "C:/Users/geral/AppData/Local/Temp/opencode/media-top.png" });
await page.evaluate(() => {
  const scroller = document.querySelector('section[aria-label="Generated view"] .overflow-y-auto');
  if (scroller) scroller.scrollTop = scroller.scrollHeight;
});
await page.waitForTimeout(900);
await page.screenshot({ path: "C:/Users/geral/AppData/Local/Temp/opencode/media-bottom.png" });
await browser.close();
console.log("done");
