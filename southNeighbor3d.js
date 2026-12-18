import * as THREE from 'three';

/**
 * Casa nº 549 (Vizinho Sul — vista do Salão de Festas / Quartos do Ed. João Paulo I)
 * Modelagem arquitetônica realista em escala 1:1 baseada nas 3 fotos reais:
 *  - Corpo principal da casa (lado Oeste, X = -15.5..+2.2) em pastilha cerâmica miúda
 *    azul-e-branca salpicada, janelas quadradas quadriculadas em madeira marrom escura,
 *    pavimento superior creme-amarelo com 3 janelas em arco quadriculadas e telhado
 *    colonial terracota com beiral de madeira aparente.
 *  - Garagem aberta sob pilotis no nível do deck (y = +4,80 m) com pilares brancos de
 *    base em tijolinho, SUV branco estacionado e varandinha em balanço voltada para a
 *    piscina com borda verde-bandeira e guarda-corpo rústico de madeira.
 *  - Escadaria externa de degraus terracota e balaustrada branca torneada subindo rente
 *    ao muro divisório até a entrada no nível da Rua Monsenhor Gaspar Sadoc (+8,55 m).
 *  - Amplo deck elevado nos fundos (lado Leste, X = +2.2..+15.2, y = +4,80 m) revestido
 *    em lajota cerâmica terracota/bege, com:
 *      • Piscina retangular com icônicas faixas concêntricas azul-royal e azul-celeste,
 *        borda de pedra clara, água translúcida brilhante e escada dupla de inox.
 *      • Quiosque de churrasqueira no canto Sudeste com telhado colonial 4 águas,
 *        pilares em pedra escura com rejunte branco e churrasqueira/bancada de tijolinho.
 *      • Nicho de chuveirão encostado no muro Norte com fiada de tijolo aparente e ducha.
 *      • Espreguiçadeira branca, banquinhos brancos, varal de chão, vasos e palmeirinha.
 */

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeBlueWhiteMosaicTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#dde3ea';
  ctx.fillRect(0, 0, 256, 256);
  const rand = seededRand(5491);
  const step = 4; // pastilha bem miudinha azul-e-branca salpicada (Fotos 2 e 3!)
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      const r = rand();
      if (r < 0.34) {
        ctx.fillStyle = '#2d4d9c'; // azul cobalto vivo
      } else if (r < 0.52) {
        ctx.fillStyle = '#5e7cc2'; // azul médio
      } else if (r < 0.66) {
        ctx.fillStyle = '#a7b9dc'; // azul clarinho
      } else {
        ctx.fillStyle = '#f2f4f8'; // branco gelo
      }
      ctx.fillRect(x, y, step - 0.6, step - 0.6);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.5, 2.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeDeckTileTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c8bfb2'; // rejunte claro
  ctx.fillRect(0, 0, 512, 512);
  const rand = seededRand(7123);
  const n = 8;
  const step = 512 / n;
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      const v = Math.floor((rand() - 0.5) * 36);
      const warm = Math.floor(rand() * 14);
      // Lajotas cerâmicas rústicas bege/terracota com variação natural (Fotos 1 e 2!)
      ctx.fillStyle = `rgb(${178 + v + warm}, ${134 + Math.floor(v * 0.85)}, ${104 + Math.floor(v * 0.7)})`;
      ctx.fillRect(col * step + 2, row * step + 2, step - 4, step - 4);
      // Manchas sutis rústicas
      ctx.fillStyle = `rgba(110, 68, 42, ${0.06 + rand() * 0.10})`;
      ctx.fillRect(col * step + 6, row * step + 6, step - 12, step - 12);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4.5, 4.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePoolStripesTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Anéis retangulares concêntricos alternando azul-royal escuro e azul-celeste vivo (Fotos 1 e 2!)
  const bands = [
    { pad: 0,   color: '#092e8e' }, // borda externa azul-royal
    { pad: 44,  color: '#1389f2' }, // faixa azul-celeste brilhante
    { pad: 96,  color: '#0b359e' }, // faixa azul-royal intermediária
    { pad: 142, color: '#1792f6' }, // faixa azul-celeste interna
    { pad: 192, color: '#0a3094' }, // miolo azul-royal central
    { pad: 224, color: '#148bf0' }, // filete central claro
  ];
  for (const b of bands) {
    ctx.fillStyle = b.color;
    ctx.fillRect(b.pad, b.pad * 1.15, 512 - b.pad * 2, 1024 - b.pad * 2.3);
  }

  // Grade fininha de azulejo de piscina
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 512; x += 16) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1024); ctx.stroke();
  }
  for (let y = 0; y <= 1024; y += 16) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
  }

  // Caustics sutis de sol na água
  const rand = seededRand(8801);
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = 'rgba(185, 238, 255, 0.08)';
    ctx.beginPath();
    ctx.ellipse(rand() * 512, rand() * 1024, 18 + rand() * 44, 6 + rand() * 18, (rand() - 0.5) * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeDarkStonePillarTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  // Rejunte claro + pedras cinza-escuras/pretas retangulares (pilares da churrasqueira — Fotos 1 e 2!)
  ctx.fillStyle = '#d4d4d0';
  ctx.fillRect(0, 0, 256, 256);
  const rand = seededRand(3344);
  const rows = 14;
  const rh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    let x = 0;
    while (x < 256) {
      const w = 32 + Math.floor(rand() * 42);
      const tone = 36 + Math.floor(rand() * 34);
      ctx.fillStyle = `rgb(${tone}, ${tone + 3}, ${tone + 6})`;
      ctx.fillRect(x + 3, r * rh + 2.5, Math.min(w, 256 - x) - 5, rh - 5);
      x += w;
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBrickTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#b9a896';
  ctx.fillRect(0, 0, 256, 256);
  const rand = seededRand(2299);
  const rows = 12;
  const cols = 4;
  const rh = 256 / rows;
  const cw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let k = -1; k <= cols; k++) {
      const v = Math.floor((rand() - 0.5) * 26);
      ctx.fillStyle = `rgb(${164 + v}, ${84 + Math.floor(v * 0.6)}, ${54 + Math.floor(v * 0.4)})`;
      ctx.fillRect(k * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWeatheredWallTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e7e4dc';
  ctx.fillRect(0, 0, 256, 256);
  const rand = seededRand(6421);
  for (let i = 0; i < 36; i++) {
    const x = rand() * 256;
    const h = 45 + rand() * 170;
    const g = ctx.createLinearGradient(x, 0, x, h);
    g.addColorStop(0, 'rgba(78, 76, 68, 0.24)');
    g.addColorStop(1, 'rgba(78, 76, 68, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, rand() * 40, 3 + rand() * 10, h);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Constrói a Casa nº 549 completa: sobrado revestido em pastilha azul/branca +
 * escadaria com balaustrada + varandinha de madeira com borda verde + SUV branco +
 * deck elevado nos fundos com piscina listrada azul, chuveirão e quiosque de churrasqueira!
 */
export function buildSouthNeighborHouse3D({
  parent,
  toX,
  toZ,
  GROUND_Y,
  LOWER_STREET_Y,
  UPPER_STREET_Y,
  terracottaRoofMat,
}) {
  const group = new THREE.Group();
  group.name = 'south-neighbor-casa-549';
  parent.add(group);

  // `parent` (southNeighborCutaway) tem pivô em y = GROUND_Y
  const relY = (yWorld) => yWorld - GROUND_Y;
  const LOWER_Y = relY(LOWER_STREET_Y);
  const UPPER_Y = relY(UPPER_STREET_Y);
  const DECK_Y = relY(4.80);       // Nível do deck da piscina e da garagem sob pilotis (+4,80 m absoluto)
  const MAIN_Y = relY(7.85);       // Nível do 1º pavimento da casa e da varandinha verde/madeira (+7,85 m)
  const ATTIC_Y = relY(10.85);     // Nível do 2º pavimento creme-amarelo com janelas em arco (+10,85 m)

  const mosaicTex = makeBlueWhiteMosaicTexture();
  const deckTileTex = makeDeckTileTexture();
  const poolTex = makePoolStripesTexture();
  const stonePillarTex = makeDarkStonePillarTexture();
  const brickTex = makeBrickTexture();
  const weatheredWallTex = makeWeatheredWallTexture();

  const M = {
    mosaic: new THREE.MeshStandardMaterial({ map: mosaicTex, roughness: 0.56 }),
    creamPlaster: new THREE.MeshStandardMaterial({ color: '#f1efe0', roughness: 0.86 }),
    deckWall: new THREE.MeshStandardMaterial({ map: weatheredWallTex, roughness: 0.88 }),
    whiteTrim: new THREE.MeshStandardMaterial({ color: '#ece9e0', roughness: 0.84 }),
    stoneBase: new THREE.MeshStandardMaterial({ color: '#bfb29c', roughness: 0.94 }),
    whiteStoneWall: new THREE.MeshStandardMaterial({ color: '#ebe7de', roughness: 0.90 }),
    deckTile: new THREE.MeshStandardMaterial({ map: deckTileTex, roughness: 0.78 }),
    poolFloor: new THREE.MeshStandardMaterial({ map: poolTex, roughness: 0.25 }),
    poolSideBlue: new THREE.MeshStandardMaterial({ color: '#0c4bb8', roughness: 0.28 }),
    poolWater: new THREE.MeshStandardMaterial({
      color: '#4fc3f7',
      roughness: 0.08,
      metalness: 0.14,
      transparent: true,
      opacity: 0.42,
    }),
    poolCoping: new THREE.MeshStandardMaterial({ color: '#d8be98', roughness: 0.72 }),
    balconyGreenEdge: new THREE.MeshStandardMaterial({ color: '#397c43', roughness: 0.72 }),
    rusticWood: new THREE.MeshStandardMaterial({ color: '#7a4b29', roughness: 0.76 }),
    darkWood: new THREE.MeshStandardMaterial({ color: '#462c1c', roughness: 0.65 }),
    darkStonePillar: new THREE.MeshStandardMaterial({ map: stonePillarTex, roughness: 0.88 }),
    brick: new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.88 }),
    concreteCap: new THREE.MeshStandardMaterial({ color: '#a8a59c', roughness: 0.90 }),
    windowGlassDay: new THREE.MeshStandardMaterial({ color: '#36414b', roughness: 0.16, metalness: 0.35 }),
    windowGlassLit: new THREE.MeshStandardMaterial({
      color: '#ffe3a3',
      emissive: '#ffbe55',
      emissiveIntensity: 0.0,
      roughness: 0.28,
    }),
    chrome: new THREE.MeshStandardMaterial({ color: '#dce2e8', roughness: 0.18, metalness: 0.88 }),
    whitePlastic: new THREE.MeshStandardMaterial({ color: '#f2f3f5', roughness: 0.42 }),
    terracottaPot: new THREE.MeshStandardMaterial({ color: '#b56e4c', roughness: 0.82 }),
    potWhite: new THREE.MeshStandardMaterial({ color: '#dcd9d0', roughness: 0.78 }),
    soil: new THREE.MeshStandardMaterial({ color: '#3c291b', roughness: 0.96 }),
    leafDark: new THREE.MeshStandardMaterial({ color: '#2b592c', roughness: 0.86 }),
    leafMid: new THREE.MeshStandardMaterial({ color: '#427b3c', roughness: 0.84 }),
    leafLight: new THREE.MeshStandardMaterial({ color: '#61994e', roughness: 0.80 }),
    whiteFlower: new THREE.MeshStandardMaterial({ color: '#fbfaf5', roughness: 0.72 }),
    carWhite: new THREE.MeshStandardMaterial({ color: '#f1f4f7', roughness: 0.24, metalness: 0.42 }),
    carGrille: new THREE.MeshStandardMaterial({ color: '#1b1e22', roughness: 0.40, metalness: 0.55 }),
    carGlass: new THREE.MeshStandardMaterial({ color: '#1d2732', roughness: 0.10, metalness: 0.45 }),
    tire: new THREE.MeshStandardMaterial({ color: '#1a1c1f', roughness: 0.90 }),
    bbqHearth: new THREE.MeshStandardMaterial({ color: '#221c18', roughness: 0.95 }),
    drainGrate: new THREE.MeshStandardMaterial({ color: '#2b2f34', roughness: 0.70 }),
    poolGlow: new THREE.MeshStandardMaterial({
      color: '#7fe2ff',
      emissive: '#1cb4ff',
      emissiveIntensity: 0.0,
      roughness: 0.2,
    }),
  };

  const poolLights = [];

  function addBox(x, yBottom, z, w, h, d, mat, cast = true, receive = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(toX(x + w / 2), yBottom + h / 2, toZ(z + d / 2));
    m.castShadow = cast;
    m.receiveShadow = receive;
    group.add(m);
    return m;
  }

  /**
   * Vaso com plantinha (espalhados pelo deck da piscina — Fotos 1 e 2!).
   */
  function addPottedPlant(px, yBase, pz, scale = 1.0, isPalm = false, whitePot = true) {
    const potH = 0.34 * scale;
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22 * scale, 0.15 * scale, potH, 10),
      whitePot ? M.potWhite : M.terracottaPot
    );
    pot.position.set(toX(px), yBase + potH / 2, toZ(pz));
    pot.castShadow = true;
    group.add(pot);

    if (isPalm) {
      // Palmeirinha ráfis / areca em vaso branco (canto perto do muro — Fotos 1 e 2!)
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + 0.3;
        const frond = new THREE.Mesh(new THREE.ConeGeometry(0.18 * scale, 0.78 * scale, 5), i % 2 === 0 ? M.leafMid : M.leafLight);
        frond.position.set(toX(px + Math.cos(ang) * 0.22 * scale), yBase + potH + 0.36 * scale, toZ(pz + Math.sin(ang) * 0.22 * scale));
        frond.rotation.z = -Math.cos(ang) * 0.58;
        frond.rotation.x = Math.sin(ang) * 0.58;
        frond.castShadow = true;
        group.add(frond);
      }
    } else {
      for (let i = 0; i < 3; i++) {
        const puff = new THREE.Mesh(
          new THREE.DodecahedronGeometry((0.15 + i * 0.025) * scale, 1),
          i === 0 ? M.leafDark : i === 1 ? M.leafMid : M.leafLight
        );
        puff.position.set(
          toX(px + (i - 1) * 0.08 * scale),
          yBase + potH + (0.14 + (i % 2) * 0.08) * scale,
          toZ(pz + (i === 1 ? 0.06 : -0.04) * scale)
        );
        puff.castShadow = true;
        group.add(puff);
      }
    }
  }

  /**
   * Banquinho redondo branco de plástico (ao redor da piscina — Fotos 1 e 2!).
   */
  function addWhiteStool(sx, yBase, sz) {
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.21, 0.04, 14), M.whitePlastic);
    top.position.set(toX(sx), yBase + 0.44, toZ(sz));
    top.castShadow = true;
    group.add(top);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 0.44, 6), M.whitePlastic);
      leg.position.set(toX(sx + Math.cos(a) * 0.14), yBase + 0.22, toZ(sz + Math.sin(a) * 0.14));
      group.add(leg);
    }
  }

  /**
   * Janela quadriculada em madeira marrom (quadrada na faixa de pastilha ou em arco no andar superior — Foto 3!).
   */
  function addHouseMullionWindow(cx, yBot, zFace, w, h, arched = false, facingNorth = true) {
    const sign = facingNorth ? -1 : 1;
    const trimZ = zFace + sign * 0.025;
    const glassZ = zFace + sign * 0.048;
    const mullionZ = zFace + sign * 0.068;

    // Moldura bege em volta da janela (atrás do vidro para nunca tampá-lo!)
    addBox(cx - w / 2 - 0.08, yBot - 0.07, trimZ - 0.02, w + 0.16, h + 0.14, 0.04, M.whiteTrim, false, true);
    // Vidro à frente da moldura
    addBox(cx - w / 2 + 0.03, yBot + 0.03, glassZ - 0.015, w - 0.06, h - 0.06, 0.03, M.windowGlassLit, false, false);

    // Quadriculado de madeira marrom escura (3x3 ou 3x4) à frente do vidro
    const cols = 3;
    const rows = arched ? 4 : 3;
    const barT = 0.036;
    for (let c = 0; c <= cols; c++) {
      const bx = cx - w / 2 + (w * c) / cols - (c === cols ? barT : 0);
      addBox(bx, yBot, mullionZ - 0.02, barT, h, 0.04, M.darkWood, false, false);
    }
    for (let r = 0; r <= rows; r++) {
      const by = yBot + (h * r) / rows - (r === rows ? barT : 0);
      addBox(cx - w / 2, by, mullionZ - 0.02, w, barT, 0.04, M.darkWood, false, false);
    }

    if (arched) {
      // Arco superior limpo em semicírculo (janelas do 2º pavimento creme-amarelo — Foto 3!)
      const archGlass = new THREE.Mesh(
        new THREE.CircleGeometry(w / 2 - 0.02, 16, 0, Math.PI),
        M.windowGlassLit
      );
      archGlass.rotation.y = facingNorth ? Math.PI : 0;
      archGlass.position.set(toX(cx), yBot + h - 0.01, toZ(glassZ + sign * 0.004));
      group.add(archGlass);

      const archRim = new THREE.Mesh(
        new THREE.TorusGeometry(w / 2 + 0.02, 0.048, 6, 16, Math.PI),
        M.whiteTrim
      );
      archRim.position.set(toX(cx), yBot + h - 0.01, toZ(mullionZ));
      group.add(archRim);
    }
  }

  // =========================================================================
  // 1. EMBASAMENTO DE PEDRA / ALVENARIA (DA RUA DE BAIXO ATÉ O DECK +4,80 m)
  // =========================================================================
  const X_WEST = -15.5;
  const X_HOUSE_END = 2.2;
  const X_EAST = 15.2;
  const Z_NORTH = 12.68;
  const Z_SOUTH = 25.6;
  const TOTAL_W = X_EAST - X_WEST;
  const TOTAL_D = Z_SOUTH - Z_NORTH;

  // Bloco sólido de sustentação desde a Rua de Baixo (-6,15 m) até o nível do Deck da Piscina (+4,80 m)
  // (deixa o miolo da piscina rebaixado em X=6.4..10.4, Z=14.4..21.8 para a piscina ter profundidade real!)
  const poolX0 = 6.40;
  const poolX1 = 10.40;
  const poolZ0 = 14.40;
  const poolZ1 = 21.80;
  const poolDepth = 1.25;

  // Embasamento sob a casa e ao redor do tanque da piscina
  addBox(X_WEST, LOWER_Y, Z_NORTH, TOTAL_W, (DECK_Y - poolDepth) - LOWER_Y, TOTAL_D, M.stoneBase, true, true);
  // Anel superior do embasamento (de DECK_Y - poolDepth até DECK_Y), recortando exatamente o tanque da piscina!
  addBox(X_WEST, DECK_Y - poolDepth, Z_NORTH, poolX0 - X_WEST, poolDepth, TOTAL_D, M.stoneBase, true, true);
  addBox(poolX1, DECK_Y - poolDepth, Z_NORTH, X_EAST - poolX1, poolDepth, TOTAL_D, M.stoneBase, true, true);
  addBox(poolX0, DECK_Y - poolDepth, Z_NORTH, poolX1 - poolX0, poolDepth, poolZ0 - Z_NORTH, M.stoneBase, true, true);
  addBox(poolX0, DECK_Y - poolDepth, poolZ1, poolX1 - poolX0, poolDepth, Z_SOUTH - poolZ1, M.stoneBase, true, true);

  // Portas de garagem e janelinhas no paredão de pedra voltado para a Rua de Baixo (R. Prof. Lourival Pimenta Bastos)
  for (const gz of [15.4, 19.6]) {
    addBox(X_EAST - 0.02, LOWER_Y + 0.05, gz, 0.08, 2.50, 2.80, M.concreteCap, false, true);
  }
  for (const jz of [14.8, 17.8, 20.8, 23.4]) {
    addBox(X_EAST - 0.02, LOWER_Y + 4.2, jz, 0.08, 1.15, 0.95, M.windowGlassDay, false, false);
  }

  // =========================================================================
  // 2. CORPO DA CASA Nº 549 (PASTILHA AZUL-E-BRANCA + PILOTIS + ANDAR SUPERIOR)
  // =========================================================================
  {
    const houseZ0 = 14.2; // deixa faixa de ~1,5 m ao Norte para a escadaria externa com balaustrada (Foto 3!)
    const houseZ1 = Z_SOUTH;
    const houseD = houseZ1 - houseZ0;
    const houseW = X_HOUSE_END - X_WEST;

    // Piso da garagem sob pilotis (no mesmo nível do deck da piscina, X = -15.5..+2.2)
    addBox(X_WEST, DECK_Y - 0.04, Z_NORTH, houseW, 0.06, TOTAL_D, M.deckTile, false, true);

    // Fechamento traseiro/Oeste sob a casa + pilares brancos com base em tijolinho sustentando o sobrado (Foto 3!)
    addBox(X_WEST, DECK_Y, houseZ0 + 3.2, houseW - 3.6, MAIN_Y - DECK_Y, houseD - 3.2, M.whiteTrim, true, true);
    for (const px of [-6.0, -2.5, 1.4]) {
      // Base de tijolinho + fuste branco quadrado (como nas Fotos 2 e 3!)
      addBox(px, DECK_Y, houseZ0 + 0.2, 0.42, 0.72, 0.42, M.brick, true, true);
      addBox(px + 0.03, DECK_Y + 0.72, houseZ0 + 0.23, 0.36, (MAIN_Y - DECK_Y) - 0.72, 0.36, M.whiteTrim, true, true);
    }

    // 1º Pavimento revestido em pastilha miúda azul-e-branca (MAIN_Y .. ATTIC_Y — Fotos 2 e 3!)
    addBox(X_WEST, MAIN_Y, houseZ0, houseW, ATTIC_Y - MAIN_Y, houseD, M.mosaic, true, true);

    // Recorte / nicho recuado na face Leste (voltada para a piscina — Foto 2!) com porta escura de madeira
    addBox(X_HOUSE_END - 0.08, MAIN_Y + 0.04, houseZ0 + 0.85, 0.14, 2.25, 1.15, M.whiteTrim, false, false);
    addBox(X_HOUSE_END - 0.04, MAIN_Y + 0.06, houseZ0 + 0.93, 0.12, 2.15, 0.98, M.darkWood, false, false);

    // Janelas quadradas quadriculadas marrons + porta de entrada na face Norte (Foto 3!)
    addHouseMullionWindow(-1.2, MAIN_Y + 1.05, houseZ0, 1.12, 1.02, false, true);
    addHouseMullionWindow(-8.8, MAIN_Y + 1.05, houseZ0, 1.12, 1.02, false, true);
    // Porta escura de entrada no patamar superior da escadaria (Foto 3 centro!)
    addBox(-5.6, MAIN_Y + 0.05, houseZ0 - 0.05, 1.02, 2.18, 0.08, M.whiteTrim, false, false);
    addBox(-5.52, MAIN_Y + 0.08, houseZ0 - 0.07, 0.86, 2.10, 0.06, M.darkWood, false, false);

    // 2º Pavimento / Sótão em reboco creme-amarelo com 3 janelas em arco marrons (Foto 3 topo!)
    const atticH = 2.85;
    addBox(X_WEST + 1.2, ATTIC_Y, houseZ0 + 0.4, houseW - 1.4, atticH, houseD - 0.8, M.creamPlaster, true, true);
    for (const ax of [-8.8, -5.8, -2.8]) {
      addHouseMullionWindow(ax, ATTIC_Y + 0.45, houseZ0 + 0.4, 1.05, 1.55, true, true);
    }

    // Telhado colonial terracota em duas águas com beiral largo de madeira aparente (Fotos 2 e 3!)
    const roofBaseY = ATTIC_Y + atticH - 0.10;
    const ridgeH = 2.15;
    const halfSpan = houseD / 2 + 0.75;
    const slopeLen = Math.hypot(halfSpan, ridgeH);
    const slopeAng = Math.atan2(ridgeH, halfSpan);
    const roofW = houseW + 1.2;
    const roofCenterX = X_WEST + houseW / 2 + 0.2;
    const roofCenterZ = houseZ0 + houseD / 2;

    for (const side of [-1, 1]) {
      const slope = new THREE.Mesh(new THREE.BoxGeometry(roofW, 0.14, slopeLen), terracottaRoofMat);
      slope.position.set(
        toX(roofCenterX),
        roofBaseY + ridgeH * 0.5,
        toZ(roofCenterZ + side * (halfSpan * 0.5))
      );
      slope.rotation.x = side * slopeAng;
      slope.castShadow = true;
      slope.receiveShadow = true;
      group.add(slope);
    }
    // Cumeeira + oitões triangulares creme fechando as pontas Leste e Oeste sob o telhado (sem fresta!)
    addBox(roofCenterX - roofW / 2, roofBaseY + ridgeH - 0.06, roofCenterZ - 0.16, roofW, 0.18, 0.32, terracottaRoofMat, false, true);
    {
      const gableHalf = (houseD - 0.8) / 2;
      const gShape = new THREE.Shape();
      gShape.moveTo(-gableHalf, 0);
      gShape.lineTo(gableHalf, 0);
      gShape.lineTo(0, ridgeH);
      gShape.closePath();
      const gGeo = new THREE.ExtrudeGeometry(gShape, { depth: 0.22, bevelEnabled: false });
      gGeo.rotateY(Math.PI / 2);
      for (const gx of [X_WEST + 1.2, X_HOUSE_END - 0.42]) {
        const gMesh = new THREE.Mesh(gGeo, M.creamPlaster);
        gMesh.position.set(toX(gx), roofBaseY, toZ(roofCenterZ));
        gMesh.castShadow = true;
        gMesh.receiveShadow = true;
        group.add(gMesh);
      }
    }
    // Caibros escuros de madeira no beiral Leste (voltado para a piscina — Foto 2 topo!)
    addBox(X_HOUSE_END - 0.1, MAIN_Y + 2.68, houseZ0 - 0.35, 1.15, 0.14, 3.60, M.darkWood, true, true);
    // Aba lateral inclinada do telhado cobrindo a varandinha Leste (Foto 2 topo!)
    const eaveRoof = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 4.10), terracottaRoofMat);
    eaveRoof.position.set(toX(X_HOUSE_END + 0.65), MAIN_Y + 3.02, toZ(houseZ0 + 1.65));
    eaveRoof.rotation.z = -0.34;
    eaveRoof.castShadow = true;
    group.add(eaveRoof);

    // === VARANDINHA RÚSTICA EM BALANÇO VOLTADA PARA A PISCINA (FOTO 2 DIREITA!) ===
    {
      const vx0 = X_HOUSE_END;
      const vw = 1.65;
      const vz0 = houseZ0 + 0.35;
      const vd = 2.55;
      // Laje com a icônica borda pintada de verde-bandeira (#397c43)!
      addBox(vx0, MAIN_Y - 0.22, vz0, vw, 0.22, vd, M.balconyGreenEdge, true, true);
      addBox(vx0 + 0.04, MAIN_Y - 0.01, vz0 + 0.04, vw - 0.08, 0.03, vd - 0.08, M.deckTile, false, true);
      // Pilar branco de sustentação na quina Norte-Leste da varandinha (Foto 2!)
      addBox(vx0 + vw - 0.38, DECK_Y, vz0 + 0.08, 0.34, (MAIN_Y - 0.22) - DECK_Y, 0.34, M.whiteTrim, true, true);
      // Guarda-corpo rústico em madeira maciça (postes grossos + 2 travessas horizontais)
      const railH = 0.94;
      for (const [rx, rz] of [
        [vx0 + vw - 0.10, vz0 + 0.06],
        [vx0 + vw - 0.10, vz0 + vd - 0.14],
        [vx0 + 0.06, vz0 + 0.06],
        [vx0 + 0.06, vz0 + vd - 0.14],
      ]) {
        addBox(rx, MAIN_Y, rz, 0.10, railH, 0.10, M.rusticWood, true, true);
      }
      // Corrimãos superiores + travessas médias (frente Leste e laterais Norte/Sul)
      addBox(vx0 + vw - 0.11, MAIN_Y + railH - 0.08, vz0 + 0.05, 0.12, 0.08, vd - 0.10, M.rusticWood, true, true);
      addBox(vx0 + vw - 0.09, MAIN_Y + 0.44, vz0 + 0.08, 0.08, 0.07, vd - 0.16, M.rusticWood, true, true);
      for (const rz of [vz0 + 0.05, vz0 + vd - 0.14]) {
        addBox(vx0 + 0.05, MAIN_Y + railH - 0.08, rz, vw - 0.10, 0.08, 0.11, M.rusticWood, true, true);
        addBox(vx0 + 0.08, MAIN_Y + 0.44, rz + 0.02, vw - 0.16, 0.07, 0.08, M.rusticWood, true, true);
      }
    }

    // === SUV BRANCO ESTACIONADO SOB A CASA / AO LADO DO PILAR DA VARANDINHA (FOTOS 2 E 3!) ===
    {
      const suv = new THREE.Group();
      suv.position.set(toX(1.35), DECK_Y + 0.04, toZ(15.65));
      // Frente voltada para Norte (-Z), exatamente como aparece no canto das Fotos 2 e 3!
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.68, 4.45), M.carWhite);
      body.position.y = 0.60;
      body.castShadow = true;
      suv.add(body);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.56, 2.35), M.carWhite);
      cabin.position.set(0, 1.18, 0.25);
      cabin.castShadow = true;
      suv.add(cabin);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(1.69, 0.44, 2.15), M.carGlass);
      glass.position.set(0, 1.17, 0.25);
      suv.add(glass);
      // Grade dianteira esportiva preta (Foto 2 canto inferior direito!)
      const grille = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.34, 0.08), M.carGrille);
      grille.position.set(0, 0.54, -2.22);
      suv.add(grille);
      for (const [wx, wz] of [[-0.88, 1.35], [0.88, 1.35], [-0.88, -1.35], [0.88, -1.35]]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.24, 14), M.tire);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.32, wz);
        suv.add(w);
      }
      group.add(suv);
    }

    // === ESCADARIA EXTERNA COM BALAUSTRADA BRANCA TORNEADA (FOTO 3!) ===
    {
      const steps = 16;
      const sxStart = 0.1;  // começa no patamar inferior do deck (y = DECK_Y)
      const sxEnd = -5.2;   // sobe até a porta principal em MAIN_Y
      const stairZ = 12.95;
      const stairD = 1.20;
      const stepW = (sxStart - sxEnd) / steps;
      const stepH = (MAIN_Y - DECK_Y) / steps;

      for (let i = 0; i < steps; i++) {
        const x0 = sxStart - (i + 1) * stepW;
        const yTop = DECK_Y + (i + 1) * stepH;
        addBox(x0, DECK_Y, stairZ, stepW + 0.02, yTop - DECK_Y, stairD, M.whiteTrim, true, true);
        addBox(x0, yTop - 0.02, stairZ, stepW, 0.03, stairD, M.deckTile, false, true);

        // Balaústre torneado branco na borda Norte da escada (Foto 3!)
        const bx = x0 + stepW * 0.5;
        const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.044, 0.68, 8), M.whiteTrim);
        bal.position.set(toX(bx), yTop + 0.34, toZ(stairZ + 0.08));
        bal.castShadow = true;
        group.add(bal);
      }
      // Corrimão inclinado branco sobre os balaústres
      const p1 = new THREE.Vector3(toX(sxStart), DECK_Y + 0.72, toZ(stairZ + 0.08));
      const p2 = new THREE.Vector3(toX(sxEnd), MAIN_Y + 0.72, toZ(stairZ + 0.08));
      const railLen = p1.distanceTo(p2);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(railLen, 0.08, 0.14), M.whiteTrim);
      rail.position.copy(p1).add(p2).multiplyScalar(0.5);
      rail.rotation.z = -Math.atan2(MAIN_Y - DECK_Y, sxStart - sxEnd);
      rail.castShadow = true;
      group.add(rail);
    }

    // Muro de pedra branca + portão marrom na frente da Rua Monsenhor Gaspar Sadoc (X = -18.55, nível UPPER_Y)
    addBox(-18.55, UPPER_Y, 12.6, 0.28, 2.35, 13.6, M.whiteStoneWall, true, true);
    addBox(-18.62, UPPER_Y, 17.5, 0.12, 2.25, 2.4, M.darkWood, true, false);
  }

  // =========================================================================
  // 3. DECK ELEVADO DA PISCINA (LADO LESTE, X = +2.2..+15.2, Y = DECK_Y — FOTOS 1 E 2!)
  // =========================================================================
  {
    // Lajota cerâmica terracota ao redor do tanque da piscina (4 faixas para deixar o vão da piscina aberto!)
    addBox(X_HOUSE_END, DECK_Y - 0.03, Z_NORTH, poolX0 - X_HOUSE_END, 0.05, TOTAL_D, M.deckTile, false, true);
    addBox(poolX1, DECK_Y - 0.03, Z_NORTH, X_EAST - poolX1, 0.05, TOTAL_D, M.deckTile, false, true);
    addBox(poolX0, DECK_Y - 0.03, Z_NORTH, poolX1 - poolX0, 0.05, poolZ0 - Z_NORTH, M.deckTile, false, true);
    addBox(poolX0, DECK_Y - 0.03, poolZ1, poolX1 - poolX0, 0.05, Z_SOUTH - poolZ1, M.deckTile, false, true);

    // Canaleta fina escura de drenagem ao lado da varandinha (Foto 2!)
    addBox(4.35, DECK_Y + 0.015, Z_NORTH + 0.4, 0.14, 0.01, TOTAL_D - 0.8, M.drainGrate, false, true);

    // === PISCINA RETANGULAR COM FAIXAS CONCÊNTRICAS AZUL-ROYAL E AZUL-CELESTE (FOTOS 1 E 2!) ===
    {
      const pw = poolX1 - poolX0;
      const pd = poolZ1 - poolZ0;
      const waterY = DECK_Y - 0.14;

      // Fundo da piscina com a textura icônica de listras concêntricas azuis
      const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(pw, pd), M.poolFloor);
      floorMesh.rotation.x = -Math.PI / 2;
      floorMesh.position.set(toX((poolX0 + poolX1) / 2), DECK_Y - poolDepth + 0.02, toZ((poolZ0 + poolZ1) / 2));
      floorMesh.receiveShadow = true;
      group.add(floorMesh);

      // Paredes internas azuis da piscina
      addBox(poolX0, DECK_Y - poolDepth, poolZ0, pw, poolDepth, 0.06, M.poolSideBlue, false, true);
      addBox(poolX0, DECK_Y - poolDepth, poolZ1 - 0.06, pw, poolDepth, 0.06, M.poolSideBlue, false, true);
      addBox(poolX0, DECK_Y - poolDepth, poolZ0, 0.06, poolDepth, pd, M.poolSideBlue, false, true);
      addBox(poolX1 - 0.06, DECK_Y - poolDepth, poolZ0, 0.06, poolDepth, pd, M.poolSideBlue, false, true);

      // Degraus internos no canto Sudeste da piscina (perto da churrasqueira — Foto 1!)
      addBox(poolX1 - 1.15, DECK_Y - 0.65, poolZ1 - 0.95, 1.08, 0.30, 0.88, M.poolSideBlue, false, true);
      addBox(poolX1 - 0.78, DECK_Y - 0.38, poolZ1 - 0.62, 0.72, 0.25, 0.56, M.poolSideBlue, false, true);

      // Superfície de água azul cristalina translúcida
      const water = new THREE.Mesh(new THREE.PlaneGeometry(pw - 0.12, pd - 0.12), M.poolWater);
      water.rotation.x = -Math.PI / 2;
      water.position.set(toX((poolX0 + poolX1) / 2), waterY, toZ((poolZ0 + poolZ1) / 2));
      group.add(water);

      // Borda perimetral em pedra bege clara (coping 0,34 m — Fotos 1 e 2!)
      const cW = 0.34;
      addBox(poolX0 - cW, DECK_Y, poolZ0 - cW, pw + cW * 2, 0.045, cW, M.poolCoping, false, true);
      addBox(poolX0 - cW, DECK_Y, poolZ1, pw + cW * 2, 0.045, cW, M.poolCoping, false, true);
      addBox(poolX0 - cW, DECK_Y, poolZ0, cW, 0.045, pd, M.poolCoping, false, true);
      addBox(poolX1, DECK_Y, poolZ0, cW, 0.045, pd, M.poolCoping, false, true);

      // Escada dupla curva em aço inox na borda Norte da piscina (bem em frente ao chuveirão — Foto 1!)
      const ladZ = poolZ0 - 0.10;
      for (const lx of [poolX0 + 2.35, poolX0 + 2.85]) {
        const railCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(toX(lx), DECK_Y + 0.04, toZ(ladZ - 0.22)),
          new THREE.Vector3(toX(lx), DECK_Y + 0.64, toZ(ladZ - 0.18)),
          new THREE.Vector3(toX(lx), DECK_Y + 0.68, toZ(ladZ + 0.18)),
          new THREE.Vector3(toX(lx), DECK_Y - 0.72, toZ(ladZ + 0.24)),
        ]);
        const rail = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 14, 0.022, 8, false), M.chrome);
        rail.castShadow = true;
        group.add(rail);
      }
      for (const stepY of [DECK_Y - 0.22, DECK_Y - 0.50]) {
        addBox(poolX0 + 2.36, stepY, ladZ + 0.21, 0.48, 0.025, 0.06, M.chrome, false, false);
      }

      // Iluminação subaquática suave (acende no modo Noite!)
      const pLight = new THREE.PointLight('#38bdf8', 0.0, 9.5, 1.5);
      pLight.position.set(toX((poolX0 + poolX1) / 2), DECK_Y + 0.35, toZ((poolZ0 + poolZ1) / 2));
      group.add(pLight);
      poolLights.push(pLight);
    }

    // === NICHO DO CHUVEIRÃO NO MURO NORTE COM TIJOLO APARENTE NO TOPO (FOTO 1 ESQUERDA!) ===
    {
      const shX = 10.65;
      const shZ = Z_NORTH + 0.08;
      // Parede do chuveirão em reboco branco + topo de tijolinho aparente e lajinha de concreto
      addBox(shX, DECK_Y, shZ, 1.45, 2.25, 0.52, M.deckWall, true, true);
      addBox(shX - 0.02, DECK_Y + 2.25, shZ - 0.04, 1.49, 0.32, 0.60, M.brick, true, true);
      addBox(shX - 0.04, DECK_Y + 2.57, shZ - 0.06, 1.53, 0.08, 0.64, M.concreteCap, true, true);
      // Cano cromado + ducha redonda apontada para o deck da piscina
      addBox(shX + 0.68, DECK_Y + 1.98, shZ + 0.52, 0.04, 0.04, 0.38, M.chrome, false, false);
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.05, 12), M.chrome);
      head.position.set(toX(shX + 0.70), DECK_Y + 1.93, toZ(shZ + 0.88));
      group.add(head);
    }

    // === QUIOSQUE DE CHURRASQUEIRA NO CANTO SUDESTE (FOTOS 1 E 2!) ===
    {
      const kx0 = 11.75;
      const kz0 = 22.45;
      const kw = 3.15;
      const kd = 2.95;
      const pillarH = 2.38;

      // 4 pilares revestidos em pedra escura com rejunte branco (super marcante nas Fotos 1 e 2!)
      for (const [px, pz] of [
        [kx0, kz0],
        [kx0 + kw - 0.38, kz0],
        [kx0, kz0 + kd - 0.38],
        [kx0 + kw - 0.38, kz0 + kd - 0.38],
      ]) {
        addBox(px, DECK_Y, pz, 0.38, pillarH, 0.38, M.darkStonePillar, true, true);
      }

      // Churrasqueira de tijolinho + bancada lateral com tampo de pedra
      addBox(kx0 + 0.45, DECK_Y, kz0 + 1.45, 1.35, 0.92, 0.95, M.brick, true, true);
      addBox(kx0 + 0.42, DECK_Y + 0.92, kz0 + 1.42, 1.41, 0.06, 1.01, M.concreteCap, true, true);
      addBox(kx0 + 0.55, DECK_Y + 0.98, kz0 + 1.55, 1.15, 1.35, 0.78, M.brick, true, true);
      addBox(kx0 + 0.68, DECK_Y + 1.05, kz0 + 1.48, 0.88, 0.68, 0.25, M.bbqHearth, false, false);
      // Bancada lateral de apoio à esquerda/frente
      addBox(kx0 + 0.08, DECK_Y, kz0 + 0.38, 0.56, 0.88, 1.45, M.brick, true, true);
      addBox(kx0 + 0.05, DECK_Y + 0.88, kz0 + 0.34, 0.62, 0.06, 1.52, M.concreteCap, true, true);

      // Telhado colonial terracota 4 águas (pirâmide quadrada) + chaminézinha no topo!
      const roofRad = Math.max(kw, kd) * 0.80;
      const roofCone = new THREE.Mesh(new THREE.ConeGeometry(roofRad, 1.25, 4), terracottaRoofMat);
      roofCone.rotation.y = Math.PI / 4;
      roofCone.position.set(toX(kx0 + kw / 2), DECK_Y + pillarH + 0.62, toZ(kz0 + kd / 2));
      roofCone.castShadow = true;
      roofCone.receiveShadow = true;
      group.add(roofCone);
      // Chaminézinha de tijolo no pico do telhado
      addBox(kx0 + kw / 2 - 0.20, DECK_Y + pillarH + 1.05, kz0 + kd / 2 - 0.20, 0.40, 0.34, 0.40, M.brick, true, true);
    }

    // === MUROS PERIMETRAIS DO DECK DA PISCINA (FOTOS 1, 2 E 3!) ===
    // Muro Leste (beira da Rua de Baixo, altura ~1,32 m sobre o deck)
    addBox(X_EAST - 0.18, DECK_Y, Z_NORTH, 0.18, 1.32, TOTAL_D, M.deckWall, true, true);
    // Muro Sul (altura ~1,55 m sobre o deck + trecho em rampa triangular subindo até a casa — Foto 2!)
    addBox(X_HOUSE_END, DECK_Y, Z_SOUTH - 0.18, X_EAST - X_HOUSE_END, 1.55, 0.18, M.deckWall, true, true);
    {
      const wingShape = new THREE.Shape();
      wingShape.moveTo(0, 0);
      wingShape.lineTo(3.4, 0);
      wingShape.lineTo(0, 2.85);
      wingShape.closePath();
      const wg = new THREE.ExtrudeGeometry(wingShape, { depth: 0.18, bevelEnabled: false });
      const wm = new THREE.Mesh(wg, M.deckWall);
      wm.position.set(toX(X_HOUSE_END), DECK_Y + 1.55, toZ(Z_SOUTH - 0.18));
      wm.castShadow = true;
      wm.receiveShadow = true;
      group.add(wm);
    }
    // Muro Norte divisório elevado ao longo do deck da piscina (com degrau característico visto na Foto 1!)
    // + trecho em rampa branca acompanhando a escadaria externa até o topo da Rua de Cima (Foto 3!)
    {
      const slopeLenX = 8.6; // de X = -6.4 (alto) até X = +2.2 (nível do muro do deck)
      const s = new THREE.Shape();
      s.moveTo(0, 0);
      s.lineTo(slopeLenX, 0);
      s.lineTo(slopeLenX, 1.38);
      s.lineTo(0, (UPPER_Y + 1.65) - DECK_Y);
      s.closePath();
      const sg = new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: false });
      const sm = new THREE.Mesh(sg, M.deckWall);
      sm.position.set(toX(X_HOUSE_END - slopeLenX), DECK_Y, toZ(Z_NORTH));
      sm.castShadow = true;
      sm.receiveShadow = true;
      group.add(sm);
      // Continuação plana alta do muro até a Rua Monsenhor Gaspar Sadoc (X = -15.5..-6.4)
      addBox(X_WEST, DECK_Y, Z_NORTH, (X_HOUSE_END - slopeLenX) - X_WEST, (UPPER_Y + 1.65) - DECK_Y, 0.18, M.deckWall, true, true);
    }
    addBox(X_HOUSE_END, DECK_Y, Z_NORTH, 5.2, 1.38, 0.18, M.deckWall, true, true);
    addBox(X_HOUSE_END + 5.2, DECK_Y, Z_NORTH, 3.25, 1.75, 0.18, M.deckWall, true, true);
    addBox(12.10, DECK_Y, Z_NORTH, X_EAST - 12.10, 1.48, 0.18, M.deckWall, true, true);

    // === MOBILIÁRIO E DETALHES REAIS DO DECK (FOTOS 1 E 2!) ===
    // Espreguiçadeira branca encostada no muro Leste (Foto 1 centro-superior!)
    {
      const lx = X_EAST - 1.35;
      const lz = 18.8;
      addBox(lx - 0.60, DECK_Y + 0.30, lz - 0.32, 1.25, 0.06, 0.64, M.whitePlastic, true, true);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.64), M.whitePlastic);
      back.position.set(toX(lx + 0.85), DECK_Y + 0.56, toZ(lz));
      back.rotation.z = 0.72;
      back.castShadow = true;
      group.add(back);
      for (const [ox, oz] of [[-0.50, -0.26], [-0.50, 0.26], [0.50, -0.26], [0.50, 0.26]]) {
        addBox(lx + ox, DECK_Y, lz + oz, 0.05, 0.30, 0.05, M.whitePlastic, false, false);
      }
    }

    // Varal de chão branco dobrável no canto Sul-Oeste da churrasqueira (Foto 1 direita & Foto 2 fundo!)
    addBox(8.6, DECK_Y + 0.82, Z_SOUTH - 1.05, 1.25, 0.03, 0.55, M.whitePlastic, false, false);
    addBox(8.9, DECK_Y, Z_SOUTH - 0.80, 0.04, 0.84, 0.04, M.whitePlastic, false, false);
    addBox(9.5, DECK_Y, Z_SOUTH - 0.80, 0.04, 0.84, 0.04, M.whitePlastic, false, false);

    // Banquinhos brancos ao redor da piscina (Fotos 1 e 2!)
    addWhiteStool(6.05, DECK_Y, 14.30);
    addWhiteStool(10.85, DECK_Y, 22.05);
    addWhiteStool(7.65, DECK_Y, 23.15);

    // Vasos de plantas + palmeirinha branca encostada no muro perto da varandinha (Fotos 1 e 2!)
    addPottedPlant(4.65, DECK_Y, Z_NORTH + 0.58, 1.35, true, true);  // palmeirinha em vaso branco
    addPottedPlant(4.05, DECK_Y, Z_NORTH + 1.65, 0.85, false, true);
    addPottedPlant(4.25, DECK_Y, Z_SOUTH - 0.85, 0.95, false, true);
    addPottedPlant(14.35, DECK_Y, 14.3, 0.95, false, false);
    addPottedPlant(14.35, DECK_Y, 16.0, 0.90, false, true);
    addPottedPlant(14.35, DECK_Y, 17.5, 0.85, false, false);
    addPottedPlant(14.35, DECK_Y, 20.4, 0.92, false, true);
    addPottedPlant(10.5, DECK_Y, Z_SOUTH - 0.65, 0.85, false, true);
    addPottedPlant(9.2, DECK_Y, Z_SOUTH - 0.65, 0.82, false, false);
  }

  // =========================================================================
  // 4. JARDIM NO NOSSO RECUO SUL (JASMIM-MANGA COM FLORES BRANCAS + PALMEIRINHAS — FOTOS 1 E 3!)
  // =========================================================================
  {
    // Canteiro / arbusto frondoso de jasmim-manga com cachos de flores brancas encostado no muro (Foto 1 primeiro plano!)
    const jx = 7.4;
    const jz = 11.45;
    addBox(jx - 1.35, 0.0, jz - 0.95, 2.70, 0.42, 1.90, M.whiteTrim, true, true);
    addBox(jx - 1.25, 0.38, jz - 0.85, 2.50, 0.08, 1.70, M.soil, false, true);
    const rand = seededRand(1945);
    const leafMats = [M.leafDark, M.leafMid, M.leafLight];
    const puffs = [
      [0.0, 1.85, 0.0, 1.05],
      [-0.78, 1.48, 0.32, 0.82],
      [0.82, 1.55, -0.25, 0.85],
      [0.25, 2.35, 0.22, 0.78],
      [-0.45, 2.10, -0.45, 0.76],
      [0.55, 1.95, 0.55, 0.70],
    ];
    puffs.forEach(([ox, oy, oz, rad], idx) => {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), leafMats[idx % leafMats.length]);
      m.position.set(toX(jx + ox), oy, toZ(jz + oz));
      m.castShadow = true;
      group.add(m);
    });
    // Cachos de flores brancas sobre a copa (exatamente como na Foto 1!)
    for (let f = 0; f < 32; f++) {
      const ang = rand() * Math.PI * 2;
      const rad = 0.25 + rand() * 1.15;
      const fy = 1.65 + rand() * 1.25;
      const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), M.whiteFlower);
      fl.position.set(toX(jx + Math.cos(ang) * rad), fy, toZ(jz + Math.sin(ang) * rad));
      group.add(fl);
    }
  }

  // === CONTROLE DE ILUMINAÇÃO DIA / TARDE / NOITE ===
  function setLighting(preset) {
    const isNight = preset === 'night';
    const isSunset = preset === 'sunset';

    M.windowGlassLit.emissiveIntensity = isNight ? 0.65 : isSunset ? 0.16 : 0.0;
    M.windowGlassLit.needsUpdate = true;

    const poolInt = isNight ? 2.4 : isSunset ? 0.55 : 0.0;
    for (const pt of poolLights) {
      pt.intensity = poolInt;
    }
  }

  return { group, setLighting };
}
