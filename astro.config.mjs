import fs from 'node:fs';
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import site from './site.config.mjs';

const docs = new URL('./src/content/docs/', import.meta.url);
const hasPages = (dir) =>
  fs.existsSync(new URL(dir, docs)) &&
  fs.readdirSync(new URL(dir, docs), { recursive: true }).some((f) => /\.mdx?$/.test(f));

// 每個有 index.md 的資料夾就是一科，名稱取自它的 title
const sidebar = fs
  .readdirSync(docs, { withFileTypes: true })
  .filter((d) => d.isDirectory() && fs.existsSync(new URL(`${d.name}/index.md`, docs)))
  .map(({ name }) => {
    const src = fs.readFileSync(new URL(`${name}/index.md`, docs), 'utf8');
    const label = src.match(/^title:\s*["']?(.+?)["']?\s*$/m)?.[1] ?? name;
    const items = [{ label: '課程總覽', slug: name }];
    for (const [dir, text] of [['notes', '筆記'], ['problems', '題目']]) {
      if (hasPages(`${name}/${dir}/`))
        items.push({ label: text, items: [{ autogenerate: { directory: `${name}/${dir}` } }] });
    }
    const order = Number(src.match(/^\s+order:\s*(\d+)/m)?.[1] ?? Infinity);
    return { order, label, items };
  })
  .sort((a, b) => (a.order === b.order ? a.label.localeCompare(b.label, 'zh-TW') : a.order - b.order))
  .map(({ label, items }) => ({ label, items }));

export default defineConfig({
  site: site.url,
  markdown: {
    processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }),
  },
  integrations: [
    starlight({
      title: site.title,
      locales: { root: { label: '繁體中文', lang: 'zh-TW' } },
      customCss: [
        '@fontsource-variable/noto-serif-tc',
        '@fontsource-variable/eb-garamond',
        '@fontsource-variable/eb-garamond/wght-italic.css',
        '@fontsource/im-fell-double-pica-sc',
        'katex/dist/katex.min.css',
        './src/styles/custom.css'],
      components: {
        MarkdownContent: './src/components/MarkdownContent.astro',
        SiteTitle: './src/components/SiteTitle.astro',
      },
      // 打字的長文想要「本頁內容」，在該篇加上 tableOfContents: true
      tableOfContents: false,
      sidebar,
    }),
  ],
});
