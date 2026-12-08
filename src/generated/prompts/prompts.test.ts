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
