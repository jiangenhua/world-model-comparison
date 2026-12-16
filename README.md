# Hy-Nomas、Genie 3 与 LingBot-World v2

[阅读交互式对比页](https://jiangenhua.github.io/world-model-comparison/)

独立中文技术对比。围绕同一座灯塔的状态改变、镜头转动和视角重访，梳理三款交互式世界模型如何接收控制、生成视频和保留历史。灯塔为原创 Canvas 示意图。

## 数据范围

| 来源 | 页面收录 | 使用限制 |
| --- | --- | --- |
| [Hy-Nomas-Bench](https://arxiv.org/html/2610.36729v1#S7) | 报告图 13、15、16、17 的 9 行成对人工评测 | 仅保留涉及这三款模型的结果。Genie 3 只参加导航与空间记忆。文本和交替控制采用适配版 LingBot-World v2 |
| [WBench](https://meituan-longcat.github.io/WBench/#leaderboard) | 2026-12-14 的 Navi 子集，158 个案例，均分与 5 项指标 | Genie 3 网页版与 LingBot-World v2 Fast |
| [LongWM-Bench](https://arxiv.org/html/2611.36088v1#S4.T2) | 论文 v1 表 2 的 12 项指标 | Genie 3 托管接口与 LingBot-World v2 14B。前者缺少 4 项长时指标 |

点击第三方评测区下方的「下载全部数据 CSV」可导出 27 行结果。净胜差按 Hy-Nomas 胜率减去对手胜率计算，单位为百分点。缺测格留空。三份评测采用不同协议，未合并计算总分。

技术部分参阅 [Hy-Nomas 技术报告](https://arxiv.org/html/2610.36729v1)、[Google DeepMind 发布说明](https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/)、[Project Genie 原型说明](https://blog.google/innovation-and-ai/models-and-research/google-deepmind/project-genie/) 与 [LingBot-World v2 技术报告](https://arxiv.org/html/2607.07534v1)。数值来自公开资料，未在本项目中重新执行模型。

## 本地查看

下载仓库并直接打开 `index.html`。使用原生 HTML、CSS 和 JavaScript，无后端和构建依赖。外部文献需要联网。

- `data.js` 管理技术对照、来源和原始结果。
- `main.js` 绘制对比图，处理筛选、键盘导航和 CSV 导出。
- `coast.js` 绘制灯塔与海面的预设场景。
- `style.css` 提供桌面和移动端布局，支持减少动态效果的系统偏好。
