import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        tags: z.array(z.string()).default([]),
        // 填了日期的頁面會出現在主頁的「最近更新」
        date: z.coerce.date().optional(),
        difficulty: z.enum(['易', '中', '難']).optional(),
      }),
    }),
  }),
};
