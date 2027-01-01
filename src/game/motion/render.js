import { boneCount, margin } from './rig.js';

// PET1 is a single indexed draw: position (3 x i16), normal (3 x i8),
// sRGB (3 x u8), joint, gloss, diffuse visibility, padding, then u16 indices.
const stride = 16;
export function readMesh(buffer) {
  if (buffer.byteLength < 12) throw new Error('Invalid PET1 mesh');
  const view = new DataView(buffer);
  const count = view.getUint32(4, true), size = view.getUint32(8, true);
  if (view.getUint32(0) !== 0x50455431 || !count || count > 65535 || !size || size % 3 ||
      buffer.byteLength !== 12 + count*stride + 2*size) throw new Error('Invalid PET1 mesh');
  const vertices = new Uint8Array(buffer, 12, count*stride);
  const indices = new Uint16Array(buffer, 12 + count*stride);
  for (let i=0; i<indices.length; i++) if (indices[i] >= count) throw new Error('Invalid pet triangle');
  for (let i=12; i<vertices.length; i+=stride) if (vertices[i] >= boneCount) throw new Error('Invalid pet joint');
  return { vertices, indices, count };
}

const meshes = new Map();
const retryDelay = 30_000;
export function loadMesh(url) {
  const cached = meshes.get(url);
  if (cached && (!cached.retryAt || Date.now() < cached.retryAt)) return cached.pending;

  // A lesson mounts several portraits in quick succession. Keep a failed
  // request briefly so a missing model doesn't trigger a fetch at each step.
  const entry = { retryAt: 0 };
  entry.pending = fetch(url).then(response => {
    if (!response.ok) throw new Error('Pet model: ' + response.status);
    return response.arrayBuffer();
  }).then(readMesh).catch(error => {
    entry.retryAt = Date.now() + retryDelay;
    throw error;
  });
  meshes.set(url, entry);
  return entry.pending;
}

const vertex = `
attribute vec3 position;
attribute vec3 normal;
attribute vec3 color;
attribute vec3 material;
uniform vec4 rows[${boneCount*3}];
uniform float scale;
varying vec3 tint;
void main() {
  int row = int(material.x) * 3;
  vec4 a = rows[row], b = rows[row+1], c = rows[row+2];
  vec4 p = vec4(position / 4096.0, 1.);
  gl_Position = vec4(dot(p,a)*scale, dot(p,b)*scale, dot(p,c)*.2, 1.);
  vec3 n = normalize(vec3(dot(normal,a.xyz), dot(normal,b.xyz), dot(normal,c.xyz)));
  float gloss = material.y / 255.;
  float cavity = material.z / 255.;
  float key = max(0.,dot(n,vec3(-.46,.69,-.56)));
  float fill = max(0.,dot(n,vec3(.82,.39,-.42)));
  float rim = max(0.,dot(n,vec3(.44,.67,.59)));
  vec3 light = vec3(.50,.49,.52) + vec3(.66,.58,.49)*key + vec3(.26,.29,.35)*fill;
  float shine = pow(max(0.,dot(n,vec3(-.27,.40,-.875))), 12.+88.*gloss);
  vec3 lit = color * sqrt(cavity*(light+rim*rim*.75));
  lit += vec3(1.,.93,.84) * (shine*(.035+.23*gloss*gloss) + .12*rim*rim);
  tint = gloss > .99 ? vec3(1.) : lit;
}`;
const fragment = `
precision mediump float;
varying vec3 tint;
void main() { gl_FragColor = vec4(tint,1.); }`;

function gpuRenderer(gl, mesh) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buffer = (target, data) => {
    const value = gl.createBuffer();
    gl.bindBuffer(target, value);
    gl.bufferData(target, data, gl.STATIC_DRAW);
    return value;
  };
  const vertices = buffer(gl.ARRAY_BUFFER, mesh.vertices);
  const triangles = buffer(gl.ELEMENT_ARRAY_BUFFER, mesh.indices);
  for (const [name, type, normalized, offset] of [
    ['position',gl.SHORT,false,0], ['normal',gl.BYTE,true,6],
    ['color',gl.UNSIGNED_BYTE,true,9], ['material',gl.UNSIGNED_BYTE,false,12],
  ]) {
    const loc = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 3, type, normalized, stride, offset);
  }
  const scale = gl.getUniformLocation(program, 'scale');
  const rows = gl.getUniformLocation(program, 'rows[0]');
  const matrices = new Float32Array(boneCount*12);
  gl.enable(gl.DEPTH_TEST);
  return {
    mode: 'webgl',
    draw({ bones, span }) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      for (let i=0; i<boneCount; i++) matrices.set(bones[i], i*12);
      gl.uniform4fv(rows, matrices);
      gl.uniform1f(scale, 2 / (span*margin));
      gl.drawElements(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_SHORT, 0);
    },
    dispose() {
      gl.deleteBuffer(vertices);
      gl.deleteBuffer(triangles);
      gl.useProgram(null);
      gl.deleteProgram(program);
      // On a species change React reuses the canvas. Only retire contexts
      // belonging to a scene that has actually left the document.
      queueMicrotask(() => {
        if (!gl.canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext();
      });
    },
  };
}

// Reduced-resolution depth buffer for browsers without WebGL. Uses the same
// mesh and joints so both the contact points and the timing stay identical.
function softwareRenderer(ctx, { vertices, indices, count }) {
  const coords = new Int16Array(vertices.buffer, vertices.byteOffset, count*8);
  const normals = new Int8Array(vertices.buffer, vertices.byteOffset, vertices.byteLength);
  const xyz = new Float32Array(count*3);
  const colors = new Float32Array(count*3);
  let pixels, depth;
  function draw({ bones, span }) {
    const n = ctx.canvas.width, half = n*.5, scale = n/(span*margin);
    if (!pixels || pixels.width !== n) {
      pixels = ctx.createImageData(n,n);
      depth = new Float32Array(n*n);
    }
    const rgba = pixels.data;
    rgba.fill(0);
    depth.fill(5);
    for (let i=0; i<count; i++) {
      const j = i*16, k = i*3, v = i*8;
      const m = bones[vertices[j+12]];
      const x = coords[v]/4096, y = coords[v+1]/4096, z = coords[v+2]/4096;
      xyz[k] = half + scale*(x*m[0]+y*m[1]+z*m[2]+m[3]);
      xyz[k+1] = half - scale*(x*m[4]+y*m[5]+z*m[6]+m[7]);
      xyz[k+2] = x*m[8]+y*m[9]+z*m[10]+m[11];
      const a = normals[j+6], b = normals[j+7], c = normals[j+8];
      const nx = (a*m[0]+b*m[1]+c*m[2])/127, ny = (a*m[4]+b*m[5]+c*m[6])/127;
      const nz = (a*m[8]+b*m[9]+c*m[10])/127;
      const light = .51+.61*Math.max(0,-.46*nx+.69*ny-.56*nz)+.31*Math.max(0,.82*nx+.39*ny-.42*nz);
      const intensity = vertices[j+13] === 255 ? 1 : Math.sqrt(light*vertices[j+14]/255);
      for (let q=0; q<3; q++) colors[k+q] = vertices[j+9+q]*intensity;
    }
    for (let i=0; i<indices.length; i+=3) {
      const a = indices[i]*3, b = indices[i+1]*3, c = indices[i+2]*3;
      const ax = xyz[a], ay = xyz[a+1], bx = xyz[b], by = xyz[b+1], cx = xyz[c], cy = xyz[c+1];
      const x0 = Math.max(0, Math.ceil(Math.min(ax,bx,cx))), x1 = Math.min(n-1, Math.max(ax,bx,cx));
      const y0 = Math.max(0, Math.ceil(Math.min(ay,by,cy))), y1 = Math.min(n-1, Math.max(ay,by,cy));
      if (x1<x0 || y1<y0 || xyz[a+2]>5) continue;
      const det = (bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
      if (!det) continue;
      for (let y=y0; y<=y1; y++) for (let x=x0; x<=x1; x++) {
        const v = ((x-ax)*(cy-ay)-(y-ay)*(cx-ax))/det;
        const w = ((y-ay)*(bx-ax)-(x-ax)*(by-ay))/det;
        const u = 1-v-w;
        if (v<0 || w<0 || u<0) continue;
        const at = y*n+x, z = u*xyz[a+2]+v*xyz[b+2]+w*xyz[c+2];
        if (depth[at] <= z) continue;
        depth[at] = z;
        for (let q=0; q<3; q++) rgba[at*4+q] = u*colors[a+q]+v*colors[b+q]+w*colors[c+q];
        rgba[at*4+3] = 255;
      }
    }
    ctx.putImageData(pixels,0,0);
  }
  return { mode: 'canvas', draw, dispose() {} };
}

export function createRenderer(canvas, mesh) {
  let gl;
  try {
    gl = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch { /* Some private browsing modes block WebGL. */ }
  if (gl) return gpuRenderer(gl, mesh);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No pet rendering context');
  return softwareRenderer(ctx, mesh);
}
