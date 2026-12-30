# 技术架构

## 技术栈

React、Vite、Phaser 与 CSS。场景使用 Phaser，宠物和穿戴层用 DOM 和 SVG 组合。素材清单映射本地 PNG、WebP 和 SVG。数据先写 IndexedDB，浏览器不支持 IndexedDB 时使用 localStorage 回退。

## 模块

- src/App.jsx 组合启动、选宠、宠物屋、课程地图、商店、衣柜、词卡、家长区和覆盖式课堂/照护流程。
- src/content/demoCurriculum.js 保存演示词汇、32 题、4 节课和照护微任务，并提供结构校验。
- src/content/curriculum/library.js 依据 topics.js 和 cards.js 构建 8 个独立课程包，保留可核实的目录序页、来源及书目字段。books.js 提供开课、错项与复习规则，并保留旧版已确认课程的读取能力。
- src/game/BookSettings.jsx 提供家长选书、目录、来源和开课范围，Books.jsx 与 bookPractice.js 管理顺序学习、复习和音画匹配。
- src/content/curriculum/learningReport.js 从各册自己的记录生成只读的分课报告。src/game/ParentLearning.jsx 按册浏览、搜索和筛选，浏览状态只保留在组件中。切换学生所用课程仍由 BookSettings 处理。
- src/game/BookCollection.jsx 仅展示当前开放主课和已学内容，按课归集练过的补充词卡。图卡索引在 studyIcons.js，原创词卡插图存放于 public/assets/study/original/。
- src/game/petSystem.js 管理六维需求、活跃游玩衰减、照护恢复、装扮穿脱及宠物记录迁移。
- src/game/dialogueSystem.js 管理台词节点、触发优先级、会话上限、冷却和稍后回应。
- src/game/progressSystem.js 管理答题记录、错题、复习等级、词汇掌握和单课奖励幂等。
- src/audio/audioProvider.js 封装浏览器英文 TTS。业务界面不直接调用 SpeechSynthesis。
- src/persistence/storage.js 封装 IndexedDB、版本 envelope、损坏记录备份、导出、重置和 fallback。
- src/assets/manifest.js 映射宠物状态、词卡及 UI 图标到本地路径。

## 存档

单设备存档包含宠物、活动宠物 ID、钱包、库存、设置、课程和词汇进度、错题与复习队列、对话历史及教材选择与分册进度。每只宠物的 equippedCosmetics 为空数组时表示脱下全部装扮。切换宠物、购买与换装直接进入存档写入队列。购买在同一次 React 状态变更里同时扣币与发放，已领取课程奖励和已得题目奖励通过 ID 集合防重复。重置需要家长区确认。

教材目录随应用构建，存档在 textbook.publicProgress 中按 textbookId 保存完成数、开放上限、错题课次和错项目标。practice 按课次序号和分组 ID 保存完成标记、待复习目标与每题最近一次误选记录，主课讲解使用 main 键。studyProgress.js 从本册数据重新关联图卡，旧存档缺少 practice 时从空记录开始。旧设备已有的 textbook.books 继续可用。未选教材时默认人教 PEP 三上。公开课程的首通进度和钱包在同一快照内写入。

每组 practice 下的 answers 以词卡 ID 或本机课程目标为键，记录答对次数、辅助次数、独立答对的题型和最近答对时间。错次和最近误选时间由 errors 汇总。答题证据与金币记录分开，复习时可更新报告。缺少逐题记录的旧存档不会自动升级为已掌握。家长报告、教材和词卡长页的场景画布固定在可视范围内，展开课程不会把整页高度用作纹理尺寸。

应用通过 saveGame 的 keepLatest 选项提交完整快照。连续答题时合并排队中的快照，保留最新一份。切换教材或学习模式时启用 flush，若上一笔写入已提交给 IndexedDB，即可把最新选择交给同一存储区按序写入，避免立即刷新时丢失选择。重置会划分写入边界。其他调用者默认逐个写入。

## 开发命令

npm install
npm run dev
npm run test
npm run build
npm run preview

## 单设备边界

第一版不上传儿童资料或录音，没有云同步、账号、语音识别和付费服务。语音识别开关目前只作为家长配置项预留，点击题目和跟读按钮的听音路径可独立完成。
