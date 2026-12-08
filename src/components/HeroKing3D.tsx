import { useEffect, useRef, useState } from "react";
import type { MotionValue } from "framer-motion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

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

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const easeOutBack = (value: number, overshoot = 1.3) => {
  const t = clamp(value, 0, 1) - 1;
  return 1 + (overshoot + 1) * t * t * t + overshoot * t * t;
};

function shapeFromSvgPath(path: string) {
  const tokens = path.match(/[MLCZ]|-?\d+(?:\.\d+)?/g) ?? [];
  const shape = new THREE.Shape();
  const x = (value: string) => Number(value) - CX;
  const y = (value: string) => CY - Number(value);
  let i = 0;
  while (i < tokens.length) {
    const command = tokens[i++];
    if (command === "M") {
      shape.moveTo(x(tokens[i]), y(tokens[i + 1]));
      i += 2;
    } else if (command === "L") {
      shape.lineTo(x(tokens[i]), y(tokens[i + 1]));
      i += 2;
    } else if (command === "C") {
      shape.bezierCurveTo(
        x(tokens[i]), y(tokens[i + 1]), x(tokens[i + 2]), y(tokens[i + 3]),
        x(tokens[i + 4]), y(tokens[i + 5]),
      );
      i += 6;
    } else if (command === "Z") {
      shape.closePath();
    }
  }
  return shape;
}

function addGradient(geometry: THREE.BufferGeometry, stops: string[], gradient: (x: number, y: number) => number) {
  const positions = geometry.getAttribute("position");
  const colors = new Float32Array(positions.count * 3);
  const palette = stops.map((stop) => new THREE.Color(stop));
  const color = new THREE.Color();
  for (let i = 0; i < positions.count; i++) {
    const t = clamp(gradient(positions.getX(i), positions.getY(i)), 0, 1) * (palette.length - 1);
    const segment = Math.min(palette.length - 2, Math.floor(t));
    color.copy(palette[segment]).lerp(palette[segment + 1], t - segment);
    colors.set([color.r, color.g, color.b], i * 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
}

interface HeroKing3DProps {
  className?: string;
  /** 0 = hero in place, 1 = hero has scrolled away. */
  exitProgress?: MotionValue<number>;
}

function WebGLKingMark({ exitProgress }: HeroKing3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setWebglFailed(true);
      return;
    }
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.05;

    const disposable: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(item: T) => {
      disposable.push(item);
      return item;
    };
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.z = 14.2;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const environment = pmrem.fromScene(room, 0.04);
    scene.environment = environment.texture;
    scene.environmentIntensity = 0.25;
    room.dispose();
    scene.add(new THREE.HemisphereLight(0xfff6dd, 0x6b4a1c, 0.9));
    const keyLight = new THREE.DirectionalLight(0xfff3d6, 2.3);
    keyLight.position.set(-5, 6, 9);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.35);
    fillLight.position.set(5, 1, 8);
    scene.add(fillLight);
    const rimLight = new THREE.DirectionalLight(0xffb347, 1);
    rimLight.position.set(6, -3, -5);
    scene.add(rimLight);

    const rig = new THREE.Group();
    const logo = new THREE.Group();
    logo.scale.setScalar(0.0125);
    rig.add(logo);
    const orbit = new THREE.Group();
    rig.add(orbit);
    scene.add(rig);

    const surface = { roughness: 0.38, metalness: 0, clearcoat: 0.65, clearcoatRoughness: 0.2, envMapIntensity: 0.12 };
    const frontMaterial = track(new THREE.MeshPhysicalMaterial({ ...surface, vertexColors: true }));
    const sideMaterial = track(new THREE.MeshPhysicalMaterial({ ...surface, vertexColors: true, color: "#FFD9A6" }));
    const leafFront = track(new THREE.MeshPhysicalMaterial({ ...surface, vertexColors: true }));
    const leafSide = track(new THREE.MeshPhysicalMaterial({ ...surface, vertexColors: true, color: "#BFE8B0" }));
    const veinMaterial = track(new THREE.MeshStandardMaterial({ color: "#0B3D0B", roughness: 0.55 }));
    const mangoStops = ["#FFE94F", "#FFC21A", "#F7940A", "#E26A00"];
    const leafStops = ["#63E64A", "#22961F", "#0C4F0C"];
    const mangoGradient = (x: number, y: number) => ((x + CX - 75) * 0.6 + (CY - y - 125) * 0.8) / 365;
    const leafGradient = (x: number, y: number) => ((x + CX - 290) * 0.6 + (CY - y - 56) * 0.8) / 185;

    const parts: { group: THREE.Group; home: THREE.Vector3; offset: THREE.Vector3; rotation: THREE.Euler; delay: number }[] = [];
    const buildPart = (
      path: string,
      config: { depth: number; bevel: number; bevelThickness: number; z: number; leaf?: boolean; offset: [number, number, number]; rotation: [number, number, number]; delay: number },
    ) => {
      const geometry = new THREE.ExtrudeGeometry(shapeFromSvgPath(path), {
        depth: config.depth,
        bevelEnabled: true,
        bevelThickness: config.bevelThickness,
        bevelSize: config.bevel,
        bevelOffset: -config.bevel,
        bevelSegments: 5,
        curveSegments: 14,
        steps: 1,
      });
      geometry.translate(0, 0, -config.depth / 2);
      addGradient(geometry, config.leaf ? leafStops : mangoStops, config.leaf ? leafGradient : mangoGradient);
      geometry.computeVertexNormals();
      track(geometry);
      geometry.computeBoundingBox();
      const home = geometry.boundingBox!.getCenter(new THREE.Vector3());
      geometry.translate(-home.x, -home.y, -home.z);
      home.z += config.z;
      const group = new THREE.Group();
      group.add(new THREE.Mesh(geometry, config.leaf ? [leafFront, leafSide] : [frontMaterial, sideMaterial]));
      logo.add(group);
      const part = {
        group,
        home,
        offset: new THREE.Vector3(...config.offset),
        rotation: new THREE.Euler(...config.rotation),
        delay: config.delay,
      };
      parts.push(part);
      return part;
    };

    const leaf = buildPart(PATHS.leaf, { depth: 16, bevel: 3.2, bevelThickness: 4, z: 8, leaf: true, offset: [230, 300, 420], rotation: [0.6, -1.3, -0.9], delay: 0.15 });
    const veinGeometry = track(new THREE.ExtrudeGeometry(shapeFromSvgPath(PATHS.vein), { depth: 2, bevelEnabled: false, curveSegments: 12 }));
    veinGeometry.translate(-leaf.home.x, -leaf.home.y, 16 / 2 + 4 - 1.2);
    leaf.group.add(new THREE.Mesh(veinGeometry, veinMaterial));
    const letter = { depth: 40, bevel: 4.2, bevelThickness: 6, z: 0 };
    buildPart(PATHS.K, { ...letter, offset: [-430, -140, -320], rotation: [-0.8, 1.4, 0.5], delay: 0.3 });
    buildPart(PATHS.I, { ...letter, offset: [-230, -420, 480], rotation: [1.2, -0.6, -0.35], delay: 0.45 });
    buildPart(PATHS.N, { ...letter, offset: [20, 440, -560], rotation: [-1.4, 0.3, 0.2], delay: 0.6 });
    buildPart(PATHS.G, { ...letter, offset: [450, -80, 360], rotation: [0.5, -1.6, -0.5], delay: 0.75 });

    const cubeGeometry = track(new RoundedBoxGeometry(1, 1, 1, 5, 0.2));
    const floatingLeafGeometry = track(new THREE.ExtrudeGeometry(shapeFromSvgPath(PATHS.leaf), { depth: 5, bevelEnabled: true, bevelSize: 2, bevelThickness: 2, bevelSegments: 2, curveSegments: 10 }));
    floatingLeafGeometry.computeBoundingBox();
    const floatingLeafCenter = floatingLeafGeometry.boundingBox!.getCenter(new THREE.Vector3());
    floatingLeafGeometry.translate(-floatingLeafCenter.x, -floatingLeafCenter.y, -floatingLeafCenter.z);
    floatingLeafGeometry.scale(0.012, 0.012, 0.012);
    const cubeMaterials = ["#FFC43A", "#FFAE1F", "#F7920F"].map((color) => track(new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2, envMapIntensity: 0.15, transparent: true })));
    const floatingLeafMaterial = track(new THREE.MeshPhysicalMaterial({ color: "#318446", roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.25, envMapIntensity: 0.12, transparent: true, side: THREE.DoubleSide }));
    const spots: [number, number, number, number][] = [
      [-3, 1.55, -0.6, 0.42], [-3.3, -0.35, 0.8, 0.28], [-2.6, -1.95, -0.2, 0.48],
      [3.05, 1.7, 0.5, 0.32], [3.35, 0.05, -0.9, 0.44], [2.7, -1.85, 0.7, 0.36],
      [-1.25, 2.65, -1.4, 0.28], [1.35, -2.7, -1.2, 0.34],
    ];
    const floaters: { mesh: THREE.Object3D; x: number; y: number; z: number; size: number; speed: number; phase: number; rx: number; ry: number; delay: number }[] = spots.map(([x, y, z, size], i) => {
      const mesh = new THREE.Mesh(cubeGeometry, cubeMaterials[i % cubeMaterials.length]);
      mesh.position.set(x, y, z);
      mesh.rotation.set(i * 1.3, i * 0.7, i * 0.4);
      orbit.add(mesh);
      return { mesh, x, y, z, size, speed: 0.6 + (i % 4) * 0.17, phase: i * 1.9, rx: 0.25 + (i % 3) * 0.12, ry: 0.3 + (i % 5) * 0.09, delay: 0.9 + i * 0.07 };
    });
    const leafSpots: [number, number, number, number][] = [
      [-2.3, 2.1, -0.8, 0.25], [2.45, 1.25, 0.2, 0.21], [0.2, -2.55, -0.5, 0.24],
    ];
    leafSpots.forEach(([x, y, z, size], i) => {
      const mesh = new THREE.Mesh(floatingLeafGeometry, floatingLeafMaterial);
      mesh.position.set(x, y, z);
      mesh.rotation.set(0.3 + i * 0.4, i * 0.9, -0.3 + i * 0.25);
      orbit.add(mesh);
      floaters.push({ mesh, x, y, z, size, speed: 0.55 + i * 0.12, phase: i * 1.7, rx: 0.22, ry: 0.3, delay: 1.15 + i * 0.1 });
    });

    const pointer = { x: 0, y: 0 };
    let rotationX = 0;
    let rotationY = 0;
    let spin = 0;
    let spinTarget = 0;
    let time = reducedMotion ? 30 : 0;
    let raf = 0;
    let running = false;
    let last = 0;
    const update = (dt: number) => {
      const rawExit = reducedMotion ? 0 : exitProgress ? clamp(exitProgress.get(), 0, 1) : 0;
      const exit = rawExit * rawExit * (3 - 2 * rawExit);
      const exitScale = 1 - exit * 0.78;

      for (const part of parts) {
        const entrance = easeOutBack((time - part.delay) / 1.2);
        const remaining = 1 - entrance;
        const entranceScale = 0.3 + 0.7 * clamp((time - part.delay) / 0.55, 0, 1);
        part.group.visible = time >= part.delay && exit < 0.985;
        part.group.position.set(
          part.home.x + part.offset.x * remaining + part.offset.x * exit * 0.72,
          part.home.y + part.offset.y * remaining + part.offset.y * exit * 0.72,
          part.home.z + part.offset.z * remaining + part.offset.z * exit * 0.72,
        );
        part.group.rotation.set(
          part.rotation.x * remaining + part.rotation.x * exit * 1.8,
          part.rotation.y * remaining + part.rotation.y * exit * 1.8,
          part.rotation.z * remaining + part.rotation.z * exit * 1.8,
        );
        part.group.scale.setScalar(entranceScale * exitScale);
      }

      const float = reducedMotion ? 0 : Math.sin(time * 0.9) * 0.12;
      rig.position.y = float - exit * 1.25;
      rig.rotation.z = -exit * 0.16;

      const targetY = pointer.x * 0.5 + (reducedMotion ? -0.2 : Math.sin(time * 0.5) * 0.2);
      const targetX = pointer.y * 0.3 + (reducedMotion ? 0.06 : Math.sin(time * 0.37) * 0.05);
      rotationY += (targetY - rotationY) * (1 - Math.exp(-4.5 * dt));
      rotationX += (targetX - rotationX) * (1 - Math.exp(-4.5 * dt));
      spin += (spinTarget - spin) * (1 - Math.exp(-3.2 * dt));
      if (reducedMotion) {
        rotationY = targetY;
        rotationX = targetX;
      }
      logo.rotation.set(rotationX + exit * 0.28, rotationY + spin + exit * 1.15, -exit * 0.12);
      logo.scale.setScalar(0.0125 * (1 - exit * 0.16));

      orbit.rotation.y = -pointer.x * 0.14 + (reducedMotion ? 0 : Math.sin(time * 0.25) * 0.22) + exit * 1.7;
      orbit.rotation.x = pointer.y * 0.08 + exit * 0.45;
      for (const material of cubeMaterials) material.opacity = 1 - exit * 0.72;
      floatingLeafMaterial.opacity = 1 - exit * 0.72;
      for (const floater of floaters) {
        const entranceScale = easeOutBack((time - floater.delay) / 0.7, 1.7);
        floater.mesh.visible = time >= floater.delay && exit < 0.985;
        floater.mesh.scale.setScalar(Math.max(0.0001, entranceScale) * floater.size * (1 - exit * 0.96));
        floater.mesh.position.x = floater.x * (1 + exit * 1.45);
        floater.mesh.position.z = floater.z * (1 + exit * 1.9);
        floater.mesh.position.y = floater.y +
          (reducedMotion ? 0 : Math.sin(time * floater.speed + floater.phase) * 0.14) +
          (floater.y >= 0 ? 1 : -1) * exit * 2.1;
        if (!reducedMotion) {
          floater.mesh.rotation.x += dt * floater.rx * (1 + exit * 2.5);
          floater.mesh.rotation.y += dt * floater.ry * (1 + exit * 2.5);
        }
      }

      const shadow = shadowRef.current;
      if (shadow) {
        shadow.style.transform = `translateX(-50%) scale(${(1 - float * 0.9 - exit * 0.45).toFixed(3)})`;
        shadow.style.opacity = Math.max(0, 0.5 - float * 1.1 - exit * 0.5).toFixed(3);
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
      if (running || reducedMotion) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = 14.2 / Math.min(1, camera.aspect);
      camera.updateProjectionMatrix();
      if (!running) { update(0); renderer.render(scene, camera); }
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();
    const onPointerMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointer.x = clamp((event.clientX - (rect.left + rect.width / 2)) / (window.innerWidth / 2), -1, 1);
      pointer.y = clamp((event.clientY - (rect.top + rect.height / 2)) / (window.innerHeight / 2), -1, 1);
    };
    const onSpin = () => { spinTarget += Math.PI * 2; };
    const intersection = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !document.hidden) start(); else stop();
    }, { threshold: 0.02 });
    intersection.observe(host);
    if (!reducedMotion) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      canvas.addEventListener("pointerdown", onSpin);
    }

    return () => {
      stop();
      intersection.disconnect();
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onSpin);
      disposable.forEach((item) => item.dispose());
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [exitProgress]);

  return (
    <div ref={hostRef} className="relative h-full w-full">
      {webglFailed ? (
        <img src="/king-of-fruits-logo.webp" alt="King of Fruits" className="h-full w-full object-contain" />
      ) : (
        <>
          <div
            ref={shadowRef}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[9%] left-1/2 z-10 h-[6%] w-[46%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(60,40,10,0.42)_0%,rgba(60,40,10,0.16)_45%,transparent_72%)] blur-md"
          />
          <canvas ref={canvasRef} role="img" aria-label="Interactive three-dimensional King of Fruits mango logo" className="absolute inset-0 h-full w-full cursor-pointer" style={{ touchAction: "pan-y" }} />
        </>
      )}
    </div>
  );
}

export function HeroKing3D({ className = "", exitProgress }: HeroKing3DProps) {
  return (
    <div className={`absolute inset-0 flex items-center justify-center ${className}`}>
      <div className="absolute inset-[4%] flex items-center justify-center">
        <WebGLKingMark exitProgress={exitProgress} />
      </div>
    </div>
  );
}
