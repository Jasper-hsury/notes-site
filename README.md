# Notæ｜我的知識筆記

大學主科的手寫筆記、計算紙與題目整理，有中文和英文版。

**網站：https://hsury-notae.pages.dev**（[English](https://hsury-notae.pages.dev/en/)）

- **搜尋**：可以用中文或英文搜尋，手寫筆記的結果會直接連到那一頁。
- **閱讀**：可以依章節或頁碼跳頁，手寫稿能縮放 50%–200%，也能下載原始 PDF。
- **外觀**：支援深色與淺色，手機也能看。

用 [Astro](https://astro.build) 和 [Starlight](https://starlight.astro.build) 製作，放在 Cloudflare Pages。

## 本機預覽
需要 Node.js 22.23.4（見 `.node-version`）。

```bash
npm install
npm run dev
```

`npm run dev` 不能搜尋。要試搜尋，先執行 `npm run build`，再執行 `npm run preview`。

## 新增手寫筆記
1. 把 PDF 放到 `public/pdf/<科目>/notes/`，題目放 `problems/`，計算紙放 `scratch/`。單檔上限 25 MiB。
2. 在 `src/content/docs/` 的相同路徑新增同名 `.md`，寫標題、摘要和標籤；英文版放在 `src/content/docs/en/`。
3. （建議）在 `src/keywords/` 的相同路徑新增同名 `.txt`，寫每頁的搜尋關鍵字。
4. 用 `npm run dev` 確認後推上 GitHub。建置時會自動把 PDF 轉成逐頁圖片。

以 `limits` 這份微積分筆記為例：

| 內容 | 檔案 |
|---|---|
| PDF（中英文共用） | `public/pdf/calculus/notes/limits.pdf` |
| 中文頁面 | `src/content/docs/calculus/notes/limits.md` |
| 英文頁面 | `src/content/docs/en/calculus/notes/limits.md` |
| 每頁關鍵字（中英文共用） | `src/keywords/calculus/notes/limits.txt` |

沒有寫 `.md` 時會自動建立一頁，標題先用檔名。還沒有英文版的頁面會先顯示中文，並附上提示。

> repo 和網站都是公開的，放進 `public/pdf/` 的 PDF 任何人都能下載。

### 頁面設定
`.md` 開頭可以寫這些，除了 `title` 都可以省略：

```yaml
---
title: "電路學筆記"
description: "從基本定律到頻率響應"
tags: ["等效電路", "相量"]
aliases: ["戴維寧", "諾頓"]   # 搜尋別名，不會顯示在頁面上
date: 2026-12-23              # 出現在主頁的「最近更新」，最多 3 篇
difficulty: 中                # 易、中、難
outline:                      # 章節目錄，page 是 PDF 頁碼，中英文各寫一份
  - { page: 2, title: "第 1 章　電壓、電流與功率" }
  - { page: 3, title: "第 2 章　電路元件與相依電源" }
---
```

### 每頁關鍵字
手寫的字無法直接搜尋，要靠關鍵字檔。每行一頁，格式是 `頁碼 | 中文 | 英文`：

```text
# 井字號開頭是註解
5 | 節點電壓法、超節點、網目電流法 | nodal analysis, supernode, mesh analysis
13 | 頻率響應、波德圖 | frequency response, Bode plot
```

- 沒有關鍵字的頁不用寫；關鍵字裡不能有 `|`。
- 格式錯誤、頁碼重複或超出 PDF 頁數時，建置會失敗並指出是哪一行。
- 計算紙目前還沒有每頁關鍵字，只能搜到標題、標籤和別名。

### 自動處理的部分
- **下載檔名**：中文是「科目名稱筆記／題目／計算紙」，英文是 `Subject Name note`／`problems`／`scratch paper`。同一科同一類有好幾份時，改用各篇標題。
- **題目**：手寫稿預設收合，點開才看得到過程與答案。

## 科目
| 科目 | 資料夾 |
|---|---|
| 微積分 | `calculus` |
| 工程數學 | `engineering-mathematics` |
| 熱力學 | `thermodynamics` |
| 電路學 | `circuits` |
| 材料力學 | `mechanics-of-materials` |
| 應用力學 | `applied-mechanics` |
| 電子一 | `electronics-1` |
| 電子二 | `electronics-2` |
| 流體力學 | `fluid-mechanics` |
| 控制系統一 | `control-systems-1` |
| 電磁學 | `electromagnetism` |
| 系統動態 | `system-dynamics` |
| 數學解釋或證明 | `math-explanations-and-proofs` |

科目名稱與簡介寫在 `src/content/docs/<科目>/index.md`，順序用裡面的 `sidebar.order` 調整，數字小的在前。

## 網站設定
`site.config.mjs` 可以改網站名稱、主頁的大字與簡介、正式網址、分享預覽圖和網站圖示的版本。

留言目前關閉。要開啟時，到 https://giscus.app 產生設定，再填入 `site.config.mjs` 的 `giscus`。

## 部署
推上 `main` 後，Cloudflare Pages 會自動建置並發布。

- Build command：`npm run build`
- Build output directory：`dist`

每個 PR 都會由 GitHub Actions 完整建置一次，確認沒有錯誤。
