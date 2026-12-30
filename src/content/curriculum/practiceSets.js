import { cardFor } from './cards.js';
import { conversationFor } from './conversations.js';

// Entries follow the public catalogue, with one row per original game lesson.
// A slash splits a longer topic into small, separately playable sets.
const groups = {
  pep: {
    upper: [
      'nice arm say hello / name goodbye friend and / A B C D / cheek chin eyebrow tongue', 'share toy good can',
      'mother father family / E F G H', 'aunt uncle cousin',
      'pet rabbit duck hamster / I J K L', 'zoo fox lion bear / farm cow horse sheep / zebra frog snake penguin',
      'pear fruit lemon peach / M N O P / watermelon strawberry pineapple cherry', 'plant sun leaf seed',
      'purple brown grey colour / Q R S / T U V', 'rainbow light stop go',
      'five ten zero / W X Y Z / year ageOld oneClock', 'birthday gift candle card / cut piece cake / price yuan pay',
    ],
    lower: [
      'UK student teacher classmate / woman man neighbour / where from who / today after about / girl boy english',
      'please sorry welcome excuse / he she mr very / sir madam meet',
      'tail thin slow fast / arm leg body / fat has right / cute rabbit pet', 'tired scared excited / face love gift picture / her card smile sing',
      'eraser crayon pen / notebook scissors pencilCase', 'taste think read write',
      'noodles chicken soup sandwich', 'potato tomato vegetables / hungry thirsty fruit water / corn cucumber pumpkin peas',
      'train plane boat robot / bike teddy old / blocks yoYo drum puzzle', 'reuse make give new',
      'five ten zero', 'seventeen nineteen number',
    ],
  },
  fltrp: {
    upper: [
      'name goodbye morningHi / stand sit open point / read listen write say / hi i what / my your have / nice day good ms',
      'meet smile welcome / yes no thanks / you let share',
      'pen pencilCase eraser crayon / notebook scissors glue',
      'white black pink purple / orange brown grey rainbow',
      'five six seven eight / zero nine ten number',
      'grandma grandpa baby family / uncle aunt cousin',
      'home room kitchen bathroom / sofa lamp clock door / pillow blanket mirror rug',
    ],
    lower: [
      'fish turtle duck pet / horse cow sheep pig / tiger lion elephant monkey / zebra frog snake penguin',
      'ear mouth foot arm / leg hair face teeth / knee feet body / cheek chin eyebrow tongue',
      'chicken soup noodles fish / juice apple banana cake / carrot potato tomato vegetables / corn cucumber pumpkin peas',
      'read paint ride skate / football basketball music',
      'twoClock fourClock fiveClock / sevenClock eightClock nineClock / tenClock elevenClock twelveClock',
      'Thursday Friday Saturday Sunday / homework football swimClass',
    ],
  },
  gd: {
    upper: [
      'morningHi afternoonHi eveningHi / nice thanks smile welcome / meet you today',
      'father mother family / brother sister baby / aunt uncle cousin',
      'teacher student classmate / happy sad angry / share help play',
      'bag pencilCase eraser crayon / notebook paper scissors / in on under / blue green yellow red',
      'train boat robot plane / teddy bike toy / blocks yoYo drum puzzle',
    ],
    lower: [
      'head body hair teeth / cheek chin eyebrow tongue', 'knee feet clap wave', 'tired excited scared',
      'blackboard bag book ruler', 'open close read write', 'please thanks sorry',
      'noodles soup chicken sandwich', 'gift candle birthday iceCream', 'pear orangeFruit peach vegetables / watermelon strawberry pineapple cherry',
      'zoo duck fox / zebra frog snake penguin', 'tail long short', 'tree grass leaf water',
      'teddy pet ball', 'duck fish horse', 'walk play eat drink',
    ],
  },
  gz: {
    upper: [
      'D E F G / H I J K / L M N O / P Q R S / T U V W / X Y Z',
      'pencil ruler eraser glue / hello thanks goodbye',
      'student classmate friend / mum dad family',
      'keyboard computer mouse / orange pink white black / purple brown grey',
      'five six seven eight / zero nine ten / key password number letter',
      'star heart diamond / draw crayon paper / rectangle oval line dot',
      'point look sit stand / read write quiet',
      'walk dance ride skate / arm leg head hand',
    ],
    lower: [
      'dress comb washHands / towel toothbrush soap combTool / shirt shoes socks hat', 'evening sleep play', 'eat drink homework read / sevenClock twelveClock sixClock / bread egg juiceBox',
      'music swim basketball football', 'blackboard floor bin', 'broom plant paper',
      'wait lineUp quiet stop / safe walk go', 'please sorry excuse welcome / help share smile kind',
    ],
  },
};

// Supplemental listening tasks are optional. They do not change the original
// edition's lesson IDs or move the family's unlocking boundary.
const sources = {
  pep: {
    upper: ['三上词表预览 · U1 和 U2 开头', 'https://max.book118.com/html/2024/1031/6154031223010240.shtm'],
    lower: ['三下词表预览 · U1 和 U2 部分', 'https://max.book118.com/html/2025/0303/6231221031011051.shtm'],
  },
  fltrp: {
    upper: ['起始单元词表 · 公开预览', 'https://max.book118.com/html/2024/0714/5030321214011243.shtm'],
    lower: ['教学设计目录 · 前五个单元主题', 'https://max.book118.com/html/2025/1231/6045220054012040.shtm'],
  },
  gd: {
    upper: ['问候与介绍 · 公开课件预览', 'https://www.51jiaoxi.com/doc-17285677.html'],
    lower: ['身体部位 · 公开课件预览', 'https://max.book118.com/html/2025/0522/6023024224011131.shtm'],
  },
  gz: {
    upper: ['字母与生活 · 公开课件预览', 'https://www.51jiaoxi.com/doc-16222075.html'],
    lower: ['早晨的活动与用品 · U1 教学设计', 'https://max.book118.com/html/2025/0216/8123054052007032.shtm'],
  },
};

export function addPracticeSets(key, term, lessons, links) {
  const source = sources[key][term];
  if (source) links.push(source);
  if (key === 'gd' && term === 'upper') {
    links.push(['文具与颜色 · U4 教学设计预览', 'https://max.book118.com/html/2024/1027/8137053000006140.shtm']);
  }
  if (key === 'pep' && term === 'upper') {
    links.push(['年龄与分蛋糕 · U6 复习预览', 'https://max.book118.com/html/2025/0108/6104104242011022.shtm'],
      ['标价与购物 · U6 B 教学预览', 'https://max.book118.com/html/2025/1210/7005114143011022.shtm']);
  }
  if (key === 'gz' && term === 'lower') {
    links.push(['校园礼貌 · U8 教学设计', 'https://max.book118.com/html/2025/0619/6032040043011145.shtm']);
  }
  const rows = groups[key][term];
  if (rows.length !== lessons.filter(lesson => lesson.unitId !== 'R').length) throw new Error('请检查练习与目录 ' + key + term);
  for (const [index, lesson] of lessons.entries()) {
    const sets = [{ id: 'use', title: '听句子 · 猜一猜', kind: 'use', words: lesson.words }];
    if (lesson.unitId !== 'R') {
      sets.push({ id: 'reply', kind: 'reply', title: '对话接龙 · ' + lesson.opening.title,
        words: conversationFor(key, term, index) });
      const parts = rows[index].split(' / ');
      for (const ids of parts) {
        const words = ids.split(' ').map(cardFor);
        const keyPart = words.map(word => word.id).join('-');
        const label = words.map(word => word.zh).join('、');
        if (words.length < 3 || words.length > 4 || new Set(words.map(w => w.en)).size !== words.length) {
          throw new Error('词卡分组 ' + lesson.lessonId + ' ' + ids);
        }
        const letters = words.every(w => w.example);
        sets.push({ id: 'words-' + keyPart, kind: 'words', title: (letters ? '认字母' : '听词辨图') + ' · ' + label, words });
        sets.push({ id: 'use-' + keyPart, kind: 'use', title: (letters ? '字母找朋友' : '听句猜词') + ' · ' + label, words });
      }
    }
    lesson.sets = sets;
  }
}
