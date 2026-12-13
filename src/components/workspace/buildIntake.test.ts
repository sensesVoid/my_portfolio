// src/components/workspace/buildIntake.test.ts
import { expect, test } from "vitest";
import {
  BUILD_DASHBOARD_QUESTIONS, BUILD_QUESTIONS, composeBuildBrief, deriveIntake, detectBuildKind,
  inferArchetype, intakeQuestionFor, isPrototypeRequest, isSkipAnswer,
} from "./buildIntake";

test("intake asks exactly three questions", () => {
  expect(BUILD_QUESTIONS).toHaveLength(3);
  expect(BUILD_QUESTIONS.map((q) => q.id)).toEqual(["style", "goal", "proof"]);
  for (const question of BUILD_QUESTIONS) {
    expect(question.options.length).toBeGreaterThanOrEqual(3);
  }
});

test("style answer picks the archetype theme and hero", () => {
  expect(inferArchetype("A business", "Warm and local")).toMatchObject({ theme: "paper", hero: "CenterHero" });
  expect(inferArchetype("A business", "Bold and technical")).toMatchObject({ theme: "studio", hero: "SplitHero" });
  expect(inferArchetype("A business", "Calm and premium")).toMatchObject({ theme: "porcelain", hero: "CenterHero" });
  expect(inferArchetype("A business", "Playful and bright")).toMatchObject({ theme: "pop", hero: "SplitHero" });
  expect(inferArchetype("A business", "Natural and fresh")).toMatchObject({ theme: "sage", hero: "CenterHero" });
});

test("skipped style infers the archetype from the business", () => {
  expect(inferArchetype("A boutique cybersecurity firm for clinics", "")).toMatchObject({ id: "technical" });
  expect(inferArchetype("A law firm for startups", "")).toMatchObject({ id: "premium" });
  expect(inferArchetype("A coffee roastery in Lisbon", "")).toMatchObject({ id: "warm" });
  expect(inferArchetype("A dog-walking service in Austin", "")).toMatchObject({ id: "warm" });
});

test("brief binds archetype, goal, and proof", () => {
  const brief = composeBuildBrief("A coffee roastery in Lisbon", ["Warm and local", "Buy or subscribe", "Photos and atmosphere"]);
  expect(brief).toContain("Business: A coffee roastery in Lisbon");
  expect(brief).toContain('theme "paper"');
  expect(brief).toContain("CenterHero");
  expect(brief).toContain("GalleryStrip");
  expect(brief).toContain("Primary goal: Buy or subscribe");
  expect(brief).toContain("First screen must prove: Photos and atmosphere");
});

test("brief defaults goal and proof when answers were skipped", () => {
  const brief = composeBuildBrief("A SaaS tool for clinics", ["", "", ""]);
  expect(brief).toContain('theme "studio"');
  expect(brief).toContain("Primary goal: Send an enquiry");
});

test("skip spellings are recognised", () => {
  expect(isSkipAnswer("skip")).toBe(true);
  expect(isSkipAnswer("Surprise me — you choose")).toBe(true);
  expect(isSkipAnswer("Just build it")).toBe(true);
  expect(isSkipAnswer("Warm and local")).toBe(false);
});

test("intake question advances with answers and ends at three", () => {
  expect(intakeQuestionFor({ business: "x", answers: [] })?.index).toBe(0);
  expect(intakeQuestionFor({ business: "x", answers: ["a"] })?.id).toBe("goal");
  expect(intakeQuestionFor({ business: "x", answers: ["a", "b"] })?.id).toBe("proof");
  expect(intakeQuestionFor({ business: "x", answers: ["a", "b", "c"] })).toBeNull();
  expect(intakeQuestionFor(null)).toBeNull();
});

test("deriveIntake resumes a half-finished intake from the transcript", () => {
  const messages = [
    { role: "user" as const, content: "A coffee roastery in Lisbon" },
    { role: "assistant" as const, content: `Three quick questions.\n\n${BUILD_QUESTIONS[0].question}` },
    { role: "user" as const, content: "Warm and local" },
    { role: "assistant" as const, content: BUILD_QUESTIONS[1].question },
  ];
  expect(deriveIntake(messages)).toEqual({ business: "A coffee roastery in Lisbon", answers: ["Warm and local"], kind: "page" });
  expect(deriveIntake([])).toBeNull();
  expect(deriveIntake([{ role: "user", content: "show sqac" }])).toBeNull();
});

test("questions never start the intake", () => {
  expect(isPrototypeRequest("What does Gerald build?")).toBe(false);
  expect(isPrototypeRequest("Can you build me a landing page?")).toBe(false);
  expect(isPrototypeRequest("Show me the memory projects")).toBe(false);
  expect(isPrototypeRequest("Build me a site for a coffee roastery")).toBe(true);
  expect(isPrototypeRequest("I need a metrics dashboard for my bakery")).toBe(true);
  expect(isPrototypeRequest("A coffee roastery in Lisbon")).toBe(true);
  expect(isPrototypeRequest("hello there")).toBe(false);
});

test("dashboard intent is detected from the business description", () => {
  expect(detectBuildKind("A metrics dashboard for my SaaS")).toBe("dashboard");
  expect(detectBuildKind("An analytics dashboard for a bakery")).toBe("dashboard");
  expect(detectBuildKind("A KPI dashboard for sales")).toBe("dashboard");
  expect(detectBuildKind("A coffee roastery in Lisbon")).toBe("page");
  expect(detectBuildKind("A law firm for startups")).toBe("page");
});

test("dashboard intake asks dashboard questions, not page questions", () => {
  expect(BUILD_DASHBOARD_QUESTIONS).toHaveLength(3);
  expect(BUILD_DASHBOARD_QUESTIONS[0].question).toContain("dashboard");
  expect(BUILD_DASHBOARD_QUESTIONS[1].question).toContain("decision");
  expect(intakeQuestionFor({ business: "x", answers: [], kind: "dashboard" })?.question).toContain("dashboard");
  expect(intakeQuestionFor({ business: "x", answers: ["Bold and technical"], kind: "dashboard" })?.id).toBe("goal");
});

test("dashboard brief binds the dashboard recipe and sample-data rule", () => {
  const brief = composeBuildBrief(
    "A metrics dashboard for my bakery",
    ["Bold and technical", "Revenue and sales", "Sales trend"],
    "dashboard",
  );
  expect(brief).toContain("KIND (binding): dashboard");
  expect(brief).toContain("NOT a marketing web page");
  expect(brief).toContain('theme "studio"');
  expect(brief).toContain("KpiGrid");
  expect(brief).toContain("BarChart");
  expect(brief).toContain("DataTable");
  expect(brief).toContain("sample=true");
  expect(brief).toContain("Decision at a glance: Revenue and sales");
});

test("dashboard brief is used even when kind is not passed explicitly", () => {
  const brief = composeBuildBrief("An analytics dashboard for a SaaS", ["", "", ""]);
  expect(brief).toContain("KIND (binding): dashboard");
});

test("page brief adds a binding LeadForm line when a form was asked for", () => {
  const brief = composeBuildBrief("A booking form for my salon", ["Warm and local", "Book an appointment", "Your services"]);
  expect(brief).toContain("FORM (binding)");
  expect(brief).toContain("LeadForm, BriefForm");
  expect(brief).toContain("A page without the LeadForm block is wrong");
  const pageBrief = composeBuildBrief("A coffee roastery in Lisbon", ["Warm and local", "Buy or subscribe", "Photos and atmosphere"]);
  expect(pageBrief).not.toContain("LeadForm");
});

test("deriveIntake resumes a dashboard intake as dashboard kind", () => {
  const messages = [
    { role: "user" as const, content: "A metrics dashboard for my SaaS" },
    { role: "assistant" as const, content: BUILD_DASHBOARD_QUESTIONS[0].question },
    { role: "user" as const, content: "Bold and technical" },
    { role: "assistant" as const, content: BUILD_DASHBOARD_QUESTIONS[1].question },
  ];
  expect(deriveIntake(messages)).toEqual({
    business: "A metrics dashboard for my SaaS",
    answers: ["Bold and technical"],
    kind: "dashboard",
  });
});
