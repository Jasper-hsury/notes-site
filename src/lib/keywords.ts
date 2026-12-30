import type { Lang } from './notes';

// src/keywords/<科目>/<類別>/<檔名>.txt，每行一頁：頁碼 | 中文關鍵字 | 英文關鍵字
const files = import.meta.glob<string>('../keywords/**/*.txt', { query: '?raw', import: 'default', eager: true });

/** 每一頁的搜尋關鍵字。英文頁只用英文，中文頁兩種都放。 */
export function pageKeywords(key: string, lang: Lang, pageCount: number) {
  const result = new Map<number, string>();
  const text = files[`../keywords/${key}.txt`] ?? '';
  for (const line of text.split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue;
    const [num, zh, en, ...extra] = line.split('|').map((s) => s.trim());
    const page = Number(num);
    if (!Number.isInteger(page) || page < 1 || page > pageCount || result.has(page) || en === undefined || extra.length) {
      throw new Error(`src/keywords/${key}.txt 格式有誤：${line}`);
    }
    const words = lang === 'en' ? en : [zh, en].filter(Boolean).join('、');
    if (words) result.set(page, words);
  }
  return result;
}
