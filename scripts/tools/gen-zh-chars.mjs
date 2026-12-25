// 由 OpenCC 字表產生 scripts/lib/zh-chars.json（簡體專用字 → 台灣正體），不要手改該 JSON。
// 用法：cd scripts && npm i --no-save opencc-js@1.4.2 && node tools/gen-zh-chars.mjs
// 「簡體專用字」= OpenCC 簡轉繁字表裡有、但不屬於 Big5 常用字（第一字面）的字；
// 台、里、群、后、吃 這類台灣正常使用的字因此不會被當成簡體。
import fs from 'node:fs';
import OpenCC from 'opencc-js';
import dict from 'opencc-js/dict/STCharacters';
import phrases from 'opencc-js/dict/STPhrases';

const big5 = new Set();
const td = new TextDecoder('big5');
for (let h = 0xa4; h <= 0xc6; h++) {
  for (let l = 0x40; l <= 0xfe; l++) {
    if ((l > 0x7e && l < 0xa1) || (h === 0xc6 && l > 0x7e)) continue;
    big5.add(td.decode(new Uint8Array([h, l])));
  }
}
const toTw = OpenCC.Converter({ from: 'cn', to: 'tw' });
const map = {}, ambiguous = {};
const cands = {};
for (const line of dict.split('|')) {
  const [s, t] = line.split(' ');
  if (!big5.has(s)) cands[s] = new Set([t]);
}
// 詞庫裡出現過其他寫法的字＝一簡對多繁（冲→衝／沖）：只警告，不自動改
for (const line of phrases.split('|')) {
  const [a, b] = line.split(' ').map((x) => [...(x || '')]);
  if (a.length !== b.length) continue;
  a.forEach((c, i) => { if (cands[c]) cands[c].add(b[i]); });
}
for (const [s, set] of Object.entries(cands)) {
  if (set.size === 1) map[s] = toTw(s);
  else ambiguous[s] = [...set].join('');
}
fs.writeFileSync(new URL('../lib/zh-chars.json', import.meta.url), JSON.stringify({
  source: 'OpenCC STCharacters（Apache-2.0），經 opencc-js 1.4.2；由 scripts/tools/gen-zh-chars.mjs 產生', map, ambiguous,
}) + '\n');
console.log(`map ${Object.keys(map).length}、ambiguous ${Object.keys(ambiguous).length}`);
