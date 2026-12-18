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

function makePorcelainPlayTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  // Porcelanato bege claro polido (60x60 cm) fiel às fotos play1..play8
  ctx.fillStyle = '#e5dfd4';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(165, 155, 140, 0.42)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMarbleStairTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  // Mármore branco-cinza rajado polido (fiel às fotos reais da escada do Apto 32!)
  ctx.fillStyle = '#e7e6e2';
  ctx.fillRect(0, 0, 512, 512);
  let s = 9173;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < 45; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 40 + rand() * 140;
    const ry = 10 + rand() * 28;
    const tone = 185 + Math.floor(rand() * 48);
    ctx.fillStyle = `rgba(${tone}, ${tone + 2}, ${tone + 5}, 0.22)`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, (rand() - 0.5) * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let v = 0; v < 36; v++) {
    const y0 = rand() * 512;
    const amp = 4 + rand() * 14;
    const freq = 0.01 + rand() * 0.025;
    const phase = rand() * Math.PI * 2;
    const shade = 122 + Math.floor(rand() * 68);
    ctx.strokeStyle = `rgba(${shade}, ${shade + 4}, ${shade + 9}, ${0.22 + rand() * 0.32})`;
    ctx.lineWidth = 1.2 + rand() * 4.5;
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 12) {
      const y = y0 + Math.sin(x * freq + phase) * amp + (x * 0.08 * (v % 2 === 0 ? 1 : -1));
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 1.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRibbedPolycarbTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f2f5f8';
  ctx.fillRect(0, 0, 256, 256);
  // Alvéolos finos longitudinais do policarbonato branco translúcido (Fotos 1 e 2!)
  for (let x = 0; x < 256; x += 6) {
    ctx.fillStyle = 'rgba(180, 192, 204, 0.34)';
    ctx.fillRect(x, 0, 2, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeDarkAwningTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  // Cobertura cinza-chumbo/grafite translúcida com juntas metálicas (Foto 1 — lado Norte do Pontilhão!)
  const g = ctx.createLinearGradient(0, 0, 512, 512);
  g.addColorStop(0, '#5a6068');
  g.addColorStop(0.5, '#474c54');
  g.addColorStop(1, '#616870');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  // Alvéolos finos + frisos de junção entre chapas
  for (let y = 0; y < 512; y += 8) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.fillRect(0, y, 512, 2);
  }
  for (const sy of [128, 256, 384]) {
    ctx.fillStyle = '#8b939c';
    ctx.fillRect(0, sy - 3, 512, 6);
    ctx.fillStyle = 'rgba(20, 24, 28, 0.35)';
    ctx.fillRect(0, sy + 3, 512, 3);
  }
  for (const sx of [170, 340]) {
    ctx.fillStyle = 'rgba(165, 172, 180, 0.55)';
    ctx.fillRect(sx - 2, 0, 4, 512);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBeigeColonialTileTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  // Telha colonial PVC/fibrocimento bege-areia com degraus horizontais (Foto 2 — lado Sul do Pontilhão!)
  ctx.fillStyle = '#d7c29e';
  ctx.fillRect(0, 0, 256, 256);
  const rows = 8;
  const rh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const grad = ctx.createLinearGradient(0, r * rh, 0, (r + 1) * rh);
    grad.addColorStop(0, '#e2cfa9');
    grad.addColorStop(0.82, '#cfb790');
    grad.addColorStop(1, '#9f8764');
    ctx.fillStyle = grad;
    ctx.fillRect(0, r * rh, 256, rh);
    ctx.fillStyle = 'rgba(84, 62, 38, 0.34)';
    ctx.fillRect(0, (r + 1) * rh - 3, 256, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeArtificialTurfTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#245830';
  ctx.fillRect(0, 0, 128, 128);
  let s = 3319;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < 1800; i++) {
    const v = Math.floor((rand() - 0.5) * 28);
    ctx.fillStyle = `rgb(${36 + v}, ${88 + v}, ${48 + Math.floor(v * 0.6)})`;
    ctx.fillRect(rand() * 128, rand() * 128, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGlassBlockTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  // Borda espessa esverdeada/acinzentada típica da refração interna do bloco de vidro
  ctx.fillStyle = '#4e6064';
  ctx.fillRect(0, 0, 256, 256);
  // Aro interno refrativo
  const rimGrad = ctx.createLinearGradient(0, 0, 256, 256);
  rimGrad.addColorStop(0, '#9cb5ba');
  rimGrad.addColorStop(0.5, '#6d8287');
  rimGrad.addColorStop(1, '#3e4f54');
  ctx.fillStyle = rimGrad;
  ctx.fillRect(10, 10, 236, 236);
  // Miolo translúcido com relevo ondulado (efeito vidro ondulado / "wave")
  const centerGrad = ctx.createRadialGradient(110, 100, 14, 128, 128, 122);
  centerGrad.addColorStop(0, '#eef7f9');
  centerGrad.addColorStop(0.55, '#bdd3d8');
  centerGrad.addColorStop(0.88, '#7b949a');
  centerGrad.addColorStop(1, '#506469');
  ctx.fillStyle = centerGrad;
  ctx.fillRect(22, 22, 212, 212);
  // Ondulações sutis de refração do vidro
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.36)' : 'rgba(52, 72, 78, 0.24)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(26, 44 + i * 32);
    ctx.bezierCurveTo(88, 22 + i * 32, 168, 66 + i * 32, 230, 44 + i * 32);
    ctx.stroke();
  }
  // Brilho especular na quina superior esquerda + chanfro interno
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, 216, 216);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTulipArtTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 170;
  const ctx = c.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, 256, 170);
  bg.addColorStop(0, '#e89d1c');
  bg.addColorStop(0.5, '#f2b82e');
  bg.addColorStop(1, '#c96818');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 170);
  // Manchas azuis no topo central (como no quadro real!)
  ctx.fillStyle = 'rgba(72, 128, 196, 0.72)';
  ctx.beginPath();
  ctx.ellipse(128, 34, 48, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  // Folhas verdes/amareladas na base
  ctx.strokeStyle = '#6c7c32';
  ctx.lineWidth = 4;
  const tulips = [
    [62, 108], [86, 86], [108, 66], [128, 92], [148, 62], [172, 88], [192, 112], [112, 116], [156, 114],
  ];
  for (const [tx, ty] of tulips) {
    ctx.beginPath();
    ctx.moveTo(tx, 165);
    ctx.quadraticCurveTo(tx - 6, (ty + 165) * 0.5, tx, ty + 10);
    ctx.stroke();
    ctx.fillStyle = '#fbfaf5';
    ctx.beginPath();
    ctx.ellipse(tx, ty, 8, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(220, 200, 170, 0.45)';
    ctx.beginPath();
    ctx.ellipse(tx + 2, ty + 3, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeLighthouseArtTexture() {
  const c = document.createElement('canvas');
  c.width = 180;
  c.height = 240;
  const ctx = c.getContext('2d');
  const sky = ctx.createLinearGradient(0, 0, 0, 165);
  sky.addColorStop(0, '#c8b8a4');
  sky.addColorStop(0.6, '#e8d8be');
  sky.addColorStop(1, '#f3e5c8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 180, 165);
  const sea = ctx.createLinearGradient(0, 165, 0, 240);
  sea.addColorStop(0, '#8ba09e');
  sea.addColorStop(1, '#c9baa2');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 165, 180, 75);
  // Ilha rochosa + farol branco e vermelho (foto real!)
  ctx.fillStyle = '#7b6248';
  ctx.beginPath();
  ctx.ellipse(90, 168, 42, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2efe8';
  ctx.fillRect(85, 118, 10, 46);
  ctx.fillStyle = '#a83c2c';
  ctx.fillRect(84, 114, 12, 8);
  ctx.fillRect(86, 130, 8, 6);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeStripedPillowTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d8dce2';
  ctx.fillRect(0, 0, 128, 128);
  const colors = ['#24344f', '#5a6a85', '#c8ced8', '#1d2b44', '#8e99aa', '#e5e7ec'];
  for (let x = 0; x < 128; x += 6) {
    ctx.fillStyle = colors[(x / 6) % colors.length];
    ctx.fillRect(x, 0, 4, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFloralPillowTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ebeae6';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#2d4166';
  for (const [fx, fy, r] of [[28, 32, 14], [92, 40, 16], [56, 84, 18], [102, 104, 12], [22, 98, 11]]) {
    for (let a = 0; a < 5; a++) {
      const ang = (a / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(fx + Math.cos(ang) * r * 0.5, fy + Math.sin(ang) * r * 0.5, r * 0.42, r * 0.24, ang, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRackWalnutTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#6f482b';
  ctx.fillRect(0, 0, 256, 128);
  for (let y = 0; y < 128; y += 3) {
    const shade = Math.sin(y * 0.22) * 12 + Math.cos(y * 0.09) * 8;
    ctx.fillStyle = `rgb(${Math.round(111 + shade)}, ${Math.round(72 + shade * 0.7)}, ${Math.round(43 + shade * 0.5)})`;
    ctx.fillRect(0, y, 256, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCheckeredGreenTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const cell = 16;
  for (let y = 0; y < 128; y += cell) {
    for (let x = 0; x < 128; x += cell) {
      const ix = (x / cell) % 2;
      const iy = (y / cell) % 2;
      if (ix === 0 && iy === 0) ctx.fillStyle = '#f3f5f1';
      else if (ix === 1 && iy === 1) ctx.fillStyle = '#5c916b';
      else ctx.fillStyle = '#a7c8af';
      ctx.fillRect(x, y, cell, cell);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.5, 3.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeOvalRosePlaqueTexture() {
  const c = document.createElement('canvas');
  c.width = 180;
  c.height = 256;
  const ctx = c.getContext('2d');
  // Fundo creme + borda azul-marinho escura irregular (prato oval decorativo à esquerda do aquário!)
  ctx.fillStyle = '#1b2436';
  ctx.fillRect(0, 0, 180, 256);
  const grad = ctx.createRadialGradient(90, 128, 12, 90, 128, 86);
  grad.addColorStop(0, '#dcd6ca');
  grad.addColorStop(0.68, '#b8b2a8');
  grad.addColorStop(0.86, '#43516a');
  grad.addColorStop(1, '#1a2233');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(90, 128, 78, 114, 0, 0, Math.PI * 2);
  ctx.fill();
  // Folhas verdes escuras
  ctx.fillStyle = '#384f34';
  for (const [lx, ly, rot] of [[68, 148, -0.5], [112, 145, 0.5], [84, 102, -0.2], [104, 116, 0.4], [76, 174, -0.4]]) {
    ctx.beginPath();
    ctx.ellipse(lx, ly, 16, 7, rot, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rosas cor-de-rosa no centro
  for (const [rx, ry, rr] of [[92, 152, 18], [98, 116, 12], [86, 86, 8]]) {
    ctx.fillStyle = '#b96d78';
    ctx.beginPath();
    ctx.arc(rx, ry, rr, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dfa0aa';
    ctx.beginPath();
    ctx.arc(rx - 2, ry - 2, rr * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7d3a46';
    ctx.beginPath();
    ctx.arc(rx, ry, rr * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGrapePlaqueTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 200;
  const ctx = c.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, 128, 200);
  bg.addColorStop(0, '#afa598');
  bg.addColorStop(0.5, '#cec7ba');
  bg.addColorStop(1, '#9e958a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 128, 200);
  // Furo superior de pendurar
  ctx.fillStyle = '#4a4540';
  ctx.beginPath();
  ctx.arc(64, 20, 6, 0, Math.PI * 2);
  ctx.fill();
  // Flores rosadas no topo
  for (const [fx, fy] of [[42, 62], [78, 56]]) {
    ctx.fillStyle = '#8b525c';
    ctx.beginPath(); ctx.arc(fx, fy, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d49aa4';
    ctx.beginPath(); ctx.arc(fx - 2, fy - 2, 9, 0, Math.PI * 2); ctx.fill();
  }
  // Cacho de uvas roxas descendo à direita
  ctx.fillStyle = '#53356b';
  for (const [gx, gy] of [[78, 86], [90, 92], [72, 98], [84, 104], [94, 106], [78, 114], [86, 122], [80, 132]]) {
    ctx.beginPath(); ctx.arc(gx, gy, 7, 0, Math.PI * 2); ctx.fill();
  }
  // Folhas verdes
  ctx.fillStyle = '#4d5d3c';
  ctx.beginPath(); ctx.ellipse(54, 92, 16, 7, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(72, 148, 12, 5, 0.4, 0, Math.PI * 2); ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBlossomPlaqueTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 200;
  const ctx = c.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, 0, 200);
  bg.addColorStop(0, '#2a4a24');
  bg.addColorStop(0.28, '#5f7d52');
  bg.addColorStop(0.65, '#c4cfc0');
  bg.addColorStop(1, '#d8dfd3');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 128, 200);
  // Furo superior de pendurar
  ctx.fillStyle = '#e8ebe4';
  ctx.beginPath();
  ctx.arc(64, 20, 6, 0, Math.PI * 2);
  ctx.fill();
  // Flores claras branco/pêssego + folhas escuras
  ctx.fillStyle = '#2d4426';
  for (const [lx, ly, rot] of [[38, 118, -0.4], [88, 132, 0.5], [52, 152, -0.3], [82, 86, 0.3]]) {
    ctx.beginPath(); ctx.ellipse(lx, ly, 15, 7, rot, 0, Math.PI * 2); ctx.fill();
  }
  for (const [fx, fy, rr] of [[56, 86, 15], [72, 108, 14], [46, 132, 11]]) {
    ctx.fillStyle = '#e8e5d8';
    ctx.beginPath(); ctx.arc(fx, fy, rr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9b58c';
    ctx.beginPath(); ctx.arc(fx + 2, fy + 2, rr * 0.45, 0, Math.PI * 2); ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildFullBuilding3D({ toX, toZ, ROOMS, WALLS, WINDOWS }) {
  const root = new THREE.Group();
  root.name = 'full-building-3d';
  const animatedFish = [];

  const brownTex = makeFacadeBrownTexture();
  const balconyTileTex = makeBalconyFacadeTileTexture();
  const porcelainPlayTex = makePorcelainPlayTexture();
  const marbleStairTex = makeMarbleStairTexture();
  const polycarbTex = makeRibbedPolycarbTexture();
  const darkAwningTex = makeDarkAwningTexture();
  const beigeColonialTex = makeBeigeColonialTileTexture();
  const turfTex = makeArtificialTurfTexture();
  const glassBlockTex = makeGlassBlockTexture();
  const tulipArtTex = makeTulipArtTexture();
  const lighthouseArtTex = makeLighthouseArtTexture();
  const stripedPillowTex = makeStripedPillowTexture();
  const floralPillowTex = makeFloralPillowTexture();
  const rackWalnutTex = makeRackWalnutTexture();
  const checkeredGreenTex = makeCheckeredGreenTexture();
  const ovalRosePlaqueTex = makeOvalRosePlaqueTexture();
  const grapePlaqueTex = makeGrapePlaqueTexture();
  const blossomPlaqueTex = makeBlossomPlaqueTexture();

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
    floorPlay: new THREE.MeshStandardMaterial({ map: porcelainPlayTex, roughness: 0.38, metalness: 0.04 }),
    polycarbonate: new THREE.MeshStandardMaterial({ map: polycarbTex, color: '#f4f7fa', roughness: 0.24, transparent: true, opacity: 0.72, side: THREE.DoubleSide }),
    darkGarageAwning: new THREE.MeshStandardMaterial({ map: darkAwningTex, roughness: 0.36, metalness: 0.22, side: THREE.DoubleSide }),
    beigeColonialRoof: new THREE.MeshStandardMaterial({ map: beigeColonialTex, roughness: 0.54, metalness: 0.06, side: THREE.DoubleSide }),
    artificialTurf: new THREE.MeshStandardMaterial({ map: turfTex, roughness: 0.94 }),
    urnWhite: new THREE.MeshStandardMaterial({ color: '#e6e3da', roughness: 0.80 }),
    snakePlantGreen: new THREE.MeshStandardMaterial({ color: '#4d7a3c', roughness: 0.72 }),
    dracaenaRed: new THREE.MeshStandardMaterial({ color: '#6b362e', roughness: 0.78 }),
    frostedGlass: new THREE.MeshStandardMaterial({ color: '#dce4ea', roughness: 0.55, transparent: true, opacity: 0.78, side: THREE.DoubleSide }),
    frostedDoorGlass: new THREE.MeshStandardMaterial({ color: '#c4dcd7', roughness: 0.44, metalness: 0.08, transparent: true, opacity: 0.85, side: THREE.DoubleSide }),
    alumFrame: new THREE.MeshStandardMaterial({ color: '#b8bdc2', roughness: 0.40, metalness: 0.55 }),
    darkWoodGate: new THREE.MeshStandardMaterial({ color: '#4a2c1d', roughness: 0.68 }),
    safetyYellow: new THREE.MeshStandardMaterial({ color: '#d9b21c', roughness: 0.45 }),
    doormat: new THREE.MeshStandardMaterial({ color: '#6b4e34', roughness: 0.95 }),
    paintingBlue: new THREE.MeshStandardMaterial({ color: '#6c9ec4', roughness: 0.75 }),
    cushionLight: new THREE.MeshStandardMaterial({ color: '#ddd5c2', roughness: 0.88 }),
    hallAccentGray: new THREE.MeshStandardMaterial({ color: '#5c5a57', roughness: 0.88 }),
    armchairRed: new THREE.MeshStandardMaterial({ color: '#c42b23', roughness: 0.78 }),
    travertine: new THREE.MeshStandardMaterial({ color: '#d8d0c0', roughness: 0.42 }),
    sunflowerYellow: new THREE.MeshStandardMaterial({ color: '#e6b822', roughness: 0.72 }),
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
    stair: new THREE.MeshStandardMaterial({ map: marbleStairTex, roughness: 0.24, metalness: 0.06 }),
    hallWoodFloor: new THREE.MeshStandardMaterial({ color: '#dfd9ce', roughness: 0.50 }),
    extinguisherRed: new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.35, metalness: 0.15 }),
    doorHoneyWood: new THREE.MeshStandardMaterial({ color: '#9c6334', roughness: 0.52 }),
    doorMahogany: new THREE.MeshStandardMaterial({ color: '#6e361c', roughness: 0.44 }),
    doorDarkFrame: new THREE.MeshStandardMaterial({ color: '#5b331d', roughness: 0.60 }),
    smartLockGlass: new THREE.MeshStandardMaterial({ color: '#0d1015', roughness: 0.08, metalness: 0.42 }),
    smartLockMetal: new THREE.MeshStandardMaterial({ color: '#4c5259', roughness: 0.28, metalness: 0.78 }),
    smartLockLed: new THREE.MeshBasicMaterial({ color: '#e2f1ff' }),
    sofaNavy: new THREE.MeshStandardMaterial({ color: '#1b3050', roughness: 0.86 }),
    sofaGray: new THREE.MeshStandardMaterial({ color: '#6b727d', roughness: 0.84 }),
    pillowStriped: new THREE.MeshStandardMaterial({ map: stripedPillowTex, roughness: 0.88 }),
    pillowFloral: new THREE.MeshStandardMaterial({ map: floralPillowTex, roughness: 0.88 }),
    mirrorGlass: new THREE.MeshStandardMaterial({ color: '#c8d8e4', roughness: 0.04, metalness: 0.94 }),
    rackCream: new THREE.MeshStandardMaterial({ color: '#e8e1d3', roughness: 0.48, metalness: 0.04 }),
    rackWalnut: new THREE.MeshStandardMaterial({ map: rackWalnutTex, roughness: 0.50, metalness: 0.05 }),
    tvBezel: new THREE.MeshStandardMaterial({ color: '#14171c', roughness: 0.36, metalness: 0.45 }),
    tvScreen: new THREE.MeshStandardMaterial({ color: '#0a0d12', roughness: 0.08, metalness: 0.38 }),
    glassBlock: new THREE.MeshStandardMaterial({ map: glassBlockTex, color: '#e6f2f5', roughness: 0.08, metalness: 0.18, transparent: true, opacity: 0.64 }),
    groutWhite: new THREE.MeshStandardMaterial({ color: '#f1f0eb', roughness: 0.90, metalness: 0.0 }),
    gessoWhite: new THREE.MeshStandardMaterial({ color: '#f3f3f0', emissive: '#2e2e2c', emissiveIntensity: 0.20, roughness: 0.88 }),
    spotLedWarm: new THREE.MeshStandardMaterial({ color: '#fff8e8', emissive: '#ffebbf', emissiveIntensity: 1.5, roughness: 0.2 }),
    bookCoverDark: new THREE.MeshStandardMaterial({ color: '#22262b', roughness: 0.72 }),
    decorWhite: new THREE.MeshStandardMaterial({ color: '#f2f1ec', roughness: 0.35 }),
    blackGranite: new THREE.MeshStandardMaterial({ color: '#1a1d20', roughness: 0.22, metalness: 0.18 }),
    applianceWhite: new THREE.MeshStandardMaterial({ color: '#f5f6f7', roughness: 0.26, metalness: 0.10 }),
    aquariumGlow: new THREE.MeshStandardMaterial({ color: '#45d4e0', emissive: '#1a7e8a', emissiveIntensity: 0.38, roughness: 0.06, metalness: 0.12, transparent: true, opacity: 0.28, depthWrite: false }),
    aquariumGlass: new THREE.MeshStandardMaterial({ color: '#d8f6fa', roughness: 0.04, metalness: 0.18, transparent: true, opacity: 0.22, depthWrite: false }),
    aquariumSubstrate: new THREE.MeshStandardMaterial({ color: '#2b241c', roughness: 0.95 }),
    aquariumFrameOuter: new THREE.MeshStandardMaterial({ color: '#cfc6b5', roughness: 0.62 }),
    aquariumFrameRidge: new THREE.MeshStandardMaterial({ color: '#dfd8c8', roughness: 0.55 }),
    aquariumFrameGroove: new THREE.MeshStandardMaterial({ color: '#a59c8b', roughness: 0.72 }),
    plaqueOvalRose: new THREE.MeshStandardMaterial({ map: ovalRosePlaqueTex, roughness: 0.52 }),
    plaqueGrape: new THREE.MeshStandardMaterial({ map: grapePlaqueTex, roughness: 0.58 }),
    plaqueBlossom: new THREE.MeshStandardMaterial({ map: blossomPlaqueTex, roughness: 0.58 }),
    aquariumPlantLight: new THREE.MeshStandardMaterial({ color: '#72c946', emissive: '#224a12', emissiveIntensity: 0.25, roughness: 0.65 }),
    aquariumPlantMid: new THREE.MeshStandardMaterial({ color: '#449930', emissive: '#14380c', emissiveIntensity: 0.22, roughness: 0.68 }),
    aquariumPlantDark: new THREE.MeshStandardMaterial({ color: '#2a6920', roughness: 0.72 }),
    fishOrange: new THREE.MeshStandardMaterial({ color: '#ff6a14', emissive: '#b83c00', emissiveIntensity: 0.45, roughness: 0.30 }),
    fishNeonBlue: new THREE.MeshStandardMaterial({ color: '#00d9ff', emissive: '#007ca8', emissiveIntensity: 0.55, roughness: 0.25 }),
    fishYellow: new THREE.MeshStandardMaterial({ color: '#ffd426', emissive: '#a87d00', emissiveIntensity: 0.40, roughness: 0.30 }),
    checkeredGreen: new THREE.MeshStandardMaterial({ map: checkeredGreenTex, roughness: 0.90 }),
    xmasGreen: new THREE.MeshStandardMaterial({ color: '#1e4d2b', roughness: 0.85 }),
    xmasRed: new THREE.MeshStandardMaterial({ color: '#c81e1e', roughness: 0.30, metalness: 0.25 }),
    tulipArt: new THREE.MeshStandardMaterial({ map: tulipArtTex, roughness: 0.65 }),
    lighthouseArt: new THREE.MeshStandardMaterial({ map: lighthouseArtTex, roughness: 0.68 }),
    hydrangeaArt: new THREE.MeshStandardMaterial({ color: '#7fa8c9', roughness: 0.72 }),
    handrail: new THREE.MeshStandardMaterial({ color: '#c4c9ce', roughness: 0.32, metalness: 0.78 }),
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

    if (mode === 'portaria') {
      // Fachada Nascente da Portaria: modelada em detalhe no Pavimento 3 (porta dupla Blindex + janela estreita)
      return;
    }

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
  function buildApartmentShell(parent, baseY, side = 1, balconyStyle = 'wood', balconyPlanter = false, openKitchen = false) {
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
      // No Apto 102 (openKitchen), recorta o vão vazado do aquário embutido na parede Sul do jantar (Z = 5.55, X = 4.92..5.88, y = 1.24..1.72)!
      if (openKitchen && side === 1 && w.y === 5.55 && w.x === 2.575 && w.w > 4.0) {
        const aqX0 = 4.92;
        const aqX1 = 5.88;
        const aqY0 = 1.24;
        const aqY1 = 1.72;
        addBox(aptGroup, w.x, baseY, w.y, aqX0 - w.x, h, w.h, MAT.wallInt, true, true);
        addBox(aptGroup, aqX1, baseY, w.y, (w.x + w.w) - aqX1, h, w.h, MAT.wallInt, true, true);
        addBox(aptGroup, aqX0, baseY, w.y, aqX1 - aqX0, aqY0, w.h, MAT.wallInt, true, true);
        addBox(aptGroup, aqX0, baseY + aqY1, w.y, aqX1 - aqX0, h - aqY1, w.h, MAT.wallInt, true, true);
        continue;
      }
      addBox(aptGroup, mapX(w.x, w.w), baseY, w.y, w.w, h, w.h, isOuter ? MAT.facadeWhite : MAT.wallInt, true, true);
    }
    // Parede original da cozinha (fechada na planta original dos outros apartamentos; aberta no Apto 102 com passa-pratos de blocos de vidro!)
    if (!openKitchen) {
      addBox(aptGroup, mapX(3.975, 0.15), baseY, 3.70, 0.15, CEIL_H, 1.15, MAT.wallInt, true, true);
    }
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

  // Helper para o núcleo central da escada/hall (X = -1.35..1.35 = 2,70 m; Z = 0..3.35)
  // Fiel às fotos reais da entrada do Apto 32: degraus em mármore branco-cinza rajado, leque na curva,
  // mureta central de alvenaria com capeamento de mármore, corrimão tubular na parede e janela basculante!
  function buildStairCoreLevel(parent, baseY, includeSteps = true, includeFloorSlab = true) {
    const g = new THREE.Group();
    if (includeFloorSlab) {
      if (baseY === 0) {
        addBox(g, -1.35, baseY - SLAB_T, 0.0, 2.70, SLAB_T, 3.35, MAT.slab, true, true);
      } else {
        // Laje cobre apenas o Hall (Z = 2.42..3.35), deixando o poço da escada (Z = 0.15..2.42) com pé-direito livre!
        addBox(g, -1.35, baseY - SLAB_T, 2.42, 2.70, SLAB_T, 0.93, MAT.slab, true, true);
      }
      // Piso claro amadeirado no Hall dos apartamentos (Z = 2.42..3.35)
      addBox(g, -1.34, baseY + 0.008, 2.42, 2.68, 0.015, 0.92, MAT.hallWoodFloor, false, true);
    }

    // Parede frontal Norte da caixa de escada: fechada de laje a laje (FLOOR_H = 2,85 m, sem frestas!)
    // A janela basculante 3x3 fica acima do corrimão da curva (no início da faixa do pavimento superior: y = baseY + 0.14..0.86)
    if (baseY === 0) {
      addBox(g, -1.35, baseY, 0.0, 2.70, FLOOR_H, 0.16, MAT.facadeWhite, true, true);
    } else {
      const winX0 = -0.42;
      const winW = 0.84;
      const winY0 = 0.14;
      const winH = 0.72;
      addBox(g, -1.35, baseY, 0.0, 1.35 + winX0, FLOOR_H, 0.16, MAT.facadeWhite, true, true);
      addBox(g, winX0 + winW, baseY, 0.0, 1.35 - (winX0 + winW), FLOOR_H, 0.16, MAT.facadeWhite, true, true);
      addBox(g, winX0, baseY, 0.0, winW, winY0, 0.16, MAT.facadeWhite, true, true);
      addBox(g, winX0, baseY + winY0 + winH, 0.0, winW, FLOOR_H - (winY0 + winH), 0.16, MAT.facadeWhite, true, true);
      // Peitoril de mármore + moldura e quadriculado 3x3 da janela basculante
      addBox(g, winX0 - 0.02, baseY + winY0 - 0.02, -0.02, winW + 0.04, 0.035, 0.22, MAT.stair, false, true);
      addBox(g, winX0, baseY + winY0, 0.06, winW, winH, 0.03, MAT.glass, false, false);
      for (let c = 0; c <= 3; c++) {
        const wx = winX0 + (winW * c) / 3 - (c === 3 ? 0.035 : 0);
        addBox(g, wx, baseY + winY0, 0.05, 0.035, winH, 0.055, MAT.whiteMetal, false, false);
      }
      for (let r = 0; r <= 3; r++) {
        const wy = winY0 + (winH * r) / 3 - (r === 3 ? 0.035 : 0);
        addBox(g, winX0, baseY + wy, 0.05, winW, 0.035, 0.055, MAT.whiteMetal, false, false);
      }
      // Extintor vermelho ao lado da janela basculante (como na foto real!)
      const ext = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.42, 12), MAT.extinguisherRed);
      ext.position.set(toX(-1.12), baseY + 0.48, toZ(0.24));
      g.add(ext);
    }

    // Paredes laterais da caixa de escada fechadas de laje a laje (FLOOR_H, deixando vão das portas em Z = 2.45..3.30)
    addBox(g, -1.50, baseY, 0.15, 0.15, FLOOR_H, 2.30, MAT.wallInt, true, true);
    addBox(g, 1.35, baseY, 0.15, 0.15, FLOOR_H, 2.30, MAT.wallInt, true, true);

    // No Térreo (Apto 32): parede Sul do Hall com a porta de serviço de madeira mel + puxador inox (foto 3!)
    if (baseY === 0) {
      addBox(g, -1.35, baseY, 3.30, 1.60, CEIL_H, 0.14, MAT.wallInt, true, true);
      addBox(g, 1.18, baseY, 3.30, 0.22, CEIL_H, 0.14, MAT.wallInt, true, true);
      addBox(g, 0.25, baseY + 2.14, 3.30, 0.93, CEIL_H - 2.14, 0.14, MAT.wallInt, true, true);
      addBox(g, 0.22, baseY, 3.27, 0.07, 2.18, 0.18, MAT.doorDarkFrame, true, true);
      addBox(g, 1.14, baseY, 3.27, 0.07, 2.18, 0.18, MAT.doorDarkFrame, true, true);
      addBox(g, 0.22, baseY + 2.12, 3.27, 0.99, 0.07, 0.18, MAT.doorDarkFrame, true, true);
      addBox(g, 0.29, baseY + 0.01, 3.31, 0.85, 2.11, 0.05, MAT.doorHoneyWood, true, true);
      addBox(g, 0.36, baseY + 0.95, 3.26, 0.03, 0.36, 0.04, MAT.handrail, false, false);
    }

    // Escada em U compacta de mármore rajado com 16 degraus (6 retos + 4 em leque na curva + 6 retos)
    // e mureta central de alvenaria (0,18 m) com capeamento inclinado de mármore!
    if (includeSteps) {
      const totalSteps = 16;
      const straightPerFlight = 6;
      const stepH = FLOOR_H / totalSteps; // ~0.178 m
      const zHall = 2.42;
      const zTurn = 1.13;
      const stepD = (zHall - zTurn) / straightPerFlight; // ~0.215 m
      const spineHalf = 0.09; // mureta central de 0,18 m de espessura (X = -0.09..+0.09)

      const addWinderStep = (ptsXZ, yTop, thickness) => {
        const shape = new THREE.Shape();
        ptsXZ.forEach(([px, pz], idx) => {
          const sx = toX(px);
          const sy = -toZ(pz);
          if (idx === 0) shape.moveTo(sx, sy);
          else shape.lineTo(sx, sy);
        });
        shape.closePath();
        const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
        geo.rotateX(-Math.PI / 2);
        const mesh = new THREE.Mesh(geo, MAT.stair);
        mesh.position.y = yTop - thickness;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        g.add(mesh);
      };

      // 1º Lance (lado +X: X = +0.09..+1.35, 6 degraus retos de mármore subindo de Z = 2.42 até Z = 1.13)
      for (let i = 0; i < straightPerFlight; i++) {
        const zStart = zHall - (i + 1) * stepD;
        const yBot = baseY + i * stepH;
        addBox(g, spineHalf, yBot, zStart, 1.35 - spineHalf, stepH, stepD + 0.02, MAT.stair, true, true);
        addBox(g, 1.325, yBot + stepH, zStart, 0.025, 0.09, stepD + 0.01, MAT.stair, false, true);
      }

      // Curva com 4 degraus em leque (Z = 0.16..1.13, girando ao redor do pivô central (0, 1.13))
      const winderPolys = [
        [[0.0, zTurn], [1.35, zTurn], [1.35, 0.16]],
        [[0.0, zTurn], [1.35, 0.16], [0.0, 0.16]],
        [[0.0, zTurn], [0.0, 0.16], [-1.35, 0.16]],
        [[0.0, zTurn], [-1.35, 0.16], [-1.35, zTurn]],
      ];
      winderPolys.forEach((poly, idx) => {
        const stepIdx = straightPerFlight + idx; // 6, 7, 8, 9
        const yTop = baseY + (stepIdx + 1) * stepH;
        addWinderStep(poly, yTop, stepH + 0.12);
      });

      // 2º Lance (lado -X: X = -1.35..-0.09, 6 degraus retos de mármore subindo de Z = 1.13 até Z = 2.42)
      for (let i = 0; i < straightPerFlight; i++) {
        const stepIdx = straightPerFlight + 4 + i; // 10..15
        const zStart = zTurn + i * stepD;
        const yBot = baseY + stepIdx * stepH;
        addBox(g, -1.35, yBot, zStart - 0.02, 1.35 - spineHalf, stepH, stepD + 0.02, MAT.stair, true, true);
        addBox(g, -1.35, yBot + stepH, zStart, 0.025, 0.09, stepD + 0.01, MAT.stair, false, true);
      }

      // Laje inclinada branca (fundo liso sob os dois lances, como nas fotos 2 e 5)
      const flightRun = zHall - zTurn;
      const flightRise = straightPerFlight * stepH;
      const soffitLen = Math.hypot(flightRun, flightRise);
      const soffitAng = Math.atan2(flightRise, flightRun);
      const soffit1 = new THREE.Mesh(new THREE.BoxGeometry(1.35 - spineHalf, 0.14, soffitLen), MAT.wallInt);
      soffit1.position.set(toX((1.35 + spineHalf) / 2), baseY + flightRise * 0.5 - 0.12, toZ((zHall + zTurn) / 2));
      soffit1.rotation.x = soffitAng;
      g.add(soffit1);

      const soffit2 = new THREE.Mesh(new THREE.BoxGeometry(1.35 - spineHalf, 0.14, soffitLen), MAT.wallInt);
      soffit2.position.set(toX((-1.35 - spineHalf) / 2), baseY + (straightPerFlight + 4) * stepH + flightRise * 0.5 - 0.12, toZ((zHall + zTurn) / 2));
      soffit2.rotation.x = -soffitAng;
      g.add(soffit2);

      // Mureta central de alvenaria branca (X = -0.09..+0.09, Z = 1.13..2.42) com topo inclinado + capeamento de mármore rajado!
      const addSlopedParapet = (yStartZHall, yEndZTurn, z1, z2) => {
        const s = new THREE.Shape();
        const len = Math.abs(z1 - z2);
        s.moveTo(0, 0);
        s.lineTo(len, 0);
        s.lineTo(len, yEndZTurn);
        s.lineTo(0, yStartZHall);
        s.closePath();
        const geo = new THREE.ExtrudeGeometry(s, { depth: spineHalf * 2, bevelEnabled: false });
        geo.rotateY(Math.PI / 2);
        const wallMesh = new THREE.Mesh(geo, MAT.wallInt);
        wallMesh.position.set(toX(-spineHalf), baseY, toZ(z1));
        wallMesh.castShadow = true;
        wallMesh.receiveShadow = true;
        g.add(wallMesh);

        const dy = yEndZTurn - yStartZHall;
        const capLen = Math.hypot(len, dy) + 0.04;
        const capAng = Math.atan2(dy, len);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(spineHalf * 2 + 0.04, 0.045, capLen), MAT.stair);
        cap.position.set(toX(0), baseY + (yStartZHall + yEndZTurn) / 2 + 0.02, toZ((z1 + z2) / 2));
        cap.rotation.x = capAng;
        cap.castShadow = true;
        cap.receiveShadow = true;
        g.add(cap);
      };
      addSlopedParapet(0.95, 1.98, zHall, zTurn);
      addBox(g, -spineHalf, baseY + 1.85, zTurn, spineHalf * 2, FLOOR_H - 1.85 + 0.95, 0.16, MAT.wallInt, true, true);

      // Corrimãos tubulares metálicos prateados fixados nas paredes (fotos 1, 2, 4, 5!)
      const addWallRail = (x1, y1, z1, x2, y2, z2) => {
        const p1 = new THREE.Vector3(toX(x1), baseY + y1, toZ(z1));
        const p2 = new THREE.Vector3(toX(x2), baseY + y2, toZ(z2));
        const len = p1.distanceTo(p2);
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, len, 10), MAT.handrail);
        bar.position.copy(p1).add(p2).multiplyScalar(0.5);
        bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize());
        g.add(bar);
      };
      addWallRail(1.29, 0.90, 2.38, 1.29, 0.90 + flightRise, 1.18);
      addWallRail(1.24, 0.90 + flightRise, 0.22, -1.24, 0.90 + (straightPerFlight + 4) * stepH, 0.22);
      addWallRail(-1.29, 0.90 + (straightPerFlight + 4) * stepH, 1.18, -1.29, 0.90 + FLOOR_H, 2.38);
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
    addBox(g, -1.525, y + 0.01, 3.35, 1.50, 0.02, 5.30, MAT.floorGarage, false, true);
    // Paredes externas do Depósito (Norte, Sul e fechamento contra a encosta em Oeste)
    addBox(g, -13.425, y, 0.0, 12.075, CEIL_H, 0.18, MAT.facadeWhite, true, true);
    addBox(g, -13.425, y, 8.62, 13.425, CEIL_H, 0.18, MAT.facadeWhite, true, true);
    addBox(g, -13.425, y, 0.18, 0.20, CEIL_H, 8.44, MAT.facadeWhite, true, true);

    // Fechamento do Hall do 2º Subsolo: parede do Depósito + portas brancas (Depósito e Apto 22 social/serviço)
    // 1. Parede Sul do Hall fechando o Depósito (Z = 3.30, X = -1.50..0.00)
    addBox(g, -1.50, y, 3.30, 1.50, CEIL_H, 0.14, MAT.wallInt, true, true);
    // 2. Porta branca de acesso ao Depósito (X = -1.50, Z = 2.45..3.35)
    addBox(g, -1.50, y + 2.14, 2.45, 0.15, CEIL_H - 2.14, 0.90, MAT.wallInt, true, true);
    addBox(g, -1.52, y, 2.43, 0.19, 2.16, 0.06, MAT.whiteMetal, true, true);
    addBox(g, -1.52, y, 3.29, 0.19, 2.16, 0.06, MAT.whiteMetal, true, true);
    addBox(g, -1.52, y + 2.10, 2.43, 0.19, 0.06, 0.92, MAT.whiteMetal, true, true);
    addBox(g, -1.45, y + 0.01, 2.49, 0.05, 2.10, 0.80, MAT.facadeWhite, true, true);
    addBox(g, -1.39, y + 1.00, 3.16, 0.04, 0.12, 0.03, MAT.handrail, false, false);
    // 3. Porta branca social do Apto 22 (X = +1.35, Z = 2.45..3.35)
    addBox(g, 1.35, y + 2.14, 2.45, 0.15, CEIL_H - 2.14, 0.90, MAT.wallInt, true, true);
    addBox(g, 1.33, y, 2.43, 0.19, 2.16, 0.06, MAT.whiteMetal, true, true);
    addBox(g, 1.33, y, 3.29, 0.19, 2.16, 0.06, MAT.whiteMetal, true, true);
    addBox(g, 1.33, y + 2.10, 2.43, 0.19, 0.06, 0.92, MAT.whiteMetal, true, true);
    addBox(g, 1.40, y + 0.01, 2.49, 0.05, 2.10, 0.80, MAT.facadeWhite, true, true);
    addBox(g, 1.35, y + 1.00, 2.60, 0.04, 0.12, 0.03, MAT.handrail, false, false);
    // 4. Porta branca de serviço do Apto 22 (Z = 3.30, X = 0.00..1.35)
    addBox(g, 0.00, y, 3.30, 0.24, CEIL_H, 0.14, MAT.wallInt, true, true);
    addBox(g, 1.12, y, 3.30, 0.25, CEIL_H, 0.14, MAT.wallInt, true, true);
    addBox(g, 0.24, y + 2.14, 3.30, 0.88, CEIL_H - 2.14, 0.14, MAT.wallInt, true, true);
    addBox(g, 0.22, y, 3.28, 0.06, 2.16, 0.18, MAT.whiteMetal, true, true);
    addBox(g, 1.08, y, 3.28, 0.06, 2.16, 0.18, MAT.whiteMetal, true, true);
    addBox(g, 0.22, y + 2.10, 3.28, 0.92, 0.06, 0.18, MAT.whiteMetal, true, true);
    addBox(g, 0.28, y + 0.01, 3.34, 0.80, 2.10, 0.05, MAT.facadeWhite, true, true);
    addBox(g, 0.38, y + 1.00, 3.29, 0.03, 0.12, 0.04, MAT.handrail, false, false);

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

    // === HALL DO 1º SUBSOLO (APTO 12 + PORTA EM GRADE BRANCA PARA A GARAGEM — fiel às fotos reais!) ===
    // 1. Parede Oeste fechada do Hall (X = -1.50, Z = 2.45..3.44)
    addBox(g, -1.50, y, 2.45, 0.15, CEIL_H, 0.99, MAT.wallInt, true, true);
    // 2. Parede Sul do Hall (Z = 3.30, X = -1.50..+1.35) com Porta em Grade Branca (garagem) e Porta de Madeira (Apto 12)
    addBox(g, -1.50, y, 3.30, 0.25, CEIL_H, 0.14, MAT.wallInt, true, true);              // Trecho Oeste (-1.50..-1.25)
    addBox(g, -0.40, y, 3.30, 0.64, CEIL_H, 0.14, MAT.wallInt, true, true);              // Trecho central entre grade e porta 12
    addBox(g, 1.10, y, 3.30, 0.27, CEIL_H, 0.14, MAT.wallInt, true, true);               // Trecho Leste (1.10..1.37)
    addBox(g, -1.25, y + 2.14, 3.30, 0.85, CEIL_H - 2.14, 0.14, MAT.wallInt, true, true); // Verga sobre a grade branca
    addBox(g, 0.24, y + 2.14, 3.30, 0.86, CEIL_H - 2.14, 0.14, MAT.wallInt, true, true);  // Verga sobre a porta 12
    // Porta em grade metálica branca (X = -1.25..-0.40, h = 2.12 m) com barras verticais e travessa central
    addBox(g, -1.25, y + 0.02, 3.34, 0.04, 2.12, 0.05, MAT.whiteMetal, true, true);
    addBox(g, -0.44, y + 0.02, 3.34, 0.04, 2.12, 0.05, MAT.whiteMetal, true, true);
    addBox(g, -1.25, y + 0.02, 3.34, 0.85, 0.05, 0.05, MAT.whiteMetal, true, true);
    addBox(g, -1.25, y + 1.04, 3.34, 0.85, 0.045, 0.05, MAT.whiteMetal, true, true);
    addBox(g, -1.25, y + 2.09, 3.34, 0.85, 0.05, 0.05, MAT.whiteMetal, true, true);
    for (let gx = -1.16; gx <= -0.50; gx += 0.095) {
      addBox(g, gx, y + 0.06, 3.35, 0.028, 2.04, 0.03, MAT.whiteMetal, true, false);
    }
    addBox(g, -0.46, y + 1.02, 3.30, 0.04, 0.10, 0.04, MAT.handrail, false, false);      // Fechadura da grade
    addBox(g, -1.22, y + 0.025, 2.72, 0.78, 0.012, 0.52, MAT.doormat, false, true);      // Capacho da grade
    // Porta de serviço em madeira escura do Apto 12 (Z = 3.30, X = 0.24..1.10)
    addBox(g, 0.22, y, 3.27, 0.06, 2.16, 0.18, MAT.doorDarkFrame, true, true);
    addBox(g, 1.06, y, 3.27, 0.06, 2.16, 0.18, MAT.doorDarkFrame, true, true);
    addBox(g, 0.22, y + 2.10, 3.27, 0.90, 0.06, 0.18, MAT.doorDarkFrame, true, true);
    addBox(g, 0.28, y + 0.01, 3.32, 0.78, 2.09, 0.05, MAT.darkWoodGate, true, true);
    addBox(g, 0.96, y + 0.98, 3.28, 0.03, 0.14, 0.04, MAT.handrail, false, false);
    addBox(g, 0.30, y + 0.025, 2.82, 0.74, 0.012, 0.42, MAT.doormat, false, true);       // Capacho porta 12
    // 3. Porta social em madeira escura do Apto 12 (X = +1.35, Z = 2.45..3.35)
    addBox(g, 1.35, y + 2.14, 2.45, 0.15, CEIL_H - 2.14, 0.90, MAT.wallInt, true, true);
    addBox(g, 1.33, y, 2.43, 0.19, 2.16, 0.06, MAT.doorDarkFrame, true, true);
    addBox(g, 1.33, y, 3.29, 0.19, 2.16, 0.06, MAT.doorDarkFrame, true, true);
    addBox(g, 1.33, y + 2.10, 2.43, 0.19, 0.06, 0.92, MAT.doorDarkFrame, true, true);
    addBox(g, 1.40, y + 0.01, 2.49, 0.05, 2.10, 0.80, MAT.darkWoodGate, true, true);
    addBox(g, 1.35, y + 0.98, 2.60, 0.04, 0.14, 0.03, MAT.handrail, false, false);

    // === GARAGEM AMPLIADA (X = -18.50..-5.20, Z = -4.00..12.50: de muro a muro, da rua até o meio do play) ===
    addBox(g, -18.50, y - SLAB_T, -4.00, 13.30, SLAB_T, 16.50, MAT.slab, true, true);
    addBox(g, -18.40, y + 0.01, -3.90, 13.15, 0.02, 16.30, MAT.floorGarage, false, true);

    // Laje do hall/circulação traseira ligando a Garagem (X = -5.20) ao poço da escada (X = -1.35..0, Z = 0..3.35 livre)
    addBox(g, -5.20, y - SLAB_T, 0.0, 3.85, SLAB_T, 8.80, MAT.slab, true, true);
    addBox(g, -1.35, y - SLAB_T, 3.35, 1.35, SLAB_T, 5.45, MAT.slab, true, true);
    addBox(g, -5.20, y + 0.01, 0.15, 3.85, 0.02, 8.50, MAT.slabTop, false, true);
    addBox(g, -1.35, y + 0.01, 3.35, 1.35, 0.02, 5.30, MAT.slabTop, false, true);

    // Fechamento em muro/alvenaria sob a laje ampliada da garagem (y = 0..5.50: frontal, laterais Norte/Sul e fechamentos traseiros dos recuos)
    addBox(g, -18.50, 0, -4.00, 0.24, y - SLAB_T, 16.50, MAT.facadeWhite, true, true); // Frente (encosta)
    addBox(g, -18.50, 0, -4.00, 13.30, y - SLAB_T, 0.22, MAT.facadeWhite, true, true); // Muro lateral Norte
    addBox(g, -18.50, 0, 12.28, 13.30, y - SLAB_T, 0.22, MAT.facadeWhite, true, true); // Muro lateral Sul
    addBox(g, -5.42, 0, -4.00, 0.22, y - SLAB_T, 4.00, MAT.facadeWhite, true, true);   // Muro traseiro recuo Norte
    addBox(g, -5.42, 0, 8.80, 0.22, y - SLAB_T, 3.70, MAT.facadeWhite, true, true);    // Muro traseiro recuo Sul

    // Pilares estruturais da garagem sob o corpo do prédio (X = -13.2, -9.2, -5.2)
    for (const px of [-13.2, -9.2, -5.2]) {
      for (const pz of [0.20, 4.40, 8.45]) {
        addBox(g, px, y, pz, 0.30, CEIL_H, 0.30, MAT.facadeWhite, true, true);
      }
    }
    // Pilares de borda nos recuos Norte/Sul da garagem
    for (const px of [-13.2, -9.2, -5.45]) {
      addBox(g, px, y, -3.96, 0.28, 1.25, 0.28, MAT.facadeWhite, true, true);
      addBox(g, px, y, 12.18, 0.28, 1.25, 0.28, MAT.facadeWhite, true, true);
    }

    // Contenção frontal contra a encosta da R. Mons. Gaspar Sadoc (X = -18.50, deixando livre o vão da rampa Z = 8.80..12.40)
    addBox(g, -18.50, y, -4.00, 0.22, CEIL_H, 12.80, MAT.facadeWhite, true, true);
    // Muretas perimetrais da garagem (Norte em Z = -4.00 e Sul em Z = 12.34)
    addBox(g, -18.50, y, -4.00, 13.30, 1.15, 0.16, MAT.facadeWhite, true, true);
    // Faixa cinza inferior + listra amarela de segurança na parede interna Norte da garagem (Foto 1!)
    addBox(g, -18.30, y + 0.02, -3.83, 12.90, 0.80, 0.02, MAT.floorGarage, false, true);
    addBox(g, -18.30, y + 0.82, -3.83, 12.90, 0.14, 0.02, MAT.safetyYellow, false, false);
    addBox(g, -13.425, y, 12.34, 8.225, 1.15, 0.16, MAT.facadeWhite, true, true);
    // Fechamento traseiro da garagem em X = -5.20 (muretas nos recuos + parede com acesso ao hall da escada)
    addBox(g, -5.36, y, -4.00, 0.16, 1.15, 4.00, MAT.facadeWhite, true, true);
    addBox(g, -5.36, y, 8.80, 0.16, 1.15, 3.70, MAT.facadeWhite, true, true);
    addBox(g, -5.36, y, 0.0, 0.16, CEIL_H, 2.55, MAT.facadeWhite, true, true);
    addBox(g, -5.36, y, 3.85, 0.16, CEIL_H, 4.95, MAT.facadeWhite, true, true);
    addBox(g, -5.36, y + 2.15, 2.55, 0.16, CEIL_H - 2.15, 1.30, MAT.facadeWhite, true, true);

    // Faixas amarelas de vagas + carros estacionados na garagem ampliada
    // Faixa Norte (Z = -3.70..-0.20)
    for (const vx of [-15.8, -12.6, -9.4, -6.2]) {
      addBox(g, vx, y + 0.03, -3.70, 0.08, 0.01, 3.30, MAT.parkingLine, false, false);
    }
    // Faixa sob o prédio e área frontal (Z = 0.60..8.10)
    for (const vz of [2.95, 5.75]) {
      addBox(g, -17.6, y + 0.03, vz, 4.1, 0.01, 0.08, MAT.parkingLine, false, false);
      addBox(g, -10.8, y + 0.03, vz, 4.6, 0.01, 0.08, MAT.parkingLine, false, false);
    }
    // Vagas lado Sul após a chegada da rampa (Z = 8.95..12.10)
    addBox(g, -9.8, y + 0.03, 9.00, 4.2, 0.01, 0.08, MAT.parkingLine, false, false);

    addGarageCar(g, -15.5, y, 1.55, MAT.carWhite);
    addGarageCar(g, -15.5, y, 7.10, MAT.carDark);
    addGarageCar(g, -8.5, y, 1.55, MAT.carRed);
    addGarageCar(g, -8.5, y, 7.10, MAT.carWhite);
    addGarageCar(g, -7.8, y, 10.60, MAT.carDark);

    // === RAMPA DE VEÍCULOS (encostada no muro Sul: Z = 8.80..12.40, descendo da rua X = -18.50 até a garagem X = -13.425) ===
    {
      const rx1 = -18.50;
      const rx2 = -13.425;
      const rampLen = Math.hypot(rx2 - rx1, FLOOR_H);
      const rampAng = Math.atan2(FLOOR_H, rx2 - rx1);
      const rampMesh = new THREE.Mesh(new THREE.BoxGeometry(rampLen, 0.22, 3.56), MAT.floorGarage);
      rampMesh.position.set(toX((rx1 + rx2) / 2), y + FLOOR_H / 2 - 0.11, toZ(10.60));
      rampMesh.rotation.z = -rampAng;
      rampMesh.castShadow = true;
      rampMesh.receiveShadow = true;
      g.add(rampMesh);

      // Muretas laterais da rampa (interna em Z = 8.82 e externa no muro Sul em Z = 12.38)
      for (const rz of [8.82, 12.38]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(rampLen, 0.88, 0.16), MAT.facadeWhite);
        rail.position.set(toX((rx1 + rx2) / 2), y + FLOOR_H / 2 + 0.35, toZ(rz));
        rail.rotation.z = -rampAng;
        rail.castShadow = true;
        rail.receiveShadow = true;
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

    // Piso do Salão de Festas (lado Poente + ala Sul ao lado do Hall e Acesso à Escada)
    addBox(g, 1.35, y + 0.01, 0.15, 7.75, 0.02, 8.50, MAT.floorSalao, false, true);
    addBox(g, 9.10, y + 0.01, 2.30, 4.20, 0.02, 6.35, MAT.floorSalao, false, true);
    addBox(g, -5.05, y + 0.01, 4.55, 6.40, 0.02, 4.10, MAT.floorSalao, false, true);
    // Piso do Playground / Portaria + Hall (lado Nascente, respeitando o recorte em X = -9.175)
    addBox(g, -9.10, y + 0.01, 0.15, 4.00, 0.02, 8.50, MAT.floorPlay, false, true);
    addBox(g, -5.10, y + 0.01, 0.15, 3.75, 0.02, 4.35, MAT.floorPlay, false, true);
    addBox(g, -13.30, y + 0.01, 2.30, 4.20, 0.02, 6.35, MAT.floorPlay, false, true);

    buildStairCoreLevel(g, y, true, false);

    // Pilares perimetrais do Pilotis (respeitando o recorte das varandas nas extremidades)
    for (const px of [-9.15, -5.15, -1.50, 1.35, 5.20, 8.95]) {
      for (const pz of [0.15, 4.35, 8.50]) {
        addBox(g, px, y, pz, 0.28, CEIL_H, 0.28, MAT.facadeWhite, true, true);
      }
    }
    for (const px of [-13.25, 13.15]) {
      const zList = px < 0 ? [2.25, 5.85, 8.50] : [2.25, 4.35, 8.50]; // No lado Nascente, mantém livre o vão da porta Blindex (Z = 3.25..5.65)
      for (const pz of zList) {
        addBox(g, px, y, pz, 0.28, CEIL_H, 0.28, MAT.facadeWhite, true, true);
      }
    }

    // === SALÃO DE FESTAS (Poente: paredes fechadas no lado Norte + vão da varanda com mureta e balaustrada — fiel à foto real!) ===
    // Parede Norte fechada da escada até o início da varanda (X = 1.35..7.08, Z = 0.06)
    addBox(g, 1.35, y, 0.06, 5.73, CEIL_H, 0.16, MAT.facadeWhite, true, true);
    // Vão aberto da varanda do Salão em L (Z = 0.08 e lateral X = 9.08) com mureta branca (0,56 m) + balaustrada de madeira
    addWoodBalustrade(g, y, 7.08, 0.08, 9.10, 0.08, 0.56, MAT.facadeWhite);
    addWoodBalustrade(g, y, 9.08, 0.08, 9.08, 2.28, 0.56, MAT.facadeWhite);
    // Parede fechada sob a suíte (Z = 2.24, X = 9.02..13.38)
    addBox(g, 9.02, y, 2.24, 4.36, CEIL_H, 0.16, MAT.facadeWhite, true, true);
    // Face Sul do Salão (voltada para a casa vizinha, Z = 8.64, X = 1.35..13.42):
    // Paredes brancas fechadas intercaladas com 3 vãos abertos com balaustrada de madeira (fiel à foto real!)
    addBox(g, 1.35, y, 8.64, 1.70, CEIL_H, 0.16, MAT.facadeWhite, true, true);             // X = 1.35..3.05
    addWoodBalustrade(g, y, 3.05, 8.66, 4.55, 8.66);                                       // Vão 1 (X = 3.05..4.55)
    addBox(g, 4.55, y, 8.64, 2.30, CEIL_H, 0.16, MAT.facadeWhite, true, true);             // X = 4.55..6.85
    addWoodBalustrade(g, y, 6.85, 8.66, 8.85, 8.66);                                       // Vão 2 (X = 6.85..8.85)
    addBox(g, 8.85, y, 8.64, 2.35, CEIL_H, 0.16, MAT.facadeWhite, true, true);             // X = 8.85..11.20
    addWoodBalustrade(g, y, 11.20, 8.66, 12.50, 8.66);                                     // Vão 3 (X = 11.20..12.50)
    addBox(g, 12.50, y, 8.64, 0.92, CEIL_H, 0.16, MAT.facadeWhite, true, true);            // X = 12.50..13.42
    addBox(g, 1.35, y + CEIL_H - 0.34, 8.64, 12.07, 0.34, 0.16, MAT.facadeWhite, true, true); // Verga superior Sul
    // Jardim / Floreira na área da varanda do Salão de Festas (igual ao Apto 22!)
    addBalconyPlanter(g, y, 1);
    // 2 poltronas rústicas de madeira com almofada encostadas na parede Norte (foto real do Salão!)
    for (const cx of [5.35, 6.25]) {
      addBox(g, cx, y + 0.34, 0.30, 0.76, 0.08, 0.72, MAT.darkWoodGate, true, true);
      addBox(g, cx + 0.06, y + 0.42, 0.34, 0.64, 0.10, 0.64, MAT.cushionLight, true, true);
      addBox(g, cx, y + 0.42, 0.24, 0.76, 0.60, 0.08, MAT.darkWoodGate, true, true);
      addBox(g, cx, y, 0.26, 0.08, 0.62, 0.74, MAT.darkWoodGate, true, true);
      addBox(g, cx + 0.68, y, 0.26, 0.08, 0.62, 0.74, MAT.darkWoodGate, true, true);
    }
    // Fechamento da parede Leste (sob os 3 arcos da suíte) com 2 vãos abertos com balaustrada amadeirada (alinhados aos vãos 1 e 3!)
    addBox(g, 13.28, y, 2.25, 0.14, CEIL_H, 0.85, MAT.facadeWhite, true, true);
    addWoodBalustrade(g, y, 13.30, 3.10, 13.30, 4.90);
    addBox(g, 13.28, y, 4.90, 0.14, CEIL_H, 1.65, MAT.facadeWhite, true, true);
    addWoodBalustrade(g, y, 13.30, 6.55, 13.30, 7.35);
    addBox(g, 13.28, y, 7.35, 0.14, CEIL_H, 1.45, MAT.facadeWhite, true, true);
    // Verga superior emoldurando os vãos do Salão de Festas
    addBox(g, 13.28, y + CEIL_H - 0.38, 2.25, 0.14, 0.38, 6.55, MAT.facadeWhite, true, true);

    // 3 mesas redondas no Salão de Festas (bancada antiga removida; bar real + cozinha + banheiros modelados na ala Sul-Oeste!)
    for (const [mx, mz] of [[5.8, 3.2], [8.1, 3.8], [8.2, 6.2]]) {
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.05, 18), MAT.facadeWhite);
      top.position.set(toX(mx), y + 0.76, toZ(mz));
      top.castShadow = true;
      g.add(top);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.18, 0.74, 12), MAT.frame);
      leg.position.set(toX(mx), y + 0.37, toZ(mz));
      g.add(leg);
    }

    // === BAR EM L + COZINHA + 2 BANHEIROS DO SALÃO DE FESTAS (ala Sul-Oeste: X = -5.15..+1.35, Z = 5.55..8.64 — fiel às fotos reais!) ===
    {
      // Parede externa Sul fechando o bloco da Cozinha/Banheiros/Bar (Z = 8.64, X = -5.15..+1.50)
      addBox(g, -5.15, y, 8.64, 6.65, CEIL_H, 0.16, MAT.facadeWhite, true, true);

      // 1. Balcão de Bar em L revestido em cerâmica bege + tampo de granito + blocos de vidro em losango (X = -1.25..+1.35, Z = 5.55..8.64)
      addBox(g, 1.12, y, 5.55, 0.24, 1.04, 3.09, MAT.floorSalao, true, true);             // Mureta frontal do bar (face Leste)
      addBox(g, 1.07, y + 1.04, 5.50, 0.34, 0.045, 3.16, MAT.travertine, true, true);     // Tampo granito frontal
      addBox(g, -1.25, y, 5.55, 2.37, 1.04, 0.24, MAT.floorSalao, true, true);            // Retorno do bar ao longo do corredor
      addBox(g, -1.28, y + 1.04, 5.50, 2.40, 0.045, 0.34, MAT.travertine, true, true);    // Tampo granito do retorno
      // Blocos de vidro translúcido rotacionados em losango na frente do balcão (fotos 2 e 4!)
      const addGlassDiamond = (gz, gy, size = 0.20) => {
        const blk = new THREE.Mesh(new THREE.BoxGeometry(0.26, size, size), MAT.frostedGlass);
        blk.position.set(toX(1.24), y + gy, toZ(gz));
        blk.rotation.x = Math.PI / 4;
        g.add(blk);
      };
      // Ritmo exato da foto: 1 · losango de 4 · 1 · losango de 4 · 1 ao longo da frente do bar (Z = 5.55..8.64)
      addGlassDiamond(5.95, 0.44, 0.17);
      for (const cz of [6.55, 7.65]) {
        addGlassDiamond(cz, 0.64, 0.17);
        addGlassDiamond(cz, 0.36, 0.17);
        addGlassDiamond(cz - 0.14, 0.50, 0.17);
        addGlassDiamond(cz + 0.14, 0.50, 0.17);
      }
      addGlassDiamond(7.10, 0.50, 0.17);
      addGlassDiamond(8.25, 0.44, 0.17);

      // 2. Bloco fechado da Cozinha + 2 Banheiros atrás do bar (X = -5.15..-0.40, Z = 5.65..8.64)
      // Parede frontal voltada para o bar (X = -0.40) com passa-pratos em arco + portinhola branca veneziana (foto 2!)
      addBox(g, -0.48, y, 5.65, 0.16, CEIL_H, 0.35, MAT.wallInt, true, true);             // Z = 5.65..6.00
      addBox(g, -0.48, y, 6.00, 0.16, 1.12, 0.68, MAT.wallInt, true, true);               // Abaixo do arco passa-pratos
      addBox(g, -0.48, y + 1.72, 6.00, 0.16, CEIL_H - 1.72, 0.68, MAT.wallInt, true, true); // Acima do arco
      addBox(g, -0.48, y, 6.68, 0.16, CEIL_H, 1.96, MAT.wallInt, true, true);             // Trecho da portinhola até Z = 8.64
      // Peitoril de granito do passa-pratos em arco + fundo escuro da cozinha
      addBox(g, -0.50, y + 1.10, 5.96, 0.24, 0.035, 0.76, MAT.travertine, false, true);
      addBox(g, -0.52, y + 1.13, 6.02, 0.04, 0.58, 0.64, MAT.frame, false, false);
      // Portinhola dupla branca com venezianas (Z = 7.05..7.95, h = 1.65 m — foto 2!)
      addBox(g, -0.34, y, 7.05, 0.04, 1.68, 0.90, MAT.facadeWhite, true, true);
      addBox(g, -0.31, y + 0.02, 7.49, 0.02, 1.64, 0.02, MAT.alumFrame, false, false);
      addBox(g, -0.31, y + 0.78, 7.42, 0.03, 0.08, 0.12, MAT.alumFrame, false, false);

      // Parede do corredor dos Banheiros (Z = 5.65, X = -5.15..-0.40) com 2 portas dos sanitários (fotos 2 e 3!)
      addBox(g, -1.25, y, 5.65, 0.93, CEIL_H, 0.16, MAT.wallInt, true, true);             // X = -1.25..-0.32
      addBox(g, -3.45, y, 5.65, 1.40, CEIL_H, 0.16, MAT.wallInt, true, true);             // Entre porta 1 e porta 2
      addBox(g, -5.15, y, 5.65, 0.90, CEIL_H, 0.16, MAT.wallInt, true, true);             // X = -5.15..-4.25
      for (const dx of [-2.05, -4.25]) {
        addBox(g, dx, y + 2.12, 5.65, 0.80, CEIL_H - 2.12, 0.16, MAT.wallInt, true, true);
        addBox(g, dx - 0.03, y, 5.63, 0.05, 2.14, 0.20, MAT.whiteMetal, false, true);
        addBox(g, dx + 0.78, y, 5.63, 0.05, 2.14, 0.20, MAT.whiteMetal, false, true);
        addBox(g, dx - 0.03, y + 2.09, 5.63, 0.86, 0.05, 0.20, MAT.whiteMetal, false, true);
        addBox(g, dx + 0.02, y + 0.02, 5.75, 0.76, 2.07, 0.04, MAT.frame, false, false);  // Interior escuro do banheiro
      }
      // Extintor vermelho no fundo do corredor dos banheiros (fotos 2 e 3!)
      const salaoExt = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.42, 12), MAT.extinguisherRed);
      salaoExt.position.set(toX(-4.72), y + 1.42, toZ(5.55));
      g.add(salaoExt);
    }

    // === PLAYGROUND + PORTARIA (Nascente: X = -13.425..-5.15, fiel às fotos play1..play8!) ===

    // 1. Parede frontal da Portaria voltada para o Pontilhão (X = -13.35, Z = 2.25..8.80 — fotos play1, play7, play8)
    addBox(g, -13.38, y, 2.25, 0.16, CEIL_H, 1.00, MAT.facadeWhite, true, true); // Canto Norte (Z = 2.25..3.25)
    addBox(g, -13.38, y, 5.65, 0.16, CEIL_H, 1.60, MAT.facadeWhite, true, true); // Trecho entre porta e janela (Z = 5.65..7.25)
    addBox(g, -13.38, y, 8.00, 0.16, CEIL_H, 0.80, MAT.facadeWhite, true, true); // Canto Sul (Z = 8.00..8.80)
    addBox(g, -13.38, y + 2.45, 3.25, 0.16, CEIL_H - 2.45, 2.40, MAT.facadeWhite, true, true); // Verga sobre porta Blindex
    // Porta dupla Blindex de entrada (Z = 3.25..5.65) com faixa amarela de segurança
    addBox(g, -13.32, y + 0.02, 3.25, 0.04, 2.42, 1.20, MAT.glass, false, false); // Folha fixa/fechada Norte
    addBox(g, -13.31, y + 1.02, 3.28, 0.055, 0.11, 1.14, MAT.safetyYellow, false, false);
    // Folha Sul entreaberta para dentro (como em play1 e play8!)
    {
      const openLeaf = new THREE.Group();
      openLeaf.position.set(toX(-13.30), y + 0.02, toZ(5.65));
      openLeaf.rotation.y = -1.22; // aberta ~70° para dentro
      const glassPane = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.42, 1.18), MAT.glass);
      glassPane.position.set(0, 1.21, -0.59);
      openLeaf.add(glassPane);
      const yBar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.11, 1.14), MAT.safetyYellow);
      yBar.position.set(0, 1.00, -0.59);
      openLeaf.add(yBar);
      g.add(openLeaf);
    }
    // Janela vertical estreita à esquerda da porta (Z = 7.25..8.00 — fotos play1, play8 e Foto 2!)
    addBox(g, -13.34, y + 0.02, 7.25, 0.06, 2.55, 0.75, MAT.glass, false, false);
    addBox(g, -13.36, y + 1.02, 7.25, 0.09, 0.07, 0.75, MAT.alumFrame, false, false);
    addBox(g, -13.36, y + 2.52, 7.25, 0.09, 0.07, 0.75, MAT.alumFrame, false, false);
    // Revestimento externo em pastilha caramelo-marrom na fachada da Portaria (entre os pilares brancos e sobre a porta — Fotos 1 e 2!)
    addBox(g, -13.43, y, 5.85, 0.055, CEIL_H, 1.25, MAT.facadeBrown, false, true);           // Painel marrom entre porta e janela
    addBox(g, -13.43, y + 2.44, 3.25, 0.055, CEIL_H - 2.44, 2.40, MAT.facadeBrown, false, true); // Verga em pastilha sobre porta Blindex
    addBox(g, -13.43, y, 7.10, 0.06, CEIL_H, 0.16, MAT.facadeWhite, false, true);            // Friso branco vertical à esquerda da janela
    addBox(g, -13.43, y, 8.00, 0.06, CEIL_H, 0.80, MAT.facadeWhite, false, true);            // Pilar branco da quina Sul (Foto 2!)

    // 2. Fechamento Norte do Play/Portaria (parede fechada em Z = 2.25 + recuo envidraçado com mureta e floreira — fotos play1, play2, play3)
    addBox(g, -13.35, y, 2.22, 4.20, CEIL_H, 0.16, MAT.facadeWhite, true, true); // Parede direita de play1 (X = -13.35..-9.15)
    // Recuo Nordeste (X = -9.175, Z = 0.08..2.25): mureta cerâmica + janelão de vidro + floreira externa (foto play2)
    addBox(g, -9.175, y, 0.08, 0.16, 0.88, 2.18, MAT.facadeWhite, true, true);
    addBox(g, -9.12, y + 0.88, 0.12, 0.05, CEIL_H - 0.88, 2.10, MAT.glass, false, false);
    addBox(g, -9.16, y + 1.15, 0.08, 0.10, 0.07, 2.18, MAT.alumFrame, false, false);
    addBox(g, -9.16, y + CEIL_H - 0.07, 0.08, 0.10, 0.07, 2.18, MAT.alumFrame, false, false);
    // Floreira externa encostada no recuo (visível em play2)
    addBox(g, -9.55, y + 0.50, 0.15, 0.38, 0.38, 2.05, MAT.facadeWhite, true, true);
    addBox(g, -9.50, y + 0.84, 0.22, 0.28, 0.06, 1.90, planterMats.soil, false, true);
    for (const fz of [0.55, 1.15, 1.70]) {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 1), planterMats.leafMid);
      bush.position.set(toX(-9.36), y + 1.02, toZ(fz));
      g.add(bush);
    }
    // Fachada Norte do recuo (Z = 0.08, X = -9.175..-5.15): mureta + janelão de vidro (fotos play2, play3)
    addBox(g, -9.175, y, 0.08, 4.025, 0.88, 0.16, MAT.facadeWhite, true, true);
    addBox(g, -9.10, y + 0.88, 0.13, 3.92, CEIL_H - 0.88, 0.05, MAT.glass, false, false);
    addBox(g, -9.175, y + 1.15, 0.09, 4.025, 0.07, 0.10, MAT.alumFrame, false, false);
    addBox(g, -9.175, y + CEIL_H - 0.07, 0.09, 4.025, 0.07, 0.10, MAT.alumFrame, false, false);

    // 3. Parede Sul do Play/Portaria com 2 janelões de vidro (fosco embaixo, transparente em cima — foto play6)
    addBox(g, -13.35, y, 8.64, 1.20, CEIL_H, 0.16, MAT.facadeWhite, true, true); // X = -13.35..-12.15
    addBox(g, -9.95, y, 8.64, 1.60, CEIL_H, 0.16, MAT.facadeWhite, true, true);  // X = -9.95..-8.35
    addBox(g, -6.05, y, 8.64, 0.90, CEIL_H, 0.16, MAT.facadeWhite, true, true);  // X = -6.05..-5.15
    for (const [wx, ww] of [[-12.15, 2.20], [-8.35, 2.30]]) {
      addBox(g, wx, y + 0.04, 8.69, ww, 1.02, 0.05, MAT.frostedGlass, false, false);
      addBox(g, wx, y + 1.06, 8.69, ww, 1.52, 0.05, MAT.glass, false, false);
      addBox(g, wx, y + 1.04, 8.67, ww, 0.06, 0.09, MAT.alumFrame, false, false);
      addBox(g, wx, y + 2.58, 8.67, ww, 0.06, 0.09, MAT.alumFrame, false, false);
      addBox(g, wx + ww * 0.5 - 0.025, y + 1.06, 8.67, 0.05, 1.52, 0.08, MAT.alumFrame, false, false);
    }

    // === PAREDES INTERNAS DO PAVIMENTO (Play/Portaria × Hall × Acesso Escada × Salão de Festas) ===
    // 1. Parede transversal em X = -5.15 separando Play/Portaria do Salão (Sul) e do Hall (Norte, com Portão de Madeira!)
    addBox(g, -5.15, y, 4.42, 0.16, CEIL_H, 4.24, MAT.wallInt, true, true);              // Play × Salão (Z = 4.42..8.66 — foto play5)
    addBox(g, -5.15, y, 0.08, 0.16, CEIL_H, 1.57, MAT.wallInt, true, true);              // Play × Hall trecho Norte
    addBox(g, -5.15, y, 3.85, 0.16, CEIL_H, 0.57, MAT.wallInt, true, true);              // Play × Hall trecho Sul
    // Pórtico branco saliente + Portão duplo de madeira marrom escura com ripas recortadas e vidro (Z = 1.65..3.85 — fotos play3, play4!)
    addBox(g, -5.28, y, 1.52, 0.30, CEIL_H, 0.22, MAT.facadeWhite, true, true);          // Batente esquerdo
    addBox(g, -5.28, y, 3.76, 0.30, CEIL_H, 0.22, MAT.facadeWhite, true, true);          // Batente direito
    addBox(g, -5.28, y + 2.22, 1.52, 0.30, CEIL_H - 2.22, 2.46, MAT.facadeWhite, true, true); // Verga superior
    // Folhas do portão de madeira marrom (Z = 1.74..3.76, h = 2.22 m)
    addBox(g, -5.14, y + 0.02, 1.74, 0.06, 2.20, 0.12, MAT.darkWoodGate, true, true);    // Montante Norte
    addBox(g, -5.14, y + 0.02, 2.72, 0.06, 2.20, 0.10, MAT.darkWoodGate, true, true);    // Montante central
    addBox(g, -5.14, y + 0.02, 3.64, 0.06, 2.20, 0.12, MAT.darkWoodGate, true, true);    // Montante Sul
    addBox(g, -5.14, y + 0.02, 1.74, 0.06, 0.14, 2.02, MAT.darkWoodGate, true, true);    // Travessa inferior
    addBox(g, -5.14, y + 1.02, 1.74, 0.06, 0.14, 2.02, MAT.darkWoodGate, true, true);    // Travessa média
    addBox(g, -5.14, y + 2.08, 1.74, 0.06, 0.14, 2.02, MAT.darkWoodGate, true, true);    // Travessa superior
    addBox(g, -5.12, y + 0.14, 1.84, 0.02, 1.96, 1.82, MAT.glass, false, false);         // Vidro interno do portão
    for (const bz of [2.00, 2.22, 2.46, 3.00, 3.24, 3.48]) {
      addBox(g, -5.14, y + 0.14, bz, 0.05, 1.94, 0.07, MAT.darkWoodGate, true, false);   // Ripas verticais recortadas
      addBox(g, -5.15, y + 0.50, bz - 0.02, 0.07, 0.24, 0.11, MAT.darkWoodGate, false, false);
      addBox(g, -5.15, y + 1.50, bz - 0.02, 0.07, 0.24, 0.11, MAT.darkWoodGate, false, false);
    }
    // Capacho na frente do portão de madeira (foto play4)
    addBox(g, -5.88, y + 0.03, 2.75, 0.52, 0.015, 0.80, MAT.doormat, false, true);

    // 2. Parede externa Norte do Hall (Z = 0.08, X = -5.15..-1.50) com janela quadriculada 4x4 (fotos 1 e 2!)
    {
      const hwx = -4.65;
      const hww = 1.25;
      const hwy = 1.15;
      const hwh = 1.12;
      addBox(g, -5.15, y, 0.08, hwx - (-5.15), CEIL_H, 0.16, MAT.facadeWhite, true, true);
      addBox(g, hwx + hww, y, 0.08, -1.50 - (hwx + hww), CEIL_H, 0.16, MAT.facadeWhite, true, true);
      addBox(g, hwx, y, 0.08, hww, hwy, 0.16, MAT.facadeWhite, true, true);
      addBox(g, hwx, y + hwy + hwh, 0.08, hww, CEIL_H - (hwy + hwh), 0.16, MAT.facadeWhite, true, true);
      addBox(g, hwx - 0.02, y + hwy - 0.02, 0.06, hww + 0.04, 0.035, 0.22, MAT.stair, false, true);
      addBox(g, hwx, y + hwy, 0.14, hww, hwh, 0.03, MAT.glass, false, false);
      for (let c = 0; c <= 4; c++) {
        const cx = hwx + (hww * c) / 4 - (c === 4 ? 0.035 : 0);
        addBox(g, cx, y + hwy, 0.13, 0.035, hwh, 0.05, MAT.whiteMetal, false, false);
      }
      for (let r = 0; r <= 4; r++) {
        const ry = hwy + (hwh * r) / 4 - (r === 4 ? 0.035 : 0);
        addBox(g, hwx, y + ry, 0.13, hww, 0.035, 0.05, MAT.whiteMetal, false, false);
      }
    }

    // 3. Parede longitudinal central (Z = 4.42, X = -5.15..+1.50) separando Salão × Hall / Acesso Escada
    addBox(g, -5.15, y, 4.42, 6.65, CEIL_H, 0.16, MAT.wallInt, true, true);
    // Revestimento cinza grafite na face do Hall da parede Sul (fotos 1 e 3!)
    addBox(g, -4.98, y, 4.40, 3.45, CEIL_H, 0.025, MAT.hallAccentGray, false, true);

    // 4. Vão em ARCO PLENO entre o Hall e o Acesso à Escada (X = -1.50, Z = 2.45..4.42 — foto 4!)
    {
      const wallZ0 = 2.45;
      const wallLen = 1.97; // Z = 2.45..4.42
      const archCenterLocal = 1.00; // Z = 3.45
      const archHalfW = 0.54;       // vão de 1,08 m (Z = 2.91..3.99)
      const archSpringY = 1.72;     // topo do arco em y = 1.72 + 0.54 = 2.26 m
      const s = new THREE.Shape();
      s.moveTo(0, 0);
      s.lineTo(archCenterLocal - archHalfW, 0);
      s.lineTo(archCenterLocal - archHalfW, archSpringY);
      s.absarc(archCenterLocal, archSpringY, archHalfW, Math.PI, 0, true);
      s.lineTo(archCenterLocal + archHalfW, 0);
      s.lineTo(wallLen, 0);
      s.lineTo(wallLen, CEIL_H);
      s.lineTo(0, CEIL_H);
      s.closePath();
      const geo = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false });
      geo.rotateY(-Math.PI / 2);
      const archWall = new THREE.Mesh(geo, MAT.wallInt);
      archWall.position.set(toX(-1.35), y, toZ(wallZ0));
      archWall.castShadow = true;
      archWall.receiveShadow = true;
      g.add(archWall);
      // Soleira de mármore + capacho marrom na entrada do arco (foto 4)
      addBox(g, -1.52, y + 0.015, 2.91, 0.19, 0.02, 1.08, MAT.stair, false, true);
      addBox(g, -2.06, y + 0.025, 2.98, 0.50, 0.015, 0.94, MAT.doormat, false, true);
    }

    // 5. Portal de acesso da Escada para o Salão de Festas (X = +1.35, Z = 2.45..4.42 — foto 5!)
    addBox(g, 1.35, y, 2.45, 0.15, CEIL_H, 0.60, MAT.wallInt, true, true);              // Z = 2.45..3.05
    addBox(g, 1.35, y, 4.05, 0.15, CEIL_H, 0.37, MAT.wallInt, true, true);              // Z = 4.05..4.42
    addBox(g, 1.35, y + 2.20, 3.05, 0.15, CEIL_H - 2.20, 1.00, MAT.wallInt, true, true); // Verga superior
    // Alisar em madeira marrom escura emoldurando a entrada do Salão + soleira de mármore + capacho (foto 5!)
    addBox(g, 1.33, y, 3.02, 0.19, 2.22, 0.06, MAT.doorDarkFrame, true, true);
    addBox(g, 1.33, y, 4.02, 0.19, 2.22, 0.06, MAT.doorDarkFrame, true, true);
    addBox(g, 1.33, y + 2.16, 3.02, 0.19, 0.06, 1.06, MAT.doorDarkFrame, true, true);
    addBox(g, 1.33, y + 0.015, 3.06, 0.19, 0.02, 0.96, MAT.stair, false, true);
    addBox(g, 0.78, y + 0.025, 3.16, 0.50, 0.015, 0.76, MAT.doormat, false, true);

    // === MOBILIÁRIO REAL DO HALL (2 poltronas vermelhas, aparador travertino, mesinha de centro, vaso grande — fotos 1..3!) ===
    {
      const addRedArmchair = (ax, az, rotY) => {
        const chair = new THREE.Group();
        chair.position.set(toX(ax), y, toZ(az));
        chair.rotation.y = rotY;
        const mk = (w, h, d, lx, ly, lz) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), MAT.armchairRed);
          m.position.set(lx, ly, lz);
          m.castShadow = true;
          m.receiveShadow = true;
          chair.add(m);
        };
        mk(0.76, 0.36, 0.72, 0, 0.18, 0);       // Base + assento
        mk(0.76, 0.44, 0.16, 0, 0.54, -0.28);   // Encosto
        mk(0.14, 0.30, 0.68, -0.31, 0.44, 0.02); // Braço esquerdo
        mk(0.14, 0.30, 0.68, 0.31, 0.44, 0.02);  // Braço direito
        g.add(chair);
      };
      addRedArmchair(-4.35, 1.05, 0.65);  // Poltrona vermelha perto da janela/portão (fotos 1, 2)
      addRedArmchair(-2.20, 1.15, -0.55); // Poltrona vermelha do canto Leste (foto 2)

      // Aparador em travertino/mármore encostado na parede cinza grafite (fotos 1, 3)
      addBox(g, -4.15, y + 0.76, 3.96, 1.45, 0.05, 0.40, MAT.travertine, true, true); // Tampo
      addBox(g, -3.95, y, 4.02, 0.12, 0.76, 0.30, MAT.travertine, true, true);        // Pé esquerdo
      addBox(g, -3.02, y, 4.02, 0.12, 0.76, 0.30, MAT.travertine, true, true);        // Pé direito
      // Vasinho de girassóis sobre o aparador + quadro geométrico acima (foto 3)
      const sfVase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.14, 10), MAT.alumFrame);
      sfVase.position.set(toX(-3.45), y + 0.88, toZ(4.15));
      g.add(sfVase);
      const sfTop = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 1), MAT.sunflowerYellow);
      sfTop.scale.set(1.2, 0.75, 1.0);
      sfTop.position.set(toX(-3.45), y + 1.00, toZ(4.15));
      g.add(sfTop);
      addBox(g, -3.65, y + 1.48, 4.37, 0.38, 0.48, 0.03, MAT.facadeWhite, false, false);
      addBox(g, -3.57, y + 1.56, 4.36, 0.22, 0.26, 0.02, MAT.sunflowerYellow, false, false);

      // Mesinha de centro quadrada em madeira escura com tampo bege + vasinho de flores (fotos 1, 2)
      addBox(g, -3.72, y + 0.38, 1.78, 0.62, 0.05, 0.62, MAT.darkWoodGate, true, true);
      addBox(g, -3.62, y + 0.43, 1.88, 0.42, 0.015, 0.42, MAT.travertine, false, true);
      addBox(g, -3.70, y + 0.08, 1.80, 0.58, 0.04, 0.58, MAT.darkWoodGate, true, true);
      for (const [lx, lz] of [[-3.70, 1.80], [-3.16, 1.80], [-3.70, 2.34], [-3.16, 2.34]]) {
        addBox(g, lx, y, lz, 0.05, 0.42, 0.05, MAT.darkWoodGate, true, false);
      }
      const cFlower = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), MAT.armchairRed);
      cFlower.position.set(toX(-3.41), y + 0.54, toZ(2.09));
      g.add(cFlower);

      // Vaso redondo branco grande com zamioculca entre as duas poltronas vermelhas (fotos 1, 2)
      const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), MAT.facadeWhite);
      bowl.scale.set(1, 0.85, 1);
      bowl.position.set(toX(-3.30), y + 0.22, toZ(0.75));
      bowl.castShadow = true;
      g.add(bowl);
      const zz = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 1), planterMats.leafDark);
      zz.scale.set(1.25, 1.15, 1.0);
      zz.position.set(toX(-3.30), y + 0.72, toZ(0.75));
      zz.castShadow = true;
      g.add(zz);

      // 2 quadrinhos na parede Norte do Hall (foto 2)
      for (const qx of [-2.95, -2.35]) {
        addBox(g, qx, y + 1.58, 0.25, 0.34, 0.34, 0.03, MAT.frame, false, false);
        addBox(g, qx + 0.04, y + 1.62, 0.26, 0.26, 0.26, 0.025, MAT.facadeWhite, false, false);
      }

      // Luminária pendente cilíndrica no teto do Hall (fotos 1, 2)
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.45, 8), MAT.alumFrame);
      cord.position.set(toX(-3.35), y + CEIL_H - 0.22, toZ(2.25));
      g.add(cord);
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.24, 14), MAT.glassClear);
      shade.position.set(toX(-3.35), y + CEIL_H - 0.52, toZ(2.25));
      g.add(shade);
    }

    // === MOBILIÁRIO REAL DO PLAY / PORTARIA (fiel às fotos play1..play6!) ===
    const addPottedPlant = (px, pz, scale = 1.0) => {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.20 * scale, 0.14 * scale, 0.34 * scale, 12), MAT.facadeWhite);
      pot.position.set(toX(px), y + 0.17 * scale, toZ(pz));
      pot.castShadow = true;
      g.add(pot);
      const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 * scale, 1), planterMats.leafMid);
      foliage.scale.set(1, 1.35, 1);
      foliage.position.set(toX(px), y + 0.56 * scale, toZ(pz));
      foliage.castShadow = true;
      g.add(foliage);
    };
    addPottedPlant(-12.75, 2.75, 0.95); // canto direito da porta Blindex (play1)
    addPottedPlant(-12.85, 6.35, 0.75); // entre porta e janela (play1)
    addPottedPlant(-12.55, 8.15, 1.10); // canto esquerdo da janela (play1)
    addPottedPlant(-5.70, 1.10, 0.90);  // à esquerda do portão de madeira (play3/play4)
    addPottedPlant(-5.65, 4.10, 0.95);  // à direita do portão de madeira (play4/play5)
    addPottedPlant(-5.65, 8.20, 1.25);  // ficus grande no canto Sul (play5)

    // Mesa redonda metálica + 3 cadeiras de alumínio na entrada esquerda (foto play1)
    {
      const tx = -10.85, tz = 7.15;
      const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.04, 18), MAT.alumFrame);
      tTop.position.set(toX(tx), y + 0.74, toZ(tz));
      tTop.castShadow = true;
      g.add(tTop);
      const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.20, 0.72, 12), MAT.frame);
      tLeg.position.set(toX(tx), y + 0.36, toZ(tz));
      g.add(tLeg);
      for (const [cx, cz] of [[-10.15, 7.15], [-11.20, 6.45], [-11.20, 7.85]]) {
        addBox(g, cx - 0.22, y + 0.42, cz - 0.22, 0.44, 0.05, 0.44, MAT.alumFrame, true, true);
        addBox(g, cx - 0.22, y, cz - 0.22, 0.04, 0.44, 0.04, MAT.alumFrame, false, false);
        addBox(g, cx + 0.18, y, cz - 0.22, 0.04, 0.44, 0.04, MAT.alumFrame, false, false);
        addBox(g, cx - 0.22, y, cz + 0.18, 0.04, 0.44, 0.04, MAT.alumFrame, false, false);
        addBox(g, cx + 0.18, y, cz + 0.18, 0.04, 0.44, 0.04, MAT.alumFrame, false, false);
      }
    }

    // Banco de madeira rústico com almofada + mesinha de centro com samambaia + 2 quadros azuis na parede X = -5.15 (foto play5!)
    addBox(g, -6.10, y + 0.34, 5.45, 0.72, 0.08, 1.85, MAT.darkWoodGate, true, true);  // Assento
    addBox(g, -6.06, y + 0.42, 5.52, 0.64, 0.10, 1.71, MAT.cushionLight, true, true);  // Almofada clara
    addBox(g, -5.44, y + 0.42, 5.45, 0.08, 0.62, 1.85, MAT.darkWoodGate, true, true);  // Encosto
    addBox(g, -6.10, y, 5.45, 0.72, 0.62, 0.08, MAT.darkWoodGate, true, true);         // Braço Norte
    addBox(g, -6.10, y, 7.22, 0.72, 0.62, 0.08, MAT.darkWoodGate, true, true);         // Braço Sul
    // Mesinha de centro + samambaia (foto play5)
    addBox(g, -7.15, y + 0.42, 5.65, 0.56, 0.06, 0.85, MAT.darkWoodGate, true, true);
    for (const [lx, lz] of [[-7.12, 5.68], [-6.65, 5.68], [-7.12, 6.44], [-6.65, 6.44]]) {
      addBox(g, lx, y, lz, 0.06, 0.42, 0.06, MAT.darkWoodGate, true, false);
    }
    const fern = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 1), planterMats.leafDark);
    fern.scale.set(1.2, 0.75, 1.2);
    fern.position.set(toX(-6.87), y + 0.66, toZ(6.08));
    g.add(fern);
    // 2 quadros azuis emoldurados na parede atrás do banco (foto play5)
    for (const [qz, qh, qw] of [[5.70, 0.62, 0.48], [6.75, 0.46, 0.52]]) {
      addBox(g, -5.20, y + 1.48, qz, 0.04, qh, qw, MAT.facadeWhite, false, false);
      addBox(g, -5.21, y + 1.53, qz + 0.05, 0.03, qh - 0.10, qw - 0.10, MAT.paintingBlue, false, false);
    }

    // === PONTILHÃO DE ACESSO À RUA (R. Mons. Gaspar Sadoc -> Portaria, Z = 3.10..5.80 — fotos play1, play7, play8 e fotos reais do Pontilhão!) ===
    addBox(g, -18.55, y - 0.18, 3.10, 5.20, 0.18, 2.70, MAT.slabTop, true, true);
    addBox(g, -18.50, y + 0.01, 3.24, 5.15, 0.02, 2.42, MAT.floorPlay, false, true);
    // Capacho na saída externa da porta Blindex (foto play7)
    addBox(g, -13.95, y + 0.03, 4.75, 0.48, 0.015, 0.76, MAT.doormat, false, true);
    // Vigas longitudinais sob o pontilhão
    addBox(g, -18.50, y - 0.42, 3.14, 5.10, 0.24, 0.18, MAT.facadeWhite, true, true);
    addBox(g, -18.50, y - 0.42, 5.58, 5.10, 0.24, 0.18, MAT.facadeWhite, true, true);
    // Muretas laterais fechadas de alvenaria creme (h = 0.90 m — fotos play7, play8!)
    addBox(g, -18.50, y, 3.10, 5.12, 0.90, 0.16, MAT.facadeWhite, true, true);
    addBox(g, -18.50, y, 5.64, 5.12, 0.90, 0.16, MAT.facadeWhite, true, true);

    // Abas laterais externas do pontilhão com faixa de GRAMA SINTÉTICA verde-escura + borda de concreto (Fotos 1 e 2!)
    // Lado Norte (Z = 2.48..3.10) e Lado Sul (Z = 5.80..6.42)
    addBox(g, -18.52, y - 0.16, 2.48, 5.14, 0.16, 0.62, MAT.slabTop, true, true);
    addBox(g, -18.50, y, 2.62, 5.10, 0.025, 0.48, MAT.artificialTurf, false, true);
    addBox(g, -18.52, y - 0.16, 5.80, 5.14, 0.16, 0.62, MAT.slabTop, true, true);
    addBox(g, -18.50, y, 5.80, 5.10, 0.025, 0.48, MAT.artificialTurf, false, true);

    // Vasos taça brancos canelados com Espada-de-São-Jorge / dracena nas abas de grama sintética e no pontilhão (Fotos 1 e 2!)
    const addSculptedUrn = (ux, uz, plantKind = 'snake', scale = 1.0) => {
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.18 * scale, 0.14 * scale, 12), MAT.urnWhite);
      ped.position.set(toX(ux), y + 0.07 * scale, toZ(uz));
      ped.castShadow = true;
      g.add(ped);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.13 * scale, 0.28 * scale, 14), MAT.urnWhite);
      bowl.position.set(toX(ux), y + 0.26 * scale, toZ(uz));
      bowl.castShadow = true;
      g.add(bowl);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24 * scale, 0.028 * scale, 6, 14), MAT.urnWhite);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(toX(ux), y + 0.40 * scale, toZ(uz));
      g.add(rim);

      if (plantKind === 'snake') {
        // Espada-de-São-Jorge (lâminas verticais pontiagudas — Fotos 1 e 2!)
        for (let b = 0; b < 9; b++) {
          const ang = (b / 9) * Math.PI * 2;
          const rOff = (b % 3) * 0.05 * scale;
          const bh = (0.44 + (b % 3) * 0.14) * scale;
          const blade = new THREE.Mesh(new THREE.ConeGeometry(0.036 * scale, bh, 4), b % 2 === 0 ? MAT.snakePlantGreen : planterMats.leafMid);
          blade.position.set(toX(ux + Math.cos(ang) * rOff), y + 0.40 * scale + bh * 0.48, toZ(uz + Math.sin(ang) * rOff));
          blade.rotation.z = -Math.cos(ang) * 0.16;
          blade.rotation.x = Math.sin(ang) * 0.16;
          blade.castShadow = true;
          g.add(blade);
        }
      } else if (plantKind === 'dracaena') {
        for (let b = 0; b < 7; b++) {
          const ang = (b / 7) * Math.PI * 2;
          const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.045 * scale, 0.42 * scale, 4), b % 2 === 0 ? MAT.dracaenaRed : MAT.snakePlantGreen);
          leaf.position.set(toX(ux + Math.cos(ang) * 0.08 * scale), y + 0.56 * scale, toZ(uz + Math.sin(ang) * 0.08 * scale));
          leaf.rotation.z = -Math.cos(ang) * 0.45;
          leaf.rotation.x = Math.sin(ang) * 0.45;
          g.add(leaf);
        }
      } else {
        // Arbusto / suculenta ramificada (avelós) no vaso grande junto à entrada (Foto 1 direita!)
        for (let b = 0; b < 11; b++) {
          const ang = (b / 11) * Math.PI * 2;
          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014 * scale, 0.022 * scale, 0.65 * scale, 6), MAT.snakePlantGreen);
          stem.position.set(toX(ux + Math.cos(ang) * 0.12 * scale), y + 0.68 * scale, toZ(uz + Math.sin(ang) * 0.12 * scale));
          stem.rotation.z = -Math.cos(ang) * 0.36;
          stem.rotation.x = Math.sin(ang) * 0.36;
          g.add(stem);
        }
      }
    };
    // Vasos nas abas de grama sintética (Norte e Sul — Fotos 1 e 2)
    addSculptedUrn(-16.10, 2.82, 'snake', 0.92);
    addSculptedUrn(-14.15, 2.82, 'dracaena', 0.85);
    addSculptedUrn(-16.25, 6.08, 'dracaena', 0.85);
    addSculptedUrn(-14.25, 6.08, 'snake', 0.92);
    // Vasos internos do pontilhão (junto ao portão e junto à porta Blindex — Foto 1!)
    addSculptedUrn(-18.05, 3.55, 'snake', 0.85);
    addSculptedUrn(-18.05, 5.35, 'snake', 0.85);
    addSculptedUrn(-14.70, 3.60, 'shrub', 1.05);
    // Corrimão tubular inox junto à entrada do pontilhão (Foto 1 canto inferior direito)
    const entryRail = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.95, 10), MAT.handrail);
    entryRail.position.set(toX(-15.05), y + 0.48, toZ(3.48));
    g.add(entryRail);

    // Cobertura em pérgola metálica branca + policarbonato translúcido alveolar com beiral projetado (Fotos 1 e 2!)
    for (const px of [-18.25, -16.65, -15.05, -13.55]) {
      addBox(g, px, y + 0.90, 3.14, 0.07, 1.65, 0.07, MAT.whiteMetal, true, false);
      addBox(g, px, y + 0.90, 5.68, 0.07, 1.65, 0.07, MAT.whiteMetal, true, false);
    }
    // Caixinha preta de interfone/sensor fixada nos pilares metálicos da pérgola (Fotos 1 e 2!)
    addBox(g, -15.08, y + 2.02, 3.12, 0.11, 0.22, 0.10, MAT.frame, false, false);
    addBox(g, -15.08, y + 2.02, 5.66, 0.11, 0.22, 0.10, MAT.frame, false, false);
    // Travessas brancas transversais a cada ~0,65 m com balanço de ~0,65 m sobre as abas de grama!
    for (let tx = -18.45; tx <= -13.45; tx += 0.625) {
      addBox(g, tx, y + 2.52, 2.48, 0.06, 0.07, 3.94, MAT.whiteMetal, false, false);
    }
    addBox(g, -18.50, y + 2.52, 2.52, 5.12, 0.06, 0.06, MAT.whiteMetal, false, false);
    addBox(g, -18.50, y + 2.52, 3.14, 5.12, 0.07, 0.07, MAT.whiteMetal, false, false);
    addBox(g, -18.50, y + 2.52, 4.41, 5.12, 0.06, 0.06, MAT.whiteMetal, false, false);
    addBox(g, -18.50, y + 2.52, 5.68, 5.12, 0.07, 0.07, MAT.whiteMetal, false, false);
    addBox(g, -18.50, y + 2.52, 6.36, 5.12, 0.06, 0.06, MAT.whiteMetal, false, false);
    addBox(g, -18.55, y + 2.59, 2.42, 5.20, 0.03, 4.06, MAT.polycarbonate, false, false);

    // === COBERTURAS DAS VAGAS DE GARAGEM AO LADO DO PONTILHÃO (FOTOS 1 E 2!) ===
    // 1) LADO NORTE (Z = -3.96..+2.48, X = -18.46..-13.42): Cobertura cinza-chumbo inclinada cobrindo as vagas Norte (Foto 1!)
    {
      const nX0 = -18.46;
      const nW = 5.04;
      const nZ0 = -3.96; // lado baixo (muro Norte)
      const nZ1 = 2.48;  // lado alto (borda da aba verde do Pontilhão)
      const nDz = nZ1 - nZ0;
      const nDy = 0.54;
      const nSpan = Math.hypot(nDz, nDy);
      const nAng = Math.atan2(nDy, nDz);
      const northAwning = new THREE.Mesh(new THREE.BoxGeometry(nW, 0.045, nSpan), MAT.darkGarageAwning);
      northAwning.position.set(toX(nX0 + nW / 2), y - 0.35, toZ((nZ0 + nZ1) / 2));
      northAwning.rotation.x = -nAng; // sobe em direção a +Z (Pontilhão) e desce em direção a -Z (muro Norte)!
      northAwning.castShadow = true;
      northAwning.receiveShadow = true;
      g.add(northAwning);

      // Terças metálicas longitudinais de apoio sob a cobertura cinza-chumbo
      for (const frac of [0.15, 0.50, 0.85]) {
        const pz = nZ0 + nDz * frac;
        const py = (y - 0.62) + nDy * frac - 0.06;
        addBox(g, nX0, py, pz - 0.03, nW, 0.06, 0.06, MAT.alumFrame, false, false);
      }
      // Pilares metálicos discretos na quina Norte apoiando no muro da garagem
      for (const px of [-18.30, -15.95, -13.55]) {
        addBox(g, px, FLOOR_H * 2 + 1.15, nZ0 + 0.08, 0.07, (y - 0.62) - (FLOOR_H * 2 + 1.15), 0.07, MAT.alumFrame, true, false);
      }
    }

    // 2) LADO SUL (Z = +6.42..+8.86, X = -18.46..-13.42): Cobertura em TELHA COLONIAL BEGE/MARFIM ondulada 3D (Foto 2!)
    //    Cobre a vaga ao lado do Pontilhão mantendo a rampa de veículos (Z = 8.80..12.40) 100% aberta!
    {
      const sX0 = -18.46;
      const sW = 5.04;
      const sZ0 = 6.42; // lado alto (borda da aba verde do Pontilhão)
      const sZ1 = 8.86; // lado baixo (borda interna da rampa de veículos)
      const sDz = sZ1 - sZ0;
      const sDy = 0.62;
      const sSpan = Math.hypot(sDz, sDy);
      const sAng = Math.atan2(sDy, sDz);

      // Perfil 3D real em ondas de telha colonial bege (calhas + cristas arredondadas — Foto 2!)
      const waveLen = 0.28;
      const waveAmp = 0.048;
      const steps = Math.round(sW / 0.045);
      const tShape = new THREE.Shape();
      for (let k = 0; k <= steps; k++) {
        const lx = (sW * k) / steps;
        const ly = Math.sin((lx / waveLen) * Math.PI * 2) * waveAmp;
        if (k === 0) tShape.moveTo(lx, ly);
        else tShape.lineTo(lx, ly);
      }
      for (let k = steps; k >= 0; k--) {
        const lx = (sW * k) / steps;
        const ly = Math.sin((lx / waveLen) * Math.PI * 2) * waveAmp - 0.028;
        tShape.lineTo(lx, ly);
      }
      tShape.closePath();

      const tGeo = new THREE.ExtrudeGeometry(tShape, { depth: sSpan, bevelEnabled: false });
      const southTileRoof = new THREE.Mesh(tGeo, MAT.beigeColonialRoof);
      southTileRoof.position.set(toX(sX0), y - 0.06, toZ(sZ0));
      southTileRoof.rotation.x = sAng; // cai em direção a +Z (da aba do Pontilhão até a borda da rampa)!
      southTileRoof.castShadow = true;
      southTileRoof.receiveShadow = true;
      g.add(southTileRoof);

      // Terças metálicas galvanizadas aparentes sob a telha colonial bege (visíveis na borda inferior da Foto 2!)
      for (const frac of [0.12, 0.52, 0.92]) {
        const pz = sZ0 + sDz * frac;
        const py = (y - 0.06) - sDy * frac - 0.09;
        addBox(g, sX0, py, pz - 0.03, sW, 0.06, 0.06, MAT.alumFrame, true, false);
      }
      // Pilares metálicos de sustentação na borda da rampa (Z = 8.76)
      for (const px of [-18.30, -15.95, -13.55]) {
        addBox(g, px, FLOOR_H * 2, sZ1 - 0.14, 0.07, (y - 0.72) - FLOOR_H * 2, 0.07, MAT.alumFrame, true, false);
      }
    }

    // Faixas verticais padronizadas na fachada de ponta (Poente: vãos vazados do Salão; Nascente: modelado acima)
    addEndFacadeLevel(g, y, 1, 'salao');
    addEndFacadeLevel(g, y, -1, 'portaria');
  }

  // =====================================================================
  // PAVIMENTOS 4, 5, 6 (1º, 2º, 3º Andares): Aptos 101/102, 201/202, 301/302
  // =====================================================================
  for (let i = 4; i <= 6; i++) {
    const g = floorGroups[i];
    const y = FLOOR_H * i;
    buildApartmentShell(g, y, 1, i === 4 ? 'clear' : 'wood', i >= 5, i === 4);  // Final 02 (102 com vidro transparente + cozinha americana aberta; 202 e 302 padrão madeira + jardim original!)
    buildApartmentShell(g, y, -1, 'wood'); // Final 01 espelhado (101, 201, 301)
    buildStairCoreLevel(g, y, i < 6, true);

    // === PORTA DO APTO 102 COM FECHADURA ELETRÔNICA MODERNA (1º Andar, i === 4 — fiel à foto real!) ===
    if (i === 4) {
      // Soleira de granito + verga superior + alisar marrom escuro (X = +1.35, Z = 2.45..3.35)
      addBox(g, 1.32, y + 0.01, 2.45, 0.22, 0.02, 0.90, MAT.travertine, false, true);
      addBox(g, 1.35, y + 2.16, 2.45, 0.15, CEIL_H - 2.16, 0.90, MAT.wallInt, true, true);
      addBox(g, 1.33, y, 2.43, 0.19, 2.18, 0.06, MAT.doorDarkFrame, true, true);
      addBox(g, 1.33, y, 3.29, 0.19, 2.18, 0.06, MAT.doorDarkFrame, true, true);
      addBox(g, 1.33, y + 2.12, 2.43, 0.19, 0.06, 0.92, MAT.doorDarkFrame, true, true);
      // Folha em madeira mogno/imbuia entalhada com relevos (montante central, travessa média e almofadas)
      addBox(g, 1.39, y + 0.02, 2.49, 0.05, 2.10, 0.80, MAT.doorMahogany, true, true);
      addBox(g, 1.38, y + 0.02, 2.86, 0.02, 2.10, 0.06, MAT.doorDarkFrame, false, true);   // Montante central em relevo
      addBox(g, 1.38, y + 0.98, 2.49, 0.02, 0.07, 0.80, MAT.doorDarkFrame, false, true);   // Travessa média
      addBox(g, 1.38, y + 1.98, 2.49, 0.02, 0.07, 0.80, MAT.doorDarkFrame, false, true);   // Moldura superior
      addBox(g, 1.38, y + 0.10, 2.49, 0.02, 0.07, 0.80, MAT.doorDarkFrame, false, true);   // Moldura inferior
      // Olho mágico cromado centralizado (y = 1.54 m)
      const peep = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 12), MAT.handrail);
      peep.rotation.z = Math.PI / 2;
      peep.position.set(toX(1.375), y + 1.54, toZ(2.89));
      g.add(peep);

      // Fechadura eletrônica / maçaneta moderna (lado esquerdo da porta: Z = 2.56, y = 0.88..1.24)
      // Corpo vertical metálico grafite escovado (base inferior + moldura externa)
      addBox(g, 1.358, y + 0.88, 2.525, 0.028, 0.35, 0.072, MAT.smartLockMetal, true, true);
      // Painel superior em vidro preto brilhante (teclado touch)
      addBox(g, 1.353, y + 1.07, 2.531, 0.008, 0.155, 0.060, MAT.smartLockGlass, false, false);
      // Pequeno LED/ícone luminoso discreto no painel touch
      addBox(g, 1.350, y + 1.175, 2.557, 0.004, 0.012, 0.008, MAT.smartLockLed, false, false);
      // Eixo circular da maçaneta + sensor biométrico
      const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.042, 16), MAT.smartLockMetal);
      pivot.rotation.z = Math.PI / 2;
      pivot.position.set(toX(1.344), y + 1.045, toZ(2.561));
      g.add(pivot);
      // Alavanca horizontal moderna em grafite escovado (estendendo-se para +Z)
      addBox(g, 1.318, y + 1.031, 2.555, 0.018, 0.028, 0.145, MAT.smartLockMetal, true, true);
      // Pescoço de ligação entre o eixo e a alavanca
      addBox(g, 1.330, y + 1.033, 2.552, 0.026, 0.024, 0.024, MAT.smartLockMetal, false, true);

      // Porta da cozinha / serviço do Apto 102 (Z = 3.30, X = 0.24..1.10) com maçaneta cromada clássica (fiel à foto!)
      addBox(g, 0.00, y, 3.30, 0.24, CEIL_H, 0.14, MAT.wallInt, true, true);
      addBox(g, 1.12, y, 3.30, 0.25, CEIL_H, 0.14, MAT.wallInt, true, true);
      addBox(g, 0.24, y + 2.16, 3.30, 0.88, CEIL_H - 2.16, 0.14, MAT.wallInt, true, true);
      addBox(g, 0.24, y + 0.01, 3.25, 0.88, 0.02, 0.22, MAT.travertine, false, true);       // Soleira de granito
      addBox(g, 0.22, y, 3.27, 0.06, 2.18, 0.18, MAT.doorDarkFrame, true, true);
      addBox(g, 1.08, y, 3.27, 0.06, 2.18, 0.18, MAT.doorDarkFrame, true, true);
      addBox(g, 0.22, y + 2.12, 3.27, 0.92, 0.06, 0.18, MAT.doorDarkFrame, true, true);
      // Folha entalhada em mogno/imbuia + olho mágico cromado
      addBox(g, 0.28, y + 0.02, 3.32, 0.80, 2.10, 0.05, MAT.doorMahogany, true, true);
      addBox(g, 0.65, y + 0.02, 3.31, 0.06, 2.10, 0.02, MAT.doorDarkFrame, false, true);
      addBox(g, 0.28, y + 0.98, 3.31, 0.80, 0.07, 0.02, MAT.doorDarkFrame, false, true);
      addBox(g, 0.28, y + 1.98, 3.31, 0.80, 0.07, 0.02, MAT.doorDarkFrame, false, true);
      addBox(g, 0.28, y + 0.10, 3.31, 0.80, 0.07, 0.02, MAT.doorDarkFrame, false, true);
      const peepK = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 12), MAT.handrail);
      peepK.rotation.x = Math.PI / 2;
      peepK.position.set(toX(0.68), y + 1.54, toZ(3.305));
      g.add(peepK);
      // Maçaneta normal cromada com espelho vertical clássico (lado esquerdo ao olhar de frente: X = 0.98)
      addBox(g, 0.96, y + 0.93, 3.30, 0.045, 0.22, 0.014, MAT.handrail, false, true);
      const knobNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.045, 10), MAT.handrail);
      knobNeck.rotation.x = Math.PI / 2;
      knobNeck.position.set(toX(0.982), y + 1.04, toZ(3.28));
      g.add(knobNeck);
      const knobBall = new THREE.Mesh(new THREE.SphereGeometry(0.026, 14, 12), MAT.handrail);
      knobBall.position.set(toX(0.982), y + 1.04, toZ(3.25));
      g.add(knobBall);

      // Portas brancas do Apto 101 (espelhadas no lado -X do Hall do 1º Andar)
      // 1. Porta social branca do Apto 101 (X = -1.50, Z = 2.45..3.35)
      addBox(g, -1.50, y + 2.16, 2.45, 0.15, CEIL_H - 2.16, 0.90, MAT.wallInt, true, true);
      addBox(g, -1.52, y, 2.43, 0.19, 2.18, 0.06, MAT.whiteMetal, true, true);
      addBox(g, -1.52, y, 3.29, 0.19, 2.18, 0.06, MAT.whiteMetal, true, true);
      addBox(g, -1.52, y + 2.12, 2.43, 0.19, 0.06, 0.92, MAT.whiteMetal, true, true);
      addBox(g, -1.45, y + 0.01, 2.49, 0.05, 2.11, 0.80, MAT.facadeWhite, true, true);
      addBox(g, -1.39, y + 1.00, 2.60, 0.04, 0.12, 0.03, MAT.handrail, false, false);
      // 2. Porta de serviço/cozinha branca do Apto 101 (Z = 3.30, X = -1.12..-0.24)
      addBox(g, -1.50, y, 3.30, 0.38, CEIL_H, 0.14, MAT.wallInt, true, true);
      addBox(g, -0.24, y, 3.30, 0.24, CEIL_H, 0.14, MAT.wallInt, true, true);
      addBox(g, -1.12, y + 2.16, 3.30, 0.88, CEIL_H - 2.16, 0.14, MAT.wallInt, true, true);
      addBox(g, -1.14, y, 3.28, 0.06, 2.18, 0.18, MAT.whiteMetal, true, true);
      addBox(g, -0.28, y, 3.28, 0.06, 2.18, 0.18, MAT.whiteMetal, true, true);
      addBox(g, -1.14, y + 2.12, 3.28, 0.92, 0.06, 0.18, MAT.whiteMetal, true, true);
      addBox(g, -1.08, y + 0.01, 3.33, 0.80, 2.11, 0.05, MAT.facadeWhite, true, true);
      addBox(g, -0.98, y + 1.00, 3.29, 0.03, 0.12, 0.04, MAT.handrail, false, false);

      // === INTERIOR REAL DO APTO 102 (SALA, VARANDA FECHADA E COZINHA — fiel às fotos reais!) ===
      // 1. SALA DE ESTAR (X = 1.50..6.925, Z = 0.15..5.55)
      // Sofá de canto em L (base azul-marinho + assento cinza + encostos de cabeça + almofadas listradas e florais!)
      addBox(g, 1.62, y + 0.04, 0.22, 3.45, 0.26, 0.86, MAT.sofaNavy, true, true);          // Base longa Norte
      addBox(g, 1.65, y + 0.30, 0.25, 3.38, 0.15, 0.82, MAT.sofaGray, true, true);          // Assento longo cinza
      addBox(g, 1.62, y + 0.30, 0.20, 3.45, 0.48, 0.18, MAT.sofaNavy, true, true);          // Encosto Norte
      addBox(g, 1.62, y + 0.04, 1.08, 0.94, 0.26, 1.15, MAT.sofaNavy, true, true);          // Base da chaise (junto à porta)
      addBox(g, 1.65, y + 0.30, 1.08, 0.88, 0.15, 1.12, MAT.sofaGray, true, true);          // Assento chaise cinza
      addBox(g, 1.62, y + 0.30, 1.08, 0.18, 0.46, 0.96, MAT.sofaNavy, true, true);          // Encosto lateral Oeste
      // Pés cromados do sofá
      for (const [fx, fz] of [[1.68, 2.15], [2.46, 2.15], [2.62, 1.00], [4.98, 1.00]]) {
        addBox(g, fx, y, fz, 0.06, 0.04, 0.06, MAT.handrail, false, false);
      }
      // Encostos de cabeça arredondados azul-marinho (como na foto 1!)
      for (const hx of [2.55, 3.45, 4.32]) {
        const hr = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.68, 12), MAT.sofaNavy);
        hr.rotation.z = Math.PI / 2;
        hr.position.set(toX(hx), y + 0.84, toZ(0.32));
        hr.castShadow = true;
        g.add(hr);
      }
      const hrChaise = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.68, 12), MAT.sofaNavy);
      hrChaise.rotation.x = Math.PI / 2;
      hrChaise.position.set(toX(1.74), y + 0.83, toZ(1.52));
      hrChaise.castShadow = true;
      g.add(hrChaise);
      // Almofadas retangulares listradas azul/branco + almofadas florais (foto 1!)
      addBox(g, 1.78, y + 0.45, 1.16, 0.12, 0.30, 0.64, MAT.pillowStriped, true, true);     // Almofada listrada na chaise
      addBox(g, 2.68, y + 0.45, 0.36, 0.64, 0.30, 0.13, MAT.pillowStriped, true, true);     // Almofada listrada central
      addBox(g, 2.25, y + 0.45, 0.72, 0.38, 0.14, 0.34, MAT.pillowStriped, true, true);     // Almofada solta no assento
      addBox(g, 2.04, y + 0.45, 0.36, 0.44, 0.44, 0.14, MAT.pillowFloral, true, true);      // Almofada floral canto NW
      addBox(g, 3.68, y + 0.45, 0.36, 0.46, 0.44, 0.14, MAT.pillowFloral, true, true);      // Almofada floral direita

      // Interruptor ao lado da porta social (parede Oeste X = 1.50, Z = 2.34)
      addBox(g, 1.50, y + 1.12, 2.31, 0.015, 0.11, 0.075, MAT.facadeWhite, false, false);

      // Quadro colorido de tulipas (parede Oeste, moldura clara) + quadro do farol costeiro (parede Norte, moldura dourada/madeira)
      addBox(g, 1.50, y + 1.40, 0.72, 0.03, 0.62, 0.96, MAT.facadeWhite, false, false);
      addBox(g, 1.52, y + 1.45, 0.77, 0.02, 0.52, 0.86, MAT.tulipArt, false, false);
      addBox(g, 1.98, y + 1.38, 0.15, 0.68, 0.92, 0.035, MAT.woodWarm, false, false);
      addBox(g, 2.04, y + 1.44, 0.175, 0.56, 0.80, 0.02, MAT.lighthouseArt, false, false);
      addBox(g, 5.45, y + 1.40, 0.15, 0.58, 0.76, 0.03, MAT.woodWarm, false, false);
      addBox(g, 5.50, y + 1.45, 0.17, 0.48, 0.66, 0.02, MAT.paintingBlue, false, false);

      // === PAREDE ESPELHADA + RACK OFF-WHITE + SMART TV 65" (face da SALA da parede Z = 3.35, virados para o sofá em -Z!) ===
      // Espelho grande colado na face Norte (Z = 3.335) da parede divisória da cozinha (X = 1.56..4.115, y = 0.84..2.47)
      addBox(g, 1.56, y + 0.84, 3.332, 2.555, 1.63, 0.016, MAT.mirrorGlass, false, false);
      // Rack off-white/creme encostado na parede da sala (X = 1.82..3.98, Z = 2.88..3.34, altura 0,54 m — fotos 1 e 2!)
      addBox(g, 1.82, y + 0.50, 2.88, 2.16, 0.04, 0.46, MAT.rackCream, true, true);         // Tampo superior
      addBox(g, 1.82, y + 0.03, 2.89, 2.16, 0.04, 0.45, MAT.rackCream, true, true);         // Base inferior
      addBox(g, 1.88, y, 2.94, 2.04, 0.03, 0.36, MAT.tvBezel, false, true);                 // Rodapé recuado / pés
      addBox(g, 1.82, y + 0.07, 3.32, 2.16, 0.43, 0.02, MAT.rackCream, false, true);        // Painel de fundo
      addBox(g, 1.82, y + 0.07, 2.89, 0.035, 0.43, 0.44, MAT.rackCream, true, true);        // Lateral direita (lado porta)
      addBox(g, 3.945, y + 0.07, 2.89, 0.035, 0.43, 0.44, MAT.rackCream, true, true);       // Lateral esquerda (lado ventilador)
      addBox(g, 1.855, y + 0.36, 2.89, 2.09, 0.025, 0.43, MAT.rackCream, true, true);       // Prateleira horizontal do nicho superior
      addBox(g, 2.52, y + 0.07, 2.89, 0.03, 0.29, 0.43, MAT.rackCream, true, true);         // Divisória interna direita
      addBox(g, 3.25, y + 0.07, 2.89, 0.03, 0.29, 0.43, MAT.rackCream, true, true);         // Divisória interna esquerda
      // Gaveta/porta central em madeira nogueira/imbuia com friso superior (X = 2.56..3.24)
      addBox(g, 2.56, y + 0.075, 2.90, 0.68, 0.26, 0.03, MAT.rackWalnut, true, true);
      // Decoração no nicho esquerdo (livros empilhados "PARIS" / "TRAVEL" + escultura branca — fotos 1 e 2!)
      addBox(g, 3.58, y + 0.07, 2.94, 0.26, 0.045, 0.22, MAT.decorWhite, true, true);       // Livro base branco
      addBox(g, 3.59, y + 0.115, 2.95, 0.24, 0.045, 0.20, MAT.bookCoverDark, true, true);   // Livro preto "PARIS"
      addBox(g, 3.60, y + 0.16, 2.96, 0.22, 0.035, 0.18, MAT.decorWhite, true, true);       // Livro topo
      const rackFig = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.11, 10), MAT.decorWhite);
      rackFig.position.set(toX(3.71), y + 0.25, toZ(3.05));
      g.add(rackFig);
      // Vaso cerâmico branco no nicho direito (lado porta)
      const rackVase = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.055, 0.13, 12), MAT.decorWhite);
      rackVase.position.set(toX(2.04), y + 0.135, toZ(3.06));
      g.add(rackVase);
      // Controle remoto preto sobre o tampo do rack
      addBox(g, 3.68, y + 0.54, 2.95, 0.045, 0.015, 0.16, MAT.tvBezel, false, false);

      // Smart TV 65" sobre o rack (virada para o sofá em -Z!)
      addBox(g, 2.16, y + 0.62, 3.09, 1.48, 0.84, 0.042, MAT.tvBezel, true, false);         // Moldura fina preta
      addBox(g, 2.18, y + 0.64, 3.084, 1.44, 0.80, 0.01, MAT.tvScreen, false, false);       // Tela preta brilhante (-Z)
      // Pés em V invertido pretos apoiados no tampo do rack (y = 0.54..0.63)
      for (const lx of [2.36, 3.44]) {
        const legFront = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.12, 0.028), MAT.tvBezel);
        legFront.position.set(toX(lx), y + 0.585, toZ(3.04));
        legFront.rotation.x = 0.68;
        g.add(legFront);
        const legBack = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.12, 0.028), MAT.tvBezel);
        legBack.position.set(toX(lx), y + 0.585, toZ(3.18));
        legBack.rotation.x = -0.68;
        g.add(legBack);
      }

      // Ventilador de coluna preto ao lado esquerdo do rack (canto da parede, lado da sala — foto 2!)
      const fanBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.04, 16), MAT.tvBezel);
      fanBase.position.set(toX(4.12), y + 0.02, toZ(2.88));
      g.add(fanBase);
      const fanPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.04, 10), MAT.tvBezel);
      fanPole.position.set(toX(4.12), y + 0.54, toZ(2.88));
      g.add(fanPole);
      const fanHead = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.10, 18), MAT.tvBezel);
      fanHead.rotation.x = Math.PI / 2;
      fanHead.rotation.z = 0.25;
      fanHead.position.set(toX(4.12), y + 1.10, toZ(2.88));
      g.add(fanHead);

      // Mureta passa-pratos de blocos de vidro 4x5 com separadores 3D em rejunte branco + tampo de granito preto (X = 3.975..4.125, Z = 3.70..5.55 — foto!)
      {
        const gbZ0 = 3.70;
        const gbLen = 0.94;
        const gbH = 1.04;
        const gbCols = 4;
        const gbRows = 5;
        const groutT = 0.018;    // Espessura do rejunte branco (1,8 cm)
        const groutX = 3.992;
        const groutD = 0.116;    // Profundidade do rejunte opaco
        const blockX = 4.005;
        const blockD = 0.090;    // Blocos de vidro levemente recuados dentro do rejunte
        const cellW = (gbLen - groutT * (gbCols + 1)) / gbCols;
        const cellH = (gbH - groutT * (gbRows + 1)) / gbRows;

        // Barras verticais de rejunte branco opaco (5 divisórias)
        for (let c = 0; c <= gbCols; c++) {
          const gz = gbZ0 + c * (cellW + groutT);
          addBox(g, groutX, y, gz, groutD, gbH, groutT, MAT.groutWhite, true, true);
        }
        // Barras horizontais de rejunte branco opaco (6 divisórias)
        for (let r = 0; r <= gbRows; r++) {
          const gy = y + r * (cellH + groutT);
          addBox(g, groutX, gy, gbZ0, groutD, groutT, gbLen, MAT.groutWhite, true, true);
        }
        // 20 blocos de vidro ondulados translúcidos individuais (4 colunas × 5 linhas)
        for (let r = 0; r < gbRows; r++) {
          for (let c = 0; c < gbCols; c++) {
            const bz = gbZ0 + groutT + c * (cellW + groutT);
            const by = y + groutT + r * (cellH + groutT);
            addBox(g, blockX, by, bz, blockD, cellH, cellW, MAT.glassBlock, false, false);
          }
        }
      }
      addBox(g, 3.91, y + 1.04, 3.68, 0.28, 0.035, 0.98, MAT.blackGranite, true, true);     // Tampo granito preto
      addBox(g, 3.975, y, 4.64, 0.15, CEIL_H, 0.18, MAT.wallInt, true, true);               // Pilastra branca entre passa-pratos e porta
      addBox(g, 3.975, y + 2.18, 3.70, 0.15, CEIL_H - 2.18, 1.85, MAT.wallInt, true, true); // Verga branca superior contínua
      const robotVac = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 16), MAT.tvBezel);
      robotVac.position.set(toX(4.32), y + 0.04, toZ(4.42));
      g.add(robotVac);

      // === TETO REBAIXADO COM GESSO ESCALONADO (SANCAS, MOLDURAS FRISADAS E SPOTS LED — fotos 1 e 2!) ===
      {
        const addGessoPoly = (pts, yBottom, h, mat = MAT.gessoWhite) => {
          const shape = new THREE.Shape();
          pts.forEach(([px, pz], idx) => {
            const sx = toX(px);
            const sy = -toZ(pz);
            if (idx === 0) shape.moveTo(sx, sy);
            else shape.lineTo(sx, sy);
          });
          shape.closePath();
          const geom = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
          const mesh = new THREE.Mesh(geom, mat);
          mesh.rotation.x = -Math.PI / 2;
          mesh.position.y = yBottom;
          mesh.receiveShadow = true;
          g.add(mesh);
          return mesh;
        };

        const addSpotLed = (sx, sy, sz) => {
          const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.008, 16), MAT.whiteMetal);
          rim.position.set(toX(sx), sy - 0.003, toZ(sz));
          g.add(rim);
          const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.010, 16), MAT.spotLedWarm);
          bulb.position.set(toX(sx), sy - 0.006, toZ(sz));
          g.add(bulb);
        };

        // 1. Forro liso superior (FrontSide voltado para BAIXO: sólido por dentro em 1ª pessoa e invisível de cima na vista Orbit!)
        const ceilPlane = new THREE.Mesh(new THREE.PlaneGeometry(5.44, 5.42), MAT.gessoWhite);
        ceilPlane.rotation.x = Math.PI / 2;
        ceilPlane.position.set(toX(4.21), y + CEIL_H - 0.004, toZ(2.85));
        g.add(ceilPlane);

        // 2. Sanca / Moldura de gesso escalonada (4 degraus frisados) ao longo de todo o perímetro da Sala + Jantar
        const tiers = [
          { yOff: 2.605, h: 0.045, p: 0.24 },
          { yOff: 2.565, h: 0.040, p: 0.18 },
          { yOff: 2.530, h: 0.035, p: 0.13 },
          { yOff: 2.495, h: 0.035, p: 0.08 },
        ];
        for (const t of tiers) {
          const ty = y + t.yOff;
          // Parede Sul da TV / Espelho (Z = 3.35, X = 1.50..4.12)
          addBox(g, 1.50, ty, 3.35 - t.p, 2.62, t.h, t.p, MAT.gessoWhite, false, true);
          // Parede Oeste sobre a porta social (X = 1.50, Z = 1.98..3.35)
          addBox(g, 1.50, ty, 1.98, t.p, t.h, 1.37, MAT.gessoWhite, false, true);
          // Parede Norte sobre a janela e até a varanda (Z = 0.15, X = 3.45..6.925)
          addBox(g, 3.45, ty, 0.15, 3.475, t.h, t.p, MAT.gessoWhite, false, true);
          // Parede Leste (X = 6.925, Z = 0.15..5.55)
          addBox(g, 6.925 - t.p, ty, 0.15, t.p, t.h, 5.40, MAT.gessoWhite, false, true);
          // Parede Sul do Jantar / Aquário (Z = 5.55, X = 4.12..6.925)
          addBox(g, 4.12, ty, 5.55 - t.p, 2.805, t.h, t.p, MAT.gessoWhite, false, true);
          // Contorno chanfrado superior ao redor do passa-pratos da cozinha (canto X = 4.12, Z = 3.35..5.55 — foto 2!)
          addGessoPoly([
            [3.98, 3.35 - t.p],
            [4.12 + t.p * 0.6, 3.35 - t.p],
            [4.12 + t.p + 0.42, 3.72],
            [4.12 + t.p + 0.42, 4.78],
            [4.12 + t.p, 5.10],
            [4.12 + t.p, 5.55],
            [3.98, 5.55],
          ], ty, t.h);
        }

        // 3. Ilha / Rebaixo de gesso sobre o canto do Sofá e Quadros (foto 1: X = 1.50..3.52, Z = 0.15..1.98, com chanfro e 4 spots!)
        const sofaSoffitBase = y + 2.39;
        const sofaOuterPts = [
          [1.50, 0.15],
          [3.52, 0.15],
          [3.52, 1.55],
          [2.72, 1.98],
          [1.50, 1.98],
        ];
        addGessoPoly(sofaOuterPts, sofaSoffitBase, CEIL_H - 2.39);
        // Frisos escalonados externos na borda da ilha do sofá (como na foto 1!)
        const sofaSteps = [
          { yOff: 2.52, h: 0.045, d: 0.14 },
          { yOff: 2.475, h: 0.045, d: 0.09 },
          { yOff: 2.435, h: 0.040, d: 0.045 },
        ];
        for (const s of sofaSteps) {
          addGessoPoly([
            [1.50, 0.15],
            [3.52 + s.d, 0.15],
            [3.52 + s.d, 1.55 + s.d * 0.6],
            [2.72 + s.d * 0.6, 1.98 + s.d],
            [1.50, 1.98 + s.d],
          ], y + s.yOff, s.h);
        }
        // 4 spots embutidos LED quentes na ilha sobre o sofá e os quadros (foto 1!)
        for (const [sx, sz] of [[1.92, 0.62], [1.92, 1.48], [2.88, 0.62], [2.78, 1.42]]) {
          addSpotLed(sx, sofaSoffitBase, sz);
        }

        // 4. Rebaixo chanfrado inferior sobre o passa-pratos de blocos de vidro com 2 spots embutidos (foto 2!)
        const passSoffitBase = y + 2.34;
        addGessoPoly([
          [3.98, 3.60],
          [4.42, 3.60],
          [4.62, 3.84],
          [4.62, 4.56],
          [4.42, 4.78],
          [3.98, 4.78],
        ], passSoffitBase, 0.16);
        for (const s of [{ yOff: 2.42, h: 0.04, d: 0.07 }, { yOff: 2.38, h: 0.04, d: 0.035 }]) {
          addGessoPoly([
            [3.98, 3.60 - s.d],
            [4.42 + s.d * 0.7, 3.60 - s.d],
            [4.62 + s.d, 3.84],
            [4.62 + s.d, 4.56],
            [4.42 + s.d * 0.7, 4.78 + s.d],
            [3.98, 4.78 + s.d],
          ], y + s.yOff, s.h);
        }
        addSpotLed(4.32, passSoffitBase, 3.98);
        addSpotLed(4.32, passSoffitBase, 4.44);

        // Spots adicionais no centro da sala e sobre a mesa de jantar
        addSpotLed(3.25, y + CEIL_H - 0.004, 2.25);
        addSpotLed(5.81, y + CEIL_H - 0.004, 3.46);

        // Iluminação interna quente suave na sala do 102 para realçar o gesso, rack, TV e sofá
        const livingLight = new THREE.PointLight('#fff0d8', 0.65, 7.5, 1.6);
        livingLight.position.set(toX(3.05), y + 2.22, toZ(1.85));
        g.add(livingLight);
      }

      // 2. SALA DE JANTAR (X = 5.34..6.28, Z = 2.48..4.44 — orientação Norte-Sul, com passagem livre até a porta de correr!)
      // Mesa retangular de madeira entalhada (0,94 × 1,96 m) + 6 cadeiras com encosto alto e assento azul-marinho
      addBox(g, 5.34, y + 0.74, 2.48, 0.94, 0.06, 1.96, MAT.doorHoneyWood, true, true);
      for (const [lx, lz] of [[5.42, 2.56], [6.13, 2.56], [5.42, 4.29], [6.13, 4.29]]) {
        addBox(g, lx, y, lz, 0.07, 0.74, 0.07, MAT.doorDarkFrame, true, false);
      }
      {
        const addDiningChair = (cx, cz, face) => {
          // face: 'E' (+X), 'W' (-X), 'S' (+Z), 'N' (-Z)
          const cw = 0.42;
          const cd = 0.42;
          addBox(g, cx, y + 0.44, cz, cw, 0.06, cd, MAT.sofaNavy, true, true);
          for (const [ox, oz] of [[0.03, 0.03], [cw - 0.08, 0.03], [0.03, cd - 0.08], [cw - 0.08, cd - 0.08]]) {
            addBox(g, cx + ox, y, cz + oz, 0.045, 0.44, 0.045, MAT.doorDarkFrame, false, false);
          }
          if (face === 'E') {
            addBox(g, cx - 0.03, y + 0.44, cz, 0.055, 0.58, cd, MAT.doorDarkFrame, true, true);
          } else if (face === 'W') {
            addBox(g, cx + cw - 0.025, y + 0.44, cz, 0.055, 0.58, cd, MAT.doorDarkFrame, true, true);
          } else if (face === 'S') {
            addBox(g, cx, y + 0.44, cz - 0.03, cw, 0.58, 0.055, MAT.doorDarkFrame, true, true);
          } else {
            addBox(g, cx, y + 0.44, cz + cd - 0.025, cw, 0.58, 0.055, MAT.doorDarkFrame, true, true);
          }
        };
        // 2 cadeiras do lado Oeste + 2 do lado Leste (com corredor livre até a porta de vidro jateado)
        addDiningChair(5.06, 2.82, 'E');
        addDiningChair(5.06, 3.66, 'E');
        addDiningChair(6.14, 2.82, 'W');
        addDiningChair(6.14, 3.66, 'W');
        // 2 cadeiras nas cabeceiras (Norte e Sul)
        addDiningChair(5.60, 2.18, 'S');
        addDiningChair(5.60, 4.34, 'N');
      }
      // === AQUÁRIO EMBUTIDO VAZADO E TRANSPARENTE NA PAREDE SUL DO JANTAR (Z = 5.55..5.70, X = 4.92..5.88 — fiel à foto!) ===
      {
        const aqX0 = 4.92;
        const aqX1 = 5.88;
        const aqW = aqX1 - aqX0; // 0.96 m
        const aqY0 = y + 1.24;
        const aqY1 = y + 1.72;
        const aqH = 0.48;
        const fT = 0.092; // Moldura larga escalonada bege/creme projetada à frente da parede (igual à foto!)

        // Moldura escultórica em 3 degraus (borda externa + friso elevado + rebaixo interno) nos dois lados da parede!
        for (const sideDir of [-1, 1]) {
          // sideDir = -1: face da Sala (Z <= 5.55), sideDir = +1: face do Quarto (Z >= 5.70)
          const zWall = sideDir < 0 ? 5.55 : 5.70;
          const addFrameRing = (padOut, padIn, zOff, thick, mat) => {
            const z0 = sideDir < 0 ? zWall - zOff - thick : zWall + zOff;
            const totalW = aqW + padOut * 2;
            const barH = padOut - padIn;
            addBox(g, aqX0 - padOut, aqY0 - padOut, z0, totalW, barH, thick, mat, true, true);             // Base
            addBox(g, aqX0 - padOut, aqY1 + padIn, z0, totalW, barH, thick, mat, true, true);              // Topo
            addBox(g, aqX0 - padOut, aqY0 - padIn, z0, barH, aqH + padIn * 2, thick, mat, true, true);     // Esq
            addBox(g, aqX1 + padIn, aqY0 - padIn, z0, barH, aqH + padIn * 2, thick, mat, true, true);      // Dir
          };
          // 1. Base externa larga da moldura (9,2 cm)
          addFrameRing(fT, 0.015, 0.00, 0.028, MAT.aquariumFrameOuter);
          // 2. Friso médio elevado (efeito moldura clássica)
          addFrameRing(0.068, 0.028, 0.026, 0.016, MAT.aquariumFrameRidge);
          // 3. Sulco/degrau interno mais escuro criando profundidade junto ao vidro
          addFrameRing(0.028, 0.00, 0.010, 0.020, MAT.aquariumFrameGroove);
        }

        // Substrato fértil escuro na base do aquário + pedrinhas
        addBox(g, aqX0, aqY0, 5.558, aqW, 0.055, 0.134, MAT.aquariumSubstrate, false, true);
        for (const [px, pz, r] of [[5.08, 5.62, 0.024], [5.34, 5.64, 0.020], [5.58, 5.61, 0.026], [5.76, 5.63, 0.019]]) {
          const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), MAT.hallAccentGray);
          rock.scale.set(1.3, 0.65, 1.0);
          rock.position.set(toX(px), aqY0 + 0.06, toZ(pz));
          g.add(rock);
        }

        // Luminária LED superior quente + filtro hang-on preto no canto superior direito (como na foto!)
        addBox(g, aqX0 + 0.04, aqY1 - 0.018, 5.605, aqW - 0.08, 0.016, 0.04, MAT.spotLedWarm, false, false);
        addBox(g, aqX0 + 0.04, aqY1 - 0.11, 5.58, 0.20, 0.09, 0.08, MAT.tvBezel, false, false);

        // Plantas aquáticas 3D naturais em tufos verdes (esquerda, centro e direita — igual à foto!)
        const plantClusters = [
          { x: 5.02, z: 5.63, h: 0.26, mat: MAT.aquariumPlantMid },
          { x: 5.10, z: 5.61, h: 0.22, mat: MAT.aquariumPlantLight },
          { x: 5.28, z: 5.64, h: 0.20, mat: MAT.aquariumPlantDark },
          { x: 5.40, z: 5.62, h: 0.24, mat: MAT.aquariumPlantMid },
          { x: 5.50, z: 5.63, h: 0.19, mat: MAT.aquariumPlantLight },
          { x: 5.66, z: 5.61, h: 0.27, mat: MAT.aquariumPlantLight },
          { x: 5.76, z: 5.63, h: 0.23, mat: MAT.aquariumPlantMid },
          { x: 5.82, z: 5.62, h: 0.18, mat: MAT.aquariumPlantDark },
        ];
        for (const pc of plantClusters) {
          for (let b = -1; b <= 1; b++) {
            const stem = new THREE.Mesh(new THREE.ConeGeometry(0.022, pc.h * (1 - Math.abs(b) * 0.18), 5), pc.mat);
            stem.position.set(toX(pc.x + b * 0.024), aqY0 + 0.05 + (pc.h * (1 - Math.abs(b) * 0.18)) * 0.45, toZ(pc.z + b * 0.01));
            stem.rotation.z = b * 0.18;
            g.add(stem);
          }
        }

        // 6 peixinhos coloridos 3D nadando dentro do aquário (laranja, neon azul e amarelo!)
        const fishDefs = [
          { mat: MAT.fishOrange, baseX: 5.22, baseY: aqY0 + 0.24, baseZ: 5.61, ampX: 0.22, speed: 0.48, phase: 0.0, scale: 1.05 },
          { mat: MAT.fishOrange, baseX: 5.58, baseY: aqY0 + 0.31, baseZ: 5.64, ampX: 0.18, speed: 0.40, phase: 2.1, scale: 0.90 },
          { mat: MAT.fishNeonBlue, baseX: 5.38, baseY: aqY0 + 0.20, baseZ: 5.60, ampX: 0.25, speed: 0.62, phase: 1.0, scale: 0.78 },
          { mat: MAT.fishNeonBlue, baseX: 5.46, baseY: aqY0 + 0.22, baseZ: 5.63, ampX: 0.24, speed: 0.60, phase: 1.4, scale: 0.72 },
          { mat: MAT.fishYellow, baseX: 5.64, baseY: aqY0 + 0.17, baseZ: 5.62, ampX: 0.17, speed: 0.52, phase: 3.6, scale: 0.85 },
          { mat: MAT.fishYellow, baseX: 5.18, baseY: aqY0 + 0.34, baseZ: 5.63, ampX: 0.16, speed: 0.45, phase: 4.9, scale: 0.80 },
        ];
        for (const fd of fishDefs) {
          const fishGrp = new THREE.Group();
          const body = new THREE.Mesh(new THREE.SphereGeometry(0.018 * fd.scale, 10, 8), fd.mat);
          body.scale.set(1.7, 0.78, 0.45);
          fishGrp.add(body);
          const tail = new THREE.Mesh(new THREE.ConeGeometry(0.015 * fd.scale, 0.028 * fd.scale, 4), fd.mat);
          tail.rotation.z = -Math.PI / 2;
          tail.position.x = -0.032 * fd.scale;
          fishGrp.add(tail);
          fishGrp.position.set(toX(fd.baseX), fd.baseY, toZ(fd.baseZ));
          g.add(fishGrp);
          animatedFish.push({ group: fishGrp, tail, ...fd });
        }

        // Volume de água turquesa translúcida + vidros cristalinos frente e verso (100% vazado para o quarto!)
        addBox(g, aqX0 + 0.005, aqY0 + 0.055, 5.565, aqW - 0.01, aqH - 0.08, 0.12, MAT.aquariumGlow, false, false);
        addBox(g, aqX0, aqY0, 5.554, aqW, aqH, 0.006, MAT.aquariumGlass, false, false);
        addBox(g, aqX0, aqY0, 5.690, aqW, aqH, 0.006, MAT.aquariumGlass, false, false);

        // Quadrinhos decorativos ao redor do aquário (iguais à foto!):
        // 1. Prato/placa oval floral com borda azul-marinho à esquerda do aquário (X = 6.18, y = 1.45)
        const ovalPlaque = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.016, 24), [MAT.sofaNavy, MAT.plaqueOvalRose, MAT.plaqueOvalRose]);
        ovalPlaque.rotation.x = Math.PI / 2;
        ovalPlaque.scale.set(0.76, 1.0, 1.12);
        ovalPlaque.position.set(toX(6.18), y + 1.45, toZ(5.54));
        g.add(ovalPlaque);

        // Helper para plaquinha cerâmica com topo chanfrado (formato tag)
        const addTagPlaque = (px, py, pw, ph, mat) => {
          const s = new THREE.Shape();
          const hw = pw / 2;
          const hh = ph / 2;
          s.moveTo(-hw, -hh);
          s.lineTo(hw, -hh);
          s.lineTo(hw, hh - 0.028);
          s.lineTo(hw - 0.032, hh);
          s.lineTo(-hw + 0.032, hh);
          s.lineTo(-hw, hh - 0.028);
          s.closePath();
          const geom = new THREE.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: false });
          // Normaliza UVs de 0..1 para a textura encaixar perfeitamente na plaquinha!
          const pos = geom.attributes.position;
          const uvs = geom.attributes.uv;
          for (let k = 0; k < pos.count; k++) {
            uvs.setXY(k, (pos.getX(k) + hw) / pw, (pos.getY(k) + hh) / ph);
          }
          const mesh = new THREE.Mesh(geom, mat);
          mesh.position.set(toX(px), py, toZ(5.536));
          g.add(mesh);
        };
        // 2. Plaquinha superior com uvas roxas e flores rosadas (à direita do aquário: X = 4.62, y = 1.54)
        addTagPlaque(4.62, y + 1.54, 0.13, 0.21, MAT.plaqueGrape);
        // 3. Plaquinha inferior com topo verde escuro e flores claras (X = 4.38, y = 1.40)
        addTagPlaque(4.38, y + 1.40, 0.14, 0.22, MAT.plaqueBlossom);
      }
      // === ARCO DA PASSAGEM SALA -> CORREDOR DOS QUARTOS (0,90 m, igual ao Apto 32!) + PORTA DE CORRER EM VIDRO JATEADO OPACO ===
      {
        // Arco superior na passagem (X = 6.925..7.075, Z = 4.65..5.55 — mesma largura de 0,90 m do Apto 32!)
        const archShape = new THREE.Shape();
        archShape.moveTo(0, 0);
        archShape.absarc(0.45, 0, 0.45, Math.PI, 0, true);
        archShape.lineTo(0.90, 0.72);
        archShape.lineTo(0, 0.72);
        archShape.closePath();
        const archGeo = new THREE.ExtrudeGeometry(archShape, { depth: 0.15, bevelEnabled: false, curveSegments: 24 });
        const archMesh = new THREE.Mesh(archGeo, MAT.wallInt);
        archMesh.rotation.y = -Math.PI / 2;
        archMesh.position.set(toX(7.075), y + CEIL_H - 0.72, toZ(4.65));
        archMesh.castShadow = true;
        archMesh.receiveShadow = true;
        g.add(archMesh);

        // Trilho superior branco aparente instalado na face da sala (X = 6.855..6.925, Z = 3.68..5.54, y = 2.18..2.265)
        addBox(g, 6.855, y + 2.18, 3.68, 0.070, 0.085, 1.86, MAT.whiteMetal, true, true);
        // Folha de vidro temperado jateado opaco (esverdeado leitoso) correndo à frente da parede (X = 6.885, Z = 3.86..4.82 — parcialmente aberta como na foto!)
        addBox(g, 6.885, y + 0.015, 3.86, 0.014, 2.165, 0.96, MAT.frostedDoorGlass, false, false);
        // Puxador tubular vertical em aço inox escovado (em ambos os lados da folha de vidro)
        const hBarIn = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.40, 12), MAT.handrail);
        hBarIn.position.set(toX(6.855), y + 1.06, toZ(4.72));
        g.add(hBarIn);
        const hBarOut = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.40, 12), MAT.handrail);
        hBarOut.position.set(toX(6.915), y + 1.06, toZ(4.72));
        g.add(hBarOut);
        for (const hy of [y + 0.92, y + 1.20]) {
          const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 8), MAT.handrail);
          stud.rotation.z = Math.PI / 2;
          stud.position.set(toX(6.885), hy, toZ(4.72));
          g.add(stud);
        }
      }
      // Quadro de hortênsias ao lado da varanda (face da sala X = 6.895, Z = 2.48..3.42)
      addBox(g, 6.895, y + 1.36, 2.48, 0.03, 0.68, 0.94, MAT.travertine, false, false);
      addBox(g, 6.885, y + 1.42, 2.54, 0.02, 0.56, 0.82, MAT.hydrangeaArt, false, false);

      // 3. VARANDA FECHADA COM VIDRO (X = 7.08..9.12, Z = 0.15..2.22 — fotos 4 e 5!)
      // Piso amadeirado + mesa redonda bege com pé ripado + 4 cadeiras estofadas creme
      addBox(g, 7.08, y + 0.015, 0.16, 2.02, 0.015, 2.04, MAT.floorWood, false, true);
      const vTop = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.50, 0.04, 20), MAT.travertine);
      vTop.position.set(toX(8.12), y + 0.76, toZ(1.15));
      vTop.castShadow = true;
      g.add(vTop);
      const vPed = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.74, 14), MAT.doorHoneyWood);
      vPed.position.set(toX(8.12), y + 0.37, toZ(1.15));
      g.add(vPed);
      for (const [cx, cz] of [[7.52, 1.15], [8.72, 1.15], [8.12, 0.55], [8.12, 1.75]]) {
        addBox(g, cx - 0.21, y + 0.44, cz - 0.21, 0.42, 0.06, 0.42, MAT.cushionLight, true, true);
        addBox(g, cx - 0.21, y + 0.44, cz - 0.21, 0.42, 0.48, 0.06, MAT.cushionLight, true, true);
        addBox(g, cx - 0.18, y, cz - 0.18, 0.04, 0.44, 0.04, MAT.doorHoneyWood, false, false);
        addBox(g, cx + 0.14, y, cz + 0.14, 0.04, 0.44, 0.04, MAT.doorHoneyWood, false, false);
      }
      // Árvore de Natal decorada no canto da entrada da varanda (X = 6.62, Z = 0.62 — fotos 4 e 5!)
      const xmas1 = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.90, 12), MAT.xmasGreen);
      xmas1.position.set(toX(6.62), y + 0.62, toZ(0.62));
      g.add(xmas1);
      const xmas2 = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.80, 12), MAT.xmasGreen);
      xmas2.position.set(toX(6.62), y + 1.18, toZ(0.62));
      g.add(xmas2);
      const xmas3 = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.65, 12), MAT.xmasGreen);
      xmas3.position.set(toX(6.62), y + 1.68, toZ(0.62));
      g.add(xmas3);
      const xmasStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), MAT.xmasRed);
      xmasStar.position.set(toX(6.62), y + 2.05, toZ(0.62));
      g.add(xmasStar);

      // 4. COZINHA DO APTO 102 (X = 0.15..3.95, Z = 3.55..6.55 — fotos 7, 8 e 9!)
      // Piso branco da cozinha
      addBox(g, 0.16, y + 0.015, 3.56, 3.74, 0.015, 2.94, MAT.applianceWhite, false, true);
      // Bancada pia em granito preto + armários brancos inferiores e superiores + micro-ondas (parede Z = 3.55 — foto 8!)
      addBox(g, 1.52, y, 3.56, 2.34, 0.84, 0.56, MAT.applianceWhite, true, true);           // Gabinete inferior branco
      addBox(g, 1.50, y + 0.84, 3.55, 2.38, 0.04, 0.60, MAT.blackGranite, true, true);      // Tampo granito preto
      addBox(g, 1.52, y + 1.56, 3.56, 2.34, 0.72, 0.36, MAT.applianceWhite, true, true);    // Armários aéreos brancos
      addBox(g, 3.05, y + 1.38, 3.58, 0.54, 0.32, 0.34, MAT.applianceWhite, true, true);    // Micro-ondas branco no nicho
      addBox(g, 3.45, y + 1.40, 3.91, 0.12, 0.28, 0.02, MAT.frame, false, false);
      // Geladeira menor branca + cafeteira preta (X = 0.92..1.48, Z = 3.58..4.16 — fotos 7 e 8)
      addBox(g, 0.92, y, 3.58, 0.56, 1.32, 0.56, MAT.applianceWhite, true, true);
      addBox(g, 1.15, y + 1.32, 3.80, 0.18, 0.26, 0.22, MAT.frame, false, false);
      // Geladeira grande duplex branca + armário superior (parede Oeste X = 0.18, Z = 4.95..5.65 — fotos 7 e 9!)
      addBox(g, 0.18, y, 4.95, 0.68, 1.84, 0.68, MAT.applianceWhite, true, true);
      addBox(g, 0.18, y + 1.88, 4.95, 0.62, 0.44, 0.68, MAT.applianceWhite, true, true);
      addBox(g, 0.85, y + 1.15, 4.98, 0.02, 0.36, 0.08, MAT.frame, false, false);           // Puxador preto freezer
      // Fogão inox/preto + bancada de canto preta (X = 0.18..1.35, Z = 5.72..6.45 — foto 9!)
      addBox(g, 0.85, y, 5.82, 0.54, 0.88, 0.62, MAT.alumFrame, true, true);
      addBox(g, 0.88, y + 0.18, 5.80, 0.46, 0.54, 0.03, MAT.frame, false, false);           // Vidro do forno
      addBox(g, 0.18, y, 5.72, 0.65, 0.84, 0.72, MAT.applianceWhite, true, true);
      addBox(g, 0.18, y + 0.84, 5.72, 0.68, 0.04, 0.74, MAT.blackGranite, true, true);
      // Mesa meia-lua encostada na parede Sul da cozinha (Z = 5.545, X = 2.68..3.76) com toalha xadrez verde + 3 cadeiras de madeira!
      {
        const hmX = 3.22;
        const hmZ = 5.545;
        const hmR = 0.54;
        const hmShape = new THREE.Shape();
        hmShape.absarc(toX(hmX), -toZ(hmZ), hmR, 0, Math.PI, false);
        hmShape.closePath();
        const hmGeom = new THREE.ExtrudeGeometry(hmShape, { depth: 0.22, bevelEnabled: false });
        const hmTop = new THREE.Mesh(hmGeom, MAT.checkeredGreen);
        hmTop.rotation.x = -Math.PI / 2;
        hmTop.position.y = y + 0.54;
        hmTop.castShadow = true;
        hmTop.receiveShadow = true;
        g.add(hmTop);
        // Pés de madeira sob a mesa meia-lua
        for (const [lx, lz] of [[hmX - 0.36, hmZ - 0.10], [hmX + 0.36, hmZ - 0.10], [hmX, hmZ - 0.40]]) {
          addBox(g, lx - 0.025, y, lz - 0.025, 0.05, 0.56, 0.05, MAT.doorDarkFrame, true, false);
        }
        // 3 cadeiras de madeira com encosto ripado ao redor da borda curva (Oeste, Norte e Leste)
        const addKitchenChair = (cx, cz, face) => {
          const cw = 0.38;
          const cd = 0.38;
          const x0 = cx - cw / 2;
          const z0 = cz - cd / 2;
          addBox(g, x0, y + 0.44, z0, cw, 0.045, cd, MAT.doorHoneyWood, true, true);
          for (const [ox, oz] of [[0.03, 0.03], [cw - 0.07, 0.03], [0.03, cd - 0.07], [cw - 0.07, cd - 0.07]]) {
            addBox(g, x0 + ox, y, z0 + oz, 0.04, 0.44, 0.04, MAT.doorDarkFrame, false, false);
          }
          if (face === 'E') {
            addBox(g, x0, y + 0.86, z0, 0.045, 0.06, cd, MAT.doorDarkFrame, true, true);
            for (const sz of [0.03, 0.13, 0.23, 0.33]) {
              addBox(g, x0 + 0.01, y + 0.48, z0 + sz, 0.025, 0.38, 0.025, MAT.doorDarkFrame, false, false);
            }
          } else if (face === 'W') {
            addBox(g, x0 + cw - 0.045, y + 0.86, z0, 0.045, 0.06, cd, MAT.doorDarkFrame, true, true);
            for (const sz of [0.03, 0.13, 0.23, 0.33]) {
              addBox(g, x0 + cw - 0.035, y + 0.48, z0 + sz, 0.025, 0.38, 0.025, MAT.doorDarkFrame, false, false);
            }
          } else {
            // face === 'S' (encosto no lado Norte -Z)
            addBox(g, x0, y + 0.86, z0, cw, 0.06, 0.045, MAT.doorDarkFrame, true, true);
            for (const sx of [0.03, 0.13, 0.23, 0.33]) {
              addBox(g, x0 + sx, y + 0.48, z0 + 0.01, 0.025, 0.38, 0.025, MAT.doorDarkFrame, false, false);
            }
          }
        };
        addKitchenChair(2.58, 5.26, 'E');   // Cadeira esquerda (Oeste)
        addKitchenChair(3.22, 4.78, 'S');   // Cadeira frontal (Norte)
        addKitchenChair(3.84, 5.26, 'W');   // Cadeira direita (Leste)

        // Interfone branco na parede Sul da cozinha sobre a mesa meia-lua (como na foto!)
        addBox(g, 3.24, y + 1.32, 5.515, 0.08, 0.20, 0.035, MAT.applianceWhite, false, true);
        // Plafon LED quadrado branco no teto da cozinha
        addBox(g, 2.20, y + CEIL_H - 0.025, 4.40, 0.28, 0.02, 0.28, MAT.spotLedWarm, false, false);
      }
      // Máquina de lavar branca na Área de Serviço (foto 9!)
      addBox(g, 0.22, y, 6.82, 0.62, 0.92, 0.62, MAT.applianceWhite, true, true);
      addBox(g, 0.26, y + 0.92, 6.86, 0.54, 0.02, 0.48, MAT.glassClear, false, false);
    }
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

  let fishTime = 0;
  function update(dt) {
    if (!layerVisible[4] || animatedFish.length === 0) return;
    fishTime += dt;
    for (const f of animatedFish) {
      const ang = fishTime * f.speed + f.phase;
      const offsetX = Math.sin(ang) * f.ampX;
      const velX = Math.cos(ang);
      f.group.position.x = toX(f.baseX + offsetX);
      f.group.position.y = f.baseY + Math.sin(ang * 2.3) * 0.018;
      f.group.rotation.y = velX >= 0 ? 0 : Math.PI;
      f.tail.rotation.y = Math.sin(fishTime * 9.5 + f.phase) * 0.35;
    }
  }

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
        // Curva em leque (4 degraus: de 6/16 até 10/16 do pé-direito girando ao redor de (0, 1.13))
        const ang = Math.atan2(1.13 - mz, mx); // 0 (+X) -> PI (-X)
        const turnU = Math.max(0, Math.min(1, ang / Math.PI));
        surfY = base + (0.375 + turnU * 0.25) * FLOOR_H;
      } else if (mx >= 0.0) {
        // 1º Lance (lado +X): sobe 6 degraus (0 -> 6/16) indo para Norte (Z: 2.42 -> 1.13)
        const u = Math.max(0, Math.min(1, (2.42 - mz) / (2.42 - 1.13)));
        surfY = base + u * 0.375 * FLOOR_H;
      } else {
        // 2º Lance (lado -X): sobe 6 degraus (10/16 -> 16/16) indo para Sul (Z: 1.13 -> 2.42)
        const u = Math.max(0, Math.min(1, (mz - 1.13) / (2.42 - 1.13)));
        surfY = base + (0.625 + u * 0.375) * FLOOR_H;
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
    update,
  };
}
