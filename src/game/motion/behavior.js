// Seconds on the pet's local clock. Animation never advances needs or rewards.
export const duration = { feed: 2.55, play: 1.72, dress: 1.92, groom: 2.32, sleep: 2.15, happy: 1.64, pet: 1.85,
  curious: 1.62, nod: 1.18, wave: 1.54 };
export const firstBite = .8, biteInterval = .36;
const TAU = 2 * Math.PI;
const { sin, cos, max, min } = Math;
export const clamp = (x, lo = 0, hi = 1) => min(hi, max(lo, x));
function ease(x) {
  const t = clamp(x);
  return t*t*(3 - 2*t);
}
function pulse(t, start, peak, end) {
  return ease((t-start)/(peak-start)) * ease((end-t)/(end-peak));
}
function hold(t, a, b, c, d) {
  return ease((t-a)/(b-a)) * ease((d-t)/(d-c));
}
function arc(t, from, to) {
  const u = clamp((t-from)/(to-from));
  return 4*u*(1-u);
}

// Cadences are independent of the display refresh rate. A small animal takes
// more steps over the same distance. Turtles keep their weight close to ground.
const traits = {
  puppy:   { breath: 2.1, beat: .53, reach: .61, lift: .43, trick: 'bow' },
  cat:     { breath: 3.1, beat: .67, reach: .71, lift: .52, trick: 'washPaw' },
  rabbit:  { breath: 1.8, beat: .64, reach: .74, lift: .49, trick: 'listen' },
  hamster: { breath: 1.5, beat: .32, reach: .56, lift: .28, trick: 'rub' },
  turtle:  { breath: 4.2, beat: 1.16, reach: .35, lift: 0, trick: 'peek' },
  bird:    { breath: 1.9, beat: .45, reach: .64, lift: .62, trick: 'flutter' },
};

export function createBehavior(species, home, random = Math.random) {
  const trait = traits[species];
  let nextBlink = 1.15 + random() * 1.8;
  let nextMove = .24;
  let blink = -10;
  let move = null;
  let index = 0;
  let x = 0;
  let side = random() > .5 ? -1 : 1;
  let lookX = 0, lookY = 0, previous = 0;
  // Start with a glance and a short trip, then vary what the pet does
  // between trips. In close-up it stays within reach of the user's hand.
  const pauses = ['look', 'sniff', trait.trick, 'stretch'];
  const moves = home ? ['look', 'walk', trait.trick] : ['look', 'sniff', 'listen'];

  return (t, cue = {}, pointer = null) => {
    const dt = clamp(t - previous, 0, .1);
    previous = t;
    if (t >= nextBlink) {
      blink = t;
      nextBlink = t + (random() < .12 ? .32 : 2.3 + 3.5*random());
    }
    const p = {
      x, jump: 0, bend: 0, stride: 0, step: 0, facing: 0, neck: 0,
      pitch: 0, turn: 0, tilt: 0, ears: 0, flick: 0, reach: 0, paws: 0, flap: 0,
      mouth: 0, nose: 0, lick: 0, sleep: 0, gazeX: 0, gazeY: 0,
      blink: hold(t-blink, 0, .064, .113, .203),
      breath: sin(TAU*t/trait.breath)*.023,
      tail: sin(t*3.4)*.15, activity: 'idle',
    };
    const busy = cue.action && (cue.elapsed < duration[cue.action] || cue.action === 'sleep');
    if (busy) {
      // Hands and toys always take priority over the next idle sequence.
      move = null;
      nextMove = t + .52;
      p.activity = cue.action;
      respond(p, species, trait, cue);
    } else {
      if (t >= nextMove) {
        const name = !home || index < moves.length ? moves[index % moves.length]
          : index % 3 === 1 ? 'walk' : pauses[Math.floor(random()*pauses.length)];
        index++;
        const steps = species === 'hamster' ? 5 : species === 'turtle' ? 2 : 3;
        const length = name === 'walk' ? steps*trait.beat : (home ? 1.8 : 1.4) + random()*.8;
        const target = name === 'walk' ? side*trait.reach*(.62+.38*random()) : x;
        move = { name, start: t, length, side, steps, from: x, target };
        if (name === 'walk') side *= -1;
        nextMove = t + length + .45 + random()*(home ? 1.18 : 2.4);
      }
      if (move) {
        const u = clamp((t-move.start)/move.length);
        p.activity = move.name;
        idleAction(p, species, move, u);
        x = p.x;
        if (u === 1) move = null;
      }
    }

    const followToy = pointer?.toy && busy && cue.action === 'play';
    const follow = pointer && (!busy || pointer.dragging || followToy);
    const k = 1 - Math.exp(-dt * 10);
    lookX += ((follow ? clamp(pointer.x, -1, 1) : 0) - lookX) * k;
    lookY += ((follow ? clamp(pointer.y, -1, 1) : 0) - lookY) * k;
    if (!p.sleep) {
      // The throw can start at either side or on a phone below the pet.
      // Prefer the real trajectory when there is a visible toy to follow.
      if (followToy) {
        p.turn *= .2;
        p.pitch *= .5;
      }
      // Do not turn the face behind the shoulder while following a finger.
      p.turn = clamp(p.turn + lookX*.39, -1.38-p.facing, 1.04-p.facing);
      p.pitch += lookY*.24;
      p.gazeX = clamp(lookX + p.turn*.95, -1, 1);
      p.gazeY = clamp(lookY + p.pitch*1.5, -1, 1);
      p.tilt += .028*sin(t*2.1) + .012*sin(t*4.5);
      p.flick += pulse(t%4.7, .3, .41, .72)*.22;
      if (species === 'puppy') {
        p.tail += (.12+.06*sin(t*2.4))*sin(t*9.3);
        p.lick += .07*sin(t*10);
      }
      if (species === 'hamster' || species === 'rabbit') p.nose += .36*sin(t*19);
    }
    return p;
  };
}

function idleAction(p, species, move, u) {
  const { name, side } = move;
  const w = hold(u, 0, .23, .66, 1);
  const beats = u*TAU;
  switch (name) {
    case 'walk': {
      const walk = hold(u, 0, .15, .85, 1);
      const progress = clamp((u-.08)/.84);
      const cycle = move.steps*progress;
      const hop = species === 'rabbit' || species === 'bird';
      const airborne = arc(cycle % 1, .1, .84);
      p.facing = side * walk * (species === 'turtle' ? .43 : .72) - .18*walk;
      p.turn = side*.35*hold(u, 0, .09, .74, .99);
      p.step = cycle*TAU;
      p.stride = walk*clamp(Math.abs(move.target-move.from)/(move.steps*.32), .48, 1);
      p.x = move.from + (move.target - move.from)*(hop ?
        (Math.floor(cycle) + ease((cycle%1-.1)/.74))/move.steps : progress);
      p.jump = hop ? airborne * (species === 'bird' ? .27 : .34) : 0;
      p.neck = hop ? -.09*(1-airborne)*walk : .045*walk*sin(p.step*2);
      p.flap = species === 'bird' ? airborne*(.6+.38*sin(p.step*2)) : 0;
      p.ears = walk*.19*cos(p.step);
      p.tail += .22*walk*sin(p.step);
      break;
    }
    case 'look':
      p.turn = side*(.54*w - .26*pulse(u, .58, .86, 1));
      p.tilt = side*.19*pulse(u, .15, .38, .9);
      p.pitch = -.13*w;
      p.ears = .23*w;
      p.neck = .11*w;
      break;
    case 'sniff':
      p.pitch = w*(.3+.065*sin(3*beats));
      p.turn = .28*side*sin(beats)*w;
      p.neck = -.16*w;
      p.nose = w*sin(6*beats);
      break;
    case 'bow':
    case 'stretch':
      p.bend = w*(species === 'turtle' ? .09 : .3);
      p.pitch = .22*w;
      p.reach = .48*w;
      p.tilt = side*.12*w;
      p.tail += w*.5*sin(beats*4);
      p.blink = max(p.blink, hold(u, .15, .3, .52, .75));
      break;
    case 'rub':
    case 'washPaw':
      p.paws = w*(.88+.12*sin(beats*4));
      p.turn = -.22*w;
      p.pitch = .32*w;
      p.neck = -.19*w;
      p.blink = max(p.blink, w);
      p.mouth = .6*w*(.5+.5*sin(beats*4));
      break;
    case 'listen':
      p.ears = .34*w;
      p.flick = .32*sin(beats*2)*w;
      p.tilt = .15*side*w;
      p.neck = .13*w;
      break;
    case 'peek':
      p.bend = .34*w;
      p.pitch = .2*w;
      p.turn = .51*sin(beats)*w;
      p.neck = .19*pulse(u, .61, .86, 1);
      break;
    case 'flutter':
      p.flap = w*(.56+.44*sin(beats*6));
      p.jump = .37*arc(u, .16, .82);
      p.mouth = w*(.5+.5*sin(beats*3));
      break;
  }
}

function respond(p, species, trait, cue) {
  const { action, elapsed: t, direction = 1 } = cue;
  const u = clamp(t/duration[action]);
  const w = hold(u, 0, .16, .72, 1);
  const slow = species === 'turtle';
  p.tail += w*.45*sin(t*13);
  switch (action) {
    case 'curious': {
      // Listen, tip the head toward the question and perk up an ear.
      const lean = hold(u, .08, .38, .68, .98);
      p.tilt = .29*direction*lean;
      p.turn = direction*.2*w;
      p.neck = (slow ? .22 : .11)*lean;
      p.pitch = -.16*lean;
      p.ears = .32*lean;
      p.flick = .29*pulse(u, .22, .34, .58);
      p.nose = .36*w*sin(t*16);
      break;
    }
    case 'nod': {
      const nod = pulse(u, .08, .26, .46) + .7*pulse(u, .48, .63, .82);
      p.pitch = .39*nod - .13*w;
      p.neck = .12*w - (slow ? .19 : .1)*nod;
      p.bend = .1*nod;
      p.ears = .26*w*sin(t*10);
      p.blink = max(p.blink, pulse(u, .14, .26, .43));
      p.mouth = .53*hold(u, .34, .5, .75, 1);
      p.flap = .38*nod;
      break;
    }
    case 'wave':
      p.turn = -.23*w;
      p.tilt = .17*w;
      p.pitch = -.18*w;
      p.neck = .14*w;
      p.reach = (.72 + .27*sin(3*TAU*u))*w;
      p.flap = (.54 + .45*sin(3*TAU*u))*w;
      p.mouth = .5*w;
      break;
    case 'feed': {
      // The first bite follows the food into the bowl. Small jaws nibble faster.
      const down = hold(t, .18, .62, 1.62, 2.04);
      // Sync the open jaw to the arrival of each morsel. Hamsters take
      // an extra nibble in between, without closing on the incoming food.
      const period = species === 'hamster' ? biteInterval/2 : biteInterval;
      const chew = down * (.5+.5*cos((t-firstBite)*TAU/period));
      p.turn = -.23*w;
      p.bend = (slow ? .26 : .43)*down;
      p.pitch = .67*down + .11*chew - .2*pulse(t, 1.72, 2.12, 2.55);
      p.neck = -.18*down - .09*chew;
      p.ears = -.32*down;
      p.paws = (species === 'hamster' ? .72 : .27)*down;
      p.nose = sin(t*20)*w;
      p.mouth = chew;
      p.lick = pulse(t, 1.89, 2.09, 2.34);
      p.blink = max(p.blink, hold(t, .58, .78, 1.63, 1.91), pulse(t, 1.96, 2.08, 2.28));
      break;
    }
    case 'play': {
      // Wind up, bat/catch at 0.86 s, then land with a softer second compression.
      const catchToy = pulse(u, .26, .5, .74);
      const flight = arc(u, .29, .71);
      p.bend = (slow ? .11 : .24)*(pulse(u,.12,.28,.36) + pulse(u,.66,.75,.9));
      p.jump = trait.lift*flight;
      p.reach = (slow ? .35 : species === 'hamster' ? .4 : 1)*catchToy;
      p.paws = species === 'hamster' ? .9*catchToy : 0;
      p.flap = flight*(.7+.3*cos(u*TAU*6));
      p.neck = (slow ? .25 : .06)*catchToy;
      p.pitch = -.31*pulse(u,.04,.3,.54) + .14*pulse(u,.4,.55,.79);
      p.turn = direction*(.39*pulse(u,.02,.25,.49) + .22*pulse(u,.49,.71,.99));
      p.tilt = .16*catchToy;
      p.ears = .32*flight*cos(TAU*u*2);
      p.mouth = pulse(u,.29,.43,.58);
      p.blink = max(p.blink, pulse(u,.47,.54,.62));
      break;
    }
    case 'groom': {
      const brushing = hold(t, .08, .3, 1.3, 1.53);
      const shake = pulse(t, 1.36, 1.63, 2.22);
      p.blink = max(p.blink, hold(t,.23,.41,1.82,2.12));
      p.tilt = -.18*cos((t-.32)*TAU/.56)*brushing + shake*.17*sin(t*28);
      p.turn = .18*brushing + (slow ? .16 : .53)*shake*sin(t*28);
      p.pitch = -.16*brushing;
      p.ears = .5*shake*cos(t*28);
      p.flap = .64*shake;
      p.neck = .09*brushing;
      break;
    }
    case 'dress':
      p.pitch = -.23*pulse(t,0,.25,.51) + .19*pulse(t,.38,.58,.82);
      p.bend = .15*pulse(t,.33,.56,.86);
      p.ears = -.3*pulse(t,.25,.52,.84);
      p.turn = .48*direction*sin((t-.65)*5.2)*hold(t,.61,.92,1.54,1.92);
      p.tilt = .18*direction*sin((t-.6)*5)*w;
      p.blink = max(p.blink, pulse(t,.39,.55,.76));
      p.neck = .14*pulse(t,.67,1.12,1.89);
      p.mouth = .5*pulse(t,.68,.95,1.5);
      break;
    case 'sleep':
      p.sleep = ease((t-.32)/1.26);
      p.blink = max(p.blink, ease((t-.32)/.58));
      p.mouth = pulse(t,.05,.36,.97);
      p.breath = .032*sin(t*1.78);
      p.tail *= 1-p.sleep;
      break;
    case 'happy':
    case 'pet':
      p.turn = direction*.28*w;
      p.tilt = direction*.25*w + .09*w*sin(t*6);
      p.neck = .16*w;
      p.pitch = -.2*w;
      p.blink = max(p.blink, hold(u,.08,.18,.49,.66));
      p.mouth = w*(.65+.35*sin(t*10));
      p.lick = .52*w;
      p.paws = w*(.81+.18*sin(t*12));
      p.ears = w*.21*cos(t*10);
      p.flap = w*(.5+.5*sin(t*14));
      break;
  }
}
