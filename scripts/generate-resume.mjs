import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(process.env.RESUME_URL ?? "http://localhost:4321/resume/", { waitUntil: "networkidle" });
await page.pdf({
  path: "public/resume.pdf",
  format: "A4",
  printBackground: true,
  margin: { top: "14mm", bottom: "14mm", left: "14mm", right: "14mm" },
});
await browser.close();
console.log("Wrote public/resume.pdf");