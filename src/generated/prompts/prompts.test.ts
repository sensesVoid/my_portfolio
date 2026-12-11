// src/generated/prompts/prompts.test.ts
import { expect, test } from "vitest";
import { EXPLORE_PROMPT } from "./explore";
import { BUILD_PROMPT } from "./build";

test("explore prompt names the root and grounds repos", () => {
  expect(EXPLORE_PROMPT).toContain("ExploreView");
  expect(EXPLORE_PROMPT).toContain("sqac");
  expect(EXPLORE_PROMPT).toContain("RepoDetail");
});

test("build prompt names the root and the no-fake-pricing rule", () => {
  expect(BUILD_PROMPT).toContain("GeneratedPage");
  expect(BUILD_PROMPT).toContain("Contact for pricing");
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
