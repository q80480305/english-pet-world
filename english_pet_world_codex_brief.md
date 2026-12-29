# 《英语萌宠乐园 English Pet World》Codex 完整开发任务书

> **项目目标：** 开发一款面向 3–6 岁英语零基础儿童的网页英语学习游戏。孩子通过听、看、说、点选和简单拖拽学习英语；通过答题获得金币，再用金币喂养、清洁、陪伴和装扮自己的电子宠物。游戏要有系统课程、循序渐进题库、错题巩固、宠物成长、商店和家长区。
>
> **新增要求（必须实现）：** 宠物必须具备饥饿、洁净、游玩、装扮兴趣、精力、陪伴需求，并能主动对话、主动邀请孩子学习；详见第 6.5、6.6 节。这些不是可选的后续装饰功能，至少基础闭环必须纳入 Phase 1。
>
> **本文件是 Codex 的执行要求。** 请先检查当前仓库和工具能力，再分阶段完成真实可运行代码，不要只输出计划或设计稿。若仓库已有技术栈，优先沿用；不要未经确认删除或重写已有功能。

> **教材规则更新（2026-12-29）**　家长直接选择游戏内置的教材主题课，无需拍照、上传、填表或制作课程文件。未选教材时默认人教 PEP 三上。各册依据公开目录排序，练习由游戏原创。公开目录能证明教材内容范围，无法证明具体学校的选用情况。第二节及文末的教材验收规则优先于其他章节中的参考课表和阶段示例。

---

# 一、产品定位与设计原则

## 1. 产品信息

- 暂定名称：**英语萌宠乐园 English Pet World**。
- 目标年龄：3–6 岁；默认按 4 岁左右、完全零基础设计。
- 使用平台：PC 浏览器、平板和手机浏览器；横竖屏都应可用，优先适配触屏。
- 学习目标：建立英语听力辨识、基础词汇、简单句型、自然拼读意识和开口模仿的兴趣。
- 游戏类型：儿童英语启蒙 + 电子宠物养成 + 轻量收集装扮。
- 核心原则：**先听懂，再辨认，再模仿，再简单表达**；孩子不识字也能完成核心流程。

## 2. 必须遵守的幼儿交互原则

1. **语音优先，文字辅助。** 所有题目说明、按钮操作提示、奖励反馈都必须有语音。英文目标词必须能播放标准发音；中文解释只作为辅助。不能把中文或英文长句堆在屏幕上要求孩子阅读。
2. 一个页面只做一件事。每屏只呈现一个问题，通常 2–4 个大图选项；按钮要大、间距足、可触摸。
3. 每节课只引入 **3–5 个新词**，最多配 1 个简单句型和 1 个发音/字母音目标。旧词可以反复出现。
4. 每次学习建议 5–8 分钟。随时可暂停、退出，不因中断而惩罚孩子。
5. 错误反馈温和，不扣金币、不批评、不倒计时、不设置失败羞辱动画。示例：“Good try! 再听一次，我们一起找一找。”
6. 宠物不允许死亡、生病、挨饿惩罚或因离线而持续严重衰退。宠物状态只用于温和提醒和互动，不制造焦虑。
7. 不设置真实货币充值、广告、抽奖、付费随机箱、排行榜压力或诱导性消费。
8. 中文家长辅助与英文儿童学习要分层：儿童模式尽量少文字；家长模式可看中文词义、进度和错题。

## 3. 游戏核心闭环

**听/看新词 → 互动练习 → 完成小任务 → 得到金币/星星 → 照顾宠物 → 解锁用品和装扮 → 下一节课 → 错题定期回顾。**

游戏不是让孩子为了养宠物而反复刷简单题；所有金币来源都必须与真实学习行为绑定。宠物照护行动也应成为复习词汇和句型的情景任务。

---

# 二、教材选择与课程原则

## 1. 教材怎么选

- **3–6 岁零基础可选学前听说预备。** 先听音、看图、模仿和做动作。每次约 5 分钟，无需认读单词或使用麦克风。学前内容单独记录，保留 `DEMO_NOT_SCHOOL_ALIGNED` 标识。
- **按教材主题练习时，由家长直接选系列和册别。** 入口在「家长区 → 教材与课程」。无需知道版本时可以一直使用学前课。需要小学参考顺序时，优先展示人教 PEP，同时提供外研新标准三起、粤教沪外、教科广州。选中立即保存，切回原册继续。
- **教材来源由项目维护。** 直接查教育主管部门、出版社和公开目录。禁止把查找教材、录入 JSON、提供封面或版权页、确认全册顺序设为家长任务。课程随应用提供，孩子学习时不访问资料网站。
- **不推断学校用书。** 教育部公布多套英语教材，广州按本地情况发布选用目录。仅凭地区、年级或出版社无法断定学校版本，游戏不收集学校、班级或儿童身份。Cambridge Little Steps 保留为家庭启蒙参考。

### 项目内置的教材范围

首批为三年级上册（2024 秋公开目录）和下册（2025 春公开目录）。下表为游戏小课数，单元内的小课拆分服务于听说启蒙。版本、目录序页、复习安排和来源见[课程映射与公开资源](docs/curriculum-map.md)。

| 教材 | 主编 | 出版社 | 上册 | 下册 |
|---|---|---|---:|---:|
| 人教 PEP | 吴欣 | 人民教育出版社 | 13 | 13 |
| 外研新标准三起 | 孙有中 | 外语教学与研究出版社 | 7 | 6 |
| 粤教沪外 | 陈金诗 | 广东教育出版社、上海外语教育出版社 | 5 | 15 |
| 教科广州 | 龚亚夫 | 教育科学出版社 | 9 | 9 |

### 公开材料的核对方法

1. 使用[教育部教材目录，政府网站转载，附件第 4–5 页](https://www.jtxzf.gov.cn/jintaxian/c102185/202410/5182e51d86b64154962cd6247b596534.shtml)区分同一出版社下的不同主编和系列。用[英语课程标准（2022 年版）](https://www.moe.gov.cn/srcsite/A26/s8001/202204/t20220420_619921.html)第四部分第 13 页核对学段定位。小学一、二年级的预备级与游戏自设的学前课程分开。
2. 优先核对出版社的编排说明和配套目录，再查各册的公开索引。记录版本范围、来源链接、核对日期和可证实的定位。若标题与封面、主编或内容冲突，停止使用存在冲突的证据。缺少 ISBN、印次或印刷页码时保留空值，绝不把相邻册信息补进去。
3. 系列使用独立 `candidateId`，每册使用唯一 `textbookId`。每节游戏课保存 `bookLevel`、`unitId`、`lessonId`、`sourcePage` 和 `pageKind`。目录序页是在线阅读器位置。只有核实纸书后才填写 `printedPage`。单元或章节的来源定位不能用作该页逐词逐句一致的证明。
4. 有公开目录但缺少逐课正文证据时，只能发布 `PUBLIC_TOPIC_PRACTICE` 教材主题课，保留 `isSchoolAligned: false`。每个单元以可核对的标题、位置和顺序为依据，词卡与例句为原创选编。无可靠目录的册别不开放。若以后发布逐课对照包，需要另行核实版次、课次、印刷页码和每项语言目标。

### 模式与学习进度

- **教材主题课**从所选册第一节未完成的小课开始。家长可限制新课开放到哪一课，扩大范围不自动完成前面的课，缩小范围保留已学记录。
- **复习**只显示本册已完成的小课，允许整课或只练错项。复习不解锁新课、不重复发放首通奖励。教材里的复习单元仍按目录先后推进，仅调用本册旧词和旧例句。
- **宠物拓展**包括照护、商店、学前词卡等独立活动。拓展内容不计入任何教材的完成进度。
- **版本隔离**保留设备已有的本机课程。不同版本和册次绝不共用完成数、学习范围或错题。调整顺序或更换版本时使用新的册 ID 或实现显式进度迁移。

## 2. 辅助素材资源

家长区提供 [Super Simple Songs](https://supersimple.com/super-simple-songs/)、[Super Simple 游戏](https://supersimple.com/content-topic/games/)、[British Council LearnEnglish Kids](https://learnenglishkids.britishcouncil.org/) 和 [Cambridge Little Steps](https://www.cambridge.es/en/catalogue/pre-primary/courses/littlesteps2) 的外链。儿童站无法打开时可查看[英国文化教育协会中文资源导航](https://www.britishcouncil.cn/english/online)。LearnEnglish Kids 用于 5–12 岁拓展。所有外链仅供家长在新标签页打开。仅保存必要书目、来源、主题及教学目标，禁止打包出版社插画、整页练习、故事、歌曲、音频或数字包。

## 3. 课程改编原则

1. 教材主题课按目录推进，包括起始和复习板块。人教 PEP 按[出版社的 A、B 必学和 C 选学说明](https://www.pep.com.cn/xw/zt/hd/12/xjcjs/xx/202409/t20240920_1995564.html)安排，选学项目不设通关门槛。其余版本按各自编排独立建库。
2. 每节新授课 3–5 张新词或短语卡，最多 1 个简单句型、1 个语音或字母目标。练习顺序为听音看图、听词选图、看图选音、听宠物短句找图。复习单元不加新词。语音不可用或静音时允许图形匹配，模仿自愿。
3. 题干、正确答案和干扰项限定在本课已展示的目标。词义不同的同形词分别建卡。短句只使用本课的示范句框与目标词，禁止引入后续课词卡。教材外情境另放拓展，避免用照护词推进教材进度。
4. 学前课可从名词、动作走向短句，在颜色、数量和生活场景中复现。下文每级 9 单元、每单元 14 个活动位仅适用于参考方案，小学教材以各册实际目录为准。

**选用依据**可参阅[广州市中小学教材选用管理实施办法](https://jyj.gz.gov.cn/gkmlpt/content/9/9511/mpost_9511134.html)。版本档案与地区选用情况分别维护。

---

# 三、完整课程路线图（27 个单元）

**下方 27 个单元及后续分级课时表仅作学前活动设计参考。** 当前内置课程见第二节。不得把该示意表作为小学教材顺序，或据此宣称已与某一版 Cambridge 教材逐课对齐。

正式 curriculum 数据文件仍须独立于 UI。每个单元/课次至少包含：学习目标、新词、核心句型、语音目标、听力任务、互动任务、宠物迁移任务、复习标签、完成条件、教材定位和核验状态。

## Level 1：建立基础听说和身边事物词汇

| 顺序 | 单元主题 | 游戏化学习内容 / 核心语言方向 | 宠物系统关联 |
|---|---|---|---|
| L1-U1 | What can we see at school? 我们在学校能看到什么？ | hello/goodbye；teacher、boy、girl、school、book、crayon、chair、table、sun、tree；What can you see? / It's a book. / What's your name? | 认识宠物伙伴、学习听从简单提示；房间里的 book、chair 等物品 |
| L1-U2 | What do we look like? 我们长什么样？ | face、hair、eyes、nose、mouth、ears；happy、sad、angry；This is my nose. / How do you feel? | 认识宠物表情、心情和身体部位 |
| L1-U3 | What can our bodies do? 身体可以做什么？ | arms、hands、legs、feet、fingers、head；run、dance、crawl、kick；I have two hands. / Can you run? | 宠物动作互动：run、jump、dance、wave |
| L1-U4 | What is a family? 什么是家庭？ | father、mother、sister、brother、grandfather、grandmother、baby；young/old、tall/short | 宠物家庭照片、称呼和情感 |
| L1-U5 | What is a pet? 什么是宠物？ | dog、bird、rabbit、fish、turtle、cat、hamster、lizard；walk、jump、swim、fly；big/small | 解锁宠物选择、认识宠物种类和动作 |
| L1-U6 | What do we eat? 我们吃什么？ | apple、pear、tomato、carrot、banana、grapes、cucumber、lettuce、pineapple、orange、potato、peas；I like… / Do you like…? | 解锁食物词汇和喂食小游戏；食物仅作为游戏物品，不冒充真实宠物饲养建议 |
| L1-U7 | What is a toy? 什么是玩具？ | car、teddy bear、doll、ball、kite、tricycle、blocks、train、puzzle、robot；颜色、大小 | 解锁球、玩具鼠、积木等宠物玩具 |
| L1-U8 | What can we see in a park? 公园里能看到什么？ | tree、flower、grass、bee、slide、swing、seesaw、sun、cloud、sky、butterfly；What can you see? | 宠物户外散步、找物品和自然探索 |
| L1-U9 | Where do we live? 我们住在哪里？ | city、country、house、farm、apartment、door、window、street、park、market、toy store；near/far | 解锁宠物小屋、房间和装饰区域 |

## Level 2：扩展日常生活、动作表达和句型

| 顺序 | 单元主题 | 游戏化学习内容 / 核心语言方向 | 宠物系统关联 |
|---|---|---|---|
| L2-U1 | What do you like to do at school? 你喜欢在学校做什么？ | paint、draw、color、cut、glue、pencil、marker、paintbrush、scissors；I like to… / I draw with… | 绘画、贴纸、给宠物制作作品 |
| L2-U2 | How can we take care of ourselves? 我们如何照顾自己？ | wash my face、brush my hair、healthy food、drink water、toothbrush、brush、soap、towel；hungry/thirsty/tired/dirty | 解锁清洁、梳理、擦干等照护词汇和任务 |
| L2-U3 | What do we do at home? 我们在家做什么？ | living room、dining room、kitchen、bedroom、bathroom、bed、couch、shower、lamp、fridge；in/on/under | 宠物屋房间探索、物品摆放 |
| L2-U4 | What can we see on a farm? 农场里有什么？ | cow、hen、duck、horse、sheep；feed、groom、collect；lamb、calf、chick、foal、duckling | 动物辨识、照料动作和声音模仿 |
| L2-U5 | What meals do we eat? 我们吃什么餐食？ | breakfast、lunch、dinner、eggs、chicken、salad、pancakes、water、soup、rice、milk、juice、cereal、fish、strawberries；I like… / I have… for breakfast. | 食物商店、喂食任务的听辨与分类 |
| L2-U6 | What clothes do we wear? 我们穿什么衣服？ | pants、shoes、T-shirt、skirt、sweater、socks、jacket、boots、raincoat、dress；sunny/rainy/windy 等天气 | 解锁宠物衣服、帽子、围巾、项圈和颜色搭配 |
| L2-U7 | What can we do with our senses? 我们能用感官做什么？ | see、touch、hear、smell、taste；soft、rough、smooth、sweet、salty、loud、quiet | 通过声音、触感和外观找宠物用品 |
| L2-U8 | How do we travel? 我们如何出行？ | car、train、bus、airplane、boat、bike、helicopter、ship；air/water/land；fast/slow、new/old | 宠物旅行、交通工具和旅行箱任务 |
| L2-U9 | What do plants need to grow? 植物需要什么才能生长？ | plant、seed、soil、rain、sun、water、pot、shovel、watering can、petals、leaves、stem、roots；first/next/then/finally | 宠物花园、浇水和步骤排序任务 |

## Level 3：扩展表达、故事理解和生活迁移

| 顺序 | 单元主题 | 游戏化学习内容 / 核心语言方向 | 宠物系统关联 |
|---|---|---|---|
| L3-U1 | What do we do at school? 我们在学校做什么？ | days of the week、Science、Art、Math、Writing、Reading、PE；颜色、数字 1–20；What day is it? / We have Art. | 周计划、宠物日历任务 |
| L3-U2 | How do we feel? 我们有什么感受？ | shy、silly、scared、excited、surprised、bored；laugh、cry、yawn、jump；How does… feel? | 宠物情绪表情和安抚对话 |
| L3-U3 | How are we the same or different? 我们有什么相同和不同？ | 人物、家庭成员、身高、头发颜色和发型；What does he/she look like? | 宠物外观比较、选择装扮 |
| L3-U4 | What is a wild animal? 什么是野生动物？ | monkey、lion、giraffe、tiger、bear、elephant、snake、whale、eagle、shark、kangaroo；paw、fin、beak、trunk、tail、wing；简单加法 | 野生动物园探索；区分宠物和野生动物 |
| L3-U5 | Who helps our community? 谁在帮助我们的社区？ | firefighter、doctor、chef、police officer、mail carrier、cashier；hospital、restaurant、post office 等地点 | 宠物诊所、宠物店角色扮演 |
| L3-U6 | What do we do in restaurants? 我们在餐厅做什么？ | waiter、menu、drink、rice、lemonade、pizza、spaghetti、ice cream、vegetables 等；What would you like? / I'd like… please. | 宠物餐厅点单和礼貌表达 |
| L3-U7 | What is a routine? 什么是日常作息？ | get up、get dressed、breakfast、go to school、go home、take a bath、brush teeth、put on pajamas、read、go to bed；Let's… | 宠物每日作息、洗漱、休息、玩耍计划 |
| L3-U8 | How can we care for the Earth? 如何保护地球？ | natural、human-made、paper、plastic bottle、cardboard、can、newspaper、recycle、trash、turn on/off | 清理宠物房间、垃圾分类、环保任务 |
| L3-U9 | What do we do on vacation? 假期做什么？ | beach、mountains、forest、amusement park、lake、camp、towel、flashlight、sleeping bag、sunglasses、cap、backpack；hike、row、ride | 宠物旅行、收拾行李和综合复习 |

> 注意：上表是课程结构和主题映射，不是出版社原题清单。具体每课的词汇量、句型、声音目标和练习题由游戏原创生成，并经内容校验。

---

# 四、学前参考路线的 14 课模板

第三节的学前参考单元可按以下 14 个活动位编排，可以根据孩子掌握程度重复播放或拆分。每节 5–8 分钟，每节新增 3–5 个词。

1. **Big Question 热身**：动画/宠物引出主题，播放主题问题；只听和观察，不考试。
2. **新词组 A**：3–5 个新词，逐个播放英文发音、展示大图、中文轻提示。
3. **听音找图**：听到英文，选择对应图片；不显示单词文本作为必需线索。
4. **新词组 B / 复现**：引入下一组词或复习上一组，不超过 5 个新词。
5. **图片配对**：图片与声音、轮廓、场景配对。
6. **动作模仿 TPR**：听 “jump / clap / turn around” 等指令，点击或拖动角色完成动作。
7. **核心句型**：通过宠物或角色对话展示一个句型，孩子选图/补齐图像表达。
8. **故事听力**：原创 3–5 幅连续画面，配慢速短语音；完成一题故事理解。
9. **声音/自然拼读**：只聚焦一个容易辨认的字母音/首音，不要求背完整拼读规则。
10. **情景应用**：在宠物屋、商店、公园等场景中用本单元词汇解决一个小任务。
11. **混合练习**：把当前单元词汇与前面已学词汇混合，降低提示。
12. **口语模仿**：听原音、跟读/模仿；没有麦克风权限时仍可完成，不强制语音识别。
13. **错题小复习**：复习本单元错误项和到期旧词。
14. **单元挑战 / 项目**：原创小游戏或创作任务；达到掌握门槛才解锁下一单元，不通过也可继续练习，不扣奖励。

每节课题目数量建议 5–8 道，其中 1–2 道是重复巩固，题目节奏要有变化，不能连续十几道同一种点选题。

---

# 五、题库与题型设计

## 1. 必须实现的题型

1. **Listen & Pick 听音选图**：播放英文词或短句，孩子点正确图片。
2. **Look & Listen 看图听词**：先看图，再听单词，建立图像与声音联系。
3. **Find It 找一找**：语音说 “Find the red ball.”，孩子在场景中点目标。
4. **Match 配对**：把声音卡片拖到图片/影子上；触屏端支持点击两次完成配对。
5. **Odd One Out 找不同**：从 3–4 张图里找出不属于同一类的图。
6. **Count & Choose 数量题**：听数字或数物品，再选数量图卡。
7. **Sentence Builder 句型拼图**：用图片选项完成 “I like ___.”，不强制拖文字。
8. **Phonics Sound 首音辨识**：听 /b/，在图片中选 ball / book 等；按课程适龄推进。
9. **Story Check 故事理解**：看 3–5 格原创故事，听问题后选画面。
10. **Action Game 动作指令**：根据英语动作词完成宠物动作或点击正确动作图标。
11. **Sort 分类**：水果/玩具/衣物、宠物/野生动物、陆地/水中/空中等。
12. **Speak & Repeat 跟读**：播放标准发音，给孩子模仿的机会。初期不因口音评分；可由家长选择关闭麦克风。

## 2. 题目出题规范

- 每道题至少包含：唯一 ID、课程级别、单元、lesson、技能标签、目标词/句型、题型、英文音频文本、中文提示、图片资源 key、正确答案、干扰项、答错后的提示、奖励值、难度、复习标签。
- 干扰项必须是视觉清晰、适龄且有意义的选项，避免两张图片过于相似造成歧义。
- 每道题只能有一个明确正确答案；自动化测试需校验答案 ID 确实存在于选项中。
- 同一知识点至少用两种题型考查，例如听音辨认 + 场景应用。
- 不要用“拼写错误”惩罚还不具备拼写能力的幼儿。
- 句型难度逐步增加：单词 → “It's a …” → “I like …” → “I have …” → 简单问答。
- 题目文字只供家长和屏幕阅读器使用；儿童界面以音频、图片和动画为主。

## 3. 首批可运行样题（Level 1 Unit 1）

请至少把下面样题做成真实可玩的题目，并在此基础上扩展同单元题库。音频可先通过 TTS 适配层播放。

| ID | 语音提示 | 画面/选项 | 正确答案 | 题型 |
|---|---|---|---|---|
| L1U1-Q001 | “Book.” | book / ball / cat 三张图 | book | 听音选图 |
| L1U1-Q002 | “Find the teacher.” | 教室场景中有 teacher、boy、chair | teacher | 场景找一找 |
| L1U1-Q003 | “What can you see?” | tree / table / fish 三张图 | tree（题目画面展示树） | 看图问答 |
| L1U1-Q004 | “Chair.” | chair / table / book | chair | 听音选图 |
| L1U1-Q005 | “Is it a book?” | 画面展示一本书，Yes / No 用图形按钮表达 | Yes | 理解问答 |
| L1U1-Q006 | “What's your name?” | 两个角色打招呼，选择正确的自我介绍动画 | My name is… | 句型理解 |
| L1U1-Q007 | “Crayon.” | crayon / banana / shoe | crayon | 听音选图 |
| L1U1-Q008 | “Hello!” | 角色挥手 / 睡觉 / 跳跃 | 挥手 | 语用理解 |

必须保证孩子听完音频可以直接点图片完成，不需要阅读 “book / chair” 等文字。

---

# 六、电子宠物系统

## 1. 宠物选择

第一版至少提供 6 种原创宠物：

- Puppy 小狗
- Cat 小猫
- Rabbit 兔子
- Hamster 仓鼠
- Turtle 乌龟
- Bird 小鸟

要求：
- 每种宠物有独立外观、颜色、耳朵/尾巴/动作特征和专属音效；第一只可免费任选。
- 后续宠物可通过课程进度或金币解锁，不允许真实货币购买。
- 每种宠物至少有 idle、happy、sad/comfort、eat、sleep、play、wash/groom、celebrate 8 种状态/动画；资源不齐时先做可替换的 SVG/Canvas 占位，不能以静态 emoji 冒充最终素材。
- 宠物名字可以由孩子选择预设名称，不要求输入文字。
- 可以拥有多只宠物并切换；切换宠物不能丢失成长和物品。

## 2. 宠物属性

基础需求：饥饿、洁净、游玩、精力、陪伴/情绪；另有装扮兴趣事件。属性显示为图标/表情/动作，不向儿童显示复杂数值。完整触发和数值规则以第 6.5 节为准。

- 采用温和状态变化，不做真实时间快速衰减；离线期间不让宠物严重变差。
- 亲密度由陪伴、互动和持续学习增加，不由付费或在线时长增加。
- 状态低时只出现友好提醒：“Let's play together.” / “小伙伴想和你玩一会儿。”
- 宠物不会死亡、受伤、惩罚性逃跑或因没有答题而挨饿。
- 基础食物、基础洗护和基础玩具应免费提供，金币主要用于额外装饰、主题家具、特殊玩具和宠物外观。

## 3. 四大照护玩法（都要与学习挂钩）

### A. 喂食 Feed

学习内容：apple、banana、carrot、fish、food、water、hungry、like 等。

游戏流程：宠物出现饥饿表情 → 播放 “I'm hungry.” → 孩子听词选图或回答 “Which food?” → 选中后拖到食盆 → 宠物吃东西并给反馈。

注意：这些食物作为英语词汇和虚构游戏道具。不要把游戏内容描述成真实宠物的饲养建议；可使用统一“pet food”作为安全主食概念，避免教孩子给现实宠物喂巧克力、糖果、葡萄、洋葱等不适合动物的食物。

### B. 清洁与梳理 Clean & Groom

学习内容：wash、soap、water、towel、brush、clean、dirty、face、hair、teeth 等。

游戏流程：先听指令，再选择 soap / towel / brush；完成泡泡清洁、擦干、梳毛或宠物专用牙刷等互动。根据宠物类型展示适合的动画，不要让所有宠物都做不合理的洗澡动作。

### C. 玩耍 Play

学习内容：ball、toy、jump、run、catch、find、hide、go、stop、fast、slow 等。

游戏流程：听英文指令选择球/玩具，进行接球、找玩具、动作模仿或简单节奏游戏；成功后宠物快乐值提升。

### D. 装扮 Dress Up

学习内容：hat、shirt、shoes、jacket、scarf、collar、red、blue、big、small 等。

游戏流程：听颜色/衣物词，在衣柜中选正确装饰，再拖到宠物身上；鼓励孩子说 “Red hat.” / “I like blue.”。

四大玩法都必须包含 1–3 道对应英语题目或语音指令，而不是纯点击领奖。第一次进入某个玩法时先教学演示，再逐渐减少提示。

## 4. 宠物场景和房间

至少有：宠物主屋、厨房/食盆区、清洁区、游乐区、衣柜区。房间可分阶段开放。每个场景可点击物件播放英文名称，例如 bed、bowl、brush、ball、hat。

---

## 6.5 宠物主动需求系统（本次新增的核心要求）

**产品要求升级：宠物不是一个静态主页角色，也不是只有孩子点按钮才会动的装饰。它必须表现出可理解的生活需求，会观察当前游戏状态、主动开口邀请孩子互动，并把每次需求自然转化为英语听说练习。**

### A. 宠物需求维度

至少实现以下六个维度。儿童界面只显示大图标、表情和简单颜色/动画，不展示复杂数值；家长区可以查看数值和变化记录。

| 需求 | 英文表达 | 表现方式 | 可触发的学习与互动 | 满足后的反馈 |
|---|---|---|---|---|
| 饥饿 Hunger | I'm hungry. / Can I have some food? | 摸肚子、看食盆、轻声提示 | 听辨 food / pet food / water；选择食物；把食物拖进食盆 | 吃东西动画、饱腹表情、感谢孩子 |
| 洁净 Cleanliness | I need a little clean-up. / Let's get clean! | 身上出现少量灰尘视觉效果、拿毛巾或挠挠身体；不得画成生病或受伤 | 识别 soap / water / towel / brush；按顺序完成清洁 | 泡泡/闪光、清爽表情、播放 clean |
| 游玩 Playfulness | Let's play! / Can you play with me? | 拿出球、望向玩具、做期待动作 | 听懂 jump / catch / roll / find；选择玩具并完成动作小游戏 | 开心动画、互动音效、亲密度增加 |
| 装扮 Self-expression / Dress-up | Which hat should I wear? / Let's choose an outfit! | 看向衣柜、拿起帽子或围巾、展示搭配想法 | 听辨颜色、衣物和大小；从图片中选择并装扮 | 转圈展示、镜子前欣赏造型；不评价外貌好坏 |
| 精力 Energy | I'm a little sleepy. / Let's rest. | 打哈欠、慢动作、走到床边 | 学习 sleep / bed / blanket / wake up；选择睡觉或安静活动 | 休息动画、恢复精神；不要求孩子立即退出 |
| 陪伴/情绪 Connection & Mood | Can we learn together? / I'm happy to see you! | 主动挥手、靠近、展示情绪表情 | 情绪词、问候、简单问答、复习旧词 | 亲密度增加；宠物回应孩子的选择和声音 |

注意：装扮需求表达的是“想尝试新造型/想一起搭配”，不是强制换衣，也不意味着孩子没有买衣服就照顾失败。装扮用品应以长期拥有、自由搭配为主。

### B. 需求值、变化和状态算法

建议每项需求以 0–100 内部数值管理，并将规则集中放在 `PetNeedsSystem`，所有参数可配置，不能散落在 UI 中。

初始建议值与规则：
- 新宠物首次领养时：饥饿 80、洁净 85、游玩 65、精力 80、陪伴 50；装扮意愿作为事件/偏好，不必持续衰减。
- 需求值越低，宠物越可能发出温和邀请；高于 70 时通常不主动要求照护。
- 建议分级：70–100 满足；40–69 普通；20–39 想要一点帮助；0–19 需要温和关注。不要使用红色警报、哭泣倒地或危险音效。
- 需求只在孩子实际游玩时缓慢变化，例如每 5–8 分钟活跃游戏时间轻微降低 1–3 点；暂停、切后台、关闭页面和离线期间不衰减。不要靠真实世界倒计时逼迫孩子上线。
- 每次照护只把对应需求恢复到合理值（例如 +20 至 +35），不要求反复刷题或反复操作。
- 满足某项需求后，为它设置冷却时间，避免宠物重复催促；同一时刻最多突出一个主要需求，最多一个次要建议。
- 精力低时宠物可邀请休息，但孩子仍可选择听故事或安静学习；不要把睡眠做成强制等待计时器。
- 需求阈值、衰减速度、恢复数值均由配置定义，并在家长区支持关闭或调低需求提醒。

需求状态不是“生存压力条”，而是用于讲故事、引发对话和复习词汇的教学媒介。任何需求降到最低也不得导致宠物死亡、生病、逃跑、失去物品、清空金币或责怪孩子。

### C. 主动需求触发规则

宠物要能在没有孩子先点击照护按钮时，主动发出邀请。实现一个统一 `PetInteractionDirector` / `PetDialogueDirector`，根据以下优先级挑选下一条互动：

1. 首次进入：宠物主动打招呼、介绍名字和一个简单英文词。
2. 当前需求达到提醒阈值：根据饥饿、洁净、游玩、精力等触发对应邀请。
3. 当前课程完成：宠物主动庆祝，并邀请复习一个本节词汇。
4. 孩子一段时间没有操作：宠物做一个安静的吸引注意动作或说 “Want to play?”，不能高频打断。
5. 孩子回到游戏：宠物说 “Welcome back!”；不抱怨离开时间，不提“你很久没来看我”。
6. 学习里程碑：宠物主动提议“教我一个新单词吧！”并把新课程/旧词复习作为可选择活动。

触发限制：
- 单次游戏会话主动语音邀请建议最多 3 次；两次主动邀请至少间隔 2–3 分钟。
- 孩子拒绝/忽略某个邀请后，当前会话不重复追问同一需求；允许孩子选择“稍后”或直接继续学习。
- 课程讲解、音频播放、答题动画和家长设置期间不插话；语音提示不能与题目音频重叠。
- 主动对话要可暂停、静音、降低频率；声音状态、字幕/图示提示保持同步。
- 不使用内疚、恐惧、孤独、威胁或倒计时文案，例如“你不理我我会伤心”“再不喂我就……”一律禁止。

### D. 需求到英语学习的转化闭环

每次宠物提出需求，都应采用相同的教学结构：

**宠物主动表达 → 播放英文并用动作/图示辅助 → 孩子用听、看、说或点选回应 → 完成 1–3 道小题/一个互动动作 → 宠物给出自然反馈 → 需求得到适度满足 → 相关词进入复习队列。**

示例对话流程：

- 宠物：“I'm hungry. Can you help me?”（摸肚子、看食盆）
- 旁白/宠物：“Find the pet food.”（出现 2–3 张清晰食物图）
- 孩子点选正确图片，将食物拖到食盆；也可点选食物后点食盆，保证触屏可用。
- 宠物：“Yummy! Thank you!”（进食动画）
- 教学回顾：播放 “food” 和 “hungry”，再给一道延迟辨认题。

其他情境也要形成可玩的任务：
- 洁净：宠物说 “Let's get clean.”，孩子按语音找 brush / towel / water，再完成轻量清洁。
- 游玩：宠物说 “Let's play ball.”，孩子先听辨 ball，再听懂 “roll / catch / stop”。
- 装扮：宠物问 “Which hat is blue?”，孩子先听辨颜色，再选择帽子并拖到宠物身上。
- 休息：宠物说 “I'm sleepy.”，孩子选择 bed / blanket，听一段短摇篮故事；不需要输入或阅读文字。

每次照护任务的学习目标必须来自孩子已经学过或当前正在学的词汇。遇到尚未学过的新词，先进入教学步骤，不允许突然考试。

### E. 宠物主动“邀请学习”功能

宠物每天/每次会话可以主动提出轻量学习邀请，但要根据进度和注意力设计，不使用强制签到：

- “Let's learn a new word!”：开启 1 个新词的微课程。
- “Can you help me remember this word?”：开启一个到期错题/旧词复习。
- “I found something!”：展示一张新图片，让孩子听音找图。
- “Can you teach me?”：宠物先播放目标词，邀请孩子跟读；孩子可以选择说、重复听或点选，不要求语音识别。
- “Let's go on an adventure!”：将已学词汇放入宠物花园、厨房、衣柜或游乐场的小探索任务。

主动学习不是自动播放长课程。每次邀请只呈现一个大选择：“一起玩/稍后”，孩子有明确拒绝权。孩子选择后，直接进入 1–3 分钟可完成的微任务；完成后由孩子决定继续、回宠物屋或休息。

### F. 宠物个性与多宠物差异

六种宠物共用同一套需求和对话能力，但在声音/动作/措辞上有差异：
- 小狗：热情、喜欢接球和散步；
- 小猫：好奇、喜欢找东西和梳毛；
- 兔子：温柔、喜欢蔬菜图卡和轻跳；
- 仓鼠：活泼、喜欢滚轮和找藏起来的玩具；
- 乌龟：慢节奏、喜欢观察和安静探索；
- 小鸟：喜欢唱歌、颜色和简单节奏。

差异只体现在动画、音效、偏好的游戏入口和对话台词，不允许某种宠物获得学习优势或让照料成本明显更高。角色个性不能使用攻击性、恐吓或成人化情绪操控。

---

## 6.6 主动对话系统与语音交互（本次新增的核心要求）

### A. 对话体验目标

孩子应该感觉宠物“会和我说话、会问我问题、会邀请我一起学”，而不是只播放固定的领奖音效。游戏采用**语音优先、视觉辅助、低阅读负担**的双向互动方式。

宠物对话至少覆盖：
- 主动问候、介绍自己、询问简单选择；
- 主动表达自己的需求；
- 提出学习邀请、复习邀请和场景探索邀请；
- 对孩子的点选/拖拽/跟读作出上下文相关回应；
- 鼓励孩子说出单词或短句；
- 孩子选择“再说一次”“慢一点”“我来试试”“稍后”等回应。

### B. MVP 对话实现方式

第一版不依赖大语言模型、不要求网络实时对话。先做数据驱动的有限对话系统：
- `dialogueNodes` 保存台词、触发条件、音频 key、动画 key、可选回应和后继节点；
- `PetDialogueDirector` 根据宠物需求、课程进度、复习队列、用户动作、会话状态选择合适节点；
- `DialogueStateMachine` 管理 greeting → prompt → child_choice / optional_speech → response → reward / next_action；
- 同一事件可以从台词池中随机选择一条，但要按冷却和最近播放记录防止重复；
- 重要教学词汇必须由课程词汇表引用，不允许对话系统临时创造课程外考题。

建议数据模型：

```ts
type PetNeedType = 'hunger' | 'cleanliness' | 'play' | 'dressUp' | 'energy' | 'connection';

type PetDialogueTrigger =
  | 'first_visit' | 'welcome_back' | 'need_threshold' | 'lesson_complete'
  | 'review_due' | 'idle_invite' | 'learning_milestone' | 'child_action';

interface PetNeedState {
  hunger: number;
  cleanliness: number;
  play: number;
  energy: number;
  connection: number;
  dressUpInterest: 'none' | 'casual' | 'wants_to_choose';
  lastSatisfiedAt: Partial<Record<PetNeedType, number>>;
}

interface DialogueOption {
  id: string;
  labelAudioKey: string;
  labelAssetKey?: string;
  action: 'accept' | 'later' | 'repeat' | 'slow_audio' | 'choose_option' | 'start_lesson' | 'start_review';
  payload?: Record<string, string>;
}

interface PetDialogueNode {
  id: string;
  petSpecies?: string[];
  trigger: PetDialogueTrigger;
  conditions?: Record<string, unknown>;
  lineAudioKey: string;
  fallbackText: string;
  animationKey: string;
  visualCueAssetKey?: string;
  options?: DialogueOption[];
  nextNodeIds?: string[];
  relatedVocabularyIds?: string[];
  cooldownMinutes?: number;
}
```

类型定义可以按现有项目结构调整，但需保留需求类型、触发器、台词音频、动画、儿童选项和关联词汇等能力。

### C. 孩子怎样回应宠物

优先支持以下输入方式，按可靠性从高到低：
1. **大图点击/双图选择**：默认输入方式，适用于所有年龄和设备。
2. **拖拽/点击组合**：例如把帽子放到宠物头上、把食物放入食盆；触屏不便拖拽时必须有点击替代方案。
3. **语音跟读**：孩子按麦克风/跟读按钮后尝试说单词或短句；麦克风需家长主动开启。
4. **可选语音识别**：仅作为辅助反馈，不作为课程通关条件；不因识别错误扣分或扣金币。

宠物可以问 “What's this?”，但回答区域必须同时有图片选项或“再听一次”入口。不能只给一个麦克风要求孩子回答。

### D. 对话内容规范

- 儿童语音默认使用清晰、自然、温柔的美式英语；关键教学词可慢速播放。
- 一次宠物发言通常 1–8 个英文词；复杂信息拆成多轮短句。
- 对话中英文比例随等级递进：Level 1 主要英文单词 + 极短句 + 简短中文辅助；Level 2 增加常用短句；Level 3 增加简短问答和礼貌表达。
- 中文解释可在家长设置中关闭；即便关闭，视觉线索仍能帮助孩子理解。
- 不让宠物声称自己是真实生命、会受伤或会因为孩子离开而痛苦；明确保持虚拟伙伴身份。
- 不询问儿童真实姓名、地址、学校、联系方式等个人信息；不要诱导孩子向宠物透露秘密。
- 不生成恐怖、暴力、成人、广告、购买诱导或其他不适龄内容。

### E. AI 自由对话作为后续可选功能

MVP 用经过审核的固定台词和规则引擎，保证离线可运行、响应稳定、内容可控。后续若接入 AI 自由对话，必须同时满足：
- 家长主动开启并清楚知情；默认关闭；
- 只围绕当前课程词汇、宠物照护、简单日常话题；
- 设儿童内容安全过滤、话题白名单、长度限制和异常 fallback；
- 不要求儿童提供个人信息，不保存原始录音；
- 语音服务可能把数据发送到第三方时，必须由家长明确同意；
- AI 不得自行改课程、给孩子布置惩罚任务、要求充值或承诺真实情感关系。

**严禁把“接入一个聊天模型”当成主动对话系统已完成。** 需要先完成确定性触发、台词管理、输入回退、状态机和自动化测试。

---

# 七、金币、商店和奖励经济

## 1. 金币获取

建议基准值（可配置）：

- 完成一节学习课：8 金币；
- 首次独立答对每道新题：额外 1–2 金币；
- 完成错题复习：2 金币；
- 完成宠物照护任务：3 金币；
- 完成单元挑战：额外 10 金币。

每日金币奖励总额不限。同一题首次答对后，刷新或重做不重复发奖。奖励重点是完成学习过程，不是仅凭快速点击。

## 2. 商店分类

- 食物：基础食物免费；可用金币买主题零食或食盆皮肤。
- 清洁用品：毛巾、刷子、泡泡、不同颜色的宠物浴盆。
- 玩具：球、飞盘、玩具鼠、积木、跳圈等。
- 服装：帽子、围巾、衣服、鞋、项圈、发饰。
- 房间装饰：床、地毯、墙纸、灯、窗户、花盆。
- 新宠物：通过累计学习里程碑或金币解锁。

## 3. 价格和经济平衡

- 基础道具 5–15 金币；普通服装 20–40；稀有主题服装 50–80；房间套装 80–150；新宠物 100–180。
- 每周正常学习几次就能买到喜欢的装饰，不设置必须连续签到或长时间在线才能买到的物品。
- 已购买物品永久拥有；切换宠物时可重复使用或明确说明是否共享。
- 不用“限时消失”或“错过就没了”的焦虑机制。

---

# 八、错题巩固与记忆系统（必须实现）

## 1. 错题记录

每次答错要记录：questionId、vocabularyId / patternId、错误次数、题型、错误时间、提示是否使用、孩子最后是否答对、下次复习时间。

错误标签至少区分：
- 听音辨词错误；
- 图片辨认错误；
- 词义混淆；
- 句型理解错误；
- 首音/字母音错误；
- 场景应用错误。

## 2. 温和即时纠正

答错后：
1. 播放鼓励语，不扣金币、不扣星星；
2. 再播放一次目标英文词，图片高亮正确答案；
3. 给出非常简短的中文辅助提示（可由家长关闭）；
4. 立即出一道稍简单的相似题，而不是原题重复；
5. 同一个知识点稍后再次出现，确认是否真正掌握。

## 3. 间隔复习策略

采用简化 Leitner / 间隔重复系统：

- 第 0 级：刚出错，当前学习回合稍后再见；
- 第 1 级：同一节课结束前复习；
- 第 2 级：下一次学习时复习；
- 第 3 级：约 1 天后复习；
- 第 4 级：约 3 天后复习；
- 第 5 级：约 7 天后复习。

复习答对则升一级；答错则回到低一级，并降低题目难度。复习队列应混合旧词和新词，每节课建议 20%–35% 为复习题，避免整节课都在刷错题。

## 4. 掌握判定

词汇由 `new → learning → practicing → mastered` 四态管理。

某个词至少满足以下条件才标记 mastered：
- 至少 3 次正确；
- 正确发生在至少 2 个不同回合；
- 至少覆盖听音辨认和看图/情景应用两种题型；
- 至少有一次不是紧接着提示后的机械重复。

掌握后仍可在后续单元中低频复现，避免遗忘。

## 5. 家长可见数据

展示“最近学会的词”“正在练习的词”“需要复习的词”“听力/图片/句型表现”，不要只展示考试分数。支持按周查看，不给儿童做失败排名。

---

# 九、音频、语音与素材系统

## 1. 音频要求

- 目标英文单词必须支持单独播放、慢速播放和正常速度播放。
- 句子需要自然语调，避免逐字机器人式朗读。
- 中文提示使用简短、自然的儿童语气。
- 音效包括点击、正确、提示、金币、宠物叫声、动作和奖励；音量可调、可静音。
- 优先准备高质量真人/授权录音；早期可以使用浏览器 SpeechSynthesis 作为可替换 fallback。
- 建立 `AudioProvider` 抽象，区分 `playWord`、`playSentence`、`playInstruction`、`playFeedback`、`playSfx`，不要让业务代码直接散落调用 TTS。
- 英文语音默认美式英语；未来可扩展英式英语。

## 2. 语音输入

- MVP 不强制依赖语音识别。孩子只跟读也能完成课程。
- 可选加入麦克风跟读功能，但必须由家长主动启用并授权。
- 不默认录音、不上传或长期保存儿童声音；如果浏览器语音识别服务可能把音频发送到第三方，必须明确提示家长并默认关闭。
- 语音识别不可用时，自动退回“听音 + 点图”题型，课程不能卡住。
- 不因幼儿口音、音量、发音发展阶段而扣金币。

## 3. 图片和动画

- 使用原创统一视觉风格：圆润、柔和、颜色明快、低细节、边界清楚、透明背景角色素材。
- 宠物角色和可穿戴物品需要分层，服饰可独立叠加。
- 每个学习词尽量配一张单一主体图片，背景干净，避免一张图有多个相近目标。
- 图片要有 `assetKey`，由 manifest 管理；禁止把远程图片 URL 写死在题库内容里。
- 如果当前 Codex 会话没有真正可用的图像生成工具，不要假称已生成素材，也不要擅自调用未知的付费 API 或读取用户密钥。先用本地 SVG/Canvas 占位图，写清楚每个素材的生成提示词并保持资源接口可替换。
- 原创宠物至少包括：待机、开心、吃东西、清洁/梳理、玩耍、睡觉、庆祝等表情/动作。

---

# 十、界面和页面结构

## 儿童主流程

1. **启动页**：游戏 Logo、开始按钮、家长入口（家长入口需简单锁定）。
2. **宠物选择页**：6 种宠物大图、英文语音读出名字；允许免费选择第一只。
3. **宠物主页**：宠物居中展示；四个主要入口 Feed / Clean / Play / Dress；学习地图入口；金币、星星和宠物状态图标。
4. **课程地图**：Level 1/2/3 分区，单元按顺序开放；已学过的课可重玩；未开放单元只展示轮廓，不制造挫败感。
5. **课堂页**：大图、音频播放按钮、最多 4 个大选项、当前进度点；答题后宠物/老师角色即时反馈。
6. **奖励页**：显示金币、星星和宠物庆祝动画；一键进入宠物照护或下一课。
7. **宠物照护页**：喂食、清洁、玩耍、装扮、休息；宠物能主动表达需求并从主页邀请学习。每次动作插入相关语言小题。
8. **宠物对话层**：宠物在主页/房间内可主动问候、表达需求、邀请学习或复习；对话提供语音、表情/动作和大图回应，不依赖阅读。
9. **商店页**：分类、价格、预览、购买确认；孩子误触时允许取消。
10. **衣柜页**：已拥有物品、预览、穿戴/卸下。
11. **收藏册**：学过的动物、食物、物品词卡；点击能播放发音。

## 家长区

- 学习进度：总课时、完成单元、已掌握词汇；
- 错题复习：按词汇/题型查看；
- 学习时长：每日时长提醒和暂停设置；
- 音频设置：语速、音量、中文提示开关、麦克风开关；
- 难度设置：初学/普通/加强；
- 隐私与数据：本地保存说明、导出/重置数据；
- 拓展资源：教材、Super Simple、British Council 官方链接；
- 家长入口需通过长按、简单算术或其他成人确认，避免儿童误入。

---

# 十一、技术实现建议

先检查仓库。如果没有既定技术栈，可以采用：

- React + Vite + TypeScript：页面和 UI；
- Phaser 3：宠物房间、角色动画和小游戏；若实际玩法用 DOM 更易维护，也可使用 React/CSS，不要为了使用 Phaser 把简单页面做复杂；
- Zustand：共享游戏状态；
- IndexedDB：课程进度、宠物、金币、商店、错题队列和设置的本地持久化；
- Zod 或等价 schema：校验 JSON 题库和课程数据；
- Vitest + Playwright：单元测试和端到端验收。

## 数据结构至少拆分以下模块

```text
src/
  app/                 # 路由、启动、全局状态
  game/                # 宠物场景、动画、互动小游戏
  features/
    onboarding/        # 首次进入、宠物选择
    curriculum/        # 课程地图、lesson runner
    question-engine/   # 题目渲染、判题、提示
    review/            # 错题队列、间隔复习、掌握度
    pet-care/          # 喂食、清洁、玩耍、装扮
    shop/              # 商店、购买、库存
    parent-dashboard/  # 家长区
  content/
    curriculum/        # 分系列、分册的公开目录及原创主题课
    questions/         # 题库 JSON
    vocabulary/        # 词汇和句型数据
  audio/               # TTS / 录音 / 音效 provider
  assets/              # 图片、宠物、图标、动画资源
  persistence/         # IndexedDB、版本迁移、恢复
  shared/              # 通用组件、类型、工具
```

## 核心数据实体

- `Pet`: id、species、name、unlockedAt、equippedCosmetics、needs（hunger/cleanliness/play/energy/connection/dressUpInterest）、affection、mood、animationState、lastInteractionAt。
- `Wallet`: coins、earnedTotal、spentTotal、lastRewardDate。
- `Inventory`: itemId、quantity、ownedAt、equippedPetId。
- `CurriculumProgress`: levelId、unitId、lessonId、status、stars、completedAt。
- `VocabularyProgress`: vocabularyId、state、correctCount、wrongCount、masteryScore、nextReviewAt、lastSeenAt。
- `MistakeRecord`: questionId、vocabularyIds、errorType、wrongAt、attemptCount、reviewLevel、nextReviewAt。
- `Question`: id、unitId、lessonId、type、targetIds、promptAudioKey、promptText、zhHint、options、correctOptionId、hint、difficulty、assetKeys、tags、reward。
- `ShopItem`: id、category、price、assetKey、unlockCondition、isConsumable。
- `AudioAsset`: key、language、text、voice、speed、uri/fallback。
- `PetDialogueNode`: id、trigger、conditions、lineAudioKey、animationKey、options、relatedVocabularyIds、cooldownMinutes。
- `PetDialogueHistory`: petId、nodeId、triggeredAt、childResponse、completedAction，用于冷却、防重复和对话上下文。
- `PetNeedEvent`: petId、needType、beforeValue、afterValue、cause、createdAt，用于需求变化审计和调参。

## 持久化和恢复

- 使用 IndexedDB 保存，不要只使用 localStorage 存所有数据。
- 设计数据库版本号与迁移逻辑。
- 保存失败时提示家长，不可默默丢弃旧数据。
- 数据损坏/版本不兼容时先备份原始数据，再允许家长明确选择重置。
- 每次关键操作（购买、课程完成、宠物切换）要保证状态一致，不发生金币扣除但物品未发放等问题。
- 初版支持单设备本地存档；云同步作为后续可选功能，不默认上传儿童数据。

---

# 十二、内容文件格式示例

请采用 JSON/TypeScript 数据驱动内容，并提供 schema 校验。示例仅用于定义数据结构：

```json
{
  "id": "L1U5-L03-Q02",
  "levelId": "L1",
  "unitId": "L1-U5",
  "lessonId": "L1-U5-L03",
  "type": "listen_pick",
  "skillTags": ["listening", "vocabulary", "pets"],
  "vocabularyIds": ["pet.rabbit"],
  "prompt": {
    "en": "Rabbit.",
    "zh": "听一听，找出小兔子。",
    "audioKey": "en.rabbit.word"
  },
  "options": [
    { "id": "a", "assetKey": "pet.rabbit" },
    { "id": "b", "assetKey": "pet.cat" },
    { "id": "c", "assetKey": "pet.turtle" }
  ],
  "correctOptionId": "a",
  "hint": {
    "audioKey": "en.rabbit.repeat",
    "assetKey": "pet.rabbit.highlight"
  },
  "difficulty": 1,
  "rewardCoins": 1,
  "reviewTags": ["pets", "animal-names"]
}
```

数据校验规则：
- id 全局唯一；
- 每题恰有一个正确选项；
- `correctOptionId` 必须存在于 options；
- 每个 assetKey、audioKey 都必须能在 manifest/provider 中找到或有明确 fallback；
- 每个 lesson 新增词汇不超过 5 个；
- 每个课程单元的词汇、句型和题型覆盖完整；
- 不允许相同题目只改 ID 后重复堆数量；
- 所有英文提示都有可播放的音频 fallback。

---

# 十三、项目分阶段执行，不得跳步

## Phase 0：仓库检查与开发计划

1. 查看仓库结构、已有技术栈、运行方式、现有测试和 `AGENTS.md` / 项目约定。
2. 不要覆盖用户已有代码，不要擅自删文件或重置 Git。
3. 输出简短实施计划，创建 `docs/product-spec.md`、`docs/curriculum-map.md`、`docs/architecture.md`、`docs/asset-list.md`。
4. 明确当前是否存在可用图像生成工具；若无，使用本地占位素材并写出素材提示词，不调用未知 API。
5. 运行现有项目，记录基线构建和测试结果。

## Phase 1：可玩的最小完整闭环

必须完成：
- 启动、家长入口、首次宠物选择；
- 一个可交互的宠物主页；
- 六维宠物需求状态（饥饿、洁净、游玩、装扮兴趣、精力、陪伴）及基础变化规则；
- 一个主动需求邀请和一个主动学习邀请的真实对话流程；
- 四类宠物照护入口及休息互动；
- Level 1 Unit 1 完整可玩的至少 4 节课；
- 至少 30 道原创题，覆盖 6 种以上题型；
- 英文 TTS/音频适配层；
- 答题金币奖励、商店购买、衣柜穿戴；
- 错题记录、即时纠正、下一次复习；
- IndexedDB 保存和刷新恢复；
- PC、手机触屏布局。

注意：第一阶段先验证“学英语 → 答题 → 得金币 → 照顾宠物 → 存档”的闭环，不要先堆大量空白课程页面。

## Phase 2：完整 Level 1

- 按表格完成 Level 1 全部 9 个单元；
- 每单元 14 个 lesson slot；
- 每课至少 5–8 道有意义的练习，题型不能完全重复；
- 每单元加入故事理解、声音/自然拼读和宠物情景应用；
- 完成 Level 1 学习进度、复习和单元挑战。

## Phase 3：完整 Level 2

- 完成 9 个单元；
- 加入更丰富的动作短语、方位、感官、天气、交通、食物和衣物表达；
- 解锁更完整的洗护、喂食、换装和旅行玩法；
- 保留旧词混合复习，不让新等级把旧词丢掉。

## Phase 4：完整 Level 3

- 完成 9 个单元；
- 加入更长的语音短句、故事顺序、简单原因表达、礼貌点单、日常作息和环保分类；
- 引入更综合的任务，但不提前引入成人式语法讲解。

## Phase 5：质量与发布

- 全面测试题库、存档、金币、库存、宠物切换、错题复习；
- 测试不同分辨率、触屏和键鼠；
- 增加加载、空状态、音频不可用、数据损坏、浏览器刷新等异常处理；
- 提供 README、运行命令、构建命令、数据维护说明、素材清单和部署说明；
- `npm run build` 和测试必须通过；
- 明确列出尚未实现的功能，不要把占位内容说成已完成。

---

# 十四、验收标准（必须逐项验证）

## 学习体验

- [ ] 3–6 岁零基础儿童仅靠听语音和看图，能完成核心教学流程。
- [ ] 每屏一个清晰任务；核心选项 2–4 个；点击区域足够大。
- [ ] 每节新词不超过 5 个。
- [ ] 词汇至少以两种题型出现，并能在后续复现。
- [ ] 英文单词和句子能单独播放；语音不可用时有 fallback。
- [ ] 麦克风不是必选项；不授权麦克风也能通关。
- [ ] 宠物主动发言与题目音频不会重叠，且有静音、稍后、再听一次控制。
- [ ] 主动邀请有冷却和频率上限，不使用内疚、恐惧或离线惩罚话术。

## 宠物与经济

- [ ] 至少 6 种宠物可选；可解锁、拥有和切换多只宠物。
- [ ] 宠物具备饥饿、洁净、游玩、精力、陪伴等需求，并有装扮兴趣事件；需求有图标/动作反馈。
- [ ] 宠物能根据当前需求、课程进度和复习队列主动发起问候、照护邀请和学习邀请。
- [ ] 宠物需求只在活跃游戏期间缓慢变化，离线/暂停不衰减；拒绝邀请不惩罚、不反复催促。
- [ ] 每次需求互动都能自然引出 1–3 道已学/正在学的英语练习，并关联复习队列。
- [ ] 宠物对话能根据孩子点选/拖拽回应；语音识别可选且不作为通关条件。
- [ ] 喂食、清洁/梳理、玩耍、装扮四种操作都包含英语听力/答题。
- [ ] 正确答题获得金币；错题不扣金币。
- [ ] 商店购买、库存变化和金币扣除保持一致。
- [ ] 基础照护不因没金币而被封锁。
- [ ] 宠物不会死亡或因离线惩罚孩子。

## 错题与学习数据

- [ ] 每次答错被记录并关联到词汇/句型/技能标签。
- [ ] 即时提示后会安排稍后再次复习。
- [ ] 到期复习能在下一次学习中出现。
- [ ] 正确复习会逐渐延长间隔，答错会降低难度。
- [ ] 掌握判定不是只看一次答对。
- [ ] 家长区能看到掌握、练习和待复习内容。

## 技术质量

- [ ] 刷新页面后宠物、金币、课程进度和库存都能恢复。
- [ ] 数据迁移有版本号和失败保护。
- [ ] PC 与移动端均可操作；无横向溢出和误触问题。
- [ ] 无未经授权的外部 API、密钥、广告或儿童数据上传。
- [ ] 构建与自动化测试通过。

---

# 十五、Codex 执行纪律

1. 先检查当前仓库，再决定文件结构；本任务书是产品要求，不代表可以推翻已有技术架构。
2. 不要只生成 UI 截图或静态页面，必须实现交互、状态、持久化和真实题目。
3. 课程内容与 UI 分离；新增单元优先写数据文件和 schema，不要复制页面组件。
4. 不要用同一道题换图片或换 ID 的方式凑数量。
5. 每个 Phase 结束先运行构建、测试和实际浏览器验收，再进入下一阶段。
6. 遇到不确定的素材、API 或权限，先使用本地 fallback，并在报告中说明；不要伪造完成状态。
7. 不要把全部代码一次性塞进一个组件；按功能拆分，保证可维护。
8. 每阶段结束提供：完成内容、改动文件、启动方式、测试结果、未完成项和下一阶段计划。
9. 当前开发优先级：**学习流程正确性 > 错题系统 > 宠物需求与主动对话闭环 > 素材丰富度 > 装饰性特效**。
10. 最终交付必须是一款可以在浏览器中真实游玩的网页游戏，而不是单纯的课程文档或设计原型。

---

# 十六、给 Codex 的启动指令

现在开始执行 Phase 0。先检查仓库、现有规则文件和开发环境，确认是否已有项目可以沿用。不要先问我一长串问题；对非关键细节做合理默认，并在文档中记录假设。完成检查后继续按 Phase 1 实现第一个可玩的闭环，不要停留在计划阶段。后续按第二节的公开资料核对和版本隔离规则扩充教材课程包，参考课表只用于独立学前活动。每个阶段都要运行测试并报告真实结果。


# 十七、参考资料与可点击资源

以下链接供家长选购教材、核对课程范围和寻找补充练习。请遵守各网站版权及授权条款，不要将受版权保护的媒体直接复制进游戏。

## Cambridge Little Steps Second Edition

- [系列总览与课程级别](https://www.cambridge.es/en/catalogue/pre-primary/courses/littlesteps2)
- [学生用书、活动册、Phonics、Numeracy、Flashcards 等组件说明](https://www.cambridge.es/en/catalogue/pre-primary/courses/littlesteps2/components)
- [Cambridge One 数字包说明](https://www.cambridge.es/en/catalogue/pre-primary/courses/littlesteps2/digital)
- [Level 1 Teacher's Book 样章与目录](https://www.cambridge.org/sites/default/files/media/documents/cambridge-little-steps-teachers-book.pdf)
- [Level 2 Teacher's Book 样章与课程范围](https://assets.cambridge.org/97810098/00716/excerpt/9781009800716_excerpt.pdf)
- [Level 3 Teacher's Book 样章与课程范围（Second Edition）](https://assets.cambridge.org/97810098/00723/excerpt/9781009800723_excerpt.pdf)
- [Level 1 Student's Book with Digital Pack](https://shop.cambridge.org/english/product/2700244560)
- [Level 2 Student's Book with Digital Pack](https://shop.cambridge.org/english/product/2700244562)
- [Level 3 Student's Book with Digital Pack](https://shop.cambridge.org/english/product/2700244564)

## 免费补充资源

- [Super Simple Songs](https://supersimple.com/super-simple-songs/)
- [Super Simple Games](https://supersimple.com/content-topic/games/)
- [British Council LearnEnglish Kids](https://learnenglishkids.britishcouncil.org/) 与[中文导航](https://www.britishcouncil.cn/english/online)


---

# 教材选择与来源验收门槛

- 全新设备无需家长提供任何教材材料，能直接体验学前课，也能在家长区直接选择已内置的四套教材上下册。
- 按公开目录抽查每册首尾单元、起始与复习板块和分节顺序。家长区展示书目、来源、当前课、已学、未学、待复习和开放范围。清楚区分电子目录位置与纸书页码。
- 课程包以公开证据划分覆盖范围，公开主题课始终标明家庭练习。禁止声称已确认学校版本、已逐课复刻或覆盖未核对的课次。
- 校验新授词数、示范句和选项范围，拒绝缺图、乱序和复习越级。切换册别、刷新、复习及宠物活动都不得改变其他册进度。
- 验收以来源记录、内容测试和真实浏览器操作为准。家长无需上传材料或承担校对工作。
