/** Original preschool demo content. No school textbook has been confirmed. */
export const SOURCE_STATUS = 'DEMO_NOT_SCHOOL_ALIGNED';

const words = [
  ['book', 'book', '书', 'classroom'],
  ['ball', 'ball', '球', 'toy'],
  ['cat', 'cat', '猫', 'animal'],
  ['chair', 'chair', '椅子', 'classroom'],
  ['table', 'table', '桌子', 'classroom'],
  ['teacher', 'teacher', '老师', 'person'],
  ['boy', 'boy', '男孩', 'person'],
  ['girl', 'girl', '女孩', 'person'],
  ['tree', 'tree', '树', 'nature'],
  ['fish', 'fish', '鱼', 'animal'],
  ['crayon', 'crayon', '蜡笔', 'classroom'],
  ['banana', 'banana', '香蕉', 'food'],
  ['shoe', 'shoe', '鞋子', 'clothes'],
  ['sun', 'sun', '太阳', 'nature'],
  ['hello', 'hello', '你好', 'greeting'],
  ['goodbye', 'goodbye', '再见', 'greeting'],
  ['wave', 'wave', '挥手', 'action'],
  ['sleep', 'sleep', '睡觉', 'action'],
  ['jump', 'jump', '跳', 'action'],
  ['pet-food', 'pet food', '宠物粮', 'care'],
  ['water', 'water', '水', 'care'],
  ['brush', 'brush', '刷子', 'care'],
  ['towel', 'towel', '毛巾', 'care'],
  ['soap', 'soap', '肥皂', 'care'],
  ['hat', 'hat', '帽子', 'clothes'],
  ['blue-hat', 'blue hat', '蓝帽子', 'clothes'],
  ['red-hat', 'red hat', '红帽子', 'clothes'],
  ['bed', 'bed', '床', 'care'],
  ['blanket', 'blanket', '毯子', 'care'],
];

export const vocabulary = Object.fromEntries(words.map(([id, en, zh, category]) => [id, {
  id,
  en,
  zh,
  category,
  assetKey: id,
  audioKey: 'en.' + id + '.word',
  isExtension: ['care', 'clothes'].includes(category),
}]));

const choice = (id, assetKey, label, extra = {}) => ({
  id,
  assetKey,
  label: label || vocabulary[assetKey]?.zh || assetKey,
  en: vocabulary[assetKey]?.en || assetKey,
  vocabularyId: vocabulary[assetKey] ? assetKey : undefined,
  ...extra,
});

function makeQuestion(data) {
  return {
    levelId: 'L1',
    unitId: 'L1-U1',
    sourceStatus: SOURCE_STATUS,
    textbookId: null,
    bookLevel: null,
    sourcePage: null,
    needs_parent_verification: false,
    difficulty: 1,
    rewardCoins: 1,
    ...data,
    prompt: {
      en: data.en,
      zh: data.zh,
      audioKey: 'question.' + data.id + '.prompt',
    },
    hint: {
      en: data.hintEn || 'Good try! Listen again. ' + data.en,
      zh: data.hintZh || '我们一起找一找。',
      assetKey: data.options.find((item) => item.id === data.correctOptionId)?.assetKey,
    },
    reviewTags: data.skillTags,
  };
}

export const questions = [
  makeQuestion({
    id: 'L1U1-Q001', lessonId: 'L1-U1-L01', type: 'listen_pick',
    hintEn: 'Book has two o’s. Look for pages.', hintZh: 'book 中间有两个 o。找找能一页页翻开的东西。',
    en: 'Book.', zh: '找一找，哪张图是书？', vocabularyIds: ['book'], skillTags: ['listening', 'vocabulary'],
    options: [choice('book', 'book'), choice('ball', 'ball'), choice('cat', 'cat')], correctOptionId: 'book',
  }),
  makeQuestion({
    id: 'L1U1-Q004', lessonId: 'L1-U1-L01', type: 'listen_pick',
    hintEn: 'Sit on a chair. Put a book on a table.', hintZh: '坐的是 chair，放书的桌子叫 table。找有靠背的座位。',
    en: 'Chair. Is it a chair or a table?', zh: '椅子和桌子，哪个是椅子？', vocabularyIds: ['chair', 'table'], skillTags: ['listening', 'vocabulary'],
    options: [choice('table', 'table'), choice('chair', 'chair'), choice('book', 'book')], correctOptionId: 'chair',
  }),
  makeQuestion({
    id: 'L1U1-Q005', lessonId: 'L1-U1-L01', type: 'look_listen',
    hintEn: 'It is a book. Say yes.', hintZh: '图里有书，问题也问是不是书。图和问题相符就回答 Yes。',
    en: 'Is it a book?', zh: '看图，这是书吗？', vocabularyIds: ['book'], skillTags: ['picture-recognition', 'sentence-understanding'],
    scene: { assetKey: 'book', title: 'Look!' },
    options: [choice('yes', 'yes', '是的', { en: 'Yes' }), choice('no', 'no', '不是', { en: 'No' })], correctOptionId: 'yes',
    responseEn: 'Yes! It is a book.',
  }),
  makeQuestion({
    id: 'L1U1-Q009', lessonId: 'L1-U1-L01', type: 'look_listen',
    hintEn: 'A cat has whiskers and says meow.', hintZh: '找有胡须、会喵喵叫的小动物。cat 读到最后要收住 t 的音。',
    en: 'Cat.', zh: '找到小猫，和它打个招呼。', vocabularyIds: ['cat'], skillTags: ['picture-recognition', 'listening'],
    scene: { assetKey: 'cat' }, options: [choice('cat', 'cat'), choice('book', 'book')], correctOptionId: 'cat',
  }),
  makeQuestion({
    id: 'L1U1-Q010', lessonId: 'L1-U1-L01', type: 'match',
    hintEn: 'A ball can roll and bounce.', hintZh: 'ball 是可以滚动、拍起来会弹跳的球。找圆圆的玩具。',
    en: 'Match the ball.', zh: '先点声音卡，再点球。也可以拖到球上。', vocabularyIds: ['ball'], skillTags: ['listening', 'matching'],
    pairSource: { audioText: 'Ball.', assetKey: 'ball', silhouette: true },
    options: [choice('chair', 'chair'), choice('ball', 'ball'), choice('cat', 'cat')], correctOptionId: 'ball',
  }),
  makeQuestion({
    id: 'L1U1-Q011', lessonId: 'L1-U1-L01', type: 'odd_one_out',
    hintEn: 'A cat is an animal.', hintZh: 'animal 是动物。书和椅子不会自己走，猫会。',
    en: 'Find the animal.', zh: '这几样东西里，谁是动物？', vocabularyIds: ['cat'], skillTags: ['picture-recognition', 'classification'],
    options: [choice('book', 'book'), choice('chair', 'chair'), choice('cat', 'cat')], correctOptionId: 'cat',
  }),
  makeQuestion({
    id: 'L1U1-Q012', lessonId: 'L1-U1-L01', type: 'count_choose',
    hintEn: 'One, two, three. Three balls.', hintZh: 'three 是 3，balls 是球。用手指点着数，每个球只数一次。',
    en: 'Three balls.', zh: '哪张图里有三个球？', vocabularyIds: ['ball'], skillTags: ['listening', 'counting'],
    options: [choice('two', 'ball', '两个球', { count: 2, en: 'two balls' }), choice('three', 'ball', '三个球', { count: 3, en: 'three balls' }), choice('one', 'ball', '一个球', { count: 1, en: 'one ball' })], correctOptionId: 'three',
  }),
  makeQuestion({
    id: 'L1U1-Q013', lessonId: 'L1-U1-L01', type: 'sort',
    hintEn: 'Tables and chairs belong in a classroom.', hintZh: '题目问的是分组。桌椅都是教室里用的物品，找 classroom 这一组。',
    en: 'A table and a chair go in the classroom. Find their group.', zh: '桌子和椅子都属于教室物品。找出它们所在的一组。', vocabularyIds: ['table', 'chair'], skillTags: ['vocabulary', 'sorting'],
    sortItem: { assetKey: 'table', label: '桌子' },
    options: [choice('classroom', 'chair', '教室物品', { en: 'classroom' }), choice('toys', 'ball', '玩具', { en: 'toys' }), choice('animals', 'cat', '动物', { en: 'animals' })], correctOptionId: 'classroom',
  }),

  makeQuestion({
    id: 'L1U1-Q002', lessonId: 'L1-U1-L02', type: 'find_it',
    hintEn: 'A teacher helps you learn.', hintZh: 'teacher 是教大家学习的人。找教室里的老师。',
    en: 'Find the teacher.', zh: '在小教室里找老师。', vocabularyIds: ['teacher'], skillTags: ['listening', 'scene-application'],
    scene: { name: 'classroom', objects: ['teacher', 'boy', 'chair'] },
    options: [choice('boy', 'boy'), choice('teacher', 'teacher'), choice('chair', 'chair')], correctOptionId: 'teacher',
  }),
  makeQuestion({
    id: 'L1U1-Q003', lessonId: 'L1-U1-L02', type: 'look_listen',
    hintEn: 'Look for a trunk and leaves.', hintZh: '看树干和树叶，它们合在一起就是一棵 tree。',
    en: 'What can you see?', zh: '看一看画面里有什么。', vocabularyIds: ['tree'], skillTags: ['picture-recognition', 'sentence-understanding'],
    scene: { assetKey: 'tree', title: 'Look!' },
    options: [choice('table', 'table'), choice('fish', 'fish'), choice('tree', 'tree')], correctOptionId: 'tree',
    responseEn: 'I can see a tree.',
  }),
  makeQuestion({
    id: 'L1U1-Q014', lessonId: 'L1-U1-L02', type: 'story_check',
    hintEn: 'Now the boy has the book.', hintZh: '注意 now，问的是现在。书先在老师手里，后来到了男孩手里。',
    en: 'The teacher has a book. Now the boy has the book. Who has the book now?', zh: '老师把书给了男孩。现在谁拿着书？', vocabularyIds: ['teacher', 'boy', 'book'], skillTags: ['story', 'listening'],
    story: [
      { assetKey: 'teacher', secondaryAssetKey: 'book', en: 'The teacher has a book.' },
      { assetKey: 'teacher', secondaryAssetKey: 'boy', en: 'Here you are.' },
      { assetKey: 'boy', secondaryAssetKey: 'book', en: 'The boy has the book.' },
    ],
    options: [choice('girl', 'girl'), choice('boy', 'boy'), choice('cat', 'cat')], correctOptionId: 'boy',
  }),
  makeQuestion({
    id: 'L1U1-Q015', lessonId: 'L1-U1-L02', type: 'count_choose',
    hintEn: 'One, two. Two fish.', hintZh: 'two 是 2。两条鱼说 two fish，fish 可以不加 s。',
    en: 'Two fish.', zh: '哪张图里有两条鱼？', vocabularyIds: ['fish'], skillTags: ['listening', 'counting'],
    options: [choice('one', 'fish', '一条鱼', { count: 1, en: 'one fish' }), choice('three', 'fish', '三条鱼', { count: 3, en: 'three fish' }), choice('two', 'fish', '两条鱼', { count: 2, en: 'two fish' })], correctOptionId: 'two',
  }),
  makeQuestion({
    id: 'L1U1-Q016', lessonId: 'L1-U1-L02', type: 'odd_one_out',
    hintEn: 'A tree is a plant. It has roots.', hintZh: 'plant 指植物。找会长根、长叶子的那一个。',
    en: 'Which is a plant, not an animal?', zh: '哪个是植物，而不是动物？', vocabularyIds: ['tree', 'fish'], skillTags: ['vocabulary', 'classification'],
    options: [choice('teacher', 'teacher'), choice('tree', 'tree'), choice('fish', 'fish')], correctOptionId: 'tree',
  }),
  makeQuestion({
    id: 'L1U1-Q017', lessonId: 'L1-U1-L02', type: 'match',
    hintEn: 'Boy starts with B. Find the boy.', hintZh: 'boy 是男孩。双唇先合上，再轻轻分开，试着说 boy。',
    en: 'Boy.', zh: '先点声音卡，再找对应的男孩。', vocabularyIds: ['boy'], skillTags: ['listening', 'matching'],
    pairSource: { audioText: 'Boy.' },
    options: [choice('teacher', 'teacher'), choice('girl', 'girl'), choice('boy', 'boy')], correctOptionId: 'boy',
  }),
  makeQuestion({
    id: 'L1U1-Q018', lessonId: 'L1-U1-L02', type: 'sentence_builder',
    hintEn: 'I can see a girl.', hintZh: 'girl 是女孩。把它放在 a 后面，连起来说 I can see a girl.',
    en: 'I can see a girl.', zh: '选一张图，把句子补完整。', vocabularyIds: ['girl'], skillTags: ['sentence-understanding', 'vocabulary'],
    sentenceFrame: 'I can see a ___.',
    options: [choice('boy', 'boy'), choice('cat', 'cat'), choice('girl', 'girl')], correctOptionId: 'girl',
  }),
  makeQuestion({
    id: 'L1U1-Q019', lessonId: 'L1-U1-L02', type: 'find_it',
    hintEn: 'Find the girl in the picture.', hintZh: 'girl 指女孩。把画面里的两个人分清楚，再点女孩。',
    en: 'Find the girl.', zh: '在树旁边找出女孩。', vocabularyIds: ['girl'], skillTags: ['listening', 'scene-application'],
    scene: { name: 'garden', objects: ['tree', 'girl', 'boy'] },
    options: [choice('girl', 'girl'), choice('tree', 'tree'), choice('boy', 'boy')], correctOptionId: 'girl',
  }),

  makeQuestion({
    id: 'L1U1-Q007', lessonId: 'L1-U1-L03', type: 'listen_pick',
    hintEn: 'A crayon makes colorful marks.', hintZh: 'crayon 可以握在手里画彩色的线。找画画用的东西。',
    en: 'Crayon.', zh: '找找蜡笔在哪里。', vocabularyIds: ['crayon'], skillTags: ['listening', 'vocabulary'],
    options: [choice('banana', 'banana'), choice('crayon', 'crayon'), choice('shoe', 'shoe')], correctOptionId: 'crayon',
  }),
  makeQuestion({
    id: 'L1U1-Q020', lessonId: 'L1-U1-L03', type: 'sort',
    hintEn: 'A banana is a fruit. You can peel it.', hintZh: 'fruit 是水果。找可以剥皮吃的香蕉，英文叫 banana。',
    en: 'Find the fruit.', zh: '把水果找出来。', vocabularyIds: ['banana'], skillTags: ['vocabulary', 'sorting'],
    sortCategory: 'fruit',
    options: [choice('shoe', 'shoe'), choice('banana', 'banana'), choice('crayon', 'crayon')], correctOptionId: 'banana',
  }),
  makeQuestion({
    id: 'L1U1-Q021', lessonId: 'L1-U1-L03', type: 'phonics_sound',
    hintEn: 'Sun starts with the sound sss.', hintZh: '开头的 /s/ 像轻轻漏气的声音。sun 以 s 开头，book 和 ball 都以 b 开头。',
    en: 'S. Sss. Sun.', zh: '试着说 sss，再找找太阳。', vocabularyIds: ['sun'], skillTags: ['phonics', 'listening'],
    phoneme: 's', options: [choice('sun', 'sun'), choice('book', 'book'), choice('ball', 'ball')], correctOptionId: 'sun',
  }),
  makeQuestion({
    id: 'L1U1-Q022', lessonId: 'L1-U1-L03', type: 'look_listen',
    hintEn: 'You wear a shoe on your foot.', hintZh: 'shoe 是穿在脚上的鞋。开头的 sh 像轻声说“嘘”。',
    en: 'Shoe.', zh: '看一看，哪张图是鞋子？', vocabularyIds: ['shoe'], skillTags: ['picture-recognition', 'listening'],
    scene: { assetKey: 'shoe' },
    options: [choice('book', 'book'), choice('shoe', 'shoe'), choice('banana', 'banana')], correctOptionId: 'shoe',
  }),
  makeQuestion({
    id: 'L1U1-Q023', lessonId: 'L1-U1-L03', type: 'sentence_builder',
    hintEn: 'It’s a crayon. You can draw with it.', hintZh: '句子里 a 后面是 crayon。找用来画画的蜡笔，再连起来读整句。',
    en: "It's a crayon.", zh: '小伙伴想画画，选好画具，补全句子。', vocabularyIds: ['crayon'], skillTags: ['sentence-understanding', 'vocabulary'],
    sentenceFrame: "It's a ___.", options: [choice('book', 'book'), choice('banana', 'banana'), choice('crayon', 'crayon')], correctOptionId: 'crayon',
  }),
  makeQuestion({
    id: 'L1U1-Q024', lessonId: 'L1-U1-L03', type: 'find_it',
    hintEn: 'A banana is long and curved.', hintZh: 'banana 是弯弯的香蕉。找到能剥皮的水果，直接点它。',
    en: 'Find the banana.', zh: '在野餐垫上找香蕉。', vocabularyIds: ['banana'], skillTags: ['listening', 'scene-application'],
    scene: { name: 'picnic', objects: ['banana', 'book', 'ball'] },
    options: [choice('banana', 'banana'), choice('book', 'book'), choice('ball', 'ball')], correctOptionId: 'banana',
  }),
  makeQuestion({
    id: 'L1U1-Q025', lessonId: 'L1-U1-L03', type: 'story_check',
    hintEn: 'Look up. The sun is in the sky.', hintZh: 'in the sky 是在天上。故事里抬头看见的是太阳。',
    en: 'Look up. The sun is in the sky. What is in the sky?', zh: '抬头看看，天空中有什么？', vocabularyIds: ['sun'], skillTags: ['story', 'listening'],
    story: [
      { assetKey: 'boy', en: 'Look up.' },
      { assetKey: 'sun', en: 'The sun is in the sky.' },
      { assetKey: 'girl', secondaryAssetKey: 'sun', en: 'Hello, sun!' },
    ],
    options: [choice('table', 'table'), choice('sun', 'sun'), choice('shoe', 'shoe')], correctOptionId: 'sun',
  }),
  makeQuestion({
    id: 'L1U1-Q026', lessonId: 'L1-U1-L03', type: 'match',
    hintEn: 'Shoe begins with the sound sh.', hintZh: '开头的 sh 像轻声说“嘘”。找穿在脚上的鞋。',
    en: 'Shoe.', zh: '把声音和鞋子图片配起来。', vocabularyIds: ['shoe'], skillTags: ['listening', 'matching'],
    pairSource: { audioText: 'Shoe.', assetKey: 'shoe', silhouette: true },
    options: [choice('book', 'book'), choice('banana', 'banana'), choice('shoe', 'shoe')], correctOptionId: 'shoe',
  }),

  makeQuestion({
    id: 'L1U1-Q006', lessonId: 'L1-U1-L04', type: 'sentence_builder',
    hintEn: 'What’s your name? My name is Milo.', hintZh: 'name 是名字。朋友想知道你叫什么。用 My name is 加上名字来回答。',
    en: "What's your name?", zh: '朋友在问名字，选介绍自己的画面。', vocabularyIds: ['hello'], skillTags: ['sentence-understanding', 'social-language'],
    scene: { name: 'greeting', assetKey: 'hello', en: "What's your name?" },
    options: [choice('name', 'hello', '介绍自己', { en: 'My name is Milo.', animationKey: 'introduce' }), choice('sleep', 'sleep', '晚安', { en: 'Good night.', animationKey: 'sleep' }), choice('jump', 'jump', '跳起来', { en: 'Jump!', animationKey: 'jump' })], correctOptionId: 'name',
    responseEn: 'My name is Milo.',
  }),
  makeQuestion({
    id: 'L1U1-Q008', lessonId: 'L1-U1-L04', type: 'action_game',
    hintEn: 'Say hello and wave your hand.', hintZh: '见面说 Hello 时，抬起手挥一挥。这个动作叫 wave。',
    en: 'Hello!', zh: '说 hello 的时候，朋友会怎么做？', vocabularyIds: ['hello', 'wave'], skillTags: ['listening', 'social-language', 'action'],
    options: [choice('sleep', 'sleep'), choice('jump', 'jump'), choice('wave', 'wave')], correctOptionId: 'wave',
    action: { animationKey: 'wave' },
  }),
  makeQuestion({
    id: 'L1U1-Q027', lessonId: 'L1-U1-L04', type: 'action_game',
    hintEn: 'Jump up. Your feet leave the ground.', hintZh: 'jump 时脚会离开地面。看看哪个动作是向上跳。',
    en: 'Jump!', zh: '哪个动作是跳一跳？', vocabularyIds: ['jump'], skillTags: ['listening', 'action'],
    options: [choice('jump', 'jump'), choice('wave', 'wave'), choice('sleep', 'sleep')], correctOptionId: 'jump',
    action: { animationKey: 'jump' },
  }),
  makeQuestion({
    id: 'L1U1-Q028', lessonId: 'L1-U1-L04', type: 'speak_repeat',
    hintEn: 'Say hello when you meet a friend.', hintZh: '见面时用 hello 打招呼。你可以跟着说，也可以点图。',
    en: 'Hello! You can say hello, or tap hello.', zh: '可以跟着说 hello，也可以点打招呼的朋友。', vocabularyIds: ['hello'], skillTags: ['speaking', 'listening'],
    speech: { text: 'Hello!', isOptional: true, noScoring: true },
    options: [choice('hello', 'hello'), choice('sleep', 'sleep')], correctOptionId: 'hello',
  }),
  makeQuestion({
    id: 'L1U1-Q029', lessonId: 'L1-U1-L04', type: 'story_check',
    hintEn: 'Your friends are going home. Say goodbye.', hintZh: '朋友要回家了，离开时说 goodbye。找挥手告别的画面。',
    en: 'Our friends go home. Say goodbye.', zh: '朋友们要回家啦，哪张图在说再见？', vocabularyIds: ['goodbye', 'wave'], skillTags: ['story', 'social-language'],
    story: [
      { assetKey: 'book', en: 'Close the book.' },
      { assetKey: 'boy', en: 'Time to go home.' },
      { assetKey: 'goodbye', en: 'Goodbye, friends!' },
    ],
    options: [choice('jump', 'jump'), choice('sleep', 'sleep'), choice('goodbye', 'goodbye')], correctOptionId: 'goodbye',
  }),
  makeQuestion({
    id: 'L1U1-Q030', lessonId: 'L1-U1-L04', type: 'action_game',
    hintEn: 'Close your eyes and sleep.', hintZh: 'sleep 是睡觉。找闭上眼睛、安静休息的动作。',
    en: 'Sleep.', zh: '哪个动作表示睡觉？', vocabularyIds: ['sleep'], skillTags: ['listening', 'action'],
    options: [choice('wave', 'wave'), choice('sleep', 'sleep'), choice('jump', 'jump')], correctOptionId: 'sleep',
    action: { animationKey: 'sleep' },
  }),
  makeQuestion({
    id: 'L1U1-Q031', lessonId: 'L1-U1-L04', type: 'match',
    hintEn: 'Say goodbye and wave as you leave.', hintZh: 'goodbye 用在分别时。想一想，离开时会怎样挥手道别？',
    en: 'Goodbye.', zh: '把 goodbye 的声音和挥手告别的画面配起来。', vocabularyIds: ['goodbye', 'wave'], skillTags: ['listening', 'matching'],
    pairSource: { audioText: 'Goodbye.' },
    options: [choice('goodbye', 'goodbye'), choice('sleep', 'sleep'), choice('jump', 'jump')], correctOptionId: 'goodbye',
  }),
  makeQuestion({
    id: 'L1U1-Q032', lessonId: 'L1-U1-L04', type: 'odd_one_out',
    hintEn: 'Jump up. Both feet leave the ground.', hintZh: 'feet 是双脚，off the ground 是离开地面。挥手时脚还在地上，跳起来时双脚会离地。',
    en: 'Which action lifts both feet off the ground?', zh: '哪个动作会让双脚一起离开地面？', vocabularyIds: ['jump', 'sleep'], skillTags: ['picture-recognition', 'classification'],
    options: [choice('jump', 'jump'), choice('wave', 'wave'), choice('sleep', 'sleep')], correctOptionId: 'jump',
  }),
];

const lessonDefinitions = [
  { id: 'L1-U1-L01', order: 1, title: 'My Little Classroom', titleZh: '我的小教室', assetKey: 'book', newVocabularyIds: ['book', 'ball', 'cat', 'chair', 'table'], pattern: "It's a…", phonicsTarget: null },
  { id: 'L1-U1-L02', order: 2, title: 'Friends Around Us', titleZh: '身边的小伙伴', assetKey: 'teacher', newVocabularyIds: ['teacher', 'boy', 'girl', 'tree', 'fish'], pattern: 'I can see a…', phonicsTarget: null },
  { id: 'L1-U1-L03', order: 3, title: 'Look and Discover', titleZh: '看一看，找一找', assetKey: 'crayon', newVocabularyIds: ['crayon', 'banana', 'shoe', 'sun'], pattern: "It's a…", phonicsTarget: 's' },
  { id: 'L1-U1-L04', order: 4, title: 'Hello, My Friend', titleZh: '你好，我的朋友', assetKey: 'hello', newVocabularyIds: ['hello', 'goodbye', 'wave', 'sleep', 'jump'], pattern: 'My name is…', phonicsTarget: null },
];

export const lessons = lessonDefinitions.map((lesson) => ({
  ...lesson,
  unitId: 'L1-U1',
  levelId: 'L1',
  sourceStatus: SOURCE_STATUS,
  textbookId: null,
  bookLevel: null,
  sourcePage: null,
  needs_parent_verification: false,
  estimatedMinutes: 5,
  rewardCoins: 8,
  questionIds: questions.filter((item) => item.lessonId === lesson.id).map((item) => item.id),
  teachingWords: lesson.newVocabularyIds.map((id) => vocabulary[id]),
}));

export const demoCurriculum = {
  id: 'preschool-preparation-demo',
  title: '学前听说预备模式',
  subtitle: '独立启蒙 · 听音看图',
  sourceStatus: SOURCE_STATUS,
  isSchoolAligned: false,
  textbookId: null,
  needs_parent_verification: false,
  levels: [{ id: 'L1', title: '初次探索', unitIds: ['L1-U1'] }],
  units: [{ id: 'L1-U1', order: 1, title: 'Hello, Little World!', titleZh: '你好，小小世界', lessonIds: lessons.map((item) => item.id), sourceStatus: SOURCE_STATUS }],
  lessons,
  questions,
  vocabulary,
};

export const careActivities = [
  { id: 'hunger', needType: 'hunger', en: 'Feed', zh: '喂食', assetKey: 'pet-food', line: "I'm hungry. Can you help me?", teachIds: ['pet-food', 'water'], teachBeforePrompt: true, prompt: 'Find the pet food.', options: ['pet-food', 'water', 'book'], correctAssetKey: 'pet-food', actionPrompt: 'Put it in the bowl.', action: 'feed', response: 'Yummy! Thank you!', relatedVocabularyIds: ['pet-food', 'water'], recovery: 25 },
  { id: 'cleanliness', needType: 'cleanliness', en: 'Clean', zh: '清洁梳理', assetKey: 'brush', line: "Let's get clean!", teachIds: ['brush', 'towel', 'soap'], teachBeforePrompt: true, prompt: 'Find the brush.', options: ['towel', 'brush', 'ball'], correctAssetKey: 'brush', actionPrompt: 'Brush gently.', action: 'groom', response: 'All clean. Thank you!', relatedVocabularyIds: ['brush', 'towel'], recovery: 25 },
  { id: 'play', needType: 'play', en: 'Play', zh: '一起玩', assetKey: 'ball', line: "Let's play ball!", teachIds: ['ball', 'jump'], teachBeforePrompt: true, prompt: 'Find the ball.', options: ['ball', 'book', 'shoe'], correctAssetKey: 'ball', actionPrompt: 'Roll the ball.', action: 'play', response: 'That was fun!', relatedVocabularyIds: ['ball', 'jump'], recovery: 30 },
  { id: 'dressUp', needType: 'dressUp', en: 'Dress', zh: '搭配装扮', assetKey: 'hat', line: 'Which hat should I wear?', teachIds: ['blue-hat', 'red-hat'], teachBeforePrompt: true, prompt: 'Find the blue hat.', options: ['red-hat', 'blue-hat'], correctAssetKey: 'blue-hat', actionPrompt: 'Try it on.', action: 'dress', response: 'I like this look!', relatedVocabularyIds: ['hat', 'blue-hat'], recovery: 20 },
  { id: 'energy', needType: 'energy', en: 'Rest', zh: '休息一下', assetKey: 'bed', line: "I'm a little sleepy.", teachIds: ['bed', 'blanket'], teachBeforePrompt: true, prompt: 'Find the bed.', options: ['ball', 'bed', 'hat'], correctAssetKey: 'bed', actionPrompt: 'Rest or hear a quiet story.', action: 'sleep', response: 'That feels cozy.', relatedVocabularyIds: ['bed', 'blanket', 'sleep'], recovery: 25 },
  { id: 'connection', needType: 'connection', en: 'Together', zh: '一起学', assetKey: 'hello', line: "I'm happy to see you!", teachIds: ['hello'], teachBeforePrompt: true, prompt: 'Say hello, or tap hello.', options: ['hello', 'sleep'], correctAssetKey: 'hello', actionPrompt: 'Listen, say it, or wave.', action: 'happy', response: 'We did it together!', relatedVocabularyIds: ['hello', 'wave'], recovery: 20 },
];

export function getLessonQuestions(lessonId) {
  return questions.filter((question) => question.lessonId === lessonId);
}

export function validateContent(content = demoCurriculum) {
  const errors = [];
  const questionIds = new Set();
  for (const question of content.questions || []) {
    if (questionIds.has(question.id)) errors.push('Duplicate question id ' + question.id);
    questionIds.add(question.id);
    const correct = (question.options || []).filter((option) => option.id === question.correctOptionId);
    if (correct.length !== 1) errors.push('Question needs exactly one existing correct option ' + question.id);
    if (!question.prompt?.en || !question.prompt?.audioKey) errors.push('Question needs an English audio fallback ' + question.id);
    if (question.sourceStatus !== SOURCE_STATUS) errors.push('Question needs a demo source status ' + question.id);
    for (const id of question.vocabularyIds || []) {
      if (!content.vocabulary?.[id]) errors.push('Unknown vocabulary ' + id + ' in ' + question.id);
    }
  }
  for (const lesson of content.lessons || []) {
    if ((lesson.newVocabularyIds || []).length > 5) errors.push('Lesson introduces more than five words ' + lesson.id);
    for (const id of lesson.newVocabularyIds || []) {
      if (!content.vocabulary?.[id]) errors.push('Unknown teaching word ' + id + ' in ' + lesson.id);
    }
    for (const id of lesson.questionIds || []) {
      if (!questionIds.has(id)) errors.push('Lesson references an unknown question ' + id);
    }
    const lessonQuestions = (content.questions || []).filter((question) => question.lessonId === lesson.id);
    if (lessonQuestions.length < 5 || lessonQuestions.length > 8) {
      errors.push('Lesson must have five to eight questions ' + lesson.id);
    }
    const referencedIds = new Set(lesson.questionIds || []);
    if (lessonQuestions.some((question) => !referencedIds.has(question.id)) || referencedIds.size !== lessonQuestions.length) {
      errors.push('Lesson question references must match its question set ' + lesson.id);
    }
    for (const vocabularyId of lesson.newVocabularyIds || []) {
      const questionTypes = new Set(lessonQuestions
        .filter((question) => (question.vocabularyIds || []).includes(vocabularyId))
        .map((question) => question.type));
      if (questionTypes.size < 2) {
        errors.push('New vocabulary needs at least two question types ' + lesson.id + ':' + vocabularyId);
      }
    }
  }
  return { valid: errors.length === 0, errors, questionCount: questionIds.size, lessonCount: content.lessons?.length || 0 };
}

export default demoCurriculum;
