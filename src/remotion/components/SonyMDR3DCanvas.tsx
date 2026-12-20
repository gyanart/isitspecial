import React, { useEffect, useRef } from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type SonyMDR3DMode =
  | "hero"
  | "origin"
  | "driver"
  | "frequency"
  | "cable"
  | "serviceable"
  | "cpu"
  | "verdict";

interface SonyMDR3DCanvasProps {
  mode: SonyMDR3DMode;
  orbitDir?: 1 | -1;
  transparentBg?: boolean;
  wireframeOnly?: boolean;
}

interface HeadphoneRig {
  root: THREE.Group;
  headbandGroup: THREE.Group;
  leftCupGroup: THREE.Group;
  rightCupGroup: THREE.Group;
  // Explodable right earcup CAD stack (along +X outward)
  rightHousing: THREE.Mesh;
  magnetRing: THREE.Mesh;
  voiceCoil: THREE.Mesh;
  petDiaphragm: THREE.Mesh;
  bafflePlate: THREE.Mesh;
  phillipsScrews: THREE.Mesh[];
  rightEarpad: THREE.Mesh;
  coiledCable: THREE.Mesh;
  trsPlugGroup: THREE.Group;
  waveRings: THREE.Mesh[];
  freqBars: THREE.Mesh[];
  cpuGroup: THREE.Group;
  pedestal: THREE.Mesh;
  wireOverlay: THREE.Group;
  solidMeshes: THREE.Mesh[];
  particles: THREE.Points;
  acousticLight: THREE.PointLight;
}

function makeCoiledCableGeometry(): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  const steps = 180;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // Start at left earcup bottom (-2.35, -1.65, 0) and sweep down + forward to TRS jack
    const baseX = interpolate(t, [0, 0.35, 1], [-2.25, -2.95, 1.8]);
    const baseY = interpolate(t, [0, 0.45, 1], [-1.75, -3.55, -3.45]);
    const baseZ = interpolate(t, [0, 0.5, 1], [0.15, 1.5, 2.3]);
    // Tight helical coils in the middle 65% of the cord
    const coilEnv = t > 0.14 && t < 0.82 ? Math.sin(((t - 0.14) / 0.68) * Math.PI) : 0;
    const coilAng = t * Math.PI * 2 * 22;
    const r = 0.22 * coilEnv;
    pts.push(
      new THREE.Vector3(
        baseX + Math.cos(coilAng) * r * 0.45,
        baseY + Math.sin(coilAng) * r,
        baseZ + Math.cos(coilAng) * r * 0.85
      )
    );
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 180, 0.052, 8, false);
}

function makeHeadbandArchGeometry(): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = interpolate(t, [0, 1], [Math.PI * 0.92, Math.PI * 0.08]);
    const x = Math.cos(ang) * 2.38;
    const y = Math.sin(ang) * 2.55 + 0.45;
    pts.push(new THREE.Vector3(x, y, 0));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 48, 0.26, 16, false);
}

function buildHeadphoneRig(scene: THREE.Scene): HeadphoneRig {
  const root = new THREE.Group();
  scene.add(root);

  const solidMeshes: THREE.Mesh[] = [];
  const wireOverlay = new THREE.Group();

  // Materials
  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    metalness: 0.35,
    roughness: 0.48,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.12,
    roughness: 0.62,
  });
  const brushedSteelMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    metalness: 0.92,
    roughness: 0.2,
  });
  const studioBlueMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    metalness: 0.45,
    roughness: 0.28,
    emissive: 0x0369a1,
    emissiveIntensity: 0.35,
  });
  const neodymiumMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.96,
    roughness: 0.14,
  });
  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    metalness: 0.94,
    roughness: 0.18,
    emissive: 0x92400e,
    emissiveIntensity: 0.28,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.95,
    roughness: 0.16,
  });
  const petFilmMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    metalness: 0.1,
    roughness: 0.15,
    transmission: 0.45,
    transparent: true,
    opacity: 0.84,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
    side: THREE.DoubleSide,
  });
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    wireframe: true,
    transparent: true,
    opacity: 0.44,
  });

  const addMesh = (mesh: THREE.Mesh, parent: THREE.Object3D, includeWire = true) => {
    solidMeshes.push(mesh);
    parent.add(mesh);
    if (includeWire) {
      const w = new THREE.Mesh(mesh.geometry, wireMat);
      w.position.copy(mesh.position);
      w.rotation.copy(mesh.rotation);
      w.scale.copy(mesh.scale);
      if (parent === root) {
        wireOverlay.add(w);
      } else {
        // Attach wireframe copy directly inside articulated group so transforms match
        w.userData.isWire = true;
        parent.add(w);
      }
    }
    return mesh;
  };

  // 1. Headband Arch + Spring-Steel Core + Slider Collars
  const headbandGroup = new THREE.Group();
  root.add(headbandGroup);

  const archGeo = makeHeadbandArchGeometry();
  const archMesh = new THREE.Mesh(archGeo, leatherMat);
  archMesh.scale.set(1, 1, 1.55);
  addMesh(archMesh, headbandGroup);

  // Inner Spring Steel Band Strip
  const steelStrip = new THREE.Mesh(archGeo, brushedSteelMat);
  steelStrip.scale.set(0.96, 0.96, 0.45);
  addMesh(steelStrip, headbandGroup, false);

  // Left & Right Hinge Slider Blocks with Studio Blue Accents
  [-1, 1].forEach((side) => {
    const slider = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.64), matteBlackMat);
    slider.position.set(side * 2.36, 0.92, 0);
    addMesh(slider, headbandGroup);

    const blueTab = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.24, 0.38), studioBlueMat);
    blueTab.position.set(side * 2.55, 0.92, 0);
    addMesh(blueTab, headbandGroup, false);

    // Brushed Steel Slider Arms
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.85, 0.36), brushedSteelMat);
    arm.position.set(side * 2.38, 0.35, 0);
    addMesh(arm, headbandGroup);
  });

  // Helper for Elliptical Earcup Housing + Gimbal Yoke
  const buildYoke = (side: -1 | 1, parent: THREE.Group) => {
    const yoke = new THREE.Mesh(
      new THREE.TorusGeometry(1.18, 0.085, 12, 36, Math.PI * 1.05),
      brushedSteelMat
    );
    yoke.rotation.y = Math.PI / 2;
    yoke.rotation.z = Math.PI * 0.48;
    yoke.position.set(side * 0.16, 0, 0);
    addMesh(yoke, parent);
  };

  // 2. Left Earcup Group (Assembled Reference Cup)
  const leftCupGroup = new THREE.Group();
  leftCupGroup.position.set(-2.22, -0.58, 0);
  root.add(leftCupGroup);
  buildYoke(-1, leftCupGroup);

  const leftHousingGeo = new THREE.CylinderGeometry(1.18, 1.05, 0.72, 48);
  leftHousingGeo.rotateZ(Math.PI / 2);
  const leftHousing = new THREE.Mesh(leftHousingGeo, matteBlackMat);
  leftHousing.scale.set(1, 1.24, 1);
  leftHousing.position.set(-0.22, 0, 0);
  addMesh(leftHousing, leftCupGroup);

  const leftAccentRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.045, 12, 48), brushedSteelMat);
  leftAccentRing.rotation.y = Math.PI / 2;
  leftAccentRing.scale.set(1, 1.22, 1);
  leftAccentRing.position.set(-0.56, 0, 0);
  addMesh(leftAccentRing, leftCupGroup, false);

  const leftBlueStripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 1.05), studioBlueMat);
  leftBlueStripe.position.set(-0.6, -0.42, 0);
  addMesh(leftBlueStripe, leftCupGroup, false);

  const leftPad = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.28, 20, 48), leatherMat);
  leftPad.rotation.y = Math.PI / 2;
  leftPad.scale.set(1, 1.22, 1);
  leftPad.position.set(0.24, 0, 0);
  addMesh(leftPad, leftCupGroup);

  // 3. Right Earcup Group (Full Explodable CAD Stack along +X)
  const rightCupGroup = new THREE.Group();
  rightCupGroup.position.set(2.22, -0.58, 0);
  root.add(rightCupGroup);
  buildYoke(1, rightCupGroup);

  const rightHousingGeo = new THREE.CylinderGeometry(1.05, 1.18, 0.72, 48);
  rightHousingGeo.rotateZ(Math.PI / 2);
  const rightHousing = new THREE.Mesh(rightHousingGeo, matteBlackMat);
  rightHousing.scale.set(1, 1.24, 1);
  rightHousing.position.set(0.22, 0, 0);
  addMesh(rightHousing, rightCupGroup);

  const rightAccentRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.045, 12, 48), brushedSteelMat);
  rightAccentRing.rotation.y = Math.PI / 2;
  rightAccentRing.scale.set(1, 1.22, 1);
  rightAccentRing.position.set(0.56, 0, 0);
  addMesh(rightAccentRing, rightHousing, false);

  const rightBlueStripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 1.05), studioBlueMat);
  rightBlueStripe.position.set(0.38, -0.42, 0);
  addMesh(rightBlueStripe, rightHousing, false);

  // 3a. Neodymium Magnet Ring (40mm Driver Motor)
  const magnetGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.26, 36);
  magnetGeo.rotateZ(Math.PI / 2);
  const magnetRing = new THREE.Mesh(magnetGeo, neodymiumMat);
  addMesh(magnetRing, rightCupGroup);

  // 3b. Copper Voice Coil Winding
  const coilGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.24, 36, 1, true);
  coilGeo.rotateZ(Math.PI / 2);
  const voiceCoil = new THREE.Mesh(coilGeo, copperMat);
  addMesh(voiceCoil, rightCupGroup);

  // 3c. 40mm PET Dome Diaphragm
  const petGeo = new THREE.SphereGeometry(0.84, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.42);
  petGeo.rotateZ(Math.PI / 2);
  const petDiaphragm = new THREE.Mesh(petGeo, petFilmMat);
  addMesh(petDiaphragm, rightCupGroup);

  // 3d. Perforated Acoustic Baffle Plate
  const baffleGeo = new THREE.CylinderGeometry(1.12, 1.12, 0.1, 48);
  baffleGeo.rotateZ(Math.PI / 2);
  const bafflePlate = new THREE.Mesh(baffleGeo, brushedSteelMat);
  bafflePlate.scale.set(1, 1.22, 1);
  addMesh(bafflePlate, rightCupGroup);

  // 3e. 4 Exposed Phillips Screws (Serviceability Icon!)
  const screwGeo = new THREE.CylinderGeometry(0.065, 0.04, 0.28, 12);
  screwGeo.rotateZ(Math.PI / 2);
  const screwOffsets: [number, number][] = [
    [0.86, 0.62],
    [0.86, -0.62],
    [-0.86, 0.62],
    [-0.86, -0.62],
  ];
  const phillipsScrews = screwOffsets.map(([sy, sz]) => {
    const s = new THREE.Mesh(screwGeo, goldMat);
    s.position.set(0, sy, sz);
    addMesh(s, rightCupGroup, false);
    return s;
  });

  // 3f. Right Earpad Cushion
  const rightEarpad = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.28, 20, 48), leatherMat);
  rightEarpad.rotation.y = Math.PI / 2;
  rightEarpad.scale.set(1, 1.22, 1);
  addMesh(rightEarpad, rightCupGroup);

  // 4. Coiled OFC Cable & Gold-Plated 6.3mm TRS Studio Plug
  const coiledCable = new THREE.Mesh(makeCoiledCableGeometry(), matteBlackMat);
  addMesh(coiledCable, root);

  const trsPlugGroup = new THREE.Group();
  trsPlugGroup.position.set(1.85, -3.45, 2.32);
  trsPlugGroup.rotation.z = -Math.PI * 0.38;
  const plugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.72, 24), matteBlackMat);
  const goldBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.36, 24), goldMat);
  goldBarrel.position.y = 0.54;
  const goldTip = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.58, 20), goldMat);
  goldTip.position.y = 0.96;
  addMesh(plugBody, trsPlugGroup, false);
  addMesh(goldBarrel, trsPlugGroup);
  addMesh(goldTip, trsPlugGroup);
  root.add(trsPlugGroup);

  // 5. Acoustic Soundwave Rings (emanating inward/outward from 40mm PET dome)
  const waveRings: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.55, 0.025, 10, 48),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x38bdf8 : 0x10b981,
        transparent: true,
        opacity: 0.85,
      })
    );
    ring.rotation.y = Math.PI / 2;
    ring.visible = false;
    rightCupGroup.add(ring);
    waveRings.push(ring);
  }

  // 6. 3D Frequency Response & 3–5 kHz Presence Shelf Bars
  const freqSpecs = [
    { label: "60Hz", h: 2.3, color: 0x38bdf8 },
    { label: "250Hz", h: 2.6, color: 0x38bdf8 },
    { label: "1kHz", h: 2.8, color: 0x10b981 },
    { label: "3.5kHz", h: 4.1, color: 0xf59e0b },
    { label: "5kHz", h: 3.9, color: 0xf59e0b },
    { label: "12kHz", h: 2.9, color: 0x34d399 },
  ];
  const freqBars = freqSpecs.map((spec, idx) => {
    const geo = new THREE.BoxGeometry(0.58, spec.h, 0.58);
    geo.translate(0, spec.h / 2, 0);
    const bar = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        color: spec.color,
        emissive: spec.color,
        emissiveIntensity: 0.35,
        metalness: 0.45,
        roughness: 0.25,
      })
    );
    bar.position.set(-4.8 + idx * 0.82, -3.1, -2.5);
    bar.visible = false;
    scene.add(bar);
    return bar;
  });

  // 7. 3D CPU Comparison Towers (99 USD 25-year vs 450 USD x 8 replacements)
  const cpuGroup = new THREE.Group();
  const goodTowerGeo = new THREE.BoxGeometry(1.45, 1.35, 1.45);
  goodTowerGeo.translate(0, 0.675, 0);
  const goodTower = new THREE.Mesh(
    goodTowerGeo,
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.35,
      metalness: 0.45,
      roughness: 0.22,
    })
  );
  goodTower.position.set(-3.4, -3.1, -2.2);
  cpuGroup.add(goodTower);

  for (let i = 0; i < 6; i++) {
    const badGeo = new THREE.BoxGeometry(1.35, 0.68, 1.35);
    badGeo.translate(0, 0.34, 0);
    const badBlock = new THREE.Mesh(
      badGeo,
      new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: 0x991b1b,
        emissiveIntensity: 0.28,
        metalness: 0.35,
        roughness: 0.32,
      })
    );
    badBlock.position.set(-1.35 + Math.sin(i * 1.3) * 0.1, -3.1 + i * 0.76, -2.2);
    badBlock.rotation.y = Math.sin(i) * 0.14;
    cpuGroup.add(badBlock);
  }
  cpuGroup.visible = false;
  scene.add(cpuGroup);

  // 8. Studio Turntable Pedestal
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(3.6, 4.0, 0.65, 56),
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.72,
      roughness: 0.24,
      emissive: 0x064e3b,
      emissiveIntensity: 0.32,
    })
  );
  pedestal.position.set(0, -4.15, 0);
  pedestal.visible = false;
  scene.add(pedestal);

  // 9. Ambient Particles
  const pCount = 160;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const a = (i * 2.39996) % (Math.PI * 2);
    const r = 3.1 + (i % 8) * 0.68;
    pPos[i * 3] = Math.cos(a) * r;
    pPos[i * 3 + 1] = ((i % 21) - 10) * 0.55;
    pPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.085, transparent: true, opacity: 0.7 })
  );
  scene.add(particles);

  const acousticLight = new THREE.PointLight(0x38bdf8, 0, 14);
  acousticLight.position.set(2.8, -0.5, 1.5);
  scene.add(acousticLight);

  root.add(wireOverlay);

  return {
    root,
    headbandGroup,
    leftCupGroup,
    rightCupGroup,
    rightHousing,
    magnetRing,
    voiceCoil,
    petDiaphragm,
    bafflePlate,
    phillipsScrews,
    rightEarpad,
    coiledCable,
    trsPlugGroup,
    waveRings,
    freqBars,
    cpuGroup,
    pedestal,
    wireOverlay,
    solidMeshes,
    particles,
    acousticLight,
  };
}

export const SonyMDR3DCanvas: React.FC<SonyMDR3DCanvasProps> = ({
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
    rig: HeadphoneRig;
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
    renderer.toneMappingExposure = 1.24;

    const scene = new THREE.Scene();
    if (!transparentBg) {
      scene.background = new THREE.Color(0x020617);
      scene.fog = new THREE.FogExp2(0x020617, 0.022);
    }

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
    keyLight.position.set(6, 10, 8);
    scene.add(keyLight);

    const rimEmerald = new THREE.DirectionalLight(0x10b981, 1.8);
    rimEmerald.position.set(-8, 4, -6);
    scene.add(rimEmerald);

    const studioBlueRim = new THREE.DirectionalLight(0x0284c7, 1.6);
    studioBlueRim.position.set(5, -4, 6);
    scene.add(studioBlueRim);

    scene.add(new THREE.AmbientLight(0x94a3b8, 0.62));

    const rig = buildHeadphoneRig(scene);

    const ringGroup = new THREE.Group();
    [3.8, 5.4].forEach((rad, i) => {
      const r = new THREE.Mesh(
        new THREE.TorusGeometry(rad, 0.02, 12, 96),
        new THREE.MeshBasicMaterial({
          color: i === 0 ? 0x10b981 : 0x0284c7,
          transparent: true,
          opacity: 0.28,
        })
      );
      r.rotation.x = Math.PI / 2;
      r.position.y = -3.85;
      ringGroup.add(r);
    });
    ringGroup.visible = !transparentBg;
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

    // Toggle wireframe-only vs solid studio rendering
    rig.wireOverlay.visible = wireframeOnly || mode === "origin" || mode === "cable";
    rig.solidMeshes.forEach((m) => {
      m.visible = !wireframeOnly;
    });
    rig.root.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.userData.isWire) {
        obj.visible = wireframeOnly || mode === "origin" || mode === "cable";
      }
    });

    rig.pedestal.visible = false;
    rig.freqBars.forEach((b) => (b.visible = false));
    rig.cpuGroup.visible = false;
    rig.waveRings.forEach((r) => (r.visible = false));
    rig.acousticLight.intensity = 0;

    let explode = 0;
    let screwOut = 0;
    let foldAngle = 0;
    let camRadius = 14.5;
    let camTheta = interpolate(ease, [0, 1], [-0.55 * orbitDir, 0.55 * orbitDir]);
    let camPhi = 0.22;
    let lookTarget = new THREE.Vector3(0.4, -0.35, 0);

    if (mode === "hero") {
      camTheta = interpolate(p, [0, 1], [-0.65, 0.65]) * orbitDir;
      camRadius = 14.2;
      lookTarget = new THREE.Vector3(0.3, -0.35, 0);
    } else if (mode === "origin") {
      camTheta = interpolate(p, [0, 1], [-0.85, 0.75]) * orbitDir;
      camRadius = 15.2;
      camPhi = 0.28;
      lookTarget = new THREE.Vector3(0.0, -0.2, 0);
    } else if (mode === "driver") {
      explode = interpolate(p, [0.05, 0.55, 0.95], [0.1, 1.0, 0.92], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      rig.acousticLight.intensity = 4.5;
      rig.waveRings.forEach((r, idx) => {
        r.visible = true;
        const w = (p * 3.5 + idx * 0.25) % 1;
        const sc = interpolate(w, [0, 1], [0.6, 2.3]);
        r.scale.set(sc, sc, 1);
        r.position.x = -0.35 - w * 2.2;
        (r.material as THREE.MeshBasicMaterial).opacity = interpolate(w, [0, 0.2, 1], [0, 0.9, 0]);
      });
      camRadius = 11.4;
      camTheta = interpolate(p, [0, 1], [0.22, 0.95]);
      camPhi = 0.18;
      lookTarget = new THREE.Vector3(2.4, -0.58, 0);
    } else if (mode === "frequency") {
      explode = 0.65;
      rig.freqBars.forEach((b, idx) => {
        b.visible = !wireframeOnly;
        const baseScale = interpolate(p, [0.05 + idx * 0.05, 0.35 + idx * 0.05], [0.05, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const pulse = 1 + Math.sin(p * Math.PI * 10 + idx) * 0.08;
        b.scale.y = baseScale * pulse;
      });
      rig.waveRings.forEach((r, idx) => {
        r.visible = true;
        const w = (p * 4 + idx * 0.25) % 1;
        const sc = interpolate(w, [0, 1], [0.55, 2.0]);
        r.scale.set(sc, sc, 1);
        r.position.x = -0.3 - w * 1.9;
      });
      camRadius = 15.6;
      camTheta = interpolate(p, [0, 1], [-0.4, 0.45]);
      camPhi = 0.2;
      lookTarget = new THREE.Vector3(-0.3, -0.8, -0.5);
    } else if (mode === "cable") {
      camRadius = 13.8;
      camTheta = interpolate(p, [0, 1], [-0.5, 0.65]) * orbitDir;
      camPhi = 0.25;
      lookTarget = new THREE.Vector3(-0.3, -1.6, 0.8);
    } else if (mode === "serviceable") {
      explode = interpolate(p, [0.08, 0.55, 0.95], [0.1, 0.95, 0.85], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      screwOut = interpolate(p, [0.05, 0.45], [0, 1.45], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      foldAngle = Math.sin(p * Math.PI) * 0.22;
      camRadius = 11.8;
      camTheta = interpolate(p, [0, 1], [0.85, 0.15]);
      camPhi = 0.24;
      lookTarget = new THREE.Vector3(2.3, -0.55, 0);
    } else if (mode === "cpu") {
      rig.cpuGroup.visible = !wireframeOnly;
      rig.cpuGroup.children.forEach((c, idx) => {
        const drop = interpolate(p, [0.05 + idx * 0.06, 0.35 + idx * 0.06], [0.02, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        c.scale.y = drop;
      });
      camRadius = 16.0;
      camTheta = interpolate(p, [0, 1], [0.45, -0.38]);
      lookTarget = new THREE.Vector3(-0.5, -0.6, -0.8);
    } else if (mode === "verdict") {
      rig.pedestal.visible = !wireframeOnly;
      explode = interpolate(p, [0, 0.4, 0.8, 1], [0.25, 0.0, 0.0, 0.12]);
      camRadius = 14.8;
      camTheta = interpolate(ease, [0, 1], [-Math.PI * 0.65, Math.PI * 0.65]) * orbitDir;
      camPhi = 0.24;
      lookTarget = new THREE.Vector3(0.35, -0.45, 0);
    }

    // Exploded CAD offsets inside right earcup (outward along +X / inward along -X)
    const xGap = explode * 2.1;
    rig.rightHousing.position.x = 0.22 + xGap * 0.95;
    rig.magnetRing.position.x = 0.02 + xGap * 0.55;
    rig.voiceCoil.position.x = -0.14 + xGap * 0.22;
    const diaphragmVib = mode === "driver" || mode === "frequency" ? Math.sin(p * Math.PI * 24) * 0.045 : 0;
    rig.petDiaphragm.position.x = -0.22 - xGap * 0.1 + diaphragmVib;
    rig.bafflePlate.position.x = -0.32 - xGap * 0.45;
    rig.phillipsScrews.forEach((s, idx) => {
      s.position.x = -0.36 - xGap * 0.65 - screwOut;
      s.rotation.x = screwOut * Math.PI * 4 + idx;
    });
    rig.rightEarpad.position.x = -0.48 - xGap * 0.95;

    // Subtle folding gimbal articulation
    rig.leftCupGroup.rotation.z = foldAngle;
    rig.rightCupGroup.rotation.z = -foldAngle;

    rig.root.position.y = Math.sin(p * Math.PI * 2) * 0.12 + 0.35;
    ringGroup.rotation.y = p * Math.PI * 0.45;
    rig.particles.rotation.y = p * 0.55;

    camera.position.set(
      lookTarget.x + camRadius * Math.sin(camTheta) * Math.cos(camPhi),
      lookTarget.y + camRadius * Math.sin(camPhi) + 0.45,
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
