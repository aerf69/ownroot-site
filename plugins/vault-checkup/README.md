# 库体检 v1.0.0

只读扫描笔记库，输出一份 Markdown 体检报告：断链、同名文件、久未更新笔记。不改任何笔记。

## 安装

1. 下载 `vault-checkup.zip` 并解压。
2. 放到任意目录，需 Node.js 18+。

## 使用

```bat
node vault-checkup.js "D:\OwnNoteVault"
node vault-checkup.js "D:\OwnNoteVault" --stale-days 30 --out "D:\体检.md"
```

- 报告默认写到库的 `00-Inbox/库体检-日期.md`，用 `--out` 可指定别处。
- `--stale-days` 控制"久未更新"阈值，默认 90 天，最多列出 50 篇。

## 说明

- 只读取 `.md` 文件，跳过 `.git`、`node_modules`、`.ownroot`。
- 断链判定按文件名（不含扩展名）匹配 `[[双链]]`，与 Ownroot 的双链口径一致。
- 零依赖、不联网、不上传。卸载删目录即可。

MIT 许可 · Ownroot 官方
