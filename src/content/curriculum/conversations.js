// Original two-way listening tasks. Learn the three exchanges together before
// choosing a reply or finding the question that led to it.
const exchanges = {};
for (const row of `
name|What’s your name?|你叫什么名字？|I’m Pip.|我叫皮皮。|问名字时，用 I’m 加上自己的名字
hello|Good morning!|早上好！|Good morning, Coco!|早上好，可可！|早晨见面要回应同样的问候
meet|Nice to meet you!|很高兴认识你！|Nice to meet you too!|我也很高兴认识你！|初次见面，用 too 表示自己也一样
bye|See you tomorrow!|明天见！|Bye, Pip!|再见，皮皮！|听见明天再见，挥挥手道别
help|Can you help me?|你能帮我吗？|Sure. Let me help.|当然，我来帮忙。|别人请求帮助时，可以说自己愿意帮忙
share|May I play with your toy?|我能玩你的玩具吗？|Yes. Let’s share it.|可以，我们一起玩吧。|听到 toy，邀请朋友分享玩具
thanks|Thank you!|谢谢你！|You’re welcome!|不用谢！|对方道谢时，回应不用谢
sorry|I’m sorry.|对不起。|That’s OK.|没关系。|对方道歉后，可以说没关系
pass|Excuse me. May I pass?|打扰了，我能过去吗？|Go ahead, please.|请过吧。|想从身边经过时，给对方让路
family|Who lives with you?|谁和你住在一起？|My mum and dad.|我的爸爸妈妈。|问一起生活的人，回答家人
grandma|Who is she?|她是谁？|She’s my grandma.|她是我的奶奶。|she 指女性，回答她和自己的关系
grandpa|Who is he?|他是谁？|He’s my grandpa.|他是我的爷爷。|he 指男性，回答他和自己的关系
siblings|Do you have a sister?|你有姐妹吗？|Yes, one sister.|有，一个姐姐。|听清 sister，回答有没有姐妹
brothers|How many brothers do you have?|你有几个兄弟？|Two brothers.|两个兄弟。|how many 要回答兄弟的数量
baby|Is the baby asleep?|宝宝睡着了吗？|Yes. Shh!|睡着了，嘘！|宝宝睡着了，说话要轻声
pet|Do you have a pet?|你有宠物吗？|I have a rabbit.|我有一只兔子。|问养了什么宠物，可以介绍兔子
bark|Which animal says woof?|哪种动物汪汪叫？|A dog!|小狗！|woof 是狗叫声
fish|Where does a fish live?|鱼生活在哪里？|In water.|在水里。|where 问住的地方，鱼住在水里
cat|What does a cat say?|猫怎么叫？|Meow!|喵！|meow 模仿猫叫
zoo|Where can we see a tiger?|我们可以在哪里看到老虎？|At the zoo.|在动物园。|问看动物的地点
trunk|Who has a long trunk?|谁有长鼻子？|An elephant.|大象。|这里的 trunk 指象鼻
panda|What colour is a panda?|熊猫是什么颜色的？|Black and white.|黑白相间。|问熊猫的颜色，要说出两种颜色
giraffe|Which animal has a long neck?|哪种动物脖子长？|A giraffe.|长颈鹿。|neck 是脖子，长脖子是长颈鹿的特点
fruit|What fruit do you like?|你喜欢什么水果？|I like grapes.|我喜欢葡萄。|听清 fruit，回答一种喜欢的水果
banana|What colour is this banana?|这根香蕉是什么颜色的？|It’s yellow.|是黄色的。|问颜色时，说出成熟香蕉的颜色
apple|Would you like an apple?|你想吃个苹果吗？|Yes, please.|好的，谢谢。|接受别人递来的食物，用 please 礼貌回应
garden|Where is the flower?|花在哪里？|In the garden.|在花园里。|where 询问花的位置
water|What does a plant need to drink?|植物需要喝什么？|It needs water.|它需要水。|drink 提示要找能给植物喝的东西
plant|What can we grow from a seed?|一粒种子能长成什么？|A little plant.|一棵小植物。|种子发芽后长成植物
sky|What colour is the sky today?|今天的天空是什么颜色？|It’s blue.|是蓝色的。|听见 colour，要回答天空的颜色
rainbow|How many colours are in a rainbow?|彩虹有几种颜色？|Seven colours.|七种颜色。|how many 问颜色的数量
mix|What do red and yellow make?|红色和黄色混在一起是什么颜色？|Orange!|橙色！|红色和黄色颜料可以调成橙色
stop|The light is red. What do we do?|红灯亮了，我们怎么办？|We stop.|我们停下。|看到红灯要停下
go|It’s our turn to walk. Ready?|轮到我们走了，准备好了吗？|Ready. Let’s go!|准备好了，走吧！|听到 ready 可以回应已准备好
green|What colour is the grass?|草是什么颜色的？|It’s green.|绿色的。|grass 指草，回答它的颜色
count|How many hands do you have?|你有几只手？|Two hands.|两只手。|how many 问数量，数一数两只手
next|What comes after three?|三后面是什么？|Four.|四。|after 问下一个数
fingers|How many fingers on one hand?|一只手有几根手指？|Five.|五根。|一只手包括拇指在内有五根手指
age|How old are you?|你几岁？|I’m six.|我六岁。|how old 问年龄
birthday|Happy birthday!|生日快乐！|Thank you!|谢谢你！|收到生日祝福要道谢
gift|What’s in the gift box?|礼物盒里有什么？|A toy car.|一辆玩具车。|问盒子里的东西，可以回答玩具名称
place|Where are you from?|你来自哪里？|I’m from China.|我来自中国。|where 和 from 一起问来自哪里
student|Are you a teacher?|你是老师吗？|No, I’m a student.|我不是，我是学生。|问身份，说明自己是学生
friend|Who’s that girl?|那个女孩是谁？|She’s my friend.|她是我的朋友。|问女孩的身份，要回答她是谁
size|Is the box big or small?|盒子大还是小？|It’s small.|它很小。|big 和 small 用来比较大小
length|Is the tail long or short?|尾巴长还是短？|It’s long.|很长。|long 和 short 用来比较长度
speed|Is the snail fast?|蜗牛爬得快吗？|No, it’s slow.|不，它很慢。|fast 与 slow 表示相反的速度
mood|How do you feel?|你感觉怎么样？|I’m happy.|我很快乐。|问感受，用心情来回答
sad|Why are you sad?|你为什么难过？|I lost my toy.|我的玩具丢了。|why 要回答难过的原因
hug|Would you like a hug?|你想要一个拥抱吗？|Yes, a hug, please.|好，请抱抱我。|hug 表示拥抱，想要时可以大方回答
borrow|May I use your ruler?|我能用你的尺子吗？|Sure. Here you are.|可以，给你。|同意借出尺子时可以说给你
book|Where’s my book?|我的书在哪儿？|In your bag.|在你书包里。|where 问书的位置
pencil|What do you write with?|你用什么写字？|A pencil.|铅笔。|write with 询问写字的工具
hear|What do you hear?|你听见什么了？|I hear a bird.|我听见鸟叫。|hear 要用耳朵听
smell|What can you smell?|你闻到什么？|I can smell flowers.|我闻到花香。|smell 要用鼻子闻
touch|How does it feel to the touch?|摸起来怎么样？|It feels soft.|摸起来很软。|touch 询问手摸到的感觉
breakfast|What’s for breakfast?|早饭吃什么？|Bread and eggs.|面包和鸡蛋。|问早饭吃什么，要说食物
milk|What do you want to drink?|你想喝什么？|Milk, please.|请给我牛奶。|drink 要找饮品
hungry|Are you hungry?|你饿了吗？|Yes. Let’s eat.|饿了，我们吃饭吧。|hungry 表示想吃东西
lunch|What’s for lunch?|午饭吃什么？|Rice and fish.|米饭和鱼。|问午饭吃什么，要说菜和主食
carrot|Which vegetable is orange?|哪种蔬菜是橙色的？|A carrot.|胡萝卜。|orange 在这里描述蔬菜的颜色
cake|Would you like some cake?|想吃点蛋糕吗？|Just a small piece, please.|请给我一小块。|piece 表示一块，适合回答要多少蛋糕
kite|Where is the kite?|风筝在哪里？|Up in the sky.|在天上。|where 问风筝的位置
doll|Whose doll is this?|这是谁的玩偶？|It’s mine.|是我的。|whose 问物品属于谁
toy|Which toy can fly?|哪个玩具能飞？|The toy plane.|玩具飞机。|fly 表示飞，找能飞的玩具
box|What can we make from a box?|用盒子能做什么？|A little house.|一座小房子。|make from 询问能做成什么
paper|What do we need to fold a boat?|折一只小船需要什么？|Some paper.|一些纸。|fold 是折叠，回答用的材料
reuse|Shall we throw the bottle away?|我们要扔掉瓶子吗？|No, let’s reuse it.|别扔，我们再用一次吧。|reuse 表示把物品再用一次
eleven|What comes after ten?|十后面是什么？|Eleven.|十一。|after 要找后一个数字
twelve|How many months are in a year?|一年有几个月？|Twelve months.|十二个月。|how many months 询问月份的数量
before|What comes before fifteen?|十五前面是什么？|Fourteen.|十四。|before 要找前一个数字
more|Which is more, sixteen or twenty?|十六和二十哪个更大？|Twenty.|二十。|more 要选数量更多的
less|Which is less, fifteen or eighteen?|十五和十八哪个更小？|Fifteen.|十五。|less 要选数量更少的
nineteen|What comes before twenty?|二十前面是什么？|Nineteen.|十九。|从二十往前数一个数
`.trim().split('\n')) addExchange(row);

for (const row of `
school|Where are we going?|我们去哪里？|To school.|去学校。|where 问目的地
teacher|Who teaches us English?|谁教我们英语？|Ms Li.|李老师。|who 要回答一个人
class|What do we open to read?|打开什么来读？|Our books.|我们的书。|read 和 open 提示打开书本
room|Where do you sleep?|你在哪里睡觉？|In my bedroom.|在我的卧室里。|where 问睡觉的房间
chair|What can we sit on?|可以坐在什么上面？|A chair.|椅子。|sit on 询问坐的地方
lamp|It’s dark. What can we turn on?|天黑了，我们可以打开什么？|The lamp.|灯。|dark 表示天黑，开灯就亮了
nose|What do you smell with?|用什么闻气味？|My nose.|我的鼻子。|smell with 要找闻气味的部位
feet|What do you walk on?|你用什么走路？|My feet.|我的双脚。|feet 表示两只脚，用来走路
eyes|What do you see with?|用什么看东西？|My eyes.|我的眼睛。|see with 要找看东西的部位
ears|What do you hear with?|用什么听声音？|My ears.|我的耳朵。|hear with 要找听声音的部位
clap|How can we cheer for Pip?|怎么为皮皮加油？|Let’s clap!|我们鼓掌吧！|clap 表示拍手，可以用来加油
hobby|What’s your hobby?|你的爱好是什么？|I like drawing.|我喜欢画画。|问爱好时用 I like 说出喜欢的活动
swim|Where can we swim?|我们可以在哪里游泳？|In the pool.|在游泳池里。|where 要回答游泳的地方
kick|Which ball can we kick?|我们能用脚踢哪种球？|A football.|足球。|kick 表示用脚踢
time|What time is it now?|现在几点了？|It’s three o’clock.|现在三点整。|what time 要回答时刻
six|When do you get up?|你几点起床？|At six.|六点。|问起床的时间，用 at 加钟点
clock|What tells us the time?|什么能告诉我们时间？|A clock.|钟。|问看时间的工具
week|How many days are in a week?|一周有几天？|Seven days.|七天。|how many 要回答一周的天数
monday|What day comes after Sunday?|星期日过后是星期几？|Monday.|星期一。|按一周的顺序，星期日过后是星期一
sunday|What do you do on Sunday?|星期日你做什么？|I play football.|我踢足球。|what do you do 问这天的活动
tidy|What’s in your pencil case?|你的铅笔盒里有什么？|Two pens.|两支钢笔。|in your pencil case 问盒子里面的东西
bag|What colour is your bag?|你的书包是什么颜色的？|It’s red.|是红色的。|colour 询问书包的颜色
desk|Where is your desk?|你的书桌在哪里？|By the window.|在窗边。|by 表示在某物旁边
door|How do we get into the room?|我们怎么进房间？|Open the door.|打开门。|进房间要先开门
board|Where do we write with chalk?|用粉笔在哪里写字？|On the blackboard.|在黑板上。|chalk 是粉笔，回答写字的位置
listen|It’s story time. What should we do?|讲故事了，我们该做什么？|Listen quietly.|安静地听。|听故事时要安静
sit|The class is starting. Where do I sit?|上课了，我坐哪儿？|Here, by me.|这里，坐我旁边。|where 问座位的位置
ask|How can I ask a question in class?|上课想提问怎么办？|Raise your hand.|举手。|ask a question 是提问，先举手
candle|What do we blow out?|我们吹灭什么？|The candles.|蜡烛。|blow out 表示吹灭
bird|Which pet has wings?|哪种宠物有翅膀？|A bird.|小鸟。|wings 指翅膀
jump|Can your rabbit jump?|你的兔子会跳吗？|Yes, very high!|会，跳得很高！|jump 提示跳跃，高低描述跳跃的高度
walk|Where do you walk your dog?|你在哪里遛狗？|In the park.|在公园。|walk your dog 是遛狗，where 问地点
feed|What does your rabbit eat?|你的兔子吃什么？|Grass.|草。|eat 要找可以吃的食物
letter|What’s the first letter of apple?|apple 的第一个字母是什么？|A.|字母 A。|first letter 要看单词开头
alphabet|What comes after B?|B 之后是什么？|C.|字母 C。|按字母顺序，B 后面是 C
last|What’s the last letter of box?|box 的最后一个字母是什么？|X.|字母 X。|last letter 要看单词结尾
pen|What do we use to write in ink?|用什么蘸墨水写字？|A pen.|钢笔。|ink 表示墨水，用墨水写字的是钢笔
code|What do you type on?|你用什么打字？|A keyboard.|键盘。|type 表示打字
mouse|What do you click with?|你用什么点击？|A mouse.|鼠标。|click 是点击，选能移动指针的工具
secret|Can I share my password?|我能把密码告诉别人吗？|No, keep it secret.|不行，要保密。|password 是密码，要保管好
key|Which key makes a space?|哪个键可以空一格？|The space bar.|空格键。|space 表示空格
shape|Which shape has three sides?|哪个形状有三条边？|A triangle.|三角形。|three sides 就是三条边
round|Which shape has no corners?|哪个形状没有角？|A circle.|圆形。|no corners 表示一个角也没有
square|Which shape has four equal sides and four square corners?|哪个形状有四条相等的边和四个直角？|A square.|正方形。|四条边相等又有四个直角的是正方形
wave|How can we say hello with a hand?|怎么用手打招呼？|Wave!|挥挥手！|say hello with a hand 提示挥手问好
run|How do we move faster than walking?|怎么比走路更快？|We run.|我们跑起来。|run 是跑，速度比走路快
wash|What do you wash before eating?|吃饭前要洗什么？|My hands.|我的双手。|before eating 指吃饭前，要洗手
brush|What do you use to brush your teeth?|你用什么刷牙？|A toothbrush.|牙刷。|brush your teeth 要找刷牙的工具
night|When do we see the moon in a dark sky?|什么时候能在黑暗的天空看到月亮？|At night.|在夜晚。|dark sky 提示天黑后的时段
morning|When does the sun come up?|太阳什么时候升起？|In the morning.|在早晨。|come up 指太阳升起
dinner|What meal do you have in the evening?|你傍晚吃哪一餐？|Dinner.|晚餐。|evening 是傍晚，问的是一餐的名称
sing|Can you sing with us?|你能和我们一起唱歌吗？|Yes, let’s sing!|能，我们唱吧！|sing with us 是邀请一起唱歌
dance|What can we do to music?|我们能跟着音乐做什么？|We can dance.|我们能跳舞。|dance 是合着音乐跳舞
broom|What do we sweep with?|我们用什么扫地？|A broom.|扫帚。|sweep with 询问扫地工具
bin|Where does the rubbish go?|垃圾要放在哪里？|In the bin.|在垃圾桶里。|where 问放垃圾的地方
duty|Who is on duty today?|今天谁值日？|I am!|我值日！|who 问人，on duty 表示值日
queue|How do we wait for a turn?|轮流时要怎么等？|We line up.|我们排队。|line up 表示按顺序排好队
`.trim().split('\n')) addExchange(row);

function addExchange(row) {
  const [id, sentence, translation, en, zh, clue] = row.split('|');
  if (exchanges[id] || !clue) throw new Error('请检查对话 ' + id);
  exchanges[id] = { id, sentence, translation, en, zh, clue, dialogue: true };
}

const plans = {
  pep: {
    upper: [
      'name hello meet', 'help share thanks', 'family grandma grandpa', 'siblings brothers baby',
      'pet bark fish', 'zoo trunk panda', 'fruit banana apple', 'garden water plant',
      'sky rainbow mix', 'stop go green', 'count next fingers', 'age birthday gift',
    ],
    lower: [
      'place student friend', 'thanks sorry pass', 'size length speed', 'mood sad hug',
      'borrow book pencil', 'hear smell touch', 'breakfast milk hungry', 'lunch carrot cake',
      'kite doll toy', 'box paper reuse', 'eleven twelve before', 'more less nineteen',
    ],
  },
  fltrp: {
    upper: [
      'school teacher hello', 'name meet bye', 'book tidy pencil', 'sky mix green',
      'count next rainbow', 'family brothers grandma', 'room chair lamp',
    ],
    lower: [
      'cat bark pet', 'nose eyes ears', 'breakfast milk lunch', 'hobby swim kick',
      'time six clock', 'week monday sunday',
    ],
  },
  gd: {
    upper: [
      'hello name bye', 'grandma grandpa siblings', 'friend mood help', 'tidy bag book', 'toy kite doll',
    ],
    lower: [
      'nose eyes ears', 'feet clap wave', 'mood sad hug', 'desk door board', 'listen sit ask',
      'help sorry thanks', 'lunch milk hungry', 'birthday candle gift', 'fruit banana carrot',
      'zoo trunk bark', 'giraffe trunk speed', 'panda garden feed', 'pet cat fish', 'bird jump bark', 'walk feed jump',
    ],
  },
  gz: {
    upper: [
      'letter alphabet last', 'pen book borrow', 'friend teacher student', 'code mouse bag',
      'secret key next', 'shape round square', 'listen clap wave', 'run swim kick',
    ],
    lower: [
      'six wash brush', 'night morning dinner', 'breakfast time dinner', 'sing dance hobby',
      'desk chair board', 'broom bin duty', 'queue listen ask', 'thanks sorry bye',
    ],
  },
};

export function conversationFor(key, term, index) {
  const words = plans[key][term][index].split(' ').map(id => exchanges[id]);
  if (words.length !== 3 || new Set(words.map(w => w.en)).size !== 3) {
    throw new Error('请检查情景问答 ' + key + term + index);
  }
  return words;
}
