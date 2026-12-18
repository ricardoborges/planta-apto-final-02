import * as THREE from 'three';

/**
 * Edifício Vista Alegre — Prédio Vizinho Norte (frente da Sala/Varanda do Ed. João Paulo I)
 * Modelagem arquitetônica fiel em escala real (1:1 em metros) baseada nas 6 fotos reais:
 *  - Fachada em reboco branco-gelo com alas laterais de faixas horizontais brancas (cantos arredondados)
 *    alternadas com faixas azul-ardósia e friso vertical azul-petróleo nas quinas.
 *  - Duas colunas simétricas de sacadas escultóricas em concreto azul-petróleo/turquesa (#12828c)
 *    alternando em xadrez a cada pavimento: floreira chanfrada em balanço (com plantas, cactos,
 *    flores brancas e trepadeira pendente) + marquise inclinada a ~42° sobre o andar inferior.
 *  - 3º Pavimento (ala Leste): amplo terraço aberto de lazer / salão de festas recuado com forro
 *    de madeira ripada, guarda-corpo branco de vidro, cadeiras brancas empilhadas, sofá, mesas e churrasqueira.
 *  - Torre central de escadaria recuada com coluna de janelas verticais estreitas (grade inferior +
 *    folha superior basculante/maxim-ar entreaberta), tubo de queda branco e passagem inferior.
 *  - Ala Oeste com garagem de subsolo em concreto branco desgastado (5 frestas verticais de ventilação,
 *    grade quadrada e porta), deck superior de estacionamento com carros brancos e cobertura ondulada
 *    metálica branca inclinada.
 *  - Pátio gramado/terra batida no recuo inferior com calçada de proteção, caixa de inspeção,
 *    caminho de bloquetes e árvores tropicais frondosas no jardim Leste.
 */

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makePlasterTexture(baseHex = '#eeebe4', seed = 1301, weather = 0.08) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  const rand = seededRand(seed);
  for (let i = 0; i < 3200; i++) {
    const shade = Math.floor((rand() - 0.5) * 18);
    ctx.fillStyle = `rgba(${128 + shade}, ${126 + shade}, ${120 + shade}, ${0.04 + rand() * weather})`;
    ctx.fillRect(rand() * 256, rand() * 256, 2 + rand() * 3, 2 + rand() * 3);
  }
  // Sutis escorridos verticais de chuva típicos de fachada litorânea
  for (let i = 0; i < 24; i++) {
    const x = rand() * 256;
    const h = 40 + rand() * 140;
    const g = ctx.createLinearGradient(x, 0, x, h);
    g.addColorStop(0, `rgba(92, 90, 82, ${weather * 0.7})`);
    g.addColorStop(1, 'rgba(92, 90, 82, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, rand() * 80, 2 + rand() * 5, h);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTealConcreteTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#128590';
  ctx.fillRect(0, 0, 256, 256);
  const rand = seededRand(7741);
  for (let i = 0; i < 2600; i++) {
    const d = Math.floor((rand() - 0.5) * 24);
    ctx.fillStyle = `rgba(${18 + d}, ${133 + d}, ${144 + d}, 0.24)`;
    ctx.fillRect(rand() * 256, rand() * 256, 3, 3);
  }
  // Leves marcas sutis de intempérie / água nas superfícies inclinadas
  for (let i = 0; i < 18; i++) {
    const x = rand() * 256;
    ctx.fillStyle = 'rgba(220, 232, 234, 0.08)';
    ctx.fillRect(x, rand() * 180, 2 + rand() * 4, 24 + rand() * 70);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWoodSlatTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#563621';
  ctx.fillRect(0, 0, 256, 256);
  const planks = 12;
  const ph = 256 / planks;
  const rand = seededRand(5192);
  for (let i = 0; i < planks; i++) {
    const v = Math.floor((rand() - 0.5) * 22);
    ctx.fillStyle = `rgb(${88 + v}, ${55 + Math.floor(v * 0.7)}, ${34 + Math.floor(v * 0.5)})`;
    ctx.fillRect(0, i * ph + 1, 256, ph - 2);
    ctx.fillStyle = 'rgba(24, 12, 6, 0.55)';
    ctx.fillRect(0, i * ph, 256, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCurtainedWindowTexture(isLit = false, seed = 211) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d');
  const rand = seededRand(seed);

  if (isLit) {
    const g = ctx.createLinearGradient(0, 0, 0, 192);
    g.addColorStop(0, '#ffe8b0');
    g.addColorStop(1, '#e8b665');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 192);
  } else {
    const g = ctx.createLinearGradient(0, 0, 256, 192);
    g.addColorStop(0, '#46525c');
    g.addColorStop(0.5, '#343e48');
    g.addColorStop(1, '#586774');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 192);
  }

  // Pregas verticais sutis de cortina voil atrás do vidro (como nas fotos 1, 2, 3)
  for (let x = 0; x < 256; x += 14) {
    const alpha = isLit ? 0.14 + rand() * 0.10 : 0.12 + rand() * 0.12;
    ctx.fillStyle = isLit ? `rgba(255, 250, 232, ${alpha})` : `rgba(195, 205, 212, ${alpha})`;
    ctx.fillRect(x, 0, 7, 192);
  }

  // Reflexo diagonal suave no vidro
  if (!isLit) {
    ctx.fillStyle = 'rgba(215, 232, 245, 0.12)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(115, 0);
    ctx.lineTo(42, 192);
    ctx.lineTo(0, 192);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSafetyNetTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  ctx.strokeStyle = 'rgba(235, 235, 230, 0.58)';
  ctx.lineWidth = 1.6;
  const step = 16;
  for (let i = -128; i <= 256; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 128, 128);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i + 128, 0);
    ctx.lineTo(i, 128);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeNeighborYardTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  // Base de terra batida avermelhada/marrom + manchas densas de grama (idêntico às fotos 1, 5 e 6!)
  ctx.fillStyle = '#6f553c';
  ctx.fillRect(0, 0, 512, 512);
  const rand = seededRand(9044);
  for (let i = 0; i < 650; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 10 + rand() * 32;
    const gTone = rand();
    ctx.fillStyle = gTone > 0.35
      ? `rgba(${64 + Math.floor(rand() * 26)}, ${92 + Math.floor(rand() * 34)}, ${46 + Math.floor(rand() * 18)}, ${0.42 + rand() * 0.40})`
      : `rgba(${104 + Math.floor(rand() * 24)}, ${82 + Math.floor(rand() * 20)}, ${56 + Math.floor(rand() * 16)}, 0.45)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Pontinhos claros de folhinhas/florzinhas caídas na grama (foto 1)
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = 'rgba(225, 224, 210, 0.36)';
    ctx.fillRect(rand() * 512, rand() * 512, 2.5, 2.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePaverWalkTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#5c594f';
  ctx.fillRect(0, 0, 256, 256);
  const rand = seededRand(4120);
  const cols = 8;
  const rows = 16;
  const cw = 256 / cols;
  const rh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let k = -1; k <= cols; k++) {
      const t = 158 + Math.floor(rand() * 34);
      ctx.fillStyle = `rgb(${t + 8}, ${t + 2}, ${t - 10})`;
      ctx.fillRect(k * cw + off + 1.5, r * rh + 1.5, cw - 3, rh - 3);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGarageWallTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e2dfd8';
  ctx.fillRect(0, 0, 256, 256);
  const rand = seededRand(6183);
  // Manchas suaves de umidade/desgaste no concreto pintado de branco (como na foto 4!)
  for (let i = 0; i < 42; i++) {
    const x = rand() * 256;
    const h = 60 + rand() * 190;
    const g = ctx.createLinearGradient(x, 0, x, h);
    g.addColorStop(0, 'rgba(84, 82, 74, 0.22)');
    g.addColorStop(1, 'rgba(84, 82, 74, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, rand() * 40, 3 + rand() * 12, h);
  }
  // Base levemente escurecida próxima ao piso
  const botGrad = ctx.createLinearGradient(0, 190, 0, 256);
  botGrad.addColorStop(0, 'rgba(72, 70, 62, 0)');
  botGrad.addColorStop(1, 'rgba(72, 70, 62, 0.26)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, 190, 256, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Constrói o Edifício Vista Alegre completo + garagem com telhado metálico branco +
 * pátio gramado + árvores frondosas no jardim Leste.
 */
export function buildVistaAlegre3D({
  parent,
  toX,
  toZ,
  GROUND_Y,
  LOWER_STREET_Y,
  UPPER_STREET_Y,
  NEIGHBOR_YARD_Y,
}) {
  const group = new THREE.Group();
  group.name = 'edificio-vista-alegre';
  parent.add(group);

  // Como `parent` (northNeighborCutaway) já tem pivô em y = GROUND_Y,
  // convertemos qualquer cota absoluta `yWorld` para relativa `yWorld - GROUND_Y`.
  const relY = (yWorld) => yWorld - GROUND_Y;
  const YARD = relY(NEIGHBOR_YARD_Y);
  const LOWER_Y = relY(LOWER_STREET_Y);
  const UPPER_Y = relY(UPPER_STREET_Y);
  const FLOOR_H = 2.80;

  const plasterTex = makePlasterTexture('#efece6', 1301, 0.08);
  const tealTex = makeTealConcreteTexture();
  const woodSlatTex = makeWoodSlatTexture();
  const winDayTex = makeCurtainedWindowTexture(false, 211);
  const winNightTex = makeCurtainedWindowTexture(true, 211);
  const netTex = makeSafetyNetTexture();
  const yardTex = makeNeighborYardTexture();
  const paverTex = makePaverWalkTexture();
  const garageWallTex = makeGarageWallTexture();

  const M = {
    plaster: new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.86 }),
    plasterWarm: new THREE.MeshStandardMaterial({ color: '#e6e2da', roughness: 0.88 }),
    teal: new THREE.MeshStandardMaterial({ map: tealTex, roughness: 0.72 }),
    tealDark: new THREE.MeshStandardMaterial({ color: '#0c6872', roughness: 0.78 }),
    slateBlue: new THREE.MeshStandardMaterial({ color: '#5f7996', roughness: 0.78 }),
    woodCeil: new THREE.MeshStandardMaterial({ map: woodSlatTex, roughness: 0.72 }),
    whiteMetal: new THREE.MeshStandardMaterial({ color: '#f3f5f7', roughness: 0.36, metalness: 0.28 }),
    corrugatedWhite: new THREE.MeshStandardMaterial({ color: '#f4f6f8', roughness: 0.34, metalness: 0.32, side: THREE.DoubleSide }),
    alumFrame: new THREE.MeshStandardMaterial({ color: '#b4bcc4', roughness: 0.38, metalness: 0.58 }),
    darkIron: new THREE.MeshStandardMaterial({ color: '#394048', roughness: 0.45, metalness: 0.65 }),
    balconyGlass: new THREE.MeshStandardMaterial({
      color: '#cfe3ee',
      roughness: 0.12,
      metalness: 0.20,
      transparent: true,
      opacity: 0.36,
    }),
    stairGlass: new THREE.MeshStandardMaterial({
      color: '#9bb4c4',
      roughness: 0.14,
      metalness: 0.35,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
    }),
    foilGlass: new THREE.MeshStandardMaterial({
      color: '#9aaab8',
      roughness: 0.22,
      metalness: 0.74,
    }),
    windowDay: new THREE.MeshStandardMaterial({ map: winDayTex, roughness: 0.20, metalness: 0.25 }),
    windowLit: new THREE.MeshStandardMaterial({
      map: winNightTex,
      emissive: new THREE.Color('#ffcb75'),
      emissiveIntensity: 0.0,
      roughness: 0.26,
    }),
    safetyNet: new THREE.MeshStandardMaterial({
      map: netTex,
      transparent: true,
      opacity: 0.52,
      roughness: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    balconyFloor: new THREE.MeshStandardMaterial({ color: '#d8d2c6', roughness: 0.74 }),
    terraceWall: new THREE.MeshStandardMaterial({ color: '#8f8b84', roughness: 0.90 }),
    darkVoid: new THREE.MeshStandardMaterial({ color: '#202428', roughness: 0.96 }),
    concreteApron: new THREE.MeshStandardMaterial({ color: '#9ca3aa', roughness: 0.90 }),
    garageWall: new THREE.MeshStandardMaterial({ map: garageWallTex, roughness: 0.90 }),
    garageDeck: new THREE.MeshStandardMaterial({ color: '#585d63', roughness: 0.92 }),
    roofSlab: new THREE.MeshStandardMaterial({ color: '#b2afa8', roughness: 0.92 }),
    yardSurface: new THREE.MeshStandardMaterial({ map: yardTex, roughness: 0.96 }),
    paverWalk: new THREE.MeshStandardMaterial({ map: paverTex, roughness: 0.92 }),
    soil: new THREE.MeshStandardMaterial({ color: '#3b2819', roughness: 0.98 }),
    leafDark: new THREE.MeshStandardMaterial({ color: '#264d29', roughness: 0.88 }),
    leafMid: new THREE.MeshStandardMaterial({ color: '#3b6d37', roughness: 0.85 }),
    leafLight: new THREE.MeshStandardMaterial({ color: '#588c48', roughness: 0.82 }),
    cactusGreen: new THREE.MeshStandardMaterial({ color: '#3d7244', roughness: 0.78 }),
    whiteFlower: new THREE.MeshStandardMaterial({ color: '#faf8f2', roughness: 0.72 }),
    trunk: new THREE.MeshStandardMaterial({ color: '#5e4836', roughness: 0.95 }),
    hammockFabric: new THREE.MeshStandardMaterial({ color: '#d6c8b2', roughness: 0.92, side: THREE.DoubleSide }),
    terraceWood: new THREE.MeshStandardMaterial({ color: '#a5764c', roughness: 0.68 }),
    terraceCloth: new THREE.MeshStandardMaterial({ color: '#e8e2d5', roughness: 0.88 }),
    terraceSofa: new THREE.MeshStandardMaterial({ color: '#ddd4c4', roughness: 0.90 }),
    terraceLightBulb: new THREE.MeshStandardMaterial({
      color: '#fff4d8',
      emissive: '#ffcf7d',
      emissiveIntensity: 0.15,
      roughness: 0.3,
    }),
    carWhite: new THREE.MeshStandardMaterial({ color: '#eceff2', roughness: 0.26, metalness: 0.38 }),
    carSilver: new THREE.MeshStandardMaterial({ color: '#d4d9de', roughness: 0.28, metalness: 0.52 }),
    carGlass: new THREE.MeshStandardMaterial({ color: '#222e3a', roughness: 0.12, metalness: 0.42 }),
    carBed: new THREE.MeshStandardMaterial({ color: '#24272b', roughness: 0.88 }),
    tire: new THREE.MeshStandardMaterial({ color: '#1b1d1f', roughness: 0.90 }),
  };

  const litWindowMeshes = [];
  const terracePointLights = [];
  const rand = seededRand(8402);

  function addBox(x, yBottom, z, w, h, d, mat, cast = true, receive = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(toX(x + w / 2), yBottom + h / 2, toZ(z + d / 2));
    m.castShadow = cast;
    m.receiveShadow = receive;
    group.add(m);
    return m;
  }

  /**
   * Extrusão no plano (Z, Y) ao longo do eixo X (de x0 até x0 + width).
   * Pontos `ptsZY` são pares [dz, dy] relativos a (zRef, yRef), onde +dz aponta para Sul (+Z, direção do nosso prédio).
   */
  function addProfileExtrudeX(x0, yRef, zRef, width, ptsZY, mat, cast = true, receive = true) {
    const shape = new THREE.Shape();
    ptsZY.forEach(([dz, dy], idx) => {
      if (idx === 0) shape.moveTo(dz, dy);
      else shape.lineTo(dz, dy);
    });
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false });
    // ExtrudeGeometry extruda ao longo de +Z local; rotacionando -PI/2 em Y:
    //   local +X (dz) -> world +Z (Sul!)
    //   local +Y (dy) -> world +Y (Cima!)
    //   local +Z (depth) -> world -X -> então ajustamos posição X para toX(x0 + width)!
    geo.rotateY(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(toX(x0 + width), yRef, toZ(zRef));
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    group.add(mesh);
    return mesh;
  }

  /**
   * Painel frontal horizontal branco com cantos suavemente arredondados (alas Leste e Oeste — Fotos 5 e 6!).
   */
  function addRoundedSpandrelPanel(x0, yBottom, zFront, w, h, thickness, radius, mat) {
    const r = Math.min(radius, w * 0.22, h * 0.22);
    const s = new THREE.Shape();
    s.moveTo(r, 0);
    s.lineTo(w - r, 0);
    s.quadraticCurveTo(w, 0, w, r);
    s.lineTo(w, h - r);
    s.quadraticCurveTo(w, h, w - r, h);
    s.lineTo(r, h);
    s.quadraticCurveTo(0, h, 0, h - r);
    s.lineTo(0, r);
    s.quadraticCurveTo(0, 0, r, 0);
    const geo = new THREE.ExtrudeGeometry(s, { depth: thickness, bevelEnabled: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(toX(x0), yBottom, toZ(zFront));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }

  /**
   * Janela residencial de correr em alumínio prata (2 folhas + peitoril + grade/rede opcional).
   */
  function addApartmentWindow(cx, yFloor, zFace, w = 1.62, h = 1.18, sill = 1.00, opts = {}) {
    const x0 = cx - w / 2;
    const y0 = yFloor + sill;
    const isLitCandidate = opts.canLight !== false && rand() < 0.45;
    const glassMat = opts.foil ? M.foilGlass : (isLitCandidate ? M.windowLit : M.windowDay);

    // Moldura recuada e peitoril de pedra
    addBox(x0 - 0.05, y0 - 0.05, zFace - 0.02, w + 0.10, 0.055, 0.14, M.plasterWarm, false, true);
    // Fundo/vidro da janela ligeiramente à frente da fachada (sem Z-fighting!)
    const pane = addBox(x0 + 0.04, y0 + 0.04, zFace + 0.006, w - 0.08, h - 0.08, 0.024, glassMat, false, false);
    if (isLitCandidate && !opts.foil) litWindowMeshes.push(pane);

    // Quadro de alumínio prata (topo, base, laterais e montante central)
    const fT = 0.045;
    addBox(x0, y0, zFace, w, fT, 0.055, M.alumFrame, false, false);
    addBox(x0, y0 + h - fT, zFace, w, fT, 0.055, M.alumFrame, false, false);
    addBox(x0, y0, zFace, fT, h, 0.055, M.alumFrame, false, false);
    addBox(x0 + w - fT, y0, zFace, fT, h, 0.055, M.alumFrame, false, false);
    addBox(cx - 0.022, y0 + fT, zFace + 0.005, 0.044, h - fT * 2, 0.05, M.alumFrame, false, false);

    // Grade vertical branca no térreo (Foto 1 — janela inferior esquerda)
    if (opts.bars) {
      const nBars = 8;
      for (let i = 1; i < nBars; i++) {
        const bx = x0 + (w * i) / nBars;
        addBox(bx - 0.008, y0 + 0.04, zFace + 0.045, 0.016, h - 0.08, 0.016, M.whiteMetal, false, false);
      }
      addBox(x0 + 0.04, y0 + h * 0.5, zFace + 0.045, w - 0.08, 0.018, 0.018, M.whiteMetal, false, false);
    }

    // Rede de proteção discreta (Foto 1 — 2º andar)
    if (opts.net) {
      const net = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.04, h - 0.04), M.safetyNet);
      net.position.set(toX(cx), y0 + h / 2, toZ(zFace + 0.068));
      group.add(net);
    }
  }

  /**
   * Guarda-corpo branco de alumínio com vidro transparente.
   */
  function addGlassGuardrail(x0, yBase, zPos, width, height = 1.02) {
    // Corrimão superior + trilho inferior + travessa intermediária fina
    addBox(x0, yBase + height - 0.055, zPos - 0.035, width, 0.055, 0.07, M.whiteMetal, true, true);
    addBox(x0, yBase + 0.02, zPos - 0.025, width, 0.04, 0.05, M.whiteMetal, false, true);
    // Painel de vidro
    addBox(x0 + 0.03, yBase + 0.06, zPos - 0.01, width - 0.06, height - 0.115, 0.02, M.balconyGlass, false, false);
    // Montantes verticais brancos
    const spans = Math.max(2, Math.round(width / 1.15));
    for (let i = 0; i <= spans; i++) {
      const px = x0 + (width * i) / spans - (i === spans ? 0.04 : 0);
      addBox(px, yBase, zPos - 0.03, 0.04, height, 0.06, M.whiteMetal, true, false);
    }
  }

  /**
   * Plantas, flores brancas, cactos ou trepadeira pendente dentro de uma floreira azul-petróleo!
   */
  function addPlanterFoliage(x0, ySoil, zFront, width, style = 'lush', seedOffset = 1) {
    const r = seededRand(3001 + seedOffset * 97);
    const zMid = zFront - 0.28;
    // Terra escura dentro da floreira
    addBox(x0 + 0.06, ySoil - 0.06, zFront - 0.50, width - 0.12, 0.07, 0.44, M.soil, false, true);

    const leafMats = [M.leafDark, M.leafMid, M.leafLight];
    const count = style === 'sparse' ? 4 : 7;
    for (let i = 0; i < count; i++) {
      const px = x0 + 0.18 + ((width - 0.36) * i) / Math.max(1, count - 1) + (r() - 0.5) * 0.10;
      const rad = (style === 'sparse' ? 0.16 : 0.22) + r() * 0.11;
      const puff = new THREE.Mesh(
        new THREE.DodecahedronGeometry(rad, 1),
        leafMats[i % leafMats.length]
      );
      puff.scale.set(1.05, 0.85 + r() * 0.45, 0.95);
      puff.position.set(toX(px), ySoil + rad * 0.65, toZ(zMid + (r() - 0.5) * 0.14));
      puff.castShadow = true;
      group.add(puff);
    }

    if (style === 'whiteFlowers') {
      // Floreira cheia de florzinhas brancas (Foto 1 — 2º andar!)
      for (let f = 0; f < 34; f++) {
        const fx = x0 + 0.12 + r() * (width - 0.24);
        const fy = ySoil + 0.12 + r() * 0.36;
        const fz = zMid - 0.16 + r() * 0.38;
        const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.036, 0), M.whiteFlower);
        fl.position.set(toX(fx), fy, toZ(fz));
        group.add(fl);
      }
    }

    if (style === 'cactusVine') {
      // Cacto colunar alto + longa trepadeira verde pendendo ~2,2 m sobre a borda (Foto 2 — 4º andar!)
      const cx = x0 + width * 0.62;
      const cStem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.92, 8), M.cactusGreen);
      cStem.position.set(toX(cx), ySoil + 0.44, toZ(zMid));
      cStem.castShadow = true;
      group.add(cStem);
      for (const [dx, dy, hArm] of [[-0.09, 0.36, 0.42], [0.09, 0.48, 0.35]]) {
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, hArm, 7), M.cactusGreen);
        arm.position.set(toX(cx + dx), ySoil + dy + hArm * 0.4, toZ(zMid));
        group.add(arm);
      }

      // Trepadeira pendente caindo dramaticamente pela lateral esquerda da floreira
      const vineX = x0 + 0.16;
      for (let k = 0; k < 18; k++) {
        const t = k / 17;
        const vr = 0.15 + (1 - Math.abs(t - 0.38)) * 0.18 + (r() - 0.5) * 0.05;
        const vy = ySoil + 0.35 - t * 2.15;
        const vx = vineX + (r() - 0.5) * 0.22;
        const vz = zFront + 0.06 + (r() - 0.5) * 0.12;
        const cl = new THREE.Mesh(
          new THREE.DodecahedronGeometry(vr, 1),
          leafMats[k % leafMats.length]
        );
        cl.scale.set(0.9, 1.2, 0.75);
        cl.position.set(toX(vx), vy, toZ(vz));
        cl.castShadow = true;
        group.add(cl);
      }
    }

    if (style === 'cactus') {
      // Cactos nas floreiras da ala Oeste (Foto 3!)
      for (const frac of [0.35, 0.68]) {
        const hC = 0.55 + r() * 0.40;
        const cStem = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, hC, 8), M.cactusGreen);
        cStem.position.set(toX(x0 + width * frac), ySoil + hC / 2, toZ(zMid));
        group.add(cStem);
      }
    }
  }

  /**
   * Rede de descanso pendurada dentro da sacada (Fotos 1 e 2!).
   */
  function addHammock(x0, yFloor, zMid, width) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(toX(x0 + 0.15), yFloor + 1.55, toZ(zMid - 0.25)),
      new THREE.Vector3(toX(x0 + width * 0.32), yFloor + 0.88, toZ(zMid + 0.05)),
      new THREE.Vector3(toX(x0 + width * 0.68), yFloor + 0.85, toZ(zMid + 0.08)),
      new THREE.Vector3(toX(x0 + width - 0.15), yFloor + 1.55, toZ(zMid - 0.22)),
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.14, 6, false), M.hammockFabric);
    tube.scale.set(1, 0.55, 1.35);
    group.add(tube);
  }

  /**
   * Sacada escultórica azul-petróleo (marca registrada do Edifício Vista Alegre!):
   * - `planterSide`: 'left' | 'right' | 'groundLeft' | 'openTerrace'
   * - Metade floreira chanfrada em balanço + metade marquise inclinada ~42° sobre o andar de baixo!
   */
  function addSculptedTealBalcony(x0, yFloor, zFace, bw, planterSide, opts = {}) {
    const hw = bw / 2;
    const recessD = 1.25;
    const zBack = zFace - recessD;

    // Piso cerâmico recuado da sacada + forro de madeira ripada no teto
    addBox(x0, yFloor - 0.16, zBack, bw, 0.16, recessD + 0.12, M.balconyFloor, true, true);
    addBox(x0, yFloor + FLOOR_H - 0.20, zBack, bw, 0.05, recessD + 0.08, M.woodCeil, false, true);

    // Paredes laterais internas do nicho da sacada
    addBox(x0, yFloor, zBack, 0.14, FLOOR_H - 0.16, recessD, M.plasterWarm, true, true);
    addBox(x0 + bw - 0.14, yFloor, zBack, 0.14, FLOOR_H - 0.16, recessD, M.plasterWarm, true, true);

    // Porta de correr de vidro/alumínio no fundo do nicho da sacada
    addBox(x0 + 0.14, yFloor, zBack - 0.06, bw - 0.28, FLOOR_H - 0.16, 0.10, M.plasterWarm, false, true);
    const doorW = bw - 0.56;
    const doorH = 2.12;
    const doorX = x0 + 0.28;
    const isLit = rand() < 0.42;
    const dPane = addBox(doorX + 0.04, yFloor + 0.04, zBack + 0.055, doorW - 0.08, doorH - 0.08, 0.025, isLit ? M.windowLit : M.windowDay, false, false);
    if (isLit) litWindowMeshes.push(dPane);
    addBox(doorX, yFloor, zBack + 0.045, doorW, 0.05, 0.06, M.whiteMetal, false, false);
    addBox(doorX, yFloor + doorH - 0.05, zBack + 0.045, doorW, 0.05, 0.06, M.whiteMetal, false, false);
    addBox(doorX, yFloor, zBack + 0.045, 0.05, doorH, 0.06, M.whiteMetal, false, false);
    addBox(doorX + doorW - 0.05, yFloor, zBack + 0.045, 0.05, doorH, 0.06, M.whiteMetal, false, false);
    addBox(x0 + bw / 2 - 0.025, yFloor + 0.05, zBack + 0.05, 0.05, doorH - 0.10, 0.06, M.whiteMetal, false, false);

    if (planterSide === 'openTerrace') {
      // Terraço de guarda-corpo branco reto (ex.: 3º andar da ala Oeste logo acima da garagem — Foto 3)
      addGlassGuardrail(x0 + 0.04, yFloor, zFace + 0.02, bw - 0.08, 1.02);
      return;
    }

    if (planterSide === 'groundLeft') {
      // Andar térreo (Floor 0, nível da grama — Foto 1 parte inferior):
      // Esquerda: floreira retangular azul-petróleo rente ao chão; Direita: mureta sólida azul-petróleo até o guarda-corpo!
      addBox(x0 - 0.02, yFloor, zFace, hw + 0.04, 0.56, 0.55, M.teal, true, true);
      addPlanterFoliage(x0, yFloor + 0.56, zFace + 0.55, hw, 'sparse', opts.seed || 10);
      addBox(x0 + hw, yFloor, zFace - 0.05, hw + 0.02, 1.08, 0.24, M.teal, true, true);
      addGlassGuardrail(x0 + 0.04, yFloor + 0.56, zFace + 0.02, bw - 0.08, 0.84);
      return;
    }

    // Perfis 3D escultóricos (plano Z-Y) idênticos às Fotos 1, 2, 3 e 4!
    // 1) Floreira chanfrada em balanço: face frontal vertical (+1,02 m) com fundo inclinado em chanfro ~45°
    const planterProfile = [
      [0.00, -0.34],
      [1.02, 0.24],
      [1.02, 0.94],
      [0.44, 0.94],
      [0.44, 0.44],
      [0.00, 0.00],
    ];
    // 2) Marquise / beiral inclinado ~42° cobrindo a floreira do andar inferior
    const slopeProfile = [
      [0.00, 0.08],
      [0.14, 0.08],
      [1.02, -0.84],
      [1.02, -1.04],
      [0.00, -0.22],
    ];

    const leftX = x0;
    const rightX = x0 + hw;

    if (planterSide === 'left') {
      addProfileExtrudeX(leftX - 0.02, yFloor, zFace, hw + 0.04, planterProfile, M.teal, true, true);
      addProfileExtrudeX(rightX, yFloor, zFace, hw + 0.02, slopeProfile, M.teal, true, true);
      addPlanterFoliage(leftX, yFloor + 0.92, zFace + 1.00, hw, opts.plantStyle || 'lush', opts.seed || 1);
    } else {
      addProfileExtrudeX(leftX - 0.02, yFloor, zFace, hw + 0.02, slopeProfile, M.teal, true, true);
      addProfileExtrudeX(rightX - 0.02, yFloor, zFace, hw + 0.04, planterProfile, M.teal, true, true);
      addPlanterFoliage(rightX, yFloor + 0.92, zFace + 1.00, hw, opts.plantStyle || 'lush', opts.seed || 2);
    }

    // Guarda-corpo branco de vidro correndo por trás da floreira e sobre o lado inclinado
    addGlassGuardrail(x0 + 0.04, yFloor + 0.06, zFace + 0.04, bw - 0.08, 0.98);

    // Rede de descanso e rede de proteção (Fotos 1 e 2!)
    if (opts.hammock) {
      addHammock(x0 + 0.12, yFloor, zFace - 0.45, bw - 0.24);
    }
    if (opts.net) {
      const netH = FLOOR_H - 0.26;
      const net = new THREE.Mesh(new THREE.PlaneGeometry(bw - 0.16, netH), M.safetyNet);
      net.position.set(toX(x0 + bw / 2), yFloor + 0.12 + netH / 2, toZ(zFace + 0.08));
      group.add(net);
    }
  }

  /**
   * Marquise azul-petróleo inclinada de LARGURA TOTAL (no topo acima do 6º andar e sob o Terraço do 3º andar — Fotos 1, 2, 3!).
   */
  function addFullTealCanopy(x0, yRef, zFace, bw, dropH = 1.10, projZ = 1.04) {
    const canopyProfile = [
      [0.00, 0.12],
      [0.18, 0.12],
      [projZ, -dropH + 0.22],
      [projZ, -dropH],
      [0.00, -0.24],
    ];
    addProfileExtrudeX(x0 - 0.02, yRef, zFace, bw + 0.04, canopyProfile, M.teal, true, true);
  }

  /**
   * Ala lateral característica (Leste e Oeste): faixas horizontais brancas com cantos arredondados
   * alternadas com faixas azul-ardósia + janelinhas horizontais + friso vertical azul-petróleo nas bordas!
   */
  function buildEndWing(x0, w, zFace, depth, side = 'east') {
    const totalH = FLOOR_H * 7 + 1.15;
    const zBack = zFace - depth;

    // Núcleo estrutural recuado em azul-ardósia (aparece nas faixas horizontais entre os painéis brancos!)
    addBox(x0 + 0.04, YARD, zBack, w - 0.08, totalH - 0.90, depth - 0.04, M.slateBlue, true, true);
    // Platibanda branca superior
    addBox(x0, YARD + FLOOR_H * 7, zBack, w, 1.15, depth, M.plaster, true, true);

    // Friso vertical azul-petróleo no encontro com a coluna de sacadas + na quina externa!
    const innerTrimX = side === 'east' ? x0 : x0 + w - 0.22;
    const outerTrimX = side === 'east' ? x0 + w - 0.18 : x0;
    addBox(innerTrimX, YARD, zFace - 0.04, 0.22, totalH - 0.25, 0.16, M.teal, true, true);
    addBox(outerTrimX, YARD, zFace - 0.12, 0.18, totalH, 0.20, M.teal, true, true);

    // Painéis horizontais brancos arredondados + janelas nas faixas azul-ardósia (7 pavimentos)
    for (let f = 0; f < 7; f++) {
      const fy = YARD + f * FLOOR_H;

      // Painel branco inferior de cada pavimento (canto arredondado — super visível nas Fotos 5 e 6!)
      const panelX = side === 'east' ? x0 + 0.22 : x0 + 0.18;
      const panelW = w - 0.40;
      const spandrelH = f === 3 && side === 'east' ? 0.92 : 1.78;
      addRoundedSpandrelPanel(panelX, fy + 0.05, zFace - 0.02, panelW, spandrelH, 0.10, 0.18, M.plaster);

      // Faixa lateral (face Leste/Oeste) acompanhando o mesmo padrão branco + azul-ardósia
      const sideX = side === 'east' ? x0 + w - 0.04 : x0 - 0.06;
      addBox(sideX, fy + 0.05, zBack + 0.25, 0.10, spandrelH, depth - 0.45, M.plaster, true, true);

      if (f === 3 && side === 'east') {
        // 3º andar (nível do Salão de Festas — Foto 2 canto inferior direito & Foto 5 canto superior esquerdo):
        // Grande janela ampla de vidro de correr de 3 folhas ocupando toda a faixa superior!
        const winW = panelW - 0.16;
        const winH = 1.74;
        const winX = panelX + 0.08;
        const winY = fy + 0.98;
        const pane = addBox(winX + 0.04, winY + 0.04, zFace - 0.03, winW - 0.08, winH - 0.08, 0.03, M.windowLit, false, false);
        litWindowMeshes.push(pane);
        addBox(winX, winY, zFace - 0.02, winW, 0.05, 0.06, M.alumFrame, false, false);
        addBox(winX, winY + winH - 0.05, zFace - 0.02, winW, 0.05, 0.06, M.alumFrame, false, false);
        for (const frac of [0, 0.34, 0.67, 1]) {
          addBox(winX + frac * (winW - 0.045), winY, zFace - 0.02, 0.045, winH, 0.06, M.alumFrame, false, false);
        }
      } else {
        // Janelinha horizontal de serviço/banheiro encaixada na faixa azul-ardósia (Fotos 1, 2, 5, 6)
        const jW = 1.25;
        const jH = 0.78;
        const jX = side === 'east' ? panelX + 0.14 : panelX + panelW - jW - 0.14;
        const jY = fy + 1.92;
        addBox(jX + 0.03, jY + 0.03, zFace - 0.05, jW - 0.06, jH - 0.06, 0.03, M.windowDay, false, false);
        addBox(jX, jY, zFace - 0.03, jW, 0.04, 0.05, M.alumFrame, false, false);
        addBox(jX, jY + jH - 0.04, zFace - 0.03, jW, 0.04, 0.05, M.alumFrame, false, false);
        addBox(jX, jY, zFace - 0.03, 0.04, jH, 0.05, M.alumFrame, false, false);
        addBox(jX + jW - 0.04, jY, zFace - 0.03, 0.04, jH, 0.05, M.alumFrame, false, false);
        addBox(jX + jW * 0.5 - 0.02, jY, zFace - 0.03, 0.04, jH, 0.05, M.alumFrame, false, false);

        // Grade ornamental branca no térreo Leste (Foto 1 e Foto 5!)
        if (f === 0 && side === 'east') {
          for (let gx = 0; gx <= 6; gx++) {
            addBox(jX + (jW * gx) / 6, jY - 0.02, zFace + 0.02, 0.018, jH + 0.04, 0.02, M.whiteMetal, false, false);
          }
          for (let gy = 0; gy <= 3; gy++) {
            addBox(jX, jY + (jH * gy) / 3, zFace + 0.02, jW, 0.018, 0.02, M.whiteMetal, false, false);
          }
        }
      }
    }
  }

  // =========================================================================
  // COORDENADAS HORIZONTAIS EXATAS DO EDIFÍCIO VISTA ALEGRE (Oeste -> Leste)
  // =========================================================================
  //  - Ala Oeste (faixas branco/azul):   X = -11.2 .. -7.4 (w = 3.8 m), zFace = -10.5
  //  - Sacadas Oeste (azul-petróleo):    X =  -7.4 .. -3.8 (w = 3.6 m), zFace = -10.5
  //  - Vão Janelas Oeste (branco):       X =  -3.8 ..  0.0 (w = 3.8 m), zFace = -10.5
  //  - Torre de Escada Central:          X =   0.0 ..  2.4 (w = 2.4 m), zFace = -10.3
  //  - Vão Janelas Leste (branco):       X =   2.4 ..  6.2 (w = 3.8 m), zFace =  -9.6
  //  - Sacadas Leste (azul-petróleo):    X =   6.2 ..  9.8 (w = 3.6 m), zFace =  -9.6
  //  - Ala Leste (faixas branco/azul):   X =   9.8 .. 13.5 (w = 3.7 m), zFace =  -9.6
  // =========================================================================

  const Z_EAST = -9.6;
  const Z_STAIR = -10.3;
  const Z_WEST = -10.5;
  const DEPTH = 9.4;
  const ROOF_Y = YARD + FLOOR_H * 7;

  // === 1. BLOCO LESTE (FOTOS 1, 2, 5, 6) ===
  {
    // Corpo principal do Vão de Janelas Leste (X = 2.4..6.2) — recortado no 3º andar para o Terraço Aberto!
    // Andares 0, 1, 2 (abaixo do Terraço)
    addBox(2.4, YARD, Z_EAST - DEPTH, 3.8, FLOOR_H * 3, DEPTH, M.plaster, true, true);
    // Andares 4, 5, 6 + platibanda (acima do Terraço)
    addBox(2.4, YARD + FLOOR_H * 4, Z_EAST - DEPTH, 3.8, FLOOR_H * 3 + 1.15, DEPTH, M.plaster, true, true);
    // Fundo recuado da coluna de Sacadas Leste (X = 6.2..9.8) para andares 0..2 e 4..6
    addBox(6.2, YARD, Z_EAST - DEPTH, 3.6, FLOOR_H * 3, DEPTH - 1.25, M.plaster, true, true);
    addBox(6.2, YARD + FLOOR_H * 4, Z_EAST - DEPTH, 3.6, FLOOR_H * 3 + 1.15, DEPTH - 1.25, M.plaster, true, true);
    // Platibanda frontal acima da coluna de sacadas Leste
    addBox(6.2, ROOF_Y, Z_EAST - 1.25, 3.6, 1.15, 1.25, M.plaster, true, true);

    // Janelas do Vão Branco Leste (Andares 0, 1, 2, 4, 5, 6)
    addApartmentWindow(4.30, YARD + FLOOR_H * 0, Z_EAST, 1.64, 1.14, 0.96, { bars: true, canLight: false });
    addApartmentWindow(4.30, YARD + FLOOR_H * 1, Z_EAST, 1.64, 1.18, 0.98, {});
    addApartmentWindow(4.30, YARD + FLOOR_H * 2, Z_EAST, 1.64, 1.18, 0.98, { net: true });
    addApartmentWindow(4.30, YARD + FLOOR_H * 4, Z_EAST, 1.64, 1.18, 0.98, { net: true });
    addApartmentWindow(4.30, YARD + FLOOR_H * 5, Z_EAST, 1.64, 1.18, 0.98, {});
    addApartmentWindow(4.30, YARD + FLOOR_H * 6, Z_EAST, 1.64, 1.18, 0.98, { foil: true });

    // Coluna de Sacadas Escultóricas Azul-Petróleo Leste (alternância fiel às Fotos 1 e 2!)
    addSculptedTealBalcony(6.2, YARD + FLOOR_H * 0, Z_EAST, 3.6, 'groundLeft', { seed: 10 });
    addSculptedTealBalcony(6.2, YARD + FLOOR_H * 1, Z_EAST, 3.6, 'right', { plantStyle: 'lush', seed: 11 });
    addSculptedTealBalcony(6.2, YARD + FLOOR_H * 2, Z_EAST, 3.6, 'left', { plantStyle: 'whiteFlowers', hammock: true, net: true, seed: 12 });
    addSculptedTealBalcony(6.2, YARD + FLOOR_H * 4, Z_EAST, 3.6, 'left', { plantStyle: 'cactusVine', hammock: true, net: true, seed: 14 });
    addSculptedTealBalcony(6.2, YARD + FLOOR_H * 5, Z_EAST, 3.6, 'right', { plantStyle: 'lush', seed: 15 });
    addSculptedTealBalcony(6.2, YARD + FLOOR_H * 6, Z_EAST, 3.6, 'left', { plantStyle: 'sparse', seed: 16 });
    // Marquise azul-petróleo inteiriça de coroamento no topo (acima do 6º andar — Foto 2!)
    addFullTealCanopy(6.2, ROOF_Y, Z_EAST, 3.6, 0.78, 0.96);

    // === TERRAÇO ABERTO DE LAZER / SALÃO DE FESTAS NO 3º ANDAR (X = 2.4..9.8 — FOTOS 1 E 2!) ===
    {
      const ty = YARD + FLOOR_H * 3;
      const tDepth = 3.0;
      const zBack = Z_EAST - tDepth;

      // Volume fechado atrás do terraço (X = 2.4..9.8, Z = Z_EAST-DEPTH .. zBack)
      addBox(2.4, ty, Z_EAST - DEPTH, 7.4, FLOOR_H, DEPTH - tDepth, M.plaster, true, true);
      // Parede de fundo cinza quente do terraço + pilar central branco + vãos de passagem internos
      addBox(2.4, ty, zBack - 0.12, 7.4, FLOOR_H, 0.14, M.terraceWall, false, true);
      addBox(4.70, ty, zBack, 0.42, FLOOR_H, 0.25, M.plaster, true, true); // pilar branco entre portas
      addBox(4.05, ty + 0.02, zBack + 0.01, 0.58, 2.25, 0.04, M.darkVoid, false, false); // porta esq
      addBox(5.20, ty + 0.02, zBack + 0.01, 0.55, 2.25, 0.04, M.darkVoid, false, false); // porta dir
      // Paredes laterais do nicho do terraço
      addBox(2.4, ty, zBack, 0.22, FLOOR_H, tDepth, M.plasterWarm, true, true);
      addBox(9.58, ty, zBack, 0.22, FLOOR_H, tDepth, M.plasterWarm, true, true);

      // Piso do terraço + forro ripado de madeira escura no teto!
      addBox(2.4, ty - 0.16, zBack, 7.4, 0.18, tDepth + 0.08, M.balconyFloor, true, true);
      addBox(2.4, ty + FLOOR_H - 0.18, zBack, 7.4, 0.06, tDepth + 0.08, M.woodCeil, false, true);

      // Grande marquise/aventail azul-petróleo inteiriço abaixo da metade direita do terraço (cobrindo o 2º andar — Foto 1!)
      addFullTealCanopy(6.2, ty, Z_EAST, 3.6, 1.38, 1.02);

      // Guarda-corpo contínuo branco com vidro ao longo dos 7,4 m do terraço
      addGlassGuardrail(2.48, ty + 0.02, Z_EAST + 0.02, 7.24, 1.04);

      // --- Mobiliário real do terraço (fiel à Foto 1!) ---
      // Pilha de cadeiras brancas plásticas no canto esquerdo (X = 2.75..3.55)
      for (let c = 0; c < 6; c++) {
        addBox(2.74, ty + 0.04 + c * 0.07, Z_EAST - 0.85, 0.48, 0.04, 0.48, M.whiteMetal, false, true);
        addBox(2.74, ty + 0.42 + c * 0.07, Z_EAST - 0.85, 0.05, 0.46, 0.48, M.whiteMetal, false, false);
      }
      // Sofá claro ao lado esquerdo
      addBox(3.55, ty + 0.02, Z_EAST - 1.35, 1.10, 0.42, 0.72, M.terraceSofa, true, true);
      addBox(3.55, ty + 0.44, Z_EAST - 1.35, 1.10, 0.40, 0.16, M.terraceSofa, true, true);
      // Ventilador de parede + TV escura na parede lateral esquerda
      addBox(2.64, ty + 1.05, Z_EAST - 1.90, 0.06, 0.72, 0.55, M.darkVoid, false, false);
      const fanHead = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 12), M.darkIron);
      fanHead.rotation.z = Math.PI / 2;
      fanHead.position.set(toX(2.78), ty + 2.05, toZ(Z_EAST - 2.05));
      group.add(fanHead);

      // Mesa redonda com toalha branca clara ao fundo direito
      const tblTop = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.74, 14), M.terraceCloth);
      tblTop.position.set(toX(6.95), ty + 0.39, toZ(Z_EAST - 1.45));
      tblTop.castShadow = true;
      group.add(tblTop);

      // Mesa retangular de madeira com cavaletes brancos + pequena churrasqueira branca à frente direita (Fotos 1 e 2!)
      addBox(7.05, ty + 0.74, Z_EAST - 0.78, 2.05, 0.06, 0.62, M.terraceWood, true, true);
      for (const lx of [7.25, 8.85]) {
        addBox(lx, ty + 0.02, Z_EAST - 0.72, 0.06, 0.72, 0.50, M.whiteMetal, false, false);
      }
      // Churrasqueira portátil branca sobre a ponta direita da mesa
      addBox(8.52, ty + 0.80, Z_EAST - 0.65, 0.44, 0.36, 0.34, M.whiteMetal, true, false);

      // 2 luminárias embutidas no forro de madeira do terraço (acendem à tarde/noite!)
      for (const lx of [4.2, 7.8]) {
        const bulb = addBox(lx - 0.12, ty + FLOOR_H - 0.20, Z_EAST - 1.45, 0.24, 0.03, 0.24, M.terraceLightBulb, false, false);
        void bulb;
        const pt = new THREE.PointLight('#ffd288', 0.0, 10.0, 1.6);
        pt.position.set(toX(lx), ty + FLOOR_H - 0.45, toZ(Z_EAST - 1.35));
        group.add(pt);
        terracePointLights.push(pt);
      }
    }

    // Ala Leste arredondada (branco + faixas azul-ardósia + quina azul-petróleo — Fotos 1, 2, 5, 6!)
    buildEndWing(9.8, 3.7, Z_EAST, DEPTH, 'east');
  }

  // === 2. TORRE CENTRAL DE ESCADARIA (X = 0.0..2.4, Z_STAIR = -10.3 — FOTOS 1, 3, 4!) ===
  {
    const stairH = FLOOR_H * 7 + 1.95; // sobressai ~0,80 m acima da platibanda principal (Foto 3!)
    addBox(0.0, YARD, Z_STAIR - DEPTH, 2.4, stairH, DEPTH, M.plaster, true, true);

    // Tubo de queda branco vertical descendo na junção com o Bloco Oeste (muito visível na Foto 3!)
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, stairH - 0.2, 10), M.plasterWarm);
    pipe.position.set(toX(0.04), YARD + (stairH - 0.2) / 2, toZ(Z_STAIR + 0.05));
    pipe.castShadow = true;
    group.add(pipe);

    // Coluna vertical de 5 janelas estreitas de escadaria com grade inferior + basculante superior aberto!
    for (let s = 0; s < 5; s++) {
      const sy = YARD + 1.85 + s * FLOOR_H;
      const sx = 0.84;
      const sw = 0.72;
      const sh = 1.92;
      // Vão escuro recuado da caixa de escada
      addBox(sx, sy, Z_STAIR - 0.14, sw, sh, 0.16, M.darkVoid, false, false);
      // Moldura alumínio
      addBox(sx - 0.02, sy, Z_STAIR - 0.02, sw + 0.04, 0.04, 0.05, M.alumFrame, false, false);
      addBox(sx - 0.02, sy + sh - 0.04, Z_STAIR - 0.02, sw + 0.04, 0.04, 0.05, M.alumFrame, false, false);
      addBox(sx - 0.02, sy, Z_STAIR - 0.02, 0.04, sh, 0.05, M.alumFrame, false, false);
      addBox(sx + sw - 0.02, sy, Z_STAIR - 0.02, 0.04, sh, 0.05, M.alumFrame, false, false);

      // Grade metálica vertical na parte inferior (1,22 m)
      const lowerH = 1.22;
      addBox(sx, sy + lowerH, Z_STAIR - 0.01, sw, 0.035, 0.04, M.alumFrame, false, false);
      for (let b = 1; b <= 5; b++) {
        addBox(sx + (sw * b) / 6 - 0.008, sy + 0.04, Z_STAIR - 0.01, 0.016, lowerH - 0.04, 0.016, M.whiteMetal, false, false);
      }

      // Folha superior basculante/maxim-ar PROJETADA ABERTA para fora (~36° — detalhe icônico das Fotos 1, 3, 4!)
      const awningH = sh - lowerH - 0.06;
      const awningGroup = new THREE.Group();
      awningGroup.position.set(toX(sx + sw / 2), sy + sh - 0.04, toZ(Z_STAIR + 0.02));
      awningGroup.rotation.x = -0.62; // abre para fora (+Z, em direção ao nosso prédio!)
      const glassPane = new THREE.Mesh(new THREE.BoxGeometry(sw - 0.04, awningH, 0.02), M.stairGlass);
      glassPane.position.set(0, -awningH / 2, 0);
      glassPane.castShadow = true;
      awningGroup.add(glassPane);
      const frameRim = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.035, 0.035), M.alumFrame);
      frameRim.position.set(0, -awningH, 0);
      awningGroup.add(frameRim);
      group.add(awningGroup);
    }

    // Passagem / porta inferior da escadaria + grelha quadrada de ventilação (Foto 1 canto inferior esquerdo!)
    addBox(0.32, YARD, Z_STAIR - 0.25, 1.02, 2.08, 0.28, M.darkVoid, false, false);
    addBox(1.52, YARD + 0.65, Z_STAIR - 0.01, 0.56, 0.62, 0.05, M.alumFrame, false, true);
  }

  // === 3. BLOCO OESTE (X = -11.2..0.0, Z_WEST = -10.5 — FOTOS 3 E 4!) ===
  {
    // Vão de Janelas Oeste (X = -3.8..0.0)
    addBox(-3.8, YARD, Z_WEST - DEPTH, 3.8, FLOOR_H * 7 + 1.15, DEPTH, M.plaster, true, true);
    // Fundo recuado da coluna de Sacadas Oeste (X = -7.4..-3.8)
    addBox(-7.4, YARD, Z_WEST - DEPTH, 3.6, FLOOR_H * 7 + 1.15, DEPTH - 1.25, M.plaster, true, true);
    addBox(-7.4, ROOF_Y, Z_WEST - 1.25, 3.6, 1.15, 1.25, M.plaster, true, true);

    // Janelas do Vão Branco Oeste (visíveis acima da garagem: Andares 3, 4, 5, 6 — Fotos 3 e 4!)
    for (const f of [3, 4, 5, 6]) {
      addApartmentWindow(-1.90, YARD + FLOOR_H * f, Z_WEST, 1.62, 1.18, 0.98, {});
    }

    // Coluna de Sacadas Escultóricas Azul-Petróleo Oeste (espelhada — Fotos 3 e 4!)
    addSculptedTealBalcony(-7.4, YARD + FLOOR_H * 3, Z_WEST, 3.6, 'openTerrace', {});
    addSculptedTealBalcony(-7.4, YARD + FLOOR_H * 4, Z_WEST, 3.6, 'right', { plantStyle: 'cactus', seed: 24 });
    addSculptedTealBalcony(-7.4, YARD + FLOOR_H * 5, Z_WEST, 3.6, 'left', { plantStyle: 'lush', seed: 25 });
    addSculptedTealBalcony(-7.4, YARD + FLOOR_H * 6, Z_WEST, 3.6, 'right', { plantStyle: 'sparse', seed: 26 });
    // Marquise azul-petróleo inteiriça no topo do bloco Oeste (Foto 3!)
    addFullTealCanopy(-7.4, ROOF_Y, Z_WEST, 3.6, 0.78, 0.96);

    // Ala Oeste arredondada (espelho exato da Ala Leste: faixas brancas + azul-ardósia — visível atrás das sacadas na Foto 3!)
    buildEndWing(-11.2, 3.8, Z_WEST, DEPTH, 'west');
  }

  // === 4. COBERTURA / CAIXA D'ÁGUA E FACHADA TRASEIRA ===
  {
    // Laje impermeabilizada no topo
    addBox(-11.0, ROOF_Y + 0.05, Z_WEST - DEPTH + 0.2, 24.3, 0.14, DEPTH - 0.4, M.roofSlab, false, true);
    // Caixa d'água / casa de máquinas central
    addBox(-0.6, ROOF_Y + 0.15, Z_STAIR - DEPTH + 2.4, 3.8, 2.25, 3.6, M.plasterWarm, true, true);
    addBox(-0.7, ROOF_Y + 2.40, Z_STAIR - DEPTH + 2.3, 4.0, 0.18, 3.8, M.tealDark, true, true);
  }

  // === 5. GARAGEM OESTE + PAREDÃO DE CONCRETO + TELHADO METÁLICO ONDULADO BRANCO + CARROS (FOTOS 3 E 4!) ===
  {
    const deckY = YARD + 7.55; // cota absoluta ~+5,55 m (1 andar abaixo da Rua de Cima, igual à Foto 4!)
    const gx0 = -12.0;
    const gx1 = -0.35;
    const gw = gx1 - gx0;
    const gz0 = Z_WEST; // encostado na fachada do Bloco Oeste (-10.5)
    const gz1 = -4.22;  // rente ao nosso muro divisório (-4.05)
    const gd = gz1 - gz0;

    // Base maciça do subsolo da garagem (concreto branco desgastado, de YARD até deckY)
    addBox(gx0, YARD, gz0, gw, deckY - YARD, gd, M.garageWall, true, true);

    // Mureta de guarda do deck superior de estacionamento (altura ~0.90 m na frente Leste e Sul)
    addBox(gx1 - 0.22, deckY, gz0, 0.22, 0.92, gd, M.garageWall, true, true);
    addBox(gx0, deckY, gz1 - 0.22, gw, 0.92, 0.22, M.garageWall, true, true);

    // Piso escuro de estacionamento
    addBox(gx0 + 0.1, deckY - 0.04, gz0 + 0.05, gw - 0.32, 0.08, gd - 0.28, M.garageDeck, false, true);

    // Detalhes reais do paredão de concreto voltado para Leste (X = gx1, Foto 4!):
    // - Fileira horizontal de 5 frestas verticais escuras de ventilação
    for (let i = 0; i < 5; i++) {
      const sz = gz0 + 1.05 + i * 0.88;
      addBox(gx1 - 0.02, YARD + 3.45, sz, 0.06, 0.44, 0.12, M.darkVoid, false, false);
    }
    // - Grade metálica quadrada + porta escura no nível do pátio (canto inferior direito da Foto 4)
    addBox(gx1 - 0.02, YARD + 1.85, gz1 - 1.35, 0.06, 0.68, 0.56, M.alumFrame, false, false);
    addBox(gx1 - 0.05, YARD, gz1 - 1.50, 0.09, 1.72, 0.92, M.darkVoid, false, false);

    // --- Cobertura metálica ondulada branca (3D sinusoidal real — Fotos 3 e 4!) ---
    function addCorrugatedCanopy(cx0, cw, czStart, czEnd, yStart, yEnd) {
      const waveAmp = 0.038;
      const waveLen = 0.24;
      const steps = Math.max(12, Math.round(cw / 0.06));
      const shape = new THREE.Shape();
      for (let i = 0; i <= steps; i++) {
        const lx = (cw * i) / steps;
        const ly = Math.sin((lx / waveLen) * Math.PI * 2) * waveAmp;
        if (i === 0) shape.moveTo(lx, ly);
        else shape.lineTo(lx, ly);
      }
      for (let i = steps; i >= 0; i--) {
        const lx = (cw * i) / steps;
        const ly = Math.sin((lx / waveLen) * Math.PI * 2) * waveAmp - 0.032;
        shape.lineTo(lx, ly);
      }
      shape.closePath();

      const dz = czEnd - czStart;
      const dy = yEnd - yStart;
      const slopeLen = Math.hypot(dz, dy);
      const slopeAng = Math.atan2(dy, dz); // negativo pois cai de yStart para yEnd

      const geo = new THREE.ExtrudeGeometry(shape, { depth: slopeLen, bevelEnabled: false });
      const mesh = new THREE.Mesh(geo, M.corrugatedWhite);
      mesh.position.set(toX(cx0), yStart, toZ(czStart));
      mesh.rotation.x = -slopeAng;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    }

    // Telhado principal cobrindo as vagas de garagem (inclina suavemente do prédio até o muro)
    addCorrugatedCanopy(gx0 + 0.1, gw + 0.15, gz0, gz1 + 0.18, deckY + 2.85, deckY + 2.02);
    // Pilares metálicos brancos de apoio da cobertura
    for (const px of [gx0 + 0.4, (gx0 + gx1) * 0.5, gx1 - 0.16]) {
      addBox(px, deckY + 0.90, gz1 - 0.18, 0.07, 1.25, 0.07, M.whiteMetal, true, false);
    }

    // Segundo toldo ondulado branco menor à Oeste (rampa / vaga próxima à rua — Fotos 3 e 4!)
    addBox(-16.2, YARD, -10.5, 4.2, deckY - YARD + 0.35, 6.2, M.garageWall, true, true);
    addCorrugatedCanopy(-16.0, 3.6, -10.1, -5.0, deckY + 2.55, deckY + 1.95);

    // --- Carros brancos estacionados sob a cobertura ondulada (Foto 3 e Foto 4!) ---
    function addDeckCar(cx, cz, isPickup = false, rotY = 0) {
      const car = new THREE.Group();
      car.position.set(toX(cx), deckY + 0.04, toZ(cz));
      car.rotation.y = rotY;
      const lower = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.54, isPickup ? 4.35 : 3.85), M.carWhite);
      lower.position.y = 0.48;
      lower.castShadow = true;
      car.add(lower);
      if (isPickup) {
        // Cabine da Fiat Strada branca + caçamba escura atrás (Foto 4!)
        const cab = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.54, 1.75), M.carWhite);
        cab.position.set(0, 0.98, 0.55);
        cab.castShadow = true;
        car.add(cab);
        const glass = new THREE.Mesh(new THREE.BoxGeometry(1.57, 0.42, 1.56), M.carGlass);
        glass.position.set(0, 0.97, 0.55);
        car.add(glass);
        const bed = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.10, 1.55), M.carBed);
        bed.position.set(0, 0.72, -1.25);
        car.add(bed);
      } else {
        // Hatchback branco (Fiat Argo — Foto 4!)
        const cab = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.52, 2.05), M.carWhite);
        cab.position.set(0, 0.98, -0.10);
        cab.castShadow = true;
        car.add(cab);
        const glass = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.40, 1.85), M.carGlass);
        glass.position.set(0, 0.97, -0.10);
        car.add(glass);
      }
      for (const [wx, wz] of [[-0.82, 1.25], [0.82, 1.25], [-0.82, -1.25], [0.82, -1.25]]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.20, 12), M.tire);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(wx, 0.28, wz);
        car.add(wheel);
      }
      group.add(car);
    }
    addDeckCar(-1.85, -6.75, false, 0.14);   // Argo branco junto à mureta Leste
    addDeckCar(-4.35, -7.15, true, -0.22);   // Strada branca ao centro
    addDeckCar(-7.20, -7.50, false, 0.05);   // Sedan branco mais ao fundo Oeste

    // Gradil branco do condomínio vizinho voltado para a Rua Monsenhor Gaspar Sadoc (X = -18.5, nível UPPER_Y — Foto 3 e 4!)
    addBox(-18.55, UPPER_Y, -21.5, 0.22, 0.55, 17.4, M.plasterWarm, true, true);
    for (let fz = -21.3; fz <= -4.3; fz += 0.28) {
      addBox(-18.48, UPPER_Y + 0.55, fz, 0.035, 1.80, 0.035, M.whiteMetal, false, false);
    }
    addBox(-18.50, UPPER_Y + 2.35, -21.5, 0.08, 0.08, 17.4, M.whiteMetal, false, false);
  }

  // === 6. PÁTIO GRAMADO / TERRA, CALÇADA DE PROTEÇÃO, BLOQUETES E ESCADINHA LESTE (FOTOS 1, 5, 6!) ===
  {
    // Piso do pátio gramado/terra entre o nosso muro (Z = -4.05) e o prédio vizinho
    addBox(-0.4, YARD - 0.06, -16.5, 16.65, 0.08, 12.45, M.yardSurface, false, true);

    // Calçada estreita de concreto cinza contornando toda a base do prédio (Fotos 1, 5, 6)
    addBox(2.2, YARD, Z_EAST - 0.1, 11.75, 0.07, 1.05, M.concreteApron, false, true);
    addBox(13.4, YARD, Z_EAST - DEPTH, 0.65, 0.07, DEPTH + 0.95, M.concreteApron, false, true);

    // Caminho de bloquetes retangulares saindo da passagem da escadaria (Foto 1 canto inferior esquerdo!)
    addBox(-0.3, YARD + 0.01, -9.8, 2.75, 0.05, 5.65, M.paverWalk, false, true);

    // Caixa de inspeção de concreto no gramado perto do nosso muro (Fotos 5 e 6!)
    addBox(10.8, YARD, -5.25, 0.72, 0.14, 0.72, M.concreteApron, true, true);

    // Escadinha externa escura descendo do jardim vizinho para a Rua de Baixo (canto superior da Foto 6!)
    const stepCount = 12;
    const drop = YARD - LOWER_Y;
    const stepH = drop / stepCount;
    for (let i = 0; i < stepCount; i++) {
      const sx = 13.6 + i * 0.22;
      const topY = YARD - (i + 1) * stepH;
      addBox(sx, LOWER_Y, -5.65, 0.23, Math.max(0.15, topY - LOWER_Y), 1.45, M.garageDeck, true, true);
    }
  }

  // === 7. GRANDES ÁRVORES FRONDOSAS NO JARDIM LESTE DO VIZINHO (FOTOS 5 E 6!) ===
  {
    function addTallCanopyTree(tx, tz, scale = 1.0, seed = 1, flowering = false) {
      const r = seededRand(seed);
      const tGroup = new THREE.Group();
      const trunkH = 3.2 * scale;
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16 * scale, 0.28 * scale, trunkH, 10),
        M.trunk
      );
      trunk.position.set(toX(tx), YARD + trunkH / 2, toZ(tz));
      trunk.castShadow = true;
      tGroup.add(trunk);

      const leafMats = [M.leafDark, M.leafMid, M.leafLight];
      const puffs = [
        [0.0, 4.1, 0.0, 1.85],
        [-1.1, 3.5, 0.75, 1.45],
        [1.15, 3.7, -0.65, 1.50],
        [0.35, 5.2, 0.45, 1.38],
        [-0.75, 4.9, -0.85, 1.32],
        [0.85, 4.5, 0.95, 1.25],
        [-0.25, 5.9, -0.15, 1.15],
      ];
      puffs.forEach(([ox, oy, oz, rad], idx) => {
        const crown = new THREE.Mesh(
          new THREE.DodecahedronGeometry(rad * scale, 1),
          leafMats[idx % leafMats.length]
        );
        crown.position.set(toX(tx + ox * scale), YARD + oy * scale, toZ(tz + oz * scale));
        crown.rotation.set(r() * 2, r() * 2, 0);
        crown.castShadow = true;
        crown.receiveShadow = true;
        tGroup.add(crown);
      });

      if (flowering) {
        for (let f = 0; f < 24; f++) {
          const ang = r() * Math.PI * 2;
          const rad = (0.75 + r() * 1.45) * scale;
          const fy = (3.2 + r() * 2.2) * scale;
          const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08 * scale, 0), M.whiteFlower);
          fl.position.set(toX(tx + Math.cos(ang) * rad), YARD + fy, toZ(tz + Math.sin(ang) * rad));
          tGroup.add(fl);
        }
      }
      group.add(tGroup);
    }

    // Massa densa de árvores tropicais altas ao lado da Ala Leste do Vista Alegre (Fotos 5 e 6!)
    addTallCanopyTree(14.8, -6.5, 1.18, 501, true);   // próxima ao nosso muro/escada (copa florida!)
    addTallCanopyTree(15.2, -10.8, 1.48, 502, false); // árvore imensa ao lado da fachada Leste!
    addTallCanopyTree(14.6, -15.2, 1.35, 503, false); // copa ao fundo Leste
  }

  // === CONTROLE DE ILUMINAÇÃO DIA / TARDE / NOITE ===
  function setLighting(preset) {
    const isNight = preset === 'night';
    const isSunset = preset === 'sunset';

    M.windowLit.map = isNight ? winNightTex : winDayTex;
    M.windowLit.emissiveIntensity = isNight ? 0.62 : isSunset ? 0.14 : 0.0;
    M.windowLit.needsUpdate = true;

    M.terraceLightBulb.emissiveIntensity = isNight ? 2.4 : isSunset ? 0.9 : 0.12;
    const tInt = isNight ? 2.1 : isSunset ? 0.6 : 0.0;
    for (const pt of terracePointLights) {
      pt.intensity = tInt;
    }
  }

  return { group, setLighting };
}
