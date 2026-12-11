// src/components/genui/BuildLibrary.tsx
"use client";

import { z } from "zod/v4";
import { createLibrary, defineComponent } from "@openuidev/react-lang";
import {
  BentoGrid, BriefForm, CenterHero, CTASection, FAQ, GalleryStrip, IndexList,
  MediaPanel, MetricsRow, PricingTable, ProcessSection, SiteFooter, SiteNav,
  SplitHero, StatementBand, StoryPanel,
} from "./BuildComponents";
import {
  ActivityList, BarChart, DataTable, DonutChart, KpiGrid, LeadForm, LineChart,
} from "./DataComponents";

const Section = z.union([
  SiteNav.ref, SplitHero.ref, CenterHero.ref, BentoGrid.ref, IndexList.ref,
  MediaPanel.ref, GalleryStrip.ref, StoryPanel.ref, StatementBand.ref,
  MetricsRow.ref, ProcessSection.ref, PricingTable.ref, FAQ.ref, CTASection.ref,
  SiteFooter.ref, BriefForm.ref,
  KpiGrid.ref, BarChart.ref, LineChart.ref, DonutChart.ref, DataTable.ref,
  ActivityList.ref, LeadForm.ref,
]);

export const GeneratedPage = defineComponent({
  name: "GeneratedPage",
  description: "Root of a generated page or app surface. theme is one of studio (dark technical), paper (warm local), porcelain (calm premium), pop (playful bright), sage (natural fresh) — follow the BUILD BRIEF archetype exactly. businessName and summary seed the brief. For marketing pages use the archetype recipe (hero, media, lists); for dashboards/data apps use SiteNav, KpiGrid, BarChart/LineChart/DonutChart, DataTable, ActivityList, and LeadForm with no hero. Never use one fixed order for every page.",
  props: z.object({
    theme: z.enum(["studio", "paper", "porcelain", "pop", "sage"]),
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
    GeneratedPage, SiteNav, SplitHero, CenterHero, BentoGrid, IndexList,
    MediaPanel, GalleryStrip, StoryPanel, StatementBand,
    MetricsRow, ProcessSection, PricingTable, FAQ, CTASection, SiteFooter, BriefForm,
    KpiGrid, BarChart, LineChart, DonutChart, DataTable, ActivityList, LeadForm,
  ],
});
