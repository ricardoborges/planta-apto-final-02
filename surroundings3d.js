import * as THREE from 'three';

/**
 * Entorno arquitetônico 3D em escala real (1:1 em metros)
 * Baseado no print do Google Maps (Rua Monsenhor Gaspar Sadoc, 525 — Costa Azul, Salvador)
 * e nas fotos reais da varanda e janelas do apartamento térreo (Final 02).
 *
 * Orientação em relação à planta (X: 0..13.425, Y: 0..8.80):
 * - Oeste  (-X, X < 0):     Continuação do prédio (Final 01 + blocos frontais) até a Rua Monsenhor Gaspar Sadoc + Ed. Puerto Madryn
 * - Norte  (-Z, Y < 0):     Frente da Sala/Varanda -> pedra portuguesa + muro com arandelas + Edifício Vista Alegre (prédio alto com sacadas)
 * - Leste  (+X, X > 13.4):  Fundos do lote com jardim arborizado tropical (palmeiras, árvore florida da varanda e vegetação densa)
 * - Sul    (+Z, Y > 8.8):   Janela do Escritório/Quartos -> recuo arborizado + casa/galpão vizinho de telhado cerâmico terracota (A Paulistana)
 */

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// === TEXTURAS PROCEDURAIS DO ENTORNO ===
function makeCobbleTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  // Base terrosa/areia com tufinhos sutis de grama entre as pedras (como em assets/varanda/IMG_000057113)
  ctx.fillStyle = '#8b8a7d';
  ctx.fillRect(0, 0, 512, 512);
  const rand = seededRand(8812);
  const rows = 14;
  const cols = 10;
  const rh = 512 / rows;
  const cw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let k = -1; k <= cols; k++) {
      const x = k * cw + offset + (rand() - 0.5) * 4;
      const y = r * rh + (rand() - 0.5) * 3;
      const tone = 162 + Math.floor(rand() * 38);
      const warm = Math.floor(rand() * 10);
      ctx.fillStyle = `rgb(${tone + warm}, ${tone + Math.floor(warm * 0.6)}, ${tone - 6})`;
      ctx.beginPath();
      ctx.roundRect(x + 3, y + 3, cw - 6, rh - 6, 5);
      ctx.fill();
    }
  }
  // Tufos discretos de grama nascendo nas juntas (fiel à foto da varanda!)
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = rand() > 0.4 ? 'rgba(84, 118, 66, 0.55)' : 'rgba(62, 92, 48, 0.55)';
    ctx.beginPath();
    ctx.arc(rand() * 512, rand() * 512, 2 + rand() * 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTerracottaRoofTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#a86446';
  ctx.fillRect(0, 0, 512, 512);
  const rand = seededRand(3109);
  const cols = 16;
  const rows = 20;
  const cw = 512 / cols;
  const rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      const v = Math.floor((rand() - 0.5) * 26);
      ctx.fillStyle = `rgb(${168 + v}, ${100 + Math.floor(v * 0.65)}, ${70 + Math.floor(v * 0.5)})`;
      ctx.fillRect(k * cw + 1, r * rh + 1, cw - 2, rh - 2);
      // Sombra da canaleta da telha colonial
      ctx.fillStyle = 'rgba(58, 28, 16, 0.24)';
      ctx.fillRect(k * cw, r * rh, 3, rh);
      ctx.fillRect(k * cw, r * rh + rh - 2, cw, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeAsphaltTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#474c52';
  ctx.fillRect(0, 0, 512, 512);
  const rand = seededRand(5051);
  for (let i = 0; i < 6500; i++) {
    const v = 56 + Math.floor(rand() * 34);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctx.fillRect(rand() * 512, rand() * 512, 2, 2);
  }
  // Faixa tracejada central amarela/branca discreta
  ctx.fillStyle = 'rgba(235, 224, 178, 0.72)';
  for (let y = 20; y < 512; y += 96) {
    ctx.fillRect(250, y, 12, 50);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 7);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFacadeWindowsTexture(seed = 101, litRatio = 0.0, cols = 6, rows = 5) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rand = seededRand(seed);

  ctx.fillStyle = '#dedad2';
  ctx.fillRect(0, 0, 512, 512);

  // Frisos horizontais de laje/pavimento
  const rh = 512 / rows;
  const cw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    ctx.fillStyle = 'rgba(110, 114, 120, 0.22)';
    ctx.fillRect(0, r * rh, 512, 6);
    for (let k = 0; k < cols; k++) {
      const wx = k * cw + cw * 0.18;
      const wy = r * rh + rh * 0.24;
      const ww = cw * 0.64;
      const wh = rh * 0.54;
      const isLit = rand() < litRatio;
      // Moldura
      ctx.fillStyle = '#c8c4bc';
      ctx.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);
      // Vidro
      if (isLit) {
        const g = ctx.createLinearGradient(wx, wy, wx, wy + wh);
        g.addColorStop(0, '#ffe6a8');
        g.addColorStop(1, '#f3c16e');
        ctx.fillStyle = g;
      } else {
        const g = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
        g.addColorStop(0, '#7c90a3');
        g.addColorStop(0.5, '#5f7386');
        g.addColorStop(1, '#8fa3b5');
        ctx.fillStyle = g;
      }
      ctx.fillRect(wx, wy, ww, wh);
      // Divisória central esquadria
      ctx.fillStyle = '#d4d8dc';
      ctx.fillRect(wx + ww * 0.48, wy, 3, wh);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// === CONSTRUTOR PRINCIPAL DO ENTORNO ===
export function buildSurroundings3D({ scene, toX, toZ }) {
  const group = new THREE.Group();
  group.name = 'surroundings-group';
  scene.add(group);

  const GROUND_Y = -0.55;

  const cobbleTex = makeCobbleTexture();
  const roofTex = makeTerracottaRoofTexture();
  const asphaltTex = makeAsphaltTexture();

  // Texturas dia/noite para fachadas vizinhas
  const texVistaDay = makeFacadeWindowsTexture(401, 0.0, 6, 5);
  const texVistaNight = makeFacadeWindowsTexture(401, 0.42, 6, 5);
  const texNeighborDay = makeFacadeWindowsTexture(709, 0.0, 5, 4);
  const texNeighborNight = makeFacadeWindowsTexture(709, 0.36, 5, 4);

  const MAT = {
    groundBase: new THREE.MeshStandardMaterial({ color: '#b4bcb0', roughness: 0.96 }),
    grassLawn: new THREE.MeshStandardMaterial({ color: '#7fa16d', roughness: 0.94 }),
    cobble: new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.92 }),
    concrete: new THREE.MeshStandardMaterial({ color: '#cbc9c3', roughness: 0.90 }),
    sidewalk: new THREE.MeshStandardMaterial({ color: '#d9d6ce', roughness: 0.88 }),
    curb: new THREE.MeshStandardMaterial({ color: '#bab8b0', roughness: 0.90 }),
    asphalt: new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.88 }),
    boundaryWall: new THREE.MeshStandardMaterial({ color: '#e6e2da', roughness: 0.86 }),
    wallCap: new THREE.MeshStandardMaterial({ color: '#cfc9be', roughness: 0.84 }),
    ourBuilding: new THREE.MeshStandardMaterial({ color: '#ece9e2', roughness: 0.84 }),
    ourBuildingTrim: new THREE.MeshStandardMaterial({ color: '#d7d2c8', roughness: 0.82 }),
    terracottaRoof: new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.84 }),
    neighborWall: new THREE.MeshStandardMaterial({ color: '#e2dcd2', roughness: 0.86 }),
    vistaFacade: new THREE.MeshStandardMaterial({ map: texVistaDay, roughness: 0.80 }),
    puertoFacade: new THREE.MeshStandardMaterial({ map: texNeighborDay, roughness: 0.82 }),
    balconyRail: new THREE.MeshStandardMaterial({ color: '#555d66', roughness: 0.45, metalness: 0.65 }),
    metalPole: new THREE.MeshStandardMaterial({ color: '#464d54', roughness: 0.40, metalness: 0.72 }),
    lampBulb: new THREE.MeshStandardMaterial({ color: '#fff3d4', emissive: '#ffcf78', emissiveIntensity: 0.15, roughness: 0.3 }),
    trunk: new THREE.MeshStandardMaterial({ color: '#6b5340', roughness: 0.94 }),
    palmTrunk: new THREE.MeshStandardMaterial({ color: '#7e6955', roughness: 0.92 }),
    foliageDeep: new THREE.MeshStandardMaterial({ color: '#3b6639', roughness: 0.88 }),
    foliageMid: new THREE.MeshStandardMaterial({ color: '#4e7e46', roughness: 0.86 }),
    foliageLight: new THREE.MeshStandardMaterial({ color: '#689957', roughness: 0.84 }),
    blossom: new THREE.MeshStandardMaterial({ color: '#f7f4ec', roughness: 0.78 }),
    carBlue: new THREE.MeshStandardMaterial({ color: '#4a6580', roughness: 0.32, metalness: 0.55 }),
    carSilver: new THREE.MeshStandardMaterial({ color: '#c4cad0', roughness: 0.28, metalness: 0.65 }),
    carGlass: new THREE.MeshStandardMaterial({ color: '#263440', roughness: 0.12, metalness: 0.3 }),
    tire: new THREE.MeshStandardMaterial({ color: '#1e2022', roughness: 0.88 }),
  };

  function box(x, yBottom, z, w, h, d, mat, cast = true, receive = true, targetParent = group) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(toX(x + w / 2), yBottom + h / 2, toZ(z + d / 2));
    m.castShadow = cast;
    m.receiveShadow = receive;
    targetParent.add(m);
    return m;
  }

  // Subgrupos direcionais de prédios vizinhos para recorte inteligente (ArchViz cutaway) no modo Maquete:
  // quando a câmera órbita fica do lado de um prédio vizinho, ele baixa suavemente para nunca tampar o apartamento!
  function makeCutawayGroup() {
    const g = new THREE.Group();
    g.position.y = GROUND_Y; // pivô exatamente no nível do terreno para encolher rente ao chão
    group.add(g);
    return g;
  }
  const westWingCutaway = makeCutawayGroup();
  const northNeighborCutaway = makeCutawayGroup();
  const southNeighborCutaway = makeCutawayGroup();

  // === 1. TERRENO EM COLINA: RUA DE CIMA (+8,55 m) E RUA DE BAIXO (-5,60 m, ~2 ANDARES ABAIXO DO APTO 32) ===
  const LOWER_STREET_Y = GROUND_Y - 5.60; // ~2 andares abaixo do Apto 32 (R. Prof. Lourival Pimenta Bastos)
  const UPPER_STREET_Y = 8.55;            // nível da Portaria / Playground / R. Monsenhor Gaspar Sadoc

  // Plano base inferior (nível da Rua Prof. Lourival Pimenta Bastos)
  const basePlane = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), MAT.groundBase);
  basePlane.rotation.x = -Math.PI / 2;
  basePlane.position.y = LOWER_STREET_Y - 0.04;
  basePlane.receiveShadow = true;
  group.add(basePlane);

  // Plataforma intermediária do lote no nível do Apto 32 (GROUND_Y) sustentada pelo muro de arrimo em X = 16.25
  box(-18.5, LOWER_STREET_Y, -55.0, 34.8, GROUND_Y - LOWER_STREET_Y, 51.0, MAT.groundBase, false, true); // faixa Norte
  box(-18.5, LOWER_STREET_Y, -4.0, 26.95, GROUND_Y - LOWER_STREET_Y, 68.0, MAT.groundBase, false, true); // sob o prédio até X=8.45
  box(8.45, LOWER_STREET_Y, -0.35, 7.85, GROUND_Y - LOWER_STREET_Y, 64.35, MAT.groundBase, false, true); // sob Varanda/Suíte/Sul até muro de arrimo

  // Muro de arrimo alto de concreto (~5,60 m = ~2 andares) na fachada da Rua de Baixo (R. Prof. Lourival Pimenta Bastos)
  box(16.20, LOWER_STREET_Y, -18.0, 0.28, GROUND_Y - LOWER_STREET_Y + 0.35, 14.15, MAT.concrete, true, true); // trecho Norte do arrimo
  box(16.20, LOWER_STREET_Y, -0.40, 0.28, GROUND_Y - LOWER_STREET_Y + 0.35, 22.0, MAT.concrete, true, true);  // trecho principal sob o Apto 32 e jardim
  // Gradil metálico branco no topo do muro de arrimo (como no print do Street View da R. Prof. Lourival Pimenta Bastos!)
  const whiteFenceMat = new THREE.MeshStandardMaterial({ color: '#f3f4f6', roughness: 0.42, metalness: 0.3 });
  for (let fz = -0.30; fz <= 12.40; fz += 0.26) {
    box(16.30, GROUND_Y + 0.35, fz, 0.035, 1.55, 0.035, whiteFenceMat, true, false);
  }
  box(16.28, GROUND_Y + 1.88, -0.35, 0.07, 0.06, 12.85, whiteFenceMat, false, false);
  box(16.28, GROUND_Y + 0.35, -0.35, 0.07, 0.06, 12.85, whiteFenceMat, false, false);

  // Recuo em pedra portuguesa com graminha (ao lado da sala/varanda até o topo da escada em X = 8.45)
  box(-13.4, GROUND_Y, -3.9, 21.85, 0.04, 4.05, MAT.cobble, false, true);
  // Passeio superior rente à lateral da Varanda e fundos da Suíte (Y = -0.35..12.6)
  box(9.05, GROUND_Y, -0.35, 7.20, 0.04, 2.75, MAT.sidewalk, false, true);
  box(13.4, GROUND_Y, 2.40, 2.85, 0.04, 10.2, MAT.sidewalk, false, true);
  box(-13.4, GROUND_Y, 8.8, 29.65, 0.04, 3.8, MAT.concrete, false, true);

  // Talude arborizado atrás da Suíte / lado Sul da Rua de Baixo
  box(16.48, LOWER_STREET_Y, 1.0, 12.0, 0.12, 24.0, MAT.grassLawn, false, true);

  // === 1B. ESCADARIA EXTERNA DESCENDO ~5,60 m PARA A RUA DE BAIXO (R. PROF. LOURIVAL PIMENTA BASTOS) ===
  {
    const stairZ0 = -3.87;
    const stairD = 3.52;
    const stepMat = MAT.concrete;
    const stepTrimMat = MAT.sidewalk;

    // 2 lances longos descendo 5,60 m (32 degraus totais: 16 + patamar + 16)
    const rise = 0.175;
    const tread = 0.22;
    const steps1 = 16;
    for (let i = 0; i < steps1; i++) {
      const sx = 8.45 + i * tread;
      const topY = GROUND_Y - (i + 1) * rise;
      const h = Math.max(0.18, topY - LOWER_STREET_Y);
      box(sx, LOWER_STREET_Y, stairZ0, tread + 0.01, h, stairD, stepMat, true, true);
      box(sx, topY - 0.02, stairZ0, tread, 0.025, stairD, stepTrimMat, false, true);
    }

    const midX = 8.45 + steps1 * tread; // 11.97
    const midY = GROUND_Y - steps1 * rise;
    box(midX, LOWER_STREET_Y, stairZ0, 0.78, midY - LOWER_STREET_Y, stairD, stepMat, true, true);
    box(midX, midY - 0.02, stairZ0, 0.78, 0.025, stairD, stepTrimMat, false, true);

    const steps2 = 16;
    const start2 = midX + 0.78; // 12.75
    for (let i = 0; i < steps2; i++) {
      const sx = start2 + i * tread;
      const topY = midY - (i + 1) * rise;
      const h = Math.max(0.14, topY - LOWER_STREET_Y);
      box(sx, LOWER_STREET_Y, stairZ0, tread + 0.01, h, stairD, stepMat, true, true);
      box(sx, topY - 0.02, stairZ0, tread, 0.025, stairD, stepTrimMat, false, true);
    }

    // Mureta de arrimo lateral separando a escada do passeio superior da Varanda/Suíte (Y = -0.35)
    box(8.45, LOWER_STREET_Y, -0.45, 7.80, GROUND_Y - LOWER_STREET_Y + 0.14, 0.14, MAT.boundaryWall, true, true);

    // Corrimãos metálicos acompanhando os dois lances da escada
    function addSlopedRail(x1, y1, x2, y2, zPos) {
      const p1 = new THREE.Vector3(toX(x1), y1 + 0.90, toZ(zPos));
      const p2 = new THREE.Vector3(toX(x2), y2 + 0.90, toZ(zPos));
      const len = p1.distanceTo(p2);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, len, 8), MAT.balconyRail);
      bar.position.copy(p1).add(p2).multiplyScalar(0.5);
      bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize());
      bar.castShadow = true;
      group.add(bar);

      for (const [px, py] of [[x1, y1], [(x1 + x2) * 0.5, (y1 + y2) * 0.5], [x2, y2]]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.92, 8), MAT.balconyRail);
        post.position.set(toX(px), py + 0.45, toZ(zPos));
        post.castShadow = true;
        group.add(post);
      }
    }
    for (const rz of [-2.40, -0.58]) {
      addSlopedRail(8.45, GROUND_Y, midX, midY, rz);
      addSlopedRail(midX, midY, start2, midY, rz);
      addSlopedRail(start2, midY, start2 + steps2 * tread, LOWER_STREET_Y, rz);
    }

    // Portão metálico branco no pé da escada (nível da Rua Prof. Lourival Pimenta Bastos, como na foto do Street View!)
    box(16.26, LOWER_STREET_Y, -3.85, 0.08, 2.35, 3.45, whiteFenceMat, true, true);
    for (let gz = -3.75; gz <= -0.55; gz += 0.22) {
      box(16.28, LOWER_STREET_Y + 2.35, gz, 0.04, 3.60, 0.04, whiteFenceMat, true, false);
    }
    box(16.26, LOWER_STREET_Y + 5.95, -3.85, 0.08, 0.08, 3.45, whiteFenceMat, false, false);

    // Rua de Baixo (R. Prof. Lourival Pimenta Bastos, ~5,60 m abaixo do Apto 32!)
    box(16.45, LOWER_STREET_Y, -24.0, 1.8, 0.08, 48.0, MAT.sidewalk, false, true);
    box(18.25, LOWER_STREET_Y, -24.0, 7.0, 0.03, 48.0, MAT.asphalt, false, true);
    box(25.25, LOWER_STREET_Y, -24.0, 2.0, 0.08, 48.0, MAT.sidewalk, false, true);
  }

  // === 1C. COLINA E RUA DE CIMA (R. MONSENHOR GASPAR SADOC, NO NÍVEL DA PORTARIA: y = +8,55 m) ===
  // Fica dentro de westWingCutaway (pivô em GROUND_Y) para recortar suavemente se a câmera orbitar pelo lado Oeste!
  {
    const upperRelY = UPPER_STREET_Y - GROUND_Y;
    // Maciço da colina sob a Rua Monsenhor Gaspar Sadoc (X = -55..-18.5)
    box(-55.0, LOWER_STREET_Y - GROUND_Y, -55.0, 36.5, UPPER_STREET_Y - LOWER_STREET_Y, 110.0, MAT.groundBase, false, true, westWingCutaway);
    // Talude lateral entre a rua de cima (X=-18.5, y=8.55) e o nível do Apto 32 (X=-13.4, y=0) nas faixas Norte e Sul do prédio
    for (const [tz, td] of [[-55.0, 51.0], [12.5, 42.5]]) {
      box(-18.5, 0, tz, 5.1, upperRelY, td, MAT.groundBase, false, true, westWingCutaway);
    }

    // Calçada frontal do condomínio e pista da Rua Monsenhor Gaspar Sadoc (no nível +8,55 m!)
    box(-20.4, upperRelY, -22.0, 2.0, 0.10, 54.0, MAT.sidewalk, false, true, westWingCutaway);
    box(-20.55, upperRelY, -22.0, 0.18, 0.12, 54.0, MAT.curb, false, true, westWingCutaway);
    box(-27.6, upperRelY, -22.0, 7.1, 0.03, 54.0, MAT.asphalt, false, true, westWingCutaway);
    box(-29.8, upperRelY, -22.0, 2.2, 0.10, 54.0, MAT.sidewalk, false, true, westWingCutaway);

    // Muro baixo branco + gradil vertical branco + portão de pedestres (Pontilhão Z=3.05..6.85) + portão da rampa (Z=8.80..12.40)
    // Trecho 1 (Norte do Pontilhão: Z = -4.00..2.95)
    box(-18.55, upperRelY, -4.00, 0.22, 0.55, 6.95, MAT.boundaryWall, true, true, westWingCutaway);
    for (let gz = -3.80; gz <= 2.80; gz += 0.24) {
      box(-18.48, upperRelY + 0.55, gz, 0.04, 1.85, 0.04, whiteFenceMat, true, false, westWingCutaway);
    }
    box(-18.50, upperRelY + 2.40, -4.00, 0.08, 0.08, 6.95, whiteFenceMat, false, false, westWingCutaway);

    // Trecho 2 (Entre o Pontilhão Z=5.80 e a Rampa Z=8.80)
    box(-18.55, upperRelY, 6.02, 0.22, 0.55, 2.66, MAT.boundaryWall, true, true, westWingCutaway);
    for (let gz = 6.18; gz <= 8.55; gz += 0.24) {
      box(-18.48, upperRelY + 0.55, gz, 0.04, 1.85, 0.04, whiteFenceMat, true, false, westWingCutaway);
    }
    box(-18.50, upperRelY + 2.40, 6.02, 0.08, 0.08, 2.66, whiteFenceMat, false, false, westWingCutaway);

    // Pilares brancos + portão gradeado de pedestres alinhados ao Pontilhão (Z = 3.10..5.80 — foto play7!)
    box(-18.60, upperRelY, 2.90, 0.30, 2.55, 0.22, MAT.boundaryWall, true, true, westWingCutaway);
    box(-18.60, upperRelY, 5.80, 0.30, 2.55, 0.22, MAT.boundaryWall, true, true, westWingCutaway);
    for (let gz = 3.22; gz <= 5.68; gz += 0.22) {
      box(-18.48, upperRelY + 0.08, gz, 0.035, 2.30, 0.035, whiteFenceMat, true, false, westWingCutaway);
    }
    box(-18.52, upperRelY + 2.40, 3.10, 0.10, 0.10, 2.70, whiteFenceMat, false, false, westWingCutaway);

    // Pilares brancos + gradil de acesso de veículos no topo da Rampa (Z = 8.80..12.40, sem mureta baixa bloqueando!)
    box(-18.60, upperRelY, 8.64, 0.30, 2.55, 0.22, MAT.boundaryWall, true, true, westWingCutaway);
    box(-18.60, upperRelY, 12.34, 0.30, 2.55, 0.22, MAT.boundaryWall, true, true, westWingCutaway);
    // Grade vazada de portão de garagem (barras finas + trilho superior)
    for (let gz = 8.95; gz <= 12.25; gz += 0.28) {
      box(-18.48, upperRelY + 0.08, gz, 0.035, 2.30, 0.035, whiteFenceMat, true, false, westWingCutaway);
    }
    box(-18.50, upperRelY + 2.38, 8.80, 0.08, 0.08, 3.60, whiteFenceMat, false, false, westWingCutaway);
    box(-18.50, upperRelY + 0.06, 8.80, 0.08, 0.08, 3.60, whiteFenceMat, false, false, westWingCutaway);
  }

  // === 2. MUROS PERIMETRAIS DO CONDOMÍNIO + ARANDELAS (COMO NA FOTO DA VARANDA) ===
  // Muro Norte: reto até X=8.45 e descendo em declive acompanhando a escadaria até X=16.35 (idêntico à foto da varanda!)
  box(-18.5, GROUND_Y, -4.05, 26.95, 2.65, 0.18, MAT.boundaryWall, true, true);
  box(-18.55, GROUND_Y + 2.65, -4.08, 27.0, 0.07, 0.24, MAT.wallCap, false, true);
  {
    const slopeWallShape = new THREE.Shape();
    slopeWallShape.moveTo(0, 0);
    slopeWallShape.lineTo(7.90, 0);
    slopeWallShape.lineTo(7.90, 2.65); // altura no pé da escada (acima do LOWER_STREET_Y)
    slopeWallShape.lineTo(0, GROUND_Y - LOWER_STREET_Y + 2.65); // altura no topo da escada
    slopeWallShape.closePath();
    const swGeo = new THREE.ExtrudeGeometry(slopeWallShape, { depth: 0.18, bevelEnabled: false });
    const swMesh = new THREE.Mesh(swGeo, MAT.boundaryWall);
    swMesh.position.set(toX(8.45), LOWER_STREET_Y, toZ(-4.05));
    swMesh.castShadow = true;
    swMesh.receiveShadow = true;
    group.add(swMesh);
  }
  // Muro Leste (fundos do lote atrás da Suíte, deixando o vão do portão da escada livre em Y = -3.85..-0.40)
  box(16.25, GROUND_Y, -0.40, 0.18, 2.65, 13.05, MAT.boundaryWall, true, true);
  box(16.22, GROUND_Y + 2.65, -0.42, 0.24, 0.07, 13.10, MAT.wallCap, false, true);
  // Muro Sul (entre nosso lote e o Edifício Vista Alegre)
  box(-18.5, GROUND_Y, 12.50, 34.9, 2.60, 0.18, MAT.boundaryWall, true, true);
  box(-18.55, GROUND_Y + 2.60, 12.47, 35.0, 0.07, 0.24, MAT.wallCap, false, true);

  // Muro frontal antigo substituído pelo gradil da Rua Monsenhor Gaspar Sadoc no nível +8,55 m acima.

  // Luminárias externas (arandela no muro da varanda como em IMG_000046114 + postes da rua)
  const exteriorLights = [];
  const lampMeshes = [];

  function addWallSconce(wx, wy, wz) {
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.10), MAT.metalPole);
    housing.position.set(toX(wx), wy, toZ(wz));
    group.add(housing);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), MAT.lampBulb);
    bulb.position.set(toX(wx), wy, toZ(wz + 0.06));
    group.add(bulb);
    lampMeshes.push(bulb);

    const pt = new THREE.PointLight('#ffcf86', 0.0, 8.5, 1.6);
    pt.position.set(toX(wx), wy, toZ(wz + 0.35));
    group.add(pt);
    exteriorLights.push(pt);
  }
  // Arandela vista na foto noturna da varanda + outra acompanhando a descida da escada
  addWallSconce(6.35, GROUND_Y + 2.15, -3.86);
  addWallSconce(11.40, GROUND_Y + 1.25, -3.86);

  function addStreetLamp(lx, lz, baseY = UPPER_STREET_Y, parentTarget = westWingCutaway) {
    const relY = parentTarget === westWingCutaway ? baseY - GROUND_Y : baseY;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 5.4, 10), MAT.metalPole);
    pole.position.set(toX(lx), relY + 2.7, toZ(lz));
    pole.castShadow = true;
    parentTarget.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.07, 0.07), MAT.metalPole);
    arm.position.set(toX(lx - 0.45), relY + 5.3, toZ(lz));
    parentTarget.add(arm);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.22), MAT.lampBulb);
    head.position.set(toX(lx - 0.92), relY + 5.24, toZ(lz));
    parentTarget.add(head);
    lampMeshes.push(head);

    const pt = new THREE.PointLight('#ffd699', 0.0, 14, 1.4);
    pt.position.set(toX(lx - 0.92), relY + 4.9, toZ(lz));
    parentTarget.add(pt);
    exteriorLights.push(pt);
  }
  addStreetLamp(-19.8, -5.0, UPPER_STREET_Y, westWingCutaway);
  addStreetLamp(-19.8, 13.1, UPPER_STREET_Y, westWingCutaway);

  // (Ala espelho Final 01 agora é modelada em detalhes multi-andares no building3d.js!)

  // === 4. VIZINHO NORTE (JANELA DA SALA / VARANDA) — EDIFÍCIO VISTA ALEGRE ===
  {
    const blocks = [
      { x: -13.0, z: -14.2, w: 9.5, d: 8.2, h: 13.5 },
      { x: -3.8,  z: -15.0, w: 9.0, d: 8.0, h: 13.5 },
      { x: 4.9,   z: -14.2, w: 9.2, d: 8.2, h: 13.5 },
    ];
    for (const b of blocks) {
      box(b.x, 0, b.z, b.w, b.h, b.d, MAT.vistaFacade, true, true, northNeighborCutaway);
      box(b.x - 0.12, b.h, b.z - 0.12, b.w + 0.24, 0.45, b.d + 0.24, MAT.ourBuildingTrim, true, true, northNeighborCutaway);
      // Sacadas na face Sul (+Z) do prédio, voltadas para a janela da Sala e Varanda
      for (let floor = 1; floor <= 4; floor++) {
        const fy = floor * 2.65;
        const southFace = b.z + b.d;
        box(b.x + 1.2, fy, southFace, b.w - 2.4, 0.14, 0.65, MAT.ourBuildingTrim, true, true, northNeighborCutaway);
        box(b.x + 1.2, fy + 0.14, southFace + 0.59, b.w - 2.4, 0.88, 0.06, MAT.boundaryWall, false, true, northNeighborCutaway);
      }
    }
    // Caixa d'água / casa de máquinas no topo central
    box(-1.5, 13.95, -12.6, 4.4, 2.4, 3.8, MAT.neighborWall, true, true, northNeighborCutaway);
  }

  // === 5. VIZINHO SUL — CASA Nº 549 COM TELHADO CERÂMICO NA ALTURA DA RUA DE CIMA (+8,55 m) + EMBASAMENTO ATÉ A RUA DE BAIXO (-5,60 m) ===
  {
    const upperRelY = UPPER_STREET_Y - GROUND_Y;
    const lowerRelY = LOWER_STREET_Y - GROUND_Y;
    const px = -14.8;
    const pz = 13.4;
    const pw = 29.8; // vai da frente da R. Mons. Gaspar Sadoc até o alinhamento da Rua de Baixo
    const pd = 12.2;
    const houseH = 3.4;

    const stoneBaseMat = new THREE.MeshStandardMaterial({ color: '#c4b69e', roughness: 0.94 });
    const whiteStoneWallMat = new THREE.MeshStandardMaterial({ color: '#e9e5dc', roughness: 0.90 });
    const brownGateMat = new THREE.MeshStandardMaterial({ color: '#4d3b2c', roughness: 0.65, metalness: 0.25 });

    // Embasamento alto de pedra/alvenaria sustentando a casa desde a Rua de Baixo (-5,60 m) até a altura da Rua de Cima (+8,55 m)
    box(px, lowerRelY, pz, pw, upperRelY - lowerRelY, pd, stoneBaseMat, true, true, southNeighborCutaway);

    // Portas de garagem e janelinhas no paredão de pedra voltado para a Rua de Baixo (como no Street View da R. Prof. Lourival Pimenta Bastos!)
    const eastX = px + pw;
    for (const gz of [pz + 2.2, pz + 6.4]) {
      box(eastX - 0.02, lowerRelY + 0.05, gz, 0.08, 2.50, 2.80, MAT.concrete, false, true, southNeighborCutaway);
    }
    for (const jz of [pz + 1.8, pz + 4.8, pz + 7.8, pz + 10.2]) {
      box(eastX - 0.02, lowerRelY + 4.2, jz, 0.08, 1.15, 0.95, MAT.carGlass, false, false, southNeighborCutaway);
    }

    // Corpo principal da casa no nível da Rua de Cima (+8,55 m)
    box(px, upperRelY, pz, pw - 2.0, houseH, pd, MAT.neighborWall, true, true, southNeighborCutaway);

    // Janelas na face Norte (voltadas para o lado do prédio)
    for (const jx of [-10.5, -5.0, 1.0, 6.2, 10.2]) {
      box(jx, upperRelY + 1.25, pz - 0.05, 1.4, 1.15, 0.08, MAT.carGlass, false, false, southNeighborCutaway);
      box(jx - 0.06, upperRelY + 1.19, pz - 0.08, 1.52, 0.06, 0.10, MAT.wallCap, false, false, southNeighborCutaway);
    }

    // Telhado cerâmico colonial principal (amplo, na altura da Rua de Cima)
    const roofW = pw - 1.2;
    const ridgeH = 2.1;
    const halfSpan = pd / 2 + 0.55;
    const slopeLen = Math.hypot(halfSpan, ridgeH);
    const slopeAng = Math.atan2(ridgeH, halfSpan);

    for (const side of [-1, 1]) {
      const roofMesh = new THREE.Mesh(
        new THREE.BoxGeometry(roofW, 0.14, slopeLen),
        MAT.terracottaRoof
      );
      roofMesh.position.set(
        toX(px + (pw - 2.0) / 2),
        upperRelY + houseH + ridgeH * 0.5,
        toZ(pz + pd / 2 + side * (halfSpan * 0.5))
      );
      roofMesh.rotation.x = side * slopeAng;
      roofMesh.castShadow = true;
      roofMesh.receiveShadow = true;
      southNeighborCutaway.add(roofMesh);
    }
    box(px - 0.4, upperRelY + houseH + ridgeH - 0.05, pz + pd / 2 - 0.15, roofW, 0.18, 0.30, MAT.terracottaRoof, false, true, southNeighborCutaway);

    // 2º pavimento / clerestório recuado com telhado colonial superior (como na foto do nº 549!)
    box(px + 2.5, upperRelY + houseH + 1.1, pz + 2.6, 12.0, 1.55, 6.8, MAT.neighborWall, true, true, southNeighborCutaway);
    for (const jz of [pz + 3.2, pz + 5.2, pz + 7.2]) {
      box(px + 2.45, upperRelY + houseH + 1.55, jz, 0.08, 0.75, 1.45, MAT.carGlass, false, false, southNeighborCutaway);
    }
    box(px + 1.8, upperRelY + houseH + 2.65, pz + 2.1, 13.4, 0.22, 7.8, MAT.terracottaRoof, true, true, southNeighborCutaway);

    // Muro de pedra branca + portão marrom na frente da casa nº 549 (R. Monsenhor Gaspar Sadoc, nível +8,55 m)
    box(-18.55, upperRelY, 12.6, 0.28, 2.35, 13.6, whiteStoneWallMat, true, true, southNeighborCutaway);
    box(-18.62, upperRelY, 17.5, 0.12, 2.25, 2.4, brownGateMat, true, false, southNeighborCutaway);
  }

  // === 6. VIZINHO FRONTAL — EDIFÍCIO PUERTO MADRYN (DO OUTRO LADO DA RUA MONSENHOR GASPAR SADOC, NO NÍVEL +8,55 m) ===
  {
    const upperRelY = UPPER_STREET_Y - GROUND_Y;
    box(-39.5, upperRelY, 2.5, 9.2, 12.2, 15.5, MAT.puertoFacade, true, true, westWingCutaway);
    box(-39.65, upperRelY + 12.2, 2.35, 9.5, 0.45, 15.8, MAT.ourBuildingTrim, true, true, westWingCutaway);
    // Outro prédio/sobrado residencial na esquina norte da rua de cima
    box(-39.0, upperRelY, -16.5, 8.6, 8.2, 14.0, MAT.neighborWall, true, true, westWingCutaway);
    box(-39.1, upperRelY + 8.2, -16.6, 8.8, 0.35, 14.2, MAT.wallCap, true, true, westWingCutaway);
  }

  // === 7. VEGETAÇÃO TROPICAL RICA (ÁRVORE FLORIDA DA VARANDA + MATA DOS FUNDOS + PALMEIRAS) ===
  function addLushTree(tx, tz, scale = 1.0, flowering = false, seed = 1) {
    const rand = seededRand(seed);
    const tGroup = new THREE.Group();
    const trunkH = 2.1 * scale;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11 * scale, 0.19 * scale, trunkH, 10),
      MAT.trunk
    );
    trunk.position.set(toX(tx), GROUND_Y + trunkH / 2, toZ(tz));
    trunk.castShadow = true;
    tGroup.add(trunk);

    const leafMats = [MAT.foliageDeep, MAT.foliageMid, MAT.foliageLight];
    const puffs = [
      [0, 2.55, 0, 1.18],
      [-0.68, 2.15, 0.42, 0.88],
      [0.72, 2.25, -0.35, 0.92],
      [0.25, 2.95, 0.32, 0.82],
      [-0.42, 2.65, -0.58, 0.80],
    ];
    puffs.forEach(([ox, oy, oz, r], idx) => {
      const crown = new THREE.Mesh(
        new THREE.DodecahedronGeometry(r * scale, 1),
        leafMats[idx % leafMats.length]
      );
      crown.position.set(toX(tx + ox * scale), GROUND_Y + oy * scale, toZ(tz + oz * scale));
      crown.rotation.set(rand() * 2, rand() * 2, 0);
      crown.castShadow = true;
      crown.receiveShadow = true;
      tGroup.add(crown);
    });

    // Flores brancas tropicais (como a árvore florida vista na foto da Varanda!)
    if (flowering) {
      for (let f = 0; f < 22; f++) {
        const ang = rand() * Math.PI * 2;
        const rad = (0.45 + rand() * 0.95) * scale;
        const fy = (1.9 + rand() * 1.35) * scale;
        const blossom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.085 * scale, 0), MAT.blossom);
        blossom.position.set(
          toX(tx + Math.cos(ang) * rad),
          GROUND_Y + fy,
          toZ(tz + Math.sin(ang) * rad)
        );
        tGroup.add(blossom);
      }
    }
    group.add(tGroup);
  }

  function addPalmTree(tx, tz, height = 5.4, leanX = 0.25, leanZ = -0.15) {
    const pGroup = new THREE.Group();
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(toX(tx), GROUND_Y, toZ(tz)),
      new THREE.Vector3(toX(tx + leanX * 0.4), GROUND_Y + height * 0.5, toZ(tz + leanZ * 0.4)),
      new THREE.Vector3(toX(tx + leanX), GROUND_Y + height, toZ(tz + leanZ)),
    ]);
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.13, 8, false), MAT.palmTrunk);
    trunk.castShadow = true;
    pGroup.add(trunk);

    const topX = toX(tx + leanX);
    const topY = GROUND_Y + height;
    const topZ = toZ(tz + leanZ);

    for (let i = 0; i < 9; i++) {
      const ang = (i / 9) * Math.PI * 2;
      const frondCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(Math.cos(ang) * 0.85, 0.42, Math.sin(ang) * 0.85),
        new THREE.Vector3(Math.cos(ang) * 1.75, 0.08, Math.sin(ang) * 1.75),
        new THREE.Vector3(Math.cos(ang) * 2.25, -0.45, Math.sin(ang) * 2.25),
      ]);
      const frond = new THREE.Mesh(
        new THREE.TubeGeometry(frondCurve, 8, 0.085, 5, false),
        i % 2 === 0 ? MAT.foliageMid : MAT.foliageLight
      );
      frond.scale.set(1, 0.35, 1);
      frond.position.set(topX, topY, topZ);
      frond.castShadow = true;
      pGroup.add(frond);
    }
    group.add(pGroup);
  }

  // Árvores movidas para o fundo (atrás da Suíte / além do muro), deixando o corredor da escadaria 100% livre!
  // Árvore florida atrás do muro Norte (copa aparece acima do muro em declive, como na foto da varanda!)
  addLushTree(12.2, -5.2, 1.22, true, 101);
  // Vegetação densa nos fundos do lote (atrás da Suíte e Banho Suíte — área verde marcada pelo usuário!)
  addLushTree(17.8, 2.8, 1.38, true, 102);
  addLushTree(17.4, 6.8, 1.28, false, 103);
  addLushTree(19.6, 5.0, 1.42, false, 104);
  addLushTree(20.5, 9.8, 1.30, false, 106);
  addPalmTree(17.4, 1.8, 6.2, -0.30, 0.20);
  addPalmTree(18.6, 5.6, 5.6, -0.25, -0.25);
  addPalmTree(17.8, 10.2, 5.8, -0.20, 0.25);

  // Árvores no recuo Sul (folhagens visíveis pela janela do Quarto da Criança!)
  addLushTree(6.8, 10.9, 0.92, false, 201);
  addLushTree(11.5, 11.1, 0.88, false, 202);
  addLushTree(1.8, 11.0, 0.95, false, 203);

  // Árvores na calçada da Rua Monsenhor Gaspar Sadoc
  addLushTree(-19.4, -10.5, 1.05, false, 301);
  addLushTree(-19.4, 14.5, 1.00, true, 302);

  // Arbustos tropicais discretos encostados no banco da varanda (fora da escadaria) e nos muros
  for (const [bx, bz, r] of [
    [9.65, 0.65, 0.42],
    [9.95, 1.55, 0.46],
    [13.95, 1.65, 0.48],
    [14.60, 4.55, 0.54],
    [14.70, 7.65, 0.52],
    [4.45, 11.85, 0.55],
    [8.95, 11.80, 0.50],
  ]) {
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), MAT.foliageMid);
    bush.scale.set(1.1, 0.85, 1.1);
    bush.position.set(toX(bx), GROUND_Y + r * 0.65, toZ(bz));
    bush.castShadow = true;
    group.add(bush);
  }

  // === 8. CARROS ESTACIONADOS ESTILIZADOS NA RUA MONSENHOR GASPAR SADOC (NÍVEL +8,55 m) ===
  function addParkedCar(cx, cz, matBody, baseY = UPPER_STREET_Y, parentTarget = westWingCutaway) {
    const relY = parentTarget === westWingCutaway ? baseY - GROUND_Y : baseY;
    const car = new THREE.Group();
    car.position.set(toX(cx), relY + 0.04, toZ(cz));
    const lower = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.56, 4.10), matBody);
    lower.position.y = 0.50;
    lower.castShadow = true;
    car.add(lower);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.52, 2.10), matBody);
    cabin.position.set(0, 1.00, -0.15);
    cabin.castShadow = true;
    car.add(cabin);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.42, 1.92), MAT.carGlass);
    glass.position.set(0, 0.99, -0.15);
    car.add(glass);
    for (const [wx, wz] of [[-0.82, 1.25], [0.82, 1.25], [-0.82, -1.25], [0.82, -1.25]]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.22, 14), MAT.tire);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.30, wz);
      car.add(wheel);
    }
    parentTarget.add(car);
  }
  addParkedCar(-21.8, -1.5, MAT.carSilver, UPPER_STREET_Y, westWingCutaway);
  addParkedCar(-26.0, 8.2, MAT.carBlue, UPPER_STREET_Y, westWingCutaway);
  // Carro na Rua de Baixo (R. Prof. Lourival Pimenta Bastos, nível -5,60 m)
  addParkedCar(21.4, -3.5, MAT.carSilver, LOWER_STREET_Y, group);

  // === CONTROLE DE ILUMINAÇÃO DIA / TARDE / NOITE ===
  function setLighting(preset) {
    const isNight = preset === 'night';
    const isSunset = preset === 'sunset';

    MAT.vistaFacade.map = isNight ? texVistaNight : texVistaDay;
    MAT.vistaFacade.emissive.set(isNight ? '#3a2b14' : '#000000');
    MAT.vistaFacade.emissiveIntensity = isNight ? 0.35 : 0.0;
    MAT.vistaFacade.needsUpdate = true;

    MAT.puertoFacade.map = isNight ? texNeighborNight : texNeighborDay;
    MAT.puertoFacade.emissive.set(isNight ? '#3a2b14' : '#000000');
    MAT.puertoFacade.emissiveIntensity = isNight ? 0.35 : 0.0;
    MAT.puertoFacade.needsUpdate = true;

    MAT.lampBulb.emissiveIntensity = isNight ? 2.4 : isSunset ? 0.9 : 0.1;
    const lightIntensity = isNight ? 2.2 : isSunset ? 0.65 : 0.0;
    for (const pt of exteriorLights) {
      pt.intensity = lightIntensity;
    }
  }

  let fullBuildingMode = false;
  function setFullBuildingMode(active) {
    fullBuildingMode = !!active;
  }

  // Mantém todos os prédios e casas vizinhas sempre fixos em altura real (1:1),
  // sem subir/descer ao girar a câmera. Para ocultar a vizinhança, use o toggle "Entorno / Vizinhança".
  function updateCutaway() {
    southNeighborCutaway.scale.y = 1.0;
    northNeighborCutaway.scale.y = 1.0;
    westWingCutaway.scale.y = 1.0;
  }

  southNeighborCutaway.scale.y = 1.0;
  northNeighborCutaway.scale.y = 1.0;
  westWingCutaway.scale.y = 1.0;

  return {
    group,
    setLighting,
    updateCutaway,
    setFullBuildingMode,
  };
}
