# 每日启动 v1.0.0

一键生成当天的日记、周记、复盘骨架，直接落到笔记库的 `00-Inbox/`。

## 安装

1. 下载 `daily-starter.zip`，解压得到插件目录。
2. 整个目录放到任意位置（建议 `D:\Ownroot-Plugins\daily-starter`）。
3. 本机需有 Node.js 18+（或用 Ownroot 自带的 Node 运行时）。

## 使用

```bat
node daily-starter.js "D:\OwnNoteVault" --dry-run
node daily-starter.js "D:\OwnNoteVault"
node daily-starter.js "D:\OwnNoteVault" --date 2026-12-05
```

- 已存在的同名文件会跳过，不覆盖你写过的笔记。
- `--dry-run` 只列出将要生成的文件，不写盘。

## 说明

- 零依赖、纯本地，不联网、不上传任何内容。
- 模板是普通 Markdown，带 YAML frontmatter 和 `[[双链]]`，Ownroot 里可直接编辑。
- 卸载：删掉插件目录即可，生成的笔记留在库里不动。

MIT 许可 · Ownroot 官方
