// src/components/genui/BuildLibrary.tsx
"use client";

import { z } from "zod/v4";
import { createLibrary, defineComponent } from "@openuidev/react-lang";
import {
  BriefForm, CTASection, FAQ, FeatureGrid, Hero, MetricsRow,
  PricingTable, ProcessSection, SiteFooter, SiteNav,
} from "./BuildComponents";

const Section = z.union([
  SiteNav.ref, Hero.ref, FeatureGrid.ref, MetricsRow.ref, ProcessSection.ref,
  PricingTable.ref, FAQ.ref, CTASection.ref, SiteFooter.ref, BriefForm.ref,
]);

export const GeneratedPage = defineComponent({
  name: "GeneratedPage",
  description: "Root of a generated mini-page. theme is studio or paper. businessName and summary seed the brief. Order: SiteNav, Hero, FeatureGrid, optional MetricsRow, ProcessSection, optional PricingTable, FAQ, CTASection, SiteFooter, BriefForm.",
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
      <div className="mx-auto max-w-4xl space-y-2 pb-10">{renderNode(props.blocks)}</div>
    </div>
  ),
});

export const buildLibrary = createLibrary({
  root: "GeneratedPage",
  id: "gerald-build",
  components: [
    GeneratedPage, SiteNav, Hero, FeatureGrid, MetricsRow, ProcessSection,
    PricingTable, FAQ, CTASection, SiteFooter, BriefForm,
  ],
});
