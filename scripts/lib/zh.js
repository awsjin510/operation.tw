'use strict';
// 簡體字與錯譯的修正、檢查。字表 zh-chars.json 由 OpenCC 產生（tools/gen-zh-chars.mjs），
// 需要人工判斷的詞放 scripts/content-fixes.json。
// - fixText：一對一的簡體字直接改成正體；一簡對多繁（冲→衝／沖）只有 phrases 列出的詞才改
// - findIssues：回傳改不掉、需要人看的簡體字與中英夾雜錯譯（例：微soft）
const { map, ambiguous } = require('./zh-chars.json');
const { phrases, whitelist } = require('../content-fixes.json');

const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const WHITELIST_RE = new RegExp(`(${whitelist.map(escRe).join('|')})`);
const PHRASE_RE = new RegExp(Object.keys(phrases).map(escRe).join('|'), 'g');
const HALF_TRANSLATED_RE = /[\u3400-\u9fff](?:soft|oogle|mazon|pple)\b/g;

const fixPlain = (s) => Array.from(s.replace(PHRASE_RE, (m) => phrases[m]), (c) => map[c] || c).join('');

// 純文字或 HTML 都可以；HTML 標籤（網址、屬性）與白名單詞不動
function fixText(s) {
  if (!s) return s;
  return String(s).split(/(<[^>]+>)/).map((part, i) => (i % 2 ? part
    : part.split(WHITELIST_RE).map((t, j) => (j % 2 ? t : fixPlain(t))).join(''))).join('');
}

function findIssues(s) {
  const text = String(s || '').replace(new RegExp(WHITELIST_RE.source, 'g'), (m) => '　'.repeat(m.length));
  const out = [];
  const add = (index, hit) => out.push({ hit, context: text.slice(Math.max(0, index - 8), index + 10).replace(/\s+/g, ' ') });
  let i = 0;
  for (const c of text) {
    if (map[c] || ambiguous[c]) add(i, c);
    i += c.length;
  }
  for (const m of text.matchAll(HALF_TRANSLATED_RE)) add(m.index, m[0]);
  return out;
}

const TEXT_FIELDS = ['title', 'excerpt', 'body', 'desc'];
// 修正物件裡的文字欄位（文章或單集），回傳新物件
function fixFields(obj) {
  const out = { ...obj };
  for (const f of TEXT_FIELDS) if (typeof out[f] === 'string') out[f] = fixText(out[f]);
  return out;
}

module.exports = { fixText, fixFields, findIssues };
