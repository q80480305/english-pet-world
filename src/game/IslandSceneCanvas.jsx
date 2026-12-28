import { useEffect, useRef } from 'react';

const WORLD_WIDTH = 1600;
const WORLD_HEIGHT = 980;
const speciesNames = { puppy: '小狗', cat: '小猫', rabbit: '兔子', hamster: '仓鼠', turtle: '小乌龟', bird: '小鸟' };
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// The illustrated backgrounds are optional. A generated room texture and the
// existing vector scene remain available when a background has not been added
// to the public bundle yet.
const BACKDROP_BY_VARIANT = {
  island: 'cove', home: 'cove', plaza: 'cove',
  room: 'room', 'care-play': 'room',
  'care-feed': 'kitchen', 'care-groom': 'bath',
  learn: 'classroom', reward: 'classroom',
  shop: 'market', wardrobe: 'closet',
};
const backdropName = (variant) => BACKDROP_BY_VARIANT[variant] || 'room';
const backdropUrl = (name) => `${import.meta.env.BASE_URL}assets/world/${name}.webp`;

function points(Phaser, values) {
  return values.map(([x, y]) => new Phaser.Math.Vector2(x, y));
}

function polygon(graphics, Phaser, values, fill, stroke, lineWidth = 0) {
  if (fill) graphics.fillStyle(fill, 1).fillPoints(points(Phaser, values), true, true);
  if (stroke) graphics.lineStyle(lineWidth, stroke, 1).strokePoints(points(Phaser, values), true, true);
}

function addSky(scene, Phaser) {
  const sky = scene.add.graphics().setDepth(-100);
  sky.fillGradientStyle(0x66bfee, 0x8bd8f6, 0xffefbf, 0xffd88d, 1).fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  const sunGlow = scene.add.graphics().setDepth(-92);
  for (let radius = 190; radius > 32; radius -= 14) {
    sunGlow.fillStyle(0xfff3ba, 0.02 + (190 - radius) / 2100).fillCircle(1235, 165, radius);
  }
  sunGlow.fillStyle(0xfff3b9, 1).fillCircle(1235, 165, 60);
  sunGlow.lineStyle(6, 0xfff8d4, 0.78).strokeCircle(1235, 165, 68);

  const clouds = scene.add.container(0, 0).setDepth(-85);
  [[190, 180, 1], [1010, 240, .75], [1430, 330, .55]].forEach(([x, y, scale]) => {
    const cloud = scene.add.graphics();
    cloud.fillStyle(0xffffff, .88);
    cloud.fillCircle(0, 15 * scale, 34 * scale).fillCircle(36 * scale, -4 * scale, 40 * scale).fillCircle(76 * scale, 14 * scale, 32 * scale);
    cloud.fillRoundedRect(-30 * scale, 9 * scale, 139 * scale, 38 * scale, 20 * scale);
    clouds.add(cloud.setPosition(x, y));
    if (!reducedMotion()) scene.tweens.add({ targets: cloud, x: x + 9, duration: 6200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  });
}

function addOcean(scene) {
  const water = scene.add.graphics().setDepth(-70);
  water.fillGradientStyle(0x48c4e2, 0x2faed7, 0x0f78ae, 0x1687bd, 1).fillRect(0, 405, WORLD_WIDTH, 575);
  water.fillStyle(0xb4f0e8, .28).fillEllipse(810, 622, 1450, 365);
  water.lineStyle(5, 0xd7fff0, .7).strokeEllipse(810, 620, 1450, 364);
  water.lineStyle(3, 0x97e8e3, .75).strokeEllipse(810, 630, 1305, 318);
  for (let i = 0; i < 34; i += 1) {
    const x = 30 + ((i * 137) % 1540);
    const y = 445 + ((i * 67) % 390);
    const length = 28 + (i % 5) * 12;
    water.lineStyle(i % 4 === 0 ? 4 : 2, i % 3 ? 0xcaf8ee : 0x1688b3, .5).lineBetween(x, y, x + length, y - 4);
  }
}

const islandRim = [[188, 530], [245, 467], [336, 421], [435, 389], [547, 371], [665, 379], [773, 356], [876, 368], [1001, 353], [1115, 377], [1230, 408], [1326, 466], [1397, 526], [1372, 595], [1294, 648], [1194, 688], [1069, 720], [941, 734], [807, 747], [674, 738], [554, 721], [436, 693], [329, 655], [247, 606]];

function addIslandBase(scene, Phaser) {
  const cliff = scene.add.graphics().setDepth(-42);
  cliff.fillStyle(0x64494b, 1).fillEllipse(800, 625, 1270, 438);
  const lower = islandRim.map(([x, y], index) => [x, y + 72 + (index % 3) * 8]);
  polygon(cliff, Phaser, [...islandRim, ...lower.slice().reverse()], 0x956044);
  cliff.lineStyle(8, 0xd59a59, .9).strokePoints(points(Phaser, islandRim), true, true);
  cliff.lineStyle(7, 0x6c9947, 1).strokePoints(points(Phaser, islandRim.map(([x, y]) => [x, y - 8])), true, true);

  const ground = scene.add.graphics().setDepth(-35);
  ground.fillGradientStyle(0xb2e66e, 0x8fd94f, 0x4ab64c, 0x378d49, 1).fillPoints(points(Phaser, islandRim), true, true);
  ground.lineStyle(3, 0xf3df9d, .72).strokePoints(points(Phaser, islandRim.map(([x, y]) => [x, y + 10])), true, true);
  ground.fillStyle(0xd8f69a, .35).fillEllipse(805, 494, 900, 215);
  ground.fillStyle(0x70c754, .55).fillEllipse(800, 586, 1120, 252);

  const path = scene.add.graphics().setDepth(-25);
  path.fillStyle(0xe9c887, 1).fillPoints(points(Phaser, [[786, 752], [925, 741], [876, 663], [895, 605], [991, 564], [1011, 531], [969, 510], [908, 543], [833, 581], [819, 630], [851, 681]]), true, true);
  path.fillStyle(0xffedc4, .82).fillPoints(points(Phaser, [[804, 736], [850, 737], [825, 682], [854, 625], [931, 567], [972, 543], [958, 534], [901, 565], [831, 606], [817, 647], [841, 690]]), true, true);
  for (const [x, y, rx] of [[847, 622, 20], [883, 592, 17], [919, 568, 15], [950, 548, 13], [841, 679, 24], [864, 716, 28]]) {
    path.fillStyle(0xd6b575, .6).fillEllipse(x, y, rx, 7);
  }
}

function drawTree(graphics, x, y, scale = 1) {
  graphics.fillStyle(0x315b3d, .2).fillEllipse(x + 8 * scale, y + 30 * scale, 118 * scale, 28 * scale);
  graphics.fillStyle(0x8d563d, 1).fillRoundedRect(x - 11 * scale, y - 2 * scale, 22 * scale, 67 * scale, 7 * scale);
  graphics.fillStyle(0xb97647, 1).fillRoundedRect(x - 7 * scale, y + 1 * scale, 8 * scale, 55 * scale, 4 * scale);
  graphics.fillGradientStyle(0x8edc58, 0x69c449, 0x347e42, 0x2b7041, 1);
  graphics.fillCircle(x - 31 * scale, y - 26 * scale, 40 * scale).fillCircle(x + 14 * scale, y - 46 * scale, 49 * scale).fillCircle(x + 50 * scale, y - 16 * scale, 39 * scale);
  graphics.fillStyle(0xb0ee67, .92).fillCircle(x - 7 * scale, y - 65 * scale, 15 * scale).fillCircle(x - 41 * scale, y - 40 * scale, 10 * scale);
  graphics.lineStyle(2 * scale, 0x3f9747, .55).lineBetween(x - 7 * scale, y - 35 * scale, x + 9 * scale, y - 17 * scale);
  graphics.lineStyle(2 * scale, 0x3f9747, .55).lineBetween(x + 24 * scale, y - 45 * scale, x + 36 * scale, y - 27 * scale);
}

function drawFlower(graphics, x, y, color, scale = 1) {
  graphics.fillStyle(0x397c43, 1).fillRoundedRect(x - 2 * scale, y + 4 * scale, 4 * scale, 21 * scale, 2 * scale);
  graphics.fillStyle(color, 1);
  for (let petal = 0; petal < 5; petal += 1) {
    const angle = (Math.PI * 2 * petal) / 5;
    graphics.fillCircle(x + Math.cos(angle) * 7 * scale, y + Math.sin(angle) * 7 * scale, 5 * scale);
  }
  graphics.fillStyle(0xfff1a5, 1).fillCircle(x, y, 3 * scale);
}

function drawFountain(graphics, x, y) {
  graphics.fillStyle(0x315841, .22).fillEllipse(x, y + 52, 126, 25);
  graphics.fillGradientStyle(0xfff0be, 0xf5cf78, 0xc78944, 0xb9763e, 1).fillEllipse(x, y + 29, 120, 35);
  graphics.fillStyle(0x72dcf1, 1).fillEllipse(x, y + 20, 108, 29);
  graphics.lineStyle(5, 0xffffff, .75).strokeEllipse(x, y + 20, 108, 29);
  graphics.fillStyle(0x79d9ef, 1).fillRoundedRect(x - 12, y - 16, 24, 38, 9);
  graphics.fillStyle(0xa8eeff, .92).fillEllipse(x, y - 15, 45, 17);
  graphics.fillStyle(0xe6fbff, .9).fillEllipse(x, y - 25, 10, 22);
  graphics.fillStyle(0x7ce7ff, .72).fillCircle(x - 26, y + 2, 5).fillCircle(x + 30, y + 9, 4);
}

function drawCottage(graphics, Phaser) {
  graphics.fillStyle(0x2e6241, .22).fillEllipse(627, 525, 270, 58);
  polygon(graphics, Phaser, [[510, 390], [646, 439], [646, 568], [510, 514]], 0x9a573f, 0x7c4939, 5);
  polygon(graphics, Phaser, [[646, 439], [759, 386], [759, 515], [646, 568]], 0xefd39a, 0x996342, 5);
  polygon(graphics, Phaser, [[486, 393], [603, 300], [674, 337], [552, 435]], 0xef7950, 0x9f5038, 7);
  polygon(graphics, Phaser, [[552, 435], [674, 337], [797, 381], [675, 477]], 0xc94d43, 0x9f5038, 7);
  polygon(graphics, Phaser, [[500, 391], [603, 315], [650, 343], [550, 416]], 0xffa26b);
  for (let row = 0; row < 3; row += 1) {
    const y = 344 + row * 18;
    graphics.lineStyle(3, 0xb7473b, .72).lineBetween(585 - row * 17, y + 2, 662 + row * 38, y + 34);
  }
  graphics.fillStyle(0xffe7a0, 1).fillRoundedRect(689, 448, 37, 48, 8);
  graphics.fillStyle(0x55b8d3, 1).fillRoundedRect(546, 451, 40, 43, 6);
  graphics.fillStyle(0xeafaff, 1).fillRect(563, 451, 6, 43).fillRect(546, 470, 40, 5);
  graphics.fillStyle(0x55b8d3, 1).fillRoundedRect(605, 472, 28, 35, 5);
  graphics.fillStyle(0xeafaff, 1).fillRect(617, 472, 4, 35).fillRect(605, 487, 28, 4);
  graphics.fillStyle(0x956044, 1).fillRoundedRect(672, 497, 42, 72, 8);
  graphics.fillStyle(0xffe8a7, 1).fillCircle(705, 532, 3);
  graphics.fillStyle(0xf3c557, 1).fillRoundedRect(600, 351, 36, 24, 4);
  graphics.lineStyle(3, 0xfff3c9, 1).strokeRoundedRect(600, 351, 36, 24, 4);
}

function drawWindmill(graphics, Phaser, x, y) {
  graphics.fillStyle(0x795345, .18).fillEllipse(x, y + 68, 100, 22);
  polygon(graphics, Phaser, [[x - 26, y - 20], [x + 25, y - 20], [x + 17, y + 65], [x - 17, y + 65]], 0xffe8b3, 0xa86f49, 4);
  polygon(graphics, Phaser, [[x - 26, y - 20], [x, y - 39], [x + 25, y - 20]], 0xd75542, 0x964e39, 4);
  graphics.fillStyle(0x70cee5, 1).fillRoundedRect(x - 12, y + 7, 24, 26, 6);
  graphics.lineStyle(4, 0x9d583f, 1);
  const hubX = x;
  const hubY = y - 39;
  graphics.lineBetween(hubX, hubY, hubX - 58, hubY - 18).lineBetween(hubX, hubY, hubX + 54, hubY - 29).lineBetween(hubX, hubY, hubX + 17, hubY + 54).lineBetween(hubX, hubY, hubX - 14, hubY - 57);
  graphics.fillStyle(0xffdd70, 1).fillCircle(hubX, hubY, 8);
}

function drawLighthouse(graphics, Phaser, x, y) {
  graphics.fillStyle(0x315841, .2).fillEllipse(x, y + 77, 90, 21);
  polygon(graphics, Phaser, [[x - 23, y - 5], [x + 23, y - 5], [x + 16, y + 73], [x - 16, y + 73]], 0xfff0c4, 0xa86545, 4);
  graphics.fillStyle(0xe75f4b, 1).fillRect(x - 22, y + 11, 44, 15).fillRect(x - 19, y + 42, 38, 13);
  graphics.fillStyle(0x63c7de, 1).fillRoundedRect(x - 10, y + 21, 20, 18, 6);
  polygon(graphics, Phaser, [[x - 33, y - 5], [x, y - 37], [x + 33, y - 5]], 0xcf4d42, 0x9e453b, 4);
  graphics.fillStyle(0xfff1b1, 1).fillRoundedRect(x - 19, y - 20, 38, 16, 5);
  graphics.lineStyle(3, 0xfff9dc, .9).strokeRoundedRect(x - 19, y - 20, 38, 16, 5);
}

function drawDock(graphics, Phaser) {
  graphics.fillStyle(0x2d6580, .18).fillEllipse(1300, 606, 300, 44);
  polygon(graphics, Phaser, [[1260, 510], [1326, 531], [1480, 589], [1456, 629], [1302, 568], [1243, 543]], 0xb97b49, 0x845332, 5);
  for (const offset of [0, 1, 2, 3, 4]) {
    graphics.lineStyle(4, offset % 2 ? 0x8d5c3a : 0xe8b569, .9).lineBetween(1280 + offset * 34, 521 + offset * 14, 1263 + offset * 34, 557 + offset * 14);
  }
  for (const [x, y] of [[1251, 516], [1301, 533], [1448, 588], [1424, 624]]) {
    graphics.fillStyle(0x86563a, 1).fillRoundedRect(x - 7, y - 8, 14, 50, 5);
    graphics.fillStyle(0xffdf9d, 1).fillCircle(x, y - 8, 8);
  }
}

function addChildCompanion(scene) {
  const child = scene.add.graphics().setDepth(-2);
  const x = 664;
  const foot = 710;
  child.fillStyle(0x345c3f, .25).fillEllipse(x + 1, foot + 4, 126, 23);
  child.fillGradientStyle(0x478ccc, 0x3177bd, 0x255390, 0x264f89, 1);
  child.fillRoundedRect(x - 47, foot - 95, 34, 82, 14);
  child.fillRoundedRect(x + 13, foot - 95, 34, 82, 14);
  child.fillStyle(0x583f37, 1).fillRoundedRect(x - 53, foot - 22, 44, 20, 9).fillRoundedRect(x + 9, foot - 22, 44, 20, 9);
  child.fillStyle(0xffd8a2, 1).fillRoundedRect(x - 54, foot - 145, 108, 91, 30);
  child.lineStyle(5, 0x855943, 1).strokeRoundedRect(x - 54, foot - 145, 108, 91, 30);
  child.fillGradientStyle(0xffe477, 0xffcb4c, 0xf29e36, 0xd47a30, 1);
  child.fillRoundedRect(x - 69, foot - 238, 138, 135, 43);
  child.lineStyle(5, 0xa46237, 1).strokeRoundedRect(x - 69, foot - 238, 138, 135, 43);
  child.fillStyle(0xffd7a2, 1).fillCircle(x, foot - 267, 56);
  child.lineStyle(5, 0xa46237, 1).strokeCircle(x, foot - 267, 56);
  child.fillStyle(0x744635, 1).fillEllipse(x, foot - 303, 61, 34);
  child.fillCircle(x - 43, foot - 282, 25).fillCircle(x + 42, foot - 286, 22);
  child.fillStyle(0xffd7a2, 1).fillEllipse(x - 35, foot - 265, 18, 25).fillEllipse(x + 35, foot - 265, 18, 25);
  child.fillStyle(0x38505b, 1).fillEllipse(x - 20, foot - 268, 7, 11).fillEllipse(x + 20, foot - 268, 7, 11);
  child.fillStyle(0xffffff, .9).fillCircle(x - 22, foot - 272, 2.4).fillCircle(x + 18, foot - 272, 2.4);
  child.lineStyle(4, 0x9a4e4b, 1).beginPath().arc(x, foot - 252, 12, .25, Math.PI - .25, false).strokePath();
  child.fillStyle(0xf58b83, .58).fillEllipse(x - 37, foot - 251, 15, 8).fillEllipse(x + 37, foot - 251, 15, 8);
  child.fillStyle(0xffe9a6, 1).fillRoundedRect(x - 13, foot - 207, 26, 31, 8);
  child.fillStyle(0x81d3df, .85).fillRoundedRect(x - 11, foot - 136, 22, 52, 9);
}

function addGarden(scene, Phaser) {
  const garden = scene.add.graphics().setDepth(-10);
  drawTree(garden, 369, 485, 1.08);
  drawTree(garden, 1101, 468, .96);
  drawTree(garden, 1274, 500, .7);
  drawTree(garden, 282, 542, .65);
  for (const [x, y, color, scale] of [[321, 578, 0xff718f, .95], [376, 590, 0xffd34f, 1], [432, 563, 0xc282f5, .8], [1009, 594, 0xff708b, 1], [1062, 578, 0xffdf55, .9], [1144, 592, 0x9f79ee, .85], [1198, 568, 0xff8a6c, .72], [700, 611, 0xffcf47, .65], [735, 618, 0xff7ba4, .7], [1230, 621, 0xffe15a, .75]]) drawFlower(garden, x, y, color, scale);

  garden.fillStyle(0xb47c47, 1).fillRect(434, 488, 215, 9).fillRect(434, 521, 220, 10);
  garden.fillStyle(0xfff0ca, 1);
  for (const x of [442, 478, 514, 550, 586, 622, 646]) garden.fillRoundedRect(x, 469, 11, 70, 5);
  garden.fillStyle(0xd3a258, 1);
  for (const x of [442, 478, 514, 550, 586, 622, 646]) garden.fillCircle(x + 5, 469, 6);

  drawCottage(garden, Phaser);
  drawWindmill(garden, Phaser, 912, 365);
  drawLighthouse(garden, Phaser, 1210, 430);
  drawFountain(garden, 829, 499);
  drawDock(garden, Phaser);
  addChildCompanion(scene);

  const grasses = scene.add.graphics().setDepth(-6);
  for (let i = 0; i < 200; i += 1) {
    const x = 246 + ((i * 89) % 1100);
    const y = 504 + ((i * 47) % 184);
    if ((x > 495 && x < 790 && y < 574) || (x > 789 && x < 968 && y < 602)) continue;
    grasses.fillStyle(i % 5 === 0 ? 0xe5f77e : 0x2d9651, .24 + (i % 4) * .08).fillEllipse(x, y, 4 + (i % 3), 2 + (i % 2));
  }
}

function addRoom(scene, Phaser, variant) {
  const background = scene.add.graphics().setDepth(-100);
  const careMode = variant.startsWith('care-') ? variant.slice(5) : null;
  const wallColors = variant === 'wardrobe' || careMode === 'groom' ? [0xc1eaf7, 0x92d7e8, 0x5aafcf] : [0xffe8b7, 0xf9d495, 0xe9ab69];
  background.fillGradientStyle(wallColors[0], wallColors[0], wallColors[1], wallColors[1], 1).fillRect(0, 0, WORLD_WIDTH, 650);
  background.fillGradientStyle(0xf2d290, 0xe6b966, 0xc78648, 0xad663e, 1).fillRect(0, 648, WORLD_WIDTH, 332);
  for (let y = 680; y < 980; y += 54) {
    background.lineStyle(3, 0x98603d, .35).lineBetween(0, y, WORLD_WIDTH, y);
    background.lineStyle(1, 0xffe1a3, .35).lineBetween(0, y + 4, WORLD_WIDTH, y + 4);
  }
  for (let x = 0; x < WORLD_WIDTH; x += 210) background.lineStyle(2, 0x996345, .3).lineBetween(x + 60, 648, x + 60, 980);

  const decor = scene.add.graphics().setDepth(-40);
  decor.fillStyle(0x98623f, .2).fillRoundedRect(64, 80, 330, 242, 28);
  decor.fillStyle(0xa56843, 1).fillRoundedRect(72, 76, 320, 240, 25);
  decor.fillStyle(0x9de3f1, 1).fillRoundedRect(88, 92, 288, 208, 18);
  decor.fillGradientStyle(0x9fe1f4, 0x78cce7, 0x56aace, 0x82d4e7, 1).fillRoundedRect(88, 92, 288, 208, 18);
  decor.fillStyle(0xfff1c2, 1).fillRect(226, 92, 14, 208).fillRect(88, 190, 288, 14);
  decor.fillStyle(0xffe59c, 1).fillRoundedRect(1310, 92, 196, 118, 16);
  decor.lineStyle(8, 0xa76942, 1).strokeRoundedRect(1310, 92, 196, 118, 16);
  decor.fillStyle(0xfffae9, 1).fillRoundedRect(1340, 123, 133, 31, 8);
  decor.fillStyle(0xffca5d, 1).fillRoundedRect(1350, 173, 111, 14, 7);
  if (careMode === 'groom') {
    decor.fillStyle(0x3c8199, .2).fillEllipse(800, 806, 760, 88);
    decor.fillGradientStyle(0xffffff, 0xf4fbff, 0x9ddbe9, 0x69b9d1, 1).fillRoundedRect(438, 650, 724, 159, 56);
    decor.lineStyle(8, 0xffffff, .96).strokeRoundedRect(438, 650, 724, 159, 56);
    decor.fillStyle(0x78d8ee, 1).fillEllipse(800, 688, 660, 70);
    decor.lineStyle(5, 0xe6fbff, .9).strokeEllipse(800, 688, 660, 70);
    decor.fillStyle(0xffffff, .85).fillCircle(614, 665, 9).fillCircle(652, 646, 7).fillCircle(1058, 662, 10).fillCircle(1090, 642, 6);
    decor.fillStyle(0x8b5b3d, 1).fillRoundedRect(1150, 602, 18, 63, 6);
    decor.fillStyle(0x72d9e8, 1).fillRoundedRect(1129, 586, 59, 19, 9);
    decor.lineStyle(6, 0x8b5b3d, 1).lineBetween(1137, 602, 1137, 628);
  } else if (careMode === 'feed') {
    decor.fillStyle(0x3c8199, .2).fillEllipse(800, 791, 620, 95);
    decor.fillStyle(0xd8a45f, 1).fillRoundedRect(497, 682, 605, 104, 42);
    decor.lineStyle(6, 0xffe5ae, .92).strokeRoundedRect(497, 682, 605, 104, 42);
    decor.fillGradientStyle(0xffad75, 0xed7855, 0xc84e46, 0xa23e40, 1).fillEllipse(800, 734, 235, 100);
    decor.fillStyle(0xffdfa0, 1).fillEllipse(800, 723, 194, 62);
    decor.fillStyle(0xa86b3e, 1).fillCircle(746, 719, 12).fillCircle(790, 736, 14).fillCircle(827, 710, 11).fillCircle(864, 732, 13);
    decor.fillStyle(0x87d7ee, 1).fillEllipse(979, 725, 94, 42);
    decor.fillStyle(0xe9ffff, 1).fillEllipse(979, 715, 75, 25);
  } else if (careMode === 'play') {
    decor.fillStyle(0x3c8199, .2).fillEllipse(800, 792, 770, 122);
    decor.fillStyle(0x8fd772, 1).fillEllipse(800, 764, 735, 110);
    decor.lineStyle(6, 0xc8f39d, .9).strokeEllipse(800, 764, 735, 110);
    decor.fillStyle(0xff6c74, 1).fillCircle(785, 721, 54);
    decor.fillStyle(0xffd34f, 1).fillCircle(785, 721, 39);
    decor.fillStyle(0x5fcce6, 1).fillCircle(785, 721, 25);
    decor.fillStyle(0xffffff, .65).fillCircle(770, 708, 9);
    decor.fillStyle(0xe98bb1, 1).fillRoundedRect(974, 710, 70, 54, 14);
    decor.fillStyle(0x8bd5e5, 1).fillRoundedRect(1042, 724, 70, 40, 13);
  } else {
    decor.fillStyle(0x3c8199, .2).fillEllipse(800, 793, 770, 122);
    decor.fillStyle(0xe78ca6, 1).fillEllipse(800, 767, 735, 110);
    decor.fillStyle(0xffcad1, 1).fillEllipse(800, 757, 691, 83);
    decor.lineStyle(6, 0xffedf0, .9).strokeEllipse(800, 757, 691, 83);
  }

  if (variant === 'wardrobe') {
    decor.fillStyle(0x8e5e41, 1).fillRoundedRect(1104, 273, 275, 388, 20);
    decor.fillStyle(0xffefd3, 1).fillRoundedRect(1122, 291, 239, 350, 14);
    decor.fillStyle(0xa86844, 1).fillRoundedRect(1138, 308, 96, 314, 10);
    decor.fillStyle(0xf4d18a, 1).fillRoundedRect(1251, 308, 96, 314, 10);
    decor.lineStyle(9, 0x99603e, 1).lineBetween(1127, 423, 1358, 423).lineBetween(1127, 535, 1358, 535);
    decor.fillStyle(0x65b8d3, 1).fillCircle(1239, 457, 5).fillCircle(1240, 568, 5);
    drawFlower(decor, 129, 562, 0xff7c98, 1.1);
    drawFlower(decor, 179, 568, 0xffd65a, .9);
  } else {
    decor.fillStyle(0x8c593c, 1).fillRoundedRect(1132, 393, 291, 161, 20);
    decor.fillStyle(0xffe0a3, 1).fillRoundedRect(1148, 410, 260, 128, 12);
    decor.fillStyle(0x6b493e, 1).fillRoundedRect(1190, 450, 177, 52, 10);
    decor.fillStyle(0x8bd0df, 1).fillRoundedRect(1200, 456, 53, 39, 9);
    decor.fillStyle(0xffcf5c, 1).fillRoundedRect(1265, 456, 38, 39, 9);
    decor.fillStyle(0xef85a4, 1).fillRoundedRect(1313, 456, 43, 39, 9);
    decor.fillStyle(0x94613f, 1).fillRoundedRect(270, 593, 286, 155, 19);
    decor.fillStyle(0xf1c886, 1).fillRoundedRect(291, 611, 245, 128, 12);
    decor.fillStyle(0xfff0ca, 1).fillRoundedRect(342, 657, 147, 82, 10);
  }
  for (const [x, color] of [[587, 0x67d5e7], [1010, 0xffb04f]]) {
    decor.fillStyle(0x91603f, 1).fillRoundedRect(x, 397, 14, 235, 6);
    decor.fillStyle(color, 1).fillRoundedRect(x - 5, 391, 24, 25, 8);
    decor.fillStyle(0x9f6b43, 1).fillRoundedRect(x - 50, 454, 115, 11, 5);
    decor.fillStyle(0xe8b96e, 1).fillRoundedRect(x - 44, 465, 103, 53, 9);
    decor.fillStyle(0xffe5a7, 1).fillCircle(x - 26, 485, 9).fillCircle(x, 485, 9).fillCircle(x + 27, 485, 9);
  }
}

function addMarket(scene, Phaser) {
  addIslandBase(scene, Phaser);
  const market = scene.add.graphics().setDepth(-5);
  drawTree(market, 390, 465, .95);
  drawTree(market, 1210, 475, .8);
  drawDock(market, Phaser);
  drawFountain(market, 1118, 484);
  market.fillStyle(0x315841, .22).fillEllipse(785, 559, 430, 74);
  polygon(market, Phaser, [[576, 362], [791, 315], [1003, 365], [1004, 494], [790, 543], [575, 495]], 0xffe2a2, 0x97633d, 5);
  polygon(market, Phaser, [[550, 364], [791, 280], [1032, 364], [1014, 394], [790, 319], [569, 393]], 0xed6550, 0x9c493d, 6);
  for (let i = 0; i < 7; i += 1) {
    market.lineStyle(3, 0xffbd73, .7).lineBetween(600 + i * 61, 363 - i * 13, 618 + i * 58, 390 - i * 10);
  }
  for (let col = 0; col < 4; col += 1) {
    for (let row = 0; row < 2; row += 1) {
      const x = 630 + col * 81;
      const y = 417 + row * 61;
      const colors = [0xff6f78, 0x5ccce5, 0xffd34f, 0x9c7de7, 0x67ce83, 0xf49d56, 0xff95b6, 0x58b9d4];
      market.fillStyle(0xfff5de, 1).fillRoundedRect(x, y, 57, 42, 9);
      market.fillStyle(colors[col + row * 4], 1).fillCircle(x + 28, y + 21, 12);
      market.fillStyle(0xffffff, .55).fillCircle(x + 23, y + 16, 4);
    }
  }
  for (const [x, color] of [[602, 0xff6e84], [971, 0x66d5e7]]) {
    market.fillStyle(0x9d6844, 1).fillRect(x, 394, 11, 112);
    market.fillStyle(color, 1).fillCircle(x + 5, 389, 13);
  }
}

function roundedRect(ctx, x, y, width, height, radius, fill, stroke = null, lineWidth = 0) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke && lineWidth) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

function drawCanvasWindow(ctx, x, y, width, height) {
  ctx.save();
  ctx.shadowColor = 'rgba(48, 85, 93, .22)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 12;
  roundedRect(ctx, x, y, width, height, 18, '#b57955');
  ctx.shadowColor = 'transparent';
  roundedRect(ctx, x + 12, y + 12, width - 24, height - 24, 12, '#91d7eb');
  const glass = ctx.createLinearGradient(x, y, x + width, y + height);
  glass.addColorStop(0, 'rgba(244, 255, 239, .72)');
  glass.addColorStop(.5, 'rgba(127, 207, 231, .1)');
  glass.addColorStop(1, 'rgba(57, 143, 188, .4)');
  roundedRect(ctx, x + 13, y + 13, width - 26, height - 26, 10, glass);
  ctx.fillStyle = 'rgba(255, 248, 213, .88)';
  ctx.fillRect(x + width / 2 - 7, y + 12, 14, height - 24);
  ctx.fillRect(x + 12, y + height / 2 - 7, width - 24, 14);
  ctx.fillStyle = 'rgba(255, 255, 255, .34)';
  ctx.fillRect(x + 25, y + 21, 8, height - 42);
  ctx.restore();
}

function drawCanvasPlant(ctx, x, y, scale = 1, pot = '#e89c57') {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(42, 79, 65, .18)';
  ctx.beginPath(); ctx.ellipse(0, 9 * scale, 42 * scale, 11 * scale, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = pot;
  ctx.beginPath(); ctx.moveTo(-18 * scale, -28 * scale); ctx.lineTo(18 * scale, -28 * scale); ctx.lineTo(13 * scale, 8 * scale); ctx.lineTo(-13 * scale, 8 * scale); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4f9e5e';
  [[-19, -42, 20, 35], [3, -53, 22, 43], [22, -39, 18, 34], [-2, -27, 18, 29]].forEach(([dx, dy, rx, ry]) => {
    ctx.beginPath(); ctx.ellipse(dx * scale, dy * scale, rx * scale, ry * scale, dx < 0 ? -.4 : .4, 0, Math.PI * 2); ctx.fill();
  });
  ctx.fillStyle = '#98d965';
  ctx.beginPath(); ctx.ellipse(3 * scale, -50 * scale, 8 * scale, 22 * scale, .2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawCanvasShelf(ctx, x, y, width, height, accent) {
  ctx.save();
  ctx.shadowColor = 'rgba(55, 67, 61, .18)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 10;
  roundedRect(ctx, x, y, width, height, 16, '#a66a4b');
  ctx.shadowColor = 'transparent';
  roundedRect(ctx, x + 12, y + 12, width - 24, height - 24, 10, '#f5d69a');
  ctx.fillStyle = '#b67852';
  ctx.fillRect(x + 12, y + height * .46, width - 24, 10);
  ctx.fillRect(x + 12, y + height * .72, width - 24, 10);
  for (let i = 0; i < 5; i += 1) {
    const bx = x + 28 + (i % 3) * ((width - 54) / 3);
    const by = y + 25 + Math.floor(i / 3) * height * .25;
    roundedRect(ctx, bx, by, 28, 32 + (i % 2) * 8, 6, i % 2 ? accent : '#f6a75f');
    ctx.fillStyle = 'rgba(255, 246, 192, .68)'; ctx.fillRect(bx + 5, by + 6, 18, 5);
  }
  ctx.restore();
}

function drawRoomBackdropCanvas(scene, variant) {
  const name = backdropName(variant);
  const key = 'generated-' + name;
  if (scene.textures.exists(key)) return key;
  const texture = scene.textures.createCanvas(key, WORLD_WIDTH, WORLD_HEIGHT);
  if (!texture) return null;
  const ctx = texture.context;
  const wall = ctx.createLinearGradient(0, 0, 0, 650);
  const palette = {
    kitchen: ['#d8f3f3', '#9bd4d7', '#f7d49b'],
    bath: ['#d7f3f6', '#a6d9e4', '#d8edf0'],
    closet: ['#eadcf2', '#c8b8da', '#cf9b76'],
    classroom: ['#fff0c2', '#f4c77b', '#b57855'],
    market: ['#ffe4ae', '#f5bb76', '#b86d4e'],
    room: ['#ffe9bc', '#f5c887', '#bb754e'],
  }[name] || ['#ffe9bc', '#f5c887', '#bb754e'];
  wall.addColorStop(0, palette[0]); wall.addColorStop(.68, palette[1]); wall.addColorStop(1, palette[2]);
  ctx.fillStyle = wall; ctx.fillRect(0, 0, WORLD_WIDTH, 690);
  const glow = ctx.createRadialGradient(1150, 160, 20, 1150, 160, 500);
  glow.addColorStop(0, 'rgba(255, 249, 210, .8)'); glow.addColorStop(1, 'rgba(255, 249, 210, 0)');
  ctx.fillStyle = glow; ctx.fillRect(650, 0, 950, 620);
  ctx.fillStyle = '#d89b68'; ctx.fillRect(0, 656, WORLD_WIDTH, 18);
  const floor = ctx.createLinearGradient(0, 674, 0, WORLD_HEIGHT);
  floor.addColorStop(0, palette[2]); floor.addColorStop(1, '#835040');
  ctx.fillStyle = floor; ctx.fillRect(0, 674, WORLD_WIDTH, WORLD_HEIGHT - 674);
  ctx.strokeStyle = 'rgba(107, 67, 54, .28)'; ctx.lineWidth = 3;
  for (let y = 710; y < WORLD_HEIGHT; y += 54) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WORLD_WIDTH, y); ctx.stroke(); }
  for (let x = -300; x < WORLD_WIDTH + 300; x += 185) { ctx.beginPath(); ctx.moveTo(x, 674); ctx.lineTo(x + 120, WORLD_HEIGHT); ctx.stroke(); }
  drawCanvasWindow(ctx, 86, 85, 330, 230);
  ctx.fillStyle = 'rgba(255, 255, 255, .42)'; ctx.fillRect(104, 104, 120, 8); ctx.fillRect(250, 104, 78, 8);

  if (name === 'kitchen') {
    ctx.fillStyle = '#f5f0dd'; ctx.fillRect(500, 210, 760, 285);
    for (let x = 500; x < 1260; x += 58) for (let y = 210; y < 495; y += 48) { ctx.strokeStyle = 'rgba(112, 170, 174, .28)'; ctx.strokeRect(x, y, 58, 48); }
    roundedRect(ctx, 420, 492, 780, 170, 20, '#9d6047', '#7e4b3b', 5);
    roundedRect(ctx, 438, 507, 744, 65, 15, '#f3d28e');
    ctx.fillStyle = '#7ea9a6'; ctx.fillRect(454, 568, 710, 13);
    roundedRect(ctx, 790, 527, 190, 52, 20, '#81cbd0');
    ctx.fillStyle = '#d7f8f4'; ctx.beginPath(); ctx.ellipse(885, 553, 70, 15, 0, 0, Math.PI * 2); ctx.fill();
    for (const [x, color] of [[515, '#ef9d5e'], [680, '#f2c35c'], [1060, '#76bfc1']]) { roundedRect(ctx, x, 260, 82, 120, 10, color); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(x + 14, 278, 54, 8); }
    drawCanvasPlant(ctx, 1380, 570, 1.15, '#e7a261');
  } else if (name === 'bath') {
    ctx.fillStyle = '#ecfaf7'; ctx.fillRect(520, 85, 780, 560);
    for (let x = 520; x < 1300; x += 74) for (let y = 85; y < 645; y += 52) { ctx.strokeStyle = 'rgba(111, 182, 194, .32)'; ctx.strokeRect(x, y, 74, 52); }
    roundedRect(ctx, 575, 455, 520, 158, 72, '#f9ffff', '#75beca', 6);
    ctx.fillStyle = '#a9e2e7'; ctx.beginPath(); ctx.ellipse(835, 493, 190, 32, 0, 0, Math.PI * 2); ctx.fill();
    roundedRect(ctx, 1162, 184, 170, 225, 18, '#8c6048'); roundedRect(ctx, 1175, 197, 144, 199, 12, '#bce8eb');
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(1193, 216, 108, 12);
    ctx.strokeStyle = '#815642'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(1105, 205); ctx.lineTo(1105, 355); ctx.quadraticCurveTo(1105, 405, 1150, 405); ctx.stroke();
    drawCanvasPlant(ctx, 1400, 585, 1.2, '#6eaf88');
  } else if (name === 'closet') {
    drawCanvasShelf(ctx, 1010, 170, 380, 470, '#d38fa6');
    roundedRect(ctx, 480, 230, 390, 300, 16, '#8d5e4a'); roundedRect(ctx, 495, 246, 360, 268, 10, '#b6dae1');
    ctx.strokeStyle = '#8c6252'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(495, 380); ctx.lineTo(855, 380); ctx.stroke();
    for (const [x, y, color] of [[540, 288, '#f49e87'], [635, 278, '#75c7da'], [730, 290, '#f0c45f']]) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(x - 18, y + 24, 36, 78); }
    roundedRect(ctx, 122, 395, 220, 170, 12, '#c99366'); ctx.fillStyle = '#6e9676'; ctx.fillRect(144, 420, 174, 14); drawCanvasPlant(ctx, 1440, 590, 1.1, '#d6a165');
  } else if (name === 'classroom') {
    roundedRect(ctx, 490, 112, 720, 270, 18, '#8a5c49'); roundedRect(ctx, 514, 137, 672, 220, 10, '#4d8a78');
    ctx.strokeStyle = 'rgba(224, 246, 202, .35)'; ctx.lineWidth = 3; for (let y = 190; y < 330; y += 48) { ctx.beginPath(); ctx.moveTo(555, y); ctx.lineTo(1140, y); ctx.stroke(); }
    ctx.fillStyle = '#f3cf76'; ctx.font = 'bold 50px sans-serif'; ctx.fillText('HELLO', 595, 235); ctx.font = '34px sans-serif'; ctx.fillText('A  B  C', 610, 305);
    for (let i = 0; i < 4; i += 1) { roundedRect(ctx, 480 + i * 225, 520, 180, 86, 12, '#bb6f4b'); ctx.fillStyle = '#f2ce91'; ctx.fillRect(497 + i * 225, 529, 146, 12); ctx.fillStyle = '#8f5945'; ctx.fillRect(515 + i * 225, 606, 12, 98); ctx.fillRect(622 + i * 225, 606, 12, 98); }
    drawCanvasPlant(ctx, 1360, 570, 1, '#e5a15e');
  } else if (name === 'market') {
    ctx.fillStyle = '#fff0c8'; ctx.fillRect(480, 160, 780, 465);
    ctx.fillStyle = '#ee7959'; ctx.fillRect(480, 160, 780, 72);
    for (let x = 480; x < 1260; x += 65) { ctx.fillStyle = x % 130 ? '#ffd77c' : '#f58b65'; ctx.fillRect(x, 160, 33, 72); }
    drawCanvasShelf(ctx, 530, 280, 300, 280, '#e57b67'); drawCanvasShelf(ctx, 890, 280, 300, 280, '#73bfd1');
    roundedRect(ctx, 670, 604, 400, 110, 18, '#8b5944'); ctx.fillStyle = '#f5d78e'; ctx.fillRect(690, 620, 360, 16);
    drawCanvasPlant(ctx, 1370, 590, 1.15, '#e4a164');
  } else {
    roundedRect(ctx, 1070, 170, 320, 250, 20, '#a66a4b'); roundedRect(ctx, 1090, 190, 280, 210, 14, '#f5d69a');
    ctx.fillStyle = '#8ec8d8'; ctx.fillRect(1110, 210, 240, 85); ctx.fillStyle = '#dd8d62'; ctx.fillRect(1110, 315, 240, 15);
    roundedRect(ctx, 450, 590, 700, 126, 56, '#d68e72'); roundedRect(ctx, 470, 570, 660, 112, 56, '#f6c9b1');
    ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(550, 588, 500, 11); drawCanvasPlant(ctx, 1360, 575, 1.15, '#dd9f65');
  }
  texture.refresh();
  return key;
}

function paintBackdrop(scene, key, variant) {
  const texture = scene.textures.get(key);
  const source = texture?.getSourceImage?.();
  if (!source) return;
  const image = scene.add.image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, key).setDepth(-1000);
  const scale = Math.max(WORLD_WIDTH / source.width, WORLD_HEIGHT / source.height);
  image.setScale(scale);
  const glow = scene.add.graphics().setDepth(-995);
  if (variant === 'home' || variant === 'island' || variant === 'plaza') {
    glow.fillStyle(0xfff4bd, .07).fillEllipse(1160, 140, 560, 290);
    glow.fillStyle(0x55eced, .08).fillEllipse(850, 690, 1240, 170);
  } else {
    glow.fillStyle(0xfff3c4, .08).fillEllipse(1050, 200, 760, 360);
  }
  return image;
}

function paintWorld(scene, Phaser, variant) {
  addSky(scene, Phaser);
  if (variant === 'learn' || variant === 'care' || variant.startsWith('care-') || variant === 'wardrobe' || variant === 'room') {
    addRoom(scene, Phaser, variant);
    return;
  }
  addOcean(scene);
  if (variant === 'shop' || variant === 'collection' || variant === 'plaza') {
    addMarket(scene, Phaser);
    return;
  }
  addIslandBase(scene, Phaser);
  addGarden(scene, Phaser);
}

function createIslandScene(Phaser, variant) {
  return class IslandScene extends Phaser.Scene {
    constructor() { super('IslandScene'); }
    preload() {
      const name = backdropName(variant);
      // Cove is supplied as an illustrated 1920x1080 image. Rooms are
      // generated locally, so a missing optional webp never blocks startup.
      if (name === 'cove') {
        this.load.image('world-cove', backdropUrl(name));
      }
    }
    create() {
      const name = backdropName(variant);
      const externalKey = 'world-' + name;
      if (this.textures.exists(externalKey)) {
        paintBackdrop(this, externalKey, variant);
        // Keep a foreground companion over the supplied cove illustration.
        // The reference scene pairs the child with the pet, so the island
        // should still feel inhabited when the optional background is used.
        if (variant === 'home' || variant === 'plaza') addChildCompanion(this);
      }
      else if (name !== 'cove') {
        const generatedKey = drawRoomBackdropCanvas(this, variant);
        if (generatedKey) paintBackdrop(this, generatedKey, variant);
        else paintWorld(this, Phaser, variant);
      } else paintWorld(this, Phaser, variant);
      this.addAtmosphere(Phaser, variant);
      this.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this));
      this.layout(this.scale.gameSize);
    }
    addAtmosphere(Phaser, sceneVariant) {
      const ambient = this.add.graphics().setDepth(-900);
      const points = [];
      const isCove = sceneVariant === 'home' || sceneVariant === 'island' || sceneVariant === 'plaza';
      if (sceneVariant === 'home' || sceneVariant === 'island' || sceneVariant === 'plaza') {
        // Small foreground accents retain a living scene without covering the
        // supplied illustration. They are independent from the background.
        for (let i = 0; i < 18; i += 1) {
          const x = 780 + ((i * 83) % 700);
          const y = 440 + ((i * 37) % 210);
          points.push({ x, y, phase: i * .61 });
        }
      } else {
        for (let i = 0; i < 10; i += 1) points.push({ x: 150 + i * 142, y: 720 - (i % 3) * 18, phase: i * .47 });
      }
      this.events.on(Phaser.Scenes.Events.UPDATE, (time) => {
        if (reducedMotion()) return;
        const t = time / 1000;
        ambient.clear();
        points.forEach((point, index) => {
          const drift = Math.sin(t * .7 + point.phase) * 3;
          ambient.fillStyle(index % 3 ? 0xfff4c5 : 0xb9f3e4, index % 3 ? .18 : .22);
          ambient.fillEllipse(point.x + drift, point.y, index % 2 ? 22 : 14, 4);
        });
        if (isCove) {
          // Thin, low-contrast glints follow the painted water. The artwork
          // remains the dominant layer and these marks never sit over the UI.
          for (let i = 0; i < 16; i += 1) {
            const x = 765 + ((i * 53 + t * (7 + i % 3)) % 750);
            const y = 387 + ((i * 19) % 69);
            const wave = 2 + Math.sin(t * 1.3 + i) * 2;
            ambient.lineStyle(i % 4 === 0 ? 2 : 1, i % 3 ? 0xe5ffff : 0x97f2ef, .2 + (Math.sin(t + i) + 1) * .09);
            ambient.lineBetween(x, y, x + 15 + (i % 4) * 5, y + wave);
          }
          // Fountain droplets rise and settle around the existing water jets.
          for (let i = 0; i < 7; i += 1) {
            const cycle = (t * .72 + i / 7) % 1;
            const rise = Math.sin(cycle * Math.PI);
            const x = 1435 + Math.sin(t * 1.2 + i * 1.6) * (17 + i % 3 * 7);
            const y = 595 - rise * (170 + (i % 3) * 22);
            ambient.fillStyle(i % 2 ? 0xe6ffff : 0x9af2f4, .38 + rise * .38);
            ambient.fillEllipse(x, y, 3 + rise * 2, 6 + rise * 3);
          }
          // A few drifting petals add motion at the outer flower beds.
          for (let i = 0; i < 8; i += 1) {
            const travel = (t * (10 + i % 3 * 3) + i * 113) % 790;
            const x = 315 + travel;
            const y = 565 + ((i * 31) % 190) + Math.sin(t * 1.7 + i) * 11;
            ambient.fillStyle([0xffd46d, 0xff9bb3, 0xfff2be, 0xf2a0dd][i % 4], .7);
            ambient.fillEllipse(x, y, 4, 2.2);
          }
          // Gentle chimney wisps rise behind the house roof.
          for (let i = 0; i < 3; i += 1) {
            const travel = (t * 12 + i * 37) % 86;
            const x = 336 + Math.sin(t * .8 + i * 2) * (8 + travel * .08);
            const y = 161 - travel;
            ambient.fillStyle(0xffffff, Math.max(0, .2 - travel / 520));
            ambient.fillCircle(x, y, 4 + travel * .08);
          }
          // A small looping butterfly stays in the open garden edge.
          const bx = 1170 + Math.sin(t * .55) * 115;
          const by = 610 + Math.sin(t * .83) * 34;
          const wingBeat = .7 + Math.abs(Math.sin(t * 9)) * .5;
          ambient.fillStyle(0xff92a6, .84);
          ambient.fillEllipse(bx - 5, by - 2, 7 * wingBeat, 5);
          ambient.fillEllipse(bx + 5, by - 2, 7 * wingBeat, 5);
          ambient.fillStyle(0x805d47, .8).fillEllipse(bx, by, 2, 7);
        }
      });
    }
    layout(size) {
      const width = size?.width || this.scale.width;
      const height = size?.height || this.scale.height;
      const zoom = Math.max(width / WORLD_WIDTH, height / WORLD_HEIGHT);
      this.cameras.main.setZoom(zoom).centerOn(WORLD_WIDTH / 2, variant === 'learn' || variant === 'care' || variant.startsWith('care-') || variant === 'wardrobe' || variant === 'room' ? 490 : 540);
    }
  };
}

export function IslandSceneCanvas({ species = 'puppy', state = 'idle', className = '', label, variant = 'island' }) {
  const hostRef = useRef(null);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    let game;
    let cancelled = false;
    import('phaser').then(({ default: Phaser }) => {
      if (cancelled || !host.isConnected) return;
      const IslandScene = createIslandScene(Phaser, variant);
      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: host,
        transparent: true,
        antialias: true,
        pixelArt: false,
        render: { antialiasGL: true, roundPixels: false },
        scale: { mode: Phaser.Scale.RESIZE, width: Math.max(1, host.clientWidth), height: Math.max(1, host.clientHeight) },
        scene: [IslandScene],
      });
    }).catch(() => {});
    return () => {
      cancelled = true;
      game?.destroy(true);
    };
  }, [variant]);
  const accessibleLabel = label || (speciesNames[species] || '宠物伙伴') + '在海岛乐园里';
  const backdrop = backdropName(variant);
  const style = {
    backgroundImage: backdrop === 'cove' ? 'url("' + backdropUrl(backdrop) + '")' : 'none',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  };
  return <div ref={hostRef} className={'island-scene-canvas ' + className} style={style} role="img" aria-label={accessibleLabel} />;
}
