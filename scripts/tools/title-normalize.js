// 標題標點正規化「對照清單」（只輸出、不套用）：docs/title-normalization.csv，給 Jin 確認後才改。
// 規則：半形 | 與底線 → 全形「｜」（前後不留空白）；中文與英數之間加空格。
// 用法：node scripts/tools/title-normalize.js
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));

const normalize = (t) => String(t)
  .replace(/\s*[|｜_]\s*/g, '｜').replace(/｜{2,}/g, '｜')
  .replace(/([\u3400-\u9fff])([A-Za-z0-9])/g, '$1 $2').replace(/([A-Za-z0-9%])([\u3400-\u9fff])/g, '$1 $2')
  .replace(/\s{2,}/g, ' ').trim();

const cell = (s) => `"${String(s).replace(/"/g, '""')}"`;
const rows = [['類型', '網址', '目前標題', '建議標題']];
for (const p of read('posts.json').posts) rows.push(['文章', `https://operation.tw/post/${p.slug || p.id}/`, p.title, normalize(p.title)]);
for (const e of read('episodes.json').episodes) rows.push(['單集', e.post ? `https://operation.tw${e.post}` : '', e.title, normalize(e.title)]);
const changed = rows.filter((r, i) => i === 0 || r[2] !== r[3]);
fs.writeFileSync(path.join(ROOT, 'docs', 'title-normalization.csv'), '\ufeff' + changed.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n');
console.log(`共 ${changed.length - 1} 筆需要調整（文章 ${changed.filter((r) => r[0] === '文章').length}、單集 ${changed.filter((r) => r[0] === '單集').length}）`);
