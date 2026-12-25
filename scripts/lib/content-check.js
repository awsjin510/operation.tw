'use strict';
// 發布前內容檢查：簡體字／錯譯殘留、單集編號重複。
// build-static 每次建置都會跑（只警告）；node scripts/check-content.js 有問題時以 exit 1 結束。
const { findIssues } = require('./zh');
const { duplicateCodes } = require('./episode');

const plain = (html) => String(html || '').replace(/<[^>]+>/g, ' ');

function checkContent({ posts, bodies, episodes, extra = {} }) {
  const issues = [];
  const scan = (where, text) => findIssues(text).forEach((x) => issues.push(`${where} 疑似簡體字或錯譯「${x.hit}」：…${x.context}…`));
  for (const p of posts) scan(`/post/${p.slug || p.id}/`, `${p.title}\n${p.excerpt || ''}\n${plain(bodies[p.id])}`);
  for (const e of episodes) scan(`單集 ${e.date}`, `${e.title}\n${e.desc || ''}`);
  for (const [name, text] of Object.entries(extra)) scan(name, text);
  for (const [code, list] of duplicateCodes(episodes)) issues.push(`單集編號重複 ${code}：${list.map((e) => `${e.date} ${e.title.slice(0, 30)}`).join(' ／ ')}`);
  return issues;
}

function reportContent(input) {
  const issues = checkContent(input);
  const prefix = process.env.GITHUB_ACTIONS ? '::warning title=內容檢查::' : '  ⚠ ';
  issues.forEach((i) => console.log(prefix + i));
  if (!issues.length) console.log('  ✓ 內容檢查：沒有簡體字，單集編號無重複');
  return issues;
}

module.exports = { checkContent, reportContent };
