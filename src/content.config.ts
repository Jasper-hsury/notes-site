import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';

export const collections = {
  // 補上 Starlight 繁中翻譯缺少的搜尋提示
  i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        tags: z.array(z.string()).default([]),
        // 填了日期的頁面會出現在主頁的「最近更新」
        date: z.coerce.date().optional(),
        // 手寫稿的章節目錄：page 是 PDF 頁碼
        outline: z.array(z.object({ page: z.number().int().positive(), title: z.string() })).default([]),
        // 搜尋別名：不會顯示在頁面上，但搜尋得到，例如「戴維寧」
        aliases: z.array(z.string()).default([]),
        difficulty: z.enum(['易', '中', '難']).optional(),
      }),
    }),
  }),
};
