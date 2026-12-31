// Keep IDs stable. Ownership is shared, outfits are saved on each pet.
function product(id, name, zh, category, price, art = id) {
  return { id, name, zh, category, price, assetKey: '/assets/shop/' + art + '.svg' };
}

export const PET_COSMETICS = [
  { id: 'hat-blue', name: 'Blue hat', zh: '蓝色帽子', category: 'dress', price: 20, assetKey: 'blue-hat' },
  { id: 'hat-red', name: 'Red hat', zh: '红色帽子', category: 'dress', price: 20, assetKey: 'red-hat' },
  product('hat-frog', 'Frog hat', '青蛙帽', 'dress', 24, 'frog'),
  product('hat-berry', 'Berry hat', '草莓帽', 'dress', 28, 'berry'),
  product('hat-sun', 'Sun hat', '花朵遮阳帽', 'dress', 32, 'sunhat'),
  product('hat-wizard', 'Wizard hat', '星星魔法帽', 'dress', 50, 'wizard'),
  product('hat-crown', 'Crown', '宝石皇冠', 'dress', 60, 'crown'),
];

export const CARE_CATEGORIES = {
  bowl: { label: '食盆', careId: 'hunger', use: '去喂食' },
  toy: { label: '玩具', careId: 'play', use: '去玩耍' },
  dress: { label: '装扮', careId: 'dressUp', use: '去试戴' },
  clean: { label: '清洁', careId: 'cleanliness', use: '去梳理' },
  room: { label: '小床', careId: 'energy', use: '去休息' },
};

export const SHOP_ITEMS = [
  PET_COSMETICS[0],
  product('bowl-star', 'Star bowl', '星星食盆', 'bowl', 6),
  product('disc', 'Flying disc', '飞盘', 'toy', 10),
  product('brush-heart', 'Heart brush', '爱心梳', 'clean', 8),
  product('bed-cloud', 'Cloud bed', '云朵小床', 'room', 45),
  ...PET_COSMETICS.slice(1),
  product('bowl-leaf', 'Leaf bowl', '嫩芽食盆', 'bowl', 10),
  product('bowl-blossom', 'Flower bowl', '花朵食盆', 'bowl', 12),
  product('plane', 'Paper plane', '纸飞机', 'toy', 12),
  product('ring', 'Pink ring', '粉色飞环', 'toy', 15),
  product('ball-rainbow', 'Rainbow ball', '彩虹球', 'toy', 25),
  product('rocket', 'Rocket', '小火箭', 'toy', 30),
  product('brush-sun', 'Star brush', '星星梳', 'clean', 10),
  product('brush-wave', 'Wave brush', '海浪梳', 'clean', 12),
  product('bed-flower', 'Flower bed', '花瓣小床', 'room', 36),
  product('bed-leaf', 'Leaf bed', '树叶小床', 'room', 40),
  product('bed-moon', 'Moon bed', '月亮小床', 'room', 55),
  ...[
    ['turtle', 'Turtle', '乌龟', 100], ['rabbit', 'Rabbit', '兔子', 100], ['bird', 'Bird', '小鸟', 120],
    ['puppy', 'Puppy', '小狗', 100], ['cat', 'Cat', '小猫', 100], ['hamster', 'Hamster', '仓鼠', 100],
  ].map(([id, name, zh, price]) => ({ id, name, zh: zh + '伙伴', category: 'pet', price, petSpecies: id })),
];

export function ownsProduct(item, inventory, pets) {
  return item.category === 'pet' ? pets.some(pet => pet.species === item.petSpecies) : inventory.includes(item.id);
}

export function careProducts(careId, inventory) {
  return SHOP_ITEMS.filter(item => CARE_CATEGORIES[item.category]?.careId === careId && inventory.includes(item.id));
}

export function carePrompt(item, tool) {
  if (item.action === 'play' && tool?.category === 'toy' && tool.id !== 'ball-rainbow') {
    return 'Catch the ' + tool.name.toLowerCase() + '!';
  }
  return item.actionPrompt;
}
