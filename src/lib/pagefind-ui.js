import { PagefindUI as Base } from '@pagefind/default-ui/npm_dist/mjs/ui-core.mjs';

const squash = (s) => s.toLowerCase().replace(/[\s\u200b]+/g, '');

// 英文版的索引把中文逐字存放（見 keywords.ts 的 splitHan），查詢也要照樣拆開
const splitHan = (term) =>
  document.documentElement.lang.startsWith('zh') ? term : term.replace(/\p{Script=Han}/gu, ' $& ').trim();

// 結果摘要不顯示為了逐字索引而加的空格
const joinHan = (html) => html.replace(/([\p{Script=Han}、](?:<\/?mark>)*)\s+(?=(?:<\/?mark>)*[\p{Script=Han}、])/gu, '$1');

/**
 * Pagefind 把中文拆成單字比對，搜「莫爾圓」會列出只有「圓」的頁。
 * 這裡只留下整個詞都出現的頁；一頁都沒有時維持原本的結果。
 */
export function keepExactPages(result, query) {
  const phrase = squash(query);
  const terms = query.split(/\s+/).map(squash).filter(Boolean);
  if (!phrase || !result.raw_content || !result.sub_results) return;

  // 切法要和 Pagefind 相同，anchor.location 才對得上
  const words = result.raw_content.split(/[\s\u200b]+/g);
  const anchors = result.anchors.filter((a) => /^h[1-6]$/i.test(a.element)).sort((a, b) => a.location - b.location);
  const sections = result.sub_results
    .filter((sub) => sub.anchor)
    .map((sub) => {
      const start = sub.anchor.location;
      const end = anchors.find((a) => a.location > start)?.location;
      return { sub, text: squash(words.slice(start, end).join('')) };
    });

  let hits = sections.filter(({ text }) => text.includes(phrase));
  if (!hits.length) hits = sections.filter(({ text }) => terms.every((t) => text.includes(t)));
  // 篇名下方的簡介連到頁首，和篇名連結重複；有其他頁時就不列
  const pages = hits.filter(({ sub }) => sub.anchor.id !== '_top');
  if (hits.length) result.sub_results = (pages.length ? pages : hits).map(({ sub }) => sub);
}

export class PagefindUI extends Base {
  constructor({ processResult, processTerm, ...options }) {
    super({
      ...options,
      processTerm: (term) => splitHan(processTerm ? processTerm(term) : term),
      processResult: (result) => {
        processResult?.(result);
        const input = document.querySelector(`${options.element} input`);
        keepExactPages(result, input?.value ?? '');
        for (const item of [result, ...(result.sub_results ?? [])]) {
          if (item.excerpt) item.excerpt = joinHan(item.excerpt);
        }
      },
    });
  }
}
