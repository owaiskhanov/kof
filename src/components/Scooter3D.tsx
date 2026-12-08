import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useScroll } from "framer-motion";
import { Truck } from "lucide-react";

/* ==========================================================================
   Disney / Pixar-inspired 3D Delivery Scooter — "Jogeshwari to your door"
   --------------------------------------------------------------------------
   - Curvaceous vintage Vespa silhouette: continuous beveled step-through
     unibody, plump teardrop side cowls with chrome spears, cream horn tie,
     swept front fender, and chunky whitewall tires with rotating lug hubs
   - Expressive handlebar nacelle with chrome-bezel round headlight, warm
     light cone, mini speedometer dial, tinted windscreen, stitched caramel
     leather grips, brake levers, and lollipop chrome mirrors
   - Quilted caramel saddle with cream piping, chrome grab-rail, ruby
     taillight, MH-02 plate, and rear chrome rack carrying a strapped wooden
     Alphonso mango peti with golden straw & swaying mango leaf
   - Storybook endpoints: scalloped emerald-and-cream Jogeshwari market
     awning on the left; warm cream arched Mumbai doorway with potted plant
     and glowing porch lantern on the right
   - Expressive animation: scroll-driven ride with true wheel roll, playful
     acceleration pitch & squash-stretch bounce, fluffy cartoon exhaust
     puffs, and click/tap cheerful hop + headlight flash
   ========================================================================== */

interface Scooter3DProps {
  className?: string;
  /** The element whose scroll position drives the ride. */
  scrollTarget: React.RefObject<HTMLElement | null>;
}

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const damp = (cur: number, target: number, lambda: number, dt: number) =>
  cur + (target - cur) * (1 - Math.exp(-lambda * dt));

function makeRadialGlowCanvas(inner: string, mid: string, outer: string) {
  const S = 128;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(S / 2, S / 2, 2, S / 2, S / 2, S / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.45, mid);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  return c;
}

/** Soft vertical fade texture for the headlight beam cone (bright apex -> invisible far edge). */
function makeBeamGradientCanvas() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "rgba(255, 232, 165, 0.9)");
  g.addColorStop(0.32, "rgba(255, 214, 118, 0.42)");
  g.addColorStop(0.75, "rgba(255, 200, 95, 0.08)");
  g.addColorStop(1, "rgba(255, 200, 95, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 256);
  return c;
}

function makePlateCanvas() {
  const c = document.createElement("canvas");
  c.width = 160;
  c.height = 96;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#FFF8E7";
  ctx.fillRect(0, 0, 160, 96);
  ctx.strokeStyle = "#1E2A1E";
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 150, 86);
  ctx.fillStyle = "#1E2A1E";
  ctx.font = "bold 28px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("MH·02", 80, 34);
  ctx.fillStyle = "#B45309";
  ctx.font = "bold 30px Georgia, serif";
  ctx.fillText("KING", 80, 68);
  return c;
}

function makeSpeedoCanvas() {
  const S = 128;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#FFF9EC";
  ctx.beginPath();
  ctx.arc(64, 64, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#3A3224";
  ctx.lineWidth = 4;
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * 0.78 + (i / 8) * Math.PI * 1.44;
    ctx.beginPath();
    ctx.moveTo(64 + Math.cos(a) * 42, 64 + Math.sin(a) * 42);
    ctx.lineTo(64 + Math.cos(a) * 53, 64 + Math.sin(a) * 53);
    ctx.stroke();
  }
  ctx.strokeStyle = "#D9461F";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(64, 64);
  ctx.lineTo(94, 38);
  ctx.stroke();
  ctx.fillStyle = "#2A241A";
  ctx.beginPath();
  ctx.arc(64, 64, 7, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

function makeMiniCrateStencil() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#D2A262";
  ctx.fillRect(0, 0, 256, 128);
  // subtle plank lines
  ctx.fillStyle = "rgba(95, 58, 22, 0.25)";
  ctx.fillRect(0, 41, 256, 4);
  ctx.fillRect(0, 84, 256, 4);
  // vintage red-brown stamp
  ctx.strokeStyle = "rgba(104, 30, 16, 0.85)";
  ctx.lineWidth = 5;
  ctx.strokeRect(18, 18, 220, 92);
  ctx.fillStyle = "rgba(104, 30, 16, 0.9)";
  ctx.font = "bold 46px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("KING", 128, 56);
  ctx.font = "bold 18px monospace";
  ctx.fillText("ALPHONSO · MUMBAI", 128, 92);
  return c;
}

function makeAwningCanvas() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const stripes = 6;
  const sw = 256 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#1C5A27" : "#FFF6E3";
    ctx.fillRect(i * sw, 0, sw + 1, 128);
  }
  // subtle warm fabric shading near bottom edge
  const g = ctx.createLinearGradient(0, 90, 0, 128);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(24,20,10,0.16)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);
  return c;
}

interface Puff {
  mesh: THREE.Mesh;
  mat: THREE.MeshStandardMaterial;
  age: number;
  life: number;
  vx: number;
  vy: number;
  vz: number;
  active: boolean;
}

export const Scooter3D: React.FC<Scooter3DProps> = ({
  className = "",
  scrollTarget,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [failed, setFailed] = useState(false);

  const { scrollYProgress } = useScroll({
    target: scrollTarget,
    offset: ["start 90%", "end 24%"],
  });

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(o: T) => {
      disposables.push(o);
      return o;
    };

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(26, 2.5, 0.1, 40);
    camera.position.set(0.1, 1.06, 4.35);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const envRT = pmrem.fromScene(room, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.36;
    room.dispose();
    disposables.push(envRT);
    pmrem.dispose();

    // Pixar warm-key / cool-sky-fill / sunlit-rim lighting setup
    scene.add(new THREE.HemisphereLight(0xfff6e5, 0x7b5630, 0.72));

    const key = new THREE.DirectionalLight(0xfff1d6, 2.35);
    key.position.set(-2.6, 5.2, 3.8);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 512);
    key.shadow.camera.left = -3.8;
    key.shadow.camera.right = 3.8;
    key.shadow.camera.top = 2.2;
    key.shadow.camera.bottom = -1.8;
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 14;
    key.shadow.bias = -0.0007;
    key.shadow.normalBias = 0.02;
    key.shadow.radius = 4;
    scene.add(key);

    const skyFill = new THREE.DirectionalLight(0xd9ecff, 0.52);
    skyFill.position.set(3.5, 2.2, 2.6);
    scene.add(skyFill);

    const rim = new THREE.DirectionalLight(0xffbe55, 1.15);
    rim.position.set(1.2, 2.8, -3.8);
    scene.add(rim);

    // ---------------------------------------------------------- materials
    const lacquerGold = track(
      new THREE.MeshPhysicalMaterial({
        color: "#F08C0B",
        roughness: 0.2,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.09,
        sheen: 0.22,
        sheenColor: new THREE.Color("#FFE08A"),
      })
    );
    const lacquerCream = track(
      new THREE.MeshPhysicalMaterial({
        color: "#FFF6E3",
        roughness: 0.26,
        metalness: 0.02,
        clearcoat: 0.85,
        clearcoatRoughness: 0.14,
      })
    );
    const chrome = track(
      new THREE.MeshPhysicalMaterial({
        color: "#F2F4F7",
        roughness: 0.14,
        metalness: 0.92,
        clearcoat: 0.6,
      })
    );
    const leather = track(
      new THREE.MeshPhysicalMaterial({
        color: "#8A471E",
        roughness: 0.62,
        metalness: 0,
        sheen: 0.55,
        sheenRoughness: 0.55,
        sheenColor: new THREE.Color("#C9824A"),
      })
    );
    const leatherDark = track(
      new THREE.MeshStandardMaterial({ color: "#54290E", roughness: 0.72 })
    );
    const rubber = track(
      new THREE.MeshStandardMaterial({ color: "#211F1D", roughness: 0.9 })
    );
    const whitewallMat = track(
      new THREE.MeshStandardMaterial({ color: "#FAF1DC", roughness: 0.68 })
    );
    const wood = track(
      new THREE.MeshStandardMaterial({ color: "#C99654", roughness: 0.84 })
    );
    const woodDark = track(
      new THREE.MeshStandardMaterial({ color: "#8B5E2E", roughness: 0.88 })
    );
    const mangoMat = track(
      new THREE.MeshPhysicalMaterial({
        color: "#FFA91A",
        roughness: 0.34,
        clearcoat: 0.5,
        clearcoatRoughness: 0.26,
        sheen: 0.35,
        sheenColor: new THREE.Color("#FFE49E"),
      })
    );
    const mangoBlushMat = track(
      new THREE.MeshPhysicalMaterial({
        color: "#F37E1C",
        roughness: 0.36,
        clearcoat: 0.45,
        clearcoatRoughness: 0.28,
      })
    );
    const leafMat = track(
      new THREE.MeshPhysicalMaterial({
        color: "#2F9E34",
        roughness: 0.4,
        clearcoat: 0.45,
        side: THREE.DoubleSide,
      })
    );
    const windscreenMat = track(
      new THREE.MeshPhysicalMaterial({
        color: "#E4F4FF",
        roughness: 0.08,
        metalness: 0,
        transmission: 0.72,
        transparent: true,
        opacity: 0.45,
        clearcoat: 1,
        side: THREE.DoubleSide,
      })
    );
    const rubyMat = track(
      new THREE.MeshPhysicalMaterial({
        color: "#E02826",
        emissive: new THREE.Color("#C41A18"),
        emissiveIntensity: 0.95,
        roughness: 0.16,
        clearcoat: 1,
      })
    );
    const amberBulbMat = track(
      new THREE.MeshStandardMaterial({
        color: "#FFB300",
        emissive: new THREE.Color("#FF8F00"),
        emissiveIntensity: 0.75,
        roughness: 0.22,
      })
    );
    const headGlassMat = track(
      new THREE.MeshStandardMaterial({
        color: "#FFFBE8",
        emissive: new THREE.Color("#FFE59B"),
        emissiveIntensity: 1.85,
        roughness: 0.15,
      })
    );

    const makeGlowMat = (inner: string, mid: string, outer: string) => {
      const tex = track(
        new THREE.CanvasTexture(makeRadialGlowCanvas(inner, mid, outer))
      );
      tex.colorSpace = THREE.SRGBColorSpace;
      return track(
        new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
    };

    const setShadow = (obj: THREE.Object3D, cast = true, recv = true) => {
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.castShadow = cast;
          child.receiveShadow = recv;
        }
      });
    };

    /* ------------------------------------------- ground & storybook road -- */
    const shadowGround = new THREE.Mesh(
      track(new THREE.PlaneGeometry(12, 4.5)),
      track(new THREE.ShadowMaterial({ opacity: 0.22 }))
    );
    shadowGround.rotation.x = -Math.PI / 2;
    shadowGround.receiveShadow = true;
    scene.add(shadowGround);

    // Subtle warm sunlit road ribbon
    const roadMat = track(
      new THREE.MeshStandardMaterial({
        color: "#E7DFCE",
        roughness: 0.95,
        transparent: true,
        opacity: 0.65,
      })
    );
    const road = new THREE.Mesh(
      track(new RoundedBoxGeometry(5.55, 0.016, 0.62, 2, 0.008)),
      roadMat
    );
    road.position.set(0, -0.004, 0);
    road.receiveShadow = true;
    scene.add(road);

    // Dashed centerline marks
    const dashGeo = track(new RoundedBoxGeometry(0.14, 0.012, 0.036, 1, 0.004));
    const dashMat = track(
      new THREE.MeshStandardMaterial({ color: "#9C8F74", roughness: 0.95 })
    );
    const dashCount = 26;
    const dashes = new THREE.InstancedMesh(dashGeo, dashMat, dashCount);
    const tmpM4 = new THREE.Matrix4();
    for (let i = 0; i < dashCount; i++) {
      tmpM4.makeTranslation(-2.22 + i * 0.178, 0.006, 0);
      dashes.setMatrixAt(i, tmpM4);
    }
    dashes.receiveShadow = true;
    scene.add(dashes);

    // Soft contact shadow directly under scooter
    const shadowMat = track(
      new THREE.MeshBasicMaterial({
        map: track(
          new THREE.CanvasTexture(
            makeRadialGlowCanvas(
              "rgba(42,26,8,0.68)",
              "rgba(42,26,8,0.26)",
              "rgba(42,26,8,0)"
            )
          )
        ),
        transparent: true,
        depthWrite: false,
        opacity: 0.45,
      })
    );
    const scooterShadow = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.75, 0.56)),
      shadowMat
    );
    scooterShadow.rotation.x = -Math.PI / 2;
    scooterShadow.position.y = 0.014;
    scene.add(scooterShadow);

    /* ---------------------------------- LEFT: JOGESHWARI MARKET STALL ---- */
    const store = new THREE.Group();
    store.position.set(-2.52, 0, -0.02);
    scene.add(store);

    // Two slender cream-wood stall posts
    const postGeo = track(new THREE.CylinderGeometry(0.022, 0.025, 0.82, 10));
    [-0.18, 0.18].forEach((pz) => {
      const post = new THREE.Mesh(postGeo, woodDark);
      post.position.set(-0.14, 0.41, pz);
      store.add(post);
    });

    // Scalloped emerald-and-cream striped market canopy awning
    const awningTex = track(new THREE.CanvasTexture(makeAwningCanvas()));
    awningTex.colorSpace = THREE.SRGBColorSpace;
    const awningMat = track(
      new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.85 })
    );
    const awningSlope = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.46, 0.036, 0.52, 2, 0.012)),
      awningMat
    );
    awningSlope.position.set(0.01, 0.82, 0);
    awningSlope.rotation.z = -0.34;
    store.add(awningSlope);

    // Cute scalloped trim spheres along front of awning
    const scallopGeo = track(new THREE.SphereGeometry(0.036, 12, 10));
    const greenTrimMat = track(
      new THREE.MeshStandardMaterial({ color: "#1C5A27", roughness: 0.8 })
    );
    for (let i = 0; i < 6; i++) {
      const sc = new THREE.Mesh(
        scallopGeo,
        i % 2 === 0 ? greenTrimMat : lacquerCream
      );
      sc.scale.set(0.6, 0.85, 1.05);
      sc.position.set(0.21, 0.74, -0.21 + i * 0.084);
      store.add(sc);
    }

    // Stacked wooden mango crates under awning
    const crate1 = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.36, 0.19, 0.32, 2, 0.022)),
      wood
    );
    crate1.position.set(0.02, 0.095, 0.01);
    store.add(crate1);

    const crate2 = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.3, 0.16, 0.27, 2, 0.02)),
      woodDark
    );
    crate2.position.set(0.0, 0.27, -0.01);
    crate2.rotation.y = 0.18;
    store.add(crate2);

    // Mini glowing Alphonso mangoes heaped atop the store crate
    const miniMangoGeo = track(new THREE.SphereGeometry(0.055, 16, 12));
    [
      [-0.05, 0.38, -0.03],
      [0.05, 0.38, 0.02],
      [0.0, 0.41, 0.06],
      [-0.01, 0.43, -0.01],
    ].forEach(([mx, my, mz], i) => {
      const m = new THREE.Mesh(
        miniMangoGeo,
        i % 2 === 0 ? mangoMat : mangoBlushMat
      );
      m.scale.set(1.22, 0.92, 0.95);
      m.position.set(mx, my, mz);
      m.rotation.set(0.2 * i, i * 0.9, 0.15);
      store.add(m);
    });
    setShadow(store, true, true);

    /* ---------------------------------- RIGHT: STORYBOOK MUMBAI DOOR ----- */
    const door = new THREE.Group();
    door.position.set(2.56, 0, -0.02);
    scene.add(door);

    const plasterMat = track(
      new THREE.MeshStandardMaterial({ color: "#F6ECDC", roughness: 0.85 })
    );
    const doorLeafMat = track(
      new THREE.MeshPhysicalMaterial({
        color: "#1B5224",
        roughness: 0.46,
        clearcoat: 0.35,
      })
    );
    const terracottaMat = track(
      new THREE.MeshStandardMaterial({ color: "#C6673A", roughness: 0.8 })
    );

    // Warm arched cream plaster doorway frame
    const archShape = new THREE.Shape();
    archShape.moveTo(-0.27, 0);
    archShape.lineTo(-0.27, 0.64);
    archShape.absarc(0, 0.64, 0.27, Math.PI, 0, true);
    archShape.lineTo(0.27, 0);
    archShape.lineTo(0.18, 0);
    archShape.lineTo(0.18, 0.62);
    archShape.absarc(0, 0.62, 0.18, 0, Math.PI, false);
    archShape.lineTo(-0.18, 0);
    archShape.closePath();

    const archGeo = track(
      new THREE.ExtrudeGeometry(archShape, {
        depth: 0.15,
        bevelEnabled: true,
        bevelSize: 0.015,
        bevelThickness: 0.015,
        bevelSegments: 4,
        curveSegments: 20,
      })
    );
    archGeo.translate(0, 0, -0.075);
    const archMesh = new THREE.Mesh(archGeo, plasterMat);
    door.add(archMesh);

    // Recessed arched orchard-green wood door
    const innerDoorShape = new THREE.Shape();
    innerDoorShape.moveTo(-0.185, 0);
    innerDoorShape.lineTo(-0.185, 0.62);
    innerDoorShape.absarc(0, 0.62, 0.185, Math.PI, 0, true);
    innerDoorShape.lineTo(0.185, 0);
    innerDoorShape.closePath();
    const innerDoorGeo = track(
      new THREE.ExtrudeGeometry(innerDoorShape, {
        depth: 0.06,
        bevelEnabled: false,
        curveSegments: 18,
      })
    );
    innerDoorGeo.translate(0, 0, -0.04);
    door.add(new THREE.Mesh(innerDoorGeo, doorLeafMat));

    // Brass round doorknob + arched fanlight transom accent
    const brassKnob = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.025, 14, 12)),
      mangoMat
    );
    brassKnob.position.set(0.11, 0.34, 0.04);
    door.add(brassKnob);

    // Cozy coir welcome mat & stone step
    const step = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.58, 0.045, 0.34, 2, 0.012)),
      plasterMat
    );
    step.position.set(0, 0.02, 0.08);
    door.add(step);

    const doormat = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.32, 0.018, 0.18, 2, 0.006)),
      wood
    );
    doormat.position.set(0, 0.048, 0.14);
    door.add(doormat);

    // Cute potted terracotta plant next to the doorway
    const pot = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.068, 0.048, 0.11, 14)),
      terracottaMat
    );
    pot.position.set(-0.29, 0.055, 0.13);
    door.add(pot);
    const foliageGeo = track(new THREE.SphereGeometry(0.055, 12, 10));
    [
      [-0.29, 0.15, 0.13],
      [-0.33, 0.13, 0.14],
      [-0.25, 0.13, 0.12],
    ].forEach(([fx, fy, fz]) => {
      const leaf = new THREE.Mesh(foliageGeo, leafMat);
      leaf.scale.set(1, 1.25, 1);
      leaf.position.set(fx, fy, fz);
      door.add(leaf);
    });

    // Warm globe porch lantern above the arch
    const lanternMat = track(
      new THREE.MeshStandardMaterial({
        color: "#FFF7DB",
        emissive: new THREE.Color("#FFC452"),
        emissiveIntensity: 0.7,
        roughness: 0.2,
      })
    );
    const lantern = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.055, 16, 12)),
      lanternMat
    );
    lantern.position.set(0, 0.96, 0.08);
    door.add(lantern);

    const doorGlowMat = makeGlowMat(
      "rgba(255,222,140,0.95)",
      "rgba(255,186,70,0.35)",
      "rgba(255,186,70,0)"
    );
    doorGlowMat.opacity = 0.18;
    const doorGlow = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.05, 1.05)),
      doorGlowMat
    );
    doorGlow.position.set(2.56, 0.92, 0.12);
    scene.add(doorGlow);
    setShadow(door, true, true);

    /* =====================================================================
       THE DISNEY / PIXAR-STYLE VINTAGE VESPA SCOOTER
       ===================================================================== */
    const scooterRoot = new THREE.Group();
    scooterRoot.scale.setScalar(0.84);
    scooterRoot.rotation.y = -0.34; // charming 3/4 Disney showcase angle
    scene.add(scooterRoot);

    // Body group allows squash-and-stretch + suspension pitch independent of wheels
    const bodyGroup = new THREE.Group();
    scooterRoot.add(bodyGroup);

    const WHEEL_R = 0.235;

    // 1. CHUNKY VINTAGE WHITEWALL WHEELS
    const makePixarWheel = (x: number) => {
      const w = new THREE.Group();
      w.position.set(x, WHEEL_R, 0);

      // Plump rounded rubber tire
      const tire = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.162, 0.073, 18, 36)),
        rubber
      );
      tire.scale.set(1, 1, 0.94);
      w.add(tire);

      // Ivory whitewall bands on both sides
      const wwGeo = track(new THREE.TorusGeometry(0.132, 0.024, 12, 32));
      [-0.052, 0.052].forEach((wz) => {
        const ww = new THREE.Mesh(wwGeo, whitewallMat);
        ww.scale.set(1, 1, 0.42);
        ww.position.z = wz;
        w.add(ww);
      });

      // Painted cream rim drum
      const rimDrum = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.112, 0.112, 0.095, 24)),
        lacquerCream
      );
      rimDrum.rotation.x = Math.PI / 2;
      w.add(rimDrum);

      // Chrome hubcap domes + 5 lug bolts (makes wheel spin super readable!)
      const capGeo = track(new THREE.SphereGeometry(0.055, 18, 12));
      const lugGeo = track(new THREE.SphereGeometry(0.011, 8, 8));
      [-0.052, 0.052].forEach((hz) => {
        const cap = new THREE.Mesh(capGeo, chrome);
        cap.scale.set(1, 1, 0.46);
        cap.position.z = hz;
        w.add(cap);

        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          const lug = new THREE.Mesh(lugGeo, rubber);
          lug.position.set(Math.cos(a) * 0.082, Math.sin(a) * 0.082, hz * 1.03);
          w.add(lug);
        }
      });

      scooterRoot.add(w);
      return w;
    };

    const rearWheel = makePixarWheel(-0.46);
    const frontWheel = makePixarWheel(0.49);

    // 2. CONTINUOUS CURVACEOUS VESPA STEP-THROUGH UNIBODY
    const chassisShape = new THREE.Shape();
    chassisShape.moveTo(-0.74, 0.41);
    chassisShape.bezierCurveTo(-0.72, 0.56, -0.58, 0.64, -0.34, 0.63);
    chassisShape.bezierCurveTo(-0.18, 0.62, -0.07, 0.54, -0.04, 0.36);
    chassisShape.bezierCurveTo(-0.02, 0.28, 0.08, 0.27, 0.24, 0.28);
    chassisShape.bezierCurveTo(0.32, 0.29, 0.34, 0.37, 0.33, 0.56);
    chassisShape.bezierCurveTo(0.32, 0.72, 0.32, 0.81, 0.36, 0.86);
    chassisShape.bezierCurveTo(0.42, 0.87, 0.47, 0.80, 0.48, 0.64);
    chassisShape.bezierCurveTo(0.49, 0.45, 0.46, 0.30, 0.35, 0.22);
    chassisShape.bezierCurveTo(0.24, 0.17, -0.05, 0.18, -0.18, 0.21);
    chassisShape.bezierCurveTo(-0.32, 0.24, -0.34, 0.36, -0.46, 0.37);
    chassisShape.bezierCurveTo(-0.58, 0.37, -0.68, 0.28, -0.74, 0.41);

    const chassisGeo = track(
      new THREE.ExtrudeGeometry(chassisShape, {
        depth: 0.24,
        bevelEnabled: true,
        bevelSize: 0.052,
        bevelThickness: 0.06,
        bevelSegments: 7,
        curveSegments: 20,
      })
    );
    chassisGeo.translate(0, 0, -0.12);
    const chassis = new THREE.Mesh(chassisGeo, lacquerGold);
    bodyGroup.add(chassis);

    // 3. PLUMP TEARDROP VESPA SIDE COWLS ("CHEEKS") + CHROME SPEARS
    const cowlGeo = track(new THREE.SphereGeometry(1, 30, 22));
    const cp = cowlGeo.attributes.position;
    for (let i = 0; i < cp.count; i++) {
      let x = cp.getX(i);
      let y = cp.getY(i);
      let z = cp.getZ(i);
      // Taper gracefully toward the rear (-X) like a real vintage Vespa pod
      const rearT = clamp((-x + 0.2) / 1.2, 0, 1);
      const taper = 1 - 0.36 * rearT * rearT;
      y *= taper;
      z *= taper;
      // Gently flatten underside
      if (y < 0) y *= 0.82;
      cp.setXYZ(i, x * 0.38, y * 0.185, z * 0.115);
    }
    cowlGeo.computeVertexNormals();

    [-1, 1].forEach((side) => {
      const cowl = new THREE.Mesh(cowlGeo, lacquerGold);
      cowl.position.set(-0.42, 0.45, side * 0.145);
      cowl.rotation.z = 0.09;
      bodyGroup.add(cowl);

      // Gleaming chrome side accent strip along the cheek
      const spear = new THREE.Mesh(
        track(new THREE.CapsuleGeometry(0.011, 0.42, 6, 12)),
        chrome
      );
      spear.rotation.z = Math.PI / 2 + 0.09;
      spear.position.set(-0.41, 0.46, side * 0.248);
      bodyGroup.add(spear);
    });

    // Three subtle ventilation louvers on the visible right engine cowl
    for (let i = 0; i < 3; i++) {
      const louver = new THREE.Mesh(
        track(new RoundedBoxGeometry(0.11 - i * 0.012, 0.012, 0.016, 1, 0.004)),
        leatherDark
      );
      louver.position.set(-0.27, 0.43 - i * 0.026, 0.242);
      louver.rotation.z = 0.09;
      bodyGroup.add(louver);
    }

    // 4. TWO-TONE CREAM LEG-SHIELD NOSE "TIE" + CHROME TRIM
    const tie = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.09, 0.38, 0.11, 3, 0.036)),
      lacquerCream
    );
    tie.position.set(0.495, 0.59, 0);
    tie.rotation.z = -0.08;
    bodyGroup.add(tie);

    // Chrome horn grill slits + golden mini emblem on nose tie
    for (let i = 0; i < 3; i++) {
      const slit = new THREE.Mesh(
        track(new RoundedBoxGeometry(0.015, 0.012, 0.068 - i * 0.01, 1, 0.004)),
        chrome
      );
      slit.position.set(0.542, 0.51 - i * 0.026, 0);
      bodyGroup.add(slit);
    }
    const noseEmblem = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.026, 14, 12)),
      lacquerGold
    );
    noseEmblem.scale.set(0.45, 1.2, 0.9);
    noseEmblem.position.set(0.54, 0.67, 0);
    bodyGroup.add(noseEmblem);

    // Chrome leg-shield edge beading & rubber floorboard ribs
    for (let i = 0; i < 4; i++) {
      const strip = new THREE.Mesh(
        track(new RoundedBoxGeometry(0.32, 0.016, 0.022, 1, 0.006)),
        rubber
      );
      strip.position.set(0.13, 0.285, -0.095 + i * 0.063);
      bodyGroup.add(strip);
    }

    // 5. SCULPTED CURVED FRONT MUDGUARD (FENDER) + CHROME CREST + FORK
    const fenderShape = new THREE.Shape();
    const fCx = 0.49;
    const fCy = WHEEL_R;
    const fOuter = 0.295;
    const fInner = 0.238;
    const aStart = 0.16;
    const aEnd = 2.38;
    fenderShape.absarc(fCx, fCy, fOuter, aStart, aEnd, false);
    fenderShape.absarc(fCx, fCy, fInner, aEnd, aStart, true);
    fenderShape.closePath();

    const fenderGeo = track(
      new THREE.ExtrudeGeometry(fenderShape, {
        depth: 0.125,
        bevelEnabled: true,
        bevelSize: 0.032,
        bevelThickness: 0.042,
        bevelSegments: 6,
        curveSegments: 22,
      })
    );
    fenderGeo.translate(0, 0, -0.0625);
    const fender = new THREE.Mesh(fenderGeo, lacquerGold);
    bodyGroup.add(fender);

    // Cute chrome fender crest + vintage front bumper guard around mudguard
    const crest = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.016, 0.085, 6, 12)),
      chrome
    );
    crest.rotation.z = Math.PI / 2 - 0.36;
    crest.position.set(0.58, 0.545, 0);
    bodyGroup.add(crest);

    const bumper = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.115, 0.011, 10, 24, Math.PI)),
      chrome
    );
    bumper.rotation.x = Math.PI / 2;
    bumper.rotation.z = -Math.PI / 2;
    bumper.position.set(0.68, 0.31, 0);
    bodyGroup.add(bumper);

    // Front suspension fork + spring beside wheel
    const fork = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.026, 0.022, 0.34, 12)),
      chrome
    );
    fork.position.set(0.45, 0.37, 0.072);
    fork.rotation.z = -0.18;
    bodyGroup.add(fork);

    // 6. HANDLEBAR NACELLE + EXPRESSIVE ROUND PIXAR HEADLIGHT + WINDSCREEN
    const nacelle = new THREE.Mesh(
      track(new THREE.SphereGeometry(1, 28, 20)),
      lacquerGold
    );
    nacelle.scale.set(0.135, 0.098, 0.21);
    nacelle.position.set(0.39, 0.915, 0);
    bodyGroup.add(nacelle);

    // Neck connecting leg-shield to handlebar head
    const neck = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.062, 0.075, 0.12, 16)),
      lacquerGold
    );
    neck.position.set(0.41, 0.835, 0);
    neck.rotation.z = 0.08;
    bodyGroup.add(neck);

    // Big Expressive Chrome-Bezel Round Headlight
    const hlGroup = new THREE.Group();
    hlGroup.position.set(0.505, 0.92, 0);
    bodyGroup.add(hlGroup);

    const hlBezel = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.102, 0.021, 16, 32)),
      chrome
    );
    hlBezel.rotation.y = Math.PI / 2;
    hlGroup.add(hlBezel);

    const hlLens = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.095, 20, 14)),
      headGlassMat
    );
    hlLens.scale.set(0.42, 1, 1);
    hlLens.position.x = 0.008;
    hlGroup.add(hlLens);

    // Little chrome headlight eyebrow visor (classic Pixar character charm!)
    const visor = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.106, 0.012, 10, 24, Math.PI * 0.78)),
      chrome
    );
    visor.rotation.y = Math.PI / 2;
    visor.rotation.x = -Math.PI * 0.39;
    visor.position.set(0.025, 0.01, 0);
    hlGroup.add(visor);

    // Warm headlight halo glow + soft volumetric beam cone
    const headGlowMat = makeGlowMat(
      "rgba(255,240,180,0.92)",
      "rgba(255,208,100,0.34)",
      "rgba(255,208,100,0)"
    );
    headGlowMat.opacity = 0.45;
    const headGlow = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.62, 0.62)),
      headGlowMat
    );
    headGlow.position.set(0.57, 0.92, 0.02);
    bodyGroup.add(headGlow);

    const beamTex = track(new THREE.CanvasTexture(makeBeamGradientCanvas()));
    beamTex.colorSpace = THREE.SRGBColorSpace;
    const coneMat = track(
      new THREE.MeshBasicMaterial({
        map: beamTex,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const beamCone = new THREE.Mesh(
      track(new THREE.ConeGeometry(0.26, 0.82, 24, 1, true)),
      coneMat
    );
    // Point the open base forward and gently downward toward the road
    beamCone.rotation.z = Math.PI / 2 - 0.22;
    beamCone.position.set(0.92, 0.82, 0);
    bodyGroup.add(beamCone);

    // Vintage round speedometer dial tucked on top of nacelle
    const speedoTex = track(new THREE.CanvasTexture(makeSpeedoCanvas()));
    speedoTex.colorSpace = THREE.SRGBColorSpace;
    const speedoDial = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.052, 0.052, 0.016, 20)),
      track(new THREE.MeshStandardMaterial({ map: speedoTex, roughness: 0.35 }))
    );
    speedoDial.position.set(0.35, 1.01, 0);
    speedoDial.rotation.z = 0.22;
    bodyGroup.add(speedoDial);

    // Cute curved clear-tint vintage windscreen above headlight
    const windscreen = new THREE.Mesh(
      track(
        new THREE.CylinderGeometry(
          0.22,
          0.24,
          0.25,
          20,
          1,
          true,
          Math.PI * 0.18,
          Math.PI * 0.64
        )
      ),
      windscreenMat
    );
    windscreen.position.set(0.26, 1.12, 0);
    windscreen.rotation.z = 0.14;
    bodyGroup.add(windscreen);

    // Swept handlebars, plump stitched caramel leather grips, brake levers & lollipop mirrors
    const gripGeo = track(new THREE.CylinderGeometry(0.034, 0.036, 0.15, 14));
    const endCapGeo = track(new THREE.SphereGeometry(0.035, 12, 10));
    const stalkGeo = track(new THREE.CylinderGeometry(0.009, 0.01, 0.18, 8));
    const mirrorHousingGeo = track(new THREE.SphereGeometry(0.052, 16, 12));

    [-1, 1].forEach((side) => {
      const grip = new THREE.Mesh(gripGeo, leather);
      grip.rotation.x = Math.PI / 2;
      grip.rotation.y = side * 0.14;
      grip.position.set(0.36, 0.92, side * 0.235);
      bodyGroup.add(grip);

      const cap = new THREE.Mesh(endCapGeo, chrome);
      cap.position.set(0.35, 0.92, side * 0.312);
      bodyGroup.add(cap);

      // Little chrome brake lever
      const lever = new THREE.Mesh(
        track(new THREE.CapsuleGeometry(0.009, 0.11, 4, 8)),
        chrome
      );
      lever.rotation.x = Math.PI / 2;
      lever.position.set(0.43, 0.905, side * 0.245);
      bodyGroup.add(lever);

      // Cute lollipop mirror
      const stalk = new THREE.Mesh(stalkGeo, chrome);
      stalk.position.set(0.38, 1.06, side * 0.2);
      stalk.rotation.x = side * 0.34;
      bodyGroup.add(stalk);

      const mHead = new THREE.Mesh(mirrorHousingGeo, chrome);
      mHead.scale.set(0.48, 1, 1);
      mHead.position.set(0.38, 1.145, side * 0.235);
      bodyGroup.add(mHead);
    });

    // 7. PLUMP QUILTED CARAMEL LEATHER SADDLE WITH CREAM PIPING
    const saddleGroup = new THREE.Group();
    saddleGroup.position.set(-0.24, 0.665, 0);
    bodyGroup.add(saddleGroup);

    const saddleCushion = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.48, 0.13, 0.28, 5, 0.062)),
      leather
    );
    saddleCushion.rotation.z = -0.05;
    saddleGroup.add(saddleCushion);

    // Subtle contoured rider bolster
    const bolster = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.24, 0.11, 0.24, 4, 0.05)),
      leather
    );
    bolster.position.set(-0.11, 0.032, 0);
    saddleGroup.add(bolster);

    // Cream saddle seam piping
    const piping = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.488, 0.018, 0.288, 3, 0.008)),
      lacquerCream
    );
    piping.position.y = -0.025;
    piping.rotation.z = -0.05;
    saddleGroup.add(piping);

    // Curved chrome passenger grab rail behind seat
    const grabRail = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.145, 0.014, 10, 24, Math.PI)),
      chrome
    );
    grabRail.rotation.x = Math.PI / 2;
    grabRail.rotation.z = Math.PI / 2;
    grabRail.position.set(-0.43, 0.65, 0);
    bodyGroup.add(grabRail);

    // 8. CHROME LUGGAGE RACK + STRAPPED MINIATURE ALPHONSO MANGO PETI
    const rack = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.34, 0.022, 0.3, 2, 0.009)),
      chrome
    );
    rack.position.set(-0.67, 0.635, 0);
    bodyGroup.add(rack);

    // Diagonal rack support struts
    [-0.12, 0.12].forEach((rz) => {
      const strut = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.01, 0.01, 0.26, 8)),
        chrome
      );
      strut.position.set(-0.62, 0.53, rz);
      strut.rotation.z = -0.55;
      bodyGroup.add(strut);
    });

    // Miniature strapped wooden Alphonso crate
    const crateGroup = new THREE.Group();
    crateGroup.position.set(-0.68, 0.76, 0);
    crateGroup.rotation.z = 0.03;
    bodyGroup.add(crateGroup);

    const stencilTex = track(new THREE.CanvasTexture(makeMiniCrateStencil()));
    stencilTex.colorSpace = THREE.SRGBColorSpace;
    const crateSideMat = track(
      new THREE.MeshStandardMaterial({ map: stencilTex, roughness: 0.85 })
    );

    const crateBox = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.32, 0.21, 0.3, 2, 0.016)),
      [wood, wood, woodDark, wood, crateSideMat, crateSideMat]
    );
    crateGroup.add(crateBox);

    // Two caramel leather straps holding the peti tight!
    [-0.08, 0.08].forEach((sx) => {
      const strap = new THREE.Mesh(
        track(new RoundedBoxGeometry(0.026, 0.228, 0.312, 1, 0.005)),
        leatherDark
      );
      strap.position.x = sx;
      crateGroup.add(strap);
    });

    // Golden straw bed + 4 plump mini Alphonso mangoes peeking out
    const strawPad = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.28, 0.04, 0.26, 2, 0.012)),
      track(new THREE.MeshStandardMaterial({ color: "#E6C873", roughness: 0.92 }))
    );
    strawPad.position.y = 0.105;
    crateGroup.add(strawPad);

    [
      [-0.06, 0.15, -0.055],
      [0.06, 0.15, -0.05],
      [-0.055, 0.155, 0.055],
      [0.06, 0.16, 0.05],
    ].forEach(([mx, my, mz], i) => {
      const m = new THREE.Mesh(
        miniMangoGeo,
        i % 2 === 0 ? mangoMat : mangoBlushMat
      );
      m.scale.set(1.25, 0.95, 0.96);
      m.position.set(mx, my, mz);
      m.rotation.set(0.2 * i, i * 0.8, -0.15);
      crateGroup.add(m);
    });

    // Cheerful swaying emerald mango leaf on top of the cargo crate!
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.065, 0.055, 0.15, 0.01);
    leafShape.quadraticCurveTo(0.075, -0.045, 0, 0);
    const cargoLeaf = new THREE.Mesh(
      track(
        new THREE.ExtrudeGeometry(leafShape, {
          depth: 0.008,
          bevelEnabled: false,
          curveSegments: 12,
        })
      ),
      leafMat
    );
    cargoLeaf.position.set(0.02, 0.205, 0.02);
    cargoLeaf.rotation.set(0.25, -0.3, 0.42);
    crateGroup.add(cargoLeaf);

    // 9. RETRO RUBY TAILLIGHT, BLINKERS, MUMBAI PLATE & CHROME EXHAUST
    const tailBezel = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.055, 0.095, 0.085, 2, 0.018)),
      chrome
    );
    tailBezel.position.set(-0.785, 0.485, 0);
    bodyGroup.add(tailBezel);

    const tailLight = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.042, 0.068, 0.064, 2, 0.016)),
      rubyMat
    );
    tailLight.position.set(-0.8, 0.485, 0);
    bodyGroup.add(tailLight);

    // Cute amber turn blinkers on front apron
    [-0.145, 0.145].forEach((bz) => {
      const blinker = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.026, 12, 10)),
        amberBulbMat
      );
      blinker.scale.set(0.65, 1.15, 0.85);
      blinker.position.set(0.495, 0.69, bz);
      bodyGroup.add(blinker);
    });

    // Miniature MH-02 KING plate below taillight
    const plateTex = track(new THREE.CanvasTexture(makePlateCanvas()));
    plateTex.colorSpace = THREE.SRGBColorSpace;
    const plate = new THREE.Mesh(
      track(new RoundedBoxGeometry(0.014, 0.09, 0.14, 1, 0.004)),
      track(new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.45 }))
    );
    plate.position.set(-0.77, 0.365, 0);
    plate.rotation.z = 0.16;
    bodyGroup.add(plate);

    // Swept chrome exhaust muffler
    const muffler = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.044, 0.24, 8, 16)),
      chrome
    );
    muffler.rotation.z = Math.PI / 2 - 0.06;
    muffler.position.set(-0.52, 0.185, 0.165);
    bodyGroup.add(muffler);

    const tailpipe = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.018, 0.02, 0.09, 10)),
      chrome
    );
    tailpipe.rotation.z = Math.PI / 2 - 0.1;
    tailpipe.position.set(-0.69, 0.18, 0.165);
    bodyGroup.add(tailpipe);

    setShadow(scooterRoot, true, true);
    // Glow planes should never cast shadows
    headGlow.castShadow = false;
    beamCone.castShadow = false;
    doorGlow.castShadow = false;

    /* --------------------------------- FLUFFY PIXAR EXHAUST PUFFS -------- */
    const puffGeo = track(new THREE.SphereGeometry(0.056, 12, 10));
    const puffSubGeo = track(new THREE.SphereGeometry(0.04, 10, 8));
    const puffs: Puff[] = Array.from({ length: 9 }, () => {
      const mat = track(
        new THREE.MeshStandardMaterial({
          color: "#EFE7D6",
          roughness: 0.95,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      );
      const mesh = new THREE.Mesh(puffGeo, mat);
      const lobe1 = new THREE.Mesh(puffSubGeo, mat);
      lobe1.position.set(0.036, 0.018, 0.014);
      const lobe2 = new THREE.Mesh(puffSubGeo, mat);
      lobe2.position.set(-0.032, 0.02, -0.012);
      mesh.add(lobe1, lobe2);
      mesh.visible = false;
      scene.add(mesh);
      return {
        mesh,
        mat,
        age: 0,
        life: 0.8,
        vx: -0.6,
        vy: 0.25,
        vz: 0,
        active: false,
      };
    });
    let puffTimer = 0;
    let puffIdx = 0;

    const spawnPuff = (originX: number, boost = 1) => {
      const pf = puffs[puffIdx % puffs.length];
      puffIdx++;
      pf.active = true;
      pf.age = 0;
      pf.life = 0.55 + Math.random() * 0.35;
      pf.vx = (-0.55 - Math.random() * 0.35) * boost;
      pf.vy = 0.24 + Math.random() * 0.2;
      pf.vz = (Math.random() - 0.5) * 0.16;
      pf.mesh.position.set(
        originX - 0.62,
        0.18 + Math.random() * 0.04,
        0.1 + Math.random() * 0.06
      );
      pf.mesh.scale.setScalar(0.5);
      pf.mesh.visible = true;
      pf.mat.opacity = 0.72;
    };

    /* ------------------------------------------------------ animation --- */
    const START_X = -1.74;
    const TRAVEL = 3.52; // pulls up right by the welcome mat in front of the arched doorway
    let sx = reduce ? START_X + TRAVEL : START_X;
    let prevSx = sx;
    let wheelRot = 0;
    let hopT = -1; // >= 0 during cheerful click/tap hop!
    let t = 0;
    let raf = 0;
    let running = false;
    let last = 0;
    let visible = true;

    const onScooterTap = () => {
      if (reduce) return;
      hopT = 0;
      spawnPuff(sx, 1.5);
      spawnPuff(sx, 1.1);
    };

    const update = (dt: number) => {
      const p = clamp(scrollYProgress.get(), 0, 1);
      const targetX = START_X + p * TRAVEL;

      prevSx = sx;
      sx = reduce ? targetX : damp(sx, targetX, 9.5, dt);
      const dist = sx - prevSx;
      const vel = dt > 0 ? dist / dt : 0;

      // Exact non-slipping wheel rotation
      wheelRot -= dist / (WHEEL_R * 0.84);
      rearWheel.rotation.z = wheelRot;
      frontWheel.rotation.z = wheelRot;

      // Cheerful Pixar hop on click/tap
      let hopY = 0;
      let hopPitch = 0;
      let hopSquash = 1;
      let flashBoost = 0;
      if (hopT >= 0) {
        hopT += dt;
        const dur = 0.52;
        if (hopT >= dur) {
          hopT = -1;
        } else {
          const u = hopT / dur;
          hopY = Math.sin(u * Math.PI) * 0.18;
          hopPitch = Math.sin(u * Math.PI * 2) * 0.12;
          hopSquash = 1 + Math.sin(u * Math.PI * 2) * 0.06;
          flashBoost = Math.sin(u * Math.PI) * 1.4;
        }
      }

      const moving = Math.abs(vel) > 0.025;
      const idleChug = reduce
        ? 0
        : Math.sin(t * (moving ? 14 : 6.2)) * (moving ? 0.014 : 0.0055);
      const squash = 1 + idleChug * 2.2;

      scooterRoot.position.set(sx, hopY, 0);
      bodyGroup.position.y = idleChug;
      bodyGroup.scale.set(
        (1 / Math.sqrt(squash)) * (1 / Math.sqrt(hopSquash)),
        squash * hopSquash,
        1
      );

      // Playful wheelie pitch when accelerating forward, gentle dip on brake
      const targetPitch = clamp(vel * 0.06, -0.11, 0.13) + hopPitch;
      bodyGroup.rotation.z = damp(bodyGroup.rotation.z, targetPitch, 9, dt);

      // Cute swaying mango leaf reacts to motion!
      cargoLeaf.rotation.z =
        0.42 - clamp(vel * 0.15, -0.35, 0.45) + Math.sin(t * 5.2) * 0.09;

      // Headlight & warm porch lantern react to arrival + tap flash
      headGlassMat.emissiveIntensity = 1.75 + flashBoost + p * 0.35;
      headGlow.quaternion.copy(camera.quaternion);
      headGlowMat.opacity = 0.35 + p * 0.28 + flashBoost * 0.25;
      coneMat.opacity = 0.36 + p * 0.18 + flashBoost * 0.22;

      const arrival = clamp((p - 0.65) / 0.35, 0, 1);
      lanternMat.emissiveIntensity = 0.65 + arrival * 1.65;
      doorGlow.quaternion.copy(camera.quaternion);
      doorGlowMat.opacity = 0.14 + arrival * 0.58;

      // Ground contact shadow softens & shrinks during bounce/hop
      scooterShadow.position.x = sx;
      const liftTotal = hopY + Math.max(0, idleChug);
      scooterShadow.scale.setScalar(1 - liftTotal * 1.2);
      shadowMat.opacity = clamp(0.45 - liftTotal * 1.3, 0.12, 0.45);

      // Emit fluffy Pixar exhaust puffs as the scooter chugs & rides
      if (!reduce) {
        puffTimer += dt * (moving ? 3.8 : 0.9);
        if (puffTimer >= 0.42) {
          puffTimer = 0;
          spawnPuff(sx, moving ? 1.2 : 0.65);
        }
        for (const pf of puffs) {
          if (!pf.active) continue;
          pf.age += dt;
          if (pf.age >= pf.life) {
            pf.active = false;
            pf.mesh.visible = false;
            continue;
          }
          const u = pf.age / pf.life;
          pf.mesh.position.x += pf.vx * dt;
          pf.mesh.position.y += pf.vy * dt;
          pf.mesh.position.z += pf.vz * dt;
          const s = 0.55 + u * 1.45;
          pf.mesh.scale.setScalar(s);
          pf.mat.opacity = (1 - u) * (1 - u) * 0.65;
        }
      }

      // Gentle camera pan follows the scooter while keeping both endpoints in view
      camera.position.x = sx * 0.12;
      camera.lookAt(sx * 0.12, 0.46, 0);
    };

    const draw = (dt: number) => {
      t += dt;
      update(dt);
      renderer.render(scene, camera);
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      draw(dt);
    };
    const start = () => {
      if (running) return;
      if (reduce) {
        draw(0);
        return;
      }
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      const aspect = w / h;
      camera.aspect = aspect;
      const tanHalf = Math.tan((26 * Math.PI) / 360);
      camera.position.z = Math.max(6.05 / (2 * tanHalf * aspect), 3.65);
      camera.updateProjectionMatrix();
      if (!running) draw(0);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible && !document.hidden) start();
        else stop();
      },
      { threshold: 0.05 }
    );
    io.observe(host);
    const onVis = () => {
      if (document.hidden) stop();
      else if (visible) start();
    };
    document.addEventListener("visibilitychange", onVis);
    canvas.addEventListener("pointerdown", onScooterTap);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("pointerdown", onScooterTap);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [scrollTarget, scrollYProgress]);

  if (failed) {
    return (
      <div className={`relative ${className}`}>
        <div className="relative mx-3.5 h-8">
          <div className="absolute inset-x-0 top-1/2 h-px bg-[repeating-linear-gradient(90deg,rgba(24,32,22,0.35)_0_6px,transparent_6px_12px)]" />
          <span className="absolute left-0 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#1E3A1E]" />
          <span className="absolute right-0 top-1/2 h-2.5 w-2.5 -translate-y-1/2 translate-x-1/2 rounded-full bg-[#B45309]" />
          <span className="kof-travel absolute top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#182016] text-[#F59E0B] shadow-md">
            <Truck className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      className={`select-none ${className}`}
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full cursor-pointer"
        style={{ touchAction: "pan-y" }}
      />
    </div>
  );
};

export default Scooter3D;
