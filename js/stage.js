// Draws every visible scene with one shared WebGL renderer and copies the frame into that scene's own canvas.
import { T, group } from './kit.js';
import { scenes } from './scenes.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';

const gl = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
gl.setPixelRatio(1);
gl.toneMapping = T.NeutralToneMapping;
gl.shadowMap.enabled = true;
gl.shadowMap.type = T.PCFShadowMap;
const env = new T.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture;
let W = 0, H = 0;

export function make(name) {
  const def = scenes[name], scene = new T.Scene(), g = group();
  scene.environment = env; scene.environmentIntensity = 0.62;
  const span = def.span ?? 5.5, sun = new T.DirectionalLight(0xffffff, 2.3);
  sun.position.set(-3.5, 9, 6.5); sun.castShadow = true; sun.shadow.mapSize.set(span > 6 ? 2048 : 1024, 1024); sun.shadow.radius = 5; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -span, right: span, top: 6, bottom: -4, near: 1, far: 24 });
  const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: 0.2 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  scene.add(sun, floor, g);
  const cam = new T.PerspectiveCamera(def.fov ?? 24, 1, 1, 60); cam.position.set(...(def.eye ?? [0, 4.3, 11.4])); cam.lookAt(...(def.look ?? [0, 1.45, 0]));
  return { def, scene, cam, g, yaw: def.yaw ?? -0.2, update: def.build(g) };
}

export function draw(v, ctx, w, h, t, tilt = 0, frame = {}) {
  if (w > W || h > H) { W = Math.max(W, w); H = Math.max(H, h); gl.setSize(W, H, false); }
  if (v.def.unit) {
    // the wide scene keeps its size in pixels and stands on the bottom edge, however tall the first screen is
    const tall = (frame.height ?? 800) / v.def.unit, [, y, z] = v.def.eye;
    v.cam.fov = 2 * Math.atan(tall / 2 / z) * 57.2958; v.cam.lookAt(v.cam.position.x, tall / 2 - 0.85, 0);
    v.cam.position.x = -Math.max(0, v.def.pan - (tall / 2) * (w / h)) * Math.cos((t - v.def.still) * 0.16);
    if (frame.aim) { frame.aim[0] += v.cam.position.x; if (frame.aim[3] !== undefined) frame.aim[3] += v.cam.position.x; }
  }
  v.update(t, frame.aim); v.g.rotation.y = v.yaw + tilt;
  v.cam.aspect = w / h; v.cam.zoom = Math.min(1, w / h / (v.def.span ? 0.1 : 1.5)); v.cam.updateProjectionMatrix();
  gl.setViewport(0, 0, w, h); gl.setScissor(0, 0, w, h); gl.setScissorTest(true); gl.clear(); gl.render(v.scene, v.cam);
  ctx.clearRect(0, 0, w, h); ctx.drawImage(gl.domElement, 0, H - h, w, h, 0, 0, w, h);
}

export async function start(boxes, button) {
  await document.fonts.load('700 40px "Host Grotesk"');
  const views = [...boxes].map((el) => ({ el, on: false, canvas: null }));
  let mx = 0, tilt = 0, clock = 0, last = 0, slow = 0, frame = 0, paused = false;
  const seen = new IntersectionObserver((es) => es.forEach((e) => { views.find((v) => v.el === e.target).on = e.isIntersecting; }), { rootMargin: '80px' });
  views.forEach((v) => seen.observe(v.el));
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; }, { passive: true });
  // where the portrait sits, in the units of the wide scene
  const frameOf = (v) => {
    const u = v.s.def.unit, a = v.el.getBoundingClientRect(), b = document.querySelector('.portrait').getBoundingClientRect();
    const r = b.width / 2;
    const aim = [(b.left + r - a.left - a.width / 2) / u, (a.bottom - b.top - r) / u - 0.85, r / u];
    if (a.width <= 768) aim.push((a.width / 2 - 13) / u);
    return { height: a.height, aim };
  };
  const paint = (v) => {
    if (!v.canvas) { v.canvas = document.createElement('canvas'); v.ctx = v.canvas.getContext('2d'); v.s = make(v.el.dataset.scene); v.el.append(v.canvas); v.el.classList.add('is-live'); }
    const r = Math.min(devicePixelRatio, slow > 40 ? 1 : v.s.def.unit ? 1.5 : 1.75), w = Math.round(v.el.clientWidth * r), h = Math.round(v.el.clientHeight * r);
    if (!w || !h) return;
    if (v.canvas.width !== w || v.canvas.height !== h) { v.canvas.width = w; v.canvas.height = h; }
    draw(v.s, v.ctx, w, h, clock + v.s.def.still, tilt * (v.s.def.unit ? 0 : 0.5), v.s.def.unit && frameOf(v));
  };
  const tick = (now) => {
    requestAnimationFrame(tick);
    const dt = Math.min(0.1, (now - last) / 1000); last = now; frame++;
    if (paused || document.hidden) return;
    clock += dt; tilt += (mx - tilt) * 0.06; slow = dt > 0.024 ? Math.min(80, slow + 1) : Math.max(0, slow - 0.5);
    views.forEach((v, i) => { if (v.on && (slow < 20 || (frame + i) % 2 === 0)) paint(v); });
  };
  requestAnimationFrame(tick);
  // the still pictures come back when the graphics card gives up or the visitor asks for less motion
  const still = () => { paused = true; button.hidden = true; views.forEach((v) => v.el.classList.remove('is-live')); };
  gl.domElement.addEventListener('webglcontextlost', still);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => e.matches && still());
  button.hidden = false;
  button.addEventListener('click', () => { paused = !paused; button.textContent = paused ? 'Play motion' : 'Pause motion'; });
}
