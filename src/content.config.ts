import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    category: z.string(),
    tags: z.array(z.string()).default([]),
    kind: z.enum(['article', 'guide', 'experiment']).default('article'),
    status: z.enum(['published', 'draft']).default('published'),
    featured: z.boolean().default(false),
    accent: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#d7ff3f'),
    cover: z.string().optional(),
    presentation: z.enum(['standard', 'incident-atlas']).default('standard'),
    demo: z.object({
      type: z.enum(['embed', 'link', 'game']).default('embed'),
      url: z.string(),
      label: z.string().default('Открыть эксперимент'),
      source: z.url().optional(),
    }).optional(),
  }),
});

export const collections = { articles };
