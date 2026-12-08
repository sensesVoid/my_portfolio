// src/components/workspace/briefEvents.ts
export type BriefSeed = { businessName: string; summary: string };
export const OPEN_BRIEF_EVENT = "open-brief";

export function openBrief(seed: BriefSeed) {
  window.dispatchEvent(new CustomEvent<BriefSeed>(OPEN_BRIEF_EVENT, { detail: seed }));
}
