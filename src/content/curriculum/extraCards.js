// Additional picture vocabulary for the short, separately paced study sets.
// id, Chinese, cue, memory clue, model, translation, optional spoken form.
export const extraCards = {};
for (const row of `
zero|零|0|一个点也没有，数量从一再减去一|There are zero dots.|没有圆点。
nice|友好的|💛|形容友善的人，也用于表达见面时的高兴|You are very nice.|你真友好。
say|说|💬|嘴巴发出话语，后面可以接说的内容|Say it again.|再说一遍。
toy|玩具|🪀|可以拿来玩耍的物品，图中是悠悠球|This is my toy.|这是我的玩具。
and|和|➕|把两个词连在一起，像加号把两个好朋友拉在一起|You and me.|你和我。
good|好的|👍|竖起大拇指表示赞许|You are a good friend.|你是个好朋友。
can|能，会|💪|表示有能力做一件事，后接动作原形|I can help.|我能帮忙。
family|家庭|👪|共同生活、彼此关心的一家人|This is my family.|这是我的家人。
mother|母亲|👩|和 mum 所指的人一样，是更正式的称呼|My mother is here.|我母亲在这里。
father|父亲|👨|和 dad 所指的人一样，是更正式的称呼|My father is here.|我父亲在这里。
aunt|姑姑或阿姨|👩‍🦱|爸爸妈妈的姐妹可以这样称呼|She is my aunt.|她是我的阿姨。
uncle|叔叔或舅舅|🧔|爸爸妈妈的兄弟可以这样称呼|He is my uncle.|他是我的舅舅。
cousin|堂表兄弟姐妹|🧒|叔叔、姑姑、舅舅或阿姨家的孩子|I play with my cousin.|我和表弟一起玩。
pet|宠物|🐾|在家里陪伴我们的小动物|I have a pet.|我养了一只宠物。
zoo|动物园|🎟️|可以在这里观察很多种动物|We visit the zoo.|我们去动物园。
fox|狐狸|🦊|尖耳朵、尖嘴巴，尾巴又粗又长|The fox has a tail.|狐狸有尾巴。
duck|鸭子|🦆|扁嘴巴，有脚蹼，在水面游动|The duck can swim.|鸭子会游泳。
farm|农场|🚜|有农田，可以种蔬菜和养动物|I live on a farm.|我住在农场。
cow|奶牛|🐄|这种大动物能给我们牛奶|The cow eats grass.|牛吃草。
horse|马|🐎|长着鬃毛，能载人奔跑|A horse runs fast.|马跑得快。
pig|猪|🐖|鼻子圆圆，尾巴卷卷的农场动物|I see a pink pig.|我看到一头粉色的猪。
sheep|绵羊|🐑|身上有厚厚的羊毛|The sheep is white.|绵羊是白色的。
pear|梨|🍐|果子上面细、下面圆，果肉多汁|I eat a pear.|我吃一个梨。
fruit|水果|🍓|苹果、香蕉、草莓都属于这一类|I like fruit.|我喜欢水果。
lemon|柠檬|🍋|黄色椭圆形，味道很酸的水果|The lemon is sour.|柠檬是酸的。
peach|桃子|🍑|果皮常带粉红色，里面有一颗硬核|I want a peach.|我想要一个桃子。
plant|植物|🪴|有根有叶，长在土里，生长需要水|My plant is growing.|我的植物在长大。
sun|太阳|☀️|白天给我们光和热的天体|The sun is bright.|太阳很亮。
leaf|叶子|🍃|长在枝条上，能看到细细的叶脉|A leaf falls down.|一片叶子落下来。
seed|种子|🫘|埋进土里，可以发芽长成植物|A seed can grow.|种子会发芽生长。
purple|紫色|🟣|蓝色和红色可以调出的颜色|I like purple.|我喜欢紫色。
brown|棕色|🟤|像巧克力和树干的颜色|The bear is brown.|熊是棕色的。
grey|灰色|🩶|黑色和白色混在一起的颜色|The cloud is grey.|云是灰色的。
rainbow|彩虹|🌈|雨后天空中拱桥一样的彩色光带|I see a rainbow.|我看到彩虹。
colour|颜色|🎨|红、黄、蓝都是它的例子|What colour is it?|它是什么颜色？
light|灯|🚦|路口会变换红黄绿的信号|Look at the light.|看信号灯。
stop|停下|🛑|看到红灯要停下脚步|Stop here.|在这里停下。
go|走，出发|🟢➡️|开始向前移动，和停下相反|Let’s go!|我们出发吧！
birthday|生日|🎂|每年纪念出生的日子|Happy birthday!|生日快乐！
gift|礼物|🎁|包好送给别人的物品|Here is a gift.|这是一份礼物。
candle|蜡烛|🕯️|生日蛋糕上能吹灭的小火苗在它上面|Blow out the candle.|吹灭蜡烛。
UK|英国|🇬🇧|找红白蓝三色米字形图案的旗子|I’m from the UK.|我来自英国。|the UK
woman|成年女子|👩|已经长大的女性|The woman is waving.|这位女士在挥手。
man|成年男子|👨|已经长大的男性|The man is smiling.|这位男士在微笑。
student|学生|🧑‍🎓|在学校跟着老师学习的人|I am a student.|我是学生。
classmate|同班同学|👭|和自己在同一个班上课的伙伴|She is my classmate.|她是我的同班同学。
neighbour|邻居|🏘️|住在自己家附近的人|My neighbour is kind.|我的邻居很友好。
please|请|🙋💬|请求别人帮忙时让语气更礼貌|A pencil, please.|请给我一支铅笔。
sorry|对不起|🙇|不小心给别人添了麻烦时用来道歉|I am sorry.|我很抱歉。
welcome|欢迎|🤗|迎接刚来的客人时可以说|Welcome to my home!|欢迎来我家！
tail|尾巴|🐿️|小动物身体后面会摆动的部分|The dog wags its tail.|小狗摇摇尾巴。
thin|瘦的|🪶|形容身体纤细，想想细细的羽毛杆|The cat is thin.|这只猫很瘦。
slow|慢的|🐌|像蜗牛爬行，移动花的时间很长|The snail is slow.|蜗牛爬得慢。
fast|快的|🚀|像火箭一样很快就到远处|The car is fast.|汽车很快。
face|脸|🙂|头的前面，眼睛鼻子嘴巴都在上面|Wash your face.|洗洗脸。
love|爱|❤️|用爱心表示很深的喜欢和关心|I love my family.|我爱我的家人。
picture|图画|🖼️|画框里可以看到的画面|Look at my picture.|看看我的画。
card|卡片|💌|可以写上祝福送给朋友的小纸片|Here is a card for you.|这张卡片送给你。
tired|累的|🥱|活动很久后想休息，可能打哈欠|I feel tired.|我觉得累。
scared|害怕的|😨|遇到吓人的事情，想躲到安全的地方|I feel scared.|我有些害怕。
excited|兴奋的|🤩|期待的事情发生了，高兴得快跳起来|I am excited!|我好兴奋！
eraser|橡皮|🧼|擦掉铅笔写错的地方，常是小方块|I need an eraser.|我需要一块橡皮。
crayon|蜡笔|🖍️|粗粗的彩色笔，常用来涂色|Use a red crayon.|用一支红蜡笔。
pencilCase|铅笔盒|👝|可以把笔和尺子收进去的小盒子|Open your pencil case.|打开你的铅笔盒。|pencil case
notebook|笔记本|📓|翻开空白页，能写下今天学到的知识|I write in my notebook.|我在笔记本上写字。
scissors|剪刀|✂️|有两个指环和两片刀刃，用来剪纸|These are my scissors.|这是我的剪刀。
read|阅读|📖|用眼睛看书，理解书里的内容|I read a story.|我读一个故事。
write|写字|✍️|握住笔，把字写在纸上|Write your name.|写下你的名字。
open|打开|🔓|把合上的书或门打开|Open the door.|把门打开。
close|合上，关闭|🔒|把打开的书或门合起来|Close the book.|把书合上。
point|指向|👉|伸出食指指给别人看|Point to the desk.|指向书桌。
look|看|👀|主动把目光转向某个地方|Look at the sky.|看看天空。
taste|品尝|👅|用舌头分辨酸甜咸等味道|Taste the soup.|尝尝汤。
think|思考|🤔|先动脑筋想一想再回答|Let me think.|让我想想。
noodles|面条|🍜|一根根长长的，常盛在汤碗里|I like noodles.|我喜欢面条。
soup|汤|🥣|用勺子舀着喝的一碗热食|The soup is hot.|汤很热。
chicken|鸡肉|🍗|图里是一只可以吃的鸡腿|I eat chicken with rice.|我吃鸡肉配米饭。
potato|土豆|🥔|埋在土里，外皮棕黄，可以做薯泥|I have a potato.|我有一个土豆。
tomato|西红柿|🍅|圆圆红红的，头顶有绿色小叶子|Cut the tomato.|切开西红柿。
vegetables|蔬菜|🥬|青菜、胡萝卜和西红柿都属于这类食物|We eat vegetables.|我们吃蔬菜。
hungry|饿的|😋|肚子空了，想吃东西|I am hungry.|我饿了。
thirsty|渴的|🥵|嘴巴有点干，想喝水|I am thirsty.|我渴了。
sandwich|三明治|🥪|两片面包中间夹着馅|I make a sandwich.|我做一个三明治。
iceCream|冰淇淋|🍦|冰凉的甜点，常装在蛋筒里|I like ice cream.|我喜欢冰淇淋。|ice cream
train|火车|🚂|一节节车厢连在一起，沿铁轨行驶|My train is long.|我的火车很长。
plane|飞机|✈️|有机翼，能在天上飞行|My plane can fly.|我的飞机会飞。
boat|小船|⛵|漂在水面上，有的带风帆|The boat is on the water.|小船在水面上。
robot|机器人|🤖|能按指令做动作的机器伙伴|My robot can walk.|我的机器人会走路。
teddy|泰迪熊|🧸|可以抱在怀里的毛绒小熊玩具|I hug my teddy bear.|我抱抱我的泰迪熊。|teddy bear
bike|自行车|🚲|两个车轮，用脚踩踏板前进|I ride my bike.|我骑自行车。
reuse|再次使用|♻️|旧东西换个用法，再用一次|We reuse the box.|我们再利用这个盒子。
make|制作|🛠️|动手把材料变成新东西|I make a toy.|我做一个玩具。
give|送给|🎁|把手里的东西递给别人|I give you a book.|我送你一本书。
old|旧的|👟🩹|用过很长时间的东西，看看鞋子上的补丁|These shoes are old.|这双鞋旧了。
new|新的|✨|刚做好的或刚买来的东西|I have a new toy.|我有一个新玩具。
home|家|🏠|放学后回去和家人生活的地方|I go home.|我回家。
room|房间|🛋️|房子里由墙分隔出来的一间空间|This is my room.|这是我的房间。
kitchen|厨房|🍳|洗菜、做饭的房间|Dad is in the kitchen.|爸爸在厨房。
bathroom|浴室|🛁|可以洗澡的房间|The bathroom is here.|浴室在这里。
sofa|沙发|🛋️|软软的长座位，可以一起坐|Sit on the sofa.|坐在沙发上。
lamp|台灯|💡|天黑时打开它照亮书桌|Turn on the lamp.|打开台灯。
clock|钟|🕰️|看长针和短针就能知道时间|Look at the clock.|看看那个钟。
hair|头发|💇|长在头顶，可以梳也可以剪|My hair is long.|我的头发很长。
knee|膝盖|🦵|腿中间可以弯曲的关节|Touch your knee.|摸摸膝盖。
feet|双脚|👣|foot 的复数，想想地上的两只脚印|Stamp your feet.|跺跺脚。
teeth|牙齿|🦷|长在嘴巴里，咬食物用的白色小帮手|Brush your teeth.|刷刷牙。
body|身体|🧍|从头到脚的整体|Move your body.|动动身体。
walk|走路|🚶|双脚轮流迈步，速度比跑步慢|We walk to school.|我们走路去学校。
ride|骑|🚴|跨在自行车座上，双脚踩动踏板|I can ride a bike.|我会骑自行车。
skate|滑冰|⛸️|穿上冰鞋在冰面滑行|I like to skate.|我喜欢滑冰。
football|足球|⚽|主要用脚踢进球门的球|We play football.|我们踢足球。
basketball|篮球|🏀|用手拍球，还能投进篮筐|I play basketball.|我打篮球。
music|音乐|🎵|可以用耳朵听到的节奏和旋律|I like music.|我喜欢音乐。
paint|用颜料画|🖌️|用刷子蘸颜料涂画|I paint a flower.|我画了一朵花。
computer|电脑|💻|有屏幕和键盘，可以用来学习|This is my computer.|这是我的电脑。
keyboard|键盘|⌨️|有一排排按键，用它输入字母|I use a keyboard.|我用键盘。
mouse|鼠标|🖱️|用手移动它来控制屏幕上的小箭头|Click the mouse.|点击鼠标。
key|按键|🔑|按下键盘上的一个小格，就能输入内容|Press a key.|按一个键。
password|密码|🔐|只有自己知道的一串字符，像一把小锁|Keep your password safe.|保管好你的密码。
letter|字母|🔤|英语中组成单词的符号，例如 A|This is a letter.|这是一个字母。
number|数字|🔢|用来表示多少或顺序的符号|Pick a number.|选一个数字。
star|星形|⭐|有五个尖角，像天空的星星|Draw a star.|画一颗星。
heart|心形|❤️|上面两个圆弧，下面一个尖角|Draw a heart.|画一颗心。
diamond|菱形|🔷|四条边一样长，图中有两个较尖的角|I see a diamond.|我看见一个菱形。
evening|傍晚|🌆|太阳快落山时，白天即将结束|Good evening!|晚上好！
sleep|睡觉|😴|闭上眼睛安静地休息，常常做梦|I sleep at night.|我晚上睡觉。
dress|穿衣服|👕|起床后把衣服穿好|I get dressed.|我穿好衣服。|get dressed
comb|梳头|🪮|用梳子把头发整理好|I comb my hair.|我梳头。|comb my hair
play|玩耍|🛝|和伙伴一起做游戏|We play together.|我们一起玩。
eat|吃|🍽️|把食物放进嘴里嚼一嚼|I eat an apple.|我吃苹果。
drink|喝|🥤|用杯子或吸管把水送进嘴里|I drink water.|我喝水。
homework|家庭作业|📝|放学后要完成的学习任务|I do my homework.|我做家庭作业。
swimClass|游泳课|🏊|到游泳池里学习游泳|I have a swimming lesson.|我上游泳课。|swimming lesson
blackboard|黑板|⬛|教室前面可以用粉笔写字的大板子|Look at the blackboard.|看黑板。
bin|垃圾桶|🗑️|用来收集废纸和垃圾的容器|Put it in the bin.|把它放进垃圾桶。
floor|地板|🟫|房间里脚踩着的平面|Sweep the floor.|扫地。
broom|扫帚|🧹|有长柄和一排刷毛，可以扫地|Get the broom.|拿来扫帚。
washHands|洗手|🧼|吃饭前用清水和肥皂搓洗双手|I wash my hands.|我洗手。|wash my hands
quiet|安静的|🤫|把声音放轻，食指放在嘴边|Be quiet, please.|请安静。
wait|等待|⏳|先等一等，到自己时再行动|Wait for me.|等等我。
lineUp|排队|🧑‍🤝‍🧑|按先后顺序站好，一个接一个|We line up here.|我们在这里排队。|line up
excuse|打扰一下|🙋|开口问路或想借过时，先说这句|Excuse me, may I pass?|打扰一下，我能过去吗？|excuse me
safe|安全的|🛡️|像盾牌保护着你一样，远离危险|Stay safe.|注意安全。
yes|是的|✅|表示同意、肯定的回答|Yes, I can.|是的，我会。
no|不|❌|表示不同意或否定的回答|No, I can’t.|不，我不会。
where|在哪里|📍|问地点时用这个词，回答时可以指出位置|Where is my bag?|我的书包在哪里？
from|来自|🛫|说明从哪里出发或来自哪里|I am from China.|我来自中国。
who|谁|👤❓|询问人是谁，可以回答名字或身份|Who is that?|那是谁？
today|今天|📆|正在度过的这一天，昨天之后、明天之前|Today is a sunny day.|今天是晴天。
after|在……之后|⏭️|事情有先后，排在后面就用它|We play after school.|我们放学后玩。
about|大约|🔢❓|说一个接近的数量，不必正好这么多|I see about ten birds.|我看见大约十只鸟。
he|他|👦👉|说到一个男孩或一位男士时可以用这个词代替名字|He is my friend.|他是我的朋友。
she|她|👧👉|说到一个女孩或一位女士时可以用这个词代替名字|She is my friend.|她是我的朋友。
english|英语|🔤|我们正在练习的语言，字母从 A 到 Z|I speak English.|我说英语。|English
very|非常|‼️|放在形容词前，表示程度很深|I am very happy.|我非常开心。
mr|先生|🎩|称呼男士时放在姓氏前|Hello, Mr Green!|格林先生好！|Mr
has|有|🤲|说一个人或一只小动物拥有什么时用它|Pip has a ball.|皮皮有一个球。
fat|胖的|🐡|形容动物圆鼓鼓的样子|The cat is fat.|这只猫胖乎乎的。
right|正确的|✅|回答与事实相符时可以这样说|You are right.|你说得对。
her|她的|👧🎒|说明物品属于一个女孩或一位女士|This is her bag.|这是她的书包。
hi|嗨|👋|见到同伴时轻松简短的招呼|Hi, Coco!|嗨，可可！
i|我|🙋|说自己时用它，写出来总是大写|I like cats.|我喜欢猫。|I
my|我的|🙋🎒|放在物品前，告诉别人这是谁的东西|This is my pencil.|这是我的铅笔。
your|你的|🫵🎒|说对方的东西时放在物品前|Here is your pen.|给你钢笔。
what|什么|❓|想知道东西是什么或对方叫什么名字时用它提问|What is this?|这是什么？
have|有|🤲|说自己拥有一样东西，在 I 后面用它|I have a kite.|我有一只风筝。
day|一天|🌞🌙|从早到晚，再到第二天的这段时间|What a sunny day!|多么晴朗的一天呀！
ms|女士|👩‍🏫|称呼女士时放在姓氏前|Hello, Ms Li!|李女士，你好！|Ms
meet|见面|🤝|两个人碰面、互相认识|Nice to meet you.|很高兴认识你。
you|你|🫵|表示正在和自己说话的对方|How are you?|你好吗？
let|让|🤲💬|让人做某事，邀请伙伴一起行动时常用 let’s|Let me try.|让我试一试。
glue|胶水|🧴📄|薄薄涂上一层，可以把两张纸粘在一起|I need some glue.|我需要一些胶水。
juiceBox|盒装果汁|🧃|在小盒子上插一根吸管就可以喝|Here is a juice box.|这是一盒果汁。|juice box
year|年|🗓️|十二个月合起来就是这么长的一段时间|A year has twelve months.|一年有十二个月。
ageOld|……岁的|🎂🔢|问年龄时把这个词放在 how 后面|How old are you?|你几岁了？|old
cut|切开|🔪|把食物分开时做的动作，切蛋糕请大人帮忙|Dad can cut it.|爸爸可以把它切开。
piece|一块|🍰|从整体分下来的一小份|Just one piece, please.|请给我一块就好。
price|价格|🏷️|商品标签上写着要花多少钱|What’s the price?|价格是多少？
yuan|元|💴|人民币的计价单位，说金额时放在数字后面|It’s six yuan.|六元钱。
pay|付钱|💳|买东西时把钱交给店员的动作|We pay at the counter.|我们在柜台付款。
sir|先生|🤵|和男士当面说话时可以用这个礼貌称呼|Thank you, sir.|谢谢您，先生。
madam|女士|👩‍💼|和女士当面说话时可以用这个礼貌称呼|Good morning, madam.|早上好，女士。
cute|可爱的|🥰|让人看见就喜欢，忍不住想抱一抱|The kitten is cute.|小猫很可爱。
in|在里面|📥|放进盒子里，四周都被盒子围住|The ball is in the box.|球在盒子里。
on|在上面|🔝|物品放在另一个物体的表面上|My pen is on the desk.|我的钢笔在桌面上。
under|在下面|⬇️|低头往桌子底下看，这个词表示下方|The bag is under the chair.|书包在椅子下面。
towel|毛巾|🧖|洗完脸用柔软的布把水擦干|This towel is soft.|这条毛巾很软。
toothbrush|牙刷|🪥|有小刷毛，挤上牙膏清洁牙齿|I use my toothbrush.|我用自己的牙刷。
soap|肥皂|🧼|加水搓一搓就能起泡泡，用来清洁双手|I wash with soap.|我用肥皂洗手。
combTool|梳子|🪮|有一排细齿，能把乱发梳整齐|Where is my comb?|我的梳子在哪里？|comb
kind|友善的|💗|愿意关心别人，看到别人有困难会伸出援手|Be kind to others.|要友善待人。
morningHi|早上好|🌅|早晨第一次见面时说的问候语|Good morning, Pip!|皮皮，早上好！|good morning
afternoonHi|下午好|🌇|过了中午，下午见面时说的问候语|Good afternoon, Coco!|可可，下午好！|good afternoon
eveningHi|晚上好|🌃|天黑后刚见面时说的问候语|Good evening, Mum!|妈妈，晚上好！|good evening
cheek|脸颊|😊|笑起来时，嘴角两边鼓鼓的地方|Touch your cheek.|摸摸你的脸颊。
chin|下巴|🙂|嘴巴下面，脸的最下端|Lift your chin.|抬起下巴。
eyebrow|眉毛|🤨|眼睛上方像小弯月的一排毛|Raise one eyebrow.|挑起一边眉毛。
tongue|舌头|👅|藏在嘴里，能尝出酸甜的部位|Stick out your tongue.|伸出你的舌头。
corn|玉米|🌽|金黄色的颗粒在棒子上排成一行行|I like corn.|我喜欢吃玉米。
cucumber|黄瓜|🥒|长长的，绿皮，切成片吃起来脆脆的|Cut the cucumber into slices.|把黄瓜切成片。
pumpkin|南瓜|🎃|橙色的大瓜，表面有一道道沟|This pumpkin is big.|这个南瓜很大。
peas|豌豆|🫛|打开豆荚，里面是一排绿色的小圆豆|I eat peas with rice.|我吃豌豆配米饭。
pillow|枕头|🛏️|睡觉时垫在头下，软软的|My pillow is soft.|我的枕头软软的。
blanket|毯子|🧶|天冷时盖在身上，帮你保暖|Here is a warm blanket.|这里有一条暖和的毯子。
mirror|镜子|🪞|对着它笑一笑，能看见自己的笑脸|I see myself in the mirror.|我在镜子里看到自己。
rug|小地毯|🟫|铺在地板上，脚踩上去软软的|The rug is on the floor.|小地毯铺在地板上。
zebra|斑马|🦓|长得像马，身上有黑白相间的条纹|The zebra has stripes.|斑马身上有条纹。
frog|青蛙|🐸|后腿长，能跳进水里，叫起来呱呱响|A frog can jump.|青蛙会跳。
snake|蛇|🐍|身体细长，没有脚也会在地上爬|The snake is long.|这条蛇很长。
penguin|企鹅|🐧|黑背白肚皮的鸟，不会飞却很会游泳|The penguin can swim.|企鹅会游泳。
blocks|积木|🧱|一块块叠起来，能搭成小房子|I can build with blocks.|我会用积木搭东西。
yoYo|悠悠球|🪀|系着绳子，放下去又能转回手里|My yo-yo goes up and down.|我的悠悠球上下转动。|yo-yo
drum|鼓|🥁|用小鼓槌敲一敲，发出咚咚声|I can play the drum.|我会打鼓。
puzzle|拼图|🧩|把形状能对上的小片拼成一幅图|Let's do a puzzle.|我们一起玩拼图吧。
watermelon|西瓜|🍉|外皮有绿条纹，切开常见红瓤和黑籽|I like watermelon.|我喜欢吃西瓜。
strawberry|草莓|🍓|红红的果子戴着绿帽，表面有许多小点|This strawberry is sweet.|这颗草莓很甜。
pineapple|菠萝|🍍|头顶尖尖的绿叶，金黄色的外皮像格子|A pineapple has spiky leaves.|菠萝的叶子尖尖的。
cherry|樱桃|🍒|小小的圆果子，顶端连着一根细长的果梗|I see a red cherry.|我看到一颗红樱桃。
rectangle|长方形|▭|像一扇横放的门，两条长边和两条短边围在一起|Draw a rectangle.|画一个长方形。
oval|椭圆形|⬭|像一个被拉长的圆，没有尖角|I can draw an oval.|我会画椭圆形。
line|线|╱|让笔尖从一头划到另一头，留下长长的一道|Draw a straight line.|画一条直线。
dot|点|•|用笔尖在纸上轻轻点一下，留下小圆点|Make a dot.|点一个点。
shirt|衬衫|👔|穿在上身，有衣领和一排纽扣|I put on my shirt.|我穿上衬衫。
shoes|鞋子|👟|出门时穿在脚上，鞋底保护脚掌，两只是一双|These are my shoes.|这是我的鞋子。
socks|袜子|🧦|先把它们套在脚上，再穿鞋，一双有两只|My socks are yellow.|我的袜子是黄色的。
hat|帽子|👒|戴在头上，有帽檐的还能遮阳|Put on your hat.|戴上你的帽子。
`.trim().split('\n')) {
  const [id, zh, symbol, clue, sentence, translation, en = id] = row.split('|');
  if (extraCards[id] || !translation) throw new Error('请检查补充词卡 ' + id);
  extraCards[id] = { id, en, zh, symbol, clue, sentence, translation };
}
