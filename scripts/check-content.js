// 檢查 repo 裡已產生的內容（文章、單集、搜尋索引、術語庫）；有問題時 exit 1。
// 用法：node scripts/check-content.js
'use strict';
const fs = require('fs');
const path = require('path');
const { reportContent } = require('./lib/content-check');

const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const posts = JSON.parse(read('posts.json')).posts.filter((p) => p.status === 'published');
const bodies = {};
for (const p of posts) bodies[p.id] = read(`post/${encodeURIComponent(p.slug || p.id)}/index.md`);
const issues = reportContent({
  posts, bodies, episodes: JSON.parse(read('episodes.json')).episodes,
  extra: { 'search-index.json': read('search-index.json'), 'glossary.json': read('glossary.json') },
});
process.exit(issues.length ? 1 : 0);
