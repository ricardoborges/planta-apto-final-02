import {
  PLAN_META,
  ROOMS,
  HALL_REF,
  WALLS,
  PILLARS,
  DOORS,
  WINDOWS,
  CLOSETS,
  DIMENSIONS,
} from './plan-data.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const SCALE = 100; // 1 metro = 100 unidades SVG
const PAD_LEFT = 90;
const PAD_TOP = 135;
const PAD_RIGHT = 145;
const PAD_BOTTOM = 155;

const VIEW_W = Math.round(PLAN_META.totalWidth * SCALE + PAD_LEFT + PAD_RIGHT);
const VIEW_H = Math.round(PLAN_META.totalDepth * SCALE + PAD_TOP + PAD_BOTTOM);

const sx = (m) => +(PAD_LEFT + m * SCALE).toFixed(2);
const sy = (m) => +(PAD_TOP + m * SCALE).toFixed(2);
const sm = (m) => +(m * SCALE).toFixed(2);

function el(tag, attrs = {}, parent = null) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  if (parent) parent.appendChild(node);
  return node;
}

function addText(parent, x, y, text, attrs = {}) {
  const t = el('text', { x, y, ...attrs }, parent);
  t.textContent = text;
  return t;
}

let selectedRoomId = null;
let currentTheme = localStorage.getItem('neon-theme') === 'dark' ? 'dark' : 'light';

const THEMES = {
  light: {
    sheetBg: '#ffffff',
    woodBg: '#faf7f2',
    woodLine: '#efe8dc',
    woodJoint: '#f2ece2',
    porcBg: '#f8f8f6',
    porcLine: '#e7e5df',
    tileBg: '#f3f6f8',
    tileLine: '#e1e8ee',
    balcBg: '#f1efe9',
    balcLine: '#ded9ce',
    planterBg: '#eaf2ea',
    hallBg: '#f5f5f4',
    hallStroke: '#cbd5e1',
    hallText: '#94a3b8',
    wall: '#22262b',
    wallStroke: '#181b1f',
    wallLow: '#9aa2ab',
    wallLowStroke: '#475569',
    wallPart: '#4b5563',
    pillar: '#111317',
    label: '#1f2429',
    labelSub: '#64748b',
    labelHalo: '#ffffff',
    dimLine: '#64748b',
    dimBold: '#1e293b',
    dimText: '#475569',
    dimTextBold: '#0f172a',
    titleLine: '#e2e8f0',
    titleText: '#1e293b',
    titleSub: '#64748b',
    scaleDark: '#1e293b',
    scaleLight: '#ffffff',
    doorLeaf: '#334155',
    doorArc: '#94a3b8',
    winBg: '#eff6ff',
    winSlideBg: '#e0f2fe',
    winStroke: '#334155',
    winGlass: '#1f4e5f',
    closetBg: '#f4efe6',
    closetStroke: '#b6a996',
    closetDash: '#cbbba6',
    fixtureBg: '#ffffff',
    fixtureCounter: '#eef2f6',
    fixtureStroke: '#64748b',
    furnBg: '#ffffff',
    furnSub: '#f8fafc',
    furnStroke: '#94a3b8',
    rugBg: '#ebe4d8',
    rugStroke: '#d6cbb9',
  },
  dark: {
    sheetBg: '#141920',
    woodBg: '#1b2028',
    woodLine: '#232a34',
    woodJoint: '#202630',
    porcBg: '#181e26',
    porcLine: '#232c37',
    tileBg: '#162029',
    tileLine: '#22313f',
    balcBg: '#1c2126',
    balcLine: '#2a323b',
    planterBg: '#18281e',
    hallBg: '#13171d',
    hallStroke: '#334155',
    hallText: '#64748b',
    wall: '#d8e1ec',
    wallStroke: '#f1f5f9',
    wallLow: '#64748b',
    wallLowStroke: '#94a3b8',
    wallPart: '#94a3b8',
    pillar: '#ffffff',
    label: '#f1f5f9',
    labelSub: '#94a3b8',
    labelHalo: '#141920',
    dimLine: '#64748b',
    dimBold: '#cbd5e1',
    dimText: '#94a3b8',
    dimTextBold: '#f1f5f9',
    titleLine: '#283240',
    titleText: '#f1f5f9',
    titleSub: '#94a3b8',
    scaleDark: '#e2e8f0',
    scaleLight: '#141920',
    doorLeaf: '#67c3d8',
    doorArc: '#475569',
    winBg: '#1a3342',
    winSlideBg: '#1c3e52',
    winStroke: '#94a3b8',
    winGlass: '#67c3d8',
    closetBg: '#20262f',
    closetStroke: '#475569',
    closetDash: '#384454',
    fixtureBg: '#1e2631',
    fixtureCounter: '#242e3b',
    fixtureStroke: '#7b8fa6',
    furnBg: '#1c232d',
    furnSub: '#222b37',
    furnStroke: '#52657c',
    rugBg: '#212832',
    rugStroke: '#334155',
  },
};

const T = () => THEMES[currentTheme];

function buildSVG() {
  const svg = document.getElementById('floorplan-svg');
  svg.innerHTML = '';
  svg.setAttribute('viewBox', `0 0 ${VIEW_W} ${VIEW_H}`);

  // === DEFS (Padrões de piso e marcadores) ===
  const defs = el('defs', {}, svg);

  const th = T();
  // Piso madeira (Living / Quartos)
  const woodPat = el('pattern', {
    id: 'pat-wood',
    width: 18,
    height: 90,
    patternUnits: 'userSpaceOnUse',
  }, defs);
  el('rect', { width: 18, height: 90, fill: th.woodBg }, woodPat);
  el('path', { d: 'M 18 0 L 18 90', stroke: th.woodLine, 'stroke-width': 0.9 }, woodPat);
  el('path', { d: 'M 0 45 L 18 45', stroke: th.woodJoint, 'stroke-width': 0.7 }, woodPat);

  // Piso porcelanato claro 45×45 (Living real)
  const porcPat = el('pattern', {
    id: 'pat-porcelain',
    width: 45,
    height: 45,
    patternUnits: 'userSpaceOnUse',
  }, defs);
  el('rect', { width: 45, height: 45, fill: th.porcBg }, porcPat);
  el('path', { d: 'M 45 0 L 0 0 0 45', fill: 'none', stroke: th.porcLine, 'stroke-width': 0.9 }, porcPat);

  // Piso cerâmico (Banheiros / Cozinha / Serviço)
  const tilePat = el('pattern', {
    id: 'pat-tile',
    width: 24,
    height: 24,
    patternUnits: 'userSpaceOnUse',
  }, defs);
  el('rect', { width: 24, height: 24, fill: th.tileBg }, tilePat);
  el('path', { d: 'M 24 0 L 0 0 0 24', fill: 'none', stroke: th.tileLine, 'stroke-width': 0.8 }, tilePat);

  // Piso varanda
  const balcPat = el('pattern', {
    id: 'pat-balcony',
    width: 30,
    height: 30,
    patternUnits: 'userSpaceOnUse',
  }, defs);
  el('rect', { width: 30, height: 30, fill: th.balcBg }, balcPat);
  el('path', { d: 'M 30 0 L 0 0 0 30', fill: 'none', stroke: th.balcLine, 'stroke-width': 0.9 }, balcPat);

  // Floreira
  const planterPat = el('pattern', {
    id: 'pat-planter',
    width: 16,
    height: 16,
    patternUnits: 'userSpaceOnUse',
  }, defs);
  el('rect', { width: 16, height: 16, fill: th.planterBg }, planterPat);

  // Fundo para exportação limpa
  el('rect', { x: 0, y: 0, width: VIEW_W, height: VIEW_H, fill: th.sheetBg }, svg);

  // === CAMADAS PRINCIPAIS ===
  const gHall = el('g', { id: 'layer-hall' }, svg);
  const gFloors = el('g', { id: 'layer-floors' }, svg);
  const gRoomBase = el('g', { id: 'layer-rooms' }, svg);
  const gClosets = el('g', { id: 'layer-closets', 'pointer-events': 'none' }, svg);
  const gFixtures = el('g', { id: 'layer-fixtures', 'pointer-events': 'none' }, svg);
  const gFurniture = el('g', { id: 'layer-furniture', 'pointer-events': 'none' }, svg);
  const gWalls = el('g', { id: 'layer-walls' }, svg);
  const gOpenings = el('g', { id: 'layer-openings' }, svg);
  const gOpeningLabels = el('g', { id: 'layer-opening-labels', display: 'none' }, svg);
  const gLabels = el('g', { id: 'layer-labels' }, svg);
  const gDimensions = el('g', { id: 'layer-dimensions' }, svg);
  const gTitleBlock = el('g', { id: 'layer-titleblock' }, svg);
  const gMeasure = el('g', { id: 'layer-measure' }, svg);

  // 1. Hall / Escada de referência
  renderHallReference(gHall);

  // 2. Pisos e polígonos interativos dos ambientes
  const floorFillMap = {
    wood: 'url(#pat-wood)',
    porcelain: 'url(#pat-porcelain)',
    tile: 'url(#pat-tile)',
    balcony: 'url(#pat-balcony)',
    planter: 'url(#pat-planter)',
  };

  for (const room of ROOMS) {
    const pts = room.points.map(([x, y]) => `${sx(x)},${sy(y)}`).join(' ');

    // Camada de textura (desligável)
    el('polygon', {
      points: pts,
      fill: floorFillMap[room.floor] || '#fafafa',
      stroke: 'none',
    }, gFloors);

    // Polígono clicável para inspeção
    const poly = el('polygon', {
      points: pts,
      fill: 'transparent',
      class: 'room-poly',
      'data-room-id': room.id,
    }, gRoomBase);

    poly.addEventListener('click', (e) => {
      if (measureMode) return;
      e.stopPropagation();
      selectRoom(room.id);
    });
  }

  // 3. Armários embutidos
  renderClosets(gClosets);

  // 4. Louças, bancadas e vegetação da floreira
  renderFixtures(gFixtures);

  // 5. Mobiliário moderno sugerido
  renderModernFurniture(gFurniture);

  // 6. Paredes e pilares
  for (const w of WALLS) {
    const isLow = w.kind === 'low';
    const isPart = w.kind === 'partition';
    el('rect', {
      x: sx(w.x),
      y: sy(w.y),
      width: sm(w.w),
      height: sm(w.h),
      fill: isLow ? th.wallLow : isPart ? th.wallPart : th.wall,
      stroke: isLow ? th.wallLowStroke : th.wallStroke,
      'stroke-width': isLow ? 1.2 : 0.6,
    }, gWalls);
  }

  for (const p of PILLARS) {
    el('rect', {
      x: sx(p.x),
      y: sy(p.y),
      width: sm(p.w),
      height: sm(p.h),
      fill: th.pillar,
    }, gWalls);
  }

  // Linha tracejada de eixo central do prédio (divisa com Apto Final 01)
  el('line', {
    x1: sx(0),
    y1: sy(-0.35),
    x2: sx(0),
    y2: sy(9.15),
    stroke: '#94a3b8',
    'stroke-width': 1.2,
    'stroke-dasharray': '10 5 2 5',
  }, gWalls);
  addText(gWalls, sx(-0.18), sy(4.40), 'EIXO DIVISA APTO 01', {
    fill: '#94a3b8',
    'font-size': 9.5,
    'font-weight': 600,
    'letter-spacing': '0.08em',
    'text-anchor': 'middle',
    transform: `rotate(-90 ${sx(-0.18)} ${sy(4.40)})`,
  });

  // 7. Janelas e portas
  renderWindows(gOpenings, gOpeningLabels);
  renderDoors(gOpenings, gOpeningLabels);

  // 8. Rótulos de ambientes e áreas
  for (const room of ROOMS) {
    if (room.hideLabel) continue;
    const g = el('g', { 'pointer-events': 'none' }, gLabels);
    addText(g, sx(room.labelPos.x), sy(room.labelPos.y) - 4, room.name.toUpperCase(), {
      fill: th.label,
      'font-size': room.id === 'circulacao' || room.id === 'wc-servico' || room.id === 'sanit-social' ? 9.5 : 11.5,
      'font-weight': 700,
      'letter-spacing': '0.06em',
      'text-anchor': 'middle',
      'paint-order': 'stroke',
      stroke: th.labelHalo,
      'stroke-width': 3.5,
      'stroke-linejoin': 'round',
    });
    addText(g, sx(room.labelPos.x), sy(room.labelPos.y) + 12, `${room.area.toFixed(2).replace('.', ',')} m²`, {
      fill: th.labelSub,
      'font-size': 10,
      'font-weight': 600,
      'text-anchor': 'middle',
      'paint-order': 'stroke',
      stroke: th.labelHalo,
      'stroke-width': 3,
      'stroke-linejoin': 'round',
    });
  }

  // 9. Cotas externas
  renderDimensions(gDimensions);

  // 10. Carimbo arquitetônico inferior
  renderTitleBlock(gTitleBlock);
}

function renderHallReference(parent) {
  const th = T();
  el('rect', {
    x: sx(HALL_REF.x),
    y: sy(HALL_REF.y),
    width: sm(HALL_REF.w),
    height: sm(HALL_REF.h),
    fill: th.hallBg,
    stroke: th.hallStroke,
    'stroke-width': 1,
    'stroke-dasharray': '4 3',
  }, parent);

  // Degraus ilustrativos da escada (topo do hall)
  for (let i = 0; i < 6; i++) {
    const yStep = 0.35 + i * 0.28;
    el('line', {
      x1: sx(0.25),
      y1: sy(yStep),
      x2: sx(1.35),
      y2: sy(yStep),
      stroke: '#cbd5e1',
      'stroke-width': 1,
    }, parent);
  }
  // Poço central da escada (metade direita)
  el('rect', {
    x: sx(0.0),
    y: sy(0.55),
    width: sm(0.25),
    height: sm(1.25),
    fill: '#e2e8f0',
    stroke: '#94a3b8',
    'stroke-width': 0.9,
  }, parent);

  // Seta SOBE
  el('line', {
    x1: sx(0.80),
    y1: sy(1.90),
    x2: sx(0.80),
    y2: sy(0.55),
    stroke: '#94a3b8',
    'stroke-width': 1.2,
  }, parent);
  el('polyline', {
    points: `${sx(0.70)},${sy(0.70)} ${sx(0.80)},${sy(0.55)} ${sx(0.90)},${sy(0.70)}`,
    fill: 'none',
    stroke: '#94a3b8',
    'stroke-width': 1.2,
  }, parent);

  addText(parent, sx(0.68), sy(2.58), 'HALL COMUM', {
    fill: '#94a3b8',
    'font-size': 9.5,
    'font-weight': 600,
    'letter-spacing': '0.05em',
    'text-anchor': 'middle',
  });
  addText(parent, sx(0.68), sy(2.74), '(Escada · 9,04 m²)', {
    fill: '#94a3b8',
    'font-size': 8.5,
    'text-anchor': 'middle',
  });
}

function renderClosets(parent) {
  const th = T();
  for (const c of CLOSETS) {
    el('rect', {
      x: sx(c.x),
      y: sy(c.y),
      width: sm(c.w),
      height: sm(c.h),
      fill: th.closetBg,
      stroke: th.closetStroke,
      'stroke-width': 1.1,
    }, parent);
    // Linha interna de cabideiro / portas
    if (c.w > c.h) {
      el('line', {
        x1: sx(c.x + 0.08),
        y1: sy(c.y + c.h / 2),
        x2: sx(c.x + c.w - 0.08),
        y2: sy(c.y + c.h / 2),
        stroke: th.closetDash,
        'stroke-width': 0.9,
        'stroke-dasharray': '6 4',
      }, parent);
    } else {
      el('line', {
        x1: sx(c.x + c.w / 2),
        y1: sy(c.y + 0.08),
        x2: sx(c.x + c.w / 2),
        y2: sy(c.y + c.h - 0.08),
        stroke: th.closetDash,
        'stroke-width': 0.9,
        'stroke-dasharray': '6 4',
      }, parent);
    }
  }
}

function drawToilet(parent, x, y, dir = 'right') {
  const th = T();
  const g = el('g', {}, parent);
  if (dir === 'right') {
    // Caixa acoplada + bacia
    el('rect', { x: sx(x), y: sy(y - 0.19), width: sm(0.18), height: sm(0.38), rx: 3, fill: th.fixtureBg, stroke: th.fixtureStroke, 'stroke-width': 1.1 }, g);
    el('ellipse', { cx: sx(x + 0.38), cy: sy(y), rx: sm(0.22), ry: sm(0.16), fill: th.fixtureBg, stroke: th.fixtureStroke, 'stroke-width': 1.1 }, g);
  } else {
    el('rect', { x: sx(x - 0.18), y: sy(y - 0.19), width: sm(0.18), height: sm(0.38), rx: 3, fill: th.fixtureBg, stroke: th.fixtureStroke, 'stroke-width': 1.1 }, g);
    el('ellipse', { cx: sx(x - 0.38), cy: sy(y), rx: sm(0.22), ry: sm(0.16), fill: th.fixtureBg, stroke: th.fixtureStroke, 'stroke-width': 1.1 }, g);
  }
}

function drawBidet(parent, x, y) {
  const th = T();
  const g = el('g', {}, parent);
  el('ellipse', { cx: sx(x + 0.28), cy: sy(y), rx: sm(0.23), ry: sm(0.15), fill: th.fixtureBg, stroke: th.fixtureStroke, 'stroke-width': 1.0 }, g);
  el('circle', { cx: sx(x + 0.16), cy: sy(y), r: 2.5, fill: '#94a3b8' }, g);
}

function drawShowerBox(parent, x, y, w, h) {
  const th = T();
  const g = el('g', {}, parent);
  el('rect', {
    x: sx(x),
    y: sy(y),
    width: sm(w),
    height: sm(h),
    fill: currentTheme === 'dark' ? '#172a38' : '#e8f1f5',
    'fill-opacity': 0.65,
    stroke: th.fixtureStroke,
    'stroke-width': 1.1,
  }, g);
  // Linhas de caimento para o ralo
  el('line', { x1: sx(x), y1: sy(y), x2: sx(x + w), y2: sy(y + h), stroke: currentTheme === 'dark' ? '#334155' : '#cbd5e1', 'stroke-width': 0.8 }, g);
  el('line', { x1: sx(x + w), y1: sy(y), x2: sx(x), y2: sy(y + h), stroke: currentTheme === 'dark' ? '#334155' : '#cbd5e1', 'stroke-width': 0.8 }, g);
  el('circle', { cx: sx(x + w / 2), cy: sy(y + h / 2), r: 4, fill: th.fixtureBg, stroke: th.fixtureStroke, 'stroke-width': 1 }, g);
}

function renderFixtures(parent) {
  const th = T();
  // === COZINHA AMERICANA (Balcão granito + tijolo de vidro) ===
  el('rect', {
    x: sx(3.92),
    y: sy(3.70),
    width: sm(0.32),
    height: sm(1.05),
    fill: currentTheme === 'dark' ? '#243140' : '#334155',
    'fill-opacity': currentTheme === 'dark' ? 0.85 : 0.16,
    stroke: th.fixtureStroke,
    'stroke-width': 1.2,
  }, parent);

  // === COZINHA ===
  // Bancada superior com pia
  el('rect', { x: sx(1.40), y: sy(3.50), width: sm(1.85), height: sm(0.60), fill: th.fixtureCounter, stroke: th.fixtureStroke, 'stroke-width': 1.1 }, parent);
  el('rect', { x: sx(2.05), y: sy(3.60), width: sm(0.55), height: sm(0.38), rx: 4, fill: th.fixtureBg, stroke: th.fixtureStroke, 'stroke-width': 1 }, parent);
  el('circle', { cx: sx(2.325), cy: sy(3.79), r: 3, fill: th.fixtureStroke }, parent);

  // Geladeira
  el('rect', { x: sx(3.30), y: sy(3.52), width: sm(0.64), height: sm(0.64), rx: 4, fill: th.fixtureCounter, stroke: th.fixtureStroke, 'stroke-width': 1.2 }, parent);
  el('line', { x1: sx(3.30), y1: sy(4.10), x2: sx(3.94), y2: sy(4.10), stroke: th.fixtureStroke, 'stroke-width': 1 }, parent);

  // Fogão 4 bocas (canto inferior esquerdo da cozinha)
  el('rect', { x: sx(0.15), y: sy(4.88), width: sm(0.65), height: sm(0.64), rx: 3, fill: th.fixtureCounter, stroke: th.fixtureStroke, 'stroke-width': 1.2 }, parent);
  for (const [bx, by] of [[0.32, 5.06], [0.63, 5.06], [0.32, 5.34], [0.63, 5.34]]) {
    el('circle', { cx: sx(bx), cy: sy(by), r: 7, fill: 'none', stroke: th.fixtureStroke, 'stroke-width': 1.1 }, parent);
  }

  // === ÁREA DE SERVIÇO REFORMADA (integrada ao antigo W.C.) ===
  // Tanque duplo encostado na nova parede divisória
  el('rect', { x: sx(0.14), y: sy(6.70), width: sm(0.92), height: sm(0.55), rx: 3, fill: th.fixtureCounter, stroke: th.fixtureStroke, 'stroke-width': 1.1 }, parent);
  el('rect', { x: sx(0.20), y: sy(6.77), width: sm(0.37), height: sm(0.40), rx: 3, fill: th.fixtureBg, stroke: th.fixtureStroke, 'stroke-width': 0.9 }, parent);
  el('rect', { x: sx(0.63), y: sy(6.77), width: sm(0.37), height: sm(0.40), rx: 3, fill: th.fixtureBg, stroke: th.fixtureStroke, 'stroke-width': 0.9 }, parent);
  // Máquina de lavar ao lado do tanque
  el('rect', { x: sx(1.12), y: sy(6.70), width: sm(0.58), height: sm(0.56), rx: 4, fill: th.fixtureCounter, stroke: th.fixtureStroke, 'stroke-width': 1.1 }, parent);
  el('circle', { cx: sx(1.41), cy: sy(6.98), r: 15, fill: 'none', stroke: th.fixtureStroke, 'stroke-width': 1 }, parent);

  // === BANHO SOCIAL ===
  drawShowerBox(parent, 8.25, 2.40, 0.775, 0.90);
  // Bancada lavatório (canto inferior direito)
  el('rect', { x: sx(8.52), y: sy(3.45), width: sm(0.505), height: sm(0.95), fill: th.fixtureCounter, stroke: th.fixtureStroke, 'stroke-width': 1.1 }, parent);
  el('ellipse', { cx: sx(8.77), cy: sy(3.92), rx: sm(0.15), ry: sm(0.22), fill: th.fixtureBg, stroke: th.fixtureStroke, 'stroke-width': 1 }, parent);
  // Vaso + Bidê na parede esquerda
  drawBidet(parent, 7.10, 2.95);
  drawToilet(parent, 7.10, 3.65, 'right');

  // === BANHO SUÍTE ===
  // Bancada lavatório (topo esquerdo)
  el('rect', { x: sx(11.975), y: sy(5.75), width: sm(0.48), height: sm(0.82), fill: th.fixtureCounter, stroke: th.fixtureStroke, 'stroke-width': 1.1 }, parent);
  el('ellipse', { cx: sx(12.22), cy: sy(6.16), rx: sm(0.14), ry: sm(0.22), fill: th.fixtureBg, stroke: th.fixtureStroke, 'stroke-width': 1 }, parent);
  drawBidet(parent, 12.00, 6.85);
  drawToilet(parent, 12.00, 7.45, 'right');
  drawShowerBox(parent, 11.975, 7.80, 1.30, 0.85);

  // === BANCO DE ALVENARIA REVESTIDA NA VARANDA (antiga floreira) ===
  el('rect', {
    x: sx(8.575),
    y: sy(0.15),
    width: sm(0.45),
    height: sm(2.10),
    fill: th.fixtureCounter,
    stroke: th.fixtureStroke,
    'stroke-width': 1.2,
  }, parent);
  addText(parent, sx(8.80), sy(1.20), 'BANCO', {
    fill: th.labelSub,
    'font-size': 8.5,
    'font-weight': 600,
    'letter-spacing': '0.1em',
    'text-anchor': 'middle',
    transform: `rotate(-90 ${sx(8.80)} ${sy(1.20)})`,
  });
}

function drawBed(parent, x, y, w, h, orientation = 'vertical') {
  const th = T();
  const g = el('g', {}, parent);
  el('rect', {
    x: sx(x),
    y: sy(y),
    width: sm(w),
    height: sm(h),
    rx: 5,
    fill: th.furnBg,
    stroke: th.furnStroke,
    'stroke-width': 1.2,
  }, g);

  if (orientation === 'vertical') {
    // Cabeceira embaixo ou em cima? Aqui cabeceira na parede superior (y)
    el('line', { x1: sx(x), y1: sy(y + 0.55), x2: sx(x + w), y2: sy(y + 0.55), stroke: th.furnStroke, 'stroke-width': 1 }, g);
    // Travesseiros
    const pillowCount = w >= 1.35 ? 2 : 1;
    const pw = (w - 0.18 - (pillowCount - 1) * 0.08) / pillowCount;
    for (let i = 0; i < pillowCount; i++) {
      el('rect', {
        x: sx(x + 0.09 + i * (pw + 0.08)),
        y: sy(y + 0.10),
        width: sm(pw),
        height: sm(0.34),
        rx: 6,
        fill: th.furnSub,
        stroke: th.furnStroke,
        'stroke-width': 0.9,
      }, g);
    }
  } else if (orientation === 'bottom') {
    // Cabeceira na parede inferior (y + h)
    el('line', { x1: sx(x), y1: sy(y + h - 0.55), x2: sx(x + w), y2: sy(y + h - 0.55), stroke: th.furnStroke, 'stroke-width': 1 }, g);
    const pillowCount = w >= 1.35 ? 2 : 1;
    const pw = (w - 0.18 - (pillowCount - 1) * 0.08) / pillowCount;
    for (let i = 0; i < pillowCount; i++) {
      el('rect', {
        x: sx(x + 0.09 + i * (pw + 0.08)),
        y: sy(y + h - 0.44),
        width: sm(pw),
        height: sm(0.34),
        rx: 6,
        fill: th.furnSub,
        stroke: th.furnStroke,
        'stroke-width': 0.9,
      }, g);
    }
  } else if (orientation === 'left') {
    // Cabeceira na parede esquerda (x)
    el('line', { x1: sx(x + 0.55), y1: sy(y), x2: sx(x + 0.55), y2: sy(y + h), stroke: th.furnStroke, 'stroke-width': 1 }, g);
    const pillowCount = h >= 1.30 ? 2 : 1;
    const ph = (h - 0.18 - (pillowCount - 1) * 0.08) / pillowCount;
    for (let i = 0; i < pillowCount; i++) {
      el('rect', {
        x: sx(x + 0.10),
        y: sy(y + 0.09 + i * (ph + 0.08)),
        width: sm(0.34),
        height: sm(ph),
        rx: 6,
        fill: th.furnSub,
        stroke: th.furnStroke,
        'stroke-width': 0.9,
      }, g);
    }
  } else if (orientation === 'right') {
    // Cabeceira na parede direita (x + w)
    el('line', { x1: sx(x + w - 0.55), y1: sy(y), x2: sx(x + w - 0.55), y2: sy(y + h), stroke: th.furnStroke, 'stroke-width': 1 }, g);
    const pillowCount = h >= 1.30 ? 2 : 1;
    const ph = (h - 0.18 - (pillowCount - 1) * 0.08) / pillowCount;
    for (let i = 0; i < pillowCount; i++) {
      el('rect', {
        x: sx(x + w - 0.44),
        y: sy(y + 0.09 + i * (ph + 0.08)),
        width: sm(0.34),
        height: sm(ph),
        rx: 6,
        fill: th.furnSub,
        stroke: th.furnStroke,
        'stroke-width': 0.9,
      }, g);
    }
  }
}

function renderModernFurniture(parent) {
  const th = T();
  const g = el('g', { opacity: 0.9 }, parent);

  // === LIVING REAL (conforme fotos) ===
  // Tapete bege na frente do sofá
  el('rect', { x: sx(4.80), y: sy(2.80), width: sm(1.45), height: sm(1.90), rx: 3, fill: th.rugBg, 'fill-opacity': 0.65, stroke: th.rugStroke, 'stroke-width': 0.9 }, g);
  // Sofá bege encostado na parede do Banho Social (direita)
  el('rect', { x: sx(6.00), y: sy(2.45), width: sm(0.92), height: sm(2.15), rx: 6, fill: th.furnBg, stroke: th.furnStroke, 'stroke-width': 1.2 }, g);
  el('rect', { x: sx(6.70), y: sy(2.45), width: sm(0.22), height: sm(2.15), rx: 4, fill: th.furnSub, stroke: th.furnStroke, 'stroke-width': 1 }, g);
  // Poltrona bege perto da varanda (topo direita)
  el('rect', { x: sx(5.75), y: sy(0.28), width: sm(0.88), height: sm(0.82), rx: 6, fill: th.furnBg, stroke: th.furnStroke, 'stroke-width': 1.1 }, g);
  // Mesa de jantar vidro + 4 cadeiras perto da janela (topo)
  el('rect', { x: sx(3.45), y: sy(0.55), width: sm(1.30), height: sm(0.95), rx: 4, fill: th.winBg, 'fill-opacity': 0.55, stroke: th.fixtureStroke, 'stroke-width': 1.1 }, g);
  for (const [cx, cy] of [[3.80, 0.30], [4.40, 0.30], [3.80, 1.56], [4.40, 1.56]]) {
    el('rect', { x: sx(cx - 0.17), y: sy(cy), width: sm(0.34), height: sm(0.22), rx: 3, fill: th.furnSub, stroke: th.furnStroke, 'stroke-width': 0.9 }, g);
  }
  // Rack + TV na parede esquerda (ao lado da porta social)
  el('rect', { x: sx(1.52), y: sy(0.50), width: sm(0.42), height: sm(1.65), rx: 3, fill: th.furnBg, stroke: th.furnStroke, 'stroke-width': 1.1 }, g);
  el('line', { x1: sx(1.58), y1: sy(0.75), x2: sx(1.58), y2: sy(1.90), stroke: th.doorLeaf, 'stroke-width': 2.5 }, g);
  // Aparador + 2 banquetas na parede superior da cozinha
  el('rect', { x: sx(2.35), y: sy(2.96), width: sm(1.45), height: sm(0.38), rx: 3, fill: th.furnBg, stroke: th.furnStroke, 'stroke-width': 1.1 }, g);

  // === VARANDA ===
  el('circle', { cx: sx(7.85), cy: sy(1.20), r: sm(0.26), fill: th.furnBg, stroke: th.furnStroke, 'stroke-width': 1 }, g);
  el('rect', { x: sx(7.58), y: sy(0.45), width: sm(0.52), height: sm(0.42), rx: 8, fill: th.furnBg, stroke: th.furnStroke, 'stroke-width': 1 }, g);
  el('rect', { x: sx(7.58), y: sy(1.58), width: sm(0.52), height: sm(0.42), rx: 8, fill: th.furnBg, stroke: th.furnStroke, 'stroke-width': 1 }, g);

  // === SUÍTE (Cama Queen + 2 criados-mudos) ===
  drawBed(g, 10.35, 3.50, 1.60, 2.00, 'bottom');
  el('rect', { x: sx(9.82), y: sy(5.05), width: sm(0.45), height: sm(0.42), rx: 3, fill: th.furnBg, stroke: th.furnStroke, 'stroke-width': 1 }, g);
  el('rect', { x: sx(12.03), y: sy(5.05), width: sm(0.45), height: sm(0.42), rx: 3, fill: th.furnBg, stroke: th.furnStroke, 'stroke-width': 1 }, g);

  // === QUARTO 2 (Cama Casal) ===
  drawBed(g, 8.20, 6.65, 1.90, 1.40, 'left');
  el('rect', { x: sx(8.20), y: sy(8.12), width: sm(0.42), height: sm(0.42), rx: 3, fill: th.furnBg, stroke: th.furnStroke, 'stroke-width': 1 }, g);

  // === QUARTO 3 (Cama Solteiro/Viúva + Escrivaninha) ===
  drawBed(g, 6.02, 6.75, 1.90, 1.15, 'right');
  el('rect', { x: sx(5.30), y: sy(8.05), width: sm(1.15), height: sm(0.52), rx: 3, fill: th.furnBg, stroke: th.furnStroke, 'stroke-width': 1 }, g);

  // === Q. SERVIÇO / HOME OFFICE ===
  el('rect', { x: sx(2.85), y: sy(8.05), width: sm(1.45), height: sm(0.52), rx: 3, fill: th.furnBg, stroke: th.furnStroke, 'stroke-width': 1 }, g);
  el('circle', { cx: sx(3.57), cy: sy(7.78), r: sm(0.20), fill: th.furnSub, stroke: th.furnStroke, 'stroke-width': 1 }, g);
}

function renderWindows(parent, labelParent) {
  const th = T();
  for (const w of WINDOWS) {
    const x = sx(w.x);
    const y = sy(w.y);
    const ww = sm(w.w);
    const hh = sm(w.h);

    el('rect', {
      x,
      y,
      width: ww,
      height: hh,
      fill: w.kind === 'sliding' ? th.winSlideBg : th.winBg,
      stroke: th.winStroke,
      'stroke-width': 1.1,
    }, parent);

    // Linhas de vidro
    if (w.orientation === 'h') {
      el('line', { x1: x, y1: y + hh * 0.35, x2: x + ww, y2: y + hh * 0.35, stroke: th.winGlass, 'stroke-width': 1 }, parent);
      el('line', { x1: x, y1: y + hh * 0.65, x2: x + ww, y2: y + hh * 0.65, stroke: th.winGlass, 'stroke-width': 1 }, parent);
      addText(labelParent, x + ww / 2, y - 5, w.label, {
        fill: th.winGlass,
        'font-size': 8.5,
        'font-weight': 600,
        'text-anchor': 'middle',
      });
    } else {
      el('line', { x1: x + ww * 0.35, y1: y, x2: x + ww * 0.35, y2: y + hh, stroke: th.winGlass, 'stroke-width': 1 }, parent);
      el('line', { x1: x + ww * 0.65, y1: y, x2: x + ww * 0.65, y2: y + hh, stroke: th.winGlass, 'stroke-width': 1 }, parent);
      addText(labelParent, x + ww + 8, y + hh / 2, w.label, {
        fill: th.winGlass,
        'font-size': 8.5,
        'font-weight': 600,
        'text-anchor': 'middle',
        transform: `rotate(90 ${x + ww + 8} ${y + hh / 2})`,
      });
    }
  }
}

function renderDoors(parent, labelParent) {
  const th = T();
  for (const d of DOORS) {
    const hx = sx(d.hinge[0]);
    const hy = sy(d.hinge[1]);
    const cx = sx(d.closedEnd[0]);
    const cy = sy(d.closedEnd[1]);
    const lx = sx(d.leafEnd[0]);
    const ly = sy(d.leafEnd[1]);
    const r = Math.hypot(lx - hx, ly - hy);

    // Arco de abertura 90°
    el('path', {
      d: `M ${cx} ${cy} A ${r.toFixed(2)} ${r.toFixed(2)} 0 0 ${d.sweep} ${lx} ${ly}`,
      fill: 'none',
      stroke: th.doorArc,
      'stroke-width': 1.1,
      'stroke-dasharray': '4 3',
    }, parent);

    // Folha da porta
    el('line', {
      x1: hx,
      y1: hy,
      x2: lx,
      y2: ly,
      stroke: th.doorLeaf,
      'stroke-width': 2.4,
      'stroke-linecap': 'round',
    }, parent);

    // Medida da porta (camada opcional)
    addText(labelParent, (hx + cx + lx) / 3, (hy + cy + ly) / 3, d.label, {
      fill: th.dimText,
      'font-size': 8,
      'font-weight': 600,
      'text-anchor': 'middle',
    });
  }
}

function drawDimH(parent, x1m, x2m, ym, text, bold = false) {
  const th = T();
  const x1 = sx(x1m);
  const x2 = sx(x2m);
  const y = sy(ym);
  const stroke = bold ? th.dimBold : th.dimLine;
  el('line', { x1, y1: y, x2, y2: y, stroke, 'stroke-width': bold ? 1.2 : 0.9 }, parent);
  // Ticks arquitetônicos 45°
  for (const px of [x1, x2]) {
    el('line', { x1: px, y1: y - 6, x2: px, y2: y + 6, stroke, 'stroke-width': 0.9 }, parent);
    el('line', { x1: px - 4, y1: y + 4, x2: px + 4, y2: y - 4, stroke, 'stroke-width': 1.3 }, parent);
  }
  addText(parent, (x1 + x2) / 2, y - 6, text, {
    fill: bold ? th.dimTextBold : th.dimText,
    'font-size': bold ? 11.5 : 10,
    'font-weight': bold ? 700 : 500,
    'text-anchor': 'middle',
  });
}

function drawDimV(parent, xm, y1m, y2m, text, bold = false) {
  const th = T();
  const x = sx(xm);
  const y1 = sy(y1m);
  const y2 = sy(y2m);
  const stroke = bold ? th.dimBold : th.dimLine;
  el('line', { x1: x, y1, x2: x, y2, stroke, 'stroke-width': bold ? 1.2 : 0.9 }, parent);
  for (const py of [y1, y2]) {
    el('line', { x1: x - 6, y1: py, x2: x + 6, y2: py, stroke, 'stroke-width': 0.9 }, parent);
    el('line', { x1: x - 4, y1: py + 4, x2: x + 4, y2: py - 4, stroke, 'stroke-width': 1.3 }, parent);
  }
  const midY = (y1 + y2) / 2;
  addText(parent, x + 12, midY, text, {
    fill: bold ? th.dimTextBold : th.dimText,
    'font-size': bold ? 11.5 : 10,
    'font-weight': bold ? 700 : 500,
    'text-anchor': 'middle',
    transform: `rotate(90 ${x + 12} ${midY})`,
  });
}

function renderDimensions(parent) {
  // Cotas superiores parciais
  for (const d of DIMENSIONS.top) {
    drawDimH(parent, d.start, d.end, -0.45, d.text);
  }
  // Cota superior total
  drawDimH(parent, DIMENSIONS.topTotal.start, DIMENSIONS.topTotal.end, -0.88, DIMENSIONS.topTotal.text, true);

  // Cotas inferiores parciais
  for (const d of DIMENSIONS.bottom) {
    drawDimH(parent, d.start, d.end, 9.28, d.text);
  }

  // Cotas verticais direitas parciais e total
  for (const d of DIMENSIONS.right) {
    drawDimV(parent, 13.88, d.start, d.end, d.text);
  }
  drawDimV(parent, 14.32, DIMENSIONS.rightTotal.start, DIMENSIONS.rightTotal.end, DIMENSIONS.rightTotal.text, true);
}

function renderTitleBlock(parent) {
  const th = T();
  const yBase = VIEW_H - 42;
  el('line', { x1: PAD_LEFT, y1: yBase - 18, x2: VIEW_W - PAD_RIGHT, y2: yBase - 18, stroke: th.titleLine, 'stroke-width': 1 }, parent);
  addText(parent, PAD_LEFT, yBase, `${PLAN_META.title.toUpperCase()}  ·  ${PLAN_META.subtitle}`, {
    fill: th.titleText,
    'font-size': 12,
    'font-weight': 700,
    'letter-spacing': '0.04em',
  });
  addText(parent, PAD_LEFT, yBase + 16, `Área útil: ${PLAN_META.usefulAreaOriginal.toFixed(2).replace('.', ',')} m²   |   Envelope: 13,425 × 8,80 m   |   Paredes: 15 cm`, {
    fill: th.titleSub,
    'font-size': 10.5,
  });

  // Barra de escala gráfica (0 - 1 - 2 - 3 m)
  const sbX = VIEW_W - PAD_RIGHT - 300;
  const sbY = yBase - 2;
  for (let i = 0; i < 3; i++) {
    el('rect', {
      x: sbX + i * 100,
      y: sbY,
      width: 100,
      height: 7,
      fill: i % 2 === 0 ? th.scaleDark : th.scaleLight,
      stroke: th.scaleDark,
      'stroke-width': 1,
    }, parent);
    addText(parent, sbX + i * 100, sbY + 19, `${i} m`, {
      fill: th.dimText,
      'font-size': 9.5,
      'text-anchor': 'middle',
    });
  }
  addText(parent, sbX + 300, sbY + 19, '3 m', {
    fill: th.dimText,
    'font-size': 9.5,
    'text-anchor': 'middle',
  });
}

// === INTERATIVIDADE: LISTA DE AMBIENTES ===
function buildRoomList() {
  const list = document.getElementById('room-list');
  list.innerHTML = '';
  for (const r of ROOMS) {
    if (r.hideLabel) continue;
    const item = document.createElement('div');
    item.className = 'room-item';
    item.dataset.roomId = r.id;
    item.innerHTML = `
      <span class="room-item-name">${r.name}</span>
      <span class="room-item-area">${r.area.toFixed(2).replace('.', ',')} m²</span>
    `;
    item.addEventListener('click', () => selectRoom(r.id));
    list.appendChild(item);
  }
}

function selectRoom(roomId) {
  selectedRoomId = selectedRoomId === roomId ? null : roomId;

  document.querySelectorAll('.room-item').forEach((elItem) => {
    elItem.classList.toggle('selected', elItem.dataset.roomId === selectedRoomId);
  });
  document.querySelectorAll('.room-poly').forEach((poly) => {
    poly.classList.toggle('selected', poly.dataset.roomId === selectedRoomId);
  });

  const detail = document.getElementById('room-detail');
  if (!selectedRoomId) {
    detail.innerHTML = `
      <strong>Selecione um ambiente</strong>
      Clique em qualquer cômodo na planta ou na lista acima para ver as medidas exatas.
    `;
    return;
  }

  const room = ROOMS.find((r) => r.id === selectedRoomId);
  if (room) {
    detail.innerHTML = `
      <strong>${room.name} (${room.area.toFixed(2).replace('.', ',')} m²)</strong>
      Medidas: ${room.dimensions}<br/>
      ${room.originalName ? `Planta original: "${room.originalName}"` : 'Conforme planta original'}
    `;
  }
}

// === CAMADAS ===
function bindLayerToggles() {
  document.querySelectorAll('[data-layer]').forEach((checkbox) => {
    checkbox.addEventListener('change', () => {
      const target = document.getElementById(checkbox.dataset.layer);
      if (target) {
        target.setAttribute('display', checkbox.checked ? 'inline' : 'none');
      }
    });
  });
}

// === PAN & ZOOM ===
let zoom = 1;
let panX = 0;
let panY = 0;
let isDragging = false;
let dragStartX = 0;
let dragStartY = 0;

const stage = document.getElementById('canvas-stage');
const sheet = document.getElementById('plan-sheet');
const zoomReadout = document.getElementById('zoom-readout');

function applyTransform() {
  sheet.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
  zoomReadout.textContent = `${Math.round(zoom * 100)}%`;
}

function fitToStage() {
  const rect = stage.getBoundingClientRect();
  const sheetW = 1144;
  const sheetH = (1120 * VIEW_H) / VIEW_W + 24;
  const scale = Math.min((rect.width - 72) / sheetW, (rect.height - 96) / sheetH, 1.15);
  zoom = Math.max(0.4, +scale.toFixed(2));
  panX = 0;
  panY = -12;
  applyTransform();
}

stage.addEventListener('wheel', (e) => {
  e.preventDefault();
  const factor = e.deltaY < 0 ? 1.1 : 0.9;
  zoom = Math.min(3.2, Math.max(0.35, zoom * factor));
  applyTransform();
}, { passive: false });

stage.addEventListener('mousedown', (e) => {
  if (measureMode) return;
  if (e.button !== 0) return;
  isDragging = true;
  dragStartX = e.clientX - panX;
  dragStartY = e.clientY - panY;
  stage.classList.add('dragging');
});

window.addEventListener('mousemove', (e) => {
  if (!isDragging) return;
  panX = e.clientX - dragStartX;
  panY = e.clientY - dragStartY;
  applyTransform();
});

window.addEventListener('mouseup', () => {
  isDragging = false;
  stage.classList.remove('dragging');
});

document.getElementById('btn-zoom-in').addEventListener('click', () => {
  zoom = Math.min(3.2, zoom * 1.18);
  applyTransform();
});
document.getElementById('btn-zoom-out').addEventListener('click', () => {
  zoom = Math.max(0.35, zoom / 1.18);
  applyTransform();
});
document.getElementById('btn-zoom-reset').addEventListener('click', fitToStage);

// === TRENA DIGITAL INTERATIVA ===
let measureMode = false;
let measurePoints = [];

const btnMeasure = document.getElementById('btn-measure');
const measureBanner = document.getElementById('measure-banner');
const measureText = document.getElementById('measure-text');

function clearMeasurement() {
  measurePoints = [];
  const g = document.getElementById('layer-measure');
  if (g) g.innerHTML = '';
  measureText.textContent = 'Modo Trena: clique no ponto inicial na planta';
}

btnMeasure.addEventListener('click', () => {
  measureMode = !measureMode;
  btnMeasure.classList.toggle('active', measureMode);
  stage.classList.toggle('measuring', measureMode);
  measureBanner.classList.toggle('visible', measureMode);
  clearMeasurement();
});

document.getElementById('btn-clear-measure').addEventListener('click', clearMeasurement);

document.getElementById('floorplan-svg').addEventListener('click', (e) => {
  if (!measureMode) return;
  const svg = document.getElementById('floorplan-svg');
  const pt = svg.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  const svgP = pt.matrixTransform(svg.getScreenCTM().inverse());

  const xm = (svgP.x - PAD_LEFT) / SCALE;
  const ym = (svgP.y - PAD_TOP) / SCALE;

  if (measurePoints.length >= 2) {
    clearMeasurement();
  }

  measurePoints.push({ x: svgP.x, y: svgP.y, xm, ym });
  const g = document.getElementById('layer-measure');

  el('circle', { cx: svgP.x, cy: svgP.y, r: 5, fill: '#d97706', stroke: '#fff', 'stroke-width': 2 }, g);

  if (measurePoints.length === 1) {
    measureText.textContent = 'Clique no segundo ponto para medir a distância';
  } else if (measurePoints.length === 2) {
    const [a, b] = measurePoints;
    const dist = Math.hypot(b.xm - a.xm, b.ym - a.ym);
    const dx = Math.abs(b.xm - a.xm);
    const dy = Math.abs(b.ym - a.ym);

    el('line', {
      x1: a.x,
      y1: a.y,
      x2: b.x,
      y2: b.y,
      stroke: '#d97706',
      'stroke-width': 2.2,
      'stroke-dasharray': '6 4',
    }, g);

    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2 - 12;
    el('rect', { x: mx - 38, y: my - 13, width: 76, height: 20, rx: 4, fill: '#1c1d1f' }, g);
    addText(g, mx, my + 1, `${dist.toFixed(2).replace('.', ',')} m`, {
      fill: '#ffffff',
      'font-size': 11,
      'font-weight': 700,
      'text-anchor': 'middle',
    });

    measureText.textContent = `Distância: ${dist.toFixed(2).replace('.', ',')} m  (ΔX: ${dx.toFixed(2)} m · ΔY: ${dy.toFixed(2)} m)`;
  }
});

// === EXPORTADORES: SVG, PNG, DXF (AutoCAD) e PRINT ===
function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

document.getElementById('btn-export-svg').addEventListener('click', () => {
  const svg = document.getElementById('floorplan-svg');
  const serializer = new XMLSerializer();
  const source = '<?xml version="1.0" encoding="UTF-8"?>\n' + serializer.serializeToString(svg);
  downloadFile('planta-apto-final-02.svg', source, 'image/svg+xml;charset=utf-8');
});

document.getElementById('btn-export-png').addEventListener('click', () => {
  const svg = document.getElementById('floorplan-svg');
  const serializer = new XMLSerializer();
  const source = serializer.serializeToString(svg);
  const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const factor = 2.5;
    const canvas = document.createElement('canvas');
    canvas.width = VIEW_W * factor;
    canvas.height = VIEW_H * factor;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = T().sheetBg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    canvas.toBlob((pngBlob) => {
      const pngUrl = URL.createObjectURL(pngBlob);
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = 'planta-apto-final-02.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
    }, 'image/png');
  };
  img.src = url;
});

document.getElementById('btn-export-dxf').addEventListener('click', () => {
  const dxf = generateDXF();
  downloadFile('planta-apto-final-02.dxf', dxf, 'application/dxf');
});

document.getElementById('btn-print').addEventListener('click', () => {
  window.print();
});

/**
 * Gerador DXF (AutoCAD R12) em metros reais (Y invertido para sistema cartesiano CAD)
 */
function generateDXF() {
  const lines = [];
  const push = (...vals) => vals.forEach((v) => lines.push(String(v)));
  const Y = (y) => +(PLAN_META.totalDepth - y).toFixed(4);

  const addLine = (layer, x1, y1, x2, y2) => {
    push(0, 'LINE', 8, layer, 10, x1.toFixed(4), 20, Y(y1), 30, 0, 11, x2.toFixed(4), 21, Y(y2), 31, 0);
  };

  const addRect = (layer, x, y, w, h) => {
    addLine(layer, x, y, x + w, y);
    addLine(layer, x + w, y, x + w, y + h);
    addLine(layer, x + w, y + h, x, y + h);
    addLine(layer, x, y + h, x, y);
  };

  const addTextDXF = (layer, x, y, height, text) => {
    push(0, 'TEXT', 8, layer, 10, x.toFixed(4), 20, Y(y), 30, 0, 40, height.toFixed(3), 1, text);
  };

  push(0, 'SECTION', 2, 'HEADER', 9, '$INSUNITS', 70, 6, 0, 'ENDSEC');
  push(0, 'SECTION', 2, 'ENTITIES');

  // Paredes
  for (const w of WALLS) {
    addRect(w.kind === 'low' ? 'MURETAS' : 'PAREDES', w.x, w.y, w.w, w.h);
  }
  // Janelas
  for (const win of WINDOWS) {
    addRect('JANELAS', win.x, win.y, win.w, win.h);
  }
  // Portas (folha)
  for (const d of DOORS) {
    addLine('PORTAS', d.hinge[0], d.hinge[1], d.leafEnd[0], d.leafEnd[1]);
  }
  // Armários
  for (const c of CLOSETS) {
    addRect('ARMARIOS', c.x, c.y, c.w, c.h);
  }
  // Rótulos
  for (const r of ROOMS) {
    if (r.hideLabel) continue;
    addTextDXF('TEXTOS', r.labelPos.x - 0.5, r.labelPos.y, 0.16, `${r.name} (${r.area.toFixed(2)} m2)`);
  }

  push(0, 'ENDSEC', 0, 'EOF');
  return lines.join('\n');
}

// === TEMA CLARO / ESCURO ===
const btnTheme = document.getElementById('btn-theme');

function applyLayerStates() {
  document.querySelectorAll('[data-layer]').forEach((checkbox) => {
    const target = document.getElementById(checkbox.dataset.layer);
    if (target) {
      target.setAttribute('display', checkbox.checked ? 'inline' : 'none');
    }
  });
}

function applyTheme(theme) {
  currentTheme = theme;
  localStorage.setItem('neon-theme', theme);
  document.documentElement.setAttribute('data-theme', theme);
  document.body.classList.toggle('theme-dark', theme === 'dark');
  if (btnTheme) {
    btnTheme.textContent = theme === 'dark' ? '☀️ Claro' : '🌙 Escuro';
  }
  buildSVG();
  applyLayerStates();
  if (selectedRoomId) {
    const poly = document.querySelector(`.room-poly[data-room-id="${selectedRoomId}"]`);
    if (poly) poly.classList.add('selected');
  }
}

if (btnTheme) {
  btnTheme.addEventListener('click', () => {
    applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
  });
}

// === INICIALIZAÇÃO ===
buildRoomList();
bindLayerToggles();
applyTheme(currentTheme);
window.addEventListener('resize', fitToStage);
requestAnimationFrame(fitToStage);
