import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { type MotionValue } from "framer-motion";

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
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center"
        >
          {/* WebGL unavailable: a plain mango orb, never the old flat logo. */}
          <div className="relative h-[58%] w-[58%] rounded-full bg-[radial-gradient(circle_at_32%_28%,#FFF08A_0%,#FFC21A_42%,#F7940A_70%,#DC6400_100%)] shadow-[0_34px_60px_-30px_rgba(220,100,0,0.6)]">
            <span className="absolute -right-[4%] -top-[7%] h-[32%] w-[44%] rotate-[18deg] rounded-[100%_0_100%_0] bg-gradient-to-br from-[#5BE344] via-[#20911D] to-[#0A470A]" />
            <span className="absolute left-[22%] top-[18%] h-[16%] w-[22%] rounded-full bg-white/35 blur-[6px]" />
          </div>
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
export default HeroMango3D;
