import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { PetPortrait } from '../PetPortrait.jsx';
import { createRenderer, loadMesh } from './render.js';
import { createBehavior } from './behavior.js';
import { poseRig } from './rig.js';
import { CareInteraction } from '../CareInteraction.jsx';
import { careActivities } from '../../content/demoCurriculum.js';

vi.mock('./render.js', () => ({ createRenderer: vi.fn(), loadMesh: vi.fn() }));

let host, root, preference, viewport, frame, renderer;
const pet = { species: 'cat', name: 'Cat', equippedCosmetics: ['hat-red'] };
async function show(motion, species = 'cat') {
  await act(async () => {
    root.render(<PetPortrait pet={{ ...pet, species }} motion={motion} />);
  });
}
function advance(ms) {
  expect(frame.size).toBe(1);
  const callback = frame.values().next().value;
  frame.clear();
  callback(ms);
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  preference = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal('matchMedia', () => preference);
  vi.stubGlobal('ResizeObserver', class {
    constructor(fn) { this.fn = fn; }
    observe() { this.fn(); }
    disconnect() {}
  });
  vi.stubGlobal('IntersectionObserver', class {
    constructor(fn) { viewport = visible => fn([{ isIntersecting: visible }]); }
    observe() {}
    disconnect() {}
  });
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(240);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(260);
  frame = new Map();
  let id = 0;
  vi.stubGlobal('requestAnimationFrame', callback => { frame.set(++id, callback); return id; });
  vi.stubGlobal('cancelAnimationFrame', key => frame.delete(key));
  renderer = { mode: 'webgl', draw: vi.fn(), dispose: vi.fn() };
  createRenderer.mockReturnValue(renderer);
  loadMesh.mockResolvedValue({});
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  expect(frame.size).toBe(0);
  host.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetAllMocks();
});

it('uses one clock for repeated interactions, follows the hat and pauses off screen', async () => {
  const onPose = vi.fn();
  await show({ scene: 'care', action: 'play', sequence: 1, onPose });
  const portrait = host.firstChild;
  const hat = host.querySelector('g[data-rest]');
  advance(100);
  expect(portrait.dataset.activity).toBe('play');
  const first = hat.getAttribute('transform');
  advance(200);
  expect(hat.getAttribute('transform')).not.toBe(first);
  viewport(false);
  expect(frame.size).toBe(0);
  viewport(true);
  advance(20000);
  expect(onPose.mock.lastCall[1]).toBeCloseTo(.1);
  await show({ scene: 'care', action: 'play', sequence: 2, onPose });
  advance(20100);
  expect(onPose.mock.lastCall[1]).toBe(0);
  expect(createRenderer).toHaveBeenCalledTimes(1);
  await show(undefined);
  expect(renderer.dispose).toHaveBeenCalledTimes(1);
  expect(portrait.dataset.renderer).toBeUndefined();
  expect(hat.getAttribute('transform')).toBe(hat.dataset.rest);
});

it('does not load a model under reduced motion and restores the still if motion is disabled', async () => {
  preference.matches = true;
  await show({ scene: 'home' });
  expect(loadMesh).not.toHaveBeenCalled();
  expect(frame.size).toBe(0);
  preference.matches = false;
  await act(async () => { preference.dispatchEvent(new Event('change')); });
  advance(100);
  expect(host.firstChild.dataset.renderer).toBe('webgl');
  preference.matches = true;
  preference.dispatchEvent(new Event('change'));
  expect(frame.size).toBe(0);
  expect(host.firstChild.dataset.renderer).toBeUndefined();
  expect(host.querySelector('img').alt).toBe('Cat');
});

it('discards late loads when switching species and handles losing the rendering context', async () => {
  let finish;
  loadMesh.mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
  await show({ scene: 'home' });
  await show({ scene: 'home' }, 'bird');
  await act(async () => finish({ obsolete: true }));
  advance(200);
  expect(createRenderer).toHaveBeenCalledTimes(1);
  expect(host.firstChild.dataset.species).toBe('bird');
  const canvas = host.querySelector('canvas');
  canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
  expect(host.firstChild.dataset.renderer).toBeUndefined();
  expect(frame.size).toBe(0);
  await act(async () => { canvas.dispatchEvent(new Event('webglcontextrestored')); });
  advance(300);
  expect(host.firstChild.dataset.renderer).toBe('webgl');
});

it('keeps the still and cosmetic visible when a model is unavailable', async () => {
  loadMesh.mockRejectedValueOnce(new Error('offline'));
  await show({ scene: 'home' });
  expect(frame.size).toBe(0);
  expect(host.firstChild.dataset.renderer).toBeUndefined();
  expect(host.querySelector('img').alt).toBe('Cat');
  expect(host.querySelector('[data-cosmetic-id]').dataset.cosmeticId).toBe('hat-red');
});

it('settles the paws from the current step when a stroke interrupts a walk', async () => {
  vi.spyOn(Math, 'random').mockReturnValue(.35);
  await show({ scene: 'home' }, 'hamster');
  const walk = createBehavior('hamster', true, () => .35);
  let before;
  for (let ms = 0; ms <= 4500; ms += 100) {
    advance(ms);
    before = walk(ms/1000);
  }
  expect(before.activity).toBe('walk');
  expect(before.step).toBeGreaterThan(2*Math.PI);
  await show({ scene: 'home', action: 'pet' }, 'hamster');
  advance(4600);
  advance(4680);
  const halfway = { ...before, stride: before.stride/2, facing: before.facing/2 };
  const foot = renderer.draw.mock.lastCall[0].bones[8];
  const expected = poseRig('hamster', halfway).bones[8];
  foot.forEach((v, i) => expect(v).toBeCloseTo(expected[i], 6));
});

it('hands a late-loading throw to the catching paw, then repeats without a second clock', async () => {
  let ready;
  loadMesh.mockReturnValueOnce(new Promise(resolve => { ready = resolve; }));
  vi.spyOn(performance, 'now').mockReturnValue(100);
  const item = careActivities.find(entry => entry.action === 'play');
  const onPlace = vi.fn();
  await act(async () => {
    root.render(<CareInteraction care={{ item }} pet={pet} inventory={[]} settings={{}}
      onPlace={onPlace} onPlay={() => {}} />);
  });
  const prop = host.querySelector('.companion-prop');
  const launch = host.querySelector('.companion-launch');
  const performer = host.querySelector('.companion-performer');
  const cancel = vi.fn();
  prop.animate = vi.fn(() => ({ cancel }));
  // 256-unit portrait, 320-unit square target, toy width 26% of target.
  const rect = (left, top, width) => () => new DOMRect(left, top, width, width);
  performer.getBoundingClientRect = rect(32, 38.4, 256);
  prop.getBoundingClientRect = rect(140.8, 92.8, 83.2);
  launch.querySelector('img').getBoundingClientRect = rect(430, 310, 60);
  await act(async () => launch.click());
  expect(prop.animate).toHaveBeenCalledOnce();
  await act(async () => ready({}));
  advance(960);
  expect(cancel).toHaveBeenCalledOnce();
  const grab = renderer.draw.mock.lastCall[0].catch;
  const [dx, dy] = prop.style.transform.match(/-?[\d.]+(?=%)/g).map(Number);
  for (const scale of [1, .6, 1.5]) {
    const width = 83.2 * scale;
    expect(182.4*scale + dx*width/100).toBeCloseTo((32+grab[0])*scale);
    expect(134.4*scale + dy*width/100).toBeCloseTo((38.4+grab[1])*scale);
  }
  await act(async () => launch.click());
  advance(1010);
  expect(onPlace).toHaveBeenCalledOnce();
  expect(prop.animate).toHaveBeenCalledOnce();
  expect(prop.style.opacity).toBe('1');
  for (let i = 1; i <= 18; i++) advance(1010 + i*100);
  expect(prop.style.transform).toBe('');
  expect(host.querySelector('.companion-pet').dataset.activity).toBe('idle');
});
