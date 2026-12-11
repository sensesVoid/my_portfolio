// src/components/genui/BuildComponents.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import {
  BentoGridView, CenterHeroView, GalleryStripView, IndexListView, MediaPanelView,
  PricingTableView, BriefFormView, SplitHeroView, StoryPanelView,
} from "./BuildComponents";
import { OPEN_BRIEF_EVENT } from "../workspace/briefEvents";
import { buildLibrary } from "./BuildLibrary";

test("pricing table shows contact-for-pricing without inventing numbers", () => {
  render(
    <PricingTableView
      tiers={[
        { name: "Starter", price: "Contact for pricing", features: ["One workflow"] },
        { name: "Studio", price: "Contact for pricing", features: ["Full site"] },
      ]}
    />,
  );
  expect(screen.getAllByText("Contact for pricing")).toHaveLength(2);
});

test("brief form opens the modal with the business name", async () => {
  const handler = vi.fn();
  window.addEventListener(OPEN_BRIEF_EVENT, handler);
  render(<BriefFormView businessName="Lisbon Roastery" summary="Coffee subscription" />);
  await userEvent.click(screen.getByRole("button", { name: /start the brief/i }));
  expect(handler).toHaveBeenCalledOnce();
  expect((handler.mock.calls[0][0] as CustomEvent).detail.businessName).toBe("Lisbon Roastery");
  window.removeEventListener(OPEN_BRIEF_EVENT, handler);
});

test("split hero renders highlights and opens the brief", async () => {
  const handler = vi.fn();
  window.addEventListener(OPEN_BRIEF_EVENT, handler);
  render(<SplitHeroView businessName="Lisbon Roastery" headline="Small-batch coffee" subhead="Roasted weekly." ctaLabel="Subscribe" points={["Roasted Tuesdays", "Bike delivery", "Pause anytime"]} />);
  expect(screen.getByRole("heading", { name: "Small-batch coffee" })).toBeInTheDocument();
  expect(screen.getByText("Bike delivery")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: /subscribe/i }));
  expect(handler).toHaveBeenCalledOnce();
  window.removeEventListener(OPEN_BRIEF_EVENT, handler);
});

test("bento grid keeps its lead feature", () => {
  render(<BentoGridView features={[
    { title: "One price", body: "Unlimited transactions." },
    { title: "Reports", body: "Monthly." },
  ]} />);
  expect(screen.getByText("One price")).toBeInTheDocument();
  expect(screen.getByText("Reports")).toBeInTheDocument();
});

test("media panel picks a photo from the declared subject pool", () => {
  render(<MediaPanelView seed="Sunrise Bakery" subject="food" caption="Fresh daily" />);
  const img = screen.getByRole("img", { name: "Fresh daily" });
  expect(img.getAttribute("src")).toMatch(/^https:\/\/picsum\.photos\/id\/(42|292|425|1060|312|488)\/960\/720$/);
  expect(img).toHaveAttribute("loading", "lazy");
});

test("media panel defaults to the workspace pool", () => {
  render(<MediaPanelView seed="Clinic Shield" caption="Ops" />);
  const img = screen.getByRole("img", { name: "Ops" });
  expect(img.getAttribute("src")).toMatch(/^https:\/\/picsum\.photos\/id\/(8|180|60|48)\/960\/720$/);
});

test("index list renders numbered services", () => {
  render(<IndexListView title="What you get" items={[
    { title: "Assessments", body: "HIPAA gap review." },
    { title: "Monitoring", body: "24/7 watch." },
  ]} />);
  expect(screen.getByText("What you get")).toBeInTheDocument();
  expect(screen.getByText("Assessments")).toBeInTheDocument();
  expect(screen.getByText("24/7 watch.")).toBeInTheDocument();
});

test("center hero renders centred copy and opens the brief", async () => {
  const handler = vi.fn();
  window.addEventListener(OPEN_BRIEF_EVENT, handler);
  render(<CenterHeroView businessName="Lisbon Roastery" headline="Small-batch coffee, roasted weekly" subhead="Beans roasted in Lisbon." ctaLabel="Start a subscription" />);
  expect(screen.getByRole("heading", { name: "Small-batch coffee, roasted weekly" })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: /start a subscription/i }));
  expect(handler).toHaveBeenCalledOnce();
  window.removeEventListener(OPEN_BRIEF_EVENT, handler);
});

test("gallery strip renders three photos from the declared subject pool", () => {
  render(<GalleryStripView seed="Sunrise Bakery" subject="food" caption="Fresh daily" />);
  const imgs = screen.getAllByRole("img", { name: "Fresh daily" });
  expect(imgs).toHaveLength(3);
  for (const img of imgs) {
    expect(img.getAttribute("src")).toMatch(/^https:\/\/picsum\.photos\/id\/(42|292|425|1060|312|488)\/480\/640$/);
  }
});

test("story panel renders title, body, and proved points", () => {
  render(<StoryPanelView title="Why we roast small" body="Every bag ships within days." points={["Roasted Tuesdays", "Biked across Lisbon"]} />);
  expect(screen.getByRole("heading", { name: "Why we roast small" })).toBeInTheDocument();
  expect(screen.getByText("Every bag ships within days.")).toBeInTheDocument();
  expect(screen.getByText("Biked across Lisbon")).toBeInTheDocument();
});

test("media panel honours the wide ratio", () => {
  render(<MediaPanelView seed="Lumen" subject="workspace" caption="Ops" ratio="wide" />);
  const img = screen.getByRole("img", { name: "Ops" });
  expect(img.parentElement).toHaveClass("aspect-[16/9]");
});

test("build library has the generated page root", () => {
  expect(buildLibrary.root).toBe("GeneratedPage");
  expect(buildLibrary.components.SplitHero).toBeDefined();
  expect(buildLibrary.components.CenterHero).toBeDefined();
  expect(buildLibrary.components.GalleryStrip).toBeDefined();
  expect(buildLibrary.components.StoryPanel).toBeDefined();
  expect(buildLibrary.components.MediaPanel).toBeDefined();
});
