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

const titleOf = (src) => src.match(/^title:\s*["']?(.+?)["']?\s*$/m)?.[1];

// 每個有 index.md 的資料夾就是一科，名稱取自它的 title
const sidebar = fs
  .readdirSync(docs, { withFileTypes: true })
  .filter((d) => d.name !== 'en' && d.isDirectory() && fs.existsSync(new URL(`${d.name}/index.md`, docs)))
  .map(({ name }) => {
    const src = fs.readFileSync(new URL(`${name}/index.md`, docs), 'utf8');
    const label = titleOf(src) ?? name;
    const enFile = new URL(`en/${name}/index.md`, docs);
    const en = fs.existsSync(enFile) ? titleOf(fs.readFileSync(enFile, 'utf8')) : undefined;
    const items = [{ label: '課程總覽', translations: { en: 'Overview' }, slug: name }];
    for (const [dir, text, textEn] of [['notes', '筆記', 'Notes'], ['problems', '題目', 'Problems'], ['scratch', '計算紙', 'Scratch Paper']]) {
      if (hasPages(`${name}/${dir}/`))
        items.push({ label: text, translations: { en: textEn }, items: [{ autogenerate: { directory: `${name}/${dir}` } }] });
    }
    const order = Number(src.match(/^\s+order:\s*(\d+)/m)?.[1] ?? Infinity);
    return { order, label, translations: en ? { en } : {}, collapsed: true, items };
  })
  .sort((a, b) => (a.order === b.order ? a.label.localeCompare(b.label, 'zh-TW') : a.order - b.order))
  .map(({ order, ...group }) => group);

export default defineConfig({
  site: site.url,
  markdown: {
    processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }),
  },
  integrations: [
    starlight({
      title: { 'zh-TW': site.title, en: site.en.title },
      locales: { root: { label: '繁體中文', lang: 'zh-TW' }, en: { label: 'English', lang: 'en' } },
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
        ThemeSelect: './src/components/ThemeSelect.astro',
        LanguageSelect: './src/components/LanguageSelect.astro',
        MobileMenuToggle: './src/components/MobileMenuToggle.astro',
      },
      // 打字的長文想要「本頁內容」，在該篇加上 tableOfContents: true
      tableOfContents: false,
      sidebar,
      routeMiddleware: './src/routeData.ts',
      head: [
        // 先固定樣式層的順序，否則正式 build 後 reset 會蓋掉版面設定，內容會跑到左邊
        { tag: 'style', content: '@layer starlight.base, starlight.reset, starlight.core, starlight.content, starlight.components, starlight.utils;' },
        // 給不支援 SVG 圖示的瀏覽器與手機主畫面
        { tag: 'link', attrs: { rel: 'icon', href: '/favicon.ico', sizes: '32x32' } },
        { tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' } },
      ],
    }),
  ],
});
