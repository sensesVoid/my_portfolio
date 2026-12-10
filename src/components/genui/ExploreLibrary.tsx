"use client";

import { z } from "zod/v4";
import { createLibrary, defineComponent } from "@openuidev/react-lang";
import { LanguageBar, RepoCard, RepoDetail, RepoGrid } from "./RepoComponents";
import {
  Callout, ComparisonTable, ContactCard, FitBrief, ProcessSteps,
  ServiceCard, ServiceGrid, SkillGroup, StatRow,
} from "./ContentComponents";

const Block = z.union([
  RepoGrid.ref, RepoCard.ref, RepoDetail.ref, LanguageBar.ref,
  SkillGroup.ref, ServiceGrid.ref, ServiceCard.ref, ProcessSteps.ref,
  FitBrief.ref, StatRow.ref, Callout.ref, ContactCard.ref, ComparisonTable.ref,
]);

export const ExploreView = defineComponent({
  name: "ExploreView",
  description: "Root of an Explore answer. One short intro sentence, then the blocks that answer the question.",
  props: z.object({ intro: z.string(), blocks: z.array(Block) }),
  component: ({ props, renderNode }) => (
    <div className="space-y-5 p-6 lg:p-8">
      <p className="max-w-2xl text-sm leading-relaxed text-brand-text">{props.intro}</p>
      {renderNode(props.blocks ?? [])}
    </div>
  ),
});

export const exploreLibrary = createLibrary({
  root: "ExploreView",
  id: "gerald-explore",
  components: [
    ExploreView, RepoGrid, RepoCard, RepoDetail, LanguageBar,
    SkillGroup, ServiceGrid, ServiceCard, ProcessSteps,
    FitBrief, StatRow, Callout, ContactCard, ComparisonTable,
  ],
});