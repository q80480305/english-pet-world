import { useLayoutEffect, useRef, useState } from 'react';
import { assetUrl } from '../assets/manifest.js';
import { demoCurriculum } from '../content/demoCurriculum.js';
import { careProducts, carePrompt, PET_COSMETICS } from './shopCatalog.js';
import { PetPortrait } from './PetPortrait.jsx';
import { bitePose, propPose, toyLook } from './motion/contact.js';

const actions = {
  feed: ['喂给它吃', '再喂一口', '把食物拖进小碗', 'Pet food'],
  play: ['抛给它', '再来一次', '拖给小伙伴，一起接住它', 'Ball'],
  dress: ['戴上看看', '再试一次', '把帽子拖到头顶', 'Blue hat'],
  groom: ['轻轻梳理', '再梳一下', '把梳子拖到小伙伴身上', 'Brush'],
  sleep: ['盖好被子', '再哄一哄', '拖到小伙伴身边，陪它入睡', 'Bed'],
  happy: ['打招呼', '再打个招呼', '把爱心送给小伙伴', 'Hello'],
};

function availableTools(item, inventory) {
  const purchased = careProducts(item.id, inventory);
  // The two hats introduced in the free lesson are always available to try.
  if (item.action === 'dress') return PET_COSMETICS.filter(hat =>
    item.teachIds.includes(hat.assetKey) || inventory.includes(hat.id));
  const defaults = {
    feed: ['基础食盆', 'Bowl', 'pet-food'],
    happy: ['爱心', 'Heart', 'heart'],
  };
  const word = demoCurriculum.vocabulary[item.correctAssetKey];
  const [zh, name, assetKey] = defaults[item.action] || [word?.zh || item.zh, word?.en || item.en, item.correctAssetKey];
  return [{ id: 'free', zh, name, assetKey }, ...purchased];
}

function flightFrames(action, dx, dy, id) {
  const frame = (x, y, angle, size, offset, easing) => ({
    transform: 'translate(' + x + 'px,' + y + 'px) rotate(' + angle + 'deg) scale(' + size + ')',
    offset, easing, opacity: 1,
  });
  const start = frame(dx, dy, 0, 1, 0, 'ease-out');
  if (action === 'play') {
    const glide = ['rocket', 'plane'].includes(id);
    const spin = glide ? 0 : 360;
    const arc = Math.max(45, Math.min(115, Math.abs(dy) * .42));
    return [start, frame(dx * .56 - 38, -arc, spin * .45 - 10, .88, .28, 'ease-in'),
      frame(0, 0, spin, .75, .5, 'ease-out'),
      frame(dx * .4 + 42, -arc * .68, spin * 1.5 + (glide ? 160 : 0), .94, .72, 'ease-in'),
      frame(dx, dy, spin * 2, 1, 1, 'linear')];
  }
  if (action === 'groom') return [start, ...[0,1,2,3,4].map(n =>
    frame(n % 2 ? 30 : -25, n % 2 ? 28 : -12, n % 2 ? 24 : -13, .88, .24 + n * .17, 'ease-in-out')),
    { ...frame(0, 10, 0, .6, 1, 'linear'), opacity: 0 }];
  return [start, frame(dx * .38, -35, -16, 1.06, .55, 'ease-in'),
    frame(0, 0, 8, .7, .88, 'ease-out'), { ...frame(0, 5, 0, .25, 1, 'linear'), opacity: 0 }];
}

export function CareInteraction({ care, pet, inventory, settings, onPlay, onPlace, onFinish }) {
  const { item } = care;
  const { action } = item;
  const tools = availableTools(item, inventory);
  const [selected, select] = useState(care.productId);
  const tool = tools.find(t => t.id === selected) || tools[0];
  const [turn, setTurn] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [over, setOver] = useState(false);
  const drag = useRef(null);
  const target = useRef(null);
  const tray = useRef(null);
  const source = useRef(null);
  const flying = useRef(null);
  const performer = useRef(null);
  const bites = useRef(null);
  const flight = useRef(null);
  const motion = useRef(null);
  const blockClick = useRef(false);
  const [verb, repeat, hint, name] = actions[action];
  const owned = inventory.includes(tool.id);
  const wearing = action === 'dress' && turn > 0;
  const preview = wearing ? { ...pet, equippedCosmetics: [tool.id] } : pet;
  const prop = action === 'feed' ? item.correctAssetKey : tool.assetKey;
  const spoken = action === 'feed' ? name : tool.name;
  const prompt = carePrompt(item, tool);

  // The item launched from the shop may initially be off-screen on a phone.
  // Pan only the tray, keeping the pet and the launch button in place.
  useLayoutEffect(() => {
    const row = tray.current;
    const button = row?.querySelector('[aria-pressed=true]');
    if (!button) return;
    function reveal() {
      const bounds = row.getBoundingClientRect();
      const selected = button.getBoundingClientRect();
      if (selected.right > bounds.right || selected.left < bounds.left) {
        row.scrollLeft += selected.left - bounds.left - (bounds.width - selected.width) / 2;
      }
    }
    reveal();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(reveal);
    observer.observe(row);
    observer.observe(button);
    return () => observer.disconnect();
  }, [tool.id]);

  function clearFlight() {
    motion.current?.cancel();
    motion.current = null;
    flight.current = null;
    if (bites.current) {
      for (const crumb of bites.current.children) crumb.removeAttribute('style');
    }
    if (flying.current) {
      flying.current.style.transform = '';
      flying.current.style.opacity = '';
    }
  }

  function followPet(rig, elapsed, hatSize) {
    const path = flight.current;
    if (!rig) { clearFlight(); return; }
    if (!path || drag.current?.moved) return;
    // If the model became ready mid-throw, hand off the running fallback
    // animation at the current time, without launching the toy a second time.
    motion.current?.cancel();
    motion.current = null;
    const pose = propPose(action, tool.id, path.from, rig, elapsed, hatSize);
    if (action === 'play') path.look = toyLook(rig, pose);
    const el = flying.current;
    const dx = (pose.x-path.center[0])*path.percent;
    const dy = (pose.y-path.center[1])*path.percent;
    el.style.transform = `translate(${dx}%,${dy}%) rotate(${pose.angle}deg) scale(${pose.scale})`;
    el.style.opacity = pose.opacity;
    if (bites.current) Array.from(bites.current.children).forEach((crumb, i) => {
      const bite = bitePose(i, rig.mouth, elapsed);
      crumb.style.left = bite.x*100/256 + '%';
      crumb.style.top = bite.y*100/256 + '%';
      crumb.style.transform = `translate(-50%,-50%) scale(${bite.scale})`;
      crumb.style.opacity = bite.opacity;
    });
    if (!pose.opacity && (!bites.current || elapsed > 1.78)) clearFlight();
  }

  function perform(point) {
    const el = flying.current;
    clearFlight();
    const from = source.current.querySelector('img').getBoundingClientRect();
    const to = el.getBoundingClientRect();
    const x = point?.clientX ?? from.left + from.width / 2;
    const y = point?.clientY ?? from.top + from.height / 2;
    const dx = x - to.left - to.width / 2;
    const dy = y - to.top - to.height / 2;
    const body = performer.current.getBoundingClientRect();
    const animate = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (animate && body.width && to.width) {
      const unit = body.width/256;
      flight.current = {
        // Both boxes resize with the studio. Percentages keep the toy on
        // the paw after the screen rotates during an interaction.
        percent: unit*100/to.width, from: [(x-body.left)/unit, (y-body.top)/unit],
        center: [(x-dx-body.left)/unit, (y-dy-body.top)/unit],
      };
    }
    if (animate && el.animate && !performer.current.querySelector('[data-renderer]')) {
      motion.current = el.animate(flightFrames(action, dx, dy, tool.id),
        { duration: action === 'play' ? 1340 : action === 'groom' ? 1200 : 620 });
    }
    if (!turn) onPlace?.({ itemId: item.id, assetKey: prop, action });
    setTurn(t => t + 1);
    onPlay(item.response);
  }

  function inside(e) {
    const r = target.current.getBoundingClientRect();
    return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  }
  function begin(e) {
    if (!e.isPrimary || e.button !== 0) return;
    blockClick.current = false;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e) {
    const d = drag.current;
    if (d?.id !== e.pointerId) return;
    if (!d.moved) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 7) return;
      clearFlight();
      d.moved = true;
      d.origin = flying.current.getBoundingClientRect();
    }
    const el = flying.current;
    const r = d.origin;
    el.style.transform = 'translate(' + (e.clientX - r.left - r.width/2) + 'px,' + (e.clientY - r.top - r.height/2) + 'px)';
    const body = performer.current.getBoundingClientRect();
    d.look = { x: 2*(e.clientX-body.left)/body.width-1, y: 2*(e.clientY-body.top)/body.height-.8, dragging: true };
    setDragging(true);
    setOver(inside(e));
  }
  function end(e) {
    const d = drag.current;
    if (d?.id !== e.pointerId) return;
    drag.current = null;
    flying.current.style.transform = '';
    setDragging(false);
    setOver(false);
    blockClick.current = d.moved;
    if (d.moved && e.type === 'pointerup' && inside(e)) perform(e);
  }

  return <main className="companion-layout" aria-label="完成照护互动">
    <div className="companion-studio" data-action={action}>
      <button className="companion-speech" disabled={settings.muted} onClick={() => onPlay(turn ? item.response : prompt)}>
        {turn ? item.response : prompt} {!settings.muted && <img src={assetUrl('icon.speaker')} alt="再听一次" />}
      </button>
      <button ref={target} className={'companion-target' + (over ? ' over' : '')}
        aria-label={turn ? repeat : verb} onClick={() => perform()}>
        <span className="companion-shadow" />
        {action === 'sleep' && <img className="companion-bed" src={assetUrl(tool.assetKey)} alt="" />}
        <span ref={performer} className={'companion-performer' + (turn ? ' active' : '')}>
          <PetPortrait pet={preview} className="companion-pet"
            motion={{ scene: 'care', action: turn ? action : undefined, sequence: turn, drag, flight,
              direction: flight.current?.from[0] < 128 ? -1 : 1, onPose: followPet }}
            state={turn ? action === 'sleep' ? 'sleep' : 'happy' : over ? 'surprised' : 'idle'} />
          {!!turn && <span key={turn} className="companion-effects" aria-hidden="true">
            {[0,1,2,3,4].map(i => <i key={i}>{action === 'sleep' ? 'z' : action === 'groom' ? '' : i % 2 ? '♥' : '✦'}</i>)}
          </span>}
          {!!turn && action === 'feed' && <span ref={bites} key={'bite-' + turn} className="companion-bites" aria-hidden="true"><i /><i /><i /></span>}
          {!!turn && action === 'groom' && <span key={'spray-' + turn} className="companion-spray" aria-hidden="true">
            <i /><i /><i /><i /><i /><i />
          </span>}
        </span>
        {action === 'feed' && <img className="companion-bowl" src={assetUrl(tool.assetKey)} alt={tool.zh} />}
        <img ref={flying} className={'companion-prop' + (dragging ? ' grabbed' : '')}
          draggable="false" src={assetUrl(prop)} alt="" />
      </button>
    </div>
    <section className="companion-controls">
      <div className="companion-heading" aria-live="polite">
        <strong>{turn ? '✓ ' + (wearing && !owned ? '试戴成功' : '完成啦！') : item.zh}</strong>
        {settings.chineseHints && <span>{turn ? '还可以换道具，或点一下再玩' : hint + '，也可以点一下'}</span>}
      </div>
      {tools.length > 1 && <div ref={tray} className="companion-tray" role="group" aria-label="选择照护道具">
        {tools.map(t => <button key={t.id} type="button" aria-pressed={t.id === tool.id}
          onClick={() => {
            if (t.id !== tool.id) {
              clearFlight();
              select(t.id);
              setTurn(0);
            }
            onPlay(t.name);
          }}>
          <img draggable="false" src={assetUrl(t.assetKey)} alt="" />
          <span>{settings.chineseHints ? t.zh : t.name}</span>
          {action === 'dress' && !inventory.includes(t.id) && <small>{settings.chineseHints ? '免费试戴' : 'Try on'}</small>}
        </button>)}
      </div>}
      <button type="button" className="companion-launch" ref={source}
        onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
        onClick={e => { if (!e.detail || !blockClick.current) perform(); blockClick.current = false; }}>
        <img draggable="false" src={assetUrl(prop)} alt="" />
        <span><strong>{turn ? repeat : verb}</strong><small lang="en">{spoken}</small></span>
        <b aria-hidden="true">{turn ? '↻' : '↑'}</b>
      </button>
      <button className="care-scene-main-button" disabled={!turn} onClick={() => onFinish(tool)}>
        {turn ? wearing && owned ? '戴好并完成照护' : '完成照护' : '先和小伙伴互动'} <span>→</span>
      </button>
    </section>
  </main>;
}
