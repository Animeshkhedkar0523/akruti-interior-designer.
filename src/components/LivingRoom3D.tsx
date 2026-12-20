import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface LivingRoom3DProps {
  isDark: boolean;
}

function createFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#B89B7A';
    ctx.fillRect(0, 0, 512, 512);
    const plankCount = 8;
    const plankH = 512 / plankCount;
    for (let i = 0; i < plankCount; i++) {
      const shade = 166 + ((i * 17) % 24) - 12;
      ctx.fillStyle = `rgb(${shade + 12}, ${shade - 12}, ${shade - 38})`;
      ctx.fillRect(0, i * plankH, 512, plankH - 1.5);
      // subtle grain lines
      ctx.strokeStyle = 'rgba(70, 50, 32, 0.08)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 6; g++) {
        ctx.beginPath();
        const y = i * plankH + 6 + g * (plankH / 6.5);
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(170, y + (g % 2 === 0 ? 3 : -3), 340, y - 2, 512, y);
        ctx.stroke();
      }
      // staggered vertical seam
      const seamX = ((i * 187) % 420) + 46;
      ctx.fillStyle = 'rgba(60, 44, 28, 0.25)';
      ctx.fillRect(seamX, i * plankH, 1.5, plankH);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createArtTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#EFE8DB';
    ctx.fillRect(0, 0, 256, 320);
    // Minimal terracotta / brass / sage abstract arches
    ctx.fillStyle = '#C9B89F';
    ctx.beginPath();
    ctx.arc(128, 175, 76, Math.PI, 0);
    ctx.lineTo(204, 265);
    ctx.lineTo(52, 265);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#8C9A84';
    ctx.beginPath();
    ctx.arc(105, 200, 42, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#9C7844';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(155, 130, 34, 0, Math.PI * 1.4);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
    grad.addColorStop(0, 'rgba(255, 214, 150, 0.95)');
    grad.addColorStop(0.28, 'rgba(255, 184, 107, 0.55)');
    grad.addColorStop(0.65, 'rgba(255, 165, 78, 0.14)');
    grad.addColorStop(1, 'rgba(255, 165, 78, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSkyTexture(topHex: string, bottomHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, topHex);
    grad.addColorStop(1, bottomHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const LivingRoom3D: React.FC<LivingRoom3DProps> = ({ isDark }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const targetDarkRef = useRef(isDark ? 1 : 0);

  useEffect(() => {
    targetDarkRef.current = isDark ? 1 : 0;
  }, [isDark]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
    camera.position.set(4.1, 2.25, 6.2);
    camera.lookAt(0, 0.95, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    // Master room group (gently rotates)
    const room = new THREE.Group();
    room.position.set(0.75, -0.1, 0);
    scene.add(room);

    // --- Reusable textures & materials ---
    const floorTex = createFloorTexture();
    const artTex = createArtTexture();
    const glowTex = createGlowTexture();
    const daySkyTex = createSkyTexture('#BFD7EA', '#FFF2DA');
    const nightSkyTex = createSkyTexture('#101829', '#2E3A54');

    const wallMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#EFE8DC'),
      roughness: 0.92,
      metalness: 0.0,
    });
    const sideWallMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#E8DFD1'),
      roughness: 0.92,
      metalness: 0.0,
    });
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.68,
      metalness: 0.04,
      color: new THREE.Color('#FFFFFF'),
    });
    const rugMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#DFD5C5'),
      roughness: 0.98,
    });
    const sofaMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#F2ECE2'),
      roughness: 0.9,
    });
    const cushionSageMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#8C9A84'),
      roughness: 0.88,
    });
    const cushionWarmMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#C7A579'),
      roughness: 0.88,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#CFA867'),
      roughness: 0.28,
      metalness: 0.88,
    });
    const woodDarkMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#6F5239'),
      roughness: 0.62,
      metalness: 0.04,
    });
    const travertineMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#DDD1BE'),
      roughness: 0.72,
    });
    const ceramicMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#EDE4D6'),
      roughness: 0.55,
    });
    const foliageMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#6B7E62'),
      roughness: 0.82,
    });
    const lampShadeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FFF4DF'),
      emissive: new THREE.Color('#FFB86B'),
      emissiveIntensity: 0.1,
      roughness: 0.5,
    });
    const pendantGlobeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FFF7E8'),
      emissive: new THREE.Color('#FFB86B'),
      emissiveIntensity: 0.15,
      roughness: 0.25,
    });

    // --- Floor & Platform ---
    const platform = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.14, 5.2), woodDarkMat);
    platform.position.set(0, -0.07, 0);
    platform.receiveShadow = true;
    room.add(platform);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 5.0), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.005;
    floor.receiveShadow = true;
    room.add(floor);

    // Subtle woven rug
    const rug = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.02, 2.5), rugMat);
    rug.position.set(0, 0.015, 0.45);
    rug.receiveShadow = true;
    room.add(rug);

    // --- Back wall with recessed ARCHED WINDOW ---
    const wallShape = new THREE.Shape();
    wallShape.moveTo(-3.1, 0);
    wallShape.lineTo(3.1, 0);
    wallShape.lineTo(3.1, 3.6);
    wallShape.lineTo(-3.1, 3.6);
    wallShape.closePath();

    const archHole = new THREE.Path();
    const archX = 1.05;
    const archW = 0.72;
    const archBase = 0.6;
    const archTop = 2.05;
    archHole.moveTo(archX - archW, archBase);
    archHole.lineTo(archX + archW, archBase);
    archHole.lineTo(archX + archW, archTop);
    archHole.absarc(archX, archTop, archW, 0, Math.PI, false);
    archHole.lineTo(archX - archW, archBase);
    wallShape.holes.push(archHole);

    const backWallGeo = new THREE.ExtrudeGeometry(wallShape, {
      depth: 0.24,
      bevelEnabled: false,
      curveSegments: 28,
    });
    const backWall = new THREE.Mesh(backWallGeo, wallMat);
    backWall.position.set(0, 0, -2.5);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    room.add(backWall);

    // Thin brass arch mullion & window frame
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.06, 0.34), travertineMat);
    sill.position.set(archX, archBase, -2.38);
    sill.castShadow = true;
    sill.receiveShadow = true;
    room.add(sill);

    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.035, 2.15, 0.04), brassMat);
    mullionV.position.set(archX, archBase + 1.06, -2.42);
    room.add(mullionV);

    const mullionH = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.035, 0.04), brassMat);
    mullionH.position.set(archX, archBase + 0.92, -2.42);
    room.add(mullionH);

    // Sky planes behind arched window (crossfade day <-> night)
    const daySkyPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 2.45),
      new THREE.MeshBasicMaterial({ map: daySkyTex, transparent: true, opacity: 1 })
    );
    daySkyPlane.position.set(archX, 1.72, -2.58);
    room.add(daySkyPlane);

    const nightSkyPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 2.45),
      new THREE.MeshBasicMaterial({ map: nightSkyTex, transparent: true, opacity: 0 })
    );
    nightSkyPlane.position.set(archX, 1.72, -2.57);
    room.add(nightSkyPlane);

    // Left architectural side wall
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.6, 4.9), sideWallMat);
    leftWall.position.set(-3.0, 1.8, -0.05);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    room.add(leftWall);

    // Decorative wall molding / baseboard
    const baseboardBack = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.14, 0.04), travertineMat);
    baseboardBack.position.set(0, 0.07, -2.24);
    room.add(baseboardBack);

    const baseboardLeft = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 4.7), travertineMat);
    baseboardLeft.position.set(-2.87, 0.07, -0.02);
    room.add(baseboardLeft);

    // Framed Minimal Art on back wall
    const artFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.5, 0.05), brassMat);
    artFrame.position.set(-1.35, 1.85, -2.23);
    artFrame.castShadow = true;
    room.add(artFrame);

    const artCanvas = new THREE.Mesh(
      new THREE.PlaneGeometry(1.06, 1.38),
      new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.9 })
    );
    artCanvas.position.set(-1.35, 1.85, -2.2);
    room.add(artCanvas);

    // Subtle decorative niche shelf on left wall
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 1.6), woodDarkMat);
    shelf.position.set(-2.72, 1.55, -0.35);
    shelf.castShadow = true;
    shelf.receiveShadow = true;
    room.add(shelf);

    const shelfVase = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.34, 18), ceramicMat);
    shelfVase.position.set(-2.72, 1.75, -0.55);
    shelfVase.castShadow = true;
    room.add(shelfVase);

    const shelfOrb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 18, 16), brassMat);
    shelfOrb.position.set(-2.72, 1.66, -0.1);
    shelfOrb.castShadow = true;
    room.add(shelfOrb);

    // --- Minimal Luxury Sofa ---
    const sofaGroup = new THREE.Group();
    sofaGroup.position.set(-0.7, 0, -0.82);

    // Sofa legs
    const legGeo = new THREE.CylinderGeometry(0.035, 0.025, 0.16, 10);
    [
      [-1.18, 0.08, 0.36],
      [1.18, 0.08, 0.36],
      [-1.18, 0.08, -0.36],
      [1.18, 0.08, -0.36],
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(legGeo, woodDarkMat);
      leg.position.set(lx, ly, lz);
      leg.castShadow = true;
      sofaGroup.add(leg);
    });

    // Base plinth
    const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.16, 0.96), woodDarkMat);
    sofaBase.position.set(0, 0.22, 0);
    sofaBase.castShadow = true;
    sofaBase.receiveShadow = true;
    sofaGroup.add(sofaBase);

    // Seat cushions (two plush cushions)
    [-0.6, 0.6].forEach((cx) => {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.17, 0.22, 0.84), sofaMat);
      seat.position.set(cx, 0.4, 0.04);
      seat.castShadow = true;
      seat.receiveShadow = true;
      sofaGroup.add(seat);
    });

    // Backrest & rounded top bolster feel
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.56, 0.22), sofaMat);
    sofaBack.position.set(0, 0.64, -0.36);
    sofaBack.castShadow = true;
    sofaBack.receiveShadow = true;
    sofaGroup.add(sofaBack);

    const sofaBackTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 2.62, 16),
      sofaMat
    );
    sofaBackTop.rotation.z = Math.PI / 2;
    sofaBackTop.position.set(0, 0.92, -0.36);
    sofaBackTop.castShadow = true;
    sofaGroup.add(sofaBackTop);

    // Armrests
    [-1.24, 1.24].forEach((ax) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.94), sofaMat);
      arm.position.set(ax, 0.48, 0);
      arm.castShadow = true;
      arm.receiveShadow = true;
      sofaGroup.add(arm);
    });

    // Accent Throw Pillows
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.13), cushionSageMat);
    p1.position.set(-0.88, 0.66, -0.14);
    p1.rotation.set(-0.22, 0.22, 0.1);
    p1.castShadow = true;
    sofaGroup.add(p1);

    const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.12), cushionWarmMat);
    p2.position.set(-0.56, 0.64, -0.12);
    p2.rotation.set(-0.25, 0.08, -0.06);
    p2.castShadow = true;
    sofaGroup.add(p2);

    const p3 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.13), cushionSageMat);
    p3.position.set(0.86, 0.66, -0.14);
    p3.rotation.set(-0.22, -0.25, -0.1);
    p3.castShadow = true;
    sofaGroup.add(p3);

    room.add(sofaGroup);

    // --- Travertine Coffee Table ---
    const tableGroup = new THREE.Group();
    tableGroup.position.set(-0.3, 0, 0.72);

    const tableTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76, 0.76, 0.07, 36),
      travertineMat
    );
    tableTop.scale.set(1.22, 1, 0.76);
    tableTop.position.y = 0.4;
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    tableGroup.add(tableTop);

    [-0.45, 0.45].forEach((tx) => {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.17, 0.38, 22),
        travertineMat
      );
      leg.position.set(tx, 0.19, 0);
      leg.castShadow = true;
      leg.receiveShadow = true;
      tableGroup.add(leg);
    });

    // Stack of design books + ceramic vase
    const book1 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.26), cushionSageMat);
    book1.position.set(-0.22, 0.455, 0.05);
    book1.rotation.y = 0.18;
    book1.castShadow = true;
    tableGroup.add(book1);

    const book2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.032, 0.22), ceramicMat);
    book2.position.set(-0.22, 0.492, 0.05);
    book2.rotation.y = 0.08;
    book2.castShadow = true;
    tableGroup.add(book2);

    const tableVase = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 20, 16),
      ceramicMat
    );
    tableVase.scale.set(1, 1.35, 1);
    tableVase.position.set(0.32, 0.56, -0.04);
    tableVase.castShadow = true;
    tableGroup.add(tableVase);

    room.add(tableGroup);

    // --- Minimal Side Ottoman / Pouf ---
    const pouf = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.34, 0.38, 24),
      cushionWarmMat
    );
    pouf.position.set(1.25, 0.19, 0.72);
    pouf.castShadow = true;
    pouf.receiveShadow = true;
    room.add(pouf);

    // --- Sculpted Brass Arc Floor Lamp ---
    const floorLamp = new THREE.Group();
    floorLamp.position.set(-2.35, 0, -1.55);

    const lampBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.3, 0.08, 24),
      travertineMat
    );
    lampBase.position.y = 0.04;
    lampBase.castShadow = true;
    lampBase.receiveShadow = true;
    floorLamp.add(lampBase);

    const lampCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.08, 0),
      new THREE.Vector3(0, 1.45, 0),
      new THREE.Vector3(0.2, 2.38, 0.18),
      new THREE.Vector3(0.75, 2.52, 0.52),
      new THREE.Vector3(1.12, 2.22, 0.75),
    ]);
    const lampStem = new THREE.Mesh(
      new THREE.TubeGeometry(lampCurve, 28, 0.024, 10, false),
      brassMat
    );
    lampStem.castShadow = true;
    floorLamp.add(lampStem);

    const shade = new THREE.Mesh(
      new THREE.SphereGeometry(0.23, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.62),
      lampShadeMat
    );
    shade.position.set(1.12, 2.08, 0.75);
    floorLamp.add(shade);

    const floorLampGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    floorLampGlow.position.set(1.12, 2.0, 0.75);
    floorLampGlow.scale.set(1.85, 1.85, 1);
    floorLamp.add(floorLampGlow);

    room.add(floorLamp);

    // --- Minimal Pendant Light ---
    const pendantGroup = new THREE.Group();
    pendantGroup.position.set(-0.2, 3.6, 0.25);

    const pendantCord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 1.15, 8),
      brassMat
    );
    pendantCord.position.y = -0.58;
    pendantGroup.add(pendantCord);

    const pendantCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.04, 0.12, 16),
      brassMat
    );
    pendantCap.position.y = -1.16;
    pendantGroup.add(pendantCap);

    const pendantGlobe = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 24, 20),
      pendantGlobeMat
    );
    pendantGlobe.position.y = -1.36;
    pendantGroup.add(pendantGlobe);

    const pendantGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    pendantGlow.position.y = -1.36;
    pendantGlow.scale.set(1.9, 1.9, 1);
    pendantGroup.add(pendantGlow);

    room.add(pendantGroup);

    // --- Potted Indoor Olive/Ficus Tree ---
    const plantGroup = new THREE.Group();
    plantGroup.position.set(2.05, 0, -1.2);

    const planter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.24, 0.56, 22),
      ceramicMat
    );
    planter.position.y = 0.28;
    planter.castShadow = true;
    planter.receiveShadow = true;
    plantGroup.add(planter);

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.29, 0.29, 0.04, 20),
      woodDarkMat
    );
    soil.position.y = 0.54;
    plantGroup.add(soil);

    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.54, 0),
      new THREE.Vector3(0.05, 1.05, 0.03),
      new THREE.Vector3(-0.04, 1.55, -0.02),
    ]);
    const trunk = new THREE.Mesh(
      new THREE.TubeGeometry(trunkCurve, 14, 0.036, 8, false),
      woodDarkMat
    );
    trunk.castShadow = true;
    plantGroup.add(trunk);

    const leafPositions: [number, number, number, number][] = [
      [0, 1.72, 0, 0.34],
      [-0.26, 1.54, 0.16, 0.26],
      [0.24, 1.62, -0.14, 0.27],
      [0.14, 1.88, 0.18, 0.22],
      [-0.18, 1.82, -0.18, 0.24],
      [0.28, 1.44, 0.22, 0.2],
    ];
    leafPositions.forEach(([x, y, z, r]) => {
      const tuft = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), foliageMat);
      tuft.position.set(x, y, z);
      tuft.scale.set(1.15, 0.85, 1.05);
      tuft.castShadow = true;
      plantGroup.add(tuft);
    });
    room.add(plantGroup);

    // --- LIGHTING (Smoothly animated Day <-> Dark) ---
    const hemiLight = new THREE.HemisphereLight('#DCE9F5', '#C2B198', 1.15);
    scene.add(hemiLight);

    // Sun streaming diagonally through arched window onto sofa & oak floor
    const sunLight = new THREE.DirectionalLight('#FFF3DE', 2.5);
    sunLight.position.set(2.8, 4.2, -4.6);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 20;
    sunLight.shadow.camera.left = -4.5;
    sunLight.shadow.camera.right = 4.5;
    sunLight.shadow.camera.top = 4.5;
    sunLight.shadow.camera.bottom = -4.5;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    // Soft front fill light
    const fillLight = new THREE.DirectionalLight('#F9F2E8', 0.65);
    fillLight.position.set(-4, 3, 5);
    scene.add(fillLight);

    // Warm evening lamp point lights (#FFB86B) aligned inside lamp shade & pendant globe
    const floorLampLight = new THREE.PointLight('#FFB86B', 0.0, 9.5, 1.4);
    floorLampLight.position.set(-1.23, 1.98, -0.8);
    room.add(floorLampLight);

    const pendantLight = new THREE.PointLight('#FFB86B', 0.0, 10.5, 1.32);
    pendantLight.position.set(-0.2, 2.24, 0.25);
    room.add(pendantLight);

    // Color palettes for lerp
    const cWallDay = new THREE.Color('#EFE8DC');
    const cWallNight = new THREE.Color('#342E29');
    const cSideDay = new THREE.Color('#E8DFD1');
    const cSideNight = new THREE.Color('#2C2621');
    const cHemiSkyDay = new THREE.Color('#DCE9F5');
    const cHemiSkyNight = new THREE.Color('#242D42');
    const cHemiGroundDay = new THREE.Color('#C2B198');
    const cHemiGroundNight = new THREE.Color('#1B1613');
    const cSunDay = new THREE.Color('#FFF3DE');
    const cSunNight = new THREE.Color('#475B82');
    const cSofaDay = new THREE.Color('#F2ECE2');
    const cSofaNight = new THREE.Color('#C9BFAF');

    // Mouse parallax
    let pointerX = 0;
    let pointerY = 0;
    let smoothPX = 0;
    let smoothPY = 0;

    const onPointerMove = (e: MouseEvent) => {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('mousemove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Initialize immediately to current theme so no sudden snap
    let darkMix = targetDarkRef.current;
    let rafId = 0;
    const clock = new THREE.Clock();

    const applyLighting = (t: number) => {
      // Wall & sofa tone shift
      wallMat.color.lerpColors(cWallDay, cWallNight, t);
      sideWallMat.color.lerpColors(cSideDay, cSideNight, t);
      sofaMat.color.lerpColors(cSofaDay, cSofaNight, t);

      // Hemisphere ambient
      hemiLight.color.lerpColors(cHemiSkyDay, cHemiSkyNight, t);
      hemiLight.groundColor.lerpColors(cHemiGroundDay, cHemiGroundNight, t);
      hemiLight.intensity = THREE.MathUtils.lerp(1.18, 0.36, t);

      // Sunlight → subtle moonlight
      sunLight.color.lerpColors(cSunDay, cSunNight, t);
      sunLight.intensity = THREE.MathUtils.lerp(2.35, 0.32, t);
      fillLight.intensity = THREE.MathUtils.lerp(0.68, 0.14, t);

      // Window sky crossfade
      (daySkyPlane.material as THREE.MeshBasicMaterial).opacity = 1 - t;
      (nightSkyPlane.material as THREE.MeshBasicMaterial).opacity = t;

      // Warm golden evening lamps (#FFB86B)
      floorLampLight.intensity = THREE.MathUtils.lerp(0.15, 7.8, t);
      pendantLight.intensity = THREE.MathUtils.lerp(0.15, 8.6, t);
      lampShadeMat.emissiveIntensity = THREE.MathUtils.lerp(0.08, 1.85, t);
      pendantGlobeMat.emissiveIntensity = THREE.MathUtils.lerp(0.12, 2.0, t);

      // Soft bloom-like halos
      (floorLampGlow.material as THREE.SpriteMaterial).opacity = THREE.MathUtils.lerp(0.0, 0.62, t);
      (pendantGlow.material as THREE.SpriteMaterial).opacity = THREE.MathUtils.lerp(0.0, 0.68, t);

      renderer.toneMappingExposure = THREE.MathUtils.lerp(1.06, 1.18, t);
    };

    applyLighting(darkMix);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      // Smooth ~1s day-to-night transition
      const lerpSpeed = dt * 3.2;
      if (Math.abs(targetDarkRef.current - darkMix) > 0.0005) {
        darkMix = THREE.MathUtils.lerp(darkMix, targetDarkRef.current, lerpSpeed);
        applyLighting(darkMix);
      }

      // Gentle pointer parallax
      smoothPX = THREE.MathUtils.lerp(smoothPX, pointerX, dt * 3.0);
      smoothPY = THREE.MathUtils.lerp(smoothPY, pointerY, dt * 3.0);

      // Subtle living-room breathing rotation
      room.rotation.y = Math.sin(elapsed * 0.22) * 0.095 - smoothPX * 0.14;
      camera.position.x = 3.85 + smoothPX * 0.42;
      camera.position.y = 2.15 - smoothPY * 0.28;
      camera.lookAt(0.25, 1.0, -0.35);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('resize', onResize);
      floorTex.dispose();
      artTex.dispose();
      glowTex.dispose();
      daySkyTex.dispose();
      nightSkyTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-full pointer-events-none select-none"
      aria-hidden="true"
    />
  );
};

export default LivingRoom3D;
