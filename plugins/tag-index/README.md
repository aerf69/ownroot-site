# 标签索引 v1.0.0

扫描全库 frontmatter 的 `tags:`，生成按标签分组的 MOC 导航页（每篇笔记都是 `[[双链]]`，可直接点开）。

## 安装

1. 下载 `tag-index.zip` 并解压。
2. 放到任意目录，需 Node.js 18+。

## 使用

```bat
node tag-index.js "D:\OwnNoteVault"
node tag-index.js "D:\OwnNoteVault" --out "D:\OwnNoteVault\20-Notes\标签地图.md"
```

- 默认输出到 `10-Projects/标签索引.md`，重新运行会覆盖这一份报告（不会动其他笔记）。
- 只认 YAML frontmatter 里的 `tags: [标签A, 标签B]` 或 `tags: 单标签` 写法。

## 说明

- 零依赖、纯本地、不联网。
- 卸载删目录即可，生成的索引页留在库里，可继续手动编辑（下次运行会覆盖）。

MIT 许可 · Ownroot 官方
