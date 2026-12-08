import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { RipenessId } from "../data/mangoes";
import { Crate3D as CrateCSSFallback } from "./Motion3D";

/* ==========================================================================
   Realistic 3D mango peti (crate)
   --------------------------------------------------------------------------
   - Procedural pine planks: grain, latewood lines, knots, saw marks,
     weathered edges and bump relief (no image files needed)
   - Slatted construction with corner posts and galvanised nails
   - Distressed ink stencil on the front and back
   - Paddy-straw bed, loose strands and straw spilling over the rim
   - Speckled, blushed Alphonso mangoes that follow the ripeness selector
   - Soft shadows and contact occlusion
   - ONE shared WebGL renderer draws every crate on the page
   ========================================================================== */

/* ------------------------------------------------------------------ noise */
function makeNoise(seed: number) {
  const hash = (x: number, y: number) => {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  return (x: number, y: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi);
    const b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1);
    const d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

function fbm(n: (x: number, y: number) => number, x: number, y: number, oct = 4) {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let f = 1;
  for (let i = 0; i < oct; i++) {
    sum += n(x * f, y * f) * amp;
    norm += amp;
    amp *= 0.5;
    f *= 2.03;
  }
  return sum / norm;
}

function makeRandom(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const damp = (cur: number, target: number, lambda: number, dt: number) =>
  cur + (target - cur) * (1 - Math.exp(-lambda * dt));

/* ------------------------------------------------------------- textures */

/** Pine plank: returns albedo + bump canvases. Grain runs along X. */
function makeWoodCanvases(seed: number, tint: [number, number, number]) {
  const W = 640;
  const H = 128;
  const aspect = W / H;
  const n = makeNoise(seed);
  const n2 = makeNoise(seed * 7 + 3);
  const rand = makeRandom(seed * 31 + 9);

  const knots = Array.from({ length: 1 + Math.floor(rand() * 2.2) }, () => ({
    u: 0.12 + rand() * 0.76,
    v: 0.22 + rand() * 0.56,
    r: 0.045 + rand() * 0.05,
  }));

  const color = document.createElement("canvas");
  color.width = W;
  color.height = H;
  const bump = document.createElement("canvas");
  bump.width = W;
  bump.height = H;
  const cctx = color.getContext("2d")!;
  const bctx = bump.getContext("2d")!;
  const cimg = cctx.createImageData(W, H);
  const bimg = bctx.createImageData(W, H);

  const light = [226, 190, 138];
  const mid = [198, 152, 98];
  const dark = [138, 94, 52];
  const knotC = [104, 64, 30];

  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;

      const warp = fbm(n, u * 2.1, v * 1.3, 4) * 1.35 + fbm(n2, u * 9, v * 2.6, 2) * 0.16;

      let knotPhase = 0;
      let knotDark = 0;
      let knotRing = 0;
      for (const k of knots) {
        const dx = (u - k.u) * aspect * 0.42;
        const dy = v - k.v;
        const d = Math.hypot(dx, dy) / k.r;
        knotPhase += (Math.exp(-d * d * 0.09) * 1.5) / (0.55 + d);
        const core = smooth(1.15, 0.35, d);
        if (core > knotDark) {
          knotDark = core;
          knotRing = 0.5 + 0.5 * Math.sin(d * 15);
        }
      }

      const phase = v * 3.4 + warp * 1.25 + knotPhase;
      const s = 0.5 + 0.5 * Math.sin(phase * Math.PI * 2);
      const late = Math.pow(s, 4) * 0.75 + Math.pow(s, 14) * 0.25;
      const fiber = fbm(n2, u * 140, v * 5, 2);
      const tone = fbm(n, u * 1.4 + 11.3, v * 1.1 + 3.7, 3);
      const saw = Math.max(0, Math.sin(u * W * 0.31 + fbm(n, u * 6, v * 6, 2) * 6)) * 0.035;
      const edge = Math.min(v, 1 - v);
      const weather = 0.8 + 0.2 * smooth(0, 0.085, edge);
      const spot = smooth(0.62, 0.78, fbm(n2, u * 3.5 + 40, v * 3.5, 3)) * 0.12;

      let r = lerp(light[0], mid[0], tone);
      let g = lerp(light[1], mid[1], tone);
      let b = lerp(light[2], mid[2], tone);

      r = lerp(r, dark[0], late * 0.3);
      g = lerp(g, dark[1], late * 0.3);
      b = lerp(b, dark[2], late * 0.3);

      const fib = 0.9 + fiber * 0.2 - saw - spot;
      r *= fib;
      g *= fib;
      b *= fib;

      const kd = knotDark * (0.78 + knotRing * 0.22);
      r = lerp(r, knotC[0], kd);
      g = lerp(g, knotC[1], kd);
      b = lerp(b, knotC[2], kd);

      r *= weather * tint[0];
      g *= weather * tint[1];
      b *= weather * tint[2];

      const i = (y * W + x) * 4;
      cimg.data[i] = r;
      cimg.data[i + 1] = g;
      cimg.data[i + 2] = b;
      cimg.data[i + 3] = 255;

      const h = clamp01(0.62 - late * 0.38 + fiber * 0.22 - knotDark * 0.22 - saw * 2 - (1 - weather) * 0.6);
      const hv = h * 255;
      bimg.data[i] = hv;
      bimg.data[i + 1] = hv;
      bimg.data[i + 2] = hv;
      bimg.data[i + 3] = 255;
    }
  }

  cctx.putImageData(cimg, 0, 0);
  bctx.putImageData(bimg, 0, 0);
  return { color, bump };
}

type SkinPalette = {
  stem: string;
  base: string;
  mid: string;
  tip: string;
  blush: string;
  blushAmount: number;
  speck: string;
  spot: string | null;
};

const RIPE: SkinPalette = {
  stem: "#C2B02E",
  base: "#FAC229",
  mid: "#F8B21F",
  tip: "#F39A1A",
  blush: "#F07A22",
  blushAmount: 0.42,
  speck: "rgba(255, 244, 190, 0.55)",
  spot: "rgba(120, 72, 20, 0.35)",
};

const SEMI: SkinPalette = {
  stem: "#7EA232",
  base: "#BFC73A",
  mid: "#D8CB3E",
  tip: "#E8BE3C",
  blush: "#ECA43A",
  blushAmount: 0.28,
  speck: "rgba(246, 245, 196, 0.5)",
  spot: null,
};

/** Mango skin mapped on a sphere: canvas top row = stem end. */
function makeSkinCanvas(p: SkinPalette, seed: number) {
  const W = 512;
  const H = 256;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(W, H);
  const n = makeNoise(seed);
  const rand = makeRandom(seed * 13 + 5);

  // Canvas pixels are sRGB, so parse hex directly (THREE.Color would
  // return linear values and over-saturate the skin).
  const hex = (h: string) => {
    const v = parseInt(h.replace("#", ""), 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  };
  const stem = hex(p.stem);
  const base = hex(p.base);
  const mid = hex(p.mid);
  const tip = hex(p.tip);
  const blush = hex(p.blush);
  const bu = 0.2 + rand() * 0.15;

  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      let col: number[];
      if (v < 0.18) {
        const t = smooth(0, 0.18, v);
        col = stem.map((c, i) => lerp(c, base[i], t));
      } else if (v < 0.62) {
        const t = smooth(0.18, 0.62, v);
        col = base.map((c, i) => lerp(c, mid[i], t));
      } else {
        const t = smooth(0.62, 1, v);
        col = mid.map((c, i) => lerp(c, tip[i], t));
      }

      let du = Math.abs(u - bu);
      du = Math.min(du, 1 - du);
      const warp = (fbm(n, u * 6, v * 4, 3) - 0.5) * 0.22;
      const bl =
        Math.exp(-((du + warp) ** 2) / (2 * 0.17 ** 2) - ((v - 0.38 + warp) ** 2) / (2 * 0.27 ** 2)) *
        p.blushAmount;
      col = col.map((c, i) => lerp(c, blush[i], clamp01(bl)));

      const mottle = 0.94 + fbm(n, u * 18, v * 9, 3) * 0.12;
      const i = (y * W + x) * 4;
      img.data[i] = col[0] * mottle;
      img.data[i + 1] = col[1] * mottle;
      img.data[i + 2] = col[2] * mottle;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // lenticels (tiny pale dots that real mango skin has)
  ctx.fillStyle = p.speck;
  for (let k = 0; k < 1100; k++) {
    const x = rand() * W;
    const y = 18 + rand() * (H - 30);
    const r = 0.5 + rand() * 1.15;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.2, r, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (p.spot) {
    ctx.fillStyle = p.spot;
    for (let k = 0; k < 70; k++) {
      ctx.beginPath();
      ctx.arc(rand() * W, 30 + rand() * (H - 50), 0.8 + rand() * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // stem-end ring
  const grad = ctx.createLinearGradient(0, 0, 0, 14);
  grad.addColorStop(0, "rgba(70, 52, 20, 0.65)");
  grad.addColorStop(1, "rgba(70, 52, 20, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, 14);
  return canvas;
}

function makeStrawBedCanvas(seed: number) {
  const S = 512;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const ctx = c.getContext("2d")!;
  const rand = makeRandom(seed);
  ctx.fillStyle = "#9C7A33";
  ctx.fillRect(0, 0, S, S);
  const cols = ["#E9D08A", "#D9B866", "#C9A04B", "#F1E1A9", "#B8903E", "#E2C374"];
  for (let pass = 0; pass < 2; pass++) {
    for (let k = 0; k < 1500; k++) {
      const x = rand() * S;
      const y = rand() * S;
      const a = rand() * Math.PI * 2;
      const len = 18 + rand() * 80;
      ctx.strokeStyle = pass === 0 ? "rgba(70, 48, 16, 0.45)" : cols[Math.floor(rand() * cols.length)];
      ctx.lineWidth = pass === 0 ? 2.6 : 0.8 + rand() * 1.9;
      ctx.beginPath();
      ctx.moveTo(x, y);
      const bend = (rand() - 0.5) * 12;
      ctx.quadraticCurveTo(
        x + Math.cos(a) * len * 0.5 + bend,
        y + Math.sin(a) * len * 0.5 - bend,
        x + Math.cos(a) * len,
        y + Math.sin(a) * len
      );
      ctx.stroke();
    }
  }
  return c;
}

function makeLabelCanvas(pieces: number) {
  const W = 900;
  const H = 230;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const ink = "rgba(96, 28, 16, 0.92)";
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;

  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, W - 20, H - 20);
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font = "700 62px Georgia, 'Times New Roman', serif";
  ctx.fillText("KING OF FRUITS", 50, 94, W - 300);
  ctx.font = "600 27px 'Courier New', monospace";
  ctx.fillText("RATNAGIRI · DEVGAD · ALPHONSO", 54, 160, W - 300);

  ctx.lineWidth = 4;
  ctx.strokeRect(W - 214, 50, 156, 130);
  ctx.textAlign = "center";
  ctx.font = "700 72px Georgia, serif";
  ctx.fillText(String(pieces), W - 136, 104);
  ctx.font = "600 24px 'Courier New', monospace";
  ctx.fillText("PCS", W - 136, 154);

  // distress: knock ink out like a worn rubber stamp
  const rand = makeRandom(pieces * 977 + 11);
  ctx.globalCompositeOperation = "destination-out";
  for (let k = 0; k < 5200; k++) {
    ctx.globalAlpha = 0.25 + rand() * 0.75;
    ctx.beginPath();
    ctx.arc(rand() * W, rand() * H, 0.6 + rand() * 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.5;
  for (let k = 0; k < 26; k++) {
    ctx.fillRect(rand() * W, rand() * H, 30 + rand() * 120, 2 + rand() * 3);
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  return c;
}

function makeBlobCanvas() {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(S / 2, S / 2, S * 0.05, S / 2, S / 2, S / 2);
  g.addColorStop(0, "rgba(40, 26, 8, 0.75)");
  g.addColorStop(0.55, "rgba(40, 26, 8, 0.32)");
  g.addColorStop(1, "rgba(40, 26, 8, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  return c;
}

/* --------------------------------------------------------- shared studio */

interface CrateEntry {
  host: HTMLElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  visible: boolean;
  dirty: boolean;
  update: (dt: number) => void;
  setRipeness: (r: RipenessId) => void;
  dispose: () => void;
}

interface SharedAssets {
  woodMats: THREE.MeshStandardMaterial[];
  ripeMats: THREE.MeshPhysicalMaterial[];
  semiMats: THREE.MeshPhysicalMaterial[];
  mangoGeo: THREE.BufferGeometry;
  stemGeo: THREE.CylinderGeometry;
  stemMat: THREE.MeshStandardMaterial;
  strawGeo: THREE.CylinderGeometry;
  strawMat: THREE.MeshStandardMaterial;
  nailGeo: THREE.CylinderGeometry;
  nailMat: THREE.MeshStandardMaterial;
  bedMat: THREE.MeshStandardMaterial;
  blobTex: THREE.CanvasTexture;
}

class CrateStudio {
  renderer: THREE.WebGLRenderer;
  env: THREE.Texture;
  assets: SharedAssets;
  entries = new Set<CrateEntry>();
  reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  private raf = 0;
  private running = false;
  private last = 0;

  constructor() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(1);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.env = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
    pmrem.dispose();

    this.assets = this.buildAssets();
  }

  private buildAssets(): SharedAssets {
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const tints: [number, number, number][] = [
      [1, 1, 1],
      [0.95, 0.93, 0.9],
      [1.04, 1.02, 0.98],
      [0.9, 0.88, 0.86],
    ];
    const woodMats = tints.map((tint, i) => {
      const { color, bump } = makeWoodCanvases(101 + i * 57, tint);
      const map = new THREE.CanvasTexture(color);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = maxAniso;
      const bumpMap = new THREE.CanvasTexture(bump);
      bumpMap.anisotropy = maxAniso;
      return new THREE.MeshStandardMaterial({
        map,
        bumpMap,
        bumpScale: 2.2,
        roughness: 0.8,
        metalness: 0,
      });
    });

    const skinMat = (p: SkinPalette, seed: number) => {
      const map = new THREE.CanvasTexture(makeSkinCanvas(p, seed));
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = maxAniso;
      return new THREE.MeshPhysicalMaterial({
        map,
        roughness: 0.46,
        clearcoat: 0.32,
        clearcoatRoughness: 0.42,
        sheen: 0.35,
        sheenRoughness: 0.6,
        sheenColor: new THREE.Color("#FFE3A3"),
      });
    };
    const ripeMats = [skinMat(RIPE, 3), skinMat(RIPE, 17), skinMat(RIPE, 29)];
    const semiMats = [skinMat(SEMI, 5), skinMat(SEMI, 23)];

    // Mango body: sphere with poles on X, deformed into a kidney/beak shape.
    const mangoGeo = new THREE.SphereGeometry(1, 48, 32);
    mangoGeo.rotateZ(Math.PI / 2); // +Y pole (canvas top = stem) moves to -X
    const p = mangoGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i);
      let y = p.getY(i);
      let z = p.getZ(i);
      const tipT = Math.max(0, x);
      const taper = 1 - 0.2 * tipT * tipT;
      y *= taper * 0.95;
      z *= taper * 0.84;
      y -= 0.2 * Math.max(0, x - 0.25) ** 2; // beak dips down
      y += 0.075 * Math.max(0, -x) * (y > 0 ? 1 : 0.35); // shoulder
      if (y < 0) y *= 0.9; // flatter belly
      y += 0.045 * (1 - x * x); // gentle curve
      x *= 1.32;
      p.setXYZ(i, x, y, z);
    }
    mangoGeo.computeVertexNormals();

    const stemGeo = new THREE.CylinderGeometry(0.05, 0.075, 0.16, 8);
    stemGeo.rotateZ(Math.PI / 2);
    const stemMat = new THREE.MeshStandardMaterial({ color: "#5A4A22", roughness: 0.75 });

    const strawGeo = new THREE.CylinderGeometry(1, 1, 1, 5, 1);
    const strawMat = new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0 });

    const nailGeo = new THREE.CylinderGeometry(0.0105, 0.0105, 0.005, 12);
    nailGeo.rotateX(Math.PI / 2);
    const nailMat = new THREE.MeshStandardMaterial({
      color: "#6E6A62",
      metalness: 0.75,
      roughness: 0.42,
    });

    const bedTex = new THREE.CanvasTexture(makeStrawBedCanvas(77));
    bedTex.colorSpace = THREE.SRGBColorSpace;
    bedTex.wrapS = bedTex.wrapT = THREE.RepeatWrapping;
    bedTex.anisotropy = maxAniso;
    const bedMat = new THREE.MeshStandardMaterial({
      map: bedTex,
      bumpMap: bedTex,
      bumpScale: 3,
      roughness: 0.95,
    });

    const blobTex = new THREE.CanvasTexture(makeBlobCanvas());

    return {
      woodMats,
      ripeMats,
      semiMats,
      mangoGeo,
      stemGeo,
      stemMat,
      strawGeo,
      strawMat,
      nailGeo,
      nailMat,
      bedMat,
      blobTex,
    };
  }

  add(entry: CrateEntry) {
    this.entries.add(entry);
    this.wake();
  }

  remove(entry: CrateEntry) {
    this.entries.delete(entry);
    entry.dispose();
    if (this.entries.size === 0) this.stop();
  }

  wake() {
    if (this.reduce) {
      this.renderDirty();
      return;
    }
    const anyVisible = [...this.entries].some((e) => e.visible);
    if (anyVisible && !this.running) {
      this.running = true;
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.tick);
    } else if (!anyVisible) {
      this.stop();
    }
  }

  private stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  private tick = (now: number) => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.tick);
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    for (const e of this.entries) {
      if (!e.visible) continue;
      e.update(dt);
      this.draw(e);
    }
  };

  renderDirty() {
    for (const e of this.entries) {
      if (e.visible && e.dirty) {
        e.update(0);
        this.draw(e);
        e.dirty = false;
      }
    }
  }

  private draw(e: CrateEntry) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(e.host.clientWidth * dpr));
    const h = Math.max(1, Math.round(e.host.clientHeight * dpr));
    if (e.canvas.width !== w || e.canvas.height !== h) {
      e.canvas.width = w;
      e.canvas.height = h;
    }
    const size = this.renderer.getSize(new THREE.Vector2());
    if (size.x !== w || size.y !== h) this.renderer.setSize(w, h, false);
    e.camera.aspect = w / h;
    e.camera.updateProjectionMatrix();
    this.renderer.render(e.scene, e.camera);
    e.ctx.clearRect(0, 0, w, h);
    e.ctx.drawImage(this.renderer.domElement, 0, 0, w, h);
  }
}

let studioSingleton: CrateStudio | null | undefined;
function getStudio(): CrateStudio | null {
  if (studioSingleton !== undefined) return studioSingleton;
  try {
    studioSingleton = new CrateStudio();
  } catch {
    studioSingleton = null;
  }
  return studioSingleton;
}

/* ------------------------------------------------------------ crate build */

function crateDims(pieces: number) {
  if (pieces <= 6) return { L: 1.45, D: 0.98, cols: 3, rows: 2 };
  if (pieces <= 12) return { L: 1.85, D: 1.22, cols: 4, rows: 3 };
  return { L: 2.35, D: 1.48, cols: 6, rows: 4 };
}

function buildCrateEntry(
  studio: CrateStudio,
  host: HTMLElement,
  canvas: HTMLCanvasElement,
  pieces: number,
  initialRipeness: RipenessId
): CrateEntry {
  const A = studio.assets;
  const rand = makeRandom(pieces * 131 + 7);
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(o: T) => {
    disposables.push(o);
    return o;
  };

  const scene = new THREE.Scene();
  scene.environment = studio.env;
  scene.environmentIntensity = 0.32;

  const camera = new THREE.PerspectiveCamera(28, 1.6, 0.1, 40);
  camera.position.set(0, 2.2, 3.75);
  camera.lookAt(0, 0.24, 0);

  scene.add(new THREE.HemisphereLight(0xfff4dc, 0x5a4020, 0.55));
  const key = new THREE.DirectionalLight(0xfff0d2, 2.3);
  key.position.set(-2.4, 4.2, 2.6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -2;
  key.shadow.camera.right = 2;
  key.shadow.camera.top = 2;
  key.shadow.camera.bottom = -2;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 12;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 5;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xffffff, 0.45);
  fill.position.set(3, 1.5, 2.5);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffb85c, 0.9);
  rim.position.set(1.5, 2.2, -3.5);
  scene.add(rim);

  // Ground: real shadow + soft contact occlusion
  const ground = new THREE.Mesh(
    track(new THREE.PlaneGeometry(10, 10)),
    track(new THREE.ShadowMaterial({ opacity: 0.26 }))
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const { L, D, cols, rows } = crateDims(pieces);
  const T = 0.045; // wall slat thickness
  const POST = 0.06;

  const blobMat = track(
    new THREE.MeshBasicMaterial({
      map: A.blobTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.9,
    })
  );
  const blob = new THREE.Mesh(track(new THREE.PlaneGeometry(L * 1.32, D * 1.45)), blobMat);
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.002;
  const blobPivot = new THREE.Group();
  blobPivot.add(blob);
  scene.add(blobPivot);

  const crate = new THREE.Group();
  scene.add(crate);

  /* ---- wood planks ---- */
  const plank = (
    sx: number,
    sy: number,
    sz: number,
    x: number,
    y: number,
    z: number,
    vertical = false
  ) => {
    const geo = track(new RoundedBoxGeometry(sx, sy, sz, 2, Math.min(sx, sy, sz) * 0.22));
    const uv = geo.attributes.uv;
    const su = 0.45 + rand() * 0.25;
    const sv = 0.5 + rand() * 0.3;
    const ou = rand() * (1 - su);
    const ov = rand() * (1 - sv);
    for (let i = 0; i < uv.count; i++) {
      let u = uv.getX(i);
      let v = uv.getY(i);
      if (vertical) [u, v] = [v, u];
      uv.setXY(i, ou + u * su, ov + v * sv);
    }
    const mesh = new THREE.Mesh(geo, A.woodMats[Math.floor(rand() * A.woodMats.length)]);
    mesh.position.set(x, y, z);
    mesh.rotation.z = (rand() - 0.5) * 0.004;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    crate.add(mesh);
    return mesh;
  };

  // bottom boards
  const bottomT = 0.05;
  const boardGap = 0.012;
  const boardW = (D - boardGap * 2) / 3;
  for (let i = 0; i < 3; i++) {
    plank(L, bottomT, boardW, 0, bottomT / 2, -D / 2 + boardW / 2 + i * (boardW + boardGap));
  }

  // runners underneath (lift the crate slightly like a real peti)
  const runnerH = 0.035;
  [-1, 1].forEach((s) => {
    plank(0.07, runnerH, D * 0.98, s * (L / 2 - 0.12), -runnerH / 2, 0, true);
  });
  crate.children.forEach((c) => (c.position.y += runnerH));

  // wall slats
  const slatH = 0.155;
  const slatGap = 0.04;
  const wallY0 = runnerH + bottomT;
  const rowsY = [0, 1, 2].map((i) => wallY0 + slatH / 2 + i * (slatH + slatGap));
  const topY = rowsY[2] + slatH / 2;

  rowsY.forEach((y) => {
    plank(L, slatH, T, 0, y, D / 2 - T / 2); // front
    plank(L, slatH, T, 0, y, -D / 2 + T / 2); // back
    plank(T, slatH, D - T * 2, L / 2 - T / 2, y, 0); // right end
    plank(T, slatH, D - T * 2, -L / 2 + T / 2, y, 0); // left end
  });

  // corner posts
  const postH = topY - wallY0;
  [-1, 1].forEach((sx) =>
    [-1, 1].forEach((sz) => {
      plank(
        POST,
        postH,
        POST,
        sx * (L / 2 - T - POST / 2),
        wallY0 + postH / 2,
        sz * (D / 2 - T - POST / 2),
        true
      );
    })
  );

  // galvanised nail heads
  const nailPositions: THREE.Vector3[] = [];
  const nailNormals: THREE.Vector3[] = [];
  rowsY.forEach((y) => {
    [-1, 1].forEach((sx) =>
      [-1, 1].forEach((sz) => {
        // long faces
        nailPositions.push(new THREE.Vector3(sx * (L / 2 - T - POST / 2), y, sz * (D / 2 + 0.0015)));
        nailNormals.push(new THREE.Vector3(0, 0, sz));
        // end faces
        nailPositions.push(new THREE.Vector3(sx * (L / 2 + 0.0015), y, sz * (D / 2 - T - POST / 2)));
        nailNormals.push(new THREE.Vector3(sx, 0, 0));
      })
    );
  });
  const nails = new THREE.InstancedMesh(A.nailGeo, A.nailMat, nailPositions.length);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const zAxis = new THREE.Vector3(0, 0, 1);
  nailPositions.forEach((pos, i) => {
    q.setFromUnitVectors(zAxis, nailNormals[i]);
    m4.compose(pos, q, new THREE.Vector3(1, 1, 1));
    nails.setMatrixAt(i, m4);
  });
  nails.castShadow = true;
  crate.add(nails);

  // stencil label (front + back)
  const labelTex = track(new THREE.CanvasTexture(makeLabelCanvas(pieces)));
  labelTex.colorSpace = THREE.SRGBColorSpace;
  labelTex.anisotropy = studio.renderer.capabilities.getMaxAnisotropy();
  const labelMat = track(
    new THREE.MeshStandardMaterial({
      map: labelTex,
      transparent: true,
      roughness: 0.9,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
  );
  const labelW = Math.min(L * 0.66, 1.4);
  const labelGeo = track(new THREE.PlaneGeometry(labelW, labelW * (230 / 900)));
  const front = new THREE.Mesh(labelGeo, labelMat);
  front.position.set(0, rowsY[1], D / 2 + 0.0012);
  crate.add(front);
  const back = new THREE.Mesh(labelGeo, labelMat);
  back.position.set(0, rowsY[1], -D / 2 - 0.0012);
  back.rotation.y = Math.PI;
  crate.add(back);

  /* ---- straw bed ---- */
  const innerL = L - T * 2 - 0.01;
  const innerD = D - T * 2 - 0.01;
  const cell = Math.min(innerL / cols, innerD / rows);
  const mangoR = (cell * 0.9) / 2.64;
  const bedY = Math.max(wallY0 + 0.08, topY + 0.03 - mangoR * 1.7);

  const bedGeo = track(new THREE.PlaneGeometry(innerL, innerD, 28, 18));
  const bn = makeNoise(pieces * 3 + 1);
  const bp = bedGeo.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    bp.setZ(i, (bn(bp.getX(i) * 6, bp.getY(i) * 6) - 0.5) * 0.04);
  }
  bedGeo.computeVertexNormals();
  const bed = new THREE.Mesh(bedGeo, A.bedMat);
  bed.rotation.x = -Math.PI / 2;
  bed.position.y = bedY;
  bed.receiveShadow = true;
  crate.add(bed);

  /* ---- mangoes ---- */
  const mangoes: THREE.Mesh[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const mesh = new THREE.Mesh(A.mangoGeo, A.ripeMats[0]);
      const s = mangoR * (0.93 + rand() * 0.12);
      mesh.scale.setScalar(s);
      const flip = rand() > 0.5 ? Math.PI : 0;
      mesh.rotation.set(
        (rand() - 0.5) * 0.25,
        flip + (rand() - 0.5) * 0.4,
        (rand() - 0.5) * 0.18
      );
      mesh.rotateX((rand() - 0.5) * 1.6); // show different sides of the blush
      mesh.position.set(
        -innerL / 2 + cell * (c + 0.5) + (rand() - 0.5) * cell * 0.06,
        bedY + s * 0.78,
        -innerD / 2 + (innerD / rows) * (r + 0.5) + (rand() - 0.5) * cell * 0.05
      );
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const stem = new THREE.Mesh(A.stemGeo, A.stemMat);
      stem.position.set(-1.36, 0.08, 0);
      mesh.add(stem);
      crate.add(mesh);
      mangoes.push(mesh);
    }
  }

  const setRipeness = (rp: RipenessId) => {
    const n = mangoes.length;
    mangoes.forEach((m, i) => {
      const ripe = rp === "ready" || (rp === "staggered" && i < Math.ceil(n / 2));
      const pool = ripe ? A.ripeMats : A.semiMats;
      m.material = pool[(i * 7 + 3) % pool.length];
    });
    entry.dirty = true;
    if (studio.reduce) studio.renderDirty();
  };

  /* ---- straw strands ---- */
  const strawCount = 300 + pieces * 9;
  const straw = new THREE.InstancedMesh(A.strawGeo, A.strawMat, strawCount);
  const strawCols = ["#EAD38E", "#DDBC6A", "#CDA650", "#F2E3AE", "#BF9844", "#E4C676"].map(
    (h) => new THREE.Color(h)
  );
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const eul = new THREE.Euler();
  for (let i = 0; i < strawCount; i++) {
    const kind = rand();
    const len = 0.1 + rand() * 0.3;
    const thick = 0.0042 + rand() * 0.0028;
    if (kind < 0.55) {
      // lying in the bed between fruit
      pos.set((rand() - 0.5) * innerL * 0.98, bedY + rand() * 0.035, (rand() - 0.5) * innerD * 0.98);
      eul.set(Math.PI / 2 + (rand() - 0.5) * 0.5, rand() * Math.PI, 0);
    } else if (kind < 0.82) {
      // tucked around the mangoes
      pos.set(
        (rand() - 0.5) * innerL * 0.95,
        bedY + mangoR * (0.2 + rand() * 0.9),
        (rand() - 0.5) * innerD * 0.95
      );
      eul.set(Math.PI / 2 + (rand() - 0.5) * 1.1, rand() * Math.PI, (rand() - 0.5) * 0.6);
    } else {
      // spilling over the rim
      const side = Math.floor(rand() * 4);
      const along = rand() - 0.5;
      const out = 0.02 + rand() * 0.06;
      if (side === 0) pos.set(along * L * 0.92, topY + 0.006, D / 2 - T / 2 + out * 0.5);
      if (side === 1) pos.set(along * L * 0.92, topY + 0.006, -D / 2 + T / 2 - out * 0.5);
      if (side === 2) pos.set(L / 2 - T / 2 + out * 0.5, topY + 0.006, along * D * 0.9);
      if (side === 3) pos.set(-L / 2 + T / 2 - out * 0.5, topY + 0.006, along * D * 0.9);
      const outward = side === 0 ? 0 : side === 1 ? Math.PI : side === 2 ? Math.PI / 2 : -Math.PI / 2;
      eul.set(Math.PI / 2 - 0.25 - rand() * 0.45, outward + (rand() - 0.5) * 0.9, 0, "YXZ");
    }
    q.setFromEuler(eul);
    scl.set(thick, len, thick);
    m4.compose(pos, q, scl);
    straw.setMatrixAt(i, m4);
    straw.setColorAt(i, strawCols[Math.floor(rand() * strawCols.length)]);
  }
  straw.receiveShadow = true;
  crate.add(straw);

  // a few loose strands on the floor
  const looseCount = 8;
  const loose = new THREE.InstancedMesh(A.strawGeo, A.strawMat, looseCount);
  for (let i = 0; i < looseCount; i++) {
    const a = rand() * Math.PI * 2;
    const rr = Math.max(L, D) * (0.55 + rand() * 0.25);
    pos.set(Math.cos(a) * rr, 0.004, Math.sin(a) * rr * 0.75);
    eul.set(Math.PI / 2, rand() * Math.PI, 0);
    q.setFromEuler(eul);
    scl.set(0.0045, 0.12 + rand() * 0.18, 0.0045);
    m4.compose(pos, q, scl);
    loose.setMatrixAt(i, m4);
    loose.setColorAt(i, strawCols[Math.floor(rand() * strawCols.length)]);
  }
  loose.receiveShadow = true;
  blobPivot.add(loose);

  /* ---- motion ---- */
  let angle = studio.reduce ? -0.5 : -0.95;
  let lift = 0;
  let hovered = false;
  const card = (host.closest("article") as HTMLElement | null) ?? host;
  const onEnter = () => (hovered = true);
  const onLeave = () => (hovered = false);
  card.addEventListener("pointerenter", onEnter);
  card.addEventListener("pointerleave", onLeave);

  const update = (dt: number) => {
    if (!studio.reduce) {
      if (hovered) {
        // turn to present the stencilled front and lift slightly
        const base = -0.42;
        const k = Math.round((angle - base) / (Math.PI * 2));
        angle = damp(angle, base + k * Math.PI * 2, 3.2, dt);
        lift = damp(lift, 0.08, 6, dt);
      } else {
        angle += dt * 0.32;
        lift = damp(lift, 0, 5, dt);
      }
    }
    crate.rotation.y = angle;
    crate.position.y = lift;
    blobPivot.rotation.y = angle;
    blobMat.opacity = 0.9 - lift * 4.5;
  };

  const entry: CrateEntry = {
    host,
    canvas,
    ctx: canvas.getContext("2d")!,
    scene,
    camera,
    visible: false,
    dirty: true,
    update,
    setRipeness,
    dispose: () => {
      card.removeEventListener("pointerenter", onEnter);
      card.removeEventListener("pointerleave", onLeave);
      nails.dispose();
      straw.dispose();
      loose.dispose();
      disposables.forEach((d) => d.dispose());
    },
  };

  setRipeness(initialRipeness);
  return entry;
}

/* ---------------------------------------------------------------- React */

interface RealisticCrate3DProps {
  pieces: number;
  ripeness?: RipenessId;
  height?: number;
  className?: string;
}

/**
 * Hyper-realistic wooden mango peti.
 * Slowly turns; when its card is hovered it turns to show the stencil and lifts.
 * Mango colours follow the `ripeness` prop.
 */
export const RealisticCrate3D: React.FC<RealisticCrate3DProps> = ({
  pieces,
  ripeness = "staggered",
  height = 176,
  className = "",
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const entryRef = useRef<CrateEntry | null>(null);
  const ripenessRef = useRef(ripeness);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const studio = getStudio();
    if (!studio) {
      setFallback(true);
      return;
    }
    const entry = buildCrateEntry(studio, host, canvas, pieces, ripenessRef.current);
    entryRef.current = entry;
    studio.add(entry);

    const io = new IntersectionObserver(
      ([e]) => {
        entry.visible = e.isIntersecting;
        entry.dirty = true;
        studio.wake();
      },
      { threshold: 0.02 }
    );
    io.observe(host);

    const ro = new ResizeObserver(() => {
      entry.dirty = true;
      if (studio.reduce) studio.renderDirty();
    });
    ro.observe(host);

    return () => {
      io.disconnect();
      ro.disconnect();
      studio.remove(entry);
      entryRef.current = null;
    };
  }, [pieces]);

  useEffect(() => {
    ripenessRef.current = ripeness;
    entryRef.current?.setRipeness(ripeness);
  }, [ripeness]);

  if (fallback) return <CrateCSSFallback pieces={pieces} />;

  return (
    <div
      ref={hostRef}
      role="img"
      aria-label={`Wooden mango crate holding ${pieces} Alphonso mangoes`}
      className={`relative w-full select-none ${className}`}
      style={{ height }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
};

export default RealisticCrate3D;
