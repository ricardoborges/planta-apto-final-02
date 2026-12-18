import * as THREE from 'three';

/**
 * Maquete 3D do Bairro Costa Azul (Salvador - BA) em escala real 1:1 (em metros)
 * Setor 1: Calibrado com ortofotos de 10 cm/pixel do GeoSalvador (Ortofotos_2017_M)
 *          + Google Earth 3D (alturas, telhados e fachadas) + Google Maps.
 *
 * Sistema de coordenadas (alinhado ao Edifício João Paulo I):
 *   - Eixo X: -X = Sudeste (subida -> R. Monsenhor Gaspar Sadoc -> Orla / Jardim de Alah)
 *             +X = Noroeste (descida -> R. Prof. Lourival Pimenta Bastos -> Paróquia Santa Rosa -> R. Prof. Clóvis Veiga)
 *   - Eixo Z: -Z = Sudoeste (Ed. Vista Alegre nº 495 -> esquina R. Prof. Clóvis Veiga)
 *             +Z = Nordeste (Casa 549 -> 2ª Casa -> 3ª Casa -> Mansão Verdes Mares -> Franz Liszt -> curva Costa del Sol)
 *
 * Faixa central já modelada em alto detalhe (NÃO sobrepor):
 *   - Z = -21.5 .. -4.0  : Edifício Vista Alegre (neighborBuilding3d.js)
 *   - Z =  -4.0 .. +12.5 : Edifício João Paulo I / Apto 32 (building3d.js)
 *   - Z = +12.68.. +25.6 : Casa nº 549 com piscina listrada (southNeighbor3d.js)
 */

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeAsphaltRoadTexture(repeatY = 12) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#474c52';
  ctx.fillRect(0, 0, 256, 256);
  const rand = seededRand(9012);
  for (let i = 0; i < 2400; i++) {
    const v = 58 + Math.floor(rand() * 30);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctx.fillRect(rand() * 256, rand() * 256, 2, 2);
  }
  ctx.fillStyle = 'rgba(235, 224, 178, 0.68)';
  for (let y = 12; y < 256; y += 64) {
    ctx.fillRect(124, y, 8, 32);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Calçada em pedra portuguesa com ondas (icônica na R. Monsenhor Gaspar Sadoc — visível na ortofoto 1:282!)
function makePortugueseWaveSidewalkTexture(repeatY = 20) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e5e3dc';
  ctx.fillRect(0, 0, 128, 256);
  ctx.strokeStyle = '#3c4046';
  ctx.lineWidth = 14;
  for (let y = -32; y < 288; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(42, y + 24, 86, y - 24, 128, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBuildingFacadeTexture({
  base = '#e8e5de',
  band = null,
  cols = 6,
  rows = 6,
  seed = 100,
  litRatio = 0.0,
  balcony = false,
} = {}) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rand = seededRand(seed);

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);

  const rh = 512 / rows;
  const cw = 512 / cols;

  for (let r = 0; r < rows; r++) {
    if (band) {
      ctx.fillStyle = band;
      ctx.fillRect(0, r * rh, 512, rh * 0.24);
    } else {
      ctx.fillStyle = 'rgba(90, 95, 102, 0.16)';
      ctx.fillRect(0, r * rh, 512, 5);
    }
    for (let k = 0; k < cols; k++) {
      const wx = k * cw + cw * 0.16;
      const wy = r * rh + rh * 0.26;
      const ww = cw * 0.68;
      const wh = rh * (balcony ? 0.58 : 0.48);
      const isLit = rand() < litRatio;

      if (balcony) {
        ctx.fillStyle = isLit ? '#f2c879' : '#3a4652';
        ctx.fillRect(wx, wy, ww, wh);
        ctx.fillStyle = 'rgba(235, 238, 242, 0.78)';
        ctx.fillRect(wx, wy + wh * 0.60, ww, wh * 0.40);
        ctx.fillStyle = 'rgba(80, 90, 100, 0.35)';
        ctx.fillRect(wx, wy + wh * 0.60, ww, 3);
      } else {
        ctx.fillStyle = 'rgba(180, 178, 172, 0.9)';
        ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
        if (isLit) {
          ctx.fillStyle = '#f8d58b';
        } else {
          const g = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
          g.addColorStop(0, '#6a7f94');
          g.addColorStop(1, '#4f6275');
          ctx.fillStyle = g;
        }
        ctx.fillRect(wx, wy, ww, wh);
        ctx.fillStyle = 'rgba(230, 235, 240, 0.65)';
        ctx.fillRect(wx + ww * 0.48, wy, 2, wh);
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTerracottaTileTexture(baseHex = '#c56b49', seed = 4411) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  const rand = seededRand(seed);
  const cols = 12;
  const rows = 14;
  const cw = 256 / cols;
  const rh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      const v = Math.floor((rand() - 0.5) * 24);
      ctx.fillStyle = `rgba(${v > 0 ? 255 : 40}, ${v > 0 ? 220 : 20}, ${v > 0 ? 180 : 10}, ${Math.abs(v) / 140})`;
      ctx.fillRect(k * cw + 1, r * rh + 1, cw - 2, rh - 2);
      ctx.fillStyle = 'rgba(65, 28, 16, 0.22)';
      ctx.fillRect(k * cw, r * rh, 2, rh);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSportsCourtTexture(mainColor = '#4a9b75', accentColor = '#d65d6e') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = mainColor;
  ctx.fillRect(0, 0, 512, 512);
  // Áreas pintadas (fiel à ortofoto 1:282!)
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.arc(256, 56, 86, 0, Math.PI);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(256, 456, 86, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(256, 256, 62, 0, Math.PI * 2);
  ctx.fill();
  // Linhas brancas
  ctx.strokeStyle = '#f7f9fa';
  ctx.lineWidth = 7;
  ctx.strokeRect(24, 24, 464, 464);
  ctx.beginPath();
  ctx.moveTo(24, 256);
  ctx.lineTo(488, 256);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(256, 256, 62, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSolarPanelTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1b2940';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#8aa2be';
  ctx.lineWidth = 3;
  for (let x = 0; x <= 256; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildNeighborhood3D({
  parent,
  toX,
  toZ,
  GROUND_Y = -0.55,
  LOWER_STREET_Y = -6.15,
  UPPER_STREET_Y = 8.55,
}) {
  const root = new THREE.Group();
  root.name = 'neighborhood-costa-azul';
  parent.add(root);

  const asphaltTexLong = makeAsphaltRoadTexture(18);
  const asphaltTexMed = makeAsphaltRoadTexture(10);
  const waveSidewalkTex = makePortugueseWaveSidewalkTexture(18);
  const roofTerracottaBright = makeTerracottaTileTexture('#cf6f4d', 4411);
  const roofTerracottaAged = makeTerracottaTileTexture('#a87456', 4499);
  const courtMainTex = makeSportsCourtTexture('#4b9c78', '#dc6073');
  const courtSchoolTex = makeSportsCourtTexture('#d9c47e', '#457b9d');
  const solarTex = makeSolarPanelTexture();

  const facadePairs = {
    verdesMares: {
      day: makeBuildingFacadeTexture({ base: '#b9b4aa', band: '#7c7870', cols: 7, rows: 6, seed: 589, litRatio: 0.0, balcony: true }),
      night: makeBuildingFacadeTexture({ base: '#b9b4aa', band: '#7c7870', cols: 7, rows: 6, seed: 589, litRatio: 0.42, balcony: true }),
    },
    franzLiszt: {
      day: makeBuildingFacadeTexture({ base: '#eceae4', band: '#cfd4d8', cols: 6, rows: 6, seed: 609, litRatio: 0.0, balcony: true }),
      night: makeBuildingFacadeTexture({ base: '#eceae4', band: '#cfd4d8', cols: 6, rows: 6, seed: 609, litRatio: 0.38, balcony: true }),
    },
    whiteModern: {
      day: makeBuildingFacadeTexture({ base: '#f0eee9', cols: 5, rows: 4, seed: 711, litRatio: 0.0, balcony: false }),
      night: makeBuildingFacadeTexture({ base: '#f0eee9', cols: 5, rows: 4, seed: 711, litRatio: 0.35, balcony: false }),
    },
    swBeige: {
      day: makeBuildingFacadeTexture({ base: '#d9d1c5', band: '#b5aa9c', cols: 6, rows: 6, seed: 470, litRatio: 0.0, balcony: true }),
      night: makeBuildingFacadeTexture({ base: '#d9d1c5', band: '#b5aa9c', cols: 6, rows: 6, seed: 470, litRatio: 0.40, balcony: true }),
    },
    swStriped: {
      day: makeBuildingFacadeTexture({ base: '#f2f0ec', band: '#725647', cols: 7, rows: 9, seed: 450, litRatio: 0.0, balcony: true }),
      night: makeBuildingFacadeTexture({ base: '#f2f0ec', band: '#725647', cols: 7, rows: 9, seed: 450, litRatio: 0.45, balcony: true }),
    },
    coastalTower: {
      day: makeBuildingFacadeTexture({ base: '#eef1f4', band: '#d5dde4', cols: 6, rows: 14, seed: 901, litRatio: 0.0, balcony: true }),
      night: makeBuildingFacadeTexture({ base: '#eef1f4', band: '#d5dde4', cols: 6, rows: 14, seed: 901, litRatio: 0.48, balcony: true }),
    },
    school: {
      day: makeBuildingFacadeTexture({ base: '#e5e2db', band: '#c8c3b9', cols: 8, rows: 3, seed: 303, litRatio: 0.0, balcony: false }),
      night: makeBuildingFacadeTexture({ base: '#e5e2db', band: '#c8c3b9', cols: 8, rows: 3, seed: 303, litRatio: 0.15, balcony: false }),
    },
  };

  const M = {
    groundLower: new THREE.MeshStandardMaterial({ color: '#b7bfb2', roughness: 0.96 }),
    groundUpper: new THREE.MeshStandardMaterial({ color: '#aeb8a8', roughness: 0.96 }),
    grass: new THREE.MeshStandardMaterial({ color: '#6b9459', roughness: 0.94 }),
    grassDark: new THREE.MeshStandardMaterial({ color: '#537b45', roughness: 0.94 }),
    asphaltLong: new THREE.MeshStandardMaterial({ map: asphaltTexLong, roughness: 0.88 }),
    asphaltMed: new THREE.MeshStandardMaterial({ map: asphaltTexMed, roughness: 0.88 }),
    asphaltFlat: new THREE.MeshStandardMaterial({ color: '#494e54', roughness: 0.88 }),
    sidewalk: new THREE.MeshStandardMaterial({ color: '#dad7cf', roughness: 0.88 }),
    waveSidewalk: new THREE.MeshStandardMaterial({ map: waveSidewalkTex, roughness: 0.86 }),
    concrete: new THREE.MeshStandardMaterial({ color: '#c8c5be', roughness: 0.90 }),
    wallWhite: new THREE.MeshStandardMaterial({ color: '#eeebe4', roughness: 0.84 }),
    wallCream: new THREE.MeshStandardMaterial({ color: '#e6dfd1', roughness: 0.86 }),
    roofGrey: new THREE.MeshStandardMaterial({ color: '#8f949a', roughness: 0.88 }),
    roofDarkGrey: new THREE.MeshStandardMaterial({ color: '#52565c', roughness: 0.90 }),
    roofWhite: new THREE.MeshStandardMaterial({ color: '#f3f2ee', roughness: 0.78 }),
    terracotta: new THREE.MeshStandardMaterial({ map: roofTerracottaBright, roughness: 0.82 }),
    terracottaAged: new THREE.MeshStandardMaterial({ map: roofTerracottaAged, roughness: 0.86 }),
    solar: new THREE.MeshStandardMaterial({ map: solarTex, roughness: 0.30, metalness: 0.55 }),
    poolWater: new THREE.MeshStandardMaterial({ color: '#38c4ee', roughness: 0.12, metalness: 0.15 }),
    churchWhite: new THREE.MeshStandardMaterial({ color: '#f8f7f3', roughness: 0.74 }),
    churchSalmon: new THREE.MeshStandardMaterial({ color: '#c99384', roughness: 0.82 }),
    churchGlass: new THREE.MeshStandardMaterial({ color: '#4c718c', roughness: 0.18, metalness: 0.35 }),
    coastalCyan: new THREE.MeshStandardMaterial({ color: '#5ba8b3', roughness: 0.25, metalness: 0.30 }),
    courtMain: new THREE.MeshStandardMaterial({ map: courtMainTex, roughness: 0.86 }),
    courtSchool: new THREE.MeshStandardMaterial({ map: courtSchoolTex, roughness: 0.86 }),
    sand: new THREE.MeshStandardMaterial({ color: '#e5d4b3', roughness: 0.94 }),
    ocean: new THREE.MeshStandardMaterial({ color: '#1b8598', roughness: 0.22, metalness: 0.18 }),
    trunk: new THREE.MeshStandardMaterial({ color: '#6b5340', roughness: 0.94 }),
    foliageDeep: new THREE.MeshStandardMaterial({ color: '#346032', roughness: 0.88 }),
    foliageMid: new THREE.MeshStandardMaterial({ color: '#497a41', roughness: 0.86 }),
    foliageLight: new THREE.MeshStandardMaterial({ color: '#629452', roughness: 0.84 }),
    facVerdesMares: new THREE.MeshStandardMaterial({ map: facadePairs.verdesMares.day, roughness: 0.82 }),
    facFranzLiszt: new THREE.MeshStandardMaterial({ map: facadePairs.franzLiszt.day, roughness: 0.80 }),
    facWhiteModern: new THREE.MeshStandardMaterial({ map: facadePairs.whiteModern.day, roughness: 0.82 }),
    facSwBeige: new THREE.MeshStandardMaterial({ map: facadePairs.swBeige.day, roughness: 0.82 }),
    facSwStriped: new THREE.MeshStandardMaterial({ map: facadePairs.swStriped.day, roughness: 0.80 }),
    facCoastalTower: new THREE.MeshStandardMaterial({ map: facadePairs.coastalTower.day, roughness: 0.78 }),
    facSchool: new THREE.MeshStandardMaterial({ map: facadePairs.school.day, roughness: 0.84 }),
  };

  function addBox(x, yBottom, z, w, h, d, mat, cast = false, receive = true, target = root) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(toX(x + w / 2), yBottom + h / 2, toZ(z + d / 2));
    m.castShadow = cast;
    m.receiveShadow = receive;
    target.add(m);
    return m;
  }

  function addHipRoof(x, yBottom, z, w, h, d, mat = M.terracotta, target = root) {
    const geo = new THREE.ConeGeometry(1, h, 4);
    geo.rotateY(Math.PI / 4);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.scale.set(w / Math.SQRT2, 1, d / Math.SQRT2);
    mesh.position.set(toX(x + w / 2), yBottom + h / 2, toZ(z + d / 2));
    mesh.receiveShadow = true;
    target.add(mesh);
    return mesh;
  }

  const foliageMats = [M.foliageDeep, M.foliageMid, M.foliageLight];
  function addGroveTree(tx, baseY, tz, scale = 1.0, seed = 1, target = root) {
    const rand = seededRand(seed);
    const g = new THREE.Group();
    const trunkH = 2.4 * scale;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14 * scale, 0.24 * scale, trunkH, 6),
      M.trunk
    );
    trunk.position.set(toX(tx), baseY + trunkH / 2, toZ(tz));
    g.add(trunk);

    const puffs = [
      [0, 3.0, 0, 1.85],
      [-1.0, 2.5, 0.7, 1.35],
      [1.05, 2.6, -0.6, 1.40],
      [0.2, 3.5, 0.65, 1.25],
    ];
    puffs.forEach(([ox, oy, oz, r], idx) => {
      const c = new THREE.Mesh(
        new THREE.DodecahedronGeometry(r * scale, 1),
        foliageMats[(idx + seed) % foliageMats.length]
      );
      c.position.set(toX(tx + ox * scale), baseY + oy * scale, toZ(tz + oz * scale));
      c.rotation.set(rand() * 2, rand() * 2, 0);
      c.receiveShadow = true;
      g.add(c);
    });
    target.add(g);
  }

  function addApartmentBuilding({
    x, yBottom, z, w, h, d,
    facadeMat,
    roofMat = M.roofDarkGrey,
    parapetH = 0.7,
    penthouse = true,
    solarPanels = false,
    target = root,
  }) {
    addBox(x, yBottom, z, w, h, d, facadeMat, true, true, target);
    addBox(x - 0.15, yBottom + h, z - 0.15, w + 0.3, parapetH, d + 0.3, M.wallWhite, false, true, target);
    addBox(x + 0.2, yBottom + h + 0.05, z + 0.2, w - 0.4, 0.12, d - 0.4, roofMat, false, true, target);
    if (penthouse) {
      const pw = Math.min(w * 0.36, 5.0);
      const pd = Math.min(d * 0.34, 5.2);
      addBox(x + (w - pw) * 0.5, yBottom + h + 0.15, z + (d - pd) * 0.5, pw, 2.5, pd, M.wallWhite, false, true, target);
      addBox(x + (w - pw) * 0.5 - 0.1, yBottom + h + 2.65, z + (d - pd) * 0.5 - 0.1, pw + 0.2, 0.2, pd + 0.2, roofMat, false, true, target);
    }
    if (solarPanels) {
      addBox(x + w * 0.14, yBottom + h + 0.35, z + d * 0.15, w * 0.72, 0.14, d * 0.28, M.solar, false, false, target);
      addBox(x + w * 0.14, yBottom + h + 0.35, z + d * 0.57, w * 0.72, 0.14, d * 0.28, M.solar, false, false, target);
    }
  }

  // Helper para desenhar trechos de rua inclinados ou curvos por dois pontos 2D (X, Z)
  function addRoadSegment(x1, z1, x2, z2, y1, y2, width = 7.2, sidewalkW = 2.0, waveWalk = false, target = root) {
    const p1 = new THREE.Vector3(toX(x1), y1, toZ(z1));
    const p2 = new THREE.Vector3(toX(x2), y2, toZ(z2));
    const diff = p2.clone().sub(p1);
    const len = diff.length();
    const mid = p1.clone().add(p2).multiplyScalar(0.5);

    const g = new THREE.Group();
    g.position.copy(mid);
    g.lookAt(p2);

    const road = new THREE.Mesh(new THREE.BoxGeometry(width, 0.08, len + 1.2), M.asphaltMed);
    road.receiveShadow = true;
    g.add(road);

    const swMat = waveWalk ? M.waveSidewalk : M.sidewalk;
    const swL = new THREE.Mesh(new THREE.BoxGeometry(sidewalkW, 0.14, len + 1.2), swMat);
    swL.position.set(-(width / 2 + sidewalkW / 2), 0.03, 0);
    swL.receiveShadow = true;
    g.add(swL);

    const swR = new THREE.Mesh(new THREE.BoxGeometry(sidewalkW, 0.14, len + 1.2), M.sidewalk);
    swR.position.set(width / 2 + sidewalkW / 2, 0.03, 0);
    swR.receiveShadow = true;
    g.add(swR);

    target.add(g);
  }

  // =========================================================================
  // 1. BASE TOPOGRÁFICA EXPANDIDA & MALHA VIÁRIA (CALIBRADA PELA ORTOFOTO 10 cm)
  // =========================================================================
  const sectorTerrain = new THREE.Group();
  sectorTerrain.name = 'sector-terrain-roads';
  root.add(sectorTerrain);

  const wideGround = new THREE.Mesh(new THREE.PlaneGeometry(540, 540), M.groundLower);
  wideGround.rotation.x = -Math.PI / 2;
  wideGround.position.set(toX(10), LOWER_STREET_Y - 0.08, toZ(35));
  wideGround.receiveShadow = true;
  sectorTerrain.add(wideGround);

  // --- Continuação da R. Prof. Lourival Pimenta Bastos (nível LOWER_STREET_Y = -6.15) ---
  // Trecho existente: Z = -24 .. +24. Estendemos para SW (-95..-24) e NE (+24..+114)
  addBox(16.45, LOWER_STREET_Y, 24.0, 1.8, 0.08, 92.0, M.sidewalk, false, true, sectorTerrain);
  addBox(18.25, LOWER_STREET_Y, 24.0, 7.0, 0.03, 92.0, M.asphaltLong, false, true, sectorTerrain);
  addBox(25.25, LOWER_STREET_Y, 24.0, 2.0, 0.08, 92.0, M.sidewalk, false, true, sectorTerrain);

  addBox(16.45, LOWER_STREET_Y, -95.0, 1.8, 0.08, 71.0, M.sidewalk, false, true, sectorTerrain);
  addBox(18.25, LOWER_STREET_Y, -95.0, 7.0, 0.03, 71.0, M.asphaltLong, false, true, sectorTerrain);
  addBox(25.25, LOWER_STREET_Y, -95.0, 2.0, 0.08, 71.0, M.sidewalk, false, true, sectorTerrain);

  // --- Maciço da Colina (lado R. Monsenhor Gaspar Sadoc, sem sobrepor X=-55..-18.5, Z=-55..+55) ---
  addBox(-95.0, LOWER_STREET_Y, 55.0, 76.5, UPPER_STREET_Y - LOWER_STREET_Y, 90.0, M.groundUpper, false, true, sectorTerrain);
  addBox(-95.0, LOWER_STREET_Y, -105.0, 76.5, UPPER_STREET_Y - LOWER_STREET_Y, 50.0, M.groundUpper, false, true, sectorTerrain);
  addBox(-95.0, LOWER_STREET_Y, -55.0, 40.0, UPPER_STREET_Y - LOWER_STREET_Y, 110.0, M.groundUpper, false, true, sectorTerrain);

  // --- R. Monsenhor Gaspar Sadoc: trecho SW (-95..-22) + trecho reto NE (+32..+56) + curva fechando para a ponta do Ed. Costa del Sol! ---
  addBox(-20.4, UPPER_STREET_Y, -95.0, 2.0, 0.10, 73.0, M.waveSidewalk, false, true, sectorTerrain);
  addBox(-27.6, UPPER_STREET_Y, -95.0, 7.2, 0.03, 73.0, M.asphaltLong, false, true, sectorTerrain);
  addBox(-29.8, UPPER_STREET_Y, -95.0, 2.2, 0.10, 73.0, M.sidewalk, false, true, sectorTerrain);

  // Trecho reto NE (+32 .. +56) com calçada de pedra portuguesa em ondas!
  addBox(-20.4, UPPER_STREET_Y, 32.0, 2.0, 0.10, 24.0, M.waveSidewalk, false, true, sectorTerrain);
  addBox(-27.6, UPPER_STREET_Y, 32.0, 7.2, 0.03, 24.0, M.asphaltMed, false, true, sectorTerrain);
  addBox(-29.8, UPPER_STREET_Y, 32.0, 2.2, 0.10, 24.0, M.sidewalk, false, true, sectorTerrain);

  // Curva real da R. Monsenhor Gaspar Sadoc (visível em shot_1 e shot_3):
  // A partir de Z=+56, a rua vira ~18° aproximando-se da Lourival Pimenta Bastos e faz o retorno em U no Ed. Costa del Sol (Z=+116..+124)
  addRoadSegment(-24.0, 56.0, -14.0, 90.0, UPPER_STREET_Y, UPPER_STREET_Y - 1.5, 7.2, 2.0, true, sectorTerrain);
  addRoadSegment(-14.0, 90.0, -2.0, 116.0, UPPER_STREET_Y - 1.5, UPPER_STREET_Y - 5.5, 7.2, 2.0, true, sectorTerrain);
  // Retorno em ferradura / encontro com R. Lourival Pimenta Bastos e R. Dr. Raimundo Magaldi (Z ≈ +116..+124)
  addRoadSegment(-2.0, 116.0, 21.7, 118.0, UPPER_STREET_Y - 5.5, LOWER_STREET_Y, 7.4, 2.0, true, sectorTerrain);

  // --- Rua Prof. Clóvis Veiga (diagonal ~38° a NW/SW, cruzando Lourival Pimenta Bastos em X=22, Z=-64) ---
  addRoadSegment(8.0, -84.0, 116.0, 54.0, LOWER_STREET_Y, LOWER_STREET_Y, 8.2, 2.2, false, sectorTerrain);

  // --- Rua Dr. Raimundo Magaldi (topo Norte da Paróquia e Escola, ligando Clóvis Veiga até o encontro do Costa del Sol!) ---
  addRoadSegment(106.0, 42.0, 22.0, 124.0, LOWER_STREET_Y, LOWER_STREET_Y, 8.0, 2.2, false, sectorTerrain);

  // =========================================================================
  // 2. QUADRA CENTRAL NORDESTE (+Z: CALIBRADA EXATAMENTE COM AS ORTOFOTOS 1:564 e 1:282)
  // =========================================================================
  const sectorCentralNE = new THREE.Group();
  sectorCentralNE.name = 'sector-central-ne';
  root.add(sectorCentralNE);

  // Base da quadra entre as ruas (Z = +25.7 .. +113)
  addBox(-18.5, LOWER_STREET_Y, 25.7, 34.9, 10.95, 32.0, M.concrete, false, true, sectorCentralNE);
  addBox(-15.0, LOWER_STREET_Y, 57.7, 31.4, 10.50, 34.0, M.concrete, false, true, sectorCentralNE);
  addBox(-8.0, LOWER_STREET_Y, 91.7, 24.4, 8.50, 22.0, M.concrete, false, true, sectorCentralNE);

  // --- 2A. 2ª Casa — A Paulistana (Z = +26.2 .. +38.8) ---
  // Ortofoto shot_2 mostra: telhado terracota envelhecido na metade SE (X=-16..+1) e grande quintal verde arborizado na metade NW (X=+1..+16)!
  {
    const z0 = 26.2;
    const d = 12.4;
    // Quintal verde na metade NW
    addBox(1.0, 4.80, z0 + 0.3, 15.2, 0.12, d - 0.6, M.grassDark, false, true, sectorCentralNE);
    addGroveTree(7.5, 4.80, z0 + 4.0, 1.35, 211, sectorCentralNE);
    addGroveTree(11.5, 4.80, z0 + 8.2, 1.25, 219, sectorCentralNE);
    // Muro branco voltado para Lourival Pimenta Bastos
    addBox(15.9, LOWER_STREET_Y, z0, 0.35, 11.8, d, M.wallWhite, false, true, sectorCentralNE);
    // Corpo principal na metade SE (lado Gaspar Sadoc)
    addBox(-16.0, 4.80, z0 + 0.6, 17.5, 6.2, d - 1.2, M.wallCream, true, true, sectorCentralNE);
    addHipRoof(-16.4, 11.0, z0 + 0.2, 18.3, 2.8, d - 0.4, M.terracottaAged, sectorCentralNE);
  }

  // --- 2B. 3ª Casa com Piscina Azul e Quiosque Terracota (Z = +39.2 .. +52.5) ---
  // Ortofoto shot_4 (1:282!) mostra com nitidez cirúrgica:
  // - Metade SE (X=-16..+1): casa principal de telhado terracota vivo
  // - Metade NW (X=+1..+16): deck claro com piscina azul retangular (chanfro) + quiosque quadrado terracota encostado na lateral SW!
  {
    const z0 = 39.2;
    const d = 13.0;
    // Deck claro NW
    addBox(1.0, 4.75, z0 + 0.4, 15.0, 0.16, d - 0.8, M.sidewalk, false, true, sectorCentralNE);
    // Piscina azul brilhante (lado NE do deck)
    addBox(5.2, 4.86, z0 + 5.6, 6.4, 0.12, 5.4, M.poolWater, false, false, sectorCentralNE);
    // Quiosque quadrado terracota ao lado SW da piscina
    addBox(1.5, 4.90, z0 + 0.8, 5.2, 3.2, 4.8, M.wallCream, false, true, sectorCentralNE);
    addHipRoof(1.1, 8.10, z0 + 0.4, 6.0, 1.8, 5.6, M.terracotta, sectorCentralNE);
    // Corpo principal da casa (metade SE)
    addBox(-16.0, 4.80, z0 + 0.6, 17.2, 7.0, d - 1.2, M.wallWhite, true, true, sectorCentralNE);
    addHipRoof(-16.4, 11.8, z0 + 0.2, 18.0, 3.0, d - 0.4, M.terracotta, sectorCentralNE);
  }

  // --- 2C. Edifício Mansão Verdes Mares — nº 589 (Z = +53.5 .. +73.0) ---
  // Ortofoto shot_4 mostra: bloco SE cinza-escuro de 6 andares + bloco NW branco com placas solares!
  addApartmentBuilding({
    x: -15.0,
    yBottom: LOWER_STREET_Y + 3.0,
    z: 53.5,
    w: 15.0,
    h: 24.5,
    d: 19.2,
    facadeMat: M.facVerdesMares,
    roofMat: M.roofDarkGrey,
    penthouse: false,
    target: sectorCentralNE,
  });
  addApartmentBuilding({
    x: 0.0,
    yBottom: LOWER_STREET_Y + 2.0,
    z: 54.0,
    w: 14.5,
    h: 23.0,
    d: 18.2,
    facadeMat: M.facFranzLiszt,
    roofMat: M.roofWhite,
    penthouse: false,
    solarPanels: true,
    target: sectorCentralNE,
  });

  // --- 2D. Edifício Franz Liszt — nº 609 (Z = +74.2 .. +90.5) ---
  // Ortofoto shot_3 mostra: bloco principal de teto cinza-escuro + pequeno telhado terracota lateral + piscininha azul NW!
  addApartmentBuilding({
    x: -11.5,
    yBottom: LOWER_STREET_Y + 2.5,
    z: 74.5,
    w: 22.0,
    h: 22.0,
    d: 15.5,
    facadeMat: M.facFranzLiszt,
    roofMat: M.roofDarkGrey,
    penthouse: true,
    target: sectorCentralNE,
  });
  // Pequena piscina azul no pátio NW do Franz Liszt
  addBox(11.0, 4.40, 79.0, 3.8, 0.14, 5.2, M.poolWater, false, false, sectorCentralNE);

  // --- 2E. Edifício Costa del Sol (Ponta da curva em U, Z = +92.0 .. +112.5) ---
  // Ortofoto shot_3 mostra prédio alongado de teto cinza-escuro encaixado no afunilamento entre as duas ruas!
  addApartmentBuilding({
    x: -5.5,
    yBottom: LOWER_STREET_Y + 1.5,
    z: 92.2,
    w: 17.5,
    h: 18.0,
    d: 19.5,
    facadeMat: M.facWhiteModern,
    roofMat: M.roofDarkGrey,
    penthouse: true,
    target: sectorCentralNE,
  });

  // =========================================================================
  // 3. QUADRA CENTRAL SUDOESTE (-Z: ALÉM DO ED. VISTA ALEGRE)
  // =========================================================================
  const sectorCentralSW = new THREE.Group();
  sectorCentralSW.name = 'sector-central-sw';
  root.add(sectorCentralSW);

  addBox(-18.5, LOWER_STREET_Y, -78.0, 34.9, 10.5, 56.0, M.concrete, false, true, sectorCentralSW);

  // Prédio cinza-bege de ~6 andares logo a SW do Edifício Vista Alegre
  addApartmentBuilding({
    x: -15.5,
    yBottom: LOWER_STREET_Y + 2.0,
    z: -38.5,
    w: 28.0,
    h: 26.5,
    d: 15.8,
    facadeMat: M.facSwBeige,
    roofMat: M.roofDarkGrey,
    penthouse: true,
    target: sectorCentralSW,
  });

  // Prédio alto branco com faixas horizontais marrom-escuras (~9 andares)
  addApartmentBuilding({
    x: -15.5,
    yBottom: LOWER_STREET_Y + 2.0,
    z: -57.5,
    w: 29.0,
    h: 35.5,
    d: 17.5,
    facadeMat: M.facSwStriped,
    roofMat: M.roofWhite,
    penthouse: true,
    target: sectorCentralSW,
  });

  // =========================================================================
  // 4. LADO NOROESTE (+X > 27): PARÓQUIA SANTA ROSA DE LIMA, ESCOLA E R. CLÓVIS VEIGA
  // =========================================================================
  const sectorNW = new THREE.Group();
  sectorNW.name = 'sector-paroquia-clovis-veiga';
  root.add(sectorNW);

  // --- 4A. PARÓQUIA SANTA ROSA DE LIMA (Calibrada pela ortofoto shot_1 e shot_3!) ---
  {
    const churchGroup = new THREE.Group();
    churchGroup.position.set(toX(48.0), LOWER_STREET_Y, toZ(54.0));

    // Pátio / adro cimentado
    const patio = new THREE.Mesh(new THREE.BoxGeometry(42, 0.25, 54), M.sidewalk);
    patio.position.set(2, 0.12, 6);
    patio.receiveShadow = true;
    churchGroup.add(patio);

    // Jardim triangular verde atrás da nave (visível na ortofoto shot_3!)
    const garden = new THREE.Mesh(new THREE.BoxGeometry(16, 0.28, 16), M.grass);
    garden.position.set(11, 0.14, 14);
    garden.rotation.y = 0.65;
    churchGroup.add(garden);

    // Nave triangular branca brilhante (apontando para SW ao longo da Lourival Pimenta Bastos)
    const triShape = new THREE.Shape();
    triShape.moveTo(-17, -18);
    triShape.lineTo(14, -14);
    triShape.lineTo(-4, 18);
    triShape.closePath();

    const naveGeo = new THREE.ExtrudeGeometry(triShape, { depth: 9.2, bevelEnabled: false });
    naveGeo.rotateX(-Math.PI / 2);
    const nave = new THREE.Mesh(naveGeo, M.churchWhite);
    nave.position.set(0, 0.25, 0);
    nave.castShadow = true;
    nave.receiveShadow = true;
    churchGroup.add(nave);

    // Cobertura triangular branca inclinada
    const roofGeo = new THREE.ExtrudeGeometry(triShape, { depth: 0.55, bevelEnabled: false });
    roofGeo.rotateX(-Math.PI / 2);
    const roof = new THREE.Mesh(roofGeo, M.roofWhite);
    roof.position.set(0, 10.6, 0);
    roof.rotation.z = -0.11;
    roof.rotation.x = 0.08;
    roof.scale.set(1.08, 1, 1.08);
    roof.castShadow = true;
    roof.receiveShadow = true;
    churchGroup.add(roof);

    // Faixa de vitrais voltada para a rua
    const glassStrip = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.2, 18), M.churchGlass);
    glassStrip.position.set(-14.2, 4.8, -4.0);
    glassStrip.rotation.y = 0.42;
    churchGroup.add(glassStrip);

    // Campanário cilíndrico cor salmão/rosa
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 16.0, 18), M.churchSalmon);
    tower.position.set(6.5, 8.0, 24.0);
    tower.castShadow = true;
    tower.receiveShadow = true;
    churchGroup.add(tower);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 2.85, 0.7, 18), M.churchWhite);
    crown.position.set(6.5, 16.2, 24.0);
    churchGroup.add(crown);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.4, 0.18), M.wallWhite);
    crossV.position.set(6.5, 17.7, 24.0);
    churchGroup.add(crossV);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 0.18), M.wallWhite);
    crossH.position.set(6.5, 18.2, 24.0);
    churchGroup.add(crossH);

    // Anexo triangular de teto cinza-escuro ao NE do campanário (visível na ortofoto shot_3!)
    const annex = new THREE.Mesh(new THREE.BoxGeometry(18, 7.2, 22), M.wallCream);
    annex.position.set(-4.0, 3.6, 34.0);
    annex.receiveShadow = true;
    churchGroup.add(annex);
    const annexRoof = new THREE.Mesh(new THREE.BoxGeometry(18.4, 0.35, 22.4), M.roofDarkGrey);
    annexRoof.position.set(-4.0, 7.35, 34.0);
    churchGroup.add(annexRoof);

    sectorNW.add(churchGroup);
  }

  // --- 4B. Mata / Área Verde em frente ao João Paulo I ---
  addBox(27.5, LOWER_STREET_Y, -16.0, 28.0, 0.12, 44.0, M.grass, false, true, sectorNW);
  const nwForestCoords = [
    [32, -8, 1.5], [38, -2, 1.7], [46, -10, 1.6], [34, 6, 1.8],
    [43, 8, 1.9], [50, 4, 1.5], [36, 17, 1.7], [45, 20, 1.8],
    [34, 26, 1.5], [31, 46, 1.4],
  ];
  nwForestCoords.forEach(([tx, tz, sc], idx) => {
    addGroveTree(tx, LOWER_STREET_Y, tz, sc, 700 + idx * 17, sectorNW);
  });

  // --- 4C. Escola Estadual José Tobias Neto (com quadra amarela/azul e bloco escuro rente à R. Clóvis Veiga!) ---
  {
    const schoolGroup = new THREE.Group();
    schoolGroup.position.set(toX(72.0), LOWER_STREET_Y, toZ(4.0));
    schoolGroup.rotation.y = 0.66;

    const yard = new THREE.Mesh(new THREE.BoxGeometry(32, 0.18, 44), M.sidewalk);
    yard.position.y = 0.09;
    yard.receiveShadow = true;
    schoolGroup.add(yard);

    // Bloco comprido de teto escuro rente à R. Prof. Clóvis Veiga (visível em shot_2!)
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(12, 8.5, 36), M.facSchool);
    b1.position.set(-9, 4.25, 0);
    b1.receiveShadow = true;
    schoolGroup.add(b1);
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.4, 36.4), M.roofDarkGrey);
    r1.position.set(-9, 8.7, 0);
    schoolGroup.add(r1);

    // Quadra esportiva amarela/azul da escola logo atrás do bloco (visível em shot_2!)
    const sCourt = new THREE.Mesh(new THREE.BoxGeometry(11, 0.06, 22), M.courtSchool);
    sCourt.position.set(5.5, 0.22, -4);
    schoolGroup.add(sCourt);

    sectorNW.add(schoolGroup);
  }

  // --- 4D. Viva leve Fit / Marmitas (telhado terracota ao norte da quadra da escola) ---
  addBox(78.0, LOWER_STREET_Y, 32.0, 17.0, 6.2, 15.0, M.wallCream, false, true, sectorNW);
  addHipRoof(77.6, LOWER_STREET_Y + 6.2, 31.6, 17.8, 2.4, 15.8, M.terracotta, sectorNW);

  // --- 4E. Esquina R&G Informática, NET/CLARO e Edifício Terral ---
  addBox(30.0, LOWER_STREET_Y, -44.0, 16.0, 7.0, 18.0, M.wallCream, false, true, sectorNW);
  addHipRoof(29.6, LOWER_STREET_Y + 7.0, -44.4, 16.8, 2.2, 18.8, M.terracotta, sectorNW);

  addBox(29.0, LOWER_STREET_Y, -75.0, 16.0, 8.5, 16.0, M.facWhiteModern, false, true, sectorNW);
  addBox(29.0, LOWER_STREET_Y + 8.5, -75.0, 16.0, 0.5, 16.0, M.roofGrey, false, true, sectorNW);

  addApartmentBuilding({
    x: 62.0,
    yBottom: LOWER_STREET_Y,
    z: -56.0,
    w: 16.0,
    h: 19.0,
    d: 20.0,
    facadeMat: M.facWhiteModern,
    roofMat: M.roofWhite,
    penthouse: true,
    target: sectorNW,
  });

  // =========================================================================
  // 5. LADO SUDESTE (-X < -30): CALIBRADO COM ORTOFOTOS shot_2, shot_3 e shot_4!
  // =========================================================================
  const sectorSE = new THREE.Group();
  sectorSE.name = 'sector-lado-mar';
  root.add(sectorSE);

  // --- 5A. Prédio/Casa de teto piramidal cinza-claro bem em frente ao João Paulo I / Casa 549 (Z = +2 .. +24) ---
  addBox(-52.0, UPPER_STREET_Y, -8.0, 22.0, 0.12, 32.0, M.grass, false, true, sectorSE);
  addBox(-51.0, UPPER_STREET_Y, 4.0, 18.5, 6.2, 19.0, M.wallWhite, false, true, sectorSE);
  addHipRoof(-51.4, UPPER_STREET_Y + 6.2, 3.6, 19.3, 2.6, 19.8, M.roofGrey, sectorSE);
  // Quiosque circular terracota no jardim ao lado SW (visível em shot_2!)
  const gazebo = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.4, 14), M.terracotta);
  gazebo.position.set(toX(-42.0), UPPER_STREET_Y + 3.2, toZ(-3.5));
  sectorSE.add(gazebo);

  // --- 5B. Quadra Poliesportiva Verde/Rosa + Piscina de Clube + Quiosque Terracota (Z = +26 .. +52, em frente à 2ª e 3ª casas!) ---
  addBox(-66.0, UPPER_STREET_Y, 24.0, 36.0, 0.12, 32.0, M.grassDark, false, true, sectorSE);
  // Quadra verde com círculo central e áreas rosa/terracota (exatamente como em shot_3 e shot_4!)
  addBox(-54.0, UPPER_STREET_Y + 0.16, 27.0, 18.0, 0.06, 23.0, M.courtMain, false, true, sectorSE);
  // Piscina azul do clube ao lado SE da quadra + quiosque terracota
  addBox(-64.0, UPPER_STREET_Y + 0.18, 36.0, 8.2, 0.12, 12.5, M.poolWater, false, false, sectorSE);
  addBox(-63.5, UPPER_STREET_Y, 27.0, 7.5, 3.5, 7.5, M.wallCream, false, true, sectorSE);
  addHipRoof(-64.0, UPPER_STREET_Y + 3.5, 26.5, 8.5, 2.0, 8.5, M.terracottaAged, sectorSE);

  // --- 5C. Bosque e Terreno Arborizado em frente ao Mansão Verdes Mares (Z = +54 .. +82) ---
  addBox(-74.0, UPPER_STREET_Y, 54.0, 46.0, 0.12, 34.0, M.grass, false, true, sectorSE);
  const seParkTrees = [
    [-34, 58, 1.6], [-44, 62, 1.8], [-56, 58, 1.9], [-66, 66, 2.0],
    [-38, 72, 1.7], [-50, 76, 2.0], [-62, 78, 1.8], [-34, 28, 1.4],
    [-34, 48, 1.5], [-56, 24, 1.6],
  ];
  seParkTrees.forEach(([tx, tz, sc], idx) => {
    addGroveTree(tx, UPPER_STREET_Y, tz, sc, 1200 + idx * 23, sectorSE);
  });

  // --- 5D. Casas com Piscina e Placas Solares + Prédios Baixos acompanhando a curva da Gaspar Sadoc (Z = +76 .. +126) ---
  // Casa com telhado terracota, placas solares e piscina azul (canto inferior direito de shot_4!)
  addBox(-64.0, UPPER_STREET_Y, 80.0, 18.0, 6.2, 16.0, M.wallWhite, false, true, sectorSE);
  addHipRoof(-64.4, UPPER_STREET_Y + 6.2, 79.6, 18.8, 2.6, 16.8, M.terracotta, sectorSE);
  addBox(-60.0, UPPER_STREET_Y + 7.8, 82.0, 6.5, 0.16, 5.2, M.solar, false, false, sectorSE);
  addBox(-58.0, UPPER_STREET_Y + 0.18, 97.5, 6.2, 0.12, 8.5, M.poolWater, false, false, sectorSE);

  // Prédios baixos de teto cinza-escuro com piscinas no pátio em frente ao Franz Liszt / Costa del Sol (shot_3)
  addApartmentBuilding({
    x: -44.0,
    yBottom: UPPER_STREET_Y - 1.0,
    z: 88.0,
    w: 18.0,
    h: 12.5,
    d: 16.0,
    facadeMat: M.facWhiteModern,
    roofMat: M.roofDarkGrey,
    penthouse: false,
    target: sectorSE,
  });
  addApartmentBuilding({
    x: -40.0,
    yBottom: UPPER_STREET_Y - 2.0,
    z: 108.0,
    w: 20.0,
    h: 13.5,
    d: 17.0,
    facadeMat: M.facSwBeige,
    roofMat: M.roofDarkGrey,
    penthouse: false,
    target: sectorSE,
  });

  // --- 5E. Horizonte da Orla: Condomínio das Duas Torres Gêmeas + Praia de Jardim de Alah ---
  const coastalSlope = new THREE.Mesh(new THREE.BoxGeometry(58, 13.6, 260), M.groundUpper);
  coastalSlope.position.set(toX(-122.0), (UPPER_STREET_Y - 5.0) / 2 - 6.8, toZ(35));
  coastalSlope.rotation.z = 0.23;
  coastalSlope.receiveShadow = true;
  sectorSE.add(coastalSlope);

  // Duas torres gêmeas icônicas (brancas com faixa central azul-esverdeada + piscina azul na base — visíveis em shot_1 e Google Earth!)
  addBox(-92.0, UPPER_STREET_Y + 0.15, -24.0, 26.0, 0.2, 46.0, M.sidewalk, false, true, sectorSE);
  addBox(-74.0, UPPER_STREET_Y + 0.30, -14.0, 7.0, 0.12, 14.0, M.poolWater, false, false, sectorSE);
  for (const tz of [-20.0, 6.0]) {
    addApartmentBuilding({
      x: -102.0,
      yBottom: UPPER_STREET_Y - 4.0,
      z: tz,
      w: 16.0,
      h: 50.0,
      d: 16.0,
      facadeMat: M.facCoastalTower,
      roofMat: M.roofWhite,
      penthouse: true,
      target: sectorSE,
    });
    addBox(-86.05, UPPER_STREET_Y - 3.0, tz + 5.2, 0.45, 49.0, 5.6, M.coastalCyan, false, false, sectorSE);
    addBox(-102.40, UPPER_STREET_Y - 3.0, tz + 5.2, 0.45, 49.0, 5.6, M.coastalCyan, false, false, sectorSE);
  }

  // Torres brancas adicionais da orla mais a Nordeste
  addApartmentBuilding({
    x: -124.0,
    yBottom: -2.0,
    z: 56.0,
    w: 18.0,
    h: 40.0,
    d: 16.0,
    facadeMat: M.facCoastalTower,
    roofMat: M.roofWhite,
    penthouse: true,
    target: sectorSE,
  });
  addApartmentBuilding({
    x: -126.0,
    yBottom: -2.0,
    z: 96.0,
    w: 18.0,
    h: 44.0,
    d: 16.0,
    facadeMat: M.facCoastalTower,
    roofMat: M.roofWhite,
    penthouse: true,
    target: sectorSE,
  });

  // Avenida da Orla (Av. Octávio Mangabeira), faixa de areia e Oceano Atlântico (Jardim de Alah)
  addBox(-158.0, -5.8, -140.0, 14.0, 0.08, 360.0, M.asphaltFlat, false, true, sectorSE);
  addBox(-184.0, -6.0, -140.0, 26.0, 0.06, 360.0, M.sand, false, true, sectorSE);
  const ocean = new THREE.Mesh(new THREE.PlaneGeometry(240, 620), M.ocean);
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.set(toX(-304.0), -6.10, toZ(40.0));
  sectorSE.add(ocean);

  // =========================================================================
  // CONTROLE DE ILUMINAÇÃO DIA / TARDE / NOITE
  // =========================================================================
  function setLighting(preset) {
    const isNight = preset === 'night';
    M.facVerdesMares.map = isNight ? facadePairs.verdesMares.night : facadePairs.verdesMares.day;
    M.facFranzLiszt.map = isNight ? facadePairs.franzLiszt.night : facadePairs.franzLiszt.day;
    M.facWhiteModern.map = isNight ? facadePairs.whiteModern.night : facadePairs.whiteModern.day;
    M.facSwBeige.map = isNight ? facadePairs.swBeige.night : facadePairs.swBeige.day;
    M.facSwStriped.map = isNight ? facadePairs.swStriped.night : facadePairs.swStriped.day;
    M.facCoastalTower.map = isNight ? facadePairs.coastalTower.night : facadePairs.coastalTower.day;
    M.facSchool.map = isNight ? facadePairs.school.night : facadePairs.school.day;

    M.facVerdesMares.needsUpdate = true;
    M.facFranzLiszt.needsUpdate = true;
    M.facWhiteModern.needsUpdate = true;
    M.facSwBeige.needsUpdate = true;
    M.facSwStriped.needsUpdate = true;
    M.facCoastalTower.needsUpdate = true;
    M.facSchool.needsUpdate = true;

    M.ocean.color.set(isNight ? '#0c2b38' : preset === 'sunset' ? '#256c7d' : '#1b8598');
  }

  return {
    group: root,
    setLighting,
  };
}
