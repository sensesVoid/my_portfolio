// src/generated/prompts/prompts.test.ts
import { expect, test } from "vitest";
import { EXPLORE_PROMPT } from "./explore";
import { BUILD_PROMPT } from "./build";
import { CHAT_PROMPT } from "./chat";

test("explore prompt names the root and grounds repos", () => {
  expect(EXPLORE_PROMPT).toContain("ExploreView");
  expect(EXPLORE_PROMPT).toContain("sqac");
  expect(EXPLORE_PROMPT).toContain("RepoDetail");
});

test("build prompt names the root and the no-fake-pricing rule", () => {
  expect(BUILD_PROMPT).toContain("GeneratedPage");
  expect(BUILD_PROMPT).toContain("Contact for pricing");
});

test("both prompts route charts, tables, forms, and dashboards to data components", () => {
  for (const prompt of [EXPLORE_PROMPT, BUILD_PROMPT]) {
    expect(prompt).toContain("BarChart");
    expect(prompt).toContain("LineChart");
    expect(prompt).toContain("DonutChart");
    expect(prompt).toContain("DataTable");
    expect(prompt).toContain("KpiGrid");
    expect(prompt).toContain("LeadForm");
    expect(prompt).toContain("Sample data");
  }
  expect(BUILD_PROMPT).toContain("KIND: dashboard");
  expect(BUILD_PROMPT).toContain("NOT a marketing web page");
  expect(EXPLORE_PROMPT).toContain("Chart-ready portfolio data");
  expect(EXPLORE_PROMPT).toContain("public repos with READMEs");
});

test("chat prompt allows prose, ExploreView, and GeneratedPage in one conversation", () => {
  expect(CHAT_PROMPT).toContain("Prose only");
  expect(CHAT_PROMPT).toContain("ExploreView");
  expect(CHAT_PROMPT).toContain("GeneratedPage");
  expect(CHAT_PROMPT).toContain("At most one surface per reply");
  expect(CHAT_PROMPT).toContain("BUILD BRIEF");
  expect(CHAT_PROMPT).toContain("GalleryStrip");
  expect(CHAT_PROMPT).toContain("Contact for pricing");
});

test("build prompt binds archetypes instead of one fixed template", () => {
  expect(BUILD_PROMPT).toContain("BUILD BRIEF");
  expect(BUILD_PROMPT).toContain("ARCHETYPE");
  expect(BUILD_PROMPT).toContain("porcelain");
  expect(BUILD_PROMPT).toContain("CenterHero");
  expect(BUILD_PROMPT).toContain("GalleryStrip");
  expect(BUILD_PROMPT).toContain("StoryPanel");
  expect(BUILD_PROMPT).not.toContain("Never ask questions and never reply with plain text.\nIf the business name is missing, invent");
  expect(BUILD_PROMPT).not.toContain("Section order: SiteNav, SplitHero, MediaPanel");
});
