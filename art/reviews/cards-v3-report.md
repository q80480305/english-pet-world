# V3 词卡复评

[人物与手势对比](people-comparison.webp) 每组三行分别为 793f41b 旧稿、重渲染稿和 48 像素缩图。第一组从左到右为男孩、女孩、老师、家长、问候、告别，第二组为跳跃、挥手、难过、拍手、连接。

本轮重渲染 11 张，调整衣身下摆、腿部、手腕、鞋底和跳跃姿势。家长年龄感、挥手和问候的区分度仍需改进。缩图用于评估小尺寸可读性，手机页面复核另行记录。

[逐图八项预评](cards-v3-review.csv) · [上一版接触表](cards-v3-review.webp)

## 先前审查存档



审查依据为 `Art Skill/english-pet-world-art-SKILL-v3.md`、`english-pet-world-art-ART-BIBLE-v3.md` 和 `english-pet-world-art-PROMPTS-v3.md`。评分采用八项 V3 权重，身份、结构、材质、工艺各占 15%，光照、构图、风格、技术各占 10%。

## Initial result

- Checked 35 card candidates in `art/candidates/card-*-r4.png`.
- All 35 files are 1024×1024 RGBA PNGs with alpha values from 0 to 255. No candidate has a non-zero pixel on the outermost edge.
- 7 symbols score 91.0 and are pending final V3 reference-image sign-off. `paw` scores 89.5 and remains below the gate.
- The remaining 27 assets are below 90 and remain marked `redraw-required` or `pending-reference` in `cards-v3-review.csv`.
- Person and gesture candidates are the lowest group because the R4 render shows smooth doll-like heads, weak neck and jaw construction, simple sweater volumes and under-articulated hands.

## Implemented revision

`art/models/cards.py` now adds a neck, jaw plane, chin, lower eyelids, nostril shadow, sweater center seam and rib lines, turned sleeve cuffs, palm pads, thumbs and finger-joint landmarks to person and hand cards. These changes are source-ready but not represented in the existing R4 PNGs until the Blender render is available.

`art/prompts/cards-v3.md` records the full person, gesture, prop and symbol prompt locks and the acceptance checks for future renders.

## Render status

当前工作机没有 Blender 可执行文件，下载官方 4.3.2 macOS arm64 发行包的网络速度不足以完成安装，因此没有把未渲染的代码变更伪装成正式候选。R4 PNG 仍是本轮可追溯的实际图像，重构后的候选在评分表中明确标记为待重渲染。

完整逐张分数、观察和下一步见 [`cards-v3-review.csv`](cards-v3-review.csv)。
