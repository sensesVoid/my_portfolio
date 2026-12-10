// src/components/genui/BuildLibrary.tsx
"use client";

import { z } from "zod/v4";
import { createLibrary, defineComponent } from "@openuidev/react-lang";
import {
  BentoGrid, BriefForm, CTASection, FAQ, FeatureGrid, Hero, IndexList, MediaPanel, MetricsRow,
  PricingTable, ProcessSection, SiteFooter, SiteNav, SplitHero, StatementBand,
} from "./BuildComponents";

const Section = z.union([
  SiteNav.ref, SplitHero.ref, Hero.ref, FeatureGrid.ref, BentoGrid.ref, IndexList.ref, MediaPanel.ref, StatementBand.ref,
  MetricsRow.ref, ProcessSection.ref, PricingTable.ref, FAQ.ref, CTASection.ref,
  SiteFooter.ref, BriefForm.ref,
]);

export const GeneratedPage = defineComponent({
  name: "GeneratedPage",
  description: "Root of a generated mini-page. theme is studio or paper. businessName and summary seed the brief. Prefer: SiteNav, SplitHero, MediaPanel, IndexList (services/offers) or BentoGrid (features), StatementBand, ProcessSection, optional PricingTable, FAQ, CTASection, SiteFooter, BriefForm.",
  props: z.object({
    theme: z.enum(["studio", "paper"]),
    businessName: z.string(),
    summary: z.string(),
    blocks: z.array(Section),
  }),
  component: ({ props, renderNode }) => (
    <div
      data-theme={props.theme}
      className="min-h-full bg-[var(--page-bg)] p-6 text-[var(--page-text)] lg:p-10"
    >
      <div className="mx-auto max-w-5xl space-y-2 pb-10">{renderNode(props.blocks ?? [])}</div>
    </div>
  ),
});

export const buildLibrary = createLibrary({
  root: "GeneratedPage",
  id: "gerald-build",
  components: [
    GeneratedPage, SiteNav, SplitHero, Hero, FeatureGrid, BentoGrid, IndexList, MediaPanel, StatementBand,
    MetricsRow, ProcessSection, PricingTable, FAQ, CTASection, SiteFooter, BriefForm,
  ],
});
