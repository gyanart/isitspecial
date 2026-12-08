import React, { useEffect, useRef } from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type ThreeDSceneMode =
  | "hero"
  | "origin"
  | "museum"
  | "flaws"
  | "metallurgy"
  | "exploded"
  | "slipjoint"
  | "cpu"
  | "verdict";

interface Victorinox3DCanvasProps {
  mode: ThreeDSceneMode;
  orbitDir?: 1 | -1;
  transparentBg?: boolean;
  wireframeOnly?: boolean;
}

interface KnifeRig {
  root: THREE.Group;
  frontScale: THREE.Mesh;
  emblemGroup: THREE.Group;
  backScale: THREE.Mesh;
  liner1: THREE.Mesh;
  liner2: THREE.Mesh;
  liner3: THREE.Mesh;
  spring1: THREE.Mesh;
  spring2: THREE.Mesh;
  rivets: THREE.Mesh[];
  mainBladePivot: THREE.Group;
  mainBladeMat: THREE.MeshStandardMaterial;
  smallBladePivot: THREE.Group;
  sawPivot: THREE.Group;
  scissorsPivot: THREE.Group;
  openerPivot: THREE.Group;
  corkscrewPivot: THREE.Group;
  tweezers: THREE.Mesh;
  wireOverlay: THREE.Group;
  solidParts: THREE.Mesh[];
  pedestal: THREE.Mesh;
  hrcBars: THREE.Mesh[];
  cpuGroup: THREE.Group;
  particles: THREE.Points;
  forgeLight: THREE.PointLight;
}

function makePillShape(length: number, height: number): THREE.Shape {
  const r = height / 2;
  const halfStraight = length / 2 - r;
  const s = new THREE.Shape();
  s.moveTo(-halfStraight, -r);
  s.lineTo(halfStraight, -r);
  s.absarc(halfStraight, 0, r, -Math.PI / 2, Math.PI / 2, false);
  s.lineTo(-halfStraight, r);
  s.absarc(-halfStraight, 0, r, Math.PI / 2, (3 * Math.PI) / 2, false);
  return s;
}

function makeMainBladeGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, -0.35);
  s.lineTo(3.2, -0.45);
  s.quadraticCurveTo(5.8, -0.42, 6.9, 0.12);
  s.quadraticCurveTo(6.1, 0.58, 3.6, 0.55);
  s.lineTo(0, 0.42);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  g.translate(0, 0, -0.07);
  return g;
}

function makeSmallBladeGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, -0.22);
  s.lineTo(2.4, -0.26);
  s.quadraticCurveTo(4.0, -0.22, 4.5, 0.05);
  s.quadraticCurveTo(3.8, 0.32, 2.0, 0.28);
  s.lineTo(0, 0.24);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  g.translate(0, 0, -0.05);
  return g;
}

function makeSawGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, -0.22);
  const teeth = 16;
  const len = 6.2;
  for (let i = 0; i < teeth; i++) {
    const x1 = 0.5 + (i / teeth) * (len - 0.7);
    const x2 = 0.5 + ((i + 0.5) / teeth) * (len - 0.7);
    s.lineTo(x1, -0.24);
    s.lineTo(x2, -0.44);
  }
  s.lineTo(len, -0.18);
  s.lineTo(len - 0.15, 0.28);
  s.lineTo(0, 0.25);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 1,
  });
  g.translate(0, 0, -0.055);
  return g;
}

function makeOpenerGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, -0.22);
  s.lineTo(2.9, -0.24);
  s.lineTo(3.15, -0.46);
  s.lineTo(3.55, -0.46);
  s.lineTo(3.55, -0.12);
  s.lineTo(3.8, -0.12);
  s.lineTo(3.8, 0.22);
  s.lineTo(0, 0.22);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  g.translate(0, 0, -0.06);
  return g;
}

function makeCorkscrewGeometry(): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  const turns = 4.2;
  const steps = 64;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = t * Math.PI * 2 * turns;
    const r = t < 0.15 ? 0.08 : 0.24 * (1 - t * 0.22);
    pts.push(new THREE.Vector3(Math.cos(ang) * r, -0.2 - t * 3.1, Math.sin(ang) * r));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 64, 0.085, 10, false);
}

function makeSwissShieldGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.42, 0.45);
  s.lineTo(0.42, 0.45);
  s.lineTo(0.42, -0.05);
  s.quadraticCurveTo(0.38, -0.42, 0, -0.58);
  s.quadraticCurveTo(-0.38, -0.42, -0.42, -0.05);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  return g;
}

function buildKnifeRig(scene: THREE.Scene): KnifeRig {
  const root = new THREE.Group();
  scene.add(root);

  const solidParts: THREE.Mesh[] = [];

  const redCellidor = new THREE.MeshPhysicalMaterial({
    color: 0xb91c1c,
    roughness: 0.16,
    metalness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07,
  });
  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.94,
    roughness: 0.18,
  });
  const mainBladeMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    metalness: 0.96,
    roughness: 0.14,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });
  const aluminumMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.88,
    roughness: 0.3,
  });
  const springMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.9,
    roughness: 0.28,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    metalness: 0.92,
    roughness: 0.2,
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    metalness: 0.2,
    roughness: 0.3,
  });

  const pillShape = makePillShape(9.1, 2.1);
  const scaleGeo = new THREE.ExtrudeGeometry(pillShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.1,
    bevelSegments: 4,
  });
  scaleGeo.translate(0, 0, -0.12);

  const frontScale = new THREE.Mesh(scaleGeo, redCellidor);
  frontScale.castShadow = true;
  frontScale.receiveShadow = true;
  root.add(frontScale);
  solidParts.push(frontScale);

  // Swiss Cross & Shield Emblem on Front Scale
  const emblemGroup = new THREE.Group();
  const shieldMesh = new THREE.Mesh(makeSwissShieldGeometry(), silverMat);
  shieldMesh.position.set(0, 0, 0.2);
  emblemGroup.add(shieldMesh);
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.48, 0.06), whiteMat);
  crossV.position.set(0, -0.02, 0.25);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 0.06), whiteMat);
  crossH.position.set(0, -0.02, 0.25);
  emblemGroup.add(crossV, crossH);
  root.add(emblemGroup);

  const backScale = new THREE.Mesh(scaleGeo, redCellidor);
  backScale.castShadow = true;
  root.add(backScale);
  solidParts.push(backScale);

  // 3 Aluminum Liners
  const linerGeo = new THREE.ExtrudeGeometry(pillShape, { depth: 0.1, bevelEnabled: false });
  linerGeo.translate(0, 0, -0.05);
  const liner1 = new THREE.Mesh(linerGeo, aluminumMat);
  const liner2 = new THREE.Mesh(linerGeo, aluminumMat);
  const liner3 = new THREE.Mesh(linerGeo, aluminumMat);
  root.add(liner1, liner2, liner3);
  solidParts.push(liner1, liner2, liner3);

  // 2 Tempered Backsprings
  const springGeo = new THREE.BoxGeometry(8.1, 0.46, 0.26);
  const spring1 = new THREE.Mesh(springGeo, springMat);
  const spring2 = new THREE.Mesh(springGeo, springMat);
  spring1.position.set(0, -0.78, 0);
  spring2.position.set(0, -0.78, 0);
  root.add(spring1, spring2);
  solidParts.push(spring1, spring2);

  // 3 Brass Rivets (authentic hidden-pin Cellidor construction: visible inside & in exploded CAD view)
  const rivetGeo = new THREE.CylinderGeometry(0.15, 0.15, 1.5, 24);
  rivetGeo.rotateX(Math.PI / 2);
  const rivetPositions = [-3.55, 0, 3.55];
  const rivets = rivetPositions.map((x) => {
    const m = new THREE.Mesh(rivetGeo, brassMat);
    m.position.set(x, 0, 0);
    root.add(m);
    solidParts.push(m);
    return m;
  });

  // Pivots for articulated tools
  const mainBladePivot = new THREE.Group();
  mainBladePivot.position.set(-3.55, 0.15, 0.35);
  const mainBladeMesh = new THREE.Mesh(makeMainBladeGeometry(), mainBladeMat);
  mainBladeMesh.castShadow = true;
  mainBladePivot.add(mainBladeMesh);
  root.add(mainBladePivot);
  solidParts.push(mainBladeMesh);

  const smallBladePivot = new THREE.Group();
  smallBladePivot.position.set(3.55, 0.15, 0.12);
  const smallBladeMesh = new THREE.Mesh(makeSmallBladeGeometry(), silverMat);
  smallBladeMesh.scale.x = -1;
  smallBladePivot.add(smallBladeMesh);
  root.add(smallBladePivot);
  solidParts.push(smallBladeMesh);

  const sawPivot = new THREE.Group();
  sawPivot.position.set(-3.55, 0.25, -0.05);
  const sawMesh = new THREE.Mesh(makeSawGeometry(), silverMat);
  sawPivot.add(sawMesh);
  root.add(sawPivot);
  solidParts.push(sawMesh);

  const scissorsPivot = new THREE.Group();
  scissorsPivot.position.set(3.55, 0.22, -0.25);
  const sc1 = new THREE.Mesh(makeSmallBladeGeometry(), silverMat);
  sc1.scale.set(-0.95, 0.85, 0.85);
  const sc2 = new THREE.Mesh(makeSmallBladeGeometry(), silverMat);
  sc2.scale.set(-0.95, 0.85, 0.85);
  sc2.rotation.z = -0.28;
  scissorsPivot.add(sc1, sc2);
  root.add(scissorsPivot);
  solidParts.push(sc1, sc2);

  const openerPivot = new THREE.Group();
  openerPivot.position.set(-3.55, -0.1, -0.45);
  const openerMesh = new THREE.Mesh(makeOpenerGeometry(), silverMat);
  openerPivot.add(openerMesh);
  root.add(openerPivot);
  solidParts.push(openerMesh);

  const corkscrewPivot = new THREE.Group();
  corkscrewPivot.position.set(0.3, -0.82, -0.22);
  const corkscrewMesh = new THREE.Mesh(makeCorkscrewGeometry(), silverMat);
  corkscrewPivot.add(corkscrewMesh);
  root.add(corkscrewPivot);
  solidParts.push(corkscrewMesh);

  const tweezers = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.22, 0.12), silverMat);
  tweezers.position.set(3.4, 0.72, 0.85);
  root.add(tweezers);

  // Blueprint Wireframe Overlay Group (for 1891 CAD blueprint scene)
  const wireOverlay = new THREE.Group();
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x34d399, wireframe: true, transparent: true, opacity: 0.45 });
  const wireScale = new THREE.Mesh(scaleGeo, wireMat);
  wireScale.position.z = 0.86;
  const wireBlade = new THREE.Mesh(makeMainBladeGeometry(), wireMat);
  wireBlade.position.set(-3.55, 0.15, 0.35);
  wireOverlay.add(wireScale, wireBlade);
  wireOverlay.visible = false;
  root.add(wireOverlay);

  // Museum Pedestal
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(3.8, 4.2, 2.2, 48),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.5, roughness: 0.25 })
  );
  pedestal.position.set(0, -3.5, 0);
  pedestal.receiveShadow = true;
  pedestal.visible = false;
  scene.add(pedestal);

  // 3D HRC Bar Columns (Metallurgy scene — positioned cleanly left-center behind knife)
  const barSpecs = [
    { x: -4.2, h: 4.6, color: 0x10b981 }, // 56 HRC
    { x: -2.4, h: 4.0, color: 0x34d399 }, // 54 HRC
    { x: -0.6, h: 3.5, color: 0x38bdf8 }, // 52.5 HRC
    { x: 1.2, h: 2.8, color: 0xfbbf24 },  // 49 HRC
  ];
  const hrcBars = barSpecs.map((b) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, b.h, 1.15),
      new THREE.MeshStandardMaterial({
        color: b.color,
        emissive: b.color,
        emissiveIntensity: 0.35,
        metalness: 0.45,
        roughness: 0.22,
      })
    );
    m.position.set(b.x, -2.5 + b.h / 2, -3.4);
    m.visible = false;
    scene.add(m);
    return m;
  });

  // 3D CPU Comparison Towers (positioned left-center so right HUD doesn't cover them)
  const cpuGroup = new THREE.Group();
  const goodTower = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 1.5, 1.7),
    new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.32, metalness: 0.45, roughness: 0.22 })
  );
  goodTower.position.set(-3.2, -1.75, -3.2);
  cpuGroup.add(goodTower);
  for (let i = 0; i < 6; i++) {
    const badBlock = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.72, 1.5),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.28, metalness: 0.35, roughness: 0.35 })
    );
    badBlock.position.set(0.4 + Math.sin(i * 1.4) * 0.14, -2.1 + i * 0.84, -3.2);
    badBlock.rotation.y = Math.sin(i) * 0.18;
    cpuGroup.add(badBlock);
  }
  cpuGroup.visible = false;
  scene.add(cpuGroup);

  // Floating 3D Sparks / Dust Particles
  const pCount = 180;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 18 - 9;
    pPos[i * 3 + 1] = ((Math.sin(i * 78.233) * 19341.123) % 1) * 9 - 2;
    pPos[i * 3 + 2] = ((Math.sin(i * 45.164) * 82341.55) % 1) * 14 - 7;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ color: 0x34d399, size: 0.09, transparent: true, opacity: 0.65 })
  );
  scene.add(particles);

  const forgeLight = new THREE.PointLight(0xff5500, 0, 18);
  forgeLight.position.set(-1.5, 2.2, 2.5);
  scene.add(forgeLight);

  return {
    root,
    frontScale,
    emblemGroup,
    backScale,
    liner1,
    liner2,
    liner3,
    spring1,
    spring2,
    rivets,
    mainBladePivot,
    mainBladeMat,
    smallBladePivot,
    sawPivot,
    scissorsPivot,
    openerPivot,
    corkscrewPivot,
    tweezers,
    wireOverlay,
    solidParts,
    pedestal,
    hrcBars,
    cpuGroup,
    particles,
    forgeLight,
  };
}

export const Victorinox3DCanvas: React.FC<Victorinox3DCanvasProps> = ({
  mode,
  orbitDir = 1,
  transparentBg = false,
  wireframeOnly = false,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    rig: KnifeRig;
    ringGroup: THREE.Group;
  } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: transparentBg, powerPreference: "high-performance" });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = !transparentBg;

    const scene = new THREE.Scene();
    if (!transparentBg) {
      scene.background = new THREE.Color(0x020617);
      scene.fog = new THREE.FogExp2(0x020617, 0.036);
    }

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);

    // Studio Lighting
    scene.add(new THREE.AmbientLight(0xdbeafe, 0.35));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(6, 10, 8);
    keyLight.castShadow = !transparentBg;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x10b981, 1.8);
    rimLight.position.set(-8, 4, -7);
    scene.add(rimLight);

    // Dark Studio Stage Grid & Glowing Rings (hidden when composited over real photography)
    const grid = new THREE.GridHelper(32, 32, 0x10b981, 0x0f172a);
    grid.position.y = -2.6;
    grid.visible = !transparentBg;
    scene.add(grid);

    const ringGroup = new THREE.Group();
    [3.8, 5.4, 7.2].forEach((rad, i) => {
      const r = new THREE.Mesh(
        new THREE.RingGeometry(rad, rad + 0.045, 72),
        new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide, transparent: true, opacity: 0.4 - i * 0.1 })
      );
      r.rotation.x = Math.PI / 2;
      r.position.y = -2.58;
      ringGroup.add(r);
    });
    ringGroup.visible = !transparentBg;
    scene.add(ringGroup);

    const rig = buildKnifeRig(scene);
    if (wireframeOnly) {
      rig.solidParts.forEach((m) => (m.visible = false));
      rig.tweezers.visible = false;
      rig.emblemGroup.visible = false;
      rig.wireOverlay.visible = true;
    }
    stateRef.current = { renderer, scene, camera, rig, ringGroup };

    return () => {
      renderer.dispose();
      stateRef.current = null;
    };
  }, [width, height, transparentBg, wireframeOnly]);

  // Deterministic frame-by-frame 3D state update & synchronous render
  useEffect(() => {
    const st = stateRef.current;
    if (!st) return;
    const { renderer, scene, camera, rig, ringGroup } = st;

    const p = frame / Math.max(1, durationInFrames);
    const ease = Easing.bezier(0.25, 0.1, 0.25, 1)(p);

    // Reset mode visibility defaults
    rig.pedestal.visible = false;
    rig.wireOverlay.visible = wireframeOnly;
    rig.hrcBars.forEach((b) => (b.visible = false));
    rig.cpuGroup.visible = false;
    rig.forgeLight.intensity = 0;
    rig.mainBladeMat.emissive.setHex(0x000000);
    rig.mainBladeMat.emissiveIntensity = 0;
    (rig.particles.material as THREE.PointsMaterial).color.setHex(0x34d399);

    // Exploded Z-separation factor (0 = assembled, 1 = full CAD exploded)
    let explode = 0;
    let mainAngle = Math.PI * 0.66;
    let smallAngle = Math.PI * 0.36;
    let sawAngle = Math.PI * 0.44;
    let scissorsAngle = Math.PI * 0.56;
    let openerAngle = -Math.PI * 0.48;
    let corkAngle = Math.PI * 0.42;
    let tweezerOut = 0;

    // Camera defaults (framed cleanly so blades & HUD never clip)
    let camRadius = 15.6;
    let camTheta = interpolate(ease, [0, 1], [-0.75 * orbitDir, 0.85 * orbitDir]);
    let camPhi = interpolate(p, [0, 1], [0.44, 0.28]);
    let lookTarget = new THREE.Vector3(0, 1.1, 0);

    if (mode === "hero" || mode === "verdict") {
      const fan = interpolate(p, [0.05, 0.65], [0.18, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      mainAngle = Math.PI * 0.72 * fan;
      smallAngle = Math.PI * 0.34 * fan;
      sawAngle = Math.PI * 0.46 * fan;
      scissorsAngle = Math.PI * 0.54 * fan;
      openerAngle = -Math.PI * 0.48 * fan;
      corkAngle = Math.PI * 0.45 * fan;
      tweezerOut = 1.1 * fan;
      camRadius = interpolate(p, [0, 1], [16.8, 14.4]);
      camTheta = interpolate(p, [0, 1], [-0.9 * orbitDir, 1.05 * orbitDir]);
      lookTarget = new THREE.Vector3(0, 1.25, 0);
      rig.root.rotation.x = Math.sin(p * Math.PI) * 0.14;
      if (mode === "verdict") rig.pedestal.visible = true;
    } else if (mode === "origin") {
      rig.wireOverlay.visible = true;
      explode = interpolate(p, [0.1, 0.8], [0.5, 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      mainAngle = Math.PI * 0.68;
      sawAngle = 0.32;
      scissorsAngle = 0.28;
      camRadius = 15.8;
      camTheta = interpolate(p, [0, 1], [-1.1, 0.9]);
      camPhi = 0.5;
      lookTarget = new THREE.Vector3(0, 1.0, 0);
    } else if (mode === "museum") {
      rig.pedestal.visible = true;
      camTheta = p * Math.PI * 1.4 * orbitDir;
      camPhi = 0.38;
      camRadius = 15.2;
      lookTarget = new THREE.Vector3(0, 1.0, 0);
      mainAngle = Math.PI * 0.7;
      sawAngle = Math.PI * 0.45;
      scissorsAngle = Math.PI * 0.48;
    } else if (mode === "flaws") {
      mainAngle = Math.PI * 0.74;
      // Show slight flex wobble to illustrate non-locking slip-joint limit
      mainAngle += Math.sin(p * Math.PI * 6) * 0.08;
      camRadius = 13.8;
      camTheta = interpolate(p, [0, 1], [0.45, -0.55]);
      lookTarget = new THREE.Vector3(-0.6, 1.0, 0);
    } else if (mode === "metallurgy") {
      rig.hrcBars.forEach((b, idx) => {
        b.visible = true;
        const grow = interpolate(p, [0.05 + idx * 0.08, 0.45 + idx * 0.08], [0.05, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        b.scale.y = grow;
      });
      // Glowing red-hot blade heat treatment effect
      const heat = Math.sin(p * Math.PI);
      rig.mainBladeMat.emissive.setHex(0xff3b00);
      rig.mainBladeMat.emissiveIntensity = 1.9 * heat;
      rig.forgeLight.intensity = 7.5 * heat;
      (rig.particles.material as THREE.PointsMaterial).color.setHex(0xfbbf24);
      mainAngle = Math.PI * 0.85;
      sawAngle = 0.15;
      scissorsAngle = 0.15;
      openerAngle = -0.1;
      camRadius = 16.5;
      camTheta = interpolate(p, [0, 1], [-0.5, 0.45]);
      lookTarget = new THREE.Vector3(-0.6, 0.6, -1.2);
    } else if (mode === "exploded") {
      explode = interpolate(p, [0.05, 0.45, 0.95], [0.15, 1.0, 0.92], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      mainAngle = Math.PI * 0.62;
      sawAngle = Math.PI * 0.36;
      scissorsAngle = Math.PI * 0.36;
      camRadius = 17.5;
      camTheta = interpolate(p, [0, 1], [-1.15, 1.15]);
      camPhi = interpolate(p, [0, 1], [0.52, 0.3]);
      lookTarget = new THREE.Vector3(0, 1.0, 0);
    } else if (mode === "slipjoint") {
      // Close-up spine macro showing 0 -> 90 -> 180 deg cam detent
      const snap = p < 0.35 ? interpolate(p, [0, 0.35], [0.05, Math.PI / 2]) : p < 0.6 ? Math.PI / 2 : interpolate(p, [0.6, 0.9], [Math.PI / 2, Math.PI]);
      mainAngle = snap;
      sawAngle = 0;
      smallAngle = 0;
      scissorsAngle = 0;
      openerAngle = 0;
      corkAngle = 0;
      camRadius = 11.0;
      camTheta = interpolate(p, [0, 1], [-0.75, 0.45]);
      camPhi = 0.34;
      lookTarget = new THREE.Vector3(-2.2, 0.6, 0);
    } else if (mode === "cpu") {
      rig.cpuGroup.visible = true;
      rig.cpuGroup.children.forEach((c, idx) => {
        const drop = interpolate(p, [0.05 + idx * 0.06, 0.3 + idx * 0.06], [0.01, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        c.scale.y = drop;
      });
      camRadius = 16.5;
      camTheta = interpolate(p, [0, 1], [0.55, -0.45]);
      lookTarget = new THREE.Vector3(-0.6, 0.4, -1.2);
    }

    // Apply Z-axis exploded layer positions
    const zGap = explode * 2.15;
    rig.frontScale.position.z = 0.86 + zGap * 1.85;
    rig.emblemGroup.position.z = 0.86 + zGap * 1.85;
    rig.tweezers.position.z = 0.85 + zGap * 1.85;
    rig.tweezers.position.x = 3.4 + tweezerOut;
    rig.liner1.position.z = 0.56 + zGap * 1.15;
    rig.mainBladePivot.position.z = 0.35 + zGap * 0.65;
    rig.smallBladePivot.position.z = 0.15 + zGap * 0.35;
    rig.liner2.position.z = 0.0;
    rig.spring1.position.z = 0.24 + zGap * 0.48;
    rig.spring2.position.z = -0.24 - zGap * 0.48;
    rig.sawPivot.position.z = -0.15 - zGap * 0.35;
    rig.scissorsPivot.position.z = -0.35 - zGap * 0.65;
    rig.openerPivot.position.z = -0.5 - zGap * 0.85;
    rig.liner3.position.z = -0.56 - zGap * 1.15;
    rig.backScale.position.z = -0.86 - zGap * 1.85;
    rig.corkscrewPivot.position.z = -0.22 - zGap * 0.45;
    rig.rivets.forEach((rv) => {
      rv.scale.y = 1 + explode * 3.8;
    });

    // Apply tool pivot rotations
    rig.mainBladePivot.rotation.z = mainAngle;
    rig.smallBladePivot.rotation.z = -smallAngle;
    rig.sawPivot.rotation.z = sawAngle;
    rig.scissorsPivot.rotation.z = -scissorsAngle;
    rig.openerPivot.rotation.z = openerAngle;
    rig.corkscrewPivot.rotation.x = corkAngle;

    // Gentle levitation & ring rotation
    rig.root.position.y = Math.sin(p * Math.PI * 2) * 0.14;
    ringGroup.rotation.y = p * Math.PI * 0.5;
    rig.particles.rotation.y = p * 0.6;

    // Update 3D Camera Orbit
    camera.position.set(
      lookTarget.x + camRadius * Math.sin(camTheta) * Math.cos(camPhi),
      lookTarget.y + camRadius * Math.sin(camPhi) + 0.6,
      lookTarget.z + camRadius * Math.cos(camTheta) * Math.cos(camPhi)
    );
    camera.lookAt(lookTarget);

    renderer.render(scene, camera);
  }, [frame, durationInFrames, mode, orbitDir]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        display: "block",
      }}
    />
  );
};
