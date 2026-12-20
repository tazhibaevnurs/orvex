import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

/* Реалистичная 3D-сцена: PBR-материалы, отражения окружения, свечение (bloom), контактные тени.
   Состояние камеры приходит из main.js через window.ORVEX_STATE. */
const S = window.ORVEX_STATE || { camT: [7, 0], mouse: { x: 0, y: 0 }, scrollV: 0, reduce: false };
const T = THREE;
try {
  const canvas = document.getElementById("gl");
  const mobile = innerWidth < 700;
  const renderer = new T.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.4 : 2));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;

  const scene = new T.Scene();
  scene.background = new T.Color(0x0b0c12);
  scene.fog = new T.FogExp2(0x0b0c12, 0.05);
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

  const cam = new T.PerspectiveCamera(40, 1, 0.1, 200);
  scene.add(new T.HemisphereLight(0xc9d0ff, 0x1a0c08, 0.5));
  const key = new T.DirectionalLight(0xffffff, 2.4); key.position.set(4, 6, 6); scene.add(key);
  const rim = new T.DirectionalLight(0xff5a3a, 3.2); rim.position.set(-6, 1.5, -5); scene.add(rim);
  const fill = new T.DirectionalLight(0x8fa6ff, 0.9); fill.position.set(-3, -2, 4); scene.add(fill);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const P = (o) => new T.MeshPhysicalMaterial(o);
  const M = {
    alu: P({ color: 0x5b5e67, metalness: 1, roughness: 0.34, clearcoat: 0.25, clearcoatRoughness: 0.45 }),
    silver: P({ color: 0xaeb1b8, metalness: 1, roughness: 0.24 }),
    titanium: P({ color: 0x75767c, metalness: 1, roughness: 0.3 }),
    steel: P({ color: 0xa7abb3, metalness: 1, roughness: 0.27 }),
    darkSteel: P({ color: 0x24262c, metalness: 0.85, roughness: 0.4 }),
    copper: P({ color: 0xd9825a, metalness: 1, roughness: 0.26 }),
    brass: P({ color: 0xd8b36a, metalness: 1, roughness: 0.24 }),
    chrome: P({ color: 0xd9dade, metalness: 1, roughness: 0.12 }),
    keycap: P({ color: 0x0f1013, roughness: 0.55, clearcoat: 0.2 }),
    blackGlass: P({ color: 0x040406, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03 }),
    glass: P({ color: 0x000000, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.16, depthWrite: false }),
    accent: P({ color: 0xff4d2e, metalness: 0.35, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05 }),
    plastic: P({ color: 0x15161b, roughness: 0.42, clearcoat: 0.4 }),
    ceramic: P({ color: 0xc9b48b, roughness: 0.45 }),
    frost: P({ color: 0x22252e, metalness: 0.2, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15, transparent: true, opacity: 0.94 }),
  };
  Object.values(M).forEach((m) => { m.envMapIntensity = m.metalness > 0.5 ? 0.7 : 0.85; });
  const glow = (c, i = 3) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) });

  /* canvas textures */
  const texs = [];
  const ctex = (w, h, draw) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAniso;
    const rd = () => { draw(c.getContext("2d"), w, h); t.needsUpdate = true; };
    rd(); texs.push(rd); return t;
  };
  const rr = (x, c, y, w, h, r) => { x.beginPath(); x.moveTo(c + r, y); x.arcTo(c + w, y, c + w, y + h, r); x.arcTo(c + w, y + h, c, y + h, r); x.arcTo(c, y + h, c, y, r); x.arcTo(c, y, c + w, y, r); x.closePath(); };
  const MONO = '"JetBrains Mono",ui-monospace,Menlo,monospace', DISP = '"Unbounded","Onest",sans-serif', BODY = '"Onest",system-ui,sans-serif';

  const shTex = ctex(256, 256, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, "rgba(0,0,0,.75)"); g.addColorStop(0.5, "rgba(0,0,0,.35)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.clearRect(0, 0, w, w); x.fillStyle = g; x.fillRect(0, 0, w, w); });
  const shadow = (w, d, y) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; };

  const rrShape = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const shapeGeo = (w, h, r) => { const g = new T.ShapeGeometry(rrShape(w, h, r), 24), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); return g; };
  const rbox = (w, h, d, r, seg = 4) => new RoundedBoxGeometry(w, h, d, seg, r);

  /* stations */
  const stations = [];
  const station = (z, side, kx, sy) => { const root = new T.Group(), obj = new T.Group(); root.add(obj); if (sy !== undefined) root.add(shadow(sy[0], sy[1], sy[2])); root.userData = { z, side, kx }; root.position.z = z; scene.add(root); const st = { root, obj, upd: () => {} }; stations.push(st); return st; };
  const DARK = 0x12141c;

  /* ===== hero: </> ===== */
  {
    const st = station(-1.5, 1, 1.2, [4.4, 1.9, -1.5]); st.obj.scale.setScalar(0.8);
    const ex = { depth: 0.36, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.055, bevelSegments: 10, curveSegments: 12 };
    const poly = (pts) => { const s = new T.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
    const lt = poly([[-0.95, 0], [-0.05, 0.95], [0.2, 0.7], [-0.45, 0], [0.2, -0.7], [-0.05, -0.95]]);
    const gt = poly([[0.95, 0], [0.05, 0.95], [-0.2, 0.7], [0.45, 0], [-0.2, -0.7], [0.05, -0.95]]);
    const sl = poly([[0.22, 1.05], [0.52, 1.05], [-0.22, -1.05], [-0.52, -1.05]]);
    [[lt, -1.25, M.silver], [sl, 0, M.accent], [gt, 1.25, M.silver]].forEach(([s, x, m]) => { const g = new T.ExtrudeGeometry(s, ex); g.center(); const mesh = new T.Mesh(g, m); mesh.position.x = x; st.obj.add(mesh); });
    const bits = [], bg = rbox(0.17, 0.17, 0.17, 0.035, 3);
    for (let i = 0; i < 16; i++) { const m = new T.Mesh(bg, i % 4 === 0 ? glow(0xff5a3a, 3.2) : i % 2 ? M.darkSteel : M.alu); const s = 0.6 + Math.random() * 0.7; m.scale.setScalar(s); m.userData = { a: (i / 16) * Math.PI * 2, r: 2.25 + Math.random() * 0.6, y: (Math.random() - 0.5) * 1.4 }; st.obj.add(m); bits.push(m); }
    const ring = new T.Mesh(new T.TorusGeometry(2.55, 0.007, 8, 240), glow(0xffb199, 1.6)); ring.rotation.x = 1.25; st.obj.add(ring);
    st.upd = (t, dt, sp) => { st.obj.rotation.y = Math.sin(t * 0.45) * 0.5 * sp - 0.25; st.obj.rotation.x = Math.sin(t * 0.3) * 0.1 * sp; bits.forEach((c) => { const u = c.userData, a = u.a + t * 0.35 * sp; c.position.set(Math.cos(a) * u.r, u.y + Math.sin(a * 2) * 0.2, Math.sin(a) * u.r * 0.45); c.rotation.x += dt * sp; c.rotation.y += dt * 0.7 * sp; }); };
  }

  /* ===== websites: laptop ===== */
  {
    const st = station(-22, -1, 1, [4.6, 3.4, -0.62]);
    const code = [[["import ", "#ff7a59"], ["{ Studio } ", "#e8e6e1"], ["from ", "#ff7a59"], ["'@orvex/core'", "#ffc7a8"]], [], [["const ", "#ff7a59"], ["site ", "#9fb4ff"], ["= ", "#e8e6e1"], ["Studio.", "#e8e6e1"], ["create", "#9fb4ff"], ["({", "#e8e6e1"]], [["  design: ", "#e8e6e1"], ["'world-class'", "#ffc7a8"], [",", "#e8e6e1"]], [["  stack: ", "#e8e6e1"], ["['next', 'three']", "#ffc7a8"], [",", "#e8e6e1"]], [["  lighthouse: ", "#e8e6e1"], ["100", "#ffb199"], [",", "#e8e6e1"]], [["  locales: ", "#e8e6e1"], ["['en', 'ru']", "#ffc7a8"]], [["});", "#e8e6e1"]], [], [["// ship it", "#6b6f82"]], [["await ", "#ff7a59"], ["site.", "#e8e6e1"], ["deploy", "#9fb4ff"], ["();", "#e8e6e1"]]];
    const scr = ctex(1600, 1000, (x, w, h) => {
      x.fillStyle = "#0b0d14"; x.fillRect(0, 0, w, h);
      x.fillStyle = "#12151f"; x.fillRect(0, 0, 250, h); x.fillStyle = "#171a26"; x.fillRect(0, 0, w, 64);
      [["#ff5f57", 34], ["#febc2e", 64], ["#28c840", 94]].forEach(([c, cx]) => { x.fillStyle = c; x.beginPath(); x.arc(cx, 32, 9, 0, 7); x.fill(); });
      x.fillStyle = "#0b0d14"; rr(x, 260, 14, 250, 50, 10); x.fill(); x.fillStyle = "#e8e6e1"; x.font = `500 20px ${MONO}`; x.fillText("site.config.ts", 284, 46);
      x.fillStyle = "#6b6f82"; x.font = `500 19px ${MONO}`; ["src", "  app", "  components", "  lib", "public", "site.config.ts", "package.json"].forEach((f, i) => { x.fillStyle = i === 5 ? "#ffb199" : "#6b6f82"; x.fillText(f, 26, 120 + i * 38); });
      x.font = `500 32px ${MONO}`;
      code.forEach((ln, i) => { const y = 140 + i * 58; x.fillStyle = "#3b3f50"; x.fillText(String(i + 1).padStart(2, " "), 280, y); let cx = 360; ln.forEach(([s, c]) => { x.fillStyle = c; x.fillText(s, cx, y); cx += x.measureText(s).width; }); if (i === 10) { x.fillStyle = "#ff4d2e"; x.fillRect(cx + 6, y - 30, 16, 38); } });
      x.fillStyle = "#0f121b"; x.fillRect(250, h - 170, w - 250, 170); x.fillStyle = "#28c840"; x.font = `500 22px ${MONO}`; x.fillText("✓ Build completed in 2.1s", 280, h - 120); x.fillStyle = "#a3a5b1"; x.fillText("▲ Deployed to production → orvex.studio", 280, h - 80);
    });
    const L = st.obj;
    const base = new T.Mesh(rbox(3, 0.1, 2.06, 0.045), M.alu); L.add(base);
    const well = new T.Mesh(rbox(2.72, 0.02, 1.02, 0.01, 2), P({ color: 0x0b0c0f, roughness: 0.7 })); well.position.set(0, 0.045, -0.4); L.add(well);
    const cols = 14, kg = rbox(0.165, 0.035, 0.165, 0.016, 2), keys = new T.InstancedMesh(kg, M.keycap, cols * 4 + 9), dm = new T.Object3D(); let k = 0;
    for (let r = 0; r < 4; r++) for (let c = 0; c < cols; c++) { dm.position.set(-1.235 + c * 0.19, 0.068, -0.82 + r * 0.19); dm.updateMatrix(); keys.setMatrixAt(k++, dm.matrix); }
    for (let c = 0; c < 9; c++) { if (c >= 3 && c <= 5) continue; dm.position.set(-1.235 + c * 0.19 + (c > 5 ? 0.38 * 2 + 0.19 : 0), 0.068, -0.82 + 4 * 0.19); dm.updateMatrix(); keys.setMatrixAt(k++, dm.matrix); }
    keys.count = k; L.add(keys);
    const space = new T.Mesh(rbox(0.93, 0.035, 0.165, 0.016, 2), M.keycap); space.position.set(-1.235 + 4 * 0.19, 0.068, -0.82 + 4 * 0.19); L.add(space);
    const pad = new T.Mesh(rbox(1.2, 0.012, 0.72, 0.03, 2), P({ color: 0x34363d, metalness: 0.5, roughness: 0.18, clearcoat: 1 })); pad.position.set(0, 0.05, 0.55); L.add(pad);
    const hinge = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 2.5, 24), M.darkSteel); hinge.rotation.z = Math.PI / 2; hinge.position.set(0, 0.06, -1.0); L.add(hinge);
    const lid = new T.Group(); lid.position.set(0, 0.06, -1.0); lid.rotation.x = -0.3; L.add(lid);
    const lidBox = new T.Mesh(rbox(3, 2, 0.07, 0.035), M.alu); lidBox.position.set(0, 1.0, -0.04); lid.add(lidBox);
    const bezel = new T.Mesh(shapeGeo(2.94, 1.94, 0.06), M.blackGlass); bezel.position.set(0, 1.0, -0.004); lid.add(bezel);
    const disp = new T.Mesh(new T.PlaneGeometry(2.76, 1.72), new T.MeshBasicMaterial({ map: scr, color: new T.Color(1.3, 1.3, 1.3) })); disp.position.set(0, 1.02, -0.002); lid.add(disp);
    const gl = new T.Mesh(shapeGeo(2.94, 1.94, 0.06), M.glass); gl.position.set(0, 1.0, 0.001); lid.add(gl);
    L.scale.setScalar(0.74); L.position.y = -0.25; L.rotation.set(0.32, 0.45, 0);
    st.upd = (t, dt, sp) => { L.rotation.y = 0.45 + Math.sin(t * 0.35) * 0.22 * sp; L.rotation.x = 0.32 + Math.sin(t * 0.5) * 0.04 * sp; };
  }

  /* ===== automation: steel & copper gears ===== */
  {
    const st = station(-40, 1, 1, [5, 2.4, -2.1]);
    const gearGeo = (teeth, rOut, hole) => {
      const s = new T.Shape(), rIn = rOut * 0.86, d = (Math.PI * 2) / teeth;
      for (let i = 0; i < teeth; i++) { const a = i * d; [[a, rIn], [a + d * 0.12, rIn], [a + d * 0.25, rOut], [a + d * 0.5, rOut], [a + d * 0.63, rIn]].forEach(([an, r], j) => { const X = Math.cos(an) * r, Y = Math.sin(an) * r; i === 0 && j === 0 ? s.moveTo(X, Y) : s.lineTo(X, Y); }); }
      s.closePath();
      const hp = new T.Path(); hp.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(hp);
      for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2, h = new T.Path(); h.absarc(Math.cos(a) * rOut * 0.55, Math.sin(a) * rOut * 0.55, rOut * 0.14, 0, Math.PI * 2, true); s.holes.push(h); }
      const g = new T.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.025, bevelSegments: 4, curveSegments: 24 }); g.center(); return g;
    };
    const plate = new T.Mesh(rbox(5.6, 3.8, 0.1, 0.06), P({ color: 0x1a1c22, metalness: 0.9, roughness: 0.5 })); plate.position.z = -0.35; st.obj.add(plate);
    const screwG = new T.CylinderGeometry(0.07, 0.07, 0.04, 20);
    [[-2.6, 1.7], [2.6, 1.7], [-2.6, -1.7], [2.6, -1.7]].forEach(([x, y]) => { const s = new T.Mesh(screwG, M.steel); s.rotation.x = Math.PI / 2; s.position.set(x, y, -0.28); st.obj.add(s); });
    const cd = 1.886, G = [[18, 1.25, 0.26, 0, 0, M.steel], [11, 0.8, 0.18, cd * Math.cos(0.32), cd * Math.sin(0.32), M.copper], [11, 0.8, 0.18, cd * Math.cos(3.75), cd * Math.sin(3.75), M.brass]].map(([n, r, h, x, y, m]) => {
      const g = new T.Group(); g.add(new T.Mesh(gearGeo(n, r, h), m));
      const ax = new T.Mesh(new T.CylinderGeometry(h * 0.95, h * 0.95, 0.7, 32), M.chrome); ax.rotation.x = Math.PI / 2; ax.position.z = -0.1; g.add(ax);
      const cap = new T.Mesh(new T.CylinderGeometry(h * 1.25, h * 1.25, 0.06, 32), M.darkSteel); cap.rotation.x = Math.PI / 2; cap.position.z = 0.17; g.add(cap);
      g.position.set(x, y, 0); g.userData.n = n; st.obj.add(g); return g;
    });
    const path = new T.CatmullRomCurve3([new T.Vector3(-3, 2.2, 0.35), new T.Vector3(-1.2, 2.45, 0.45), new T.Vector3(0.7, 2.05, 0.4), new T.Vector3(3, 2.4, 0.3)]);
    st.obj.add(new T.Mesh(new T.TubeGeometry(path, 120, 0.012, 8, false), glow(0xffb199, 1.4)));
    const pk = [0, 1, 2, 3, 4].map((i) => { const m = new T.Mesh(rbox(0.16, 0.16, 0.16, 0.035, 2), glow(i % 2 ? 0xff4d2e : 0xffd0bf, 3)); st.obj.add(m); return m; });
    st.obj.scale.setScalar(0.78); st.obj.rotation.set(-0.12, -0.38, 0);
    st.upd = (t, dt, sp) => { const w = t * 0.5 * sp; G[0].rotation.z = w; G[1].rotation.z = -w * 18 / 11 + 0.14; G[2].rotation.z = -w * 18 / 11 + 0.29; pk.forEach((m, i) => { const u = ((t * 0.1 * sp) + i / 5) % 1; m.position.copy(path.getPoint(u)); m.rotation.set(t, t * 0.7, 0); }); st.obj.rotation.y = -0.38 + Math.sin(t * 0.4) * 0.16 * sp; };
  }

  /* ===== mobile: titanium phone ===== */
  {
    const st = station(-58, -1, 1, [2.8, 1.3, -1.9]);
    const W = 1.42, H = 2.92, R = 0.24;
    const ui = ctex(640, 1316, (x, w, h) => {
      const bg = x.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, "#10121a"); bg.addColorStop(1, "#0a0b10"); x.fillStyle = bg; x.fillRect(0, 0, w, h);
      x.fillStyle = "#f3f2ee"; x.font = `600 30px ${BODY}`; x.fillText("9:41", 62, 70); x.fillRect(w - 128, 50, 44, 20); x.fillStyle = "#3ddc97"; x.fillRect(w - 126, 52, 30, 16);
      [0, 1, 2, 3].forEach((i) => { x.fillStyle = "#f3f2ee"; x.fillRect(w - 200 + i * 10, 70 - (i + 1) * 5, 6, (i + 1) * 5); });
      x.fillStyle = "#a3a5b1"; x.font = `500 26px ${BODY}`; x.fillText("Good morning", 44, 160); x.fillStyle = "#f3f2ee"; x.font = `600 42px ${DISP}`; x.fillText("Wallet", 44, 214);
      const gr = x.createLinearGradient(0, 250, w, 520); gr.addColorStop(0, "#ff4d2e"); gr.addColorStop(1, "#ff9a7a"); x.fillStyle = gr; rr(x, 40, 250, w - 80, 290, 44); x.fill();
      x.fillStyle = "rgba(255,255,255,.18)"; x.beginPath(); x.arc(w - 90, 300, 130, 0, 7); x.fill();
      x.fillStyle = "rgba(255,255,255,.85)"; x.font = `500 28px ${BODY}`; x.fillText("Total balance", 80, 316); x.fillStyle = "#fff"; x.font = `600 76px ${DISP}`; x.fillText("$12 480", 76, 410);
      x.fillStyle = "rgba(255,255,255,.9)"; x.font = `500 24px ${MONO}`; x.fillText("•••• 4821", 80, 500);
      [["Send", "#3d6bff"], ["Receive", "#12b89a"], ["Cards", "#ff2e88"], ["More", "#8b8fa8"]].forEach(([l, c], i) => { const cx = 40 + i * 145; x.fillStyle = "#171a24"; rr(x, cx, 580, 125, 125, 34); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(cx + 62, 628, 22, 0, 7); x.fill(); x.fillStyle = "#c9c7c2"; x.font = `500 22px ${BODY}`; x.textAlign = "center"; x.fillText(l, cx + 62, 685); x.textAlign = "start"; });
      x.fillStyle = "#f3f2ee"; x.font = `600 30px ${BODY}`; x.fillText("Recent", 44, 780);
      [["Figma", "-$45.00", "#ff2e88"], ["Stripe payout", "+$2 400", "#3ddc97"], ["AWS", "-$312.40", "#ffb199"], ["Vercel", "-$20.00", "#a9bcff"]].forEach(([n, a, c], i) => { const y = 810 + i * 112; x.fillStyle = "#141722"; rr(x, 40, y, w - 80, 96, 26); x.fill(); x.fillStyle = c; rr(x, 64, y + 20, 56, 56, 16); x.fill(); x.fillStyle = "#f3f2ee"; x.font = `500 28px ${BODY}`; x.fillText(n, 140, y + 58); x.fillStyle = a[0] === "+" ? "#3ddc97" : "#c9c7c2"; x.textAlign = "right"; x.fillText(a, w - 66, y + 58); x.textAlign = "start"; });
      x.fillStyle = "#f3f2ee"; rr(x, w / 2 - 90, h - 26, 180, 8, 4); x.fill();
    });
    const body = new T.ExtrudeGeometry(rrShape(W - 0.06, H - 0.06, R - 0.03), { depth: 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 8, curveSegments: 32 }); body.center();
    st.obj.add(new T.Mesh(body, M.titanium));
    const fz = 0.091;
    const front = new T.Mesh(shapeGeo(W - 0.035, H - 0.035, R - 0.02), M.blackGlass); front.position.z = fz; st.obj.add(front);
    const disp = new T.Mesh(shapeGeo(W - 0.1, H - 0.1, R - 0.06), new T.MeshBasicMaterial({ map: ui, color: new T.Color(1.12, 1.12, 1.12) })); disp.position.z = fz + 0.001; st.obj.add(disp);
    const isl = new T.Mesh(shapeGeo(0.38, 0.11, 0.055), new T.MeshBasicMaterial({ color: 0x000000 })); isl.position.set(0, H / 2 - 0.16, fz + 0.002); st.obj.add(isl);
    const gls = new T.Mesh(shapeGeo(W - 0.035, H - 0.035, R - 0.02), M.glass); gls.position.z = fz + 0.003; st.obj.add(gls);
    [[0.55, 0.32], [0.95, 0.22], [1.2, 0.22]].forEach(([y, l], i) => { const b = new T.Mesh(rbox(0.03, l, 0.07, 0.012, 2), M.titanium); b.position.set(i ? -(W / 2 + 0.008) : W / 2 + 0.008, y, 0); st.obj.add(b); });
    const notifTex = ctex(760, 190, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = "#ff4d2e"; rr(x, 26, 40, 110, 110, 28); x.fill(); x.fillStyle = "#fff"; x.font = `600 46px ${DISP}`; x.textAlign = "center"; x.fillText("$", 81, 112); x.textAlign = "start"; x.fillStyle = "#f3f2ee"; x.font = `600 34px ${BODY}`; x.fillText("Payment received", 165, 86); x.fillStyle = "#c9c7c2"; x.font = `500 30px ${BODY}`; x.fillText("+$2 400 from Kinetik Pay", 165, 134); x.fillStyle = "#8b8fa8"; x.font = `500 24px ${BODY}`; x.textAlign = "right"; x.fillText("now", w - 30, 86); x.textAlign = "start"; });
    const notif = new T.Group(); notif.add(new T.Mesh(rbox(1.62, 0.42, 0.05, 0.022, 4), M.frost));
    const nt = new T.Mesh(new T.PlaneGeometry(1.56, 0.39), new T.MeshBasicMaterial({ map: notifTex, transparent: true })); nt.position.z = 0.027; notif.add(nt);
    notif.position.set(0.62, 1.32, 0.5); st.obj.add(notif);
    const icons = []; const ig = rbox(0.3, 0.3, 0.08, 0.07, 4);
    [0xff4d2e, 0x3d6bff, 0x12b89a, 0xff2e88, 0xffb199].forEach((c, i) => { const m = new T.Mesh(ig, P({ color: c, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 })); m.userData.a = (i / 5) * Math.PI * 2; st.obj.add(m); icons.push(m); });
    st.obj.rotation.set(0.1, -0.35, 0.06);
    st.upd = (t, dt, sp) => { st.obj.rotation.y = -0.35 + Math.sin(t * 0.4) * 0.28 * sp; notif.position.y = 1.32 + Math.sin(t * 1.2) * 0.05 * sp; icons.forEach((m) => { const a = m.userData.a + t * 0.3 * sp; m.position.set(Math.cos(a) * 1.6, Math.sin(a) * 1.8, -0.3 + Math.sin(a * 2) * 0.3); m.rotation.set(Math.sin(a) * 0.4, Math.cos(a) * 0.4, a * 0.2); }); };
  }

  /* ===== AI: processor on a PCB ===== */
  {
    const st = station(-76, 1, 1);
    const SZ = 3.6, N = 1024;
    const traces = [];
    for (let s = 0; s < 4; s++) for (let i = 0; i < 7; i++) {
      const off = -0.36 + i * 0.12, L1 = 0.05 + Math.random() * 0.12, dir = i < 3 ? -1 : i > 3 ? 1 : 0, len2 = 0.1 + Math.random() * 0.1;
      const pts = [[off, 0.25], [off, 0.25 + L1], [off + dir * 0.08, 0.33 + L1], [off + dir * 0.08, 0.33 + L1 + len2]];
      const rot = (p) => { const a = (s * Math.PI) / 2, c = Math.cos(a), sn = Math.sin(a); return [p[0] * c - p[1] * sn, p[0] * sn + p[1] * c]; };
      traces.push(pts.map(rot));
    }
    const toPx = (p) => [(p[0] + 0.5) * N, (0.5 - p[1]) * N];
    const drawPCB = (metal) => (x, w, h) => {
      x.fillStyle = metal ? "#000" : "#0d1813"; x.fillRect(0, 0, w, h);
      if (!metal) { x.strokeStyle = "rgba(255,255,255,.035)"; x.lineWidth = 1; for (let i = 0; i < w; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } }
      x.strokeStyle = metal ? "#fff" : "#c9a24a"; x.lineWidth = 7; x.lineCap = "round"; x.lineJoin = "round";
      traces.forEach((tr) => { x.beginPath(); tr.forEach((p, i) => { const [px, py] = toPx(p); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); const [ex, ey] = toPx(tr[tr.length - 1]); x.fillStyle = metal ? "#fff" : "#d8b15a"; x.beginPath(); x.arc(ex, ey, 13, 0, 7); x.fill(); x.fillStyle = metal ? "#000" : "#0d1813"; x.beginPath(); x.arc(ex, ey, 5, 0, 7); x.fill(); });
      x.fillStyle = metal ? "#fff" : "#c9a24a"; [[60, 60], [w - 60, 60], [60, h - 60], [w - 60, h - 60]].forEach(([cx, cy]) => { x.beginPath(); x.arc(cx, cy, 26, 0, 7); x.fill(); x.fillStyle = metal ? "#000" : "#0d1813"; x.beginPath(); x.arc(cx, cy, 14, 0, 7); x.fill(); x.fillStyle = metal ? "#fff" : "#c9a24a"; });
      if (!metal) { x.fillStyle = "rgba(240,238,230,.75)"; x.font = `500 22px ${MONO}`; x.fillText("ORVEX-AI1  REV.A", 110, h - 52); x.fillText("U1", w / 2 + 230, h / 2 - 230); x.strokeStyle = "rgba(240,238,230,.5)"; x.lineWidth = 2; x.strokeRect(w / 2 - 248, h / 2 - 248, 496, 496); }
    };
    const pcbMap = ctex(N, N, drawPCB(false)), pcbMet = ctex(N, N, drawPCB(true)); pcbMet.colorSpace = T.NoColorSpace;
    const pcb = new T.Mesh(rbox(SZ, SZ, 0.08, 0.04, 3), P({ color: 0x0b140f, roughness: 0.6 })); st.obj.add(pcb);
    const top = new T.Mesh(new T.PlaneGeometry(SZ - 0.06, SZ - 0.06), P({ map: pcbMap, metalnessMap: pcbMet, metalness: 1, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.25 })); top.position.z = 0.041; st.obj.add(top);
    const sub = new T.Mesh(rbox(1.75, 1.75, 0.1, 0.025, 3), P({ color: 0x1d4436, roughness: 0.45, clearcoat: 0.5 })); sub.position.z = 0.09; st.obj.add(sub);
    const ihsTex = ctex(512, 512, (x, w, h) => { x.fillStyle = "#c4c7cd"; x.fillRect(0, 0, w, h); x.fillStyle = "#8e9198"; x.textAlign = "center"; x.font = `600 150px ${DISP}`; x.fillText("AI", w / 2, h / 2 + 30); x.font = `500 30px ${MONO}`; x.fillText("ORVEX NEURAL CORE", w / 2, h / 2 + 110); x.font = `500 22px ${MONO}`; x.fillText("NX-01 · 2026", w / 2, h / 2 + 152); x.textAlign = "start"; });
    const ihs = new T.Mesh(rbox(1.36, 1.36, 0.09, 0.05, 4), M.steel); ihs.position.z = 0.18; st.obj.add(ihs);
    const ihsTop = new T.Mesh(new T.PlaneGeometry(1.22, 1.22), P({ map: ihsTex, metalness: 1, roughness: 0.24 })); ihsTop.position.z = 0.226; st.obj.add(ihsTop);
    const capG = rbox(0.13, 0.07, 0.06, 0.01, 2), caps = new T.InstancedMesh(capG, M.ceramic, 24), dm = new T.Object3D();
    for (let i = 0; i < 24; i++) { const s = i % 4, j = Math.floor(i / 4), a = (s * Math.PI) / 2, o = -0.55 + j * 0.22, r = 1.08; dm.position.set(Math.cos(a) * r - Math.sin(a) * o, Math.sin(a) * r + Math.cos(a) * o, 0.07); dm.rotation.z = a; dm.updateMatrix(); caps.setMatrixAt(i, dm.matrix); }
    st.obj.add(caps);
    const pulses = traces.filter((_, i) => i % 2 === 0).map((tr, i) => { const m = new T.Mesh(new T.SphereGeometry(0.035, 12, 12), glow(i % 3 ? 0xffb199 : 0xff4d2e, 4)); m.userData = { tr: tr.map((p) => new T.Vector3(p[0] * (SZ - 0.06), p[1] * (SZ - 0.06), 0.05)), ph: Math.random() }; st.obj.add(m); return m; });
    const halo = new T.Mesh(new T.RingGeometry(0.95, 1.0, 64), glow(0xff4d2e, 1.2)); halo.position.z = 0.046; st.obj.add(halo);
    st.obj.scale.setScalar(0.92); st.obj.rotation.set(-0.55, 0.3, 0.1);
    st.upd = (t, dt, sp) => { st.obj.rotation.y = 0.3 + Math.sin(t * 0.35) * 0.22 * sp; st.obj.rotation.x = -0.55 + Math.sin(t * 0.5) * 0.06 * sp; halo.material.color.setRGB(1, 0.3, 0.18).multiplyScalar(0.8 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2))); pulses.forEach((m) => { const u = m.userData, k = ((t * 0.35 * (sp || 0) + u.ph) % 1) * (u.tr.length - 1), i = Math.floor(k), f = k - i; m.position.lerpVectors(u.tr[i], u.tr[Math.min(i + 1, u.tr.length - 1)], f); }); };
  }

  /* ===== contact: server rack ===== */
  {
    const st = station(-142, 1, 1.5, [4.2, 2.8, -1.75]);
    const face = ctex(1024, 170, (x, w, h) => {
      x.fillStyle = "#1c1e24"; x.fillRect(0, 0, w, h);
      for (let r = 0; r < 9; r++) for (let c = 0; c < 34; c++) { x.fillStyle = "#08090c"; x.beginPath(); x.arc(40 + c * 14 + (r % 2) * 7, 22 + r * 14, 4, 0, 7); x.fill(); }
      for (let i = 0; i < 4; i++) { x.fillStyle = "#121318"; rr(x, 560 + i * 92, 24, 80, 122, 6); x.fill(); x.fillStyle = "#2a2d35"; rr(x, 568 + i * 92, 36, 64, 10, 3); x.fill(); }
      x.fillStyle = "#a3a5b1"; x.font = `500 20px ${MONO}`; x.fillText("ORVEX-NODE", 560, 165 - 2);
    });
    const ch = rbox(2.55, 0.44, 1.45, 0.02, 2), leds = [];
    for (let i = 0; i < 5; i++) {
      const y = (i - 2) * 0.5, u = new T.Mesh(ch, P({ color: 0x25272d, metalness: 0.85, roughness: 0.38 })); u.position.y = y; st.obj.add(u);
      const f = new T.Mesh(new T.PlaneGeometry(2.42, 0.4), P({ map: face, metalness: 0.7, roughness: 0.45 })); f.position.set(0, y, 0.727); st.obj.add(f);
      [-1.24, 1.24].forEach((x) => { const hd = new T.Mesh(rbox(0.06, 0.3, 0.08, 0.02, 2), M.chrome); hd.position.set(x, y, 0.76); st.obj.add(hd); });
      for (let k = 0; k < 4; k++) { const l = new T.Mesh(new T.SphereGeometry(0.022, 12, 12), glow(k === 0 ? 0x3ddc97 : k === 3 ? 0x6aa8ff : 0xff6a3d, 5)); l.position.set(0.98 + k * 0.06 - 0.12, y + 0.12, 0.735); l.userData = { ph: Math.random() * 10, sp: 1 + Math.random() * 5 }; st.obj.add(l); leds.push(l); }
    }
    [[-1.33, 0.78], [1.33, 0.78], [-1.33, -0.78], [1.33, -0.78]].forEach(([x, z]) => { const p = new T.Mesh(rbox(0.09, 2.75, 0.09, 0.02, 2), M.darkSteel); p.position.set(x, 0, z); st.obj.add(p); });
    [1.37, -1.37].forEach((y) => { const b = new T.Mesh(rbox(2.75, 0.06, 1.65, 0.02, 2), M.darkSteel); b.position.y = y; st.obj.add(b); });
    st.obj.rotation.set(0.12, -0.55, 0);
    st.upd = (t, dt, sp) => { st.obj.rotation.y = -0.55 + Math.sin(t * 0.3) * 0.14 * sp; leds.forEach((l) => { l.visible = !sp || Math.sin(t * l.userData.sp + l.userData.ph) > -0.25; }); };
  }

  /* particles */
  const NP = mobile ? 1200 : 2600, pos = new Float32Array(NP * 3);
  for (let i = 0; i < NP; i++) { pos[i * 3] = (Math.random() - 0.5) * 30; pos[i * 3 + 1] = (Math.random() - 0.5) * 18; pos[i * 3 + 2] = 12 - Math.random() * 172; }
  const pg = new T.BufferGeometry(); pg.setAttribute("position", new T.BufferAttribute(pos, 3));
  const dot = ctex(64, 64, (x, w) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.clearRect(0, 0, w, w); x.fillStyle = g; x.fillRect(0, 0, w, w); });
  const stars = new T.Points(pg, new T.PointsMaterial({ color: 0xd9d6e6, size: 0.06, map: dot, transparent: true, opacity: 0.6, depthWrite: false })); scene.add(stars);

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => texs.forEach((f) => f()));

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, cam));
  const bloom = new UnrealBloomPass(new T.Vector2(256, 256), 0.42, 0.5, 0.96); composer.addPass(bloom);
  composer.addPass(new OutputPass());

  function resize() {
    const w = innerWidth, h = innerHeight, asp = w / h; renderer.setSize(w, h, false); composer.setSize(w, h); bloom.setSize(w / 2, h / 2); cam.aspect = asp; cam.updateProjectionMatrix();
    const k = asp < 0.85 ? 0 : 2.5 * Math.min(1, asp / 1.6), nr = asp < 0.85;
    stations.forEach(({ root }) => { const u = root.userData; root.position.x = u.side * k * u.kx; root.position.y = nr && u.side ? 2 : 0; root.position.z = u.z - (nr && u.side ? 6 : 0); });
  }
  addEventListener("resize", resize); resize();

  const camC = [S.camT[0], S.camT[1]], sm = { x: 0, y: 0 }, clock = new T.Clock();
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime, sp = S.reduce ? 0 : 1;
    const Lr = S.reduce ? 1 : 1 - Math.pow(0.0025, dt); camC[0] += (S.camT[0] - camC[0]) * Lr; camC[1] += (S.camT[1] - camC[1]) * Lr;
    sm.x += (S.mouse.x - sm.x) * 0.05; sm.y += (S.mouse.y - sm.y) * 0.05; S.scrollV *= 0.92;
    cam.position.set(camC[1] + sm.x * 0.45 * sp, -sm.y * 0.3 * sp, camC[0]); cam.lookAt(camC[1] + sm.x * 0.15 * sp, 0, camC[0] - 10);
    stations.forEach((st) => { const near = Math.abs(st.root.position.z - camC[0]) < 40; st.root.visible = near; if (near) { st.upd(t, dt, sp); st.root.rotation.z = Math.max(-0.35, Math.min(0.35, S.scrollV * 2)) * sp; } });
    stars.rotation.z = t * 0.01 * sp;
    composer.render();
    if (!window.__orvexStop) requestAnimationFrame(frame);
  }
  window.__orvex3d = true; document.documentElement.classList.remove("fallback");
  window.__orvexRender = () => { clock.getDelta(); frame(); };
  requestAnimationFrame(frame);
} catch (e) {
  console.warn(e); document.documentElement.classList.add("fallback");
}
