// public/pdf/<科目>/<notes|problems|scratch>/<檔名>.pdf
//   -> public/pages/... 逐頁 WebP
//   -> 沒有對應的 .md 時，自動建立一頁
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import sharp from 'sharp';

const root = fileURLToPath(new URL('..', import.meta.url));
const pdfRoot = path.join(root, 'public/pdf');
const pagesRoot = path.join(root, 'public/pages');
const docsRoot = path.join(root, 'src/content/docs');
const manifestFile = path.join(root, 'src/generated/pages.json');
const assets = path.join(root, 'node_modules/pdfjs-dist/');
const WIDTH = 1600;
const LIMIT = 25 * 1024 * 1024; // Cloudflare Pages 單檔上限

const old = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : {};
const manifest = {};
const files = fs.existsSync(pdfRoot)
  ? fs.readdirSync(pdfRoot, { recursive: true }).filter((f) => /\.pdf$/i.test(f)).sort()
  : [];

for (const file of files) {
  const key = file.replace(/\.pdf$/i, '').split(path.sep).join('/');
  const [course, kind, ...rest] = key.split('/');
  if (!['notes', 'problems', 'scratch'].includes(kind) || !rest.length)
    throw new Error(`${file}：請放在 public/pdf/<科目>/ 底下的 notes/、problems/ 或 scratch/`);

  const data = fs.readFileSync(path.join(pdfRoot, file));
  if (data.length > LIMIT)
    throw new Error(`${file} 超過 25 MiB，Cloudflare Pages 無法發布，請先壓縮或拆成多份`);

  const hash = createHash('sha256').update(data).digest('hex').slice(0, 12);
  const out = path.join(pagesRoot, key);
  const cached = old[key];
  if (cached?.hash === hash && cached.pages.every((_, i) => fs.existsSync(path.join(out, `${hash}-${i + 1}.webp`)))) {
    manifest[key] = cached;
  } else {
    fs.rmSync(out, { recursive: true, force: true });
    fs.mkdirSync(out, { recursive: true });
    const task = getDocument({
      data: new Uint8Array(data),
      cMapUrl: assets + 'cmaps/',
      standardFontDataUrl: assets + 'standard_fonts/',
      wasmUrl: assets + 'wasm/',
      verbosity: 0,
    });
    const doc = await task.promise;
    const pages = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      const viewport = page.getViewport({ scale: WIDTH / page.getViewport({ scale: 1 }).width });
      const target = doc.canvasFactory.create(Math.round(viewport.width), Math.round(viewport.height));
      await page.render({ canvas: target.canvas, viewport }).promise;
      const { width, height } = target.canvas;
      await sharp(target.canvas.toBuffer('image/png')).webp({ quality: 80 }).toFile(path.join(out, `${hash}-${n}.webp`));
      doc.canvasFactory.destroy(target);
      page.cleanup();
      pages.push({ width, height });
    }
    await task.destroy();
    manifest[key] = { hash, file: file.split(path.sep).join('/'), pages };
    console.log(`[pdf] ${file}：${pages.length} 頁`);
  }

  const md = path.join(docsRoot, key + '.md');
  if (!fs.existsSync(md)) {
    fs.mkdirSync(path.dirname(md), { recursive: true });
    fs.writeFileSync(md, `---\ntitle: ${JSON.stringify(path.basename(key))}\ntags: []\n---\n`);
    console.log(`[pdf] 自動建立頁面 ${path.relative(root, md)}`);
  }
  const index = path.join(docsRoot, course, 'index.md');
  if (!fs.existsSync(index)) fs.writeFileSync(index, `---\ntitle: ${JSON.stringify(course)}\n---\n`);
}

fs.mkdirSync(path.dirname(manifestFile), { recursive: true });
fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2));
