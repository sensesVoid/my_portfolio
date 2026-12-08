import { defineCollection, z } from 'astro:content';

const projects = defineCollection({
  schema: z.object({
    title: z.string(),
    description: z.string(),
    stack: z.array(z.string()),
    featured: z.boolean().default(false),
    github: z.string().url().optional(),
    demo: z.string().url().optional(),
    tags: z.array(z.string()),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    status: z.string().optional(),
    outcome: z.string().optional(),
    hero: z.object({
      subtitle: z.string(),
      badges: z.array(z.string()),
      links: z.array(z.object({ text: z.string(), href: z.string() })),
    }).optional(),
  }),
});

export const collections = { projects };