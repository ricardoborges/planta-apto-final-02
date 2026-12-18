import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  PLAN_META,
  ROOMS,
  WALLS,
  PILLARS,
  DOORS,
  WINDOWS,
  CLOSETS,
} from './plan-data.js?v=2';
import { createApartmentCat, createSofaSchedule } from './cat3d.js?v=7';
import { buildSurroundings3D } from './surroundings3d.js?v=13';
import { buildFullBuilding3D, BUILDING_FLOORS, FLOOR_H } from './building3d.js?v=39';

const CEILING_H = 2.65;
const DOOR_H = 2.10;
const EYE_HEIGHT_OFFSET = -0.23; // calibração visual: 1,55 m exibido = 1,32 m real na câmera 3D
let eyeHeight = 1.55;
const getWalkCameraY = () => Math.max(0.35, eyeHeight + EYE_HEIGHT_OFFSET);
const ORBIT_FOV = 46;
let walkHFov = 100;
const CX = PLAN_META.totalWidth / 2;
const CZ = PLAN_META.totalDepth / 2;

const toX = (x) => x - CX;
const toZ = (y) => y - CZ;

// === SETUP RENDERER, SCENE, ENVIRONMENT & CAMERA ===
const canvas = document.getElementById('canvas-3d');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.90;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#dfe8ef');
scene.fog = new THREE.Fog('#dfe8ef', 150, 560);

// Ambiente de reflexos realistas (PMREM RoomEnvironment — intensidade contida para não estourar o branco)
const pmremGenerator = new THREE.PMREMGenerator(renderer);
const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
scene.environment = envRT.texture;
scene.environmentIntensity = 0.28;

const DEFAULT_ORBIT_POS = [0, 18.0, 2.4];
const DEFAULT_ORBIT_TARGET = [0, 0.4, -0.6];

const camera = new THREE.PerspectiveCamera(ORBIT_FOV, 1, 0.05, 720);
camera.position.set(...DEFAULT_ORBIT_POS);

function applyWalkFov() {
  if (navMode === 'walk') {
    const vFov = 2 * Math.atan(Math.tan((walkHFov * Math.PI) / 360) / camera.aspect) * (180 / Math.PI);
    camera.fov = Math.min(110, Math.max(35, vFov));
  } else {
    camera.fov = ORBIT_FOV;
  }
  camera.updateProjectionMatrix();
}

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.maxPolarAngle = Math.PI / 2 - 0.04;
controls.minDistance = 0.55;
controls.maxDistance = 260;
controls.target.set(...DEFAULT_ORBIT_TARGET);

// === TEXTURAS PBR PROCEDURAIS (ALBEDO + BUMP) ===
function makeWoodTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d4bc99';
  ctx.fillRect(0, 0, 512, 512);
  const planks = 8;
  const pw = 512 / planks;
  for (let i = 0; i < planks; i++) {
    const shade = ((i * 37) % 15) - 7;
    ctx.fillStyle = `rgb(${212 + shade}, ${188 + shade}, ${153 + shade})`;
    ctx.fillRect(i * pw, 0, pw - 2, 512);
    ctx.strokeStyle = 'rgba(115, 85, 52, 0.16)';
    ctx.lineWidth = 1;
    for (let g = 0; g < 24; g++) {
      const gx = i * pw + ((g * 29 + i * 13) % pw);
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.bezierCurveTo(gx + 3, 170, gx - 3, 340, gx + 1, 512);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(95, 70, 45, 0.28)';
    ctx.fillRect(i * pw + pw - 2, 0, 2, 512);
    const joint = ((i * 173) % 420) + 40;
    ctx.fillRect(i * pw, joint, pw, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(0.6, 0.6);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTileTexture(base = '#f4f2ec', grout = '#d4cfc5', tiles = 2, repeat = 1.1) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = grout;
  ctx.fillRect(0, 0, 512, 512);
  const step = 512 / tiles;
  for (let i = 0; i < tiles; i++) {
    for (let j = 0; j < tiles; j++) {
      ctx.fillStyle = base;
      ctx.fillRect(i * step + 3, j * step + 3, step - 6, step - 6);
      // Leve variação marmorizada sutil no porcelanato
      const grad = ctx.createLinearGradient(i * step, j * step, (i + 1) * step, (j + 1) * step);
      grad.addColorStop(0, 'rgba(255,255,255,0.12)');
      grad.addColorStop(0.5, 'rgba(180,175,165,0.04)');
      grad.addColorStop(1, 'rgba(255,255,255,0.08)');
      ctx.fillStyle = grad;
      ctx.fillRect(i * step + 3, j * step + 3, step - 6, step - 6);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFabricTexture(base = '#c4b39e', line = '#b3a18b') {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = line;
  ctx.lineWidth = 1;
  for (let i = 0; i < 128; i += 4) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 128);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(128, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePaintingTexture(style = 'coastal') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 176;
  const ctx = c.getContext('2d');
  if (style === 'coastal') {
    const sky = ctx.createLinearGradient(0, 0, 0, 100);
    sky.addColorStop(0, '#5ea1d6');
    sky.addColorStop(1, '#cde6f5');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 256, 100);
    ctx.fillStyle = '#256b9c';
    ctx.fillRect(0, 100, 256, 76);
    // Prédios/casario colorido ao fundo
    ctx.fillStyle = '#d99a4e';
    ctx.fillRect(160, 48, 36, 54);
    ctx.fillStyle = '#c46347';
    ctx.fillRect(198, 60, 32, 42);
    // Barquinho
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(72, 118);
    ctx.lineTo(132, 118);
    ctx.lineTo(120, 134);
    ctx.lineTo(84, 134);
    ctx.closePath();
    ctx.fill();
    // Palmeira
    ctx.strokeStyle = '#4a3520';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(150, 104);
    ctx.quadraticCurveTo(142, 68, 128, 42);
    ctx.stroke();
    ctx.fillStyle = '#2d7a47';
    ctx.beginPath();
    ctx.arc(128, 40, 20, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Quadro botânico vertical (aparador)
    ctx.fillStyle = '#f4efe6';
    ctx.fillRect(0, 0, 256, 176);
    ctx.fillStyle = '#3f6a4d';
    ctx.beginPath();
    ctx.ellipse(128, 90, 42, 62, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6c9374';
    ctx.beginPath();
    ctx.ellipse(105, 80, 26, 48, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTVTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 144;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 256, 144);
  g.addColorStop(0, '#1e3a5f');
  g.addColorStop(0.55, '#2b6b84');
  g.addColorStop(1, '#5ca4a9');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 144);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.arc(195, 42, 34, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRibbedWoodTileTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#b99c72';
  ctx.fillRect(0, 0, 512, 512);
  // Linhas finas horizontais simulando cerâmica ripada amadeirada da varanda
  for (let y = 0; y < 512; y += 8) {
    const shade = ((y * 13) % 18) - 9;
    ctx.fillStyle = `rgb(${184 + shade}, ${155 + shade}, ${113 + shade})`;
    ctx.fillRect(0, y, 512, 6);
    ctx.fillStyle = 'rgba(92, 68, 40, 0.28)';
    ctx.fillRect(0, y + 6, 512, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.2, 1.2);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeKitchenWallTileTexture(repX = 2, repY = 2) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  // Rejunte cinza bem claro
  ctx.fillStyle = '#cdd3d8';
  ctx.fillRect(0, 0, 256, 256);
  // Grade de pastilhas retangulares horizontais (4 colunas × 8 linhas por placa de ~0.40 m)
  const cols = 4;
  const rows = 8;
  const cw = 256 / cols;
  const ch = 256 / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const shade = ((r * 7 + col * 11) % 5) - 2;
      ctx.fillStyle = `rgb(${244 + shade}, ${246 + shade}, ${247 + shade})`;
      ctx.fillRect(col * cw + 2, r * ch + 2, cw - 4, ch - 4);
      // Brilho sutil superior para simular esmalte cerâmico
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(col * cw + 2, r * ch + 2, cw - 4, 3);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repX, repY);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeKitchenBorderTexture(repX = 4) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#eef1f4';
  ctx.fillRect(0, 0, 256, 64);
  // Filetes finos topo e base
  ctx.fillStyle = '#b4bec8';
  ctx.fillRect(0, 0, 256, 4);
  ctx.fillRect(0, 60, 256, 4);
  // Faixa dupla cinza-azulada central (listelo real das fotos)
  ctx.fillStyle = '#9aa6b2';
  ctx.fillRect(0, 22, 256, 3);
  ctx.fillRect(0, 39, 256, 3);
  ctx.fillStyle = '#dde3e8';
  ctx.fillRect(0, 25, 256, 14);
  // Quadradinhos concêntricos geométricos espaçados
  for (const cx of [48, 176]) {
    ctx.strokeStyle = '#4e5b68';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx - 11, 21, 22, 22);
    ctx.fillStyle = '#5c6b78';
    ctx.fillRect(cx - 5, 27, 10, 10);
  }
  // Pequenos traços intermediários
  ctx.fillStyle = '#6d7b88';
  ctx.fillRect(108, 30, 16, 4);
  ctx.fillRect(232, 30, 16, 4);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repX, 1);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeKitchenWoodTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  // MDF carvalho/freijó claro acinzentado com veios verticais (como nas fotos da pia e aéreos)
  ctx.fillStyle = '#cfc5b4';
  ctx.fillRect(0, 0, 256, 512);
  for (let x = 0; x < 256; x += 3) {
    const shade = ((x * 19) % 18) - 9;
    ctx.fillStyle = `rgba(${186 + shade}, ${174 + shade}, ${156 + shade}, 0.45)`;
    ctx.fillRect(x, 0, 2, 512);
  }
  ctx.strokeStyle = 'rgba(128, 114, 96, 0.24)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 48; i++) {
    const gx = (i * 23) % 256;
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.bezierCurveTo(gx + 3, 160, gx - 3, 340, gx + 1, 512);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFridgeMemoTexture() {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 220;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#181c22';
  ctx.fillRect(0, 0, 160, 220);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 152, 212);
  ctx.fillStyle = '#93c5fd';
  ctx.fillRect(48, 22, 64, 4);
  ctx.fillStyle = 'rgba(203, 213, 225, 0.72)';
  for (let i = 0; i < 7; i++) {
    ctx.fillRect(20, 44 + i * 18, 95 + ((i * 29) % 30), 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCalendarTexture() {
  const c = document.createElement('canvas');
  c.width = 180;
  c.height = 140;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 180, 140);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 180, 16);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.5;
  for (let col = 1; col < 7; col++) {
    ctx.beginPath();
    ctx.moveTo((180 / 7) * col, 16);
    ctx.lineTo((180 / 7) * col, 140);
    ctx.stroke();
  }
  for (let row = 1; row < 4; row++) {
    ctx.beginPath();
    ctx.moveTo(0, 16 + ((124 / 4) * row));
    ctx.lineTo(180, 16 + ((124 / 4) * row));
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSpaceRugTexture() {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#183f78';
  ctx.fillRect(0, 0, 384, 256);
  // Estrelinhas amarelas e bolinhas
  for (const [sx, sy, r, col] of [
    [36, 40, 6, '#facc15'], [115, 28, 4, '#fde047'], [220, 42, 7, '#facc15'], [325, 36, 5, '#38bdf8'],
    [60, 195, 7, '#facc15'], [180, 215, 5, '#fb923c'], [295, 198, 6, '#facc15'], [350, 140, 4, '#fde047'],
    [152, 118, 18, '#38bdf8'], [312, 108, 16, '#4ade80'], [48, 120, 14, '#a78bfa'],
  ]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Dois foguetes estilizados (laranja/vermelho/amarelo como nas fotos)
  for (const [rx, ry, ang] of [[105, 138, -0.45], [255, 128, 0.35]]) {
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(ang);
    // Chama
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-12, 26);
    ctx.lineTo(0, 46);
    ctx.lineTo(12, 26);
    ctx.closePath();
    ctx.fill();
    // Aletas
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(-14, 10);
    ctx.lineTo(-26, 30);
    ctx.lineTo(-10, 26);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(14, 10);
    ctx.lineTo(26, 30);
    ctx.lineTo(10, 26);
    ctx.closePath();
    ctx.fill();
    // Corpo do foguete
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    // Janelinha azul
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(0, -6, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeAcFrontTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e6e4de';
  ctx.fillRect(0, 0, 256, 160);
  ctx.strokeStyle = '#c4c0b8';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 152);
  // Grade esquerda de entrada de ar (aletas horizontais)
  ctx.fillStyle = '#2e3338';
  ctx.fillRect(18, 22, 146, 116);
  ctx.fillStyle = '#d8d5ce';
  for (let y = 26; y < 136; y += 8) {
    ctx.fillRect(20, y, 142, 4);
  }
  // Saída superior direita + painel de botões
  ctx.fillStyle = '#3a4046';
  ctx.fillRect(178, 22, 58, 46);
  ctx.fillStyle = '#cfccc4';
  for (let x = 184; x < 232; x += 10) {
    ctx.fillRect(x, 24, 4, 42);
  }
  // Botões giratórios
  ctx.fillStyle = '#8b929a';
  ctx.beginPath();
  ctx.arc(198, 98, 10, 0, Math.PI * 2);
  ctx.arc(222, 98, 10, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMarshallFrontTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#141517';
  ctx.fillRect(0, 0, 256, 256);
  // Painel superior dourado
  ctx.fillStyle = '#c29b52';
  ctx.fillRect(14, 14, 228, 36);
  ctx.fillStyle = '#18181b';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(38 + i * 34, 32, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Tela do alto-falante com textura fina + friso branco e logo estilizado
  ctx.fillStyle = '#1d1f24';
  ctx.fillRect(16, 62, 224, 178);
  ctx.strokeStyle = '#d4d4d8';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 64, 220, 174);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'italic bold 28px serif';
  ctx.textAlign = 'center';
  ctx.fillText('Marshall', 128, 152);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeKidsCurtainTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ebe6dc';
  ctx.fillRect(0, 0, 256, 256);
  // Estampa infantil com carrinhos, trenzinhos, barquinhos e foguetinhos (como nas fotos 1 e 2)
  const palette = ['#4b7fa3', '#d9843b', '#6d8a78', '#c95c48', '#566475'];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const cx = 32 + col * 64 + (row % 2 ? 12 : -8);
      const cy = 32 + row * 64;
      const color = palette[(row * 4 + col) % palette.length];
      ctx.fillStyle = color;
      if ((row + col) % 3 === 0) {
        // Carrinho/ônibus estilizado
        ctx.fillRect(cx - 16, cy - 8, 32, 16);
        ctx.fillStyle = '#2d3748';
        ctx.beginPath();
        ctx.arc(cx - 9, cy + 9, 4, 0, Math.PI * 2);
        ctx.arc(cx + 9, cy + 9, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if ((row + col) % 3 === 1) {
        // Barquinho
        ctx.beginPath();
        ctx.moveTo(cx - 16, cy + 4);
        ctx.lineTo(cx + 16, cy + 4);
        ctx.lineTo(cx + 10, cy + 12);
        ctx.lineTo(cx - 10, cy + 12);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx, cy - 12);
        ctx.lineTo(cx + 12, cy + 2);
        ctx.lineTo(cx, cy + 2);
        ctx.closePath();
        ctx.fill();
      } else {
        // Foguetinho / balão
        ctx.beginPath();
        ctx.ellipse(cx, cy, 8, 14, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.6, 2.2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeKidsBedTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e7e5de';
  ctx.fillRect(0, 0, 256, 256);
  // Estampa espacial suave (astronautas, planetas, foguetinhos)
  for (let i = 0; i < 18; i++) {
    const x = ((i * 53 + 21) % 220) + 18;
    const y = ((i * 71 + 17) % 220) + 18;
    if (i % 3 === 0) {
      // Planeta com anel
      ctx.fillStyle = i % 2 === 0 ? '#8fa49a' : '#c99768';
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y, 17, 5, -0.35, 0, Math.PI * 2);
      ctx.stroke();
    } else if (i % 3 === 1) {
      // Foguete
      ctx.fillStyle = '#5e7d9a';
      ctx.beginPath();
      ctx.ellipse(x, y, 6, 12, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d97745';
      ctx.fillRect(x - 3, y + 7, 6, 6);
    } else {
      // Astronauta/estrela
      ctx.fillStyle = '#6b7280';
      ctx.beginPath();
      ctx.arc(x, y - 4, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9ca3af';
      ctx.fillRect(x - 6, y + 2, 12, 10);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 3.2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeKidsHopscotchRugTexture() {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#183768';
  ctx.fillRect(0, 0, 384, 256);
  // Grande foguete branco central de amarelinha (1, 2, 3, 4...)
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(46, 100);
  ctx.lineTo(14, 128);
  ctx.lineTo(46, 156);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e5e7eb';
  ctx.beginPath();
  ctx.moveTo(52, 84);
  ctx.lineTo(240, 84);
  ctx.lineTo(290, 128);
  ctx.lineTo(240, 172);
  ctx.lineTo(52, 172);
  ctx.closePath();
  ctx.fill();
  // Faixas vermelhas do nariz e divisórias de números
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(216, 84, 14, 88);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  for (const lx of [104, 158, 212]) {
    ctx.beginPath();
    ctx.moveTo(lx, 84);
    ctx.lineTo(lx, 172);
    ctx.stroke();
  }
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('1', 72, 134);
  ctx.fillText('2', 124, 118);
  ctx.fillText('3', 124, 154);
  ctx.fillText('4', 178, 134);
  // Planetas e foguetinho lateral
  ctx.fillStyle = '#a78bfa';
  ctx.beginPath();
  ctx.arc(98, 212, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e9d5ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(98, 212, 30, 8, -0.3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(204, 216, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.ellipse(322, 188, 16, 28, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(320, 48, 22, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCloudLampTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#adb4bc';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
  for (const [cx, cy] of [[38, 44], [108, 76], [176, 40], [230, 78]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.arc(cx + 12, cy + 2, 11, 0, Math.PI * 2);
    ctx.arc(cx - 12, cy + 3, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeClosetGrooveTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f3f3f1';
  ctx.fillRect(0, 0, 256, 512);
  // Frisos horizontais sutis característicos das portas do guarda-roupa branco
  ctx.fillStyle = '#d4d8dc';
  for (let y = 85; y < 512; y += 85) {
    ctx.fillRect(0, y, 256, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const MAT = {
  wall: new THREE.MeshStandardMaterial({ color: '#c7d8d6', roughness: 0.94, metalness: 0.0, envMapIntensity: 0.22 }),
  wallLow: new THREE.MeshStandardMaterial({ color: '#c2d2d0', roughness: 0.94, envMapIntensity: 0.22 }),
  varandaWoodTile: new THREE.MeshStandardMaterial({ map: makeRibbedWoodTileTexture(), roughness: 0.42, metalness: 0.04, envMapIntensity: 0.45 }),
  benchCushion: new THREE.MeshStandardMaterial({ map: makeFabricTexture('#7c5a46', '#674938'), roughness: 0.92 }),
  chairMesh: new THREE.MeshStandardMaterial({ color: '#d5d4d2', roughness: 0.85 }),
  bronzeMetal: new THREE.MeshStandardMaterial({ color: '#46372d', roughness: 0.35, metalness: 0.6 }),
  grass: new THREE.MeshStandardMaterial({ color: '#4c7344', roughness: 0.95 }),
  sidewalk: new THREE.MeshStandardMaterial({ color: '#b8b8b4', roughness: 0.9 }),
  treeTrunk: new THREE.MeshStandardMaterial({ color: '#5c4634', roughness: 0.95 }),
  wallTopCap: new THREE.MeshStandardMaterial({ color: '#333b45', roughness: 0.7 }),
  molding: new THREE.MeshStandardMaterial({ color: '#eeede9', roughness: 0.88, envMapIntensity: 0.2 }),
  baseboard: new THREE.MeshStandardMaterial({ color: '#dedad2', roughness: 0.55, envMapIntensity: 0.3 }),
  woodFloor: new THREE.MeshStandardMaterial({ map: makeWoodTexture(), roughness: 0.58, metalness: 0.04, envMapIntensity: 0.35 }),
  porcelainFloor: new THREE.MeshStandardMaterial({
    map: makeTileTexture('#e7e5df', '#bab6ad', 2, 1.1),
    roughness: 0.26,
    metalness: 0.06,
    envMapIntensity: 0.45,
  }),
  tileFloor: new THREE.MeshStandardMaterial({
    map: makeTileTexture('#e4eaee', '#bdc8d1', 4, 0.9),
    roughness: 0.32,
    metalness: 0.04,
    envMapIntensity: 0.35,
  }),
  kitchenFloor: new THREE.MeshStandardMaterial({
    map: makeTileTexture('#f2f3f1', '#cfd4d8', 2, 1.15),
    roughness: 0.22,
    metalness: 0.04,
    envMapIntensity: 0.45,
  }),
  kitchenWood: new THREE.MeshStandardMaterial({
    map: makeKitchenWoodTexture(),
    roughness: 0.52,
    metalness: 0.04,
    envMapIntensity: 0.35,
  }),
  kitchenCabinetOak: new THREE.MeshStandardMaterial({
    color: '#c2a682',
    roughness: 0.56,
    metalness: 0.04,
    envMapIntensity: 0.3,
  }),
  darkInox: new THREE.MeshStandardMaterial({
    color: '#5a5f66',
    roughness: 0.26,
    metalness: 0.72,
    envMapIntensity: 0.95,
  }),
  brushedInox: new THREE.MeshStandardMaterial({
    color: '#bcc3cb',
    roughness: 0.28,
    metalness: 0.80,
    envMapIntensity: 0.95,
  }),
  ovenGlass: new THREE.MeshStandardMaterial({
    color: '#1b2028',
    roughness: 0.12,
    metalness: 0.45,
    envMapIntensity: 1.2,
  }),
  matteBlack: new THREE.MeshStandardMaterial({
    color: '#1f2328',
    roughness: 0.55,
    metalness: 0.12,
  }),
  limeAccent: new THREE.MeshStandardMaterial({
    color: '#95d624',
    roughness: 0.35,
    metalness: 0.05,
  }),
  sisal: new THREE.MeshStandardMaterial({
    map: makeFabricTexture('#c2a57c', '#a88c62'),
    roughness: 0.95,
  }),
  fridgeMemo: new THREE.MeshStandardMaterial({
    map: makeFridgeMemoTexture(),
    roughness: 0.4,
  }),
  fridgeCalendar: new THREE.MeshStandardMaterial({
    map: makeCalendarTexture(),
    roughness: 0.6,
  }),
  kitchenTileArch: new THREE.MeshStandardMaterial({
    map: makeKitchenWallTileTexture(2.38, 2.38),
    roughness: 0.20,
    metalness: 0.04,
    envMapIntensity: 0.55,
  }),
  officeWall: new THREE.MeshStandardMaterial({
    color: '#e8e2da',
    roughness: 0.93,
    metalness: 0.0,
    envMapIntensity: 0.22,
  }),
  officeFloor: new THREE.MeshStandardMaterial({
    map: makeTileTexture('#e3dcd0', '#bfb7aa', 2, 1.15),
    roughness: 0.28,
    metalness: 0.05,
    envMapIntensity: 0.42,
  }),
  officeCurtain: new THREE.MeshStandardMaterial({
    color: '#9f7d6c',
    roughness: 0.84,
    side: THREE.DoubleSide,
  }),
  sofaThrow: new THREE.MeshStandardMaterial({
    map: makeFabricTexture('#c88d71', '#b77d62'),
    roughness: 0.92,
  }),
  pillowBlue: new THREE.MeshStandardMaterial({ color: '#2b5d8c', roughness: 0.88 }),
  pillowFloral: new THREE.MeshStandardMaterial({ color: '#e6edf3', roughness: 0.88 }),
  spaceRug: new THREE.MeshStandardMaterial({ map: makeSpaceRugTexture(), roughness: 0.94 }),
  acFront: new THREE.MeshStandardMaterial({ map: makeAcFrontTexture(), roughness: 0.52 }),
  marshallFront: new THREE.MeshStandardMaterial({ map: makeMarshallFrontTexture(), roughness: 0.65 }),
  sunburstGuitar: new THREE.MeshStandardMaterial({ color: '#8a451c', roughness: 0.25, metalness: 0.12 }),
  kidsCurtain: new THREE.MeshStandardMaterial({
    map: makeKidsCurtainTexture(),
    roughness: 0.88,
    side: THREE.DoubleSide,
  }),
  kidsBed: new THREE.MeshStandardMaterial({
    map: makeKidsBedTexture(),
    roughness: 0.86,
  }),
  kidsRug: new THREE.MeshStandardMaterial({
    map: makeKidsHopscotchRugTexture(),
    roughness: 0.94,
  }),
  cloudShade: new THREE.MeshStandardMaterial({
    map: makeCloudLampTexture(),
    roughness: 0.82,
    side: THREE.DoubleSide,
  }),
  kidsClosetDoor: new THREE.MeshStandardMaterial({
    map: makeClosetGrooveTexture(),
    roughness: 0.48,
    metalness: 0.04,
  }),
  toyYellow: new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.35, metalness: 0.08 }),
  drumRed: new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.32, metalness: 0.25 }),
  cymbalGold: new THREE.MeshStandardMaterial({ color: '#d4af37', roughness: 0.22, metalness: 0.85 }),
  pilatesBlue: new THREE.MeshStandardMaterial({ color: '#1b3556', roughness: 0.38, metalness: 0.08 }),
  plushPink: new THREE.MeshStandardMaterial({ color: '#d9778b', roughness: 0.92 }),
  balconyFloor: new THREE.MeshStandardMaterial({
    map: makeTileTexture('#dbd5c8', '#b8b1a3', 3, 0.9),
    roughness: 0.78,
  }),
  planterSoil: new THREE.MeshStandardMaterial({ color: '#5c4938', roughness: 1 }),
  foliage: new THREE.MeshStandardMaterial({ color: '#47784c', roughness: 0.82 }),
  glass: new THREE.MeshPhysicalMaterial({
    color: '#cceeff',
    transparent: true,
    opacity: 0.26,
    roughness: 0.06,
    metalness: 0.1,
    envMapIntensity: 1.3,
  }),
  glassBlock: new THREE.MeshPhysicalMaterial({
    color: '#c9e6e4',
    transparent: true,
    opacity: 0.68,
    roughness: 0.16,
    metalness: 0.05,
    envMapIntensity: 1.2,
  }),
  mirror: new THREE.MeshStandardMaterial({
    color: '#e8f0f5',
    roughness: 0.05,
    metalness: 0.92,
    envMapIntensity: 1.4,
  }),
  graniteBlack: new THREE.MeshStandardMaterial({ color: '#1b1f24', roughness: 0.16, metalness: 0.18, envMapIntensity: 1.1 }),
  graniteBeige: new THREE.MeshStandardMaterial({ color: '#b7a690', roughness: 0.25, metalness: 0.08 }),
  frame: new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.42, metalness: 0.45 }),
  doorWood: new THREE.MeshStandardMaterial({ color: '#8a5432', roughness: 0.48, metalness: 0.05 }),
  doorFrame: new THREE.MeshStandardMaterial({ color: '#754629', roughness: 0.52 }),
  chrome: new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.15, metalness: 0.92 }),
  closetWood: new THREE.MeshStandardMaterial({ color: '#eeeae2', roughness: 0.62 }),
  counter: new THREE.MeshStandardMaterial({ color: '#d8dce0', roughness: 0.28, metalness: 0.1 }),
  porcelain: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.18, metalness: 0.05 }),
  metal: new THREE.MeshStandardMaterial({ color: '#cfd6de', roughness: 0.22, metalness: 0.78 }),
  sofa: new THREE.MeshStandardMaterial({ map: makeFabricTexture('#c7b6a1', '#b7a58e'), roughness: 0.92 }),
  pillowLight: new THREE.MeshStandardMaterial({ color: '#f3eee6', roughness: 0.9 }),
  pillowRed: new THREE.MeshStandardMaterial({ color: '#a84a44', roughness: 0.88 }),
  curtain: new THREE.MeshStandardMaterial({ color: '#dfd6c8', roughness: 0.94, side: THREE.DoubleSide }),
  rug: new THREE.MeshStandardMaterial({ map: makeFabricTexture('#d9cebd', '#cbc0ae'), roughness: 0.96 }),
  darkWood: new THREE.MeshStandardMaterial({ color: '#6b4e36', roughness: 0.55 }),
  whiteWood: new THREE.MeshStandardMaterial({ color: '#f7f7f5', roughness: 0.5 }),
  bedFrame: new THREE.MeshStandardMaterial({ color: '#d6cfc4', roughness: 0.78 }),
  duvet: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.85 }),
  accentPillow: new THREE.MeshStandardMaterial({ color: '#356675', roughness: 0.85 }),
  ceiling: new THREE.MeshStandardMaterial({ color: '#edede9', emissive: '#383836', emissiveIntensity: 0.22, roughness: 0.95, envMapIntensity: 0.15 }),
  ledLight: new THREE.MeshBasicMaterial({ color: '#fffef8' }),
  paintingMain: new THREE.MeshStandardMaterial({ map: makePaintingTexture('coastal'), roughness: 0.65 }),
  paintingBotanic: new THREE.MeshStandardMaterial({ map: makePaintingTexture('botanic'), roughness: 0.65 }),
  tvScreen: new THREE.MeshStandardMaterial({ map: makeTVTexture(), emissive: '#224455', emissiveIntensity: 0.55, roughness: 0.15 }),
};

// === GRUPOS DE CAMADAS ===
const groups = {
  structure: new THREE.Group(),
  doors: new THREE.Group(),
  closets: new THREE.Group(),
  fixtures: new THREE.Group(),
  furniture: new THREE.Group(),
  ceiling: new THREE.Group(),
  cat: new THREE.Group(),
};
Object.values(groups).forEach((g) => scene.add(g));
groups.ceiling.visible = false;

// === BASE / ENTORNO URBANO REAL (RUA MONSENHOR GASPAR SADOC, 525 / RUA PROF. LOURIVAL PIMENTA BASTOS, 433) ===
const surroundings = buildSurroundings3D({ scene, toX, toZ });

// === PRÉDIO COMPLETO EM COLINA (7 ANDARES + COBERTURA, FILTRÁVEL POR CAMADA) ===
const fullBuilding = buildFullBuilding3D({ toX, toZ, ROOMS, WALLS, WINDOWS });
scene.add(fullBuilding.root);

// Laje de base do apartamento (térreo elevado ~45 cm sobre o terreno)
const slab = new THREE.Mesh(
  new THREE.BoxGeometry(PLAN_META.totalWidth + 0.3, 0.54, PLAN_META.totalDepth + 0.3),
  new THREE.MeshStandardMaterial({ color: '#c4ccd4', roughness: 0.9 })
);
slab.position.set(0, -0.27, 0);
slab.receiveShadow = true;
groups.structure.add(slab);

// === HELPER DE CAIXAS ===
function addBox(parent, x, yBottom, z, w, h, d, material, cast = true, receive = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(toX(x + w / 2), yBottom + h / 2, toZ(z + d / 2));
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  parent.add(mesh);
  return mesh;
}

// === 1. PISOS E TETO DOS AMBIENTES ===
const floorMatMap = {
  wood: MAT.woodFloor,
  porcelain: MAT.porcelainFloor,
  tile: MAT.tileFloor,
  balcony: MAT.balconyFloor,
  planter: MAT.planterSoil,
};

for (const room of ROOMS) {
  const shape = new THREE.Shape();
  room.points.forEach(([px, py], idx) => {
    const sx = toX(px);
    const sy = -toZ(py);
    if (idx === 0) shape.moveTo(sx, sy);
    else shape.lineTo(sx, sy);
  });
  shape.closePath();

  const geo = new THREE.ShapeGeometry(shape);
  const floorMat =
    room.id === 'cozinha'
      ? MAT.kitchenFloor
      : room.id === 'quarto-2' || room.id === 'quarto-3'
        ? MAT.officeFloor
        : floorMatMap[room.floor] || MAT.woodFloor;
  const mesh = new THREE.Mesh(geo, floorMat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = room.floor === 'planter' ? 0.35 : 0.005;
  mesh.receiveShadow = true;
  groups.structure.add(mesh);
}

// Soleiras de granito (passagem da cozinha, porta da área de serviço e porta da varanda, como nas fotos!)
addBox(groups.structure, 3.96, 0.006, 4.75, 0.18, 0.008, 0.80, MAT.graniteBeige, false, true);
addBox(groups.structure, 1.75, 0.006, 6.49, 0.70, 0.008, 0.17, MAT.graniteBeige, false, true);
addBox(groups.structure, 6.92, 0.006, 0.15, 0.16, 0.008, 2.10, MAT.graniteBeige, false, true);

// Laje de teto contínua sobre todo o apartamento
addBox(groups.ceiling, 1.35, CEILING_H, 0.00, 7.675, 0.12, 2.40, MAT.ceiling, false, true);
addBox(groups.ceiling, 0.00, CEILING_H, 2.25, 13.425, 0.12, 6.55, MAT.ceiling, false, true);

// Plafons LED no teto (Escritório usa ventilador com LED; Quarto Criança usa pendente de nuvens!)
for (const [lx, lz] of [[3.5, 1.8], [5.4, 3.8], [2.4, 4.5], [1.35, 5.95], [11.2, 4.0]]) {
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.015, 24), MAT.whiteWood);
  rim.position.set(toX(lx), CEILING_H - 0.006, toZ(lz));
  groups.ceiling.add(rim);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 24), MAT.ledLight);
  disc.position.set(toX(lx), CEILING_H - 0.012, toZ(lz));
  groups.ceiling.add(disc);
}
// Plafon LED quadrado da Varanda (como nas fotos)
addBox(groups.ceiling, 7.70, CEILING_H - 0.02, 1.05, 0.26, 0.02, 0.26, MAT.ledLight, false, false);

// Luminária pendente infantil com cúpula dupla de nuvens no Quarto da Criança (Quarto 3)
{
  const px = toX(6.35);
  const pz = toZ(7.18);
  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 16), MAT.porcelain);
  canopy.position.set(px, CEILING_H - 0.015, pz);
  groups.ceiling.add(canopy);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.34, 8), MAT.porcelain);
  cord.position.set(px, CEILING_H - 0.18, pz);
  groups.ceiling.add(cord);
  const outerShade = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.16, 28, 1, true), MAT.cloudShade);
  outerShade.position.set(px, CEILING_H - 0.36, pz);
  groups.ceiling.add(outerShade);
  const innerShade = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.20, 24), MAT.ledLight);
  innerShade.position.set(px, CEILING_H - 0.39, pz);
  groups.ceiling.add(innerShade);
}

// Ventilador de teto branco moderno (3 pás + globo LED) no Escritório (Quarto 2)
const officeFanGroup = new THREE.Group();
officeFanGroup.position.set(toX(9.72), CEILING_H, toZ(7.18));
{
  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.05, 16), MAT.porcelain);
  canopy.position.y = -0.025;
  officeFanGroup.add(canopy);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 10), MAT.porcelain);
  rod.position.y = -0.14;
  officeFanGroup.add(rod);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.11, 0.08, 20), MAT.porcelain);
  hub.position.y = -0.27;
  officeFanGroup.add(hub);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), MAT.ledLight);
  globe.position.y = -0.29;
  officeFanGroup.add(globe);
  const bladesPivot = new THREE.Group();
  bladesPivot.name = 'blades';
  bladesPivot.position.y = -0.27;
  for (let i = 0; i < 3; i++) {
    const holder = new THREE.Group();
    holder.rotation.y = (i * Math.PI * 2) / 3 + 0.4;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.014, 0.13), MAT.porcelain);
    blade.position.set(0.28, 0, 0);
    blade.rotation.x = 0.12;
    blade.castShadow = true;
    holder.add(blade);
    bladesPivot.add(holder);
  }
  officeFanGroup.add(bladesPivot);
}
groups.ceiling.add(officeFanGroup);

const colliders = [];
const wallColliders = []; // Colisores somente de paredes e janelas (reutilizados em todos os andares de apartamentos, deixando todas as portas livres!)

// === HELPERS DE REVESTIMENTO CERÂMICO DA COZINHA (PASTILHA BRANCA + LISTELO) ===
function addKitchenTilePanel(x, yBottom, z, w, h, d) {
  const spanW = Math.max(w, d);
  const mat = new THREE.MeshStandardMaterial({
    map: makeKitchenWallTileTexture(spanW / 0.42, h / 0.42),
    roughness: 0.20,
    metalness: 0.04,
    envMapIntensity: 0.55,
  });
  return addBox(groups.structure, x, yBottom, z, w, h, d, mat, false, true);
}

function addKitchenListelo(x, z, w, d, yBottom = 1.42) {
  const spanW = Math.max(w, d);
  const mat = new THREE.MeshStandardMaterial({
    map: makeKitchenBorderTexture(spanW / 0.38),
    roughness: 0.24,
    metalness: 0.05,
    envMapIntensity: 0.45,
  });
  return addBox(groups.structure, x, yBottom, z, w, 0.085, d, mat, false, true);
}

function makeChamferHeaderShape(span, baseY, straightY, topY, chamfer) {
  const s = new THREE.Shape();
  const hStraight = straightY - baseY;
  const hTop = topY - baseY;
  s.moveTo(0, 0);
  s.lineTo(chamfer, hStraight);
  s.lineTo(span - chamfer, hStraight);
  s.lineTo(span, 0);
  s.lineTo(span, hTop);
  s.lineTo(0, hTop);
  s.closePath();
  return s;
}

// === COZINHA AMERICANA REAL (pórtico chanfrado a 45° + tijolos de vidro 4×5 + mureta + granito preto) ===
{
  const headerBaseY = 1.78;
  const headerShape = makeChamferHeaderShape(1.85, headerBaseY, 2.08, CEILING_H, 0.30);
  // Corpo estrutural pintado (lado Living + intradorso chanfrado)
  const headerGeo = new THREE.ExtrudeGeometry(headerShape, { depth: 0.145, bevelEnabled: false });
  const headerMesh = new THREE.Mesh(headerGeo, MAT.wall);
  headerMesh.rotation.y = -Math.PI / 2;
  headerMesh.position.set(toX(4.125), headerBaseY, toZ(3.70));
  headerMesh.castShadow = true;
  headerMesh.receiveShadow = true;
  groups.structure.add(headerMesh);

  // Face interna do pórtico voltada para a Cozinha revestida em azulejo branco
  const tileFaceGeo = new THREE.ExtrudeGeometry(headerShape, { depth: 0.012, bevelEnabled: false });
  const tileFaceMesh = new THREE.Mesh(tileFaceGeo, MAT.kitchenTileArch);
  tileFaceMesh.rotation.y = -Math.PI / 2;
  tileFaceMesh.position.set(toX(3.982), headerBaseY, toZ(3.70));
  tileFaceMesh.receiveShadow = true;
  groups.structure.add(tileFaceMesh);

  addBox(groups.structure, 3.975, CEILING_H, 3.70, 0.15, 0.015, 1.85, MAT.wallTopCap, false, false);
}

// Moldura branca de argamassa + grade 4 colunas × 5 linhas de tijolos de vidro (Y = 3.70 a 4.50)
addBox(groups.structure, 4.00, 0.0, 3.70, 0.10, 0.94, 0.80, MAT.whiteWood, true, true);
for (let row = 0; row < 5; row++) {
  for (let col = 0; col < 4; col++) {
    addBox(
      groups.structure,
      3.985,
      0.03 + row * 0.18,
      3.72 + col * 0.194,
      0.13,
      0.155,
      0.168,
      MAT.glassBlock,
      false,
      false
    );
  }
}
// Mureta/pilar branco na ponta do balcão (Y = 4.50 a 4.78) com azulejo do lado Cozinha e arranhador de gato no lado Living
addBox(groups.structure, 3.975, 0.0, 4.50, 0.15, 0.94, 0.28, MAT.wall, true, true);
addKitchenTilePanel(3.963, 0.0, 4.50, 0.012, 0.94, 0.28);
// Arranhador de sisal na lateral voltada para o Living (como na foto 5)
addBox(groups.structure, 4.125, 0.20, 4.57, 0.055, 0.035, 0.14, MAT.darkWood, true, true);
addBox(groups.structure, 4.125, 0.78, 4.57, 0.055, 0.035, 0.14, MAT.darkWood, true, true);
{
  const scratcher = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.56, 12), MAT.sisal);
  scratcher.position.set(toX(4.155), 0.50, toZ(4.64));
  scratcher.castShadow = true;
  groups.structure.add(scratcher);
}
// Tampo de granito preto polido do balcão
addBox(groups.structure, 3.88, 0.94, 3.68, 0.36, 0.038, 1.14, MAT.graniteBlack, true, true);
colliders.push({ minX: 3.82, maxX: 4.26, minZ: 3.65, maxZ: 4.84 });

// === VIGA / PÓRTICO CHANFRADO DA AMPLIAÇÃO DA COZINHA (Y = 5.55, X = 0.075..2.575, revestido de azulejos) ===
{
  const beamBaseY = 1.82;
  const beamShape = makeChamferHeaderShape(2.50, beamBaseY, 2.14, CEILING_H, 0.32);
  const beamGeo = new THREE.ExtrudeGeometry(beamShape, { depth: 0.16, bevelEnabled: false });
  const beamMesh = new THREE.Mesh(beamGeo, MAT.kitchenTileArch);
  beamMesh.position.set(toX(0.075), beamBaseY, toZ(5.55));
  beamMesh.castShadow = true;
  beamMesh.receiveShadow = true;
  groups.structure.add(beamMesh);
}

// === REVESTIMENTO DE AZULEJOS BRANCOS + LISTELO EM TODAS AS PAREDES INTERNAS DA COZINHA ===
// 1. Parede Norte (Y = 3.50)
addKitchenTilePanel(0.075, 0, 3.50, 0.175, CEILING_H, 0.012);
addKitchenListelo(0.075, 3.502, 0.175, 0.012);
addKitchenTilePanel(0.25, DOOR_H, 3.50, 0.80, CEILING_H - DOOR_H, 0.012);
addKitchenTilePanel(1.05, 0, 3.50, 2.925, CEILING_H, 0.012);
addKitchenListelo(1.05, 3.502, 2.925, 0.012);

// 2. Parede Oeste (X = 0.075, contínua de Y = 3.50 a 6.50)
addKitchenTilePanel(0.075, 0, 3.50, 0.012, CEILING_H, 3.00);
addKitchenListelo(0.077, 3.50, 0.012, 3.00);

// 3. Parede Sul da Ampliação (Y = 6.50, com recorte da porta e da bandeira alta de tijolos de vidro)
addKitchenTilePanel(0.075, 0, 6.488, 0.975, CEILING_H, 0.012);
addKitchenTilePanel(1.05, 0, 6.488, 0.70, 2.18, 0.012);
addKitchenTilePanel(1.75, DOOR_H, 6.488, 0.70, 0.08, 0.012);
addKitchenTilePanel(1.05, 2.40, 6.488, 1.40, CEILING_H - 2.40, 0.012);
addKitchenTilePanel(2.45, 0, 6.488, 0.125, CEILING_H, 0.012);
addKitchenListelo(0.075, 6.486, 1.675, 0.012);
addKitchenListelo(2.45, 6.486, 0.125, 0.012);

// 4. Parede Direita da Ampliação (X = 2.575, Y = 5.55 a 6.50)
addKitchenTilePanel(2.563, 0, 5.55, 0.012, CEILING_H, 0.95);
addKitchenListelo(2.561, 5.55, 0.012, 0.95);

// 5. Parede Sul da Parte Principal (Y = 5.55, X = 2.575 a 3.975)
addKitchenTilePanel(2.575, 0, 5.538, 1.40, CEILING_H, 0.012);
addKitchenListelo(2.575, 5.536, 1.40, 0.012);

// 6. Pilarzinho Leste da Cozinha Americana (X = 3.975, Y = 3.50 a 3.70)
addKitchenTilePanel(3.963, 0, 3.50, 0.012, CEILING_H, 0.20);
addKitchenListelo(3.961, 3.50, 0.012, 0.20);

// === BANDEIRA ALTA DE TIJOLOS DE VIDRO (COZINHA / ÁREA DE SERVIÇO, Y = 6.50, y = 2.18..2.40) ===
addBox(groups.structure, 1.05, 2.18, 6.51, 1.40, 0.02, 0.13, MAT.whiteWood, false, true);
addBox(groups.structure, 1.05, 2.38, 6.51, 1.40, 0.02, 0.13, MAT.whiteWood, false, true);
// Pequeno basculante/abertura escura no canto esquerdo (como nas fotos 1 e 4)
addBox(groups.structure, 1.05, 2.20, 6.52, 0.22, 0.18, 0.02, MAT.ovenGlass, false, false);
addBox(groups.structure, 1.26, 2.20, 6.51, 0.02, 0.18, 0.13, MAT.whiteWood, false, false);
for (let i = 0; i < 6; i++) {
  addBox(groups.structure, 1.29 + i * 0.193, 2.20, 6.515, 0.17, 0.18, 0.12, MAT.glassBlock, false, false);
  if (i < 5) {
    addBox(groups.structure, 1.46 + i * 0.193, 2.20, 6.52, 0.023, 0.18, 0.11, MAT.whiteWood, false, false);
  }
}

// === PAREDES INTERNAS CREME + AR-CONDICIONADO DE JANELA DO ESCRITÓRIO (QUARTO 2, X=8.125..11.225, Y=5.70..8.65) ===
addBox(groups.structure, 8.125, 0.08, 5.70, 0.05, CEILING_H - 0.08, 0.01, MAT.officeWall, false, true);
addBox(groups.structure, 8.175, DOOR_H, 5.70, 0.70, CEILING_H - DOOR_H, 0.01, MAT.officeWall, false, true);
addBox(groups.structure, 8.875, 0.08, 5.70, 2.35, CEILING_H - 0.08, 0.01, MAT.officeWall, false, true);
addBox(groups.structure, 8.125, 0.08, 5.70, 0.01, CEILING_H - 0.08, 2.95, MAT.officeWall, false, true);
addBox(groups.structure, 8.125, 0.08, 8.64, 1.00, CEILING_H - 0.08, 0.01, MAT.officeWall, false, true);
addBox(groups.structure, 9.125, 0.08, 8.64, 1.60, 0.92, 0.01, MAT.officeWall, false, true);
addBox(groups.structure, 9.125, 2.20, 8.64, 1.60, CEILING_H - 2.20, 0.01, MAT.officeWall, false, true);
addBox(groups.structure, 10.725, 0.08, 8.64, 0.50, CEILING_H - 0.08, 0.01, MAT.officeWall, false, true);
// Ar-condicionado de janela embutido na parede Sul (à direita da janela, como nas fotos 4 e 5)
addBox(groups.structure, 8.32, 1.62, 8.58, 0.58, 0.39, 0.24, MAT.whiteWood, true, true);
addBox(groups.structure, 8.33, 1.63, 8.57, 0.56, 0.37, 0.012, MAT.acFront, false, true);
// Caixinha de tomada 20A ao lado do ar-condicionado
addBox(groups.structure, 8.18, 1.75, 8.625, 0.08, 0.11, 0.02, MAT.whiteWood, false, false);
// Esquadria interna branca e grade de proteção branca na janela do escritório (foto 2)
addBox(groups.structure, 9.125, 1.00, 8.65, 1.60, 0.045, 0.14, MAT.porcelain, false, false);
addBox(groups.structure, 9.125, 2.155, 8.65, 1.60, 0.045, 0.14, MAT.porcelain, false, false);
addBox(groups.structure, 9.125, 1.00, 8.65, 0.045, 1.20, 0.14, MAT.porcelain, false, false);
addBox(groups.structure, 10.68, 1.00, 8.65, 0.045, 1.20, 0.14, MAT.porcelain, false, false);
addBox(groups.structure, 9.90, 1.00, 8.67, 0.045, 1.20, 0.10, MAT.porcelain, false, false);

// === PAREDES INTERNAS CREME + AR-CONDICIONADO SPLIT DO QUARTO DA CRIANÇA (QUARTO 3, X=5.175..7.975, Y=5.70..8.65) ===
addBox(groups.structure, 5.175, 0.08, 5.70, 2.05, CEILING_H - 0.08, 0.01, MAT.officeWall, false, true);
addBox(groups.structure, 7.225, DOOR_H, 5.70, 0.70, CEILING_H - DOOR_H, 0.01, MAT.officeWall, false, true);
addBox(groups.structure, 7.925, 0.08, 5.70, 0.05, CEILING_H - 0.08, 0.01, MAT.officeWall, false, true);
addBox(groups.structure, 7.965, 0.08, 5.70, 0.01, CEILING_H - 0.08, 2.95, MAT.officeWall, false, true);
addBox(groups.structure, 5.175, 0.08, 8.64, 0.40, CEILING_H - 0.08, 0.01, MAT.officeWall, false, true);
addBox(groups.structure, 5.575, 0.08, 8.64, 1.60, 0.92, 0.01, MAT.officeWall, false, true);
addBox(groups.structure, 5.575, 2.20, 8.64, 1.60, CEILING_H - 2.20, 0.01, MAT.officeWall, false, true);
addBox(groups.structure, 7.175, 0.08, 8.64, 0.80, CEILING_H - 0.08, 0.01, MAT.officeWall, false, true);
// Esquadria branca da janela do Quarto da Criança
addBox(groups.structure, 5.575, 1.00, 8.65, 1.60, 0.045, 0.14, MAT.porcelain, false, false);
addBox(groups.structure, 5.575, 2.155, 8.65, 1.60, 0.045, 0.14, MAT.porcelain, false, false);
addBox(groups.structure, 5.575, 1.00, 8.65, 0.045, 1.20, 0.14, MAT.porcelain, false, false);
addBox(groups.structure, 7.13, 1.00, 8.65, 0.045, 1.20, 0.14, MAT.porcelain, false, false);
addBox(groups.structure, 6.35, 1.00, 8.67, 0.045, 1.20, 0.10, MAT.porcelain, false, false);
// Ar-condicionado Split branco acima da janela (lado Leste, como nas fotos 1 e 2)
addBox(groups.structure, 6.62, 2.28, 8.43, 0.80, 0.25, 0.21, MAT.porcelain, true, true);
addBox(groups.structure, 6.64, 2.29, 8.42, 0.76, 0.035, 0.015, MAT.counter, false, false); // aleta saída de ar
addBox(groups.structure, 6.96, 2.38, 8.422, 0.06, 0.018, 0.01, MAT.frame, false, false); // display/logo

// === ARCO DA PASSAGEM LIVING -> CIRCULAÇÃO (como em sala1.jpg) ===
// Preenchimento superior sobre a passagem (X = 6.925..7.075, Y = 4.65..5.55) — contorno único sem furo para não gerar barra horizontal na base
const archShape = new THREE.Shape();
archShape.moveTo(0, 0);
archShape.absarc(0.45, 0, 0.45, Math.PI, 0, true);
archShape.lineTo(0.90, 0.72);
archShape.lineTo(0, 0.72);
archShape.closePath();
const archGeo = new THREE.ExtrudeGeometry(archShape, { depth: 0.15, bevelEnabled: false, curveSegments: 28 });
const archMesh = new THREE.Mesh(archGeo, MAT.wall);
archMesh.rotation.y = -Math.PI / 2;
archMesh.position.set(toX(7.075), CEILING_H - 0.72, toZ(4.65));
archMesh.castShadow = true;
archMesh.receiveShadow = true;
groups.structure.add(archMesh);

// === 2. PAREDES, RODAPÉS, SANCAS DE GESSO E PILARES ===
for (const w of WALLS) {
  const height = w.height ?? (w.kind === 'low' ? 1.05 : w.kind === 'partition' ? 2.10 : CEILING_H);
  const isVarandaLow = w.height === 0.46;
  const mat = isVarandaLow ? MAT.varandaWoodTile : w.kind === 'low' ? MAT.wallLow : MAT.wall;

  // Parede divisória Cozinha / Área de Serviço: recorte para bandeira alta de tijolos de vidro (X=1.05..1.75, y=2.18..2.40)
  if (Math.abs(w.x - 0.075) < 0.005 && Math.abs(w.y - 6.50) < 0.005) {
    addBox(groups.structure, 0.075, 0, 6.50, 0.975, CEILING_H, w.h, mat, true, true);
    addBox(groups.structure, 1.05, 0, 6.50, 0.70, 2.18, w.h, mat, true, true);
    addBox(groups.structure, 1.05, 2.40, 6.50, 0.70, CEILING_H - 2.40, w.h, mat, true, true);
  } else {
    addBox(groups.structure, w.x, 0, w.y, w.w, height, w.h, mat, true, true);
  }

  if (height === CEILING_H) {
    addBox(groups.structure, w.x, CEILING_H, w.y, w.w, 0.015, w.h, MAT.wallTopCap, false, false);
    // Rodapé sutil (8 cm) e Sanca de gesso no teto (6 cm)
    addBox(groups.structure, w.x - 0.008, 0, w.y - 0.008, w.w + 0.016, 0.08, w.h + 0.016, MAT.baseboard, false, true);
    addBox(groups.ceiling, w.x - 0.02, CEILING_H - 0.06, w.y - 0.02, w.w + 0.04, 0.06, w.h + 0.04, MAT.molding, false, false);
  }

  const wallBox = {
    minX: w.x - 0.13,
    maxX: w.x + w.w + 0.13,
    minZ: w.y - 0.13,
    maxZ: w.y + w.h + 0.13,
  };
  colliders.push(wallBox);
  wallColliders.push(wallBox);
}

for (const p of PILLARS) {
  addBox(groups.structure, p.x, 0, p.y, p.w, CEILING_H, p.h, MAT.wall, true, true);
}

// === 3. JANELAS (PEITORIL + VERGA + PERFIS DE ALUMÍNIO + VIDRO) ===
for (const win of WINDOWS) {
  const sill = win.sill ?? 1.00;
  const winH = win.winH ?? 1.20;
  const topY = Math.min(CEILING_H, sill + winH);

  if (sill > 0.02) {
    addBox(groups.structure, win.x, 0, win.y, win.w, sill, win.h, MAT.wall, true, true);
    addBox(groups.structure, win.x - 0.008, 0, win.y - 0.008, win.w + 0.016, 0.08, win.h + 0.016, MAT.baseboard, false, true);
    const winBox = {
      minX: win.x - 0.13,
      maxX: win.x + win.w + 0.13,
      minZ: win.y - 0.13,
      maxZ: win.y + win.h + 0.13,
    };
    colliders.push(winBox);
    wallColliders.push(winBox);
  }

  if (CEILING_H - topY > 0.02) {
    addBox(groups.structure, win.x, topY, win.y, win.w, CEILING_H - topY, win.h, MAT.wall, true, true);
    addBox(groups.structure, win.x, CEILING_H, win.y, win.w, 0.015, win.h, MAT.wallTopCap, false, false);
  }

  // Esquadria branca quadriculada colonial (padrão real do prédio: 6×4 nas janelas grandes, 4×2 nas de banheiro; porta da varanda mantém correr)
  const frameT = 0.042;
  const winSpanH = topY - sill;
  const frameMat = win.kind === 'sliding' ? MAT.frame : MAT.whiteWood;
  addBox(groups.structure, win.x, sill, win.y, win.w, frameT, win.h, frameMat, false, false);
  addBox(groups.structure, win.x, topY - frameT, win.y, win.w, frameT, win.h, frameMat, false, false);

  if (win.orientation === 'h') {
    const isSmall = winSpanH < 0.70;
    const cols = isSmall ? 4 : 6;
    const rows = isSmall ? 2 : 4;
    const mT = 0.030;
    const mD = 0.040;
    addBox(groups.structure, win.x, sill, win.y, frameT, winSpanH, win.h, frameMat, false, false);
    addBox(groups.structure, win.x + win.w - frameT, sill, win.y, frameT, winSpanH, win.h, frameMat, false, false);
    addBox(groups.structure, win.x + frameT, sill + frameT, win.y + win.h * 0.45, win.w - frameT * 2, winSpanH - frameT * 2, 0.02, MAT.glass, false, false);
    for (let c = 1; c < cols; c++) {
      const cw = c === cols / 2 ? 0.048 : mT;
      addBox(groups.structure, win.x + (win.w * c) / cols - cw / 2, sill + frameT, win.y + win.h * 0.45 - mD * 0.4, cw, winSpanH - frameT * 2, mD, frameMat, false, false);
    }
    for (let r = 1; r < rows; r++) {
      addBox(groups.structure, win.x + frameT, sill + (winSpanH * r) / rows - mT / 2, win.y + win.h * 0.45 - mD * 0.4, win.w - frameT * 2, mT, mD, frameMat, false, false);
    }
  } else {
    addBox(groups.structure, win.x, sill, win.y, win.w, winSpanH, frameT, frameMat, false, false);
    addBox(groups.structure, win.x, sill, win.y + win.h - frameT, win.w, winSpanH, frameT, frameMat, false, false);
    const glassD = win.kind === 'sliding' ? win.h * 0.48 : win.h;
    addBox(groups.structure, win.x + win.w * 0.45, sill + frameT, win.y, 0.02, winSpanH - frameT * 2, glassD, MAT.glass, false, false);
    if (win.kind === 'sliding') {
      addBox(groups.structure, win.x + win.w * 0.42, sill, win.y + glassD, 0.04, winSpanH, 0.04, MAT.frame, false, false);
    } else {
      const isSmall = winSpanH < 0.70;
      const cols = isSmall ? 4 : 6;
      const rows = isSmall ? 2 : 4;
      const mT = 0.030;
      const mD = 0.040;
      for (let c = 1; c < cols; c++) {
        const cw = c === cols / 2 ? 0.048 : mT;
        addBox(groups.structure, win.x + win.w * 0.45 - mD * 0.4, sill + frameT, win.y + (win.h * c) / cols - cw / 2, mD, winSpanH - frameT * 2, cw, frameMat, false, false);
      }
      for (let r = 1; r < rows; r++) {
        addBox(groups.structure, win.x + win.w * 0.45 - mD * 0.4, sill + (winSpanH * r) / rows - mT / 2, win.y + frameT, mD, mT, win.h - frameT * 2, frameMat, false, false);
      }
    }
  }
}

// === 4. PORTAS (VERGA + BATENTE DE MADEIRA + FOLHA + MAÇANETA) ===
for (const d of DOORS) {
  const [hx, hy] = d.hinge;
  const [cx, cy] = d.closedEnd;
  const [lx, ly] = d.leafEnd;
  const isHorizontal = Math.abs(cy - hy) < 0.01;
  const span = Math.hypot(cx - hx, cy - hy);

  if (isHorizontal) {
    const minX = Math.min(hx, cx);
    const wallY = ly > hy ? hy - 0.15 : hy;
    if (d.id === 'd-cozinha-servico') {
      // Recorte da bandeira alta de tijolos de vidro acima da porta da Área de Serviço
      addBox(groups.structure, minX, DOOR_H, wallY, span, 0.08, 0.15, MAT.wall, true, true);
      addBox(groups.structure, minX, 2.40, wallY, span, CEILING_H - 2.40, 0.15, MAT.wall, true, true);
    } else {
      addBox(groups.structure, minX, DOOR_H, wallY, span, CEILING_H - DOOR_H, 0.15, MAT.wall, true, true);
    }
    addBox(groups.structure, minX, CEILING_H, wallY, span, 0.015, 0.15, MAT.wallTopCap, false, false);
    // Batentes de madeira
    addBox(groups.structure, minX, 0, wallY - 0.01, 0.035, DOOR_H, 0.17, MAT.doorFrame, false, true);
    addBox(groups.structure, minX + span - 0.035, 0, wallY - 0.01, 0.035, DOOR_H, 0.17, MAT.doorFrame, false, true);
    addBox(groups.structure, minX, DOOR_H - 0.035, wallY - 0.01, span, 0.035, 0.17, MAT.doorFrame, false, true);
  } else {
    const minY = Math.min(hy, cy);
    const wallX = lx > hx ? hx - 0.15 : hx;
    addBox(groups.structure, wallX, DOOR_H, minY, 0.15, CEILING_H - DOOR_H, span, MAT.wall, true, true);
    addBox(groups.structure, wallX, CEILING_H, minY, 0.15, 0.015, span, MAT.wallTopCap, false, false);
    addBox(groups.structure, wallX - 0.01, 0, minY, 0.17, DOOR_H, 0.035, MAT.doorFrame, false, true);
    addBox(groups.structure, wallX - 0.01, 0, minY + span - 0.035, 0.17, DOOR_H, 0.035, MAT.doorFrame, false, true);
    addBox(groups.structure, wallX - 0.01, DOOR_H - 0.035, minY, 0.17, 0.035, span, MAT.doorFrame, false, true);
  }

  // Portas de entrada (social e serviço/hall) fechadas; porta Cozinha->Serviço aberta para dentro encostada na parede (como nas fotos!)
  const isSocial = d.id === 'd-social';
  const isServiceHall = d.id === 'd-servico-hall';
  const isKitchenService = d.id === 'd-cozinha-servico';
  const leafT = 0.04;
  const leafGroup = new THREE.Group();
  const leafMesh = new THREE.Mesh(new THREE.BoxGeometry(span - 0.04, DOOR_H - 0.03, leafT), MAT.doorWood);
  leafMesh.castShadow = true;
  leafMesh.receiveShadow = true;
  leafGroup.add(leafMesh);

  // Maçaneta cromada
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.09), MAT.chrome);
  handle.position.set(span * 0.36, -0.05, 0);
  leafGroup.add(handle);

  if (isSocial) {
    // Frisos decorativos na porta social de madeira (articulada na dobradiça para abrir automaticamente ao chegar perto!)
    for (const fy of [-0.35, -0.15, 0.05, 0.25]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(span * 0.55, 0.015, leafT + 0.008), MAT.doorFrame);
      strip.position.set(-0.08, fy, 0);
      leafGroup.add(strip);
    }
    const hingePivot = new THREE.Group();
    hingePivot.name = 'social-door-pivot';
    hingePivot.position.set(toX(hx - 0.04), (DOOR_H - 0.03) / 2, toZ(hy));
    leafGroup.position.set(0, 0, -(span / 2));
    leafGroup.rotation.y = Math.PI / 2;
    hingePivot.add(leafGroup);
    groups.doors.add(hingePivot);
    continue;
  } else if (isServiceHall) {
    // Porta de serviço/hall fechada no batente
    const midX = (hx + cx) / 2;
    leafGroup.position.set(toX(midX), (DOOR_H - 0.03) / 2, toZ(hy - 0.075));
    leafGroup.rotation.y = 0;
  } else if (isKitchenService) {
    // Porta Cozinha -> Área de Serviço aberta para dentro da cozinha, encostada na parede direita (X = 2.575)
    leafGroup.position.set(toX(2.50), (DOOR_H - 0.03) / 2, toZ(6.48 - (span - 0.04) / 2));
    leafGroup.rotation.y = Math.PI / 2;
  } else {
    const angle = Math.atan2(ly - hy, lx - hx);
    const midX = (hx + lx) / 2;
    const midY = (hy + ly) / 2;
    leafGroup.position.set(toX(midX), (DOOR_H - 0.03) / 2, toZ(midY));
    leafGroup.rotation.y = -angle;
  }
  groups.doors.add(leafGroup);
}

// === 5. ARMÁRIOS EMBUTIDOS (com divisórias de portas e puxadores) ===
for (const c of CLOSETS) {
  if (c.id === 'cl-quarto-2') {
    // Armário embutido planejado real do Escritório (simétrico, piso a teto):
    // 2 portas altas à esquerda + livreiro central com balcão inferior + 2 portas altas à direita

    // 1. Guarda-roupa branco 2 portas altas — Lado Esquerdo (perto da escrivaninha, Y = 5.71..6.66)
    addBox(groups.closets, 11.24, 0.0, 5.71, 0.58, CEILING_H - 0.01, 0.95, MAT.whiteWood, true, true);
    addBox(groups.closets, 11.22, 0.02, 5.72, 0.02, CEILING_H - 0.04, 0.46, MAT.whiteWood, false, true);
    addBox(groups.closets, 11.22, 0.02, 6.19, 0.02, CEILING_H - 0.04, 0.46, MAT.whiteWood, false, true);
    addBox(groups.closets, 11.20, 1.08, 6.14, 0.02, 0.36, 0.018, MAT.chrome, false, false);
    addBox(groups.closets, 11.20, 1.08, 6.23, 0.02, 0.36, 0.018, MAT.chrome, false, false);

    // 2. Guarda-roupa branco 2 portas altas — Lado Direito (perto da janela, Y = 7.69..8.64)
    addBox(groups.closets, 11.24, 0.0, 7.69, 0.58, CEILING_H - 0.01, 0.95, MAT.whiteWood, true, true);
    addBox(groups.closets, 11.22, 0.02, 7.70, 0.02, CEILING_H - 0.04, 0.46, MAT.whiteWood, false, true);
    addBox(groups.closets, 11.22, 0.02, 8.17, 0.02, CEILING_H - 0.04, 0.46, MAT.whiteWood, false, true);
    addBox(groups.closets, 11.20, 1.08, 8.12, 0.02, 0.36, 0.018, MAT.chrome, false, false);
    addBox(groups.closets, 11.20, 1.08, 8.21, 0.02, 0.36, 0.018, MAT.chrome, false, false);

    // 3. Balcão inferior central 2 portas (Y = 6.66..7.69, y = 0..0.82)
    addBox(groups.closets, 11.24, 0.0, 6.66, 0.58, 0.82, 1.03, MAT.whiteWood, true, true);
    addBox(groups.closets, 11.22, 0.02, 6.68, 0.02, 0.78, 0.49, MAT.whiteWood, false, true);
    addBox(groups.closets, 11.22, 0.02, 7.18, 0.02, 0.78, 0.49, MAT.whiteWood, false, true);
    addBox(groups.closets, 11.20, 0.52, 7.13, 0.02, 0.24, 0.018, MAT.chrome, false, false);
    addBox(groups.closets, 11.20, 0.52, 7.22, 0.02, 0.24, 0.018, MAT.chrome, false, false);

    // 4. Livreiro embutido aberto apenas no centro (Y = 6.66..7.69, y = 0.82..2.64)
    addBox(groups.closets, 11.79, 0.82, 6.66, 0.03, CEILING_H - 0.83, 1.03, MAT.whiteWood, true, true); // fundo
    addBox(groups.closets, 11.24, 0.82, 6.66, 0.56, CEILING_H - 0.83, 0.028, MAT.whiteWood, true, true); // lateral esquerda
    addBox(groups.closets, 11.24, 0.82, 7.662, 0.56, CEILING_H - 0.83, 0.028, MAT.whiteWood, true, true); // lateral direita
    addBox(groups.closets, 11.24, CEILING_H - 0.04, 6.66, 0.58, 0.03, 1.03, MAT.whiteWood, true, true); // topo
    const shelfYs = [1.24, 1.66, 2.08, 2.46];
    for (const sy of shelfYs) {
      addBox(groups.closets, 11.26, sy, 6.688, 0.53, 0.028, 0.974, MAT.whiteWood, true, true);
    }
    // Livros coloridos enfileirados no vão central do livreiro
    const bookColors = ['#2b4c7e', '#9c3d35', '#d9a441', '#2f6b4f', '#3b3f46', '#e6dfd3', '#5c4b8a', '#c9653b', '#417896', '#7a3044'];
    const bookMats = bookColors.map((col) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.72 }));
    const baseShelfLevels = [0.83, 1.27, 1.69, 2.11];
    for (let sIdx = 0; sIdx < baseShelfLevels.length; sIdx++) {
      const by = baseShelfLevels[sIdx];
      let zCur = 6.72;
      const zEnd = 7.63;
      let bIdx = sIdx * 17 + 67;
      while (zCur < zEnd - 0.04) {
        const bw = 0.026 + ((bIdx * 13) % 4) * 0.008;
        const bh = 0.21 + ((bIdx * 19) % 7) * 0.018;
        const bd = 0.18 + ((bIdx * 7) % 4) * 0.018;
        if (zCur + bw > zEnd) break;
        addBox(groups.closets, 11.77 - bd, by, zCur, bd, bh, bw - 0.003, bookMats[bIdx % bookMats.length], false, true);
        zCur += bw + 0.002;
        bIdx++;
      }
    }
    colliders.push({ minX: 11.16, maxX: 11.86, minZ: 5.68, maxZ: 8.66 });
    continue;
  }

  if (c.id === 'cl-quarto-3') {
    // Armário embutido branco de piso a teto (4 portas com frisos horizontais + 2 pares de puxadores longos)
    addBox(groups.closets, 4.58, 0.0, 5.71, 0.58, CEILING_H - 0.01, 2.93, MAT.whiteWood, true, true);
    for (const dz of [5.72, 6.45, 7.18, 7.91]) {
      addBox(groups.closets, 5.16, 0.02, dz, 0.02, CEILING_H - 0.04, 0.715, MAT.kidsClosetDoor, false, true);
    }
    for (const pz of [6.40, 6.49, 7.86, 7.95]) {
      addBox(groups.closets, 5.19, 0.96, pz, 0.02, 0.56, 0.018, MAT.chrome, false, false);
    }
    colliders.push({ minX: 4.55, maxX: 5.22, minZ: 5.68, maxZ: 8.66 });
    continue;
  }

  addBox(groups.closets, c.x + 0.01, 0, c.y + 0.01, c.w - 0.02, 2.38, c.h - 0.02, MAT.closetWood, true, true);
  // Puxadores discretos
  if (c.w > c.h) {
    for (let i = 1; i <= 3; i++) {
      addBox(groups.closets, c.x + (c.w * i) / 4, 1.05, c.y + c.h, 0.02, 0.22, 0.02, MAT.chrome, false, false);
    }
  }
}

// === 6. LOUÇAS, COZINHA, ESPELHOS E FLOREIRA ===
function buildFixtures3D() {
  // === COZINHA REAL (conforme fotos da cozinha: marcenaria planejada + eletrodomésticos) ===
  // 1. Bancada da Pia + Gabinete MDF carvalho claro (Parede Norte, Y = 3.515, X = 1.98..3.95)
  addBox(groups.fixtures, 1.99, 0.0, 3.52, 1.95, 0.10, 0.50, MAT.graniteBlack, true, true); // rodapé recuado
  addBox(groups.fixtures, 1.98, 0.10, 3.52, 1.97, 0.78, 0.54, MAT.kitchenWood, true, true); // corpo gabinete
  // Portas sob a pia (2 portas)
  for (const px of [1.99, 2.40]) {
    addBox(groups.fixtures, px, 0.12, 4.06, 0.39, 0.74, 0.02, MAT.kitchenWood, true, true);
    addBox(groups.fixtures, px + 0.08, 0.80, 4.085, 0.23, 0.014, 0.025, MAT.chrome, false, false);
  }
  // Gaveteiro central (3 gavetas: 2 menores + 1 gavetão)
  for (const [gy, gh] of [[0.67, 0.19], [0.46, 0.19], [0.12, 0.32]]) {
    addBox(groups.fixtures, 2.81, gy, 4.06, 0.44, gh, 0.02, MAT.kitchenWood, true, true);
    addBox(groups.fixtures, 2.91, gy + gh * 0.55, 4.085, 0.24, 0.014, 0.025, MAT.chrome, false, false);
  }
  // Portas à direita (2 portas)
  for (const px of [3.27, 3.62]) {
    addBox(groups.fixtures, px, 0.12, 4.06, 0.33, 0.74, 0.02, MAT.kitchenWood, true, true);
    addBox(groups.fixtures, px + 0.06, 0.80, 4.085, 0.21, 0.014, 0.025, MAT.chrome, false, false);
  }
  // Tampo de granito preto + frontão/rodapia + cuba inox + torneira de parede curva
  addBox(groups.fixtures, 1.97, 0.88, 3.512, 1.99, 0.04, 0.59, MAT.graniteBlack, true, true);
  addBox(groups.fixtures, 1.97, 0.92, 3.512, 1.99, 0.07, 0.02, MAT.graniteBlack, false, true);
  // Cuba inox embutida à esquerda da bancada
  addBox(groups.fixtures, 2.12, 0.916, 3.64, 0.54, 0.01, 0.35, MAT.brushedInox, false, true);
  addBox(groups.fixtures, 2.15, 0.921, 3.67, 0.48, 0.008, 0.29, MAT.darkInox, false, true);
  // Torneira de parede cromada (bica alta em U)
  addBox(groups.fixtures, 2.36, 1.03, 3.515, 0.06, 0.06, 0.03, MAT.chrome, false, false);
  addBox(groups.fixtures, 2.38, 1.05, 3.54, 0.02, 0.02, 0.10, MAT.chrome, false, false);
  addBox(groups.fixtures, 2.38, 1.05, 3.63, 0.02, 0.18, 0.02, MAT.chrome, false, false);
  addBox(groups.fixtures, 2.38, 1.21, 3.63, 0.02, 0.02, 0.14, MAT.chrome, false, false);
  addBox(groups.fixtures, 2.38, 1.15, 3.75, 0.02, 0.07, 0.02, MAT.chrome, false, false);

  // Eletros sobre a bancada: Purificador de água prateado + Air Fryer preta
  addBox(groups.fixtures, 2.76, 0.92, 3.56, 0.30, 0.33, 0.28, MAT.brushedInox, true, true);
  addBox(groups.fixtures, 2.81, 0.95, 3.835, 0.20, 0.17, 0.02, MAT.darkInox, false, false); // nicho copo
  for (const bx of [2.85, 2.97]) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 14), MAT.chrome);
    knob.rotation.x = Math.PI / 2;
    knob.position.set(toX(bx), 1.19, toZ(3.845));
    groups.fixtures.add(knob);
  }
  addBox(groups.fixtures, 3.16, 0.92, 3.57, 0.27, 0.31, 0.27, MAT.matteBlack, true, true); // Air Fryer
  addBox(groups.fixtures, 3.26, 0.99, 3.84, 0.07, 0.13, 0.03, MAT.chrome, false, false); // puxador cesta

  // 2. Armário Aéreo Alto Planejado com Nicho de Micro-ondas (Y = 3.515, y = 1.50..2.46)
  // Módulo sobre a geladeira (X = 1.23..1.96, y = 1.96..2.46)
  addBox(groups.fixtures, 1.23, 1.96, 3.515, 0.73, 0.50, 0.36, MAT.kitchenWood, true, true);
  addBox(groups.fixtures, 1.24, 1.97, 3.875, 0.35, 0.48, 0.02, MAT.kitchenWood, false, true);
  addBox(groups.fixtures, 1.60, 1.97, 3.875, 0.35, 0.48, 0.02, MAT.kitchenWood, false, true);
  addBox(groups.fixtures, 1.32, 2.02, 3.90, 0.20, 0.012, 0.02, MAT.chrome, false, false);
  addBox(groups.fixtures, 1.68, 2.02, 3.90, 0.20, 0.012, 0.02, MAT.chrome, false, false);
  // Módulo esquerdo acima da pia (2 portas altas, X = 1.97..2.75)
  addBox(groups.fixtures, 1.97, 1.50, 3.515, 0.78, 0.96, 0.36, MAT.kitchenWood, true, true);
  for (const px of [1.98, 2.37]) {
    addBox(groups.fixtures, px, 1.51, 3.875, 0.37, 0.94, 0.02, MAT.kitchenWood, false, true);
    addBox(groups.fixtures, px + 0.08, 1.56, 3.90, 0.21, 0.014, 0.022, MAT.chrome, false, false);
  }
  // Módulo central: Nicho aberto + Micro-ondas inox/espelhado + Porta basculante acima (X = 2.75..3.36)
  addBox(groups.fixtures, 2.75, 1.50, 3.515, 0.61, 0.025, 0.42, MAT.whiteWood, true, true); // base do nicho
  addBox(groups.fixtures, 2.75, 1.525, 3.515, 0.02, 0.40, 0.36, MAT.kitchenWood, false, true);
  addBox(groups.fixtures, 3.34, 1.525, 3.515, 0.02, 0.40, 0.36, MAT.kitchenWood, false, true);
  addBox(groups.fixtures, 2.75, 1.92, 3.515, 0.61, 0.54, 0.36, MAT.kitchenWood, true, true); // armário acima micro-ondas
  addBox(groups.fixtures, 2.76, 1.93, 3.875, 0.59, 0.52, 0.02, MAT.kitchenWood, false, true);
  addBox(groups.fixtures, 2.86, 1.98, 3.90, 0.39, 0.014, 0.022, MAT.chrome, false, false); // puxador basculante
  // Micro-ondas Inox/Espelhado Electrolux
  addBox(groups.fixtures, 2.79, 1.525, 3.55, 0.52, 0.30, 0.35, MAT.brushedInox, true, true);
  addBox(groups.fixtures, 2.81, 1.55, 3.895, 0.36, 0.25, 0.015, MAT.ovenGlass, false, false); // visor espelhado
  addBox(groups.fixtures, 3.19, 1.55, 3.895, 0.10, 0.25, 0.015, MAT.matteBlack, false, false); // painel digital
  // Módulo direito (X = 3.36..3.95)
  addBox(groups.fixtures, 3.36, 1.50, 3.515, 0.59, 0.96, 0.36, MAT.kitchenWood, true, true);
  for (const px of [3.37, 3.67]) {
    addBox(groups.fixtures, px, 1.51, 3.875, 0.28, 0.94, 0.02, MAT.kitchenWood, false, true);
    addBox(groups.fixtures, px + 0.05, 1.56, 3.90, 0.18, 0.014, 0.022, MAT.chrome, false, false);
  }

  // 3. Geladeira Inverse Inox Escuro (Parede Norte, X = 1.22..1.94, Y = 3.52..4.26)
  addBox(groups.fixtures, 1.22, 0.04, 3.52, 0.72, 1.84, 0.68, MAT.darkInox, true, true);
  addBox(groups.fixtures, 1.22, 0.72, 4.20, 0.72, 1.16, 0.06, MAT.darkInox, true, true); // porta refrigerador (topo)
  addBox(groups.fixtures, 1.22, 0.04, 4.20, 0.72, 0.66, 0.06, MAT.darkInox, true, true); // porta freezer (baixo)
  // Puxadores embutidos cromados na divisão Inverse
  addBox(groups.fixtures, 1.23, 0.70, 4.21, 0.70, 0.02, 0.055, MAT.chrome, false, false);
  // Detalhes na lateral direita (+X, voltada para a pia): lousinha preta + calendário semanal
  addBox(groups.fixtures, 1.942, 1.18, 3.96, 0.012, 0.34, 0.22, MAT.fridgeMemo, false, false);
  addBox(groups.fixtures, 1.942, 1.26, 3.60, 0.008, 0.22, 0.28, MAT.fridgeCalendar, false, false);
  // Iogurteira branca/verde-limão + pote inox sobre a geladeira (detalhe foto 1)
  const yogBody = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.14, 18), MAT.porcelain);
  yogBody.position.set(toX(1.76), 1.95, toZ(3.84));
  groups.fixtures.add(yogBody);
  const yogLid = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.102, 0.06, 18), MAT.limeAccent);
  yogLid.position.set(toX(1.76), 2.04, toZ(3.84));
  groups.fixtures.add(yogLid);
  const potTop = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.15, 16), MAT.brushedInox);
  potTop.position.set(toX(1.76), 1.955, toZ(3.64));
  groups.fixtures.add(potTop);

  // 4. Armário Alto / Cristaleira (Parede Oeste, X = 0.09..0.51, Y = 4.28..5.08)
  for (const [fx, fz] of [[0.12, 4.31], [0.46, 4.31], [0.12, 5.03], [0.46, 5.03]]) {
    addBox(groups.fixtures, fx, 0.0, fz, 0.035, 0.10, 0.035, MAT.whiteWood, false, true);
  }
  // Parte inferior branca (2 portas)
  addBox(groups.fixtures, 0.09, 0.10, 4.28, 0.42, 1.06, 0.80, MAT.whiteWood, true, true);
  addBox(groups.fixtures, 0.51, 0.11, 4.29, 0.02, 1.04, 0.38, MAT.whiteWood, false, true);
  addBox(groups.fixtures, 0.51, 0.11, 4.69, 0.02, 1.04, 0.38, MAT.whiteWood, false, true);
  addBox(groups.fixtures, 0.532, 1.08, 4.37, 0.02, 0.015, 0.22, MAT.chrome, false, false);
  addBox(groups.fixtures, 0.532, 1.08, 4.77, 0.02, 0.015, 0.22, MAT.chrome, false, false);
  // Parte superior cristaleira (moldura amadeirada + vidro translúcido + prateleiras internas)
  addBox(groups.fixtures, 0.09, 1.16, 4.28, 0.025, 0.96, 0.80, MAT.kitchenCabinetOak, true, true); // fundo
  addBox(groups.fixtures, 0.09, 1.16, 4.28, 0.42, 0.96, 0.025, MAT.kitchenCabinetOak, true, true); // lateral esq
  addBox(groups.fixtures, 0.09, 1.16, 5.055, 0.42, 0.96, 0.025, MAT.kitchenCabinetOak, true, true); // lateral dir
  addBox(groups.fixtures, 0.09, 2.095, 4.28, 0.42, 0.025, 0.80, MAT.kitchenCabinetOak, true, true); // topo
  addBox(groups.fixtures, 0.11, 1.48, 4.30, 0.38, 0.02, 0.76, MAT.kitchenCabinetOak, false, true); // prateleira 1
  addBox(groups.fixtures, 0.11, 1.80, 4.30, 0.38, 0.02, 0.76, MAT.kitchenCabinetOak, false, true); // prateleira 2
  // 2 portas com moldura de madeira e vidro
  for (const dz of [4.29, 4.69]) {
    addBox(groups.fixtures, 0.51, 1.17, dz, 0.02, 0.055, 0.38, MAT.kitchenCabinetOak, false, true);
    addBox(groups.fixtures, 0.51, 2.065, dz, 0.02, 0.055, 0.38, MAT.kitchenCabinetOak, false, true);
    addBox(groups.fixtures, 0.51, 1.225, dz, 0.02, 0.84, 0.05, MAT.kitchenCabinetOak, false, true);
    addBox(groups.fixtures, 0.51, 1.225, dz + 0.33, 0.02, 0.84, 0.05, MAT.kitchenCabinetOak, false, true);
    addBox(groups.fixtures, 0.515, 1.225, dz + 0.05, 0.01, 0.84, 0.28, MAT.glass, false, false);
  }

  // 5. Freezer Vertical Branco Consul (Parede Oeste, X = 0.09..0.67, Y = 5.24..5.82)
  addBox(groups.fixtures, 0.09, 0.04, 5.24, 0.54, 1.40, 0.58, MAT.porcelain, true, true);
  addBox(groups.fixtures, 0.63, 0.05, 5.25, 0.04, 1.38, 0.56, MAT.porcelain, true, true); // porta
  addBox(groups.fixtures, 0.665, 1.37, 5.45, 0.012, 0.022, 0.16, MAT.foliage, false, false); // detalhe verde Consul

  // 6. Prateleiras de Canto Sudoeste (X = 0.09, Y = 6.48) + Processador de alimentos
  for (const sy of [0.44, 1.00, 1.66]) {
    const cornerShelfShape = new THREE.Shape();
    cornerShelfShape.moveTo(0, 0);
    cornerShelfShape.lineTo(0.42, 0);
    cornerShelfShape.lineTo(0, 0.42);
    cornerShelfShape.closePath();
    const shelfGeo = new THREE.ExtrudeGeometry(cornerShelfShape, { depth: 0.028, bevelEnabled: false });
    const shelfMesh = new THREE.Mesh(shelfGeo, MAT.counter);
    shelfMesh.rotation.x = -Math.PI / 2;
    shelfMesh.position.set(toX(0.09), sy, toZ(6.48));
    shelfMesh.castShadow = true;
    shelfMesh.receiveShadow = true;
    groups.fixtures.add(shelfMesh);
  }
  // Processador de alimentos na prateleira do meio
  const procBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.11, 14), MAT.brushedInox);
  procBase.position.set(toX(0.24), 1.08, toZ(6.32));
  groups.fixtures.add(procBase);
  const procCup = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.15, 14), MAT.ovenGlass);
  procCup.position.set(toX(0.24), 1.21, toZ(6.32));
  groups.fixtures.add(procCup);

  // 7. Fogão 4 Bocas Inox Brastemp + Depurador Slim Inox (Parede Sul da Ampliação, Y = 6.48, X = 0.90..1.48)
  addBox(groups.fixtures, 0.90, 0.04, 5.88, 0.58, 0.84, 0.60, MAT.brushedInox, true, true);
  addBox(groups.fixtures, 0.90, 0.88, 5.88, 0.58, 0.02, 0.60, MAT.brushedInox, true, true); // mesa inox
  // 4 bocas / trempes pretas
  for (const [bx, bz] of [[1.05, 6.04], [1.33, 6.04], [1.05, 6.32], [1.33, 6.32]]) {
    addBox(groups.fixtures, bx - 0.08, 0.90, bz - 0.08, 0.16, 0.02, 0.16, MAT.matteBlack, false, false);
  }
  // Panela inox + chaleira sobre as bocas (toque fiel à foto 1 e 4)
  const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.09, 0.12, 18), MAT.brushedInox);
  pan.position.set(toX(1.06), 0.98, toZ(6.05));
  pan.castShadow = true;
  groups.fixtures.add(pan);
  const kettle = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), MAT.chrome);
  kettle.scale.set(1, 0.8, 1);
  kettle.position.set(toX(1.33), 0.97, toZ(6.05));
  groups.fixtures.add(kettle);
  // Painel de 5 botões frontais + porta do forno com vidro fumê espelhado + puxador inox
  for (let i = 0; i < 5; i++) {
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 12), MAT.matteBlack);
    k.rotation.x = Math.PI / 2;
    k.position.set(toX(0.99 + i * 0.10), 0.82, toZ(5.87));
    groups.fixtures.add(k);
  }
  addBox(groups.fixtures, 0.93, 0.22, 5.865, 0.52, 0.54, 0.02, MAT.brushedInox, false, true); // moldura forno
  addBox(groups.fixtures, 0.98, 0.30, 5.858, 0.42, 0.36, 0.015, MAT.ovenGlass, false, false); // vidro forno
  addBox(groups.fixtures, 0.99, 0.71, 5.835, 0.40, 0.02, 0.03, MAT.chrome, false, false); // puxador forno
  // Depurador de Ar Slim Inox (fixado na parede Y = 6.48 acima do fogão)
  addBox(groups.fixtures, 0.86, 1.56, 6.00, 0.66, 0.10, 0.48, MAT.brushedInox, true, true);
  addBox(groups.fixtures, 0.86, 1.56, 5.99, 0.66, 0.06, 0.02, MAT.darkInox, false, false);
  addBox(groups.fixtures, 0.92, 1.552, 6.06, 0.54, 0.01, 0.34, MAT.matteBlack, false, false); // grade inferior

  // 8. Balcão / Aparador Baixo de Café (Parede Sul da parte principal, Y = 5.53, X = 2.66..3.64)
  addBox(groups.fixtures, 2.66, 0.04, 5.16, 0.98, 0.82, 0.37, MAT.kitchenWood, true, true);
  for (const cx of [2.68, 3.01, 3.33]) {
    addBox(groups.fixtures, cx, 0.08, 5.145, 0.30, 0.74, 0.018, MAT.kitchenWood, false, true);
    addBox(groups.fixtures, cx + 0.07, 0.76, 5.13, 0.16, 0.014, 0.018, MAT.chrome, false, false);
  }
  // Cafeteira + Chaleira elétrica pretas + garrafa térmica sobre o balcão de café
  addBox(groups.fixtures, 3.06, 0.86, 5.24, 0.18, 0.28, 0.22, MAT.matteBlack, true, true); // cafeteira
  const elecKettle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.22, 14), MAT.matteBlack);
  elecKettle.position.set(toX(3.38), 0.97, toZ(5.32));
  elecKettle.castShadow = true;
  groups.fixtures.add(elecKettle);
  const thermos = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.045, 0.28, 14), MAT.foliage);
  thermos.position.set(toX(3.54), 1.00, toZ(5.40));
  groups.fixtures.add(thermos);

  // 9. Banqueta Alta de Madeira sob o Balcão Americano (lado Cozinha, X = 3.68, Y = 4.45)
  addBox(groups.fixtures, 3.54, 0.65, 4.28, 0.34, 0.035, 0.34, MAT.darkWood, true, true); // assento
  addBox(groups.fixtures, 3.54, 0.68, 4.28, 0.035, 0.32, 0.34, MAT.darkWood, true, true); // encosto
  for (const [lx, lz] of [[3.56, 4.30], [3.84, 4.30], [3.56, 4.58], [3.84, 4.58]]) {
    addBox(groups.fixtures, lx, 0.0, lz, 0.032, 0.65, 0.032, MAT.darkWood, true, true);
  }
  addBox(groups.fixtures, 3.56, 0.22, 4.30, 0.30, 0.025, 0.025, MAT.darkWood, false, false);
  addBox(groups.fixtures, 3.56, 0.22, 4.58, 0.30, 0.025, 0.025, MAT.darkWood, false, false);

  // Colisores da Cozinha (mantendo corredores amplos para 1ª pessoa)
  colliders.push({ minX: 1.94, maxX: 3.98, minZ: 3.48, maxZ: 4.14 }); // bancada pia
  colliders.push({ minX: 1.18, maxX: 1.98, minZ: 3.48, maxZ: 4.30 }); // geladeira
  colliders.push({ minX: 0.05, maxX: 0.56, minZ: 4.24, maxZ: 5.12 }); // cristaleira
  colliders.push({ minX: 0.05, maxX: 0.71, minZ: 5.20, maxZ: 5.86 }); // freezer
  colliders.push({ minX: 0.86, maxX: 1.52, minZ: 5.84, maxZ: 6.52 }); // fogão
  colliders.push({ minX: 2.62, maxX: 3.68, minZ: 5.11, maxZ: 5.56 }); // balcão café

  // Área de Serviço reformada (integrada ao antigo W.C.): tanque duplo + máquina de lavar
  addBox(groups.fixtures, 0.14, 0.45, 6.70, 0.92, 0.42, 0.55, MAT.porcelain);
  addBox(groups.fixtures, 1.12, 0, 6.70, 0.58, 0.86, 0.56, MAT.porcelain);

  // Banho Social: bancada + cuba + espelho reflexivo + vaso + bidê + box vidro
  addBox(groups.fixtures, 8.52, 0.72, 3.45, 0.50, 0.12, 0.95, MAT.counter);
  addBox(groups.fixtures, 8.99, 0.98, 3.50, 0.025, 0.95, 0.85, MAT.mirror, false, false);
  addBox(groups.fixtures, 7.12, 0, 3.48, 0.52, 0.42, 0.36, MAT.porcelain);
  addBox(groups.fixtures, 7.12, 0.42, 3.48, 0.18, 0.36, 0.36, MAT.porcelain);
  addBox(groups.fixtures, 7.12, 0, 2.80, 0.46, 0.38, 0.32, MAT.porcelain);
  addBox(groups.fixtures, 8.22, 0, 2.42, 0.02, 1.95, 0.88, MAT.glass, false, false);

  // Banho Suíte: bancada + espelho reflexivo + bidê + vaso + box vidro
  addBox(groups.fixtures, 11.98, 0.72, 5.75, 0.48, 0.12, 0.82, MAT.counter);
  addBox(groups.fixtures, 11.98, 0.98, 5.80, 0.025, 0.95, 0.74, MAT.mirror, false, false);
  addBox(groups.fixtures, 12.00, 0, 6.70, 0.46, 0.38, 0.32, MAT.porcelain);
  addBox(groups.fixtures, 12.00, 0, 7.28, 0.52, 0.42, 0.36, MAT.porcelain);
  addBox(groups.fixtures, 12.00, 0.42, 7.28, 0.18, 0.36, 0.36, MAT.porcelain);
  addBox(groups.fixtures, 11.98, 0, 7.80, 1.30, 1.95, 0.02, MAT.glass, false, false);

  // Banco de alvenaria revestida com cerâmica amadeirada ripada + almofada marrom (0,45 × 2,10 m)
  addBox(groups.fixtures, 8.575, 0, 0.15, 0.45, 0.46, 2.10, MAT.varandaWoodTile, true, true);
  addBox(groups.fixtures, 8.60, 0.46, 0.35, 0.38, 0.045, 1.72, MAT.benchCushion, true, true);
  // Painel de revestimento amadeirado ripado na parede do fundo da Varanda (lado externo do Banho Social)
  addBox(groups.fixtures, 7.075, 0, 2.235, 1.95, 1.90, 0.02, MAT.varandaWoodTile, false, true);
  addBox(groups.fixtures, 8.20, 1.90, 2.235, 0.825, CEILING_H - 1.90, 0.02, MAT.varandaWoodTile, false, true);
  addBox(groups.fixtures, 7.075, 2.40, 2.235, 1.125, CEILING_H - 2.40, 0.02, MAT.varandaWoodTile, false, true);
  colliders.push({ minX: 8.48, maxX: 9.08, minZ: 0.10, maxZ: 2.30 });
}
buildFixtures3D();

// === 6B. REDE DE PROTEÇÃO INFANTIL/PET NA VARANDA (MALHA LOSANGULAR 5×5 cm + CORDA PERIMETRAL + ESTRELINHAS) ===
let varandaFairyMat = null;
let varandaFairyLight = null;
function buildVarandaSafetyNet() {
  const netGroup = new THREE.Group();
  netGroup.name = 'varanda-safety-net';

  function makeSafetyNetTexture(repX, repY) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);

    // Fios pretos diagonais formando losango perfeito 5×5 cm (célula 7,1 cm)
    ctx.strokeStyle = 'rgba(20, 22, 26, 0.96)';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 128);
    ctx.lineTo(128, 0);
    ctx.lineTo(256, 128);
    ctx.lineTo(128, 256);
    ctx.closePath();
    ctx.stroke();

    // Nós sutis nos cruzamentos da malha (fiel à foto)
    ctx.fillStyle = 'rgba(14, 16, 20, 0.98)';
    for (const [kx, ky] of [[128, 0], [128, 256], [0, 128], [256, 128]]) {
      ctx.beginPath();
      ctx.arc(kx, ky, 9, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repX, repY);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const netY0 = 0.46; // topo exato da mureta da varanda
  const netY1 = CEILING_H - 0.01;
  const netH = netY1 - netY0;
  const cornerX = 9.09; // eixo da mureta lateral direita (9.025..9.175)
  const cornerZ = 0.08; // eixo da mureta superior (0.00..0.15)
  const northW = cornerX - 7.075; // 2.015 m
  const eastW = 2.24 - cornerZ;   // 2.16 m
  const cellSize = 0.072; // malha real ~5×5 cm (diagonal ~7,2 cm)

  // Painel Norte da rede (frente da varanda)
  const northMat = new THREE.MeshStandardMaterial({
    map: makeSafetyNetTexture(northW / cellSize, netH / cellSize),
    transparent: true,
    alphaTest: 0.22,
    side: THREE.DoubleSide,
    roughness: 0.86,
  });
  const northNet = new THREE.Mesh(new THREE.PlaneGeometry(northW, netH), northMat);
  northNet.position.set(toX(7.075 + northW / 2), netY0 + netH / 2, toZ(cornerZ));
  netGroup.add(northNet);

  // Painel Leste da rede (lateral sobre o banco da varanda)
  const eastMat = new THREE.MeshStandardMaterial({
    map: makeSafetyNetTexture(eastW / cellSize, netH / cellSize),
    transparent: true,
    alphaTest: 0.22,
    side: THREE.DoubleSide,
    roughness: 0.86,
  });
  const eastNet = new THREE.Mesh(new THREE.PlaneGeometry(eastW, netH), eastMat);
  eastNet.rotation.y = Math.PI / 2;
  eastNet.position.set(toX(cornerX), netY0 + netH / 2, toZ(cornerZ + eastW / 2));
  netGroup.add(eastNet);

  // Corda perimetral preta tensionada + cabo vertical no canto externo (exatamente como na foto)
  const ropeMat = new THREE.MeshStandardMaterial({ color: '#181a1e', roughness: 0.82 });
  function addRope(x1, y1, z1, x2, y2, z2, radius = 0.0055) {
    const p1 = new THREE.Vector3(toX(x1), y1, toZ(z1));
    const p2 = new THREE.Vector3(toX(x2), y2, toZ(z2));
    const len = p1.distanceTo(p2);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 8), ropeMat);
    cyl.position.copy(p1).add(p2).multiplyScalar(0.5);
    cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize());
    netGroup.add(cyl);
  }
  // Canto vertical externo + laterais encostadas nas paredes
  addRope(cornerX, netY0, cornerZ, cornerX, netY1, cornerZ, 0.007);
  addRope(7.08, netY0, cornerZ, 7.08, netY1, cornerZ, 0.0055);
  addRope(cornerX, netY0, 2.235, cornerX, netY1, 2.235, 0.0055);
  // Bordas superior e inferior (Norte e Leste)
  addRope(7.075, netY1 - 0.01, cornerZ, cornerX, netY1 - 0.01, cornerZ, 0.006);
  addRope(7.075, netY0 + 0.01, cornerZ, cornerX, netY0 + 0.01, cornerZ, 0.006);
  addRope(cornerX, netY1 - 0.01, cornerZ, cornerX, netY1 - 0.01, 2.24, 0.006);
  addRope(cornerX, netY0 + 0.01, cornerZ, cornerX, netY0 + 0.01, 2.24, 0.006);

  // Ganchos metálicos discretos (pitões) no topo e base
  for (let gx = 7.20; gx <= 9.00; gx += 0.36) {
    addBox(netGroup, gx, netY1 - 0.025, cornerZ - 0.01, 0.012, 0.025, 0.02, MAT.chrome, false, false);
  }
  for (let gz = 0.24; gz <= 2.10; gz += 0.36) {
    addBox(netGroup, cornerX - 0.01, netY1 - 0.025, gz, 0.02, 0.025, 0.012, MAT.chrome, false, false);
  }

  // Pisca-pisca de estrelinhas penduradas no alto da rede (detalhe fiel às fotos da varanda!)
  varandaFairyMat = new THREE.MeshStandardMaterial({
    color: '#f7f5ee',
    emissive: '#ffcf70',
    emissiveIntensity: 0.08,
    roughness: 0.35,
  });
  const wireMat = new THREE.MeshStandardMaterial({ color: '#d8d5cc', roughness: 0.5 });

  function makeStarOutlineGeo(outerR = 0.055, innerR = 0.024) {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.08);
    return new THREE.TubeGeometry(curve, 40, 0.0045, 6, true);
  }
  const starGeoLarge = makeStarOutlineGeo(0.056, 0.025);
  const starGeoSmall = makeStarOutlineGeo(0.036, 0.016);

  const starDrops = [
    // Face Norte
    { x: 7.45, z: cornerZ + 0.02, len: 0.44, big: true, rotY: 0 },
    { x: 7.88, z: cornerZ + 0.02, len: 0.28, big: false, rotY: 0 },
    { x: 8.32, z: cornerZ + 0.02, len: 0.48, big: true, rotY: 0 },
    { x: 8.75, z: cornerZ + 0.02, len: 0.32, big: false, rotY: 0 },
    // Face Leste
    { x: cornerX - 0.02, z: 0.48, len: 0.46, big: true, rotY: Math.PI / 2 },
    { x: cornerX - 0.02, z: 0.98, len: 0.30, big: false, rotY: Math.PI / 2 },
    { x: cornerX - 0.02, z: 1.52, len: 0.44, big: true, rotY: Math.PI / 2 },
  ];
  for (const d of starDrops) {
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.0018, d.len, 6), wireMat);
    wire.position.set(toX(d.x), netY1 - d.len / 2, toZ(d.z));
    netGroup.add(wire);
    const star = new THREE.Mesh(d.big ? starGeoLarge : starGeoSmall, varandaFairyMat);
    star.position.set(toX(d.x), netY1 - d.len - (d.big ? 0.04 : 0.025), toZ(d.z));
    star.rotation.y = d.rotY;
    netGroup.add(star);
  }

  varandaFairyLight = new THREE.PointLight('#ffd27d', 0.0, 4.5, 1.8);
  varandaFairyLight.position.set(toX(8.45), 2.25, toZ(0.65));
  netGroup.add(varandaFairyLight);

  groups.structure.add(netGroup);
}
buildVarandaSafetyNet();

// === 7. CORTINAS COM DOBRAS 3D + MOBILIÁRIO REAL ===
function addPleatedCurtain(x, z, width, along = 'x') {
  const folds = Math.max(6, Math.round(width * 10));
  const step = width / folds;
  for (let i = 0; i < folds; i++) {
    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(step * 0.52, step * 0.56, CEILING_H - 0.06, 10),
      MAT.curtain
    );
    if (along === 'x') {
      cyl.position.set(toX(x + step * (i + 0.5)), (CEILING_H - 0.06) / 2 + 0.02, toZ(z));
    } else {
      cyl.position.set(toX(x), (CEILING_H - 0.06) / 2 + 0.02, toZ(z + step * (i + 0.5)));
    }
    cyl.castShadow = true;
    cyl.receiveShadow = true;
    groups.furniture.add(cyl);
  }
}

function addBed3D(x, z, w, d, headSide = 'bottom') {
  addBox(groups.furniture, x, 0.06, z, w, 0.24, d, MAT.bedFrame);
  addBox(groups.furniture, x + 0.03, 0.30, z + 0.03, w - 0.06, 0.22, d - 0.06, MAT.duvet);

  if (headSide === 'bottom') {
    addBox(groups.furniture, x, 0, z + d - 0.08, w, 1.05, 0.08, MAT.darkWood);
    addBox(groups.furniture, x + 0.14, 0.52, z + d - 0.46, w * 0.40, 0.14, 0.34, MAT.accentPillow);
    addBox(groups.furniture, x + w - 0.14 - w * 0.40, 0.52, z + d - 0.46, w * 0.40, 0.14, 0.34, MAT.accentPillow);
  } else if (headSide === 'left') {
    addBox(groups.furniture, x, 0, z, 0.08, 1.00, d, MAT.darkWood);
    addBox(groups.furniture, x + 0.12, 0.52, z + 0.14, 0.34, 0.14, d * 0.40, MAT.accentPillow);
    addBox(groups.furniture, x + 0.12, 0.52, z + d - 0.14 - d * 0.40, 0.34, 0.14, d * 0.40, MAT.accentPillow);
  } else if (headSide === 'right') {
    addBox(groups.furniture, x + w - 0.08, 0, z, 0.08, 1.00, d, MAT.darkWood);
    addBox(groups.furniture, x + w - 0.46, 0.52, z + 0.18, 0.34, 0.14, d - 0.36, MAT.accentPillow);
  }
}

function buildFurniture3D() {
  // === LIVING REAL (conforme fotos extra.jpg e sala1-sala6) ===
  // Tapete bege texturizado na frente do sofá
  addBox(groups.furniture, 4.78, 0.01, 2.75, 1.45, 0.015, 1.95, MAT.rug, false, true);

  // Sofá bege detalhado (assentos separados + encostos + almofadas decorativas)
  addBox(groups.furniture, 6.00, 0.06, 2.45, 0.90, 0.22, 2.15, MAT.sofa); // base
  for (let i = 0; i < 3; i++) {
    addBox(groups.furniture, 6.02, 0.28, 2.63 + i * 0.60, 0.68, 0.14, 0.57, MAT.sofa); // almofadas assento
    addBox(groups.furniture, 6.66, 0.42, 2.63 + i * 0.60, 0.22, 0.42, 0.56, MAT.sofa); // almofadas encosto
  }
  // Braços do sofá
  addBox(groups.furniture, 6.00, 0.28, 2.45, 0.90, 0.34, 0.17, MAT.sofa);
  addBox(groups.furniture, 6.00, 0.28, 4.43, 0.90, 0.34, 0.17, MAT.sofa);
  // Almofadas decorativas
  addBox(groups.furniture, 6.50, 0.43, 2.75, 0.14, 0.30, 0.32, MAT.pillowLight);
  addBox(groups.furniture, 6.50, 0.43, 3.38, 0.14, 0.30, 0.32, MAT.pillowRed);
  addBox(groups.furniture, 6.50, 0.43, 3.98, 0.14, 0.30, 0.32, MAT.pillowLight);

  // Poltrona bege no canto perto da varanda + prateleiras brancas + nicho de gato
  addBox(groups.furniture, 5.78, 0.06, 0.26, 0.85, 0.34, 0.80, MAT.sofa);
  addBox(groups.furniture, 5.78, 0.40, 0.26, 0.85, 0.44, 0.22, MAT.sofa);
  addBox(groups.furniture, 5.38, 1.38, 0.16, 1.05, 0.04, 0.24, MAT.whiteWood);
  addBox(groups.furniture, 5.95, 1.76, 0.16, 0.92, 0.04, 0.24, MAT.whiteWood);
  // Nicho branco de gato (sala4.jpg)
  addBox(groups.furniture, 5.20, 1.92, 0.16, 0.46, 0.38, 0.30, MAT.whiteWood);

  // Cortinas com dobras 3D na janela superior e na porta da varanda
  addPleatedCurtain(3.22, 0.20, 1.52, 'x');
  addPleatedCurtain(6.86, 0.18, 0.42, 'z');
  addPleatedCurtain(6.86, 1.84, 0.40, 'z');

  // Mesa de jantar com tampo de vidro + 4 cadeiras bege com pés de madeira
  addBox(groups.furniture, 3.45, 0.74, 0.55, 1.30, 0.025, 0.95, MAT.glass);
  addBox(groups.furniture, 3.98, 0.0, 0.90, 0.24, 0.74, 0.24, MAT.graniteBlack);
  for (const [cx, cz] of [[3.80, 0.32], [4.40, 0.32], [3.80, 1.56], [4.40, 1.56]]) {
    addBox(groups.furniture, cx - 0.18, 0.44, cz, 0.36, 0.05, 0.34, MAT.sofa);
    const backZ = cz < 1.0 ? cz : cz + 0.30;
    addBox(groups.furniture, cx - 0.18, 0.48, backZ, 0.36, 0.46, 0.04, MAT.sofa);
    for (const [lx, lz] of [[-0.16, 0.02], [0.13, 0.02], [-0.16, 0.29], [0.13, 0.29]]) {
      addBox(groups.furniture, cx + lx, 0, cz + lz, 0.035, 0.44, 0.035, MAT.darkWood);
    }
  }

  // Rack baixo branco/preto + TV ligada na parede esquerda (ao lado da porta social)
  addBox(groups.furniture, 1.52, 0.04, 0.48, 0.42, 0.46, 1.68, MAT.whiteWood);
  addBox(groups.furniture, 1.93, 0.10, 0.56, 0.02, 0.32, 0.65, MAT.graniteBlack);
  addBox(groups.furniture, 1.93, 0.10, 1.40, 0.02, 0.32, 0.65, MAT.graniteBlack);
  // TV com moldura fina e tela iluminada
  addBox(groups.furniture, 1.51, 1.00, 0.70, 0.04, 0.76, 1.26, MAT.graniteBlack);
  addBox(groups.furniture, 1.55, 1.03, 0.73, 0.01, 0.70, 1.20, MAT.tvScreen, false, false);

  // Aparador branco com pés de madeira + 2 banquetas + 2 quadros botânicos (sala2/sala3)
  addBox(groups.furniture, 2.35, 0.64, 2.98, 1.45, 0.14, 0.36, MAT.whiteWood);
  for (const [px, pz] of [[2.42, 3.04], [3.70, 3.04], [2.42, 3.26], [3.70, 3.26]]) {
    addBox(groups.furniture, px, 0.0, pz, 0.05, 0.64, 0.05, MAT.darkWood);
  }
  addBox(groups.furniture, 2.65, 0.0, 3.00, 0.36, 0.44, 0.32, MAT.pillowLight);
  addBox(groups.furniture, 3.10, 0.0, 3.00, 0.36, 0.44, 0.32, MAT.pillowLight);
  // 2 quadros verticais sobre o aparador
  for (const qx of [2.52, 3.12]) {
    addBox(groups.furniture, qx, 1.32, 3.31, 0.46, 0.64, 0.03, MAT.darkWood);
    addBox(groups.furniture, qx + 0.04, 1.36, 3.295, 0.38, 0.56, 0.01, MAT.paintingBotanic, false, false);
  }

  // Quadro grande colorido na parede de fundo do Living (sala1.jpg)
  addBox(groups.furniture, 5.05, 1.32, 5.51, 1.12, 0.76, 0.035, MAT.darkWood);
  addBox(groups.furniture, 5.10, 1.37, 5.495, 1.02, 0.66, 0.01, MAT.paintingMain, false, false);

  // Varanda (mesinha redonda de vidro com borda bronze + vasinho + 2 cadeiras de tela cinza)
  const tblRim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.03, 24), MAT.bronzeMetal);
  tblRim.position.set(toX(8.18), 0.56, toZ(0.68));
  tblRim.castShadow = true;
  groups.furniture.add(tblRim);
  const tblGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.034, 24), MAT.glass);
  tblGlass.position.set(toX(8.18), 0.562, toZ(0.68));
  groups.furniture.add(tblGlass);
  const tblLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.16, 0.55, 12), MAT.bronzeMetal);
  tblLeg.position.set(toX(8.18), 0.275, toZ(0.68));
  groups.furniture.add(tblLeg);
  // Vasinho de planta na mesinha
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.11, 12), MAT.accentPillow);
  pot.position.set(toX(8.22), 0.63, toZ(0.64));
  groups.furniture.add(pot);
  const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08, 1), MAT.foliage);
  leaf.position.set(toX(8.22), 0.72, toZ(0.64));
  groups.furniture.add(leaf);

  for (const cz of [1.15, 1.72]) {
    addBox(groups.furniture, 7.55, 0.40, cz, 0.50, 0.035, 0.46, MAT.chairMesh);
    addBox(groups.furniture, 7.55, 0.42, cz, 0.035, 0.48, 0.46, MAT.chairMesh);
    // Braços e pés marrom-bronze
    addBox(groups.furniture, 7.55, 0.56, cz, 0.48, 0.025, 0.025, MAT.bronzeMetal);
    addBox(groups.furniture, 7.55, 0.56, cz + 0.435, 0.48, 0.025, 0.025, MAT.bronzeMetal);
    for (const [lx, lz] of [[0.03, 0.03], [0.44, 0.03], [0.03, 0.40], [0.44, 0.40]]) {
      addBox(groups.furniture, 7.55 + lx, 0, cz + lz, 0.025, 0.40, 0.025, MAT.bronzeMetal);
    }
  }

  // Suíte: Cama Queen + 2 criados-mudos
  addBed3D(10.35, 3.50, 1.60, 2.00, 'bottom');
  addBox(groups.furniture, 9.82, 0, 5.05, 0.45, 0.50, 0.42, MAT.darkWood);
  addBox(groups.furniture, 12.03, 0, 5.05, 0.45, 0.50, 0.42, MAT.darkWood);

  // === ESCRITÓRIO (QUARTO 2 — conforme fotos de assets/escritorio) ===
  // 1. Cortina marrom/taupe com varão cromado e ilhoses na janela Sul (Y = 8.55)
  {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.98, 12), MAT.chrome);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(toX(9.92), 2.28, toZ(8.56));
    groups.furniture.add(rod);
    for (const fx of [8.92, 10.92]) {
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), MAT.chrome);
      finial.position.set(toX(fx), 2.28, toZ(8.56));
      groups.furniture.add(finial);
    }
    // Dobras 3D da cortina cobrindo a parte principal/direita da janela (como nas fotos 4 e 5)
    const cWidth = 1.46;
    const cFolds = 14;
    const cStep = cWidth / cFolds;
    for (let i = 0; i < cFolds; i++) {
      const cx = 8.98 + cStep * (i + 0.5);
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(cStep * 0.56, cStep * 0.62, 2.20, 10), MAT.officeCurtain);
      cyl.position.set(toX(cx), 1.16, toZ(8.55));
      cyl.castShadow = true;
      cyl.receiveShadow = true;
      groups.furniture.add(cyl);
      if (i % 2 === 0) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.005, 6, 12), MAT.chrome);
        ring.position.set(toX(cx), 2.26, toZ(8.55));
        groups.furniture.add(ring);
      }
    }
  }

  // 2. Sofá-cama bege com manta terracota e almofadas (sob a janela, X = 9.05..10.95, Y = 7.56..8.48)
  addBox(groups.furniture, 9.05, 0.06, 7.56, 1.90, 0.26, 0.92, MAT.sofa, true, true); // base
  addBox(groups.furniture, 9.05, 0.32, 8.20, 1.90, 0.52, 0.28, MAT.sofa, true, true); // encosto
  addBox(groups.furniture, 9.05, 0.32, 7.56, 0.20, 0.32, 0.92, MAT.sofa, true, true); // braço direito (Oeste)
  addBox(groups.furniture, 10.75, 0.32, 7.56, 0.20, 0.32, 0.92, MAT.sofa, true, true); // braço esquerdo (Leste)
  addBox(groups.furniture, 9.25, 0.32, 7.58, 1.50, 0.14, 0.62, MAT.sofa, true, true); // assento
  // Manta protetora terracota-rosada cobrindo o assento (como nas fotos 2-5)
  addBox(groups.furniture, 9.27, 0.455, 7.56, 1.46, 0.035, 0.64, MAT.sofaThrow, true, true);
  addBox(groups.furniture, 9.27, 0.34, 7.545, 1.46, 0.13, 0.025, MAT.sofaThrow, false, true);
  // Almofadas decorativas (floral clara, azul estampada e apoio bordô)
  addBox(groups.furniture, 9.38, 0.49, 7.98, 0.38, 0.32, 0.15, MAT.pillowFloral, true, true);
  addBox(groups.furniture, 9.95, 0.49, 7.98, 0.36, 0.30, 0.14, MAT.pillowBlue, true, true);
  addBox(groups.furniture, 10.42, 0.50, 8.02, 0.26, 0.22, 0.16, MAT.pillowRed, true, true);

  // 3. Tapete infantil azul com foguetes e planetas (sob a cadeira e escrivaninha)
  addBox(groups.furniture, 9.08, 0.009, 6.32, 1.12, 0.012, 0.80, MAT.spaceRug, false, true);

  // 4. Escrivaninha branca com prateleira elevada e gaveteiro 4 gavetas (Parede Norte, X = 9.00..10.48, Y = 5.73..6.34)
  addBox(groups.furniture, 9.00, 0.0, 5.73, 0.035, 0.74, 0.61, MAT.whiteWood, true, true); // lateral esq
  addBox(groups.furniture, 9.035, 0.34, 5.74, 0.99, 0.38, 0.02, MAT.whiteWood, false, true); // painel fundo
  addBox(groups.furniture, 10.02, 0.0, 5.73, 0.46, 0.74, 0.61, MAT.whiteWood, true, true); // gaveteiro 4 gavetas
  for (let g = 0; g < 4; g++) {
    const gy = 0.04 + g * 0.17;
    addBox(groups.furniture, 10.04, gy, 6.34, 0.42, 0.155, 0.018, MAT.whiteWood, false, true);
    addBox(groups.furniture, 10.19, gy + 0.075, 6.36, 0.12, 0.014, 0.018, MAT.chrome, false, false);
  }
  addBox(groups.furniture, 9.00, 0.72, 5.73, 1.48, 0.03, 0.62, MAT.whiteWood, true, true); // tampo principal
  // Prateleira elevada (nicho para monitor e impressora)
  addBox(groups.furniture, 9.00, 0.75, 5.73, 0.025, 0.13, 0.31, MAT.whiteWood, false, true);
  addBox(groups.furniture, 9.98, 0.75, 5.73, 0.025, 0.13, 0.31, MAT.whiteWood, false, true);
  addBox(groups.furniture, 10.455, 0.75, 5.73, 0.025, 0.13, 0.31, MAT.whiteWood, false, true);
  addBox(groups.furniture, 9.00, 0.88, 5.73, 1.48, 0.025, 0.32, MAT.whiteWood, true, true); // tampo elevado
  addBox(groups.furniture, 10.05, 0.755, 5.80, 0.34, 0.055, 0.23, MAT.pillowBlue, false, true); // pacote papel A4
  // Setup de trabalho: Monitor + 2 caixas de som + Impressora Canon + Notebook + Teclado/Mouse
  addBox(groups.furniture, 9.60, 0.905, 5.82, 0.06, 0.09, 0.06, MAT.matteBlack, false, false); // haste monitor
  addBox(groups.furniture, 9.52, 0.905, 5.80, 0.22, 0.015, 0.14, MAT.matteBlack, false, false); // base monitor
  addBox(groups.furniture, 9.33, 0.98, 5.84, 0.60, 0.35, 0.03, MAT.matteBlack, true, true); // monitor
  addBox(groups.furniture, 9.35, 1.00, 5.872, 0.56, 0.31, 0.008, MAT.ovenGlass, false, false); // tela
  // 2 caixas de som pretas com cone amarelo (como na foto 1)
  for (const sx of [9.18, 9.96]) {
    addBox(groups.furniture, sx, 0.905, 5.79, 0.11, 0.18, 0.13, MAT.matteBlack, true, true);
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.01, 14), MAT.limeAccent);
    cone.rotation.x = Math.PI / 2;
    cone.position.set(toX(sx + 0.055), 0.96, toZ(5.922));
    groups.furniture.add(cone);
  }
  // Impressora multifuncional Canon preta
  addBox(groups.furniture, 10.10, 0.905, 5.75, 0.37, 0.16, 0.28, MAT.matteBlack, true, true);
  addBox(groups.furniture, 10.16, 1.06, 5.76, 0.24, 0.11, 0.02, MAT.matteBlack, false, false); // suporte papel
  // Notebook + teclado + mouse no tampo principal
  addBox(groups.furniture, 9.07, 0.75, 6.04, 0.34, 0.024, 0.23, MAT.matteBlack, true, true); // notebook
  addBox(groups.furniture, 9.48, 0.75, 6.08, 0.38, 0.016, 0.14, MAT.matteBlack, false, true); // teclado
  addBox(groups.furniture, 9.91, 0.75, 6.13, 0.06, 0.02, 0.09, MAT.matteBlack, false, true); // mouse

  // 5. Cadeira ergonômica preta em tela mesh (X = 9.56, Y = 6.66)
  {
    const chairX = 9.56;
    const chairZ = 6.66;
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.40, 12), MAT.matteBlack);
    piston.position.set(toX(chairX), 0.24, toZ(chairZ));
    groups.furniture.add(piston);
    for (let i = 0; i < 5; i++) {
      const ang = (i * Math.PI * 2) / 5;
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.03, 0.04), MAT.matteBlack);
      leg.position.set(toX(chairX + Math.cos(ang) * 0.14), 0.05, toZ(chairZ + Math.sin(ang) * 0.14));
      leg.rotation.y = -ang;
      groups.furniture.add(leg);
    }
    addBox(groups.furniture, chairX - 0.23, 0.44, chairZ - 0.22, 0.46, 0.06, 0.44, MAT.matteBlack, true, true); // assento
    addBox(groups.furniture, chairX - 0.25, 0.50, chairZ - 0.14, 0.04, 0.18, 0.26, MAT.matteBlack, false, true); // braço esq
    addBox(groups.furniture, chairX + 0.21, 0.50, chairZ - 0.14, 0.04, 0.18, 0.26, MAT.matteBlack, false, true); // braço dir
    addBox(groups.furniture, chairX - 0.22, 0.50, chairZ + 0.19, 0.44, 0.52, 0.045, MAT.matteBlack, true, true); // encosto mesh
  }

  // 6. Armário baixo branco + Amplificador Marshall + Mochila (Parede Oeste, X = 8.15..8.58, Y = 7.48..8.44)
  addBox(groups.furniture, 8.15, 0.0, 7.48, 0.42, 0.68, 0.94, MAT.whiteWood, true, true);
  addBox(groups.furniture, 8.57, 0.03, 7.50, 0.018, 0.62, 0.44, MAT.whiteWood, false, true);
  addBox(groups.furniture, 8.57, 0.03, 7.96, 0.018, 0.62, 0.44, MAT.whiteWood, false, true);
  // Amplificador de guitarra Marshall (como nas fotos 4 e 5)
  addBox(groups.furniture, 8.17, 0.68, 7.96, 0.36, 0.46, 0.46, MAT.matteBlack, true, true);
  addBox(groups.furniture, 8.532, 0.69, 7.97, 0.01, 0.44, 0.44, MAT.marshallFront, false, false);
  // Umidificador branco pequeno ao lado do amplificador + mochila preta encostada perto da porta
  const hum = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.22, 16), MAT.porcelain);
  hum.position.set(toX(8.34), 0.79, toZ(7.72));
  groups.furniture.add(hum);
  addBox(groups.furniture, 8.17, 0.0, 6.72, 0.18, 0.42, 0.32, MAT.matteBlack, true, true); // mochila

  // Colisores do Escritório (passagem livre da porta até o centro, escrivaninha e estante)
  colliders.push({ minX: 8.96, maxX: 10.52, minZ: 5.70, maxZ: 6.38 }); // escrivaninha
  colliders.push({ minX: 9.00, maxX: 11.00, minZ: 7.50, maxZ: 8.56 }); // sofá-cama
  colliders.push({ minX: 8.12, maxX: 8.62, minZ: 7.44, maxZ: 8.50 }); // armário baixo + Marshall

  // === QUARTO DA CRIANÇA (QUARTO 3 — conforme fotos de assets/primeiro quarto) ===
  // 1. Cortina infantil estampada curta (varão cromado + 2 folhas abertas no centro da janela)
  {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 2.08, 12), MAT.chrome);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(toX(6.37), 2.24, toZ(8.56));
    groups.furniture.add(rod);
    for (const fx of [5.33, 7.41]) {
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), MAT.chrome);
      finial.position.set(toX(fx), 2.24, toZ(8.56));
      groups.furniture.add(finial);
    }
    for (const [startX, spanW] of [[5.38, 0.66], [6.66, 0.70]]) {
      const folds = 7;
      const step = spanW / folds;
      for (let i = 0; i < folds; i++) {
        const cx = startX + step * (i + 0.5);
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(step * 0.55, step * 0.60, 1.36, 10), MAT.kidsCurtain);
        cyl.position.set(toX(cx), 1.54, toZ(8.55));
        cyl.castShadow = true;
        cyl.receiveShadow = true;
        groups.furniture.add(cyl);
        if (i % 2 === 0) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 12), MAT.chrome);
          ring.position.set(toX(cx), 2.22, toZ(8.55));
          groups.furniture.add(ring);
        }
      }
    }
  }

  // 2. Cama box infantil com colcha espacial (encostada na parede Leste, X = 7.02..7.95, Y = 6.46..8.24)
  addBox(groups.furniture, 7.04, 0.0, 6.48, 0.89, 0.06, 1.74, MAT.darkWood, false, true); // pezinhos/base
  addBox(groups.furniture, 7.02, 0.06, 6.46, 0.93, 0.42, 1.78, MAT.kidsBed, true, true); // box + colchão + colcha
  // Pelúcias e almofadas fofas sobre a cama + gatinho rosa no pé da cama (fotos 1 e 2)
  addBox(groups.furniture, 7.64, 0.48, 7.60, 0.24, 0.16, 0.44, MAT.pillowLight, true, true);
  for (const [px, py, pz, r, mat] of [
    [7.72, 0.58, 7.22, 0.11, MAT.darkWood],
    [7.76, 0.57, 7.45, 0.10, MAT.pillowBlue],
    [7.74, 0.59, 7.82, 0.12, MAT.sofaThrow],
    [7.74, 0.22, 6.38, 0.11, MAT.plushPink],
  ]) {
    const plush = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
    plush.position.set(toX(px), py, toZ(pz));
    plush.castShadow = true;
    groups.furniture.add(plush);
  }
  // Bola de pilates azul-marinho + almofada pinguim no canto entre a cama e a janela (X = 7.58, Y = 8.34)
  const pilatesBall = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 16), MAT.pilatesBlue);
  pilatesBall.position.set(toX(7.58), 0.28, toZ(8.34));
  pilatesBall.castShadow = true;
  groups.furniture.add(pilatesBall);
  const penguin = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), MAT.pillowFloral);
  penguin.scale.set(1, 1.15, 0.85);
  penguin.position.set(toX(7.20), 0.62, toZ(8.30));
  groups.furniture.add(penguin);

  // 3. Criado-mudo branco 2 gavetas (sob a janela ao lado da cama, X = 6.62..7.02, Y = 8.22..8.62)
  addBox(groups.furniture, 6.62, 0.0, 8.22, 0.40, 0.56, 0.40, MAT.whiteWood, true, true);
  for (const gy of [0.06, 0.30]) {
    addBox(groups.furniture, 6.64, gy, 8.205, 0.36, 0.21, 0.016, MAT.whiteWood, false, true);
    addBox(groups.furniture, 6.76, gy + 0.10, 8.19, 0.12, 0.016, 0.018, MAT.matteBlack, false, false);
  }

  // 4. Mesinha infantil de atividades + cadeirinha (sob a janela, X = 5.96..6.56, Y = 8.10..8.56)
  addBox(groups.furniture, 5.96, 0.48, 8.12, 0.60, 0.03, 0.44, MAT.whiteWood, true, true);
  for (const [lx, lz] of [[5.98, 8.14], [6.50, 8.14], [5.98, 8.50], [6.50, 8.50]]) {
    addBox(groups.furniture, lx, 0.0, lz, 0.035, 0.48, 0.035, MAT.counter, true, true);
  }
  // Cadeirinha infantil na frente da mesinha
  addBox(groups.furniture, 6.12, 0.28, 7.86, 0.28, 0.028, 0.26, MAT.counter, true, true);
  addBox(groups.furniture, 6.12, 0.30, 7.86, 0.28, 0.24, 0.028, MAT.pillowBlue, true, true);
  for (const [lx, lz] of [[6.13, 7.87], [6.37, 7.87], [6.13, 8.09], [6.37, 8.09]]) {
    addBox(groups.furniture, lx, 0.0, lz, 0.025, 0.28, 0.025, MAT.counter, false, true);
  }

  // 5. Estante organizadora branca de brinquedos (3×2 nichos, X = 5.22..5.90, Y = 8.22..8.62)
  addBox(groups.furniture, 5.22, 0.0, 8.59, 0.68, 0.80, 0.03, MAT.whiteWood, true, true); // fundo
  addBox(groups.furniture, 5.22, 0.0, 8.22, 0.68, 0.03, 0.40, MAT.whiteWood, true, true); // base
  addBox(groups.furniture, 5.22, 0.39, 8.22, 0.68, 0.025, 0.40, MAT.whiteWood, true, true); // prateleira meio
  addBox(groups.furniture, 5.22, 0.77, 8.22, 0.68, 0.03, 0.40, MAT.whiteWood, true, true); // topo
  for (const dx of [5.22, 5.44, 5.66, 5.87]) {
    addBox(groups.furniture, dx, 0.0, 8.22, 0.028, 0.80, 0.40, MAT.whiteWood, true, true);
  }
  // Caixas e jogos coloridos nos nichos
  addBox(groups.furniture, 5.26, 0.04, 8.26, 0.16, 0.24, 0.28, MAT.pillowBlue, false, true);
  addBox(groups.furniture, 5.48, 0.04, 8.26, 0.16, 0.20, 0.26, MAT.foliage, false, true);
  addBox(groups.furniture, 5.70, 0.04, 8.26, 0.15, 0.22, 0.26, MAT.toyYellow, false, true);
  addBox(groups.furniture, 5.26, 0.42, 8.26, 0.16, 0.22, 0.26, MAT.pillowRed, false, true);
  addBox(groups.furniture, 5.48, 0.42, 8.26, 0.16, 0.26, 0.26, MAT.pillowBlue, false, true);
  addBox(groups.furniture, 5.70, 0.42, 8.26, 0.15, 0.18, 0.26, MAT.sofaThrow, false, true);

  // 6. Carrinho infantil amarelo (Plasmacar / Girocar, X = 5.48, Y = 7.66)
  {
    const car = new THREE.Group();
    car.position.set(toX(5.48), 0.0, toZ(7.66));
    car.rotation.y = 0.55;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.12, 0.62), MAT.toyYellow);
    base.position.y = 0.14;
    base.castShadow = true;
    car.add(base);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.24), MAT.matteBlack);
    seat.position.set(0, 0.22, -0.10);
    car.add(seat);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.22, 8), MAT.matteBlack);
    stem.position.set(0, 0.28, 0.18);
    car.add(stem);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 8, 16), MAT.matteBlack);
    wheel.rotation.x = Math.PI / 2 - 0.3;
    wheel.position.set(0, 0.39, 0.18);
    car.add(wheel);
    groups.furniture.add(car);
  }

  // 7. Tapete azul de amarelinha espacial com foguete (X = 5.42..6.92, Y = 5.92..7.02)
  addBox(groups.furniture, 5.42, 0.009, 5.92, 1.50, 0.012, 1.10, MAT.kidsRug, false, true);

  // 8. Bateria infantil acústica sobre o tapete junto à parede Norte (X = 5.46..6.36, Y = 5.80..6.36)
  {
    // Bumbo central
    const kick = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.26, 20), MAT.drumRed);
    kick.rotation.x = Math.PI / 2;
    kick.position.set(toX(5.90), 0.22, toZ(6.02));
    kick.castShadow = true;
    groups.furniture.add(kick);
    // Dois tons sobre o bumbo
    for (const tx of [5.78, 6.02]) {
      const tom = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.12, 16), MAT.drumRed);
      tom.position.set(toX(tx), 0.52, toZ(6.02));
      tom.castShadow = true;
      groups.furniture.add(tom);
    }
    // Caixa e surdo laterais
    const snare = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 16), MAT.porcelain);
    snare.position.set(toX(6.18), 0.44, toZ(6.16));
    groups.furniture.add(snare);
    const floorTom = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.24, 16), MAT.drumRed);
    floorTom.position.set(toX(5.58), 0.26, toZ(6.14));
    floorTom.castShadow = true;
    groups.furniture.add(floorTom);
    // 2 pratos dourados em pedestais cromados
    for (const [cx, cz, cy] of [[5.52, 5.92, 0.78], [6.26, 5.94, 0.72]]) {
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, cy, 8), MAT.chrome);
      stand.position.set(toX(cx), cy / 2, toZ(cz));
      groups.furniture.add(stand);
      const cymbal = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.012, 20), MAT.cymbalGold);
      cymbal.position.set(toX(cx), cy, toZ(cz));
      cymbal.rotation.z = cx < 5.9 ? 0.15 : -0.15;
      groups.furniture.add(cymbal);
    }
  }

  // Colisores do Quarto da Criança (centro amplo livre para caminhar)
  colliders.push({ minX: 6.98, maxX: 7.98, minZ: 6.42, maxZ: 8.62 }); // cama + bola
  colliders.push({ minX: 5.18, maxX: 7.06, minZ: 8.06, maxZ: 8.66 }); // móveis sob a janela
  colliders.push({ minX: 5.40, maxX: 6.42, minZ: 5.72, maxZ: 6.40 }); // bateria infantil

  // Q. Serviço / Home Office: mesa
  addBox(groups.furniture, 2.85, 0.72, 8.05, 1.45, 0.04, 0.52, MAT.darkWood);
  addBox(groups.furniture, 2.89, 0, 8.09, 0.04, 0.72, 0.44, MAT.frame);
  addBox(groups.furniture, 4.22, 0, 8.09, 0.04, 0.72, 0.44, MAT.frame);
}
buildFurniture3D();

// === 7B. TRÊS GATOS DOMÉSTICOS 3D (TIGRADO + RAJADO E BRANCO + FILHOTE BRANCO DE OLHO AZUL) ===
const sofaSchedule = createSofaSchedule(3);
const apartmentCats = [
  createApartmentCat({
    toX,
    toZ,
    initialCoat: 'tigrado',
    startNode: 'living_rug_n',
    startHeading: 0.45,
    cruiseSpeed: 0.60,
    catName: 'Tigrado',
    scale: 1.02,
    catIndex: 0,
    sofaSchedule,
    initialStrollStops: 0, // Gato 1 faz o 1º turno de 10s no sofá logo após iniciar
  }),
  createApartmentCat({
    toX,
    toZ,
    initialCoat: 'bicolor',
    startNode: 'living_rug_s',
    startHeading: -0.65,
    cruiseSpeed: 0.64,
    catName: 'Rajado & Branco',
    scale: 0.99,
    catIndex: 1,
    sofaSchedule,
    initialStrollStops: 1, // Gato 2 passeia primeiro e assume o sofá assim que o Gato 1 descer
  }),
  createApartmentCat({
    toX,
    toZ,
    initialCoat: 'white_kitten',
    startNode: 'living_center',
    startHeading: 1.15,
    cruiseSpeed: 0.72,
    catName: 'Branco (Filhote)',
    scale: 0.66, // Filhote menorzinho e mais ágil!
    catIndex: 2,
    sofaSchedule,
    initialStrollStops: 2,
  }),
];
for (const c of apartmentCats) groups.cat.add(c.root);
let followedCatIndex = -1;
const prevCatWorldPos = apartmentCats.map((c) => c.root.position.clone());

// === 8. ILUMINAÇÃO ===
const hemiLight = new THREE.HemisphereLight('#f8fafc', '#c8c0b4', 0.72);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight('#fff6e8', 0.95);
sunLight.position.set(-14, 30, -8);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -28;
sunLight.shadow.camera.right = 28;
sunLight.shadow.camera.top = 28;
sunLight.shadow.camera.bottom = -28;
sunLight.shadow.camera.far = 90;
sunLight.shadow.bias = -0.0004;
scene.add(sunLight);

const fillLight = new THREE.DirectionalLight('#cfe0f0', 0.20);
fillLight.position.set(-10, 10, 8);
scene.add(fillLight);

// Luzes internas suaves (plafons reais)
const interiorLights = [];
for (const [lx, lz] of [[3.5, 1.8], [5.4, 3.8], [2.4, 4.5], [1.35, 5.95], [11.2, 4.0], [9.8, 7.2], [6.4, 7.2]]) {
  const pl = new THREE.PointLight('#fff0d6', 0.18, 9, 1.6);
  pl.position.set(toX(lx), CEILING_H - 0.22, toZ(lz));
  scene.add(pl);
  interiorLights.push(pl);
}

function setLighting(preset) {
  if (preset === 'day') {
    scene.background.set('#dfe8ef');
    scene.fog.color.set('#dfe8ef');
    scene.environmentIntensity = 0.28;
    sunLight.color.set('#fff6e8');
    sunLight.intensity = 0.95;
    sunLight.position.set(-8, 19, -5);
    hemiLight.intensity = 0.72;
    interiorLights.forEach((l) => (l.intensity = 0.18));
  } else if (preset === 'sunset') {
    scene.background.set('#e5d1bf');
    scene.fog.color.set('#e5d1bf');
    scene.environmentIntensity = 0.25;
    sunLight.color.set('#ffb466');
    sunLight.intensity = 1.30;
    sunLight.position.set(18, 6.5, -3.5);
    hemiLight.intensity = 0.55;
    interiorLights.forEach((l) => (l.intensity = 0.42));
  } else if (preset === 'night') {
    scene.background.set('#121822');
    scene.fog.color.set('#121822');
    scene.environmentIntensity = 0.12;
    sunLight.color.set('#64748b');
    sunLight.intensity = 0.15;
    hemiLight.intensity = 0.18;
    interiorLights.forEach((l) => (l.intensity = 1.8));
  }
  surroundings.setLighting(preset);
  if (varandaFairyMat) {
    varandaFairyMat.emissiveIntensity = preset === 'night' ? 2.4 : preset === 'sunset' ? 1.1 : 0.08;
  }
  if (varandaFairyLight) {
    varandaFairyLight.intensity = preset === 'night' ? 0.9 : preset === 'sunset' ? 0.35 : 0.0;
  }
}

// === 9. MODOS DE NAVEGAÇÃO (MAQUETE vs 1ª PESSOA) ===
let navMode = 'orbit';
let yaw = Math.PI * 0.15;
let pitch = -0.04;
let isLooking = false;
let lastMouseX = 0;
let lastMouseY = 0;
const keys = {};

const hudHelp = document.getElementById('hud-help');
const btnOrbit = document.getElementById('mode-orbit');
const btnWalk = document.getElementById('mode-walk');
const toggleCeiling = document.getElementById('toggle-ceiling');
const btnPointerLock = document.getElementById('btn-pointer-lock');
const btnFullscreen = document.getElementById('btn-fullscreen');
const btnFullscreenTop = document.getElementById('btn-fullscreen-top');
const viewport3d = document.getElementById('viewport-3d');

function updateWalkHud() {
  if (navMode !== 'walk') return;
  if (document.pointerLockElement === canvas) {
    hudHelp.innerHTML = '<span><strong>Mouse travado (360°):</strong> Mova o mouse para olhar · <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> para andar · <kbd>ESC</kbd> para soltar o mouse</span>';
    btnPointerLock.textContent = '🔓 Soltar Mouse (ESC)';
    btnPointerLock.classList.add('active');
  } else {
    hudHelp.innerHTML = '<span><strong>1ª Pessoa:</strong> <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> para andar · Arraste ou <strong>clique duplo</strong> para travar o mouse 360°</span>';
    btnPointerLock.textContent = '🎯 Travar Mouse (360°)';
    btnPointerLock.classList.remove('active');
  }
}

let playerFloorY = 0;
let currentWalkFloorIdx = 0;
let socialDoorAngle = 0;

function setNavMode(mode, startPos = null, startYaw = null, startFloorY = 0) {
  navMode = mode;
  btnOrbit.classList.toggle('active', mode === 'orbit');
  btnWalk.classList.toggle('active', mode === 'walk');
  btnPointerLock.style.display = mode === 'walk' ? 'inline-flex' : 'none';

  if (mode === 'orbit') {
    if (document.pointerLockElement === canvas) {
      document.exitPointerLock();
    }
    controls.enabled = true;
    applyWalkFov();
    groups.ceiling.visible = false;
    toggleCeiling.checked = false;
    camera.position.set(...DEFAULT_ORBIT_POS);
    controls.target.set(...DEFAULT_ORBIT_TARGET);
    controls.update();
    hudHelp.innerHTML = '<span><strong>Maquete:</strong> Arraste para girar · Scroll para zoom · Botão direito para mover · <strong>Clique duplo</strong> para 1ª Pessoa</span>';
  } else {
    // Ao entrar em 1ª Pessoa, ativa todas as camadas do prédio para completar o cenário (tetos e andares acima)
    if (!fullBuilding.getLayerState().every(Boolean)) {
      fullBuilding.setMaxFloor(BUILDING_FLOORS.length - 1);
      if (typeof syncFloorUI === 'function') syncFloorUI();
    }
    controls.enabled = false;
    applyWalkFov();
    groups.ceiling.visible = true;
    toggleCeiling.checked = true;
    playerFloorY = startFloorY || 0;
    currentWalkFloorIdx = Math.round(playerFloorY / FLOOR_H);
    const px = startPos ? toX(startPos.x) : toX(6.10);
    const pz = startPos ? toZ(startPos.y) : toZ(5.10);
    camera.position.set(px, playerFloorY + getWalkCameraY(), pz);
    yaw = startYaw !== null ? startYaw : 0.65;
    pitch = -0.02;
    updateWalkCamera();
    updateWalkHud();
  }
}

function updateWalkCamera() {
  const euler = new THREE.Euler(pitch, yaw, 0, 'YXZ');
  camera.quaternion.setFromEuler(euler);
}

// Captura robusta de mouse (Pointer Capture no arrasto + Pointer Lock 360°)
let activePointerId = null;

canvas.addEventListener('pointerdown', (e) => {
  if (navMode !== 'walk' || document.pointerLockElement === canvas) return;
  if (e.button !== 0) return;
  isLooking = true;
  activePointerId = e.pointerId;
  lastMouseX = e.clientX;
  lastMouseY = e.clientY;
  try {
    canvas.setPointerCapture(e.pointerId);
  } catch (_) {}
});

canvas.addEventListener('pointermove', (e) => {
  if (navMode !== 'walk') return;
  if (document.pointerLockElement === canvas) {
    yaw -= e.movementX * 0.0024;
    pitch = Math.max(-1.25, Math.min(1.25, pitch - e.movementY * 0.0024));
    updateWalkCamera();
    return;
  }
  if (!isLooking || e.pointerId !== activePointerId) return;
  const dx = e.clientX - lastMouseX;
  const dy = e.clientY - lastMouseY;
  lastMouseX = e.clientX;
  lastMouseY = e.clientY;
  yaw -= dx * 0.0045;
  pitch = Math.max(-1.25, Math.min(1.25, pitch - dy * 0.0045));
  updateWalkCamera();
});

function releaseDragLook(e) {
  if (activePointerId !== null && e && e.pointerId !== activePointerId) return;
  if (activePointerId !== null) {
    try {
      canvas.releasePointerCapture(activePointerId);
    } catch (_) {}
  }
  isLooking = false;
  activePointerId = null;
}

canvas.addEventListener('pointerup', releaseDragLook);
canvas.addEventListener('pointercancel', releaseDragLook);
window.addEventListener('blur', () => {
  releaseDragLook();
  for (const k of Object.keys(keys)) keys[k] = false;
});

// Clique duplo: na Maquete entra em 1ª Pessoa exatamente no local clicado; em 1ª Pessoa ativa/desativa Pointer Lock 360°
function togglePointerLock() {
  if (navMode !== 'walk') return;
  if (document.pointerLockElement === canvas) {
    document.exitPointerLock();
  } else {
    canvas.requestPointerLock?.();
  }
}

canvas.addEventListener('dblclick', (e) => {
  if (navMode === 'walk') {
    togglePointerLock();
    return;
  }
  if (typeof enterWalkAtClientPoint === 'function') {
    enterWalkAtClientPoint(e.clientX, e.clientY);
  }
});
btnPointerLock.addEventListener('click', togglePointerLock);
document.addEventListener('pointerlockchange', updateWalkHud);

// === FULLSCREEN NA CENA 3D ===
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    viewport3d.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
}

function syncFullscreenButtons() {
  const isFs = !!document.fullscreenElement;
  const label = isFs ? '✕ Sair da tela cheia' : '⛶ Tela cheia';
  btnFullscreen.textContent = label;
  if (btnFullscreenTop) btnFullscreenTop.textContent = label;
  setTimeout(onResize, 60);
}

btnFullscreen.addEventListener('click', toggleFullscreen);
if (btnFullscreenTop) btnFullscreenTop.addEventListener('click', toggleFullscreen);
document.addEventListener('fullscreenchange', syncFullscreenButtons);

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
});
window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

function isBlocked(worldX, worldZ) {
  const mx = worldX + CX;
  const mz = worldZ + CZ;

  // Caixa da Escada / Hall Central (X = -1.28..+1.28, Z = 0.22..3.28) — ampla conforme a planta (1,10 + 0,50 + 1,10 m)!
  if (mx >= -1.28 && mx <= 1.28 && mz >= 0.22 && mz <= 3.28) {
    // Poço central da escada (X = -0.18..0.18, Z = 1.18..2.38), deixando patamar superior (~1 m) e Hall 100% livres!
    if (mx > -0.18 && mx < 0.18 && mz > 1.18 && mz < 2.38) return true;
    return false;
  }

  // Passagem das portas sociais (Living <-> Hall/Escada: Final 02 em +X e Final 01 em -X, Z = 2.50..3.22)
  if ((mx >= 1.20 && mx <= 1.68 || (playerFloorY >= 0.90 && mx <= -1.20 && mx >= -1.68)) && mz >= 2.50 && mz <= 3.22) {
    return false;
  }

  // Passagem das portas de serviço (Hall <-> Cozinha: Final 02 em +X em todos os aptos; Final 01 em -X nos andares 101–301)
  const fIdxCur = Math.round(playerFloorY / FLOOR_H);
  if (mz >= 3.18 && mz <= 3.62 && ((mx >= 0.34 && mx <= 0.96) || (fIdxCur >= 4 && mx <= -0.34 && mx >= -0.96))) {
    return false;
  }

  // Helper: testa lista de AABBs
  const hitsBoxes = (boxes, ax, az) => {
    for (const c of boxes) {
      if (ax > c.minX && ax < c.maxX && az > c.minZ && az < c.maxZ) return true;
    }
    return false;
  };

  // Helper: testa colisão contra todas as paredes/janelas da planta do apartamento (portas ficam 100% livres!)
  const hitsAptWalls = (ax, az) => {
    if (hitsBoxes(wallColliders, ax, az)) return true;
    // Mureta/parede entre Living e Cozinha (X = 3.975..4.125, Z = 3.70..4.80), deixando a porta da cozinha (Z = 4.82..5.55) livre!
    if (ax > 3.85 && ax < 4.25 && az > 3.60 && az < 4.84) return true;
    return false;
  };

  // Colisores das paredes internas do Pavimento 3 (Salão de Festas, Bar, Banheiros, Hall, Portaria e Playground) — todas as portas/arcos/portões ficam livres!
  const pad3 = 0.13;
  const floor3Walls = [
    // Parede frontal da Portaria (X = -13.38..-13.22) — porta dupla Blindex Z = 3.25..5.65 livre!
    { minX: -13.38 - pad3, maxX: -13.22 + pad3, minZ: 2.25 - pad3, maxZ: 3.25 + pad3 },
    { minX: -13.38 - pad3, maxX: -13.22 + pad3, minZ: 5.65 - pad3, maxZ: 8.80 + pad3 },
    // Parede transversal Play/Portaria × Hall/Salão (X = -5.15..-4.99) — portão de madeira Z = 1.65..3.85 livre!
    { minX: -5.15 - pad3, maxX: -4.99 + pad3, minZ: 0.08 - pad3, maxZ: 1.65 + pad3 },
    { minX: -5.15 - pad3, maxX: -4.99 + pad3, minZ: 3.85 - pad3, maxZ: 8.66 + pad3 },
    // Parede longitudinal central separando Salão × Hall / Acesso Escada (Z = 4.42..4.58, X = -5.15..+1.50)
    { minX: -5.15 - pad3, maxX: 1.50 + pad3, minZ: 4.42 - pad3, maxZ: 4.58 + pad3 },
    // Parede do Arco entre Hall e Acesso Escada (X = -1.50..-1.35) — vão do arco Z = 2.91..3.99 livre!
    { minX: -1.50 - pad3, maxX: -1.35 + pad3, minZ: 0.15 - pad3, maxZ: 2.91 + pad3 },
    { minX: -1.50 - pad3, maxX: -1.35 + pad3, minZ: 3.99 - pad3, maxZ: 4.42 + pad3 },
    // Parede Leste da Caixa de Escada (X = 1.35..1.50, Z = 0.15..2.45) — passagem para o Salão Z = 2.45..4.42 livre!
    { minX: 1.35 - pad3, maxX: 1.50 + pad3, minZ: 0.15 - pad3, maxZ: 2.45 + pad3 },
    // Balcão de Bar em L do Salão (X = -1.25..+1.38, Z = 5.52..8.64)
    { minX: 1.07 - pad3, maxX: 1.41 + pad3, minZ: 5.50 - pad3, maxZ: 8.66 + pad3 },
    { minX: -1.28 - pad3, maxX: 1.38 + pad3, minZ: 5.50 - pad3, maxZ: 5.84 + pad3 },
    // Parede da Cozinha atrás do bar (X = -0.48..-0.32, Z = 5.65..8.64)
    { minX: -0.48 - pad3, maxX: -0.32 + pad3, minZ: 5.65 - pad3, maxZ: 8.64 + pad3 },
    // Parede do corredor dos Banheiros (Z = 5.65..5.81) — portas dos 2 banheiros (-2.05..-1.25 e -4.25..-3.45) livres!
    { minX: -1.25 - pad3, maxX: -0.32 + pad3, minZ: 5.65 - pad3, maxZ: 5.81 + pad3 },
    { minX: -3.45 - pad3, maxX: -2.05 + pad3, minZ: 5.65 - pad3, maxZ: 5.81 + pad3 },
    { minX: -5.15 - pad3, maxX: -4.25 + pad3, minZ: 5.65 - pad3, maxZ: 5.81 + pad3 },
  ];

  // Nos andares acima do Térreo (playerFloorY >= 0.90): aplica física de paredes reais em todos os andares (portas livres!)
  if (playerFloorY >= 0.90) {
    const fIdx = fIdxCur;
    // Salão de Festas + Playground + Pontilhão (andar 3)
    if (fIdx === 3) {
      // Permite atravessar o Pontilhão até a rua (X = -18.4..-13.15, Z = 3.38..5.52)
      if (mx >= -18.40 && mx <= -13.15 && mz >= 3.38 && mz <= 5.52) return false;
      if (mx < -13.15 || mx > 13.15 || mz < 0.25 || mz > 8.50) return true;
      if ((mx > 8.95 || mx < -8.95) && mz < 2.40) return true;
      return hitsBoxes(floor3Walls, mx, mz);
    }
    // 1º Subsolo (andar 2): Garagem aberta no lado -X, Apto 12 completo com paredes no lado +X
    if (fIdx === 2) {
      if (mx >= -18.25 && mx <= -5.20 && mz >= -3.80 && mz <= 12.20) return false;
      if (mx < -5.20 || mx > 13.15 || mz < 0.25 || mz > 8.55) return true;
      if (mx > 8.95 && mz < 2.40) return true;
      if (mx >= 0) return hitsAptWalls(mx, mz);
      if (mx < -1.24 && mx > -1.62 && mz < 2.48) return true;
      return false;
    }
    // 2º Subsolo (andar 1): Depósito aberto no lado -X, Apto 22 completo com paredes no lado +X
    if (fIdx === 1) {
      if (mx < -13.15 || mx > 13.15 || mz < 0.25 || mz > 8.55) return true;
      if ((mx > 8.95 || mx < -8.95) && mz < 2.40) return true;
      if (mx >= 0) return hitsAptWalls(mx, mz);
      if (mx < -1.24 && mx > -1.62 && mz < 2.48) return true;
      // Parede Sul do Hall fechando o Depósito (Z = 3.30, X = -1.50..0.00)
      if (mx >= -1.62 && mx <= 0.13 && mz >= 3.17 && mz <= 3.57) return true;
      return false;
    }
    // 1º, 2º e 3º Andares (Aptos 101/102, 201/202, 301/302): paredes sólidas em ambos os lados (+X e -X espelhado) com todas as portas livres!
    if (mx < -13.15 || mx > 13.15 || mz < 0.25 || mz > 8.55) return true;
    if ((mx > 8.95 || mx < -8.95) && mz < 2.40) return true;
    return hitsAptWalls(Math.abs(mx), mz);
  }

  // Térreo (Apto 32): mantém todos os colisores detalhados de paredes e móveis
  if (mx < 0.12 || mx > PLAN_META.totalWidth - 0.12 || mz < 0.12 || mz > PLAN_META.totalDepth - 0.12) {
    return true;
  }
  for (const c of colliders) {
    if (mx > c.minX && mx < c.maxX && mz > c.minZ && mz < c.maxZ) {
      return true;
    }
  }
  return false;
}

// === 10. ATALHOS DE AMBIENTES NA SIDEBAR ===
const ROOM_VIEWS = [
  { id: 'living', name: 'Living (Coz. Americana)', area: '23,52 m²', pos: { x: 6.10, y: 5.10 }, yaw: 0.65 },
  { id: 'living-entry', name: 'Living (da Entrada)', area: '23,52 m²', pos: { x: 2.05, y: 2.55 }, yaw: -1.30 },
  { id: 'stairs-hall', name: '🪜 Hall / Escada (Subir)', area: '7 andares', pos: { x: 0.72, y: 2.75 }, yaw: 0.0, floorY: 0, showBuilding: true },
  { id: 'salao-play', name: '🎉 Salão / Playground', area: 'Rua de cima', pos: { x: 4.50, y: 4.80 }, yaw: -0.95, floorY: FLOOR_H * 3, showBuilding: true },
  { id: 'varanda', name: 'Varanda', area: '4,10 m²', pos: { x: 7.75, y: 1.20 }, yaw: 1.55 },
  { id: 'suite', name: 'Suíte', area: '12,92 m²', pos: { x: 9.55, y: 5.00 }, yaw: -1.15 },
  { id: 'sanit-social', name: 'Banho Social', area: '4,10 m²', pos: { x: 7.90, y: 4.25 }, yaw: 0.15 },
  { id: 'sanit-suite', name: 'Banho Suíte', area: '3,84 m²', pos: { x: 12.60, y: 6.00 }, yaw: 3.10 },
  { id: 'quarto-2', name: 'Escritório (Entrada)', area: '10,92 m²', pos: { x: 8.58, y: 6.18 }, yaw: -2.35 },
  { id: 'quarto-2-desk', name: 'Escritório (Bancada)', area: '10,92 m²', pos: { x: 8.85, y: 7.30 }, yaw: -0.48 },
  { id: 'quarto-3', name: 'Quarto Criança (Entrada)', area: '10,03 m²', pos: { x: 7.45, y: 6.08 }, yaw: 2.48 },
  { id: 'quarto-3-win', name: 'Quarto Criança (Janela)', area: '10,03 m²', pos: { x: 6.45, y: 7.55 }, yaw: 0.35 },
  { id: 'cozinha', name: 'Cozinha (Fogão / Geral)', area: '10,08 m²', pos: { x: 3.35, y: 4.65 }, yaw: 1.85 },
  { id: 'cozinha-pia', name: 'Cozinha (Pia / Americana)', area: '10,08 m²', pos: { x: 1.45, y: 4.88 }, yaw: -1.55 },
  { id: 'servico', name: 'Área de Serviço', area: '4,13 m²', pos: { x: 1.85, y: 7.55 }, yaw: 0.55 },
  { id: 'q-emp', name: 'Q. Serviço', area: '5,00 m²', pos: { x: 3.55, y: 6.55 }, yaw: -3.10 },
];

const roomListEl = document.getElementById('room-nav-list');
for (const rv of ROOM_VIEWS) {
  const item = document.createElement('div');
  item.className = 'room-item';
  item.innerHTML = `<span class="room-item-name">${rv.name}</span><span class="room-item-area">${rv.area}</span>`;
  item.addEventListener('click', () => {
    document.querySelectorAll('#room-nav-list .room-item').forEach((el) => el.classList.remove('selected'));
    item.classList.add('selected');
    if (rv.showBuilding && !fullBuilding.isFullBuildingActive()) {
      fullBuilding.setMaxFloor(BUILDING_FLOORS.length - 1);
      syncFloorUI();
    }
    setNavMode('walk', rv.pos, rv.yaw, rv.floorY || 0);
  });
  roomListEl.appendChild(item);
}

// === EVENTOS DE UI ===
btnOrbit.addEventListener('click', () => {
  setFollowedCat(-1);
  setNavMode('orbit');
});
function getActiveVisibleFloorIdx() {
  const state = fullBuilding.getLayerState();
  let highestIdx = -1;
  state.forEach((v, idx) => {
    if (v) highestIdx = idx;
  });
  if (highestIdx <= 0) return 0;
  // Se estiver no Prédio Completo (Cobertura = 7), entra pela Portaria/Play (andar 3, nível da rua de cima)
  if (highestIdx >= 7) return 3;
  return highestIdx;
}

function getDefaultSpawnForFloor(floorIdx) {
  if (floorIdx === 2) return { pos: { x: -11.50, y: 4.40 }, yaw: 1.57 }; // 1º Subsolo · Garagem
  if (floorIdx === 3) return { pos: { x: -9.50, y: 4.50 }, yaw: 1.57 };  // Portaria / Play olhando p/ Pontilhão
  return { pos: { x: 6.10, y: 5.10 }, yaw: 0.65 };                        // Aptos (32, 22, 102, 202, 302)
}

btnWalk.addEventListener('click', () => {
  setFollowedCat(-1);
  const fIdx = getActiveVisibleFloorIdx();
  const spawn = getDefaultSpawnForFloor(fIdx);
  setNavMode('walk', spawn.pos, spawn.yaw, fIdx * FLOOR_H);
  const fMeta = BUILDING_FLOORS[fIdx];
  if (fMeta) showCatToast(`🚶 1ª Pessoa · ${fMeta.short}`);
});

// === STREET VIEW PEGMAN + CLIQUE DUPLO NA MAQUETE PARA ENTRAR EM 1ª PESSOA NO PONTO EXATO ===
let enterWalkAtClientPoint = null;
{
  const pegmanDock = document.getElementById('pegman-dock');
  const pegmanGhost = document.getElementById('pegman-ghost');
  const pegmanGhostLabel = document.getElementById('pegman-ghost-label');

  // Marcador 3D no ponto exato do drop (anel brilhante + boneco estilizado)
  const pegmanMarker = new THREE.Group();
  pegmanMarker.visible = false;
  const ringMat = new THREE.MeshBasicMaterial({ color: '#f59e0b', side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.50, 28), ringMat);
  ring.rotation.x = -Math.PI / 2;
  pegmanMarker.add(ring);
  const pegMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#b45309', emissiveIntensity: 0.35, roughness: 0.35 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.85, 14), pegMat);
  body.position.y = 0.45;
  pegmanMarker.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.20, 14, 12), pegMat);
  head.position.y = 1.08;
  pegmanMarker.add(head);
  scene.add(pegmanMarker);

  const pegRaycaster = new THREE.Raycaster();
  const pegNdc = new THREE.Vector2();
  const pegPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const pegPlaneHit = new THREE.Vector3();

  let isDraggingPegman = false;
  let pendingDrop = null;

  function isObjTreeVisible(obj) {
    let cur = obj;
    while (cur) {
      if (!cur.visible) return false;
      cur = cur.parent;
    }
    return true;
  }

  function pickWalkablePointFromClient(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const inside = clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
    if (!inside) return null;

    pegNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pegNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    pegRaycaster.setFromCamera(pegNdc, camera);

    const state = fullBuilding.getLayerState();
    let maxVisFloor = 0;
    state.forEach((v, idx) => {
      if (v) maxVisFloor = idx;
    });
    const maxWalkableFloor = Math.min(6, maxVisFloor);

    // Faz raycast apenas nas malhas visíveis do prédio e do térreo (antes de reativar camadas superiores!)
    const targets = [fullBuilding.root, groups.structure].filter(Boolean);
    const hits = pegRaycaster.intersectObjects(targets, true).filter(
      (h) => isObjTreeVisible(h.object) && h.object.geometry && h.point.y >= -0.35
    );

    let worldPt = null;
    let floorIdx = getActiveVisibleFloorIdx();

    if (hits.length > 0) {
      const upHit = hits.find((h) => h.face && h.face.normal.y > 0.55) || hits[0];
      worldPt = upHit.point;
      floorIdx = Math.max(0, Math.min(maxWalkableFloor, Math.floor((worldPt.y + 0.45) / FLOOR_H)));
    } else {
      pegPlane.constant = -(floorIdx * FLOOR_H);
      if (pegRaycaster.ray.intersectPlane(pegPlane, pegPlaneHit)) {
        worldPt = pegPlaneHit.clone();
      }
    }

    if (!worldPt) return null;
    return {
      worldX: worldPt.x,
      worldZ: worldPt.z,
      mx: worldPt.x + CX,
      mz: worldPt.z + CZ,
      floorIdx,
      floorY: floorIdx * FLOOR_H,
    };
  }

  function enterWalkAtPoint(pt) {
    if (!pt) return;
    const lookDir = new THREE.Vector3();
    camera.getWorldDirection(lookDir);
    const dropYaw = Math.atan2(-lookDir.x, -lookDir.z);
    setFollowedCat(-1);
    setNavMode('walk', { x: pt.mx, y: pt.mz }, dropYaw, pt.floorY);
    const fMeta = BUILDING_FLOORS[pt.floorIdx];
    if (fMeta) showCatToast(`🚶 1ª Pessoa · ${fMeta.short}`);
  }

  enterWalkAtClientPoint = (clientX, clientY) => {
    const pt = pickWalkablePointFromClient(clientX, clientY);
    if (pt) enterWalkAtPoint(pt);
  };

  function updatePegmanDropTarget(clientX, clientY) {
    const pt = pickWalkablePointFromClient(clientX, clientY);
    if (!pt) {
      pegmanMarker.visible = false;
      pendingDrop = null;
      if (pegmanGhostLabel) pegmanGhostLabel.textContent = 'Arraste sobre a maquete 3D';
      return;
    }

    pegmanMarker.position.set(pt.worldX, pt.floorY + 0.04, pt.worldZ);
    pegmanMarker.visible = true;
    pendingDrop = pt;
    const fMeta = BUILDING_FLOORS[pt.floorIdx];
    if (pegmanGhostLabel) {
      pegmanGhostLabel.textContent = `Soltar em: ${fMeta ? fMeta.short : 'Térreo'}`;
    }
  }

  if (pegmanDock && pegmanGhost) {
    pegmanDock.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      isDraggingPegman = true;
      pendingDrop = null;
      pegmanDock.classList.add('dragging');
      pegmanGhost.style.display = 'inline-flex';
      pegmanGhost.style.left = `${e.clientX}px`;
      pegmanGhost.style.top = `${e.clientY}px`;
      controls.enabled = false;
      updatePegmanDropTarget(e.clientX, e.clientY);
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDraggingPegman) return;
      pegmanGhost.style.left = `${e.clientX}px`;
      pegmanGhost.style.top = `${e.clientY}px`;
      updatePegmanDropTarget(e.clientX, e.clientY);
    });

    window.addEventListener('pointerup', () => {
      if (!isDraggingPegman) return;
      isDraggingPegman = false;
      pegmanDock.classList.remove('dragging');
      pegmanGhost.style.display = 'none';
      pegmanMarker.visible = false;

      if (pendingDrop) {
        const dropPt = pendingDrop;
        pendingDrop = null;
        enterWalkAtPoint(dropPt);
      } else {
        controls.enabled = navMode === 'orbit';
      }
    });
  }
}
document.getElementById('btn-reset-cam').addEventListener('click', () => {
  setFollowedCat(-1);
  setNavMode('orbit');
});

const fovSlider = document.getElementById('fov-slider');
const fovValue = document.getElementById('fov-value');
fovSlider.addEventListener('input', () => {
  walkHFov = Number(fovSlider.value);
  fovValue.textContent = `${walkHFov}°`;
  applyWalkFov();
});

const eyeSlider = document.getElementById('eye-slider');
const eyeValue = document.getElementById('eye-value');
eyeSlider.addEventListener('input', () => {
  eyeHeight = Number(eyeSlider.value);
  eyeValue.textContent = `${eyeHeight.toFixed(2).replace('.', ',')} m`;
  if (navMode === 'walk') {
    camera.position.y = playerFloorY + getWalkCameraY();
  }
});

document.querySelectorAll('[data-light]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-light]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    setLighting(btn.dataset.light);
  });
});

document.getElementById('toggle-furniture').addEventListener('change', (e) => (groups.furniture.visible = e.target.checked));
document.getElementById('toggle-fixtures').addEventListener('change', (e) => (groups.fixtures.visible = e.target.checked));
document.getElementById('toggle-closets').addEventListener('change', (e) => (groups.closets.visible = e.target.checked));
document.getElementById('toggle-doors').addEventListener('change', (e) => (groups.doors.visible = e.target.checked));
document.getElementById('toggle-ceiling').addEventListener('change', (e) => (groups.ceiling.visible = e.target.checked));
document.getElementById('toggle-cat').addEventListener('change', (e) => {
  groups.cat.visible = e.target.checked;
  if (!e.target.checked) setFollowedCat(-1);
  minimapCatDots.forEach((dot) => {
    if (dot) dot.style.display = e.target.checked ? '' : 'none';
  });
});
const toggleSurroundings = document.getElementById('toggle-surroundings');
const toggleNeighborhood = document.getElementById('toggle-neighborhood');
const btnIsolateBuilding = document.getElementById('btn-isolate-building');
const btnViewNeighborhood = document.getElementById('btn-view-neighborhood');

function setIsolateBuilding(isolated) {
  const showSurroundings = !isolated;
  surroundings.group.visible = showSurroundings;
  if (toggleSurroundings) toggleSurroundings.checked = showSurroundings;
  if (btnIsolateBuilding) {
    btnIsolateBuilding.classList.toggle('active', isolated);
    btnIsolateBuilding.textContent = isolated ? '🏙️ Mostrar Vizinhança' : '🏝️ Isolar Meu Prédio';
  }
}

if (toggleNeighborhood && surroundings.neighborhoodGroup) {
  toggleNeighborhood.addEventListener('change', (e) => {
    surroundings.neighborhoodGroup.visible = e.target.checked;
  });
}

if (btnViewNeighborhood) {
  btnViewNeighborhood.addEventListener('click', () => {
    setNavMode('orbit');
    setIsolateBuilding(false);
    if (surroundings.neighborhoodGroup) surroundings.neighborhoodGroup.visible = true;
    if (toggleNeighborhood) toggleNeighborhood.checked = true;
    fullBuilding.setMaxFloor(BUILDING_FLOORS.length - 1);
    syncFloorUI();
    controls.target.set(toX(10), 4, toZ(36));
    camera.position.set(toX(105), 78, toZ(110));
    controls.update();
  });
}

if (toggleSurroundings) {
  toggleSurroundings.addEventListener('change', (e) => {
    setIsolateBuilding(!e.target.checked);
  });
}

if (btnIsolateBuilding) {
  btnIsolateBuilding.addEventListener('click', () => {
    setIsolateBuilding(surroundings.group.visible);
  });
}

// === FILTRO DE ANDARES DO PRÉDIO (CAMADAS REMOVÍVEIS) ===
const btnOnly32 = document.getElementById('btn-only-32');
const btnFullBuilding = document.getElementById('btn-full-building');
const floorCutSlider = document.getElementById('floor-cut-slider');
const floorCutValue = document.getElementById('floor-cut-value');
const floorFilterList = document.getElementById('floor-filter-list');
const floorCheckboxes = [];

function syncFloorUI() {
  const state = fullBuilding.getLayerState();
  const anyVisible = state.some(Boolean);
  const allVisible = state.every(Boolean);

  if (btnOnly32) btnOnly32.classList.toggle('active', !anyVisible);
  if (btnFullBuilding) btnFullBuilding.classList.toggle('active', allVisible);

  // Atualiza checkboxes individuais
  floorCheckboxes.forEach((cb, idx) => {
    if (cb) cb.checked = !!state[idx];
  });

  // Atualiza rótulo e slider de corte
  let highestIdx = -1;
  state.forEach((v, idx) => {
    if (v) highestIdx = idx;
  });
  if (floorCutSlider) floorCutSlider.value = String(highestIdx);
  if (floorCutValue) {
    if (highestIdx < 0) {
      floorCutValue.textContent = 'Só Apto 32';
    } else if (allVisible) {
      floorCutValue.textContent = 'Prédio Completo';
    } else {
      floorCutValue.textContent = `Até ${BUILDING_FLOORS[highestIdx].short}`;
    }
  }

  // Ativa modo colina completa no entorno quando algum andar do prédio está ativo
  surroundings.setFullBuildingMode(anyVisible);
}

if (floorFilterList) {
  // Lista ordenada de cima para baixo (como corte arquitetônico: Cobertura -> Térreo 32)
  [...BUILDING_FLOORS].reverse().forEach((f) => {
    const row = document.createElement('label');
    row.className = 'floor-row';
    row.innerHTML = `
      <span class="floor-row-info">
        <span class="floor-row-title">${f.short}</span>
        <span class="floor-row-units">${f.units}</span>
      </span>
      <input type="checkbox" data-floor-idx="${f.index}" />
    `;
    const cb = row.querySelector('input');
    floorCheckboxes[f.index] = cb;
    cb.addEventListener('change', () => {
      fullBuilding.setFloorVisible(f.index, cb.checked);
      syncFloorUI();
    });
    floorFilterList.appendChild(row);
  });
}

if (floorCutSlider) {
  floorCutSlider.addEventListener('input', () => {
    const maxIdx = Number(floorCutSlider.value);
    fullBuilding.setMaxFloor(maxIdx);
    syncFloorUI();
  });
}

if (btnOnly32) {
  btnOnly32.addEventListener('click', () => {
    fullBuilding.setMaxFloor(-1);
    syncFloorUI();
    if (navMode === 'orbit') {
      camera.position.set(...DEFAULT_ORBIT_POS);
      controls.target.set(...DEFAULT_ORBIT_TARGET);
      controls.update();
    }
  });
}

if (btnFullBuilding) {
  btnFullBuilding.addEventListener('click', () => {
    fullBuilding.setMaxFloor(BUILDING_FLOORS.length - 1);
    syncFloorUI();
    if (navMode !== 'orbit') setNavMode('orbit');
    // Enquadra o prédio inteiro na colina (vendo os 7 andares, rampa da garagem e as duas ruas)
    camera.position.set(-22, 22, -32);
    controls.target.set(-4, 9.0, 0);
    controls.update();
  });
}

syncFloorUI();

// Controles interativos dos 3 gatos
const catStatusEls = [
  document.getElementById('cat-status-0'),
  document.getElementById('cat-status-1'),
  document.getElementById('cat-status-2'),
];
const btnFollowCatEls = [
  document.getElementById('btn-follow-cat-0'),
  document.getElementById('btn-follow-cat-1'),
  document.getElementById('btn-follow-cat-2'),
];
const catToastEl = document.getElementById('cat-toast');
let catToastTimer = null;

function showCatToast(msg) {
  if (!catToastEl) return;
  catToastEl.textContent = msg;
  catToastEl.classList.add('show');
  if (catToastTimer) clearTimeout(catToastTimer);
  catToastTimer = setTimeout(() => catToastEl.classList.remove('show'), 2200);
}

function setFollowedCat(idx) {
  followedCatIndex = idx;
  btnFollowCatEls.forEach((btn, i) => {
    if (btn) btn.classList.toggle('active', i === idx);
  });
}

function focusCameraOnCat(idx) {
  const cat = apartmentCats[idx];
  if (!cat) return;
  if (!groups.cat.visible) {
    groups.cat.visible = true;
    const toggleCat = document.getElementById('toggle-cat');
    if (toggleCat) toggleCat.checked = true;
  }
  if (navMode !== 'orbit') setNavMode('orbit');
  const cp = cat.root.position;
  const info = cat.getPlanPosition();
  const h = cat.root.rotation.y;
  controls.target.set(cp.x, cp.y + 0.18, cp.z);
  if (info.state === 'sofa_sit' || info.state === 'jump_up' || info.state === 'jump_down') {
    if (info.perchKind === 'counter') {
      // Na bancada preta, enquadra pelo lado da sala (+X) com a cozinha ao fundo (igual à foto!)
      camera.position.set(cp.x + 1.15, cp.y + 0.52, cp.z + 0.42);
    } else {
      // No sofá, posiciona a câmera sempre do lado da sala (-X) para nunca ficar atrás da parede!
      camera.position.set(cp.x - 1.25, cp.y + 0.65, cp.z + 0.45);
    }
  } else {
    const camAng = h + 0.55;
    camera.position.set(
      cp.x + Math.sin(camAng) * 1.12,
      cp.y + 0.68,
      cp.z + Math.cos(camAng) * 1.12
    );
  }
  controls.update();
  prevCatWorldPos[idx].copy(cp);
}

apartmentCats.forEach((cat, idx) => {
  const btnFind = document.getElementById(`btn-find-cat-${idx}`);
  const btnFollow = btnFollowCatEls[idx];
  if (btnFind) {
    btnFind.addEventListener('click', () => {
      focusCameraOnCat(idx);
      cat.triggerAttention(camera.position);
    });
  }
  if (btnFollow) {
    btnFollow.addEventListener('click', () => {
      const nextIdx = followedCatIndex === idx ? -1 : idx;
      setFollowedCat(nextIdx);
      if (nextIdx >= 0) focusCameraOnCat(nextIdx);
    });
  }
});

// Clique direto em qualquer um dos gatos na cena 3D (raycast leve)
const catRaycaster = new THREE.Raycaster();
const catPointer = new THREE.Vector2();
let pointerDownPos = { x: 0, y: 0 };
canvas.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});
canvas.addEventListener('pointerup', (e) => {
  if (!groups.cat.visible) return;
  if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 5) return;
  const rect = canvas.getBoundingClientRect();
  catPointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  catPointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  catRaycaster.setFromCamera(catPointer, camera);
  for (const cat of apartmentCats) {
    const hits = catRaycaster.intersectObject(cat.root, true);
    if (hits.length > 0) {
      cat.triggerAttention(camera.position);
      const msgs = ['Miau!', 'Prrr...', 'Mrrrow~', 'Olá!'];
      showCatToast(`🐾 ${cat.name}: ${msgs[Math.floor(Math.random() * msgs.length)]}`);
      break;
    }
  }
});

// === TEMA CLARO / ESCURO (COMPARTILHADO COM O 2D) ===
let currentTheme = localStorage.getItem('neon-theme') === 'dark' ? 'dark' : 'light';
const btnTheme = document.getElementById('btn-theme');

// === MINIMAPA INTERATIVO ===
const minimapSvg = document.getElementById('minimap-svg');
let minimapDot = null;
let minimapCatDots = [];

function buildMinimap() {
  const isDark = currentTheme === 'dark';
  minimapSvg.setAttribute('viewBox', `-0.3 -0.3 ${PLAN_META.totalWidth + 0.6} ${PLAN_META.totalDepth + 0.6}`);
  let markup = `<rect x="-0.3" y="-0.3" width="${PLAN_META.totalWidth + 0.6}" height="${PLAN_META.totalDepth + 0.6}" fill="${isDark ? '#141920' : '#f8f7f4'}" />`;
  for (const r of ROOMS) {
    const pts = r.points.map(([x, y]) => `${x},${y}`).join(' ');
    const fill = isDark
      ? (r.floor === 'tile' ? '#162029' : r.floor === 'balcony' ? '#1c2126' : '#1b2028')
      : (r.floor === 'tile' ? '#edf3f7' : r.floor === 'balcony' ? '#eae6dc' : '#ffffff');
    markup += `<polygon points="${pts}" fill="${fill}" stroke="${isDark ? '#334155' : '#cbd5e1'}" stroke-width="0.06" />`;
  }
  for (const w of WALLS) {
    const wFill = isDark
      ? (w.kind === 'low' ? '#64748b' : '#d8e1ec')
      : (w.kind === 'low' ? '#94a3b8' : '#1e293b');
    markup += `<rect x="${w.x}" y="${w.y}" width="${w.w}" height="${w.h}" fill="${wFill}" />`;
  }
  markup += `<rect x="3.92" y="3.70" width="0.28" height="1.05" fill="${isDark ? '#67c3d8' : '#475569'}" />`;
  apartmentCats.forEach((cat, idx) => {
    const meta = cat.getCoatMeta();
    const fill = meta?.dotColor || '#847158';
    const stroke = meta?.dotStroke || '#231e1a';
    const earFill = idx === 1 ? '#5a4f42' : fill;
    markup += `<g id="mm-cat-${idx}" style="display:${groups.cat.visible ? '' : 'none'}"><polygon points="-0.21,-0.09 -0.27,-0.33 -0.05,-0.19" fill="${earFill}" /><polygon points="0.21,-0.09 0.27,-0.33 0.05,-0.19" fill="${earFill}" /><circle r="0.23" fill="${fill}" stroke="${stroke}" stroke-width="0.06" /></g>`;
  });
  markup += `<g id="mm-dot" style="display:none"><circle r="0.34" fill="#f59e0b" stroke="#1e293b" stroke-width="0.08" /><path d="M0 -0.68 L0.24 -0.22 L-0.24 -0.22 Z" fill="#1e293b" /></g>`;
  minimapSvg.innerHTML = markup;
  minimapDot = minimapSvg.querySelector('#mm-dot');
  minimapCatDots = apartmentCats.map((_, idx) => minimapSvg.querySelector(`#mm-cat-${idx}`));
}

function applySiteTheme(theme) {
  currentTheme = theme;
  localStorage.setItem('neon-theme', theme);
  document.documentElement.setAttribute('data-theme', theme);
  document.body.classList.toggle('theme-dark', theme === 'dark');
  if (btnTheme) {
    btnTheme.textContent = theme === 'dark' ? '☀️ Claro' : '🌙 Escuro';
  }
  buildMinimap();
}

if (btnTheme) {
  btnTheme.addEventListener('click', () => {
    applySiteTheme(currentTheme === 'dark' ? 'light' : 'dark');
  });
}

applySiteTheme(currentTheme);

document.getElementById('minimap-card').addEventListener('click', (e) => {
  const rect = minimapSvg.getBoundingClientRect();
  const mx = -0.3 + ((e.clientX - rect.left) / rect.width) * (PLAN_META.totalWidth + 0.6);
  const my = -0.3 + ((e.clientY - rect.top) / rect.height) * (PLAN_META.totalDepth + 0.6);
  if (!isBlocked(toX(mx), toZ(my))) {
    const targetFloorY = navMode === 'walk' ? playerFloorY : getActiveVisibleFloorIdx() * FLOOR_H;
    setNavMode('walk', { x: mx, y: my }, navMode === 'walk' ? yaw : -1.25, targetFloorY);
  }
});

// === RESIZE & LOOP ===
function onResize() {
  const rect = canvas.parentElement.getBoundingClientRect();
  camera.aspect = rect.width / rect.height;
  applyWalkFov();
  renderer.setSize(rect.width, rect.height, false);
}
window.addEventListener('resize', onResize);
onResize();

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  fullBuilding.update?.(dt);
  const fanBlades = officeFanGroup.getObjectByName('blades');
  if (fanBlades && groups.ceiling.visible) {
    fanBlades.rotation.y += dt * 1.1;
  }

  // Recorte inteligente dos prédios vizinhos para nunca bloquear a câmera na Maquete
  if (surroundings.group.visible) {
    surroundings.updateCutaway(camera.position, navMode, dt);
  }

  // Atualiza animação e passeio autônomo dos 2 gatos 3D
  if (groups.cat.visible) {
    const stateMap = {
      walk: 'passeando',
      sit: 'sentado',
      idle: 'olhando em volta',
      stretch: 'espreguiçando',
      to_sofa: 'indo para o sofá',
      jump_up: 'pulando no sofá',
      sofa_sit: 'no sofá',
      jump_down: 'descendo do sofá',
    };
    apartmentCats.forEach((cat, idx) => {
      cat.update(dt, apartmentCats);
      const cp = cat.root.position;
      if (followedCatIndex === idx && navMode === 'orbit') {
        const dx = cp.x - prevCatWorldPos[idx].x;
        const dz = cp.z - prevCatWorldPos[idx].z;
        camera.position.x += dx;
        camera.position.z += dz;
        controls.target.set(cp.x, cp.y + 0.18, cp.z);
      }
      prevCatWorldPos[idx].copy(cp);

      const catInfo = cat.getPlanPosition();
      const dot = minimapCatDots[idx];
      if (dot) {
        dot.style.display = '';
        dot.setAttribute('transform', `translate(${catInfo.x.toFixed(2)} ${catInfo.y.toFixed(2)})`);
      }
      const statusEl = catStatusEls[idx];
      if (statusEl) {
        const isCounter = catInfo.perchKind === 'counter';
        let nextText;
        if (catInfo.state === 'sofa_sit') {
          nextText = isCounter
            ? `⬛ Bancada · sentado (${catInfo.sofaRemaining}s)`
            : `🛋️ Sofá · sentado (${catInfo.sofaRemaining}s)`;
        } else if (catInfo.state === 'to_sofa') {
          nextText = `📍 ${catInfo.room} · indo para ${isCounter ? 'a bancada' : 'o sofá'}`;
        } else if (catInfo.state === 'jump_up') {
          nextText = `📍 ${catInfo.room} · pulando ${isCounter ? 'na bancada' : 'no sofá'}`;
        } else if (catInfo.state === 'jump_down') {
          nextText = `📍 ${catInfo.room} · descendo ${isCounter ? 'da bancada' : 'do sofá'}`;
        } else {
          nextText = `📍 ${catInfo.room} · ${stateMap[catInfo.state] || 'passeando'}`;
        }
        if (statusEl.textContent !== nextText) statusEl.textContent = nextText;
      }
    });
  }

  if (navMode === 'orbit') {
    controls.update();
    if (minimapDot) minimapDot.style.display = 'none';
  } else {
    const speed = 2.6 * dt;
    const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const move = new THREE.Vector3();

    if (keys.KeyW || keys.ArrowUp) move.add(forward);
    if (keys.KeyS || keys.ArrowDown) move.sub(forward);
    if (keys.KeyD || keys.ArrowRight) move.add(right);
    if (keys.KeyA || keys.ArrowLeft) move.sub(right);

    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(speed);
      const nextX = camera.position.x + move.x;
      const nextZ = camera.position.z + move.z;
      if (!isBlocked(nextX, camera.position.z)) camera.position.x = nextX;
      if (!isBlocked(camera.position.x, nextZ)) camera.position.z = nextZ;
    }

    // === FÍSICA DE SUBIDA/DESCIDA DAS ESCADAS + ABERTURA AUTOMÁTICA DA PORTA SOCIAL ===
    const mx = camera.position.x + CX;
    const mz = camera.position.z + CZ;

    // Abertura suave da porta social ao se aproximar (Living <-> Hall da escada)
    const socialPivot = groups.doors.getObjectByName('social-door-pivot');
    if (socialPivot) {
      const distDoor = Math.hypot(mx - 1.50, mz - 2.85);
      const targetAngle = (playerFloorY < 0.8 && distDoor < 1.75) ? -Math.PI * 0.48 : 0;
      socialDoorAngle += (targetAngle - socialDoorAngle) * Math.min(1, dt * 7);
      socialPivot.rotation.y = socialDoorAngle;
    }

    // Se o player entrar no Hall/Escada com o prédio oculto, exibe automaticamente o prédio completo para poder subir!
    if (mx < 1.35 && mz < 3.40 && !fullBuilding.isFullBuildingActive()) {
      fullBuilding.setMaxFloor(BUILDING_FLOORS.length - 1);
      syncFloorUI();
    }

    const stairInfo = fullBuilding.sampleStairPhysics(mx, mz, playerFloorY);
    playerFloorY += (stairInfo.targetY - playerFloorY) * Math.min(1, dt * 14);
    camera.position.y = playerFloorY + getWalkCameraY();

    if (stairInfo.floorIndex !== currentWalkFloorIdx) {
      currentWalkFloorIdx = stairInfo.floorIndex;
      const fMeta = BUILDING_FLOORS[currentWalkFloorIdx];
      if (fMeta) {
        showCatToast(`🏢 ${fMeta.label}`);
      }
    }

    if (minimapDot) {
      minimapDot.style.display = '';
      minimapDot.setAttribute('transform', `translate(${mx.toFixed(2)} ${mz.toFixed(2)}) rotate(${((-yaw * 180) / Math.PI).toFixed(1)})`);
    }
  }

  renderer.render(scene, camera);
}

animate();
