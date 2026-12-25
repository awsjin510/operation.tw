'use strict';
// Podcast 集數碼的唯一實作：podcast-to-post / update-podcast-titles / build-static 都用這支，
// 規則改一次就全站一致（以前三份複製的 regex 各自漂移，AI56 這類標題就漏掉了）。

// 從標題開頭抓集數碼（AI35 / EP99 / EP01…；重複編號補救用的字尾如 AI36B，只認 AI/EP，免得 B2B 被當成集數）
function episodeCode(title) {
  const t = String(title || '').trim();
  // 一般情況：碼後接分隔符（AI35_… / EP99｜…）
  const m = t.match(/^((?:AI|EP)\d{1,4}[A-Z]|[A-Za-z]{1,6}\d{1,4})\s*[_|｜\-:：．.]/);
  if (m) return m[1].toUpperCase();
  // 單集標題偶爾碼後直接接中文（AI56趨勢操作｜…）；只認 AI/EP，避免把 APT28、AWS20 之類誤判成集數
  const m2 = t.match(/^((?:AI|EP)\d{1,4})(?=[\u3400-\u9fff])/i);
  return m2 ? m2[1].toUpperCase() : '';
}

// RSS 上編號打錯的單集（content-fixes.json 的 episodeCodes）→ 換成正確編號；其他標題原樣回傳
const { episodeCodes } = require('../content-fixes.json');
const swapCode = (title, to) => String(title).trim().replace(/^[A-Za-z]{1,6}\d{1,4}/, to);
function fixEpisodeTitle(title, date) {
  const fix = episodeCodes[`${date} ${episodeCode(title)}`];
  return fix ? swapCode(title, fix.to) : title;
}
function fixPostTitle(title, id) {
  const code = episodeCode(title);
  const hit = code && Object.entries(episodeCodes).find(([k, f]) => k.endsWith(` ${code}`) && f.posts.includes(Number(id)));
  return hit ? swapCode(title, hit[1].to) : title;
}

// 編號重複的單集：[[編號, [單集, …]], …]
function duplicateCodes(episodes) {
  const by = {};
  for (const e of episodes) { const c = episodeCode(e.title); if (c) (by[c] = by[c] || []).push(e); }
  return Object.entries(by).filter(([, list]) => list.length > 1);
}

module.exports = { episodeCode, fixEpisodeTitle, fixPostTitle, duplicateCodes };
