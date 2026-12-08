// src/components/genui/BuildLibrary.tsx
"use client";

import { z } from "zod/v4";
import { createLibrary, defineComponent } from "@openuidev/react-lang";
import { openBrief } from "../workspace/briefEvents";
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
      <div className="mx-auto max-w-3xl space-y-4 pb-20">{renderNode(props.blocks)}</div>
      <div className="sticky bottom-0 -mx-6 mt-6 border-t border-[var(--page-border)] bg-[var(--page-bg)]/95 px-6 py-3 backdrop-blur lg:-mx-10 lg:px-10">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--page-muted)]">Concept · OpenUI</p>
          <button
            type="button"
            onClick={() => openBrief({ businessName: props.businessName, summary: props.summary })}
            className="rounded-md bg-[var(--page-accent)] px-3 py-1.5 text-xs font-medium text-[var(--page-bg)]"
          >
            Want this built for real?
          </button>
        </div>
      </div>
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
