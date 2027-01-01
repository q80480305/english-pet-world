import { useLayoutEffect, useRef } from 'react';
import { assetUrl } from '../../assets/manifest.js';
import { clamp, createBehavior } from './behavior.js';
import { margin, poseRig } from './rig.js';
import { createRenderer, loadMesh } from './render.js';
import './motion.css';

const reducedMotion = '(prefers-reduced-motion: reduce)';

// Only scene portraits own a canvas. Thumbnails and the first paint of a
// loading scene use the still portrait. No animation state goes into a save.
export function PetMotion({ species, motion, alignBottom, hat, size }) {
  const canvas = useRef(null);
  const contact = useRef(null);
  const latest = useRef(motion);
  const { scene, action, sequence } = motion;
  const cue = useRef(null);
  useLayoutEffect(() => { latest.current = motion; });
  useLayoutEffect(() => {
    cue.current = {
      action, direction: latest.current.direction, start: null,
      // Care can start on the still portrait while the mesh is downloading.
      queuedAt: scene === 'care' && action ? performance.now() : null,
    };
  }, [species, scene, action, sequence]);

  useLayoutEffect(() => {
    const surface = canvas.current;
    const host = surface.parentElement;
    const shadow = contact.current;
    if (!window.requestAnimationFrame || !window.ResizeObserver) return;
    const preference = window.matchMedia?.(reducedMotion);
    const roaming = scene === 'home' || scene === 'welcome';
    const behave = createBehavior(species, roaming);
    let renderer, loading, raf, last, pointer, previousCue, previousPose, transition;
    let time = 0, width = 0, left = 0, top = 0;
    let closed = false, lost = false, visible = true;

    function restorePortrait() {
      delete host.dataset.renderer;
      delete host.dataset.activity;
      if (hat.current) {
        hat.current.setAttribute('transform', hat.current.dataset.rest);
        hat.current.style.opacity = '';
      }
      latest.current.onPose?.(null);
    }

    function measure() {
      const w = host.clientWidth, h = host.clientHeight;
      width = Math.min(w, h);
      left = (w - width) / 2;
      top = (h - width) * (alignBottom ? 1 : .5);
      const edge = width * margin;
      surface.style.width = surface.style.height = edge + 'px';
      surface.style.left = left + (width-edge)/2 + 'px';
      surface.style.top = top + (width-edge)/2 + 'px';
      const limit = renderer?.mode === 'canvas' ? 360 : 960;
      const pixels = Math.max(1, Math.min(limit, Math.ceil(edge * Math.min(2, window.devicePixelRatio || 1))));
      if (surface.width !== pixels) surface.width = surface.height = pixels;
    }

    function track(e) {
      if (!width) return;
      const r = host.getBoundingClientRect();
      pointer = {
        x: 2 * (e.clientX-r.left-left) / width - 1,
        y: 2 * (e.clientY-r.top-top) / width - .8,
        until: time + 1.4,
      };
    }
    function release() { pointer = null; }

    function draw(now) {
      const event = cue.current;
      if (event !== previousCue) {
        previousCue = event;
        transition = previousPose;
        const waiting = !previousPose && event.queuedAt != null ? Math.max(0, now-event.queuedAt)/1000 : 0;
        event.start = time - waiting;
      }
      const elapsed = time - event.start;
      const target = latest.current.drag?.current?.look || latest.current.flight?.current?.look ||
        (pointer?.until > time ? pointer : null);
      const pose = behave(time, { ...event, elapsed }, target);
      // A tap can interrupt a stride or a second tap can restart a jump.
      // Blend out the interrupted pose instead of snapping the limbs to rest.
      if (transition && elapsed < .16) {
        const mix = clamp(elapsed/.16);
        // Keep the planted foot in place while the stride fades. Interpolating
        // the accumulated phase back to zero would replay every step backwards.
        if (transition.stride && !pose.stride) pose.step = transition.step;
        for (const key of Object.keys(pose)) {
          if (typeof pose[key] === 'number') pose[key] = transition[key] + mix*(pose[key]-transition[key]);
        }
      }
      previousPose = pose;
      const rig = poseRig(species, pose);
      renderer.draw(rig);
      if (hat.current) {
        const { x, y, angle } = rig.brim;
        hat.current.style.opacity = scene === 'care' && event.action === 'dress' ? clamp((elapsed-.495)/.045) : 1;
        hat.current.setAttribute('transform',
          `translate(${x} ${y}) rotate(${angle}) scale(${size/352}) translate(-186 -276)`);
      }
      const [x,y] = rig.ground;
      shadow.style.left = left + x*width/256 + 'px';
      shadow.style.top = top + y*width/256 + 'px';
      shadow.style.width = width * (species === 'turtle' ? .72 : .55) + 'px';
      shadow.style.opacity = .38 - pose.jump*.35;
      shadow.style.transform = `translate(-50%, -50%) scale(${1-pose.jump*.34})`;
      latest.current.onPose?.(rig, elapsed, size);
      if (host.dataset.renderer !== renderer.mode) host.dataset.renderer = renderer.mode;
      if (host.dataset.activity !== pose.activity) host.dataset.activity = pose.activity;
    }

    function tick(now) {
      const interval = 1000 / (renderer.mode === 'canvas' ? 20 : 30);
      if (width && (last == null || now-last >= interval-1)) {
        if (last != null) time += Math.min(.1, (now-last)/1000);
        last = now;
        draw(now);
      }
      raf = requestAnimationFrame(tick);
    }

    async function sync() {
      cancelAnimationFrame(raf);
      last = null;
      if (closed || lost || preference?.matches) {
        restorePortrait();
        return;
      }
      if (!visible || document.hidden || loading) return;
      if (!renderer) {
        loading = true;
        try {
          const mesh = await loadMesh(assetUrl('/assets/pets/motion/' + species + '.bin'));
          if (closed || lost || preference?.matches || !visible || document.hidden) return;
          renderer = createRenderer(surface, mesh);
          measure();
        } catch {
          // A missing model or unsupported context must never block care.
          if (!closed) restorePortrait();
          return;
        } finally {
          loading = false;
        }
      }
      raf = requestAnimationFrame(tick);
    }

    function contextLost(e) {
      e.preventDefault();
      lost = true;
      renderer = null;
      sync();
    }
    function contextRestored() { lost = false; sync(); }
    const resize = new ResizeObserver(measure);
    resize.observe(host);
    const observer = window.IntersectionObserver && new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer?.observe(host);
    const area = host.closest('.home-world, .welcome-art, .companion-target, .wardrobe-mirror') || host;
    area.addEventListener('pointermove', track);
    area.addEventListener('pointerleave', release);
    surface.addEventListener('webglcontextlost', contextLost);
    surface.addEventListener('webglcontextrestored', contextRestored);
    preference?.addEventListener?.('change', sync);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      closed = true;
      cancelAnimationFrame(raf);
      observer?.disconnect();
      resize.disconnect();
      area.removeEventListener('pointermove', track);
      area.removeEventListener('pointerleave', release);
      preference?.removeEventListener?.('change', sync);
      document.removeEventListener('visibilitychange', sync);
      surface.removeEventListener('webglcontextlost', contextLost);
      surface.removeEventListener('webglcontextrestored', contextRestored);
      renderer?.dispose();
      restorePortrait();
    };
  }, [species, scene, alignBottom, hat, size]);

  return <>
    <span ref={contact} className="pet-contact" aria-hidden="true" />
    <canvas ref={canvas} className="pet-motion" aria-hidden="true" />
  </>;
}
