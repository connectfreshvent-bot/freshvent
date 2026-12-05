import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),
      readingTime: z.number(),
      cover: image(),
      coverAlt: z.string(),
      /** Optional interactive block rendered after the article */
      widget: z.enum(['health-check']).optional(),
    }),
});

export const collections = { blog };
