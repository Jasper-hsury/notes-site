import type { Lang } from './notes';

// src/keywords/<科目>/<類別>/<檔名>.txt，每行一頁：頁碼 | 中文關鍵字 | 英文關鍵字
const files = import.meta.glob<string>('../keywords/**/*.txt', { query: '?raw', import: 'default', eager: true });

/**
 * 英文版的索引不會切開中文，「主應力」就搜不到「應力」。
 * 在每個中文字後面放空格，讓它和中文版一樣逐字建索引。
 */
export const splitHan = (text: string, lang: Lang) =>
  lang === 'en' ? text.replace(/[\p{Script=Han}、]/gu, '$& ') : text;

/** 每一頁的搜尋關鍵字，中英文版都放兩種語言，自己的語言在前。 */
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
    const words = (lang === 'en' ? [en, zh] : [zh, en]).filter(Boolean).join('、');
    if (words) result.set(page, words);
  }
  return result;
}
