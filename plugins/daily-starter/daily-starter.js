#!/usr/bin/env node
// Ownroot 插件：每日启动 —— 按日期生成日记/周记/复盘骨架。
// 零依赖，纯 Node；只写 <库>/00-Inbox/ 下，不碰软件本体。
// 用法：node daily-starter.js [库路径] [--date YYYY-MM-DD] [--dry-run]
'use strict';
const fs = require('fs');
const path = require('path');

function dateArg(argv, flag) {
  const i = argv.indexOf(flag);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : null;
}
function isoDate(d) {
  const p = n => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
function mondayOf(d) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const wd = (x.getDay() + 6) % 7; // 周一=0
  x.setDate(x.getDate() - wd);
  return x;
}

const argv = process.argv.slice(2);
const dry = argv.includes('--dry-run');
const root = argv.find(a => !a.startsWith('--') && !/^\d{4}-\d{2}-\d{2}$/.test(a) && a !== dateArg(argv, '--date')) || process.cwd();
const dateStr = dateArg(argv, '--date') || isoDate(new Date());
if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) { console.error('日期格式要 YYYY-MM-DD'); process.exit(1); }

const d = new Date(dateStr + 'T00:00:00');
const isoWeek = (() => {
  const t = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  t.setDate(t.getDate() + 3 - ((t.getDay() + 6) % 7));
  const w1 = new Date(t.getFullYear(), 0, 4);
  return String(1 + Math.round(((t - w1) / 86400000 - 3 + ((w1.getDay() + 6) % 7)) / 7)).padStart(2, '0');
})();
var ctxDate = dateStr;
var ctxWeek = tplWeek();
function tplWeek() { const m = mondayOf(d); return isoDate(m) + ' ~ ' + isoDate(new Date(m.getFullYear(), m.getMonth(), m.getDate() + 6)); }

function fill(tpl) {
  return tpl
    .replace(/\{\{date\}\}/g, ctxDate)
    .replace(/\{\{week\}\}/g, ctxWeek)
    .replace(/\{\{weekNo\}\}/g, isoWeek)
    .replace(/\{\{year\}\}/g, String(d.getFullYear()));
}

const dir = path.join(root, '00-Inbox');
const here = __dirname;
const jobs = [
  ['daily.md', '日记-' + dateStr + '.md'],
  ['weekly.md', '周记-' + dateStr + '-W' + isoWeek + '.md'],
  ['review.md', '复盘-' + dateStr + '.md']
];

let made = 0, skipped = 0, planned = 0;
for (const [tplFile, outName] of jobs) {
  const src = path.join(here, 'templates', tplFile);
  const out = path.join(dir, outName);
  if (!fs.existsSync(src)) { console.error('模板缺失：' + src); process.exitCode = 1; continue; }
  if (fs.existsSync(out)) { console.log('跳过（已存在）：' + outName); skipped++; continue; }
  const content = fill(fs.readFileSync(src, 'utf8'));
  if (dry) { console.log('[dry-run] 将生成：' + outName); planned++; continue; }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(out, content, 'utf8');
  console.log('已生成：' + outName);
  made++;
}
if (dry) console.log('完成：将生成 ' + planned + '，跳过 ' + skipped + '（dry-run 未写盘）');
else console.log('完成：新建 ' + made + '，跳过 ' + skipped);
