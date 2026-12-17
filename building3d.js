import * as THREE from 'three';

/**
 * Edifício João Paulo I — Maquete 3D completa em colina (7 pavimentos + cobertura)
 * Baseada na planta completa (26,85 × 8,80 m), corte esquemático do terreno
 * e fotos do Street View (R. Monsenhor Gaspar Sadoc, 525 / R. Prof. Lourival Pimenta Bastos, 433).
 *
 * Níveis (FLOOR_H = 2.85 m = 2.65 m pé-direito + 0.20 m laje):
 *   0 (y =  0.00): Térreo Inferior — Apto 32 (já modelado em viewer3d.js) + Hall/Escada + Base/Encosta
 *   1 (y =  2.85): 2º Subsolo      — Apto 22 (Poente) + Hall/Escada + Depósito (Nascente)
 *   2 (y =  5.70): 1º Subsolo      — Apto 12 (Poente) + Hall/Escada + Garagem + Rampa (Nascente)
 *   3 (y =  8.55): Nível Rua Cima  — Salão de Festas (Poente) + Playground / Portaria + Passarela (Nascente)
 *   4 (y = 11.40): 1º Andar        — Aptos 102 (Poente) e 101 (Nascente)
 *   5 (y = 14.25): 2º Andar        — Aptos 202 (Poente) e 201 (Nascente)
 *   6 (y = 17.10): 3º Andar        — Aptos 302 (Poente) e 301 (Nascente)
 *   7 (y = 19.95): Cobertura       — Laje, Platibanda, 3 Arcos da Fachada e Caixa d'Água
 */

export const FLOOR_H = 2.85;
export const SLAB_T = 0.20;
export const CEIL_H = 2.65;
export const UPPER_STREET_Y = FLOOR_H * 3; // 8.55 m (nível da Portaria / Playground / R. Mons. Gaspar Sadoc)
export const LOWER_STREET_Y = -5.60;       // ~2 andares abaixo do Apto 32 (R. Prof. Lourival Pimenta Bastos)

export const BUILDING_FLOORS = [
  { index: 0, id: 'f0', short: 'Térreo · 32', label: 'Térreo Inferior · Apto 32', units: '32 (modelado)', y: 0 },
  { index: 1, id: 'f1', short: '2º Sub · 22', label: '2º Subsolo · Apto 22 + Depósito', units: '22 · Depósito', y: FLOOR_H * 1 },
  { index: 2, id: 'f2', short: '1º Sub · 12', label: '1º Subsolo · Apto 12 + Garagem', units: '12 · Garagem', y: FLOOR_H * 2 },
  { index: 3, id: 'f3', short: 'Portaria/Play', label: 'Nível Rua de Cima · Salão + Play', units: 'Salão · Play · Portaria', y: FLOOR_H * 3 },
  { index: 4, id: 'f4', short: '1º Andar', label: '1º Andar · Aptos 101 e 102', units: '101 · 102', y: FLOOR_H * 4 },
  { index: 5, id: 'f5', short: '2º Andar', label: '2º Andar · Aptos 201 e 202', units: '201 · 202', y: FLOOR_H * 5 },
  { index: 6, id: 'f6', short: '3º Andar', label: '3º Andar · Aptos 301 e 302', units: '301 · 302', y: FLOOR_H * 6 },
  { index: 7, id: 'f7', short: 'Cobertura', label: 'Cobertura · 3 Arcos + Caixa d\'Água', units: 'Topo / Platibanda', y: FLOOR_H * 7 },
];

function makeFacadeBrownTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#a87d56';
  ctx.fillRect(0, 0, 256, 256);
  // Textura granulada/pastilha caramelo-marrom típica da fachada do Ed. João Paulo I
  let s = 4421;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < 3800; i++) {
    const v = Math.floor((rand() - 0.5) * 30);
    ctx.fillStyle = `rgb(${168 + v}, ${125 + Math.floor(v * 0.8)}, ${86 + Math.floor(v * 0.6)})`;
    ctx.fillRect(rand() * 256, rand() * 256, 3, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBalconyFacadeTileTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  // Revestimento cerâmico bege/creme de fachada com detalhe geométrico de losangos/pontinhos (igual à foto!)
  ctx.fillStyle = '#ddd2bc';
  ctx.fillRect(0, 0, 256, 256);
  const step = 32;
  ctx.strokeStyle = 'rgba(150, 134, 108, 0.28)';
  ctx.lineWidth = 1;
  for (let y = 0; y <= 256; y += step) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
  }
  for (let x = 0; x <= 256; x += step) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
  }
  ctx.fillStyle = '#a89578';
  for (let y = step / 2; y < 256; y += step) {
    for (let x = step / 2; x < 256; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, y - 4);
      ctx.lineTo(x + 4, y);
      ctx.lineTo(x, y + 4);
      ctx.lineTo(x - 4, y);
      ctx.closePath();
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 1.0);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildFullBuilding3D({ toX, toZ, ROOMS, WALLS, WINDOWS }) {
  const root = new THREE.Group();
  root.name = 'full-building-3d';

  const brownTex = makeFacadeBrownTexture();
  const balconyTileTex = makeBalconyFacadeTileTexture();

  const MAT = {
    facadeWhite: new THREE.MeshStandardMaterial({ color: '#f2f0ea', roughness: 0.80 }),
    facadeBrown: new THREE.MeshStandardMaterial({ map: brownTex, roughness: 0.88 }),
    wallInt: new THREE.MeshStandardMaterial({ color: '#ece9e1', roughness: 0.86 }),
    slab: new THREE.MeshStandardMaterial({ color: '#d8d5ce', roughness: 0.88 }),
    slabTop: new THREE.MeshStandardMaterial({ color: '#c4c0b8', roughness: 0.90 }),
    floorWood: new THREE.MeshStandardMaterial({ color: '#cfa97c', roughness: 0.65 }),
    floorTile: new THREE.MeshStandardMaterial({ color: '#e6eaec', roughness: 0.45 }),
    floorBalcony: new THREE.MeshStandardMaterial({ color: '#c9b8a1', roughness: 0.78 }),
    floorGarage: new THREE.MeshStandardMaterial({ color: '#8f9396', roughness: 0.92 }),
    floorPlay: new THREE.MeshStandardMaterial({ color: '#d5cbb8', roughness: 0.75 }),
    floorSalao: new THREE.MeshStandardMaterial({ color: '#e3ddd2', roughness: 0.55 }),
    glass: new THREE.MeshStandardMaterial({
      color: '#a8cbe0',
      roughness: 0.12,
      metalness: 0.25,
      transparent: true,
      opacity: 0.48,
    }),
    glassFume: new THREE.MeshStandardMaterial({
      color: '#1b2b48',
      roughness: 0.08,
      metalness: 0.48,
      transparent: true,
      opacity: 0.84,
    }),
    glassClear: new THREE.MeshStandardMaterial({
      color: '#d8eef9',
      roughness: 0.06,
      metalness: 0.18,
      transparent: true,
      opacity: 0.30,
    }),
    frame: new THREE.MeshStandardMaterial({ color: '#3b424c', roughness: 0.42, metalness: 0.55 }),
    whiteMetal: new THREE.MeshStandardMaterial({ color: '#eff2f4', roughness: 0.38, metalness: 0.35 }),
    stair: new THREE.MeshStandardMaterial({ color: '#d4cfc6', roughness: 0.82 }),
    handrail: new THREE.MeshStandardMaterial({ color: '#474e57', roughness: 0.4, metalness: 0.65 }),
    soilCut: new THREE.MeshStandardMaterial({ color: '#8c694b', roughness: 0.96 }),
    parkingLine: new THREE.MeshStandardMaterial({ color: '#f3d35c', roughness: 0.7 }),
    woodWarm: new THREE.MeshStandardMaterial({ color: '#8b5e3c', roughness: 0.7 }),
    carRed: new THREE.MeshStandardMaterial({ color: '#8f3434', roughness: 0.3, metalness: 0.5 }),
    carWhite: new THREE.MeshStandardMaterial({ color: '#e8ebee', roughness: 0.28, metalness: 0.4 }),
    carDark: new THREE.MeshStandardMaterial({ color: '#2b333d', roughness: 0.3, metalness: 0.55 }),
    tire: new THREE.MeshStandardMaterial({ color: '#1b1d1f', roughness: 0.9 }),
    greenAccent: new THREE.MeshStandardMaterial({ color: '#4d8a55', roughness: 0.85 }),
    playAccent: new THREE.MeshStandardMaterial({ color: '#d97742', roughness: 0.7 }),
    roofWaterproof: new THREE.MeshStandardMaterial({ color: '#b8b4ac', roughness: 0.92 }),
    oldWood: new THREE.MeshStandardMaterial({ color: '#6b4732', roughness: 0.78 }),
    balconyFacadeTile: new THREE.MeshStandardMaterial({ map: balconyTileTex, roughness: 0.72 }),
  };

  function addBox(parent, x, yBottom, z, w, h, d, mat, cast = true, receive = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(toX(x + w / 2), yBottom + h / 2, toZ(z + d / 2));
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    parent.add(mesh);
    return mesh;
  }

  // Balaustrada torneada de madeira antiga (wallH = 0.10 no Salão de Festas; wallH = 0.56 com revestimento cerâmico nas varandas!)
  function addWoodBalustrade(parent, baseY, x1, z1, x2, z2, wallH = 0.10, wallMat = MAT.facadeWhite) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const isX = Math.abs(dx) >= Math.abs(dz);
    const bx = Math.min(x1, x2);
    const bz = Math.min(z1, z2);
    const topH = 1.04;
    const railBottomY = baseY + wallH;
    const balH = Math.max(0.28, topH - wallH - 0.12);

    // Base de alvenaria (mureta revestida de fachada nas varandas ou rodapé no Salão)
    const masonryBottom = wallH > 0.2 ? baseY - SLAB_T : baseY;
    const masonryH = wallH > 0.2 ? wallH + SLAB_T : wallH;
    addBox(parent, bx, masonryBottom, bz, isX ? len : 0.14, masonryH, isX ? 0.14 : len, wallMat, true, true);

    // Corrimão inferior e superior de madeira antiga
    addBox(parent, bx, railBottomY, bz, isX ? len : 0.10, 0.055, isX ? 0.10 : len, MAT.oldWood, true, true);
    addBox(parent, bx, baseY + topH - 0.075, bz, isX ? len : 0.12, 0.075, isX ? 0.12 : len, MAT.oldWood, true, true);

    const count = Math.max(2, Math.floor(len / 0.21));
    for (let k = 1; k < count; k++) {
      const f = k / count;
      const px = x1 + dx * f;
      const pz = z1 + dz * f;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, balH, 8), MAT.oldWood);
      shaft.position.set(toX(px), railBottomY + 0.055 + balH / 2, toZ(pz));
      shaft.castShadow = true;
      parent.add(shaft);
      const belly = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), MAT.oldWood);
      belly.scale.set(1, 1.35, 1);
      belly.position.set(toX(px), railBottomY + 0.055 + balH * 0.44, toZ(pz));
      parent.add(belly);
    }
  }

  // Jardineira / Floreira original da planta dos anos 80 (faixa 0,45 × 2,10 m na lateral da varanda: Apto 22 e Salão de Festas!)
  const planterMats = {
    soil: new THREE.MeshStandardMaterial({ color: '#4c3624', roughness: 0.96 }),
    leafDark: new THREE.MeshStandardMaterial({ color: '#2f6434', roughness: 0.85 }),
    leafMid: new THREE.MeshStandardMaterial({ color: '#458242', roughness: 0.82 }),
    leafBright: new THREE.MeshStandardMaterial({ color: '#61a14f', roughness: 0.80 }),
    flower: new THREE.MeshStandardMaterial({ color: '#e85d75', roughness: 0.72 }),
  };

  function addBalconyPlanter(parent, baseY, side = 1) {
    const px = side === 1 ? 8.56 : -9.02;
    addBox(parent, px, baseY, 0.16, 0.46, 0.50, 2.08, MAT.facadeWhite, true, true);
    addBox(parent, px + 0.04, baseY + 0.46, 0.20, 0.38, 0.06, 2.00, planterMats.soil, false, true);

    const cxPlanter = side === 1 ? 8.79 : -8.79;
    const bushes = [
      [0.42, 0.22, 0.68, planterMats.leafDark],
      [0.68, 0.26, 0.76, planterMats.leafMid],
      [0.98, 0.28, 0.82, planterMats.leafBright],
      [1.28, 0.25, 0.78, planterMats.leafDark],
      [1.56, 0.27, 0.80, planterMats.leafMid],
      [1.86, 0.24, 0.72, planterMats.leafBright],
    ];
    for (const [bz, rad, topH, mat] of bushes) {
      const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), mat);
      foliage.scale.set(0.95, 1.15, 1.05);
      foliage.position.set(toX(cxPlanter), baseY + topH, toZ(bz));
      foliage.castShadow = true;
      parent.add(foliage);
    }
    for (const [fz, fy, ox] of [[0.55, 0.88, -0.06], [1.05, 0.98, 0.05], [1.45, 0.94, -0.04], [1.80, 0.88, 0.04]]) {
      const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055, 0), planterMats.flower);
      fl.position.set(toX(cxPlanter + ox), baseY + fy, toZ(fz));
      parent.add(fl);
    }
  }

  // Padrão arquitetônico exato das 3 faixas verticais da fachada de ponta (Ed. João Paulo I):
  // - Vão 1 (Z = 3.10..4.90, 1,80 m): janela da Suíte encaixada de borda a borda!
  // - Vão 2 (Z = 5.16..6.30, 1,14 m): faixa central marrom sólida
  // - Vão 3 (Z = 6.55..7.35, 0,80 m): janela do Banho Suíte encaixada de borda a borda!
  const FACADE_BAYS = [
    { z0: 3.10, z1: 4.90 },
    { z0: 5.16, z1: 6.30 },
    { z0: 6.55, z1: 7.35 },
  ];

  /**
   * Revestimento padronizado da fachada de ponta (Leste X=+13.425 ou Oeste X=-13.485)
   * mode: 'apt' (recorta exatamente as janelas Suíte e Banho Suíte) | 'solid' (contínuo) | 'salao' (vãos 1 e 3 vazados com balaustrada)
   */
  function addEndFacadeLevel(parent, baseY, side = 1, mode = 'apt') {
    const endX = side === 1 ? 13.425 : -13.475;
    const y0 = baseY - SLAB_T;
    const fullH = FLOOR_H;

    // Pilares e frisos brancos verticais (bordas externas + divisórias entre os 3 vãos)
    addBox(parent, endX, y0, 2.25, 0.055, fullH, 0.85, MAT.facadeWhite, false, true);  // Z = 2.25..3.10
    addBox(parent, endX, y0, 4.90, 0.055, fullH, 0.26, MAT.facadeWhite, false, true);  // Z = 4.90..5.16
    addBox(parent, endX, y0, 6.30, 0.055, fullH, 0.25, MAT.facadeWhite, false, true);  // Z = 6.30..6.55
    addBox(parent, endX, y0, 7.35, 0.055, fullH, 1.45, MAT.facadeWhite, false, true);  // Z = 7.35..8.80

    // Vão 2 (central): sempre marrom sólido
    addBox(parent, endX, y0, 5.16, 0.045, fullH, 1.14, MAT.facadeBrown, false, true);

    if (mode === 'solid') {
      addBox(parent, endX, y0, 3.10, 0.045, fullH, 1.80, MAT.facadeBrown, false, true);
      addBox(parent, endX, y0, 6.55, 0.045, fullH, 0.80, MAT.facadeBrown, false, true);
      return;
    }

    if (mode === 'salao') {
      // Vãos 1 e 3 vazados no Salão de Festas (apenas faixa de laje + verga superior)
      addBox(parent, endX, y0, 3.10, 0.045, SLAB_T + 0.10, 1.80, MAT.facadeBrown, false, true);
      addBox(parent, endX, baseY + CEIL_H - 0.38, 3.10, 0.045, 0.38, 1.80, MAT.facadeBrown, false, true);
      addBox(parent, endX, y0, 6.55, 0.045, SLAB_T + 0.10, 0.80, MAT.facadeBrown, false, true);
      addBox(parent, endX, baseY + CEIL_H - 0.38, 6.55, 0.045, 0.38, 0.80, MAT.facadeBrown, false, true);
      return;
    }

    // mode === 'apt': Vão 1 recortado exatamente na janela da Suíte (y = 1.00..2.20)
    // e Vão 3 recortado exatamente na janela do Banho Suíte (y = 1.90..2.40)
    addBox(parent, endX, y0, 3.10, 0.045, 1.00 + SLAB_T, 1.80, MAT.facadeBrown, false, true);
    addBox(parent, endX, baseY + 2.20, 3.10, 0.045, CEIL_H - 2.20, 1.80, MAT.facadeBrown, false, true);
    addBox(parent, endX, y0, 6.55, 0.045, 1.90 + SLAB_T, 0.80, MAT.facadeBrown, false, true);
    addBox(parent, endX, baseY + 2.40, 6.55, 0.045, CEIL_H - 2.40, 0.80, MAT.facadeBrown, false, true);
  }

  // Helper para criar um apartamento genérico completo (planta original), lado +1 (Final 02) ou -1 (Final 01 espelhado)
  // balconyStyle: 'wood' (padrão alvenaria + balaustrada madeira) | 'fume' (Apto 12: vidro fumê escuro) | 'clear' (Apto 102: vidro transparente)
  // balconyPlanter: true no Apto 22 (jardineira/floreira original da planta dos anos 80 na faixa de 0,45 × 2,10 m!)
  function buildApartmentShell(parent, baseY, side = 1, balconyStyle = 'wood', balconyPlanter = false) {
    const aptGroup = new THREE.Group();
    const mapX = (x, w) => (side === 1 ? x : -(x + w));

    // Laje de piso sob o apartamento (espessura SLAB_T abaixo de baseY, deixando o poço da escada X=0..1.35, Z=0..3.35 livre!)
    addBox(aptGroup, mapX(1.35, 7.825), baseY - SLAB_T, 0.0, 7.825, SLAB_T, 8.80, MAT.slab, true, true);
    addBox(aptGroup, mapX(0, 1.35), baseY - SLAB_T, 3.35, 1.35, SLAB_T, 5.45, MAT.slab, true, true);
    addBox(aptGroup, mapX(9.175, 4.25), baseY - SLAB_T, 2.25, 4.25, SLAB_T, 6.55, MAT.slab, true, true);

    // Pisos internos por ambiente
    for (const room of ROOMS) {
      const shape = new THREE.Shape();
      const pts = side === 1
        ? room.points
        : [...room.points].reverse().map(([px, py]) => [-px, py]);
      pts.forEach(([px, py], idx) => {
        const sx = toX(px);
        const sy = -toZ(py);
        if (idx === 0) shape.moveTo(sx, sy);
        else shape.lineTo(sx, sy);
      });
      shape.closePath();
      const mat = room.floor === 'balcony'
        ? MAT.floorBalcony
        : (room.floor === 'tile' || room.floor === 'porcelain')
          ? MAT.floorTile
          : MAT.floorWood;
      const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = baseY + 0.008;
      mesh.receiveShadow = true;
      aptGroup.add(mesh);
    }

    // Paredes da planta (usando WALLS + fechamento original da cozinha americana para apartamentos não reformados)
    for (const w of WALLS) {
      // Pula muretas baixas da varanda do térreo (0.46 m), pois os demais andares usam balaustrada amadeirada!
      if (w.height === 0.46) continue;
      const h = w.height ? w.height : (w.kind === 'low' ? 1.05 : CEIL_H);
      const isOuter = (w.y === 0 || w.y >= 8.6 || w.x >= 13.2 || (w.y === 2.25 && w.x >= 9.0));
      addBox(aptGroup, mapX(w.x, w.w), baseY, w.y, w.w, h, w.h, isOuter ? MAT.facadeWhite : MAT.wallInt, true, true);
    }
    // Parede original da cozinha (fechada na planta original dos outros apartamentos)
    addBox(aptGroup, mapX(3.975, 0.15), baseY, 3.70, 0.15, CEIL_H, 1.15, MAT.wallInt, true, true);
    // Varanda:
    // - Padrão ('wood'): mureta de alvenaria (0,56 m) revestida + balaustrada amadeirada em cima
    // - Apto 12 ('fume'): mureta revestida + fechamento total em vidro fumê azul-escuro com perfis de alumínio (igual à foto!)
    // - Apto 102 ('clear'): mureta revestida + fechamento total em cortina de vidro transparente
    const vStart = side === 1 ? 7.05 : -7.05;
    const vEnd = side === 1 ? 9.10 : -9.10;
    const vSideX = side === 1 ? 9.04 : -9.18;
    if (balconyStyle === 'wood') {
      addWoodBalustrade(aptGroup, baseY, vStart, 0.04, vEnd, 0.04, 0.56, MAT.balconyFacadeTile);
      addWoodBalustrade(aptGroup, baseY, vSideX, 0.04, vSideX, 2.25, 0.56, MAT.balconyFacadeTile);
    } else {
      const gMat = balconyStyle === 'fume' ? MAT.glassFume : MAT.glassClear;
      const wallH = 0.56;
      const glassH = CEIL_H - wallH;
      const xMin = Math.min(vStart, vEnd);
      const xLen = Math.abs(vEnd - vStart);
      // Mureta de alvenaria inferior revestida de fachada (0,56 m)
      addBox(aptGroup, xMin, baseY - SLAB_T, 0.04, xLen, wallH + SLAB_T, 0.14, MAT.balconyFacadeTile, true, true);
      addBox(aptGroup, vSideX, baseY - SLAB_T, 0.04, 0.14, wallH + SLAB_T, 2.21, MAT.balconyFacadeTile, true, true);
      // Fechamento de vidro até o teto (frente Norte + lateral Leste/Oeste)
      addBox(aptGroup, xMin, baseY + wallH, 0.09, xLen, glassH, 0.03, gMat, false, false);
      addBox(aptGroup, vSideX + 0.05, baseY + wallH, 0.09, 0.03, glassH, 2.16, gMat, false, false);
      // Perfis de alumínio branco/prata (trilho inferior, intermediário a 1,04 m, superior e montantes verticais)
      for (const py of [baseY + wallH, baseY + 1.04, baseY + CEIL_H - 0.04]) {
        addBox(aptGroup, xMin, py, 0.07, xLen, 0.045, 0.07, MAT.whiteMetal, false, false);
        addBox(aptGroup, vSideX + 0.03, py, 0.07, 0.07, 0.045, 2.18, MAT.whiteMetal, false, false);
      }
      for (const frac of [0.0, 0.33, 0.67, 1.0]) {
        addBox(aptGroup, xMin + frac * (xLen - 0.04), baseY + wallH, 0.07, 0.04, glassH, 0.07, MAT.whiteMetal, false, false);
        addBox(aptGroup, vSideX + 0.03, baseY + wallH, 0.07 + frac * 2.12, 0.07, glassH, 0.04, MAT.whiteMetal, false, false);
      }
    }

    // Jardineira / Floreira original da planta da década de 80 (Apto 22)
    if (balconyPlanter) {
      addBalconyPlanter(aptGroup, baseY, side);
    }

    // Janelas e esquadrias + peitoris e vergas
    for (const win of WINDOWS) {
      const sill = win.sill ?? 1.0;
      const topY = Math.min(CEIL_H, sill + (win.winH ?? 1.2));
      const wx = mapX(win.x, win.w);
      if (sill > 0.01) {
        addBox(aptGroup, wx, baseY, win.y, win.w, sill, win.h, MAT.facadeWhite, true, true);
      }
      if (CEIL_H - topY > 0.01) {
        addBox(aptGroup, wx, baseY + topY, win.y, win.w, CEIL_H - topY, win.h, MAT.facadeWhite, true, true);
      }
      // Esquadria branca quadriculada colonial (padrão real do prédio: 6×4 nas janelas grandes, 4×2 nas de banheiro!)
      const winH = topY - sill;
      if (win.kind === 'sliding') {
        // Porta de correr da Varanda (2 folhas amplas de vidro)
        addBox(aptGroup, wx + win.w * 0.42, baseY + sill, win.y, 0.03, winH, win.h * 0.50, MAT.glass, false, false);
        addBox(aptGroup, wx + win.w * 0.36, baseY + sill, win.y + win.h * 0.50, 0.05, winH, 0.04, MAT.frame, false, false);
        addBox(aptGroup, wx, baseY + sill, win.y, win.w, 0.04, win.h, MAT.frame, false, false);
        addBox(aptGroup, wx, baseY + topY - 0.04, win.y, win.w, 0.04, win.h, MAT.frame, false, false);
      } else {
        const isSmall = winH < 0.70;
        const cols = isSmall ? 4 : 6; // 2 folhas × 3 colunas (grandes) ou 2×2 (banheiros)
        const rows = isSmall ? 2 : 4; // 4 linhas (grandes) ou 2 linhas (banheiros)
        const fT = 0.042;
        const mT = 0.030;
        const mD = 0.038;

        // Moldura externa branca (base, topo e laterais)
        addBox(aptGroup, wx, baseY + sill, win.y, win.w, fT, win.h, MAT.whiteMetal, false, false);
        addBox(aptGroup, wx, baseY + topY - fT, win.y, win.w, fT, win.h, MAT.whiteMetal, false, false);

        if (win.orientation === 'v') {
          const midX = wx + win.w * 0.44;
          addBox(aptGroup, wx, baseY + sill, win.y, win.w, winH, fT, MAT.whiteMetal, false, false);
          addBox(aptGroup, wx, baseY + sill, win.y + win.h - fT, win.w, winH, fT, MAT.whiteMetal, false, false);
          // Vidro de fundo
          addBox(aptGroup, midX, baseY + sill + fT, win.y + fT, 0.02, winH - fT * 2, win.h - fT * 2, MAT.glass, false, false);
          // Montantes verticais brancos (quadriculado)
          for (let c = 1; c < cols; c++) {
            const cw = c === cols / 2 ? 0.048 : mT;
            const cz = win.y + (win.h * c) / cols - cw / 2;
            addBox(aptGroup, midX - mD * 0.4, baseY + sill + fT, cz, mD, winH - fT * 2, cw, MAT.whiteMetal, false, false);
          }
          // Travessas horizontais brancas (quadriculado)
          for (let r = 1; r < rows; r++) {
            const ry = baseY + sill + (winH * r) / rows - mT / 2;
            addBox(aptGroup, midX - mD * 0.4, ry, win.y + fT, mD, mT, win.h - fT * 2, MAT.whiteMetal, false, false);
          }
        } else {
          const midZ = win.y + win.h * 0.44;
          addBox(aptGroup, wx, baseY + sill, win.y, fT, winH, win.h, MAT.whiteMetal, false, false);
          addBox(aptGroup, wx + win.w - fT, baseY + sill, win.y, fT, winH, win.h, MAT.whiteMetal, false, false);
          // Vidro de fundo
          addBox(aptGroup, wx + fT, baseY + sill + fT, midZ, win.w - fT * 2, winH - fT * 2, 0.02, MAT.glass, false, false);
          // Montantes verticais brancos (quadriculado)
          for (let c = 1; c < cols; c++) {
            const cw = c === cols / 2 ? 0.048 : mT;
            const cx = wx + (win.w * c) / cols - cw / 2;
            addBox(aptGroup, cx, baseY + sill + fT, midZ - mD * 0.4, cw, winH - fT * 2, mD, MAT.whiteMetal, false, false);
          }
          // Travessas horizontais brancas (quadriculado)
          for (let r = 1; r < rows; r++) {
            const ry = baseY + sill + (winH * r) / rows - mT / 2;
            addBox(aptGroup, wx + fT, ry, midZ - mD * 0.4, win.w - fT * 2, mT, mD, MAT.whiteMetal, false, false);
          }
        }
      }
    }

    // Faixas verticais padronizadas da fachada de ponta (com janelas encaixadas de borda a borda nos vãos 1 e 3!)
    addEndFacadeLevel(aptGroup, baseY, side, 'apt');

    parent.add(aptGroup);
  }

  // Helper para o núcleo central da escada/hall (X = -1.35..1.35 = 2,70 m; Z = 0..3.35 = 3,20 m úteis, igual à planta!)
  // Cotas reais da planta: lance 1,10 m + poço 0,50 m + lance 1,10 m; patamar superior amplo (~1,00 m); Hall amplo (0,93 m)
  function buildStairCoreLevel(parent, baseY, includeSteps = true, includeFloorSlab = true) {
    const g = new THREE.Group();
    if (includeFloorSlab) {
      if (baseY === 0) {
        addBox(g, -1.35, baseY - SLAB_T, 0.0, 2.70, SLAB_T, 3.35, MAT.slab, true, true);
      } else {
        // Laje cobre apenas o Hall (Z = 2.42..3.35), deixando todo o poço da escada (Z = 0.15..2.42) aberto para pé-direito livre!
        addBox(g, -1.35, baseY - SLAB_T, 2.42, 2.70, SLAB_T, 0.93, MAT.slab, true, true);
      }
    }
    // Parede frontal Norte da caixa de escada (com janela de ventilação da escada)
    addBox(g, -1.35, baseY, 0.0, 0.85, CEIL_H, 0.15, MAT.facadeWhite, true, true);
    addBox(g, 0.50, baseY, 0.0, 0.85, CEIL_H, 0.15, MAT.facadeWhite, true, true);
    addBox(g, -0.50, baseY, 0.0, 1.00, 1.15, 0.15, MAT.facadeWhite, true, true);
    addBox(g, -0.50, baseY + 2.10, 0.0, 1.00, CEIL_H - 2.10, 0.15, MAT.facadeWhite, true, true);
    addBox(g, -0.50, baseY + 1.15, 0.05, 1.00, 0.95, 0.05, MAT.glass, false, false);

    // Paredes laterais da caixa de escada (deixando vão das portas dos apartamentos em Z = 2.45..3.25)
    addBox(g, -1.50, baseY, 0.15, 0.15, CEIL_H, 2.30, MAT.wallInt, true, true);
    addBox(g, 1.35, baseY, 0.15, 0.15, CEIL_H, 2.30, MAT.wallInt, true, true);

    // Escada ampla em U (lances de 1,10 m de largura + poço central de 0,50 m + patamar amplo de ~1,00 m de profundidade!)
    if (includeSteps) {
      const stepsPerFlight = 6;
      const stepH = FLOOR_H / (stepsPerFlight * 2);
      const zHall = 2.42;
      const zLand = 1.13;
      const stepD = (zHall - zLand) / stepsPerFlight; // ~0.215 m por degrau

      // 1º Lance (lado +X, largura 1,10 m: X = 0.25..1.35, subindo de Z=2.42 até Z=1.13)
      for (let i = 0; i < stepsPerFlight; i++) {
        const zStart = zHall - (i + 1) * stepD;
        addBox(g, 0.25, baseY + i * stepH, zStart, 1.10, stepH, stepD + 0.01, MAT.stair, false, true);
      }
      // Patamar intermediário amplo (Z = 0.15..1.13 = 0,98 m de profundidade × 2,70 m de largura!)
      addBox(g, -1.35, baseY + FLOOR_H * 0.5 - 0.14, 0.15, 2.70, 0.14, 0.98, MAT.stair, false, true);

      // 2º Lance (lado -X, largura 1,10 m: X = -1.35..-0.25, subindo de Z=1.13 até Z=2.42)
      for (let i = 0; i < stepsPerFlight; i++) {
        const zStart = zLand + i * stepD;
        addBox(g, -1.35, baseY + FLOOR_H * 0.5 + i * stepH, zStart, 1.10, stepH, stepD + 0.01, MAT.stair, false, true);
      }

      // Guarda-corpos laterais do poço central (0,50 m de largura: X = -0.25 e X = +0.25)
      addBox(g, 0.22, baseY, zLand, 0.04, FLOOR_H, 0.05, MAT.handrail, false, false);
      addBox(g, -0.26, baseY, zLand, 0.04, FLOOR_H, 0.05, MAT.handrail, false, false);
      addBox(g, -0.25, baseY + FLOOR_H * 0.5, zLand, 0.50, 0.92, 0.04, MAT.handrail, false, false);
    }

    parent.add(g);
  }

  // Helper de carro simples na garagem
  function addGarageCar(parent, cx, baseY, cz, bodyMat) {
    const car = new THREE.Group();
    car.position.set(toX(cx), baseY + 0.02, toZ(cz));
    const lower = new THREE.Mesh(new THREE.BoxGeometry(3.95, 0.54, 1.72), bodyMat);
    lower.position.y = 0.48;
    lower.castShadow = true;
    car.add(lower);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.50, 1.48), bodyMat);
    cabin.position.set(0.15, 0.96, 0);
    cabin.castShadow = true;
    car.add(cabin);
    for (const [wx, wz] of [[-1.2, 0.82], [1.2, 0.82], [-1.2, -0.82], [1.2, -0.82]]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.20, 12), MAT.tire);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.28, wz);
      car.add(wheel);
    }
    parent.add(car);
  }

  // Criar um grupo para cada pavimento
  const floorGroups = BUILDING_FLOORS.map((f) => {
    const g = new THREE.Group();
    g.name = `floor-${f.id}`;
    root.add(g);
    return g;
  });

  // =====================================================================
  // PAVIMENTO 0 (y = 0.00): Térreo Inferior — Apto 32 (viewer3d.js) + Hall/Escada + Base Encosta
  // =====================================================================
  {
    const g = floorGroups[0];
    // Hall/Escada central ao lado do Apto 32 (o Apto 32 em si já é renderizado pelo viewer3d.js!)
    buildStairCoreLevel(g, 0, true, true);
    // Área fechada / contenção do lado Nascente sob o Depósito + talude da colina (X = -13.425..-1.35)
    addBox(g, -13.425, -SLAB_T, 0.0, 12.075, FLOOR_H, 8.80, MAT.facadeWhite, true, true);
    addEndFacadeLevel(g, 0, -1, 'solid');
    // Embocadura / pilar de contenção sob o terreno da colina (recuado 8 cm para evitar z-fighting com a parede externa)
    addBox(g, -13.34, -SLAB_T, 0.08, 4.10, FLOOR_H - 0.04, 8.64, MAT.soilCut, false, true);

    // === REVESTIMENTO EXTERNO DO TÉRREO (APTO 32) SEGUINDO O PADRÃO BRANCO + 3 FAIXAS MARRONS DO PRÉDIO ===
    // Reveste apenas a face externa (sem alterar a pintura interna do Apto 32), recortando exatamente todas as janelas!
    {
      const y0 = -SLAB_T;
      const fullH = CEIL_H + SLAB_T;

      // 1. Fachada Leste (X = 13.425, Z = 2.25..8.80): padrão idêntico aos demais andares (janelas encaixadas nos vãos 1 e 3)
      addEndFacadeLevel(g, 0, 1, 'apt');

      // 2. Fachada Norte do Apto 32 (Suíte Z = 2.25 e Living Z = 0.00 recortando w-living X = 3.35..4.55)
      addBox(g, 9.025, y0, 2.22, 4.42, fullH, 0.03, MAT.facadeWhite, false, true);
      // Revestimento externo da mureta da Varanda do Apto 32 (mesma cerâmica bege de fachada das outras varandas!)
      addBox(g, 7.075, y0, -0.03, 2.13, 0.46 - y0, 0.03, MAT.balconyFacadeTile, false, true);
      addBox(g, 9.175, y0, -0.03, 0.03, 0.46 - y0, 2.28, MAT.balconyFacadeTile, false, true);
      addBox(g, 1.35, y0, -0.03, 2.00, fullH, 0.03, MAT.facadeWhite, false, true);
      addBox(g, 3.35, y0, -0.03, 1.20, 1.00 - y0, 0.03, MAT.facadeWhite, false, true);
      addBox(g, 3.35, 2.20, -0.03, 1.20, CEIL_H - 2.20, 0.03, MAT.facadeWhite, false, true);
      addBox(g, 4.55, y0, -0.03, 2.525, fullH, 0.03, MAT.facadeWhite, false, true);

      // 3. Fachada Sul do Apto 32 (Z = 8.80, recortando janelas Q. Serviço, Quarto 3 e Quarto 2)
      const addSouthSpan = (x0, x1, sill = null, topY = null) => {
        if (sill === null) {
          addBox(g, x0, y0, 8.80, x1 - x0, fullH, 0.03, MAT.facadeWhite, false, true);
        } else {
          addBox(g, x0, y0, 8.80, x1 - x0, sill - y0, 0.03, MAT.facadeWhite, false, true);
          addBox(g, x0, topY, 8.80, x1 - x0, CEIL_H - topY, 0.03, MAT.facadeWhite, false, true);
        }
      };
      addSouthSpan(0.00, 1.125);
      addSouthSpan(2.575, 3.075);
      addSouthSpan(3.075, 4.075, 1.35, 2.20); // w-q-emp
      addSouthSpan(4.075, 5.575);
      addSouthSpan(5.575, 7.175, 1.00, 2.20); // w-quarto-3
      addSouthSpan(7.175, 9.125);
      addSouthSpan(9.125, 10.725, 1.00, 2.20); // w-quarto-2
      addSouthSpan(10.725, 13.45);
    }
  }

  // =====================================================================
  // PAVIMENTO 1 (y = 2.85): 2º Subsolo — Apto 22 (Poente) + Depósito (Nascente)
  // =====================================================================
  {
    const g = floorGroups[1];
    const y = FLOOR_H * 1;
    buildApartmentShell(g, y, 1, 'wood', true); // Apto 22 (mantém o jardim/floreira original da planta dos anos 80 na varanda!)
    buildStairCoreLevel(g, y, true, true);

    // Lado Nascente: Depósito (X = -13.425..0, deixando o poço da escada X=-1.35..0, Z=0..3.35 livre!)
    addBox(g, -13.425, y - SLAB_T, 0.0, 12.075, SLAB_T, 8.80, MAT.slab, true, true);
    addBox(g, -1.35, y - SLAB_T, 3.35, 1.35, SLAB_T, 5.45, MAT.slab, true, true);
    addBox(g, -13.425, y + 0.01, 0.15, 11.90, 0.02, 8.50, MAT.floorGarage, false, true);
    // Paredes externas do Depósito (Norte, Sul e fechamento contra a encosta em Oeste)
    addBox(g, -13.425, y, 0.0, 12.075, CEIL_H, 0.18, MAT.facadeWhite, true, true);
    addBox(g, -13.425, y, 8.62, 13.425, CEIL_H, 0.18, MAT.facadeWhite, true, true);
    addBox(g, -13.425, y, 0.18, 0.20, CEIL_H, 8.44, MAT.facadeWhite, true, true);
    // Prateleiras de depósito internas
    for (const sz of [1.2, 4.2, 7.2]) {
      addBox(g, -7.8, y, sz, 2.4, 2.0, 0.55, MAT.woodWarm, true, true);
    }
    // Bloco diagonal de contenção da encosta no canto Oeste do Depósito (como no corte desenhado)
    addBox(g, -13.30, y, 0.20, 3.2, CEIL_H, 8.40, MAT.soilCut, false, true);
  }

  // =====================================================================
  // PAVIMENTO 2 (y = 5.70): 1º Subsolo — Apto 12 (Poente) + Garagem & Rampa (Nascente)
  // =====================================================================
  {
    const g = floorGroups[2];
    const y = FLOOR_H * 2;
    buildApartmentShell(g, y, 1, 'fume'); // Apto 12 (varanda fechada com vidro fumê!)
    buildStairCoreLevel(g, y, true, true);

    // Garagem (Nascente: X = -13.425..0, deixando o poço da escada livre!)
    addBox(g, -13.425, y - SLAB_T, 0.0, 12.075, SLAB_T, 8.80, MAT.slab, true, true);
    addBox(g, -1.35, y - SLAB_T, 3.35, 1.35, SLAB_T, 5.45, MAT.slab, true, true);
    addBox(g, -13.425, y + 0.01, 0.15, 11.90, 0.02, 8.50, MAT.floorGarage, false, true);
    // Pilares estruturais da garagem
    for (const px of [-13.2, -9.2, -5.2, -1.5]) {
      for (const pz of [0.20, 4.40, 8.45]) {
        addBox(g, px, y, pz, 0.30, CEIL_H, 0.30, MAT.facadeWhite, true, true);
      }
    }
    // Paredes parciais + muretas de ventilação da garagem (Norte e Sul)
    addBox(g, -13.425, y, 0.0, 12.075, 1.05, 0.16, MAT.facadeWhite, true, true);
    addBox(g, -13.425, y, 8.64, 13.425, 1.05, 0.16, MAT.facadeWhite, true, true);

    // Faixas amarelas de vagas + 3 carros estacionados na garagem
    for (const vz of [2.85, 5.75]) {
      addBox(g, -11.5, y + 0.03, vz, 4.6, 0.01, 0.08, MAT.parkingLine, false, false);
      addBox(g, -6.2, y + 0.03, vz, 4.4, 0.01, 0.08, MAT.parkingLine, false, false);
    }
    addGarageCar(g, -9.2, y, 1.45, MAT.carWhite);
    addGarageCar(g, -9.2, y, 7.15, MAT.carDark);
    addGarageCar(g, -4.1, y, 7.15, MAT.carRed);

    // Rampa de veículos descendo da R. Monsenhor Gaspar Sadoc (X = -18.5, y = 8.55) até a Garagem (X = -13.425, y = 5.70)
    {
      const rx1 = -18.5;
      const rx2 = -13.425;
      const rampLen = Math.hypot(rx2 - rx1, FLOOR_H);
      const rampAng = Math.atan2(FLOOR_H, rx2 - rx1);
      const rampMesh = new THREE.Mesh(new THREE.BoxGeometry(rampLen, 0.22, 3.60), MAT.floorGarage);
      rampMesh.position.set(toX((rx1 + rx2) / 2), y + FLOOR_H / 2 - 0.11, toZ(6.70));
      rampMesh.rotation.z = -rampAng;
      rampMesh.castShadow = true;
      rampMesh.receiveShadow = true;
      g.add(rampMesh);

      // Mureta lateral da rampa
      for (const rz of [4.85, 8.55]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(rampLen, 0.85, 0.14), MAT.facadeWhite);
        rail.position.set(toX((rx1 + rx2) / 2), y + FLOOR_H / 2 + 0.35, toZ(rz));
        rail.rotation.z = -rampAng;
        rail.castShadow = true;
        g.add(rail);
      }
    }
  }

  // =====================================================================
  // PAVIMENTO 3 (y = 8.55): Nível da Rua de Cima — Salão de Festas + Playground + Portaria
  // =====================================================================
  {
    const g = floorGroups[3];
    const y = UPPER_STREET_Y; // 8.55 m
    // Laje do pavimento intermediário seguindo exatamente o recorte das varandas E deixando o poço da escada (X=-1.35..1.35, Z=0..2.42) aberto!
    addBox(g, -9.175, y - SLAB_T, 0.0, 7.825, SLAB_T, 8.80, MAT.slab, true, true);
    addBox(g, 1.35, y - SLAB_T, 0.0, 7.825, SLAB_T, 8.80, MAT.slab, true, true);
    addBox(g, -1.35, y - SLAB_T, 2.42, 2.70, SLAB_T, 6.38, MAT.slab, true, true);
    addBox(g, 9.175, y - SLAB_T, 2.25, 4.25, SLAB_T, 6.55, MAT.slab, true, true);
    addBox(g, -13.425, y - SLAB_T, 2.25, 4.25, SLAB_T, 6.55, MAT.slab, true, true);

    // Piso do Salão de Festas (lado Poente, alinhado com as varandas em X = 9.175)
    addBox(g, 1.35, y + 0.01, 0.15, 7.75, 0.02, 8.50, MAT.floorSalao, false, true);
    addBox(g, 9.10, y + 0.01, 2.30, 4.20, 0.02, 6.35, MAT.floorSalao, false, true);
    // Piso do Playground / Portaria (lado Nascente, também respeitando o recorte em X = -9.175)
    addBox(g, -9.10, y + 0.01, 0.15, 7.75, 0.02, 8.50, MAT.floorPlay, false, true);
    addBox(g, -13.30, y + 0.01, 2.30, 4.20, 0.02, 6.35, MAT.floorPlay, false, true);

    buildStairCoreLevel(g, y, true, false);

    // Pilares perimetrais do Pilotis (respeitando o recorte das varandas nas extremidades)
    for (const px of [-9.15, -5.15, -1.50, 1.35, 5.20, 8.95]) {
      for (const pz of [0.15, 4.35, 8.50]) {
        addBox(g, px, y, pz, 0.28, CEIL_H, 0.28, MAT.facadeWhite, true, true);
      }
    }
    for (const px of [-13.25, 13.15]) {
      for (const pz of [2.25, 4.35, 8.50]) {
        addBox(g, px, y, pz, 0.28, CEIL_H, 0.28, MAT.facadeWhite, true, true);
      }
    }

    // === SALÃO DE FESTAS (Poente: alinhado com o tamanho das varandas em X = 9.175, aberto com balaustrada amadeirada antiga!) ===
    // Face Norte alinhada com a varanda (X = 1.60..9.10) + recorte da varanda + face sob a suíte + face Sul
    addWoodBalustrade(g, y, 1.60, 0.08, 9.10, 0.08);
    addWoodBalustrade(g, y, 9.08, 0.08, 9.08, 2.28);
    addWoodBalustrade(g, y, 9.10, 2.28, 13.28, 2.28);
    addWoodBalustrade(g, y, 1.60, 8.64, 13.28, 8.64);
    // Jardim / Floreira na área da varanda do Salão de Festas (igual ao Apto 22!)
    addBalconyPlanter(g, y, 1);
    // Fechamento da parede Leste (sob os 3 arcos da suíte) com 2 vãos abertos com balaustrada amadeirada (alinhados aos vãos 1 e 3!)
    addBox(g, 13.28, y, 2.25, 0.14, CEIL_H, 0.85, MAT.facadeWhite, true, true);
    addWoodBalustrade(g, y, 13.30, 3.10, 13.30, 4.90);
    addBox(g, 13.28, y, 4.90, 0.14, CEIL_H, 1.65, MAT.facadeWhite, true, true);
    addWoodBalustrade(g, y, 13.30, 6.55, 13.30, 7.35);
    addBox(g, 13.28, y, 7.35, 0.14, CEIL_H, 1.45, MAT.facadeWhite, true, true);
    // Verga superior emoldurando os vãos do Salão de Festas
    addBox(g, 13.28, y + CEIL_H - 0.38, 2.25, 0.14, 0.38, 6.55, MAT.facadeWhite, true, true);

    // Bancada / bar do salão de festas + 3 mesas redondas
    addBox(g, 2.40, y, 6.90, 3.60, 0.98, 0.65, MAT.woodWarm, true, true);
    for (const [mx, mz] of [[5.8, 3.2], [8.1, 3.8], [8.2, 6.2]]) {
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.05, 18), MAT.facadeWhite);
      top.position.set(toX(mx), y + 0.76, toZ(mz));
      top.castShadow = true;
      g.add(top);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.18, 0.74, 12), MAT.frame);
      leg.position.set(toX(mx), y + 0.37, toZ(mz));
      g.add(leg);
    }

    // === PLAYGROUND + PORTARIA (Nascente: respeitando o recorte em X = -9.175) ===
    // Guarda-corpo metálico branco nas laterais abertas do playground
    addBox(g, -9.175, y, 0.06, 7.675, 1.05, 0.08, MAT.whiteMetal, false, true);
    addBox(g, -9.175, y, 0.06, 0.08, 1.05, 2.25, MAT.whiteMetal, false, true);
    addBox(g, -13.30, y, 2.25, 4.18, 1.05, 0.08, MAT.whiteMetal, false, true);
    addBox(g, -13.30, y, 8.66, 11.80, 1.05, 0.08, MAT.whiteMetal, false, true);
    // Hall envidraçado da Portaria na entrada Nascente (X = -13.35..-10.4, Z = 2.6..5.8)
    addBox(g, -13.35, y, 2.60, 0.08, CEIL_H, 3.20, MAT.glass, false, false);
    addBox(g, -12.60, y, 5.20, 1.80, 1.02, 0.55, MAT.woodWarm, true, true); // balcão portaria
    // Bancos + brinquedo estilizado no Playground
    addBox(g, -7.80, y, 1.25, 2.20, 0.45, 0.52, MAT.woodWarm, true, true);
    addBox(g, -7.80, y, 7.15, 2.20, 0.45, 0.52, MAT.woodWarm, true, true);
    addBox(g, -5.20, y, 4.10, 1.20, 1.35, 1.20, MAT.playAccent, true, true);
    addBox(g, -5.35, y + 1.35, 3.95, 1.50, 0.14, 1.50, MAT.greenAccent, true, true);

    // === PASSARELA DE PEDESTRES (nível da R. Mons. Gaspar Sadoc -> Portaria, passando sobre a rampa da garagem!) ===
    addBox(g, -18.55, y - 0.18, 2.30, 5.20, 0.18, 2.50, MAT.slabTop, true, true);
    // Guarda-corpo branco na passarela
    addBox(g, -18.50, y, 2.32, 5.10, 1.02, 0.07, MAT.whiteMetal, false, true);
    addBox(g, -18.50, y, 4.72, 5.10, 1.02, 0.07, MAT.whiteMetal, false, true);

    // Faixas verticais padronizadas na fachada de ponta (Poente: vãos vazados do Salão; Nascente: contínuo)
    addEndFacadeLevel(g, y, 1, 'salao');
    addEndFacadeLevel(g, y, -1, 'solid');
  }

  // =====================================================================
  // PAVIMENTOS 4, 5, 6 (1º, 2º, 3º Andares): Aptos 101/102, 201/202, 301/302
  // =====================================================================
  for (let i = 4; i <= 6; i++) {
    const g = floorGroups[i];
    const y = FLOOR_H * i;
    buildApartmentShell(g, y, 1, i === 4 ? 'clear' : 'wood', i >= 5);  // Final 02 (102 com vidro transparente; 202 e 302 padrão madeira + jardim original!)
    buildApartmentShell(g, y, -1, 'wood'); // Final 01 espelhado (101, 201, 301)
    buildStairCoreLevel(g, y, i < 6, true);
  }

  // =====================================================================
  // PAVIMENTO 7 (y = 19.95): Cobertura + Platibanda + 3 Arcos + Reservatório Superior
  // =====================================================================
  {
    const g = floorGroups[7];
    const y = FLOOR_H * 7;

    // Laje de cobertura completa (recuada 10 cm nas pontas Leste/Oeste para não cruzar os 3 arcos marrons!)
    addBox(g, -9.175, y - SLAB_T, 0.0, 18.35, SLAB_T, 8.80, MAT.roofWaterproof, true, true);
    addBox(g, 9.175, y - SLAB_T, 2.25, 4.15, SLAB_T, 6.55, MAT.roofWaterproof, true, true);
    addBox(g, -13.325, y - SLAB_T, 2.25, 4.15, SLAB_T, 6.55, MAT.roofWaterproof, true, true);

    // Platibanda branca perimetral (altura 1.15 m)
    const ph = 1.15;
    addBox(g, -9.175, y, 0.0, 18.35, ph, 0.18, MAT.facadeWhite, true, true);
    addBox(g, -13.425, y, 8.62, 26.85, ph, 0.18, MAT.facadeWhite, true, true);
    addBox(g, 9.175, y, 2.25, 4.25, ph, 0.18, MAT.facadeWhite, true, true);
    addBox(g, -13.425, y, 2.25, 4.25, ph, 0.18, MAT.facadeWhite, true, true);
    // Fechamento interno da platibanda nas pontas (recuado atrás do fundo marrom dos arcos para não sobrepor!)
    addBox(g, 13.20, y, 2.25, 0.14, ph + 0.55, 6.55, MAT.facadeWhite, true, true);
    addBox(g, -13.34, y, 2.25, 0.14, ph + 0.55, 6.55, MAT.facadeWhite, true, true);

    // Coroamento icônico dos 3 arcos verticais nas fachadas Nascente e Poente (Ed. João Paulo I)
    // Todos os 3 arcos atingem o mesmo topo nivelado (igual à foto real!), com larguras exatas (1,80 m · 1,14 m · 0,80 m)!
    const crownH = 1.70;
    const archPeakY = 1.15;
    const crownShape = new THREE.Shape();
    crownShape.moveTo(2.25, -SLAB_T);
    for (const bay of FACADE_BAYS) {
      const r = (bay.z1 - bay.z0) / 2;
      const cz = (bay.z0 + bay.z1) / 2;
      const springY = archPeakY - r;
      crownShape.lineTo(bay.z0, -SLAB_T);
      crownShape.lineTo(bay.z0, springY);
      crownShape.absarc(cz, springY, r, Math.PI, 0, true);
      crownShape.lineTo(bay.z1, -SLAB_T);
    }
    crownShape.lineTo(8.80, -SLAB_T);
    crownShape.lineTo(8.80, crownH);
    crownShape.lineTo(2.25, crownH);
    crownShape.closePath();

    const crownGeo = new THREE.ExtrudeGeometry(crownShape, { depth: 0.14, bevelEnabled: false, curveSegments: 24 });
    crownGeo.rotateY(-Math.PI / 2);

    for (const side of [1, -1]) {
      const isEast = side === 1;
      // Fundo marrom alinhado exatamente às faixas marrons de baixo (sem nenhuma linha cinza de laje!)
      const backX = isEast ? 13.425 : -13.475;
      addBox(g, backX, y - SLAB_T - 0.01, 2.35, 0.045, crownH - 0.10, 6.35, MAT.facadeBrown, false, true);

      // Moldura branca frontal recortada com os 3 arcos perfeitos
      const crownMesh = new THREE.Mesh(crownGeo, MAT.facadeWhite);
      crownMesh.position.set(toX(isEast ? 13.61 : -13.475), y, toZ(0));
      crownMesh.castShadow = true;
      crownMesh.receiveShadow = true;
      g.add(crownMesh);
    }

    // Reservatório superior / Caixa d'água sobre o hall central (PROJ RESERV SUPER na planta!)
    addBox(g, -1.65, y, 0.15, 3.30, 2.75, 3.35, MAT.facadeWhite, true, true);
    addBox(g, -1.78, y + 2.75, 0.02, 3.56, 0.18, 3.60, MAT.slabTop, true, true);
  }

  // Controle de visibilidade por camada:
  // maxFloor = -1 => apenas Apto 32 isolado (oculta todas as camadas do building3d)
  // maxFloor = 0..7 => exibe camadas de 0 até maxFloor (ou respeitando mask individual)
  let layerVisible = BUILDING_FLOORS.map(() => false); // inicia no modo "Somente Apto 32 (Atual)"

  function applyVisibility() {
    floorGroups.forEach((g, idx) => {
      g.visible = !!layerVisible[idx];
    });
  }

  function setMaxFloor(maxIdx) {
    layerVisible = BUILDING_FLOORS.map((_, idx) => idx <= maxIdx);
    applyVisibility();
    return [...layerVisible];
  }

  function setFloorVisible(idx, visible) {
    if (idx < 0 || idx >= layerVisible.length) return [...layerVisible];
    layerVisible[idx] = !!visible;
    applyVisibility();
    return [...layerVisible];
  }

  function getLayerState() {
    return [...layerVisible];
  }

  function isFullBuildingActive() {
    return layerVisible.some(Boolean);
  }

  applyVisibility();

  // === FÍSICA DE ESCADA EM U (PERCORRE OS 7 PAVIMENTOS DO TÉRREO 32 ATÉ O 3º ANDAR 301/302) ===
  // Retorna { targetY, floorIndex, onStairs } para a posição em planta (mx, mz) e altura atual currentY
  function sampleStairPhysics(mx, mz, currentY) {
    const maxWalkableFloor = 6; // 3º Andar (y = 17.10)
    const inStairCore = mx >= -1.36 && mx <= 1.36 && mz >= 0.16 && mz <= 3.35;
    if (!inStairCore) {
      // Fora da caixa da escada: mantém o andar inteiro mais próximo (0..6)
      const fIdx = Math.max(0, Math.min(maxWalkableFloor, Math.round(currentY / FLOOR_H)));
      return { targetY: fIdx * FLOOR_H, floorIndex: fIdx, onStairs: false };
    }

    // No Hall / Patamar do andar (Z = 2.42..3.35): trava suavemente no andar mais próximo
    if (mz >= 2.42) {
      const fIdx = Math.max(0, Math.min(maxWalkableFloor, Math.round(currentY / FLOOR_H)));
      return { targetY: fIdx * FLOOR_H, floorIndex: fIdx, onStairs: false };
    }

    // Dentro do poço da escada (Z = 0.16..2.42):
    // Determina qual lance (andar base k entre 0 e 5) tem a superfície mais próxima da altura atual currentY
    // evitando saltos entre andares!
    let bestY = currentY;
    let bestDist = Infinity;

    for (let k = 0; k < maxWalkableFloor; k++) {
      const base = k * FLOOR_H;
      let surfY = null;

      if (mz <= 1.13) {
        // Patamar intermediário amplo (meio andar k + 0.5, profundidade ~1,00 m)
        surfY = base + FLOOR_H * 0.5;
      } else if (mx >= 0.0) {
        // 1º Lance (lado +X, largura 1,10 m): sobe indo para Norte (Z: 2.42 -> 1.13)
        const u = Math.max(0, Math.min(1, (2.42 - mz) / (2.42 - 1.13)));
        surfY = base + u * (FLOOR_H * 0.5);
      } else {
        // 2º Lance (lado -X, largura 1,10 m): sobe indo para Sul (Z: 1.13 -> 2.42) até o andar k+1
        const u = Math.max(0, Math.min(1, (mz - 1.13) / (2.42 - 1.13)));
        surfY = base + (0.5 + u * 0.5) * FLOOR_H;
      }

      const d = Math.abs(surfY - currentY);
      // Limite de degrau/transição (~1.05 m) garante que o player siga continuamente o lance atual
      if (d < bestDist && d < 1.15) {
        bestDist = d;
        bestY = surfY;
      }
    }

    const fIdx = Math.max(0, Math.min(maxWalkableFloor, Math.round(bestY / FLOOR_H)));
    return { targetY: bestY, floorIndex: fIdx, onStairs: true };
  }

  return {
    root,
    floorGroups,
    setMaxFloor,
    setFloorVisible,
    getLayerState,
    isFullBuildingActive,
    sampleStairPhysics,
  };
}
