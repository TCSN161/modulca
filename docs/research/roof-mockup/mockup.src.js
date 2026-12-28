/**
 * R16 roof mock-up (27 Dec 2026): source of 2026-12-27-R16-macheta-acoperisuri.html.
 * Not app code. Compares three roofs on the same medium module; only the piece above the walls differs.
 * Heights come from moduleHeight.ts; roof rises come from R16 §2.5. Not checked by an engineer.
 * Build: node docs/research/roof-mockup/build.mjs <path to a node_modules with three + rolldown>
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { MODULE_HEIGHTS, GROUND_GAP_M, FLAT_ROOF_M } from "../../../src/features/design/annex/moduleHeight.ts";

// ── Sizes, m ──
const H = MODULE_HEIGHTS.medium;
const EXT = 3, PITCH = 2.75, HALF = EXT / 2; // module outside, axis to axis (decisions doc §1a)
const CEIL = H.floorTopM + H.clearM; // top of the walls
const BASE = H.totalM; // today's flat roof, top of the membrane
const EDGE = 0.05, FALL = 0.06; // flat: edge above the membrane, 2 % fall
const MONO = EXT * Math.tan((5 * Math.PI) / 180);
const GABLE = HALF * Math.tan((15 * Math.PI) / 180);
const SHEET = 0.08, LIP = 0.05;
const rowLength = (n) => n * PITCH + (EXT - PITCH);

const ROOFS = {
  flat: { name: "Plat, cu margine dreaptă", top: BASE + EDGE, water: "Apa: un jgheab, în spate" },
  mono: { name: "Într-o apă, 5°", top: BASE + MONO, water: "Apa: un jgheab, în spate" },
  gable: { name: "În două ape, 15°", top: BASE + GABLE, water: "Apa: două jgheaburi, pe laturile joase" },
};
const KEYS = Object.keys(ROOFS);

// ── State (also readable from the address, for still pictures) ──
const q = new URLSearchParams(location.hash.slice(1));
const state = { n: +(q.get("n") || 1), roof: q.get("r") || "all", view: q.get("v") || "colt", water: q.get("w") !== "0", turned: q.get("t") === "1" };

// ── Materials: the same objects for all three ──
function boards() {
  const c = document.createElement("canvas"); c.width = 512; c.height = 512;
  const g = c.getContext("2d"), tones = ["#c0905c", "#b98753", "#c79a67", "#bd8c58"];
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 4; i++) {
    g.fillStyle = tones[i]; g.fillRect(i * 128, 0, 128, 512);
    for (let k = 0; k < 26; k++) { g.fillStyle = `rgba(90,55,25,${0.03 + rnd() * 0.07})`; g.fillRect(i * 128 + rnd() * 124, 0, 1 + rnd() * 3, 512); }
    g.fillStyle = "rgba(50,28,12,.75)"; g.fillRect(i * 128, 0, 5, 512);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 0.48, 1 / 3); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const std = (color, roughness = 0.8, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const MAT = {
  wood: std("#ffffff", 0.8, { map: boards() }), metal: std("#3b4147", 0.5, { metalness: 0.3 }), epdm: std("#4a4e52", 0.95),
  glass: std("#7f9dae", 0.12, { metalness: 0.35 }), pad: std("#8d9399", 0.9), deck: std("#a9825a", 0.85), grass: std("#8fa777", 1),
  person: std("#6b7480", 0.9), water: new THREE.MeshBasicMaterial({ color: "#1d6fd1" }),
};

// ── Geometry helpers ──
/** UV in metres from the face direction, so the boards stay vertical on every wall and gable. */
function meterUV(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo; g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const side = Math.abs(n.getX(i)) > Math.abs(n.getZ(i));
    uv[i * 2] = side ? p.getZ(i) : p.getX(i); uv[i * 2 + 1] = p.getY(i);
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); return g;
}
const mesh = (geo, mat, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = true; return m; };
const box = (x1, x2, y1, y2, z1, z2, mat) => {
  const g = new THREE.BoxGeometry(x2 - x1, y2 - y1, z2 - z1); g.translate((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
  return mesh(mat === MAT.wood ? meterUV(g) : g, mat);
};
/** Profile [[z, y]…] pulled along x from x1 to x2. */
function prism(profile, x1, x2, mat) {
  const s = new THREE.Shape(profile.map(([z, y]) => new THREE.Vector2(-z, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: x2 - x1, bevelEnabled: false });
  g.rotateY(Math.PI / 2); g.translate(x1, 0, 0);
  return mesh(meterUV(g), mat);
}
/** One roof plane between two points of the profile: metal edge below, membrane on top. */
function plane(a, b, x1, x2) {
  const g = new THREE.Group(), d = 0.012;
  g.add(prism([[a[0], a[1] - SHEET], [b[0], b[1] - SHEET], [b[0], b[1] - d], [a[0], a[1] - d]], x1 - LIP, x2 + LIP, MAT.metal));
  g.add(prism([[a[0], a[1] - d], [b[0], b[1] - d], b, a], x1 - LIP + 0.02, x2 + LIP - 0.02, MAT.epdm));
  return g;
}
function gutter(x1, x2, z, y) {
  const g = new THREE.Group(), out = Math.sign(z), zc = z + out * 0.07, r = 0.0625;
  const half = new THREE.CylinderGeometry(r, r, x2 - x1 + 2 * LIP, 20, 1, true, 0, Math.PI);
  half.rotateX(Math.PI / 2).rotateZ(-Math.PI / 2).rotateY(Math.PI / 2);
  half.translate((x1 + x2) / 2, y, zc);
  const m = MAT.metal.clone(); m.side = THREE.DoubleSide; const trough = mesh(half, m); trough.userData.drain = true; g.add(trough);
  for (const x of [x1 - LIP, x2 + LIP]) { // closed ends
    const c = new THREE.CircleGeometry(r, 20, Math.PI, Math.PI); c.rotateY(Math.PI / 2); c.translate(x, y, zc);
    const e = mesh(c, m); e.userData.drain = true; g.add(e);
  }
  // Same rule as the permit package: one downpipe up to 6 m of gutter, two beyond.
  const xs = x2 - x1 > 6 ? [x1 + 0.15, x2 - 0.15] : [x2 - 0.15];
  for (const x of xs) {
    const c = new THREE.CylinderGeometry(0.04, 0.04, y - r - 0.12, 16); c.translate(x, (y - r + 0.12) / 2, zc);
    const p = mesh(c, m); p.userData.drain = true; g.add(p);
  }
  return g;
}
/** Flat arrow lying on the roof from a to b ([z, y] points) at x. */
function arrow(x, a, b) {
  const A = new THREE.Vector3(x, a[1] + 0.03, a[0]), B = new THREE.Vector3(x, b[1] + 0.03, b[0]);
  const dir = B.clone().sub(A), len = dir.length(); dir.normalize();
  const g = new THREE.Group(), side = new THREE.Vector3(1, 0, 0), at = (k, s) => A.clone().addScaledVector(dir, k).addScaledVector(side, s);
  const tri = (...v) => { const t = new THREE.BufferGeometry().setFromPoints(v); return new THREE.Mesh(t, W2); };
  const n = len - 0.28;
  g.add(tri(at(0, -0.035), at(0, 0.035), at(n, 0.035)), tri(at(0, -0.035), at(n, 0.035), at(n, -0.035)), tri(at(n, -0.13), at(n, 0.13), at(len, 0)));
  g.userData.water = true; return g;
}
const W2 = MAT.water.clone(); W2.side = THREE.DoubleSide;

// ── Building ──
function body(n) {
  const g = new THREE.Group(), W = rowLength(n), x0 = -W / 2;
  for (let i = 0; i <= n * 2; i++) for (const z of [-1.3, 0, 1.3]) { const x = x0 + 0.2 + (i * (W - 0.4)) / (n * 2); g.add(box(x - 0.1, x + 0.1, 0, GROUND_GAP_M, z - 0.1, z + 0.1, MAT.pad)); }
  g.add(box(x0, x0 + W, GROUND_GAP_M, CEIL, -HALF, HALF, MAT.wood));
  const opening = (cx, w, y1, y2, z, leaves) => {
    const s = Math.sign(z), f = 0.06, za = Math.min(z, z + s * 0.03), zb = Math.max(z, z + s * 0.03);
    g.add(box(cx - w / 2 - f, cx + w / 2 + f, y1 - (y1 > H.floorTopM ? f : 0), y2 + f, za, zb, MAT.metal));
    for (let i = 0; i < leaves; i++) { const lw = w / leaves, a = cx - w / 2 + i * lw; g.add(box(a + 0.03, a + lw - 0.03, y1 + 0.04, y2 - 0.02, za - 0.005, zb + 0.005, MAT.glass)); }
  };
  for (let i = 0; i < n; i++) {
    const cx = x0 + HALF + i * PITCH;
    if (i === 0) opening(cx, 1.8, H.floorTopM, H.floorTopM + H.doorM, HALF, 2);
    else opening(cx, 1.6, H.floorTopM + 0.9, H.floorTopM + H.windowTopM, HALF, 2);
  }
  opening(x0 + HALF, 0.8, H.floorTopM + 1.5, H.floorTopM + H.windowTopM, -HALF, 1);
  const sx = x0 + HALF; g.add(box(sx - 1.1, sx + 1.1, 0.02, 0.2, HALF + 0.02, HALF + 0.4, MAT.deck));
  return g;
}
function roof(kind, n, turned) {
  const g = new THREE.Group(), W = rowLength(n), x1 = -W / 2, x2 = W / 2;
  const F = HALF + LIP, u = SHEET;
  if (kind === "flat") {
    g.add(prism([[HALF, CEIL], [HALF, BASE - u], [-HALF, BASE - FALL - u], [-HALF, CEIL]], x1, x2, MAT.wood));
    g.add(plane([HALF, BASE], [-F, BASE - FALL], x1 + LIP, x2 - LIP));
    const top = BASE + EDGE, cap = 0.05;
    for (const [a, b, c, d] of [[x1 - LIP, x2 + LIP, HALF, F], [x1 - LIP, x1, -F, HALF], [x2, x2 + LIP, -F, HALF]]) {
      g.add(box(a, b, CEIL - 0.03, top - cap, c, d, MAT.wood)); g.add(box(a - 0.01, b + 0.01, top - cap, top, c - 0.01, d + 0.01, MAT.metal));
    }
    g.add(gutter(x1, x2, -F, BASE - FALL - 0.05));
    for (let i = 0; i < n; i++) g.add(arrow(x1 + HALF + i * PITCH, [1.1, BASE - 0.008], [-1.1, BASE - FALL + 0.008]));
  } else if (kind === "mono") {
    const k = MONO / EXT, y = (z) => BASE + (z + HALF) * k;
    g.add(prism([[HALF, CEIL], [HALF, y(HALF) - u], [-HALF, y(-HALF) - u], [-HALF, CEIL]], x1, x2, MAT.wood));
    g.add(plane([F, y(F)], [-F, y(-F)], x1, x2)); g.add(gutter(x1, x2, -F, y(-F) - 0.06));
    for (let i = 0; i < n; i++) g.add(arrow(x1 + HALF + i * PITCH, [1.1, y(1.1)], [-1.1, y(-1.1)]));
  } else {
    const k = GABLE / HALF, y = (z) => BASE + GABLE - Math.abs(z) * k;
    g.add(prism([[HALF, CEIL], [HALF, BASE - u], [0, BASE + GABLE - u], [-HALF, BASE - u], [-HALF, CEIL]], x1, x2, MAT.wood));
    for (const s of [1, -1]) {
      g.add(plane([0, y(0)], [s * F, y(F)], x1, x2)); g.add(gutter(x1, x2, s * F, y(F) - 0.06));
      for (let i = 0; i < n; i++) g.add(arrow(x1 + HALF + i * PITCH, [s * 0.2, y(0.2)], [s * 1.25, y(1.25)]));
    }
    if (n === 1 && !turned) g.rotation.y = Math.PI / 2; // gable end over the entrance
  }
  return g;
}

// ── Scene ──
const canvas = document.getElementById("c");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); scene.background = new THREE.Color("#dfe8ee"); scene.fog = new THREE.Fog("#dfe8ee", 40, 90);
scene.add(new THREE.HemisphereLight("#eef5fb", "#8c8a74", 1.5));
const fill = new THREE.DirectionalLight("#dfe9f5", 1.3); fill.position.set(8, 6, -9); scene.add(fill); // lights the back
const sun = new THREE.DirectionalLight("#fff3df", 3); sun.position.set(-7, 11, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 35 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02; scene.add(sun);
const ground = new THREE.Mesh(new THREE.CircleGeometry(90, 48), MAT.grass); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
const controls = new OrbitControls(camera, canvas); controls.enablePan = false; controls.maxPolarAngle = Math.PI / 2 - 0.03; controls.enableDamping = false;

let common = new THREE.Group(), roofs = {};
function person(x) { // 1.75 m, for scale
  const g = new THREE.Group();
  const part = (geo, px, py, sz = 1) => { const m = mesh(geo, MAT.person); m.position.set(px, py, 0); m.scale.z = sz; g.add(m); return m; };
  for (const s of [-1, 1]) { part(new THREE.CapsuleGeometry(0.075, 0.68, 6, 14), s * 0.09, 0.415); part(new THREE.CapsuleGeometry(0.048, 0.5, 6, 12), s * 0.235, 1.12).rotation.z = s * 0.09; }
  part(new THREE.CylinderGeometry(0.2, 0.155, 0.56, 20), 0, 1.11, 0.6); part(new THREE.SphereGeometry(0.2, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), 0, 1.39, 0.6).scale.y = 0.35;
  part(new THREE.CylinderGeometry(0.05, 0.055, 0.14, 14), 0, 1.49); part(new THREE.SphereGeometry(0.11, 20, 16), 0, 1.63).scale.y = 1.1;
  g.position.set(x, 0, HALF + 0.9); return g;
}
function rebuild() {
  scene.remove(common, ...Object.values(roofs));
  common = body(state.n); common.add(person(rowLength(state.n) / 2 - 0.45)); scene.add(common); roofs = {};
  for (const k of KEYS) { roofs[k] = roof(k, state.n, state.turned); scene.add(roofs[k]); }
  for (const r of Object.values(roofs)) r.traverse((o) => {
    if (o.userData.water) o.visible = state.water;
    if (o.userData.drain) { o.material = state.water ? W2 : o.material; }
  });
}
const shown = () => (state.roof === "all" ? KEYS : [state.roof]);
const VIEWS = { colt: [-1, 0.16, 1.05], fata: [0, 0.02, 1], spate: [0.9, 0.34, -1.1], sus: [-0.35, 1.25, 0.75] };
function fit() {
  const pane = document.querySelector(".pane").getBoundingClientRect(), a = pane.width / pane.height;
  const v = (camera.fov * Math.PI) / 360, h = Math.atan(Math.tan(v) * a), W = rowLength(state.n);
  const r = Math.hypot(W / 2, 1.5, 1.5) + 0.15, d = Math.max(r / Math.sin(h), Math.min(r, 2.9) / Math.sin(v));
  controls.target.set(0, 1.55, 0); camera.position.set(...VIEWS[state.view]).normalize().multiplyScalar(d).add(controls.target); controls.update();
}
function draw() {
  const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false); renderer.setScissorTest(true);
  for (const el of document.querySelectorAll(".pane")) {
    const r = el.getBoundingClientRect(); renderer.setViewport(r.left, h - r.bottom, r.width, r.height); renderer.setScissor(r.left, h - r.bottom, r.width, r.height);
    for (const k of KEYS) roofs[k].visible = k === el.dataset.k;
    camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); renderer.render(scene, camera);
  }
}

// ── Page ──
const m2 = (x) => x.toFixed(2).replace(".", ",");
function panes() {
  document.getElementById("panes").innerHTML = shown().map((k) => `<section class="pane" data-k="${k}"><div class="tag"><h2>${ROOFS[k].name}</h2><p><b>${m2(ROOFS[k].top)} m</b> înălțime totală</p><p class="w">${ROOFS[k].water}</p></div></section>`).join("");
}
function sync() {
  document.querySelectorAll("[data-set]").forEach((b) => { const [k, v] = b.dataset.set.split(":"); b.setAttribute("aria-pressed", String(String(state[k]) === v)); });
  document.getElementById("water").checked = state.water; document.getElementById("turned").checked = state.turned;
  document.getElementById("turn").hidden = state.n !== 1 || !shown().includes("gable");
}
function refresh(refit) { panes(); sync(); rebuild(); if (refit) fit(); draw(); }
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-set]"); if (!b) return; const [k, v] = b.dataset.set.split(":"); state[k] = k === "n" ? +v : v; refresh(true);
});
document.getElementById("water").addEventListener("change", (e) => { state.water = e.target.checked; refresh(false); });
document.getElementById("turned").addEventListener("change", (e) => { state.turned = e.target.checked; refresh(false); });
controls.addEventListener("change", draw); addEventListener("resize", () => { fit(); draw(); });
refresh(true);
