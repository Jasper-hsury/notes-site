import { getCollection } from 'astro:content';

export type Lang = 'zh' | 'en';

export const ui = {
  zh: {
    contents: '目次', recent: '最近更新', notes: '筆記', problems: '題目', scratch: '計算紙', empty: '整理中',
    count: (n: number) => `${n} 篇`,
    difficulty: '難度：', levels: { 易: '易', 中: '中', 難: '難' },
    solution: '手寫過程與答案', scan: '手寫稿',
    pages: (n: number) => `手寫稿，共 ${n} 頁（點頁面可放大）`,
    page: (t: string, n: number) => `${t} 手寫稿第 ${n} 頁`,
    pageHeading: (n: number, h?: string) => `第 ${n} 頁${h ? `　${h}` : ''}`,
    outline: '章節目錄', jump: '跳到頁碼', search: '搜尋',
    zoom: '縮放', zoomOut: '縮小', zoomIn: '放大', zoomReset: '回到 100%',
    download: '下載 PDF',
  },
  en: {
    contents: 'Contents', recent: 'Recently updated', notes: 'Notes', problems: 'Problems', scratch: 'Scratch Paper', empty: 'In progress',
    count: (n: number) => (n === 1 ? '1 entry' : `${n} entries`),
    difficulty: 'Difficulty: ', levels: { 易: 'Easy', 中: 'Medium', 難: 'Hard' },
    solution: 'Handwritten solution', scan: 'Handwritten notes',
    pages: (n: number) => `Handwritten, ${n} ${n === 1 ? 'page' : 'pages'} (select a page to enlarge)`,
    page: (t: string, n: number) => `${t}, handwritten page ${n}`,
    pageHeading: (n: number, h?: string) => `Page ${n}${h ? `: ${h}` : ''}`,
    outline: 'Chapters', jump: 'Jump to page', search: 'Search',
    zoom: 'Zoom', zoomOut: 'Zoom out', zoomIn: 'Zoom in', zoomReset: 'Reset to 100%',
    download: 'Download PDF',
  },
} as const;

/** 內容檔相對路徑，去掉語言資料夾與副檔名，例如 calculus/notes/limits */
export const keyOf = (filePath = '') =>
  filePath.replace(/^.*src\/content\/docs\//, '').replace(/^en\//, '').replace(/\.mdx?$/, '');

/** 同一篇的另一個語言版本，讓搜尋兩種語言都找得到 */
export async function otherVersion(key: string, lang: Lang) {
  const docs = await getCollection('docs');
  return docs.find((d) => keyOf(d.filePath) === key && /^en(\/|$)/.test(d.id) === (lang === 'zh'))?.data;
}

/**
 * 下載時的檔名：中文是「電路學筆記.pdf」，英文是「Electric Circuits note.pdf」。
 * 同一科同一類有好幾份時，改用各篇標題，避免檔名重複。
 */
export async function downloadName(key: string, lang: Lang) {
  const { courses, entries } = await getNotes(lang);
  const [course, kind] = key.split('/');
  const siblings = entries.filter((e) => e.course === course && e.kind === kind);
  const single = siblings.length < 2;
  const base = (single ? courses.find((c) => c.course === course) : siblings.find((e) => e.key === key))?.title ?? course;
  const suffix = lang === 'en'
    ? { notes: ' note', problems: ' problems', scratch: ' scratch paper' }[kind] ?? ''
    : single ? { notes: '筆記', problems: '題目', scratch: '計算紙' }[kind] ?? '' : '';
  const safe = base.replace(/[\\/:*?"<>|]/g, ' ').trim();
  return `${safe}${suffix}.pdf`;
}

/** 以中文頁為準列出所有內容；有英文版的就換成英文標題，沒有的沿用中文 */
export async function getNotes(lang: Lang) {
  const docs = await getCollection('docs');
  const isEn = (d: (typeof docs)[number]) => /^en(\/|$)/.test(d.id);
  const en = new Map(docs.filter(isEn).map((d) => [keyOf(d.filePath), d]));
  const all = docs.filter((d) => !isEn(d)).map((d) => {
    const key = keyOf(d.filePath);
    const [course, kind] = key.split('/');
    const translated = lang === 'en' ? en.get(key)?.data : undefined;
    return {
      key, course, kind,
      href: `${lang === 'en' ? '/en' : ''}/${d.id}/`,
      title: translated?.title ?? d.data.title,
      description: translated ? translated.description : d.data.description,
      date: d.data.date,
      difficulty: d.data.difficulty,
      order: d.data.sidebar.order ?? Infinity,
    };
  });
  const sort = (a: (typeof all)[number], b: (typeof all)[number]) =>
    a.order === b.order ? a.key.localeCompare(b.key, 'zh-TW', { numeric: true }) : a.order - b.order;
  return {
    courses: all.filter((d) => d.key === `${d.course}/index`).sort(sort),
    entries: all.filter((d) => d.key.split('/').length > 2).sort(sort),
  };
}
