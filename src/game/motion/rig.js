// Blender space: +Z up, -Y towards the viewer. Each bone has three affine
// rows shared by the renderer, the costume and the points of contact.
const { sin, cos } = Math;
const zero = [0, 0, 0];
const one = [1, 1, 1];
export const boneCount = 18;
export const margin = 1.36;
export const body = 0, head = 1;
const tail = 2, jaw = 3, tongue = 4, nose = 5;
const ear = 6, foot = 8, arm = 10, eye = 12, pupil = 14, lash = 16;

function joint(parent, pivot = zero, offset = zero, angles = zero, scale = one) {
  const [x, y, z] = angles;
  const [a, b, c] = pivot;
  const [sx, sy, sz] = scale;
  const cx = cos(x), cy = cos(y), cz = cos(z), dx = sin(x), dy = sin(y), dz = sin(z);
  const m = [
    cy*cz*sx, (dx*dy*cz-cx*dz)*sy, (cx*dy*cz+dx*dz)*sz, 0,
    cy*dz*sx, (dx*dy*dz+cx*cz)*sy, (cx*dy*dz-dx*cz)*sz, 0,
    -dy*sx, dx*cy*sy, cx*cy*sz, 0,
  ];
  for (let i=0; i<3; i++) {
    const k = 4*i;
    m[k+3] = pivot[i]+offset[i] - m[k]*a - m[k+1]*b - m[k+2]*c;
  }
  if (!parent) return m;
  const result = [];
  for (let r=0; r<12; r+=4) {
    for (let j=0; j<4; j++) {
      result.push(parent[r]*m[j] + parent[r+1]*m[4+j] + parent[r+2]*m[8+j] + (j===3 ? parent[r+3] : 0));
    }
  }
  return result;
}

function point(m, x, y, z) {
  return [0,4,8].map(k => m[k]*x + m[k+1]*y + m[k+2]*z + m[k+3]);
}

// Orthographic portrait camera. The depth row is positive away from the lens.
function camera(species) {
  const dog = species === 'puppy';
  const span = species === 'rabbit' ? 4.81 : 4.09;
  const a = dog ? -.332 : -.279, e = dog ? .105 : .122;
  const ca = cos(a), sa = sin(a), ce = cos(e), se = sin(e);
  return { span, matrix: [
    ca, sa, 0, dog ? .10 : 0,
    -sa*se, ca*se, ce, -(species === 'rabbit' ? 2.01 : species === 'turtle' ? 1.65 : 1.56),
    -sa*ce, ca*ce, -se, 0,
  ] };
}

const crown = {
  puppy: [0,-.69,2.94], cat: [0,-.55,2.78], rabbit: [0,-.53,2.79],
  hamster: [0,-.56,2.77], turtle: [0,-.53,2.58], bird: [0,-.54,2.71],
};

// Points in the same 256-unit viewBox as the portrait accessories.
export function project(rig, bone, xyz) {
  const [x,y] = point(rig.bones[bone], ...xyz);
  return [128 + 256*x/rig.span, 128 - 256*y/rig.span];
}

export function poseRig(species, p) {
  const dog = species === 'puppy', bird = species === 'bird', turtle = species === 'turtle';
  const rabbit = species === 'rabbit', hamster = species === 'hamster';
  const z = dog ? 2.297 : turtle ? 1.974 : 2.13;
  const { matrix, span } = camera(species);
  const bones = [];
  const asleep = p.sleep;
  const drop = (turtle ? .28 : dog ? .69 : .53)*asleep;
  const lift = p.jump;
  const stride = p.stride;
  const rock = stride*sin(p.step);
  const high = p.breath - p.bend - drop;
  const yaw = p.facing - .10;
  const base = joint(matrix, zero, [p.x, 0, lift], [0, 0, yaw]);
  const chest = joint(base, [0,0,1.13], [0,0,high*.64], [p.bend*.34, .052*rock, 0]);
  bones[body] = joint(chest, [0,0,1.04], zero, zero, [1+p.breath*.6, 1+p.breath, 1-asleep*.24]);
  const neck = [0, dog ? -.4 : -.21, dog ? 1.46 : 1.42];
  bones[head] = joint(base, neck, [
    .03*rock, -.18*asleep - (turtle ? p.neck*.85 : .04*p.reach), high+p.neck,
  ], [p.pitch + .17*asleep, p.tilt-.07+.24*asleep, p.turn]);
  const face = bones[head];
  bones[tail] = joint(chest, dog ? [-.38,.91,.89] : [-.36,.45,.51], zero,
    [.16*p.tail, .59*p.tail-.46*asleep, .75*p.tail]);

  if (dog) {
    bones[jaw] = joint(face, [0,-.98,1.97], [0,0,-p.mouth*.076], [p.mouth*.13,0,0]);
    bones[tongue] = joint(face, [0,-1.32,1.9], [0,-.084*p.lick,.105*p.lick-.053*p.mouth],
      [-.53*p.lick,0,0], [1,1,1+.18*p.mouth-.67*asleep]);
  } else if (bird) {
    bones[jaw] = joint(face, [0,-1.01,z-.23], zero, [.49*p.mouth,0,0]);
    bones[tongue] = face;
  } else {
    const anchor = [0, turtle ? -1.05 : -1.12, z-.41];
    bones[jaw] = joint(face, anchor, [0,0,-.049*p.mouth], zero, [1,1,turtle ? 1 : .04+.96*p.mouth]);
    bones[tongue] = joint(face, anchor, [0,0,-.055*p.mouth], zero, [1,1,.01+.82*p.mouth+.75*p.lick]);
  }
  bones[nose] = joint(face, zero, [0,-.013*p.nose,.023*p.nose]);
  const eyeY = dog ? -1.215 : -1.04;
  const eyeZ = dog ? 2.351 : z+.04;
  for (let i=0; i<2; i++) {
    const s = i ? 1 : -1;
    const root = dog ? [.72*s,-.3,2.84] : [(rabbit ? .41 : bird ? 0 : .68)*s,-.11,z+.5];
    const tilt = p.ears + (i ? p.flick : -.23*p.flick) + .08*p.tilt;
    bones[ear+i] = joint(face, root, zero, [tilt*.37, s*(dog ? -tilt : tilt), -.13*tilt*s]);

    // Compress the lids about their seam. Closed lashes stay on the skull,
    // independent of the pupil that tracks the target.
    const eyeCenter = [s*.42, eyeY, eyeZ];
    const shut = p.blink;
    const lid = joint(face, eyeCenter, [0,0,-.025*shut], zero, [1,1,Math.max(.002, 1-shut)]);
    bones[eye+i] = shut > .92 ? joint(face, zero, [0,0,-20]) : lid;
    bones[pupil+i] = joint(bones[eye+i], zero, [.032*p.gazeX,0,-.032*p.gazeY]);
    bones[lash+i] = joint(face, eyeCenter, [0,-.009,0], zero,
      [1,1,shut > .86 ? 1 - 2*asleep : .001]);
    if (shut <= .86) bones[lash+i] = joint(face, zero, [0,0,-20]);

    // Two diagonal pairs support the dog. Small bipeds alternate paws or
    // tuck both feet in flight. Keep the outside edge planted during a bow.
    const swing = s*stride*sin(p.step);
    const step = Math.max(0, -s*cos(p.step))*stride;
    const liftFoot = (bird || rabbit ? .07*p.jump : .13*step);
    const footX = s*(dog ? .45 : turtle ? .74 : .42);
    bones[foot+i] = joint(base, [footX,dog ? .84 : 0,dog ? 1.03 : .38],
      [.085*swing,0,liftFoot], [.28*swing + (dog ? .65 : -.29)*asleep,0,0],
      [1,1,1-.15*asleep]);
    const paw = p.paws * (!i || hamster ? 1 : .08);
    const reach = p.reach*(i ? 1 : .48);
    if (bird) {
      bones[arm+i] = joint(chest, [.44*s,0,1.19], zero, [-reach*.48,-s*(p.flap*1.46+.23*reach),0]);
    } else {
      const shoulder = [s*(dog ? .45 : .38), dog ? -.31 : -.17, 1.16];
      const armLift = dog ? Math.max(0, s*cos(p.step))*stride*.145 : 0;
      bones[arm+i] = joint(base, shoulder,
        [-.06*swing, -.16*reach, armLift-.32*asleep-.36*p.bend],
        [-.28*swing - (hamster ? .94 : 1.23)*paw - .79*reach - .72*asleep,
          -.1*s*reach, .27*s*paw],
        [1,1,1-.26*p.bend-.14*asleep]);
    }
  }
  const rig = { bones, span };
  const [x,y] = project(rig, head, crown[species]);
  const [rx,ry] = project(rig, head, [1,...crown[species].slice(1)]);
  rig.brim = { x, y, angle: Math.atan2(ry-y,rx-x)*180/Math.PI };
  // The shadow remains on the floor through a leap. Attach the toy to the
  // extended paw, or to the beak / snout for animals that catch by mouth.
  const [gx, gy] = point(matrix, p.x, 0, .03);
  rig.ground = [128 + 256*gx/span, 128 - 256*gy/span];
  rig.eyes = project(rig, head, [0,eyeY,eyeZ]);
  rig.mouth = project(rig, jaw, dog ? [0,-1.42,1.86] : [0,bird ? -1.36 : -1.11,z-(bird ? .25 : .41)]);
  rig.catch = species === 'cat' ? project(rig, arm+1, [.415,-.74,.52]) : rig.mouth;
  if (hamster) {
    const l = project(rig, arm, [-.415,-.74,.91]);
    const r = project(rig, arm+1, [.415,-.74,.91]);
    rig.catch = [(l[0]+r[0])/2, (l[1]+r[1])/2];
  }
  return rig;
}
