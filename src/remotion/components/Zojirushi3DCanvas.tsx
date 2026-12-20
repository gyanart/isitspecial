import React, { useEffect, useRef } from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type Zojirushi3DMode =
  | "hero"
  | "origin"
  | "vacuum"
  | "copper"
  | "retention"
  | "slicksteel"
  | "lid"
  | "gaskets"
  | "cpu"
  | "verdict";

interface Zojirushi3DCanvasProps {
  mode: Zojirushi3DMode;
  orbitDir?: 1 | -1;
  transparentBg?: boolean;
  wireframeOnly?: boolean;
}

interface BottleRig {
  root: THREE.Group;
  outerShellFront: THREE.Mesh;
  outerShellCut: THREE.Mesh;
  vacuumWire: THREE.Mesh;
  copperShieldCut: THREE.Mesh;
  copperMat: THREE.MeshStandardMaterial;
  innerVessel: THREE.Mesh;
  coffeeLiquid: THREE.Mesh;
  irRings: THREE.Mesh[];
  collar: THREE.Mesh;
  mainGasket: THREE.Mesh;
  valveStopper: THREE.Mesh;
  valveGasket: THREE.Mesh;
  capPivot: THREE.Group;
  safetyLatch: THREE.Mesh;
  wireOverlay: THREE.Group;
  solidMeshes: THREE.Mesh[];
  pedestal: THREE.Mesh;
  retentionBars: THREE.Mesh[];
  cpuBars: THREE.Mesh[];
  particles: THREE.Points;
  thermalLight: THREE.PointLight;
}

function buildBottleRig(): BottleRig {
  const root = new THREE.Group();
  const solidMeshes: THREE.Mesh[] = [];
  const wireOverlay = new THREE.Group();

  // Materials
  const outerMat = new THREE.MeshStandardMaterial({
    color: 0x181c24,
    metalness: 0.72,
    roughness: 0.28,
    side: THREE.DoubleSide,
  });

  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    metalness: 0.94,
    roughness: 0.16,
    emissive: 0x92400e,
    emissiveIntensity: 0.25,
    side: THREE.DoubleSide,
  });

  const slickSteelMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.97,
    roughness: 0.08,
    side: THREE.DoubleSide,
  });

  const siliconeMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    metalness: 0.05,
    roughness: 0.65,
  });

  const polymerMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.18,
    roughness: 0.42,
  });

  const accentGreenMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    metalness: 0.35,
    roughness: 0.25,
    emissive: 0x059669,
    emissiveIntensity: 0.45,
  });

  const wireLineMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    wireframe: true,
    transparent: true,
    opacity: 0.42,
  });

  const regWire = (geo: THREE.BufferGeometry, parent?: THREE.Object3D, mat?: THREE.Material) => {
    const w = new THREE.Mesh(geo, mat || wireLineMat);
    if (parent) parent.add(w);
    else wireOverlay.add(w);
    return w;
  };

  // 1. Full outer cylinder (closed 360 deg for hero/verdict) & half cutaway (220 deg)
  const outerFullGeo = new THREE.CylinderGeometry(1.42, 1.4, 7.6, 56, 1, false);
  const outerShellFront = new THREE.Mesh(outerFullGeo, outerMat);
  solidMeshes.push(outerShellFront);
  root.add(outerShellFront);
  regWire(outerFullGeo);

  const outerCutGeo = new THREE.CylinderGeometry(1.42, 1.4, 7.6, 48, 1, true, Math.PI * 0.36, Math.PI * 1.28);
  const outerShellCut = new THREE.Mesh(outerCutGeo, outerMat);
  outerShellCut.visible = false;
  solidMeshes.push(outerShellCut);
  root.add(outerShellCut);

  // Outer bottom base disc
  const baseCap = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.36, 0.24, 48), slickSteelMat);
  baseCap.position.y = -3.86;
  solidMeshes.push(baseCap);
  root.add(baseCap);

  // 2. 1mm Hard Vacuum Cavity glowing wireframe shell
  const vacGeo = new THREE.CylinderGeometry(1.33, 1.31, 7.2, 32, 8, true);
  const vacuumWire = new THREE.Mesh(
    vacGeo,
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.32,
    })
  );
  vacuumWire.visible = false;
  root.add(vacuumWire);

  // 3. Copper Foil Radiation Wrap (stepped concentric reveal facing +Z cutaway)
  const copperCutGeo = new THREE.CylinderGeometry(1.25, 1.23, 6.95, 48, 1, true, Math.PI * 0.22, Math.PI * 1.56);
  const copperShieldCut = new THREE.Mesh(copperCutGeo, copperMat);
  copperShieldCut.visible = false;
  solidMeshes.push(copperShieldCut);
  root.add(copperShieldCut);
  regWire(copperCutGeo);

  // 4. Inner Electropolished SlickSteel® Vessel (stepped slightly wider reveal inside copper)
  const innerGeo = new THREE.CylinderGeometry(1.17, 1.14, 6.85, 48, 1, true, Math.PI * 0.14, Math.PI * 1.72);
  const innerVessel = new THREE.Mesh(innerGeo, slickSteelMat);
  innerVessel.position.y = 0.06;
  solidMeshes.push(innerVessel);
  root.add(innerVessel);
  regWire(innerGeo);

  // Hot coffee liquid core inside vessel
  const liquidGeo = new THREE.CylinderGeometry(1.12, 1.1, 5.2, 40);
  const liquidMat = new THREE.MeshStandardMaterial({
    color: 0x92400e,
    emissive: 0x451a03,
    emissiveIntensity: 0.45,
    metalness: 0.15,
    roughness: 0.12,
    transparent: true,
    opacity: 0.86,
  });
  const coffeeLiquid = new THREE.Mesh(liquidGeo, liquidMat);
  coffeeLiquid.position.y = -0.65;
  solidMeshes.push(coffeeLiquid);
  root.add(coffeeLiquid);

  // 5. Infrared Radiation Reflection Rings (animated outward/inward in copper mode)
  const irRings: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.032, 12, 48),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xf59e0b : 0xfef08a,
        transparent: true,
        opacity: 0.85,
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -2.0 + i * 1.35;
    ring.visible = false;
    root.add(ring);
    irRings.push(ring);
  }

  // 6. Precision Lip & Lid Stack (y >= 3.8)
  const rimRing = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.09, 16, 48), slickSteelMat);
  rimRing.rotation.x = Math.PI / 2;
  rimRing.position.y = 3.82;
  solidMeshes.push(rimRing);
  root.add(rimRing);

  // Threaded Polypropylene Collar
  const collarGeo = new THREE.CylinderGeometry(1.44, 1.44, 1.05, 48);
  const collar = new THREE.Mesh(collarGeo, polymerMat);
  collar.position.y = 4.35;
  solidMeshes.push(collar);
  root.add(collar);
  regWire(collarGeo, collar);

  // Main White Silicone O-Ring Gasket
  const mainGasket = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.085, 16, 48), siliconeMat);
  mainGasket.rotation.x = Math.PI / 2;
  mainGasket.position.y = 3.92;
  solidMeshes.push(mainGasket);
  root.add(mainGasket);

  // Center Valve Stopper Assembly & Secondary Gasket
  const valveStopper = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 0.68, 32), polymerMat);
  valveStopper.position.y = 4.25;
  solidMeshes.push(valveStopper);
  root.add(valveStopper);

  const valveGasket = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.065, 14, 36), siliconeMat);
  valveGasket.rotation.x = Math.PI / 2;
  valveGasket.position.y = 4.02;
  solidMeshes.push(valveGasket);
  root.add(valveGasket);

  // Hinged Flip-Open Cap Group (pivots at back edge z = -1.35, y = 4.86)
  const capPivot = new THREE.Group();
  capPivot.position.set(0, 4.86, -1.32);
  const capDome = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.44, 0.68, 48), outerMat);
  capDome.position.set(0, 0.34, 1.32);
  solidMeshes.push(capDome);
  capPivot.add(capDome);
  regWire(new THREE.CylinderGeometry(1.4, 1.44, 0.68, 24), capDome);

  // Emerald Drink Spout Arch inside cap
  const spoutMesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.65), accentGreenMat);
  spoutMesh.position.set(0, -0.02, 2.05);
  solidMeshes.push(spoutMesh);
  capPivot.add(spoutMesh);
  root.add(capPivot);

  // Sliding Safety Lock Switch on front latch
  const safetyLatch = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.28, 0.26), accentGreenMat);
  safetyLatch.position.set(0, 4.45, 1.46);
  solidMeshes.push(safetyLatch);
  root.add(safetyLatch);

  root.add(wireOverlay);

  // Museum Pedestal
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 3.6, 0.55, 48),
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.72,
      roughness: 0.22,
      emissive: 0x064e3b,
      emissiveIntensity: 0.35,
    })
  );
  pedestal.position.y = -4.25;
  pedestal.visible = false;
  root.add(pedestal);

  // 6-Hour Heat Retention Comparison Bars (for "retention" mode)
  const retentionBars: THREE.Mesh[] = [];
  const retColors = [0xf59e0b, 0x38bdf8, 0xef4444];
  const retHeights = [4.6, 2.7, 1.2];
  for (let i = 0; i < 3; i++) {
    const geo = new THREE.BoxGeometry(0.85, retHeights[i], 0.85);
    geo.translate(0, retHeights[i] / 2, 0);
    const bar = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        color: retColors[i],
        metalness: 0.45,
        roughness: 0.25,
        emissive: retColors[i],
        emissiveIntensity: 0.3,
      })
    );
    bar.position.set(-4.2 + i * 1.35, -3.2, 0.5);
    bar.visible = false;
    root.add(bar);
    retentionBars.push(bar);
  }

  // CPU Economics Bars (for "cpu" mode)
  const cpuBars: THREE.Mesh[] = [];
  const cpuColors = [0x10b981, 0xef4444, 0xfbbf24];
  const cpuHeights = [1.1, 4.4, 5.2];
  for (let i = 0; i < 3; i++) {
    const geo = new THREE.BoxGeometry(0.95, cpuHeights[i], 0.95);
    geo.translate(0, cpuHeights[i] / 2, 0);
    const bar = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        color: cpuColors[i],
        metalness: 0.4,
        roughness: 0.3,
        emissive: cpuColors[i],
        emissiveIntensity: 0.25,
      })
    );
    bar.position.set(-4.5 + i * 1.4, -3.2, 0.6);
    bar.visible = false;
    root.add(bar);
    cpuBars.push(bar);
  }

  // Ambient Thermal / Vacuum Particles
  const pCount = 150;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const a = (i * 2.39996) % (Math.PI * 2);
    const r = 2.6 + (i % 7) * 0.65;
    pPos[i * 3] = Math.cos(a) * r;
    pPos[i * 3 + 1] = ((i % 21) - 10) * 0.55;
    pPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ color: 0xf59e0b, size: 0.085, transparent: true, opacity: 0.72 })
  );
  root.add(particles);

  const thermalLight = new THREE.PointLight(0xf59e0b, 0, 14);
  thermalLight.position.set(0, 0.5, 1.5);
  root.add(thermalLight);

  return {
    root,
    outerShellFront,
    outerShellCut,
    vacuumWire,
    copperShieldCut,
    copperMat,
    innerVessel,
    coffeeLiquid,
    irRings,
    collar,
    mainGasket,
    valveStopper,
    valveGasket,
    capPivot,
    safetyLatch,
    wireOverlay,
    solidMeshes,
    pedestal,
    retentionBars,
    cpuBars,
    particles,
    thermalLight,
  };
}

export const Zojirushi3DCanvas: React.FC<Zojirushi3DCanvasProps> = ({
  mode,
  orbitDir = 1,
  transparentBg = false,
  wireframeOnly = false,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    rig: BottleRig;
    ringGroup: THREE.Group;
  } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: transparentBg,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    const scene = new THREE.Scene();
    if (!transparentBg) {
      scene.background = new THREE.Color(0x020617);
      scene.fog = new THREE.FogExp2(0x020617, 0.018);
    }

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(6, 10, 8);
    scene.add(keyLight);

    const rimEmerald = new THREE.DirectionalLight(0x10b981, 1.8);
    rimEmerald.position.set(-8, 4, -6);
    scene.add(rimEmerald);

    const copperFill = new THREE.DirectionalLight(0xfbbf24, 1.3);
    copperFill.position.set(4, -5, 6);
    scene.add(copperFill);

    scene.add(new THREE.AmbientLight(0x94a3b8, 0.65));

    const rig = buildBottleRig();
    scene.add(rig.root);

    const ringGroup = new THREE.Group();
    const outerGridRing = new THREE.Mesh(
      new THREE.TorusGeometry(4.6, 0.02, 12, 96),
      new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.25 })
    );
    outerGridRing.rotation.x = Math.PI / 2;
    outerGridRing.position.y = -4.0;
    ringGroup.add(outerGridRing);
    scene.add(ringGroup);

    stateRef.current = { renderer, scene, camera, rig, ringGroup };
    return () => {
      pmrem.dispose();
      renderer.dispose();
      stateRef.current = null;
    };
  }, [width, height, transparentBg]);

  useEffect(() => {
    const st = stateRef.current;
    if (!st) return;
    const { renderer, scene, camera, rig, ringGroup } = st;

    const p = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames - 1)));
    const ease = Easing.inOut(Easing.cubic)(p);

    rig.wireOverlay.visible = true;
    rig.solidMeshes.forEach((m) => {
      m.visible = !wireframeOnly;
    });

    // Reset dynamic defaults
    rig.outerShellFront.visible = !wireframeOnly;
    rig.outerShellCut.visible = false;
    rig.vacuumWire.visible = false;
    rig.copperShieldCut.visible = false;
    rig.pedestal.visible = false;
    rig.retentionBars.forEach((b) => (b.visible = false));
    rig.cpuBars.forEach((b) => (b.visible = false));
    rig.irRings.forEach((r) => (r.visible = false));
    rig.copperMat.emissiveIntensity = 0.25;
    rig.thermalLight.intensity = 0;

    let camRadius = 17.5;
    let camTheta = interpolate(p, [0, 1], [-0.45 * orbitDir, 0.45 * orbitDir]);
    let camPhi = 0.24;
    let lookTarget = new THREE.Vector3(0.4, 0.4, 0);
    let lidExplode = 0;
    let capOpen = 0;
    let copperPulse = 0;

    if (mode === "hero") {
      capOpen = interpolate(p, [0.1, 0.55], [0, 0.45], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      camTheta = interpolate(p, [0, 1], [-0.55, 0.55]) * orbitDir;
      camRadius = 17.0;
    } else if (mode === "origin") {
      camTheta = interpolate(p, [0, 1], [-Math.PI * 0.35, Math.PI * 0.35]) * orbitDir;
      camRadius = 17.5;
      camPhi = 0.3;
    } else if (mode === "vacuum") {
      rig.outerShellFront.visible = false;
      rig.outerShellCut.visible = !wireframeOnly;
      rig.vacuumWire.visible = true;
      rig.copperShieldCut.visible = !wireframeOnly;
      camRadius = 16.5;
      camTheta = interpolate(p, [0, 1], [-0.38, 0.42]);
      camPhi = 0.22;
      lookTarget = new THREE.Vector3(0.35, 0.35, 0);
    } else if (mode === "copper") {
      rig.outerShellFront.visible = false;
      rig.outerShellCut.visible = !wireframeOnly;
      rig.vacuumWire.visible = true;
      rig.copperShieldCut.visible = !wireframeOnly;
      copperPulse = 0.5 + 0.5 * Math.sin(p * Math.PI * 5);
      rig.copperMat.emissiveIntensity = 0.55 + copperPulse * 0.85;
      rig.thermalLight.intensity = 5.5;
      rig.irRings.forEach((r, idx) => {
        r.visible = true;
        const wave = (p * 3 + idx * 0.25) % 1;
        const sc = wave < 0.5 ? interpolate(wave, [0, 0.5], [0.85, 1.24]) : interpolate(wave, [0.5, 1], [1.24, 0.85]);
        r.scale.set(sc, sc, 1);
      });
      camRadius = 16.2;
      camTheta = interpolate(p, [0, 1], [-0.32, 0.38]);
      lookTarget = new THREE.Vector3(0.35, 0.35, 0);
    } else if (mode === "retention") {
      rig.outerShellFront.visible = false;
      rig.outerShellCut.visible = !wireframeOnly;
      rig.copperShieldCut.visible = !wireframeOnly;
      rig.retentionBars.forEach((b, idx) => {
        b.visible = !wireframeOnly;
        b.scale.y = interpolate(p, [0.05 + idx * 0.08, 0.4 + idx * 0.08], [0.04, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
      });
      camRadius = 18.0;
      camTheta = interpolate(p, [0, 1], [-0.35, 0.42]);
      lookTarget = new THREE.Vector3(-0.6, 0.2, 0);
    } else if (mode === "slicksteel") {
      rig.outerShellFront.visible = false;
      rig.outerShellCut.visible = !wireframeOnly;
      capOpen = Math.PI * 0.58;
      lidExplode = 0.45;
      camPhi = 0.55;
      camRadius = 15.8;
      lookTarget = new THREE.Vector3(0, 1.4, 0);
    } else if (mode === "lid") {
      capOpen = interpolate(p, [0.1, 0.45, 0.75, 1], [0, Math.PI * 0.62, Math.PI * 0.62, 0.15]);
      lidExplode = interpolate(p, [0.15, 0.6], [0.05, 0.65], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      rig.safetyLatch.position.x = p > 0.35 ? 0.32 : 0.0;
      camRadius = 13.8;
      camPhi = 0.34;
      camTheta = interpolate(p, [0, 1], [-0.55, 0.5]);
      lookTarget = new THREE.Vector3(0.3, 4.1, 0);
    } else if (mode === "gaskets") {
      lidExplode = interpolate(p, [0.05, 0.5, 0.95], [0.25, 1.25, 1.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      capOpen = Math.PI * 0.5;
      camRadius = 14.5;
      camPhi = 0.32;
      camTheta = interpolate(p, [0, 1], [-0.75, 0.65]);
      lookTarget = new THREE.Vector3(0.3, 4.8, 0);
    } else if (mode === "cpu") {
      rig.cpuBars.forEach((b, idx) => {
        b.visible = !wireframeOnly;
        b.scale.y = interpolate(p, [0.05 + idx * 0.06, 0.35 + idx * 0.06], [0.02, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
      });
      camRadius = 18.2;
      camTheta = interpolate(p, [0, 1], [0.42, -0.32]);
      lookTarget = new THREE.Vector3(-0.6, 0.2, 0);
    } else if (mode === "verdict") {
      rig.pedestal.visible = !wireframeOnly;
      capOpen = Math.PI * 0.22;
      camRadius = 17.8;
      camTheta = interpolate(ease, [0, 1], [-Math.PI * 0.65, Math.PI * 0.65]) * orbitDir;
      camPhi = 0.26;
      lookTarget = new THREE.Vector3(0.35, 0.2, 0);
    }

    // Apply lid explosion offsets along Y
    rig.collar.position.y = 4.35 + lidExplode * 1.1;
    rig.mainGasket.position.y = 3.92 + lidExplode * 0.5;
    rig.valveGasket.position.y = 4.02 + lidExplode * 1.6;
    rig.valveStopper.position.y = 4.25 + lidExplode * 2.15;
    rig.capPivot.position.y = 4.86 + lidExplode * 2.8;
    rig.safetyLatch.position.y = 4.45 + lidExplode * 1.1;
    rig.capPivot.rotation.x = -capOpen;

    rig.root.position.y = Math.sin(p * Math.PI * 2) * 0.12 - 0.5;
    ringGroup.rotation.y = p * Math.PI * 0.45;
    rig.particles.rotation.y = p * 0.5;

    camera.position.set(
      lookTarget.x + camRadius * Math.sin(camTheta) * Math.cos(camPhi),
      lookTarget.y + camRadius * Math.sin(camPhi) + 0.5,
      lookTarget.z + camRadius * Math.cos(camTheta) * Math.cos(camPhi)
    );
    camera.lookAt(lookTarget);
    renderer.render(scene, camera);
  }, [frame, durationInFrames, mode, orbitDir, wireframeOnly]);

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
