/** Original preschool demo content. No school textbook has been confirmed. */
export const SOURCE_STATUS = 'DEMO_NOT_SCHOOL_ALIGNED';

export const textbookCandidates = [
  { id: 'pep_2024_primary_3rd', name: '人教版英语（PEP）2024 修订版', status: 'unverified', publisher: '人民教育出版社', isbn: null },
  { id: 'fltrp_2024_primary', name: '外研社《英语》（2024 修订体系）', status: 'unverified', publisher: '外语教学与研究出版社', isbn: null },
  { id: 'gd_gdshanghai_primary', name: '粤教沪外版小学英语', status: 'unverified', publisher: '广东教育出版社、上海外语教育出版社', isbn: null },
  { id: 'guangzhou_education_science_primary', name: '广州教育科学出版社相关小学英语教材', status: 'unverified', publisher: '教育科学出版社', isbn: null },
];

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
    needs_parent_verification: true,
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
      zh: data.hintZh || '再听一遍，我们一起找一找。',
      assetKey: data.options.find((item) => item.id === data.correctOptionId)?.assetKey,
    },
    reviewTags: data.skillTags,
  };
}

export const questions = [
  makeQuestion({
    id: 'L1U1-Q001', lessonId: 'L1-U1-L01', type: 'listen_pick',
    en: 'Book.', zh: '听一听，找出书。', vocabularyIds: ['book'], skillTags: ['listening', 'vocabulary'],
    options: [choice('book', 'book'), choice('ball', 'ball'), choice('cat', 'cat')], correctOptionId: 'book',
  }),
  makeQuestion({
    id: 'L1U1-Q004', lessonId: 'L1-U1-L01', type: 'listen_pick',
    en: 'Chair. Is it a chair or a table?', zh: '听一听，在椅子和桌子中找出椅子。', vocabularyIds: ['chair', 'table'], skillTags: ['listening', 'vocabulary'],
    options: [choice('table', 'table'), choice('chair', 'chair'), choice('book', 'book')], correctOptionId: 'chair',
  }),
  makeQuestion({
    id: 'L1U1-Q005', lessonId: 'L1-U1-L01', type: 'look_listen',
    en: 'Is it a book?', zh: '看图，这是书吗？', vocabularyIds: ['book'], skillTags: ['picture-recognition', 'sentence-understanding'],
    scene: { assetKey: 'book', title: 'Look!' },
    options: [choice('yes', 'yes', '是的', { en: 'Yes' }), choice('no', 'no', '不是', { en: 'No' })], correctOptionId: 'yes',
    responseEn: 'Yes! It is a book.',
  }),
  makeQuestion({
    id: 'L1U1-Q009', lessonId: 'L1-U1-L01', type: 'look_listen',
    en: 'Cat.', zh: '看一看，听一听，和小猫打招呼。', vocabularyIds: ['cat'], skillTags: ['picture-recognition', 'listening'],
    scene: { assetKey: 'cat' }, options: [choice('cat', 'cat'), choice('book', 'book')], correctOptionId: 'cat',
  }),
  makeQuestion({
    id: 'L1U1-Q010', lessonId: 'L1-U1-L01', type: 'match',
    en: 'Match the ball.', zh: '先点声音卡，再点球。也可以拖到球上。', vocabularyIds: ['ball'], skillTags: ['listening', 'matching'],
    pairSource: { audioText: 'Ball.', assetKey: 'ball', silhouette: true },
    options: [choice('chair', 'chair'), choice('ball', 'ball'), choice('cat', 'cat')], correctOptionId: 'ball',
  }),
  makeQuestion({
    id: 'L1U1-Q011', lessonId: 'L1-U1-L01', type: 'odd_one_out',
    en: 'Find the animal.', zh: '这几样东西里，谁是动物？', vocabularyIds: ['cat'], skillTags: ['picture-recognition', 'classification'],
    options: [choice('book', 'book'), choice('chair', 'chair'), choice('cat', 'cat')], correctOptionId: 'cat',
    hintEn: 'A cat is an animal. Cat.',
  }),
  makeQuestion({
    id: 'L1U1-Q012', lessonId: 'L1-U1-L01', type: 'count_choose',
    en: 'Three balls.', zh: '听一听，找有三个球的图。', vocabularyIds: ['ball'], skillTags: ['listening', 'counting'],
    options: [choice('two', 'ball', '两个球', { count: 2 }), choice('three', 'ball', '三个球', { count: 3 }), choice('one', 'ball', '一个球', { count: 1 })], correctOptionId: 'three',
  }),
  makeQuestion({
    id: 'L1U1-Q013', lessonId: 'L1-U1-L01', type: 'sort',
    en: 'A table and a chair go in the classroom. Find their group.', zh: '桌子和椅子都属于教室物品。找出它们所在的一组。', vocabularyIds: ['table', 'chair'], skillTags: ['vocabulary', 'sorting'],
    sortItem: { assetKey: 'table', label: '桌子' },
    options: [choice('classroom', 'chair', '教室物品'), choice('toys', 'ball', '玩具'), choice('animals', 'cat', '动物')], correctOptionId: 'classroom',
  }),

  makeQuestion({
    id: 'L1U1-Q002', lessonId: 'L1-U1-L02', type: 'find_it',
    en: 'Find the teacher.', zh: '在小教室里找老师。', vocabularyIds: ['teacher'], skillTags: ['listening', 'scene-application'],
    scene: { name: 'classroom', objects: ['teacher', 'boy', 'chair'] },
    options: [choice('boy', 'boy'), choice('teacher', 'teacher'), choice('chair', 'chair')], correctOptionId: 'teacher',
  }),
  makeQuestion({
    id: 'L1U1-Q003', lessonId: 'L1-U1-L02', type: 'look_listen',
    en: 'What can you see?', zh: '看一看画面里有什么。', vocabularyIds: ['tree'], skillTags: ['picture-recognition', 'sentence-understanding'],
    scene: { assetKey: 'tree', title: 'Look!' },
    options: [choice('table', 'table'), choice('fish', 'fish'), choice('tree', 'tree')], correctOptionId: 'tree',
    responseEn: 'I can see a tree.',
  }),
  makeQuestion({
    id: 'L1U1-Q014', lessonId: 'L1-U1-L02', type: 'story_check',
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
    en: 'Two fish.', zh: '听一听，找有两条鱼的图。', vocabularyIds: ['fish'], skillTags: ['listening', 'counting'],
    options: [choice('one', 'fish', '一条鱼', { count: 1 }), choice('three', 'fish', '三条鱼', { count: 3 }), choice('two', 'fish', '两条鱼', { count: 2 })], correctOptionId: 'two',
  }),
  makeQuestion({
    id: 'L1U1-Q016', lessonId: 'L1-U1-L02', type: 'odd_one_out',
    en: 'Which is a plant, not an animal?', zh: '哪个是植物，而不是动物？', vocabularyIds: ['tree', 'fish'], skillTags: ['vocabulary', 'classification'],
    options: [choice('teacher', 'teacher'), choice('tree', 'tree'), choice('fish', 'fish')], correctOptionId: 'tree',
    hintEn: 'A tree is a plant. A fish is an animal.',
  }),
  makeQuestion({
    id: 'L1U1-Q017', lessonId: 'L1-U1-L02', type: 'match',
    en: 'Boy.', zh: '先点声音卡，再找对应的男孩。', vocabularyIds: ['boy'], skillTags: ['listening', 'matching'],
    pairSource: { audioText: 'Boy.' },
    options: [choice('teacher', 'teacher'), choice('girl', 'girl'), choice('boy', 'boy')], correctOptionId: 'boy',
  }),
  makeQuestion({
    id: 'L1U1-Q018', lessonId: 'L1-U1-L02', type: 'sentence_builder',
    en: 'I can see a girl.', zh: '听一听，把图片放进句子里。', vocabularyIds: ['girl'], skillTags: ['sentence-understanding', 'vocabulary'],
    sentenceFrame: 'I can see a ___.',
    options: [choice('boy', 'boy'), choice('cat', 'cat'), choice('girl', 'girl')], correctOptionId: 'girl',
  }),
  makeQuestion({
    id: 'L1U1-Q019', lessonId: 'L1-U1-L02', type: 'find_it',
    en: 'Find the girl.', zh: '在树旁边找出女孩。', vocabularyIds: ['girl'], skillTags: ['listening', 'scene-application'],
    scene: { name: 'garden', objects: ['tree', 'girl', 'boy'] },
    options: [choice('girl', 'girl'), choice('tree', 'tree'), choice('boy', 'boy')], correctOptionId: 'girl',
  }),

  makeQuestion({
    id: 'L1U1-Q007', lessonId: 'L1-U1-L03', type: 'listen_pick',
    en: 'Crayon.', zh: '听一听，找蜡笔。', vocabularyIds: ['crayon'], skillTags: ['listening', 'vocabulary'],
    options: [choice('banana', 'banana'), choice('crayon', 'crayon'), choice('shoe', 'shoe')], correctOptionId: 'crayon',
  }),
  makeQuestion({
    id: 'L1U1-Q020', lessonId: 'L1-U1-L03', type: 'sort',
    en: 'Find the fruit.', zh: '把水果找出来。', vocabularyIds: ['banana'], skillTags: ['vocabulary', 'sorting'],
    sortCategory: 'fruit',
    options: [choice('shoe', 'shoe'), choice('banana', 'banana'), choice('crayon', 'crayon')], correctOptionId: 'banana',
    hintEn: 'Banana. A banana is a fruit.',
  }),
  makeQuestion({
    id: 'L1U1-Q021', lessonId: 'L1-U1-L03', type: 'phonics_sound',
    en: 'S. Sss. Sun.', zh: '听开头的 sss 声音，找太阳。', vocabularyIds: ['sun'], skillTags: ['phonics', 'listening'],
    phoneme: 's', options: [choice('sun', 'sun'), choice('book', 'book'), choice('ball', 'ball')], correctOptionId: 'sun',
  }),
  makeQuestion({
    id: 'L1U1-Q022', lessonId: 'L1-U1-L03', type: 'look_listen',
    en: 'Shoe.', zh: '看一看、听一听，找鞋子。', vocabularyIds: ['shoe'], skillTags: ['picture-recognition', 'listening'],
    scene: { assetKey: 'shoe' },
    options: [choice('book', 'book'), choice('shoe', 'shoe'), choice('banana', 'banana')], correctOptionId: 'shoe',
  }),
  makeQuestion({
    id: 'L1U1-Q023', lessonId: 'L1-U1-L03', type: 'sentence_builder',
    en: "It's a crayon.", zh: '小伙伴想画画，把听到的物品放进句子。', vocabularyIds: ['crayon'], skillTags: ['sentence-understanding', 'vocabulary'],
    sentenceFrame: "It's a ___.", options: [choice('book', 'book'), choice('banana', 'banana'), choice('crayon', 'crayon')], correctOptionId: 'crayon',
  }),
  makeQuestion({
    id: 'L1U1-Q024', lessonId: 'L1-U1-L03', type: 'find_it',
    en: 'Find the banana.', zh: '在野餐垫上找香蕉。', vocabularyIds: ['banana'], skillTags: ['listening', 'scene-application'],
    scene: { name: 'picnic', objects: ['banana', 'book', 'ball'] },
    options: [choice('banana', 'banana'), choice('book', 'book'), choice('ball', 'ball')], correctOptionId: 'banana',
  }),
  makeQuestion({
    id: 'L1U1-Q025', lessonId: 'L1-U1-L03', type: 'story_check',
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
    en: 'Shoe.', zh: '把声音和鞋子图片配起来。', vocabularyIds: ['shoe'], skillTags: ['listening', 'matching'],
    pairSource: { audioText: 'Shoe.', assetKey: 'shoe', silhouette: true },
    options: [choice('book', 'book'), choice('banana', 'banana'), choice('shoe', 'shoe')], correctOptionId: 'shoe',
  }),

  makeQuestion({
    id: 'L1U1-Q006', lessonId: 'L1-U1-L04', type: 'sentence_builder',
    en: "What's your name?", zh: '朋友在问名字，选介绍自己的画面。', vocabularyIds: ['hello'], skillTags: ['sentence-understanding', 'social-language'],
    scene: { name: 'greeting', assetKey: 'hello', en: "What's your name?" },
    options: [choice('name', 'hello', '介绍自己', { en: 'My name is Milo.', animationKey: 'introduce' }), choice('sleep', 'sleep', '晚安', { en: 'Good night.', animationKey: 'sleep' }), choice('jump', 'jump', '跳起来', { en: 'Jump!', animationKey: 'jump' })], correctOptionId: 'name',
    responseEn: 'My name is Milo.',
  }),
  makeQuestion({
    id: 'L1U1-Q008', lessonId: 'L1-U1-L04', type: 'action_game',
    en: 'Hello!', zh: '听到 hello，朋友会怎么做？', vocabularyIds: ['hello', 'wave'], skillTags: ['listening', 'social-language', 'action'],
    options: [choice('sleep', 'sleep'), choice('jump', 'jump'), choice('wave', 'wave')], correctOptionId: 'wave',
    action: { animationKey: 'wave' },
  }),
  makeQuestion({
    id: 'L1U1-Q027', lessonId: 'L1-U1-L04', type: 'action_game',
    en: 'Jump!', zh: '听一听，选出跳一跳的动作。', vocabularyIds: ['jump'], skillTags: ['listening', 'action'],
    options: [choice('jump', 'jump'), choice('wave', 'wave'), choice('sleep', 'sleep')], correctOptionId: 'jump',
    action: { animationKey: 'jump' },
  }),
  makeQuestion({
    id: 'L1U1-Q028', lessonId: 'L1-U1-L04', type: 'speak_repeat',
    en: 'Hello! You can say hello, or tap hello.', zh: '可以跟着说 hello，也可以点打招呼的朋友。', vocabularyIds: ['hello'], skillTags: ['speaking', 'listening'],
    speech: { text: 'Hello!', isOptional: true, noScoring: true },
    options: [choice('hello', 'hello'), choice('sleep', 'sleep')], correctOptionId: 'hello',
  }),
  makeQuestion({
    id: 'L1U1-Q029', lessonId: 'L1-U1-L04', type: 'story_check',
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
    en: 'Sleep.', zh: '听一听，选出睡觉的动作。', vocabularyIds: ['sleep'], skillTags: ['listening', 'action'],
    options: [choice('wave', 'wave'), choice('sleep', 'sleep'), choice('jump', 'jump')], correctOptionId: 'sleep',
    action: { animationKey: 'sleep' },
  }),
  makeQuestion({
    id: 'L1U1-Q031', lessonId: 'L1-U1-L04', type: 'match',
    en: 'Goodbye.', zh: '把 goodbye 的声音和挥手告别的画面配起来。', vocabularyIds: ['goodbye', 'wave'], skillTags: ['listening', 'matching'],
    pairSource: { audioText: 'Goodbye.' },
    options: [choice('goodbye', 'goodbye'), choice('sleep', 'sleep'), choice('jump', 'jump')], correctOptionId: 'goodbye',
  }),
  makeQuestion({
    id: 'L1U1-Q032', lessonId: 'L1-U1-L04', type: 'odd_one_out',
    en: 'Which action means moving, not resting?', zh: '哪个动作表示活动，而不是休息？', vocabularyIds: ['jump', 'sleep'], skillTags: ['picture-recognition', 'classification'],
    options: [choice('jump', 'jump'), choice('wave', 'wave'), choice('sleep', 'sleep')], correctOptionId: 'jump',
    hintEn: 'Jump means moving. Sleep means resting.',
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
  needs_parent_verification: true,
  estimatedMinutes: 5,
  rewardCoins: 8,
  questionIds: questions.filter((item) => item.lessonId === lesson.id).map((item) => item.id),
  teachingWords: lesson.newVocabularyIds.map((id) => vocabulary[id]),
}));

export const demoCurriculum = {
  id: 'preschool-preparation-demo',
  title: '学前听说预备模式',
  subtitle: '原创示例 · 教材待核验',
  sourceStatus: SOURCE_STATUS,
  isSchoolAligned: false,
  textbookId: null,
  needs_parent_verification: true,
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
