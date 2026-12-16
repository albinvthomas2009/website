import * as THREE from 'three';
import {
  BASEMENT_HEIGHT_M,
  FLOOR_HEIGHT_M,
  GROUND_HEIGHT_M,
  LUMINA_BUILDING_LEVELS,
  type BuildingLevelId,
} from '../data/luminaBuildingFloors';
import type { EvaluatedLightingState } from '../data/lumina3DArchitecture';

export interface BuiltLuminaBuilding {
  root: THREE.Group;
  floorRaycastTargets: THREE.Mesh[];
  setFloorDisplayState: (
    hoveredId: BuildingLevelId | null,
    selectedId: BuildingLevelId | null,
    isolateSelected: boolean
  ) => void;
  applyLighting: (lighting: EvaluatedLightingState) => void;
  dispose: () => void;
}

function createPnrFacadeSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(128, 128, 122, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 8;
  ctx.strokeStyle = '#C5A36A';
  ctx.stroke();

  // PNR Roofline + Red Box inspired by brand mark
  ctx.fillStyle = '#9F1821';
  ctx.beginPath();
  ctx.moveTo(46, 98);
  ctx.lineTo(128, 56);
  ctx.lineTo(210, 98);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ED1C2E';
  ctx.fillRect(54, 102, 148, 60);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 48px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PNR', 128, 134);

  ctx.fillStyle = '#231F20';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('THE LUMINA', 128, 186);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  castShadow = true,
  receiveShadow = true
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);
  return mesh;
}

export function buildLuminaBuildingScene(isSoftwareGl: boolean): BuiltLuminaBuilding {
  const root = new THREE.Group();
  root.name = 'the-lumina-tower-root';

  const textures: THREE.Texture[] = [];
  const baseMaterials: THREE.Material[] = [];

  const trackMat = <T extends THREE.Material>(m: T): T => {
    baseMaterials.push(m);
    return m;
  };

  // Facade materials faithfully matching lumina_aerial_view.jpg & lumina_facade_view.jpg
  const terracottaWingMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#AD7B56', roughness: 0.72, metalness: 0.04 })
  );
  const creamWallMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#EBE2D2', roughness: 0.76, metalness: 0.02 })
  );
  const slabTrimMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#D7CEBE', roughness: 0.68, metalness: 0.05 })
  );
  const charcoalTrimMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#2F2B2A', roughness: 0.48, metalness: 0.25 })
  );
  const windowGlassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#4F6C7C',
      roughness: 0.16,
      metalness: 0.35,
      emissive: new THREE.Color('#FFCA82'),
      emissiveIntensity: 0.15,
    })
  );
  const balconyGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#9CB8C6',
      transparent: true,
      opacity: 0.56,
      roughness: 0.15,
      metalness: 0.1,
    })
  );
  const podiumStoneMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#8A8277', roughness: 0.85, metalness: 0.05 })
  );
  const roadAsphaltMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#4B5768', roughness: 0.88, metalness: 0.02 })
  );
  const lawnGreenMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#648155', roughness: 0.92, metalness: 0.0 })
  );
  const courtyardPaverMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#CEC6B8', roughness: 0.84, metalness: 0.02 })
  );
  const deckWoodMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#9D6C47', roughness: 0.7, metalness: 0.02 })
  );
  const solarBlueMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#27466B', roughness: 0.24, metalness: 0.55 })
  );
  const pnrSignTex = createPnrFacadeSignTexture();
  textures.push(pnrSignTex);
  const pnrSignMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: pnrSignTex,
      roughness: 0.45,
      metalness: 0.05,
    })
  );

  // ---------------------------------------------------------------------------
  // 1. Site Context (Surround Roads, Compound Walls, Entry Portals, Instanced Trees)
  // ---------------------------------------------------------------------------
  const siteGroup = new THREE.Group();
  siteGroup.name = 'lumina-site-context';

  // Base landscaped turf disc
  const sitePlane = new THREE.Mesh(new THREE.CylinderGeometry(42, 42, 0.3, 40), lawnGreenMat);
  sitePlane.position.y = -0.15;
  sitePlane.receiveShadow = true;
  siteGroup.add(sitePlane);

  // Two bordering urban avenues (matching aerial reference)
  addBox(siteGroup, 9.2, 0.08, 76, -18.5, 0.04, 0, roadAsphaltMat, false, true);
  addBox(siteGroup, 76, 0.08, 9.2, 0, 0.04, 17.5, roadAsphaltMat, false, true);
  // Subtle road lane dashes
  for (let i = -32; i <= 32; i += 6) {
    addBox(siteGroup, 0.22, 0.02, 2.2, -18.5, 0.085, i, creamWallMat, false, false);
    addBox(siteGroup, 2.2, 0.02, 0.22, i, 0.085, 17.5, creamWallMat, false, false);
  }

  // Compound plot podium courtyard
  addBox(siteGroup, 19.6, 0.16, 17.8, 0, 0.08, 0, courtyardPaverMat, false, true);

  // Perimeter compound wall & white arrival gate archways (South facade)
  addBox(siteGroup, 19.6, 1.35, 0.32, 0, 0.675, -8.9, creamWallMat);
  addBox(siteGroup, 0.32, 1.35, 17.8, -9.8, 0.675, 0, creamWallMat);
  addBox(siteGroup, 0.32, 1.35, 17.8, 9.8, 0.675, 0, creamWallMat);

  // Front arrival boundary with two iconic white portal frames (per lumina_facade_view.jpg)
  addBox(siteGroup, 5.2, 1.35, 0.32, -7.2, 0.675, 8.9, terracottaWingMat);
  addBox(siteGroup, 2.8, 1.35, 0.32, 1.4, 0.675, 8.9, creamWallMat);
  // Main pedestrian/vehicle white gateway arch
  addBox(siteGroup, 0.45, 3.6, 0.55, -4.3, 1.8, 8.9, creamWallMat);
  addBox(siteGroup, 0.45, 3.6, 0.55, -0.3, 1.8, 8.9, creamWallMat);
  addBox(siteGroup, 4.45, 0.52, 0.65, -2.3, 3.55, 8.9, creamWallMat);
  addBox(siteGroup, 3.5, 1.65, 0.14, -2.3, 0.85, 8.9, slabTrimMat);
  // Secondary wood-slat gate arch
  addBox(siteGroup, 0.38, 2.95, 0.48, 3.1, 1.48, 8.9, creamWallMat);
  addBox(siteGroup, 0.38, 2.95, 0.48, 6.9, 1.48, 8.9, creamWallMat);
  addBox(siteGroup, 4.18, 0.42, 0.55, 5.0, 2.85, 8.9, creamWallMat);
  addBox(siteGroup, 3.4, 1.5, 0.14, 5.0, 0.78, 8.9, terracottaWingMat);

  // Instanced landscaping trees around compound perimeter (2 instanced draw calls total)
  const treeCoords: Array<[number, number, number]> = [
    [-11.8, -7.5, 1.15],
    [-11.8, -1.5, 1.0],
    [-11.8, 4.8, 1.1],
    [-8.5, 10.6, 0.92],
    [0.8, 10.6, 0.95],
    [8.6, 10.6, 1.05],
    [12.2, 5.5, 1.2],
    [12.4, -2.5, 1.1],
    [11.8, -8.5, 1.05],
    [-4.5, -11.4, 1.15],
    [4.2, -11.4, 1.2],
    [-25.5, -14, 1.35],
    [-25.5, 2, 1.25],
    [16.5, 24.5, 1.3],
    [-6.5, 24.5, 1.2],
  ];
  const trunkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#6E5540', roughness: 0.92 })
  );
  const canopyMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#4E7444', roughness: 0.82 })
  );
  const trunkInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.16, 0.24, 2.4, 7),
    trunkMat,
    treeCoords.length
  );
  const canopyInst = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1.45, 1),
    canopyMat,
    treeCoords.length
  );
  const dummy = new THREE.Object3D();
  treeCoords.forEach(([tx, tz, sc], idx) => {
    dummy.position.set(tx, 1.2 * sc, tz);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, 2.95 * sc, tz);
    dummy.scale.set(sc, sc * 0.9, sc);
    dummy.updateMatrix();
    canopyInst.setMatrixAt(idx, dummy.matrix);
  });
  trunkInst.instanceMatrix.needsUpdate = true;
  canopyInst.instanceMatrix.needsUpdate = true;
  siteGroup.add(trunkInst, canopyInst);
  root.add(siteGroup);

  // ---------------------------------------------------------------------------
  // 2. Interactive Floor Modules (Basement, Ground, Floors 01..12, Terrace)
  // ---------------------------------------------------------------------------
  const floorRaycastTargets: THREE.Mesh[] = [];
  interface FloorTrackedEntry {
    id: BuildingLevelId;
    group: THREE.Group;
    overlayMesh: THREE.Mesh;
    overlayMat: THREE.MeshBasicMaterial;
    ownedMats: THREE.Material[];
  }
  const trackedFloors: FloorTrackedEntry[] = [];

  // Shared helper to create per-floor cloneable materials so individual floors can fade cleanly
  // when isolating a selected floor without mutating shared base materials.
  function createFloorMaterialSet() {
    const terra = terracottaWingMat.clone();
    const cream = creamWallMat.clone();
    const trim = slabTrimMat.clone();
    const glass = windowGlassMat.clone();
    const balGlass = balconyGlassMat.clone();
    const podium = podiumStoneMat.clone();
    const list = [terra, cream, trim, glass, balGlass, podium];
    return { terra, cream, trim, glass, balGlass, podium, list };
  }

  for (const spec of LUMINA_BUILDING_LEVELS) {
    const floorGroup = new THREE.Group();
    floorGroup.name = `lumina-level-${spec.id}`;

    const floorMats = createFloorMaterialSet();
    const h = spec.heightM;
    const cy = spec.centerY;

    if (spec.id === 'basement') {
      // Raised plinth foundation block
      addBox(floorGroup, 13.6, h, 12.6, 0, cy, 0, floorMats.podium, true, true);
    } else if (spec.id === 'ground') {
      // Stilt / lobby columns + recessed arrival foyer + terracotta side piers
      addBox(floorGroup, 13.2, 0.24, 12.2, 0, cy - h / 2 + 0.12, 0, floorMats.trim);
      // Central core & lobby reception enclosure
      addBox(floorGroup, 5.2, h - 0.24, 4.6, 0, cy, -0.4, floorMats.cream);
      addBox(floorGroup, 3.6, h * 0.72, 0.16, 0, cy - 0.35, 1.92, floorMats.glass, false, false);
      // Corner structural piers matching tower wings
      for (const [px, pz] of [
        [-5.7, 5.1],
        [-2.8, 5.1],
        [5.7, 5.1],
        [2.8, 5.1],
        [-5.7, -5.1],
        [5.7, -5.1],
        [-5.7, 0],
        [5.7, 0],
      ]) {
        addBox(floorGroup, 0.72, h, 0.72, px, cy, pz, floorMats.cream);
      }
      // Left feature terracotta blade extending to ground
      addBox(floorGroup, 3.4, h, 1.1, -4.6, cy, 5.1, floorMats.terra);
      addBox(floorGroup, 13.2, 0.2, 12.2, 0, cy + h / 2 - 0.1, 0, floorMats.trim);
    } else if (spec.id === 'terrace') {
      const baseY = cy - h / 2;
      // Terrace structural slab
      addBox(floorGroup, 13.5, 0.28, 12.5, 0, baseY + 0.14, 0, floorMats.trim);
      // Brick / terracotta perimeter parapet (150 cm scaled nicely)
      addBox(floorGroup, 13.4, 1.05, 0.26, 0, baseY + 0.75, 6.0, floorMats.cream);
      addBox(floorGroup, 13.4, 1.05, 0.26, 0, baseY + 0.75, -6.0, floorMats.terra);
      addBox(floorGroup, 0.26, 1.05, 12.0, -6.55, baseY + 0.75, 0, floorMats.terra);
      addBox(floorGroup, 0.26, 1.05, 12.0, 6.55, baseY + 0.75, 0, floorMats.terra);

      // Open recreation wooden deck + outdoor seating (SW front terrace corner per aerial photo)
      addBox(floorGroup, 5.4, 0.12, 4.4, -3.2, baseY + 0.32, 3.2, deckWoodMat);
      addBox(floorGroup, 1.1, 0.34, 1.1, -3.3, baseY + 0.55, 3.3, creamWallMat);
      addBox(floorGroup, 0.65, 0.5, 0.65, -4.4, baseY + 0.62, 3.3, terracottaWingMat);
      addBox(floorGroup, 0.65, 0.5, 0.65, -2.2, baseY + 0.62, 3.3, terracottaWingMat);

      // Pergola louver ribs over recreation deck
      for (let i = 0; i < 6; i++) {
        addBox(floorGroup, 5.2, 0.14, 0.16, -3.2, baseY + 2.35, 1.4 + i * 0.45, charcoalTrimMat);
      }

      // Stairhead & Lift Machine Room core (central-north)
      addBox(floorGroup, 5.4, 2.75, 3.6, 0.6, baseY + 1.5, -1.6, floorMats.cream);
      addBox(floorGroup, 5.7, 0.22, 3.9, 0.6, baseY + 2.95, -1.6, floorMats.trim);

      // Angled Solar Panel Arrays (25,000 Ltrs Solar Water Heater Infrastructure)
      for (const zRow of [-4.2, -1.2, 1.5]) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.1, 1.55), solarBlueMat);
        panel.position.set(4.1, baseY + 0.92, zRow);
        panel.rotation.x = 0.26;
        panel.castShadow = true;
        floorGroup.add(panel);
      }
      for (const zRow of [-4.2, -1.4]) {
        const panelW = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.1, 1.55), solarBlueMat);
        panelW.position.set(-3.4, baseY + 0.92, zRow);
        panelW.rotation.x = 0.26;
        panelW.castShadow = true;
        floorGroup.add(panelW);
      }
    } else {
      // Typical Residential Floor Module (Floors 01 .. 12)
      const bodyH = h - 0.22;
      // Floor slab cornice band (gives sharp floor-by-floor horizontal articulation)
      addBox(floorGroup, 13.4, 0.22, 12.4, 0, cy - h / 2 + 0.11, 0, floorMats.trim);

      // Main stepped building mass: West terracotta wing + Central cream stairwell/louver core + East terraced balcony wing
      // West terracotta tower pier (front-left)
      addBox(floorGroup, 3.6, bodyH, 5.4, -4.6, cy + 0.1, 3.1, floorMats.terra);
      // West-rear wing
      addBox(floorGroup, 4.1, bodyH, 5.8, -4.3, cy + 0.1, -2.8, floorMats.cream);
      // Central recessed stairwell & louver shaft
      addBox(floorGroup, 3.1, bodyH, 10.8, -0.7, cy + 0.1, 0, floorMats.cream);
      // East corner wing (Terracotta frame + recessed glass balconies)
      addBox(floorGroup, 4.4, bodyH, 11.2, 4.1, cy + 0.1, 0.1, floorMats.cream);
      addBox(floorGroup, 0.55, bodyH, 5.2, 6.25, cy + 0.1, 3.1, floorMats.terra);
      addBox(floorGroup, 0.55, bodyH, 5.2, 6.25, cy + 0.1, -2.9, floorMats.terra);

      // Front (South +Z) Glazed Windows & Recessed Balcony Bays
      // West-center bay windows
      addBox(floorGroup, 1.45, bodyH * 0.62, 0.18, -1.9, cy + 0.18, 5.48, floorMats.glass, false, false);
      // Vertical louver screen beside main stairwell
      addBox(floorGroup, 0.95, bodyH * 0.7, 0.18, 0.65, cy + 0.12, 5.46, floorMats.trim, false, false);
      // East signature wide balcony bay with glass railing
      addBox(floorGroup, 3.25, bodyH * 0.66, 0.14, 4.15, cy + 0.24, 4.95, floorMats.glass, false, false);
      addBox(floorGroup, 3.35, 0.96, 0.1, 4.15, cy - h / 2 + 0.62, 5.65, floorMats.balGlass, false, false);
      addBox(floorGroup, 3.38, 0.08, 0.12, 4.15, cy - h / 2 + 1.12, 5.65, charcoalTrimMat, false, false);

      // Left (West -X) side windows along terracotta pier
      for (const wz of [-3.4, -0.6, 2.2, 4.2]) {
        addBox(floorGroup, 0.18, bodyH * 0.56, 1.2, -6.44, cy + 0.16, wz, floorMats.glass, false, false);
      }
      // Right (East +X) side balconies & windows
      for (const ez of [-3.2, 2.8]) {
        addBox(floorGroup, 0.12, 0.95, 2.6, 6.46, cy - h / 2 + 0.62, ez, floorMats.balGlass, false, false);
        addBox(floorGroup, 0.14, 0.08, 2.65, 6.46, cy - h / 2 + 1.1, ez, charcoalTrimMat, false, false);
      }
      // Rear (North -Z) glazing
      addBox(floorGroup, 2.6, bodyH * 0.56, 0.18, -4.1, cy + 0.16, -5.75, floorMats.glass, false, false);
      addBox(floorGroup, 2.8, bodyH * 0.56, 0.18, 3.8, cy + 0.16, -5.56, floorMats.glass, false, false);

      // PNR Circular Medallion Signage on Floor 06 & Floor 11 West-South terracotta wing (per renders)
      if (spec.id === '06' || spec.id === '11') {
        const signSouth = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.12, 24), pnrSignMat);
        signSouth.rotation.x = Math.PI / 2;
        signSouth.position.set(-4.65, cy, 5.88);
        floorGroup.add(signSouth);

        const signWest = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.12, 24), pnrSignMat);
        signWest.rotation.z = Math.PI / 2;
        signWest.position.set(-6.48, cy, 3.1);
        floorGroup.add(signWest);
      }
    }

    // Invisible clean bounding raycast box & translucent selection highlight envelope around each floor
    const rayOverlayMat = new THREE.MeshBasicMaterial({
      color: '#ED1C2E',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const rayOverlayMesh = new THREE.Mesh(
      new THREE.BoxGeometry(13.8, Math.max(0.95, h - 0.08), 12.8),
      rayOverlayMat
    );
    rayOverlayMesh.position.set(0, cy, 0);
    rayOverlayMesh.userData = { levelId: spec.id };
    floorGroup.add(rayOverlayMesh);
    floorRaycastTargets.push(rayOverlayMesh);

    root.add(floorGroup);
    trackedFloors.push({
      id: spec.id,
      group: floorGroup,
      overlayMesh: rayOverlayMesh,
      overlayMat: rayOverlayMat,
      ownedMats: floorMats.list,
    });
  }

  function setFloorDisplayState(
    hoveredId: BuildingLevelId | null,
    selectedId: BuildingLevelId | null,
    isolateSelected: boolean
  ) {
    for (const item of trackedFloors) {
      const isSelected = item.id === selectedId;
      const isHovered = item.id === hoveredId;

      if (isSelected) {
        item.overlayMat.color.set('#ED1C2E');
        item.overlayMat.opacity = 0.28;
      } else if (isHovered) {
        item.overlayMat.color.set('#ED1C2E');
        item.overlayMat.opacity = 0.19;
      } else {
        item.overlayMat.opacity = 0;
      }

      // When isolating a clicked floor, fade surrounding floors cleanly into translucent context
      const fadeSurrounding = isolateSelected && selectedId !== null && !isSelected;
      for (const m of item.ownedMats) {
        if (m instanceof THREE.MeshStandardMaterial || m instanceof THREE.MeshPhysicalMaterial) {
          const isBaseGlass = m.color.getHexString() === '9cb8c6';
          if (fadeSurrounding) {
            m.transparent = true;
            m.opacity = isBaseGlass ? 0.14 : 0.22;
            m.depthWrite = false;
          } else {
            m.transparent = isBaseGlass;
            m.opacity = isBaseGlass ? 0.56 : 1.0;
            m.depthWrite = !isBaseGlass;
          }
          m.needsUpdate = true;
        }
      }
    }
  }

  function applyLighting(lighting: EvaluatedLightingState) {
    const windowGlowHex = lighting.isDarkTheme ? '#FFC67B' : lighting.windowGlowHex;
    const windowGlow = lighting.isDarkTheme ? 1.45 : lighting.windowGlowIntensity;

    for (const item of trackedFloors) {
      for (const m of item.ownedMats) {
        if (m instanceof THREE.MeshStandardMaterial && m.roughness <= 0.22 && m.metalness >= 0.3) {
          m.emissive.set(windowGlowHex);
          m.emissiveIntensity = windowGlow;
        }
      }
    }
  }

  function dispose() {
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
      }
    });
    for (const item of trackedFloors) {
      item.overlayMat.dispose();
      item.ownedMats.forEach((m) => m.dispose());
    }
    baseMaterials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  }

  // unused parameter guard for potential future shadow tuning
  void isSoftwareGl;

  return {
    root,
    floorRaycastTargets,
    setFloorDisplayState,
    applyLighting,
    dispose,
  };
}
