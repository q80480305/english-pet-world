import { biteInterval, clamp, duration, firstBite } from './behavior.js';

const mix = (a, b, t) => a + (b-a)*t;
const ease = t => t*t*(3-2*t);
const arc = t => 4*t*(1-t);

export function toyLook(rig, toy) {
  const [x, y] = rig.eyes;
  return { toy: true, x: (toy.x-x)/90, y: (toy.y-y)/90 };
}

// Coordinates use the portrait's 256-unit square, including a launch point
// outside that square. Evaluate against THIS frame's joint positions.
export function propPose(action, tool, from, rig, t, hatSize) {
  const [sx, sy] = from;
  if (action === 'play') {
    const u = clamp(t/duration.play);
    const outbound = u <= .5;
    // Stay on the moving paw / snout long enough to read the catch, even at
    // 20 fps. The plane turns around during the catch instead of flipping.
    const middle = duration.play/2;
    const travel = clamp(Math.min(t, duration.play-t)/(middle-.065));
    const glide = tool === 'plane' || tool === 'rocket';
    const [x,y] = rig.catch;
    return {
      x: mix(sx, x, travel) + (outbound ? -42 : 44)*arc(travel),
      y: mix(sy, y, travel) - Math.max(outbound ? 86 : 60, (sy-y)*.39)*arc(travel),
      angle: glide ? -18*arc(travel) + 180*ease(clamp(.5+(t-middle)/.24)) : 720*u,
      scale: 1-.32*travel,
      opacity: clamp((1-u)*12),
    };
  }
  if (action === 'groom') {
    const u = clamp(t/.32);
    const sweep = Math.cos((t-.32)*Math.PI*2/.56);
    return {
      x: mix(sx, rig.brim.x+32+24*sweep, ease(u)),
      y: mix(sy, rig.brim.y+26+19*sweep, ease(u)) - 32*arc(u),
      angle: mix(0, 12+22*sweep, u), scale: 1-u*.22,
      opacity: clamp((1.55-t)/.22),
    };
  }
  const dress = action === 'dress';
  const feed = action === 'feed';
  const u = clamp(t/(dress ? .54 : .62));
  // At the handoff, match the 352px hat artwork's (186,276) brim pivot.
  const angle = rig.brim.angle * Math.PI/180;
  const [tx,ty] = dress ? [
    rig.brim.x + (100*Math.sin(angle)-10*Math.cos(angle))*hatSize/352,
    rig.brim.y - (100*Math.cos(angle)+10*Math.sin(angle))*hatSize/352,
  ] : feed ? [128, 218] : action === 'sleep' ? [128, 190] : rig.mouth;
  return {
    x: mix(sx,tx,u), y: mix(sy,ty,u) - (dress ? 75 : 43)*arc(u),
    angle: mix(0, dress ? rig.brim.angle : -12, u),
    scale: mix(1, dress ? hatSize/(256*.26/.8) : .4, u),
    opacity: clamp((1-u)*(dress ? 12 : 5)),
  };
}

export function bitePose(index, [x,y], t) {
  // Finish each morsel on the open part of the chew cycle.
  const u = clamp(1 + (t - (firstBite + biteInterval*index))/.32);
  return {
    x: mix(118+index*10, x, u), y: mix(225, y, u) - 11*arc(u),
    opacity: clamp(5*u)*clamp(5*(1-u)), scale: 1-.46*u,
  };
}
