# 网页艺术指导

[English](README.md) | **简体中文**

一个让 AI 先做设计、再写网页的 skill：先看灵感，再从三张样张里选方向，首屏点头后才做整站。

## 用它做的网站

| | |
|---|---|
| <img src="showcase/breeze.webp" width="100%" alt="Breeze：一枝香豌豆植物画压在花体大字前，随鼠标弯曲"> | <img src="showcase/clay.webp" width="100%" alt="Clay：一面釉面浮雕花砖，几块正在翻成新颜色"> |
| **Breeze** · 动鼠标就起风，花枝跟着弯。 | **Clay** · 选一种釉，点哪块砖，哪块就翻面。 |
| <img src="showcase/suzhou.webp" width="100%" alt="Suzhou：滚动穿过古画长卷，从山里到湖边，再到戏台"> | <img src="showcase/fifty-three.webp" width="100%" alt="Fifty-Three：滚动穿过分层的版画，沿东海道前行"> |
| **Suzhou** · 往下滚，走进 1759 年的《姑苏繁华图》。 | **Fifty-Three** · 往下滚，沿歌川广重的版画走东海道。 |

品牌都是虚构的。这些网站是用 skill 加上人的多轮反馈做出来的，不是一次生成。

## 流程

| 步骤 | 做什么 |
|---|---|
| 1 | 问清素材、给谁看、希望对方做什么、想要什么感觉 |
| 2 | 找真实网站做成灵感图板，**你来挑** |
| 3 | 做三张差别很大的首屏样张，**你来选** |
| 4 | 把选中的样子写成 `DESIGN.md`，后面每页都照着做 |
| 5 | 做电脑和手机首屏，**你点头** |
| 6 | 做整站，检查，交付 |

里面还有：

- **8 种交互手法**，每种都有能直接打开的示范：随风弯曲、光跟指针、拨开遮挡、翻面、惯性拖动、滚动走进去、小图长成整页、小动效。
- **中文排版规则**：断行、字重、标点、中英混排、字体加载。

## 安装

skill 有中文、英文两版，二选一。两个都装会同时触发。

下载这个仓库，在它的文件夹里打开终端。用 Claude Code 就运行：

```bash
mkdir -p ~/.claude/skills && cp -R zh/web-art-direction-zh ~/.claude/skills/
```

其他支持 `SKILL.md` 的工具，把 `zh/web-art-direction-zh` 放进它的 skills 目录。

## 使用

> 帮我的陶艺工作室做一个官网，照片在 photos 文件夹里。

说“你定，一口气做完”，它就不停下来问。

## 检查脚本

需要 Node 22 以上和 Chrome、Chromium 或 Edge，不用安装别的东西。

- `check` 查代码。
- `shoot` 截静止画面。
- `motion` 自己动手玩一遍，截下动起来的样子。

脚本只能查错误，不能判断好不好看。

## 许可

[MIT](LICENSE)，不含 `showcase/` 里的图，它们只作展示。灵感和画作来源见 [CREDITS.md](CREDITS.md)。
