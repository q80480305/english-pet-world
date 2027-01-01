// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { petSpecies } from '../../assets/manifest.js';
import { createBehavior, duration } from './behavior.js';
import { bitePose, propPose, toyLook } from './contact.js';
import { boneCount, poseRig } from './rig.js';
import { createRenderer, loadMesh, readMesh } from './render.js';

const sample = () => .35;
const trick = { puppy: 'bow', cat: 'washPaw', rabbit: 'listen', hamster: 'rub', turtle: 'peek', bird: 'flutter' };
function model(species) {
  const bytes = readFileSync('public/assets/pets/motion/' + species + '.bin');
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length);
}

describe.each(petSpecies)('%s companion', species => {
  it('tilts to listen, nods twice and waves without leaving the lesson card', () => {
    for (const action of ['curious', 'nod', 'wave']) {
      const behave = createBehavior(species, false, sample);
      const frames = Array.from({ length: 101 }, (_, i) => {
        const elapsed = duration[action] * (i / 100);
        return behave(elapsed, { action, elapsed });
      });
      expect(frames.every(p => p.x === 0 && p.jump === 0)).toBe(true);
      expect(frames[50].activity).toBe(action);
      expect(frames.at(-1).activity).toBe('idle');
      if (action === 'curious') expect(frames[50].tilt).toBeGreaterThan(.2);
      if (action === 'nod') {
        expect(frames[26].pitch).toBeGreaterThan(frames[46].pitch + .3);
        expect(frames[63].pitch).toBeGreaterThan(frames[46].pitch + .2);
      }
      if (action === 'wave') {
        expect(Math.max(...frames.map(p => species === 'bird' ? p.flap : p.reach))).toBeGreaterThan(.9);
      }
    }
  });

  it('looks around, blinks, travels in both directions and does its own trick', () => {
    const behave = createBehavior(species, true, sample);
    const frames = Array.from({ length: 700 }, (_, i) => behave(i/30));
    const moves = new Set(frames.map(p => p.activity));
    expect([...moves]).toEqual(expect.arrayContaining(['look', 'walk', trick[species]]));
    expect(frames.some(p => p.blink === 1)).toBe(true);
    expect(frames.some(p => p.x < -.2)).toBe(true);
    expect(frames.some(p => p.x > .2)).toBe(true);
    expect(Math.max(...frames.map(p => Math.abs(p.x)))).toBeLessThan(.8);
    expect(frames.some(p => p.jump > .12)).toBe(['bird', 'rabbit'].includes(species));
  });

  it('interrupts walking, catches at the contact point and returns to idle', () => {
    const move = createBehavior(species, true, sample);
    move(.3);
    move(4);
    const walk = move(4.4);
    expect(walk.activity).toBe('walk');
    const frames = Array.from({ length: 87 }, (_, i) => {
      const elapsed = duration.play * (i / 86);
      return move(4.4 + elapsed, { action: 'play', elapsed });
    });
    const p = frames[43];
    const rig = poseRig(species, p);
    const ball = propPose('play', 'ball', [350, 360], rig, .86);
    expect(p.x).toBe(walk.x);
    expect(p.jump > 0).toBe(species !== 'turtle');
    expect(ball.x).toBeCloseTo(rig.catch[0], 8);
    expect(ball.y).toBeCloseTo(rig.catch[1], 8);
    expect(ball.opacity).toBe(1);
    expect(frames.at(-1).activity).toBe('idle');
    expect(move(6.8).activity).toBe(trick[species]);
  });

  it('opens its mouth on all three bites, including the faster hamster chew', () => {
    const feed = createBehavior(species, false, sample);
    for (let i = 0; i < 3; i++) {
      const elapsed = .8 + .36*i;
      const p = feed(elapsed, { action: 'feed', elapsed });
      const { mouth } = poseRig(species, p);
      const bite = bitePose(i, mouth, elapsed);
      expect(p.mouth).toBeCloseTo(1);
      expect(bite.x).toBeCloseTo(mouth[0]);
      expect(bite.y).toBeCloseTo(mouth[1]);
      expect(bite.opacity).toBeCloseTo(0);
      const closed = elapsed + (species === 'hamster' ? .09 : .18);
      expect(feed(closed, { action: 'feed', elapsed: closed }).mouth).toBeCloseTo(0);
    }
  });

  it('keeps the head, mouth and feet attached through all care poses', () => {
    const act = createBehavior(species, false, sample);
    let t = 0;
    for (const [action, length] of Object.entries(duration)) {
      for (let i=0; i<=20; i++) {
        const elapsed = length*i/20;
        const p = act(t+=.05, { action, elapsed });
        const r = poseRig(species, p);
        expect(r.bones).toHaveLength(boneCount);
        expect(r.bones.every(b => b.length === 12 && b.every(Number.isFinite))).toBe(true);
        expect([...r.ground, ...r.mouth, ...r.catch, r.brim.x, r.brim.y].every(x => x > -30 && x < 275)).toBe(true);
        expect(p.x).toBe(0);
      }
    }
    const sleeping = act(t+1, { action: 'sleep', elapsed: 20 });
    expect(sleeping).toMatchObject({ activity: 'sleep', blink: 1, sleep: 1 });
    expect(sleeping.tail).toBeCloseTo(0, 8);
    expect(act(t+1.1, { action: 'groom', elapsed: .7 }).blink).toBe(1);
  });

  it('renders distinct, unclipped poses from the actual mesh without WebGL', () => {
    const canvas = { width: 128, height: 128, getContext: type => type === '2d' ? ctx : null };
    const ctx = {
      canvas,
      createImageData: (width,height) => ({ width, data: new Uint8ClampedArray(width*height*4) }),
      putImageData: ({ data }) => { canvas.pixels = data.slice(); },
    };
    const renderer = createRenderer(canvas, readMesh(model(species)));
    const move = createBehavior(species, false, sample);
    expect(renderer.mode).toBe('canvas');
    function draw(action, elapsed) {
      renderer.draw(poseRig(species, move(elapsed, { action, elapsed })));
      const pixels = canvas.pixels;
      let filled = 0, cropped = 0;
      for (let i=3; i<pixels.length; i+=4) {
        if (!pixels[i]) continue;
        const n = i >> 2;
        if (n < 128 || n >= 127*128 || n%128 === 0 || n%128 === 127) cropped++;
        filled++;
      }
      expect(filled).toBeGreaterThan(900);
      expect(cropped).toBe(0);
      return pixels;
    }
    const rest = draw('idle', 0);
    for (const [action, t] of [['feed', .8], ['play', .86], ['dress', 1], ['groom', 1.63], ['sleep', 2]]) {
      const pixels = draw(action,t);
      let change = 0;
      for (let i=0; i<rest.length; i+=4) if (Math.abs(rest[i]-pixels[i]) > 12) change++;
      expect(change, action).toBeGreaterThan(150);
    }
    renderer.dispose();
  });
});

it('follows a drag and lands a hat on the dipping forehead', () => {
  const behave = createBehavior('puppy', false, sample);
  expect(behave(.1, {}, { x: -1, y: .7, dragging: true }).gazeX).toBeLessThan(0);
  expect(behave(.2, {}, { x: 1, y: .7, dragging: true }).gazeX).toBeGreaterThan(0);
  const head = poseRig('puppy', behave(2, { action: 'dress', elapsed: .54 }));
  const hat = propPose('dress','hat-blue',[128,400],head,.54,132);
  expect(hat.opacity).toBe(0);
  expect(hat.angle).toBe(head.brim.angle);
  expect(Math.hypot(hat.x-head.brim.x,hat.y-head.brim.y)).toBeCloseTo(Math.hypot(10,100)*132/352);
});

it.each([[450, 198], [25, 63], [109, 523]])('tracks the full flight from (%i, %i) and catches it at 20 fps', (sx, sy) => {
  const play = createBehavior('puppy', false, sample);
  let target, previous = 0, catches = 0;
  for (let frame = 0; frame <= 34; frame++) {
    const t = frame/20;
    const pose = play(t, { action: 'play', elapsed: t, direction: sx < 128 ? -1 : 1 }, target);
    const rig = poseRig('puppy', pose);
    const toy = propPose('play', 'plane', [sx, sy], rig, t);
    const dx = toy.x - rig.catch[0], dy = toy.y - rig.catch[1];
    if (Math.hypot(dx, dy) < .001) catches++;
    expect(Math.abs(toy.angle - previous)).toBeLessThan(60);
    if (t === 1.25) {
      if (sy > 500) expect(pose.gazeY).toBeGreaterThan(0);
      else expect(Math.sign(pose.gazeX)).toBe(Math.sign(dx));
    }
    previous = toy.angle;
    target = toyLook(rig, toy);
  }
  expect(catches).toBeGreaterThanOrEqual(2);
});

it('rejects truncated data, out-of-bounds joints and invalid triangles', () => {
  const buf = model('cat');
  expect(() => readMesh(buf.slice(0,4))).toThrow('mesh');
  expect(() => readMesh(buf.slice(0,-1))).toThrow('mesh');
  const mesh = readMesh(buf);
  mesh.vertices[12] = boneCount;
  expect(() => readMesh(buf)).toThrow('joint');
  mesh.indices[0] = mesh.count;
  expect(() => readMesh(buf)).toThrow('triangle');
});

it('shares requests between scenes and can recover from a missing model after a short delay', async () => {
  vi.useFakeTimers();
  const fetchMesh = vi.fn()
    .mockResolvedValueOnce({ ok: false, status: 404 })
    .mockResolvedValue({ ok: true, arrayBuffer: async () => model('cat') });
  vi.stubGlobal('fetch', fetchMesh);
  try {
    const url = '/assets/pets/motion/cat.bin';
    const first = loadMesh(url);
    expect(loadMesh(url)).toBe(first);
    await expect(first).rejects.toThrow('404');
    vi.advanceTimersByTime(5000);
    expect(loadMesh(url)).toBe(first);
    expect(fetchMesh).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(25_000);
    const recovered = loadMesh(url);
    expect((await recovered).count).toBeGreaterThan(0);
    vi.advanceTimersByTime(60_000);
    expect(loadMesh(url)).toBe(recovered);
    expect(fetchMesh).toHaveBeenCalledTimes(2);
  } finally {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  }
});
