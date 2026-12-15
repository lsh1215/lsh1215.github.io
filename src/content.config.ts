import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const notes = defineCollection({
  loader: glob({
    base: './src/content',
    pattern: '*/*.{md,mdx}',
    generateId: ({ entry }) => entry.replace(/\.mdx?$/, ''),
  }),
  schema: z.object({
    title: z.string().trim().min(1),
    headline: z.string().trim().min(1).optional(),
    description: z.string().optional(),
    figure: z
      .string()
      .regex(/^[a-z-]+$/)
      .optional(),
    keywords: z.array(z.string()).optional(),
    order: z.number().int().default(100),
  }),
});

export const collections = { notes };
