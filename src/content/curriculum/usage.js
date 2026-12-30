// Original clues and examples. Only the target and the current activity are assessed.
const notes = {};
function add(rows) {
  for (const row of rows.trim().split('\n')) {
    const [id, clue, sentence, translation] = row.split('|');
    if (!translation || notes[id]) throw new Error('请核对例句 ' + id);
    notes[id] = { clue, sentence, translation };
  }
}

add(`
ear|在头的两侧，听声音时用它|I hear with my ears.|我用耳朵听。
hand|伸出五个手指，挥一挥和朋友打招呼|Wave your hand.|挥挥你的手。
eye|在眉毛下面，睁开它看东西|Close one eye.|闭上一只眼睛。
mouth|在鼻子下面，说话吃饭都靠它|Open your mouth.|张开嘴巴。
smile|嘴角弯弯向上，向朋友表达友好|I smile at my friend.|我向朋友微笑。
listen|先安静下来，仔细用耳朵听|Listen to me, please.|请听我说。
help|别人遇到困难时去搭把手|Can I help you?|我能帮你吗？
share|把自己有的东西分给伙伴一起用|We share a cake.|我们分着吃一块蛋糕。
mum|家里可以叫妈妈的人，英式口语常这样称呼|This is my mum.|这是我的妈妈。
dad|家里可以叫爸爸的人，口语中常这样称呼|My dad is here.|我爸爸在这儿。
grandma|爸爸或妈妈的妈妈，英语里都能这样叫|Hello, Grandma!|奶奶好！
grandpa|爸爸或妈妈的爸爸，英语里都能这样叫|I love my grandpa.|我爱我的外公。
sister|和自己同辈的姐妹，英语用同一个词|This is my sister.|这是我的姐姐。
brother|哥哥和弟弟在英语中用同一个词|My brother can run.|我的弟弟会跑。
baby|年纪特别小，还需要大人抱的小宝宝|The baby is asleep.|宝宝睡着了。
friend|会和你一起玩、互相帮助的伙伴|You are my friend.|你是我的朋友。
dog|汪汪叫，高兴时常摇尾巴|The dog runs to me.|小狗向我跑来。
cat|喵喵叫，嘴边长着细胡须|The cat is sleeping.|小猫正在睡觉。
fish|在水里摆动尾巴，用鳍游泳|A fish swims by.|一条鱼游过去。
bird|有羽毛、尖嘴和一对翅膀|I see a bird in a tree.|我看见树上有只鸟。
rabbit|有长耳朵，后腿有力，一跳一跳走|The rabbit hops away.|兔子蹦蹦跳跳地走了。
hamster|小小的身体，常把食物藏在脸颊里|My hamster is eating.|我的仓鼠正在吃东西。
turtle|背上有硬壳，可以把头缩回去|The turtle walks slowly.|乌龟慢慢地走。
panda|黑眼圈、白脸蛋，喜欢吃竹子|The panda eats bamboo.|熊猫吃竹子。
monkey|手脚灵活，擅长爬树的小动物|The monkey climbs a tree.|猴子爬树。
tiger|身上有一道道黑色条纹的大猫|Look at the tiger’s stripes.|看老虎身上的条纹。
elephant|鼻子长长的，像一根会动的水管|The elephant has a long nose.|大象有长鼻子。
lion|雄性脖子周围长着浓密的鬃毛|The lion roars.|狮子吼叫。
bear|身子壮、耳朵圆，图里是棕色的大熊|The bear has big paws.|熊有大大的爪子。
giraffe|脖子特别长，能吃到高处的树叶|The giraffe is tall.|长颈鹿很高。
apple|圆圆的果子，中间有果核，咬一口很脆|I eat an apple.|我吃一个苹果。
banana|弯弯像月亮，剥开黄色的皮就能吃|Peel the banana.|把香蕉皮剥开。
orangeFruit|圆圆的，剥开外皮能看到一瓣瓣果肉|I want an orange.|我想要一个橙子。
grape|一串一串长在藤上的小圆果|I like purple grapes.|我喜欢紫葡萄。
water|口渴时喝它，花草生长也需要它|I drink water.|我喝水。
flower|有一片片花瓣，常常带着香味|Smell the flower.|闻一闻花香。
grass|一根根细细的绿叶贴着地面生长|We sit on the grass.|我们坐在草地上。
tree|有粗树干和树枝，下面可以乘凉|The tree is tall.|这棵树很高。
orange|红和黄调出的暖色，找色块|My bag is orange.|我的包是橙色的。
green|春天新长出来的草叶常是这种颜色|The grass is green.|草是绿色的。
red|像熟透的草莓和红灯一样的颜色|The light is red.|灯是红色的。
blue|晴朗的天空常是这种颜色|The sky is blue.|天空是蓝色的。
yellow|像成熟香蕉的外皮一样的颜色|The banana is yellow.|香蕉是黄色的。
pink|红色加很多白色调出的浅色|I have a pink hat.|我有一顶粉色帽子。
white|像新下的雪一样，注意浅色圆片的边|The snow is white.|雪是白色的。
black|和墨汁一样深的颜色|My shoes are black.|我的鞋是黑色的。
China|找红色底、五颗黄色星星的国旗|I live in China.|我住在中国。
Canada|找中间有红色枫叶的国旗|My friend is from Canada.|我的朋友来自加拿大。
USA|找有星星和红白条纹的国旗，前面常带 the|She is from the USA.|她来自美国。
hello|刚见面时的招呼语，挥手表示欢迎|Hello, my friend!|你好，我的朋友！
thanks|别人帮助你或送你礼物时说的礼貌用语|Thank you for your help.|谢谢你的帮助。
goodbye|准备离开时和朋友挥手说的话|Goodbye, see you soon!|再见，回头见！
name|别人用来称呼你的那几个字|My name is Coco.|我的名字是可可。
big|形容占地方多的物品，图上是一枚大圆片|This ball is big.|这个球很大。
small|形容占地方少的物品，图上是一枚小圆点|My ball is small.|我的球很小。
long|从左到右伸得远，想想一把长尺子|The pencil is long.|这支铅笔很长。
short|从一头到另一头距离近，想想用剩的铅笔头|The pencil is short.|这支铅笔很短。
happy|感到快乐，脸上常常笑眯眯的|I feel happy today.|我今天很开心。
sad|心里不好受，嘴角向下，可能想哭|My friend looks sad.|我的朋友看起来很难过。
angry|生气的时候，眉头会皱起来|I feel angry.|我觉得生气。
pencil|用石墨芯写字，写错了能用橡皮擦|I draw with a pencil.|我用铅笔画画。
ruler|有刻度，能量长度，还能画直线|Use a ruler to draw a line.|用尺子画一条线。
book|有封面和一页页能翻动的纸|Open your book.|打开你的书。
bag|有背带，可以装书和文具|Put it in your bag.|把它放进书包。
pen|笔尖流出墨水，用来写字|This pen is blue.|这支钢笔是蓝色的。
see|用眼睛观察，看见了东西|I can see you.|我能看见你。
hear|声音传到耳朵里，就听见了|I hear a bird.|我听见鸟叫。
smell|靠近花朵，用鼻子感受香味|I can smell the flowers.|我能闻到花香。
touch|用手指轻轻碰一下，感受表面|Touch the paper.|摸摸这张纸。
bread|用面粉烤出来，常常切片吃|I have bread for breakfast.|我早饭吃面包。
milk|白色的饮品，图中装在玻璃杯里|I drink milk in the morning.|我早晨喝牛奶。
egg|有外壳，打开能看到蛋黄和蛋白|I have an egg.|我有一个鸡蛋。
rice|煮熟后盛在碗里，一粒粒白白的主食|We eat rice for lunch.|我们午饭吃米饭。
carrot|橙色的根，细长带尖，顶上有绿叶|A rabbit eats a carrot.|兔子吃胡萝卜。
ball|圆滚滚，可以拍也可以踢|Kick the ball.|踢球。
car|有四个轮子，能在路上开|My toy car is red.|我的玩具汽车是红色的。
doll|长得像人的玩具，可以给它换衣服|My doll has a hat.|我的玩偶戴着帽子。
kite|用线牵着，借风飞上天|We fly a kite.|我们放风筝。
box|方方的容器，可以装东西，常有盖子|Put it in the box.|把它放进盒子。
bottle|瓶口小，能装水，常有一个盖子|Fill the bottle with water.|给瓶子装上水。
paper|薄薄一张，可以写字、折飞机|I fold the paper.|我折纸。
school|有教室，大家一起去上课的地方|We go to school.|我们去上学。
teacher|在课堂上带大家学习的人|This is my teacher.|这是我的老师。
boy|英语中称呼小男孩的词|The boy is waving.|男孩正在挥手。
girl|英语中称呼小女孩的词|The girl has a book.|女孩有一本书。
bed|有枕头和被子，晚上睡觉的地方|It is time for bed.|该上床睡觉了。
chair|通常有靠背，坐下时用它|Sit on the chair.|坐到椅子上。
table|有平平的台面，可以放饭菜|The food is on the table.|食物在桌上。
desk|读书写字用的桌子，图上有书本|My book is on the desk.|我的书在书桌上。
window|能透过玻璃看见屋外的景色|Look out of the window.|看窗外。
door|转动把手，打开它就能进房间|Please close the door.|请关门。
head|脖子上方的整个部位，脸和头发都在这里|Nod your head.|点点头。
nose|在脸中间，可以闻气味，也能呼吸|Touch your nose.|摸摸鼻子。
arm|肩膀到手腕之间，伸直可以举起来|Raise your arm.|举起手臂。
leg|从大腿到脚踝，走路时左右交替迈开|Bend one leg.|弯曲一条腿。
foot|腿最下面穿鞋的部位，一只脚用这个词|Lift your left foot.|抬起你的左脚。
draw|拿起画笔，让形状出现在纸上|I draw a cat.|我画了一只猫。
sing|用嗓子唱出曲调的动作|We sing together.|我们一起唱歌。
dance|身体跟着节奏摆动，脚步也在动|She likes to dance.|她喜欢跳舞。
swim|在水里用手脚划水前进|I can swim.|我会游泳。
sit|弯下膝盖，让身体落在椅子上|Please sit down.|请坐下。
stand|双脚着地，把身体直立起来|Please stand up.|请站起来。
cake|甜甜的点心，过生日时常在上面插蜡烛|We share a birthday cake.|我们分享生日蛋糕。
juice|把水果榨成的饮料|I like fresh juice.|我喜欢新鲜果汁。
run|比走路快，两脚交替向前迈|I run to the tree.|我跑向那棵树。
jump|双脚用力，身体离开地面|Jump up high!|高高跳起来！
clap|两只手掌相互拍击发出响声|Clap your hands.|拍拍手。
wave|抬起手左右摆动，可以用来打招呼|Wave to your friend.|向朋友挥挥手。
circle|一圈弯曲的边围起来，没有角|Draw a circle.|画一个圆。
square|四条边一样长，有四个直角|I see a square.|我看见一个正方形。
triangle|三条直边围起来，有三个角|Draw a triangle.|画一个三角形。
getUp|睡醒后从床上起来|I get up at seven.|我七点起床。
wash|用水把脸洗干净|I wash my face.|我洗脸。
brushTeeth|用牙刷把牙齿刷干净|I brush my teeth every day.|我每天刷牙。
morning|太阳刚升起来，到中午之前|We read in the morning.|我们上午读书。
afternoon|中午以后，太阳落山以前的时段|I play in the afternoon.|我下午玩耍。
night|天黑了，月亮和星星出来的时段|I sleep at night.|我夜里睡觉。
breakfast|早上起床后吃的第一餐|It is time for breakfast.|该吃早饭了。
lunch|中午吃的那一餐|We have lunch at school.|我们在学校吃午饭。
dinner|傍晚一家人常一起吃的正餐|We have dinner at home.|我们在家吃晚饭。
sweep|拿扫帚把地上的杂物扫到一起|I sweep the floor.|我扫地。
clean|用海绵或抹布把污渍擦掉|We clean the desks.|我们擦课桌。
waterPlant|把水浇到花草的根部|I water the plants.|我给植物浇水。
`);

const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const numerals = 'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export function usageFor(id) {
  if (notes[id]) return notes[id];
  const day = days.indexOf(id);
  if (day >= 0) {
    const zh = '星期' + '一二三四五六日'[day];
    return { id, en: id, zh, symbol: '📅 ' + (day + 1), clue: '从星期一往后数第 ' + (day+1) + ' 天，前一天是星期' + '日一二三四五六'[day],
      sentence: 'Today is ' + id + '.', translation: '今天是' + zh + '。' };
  }
  if (id.endsWith('Clock')) {
    const hour = numerals.indexOf(id.slice(0,-5)) + 1;
    if (!hour || hour > 12) throw new Error('请检查钟点 ' + id);
    const en = numerals[hour-1] + " o'clock";
    return { id, en, zh: hour + ' 点', symbol: String.fromCodePoint(0x1f54f + hour), clue: '长针指着 12，短针指着 ' + hour, sentence: 'It’s ' + en + '.', translation: '现在是' + hour + '点整。' };
  }
  const n = numerals.indexOf(id) + 1;
  if (n) return { clue: n < 6 ? '从左往右，一个点数一次，一共 ' + n + ' 个' : '每一满排有五个点，数一数，一共 ' + n + ' 个',
    sentence: 'I see ' + id + (n === 1 ? ' dot.' : ' dots.'), translation: '我看到 ' + n + ' 个点。' };
  if (id.length === 1 && alphabet.includes(id)) {
    const example = ['apple','ball','cat','dog','egg','fish','goat','hat','ink','jump','kite','lion','moon','nose','orange','pen','queen','rabbit','sun','tree','umbrella','van','window','box','yellow','zoo'][alphabet.indexOf(id)];
    const lower = id.toLowerCase();
    return { id, en:id, zh:'字母 '+id, symbol:id, example, clue:'大写 '+id+'，小写 '+lower+'。'+ example + (id === 'X' ? ' 以它结尾' : ' 以它开头'),
      sentence: 'Find the letter ' + id + '.', translation:'找出字母 '+id+'。' };
  }
  throw new Error('缺少讲解 ' + id);
}
