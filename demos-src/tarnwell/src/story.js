// Scroll-driven freight story: a reach stacker loads a box onto a truck, the truck
// drives the services road, turns down the reliability road and meets the ship.
import * as THREE from 'three';

const H = 2.59; // container height
const L40 = 12.19;
const W = 2.44;
const LANE = -1; // z of the truck lane
const JX = 74; // x of the T junction
const DECK = 1.42; // trailer deck height
const KING = 6.6; // kingpin to container centre

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const es = (p, a, b) => ease(seg(p, a, b));
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- textures ---------- */
function corrugated(hex, w = 512, h = 128, doors = false) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  const base = new THREE.Color(hex);
  const shade = (k) => '#' + base.clone().multiplyScalar(k).getHexString();
  g.fillStyle = shade(1); g.fillRect(0, 0, w, h);
  if (doors) {
    g.fillStyle = shade(0.93); g.fillRect(6, 8, w / 2 - 8, h - 16); g.fillRect(w / 2 + 2, 8, w / 2 - 8, h - 16);
    g.strokeStyle = shade(0.55); g.lineWidth = 2;
    for (const x of [w * 0.18, w * 0.36, w * 0.64, w * 0.82]) { g.beginPath(); g.moveTo(x, 10); g.lineTo(x, h - 10); g.stroke(); }
    g.fillStyle = shade(0.45);
    for (const x of [w * 0.18, w * 0.36, w * 0.64, w * 0.82]) g.fillRect(x - 3, h * 0.55, 6, 10);
    g.fillStyle = shade(0.6); g.fillRect(w / 2 - 1, 8, 2, h - 16);
  } else {
    const step = w / 64;
    for (let i = 0; i < 64; i++) {
      g.fillStyle = shade(i % 2 ? 0.86 : 1.02);
      g.fillRect(i * step, 6, step * 0.55, h - 12);
    }
  }
  g.fillStyle = shade(0.62); g.fillRect(0, 0, w, 6); g.fillRect(0, h - 6, w, 6);
  g.fillRect(0, 0, 5, h); g.fillRect(w - 5, 0, 5, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function makeContainer(hex, length = L40) {
  const m = (map) => new THREE.MeshStandardMaterial({ map, roughness: 0.75, metalness: 0.05 });
  const side = corrugated(hex, 1024, 160);
  const end = corrugated(hex, 160, 160, true);
  const back = corrugated(hex, 160, 160);
  const top = new THREE.MeshStandardMaterial({ color: new THREE.Color(hex).multiplyScalar(0.92), roughness: 0.8 });
  // box faces: +x, -x, +y, -y, +z, -z. Doors on -x.
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(length, H, W), [m(back), m(end), top, top, m(side), m(side)]);
  mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.1, ...o });

function box(w, h, d, material, x = 0, y = 0, z = 0) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  b.position.set(x, y, z); b.castShadow = true;
  return b;
}

function wheel(r, width, x, y, z) {
  const g = new THREE.Group();
  const tyre = new THREE.Mesh(new THREE.CylinderGeometry(r, r, width, 28), mat('#16171a', { roughness: 0.9 }));
  tyre.rotation.x = Math.PI / 2;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.5, r * 0.5, width + 0.02, 20), mat('#9aa0a6', { metalness: 0.6, roughness: 0.4 }));
  hub.rotation.x = Math.PI / 2;
  g.add(tyre, hub); g.position.set(x, y, z);
  tyre.castShadow = true;
  return g;
}

/* ---------- models ---------- */
function makeStacker() {
  const g = new THREE.Group();
  const teal = mat('#2b9fc6', { roughness: 0.45 });
  const dark = mat('#1b1d22');
  g.add(box(6.4, 1.3, 2.7, teal, -0.8, 1.35, 0));
  g.add(box(1.6, 1.5, 2.6, teal, -3.6, 2.0, 0)); // counterweight
  g.add(box(1.8, 0.3, 2.9, dark, 1.9, 0.75, 0));
  const cab = box(1.7, 2.0, 1.5, mat('#2b9fc6', { roughness: 0.45 }), -0.4, 3.0, 0.55);
  g.add(cab);
  g.add(box(1.5, 1.4, 1.52, mat('#20303a', { roughness: 0.15, metalness: 0.4 }), -0.35, 3.25, 0.56));
  for (const z of [-1.05, 1.05]) { g.add(wheel(0.95, 0.75, 1.4, 0.95, z)); g.add(wheel(0.72, 0.6, -2.9, 0.72, z)); }
  // boom: pivot at rear top
  const boom = new THREE.Group();
  boom.position.set(-3.4, 3.0, 0);
  const outer = box(7.6, 0.75, 0.8, dark, 3.8, 0, 0);
  const inner = box(1, 0.55, 0.6, mat('#2a2d33'), 0.5, 0, 0);
  const label = box(2.2, 0.08, 0.82, mat('#e8e8e8'), 5.2, 0.1, 0);
  boom.add(outer, inner, label);
  g.add(boom);
  // hydraulic ram
  const ram = box(1, 0.22, 0.3, mat('#8d9399', { metalness: 0.7, roughness: 0.3 }), 0, 0, 0);
  g.add(ram);
  g.userData = { boom, inner, ram, fade: [] };
  g.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; g.userData.fade.push(o.material); } });
  return g;
}

function makeSpreader() {
  const g = new THREE.Group();
  const yel = mat('#f2b417', { roughness: 0.5 });
  const blk = mat('#17181b');
  const beam = box(L40 - 0.2, 0.32, 0.5, yel, 0, 0.16, 0);
  g.add(beam);
  // hazard stripes on the beam ends
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) g.add(box(0.18, 0.34, 0.52, blk, s * (L40 / 2 - 0.45 - i * 0.42), 0.16, 0));
  for (const s of [-1, 1]) g.add(box(0.35, 0.3, W, yel, s * (L40 / 2 - 0.3), 0.15, 0));
  const head = box(1.4, 0.5, 1.1, blk, 0, 0.55, 0);
  const rotator = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 0.5, 20), blk);
  rotator.position.y = 1.0; rotator.castShadow = true;
  const cable = box(0.12, 30, 0.12, blk, 0, 16, 0);
  g.add(head, rotator, cable);
  g.userData.cable = cable;
  return g;
}

function makeCab() {
  const g = new THREE.Group();
  const body = mat('#1a1c21', { roughness: 0.35, metalness: 0.3 });
  const glass = mat('#0c1118', { roughness: 0.08, metalness: 0.6 });
  // origin = kingpin; cab sits ahead of it, facing +x
  g.add(box(2.4, 2.4, 2.5, body, 1.6, 2.45, 0));
  g.add(box(2.6, 0.9, 2.5, body, 1.7, 3.95, 0)); // roof
  g.add(box(0.05, 1.0, 2.2, glass, 2.83, 2.95, 0)); // windscreen
  g.add(box(1.0, 0.9, 0.04, glass, 1.9, 2.95, 1.26));
  g.add(box(1.0, 0.9, 0.04, glass, 1.9, 2.95, -1.26));
  g.add(box(0.2, 0.8, 2.5, mat('#2c2f36'), 2.9, 1.5, 0)); // grille
  g.add(box(4.4, 0.35, 1.2, mat('#222429'), 0.6, 0.95, 0)); // chassis
  g.add(box(0.6, 0.6, 2.5, mat('#26282e'), 2.75, 0.95, 0)); // bumper
  for (const z of [-0.98, 0.98]) { g.add(wheel(0.55, 0.45, 2.1, 0.55, z)); g.add(wheel(0.55, 0.45, -0.2, 0.55, z)); g.add(wheel(0.55, 0.45, 0.9, 0.55, z)); }
  return g;
}

function makeTrailer() {
  const g = new THREE.Group();
  const dark = mat('#202227');
  g.add(box(12.6, 0.28, 2.5, dark, -KING + 0.3, DECK - 0.14, 0));
  g.add(box(12.6, 0.5, 0.3, dark, -KING + 0.3, DECK - 0.45, 0.8));
  g.add(box(12.6, 0.5, 0.3, dark, -KING + 0.3, DECK - 0.45, -0.8));
  for (const x of [-9.4, -10.75, -12.1]) for (const z of [-0.98, 0.98]) g.add(wheel(0.52, 0.4, x, 0.52, z));
  g.add(box(0.3, 0.9, 0.3, mat('#5b6068'), -3.5, 0.6, 0.9)); // landing leg
  g.add(box(0.3, 0.9, 0.3, mat('#5b6068'), -3.5, 0.6, -0.9));
  return g;
}

function roadShape() {
  const half = 4.2, r = 9, top = -3.2, bot = 19;
  const s = new THREE.Shape();
  s.moveTo(-400, top);
  s.lineTo(600, top);
  s.lineTo(600, bot);
  s.lineTo(JX + half + r, bot);
  s.quadraticCurveTo(JX + half, bot, JX + half, bot + r);
  s.lineTo(JX + half, 600);
  s.lineTo(JX - half, 600);
  s.lineTo(JX - half, bot + r);
  s.quadraticCurveTo(JX - half, bot, JX - half - r, bot);
  s.lineTo(-400, bot);
  s.lineTo(-400, top);
  return s;
}

/* ---------- truck path (kingpin) ---------- */
function makePath() {
  const p = new THREE.CurvePath();
  const v = (x, z) => new THREE.Vector3(x, 0, z);
  p.add(new THREE.LineCurve3(v(-120, LANE), v(JX - 11, LANE)));
  p.add(new THREE.CubicBezierCurve3(v(JX - 11, LANE), v(JX - 3, LANE), v(JX, LANE + 4), v(JX, LANE + 13)));
  p.add(new THREE.LineCurve3(v(JX, LANE + 13), v(JX, 520)));
  return p;
}

export function initStory(root) {
  const canvas = root.querySelector('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(20, 1, 0.5, 2000);
  scene.add(new THREE.HemisphereLight('#ffffff', '#b9bcc2', 1.9));
  const sun = new THREE.DirectionalLight('#ffffff', 1.9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 140 });
  sun.shadow.bias = -0.0005;
  scene.add(sun, sun.target);

  const shadowFloor = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.ShadowMaterial({ opacity: 0.16 }));
  shadowFloor.rotation.x = -Math.PI / 2; shadowFloor.position.y = 0.02; shadowFloor.receiveShadow = true;
  const road = new THREE.Mesh(new THREE.ShapeGeometry(roadShape(), 24), new THREE.MeshBasicMaterial({ color: '#08090d', side: THREE.DoubleSide }));
  road.rotation.x = Math.PI / 2; // shape y -> world +z
  road.position.y = 0.005;
  scene.add(road, shadowFloor);

  // stack, end-on to the camera
  const stack = new THREE.Group();
  const navy = makeContainer('#1f2f5c'); navy.position.set(0, H / 2, LANE);
  const red = makeContainer('#d42a22'); red.position.set(2.56, H / 2, LANE);
  const red2 = makeContainer('#b9231d'); red2.position.set(2.56, H * 1.5, LANE - 0.0);
  for (const c of [navy, red, red2]) c.rotation.y = Math.PI / 2;
  stack.add(navy, red);
  scene.add(stack);
  red2.visible = false;

  const box40 = makeContainer('#ecebe7');
  box40.rotation.y = Math.PI / 2;
  scene.add(box40);

  const stacker = makeStacker();
  stacker.position.z = LANE;
  scene.add(stacker);
  const spreader = makeSpreader();
  scene.add(spreader);

  const cab = makeCab();
  const trailer = makeTrailer();
  scene.add(cab, trailer);

  const path = makePath();
  const pathLen = path.getLength();
  const sAtX = (x) => (x + 120) / pathLen; // valid on the first straight
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  const heading = (u1, u2) => {
    path.getPointAt(clamp(u1), tmp); path.getPointAt(clamp(u2), tmp2);
    return Math.atan2(-(tmp.z - tmp2.z), tmp.x - tmp2.x);
  };
  const placeTruck = (u) => {
    path.getPointAt(clamp(u), tmp);
    const kp = tmp.clone();
    cab.position.copy(kp); trailer.position.copy(kp);
    const d = 3 / pathLen, back = 10.5 / pathLen;
    cab.rotation.y = heading(u + d, u);
    trailer.rotation.y = heading(u, u - back);
    return kp;
  };

  const CX = -1.2; // where the white box ends up
  const uArrive = sAtX(CX + KING);
  const uTurn = sAtX(JX - 11);
  const uEnd = (pathLen - (520 - 64)) / pathLen; // z ≈ 64 on the down road

  const cam = { tx: 0, ty: 0, tz: 0, fit: 30, phi: 0 };
  const lookTarget = new THREE.Vector3();
  let aspect = 1;

  function frameCamera() {
    const fov = THREE.MathUtils.degToRad(camera.fov);
    // world width to fit across the screen; on tall screens fit to height instead
    const fitW = aspect >= 1 ? cam.fit : cam.fit * 0.62;
    const d = fitW / 2 / (Math.tan(fov / 2) * aspect);
    const phi = THREE.MathUtils.degToRad(cam.phi);
    lookTarget.set(cam.tx, cam.ty, cam.tz);
    camera.position.set(cam.tx, cam.ty + d * Math.sin(phi), cam.tz + d * Math.cos(phi));
    camera.up.set(0, 1, 0);
    camera.lookAt(lookTarget);
    sun.position.set(cam.tx + 14, 30, cam.tz + 18);
    sun.target.position.set(cam.tx, 0, cam.tz);
  }

  const S = new THREE.Vector3();
  function update(p) {
    /* ----- phase A: the lift ----- */
    const lift = es(p, 0.025, 0.08);
    const turn = es(p, 0.07, 0.12);
    const arrive = es(p, 0.115, 0.165);
    const lower = es(p, 0.155, 0.195);
    const away = es(p, 0.195, 0.235);
    const topY = 2 * H + 0.02;
    S.set(lerp(0, CX, es(p, 0.04, 0.11)), lerp(topY, topY + 5.2, lift), LANE);
    S.y = lerp(S.y, DECK + H + 0.02, lower);
    S.y += away * 26;

    stacker.position.x = lerp(-8.6, -10.4, lift);
    const sd = stacker.userData;
    const pivot = new THREE.Vector3().copy(sd.boom.position).add(stacker.position);
    const tip = new THREE.Vector3(S.x, S.y + 1.25, LANE);
    const dx = tip.x - pivot.x, dy = tip.y - pivot.y;
    const len = Math.hypot(dx, dy);
    sd.boom.rotation.z = Math.atan2(dy, dx);
    sd.inner.scale.x = Math.max(1, len - 0.4);
    sd.inner.position.x = (len - 0.4) / 2;
    sd.ram.position.set(-1.6, 2.6, 0);
    sd.ram.rotation.z = sd.boom.rotation.z + 0.35;
    const fade = 1 - es(p, 0.085, 0.11);
    for (const m of sd.fade) m.opacity = fade;
    stacker.visible = fade > 0.001;
    stack.visible = p < 0.12;

    spreader.position.set(S.x, S.y, LANE);
    spreader.rotation.y = lerp(Math.PI / 2, 0, turn);
    spreader.visible = away < 1;

    /* ----- truck ----- */
    let u;
    if (p < 0.235) u = lerp(uArrive + 46 / pathLen, uArrive, arrive);
    else if (p < 0.5) u = lerp(uArrive, uTurn, es(p, 0.235, 0.5) * 0.92 + seg(p, 0.235, 0.5) * 0.08);
    else u = lerp(uTurn, uEnd, seg(p, 0.5, 0.8) * 0.75 + es(p, 0.5, 0.8) * 0.25);
    const kp = placeTruck(u);
    const showTruck = p > 0.112;
    cab.visible = trailer.visible = showTruck;

    // container: on the spreader until it lands, then on the trailer
    if (p < 0.195) {
      box40.position.set(S.x, S.y - H / 2 - 0.02, LANE);
      box40.rotation.y = spreader.rotation.y;
    } else {
      tmp.set(-KING, DECK + H / 2, 0).applyAxisAngle(THREE.Object3D.DEFAULT_UP, trailer.rotation.y).add(trailer.position);
      box40.position.copy(tmp);
      box40.rotation.y = trailer.rotation.y;
    }
    const boxCentre = box40.position;

    /* ----- camera ----- */
    // A0 hero
    let c = { tx: -2.2, ty: 4.6, tz: LANE, fit: 33, phi: 5 };
    const mix = (to, t) => { for (const k in to) c[k] = lerp(c[k], to[k], t); };
    mix({ tx: CX, ty: topY + 3.4, fit: 25, phi: 2 }, es(p, 0.03, 0.09));
    mix({ ty: topY + 5.2 - H / 2 + 0.2, fit: 17.5 }, es(p, 0.08, 0.12));
    mix({ ty: 3.0, fit: 23, phi: 4 }, es(p, 0.15, 0.205));
    // B: follow the truck down the services road and lift the eye
    const follow = es(p, 0.2, 0.27);
    mix({ tx: boxCentre.x + 1.5, ty: 0, tz: LANE + 3.5, fit: 34, phi: 21 }, follow);
    if (p > 0.2) { c.tx = lerp(c.tx, boxCentre.x + 1.5, follow); }
    // C: rise to the top-down view of the junction, then follow the truck down
    const rise = es(p, 0.47, 0.57);
    mix({ tx: JX, ty: 0, tz: 22, fit: 74, phi: 89.4 }, rise);
    const down = es(p, 0.56, 0.62);
    if (p > 0.56) mix({ tz: Math.max(22, boxCentre.z + 8), fit: 64 }, down);
    Object.assign(cam, c);
    frameCamera();
    // portrait: push the ground line down so the road fills the lower screen
    if (aspect < 0.9) {
      const w = root.clientWidth, h = root.clientHeight;
      const k = 0.24 * (1 - es(p, 0.47, 0.56));
      camera.setViewOffset(w, h, 0, -k * h, w, h);
    } else camera.clearViewOffset();
    renderer.render(scene, camera);
  }

  function resize() {
    const w = root.clientWidth, h = root.clientHeight;
    aspect = w / h;
    renderer.setSize(w, h, false);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  }
  return { update, resize };
}
