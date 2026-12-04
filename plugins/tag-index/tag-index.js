#!/usr/bin/env node
// Ownroot 插件：标签索引 —— 扫 frontmatter 的 tags，生成一张 MOC 导航页。
// 零依赖；用法：node tag-index.js [库路径] [--out 报告路径]
'use strict';
const fs = require('fs');
const path = require('path');

function arg(argv, flag, def) {
  const i = argv.indexOf(flag);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : def;
}
const argv = process.argv.slice(2);
const root = argv.find(a => a && !a.startsWith('--') && fs.existsSync(a) && fs.statSync(a).isDirectory()) || process.cwd();
const out = arg(argv, '--out', path.join(root, '10-Projects', '标签索引.md'));

const SKIP = new Set(['.git', 'node_modules', '.ownroot']);
const files = [];
(function walk(dir) {
  let ents;
  try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of ents) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.isFile() && /\.md$/i.test(e.name)) files.push(p);
  }
})(root);

const groups = new Map();
for (const f of files) {
  const txt = fs.readFileSync(f, 'utf8');
  if (!/^---\r?\n/.test(txt)) continue;
  const end = txt.indexOf('\n---', 4);
  if (end < 0) continue;
  const fm = txt.slice(4, end);
  const line = fm.split(/\r?\n/).find(x => /^tags\s*:/i.test(x));
  if (!line) continue;
  const raw = line.replace(/^tags\s*:\s*/i, '').trim().replace(/^\[|\]$/g, '');
  const tags = raw.split(',').map(x => x.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
  const title = path.basename(f, '.md');
  const rel = path.relative(root, f).replace(/\\/g, '/').replace(/\.md$/i, '');
  for (const t of tags) {
    if (!groups.has(t)) groups.set(t, []);
    groups.get(t).push({ title, rel });
  }
}

const sorted = [...groups].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'zh'));
const lines = [
  '---',
  'type: MOC',
  'tags: [索引, ownroot]',
  '---',
  '',
  '# 标签索引',
  '',
  '> 由 Ownroot 官方插件「标签索引」生成，共 ' + sorted.length + ' 个标签、' + files.length + ' 篇笔记。重新运行会整份覆盖本页。',
  ''
];
if (!sorted.length) lines.push('库里没有带 `tags:` 的 frontmatter，先给笔记加上标签再跑一次。');
for (const [tag, items] of sorted) {
  lines.push('## #' + tag + '（' + items.length + '）', '');
  for (const it of items) lines.push('- [[' + it.title + ']] — `' + it.rel + '`');
  lines.push('');
}
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, lines.join('\n'), 'utf8');
console.log('索引已生成：' + out);
console.log('标签 ' + sorted.length + ' 个，引用 ' + [...groups.values()].reduce((n, a) => n + a.length, 0) + ' 处');
