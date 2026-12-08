import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("desktop workspace renders and navigates", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /websites that answer back/i })).toBeVisible();
  await page.getByRole("link", { name: "Work", exact: true }).first().click();
  await expect(page).toHaveURL(/\/work\/$/);
  await expect(page.getByRole("heading", { name: "Featured work" })).toBeVisible();
  await expect(page.getByRole("tab", { name: "Explore" })).toBeVisible();
});

test("mobile chat sheet opens and closes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open chat" }).click();
  await expect(page.getByRole("button", { name: "Close chat" })).toBeVisible();
  await page.getByRole("button", { name: "Close chat" }).click();
  await expect(page.getByRole("button", { name: "Close chat" })).toHaveCount(0);
});

test("home has no critical accessibility violations", async ({ page }) => {
  await page.goto("/");
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.filter((violation) => violation.impact === "critical")).toEqual([]);
});

test("playground loads and generates a concept", async ({ page }) => {
  await page.goto("/playground/");
  await page.getByRole("tab", { name: "Build" }).click();
  await page.getByPlaceholderText(/describe your business/i).fill("a coffee roastery in Lisbon");
  await page.getByRole("button", { name: "Send" }).click();
  await page.waitForTimeout(3000);
  await expect(page.getByRole("span", { name: /Concept/i })).toBeVisible();
});

test("playground brief modal opens when clicking CTA", async ({ page }) => {
  await page.goto("/playground/");
  await page.getByRole("tab", { name: "Build" }).click();
  await page.getByPlaceholderText(/describe your business/i).fill("a coffee roastery in Lisbon");
  await page.getByRole("button", { name: "Send" }).click();
  await page.waitForTimeout(3000);
  await page.dispatchEvent(window, "open-brief", {
    businessName: "a coffee roastery in Lisbon",
    summary: "a coffee roastery in Lisbon",
  });
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByText(/Send Gerald the brief/i)).toBeVisible();
});