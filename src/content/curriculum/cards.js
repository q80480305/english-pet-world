import { usageFor } from './usage.js';
import { extraCards } from './extraCards.js';
import { vocabularyAssets } from '../../assets/manifest.js';

// Use the game's artwork or locally bundled picture cues.
const cards = {
  ear: ['耳朵', '👂'], hand: ['手', '✋'], eye: ['眼睛', '👁️'], mouth: ['嘴', '👄'],
  smile: ['微笑', '😊'], listen: ['听', '🎧'], help: ['帮助', '🤝'], share: ['分享', '🍰↔🍰'],
  mum: ['妈妈', '👩'], dad: ['爸爸', '👨'], grandma: ['奶奶或外婆', '👵'], grandpa: ['爷爷或外公', '👴'],
  sister: ['姐妹', '👧'], brother: ['兄弟', '👦'], baby: ['宝宝', '👶'], friend: ['朋友', '🧑‍🤝‍🧑'],
  dog: ['小狗'], cat: ['小猫'], fish: ['鱼'], bird: ['小鸟'], rabbit: ['兔子'], hamster: ['仓鼠'], turtle: ['乌龟'],
  panda: ['熊猫', '🐼'], monkey: ['猴子', '🐒'], tiger: ['老虎', '🐯'], elephant: ['大象', '🐘'],
  lion: ['狮子', '🦁'], bear: ['熊', '🐻'], giraffe: ['长颈鹿', '🦒'],
  apple: ['苹果'], banana: ['香蕉'], orangeFruit: ['橙子', '🍊', 'orange'], grape: ['葡萄', '🍇'],
  water: ['水'], flower: ['花', '🌷'], grass: ['草', '🌱'], tree: ['树'],
  orange: ['橙色', '🟠'], green: ['绿色', '🟢'], red: ['红色', '🔴'], blue: ['蓝色', '🔵'],
  yellow: ['黄色', '🟡'], pink: ['粉色', '🩷'], white: ['白色', '⚪'], black: ['黑色', '⚫'],
  China: ['中国', '🇨🇳'], Canada: ['加拿大', '🇨🇦'], USA: ['美国', '🇺🇸', 'the USA'],
  hello: ['你好'], thanks: ['谢谢', '🙏', 'thank you'], goodbye: ['再见'], name: ['名字'],
  big: ['大', '🐘'], small: ['小', '🐜'], long: ['长', '⟷'], short: ['短', '↔'],
  happy: ['开心'], sad: ['难过'], angry: ['生气', '😠'],
  pencil: ['铅笔', '✏️'], ruler: ['尺子', '📏'], book: ['书'], bag: ['书包', '🎒'], pen: ['钢笔', '🖋️'],
  see: ['看见', '👀'], hear: ['听见', '👂'], smell: ['闻', '👃'], touch: ['触摸', '👆'],
  bread: ['面包', '🍞'], milk: ['牛奶', '🥛'], egg: ['鸡蛋', '🥚'], rice: ['米饭', '🍚'], carrot: ['胡萝卜', '🥕'],
  ball: ['球'], car: ['汽车', '🚗'], doll: ['玩偶', '🪆'], kite: ['风筝', '🪁'],
  box: ['盒子', '📦'], bottle: ['瓶子', '🍼'], paper: ['纸', '📄'],
  school: ['学校'], teacher: ['老师'], boy: ['男孩'], girl: ['女孩'],
  bed: ['床'], chair: ['椅子'], table: ['桌子'], desk: ['书桌', '📚🪑'], window: ['窗户', '🪟'], door: ['门', '🚪'],
  head: ['头', '🗣️'], nose: ['鼻子', '👃'], arm: ['手臂', '💪'], leg: ['腿', '🦵'], foot: ['脚', '🦶'],
  draw: ['画画', '🎨'], sing: ['唱歌', '🎤'], dance: ['跳舞', '💃'], swim: ['游泳', '🏊'],
  sit: ['坐', '🪑'], stand: ['站', '🧍'], cake: ['蛋糕', '🎂'], juice: ['果汁', '🧃'],
  run: ['跑', '🏃'], jump: ['跳'], clap: ['拍手'], wave: ['挥手'],
  circle: ['圆形', '●'], square: ['正方形', '■'], triangle: ['三角形', '▲'],
  getUp: ['起床', '🛏️☀️', 'get up'], wash: ['洗脸', '💦😊'], brushTeeth: ['刷牙', '🪥', 'brush my teeth'],
  morning: ['早晨', '🌅'], afternoon: ['下午', '☀️🕒'], night: ['夜晚', '🌙'],
  breakfast: ['早餐', '🌅🍳'], lunch: ['午餐', '☀️🍱'], dinner: ['晚餐', '🌙🍲'],
  sweep: ['扫地', '🧹'], clean: ['打扫', '🧽'], waterPlant: ['给植物浇水', '💧🪴', 'water the plants'],
};
'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'
  .split(' ').forEach((id, i) => { cards[id] = [String(i + 1), String(i + 1)]; });

export function cardFor(id) {
  if (Object.hasOwn(extraCards, id)) return extraCards[id];
  if (/^[A-Z]$/.test(id) || /^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)$/.test(id) || id.endsWith('Clock')) return usageFor(id);
  const data = Object.hasOwn(cards, id) && cards[id];
  if (!data || (!data[1] && !vocabularyAssets[id])) throw new Error('缺少图卡或释义 ' + id);
  const [zh, symbol, en = id] = data;
  return { ...usageFor(id), id, en, zh, symbol, image: symbol ? null : id };
}
