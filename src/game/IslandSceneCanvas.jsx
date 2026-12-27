import { useEffect, useRef } from 'react';

const WORLD_WIDTH = 1600;
const WORLD_HEIGHT = 980;
const speciesNames = { puppy: '小狗', cat: '小猫', rabbit: '兔子', hamster: '仓鼠', turtle: '乌龟', bird: '小鸟' };
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function paintIsland(scene, Phaser) {
  const sky = scene.add.graphics().setDepth(-100);
  sky.fillGradientStyle(0x42aceb, 0x70c9f2, 0xffeab9, 0xffdf93, 1);
  sky.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  const glow = scene.add.graphics().setDepth(-90);
  for (let radius = 180; radius > 0; radius -= 12) {
    glow.fillStyle(0xfff4b5, 0.02 + (180 - radius) / 2300);
    glow.fillCircle(1230, 148, radius);
  }
  const sun = scene.add.graphics().setDepth(-88);
  sun.fillStyle(0xfff4b3, 1).fillCircle(1230, 148, 61);
  sun.lineStyle(5, 0xfff8d2, 0.7).strokeCircle(1230, 148, 68);

  const clouds = scene.add.container(0, 0).setDepth(-80);
  [[180, 167, 1], [1038, 232, 0.72], [1413, 359, 0.56]].forEach(([x, y, scale]) => {
    const cloud = scene.add.graphics();
    cloud.fillStyle(0xffffff, 0.88);
    cloud.fillCircle(0, 16 * scale, 38 * scale);
    cloud.fillCircle(38 * scale, -3 * scale, 43 * scale);
    cloud.fillCircle(80 * scale, 15 * scale, 34 * scale);
    cloud.fillRoundedRect(-34 * scale, 10 * scale, 152 * scale, 41 * scale, 22 * scale);
    clouds.add(cloud.setPosition(x, y));
    if (!reducedMotion()) scene.tweens.add({ targets: cloud, x: x + 10, duration: 6200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  });

  const sea = scene.add.graphics().setDepth(-65);
  sea.fillGradientStyle(0x55c7e3, 0x49bfe0, 0x1589bb, 0x218fc2, 1).fillRect(0, 449, 1600, 240);
  sea.fillStyle(0x9de5df, 0.48).fillEllipse(790, 531, 1690, 152);
  sea.lineStyle(4, 0xd2fcf1, 0.78).strokeEllipse(790, 531, 1680, 150);
  for (let index = 0; index < 18; index += 1) {
    const x = 55 + ((index * 193) % 1480);
    const y = 482 + ((index * 71) % 132);
    sea.lineStyle(index % 4 === 0 ? 3 : 2, index % 3 ? 0xe8ffff : 0x2c9fc4, 0.58);
    sea.lineBetween(x, y, x + 40 + (index % 5) * 9, y - 4);
  }

  const hills = scene.add.graphics().setDepth(-48);
  hills.fillGradientStyle(0x94db6b, 0x97df6b, 0x399b47, 0x4eaa48, 1);
  hills.fillEllipse(774, 634, 1760, 286);
  hills.fillStyle(0x72c955, 0.95).fillEllipse(408, 622, 680, 204).fillEllipse(1173, 625, 730, 209);
  hills.fillStyle(0x42a444, 0.8).fillEllipse(780, 678, 1660, 184);

  const shore = scene.add.graphics().setDepth(-35);
  shore.fillStyle(0x80583f, 1).fillPoints([
    new Phaser.Math.Vector2(0, 825), new Phaser.Math.Vector2(193, 786), new Phaser.Math.Vector2(389, 816),
    new Phaser.Math.Vector2(609, 788), new Phaser.Math.Vector2(802, 817), new Phaser.Math.Vector2(1019, 781),
    new Phaser.Math.Vector2(1234, 812), new Phaser.Math.Vector2(1432, 783), new Phaser.Math.Vector2(1600, 817),
    new Phaser.Math.Vector2(1600, 980), new Phaser.Math.Vector2(0, 980),
  ], true, true);
  shore.fillGradientStyle(0xa8e071, 0x98d85d, 0x48a943, 0x389740, 1).fillPoints([
    new Phaser.Math.Vector2(0, 622), new Phaser.Math.Vector2(190, 577), new Phaser.Math.Vector2(380, 607),
    new Phaser.Math.Vector2(565, 584), new Phaser.Math.Vector2(770, 611), new Phaser.Math.Vector2(973, 575),
    new Phaser.Math.Vector2(1170, 603), new Phaser.Math.Vector2(1380, 574), new Phaser.Math.Vector2(1600, 614),
    new Phaser.Math.Vector2(1600, 815), new Phaser.Math.Vector2(1432, 782), new Phaser.Math.Vector2(1235, 809),
    new Phaser.Math.Vector2(1017, 781), new Phaser.Math.Vector2(802, 816), new Phaser.Math.Vector2(612, 788),
    new Phaser.Math.Vector2(389, 813), new Phaser.Math.Vector2(194, 784), new Phaser.Math.Vector2(0, 816),
  ], true, true);
  shore.lineStyle(8, 0xc5f185, 0.7).lineBetween(0, 626, 1600, 616);

  const path = scene.add.graphics().setDepth(-18);
  path.fillStyle(0xf2d38e, 0.96).fillPoints([
    new Phaser.Math.Vector2(667, 980), new Phaser.Math.Vector2(822, 980), new Phaser.Math.Vector2(781, 876),
    new Phaser.Math.Vector2(858, 794), new Phaser.Math.Vector2(879, 724), new Phaser.Math.Vector2(842, 654),
    new Phaser.Math.Vector2(765, 615), new Phaser.Math.Vector2(720, 632), new Phaser.Math.Vector2(750, 681),
    new Phaser.Math.Vector2(797, 725), new Phaser.Math.Vector2(790, 763), new Phaser.Math.Vector2(712, 810),
    new Phaser.Math.Vector2(681, 867),
  ], true, true);
  path.fillStyle(0xfff0ba, 0.68).fillEllipse(729, 681, 66, 19).fillEllipse(824, 790, 46, 15).fillEllipse(705, 891, 72, 22);

  const shadow = scene.add.graphics().setDepth(-2);
  shadow.fillStyle(0x234d35, 0.2).fillEllipse(657, 657, 383, 96);
  shadow.fillStyle(0xffd589, 0.4).fillEllipse(640, 662, 310, 40);

  const props = scene.add.container(0, 0).setDepth(5);
  const cottage = scene.add.graphics();
  cottage.fillStyle(0x8d4e35, 1).fillRoundedRect(505, 414, 320, 239, 18);
  cottage.fillGradientStyle(0xfff1c6, 0xffe9b4, 0xf5ca78, 0xf1bd6b, 1).fillRoundedRect(516, 423, 298, 217, 12);
  cottage.fillStyle(0xfef8dc, 0.92).fillRoundedRect(531, 438, 266, 197, 8);
  for (const x of [551, 704]) {
    cottage.fillGradientStyle(0x8dd8e8, 0x64bfdc, 0x52adcc, 0x67c4dd, 1).fillRoundedRect(x, 466, 48, 50, 7);
    cottage.fillStyle(0xfff5d4, 1).fillRect(x + 21, 466, 7, 50).fillRect(x, 487, 48, 7);
  }
  cottage.fillStyle(0xa96642, 1).fillRoundedRect(603, 529, 71, 112, 13);
  cottage.fillStyle(0xffeaa7, 1).fillCircle(657, 589, 4);
  cottage.fillStyle(0xd2d580, 0.72).fillRect(529, 626, 273, 9);
  props.add(cottage);

  const roof = scene.add.graphics();
  roof.fillStyle(0x894a35, 1).fillPoints([new Phaser.Math.Vector2(480, 430), new Phaser.Math.Vector2(640, 275), new Phaser.Math.Vector2(843, 430)], true, true);
  roof.fillGradientStyle(0xff9560, 0xf88053, 0xd64b3a, 0xc84036, 1).fillPoints([
    new Phaser.Math.Vector2(504, 415), new Phaser.Math.Vector2(641, 296), new Phaser.Math.Vector2(819, 415),
  ], true, true);
  roof.fillStyle(0xffb17b, 0.85).fillPoints([
    new Phaser.Math.Vector2(510, 411), new Phaser.Math.Vector2(640, 300), new Phaser.Math.Vector2(640, 335), new Phaser.Math.Vector2(539, 417),
  ], true, true);
  roof.fillStyle(0xffe9aa, 1).fillRoundedRect(584, 357, 61, 37, 5);
  roof.fillStyle(0xf6d187, 1).fillRoundedRect(590, 363, 49, 26, 3);
  props.add(roof);

  const foliage = scene.add.graphics();
  const bush = (x, y, scale) => {
    foliage.fillStyle(0x367c3e, 0.92).fillEllipse(x, y + 25 * scale, 171 * scale, 69 * scale);
    foliage.fillGradientStyle(0xa6e96a, 0x79d152, 0x56b248, 0x368d43, 1);
    foliage.fillCircle(x - 41 * scale, y, 43 * scale).fillCircle(x + 5 * scale, y - 15 * scale, 54 * scale).fillCircle(x + 51 * scale, y + 5 * scale, 40 * scale);
    foliage.fillStyle(0xd5f68c, 0.7).fillCircle(x - 4 * scale, y - 27 * scale, 15 * scale);
  };
  bush(376, 503, 1.04); bush(923, 527, 0.82); bush(1086, 512, 1.1);
  const flowerBeds = [[100,717,0xf16fa7],[138,700,0xffdd54],[179,719,0xa57ae5],[211,700,0xef7980],[1322,730,0xf47bab],[1375,711,0xffdd56],[1424,731,0x9b78e5],[1471,708,0xf37983],[419,586,0xffdd50],[451,592,0xf07f9c],[1006,595,0x9c7ce7],[1035,589,0xf6cf52]];
  for (const [x, y, color] of flowerBeds) {
    foliage.fillStyle(0x3b8349, 1).fillRoundedRect(x - 2, y + 2, 5, 32, 2);
    foliage.fillStyle(color, 1).fillCircle(x, y, 10).fillCircle(x - 7, y + 2, 6).fillCircle(x + 7, y + 2, 6);
    foliage.fillStyle(0xfff3ad, 1).fillCircle(x, y + 2, 3);
  }
  props.add(foliage);

  const fence = scene.add.graphics();
  fence.lineStyle(13, 0xb57a43, 1).lineBetween(262, 566, 402, 566).lineBetween(865, 562, 1038, 562);
  fence.lineStyle(9, 0xfff1ca, 1).lineBetween(262, 560, 402, 560).lineBetween(865, 556, 1038, 556);
  for (const x of [274, 310, 346, 382, 877, 914, 951, 988, 1024]) {
    fence.fillStyle(0xfff1ca, 1).fillRoundedRect(x - 7, 526, 14, 48, 7);
    fence.fillStyle(0xd4a05c, 1).fillCircle(x, 526, 7);
  }
  props.add(fence);

  const grass = scene.add.graphics().setDepth(15);
  for (let index = 0; index < 170; index += 1) {
    const x = (index * 97 + 31) % WORLD_WIDTH;
    const y = 626 + ((index * 61) % 98);
    if (x > 570 && x < 870 && y < 704) continue;
    grass.fillStyle(index % 4 === 0 ? 0xe0f27a : 0x6dc957, 0.35 + (index % 4) * 0.08).fillEllipse(x, y, 5 + (index % 3), 2 + (index % 2));
  }
}

function createIslandScene(Phaser) {
  return class IslandScene extends Phaser.Scene {
    constructor() { super('IslandScene'); }
    create() {
      paintIsland(this, Phaser);
      this.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this));
      this.layout(this.scale.gameSize);
    }
    layout(size) {
      const width = size?.width || this.scale.width;
      const height = size?.height || this.scale.height;
      this.cameras.main.setZoom(Math.max(width / WORLD_WIDTH, height / WORLD_HEIGHT)).centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);
    }
  };
}

export function IslandSceneCanvas({ species = 'puppy', state = 'idle', className = '', label }) {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    let game;
    let cancelled = false;
    import('phaser').then(({ default: Phaser }) => {
      if (cancelled || !host.isConnected) return;
      const IslandScene = createIslandScene(Phaser);
      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: host,
        transparent: true,
        antialias: true,
        pixelArt: false,
        render: { antialiasGL: false, roundPixels: false },
        scale: { mode: Phaser.Scale.RESIZE, width: Math.max(1, host.clientWidth), height: Math.max(1, host.clientHeight) },
        scene: [IslandScene],
      });
    }).catch(() => {});
    return () => {
      cancelled = true;
      game?.destroy(true);
    };
  }, []);

  const accessibleLabel = label || (speciesNames[species] || '宠物伙伴') + '在海岛乐园里';
  return <div ref={hostRef} className={'island-scene-canvas ' + className} role="img" aria-label={accessibleLabel} />;
}
