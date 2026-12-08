/**
 * ============================================================================
 * KING OF FRUITS — SINGLE-FILE 3D MANGO HERO
 * ============================================================================
 *
 * Everything for the hero lives in this one file:
 *   - Real Three.js extruded K-I-N-G mango logo
 *   - Letter-by-letter spring entrance
 *   - Cursor tilt, idle float, click/tap spin, scroll rotation
 *   - Floating 3D mango cubes and leaves
 *   - Word-by-word 3D headline entrance
 *   - Flat SVG fallback when WebGL is unavailable
 *   - All required CSS keyframes and font setup
 *
 * INSTALL (if not already installed):
 *   npm install three framer-motion lucide-react
 *
 * Tailwind CSS is used for layout utilities.
 *
 * USAGE:
 *   import MangoHero from "./components/MangoHero";
 *
 *   export default function Page() {
 *     return (
 *       <MangoHero
 *         onReserve={() => console.log("Reserve clicked")}
 *         storeHref="#store"
 *       />
 *     );
 *   }
 *
 * The component is responsive and respects prefers-reduced-motion.
 * ============================================================================
 */

import React, { useEffect, useId, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  motion,
  MotionConfig,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  ArrowRight,
  MapPin,
  MousePointerClick,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
} from "lucide-react";


const MANGO_HERO_STYLES = `
@import url("https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,300;0,6..72,400;1,6..72,300;1,6..72,400&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap");

.mh-hero {
  font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  background: #FAF7F2;
  color: #182016;
  isolation: isolate;
}
.mh-hero .font-serif {
  font-family: "Newsreader", Georgia, Cambria, "Times New Roman", serif;
}
.mh-hero .font-mono {
  font-family: "DM Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
}
.mh-hero ::selection {
  background: rgba(245, 158, 11, 0.22);
  color: #182016;
}
.mh-hero canvas {
  display: block;
}

@keyframes mh-spin {
  to { transform: rotate(360deg); }
}
@keyframes mh-float {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, -11px, 0); }
}
@keyframes mh-ping {
  0% { transform: scale(1); opacity: 0.7; }
  100% { transform: scale(2.6); opacity: 0; }
}

.mh-spin-slow {
  animation: mh-spin 70s linear infinite;
}
.mh-spin-reverse {
  animation: mh-spin 95s linear infinite reverse;
}
.mh-float {
  animation: mh-float 6s ease-in-out infinite;
}
.mh-ping {
  animation: mh-ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;
}

@media (prefers-reduced-motion: reduce) {
  .mh-spin-slow,
  .mh-spin-reverse,
  .mh-float,
  .mh-ping {
    animation: none;
  }
}
`;

/* Logo artboard is 500 x 500. These are the same outlines as the flat logo. */
const CX = 263;
const CY = 244;

const PATHS = {
  leaf: "M 289 60 L 312 56 C 318 63, 322 69, 325 74 C 364 59, 414 58, 445 85 C 466 105, 471 142, 466 186 C 446 156, 418 142, 386 133 C 356 125, 338 104, 326 88 C 328 99, 330 109, 333 118 L 307 114 C 307 92, 301 74, 289 60 Z",
  vein: "M 346 83 C 384 84, 424 103, 448 143 C 419 119, 384 103, 346 83 Z",
  K: "M 123 279 C 92 304, 56 328, 55 357 C 54 378, 69 395, 88 404 C 89 378, 93 357, 101 343 C 109 360, 108 386, 97 411 C 112 419, 128 424, 144 427 C 155 405, 158 378, 150 353 C 144 339, 136 333, 126 328 C 149 317, 165 299, 169 275 C 172 256, 165 238, 155 225 C 143 240, 135 258, 132 278 C 129 294, 121 307, 111 317 C 115 303, 119 290, 123 279 Z",
  I: "M 159 216 C 165 202, 171 191, 178 182 C 202 202, 213 242, 216 296 C 219 344, 219 390, 218 431 C 195 432, 172 431, 151 428 C 165 402, 174 368, 177 332 C 180 288, 176 248, 159 216 Z",
  N: "M 184 173 C 200 155, 217 140, 234 131 L 295 278 L 247 125 C 274 119, 303 119, 330 124 C 311 162, 305 212, 310 264 C 315 312, 332 352, 357 381 C 338 395, 319 406, 299 414 L 248 252 L 287 418 C 267 426, 246 430, 224 431 C 226 386, 225 338, 222 290 C 219 236, 208 196, 184 173 Z",
  G: "M 337 129 C 388 139, 429 175, 442 227 L 387 227 C 383 198, 372 185, 359 186 C 346 187, 344 218, 349 258 C 353 292, 365 320, 380 318 C 391 316, 394 293, 386 278 C 382 271, 374 272, 372 279 C 370 285, 364 283, 362 272 C 360 260, 361 246, 367 240 L 449 240 C 444 298, 414 347, 364 375 C 338 344, 321 302, 316 254 C 311 204, 318 160, 337 129 Z",
};

/** Turns an SVG path (M / L / C / Z, absolute) into a centred, y-up shape. */
function shapeFromPath(d: string): THREE.Shape {
  const tokens = d.match(/[MLCZ]|-?\d+(?:\.\d+)?/g) ?? [];
  const shape = new THREE.Shape();
  const X = (v: string) => Number(v) - CX;
  const Y = (v: string) => CY - Number(v);
  let i = 0;
  while (i < tokens.length) {
    const cmd = tokens[i++];
    if (cmd === "M") {
      shape.moveTo(X(tokens[i]), Y(tokens[i + 1]));
      i += 2;
    } else if (cmd === "L") {
      shape.lineTo(X(tokens[i]), Y(tokens[i + 1]));
      i += 2;
    } else if (cmd === "C") {
      shape.bezierCurveTo(
        X(tokens[i]),
        Y(tokens[i + 1]),
        X(tokens[i + 2]),
        Y(tokens[i + 3]),
        X(tokens[i + 4]),
        Y(tokens[i + 5])
      );
      i += 6;
    } else if (cmd === "Z") {
      shape.closePath();
    }
  }
  return shape;
}

/** Paints a gradient into the geometry as vertex colours. */
function paint(
  geo: THREE.BufferGeometry,
  stops: THREE.Color[],
  tOf: (x: number, y: number) => number
) {
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const t = Math.min(1, Math.max(0, tOf(pos.getX(i), pos.getY(i))));
    const seg = t * (stops.length - 1);
    const i0 = Math.min(stops.length - 2, Math.floor(seg));
    c.copy(stops[i0]).lerp(stops[i0 + 1], seg - i0);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const damp = (cur: number, target: number, lambda: number, dt: number) =>
  cur + (target - cur) * (1 - Math.exp(-lambda * dt));
const easeOutBack = (u: number, k = 1.3) => {
  const v = clamp(u, 0, 1) - 1;
  return 1 + (k + 1) * v * v * v + k * v * v;
};

interface Part {
  group: THREE.Group;
  home: THREE.Vector3;
  off: THREE.Vector3;
  rot: THREE.Euler;
  delay: number;
}

interface Floater {
  mesh: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  size: number;
  speed: number;
  phase: number;
  rx: number;
  ry: number;
  delay: number;
}

interface HeroMango3DProps {
  className?: string;
  /** 0 = hero in place, 1 = hero has scrolled away. */
  exitProgress?: MotionValue<number>;
}

/**
 * Real-time 3D King of Fruits logo.
 * - assembles itself letter by letter on load
 * - turns toward the cursor, floats, and spins when clicked
 * - rotates gently as the page scrolls
 * - scatters and fades out when the hero scrolls away
 */
const HeroMango3D: React.FC<HeroMango3DProps> = ({
  className = "",
  exitProgress,
}) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.05;

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 14.2);

    // Soft studio reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const envRT = pmrem.fromScene(room, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.25;
    room.dispose();

    scene.add(new THREE.HemisphereLight(0xfff6dd, 0x6b4a1c, 0.45));
    const key = new THREE.DirectionalLight(0xfff3d6, 1.9);
    key.position.set(-5, 6, 9);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xffffff, 0.35);
    fill.position.set(5, 1, 8);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffb347, 1.0);
    rim.position.set(6, -3, -5);
    scene.add(rim);

    const rig = new THREE.Group();
    scene.add(rig);
    const logo = new THREE.Group();
    logo.scale.setScalar(0.0105);
    rig.add(logo);
    const orbit = new THREE.Group();
    rig.add(orbit);

    // ---------------------------------------------------------- materials
    const glossy = {
      roughness: 0.4,
      metalness: 0,
      clearcoat: 0.8,
      clearcoatRoughness: 0.18,
    };
    const mangoFace = track(
      new THREE.MeshPhysicalMaterial({ ...glossy, vertexColors: true })
    );
    const mangoSide = track(
      new THREE.MeshPhysicalMaterial({
        ...glossy,
        vertexColors: true,
        color: new THREE.Color("#FFD9A6"),
      })
    );
    const leafFace = track(
      new THREE.MeshPhysicalMaterial({ ...glossy, vertexColors: true })
    );
    const leafSide = track(
      new THREE.MeshPhysicalMaterial({
        ...glossy,
        vertexColors: true,
        color: new THREE.Color("#BFE8B0"),
      })
    );
    const veinMat = track(
      new THREE.MeshStandardMaterial({ color: "#0B3D0B", roughness: 0.55 })
    );

    const mangoStops = ["#FFE94F", "#FFC21A", "#F7940A", "#E26A00"].map(
      (h) => new THREE.Color(h)
    );
    const leafStops = ["#63E64A", "#22961F", "#0C4F0C"].map(
      (h) => new THREE.Color(h)
    );
    const mangoT = (x: number, y: number) =>
      ((x + CX - 75) * 0.6 + (CY - y - 125) * 0.8) / 365;
    const leafT = (x: number, y: number) =>
      ((x + CX - 290) * 0.6 + (CY - y - 56) * 0.8) / 185;

    // ---------------------------------------------------------- logo parts
    const parts: Part[] = [];

    const buildPart = (
      d: string,
      opts: {
        depth: number;
        bevel: number;
        bevelThickness: number;
        z: number;
        mats: THREE.Material[];
        stops: THREE.Color[];
        tOf: (x: number, y: number) => number;
        off: [number, number, number];
        rot: [number, number, number];
        delay: number;
      }
    ) => {
      let geo: THREE.BufferGeometry = new THREE.ExtrudeGeometry(
        shapeFromPath(d),
        {
          depth: opts.depth,
          bevelEnabled: true,
          bevelThickness: opts.bevelThickness,
          bevelSize: opts.bevel,
          bevelOffset: -opts.bevel, // keep the outline exactly on the logo shape
          bevelSegments: 5,
          curveSegments: 14,
          steps: 1,
        }
      );
      geo.translate(0, 0, -opts.depth / 2);
      paint(geo, opts.stops, opts.tOf);
      geo = toCreasedNormals(geo, Math.PI / 4.5);
      track(geo);

      geo.computeBoundingBox();
      const home = geo.boundingBox!.getCenter(new THREE.Vector3());
      geo.translate(-home.x, -home.y, -home.z);
      home.z += opts.z;

      const group = new THREE.Group();
      group.add(new THREE.Mesh(geo, opts.mats));
      logo.add(group);

      const part: Part = {
        group,
        home,
        off: new THREE.Vector3(...opts.off),
        rot: new THREE.Euler(...opts.rot),
        delay: opts.delay,
      };
      parts.push(part);
      return part;
    };

    const letter = { depth: 40, bevel: 4.2, bevelThickness: 6, z: 0 };
    const mangoMats = [mangoFace, mangoSide];

    const leafPart = buildPart(PATHS.leaf, {
      depth: 16,
      bevel: 3.2,
      bevelThickness: 4,
      z: 8,
      mats: [leafFace, leafSide],
      stops: leafStops,
      tOf: leafT,
      off: [230, 300, 420],
      rot: [0.6, -1.3, -0.9],
      delay: 0.15,
    });

    // Leaf vein sits just proud of the leaf face
    {
      const veinGeo = track(
        new THREE.ExtrudeGeometry(shapeFromPath(PATHS.vein), {
          depth: 2,
          bevelEnabled: false,
          curveSegments: 12,
        })
      );
      const leafFront = 16 / 2 + 4; // half depth + bevel thickness
      veinGeo.translate(
        -leafPart.home.x,
        -leafPart.home.y,
        leafFront - 1.2
      );
      leafPart.group.add(new THREE.Mesh(veinGeo, veinMat));
    }

    buildPart(PATHS.K, {
      ...letter,
      mats: mangoMats,
      stops: mangoStops,
      tOf: mangoT,
      off: [-430, -140, -320],
      rot: [-0.8, 1.4, 0.5],
      delay: 0.3,
    });
    buildPart(PATHS.I, {
      ...letter,
      mats: mangoMats,
      stops: mangoStops,
      tOf: mangoT,
      off: [-230, -420, 480],
      rot: [1.2, -0.6, -0.35],
      delay: 0.45,
    });
    buildPart(PATHS.N, {
      ...letter,
      mats: mangoMats,
      stops: mangoStops,
      tOf: mangoT,
      off: [20, 440, -560],
      rot: [-1.4, 0.3, 0.2],
      delay: 0.6,
    });
    buildPart(PATHS.G, {
      ...letter,
      mats: mangoMats,
      stops: mangoStops,
      tOf: mangoT,
      off: [450, -80, 360],
      rot: [0.5, -1.6, -0.5],
      delay: 0.75,
    });

    // ---------------------------------------------------------- floating fruit
    const floaters: Floater[] = [];
    const cubeGeo = track(new RoundedBoxGeometry(1, 1, 1, 5, 0.2));
    const cubeMats = ["#FFC43A", "#FFAE1F", "#F7920F"].map((hex) =>
      track(
        new THREE.MeshPhysicalMaterial({
          color: hex,
          roughness: 0.3,
          clearcoat: 0.8,
          clearcoatRoughness: 0.2,
        })
      )
    );
    const cubeSpots: [number, number, number, number][] = [
      [-3.0, 1.55, -0.6, 0.42],
      [-3.3, -0.35, 0.8, 0.28],
      [-2.6, -1.95, -0.2, 0.48],
      [3.05, 1.7, 0.5, 0.32],
      [3.35, 0.05, -0.9, 0.44],
      [2.7, -1.85, 0.7, 0.36],
      [-1.25, 2.65, -1.4, 0.28],
      [1.35, -2.7, -1.2, 0.34],
      [0.35, 2.95, -2.0, 0.24],
      [-0.7, -2.95, 0.4, 0.22],
    ];
    cubeSpots.forEach(([x, y, z, size], i) => {
      const mesh = new THREE.Mesh(cubeGeo, cubeMats[i % cubeMats.length]);
      mesh.position.set(x, y, z);
      mesh.rotation.set(i * 1.3, i * 0.7, i * 0.4);
      orbit.add(mesh);
      floaters.push({
        mesh,
        x,
        y,
        z,
        size,
        speed: 0.6 + (i % 4) * 0.17,
        phase: i * 1.9,
        rx: 0.25 + (i % 3) * 0.12,
        ry: 0.3 + (i % 5) * 0.09,
        delay: 0.9 + i * 0.07,
      });
    });

    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, -0.5);
    leafShape.quadraticCurveTo(0.36, 0, 0, 0.5);
    leafShape.quadraticCurveTo(-0.36, 0, 0, -0.5);
    const smallLeafGeo = track(
      new THREE.ExtrudeGeometry(leafShape, {
        depth: 0.05,
        bevelEnabled: false,
        curveSegments: 14,
      })
    );
    const smallLeafMat = track(
      new THREE.MeshPhysicalMaterial({
        color: "#2F9E2B",
        roughness: 0.45,
        clearcoat: 0.5,
        side: THREE.DoubleSide,
      })
    );
    const leafSpots: [number, number, number, number][] = [
      [-2.15, 2.5, 0.5, 0.8],
      [2.55, -2.6, -0.4, 0.95],
      [3.2, 2.75, -1.3, 0.7],
    ];
    leafSpots.forEach(([x, y, z, size], i) => {
      const mesh = new THREE.Mesh(smallLeafGeo, smallLeafMat);
      mesh.position.set(x, y, z);
      mesh.rotation.set(0.4 + i, 0.6 * i, 0.9 - i * 0.8);
      orbit.add(mesh);
      floaters.push({
        mesh,
        x,
        y,
        z,
        size,
        speed: 0.5 + i * 0.15,
        phase: i * 2.4 + 1,
        rx: 0.18,
        ry: 0.35 + i * 0.1,
        delay: 1.2 + i * 0.12,
      });
    });

    // ---------------------------------------------------------- animation
    const pointer = { x: 0, y: 0 };
    let rotX = 0;
    let rotY = 0;
    let spin = 0;
    let spinTarget = 0;
    let scrollK = 0;
    let time = reduce ? 30 : 0;
    let raf = 0;
    let running = false;
    let last = 0;

    const update = (dt: number) => {
      // Smooth scroll-exit progress. The pieces retrace their entrance paths,
      // scatter farther outward, rotate, shrink and disappear as the hero leaves.
      const rawExit = exitProgress ? clamp(exitProgress.get(), 0, 1) : 0;
      const exit = rawExit * rawExit * (3 - 2 * rawExit);
      const exitScale = 1 - exit * 0.78;

      for (const p of parts) {
        const e = easeOutBack((time - p.delay) / 1.2);
        const k = 1 - e;
        const enterScale = 0.3 + 0.7 * clamp((time - p.delay) / 0.55, 0, 1);

        p.group.visible = time >= p.delay && exit < 0.985;
        p.group.position.set(
          p.home.x + p.off.x * k + p.off.x * exit * 0.72,
          p.home.y + p.off.y * k + p.off.y * exit * 0.72,
          p.home.z + p.off.z * k + p.off.z * exit * 0.72
        );
        p.group.rotation.set(
          p.rot.x * k + p.rot.x * exit * 1.8,
          p.rot.y * k + p.rot.y * exit * 1.8,
          p.rot.z * k + p.rot.z * exit * 1.8
        );
        p.group.scale.setScalar(enterScale * exitScale);
      }

      const float = reduce ? 0 : Math.sin(time * 0.9) * 0.12;
      rig.position.y = float + scrollK * 0.3 - exit * 1.25;
      rig.rotation.z = -exit * 0.16;

      const targetY =
        pointer.x * 0.5 +
        (reduce ? -0.2 : Math.sin(time * 0.5) * 0.2) +
        scrollK * 0.8;
      const targetX =
        pointer.y * 0.3 + (reduce ? 0.06 : Math.sin(time * 0.37) * 0.05);
      rotY = damp(rotY, targetY, 4.5, dt);
      rotX = damp(rotX, targetX, 4.5, dt);
      spin = damp(spin, spinTarget, 3.2, dt);
      if (reduce) {
        rotY = targetY;
        rotX = targetX;
      }
      logo.rotation.set(
        rotX + exit * 0.28,
        rotY + spin + exit * 1.15,
        -exit * 0.12
      );
      logo.scale.setScalar(0.0105 * (1 - exit * 0.16));

      orbit.rotation.y =
        -pointer.x * 0.14 +
        (reduce ? 0 : Math.sin(time * 0.25) * 0.22) +
        exit * 1.7;
      orbit.rotation.x = pointer.y * 0.08 + exit * 0.45;

      for (const f of floaters) {
        const s = easeOutBack((time - f.delay) / 0.7, 1.7);
        f.mesh.visible = time >= f.delay && exit < 0.985;
        f.mesh.scale.setScalar(
          Math.max(0.0001, s) * f.size * (1 - exit * 0.96)
        );
        f.mesh.position.x = f.x * (1 + exit * 1.45);
        f.mesh.position.z = f.z * (1 + exit * 1.9);
        f.mesh.position.y =
          f.y +
          (reduce ? 0 : Math.sin(time * f.speed + f.phase) * 0.14) +
          (f.y >= 0 ? 1 : -1) * exit * 2.1;
        if (!reduce) {
          f.mesh.rotation.x += dt * f.rx * (1 + exit * 2.5);
          f.mesh.rotation.y += dt * f.ry * (1 + exit * 2.5);
        }
      }

      const shadow = shadowRef.current;
      if (shadow) {
        shadow.style.transform = `translateX(-50%) scale(${(
          1 -
          float * 0.9 -
          exit * 0.45
        ).toFixed(3)})`;
        shadow.style.opacity = Math.max(
          0,
          0.5 - float * 1.1 - exit * 0.5
        ).toFixed(3);
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      time += dt;
      update(dt);
      renderer.render(scene, camera);
    };
    const start = () => {
      if (running || reduce) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const resize = () => {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = 14.2 / Math.min(1, camera.aspect);
      camera.updateProjectionMatrix();
      if (!running) {
        update(0);
        renderer.render(scene, camera);
      }
    };
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    const onPointerMove = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      pointer.x = clamp(
        (e.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.5),
        -1,
        1
      );
      pointer.y = clamp(
        (e.clientY - (r.top + r.height / 2)) / (window.innerHeight * 0.5),
        -1,
        1
      );
    };
    // How far the stage sits above (+) or below (-) the middle of the screen
    const onScroll = () => {
      const r = wrap.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      scrollK = clamp((vh / 2 - (r.top + r.height / 2)) / vh, -1, 1);
    };
    const onSpin = () => {
      spinTarget += Math.PI * 2;
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else if (inView) start();
    };

    let inView = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView && !document.hidden) start();
        else stop();
      },
      { threshold: 0.02 }
    );
    io.observe(wrap);

    if (!reduce) {
      onScroll();
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
      canvas.addEventListener("pointerdown", onSpin);
      document.addEventListener("visibilitychange", onVisibility);
    }

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      canvas.removeEventListener("pointerdown", onSpin);
      document.removeEventListener("visibilitychange", onVisibility);
      disposables.forEach((d) => d.dispose());
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [exitProgress]);

  return (
    <div ref={wrapRef} className={className || "relative"}>
      {failed ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <FlatMangoLogo size={300} variant="floating" />
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Interactive 3D King of Fruits mango logo"
          className="absolute inset-0 h-full w-full cursor-pointer"
          style={{ touchAction: "pan-y" }}
        />
      )}
      <div
        ref={shadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[9%] left-1/2 h-[6%] w-[46%] rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(60,40,10,0.42)_0%,rgba(60,40,10,0.16)_45%,transparent_72%)] blur-md"
        style={{ transform: "translateX(-50%)", opacity: 0.5 }}
      />
    </div>
  );
};

interface FlatMangoLogoProps {
  size?: number | string;
  variant?: "floating" | "emblem";
  className?: string;
}

const FlatMangoLogo: React.FC<FlatMangoLogoProps> = ({
  size = 56,
  variant = "floating",
  className = "",
}) => {
  const uid = useId().replace(/:/g, "");
  const sizeValue = typeof size === "number" ? `${size}px` : size;

  const mangoGradId = `mlogo-grad-${uid}`;
  const mangoRimId = `mlogo-rim-${uid}`;
  const leafGradId = `mlogo-leaf-${uid}`;

  return (
    <div
      style={{ width: sizeValue, height: sizeValue }}
      className={`inline-flex items-center justify-center shrink-0 select-none ${className}`}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 500 500"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="King of Fruits Logo"
        className="w-full h-full object-contain overflow-visible"
      >
        <defs>
          <linearGradient id={mangoGradId} x1="14%" y1="14%" x2="86%" y2="88%">
            <stop offset="0%" stopColor="#FFF259" />
            <stop offset="24%" stopColor="#FFCA14" />
            <stop offset="62%" stopColor="#F79400" />
            <stop offset="100%" stopColor="#DC6400" />
          </linearGradient>
          <linearGradient id={mangoRimId} x1="10%" y1="8%" x2="82%" y2="88%">
            <stop offset="0%" stopColor="#FFFAD1" stopOpacity="0.95" />
            <stop offset="38%" stopColor="#FFD84D" stopOpacity="0.55" />
            <stop offset="75%" stopColor="#C95200" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#8F3500" stopOpacity="0.7" />
          </linearGradient>
          <linearGradient id={leafGradId} x1="10%" y1="10%" x2="90%" y2="92%">
            <stop offset="0%" stopColor="#5BE344" />
            <stop offset="42%" stopColor="#20911D" />
            <stop offset="100%" stopColor="#0A470A" />
          </linearGradient>
        </defs>

        {variant === "emblem" && (
          <rect
            x="12"
            y="12"
            width="476"
            height="476"
            rx="116"
            fill="#0E120D"
          />
        )}

        {/* Emerald Stem & Curved Leaf */}
        <path
          fill={`url(#${leafGradId})`}
          stroke="#68EC51"
          strokeOpacity="0.45"
          strokeWidth="2.4"
          strokeLinejoin="round"
          d="M 289 60 L 312 56 C 318 63, 322 69, 325 74 C 364 59, 414 58, 445 85 C 466 105, 471 142, 466 186 C 446 156, 418 142, 386 133 C 356 125, 338 104, 326 88 C 328 99, 330 109, 333 118 L 307 114 C 307 92, 301 74, 289 60 Z"
        />
        <path
          fill="#062B06"
          opacity="0.88"
          d="M 346 83 C 384 84, 424 103, 448 143 C 419 119, 384 103, 346 83 Z"
        />

        {/* Sculpted Golden K · I · N · G Alphonso Segments */}
        <path
          fill={`url(#${mangoGradId})`}
          stroke={`url(#${mangoRimId})`}
          strokeWidth="3.2"
          strokeLinejoin="round"
          d="M 123 279 C 92 304, 56 328, 55 357 C 54 378, 69 395, 88 404 C 89 378, 93 357, 101 343 C 109 360, 108 386, 97 411 C 112 419, 128 424, 144 427 C 155 405, 158 378, 150 353 C 144 339, 136 333, 126 328 C 149 317, 165 299, 169 275 C 172 256, 165 238, 155 225 C 143 240, 135 258, 132 278 C 129 294, 121 307, 111 317 C 115 303, 119 290, 123 279 Z"
        />
        <path
          fill={`url(#${mangoGradId})`}
          stroke={`url(#${mangoRimId})`}
          strokeWidth="3.2"
          strokeLinejoin="round"
          d="M 159 216 C 165 202, 171 191, 178 182 C 202 202, 213 242, 216 296 C 219 344, 219 390, 218 431 C 195 432, 172 431, 151 428 C 165 402, 174 368, 177 332 C 180 288, 176 248, 159 216 Z"
        />
        <path
          fill={`url(#${mangoGradId})`}
          stroke={`url(#${mangoRimId})`}
          strokeWidth="3.2"
          strokeLinejoin="round"
          d="M 184 173 C 200 155, 217 140, 234 131 L 295 278 L 247 125 C 274 119, 303 119, 330 124 C 311 162, 305 212, 310 264 C 315 312, 332 352, 357 381 C 338 395, 319 406, 299 414 L 248 252 L 287 418 C 267 426, 246 430, 224 431 C 226 386, 225 338, 222 290 C 219 236, 208 196, 184 173 Z"
        />
        <path
          fill={`url(#${mangoGradId})`}
          stroke={`url(#${mangoRimId})`}
          strokeWidth="3.2"
          strokeLinejoin="round"
          d="M 337 129 C 388 139, 429 175, 442 227 L 387 227 C 383 198, 372 185, 359 186 C 346 187, 344 218, 349 258 C 353 292, 365 320, 380 318 C 391 316, 394 293, 386 278 C 382 271, 374 272, 372 279 C 370 285, 364 283, 362 272 C 360 260, 361 246, 367 240 L 449 240 C 444 298, 414 347, 364 375 C 338 344, 321 302, 316 254 C 311 204, 318 160, 337 129 Z"
        />
      </svg>
    </div>
  );
};

interface MangoHeroProps {
  /** Called when the primary reserve button is clicked. */
  onReserve?: () => void;
  /** Optional anchor for the secondary store button. */
  storeHref?: string;
  /** Optional DOM id for the hero section. */
  id?: string;
}


export const MangoHero: React.FC<MangoHeroProps> = ({
  onReserve,
  storeHref = "#jogeshwari",
  id = "mango-hero",
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [desktop, setDesktop] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches
  );
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [requested3D, setRequested3D] = useState(false);

  useEffect(() => {
    const width = window.matchMedia("(min-width: 1024px)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateWidth = () => setDesktop(width.matches);
    const updateMotion = () => setReducedMotion(motion.matches);
    width.addEventListener("change", updateWidth);
    motion.addEventListener("change", updateMotion);
    return () => {
      width.removeEventListener("change", updateWidth);
      motion.removeEventListener("change", updateMotion);
    };
  }, []);
  const show3D = (desktop && !reducedMotion) || requested3D;
  const animateIntro = desktop && !reducedMotion;
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  // Scroll-linked cinematic exit for the 3D stage.
  const stageY = useTransform(scrollYProgress, [0, 1], [0, -150]);
  const stageScale = useTransform(scrollYProgress, [0, 0.65, 1], [1, 0.94, 0.68]);
  const stageRotate = useTransform(scrollYProgress, [0, 1], [0, -9]);
  const stageOpacity = useTransform(
    scrollYProgress,
    [0, 0.52, 0.88],
    [1, 1, 0]
  );
  const ringsOpacity = useTransform(
    scrollYProgress,
    [0, 0.35, 0.75],
    [1, 0.75, 0]
  );
  const labelsOpacity = useTransform(
    scrollYProgress,
    [0, 0.28, 0.62],
    [1, 1, 0]
  );
  const hintOpacity = useTransform(
    scrollYProgress,
    [0, 0.2, 0.45],
    [1, 1, 0]
  );

  // The copy lifts away more gently than the 3D sculpture.
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -72]);
  const copyOpacity = useTransform(
    scrollYProgress,
    [0, 0.62, 0.9],
    [1, 1, 0]
  );
  const glowScale = useTransform(scrollYProgress, [0, 1], [1, 1.5]);
  const glowOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.15]);

  return (
    <MotionConfig reducedMotion="user">
    <style>{MANGO_HERO_STYLES}</style>
    <section
      ref={sectionRef}
      id={id}
      className="mh-hero relative overflow-hidden border-b border-[#182016]/[0.08]"
    >
      {/* Warm ambient light */}
      <motion.div
        aria-hidden="true"
        style={{ scale: glowScale, opacity: glowOpacity }}
        className="pointer-events-none absolute -top-48 right-[-12%] h-[720px] w-[720px] rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.24)_0%,rgba(245,158,11,0.07)_45%,transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-30%] left-[-10%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(30,122,34,0.10)_0%,transparent_68%)]"
      />

      <div className="relative mx-auto w-full max-w-none px-5 pb-14 pt-3 sm:px-8 sm:pb-20 sm:pt-12 xl:px-12 2xl:px-16">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-8 xl:gap-12">
          {/* ---------------- Left: copy ---------------- */}
          <motion.div
            style={{ y: copyY, opacity: copyOpacity }}
            className="space-y-7 lg:col-span-5"
          >
            <motion.div
              initial={animateIntro ? { opacity: 0, y: 18 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#182016]/[0.08] bg-[#F2ECE1] px-3 py-1.5 sm:gap-2 sm:px-3.5"
            >
              <span className="relative flex h-1.5 w-1.5 shrink-0 sm:h-2 sm:w-2">
                <span className="mh-ping absolute inline-flex h-full w-full rounded-full bg-[#1E7A22]" />
                <span className="relative inline-flex h-full w-full rounded-full bg-[#1E7A22]" />
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.06em] text-[#3A4335] sm:text-[11px] sm:tracking-[0.14em]">
                <span className="sm:hidden">Seasonal Hapus · Jogeshwari West</span>
                <span className="hidden sm:inline">Seasonal Alphonso · Jogeshwari West · Mumbai</span>
              </span>
            </motion.div>

            <h1 className="font-serif text-[36px] font-light leading-[1.08] tracking-[-0.024em] text-[#182016] sm:text-[56px] lg:text-[64px] xl:text-[72px] 2xl:text-[78px]">
              <span className="block sm:hidden">King of <em className="font-normal text-[#B45309]">Fruits</em></span>
              <span className="hidden sm:inline">King of <em className="font-normal text-[#B45309]">Fruits</em>.<br />Alphonso mangoes in Mumbai</span>
              <span className="mt-1 block text-[27px] font-normal leading-[1.1] sm:hidden">Alphonso mangoes in Mumbai</span>
            </h1>

            <motion.p
              initial={animateIntro ? { opacity: 0, y: 22 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-xl text-[15px] leading-[1.65] text-[#555E50] sm:text-[18px] sm:leading-[1.72]"
            >
              Ratnagiri and Devgad Hapus, naturally ripened in hay. We are based
              in <strong className="font-medium text-[#182016]">Jogeshwari West</strong>
              {" "}and offer same-day Mumbai delivery in mango season when stock
              and your route allow. Message us to confirm today's harvest.
            </motion.p>

            <motion.div
              initial={animateIntro ? { opacity: 0, y: 20 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.82, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-2.5 pt-1 sm:flex sm:flex-wrap sm:items-center sm:gap-3.5"
            >
              <motion.button
                type="button"
                onClick={onReserve}
                whileHover={{ y: -3, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="group inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#182016] px-6 py-3.5 text-[14.5px] font-medium text-[#FAF7F2] shadow-[0_14px_30px_-12px_rgba(24,32,22,0.55)] transition-colors hover:bg-[#283525] sm:w-auto sm:justify-start sm:px-7"
              >
                <span>Enquire about Alphonso</span>
                <ArrowRight className="h-4 w-4 text-[#F59E0B] transition-transform duration-300 group-hover:translate-x-1" />
              </motion.button>

              <motion.a
                href={storeHref}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#182016]/18 px-5 py-3.5 text-[14px] font-medium text-[#182016] transition-colors hover:bg-[#F2ECE1] sm:w-auto sm:justify-start"
              >
                <Store className="h-4 w-4 text-[#666F60]" />
                <span>Find us in Jogeshwari West</span>
              </motion.a>
            </motion.div>

            <motion.div
              initial={animateIntro ? { opacity: 0, y: 20 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.95, ease: [0.22, 1, 0.36, 1] }}
              className="grid max-w-lg grid-cols-3 items-start gap-x-2 border-t border-[#182016]/[0.08] pt-4 sm:gap-4 sm:pt-6"
            >
              <div className="min-w-0">
                <ShieldCheck className="h-4 w-4 text-[#1E3A1E] sm:hidden" />
                <p className="mt-1 flex items-center gap-1 whitespace-nowrap font-mono text-[9.5px] font-medium leading-tight text-[#182016] sm:mt-0 sm:gap-1.5 sm:text-[12.5px]">
                  <ShieldCheck className="hidden h-4 w-4 shrink-0 text-[#1E3A1E] sm:block" />
                  Zero Carbide
                </p>
                <p className="mt-1 text-[9px] leading-[1.35] text-[#6E7768] sm:mt-0.5 sm:text-[12px]">
                  100% natural hay-ripened
                </p>
              </div>
              <div className="min-w-0 sm:border-l sm:border-[#182016]/[0.08] sm:pl-4">
                <Truck className="h-4 w-4 text-[#B45309] sm:hidden" />
                <p className="mt-1 flex items-center gap-1 whitespace-nowrap font-mono text-[9.5px] font-medium leading-tight text-[#182016] sm:mt-0 sm:gap-1.5 sm:text-[12.5px]">
                  <Truck className="hidden h-4 w-4 shrink-0 text-[#B45309] sm:block" />
                  Same-Day
                </p>
                <p className="mt-1 text-[9px] leading-[1.35] text-[#6E7768] sm:mt-0.5 sm:text-[12px]">
                  Ask about your PIN
                </p>
              </div>
              <div className="min-w-0 sm:border-l sm:border-[#182016]/[0.08] sm:pl-4">
                <MapPin className="h-4 w-4 text-[#182016] sm:hidden" />
                <p className="mt-1 flex items-center gap-1 whitespace-nowrap font-mono text-[9.5px] font-medium leading-tight text-[#182016] sm:mt-0 sm:gap-1.5 sm:text-[12.5px]">
                  <MapPin className="hidden h-4 w-4 shrink-0 text-[#182016] sm:block" />
                  Jogeshwari West
                </p>
                <p className="mt-1 text-[9px] leading-[1.35] text-[#6E7768] sm:mt-0.5 sm:text-[12px]">
                  Shastri Nagar · 400102
                </p>
              </div>
            </motion.div>
          </motion.div>

          {/* ---------------- Right: live 3D logo ---------------- */}
          <motion.div
            style={{
              y: stageY,
              opacity: stageOpacity,
              scale: stageScale,
              rotate: stageRotate,
            }}
            className="hidden lg:col-span-7 lg:block"
          >
            <motion.div
              initial={animateIntro ? { opacity: 0, scale: 0.92 } : false}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="h-full"
            >
            <div className="relative mx-auto aspect-square w-full max-w-[360px] sm:max-w-[520px] lg:max-w-[720px] xl:max-w-[1100px] 2xl:max-w-[1200px]">
              {/* Slow orbit rings */}
              <motion.div
                aria-hidden="true"
                style={{ opacity: ringsOpacity }}
                className="mh-spin-slow absolute inset-[6%] rounded-full border border-dashed border-[#182016]/[0.13]"
              >
                <span className="absolute left-1/2 top-[-5px] h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#F59E0B] shadow-[0_0_14px_rgba(245,158,11,0.8)]" />
              </motion.div>
              <motion.div
                aria-hidden="true"
                style={{ opacity: ringsOpacity }}
                className="mh-spin-reverse absolute inset-[17%] rounded-full border border-[#182016]/[0.07]"
              >
                <span className="absolute bottom-[10%] left-[6%] h-2 w-2 rounded-full bg-[#1E7A22]" />
              </motion.div>
              <div
                aria-hidden="true"
                className="absolute inset-[16%] rounded-full bg-[radial-gradient(circle,rgba(255,200,70,0.42)_0%,rgba(255,200,70,0.10)_55%,transparent_72%)] blur-2xl"
              />

              {show3D ? (
                <HeroMango3D
                  className="absolute inset-0"
                  exitProgress={scrollYProgress}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setRequested3D(true)}
                  aria-label="Load interactive 3D King of Fruits logo"
                  className="absolute inset-0 flex cursor-pointer items-center justify-center"
                >
                  <FlatMangoLogo size="86%" />
                </button>
              )}

              {/* Floating labels */}
              <motion.div
                style={{ opacity: labelsOpacity }}
                className="mh-float pointer-events-none absolute left-[1%] top-[11%] hidden items-center sm:inline-flex gap-1.5 rounded-full border border-[#182016]/[0.08] bg-[#FAF7F2]/95 px-3 py-1.5 font-mono text-[11px] text-[#182016] shadow-[0_10px_24px_-12px_rgba(24,32,22,0.45)]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#B45309]" />
                Ratnagiri &amp; Devgad
              </motion.div>
              <motion.div
                className="mh-float pointer-events-none absolute right-[0%] top-[30%] hidden rounded-full bg-[#182016] sm:block px-3 py-1.5 font-mono text-[11px] text-[#FDE68A] shadow-[0_10px_24px_-12px_rgba(24,32,22,0.6)]"
                style={{ opacity: labelsOpacity, animationDelay: "-2.2s" }}
              >
                Hay-ripened Hapus
              </motion.div>
              <motion.div
                className="mh-float pointer-events-none absolute bottom-[15%] left-[3%] hidden items-center sm:inline-flex gap-1.5 rounded-full border border-[#1E7A22]/25 bg-[#EBF2EB] px-3 py-1.5 font-mono text-[11px] text-[#1E3A1E] shadow-[0_10px_24px_-12px_rgba(24,32,22,0.4)]"
                style={{ opacity: labelsOpacity, animationDelay: "-4s" }}
              >
                <Truck className="h-3.5 w-3.5" />
                Same-day in season
              </motion.div>

              <motion.div
                style={{ opacity: hintOpacity }}
                className="pointer-events-none absolute bottom-[1%] left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#7A8374]"
              >
                <MousePointerClick className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Move to tilt · click to spin</span>
                <span className="sm:hidden">{show3D ? "Tap the mango to spin" : "Tap the mango for 3D"}</span>
              </motion.div>
            </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
    </MotionConfig>
  );
};

export default MangoHero;
