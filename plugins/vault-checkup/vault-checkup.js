#!/usr/bin/env node
// Ownroot 插件：库体检 —— 只读扫描，输出 Markdown 报告，不改任何笔记。
// 零依赖；用法：node vault-checkup.js [库路径] [--out 报告路径] [--stale-days 90]
'use strict';
const fs = require('fs');
const path = require('path');

function arg(argv, flag, def) {
  const i = argv.indexOf(flag);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : def;
}
const argv = process.argv.slice(2);
const root = argv.find(a => a && !a.startsWith('--') && fs.existsSync(a) && fs.statSync(a).isDirectory()) || process.cwd();
const staleDays = Number(arg(argv, '--stale-days', '90')) || 90;
const out = arg(argv, '--out', path.join(root, '00-Inbox', '库体检-' + new Date().toISOString().slice(0, 10) + '.md'));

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

const byName = new Map();
for (const f of files) {
  const name = path.basename(f, '.md');
  if (!byName.has(name)) byName.set(name, []);
  byName.get(name).push(path.relative(root, f).replace(/\\/g, '/'));
}

const links = new Map();
const linkRe = /\[\[([^\]|#]+)(?:[#|][^\]]*)?\]\]/g;
for (const f of files) {
  const txt = fs.readFileSync(f, 'utf8');
  let m;
  while ((m = linkRe.exec(txt))) {
    const target = m[1].trim();
    if (!links.has(target)) links.set(target, []);
    links.get(target).push(path.relative(root, f).replace(/\\/g, '/'));
  }
}

const broken = [];
for (const [target, from] of links) {
  if (!byName.has(target)) broken.push({ target, from: [...new Set(from)] });
}

const now = Date.now();
const stale = [];
for (const f of files) {
  const age = (now - fs.statSync(f).mtimeMs) / 86400000;
  if (age >= staleDays) stale.push({ p: path.relative(root, f).replace(/\\/g, '/'), days: Math.floor(age) });
}

const dup = [...byName].filter(([, v]) => v.length > 1).map(([n, v]) => ({ name: n, paths: v }));

const lines = [
  '# 库体检报告',
  '',
  '- 扫描时间：' + new Date().toLocaleString('zh-CN'),
  '- 库路径：`' + root + '`',
  '- Markdown 笔记：' + files.length + ' 篇',
  '- 双链引用：' + [...links.values()].reduce((n, a) => n + a.length, 0) + ' 处',
  '',
  '## 断链（' + broken.length + '）',
  ''
];
if (!broken.length) lines.push('无。');
else for (const b of broken) lines.push('- `[[' + b.target + ']]` ← ' + b.from.slice(0, 5).map(x => '`' + x + '`').join('、') + (b.from.length > 5 ? ' 等 ' + b.from.length + ' 处' : ''));
lines.push('', '## 同名文件（' + dup.length + '）', '');
if (!dup.length) lines.push('无。');
else for (const d of dup) lines.push('- **' + d.name + '**：' + d.paths.map(x => '`' + x + '`').join('、'));
lines.push('', '## 久未更新（≥ ' + staleDays + ' 天，' + stale.length + '）', '');
if (!stale.length) lines.push('无。');
else for (const s of stale.sort((a, b) => b.days - a.days).slice(0, 50)) lines.push('- ' + s.days + ' 天 · `' + s.p + '`');
if (stale.length > 50) lines.push('- ……另有 ' + (stale.length - 50) + ' 篇未列出');
lines.push('', '> 本报告由 Ownroot 官方插件「库体检」生成，只读扫描，未改动任何笔记。', '');

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, lines.join('\n'), 'utf8');
console.log('体检完成：' + out);
console.log('笔记 ' + files.length + ' 篇 · 断链 ' + broken.length + ' · 同名 ' + dup.length + ' · 久未更新 ' + stale.length);
