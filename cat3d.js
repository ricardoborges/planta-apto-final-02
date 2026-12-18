import * as THREE from 'three';

/**
 * Modelo 3D procedural de gatos domésticos (escala real 1:1 em metros)
 * baseado fielmente nos 2 gatos reais da foto (Tigrado e Rajado & Branco),
 * com pelagens PBR procedurais, anatomia articulada, caminhada quadrúpede,
 * desvio mútuo entre gatos e navegação livre de obstáculos pelo Apartamento Final 02.
 */

export const CAT_COATS = {
  tigrado: {
    label: 'Tigrado (Marrom Rajado)',
    shortName: 'Tigrado',
    base: '#84745f',
    stripe: '#231e1a',
    secondary: '#a38f74',
    chestBase: '#d4ae80',
    cream: '#efe7da',
    pawColor: '#b3906b',
    nose: '#a65c4d',
    innerEar: '#c9aba4',
    eyeCenter: '#e2eb9a',
    eyeColor: '#c2cc6b',
    eyeRim: '#556129',
    dotColor: '#847158',
    dotStroke: '#231e1a',
    pattern: 'tigrado',
    whiteFrontLegs: false,
    whiteBackLower: false,
    whiteNeck: false,
    whiteTailTip: false,
    showCollar: false,
  },
  bicolor: {
    label: 'Rajado e Branco',
    shortName: 'Rajado & Branco',
    base: '#5a4f42',
    stripe: '#231e1a',
    secondary: '#766857',
    chestBase: '#f7f6f2',
    cream: '#f7f6f2',
    pawColor: '#f7f6f2',
    nose: '#e6a5a8',
    innerEar: '#d4a6a9',
    eyeCenter: '#e5ee9c',
    eyeColor: '#c7d26e',
    eyeRim: '#4f5c25',
    dotColor: '#f5f4f0',
    dotStroke: '#4a4035',
    pattern: 'bicolor',
    whiteFrontLegs: true,
    whiteBackLower: true,
    whiteNeck: true,
    whiteTailTip: false,
    showCollar: false,
  },
  tabby: {
    label: 'Laranja Rajado',
    shortName: 'Laranja',
    base: '#d9823b',
    stripe: '#9b4816',
    secondary: '#e99d59',
    chestBase: '#f7efe3',
    cream: '#f7efe3',
    pawColor: '#f7efe3',
    nose: '#df8c8c',
    innerEar: '#ebb2ac',
    eyeCenter: '#eef7c8',
    eyeColor: '#6ca94a',
    eyeRim: '#2e5920',
    dotColor: '#ea7c2b',
    dotStroke: '#ffffff',
    pattern: 'tabby',
    whiteFrontLegs: false,
    whiteBackLower: false,
    whiteNeck: false,
    whiteTailTip: true,
    showCollar: false,
  },
  tuxedo: {
    label: 'Frajola',
    shortName: 'Frajola',
    base: '#23262c',
    stripe: '#15171b',
    secondary: '#2f343d',
    chestBase: '#f6f6f4',
    cream: '#f6f6f4',
    pawColor: '#f6f6f4',
    nose: '#e09699',
    innerEar: '#cfa0a4',
    eyeCenter: '#eef7c8',
    eyeColor: '#72b84f',
    eyeRim: '#2b5e22',
    dotColor: '#2c333f',
    dotStroke: '#ffffff',
    pattern: 'tuxedo',
    whiteFrontLegs: false,
    whiteBackLower: false,
    whiteNeck: false,
    whiteTailTip: true,
    showCollar: false,
  },
  white_kitten: {
    label: 'Branco (Filhote · Olho Azul)',
    shortName: 'Branco (Filhote)',
    base: '#faf9f6',
    stripe: '#f2f0ec',
    secondary: '#ffffff',
    chestBase: '#ffffff',
    cream: '#faf9f6',
    pawColor: '#ffffff',
    nose: '#f2a4b2',
    innerEar: '#f5bec8',
    eyeCenter: '#b8e4ff',
    eyeColor: '#3b9eff',
    eyeRim: '#1652a8',
    dotColor: '#ffffff',
    dotStroke: '#3b9eff',
    pattern: 'solid',
    whiteFrontLegs: true,
    whiteBackLower: true,
    whiteNeck: true,
    whiteTailTip: true,
    showCollar: false,
  },
};

// === TEXTURAS PROCEDURAIS PBR DE PELAGEM E ÍRIS ===
function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

let cachedFurBump = null;
function getFurBumpTexture() {
  if (cachedFurBump) return cachedFurBump;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  const rand = seededRand(4217);
  for (let i = 0; i < 4200; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const len = 5 + rand() * 10;
    const v = 90 + Math.floor(rand() * 80);
    ctx.strokeStyle = `rgb(${v},${v},${v})`;
    ctx.lineWidth = 0.8 + rand() * 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 2.5, y + len);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  cachedFurBump = tex;
  return tex;
}

function addFurMicroStrokes(ctx, rand, count = 4800, strength = 0.08) {
  for (let i = 0; i < count; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const len = 5 + rand() * 11;
    ctx.strokeStyle = rand() > 0.5
      ? `rgba(255,250,242,${strength * 0.85})`
      : `rgba(18,14,10,${strength})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 3, y + len);
    ctx.stroke();
  }
}

function drawTabbyStripes(ctx, rand, stripeCol, count, alphaBase = 0.62, widthBase = 12) {
  ctx.strokeStyle = stripeCol;
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const yBase = ((i + 0.5) / count) * 512;
    ctx.globalAlpha = alphaBase + rand() * 0.22;
    ctx.lineWidth = widthBase + rand() * 9;
    ctx.beginPath();
    ctx.moveTo(0, yBase);
    for (let x = 0; x <= 512; x += 28) {
      const wave = Math.sin((x / 512) * Math.PI * 4 + i * 1.1) * 10 + (rand() - 0.5) * 6;
      ctx.lineTo(x, yBase + wave);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function makeFurTexture(coat, variant = 'body') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const seedMap = { body: 3341, head: 9123, leg: 5117, chest: 7741, tail: 6181, cream: 1923 };
  const rand = seededRand(seedMap[variant] || 3341);

  if (variant === 'cream') {
    ctx.fillStyle = coat.cream;
    ctx.fillRect(0, 0, 512, 512);
    addFurMicroStrokes(ctx, rand, 3200, 0.045);
  } else if (variant === 'chest') {
    ctx.fillStyle = coat.chestBase;
    ctx.fillRect(0, 0, 512, 512);
    if (coat.pattern === 'tigrado') {
      // Peito caramelo/areia com colares tigrados e pintinhas (exatamente como o gato da esquerda!)
      const grad = ctx.createLinearGradient(0, 0, 0, 512);
      grad.addColorStop(0, '#c6a277');
      grad.addColorStop(0.5, '#d8b487');
      grad.addColorStop(1, '#c99f70');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
      // 2 colares escuros no alto do peito
      ctx.strokeStyle = coat.stripe;
      ctx.lineCap = 'round';
      for (const cy of [125, 190]) {
        ctx.globalAlpha = 0.68;
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(40, cy - 22);
        ctx.quadraticCurveTo(256, cy + 36, 472, cy - 22);
        ctx.stroke();
      }
      // Pintinhas rajadas no peito
      ctx.fillStyle = coat.stripe;
      for (let i = 0; i < 42; i++) {
        ctx.globalAlpha = 0.25 + rand() * 0.35;
        ctx.beginPath();
        ctx.ellipse(60 + rand() * 392, 230 + rand() * 230, 8 + rand() * 10, 5 + rand() * 7, rand() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      addFurMicroStrokes(ctx, rand, 3600, 0.07);
    } else {
      addFurMicroStrokes(ctx, rand, 2800, 0.04);
    }
  } else if (coat.pattern === 'tigrado') {
    if (variant === 'body') {
      // UV cilíndrico do tronco: x=256 é dorso (u=0.5), x=0 e x=512 é barriga (u=0/1), y=0 peito (v=1), y=512 garupa (v=0)
      const hGrad = ctx.createLinearGradient(0, 0, 512, 0);
      hGrad.addColorStop(0.0, '#cfa77a'); // barriga caramelo
      hGrad.addColorStop(0.18, coat.secondary);
      hGrad.addColorStop(0.5, '#685b4a'); // dorso mais escuro agouti
      hGrad.addColorStop(0.82, coat.secondary);
      hGrad.addColorStop(1.0, '#cfa77a');
      ctx.fillStyle = hGrad;
      ctx.fillRect(0, 0, 512, 512);

      // Listras rajadas marcadas cruzando dorso e flancos
      drawTabbyStripes(ctx, rand, coat.stripe, 11, 0.58, 12);

      // Faixa dorsal escura ao longo da espinha (x=256)
      const spineGrad = ctx.createLinearGradient(210, 0, 302, 0);
      spineGrad.addColorStop(0, 'rgba(35,30,26,0)');
      spineGrad.addColorStop(0.5, 'rgba(35,30,26,0.52)');
      spineGrad.addColorStop(1, 'rgba(35,30,26,0)');
      ctx.fillStyle = spineGrad;
      ctx.fillRect(210, 0, 92, 512);

      // Salpicado agouti (pelos claros e escuros mesclados)
      addFurMicroStrokes(ctx, rand, 5800, 0.11);
    } else if (variant === 'head') {
      // UV cabeça: x=256 centro do rosto (u=0.5), y=0 topo da cabeça, y=256 linha dos olhos, y=420 queixo
      const grad = ctx.createLinearGradient(0, 0, 0, 512);
      grad.addColorStop(0, '#6e604f');
      grad.addColorStop(0.45, coat.base);
      grad.addColorStop(0.72, '#b99f80');
      grad.addColorStop(1, coat.cream);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      // Marcação clássica "M" na testa e listras paralelas no topo do crânio
      ctx.strokeStyle = coat.stripe;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.78;
      for (const ox of [-48, -24, 0, 24, 48]) {
        ctx.lineWidth = ox === 0 ? 7 : 6;
        ctx.beginPath();
        ctx.moveTo(256 + ox * 0.85, 55);
        ctx.quadraticCurveTo(256 + ox * 0.65, 130, 256 + ox * 1.05, 195);
        ctx.stroke();
      }
      // Listras marcadas nas bochechas saindo dos cantos dos olhos (como na foto!)
      ctx.lineWidth = 7;
      for (const side of [-1, 1]) {
        for (const row of [0, 1]) {
          ctx.beginPath();
          ctx.moveTo(256 + side * 66, 248 + row * 28);
          ctx.quadraticCurveTo(256 + side * 115, 254 + row * 32, 256 + side * 165, 276 + row * 34);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      // Contorno claro sutil ao redor dos olhos e focinho claro
      ctx.fillStyle = 'rgba(239, 231, 218, 0.68)';
      ctx.beginPath();
      ctx.ellipse(256, 336, 70, 54, 0, 0, Math.PI * 2);
      ctx.fill();

      addFurMicroStrokes(ctx, rand, 4600, 0.09);
    } else if (variant === 'leg') {
      // Pernas com anéis/pulseiras pretas bem visíveis (marca registrada do gato da esquerda!)
      const grad = ctx.createLinearGradient(0, 0, 0, 512);
      grad.addColorStop(0, '#85735d');
      grad.addColorStop(0.55, '#b6946e');
      grad.addColorStop(1, '#c29f78');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
      drawTabbyStripes(ctx, rand, coat.stripe, 9, 0.74, 15);
      addFurMicroStrokes(ctx, rand, 3600, 0.08);
    } else {
      // Cauda anelada com ponta escura
      ctx.fillStyle = coat.base;
      ctx.fillRect(0, 0, 512, 512);
      drawTabbyStripes(ctx, rand, coat.stripe, 12, 0.76, 16);
      addFurMicroStrokes(ctx, rand, 3200, 0.08);
    }
  } else if (coat.pattern === 'bicolor') {
    if (variant === 'body') {
      // Gato da direita: frente/peito e barriga BRANCO PURO + manta/sela marrom-cinza rajada no dorso e garupa
      ctx.fillStyle = coat.cream;
      ctx.fillRect(0, 0, 512, 512);

      // Manta rajada no dorso/flancos/garupa (x = 128..384 = topo e laterais, y = 135..512 = do meio das costas até garupa)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(118, 512);
      ctx.bezierCurveTo(108, 390, 128, 250, 168, 178);
      ctx.quadraticCurveTo(256, 126, 344, 178);
      ctx.bezierCurveTo(384, 250, 404, 390, 394, 512);
      ctx.closePath();
      ctx.clip();

      ctx.fillStyle = coat.base;
      ctx.fillRect(0, 0, 512, 512);
      drawTabbyStripes(ctx, rand, coat.stripe, 10, 0.56, 13);
      ctx.restore();

      addFurMicroStrokes(ctx, rand, 4600, 0.065);
    } else if (variant === 'head') {
      // Gato da direita: capuz marrom-cinza rajado cobrindo testa/orelhas/olhos + V branco invertido no nariz e bochechas brancas!
      ctx.fillStyle = coat.base;
      ctx.fillRect(0, 0, 512, 512);
      drawTabbyStripes(ctx, rand, coat.stripe, 10, 0.52, 11);

      // Parte inferior do rosto (bochechas inferiores, focinho, queixo) + V branco subindo entre os olhos!
      ctx.fillStyle = coat.cream;
      ctx.beginPath();
      ctx.moveTo(0, 512);
      ctx.lineTo(0, 345);
      // Lado direito da face (x < 256): passa abaixo do olho direito
      ctx.quadraticCurveTo(145, 345, 206, 286);
      // Sobe em V estreito entre os olhos até a ponta da testa!
      ctx.lineTo(256, 176);
      // Desce simetricamente abaixo do olho esquerdo
      ctx.lineTo(306, 286);
      ctx.quadraticCurveTo(367, 345, 512, 345);
      ctx.lineTo(512, 512);
      ctx.closePath();
      ctx.fill();

      // Suaviza leve pelagem na borda do V branco
      addFurMicroStrokes(ctx, rand, 4400, 0.06);
    } else if (variant === 'leg') {
      // Coxa traseira rajada na parte superior descendo para branco no joelho/jarrete (igual à foto!)
      const grad = ctx.createLinearGradient(0, 0, 0, 512);
      grad.addColorStop(0.0, coat.base);
      grad.addColorStop(0.45, coat.secondary);
      grad.addColorStop(0.58, coat.cream);
      grad.addColorStop(1.0, coat.cream);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
      ctx.save();
      ctx.rect(0, 0, 512, 260);
      ctx.clip();
      drawTabbyStripes(ctx, rand, coat.stripe, 6, 0.58, 14);
      ctx.restore();
      addFurMicroStrokes(ctx, rand, 3200, 0.055);
    } else {
      // Cauda marrom-cinza rajada
      ctx.fillStyle = coat.base;
      ctx.fillRect(0, 0, 512, 512);
      drawTabbyStripes(ctx, rand, coat.stripe, 11, 0.64, 15);
      addFurMicroStrokes(ctx, rand, 3000, 0.07);
    }
  } else {
    // Fallback para pelagens extras (tabby / tuxedo)
    ctx.fillStyle = coat.base;
    ctx.fillRect(0, 0, 512, 512);
    if (coat.pattern === 'tabby') {
      drawTabbyStripes(ctx, rand, coat.stripe, variant === 'tail' ? 11 : 9, 0.5, 14);
    }
    addFurMicroStrokes(ctx, rand, 4200, 0.07);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeEyeTexture(coat) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#e8e4d8';
  ctx.fillRect(0, 0, 256, 256);

  // Íris felina verde-amarelada luminosa com contorno escuro (delineado felino da foto!)
  const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 114);
  grad.addColorStop(0, coat.eyeCenter || '#e2eb9a');
  grad.addColorStop(0.38, coat.eyeColor);
  grad.addColorStop(0.80, coat.eyeRim);
  grad.addColorStop(0.92, '#10120e');
  grad.addColorStop(1, '#080908');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(128, 128, 116, 0, Math.PI * 2);
  ctx.fill();

  // Fibras radiais sutis na íris
  ctx.strokeStyle = 'rgba(255, 255, 235, 0.18)';
  ctx.lineWidth = 1.6;
  for (let a = 0; a < 48; a++) {
    const ang = (a / 48) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(ang) * 32, 128 + Math.sin(ang) * 32);
    ctx.lineTo(128 + Math.cos(ang) * 98, 128 + Math.sin(ang) * 98);
    ctx.stroke();
  }

  // Pupila felina vertical amendoada
  ctx.fillStyle = '#090a0c';
  ctx.beginPath();
  ctx.ellipse(128, 128, 20, 72, 0, 0, Math.PI * 2);
  ctx.fill();

  // Brilhos especulares vivos nos olhos
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath();
  ctx.ellipse(104, 96, 15, 11, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.52)';
  ctx.beginPath();
  ctx.arc(154, 154, 7, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// === HELPERS GEOMÉTRICOS ORGÂNICOS ===
function makeSculptedTorsoGeo() {
  const geo = new THREE.SphereGeometry(1, 30, 22);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const nz = pos.getZ(i); // -1 garupa .. +1 peito

    const widthProfile = 0.066 + 0.012 * Math.pow(nz, 2) - 0.004 * nz;
    const heightProfile = 0.072 + 0.008 * Math.sin((nz + 0.3) * Math.PI * 0.5);

    const px = x * widthProfile;
    let py = y * heightProfile;
    const pz = nz * 0.195;

    if (y > 0) {
      py += 0.009 * Math.sin((nz + 1) * Math.PI * 0.5) - 0.004 * Math.cos(nz * Math.PI);
    } else {
      py += 0.011 * (1 - nz * nz) * 0.5;
    }
    py -= 0.006 * nz * nz;

    pos.setXYZ(i, px, py, pz);
  }
  // UV cilíndrico ao longo da espinha: u=0.5 topo do dorso, u=0/1 barriga, v=1 peito, v=0 garupa
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    const u = Math.atan2(px, py) / (Math.PI * 2) + 0.5;
    const v = (pz + 0.195) / 0.39;
    uv.setXY(i, u, v);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeSculptedHeadGeo() {
  const geo = new THREE.SphereGeometry(1, 26, 20);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const cheekBoost = y < 0.15 && z > -0.2 ? (1 - Math.abs(y + 0.15)) * 0.009 : 0;
    const px = x * (0.056 + cheekBoost);
    let py = y * 0.049;
    let pz = z * 0.055;

    if (y > 0.55) {
      py -= (y - 0.55) * 0.012;
    }
    if (z > 0.45 && y < 0.25) {
      pz += (z - 0.45) * 0.016 * (1 - Math.abs(x) * 0.6);
    }

    pos.setXYZ(i, px, py, pz);
  }
  // UV cilíndrico ao redor do rosto: u=0.5 centro frontal (nariz/testa), v=1 topo da cabeça, v=0 queixo
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    const u = Math.atan2(px, pz) / (Math.PI * 2) + 0.5;
    const v = THREE.MathUtils.clamp(py / 0.104 + 0.5, 0.01, 0.99);
    uv.setXY(i, u, v);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeEarGeo(isInner = false) {
  const shape = new THREE.Shape();
  const s = isInner ? 0.72 : 1.0;
  shape.moveTo(-0.022 * s, 0);
  shape.quadraticCurveTo(-0.018 * s, 0.038 * s, 0, 0.055 * s);
  shape.quadraticCurveTo(0.018 * s, 0.038 * s, 0.022 * s, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: isInner ? 0.004 : 0.012,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: isInner ? 0.0015 : 0.004,
    bevelThickness: isInner ? 0.002 : 0.004,
  });
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const cup = (x * x) * 11.5 - (y * 0.06);
    pos.setXYZ(i, x, y, z + cup);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeTaperedLimbGeo(rTop, rBot, length) {
  const geo = new THREE.CylinderGeometry(rTop, rBot, length, 14, 1, false);
  geo.translate(0, -length / 2, 0);
  return geo;
}

// === GRAFO DE NAVEGAÇÃO VERIFICADO DO APARTAMENTO FINAL 02 ===
const NAV_NODES = {
  living_rug_n:     { x: 5.20, y: 3.15, room: 'Living', spot: 'tapete' },
  living_rug_s:     { x: 5.38, y: 4.10, room: 'Living', spot: 'tapete' },
  living_sofa_f:    { x: 5.64, y: 3.52, room: 'Living', spot: 'frente_sofa' },
  living_counter_f: { x: 4.62, y: 4.20, room: 'Living', spot: 'frente_bancada' },
  living_scratch:   { x: 4.52, y: 4.66, room: 'Living', spot: 'arranhador' },
  living_center:  { x: 4.95, y: 2.38, room: 'Living' },
  living_armchair:{ x: 5.30, y: 1.38, room: 'Living', spot: 'poltrona' },
  living_entry:   { x: 2.75, y: 2.20, room: 'Living', spot: 'entrada' },
  living_tv:      { x: 2.70, y: 1.25, room: 'Living', spot: 'tv' },
  living_mid_w:   { x: 3.65, y: 2.42, room: 'Living' },
  living_arch_w:  { x: 5.45, y: 5.05, room: 'Living' },
  living_arch_e:  { x: 6.45, y: 5.10, room: 'Living' },
  living_var_in:  { x: 6.45, y: 1.52, room: 'Living' },

  varanda_door:   { x: 7.02, y: 1.52, room: 'Varanda' },
  varanda_mid:    { x: 7.34, y: 1.45, room: 'Varanda' },
  varanda_sun:    { x: 7.45, y: 0.65, room: 'Varanda', spot: 'sol' },

  coz_pass:       { x: 4.25, y: 5.08, room: 'Cozinha' },
  coz_e:          { x: 3.88, y: 4.90, room: 'Cozinha' },
  coz_mid:        { x: 2.85, y: 4.74, room: 'Cozinha', spot: 'cozinha' },
  coz_w:          { x: 1.55, y: 4.82, room: 'Cozinha' },
  coz_s:          { x: 1.98, y: 5.88, room: 'Cozinha', spot: 'cozinha' },

  serv_door:      { x: 2.05, y: 6.58, room: 'Área de Serviço' },
  serv_in:        { x: 2.02, y: 7.35, room: 'Área de Serviço' },
  serv_spot:      { x: 1.72, y: 7.68, room: 'Área de Serviço', spot: 'servico' },

  circ_w:         { x: 7.52, y: 5.10, room: 'Circulação' },
  circ_e:         { x: 8.56, y: 5.10, room: 'Circulação' },

  banho_soc_door: { x: 7.98, y: 4.55, room: 'Banho Social' },
  banho_soc_in:   { x: 7.92, y: 4.10, room: 'Banho Social', spot: 'banho' },

  q3_door:        { x: 7.52, y: 5.64, room: 'Quarto Criança' },
  q3_in:          { x: 7.32, y: 6.14, room: 'Quarto Criança' },
  q3_rug:         { x: 6.58, y: 6.62, room: 'Quarto Criança', spot: 'tapete_q3' },
  q3_center:      { x: 6.32, y: 7.28, room: 'Quarto Criança', spot: 'quarto3' },

  q2_door:        { x: 8.58, y: 5.64, room: 'Escritório' },
  q2_in:          { x: 8.66, y: 6.38, room: 'Escritório' },
  q2_mid:         { x: 8.88, y: 7.18, room: 'Escritório', spot: 'escritorio' },
  q2_east:        { x: 10.22, y: 7.16, room: 'Escritório', spot: 'escritorio_sofa' },
  q2_shelf:       { x: 10.52, y: 6.82, room: 'Escritório' },

  suite_door:     { x: 9.10, y: 5.06, room: 'Suíte' },
  suite_in:       { x: 9.52, y: 4.86, room: 'Suíte' },
  suite_w:        { x: 9.65, y: 3.78, room: 'Suíte', spot: 'suite' },
  suite_nw:       { x: 10.25, y: 3.24, room: 'Suíte' },
  suite_n:        { x: 11.25, y: 3.24, room: 'Suíte', spot: 'suite_cama' },
  suite_ne:       { x: 12.48, y: 3.28, room: 'Suíte' },
  suite_e:        { x: 12.74, y: 4.25, room: 'Suíte', spot: 'suite_janela' },
  suite_se:       { x: 12.66, y: 5.02, room: 'Suíte' },

  banho_st_door:  { x: 12.48, y: 5.64, room: 'Banho Suíte' },
  banho_st_in:    { x: 12.78, y: 6.38, room: 'Banho Suíte', spot: 'banho_suite' },
};

const NAV_EDGES = [
  ['living_rug_n', 'living_rug_s'],
  ['living_rug_n', 'living_sofa_f'],
  ['living_rug_s', 'living_sofa_f'],
  ['living_rug_n', 'living_counter_f'],
  ['living_rug_s', 'living_counter_f'],
  ['living_counter_f', 'living_scratch'],
  ['living_rug_n', 'living_center'],
  ['living_rug_s', 'living_scratch'],
  ['living_rug_s', 'living_arch_w'],
  ['living_scratch', 'living_arch_w'],
  ['living_scratch', 'coz_pass'],
  ['living_arch_w', 'coz_pass'],
  ['living_arch_w', 'living_arch_e'],
  ['living_center', 'living_armchair'],
  ['living_center', 'living_mid_w'],
  ['living_center', 'living_var_in'],
  ['living_armchair', 'living_var_in'],
  ['living_mid_w', 'living_entry'],
  ['living_entry', 'living_tv'],

  ['living_var_in', 'varanda_door'],
  ['varanda_door', 'varanda_mid'],
  ['varanda_mid', 'varanda_sun'],

  ['coz_pass', 'coz_e'],
  ['coz_e', 'coz_mid'],
  ['coz_mid', 'coz_w'],
  ['coz_mid', 'coz_s'],
  ['coz_w', 'coz_s'],
  ['coz_s', 'serv_door'],
  ['serv_door', 'serv_in'],
  ['serv_in', 'serv_spot'],

  ['living_arch_e', 'circ_w'],
  ['circ_w', 'circ_e'],
  ['circ_w', 'banho_soc_door'],
  ['circ_e', 'banho_soc_door'],
  ['banho_soc_door', 'banho_soc_in'],

  ['circ_w', 'q3_door'],
  ['q3_door', 'q3_in'],
  ['q3_in', 'q3_rug'],
  ['q3_rug', 'q3_center'],

  ['circ_e', 'q2_door'],
  ['q2_door', 'q2_in'],
  ['q2_in', 'q2_mid'],
  ['q2_mid', 'q2_east'],
  ['q2_east', 'q2_shelf'],

  ['circ_e', 'suite_door'],
  ['suite_door', 'suite_in'],
  ['suite_in', 'suite_w'],
  ['suite_w', 'suite_nw'],
  ['suite_nw', 'suite_n'],
  ['suite_n', 'suite_ne'],
  ['suite_ne', 'suite_e'],
  ['suite_e', 'suite_se'],
  ['suite_se', 'banho_st_door'],
  ['banho_st_door', 'banho_st_in'],
];

const ADJ = {};
for (const k of Object.keys(NAV_NODES)) ADJ[k] = [];
for (const [a, b] of NAV_EDGES) {
  ADJ[a].push(b);
  ADJ[b].push(a);
}

const FAVORITE_DESTINATIONS = [
  'living_rug_n',
  'living_rug_s',
  'living_scratch',
  'living_armchair',
  'living_tv',
  'varanda_sun',
  'coz_mid',
  'coz_s',
  'serv_spot',
  'q3_rug',
  'q3_center',
  'q2_mid',
  'q2_east',
  'suite_w',
  'suite_n',
  'suite_e',
  'banho_soc_in',
  'banho_st_in',
];

function findShortestPath(startId, goalId) {
  if (startId === goalId) return [startId];
  const dist = { [startId]: 0 };
  const prev = {};
  const queue = [startId];
  while (queue.length > 0) {
    queue.sort((a, b) => dist[a] - dist[b]);
    const u = queue.shift();
    if (u === goalId) break;
    for (const v of ADJ[u]) {
      const nu = NAV_NODES[u];
      const nv = NAV_NODES[v];
      const d = dist[u] + Math.hypot(nv.x - nu.x, nv.y - nu.y);
      if (dist[v] === undefined || d < dist[v]) {
        dist[v] = d;
        prev[v] = u;
        queue.push(v);
      }
    }
  }
  const path = [];
  let cur = goalId;
  while (cur) {
    path.unshift(cur);
    cur = prev[cur];
  }
  return path.length > 0 && path[0] === startId ? path : [startId];
}

function getFloorElevation(mx, my) {
  if (mx >= 4.78 && mx <= 6.23 && my >= 2.75 && my <= 4.70) return 0.024;
  if (mx >= 9.08 && mx <= 10.20 && my >= 6.32 && my <= 7.12) return 0.020;
  if (mx >= 5.42 && mx <= 6.92 && my >= 5.92 && my <= 7.02) return 0.020;
  return 0.0;
}

function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

// === COORDENADOR DE ROTEIRO ALTERNADO: BANCADA PRETA (10s) E SOFÁ (10s) ===
const PERCH_SIT_DURATION = 10.0;
const SOFA_SEAT_Y = 0.42;         // topo exato das almofadas do sofá (0.28 + 0.14)
const SOFA_SEAT_X = 6.26;         // centro livre do assento à frente das almofadas decorativas
const SOFA_FRONT_X = 5.64;        // ponto de salto no tapete em frente ao sofá
const SOFA_CUSHION_Z = [3.52, 2.95, 4.08];

const COUNTER_SEAT_Y = 0.978;     // topo exato do tampo de granito preto (0.94 + 0.038)
const COUNTER_SEAT_X = 4.06;      // centro da bancada preta (3.88..4.24)
const COUNTER_FRONT_X = 4.62;     // ponto de salto no Living em frente à bancada
const COUNTER_SPOT_Z = [4.10, 4.46]; // dois pontos bem centrados sobre o tampo preto

export function createSofaSchedule(totalCats = 2) {
  const perches = {
    counter: { turnIndex: 0, occupant: -1, spotCounter: 0 }, // Gato 1 sobe primeiro na Bancada Preta
    sofa:    { turnIndex: 1, occupant: -1, spotCounter: 0 }, // Gato 2 faz o 1º turno no Sofá
  };
  const lastPerchByCat = new Array(totalCats).fill(null);

  function buildSlot(kind) {
    const p = perches[kind];
    const idx = p.spotCounter++;
    if (kind === 'counter') {
      const z = COUNTER_SPOT_Z[idx % COUNTER_SPOT_Z.length];
      return {
        kind: 'counter',
        label: 'Bancada',
        roomLabel: 'Bancada Preta',
        nodeId: 'living_counter_f',
        frontX: COUNTER_FRONT_X,
        frontY: z,
        seatX: COUNTER_SEAT_X,
        seatY: z,
        seatHeight: COUNTER_SEAT_Y,
        jumpHeading: -Math.PI / 2,  // vira para Oeste (-X) olhando a bancada antes de pular
        sitHeading: Math.PI / 2,    // sentado olhando para a sala (+X), igual à foto!
        downHeading: Math.PI / 2,   // vira para o Living (+X) ao descer
        peakBoost: 0.24,
        duration: PERCH_SIT_DURATION,
      };
    }
    const z = SOFA_CUSHION_Z[idx % SOFA_CUSHION_Z.length];
    return {
      kind: 'sofa',
      label: 'Sofá',
      roomLabel: 'Sofá (Living)',
      nodeId: 'living_sofa_f',
      frontX: SOFA_FRONT_X,
      frontY: z,
      seatX: SOFA_SEAT_X,
      seatY: z,
      seatHeight: SOFA_SEAT_Y,
      jumpHeading: Math.PI / 2,   // vira para Leste (+X) olhando o sofá antes de pular
      sitHeading: -Math.PI / 2,   // sentado olhando para a sala (-X)
      downHeading: -Math.PI / 2,  // vira para o tapete (-X) ao descer
      peakBoost: 0.22,
      duration: PERCH_SIT_DURATION,
    };
  }

  function preferredOrder(catIndex) {
    if (lastPerchByCat[catIndex] === 'counter') return ['sofa', 'counter'];
    if (lastPerchByCat[catIndex] === 'sofa') return ['counter', 'sofa'];
    return catIndex === 0 ? ['counter', 'sofa'] : ['sofa', 'counter'];
  }

  return {
    isMyTurn(catIndex) {
      return preferredOrder(catIndex).some(
        (k) => perches[k].occupant === -1 && perches[k].turnIndex === catIndex
      );
    },
    claimSofa(catIndex) {
      for (const k of preferredOrder(catIndex)) {
        const p = perches[k];
        if (p.occupant === -1 && p.turnIndex === catIndex) {
          p.occupant = catIndex;
          lastPerchByCat[catIndex] = k;
          return buildSlot(k);
        }
      }
      return null;
    },
    releaseSofa(catIndex, kind) {
      const targetKinds = kind ? [kind] : ['counter', 'sofa'];
      for (const k of targetKinds) {
        if (perches[k] && perches[k].occupant === catIndex) {
          perches[k].occupant = -1;
          perches[k].turnIndex = (catIndex + 1) % totalCats;
        }
      }
    },
  };
}

// === CONSTRUTOR DE CADA GATO 3D ===
export function createApartmentCat({
  toX,
  toZ,
  initialCoat = 'tigrado',
  startNode = 'living_rug_n',
  startHeading = 0.35,
  cruiseSpeed = 0.60,
  catName = 'Tigrado',
  scale = 1.0,
  catIndex = 0,
  sofaSchedule = null,
  initialStrollStops = 1,
}) {
  const root = new THREE.Group();
  root.name = `domestic-cat-${catName}`;
  root.scale.setScalar(scale);

  const furBump = getFurBumpTexture();
  const mats = {
    body: new THREE.MeshStandardMaterial({ roughness: 0.89, metalness: 0.01, bumpMap: furBump, bumpScale: 0.004 }),
    head: new THREE.MeshStandardMaterial({ roughness: 0.87, metalness: 0.01, bumpMap: furBump, bumpScale: 0.0035 }),
    leg: new THREE.MeshStandardMaterial({ roughness: 0.88, metalness: 0.01, bumpMap: furBump, bumpScale: 0.0035 }),
    chest: new THREE.MeshStandardMaterial({ roughness: 0.90, metalness: 0.01, bumpMap: furBump, bumpScale: 0.0035 }),
    tail: new THREE.MeshStandardMaterial({ roughness: 0.88, metalness: 0.01, bumpMap: furBump, bumpScale: 0.004 }),
    cream: new THREE.MeshStandardMaterial({ roughness: 0.90, metalness: 0.01, bumpMap: furBump, bumpScale: 0.003 }),
    paw: new THREE.MeshStandardMaterial({ roughness: 0.88, metalness: 0.01, bumpMap: furBump, bumpScale: 0.0025 }),
    earOuter: new THREE.MeshStandardMaterial({ roughness: 0.88, metalness: 0.01, bumpMap: furBump, bumpScale: 0.003 }),
    innerEar: new THREE.MeshStandardMaterial({ roughness: 0.80, metalness: 0.0 }),
    nose: new THREE.MeshStandardMaterial({ roughness: 0.38, metalness: 0.03 }),
    eye: new THREE.MeshStandardMaterial({ roughness: 0.04, metalness: 0.08 }),
    eyelid: new THREE.MeshStandardMaterial({ roughness: 0.86, metalness: 0.0 }),
    whisker: new THREE.MeshStandardMaterial({ color: '#f5f4f0', roughness: 0.45 }),
  };

  let currentCoatKey = initialCoat;
  let currentTextures = [];

  // === HIERARQUIA ARTICULADA DO CORPO (cat faces +Z, y=0 is floor) ===
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.224, 0);
  root.add(bodyGroup);

  const torsoMesh = new THREE.Mesh(makeSculptedTorsoGeo(), mats.body);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  bodyGroup.add(torsoMesh);

  // Peito fofinho integrado suavemente ao contorno do tórax
  const chestBib = new THREE.Mesh(new THREE.SphereGeometry(0.053, 18, 14), mats.chest);
  chestBib.scale.set(0.80, 0.96, 0.70);
  chestBib.position.set(0, -0.018, 0.145);
  chestBib.castShadow = true;
  bodyGroup.add(chestBib);

  // Barriga suave
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.050, 16, 12), mats.chest);
  belly.scale.set(0.80, 0.68, 2.05);
  belly.position.set(0, -0.036, 0.01);
  bodyGroup.add(belly);

  // Transição suave na base do pescoço e na raiz da cauda
  const neckCollarBlend = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 12), mats.body);
  neckCollarBlend.scale.set(0.92, 0.90, 1.02);
  neckCollarBlend.position.set(0, 0.028, 0.146);
  bodyGroup.add(neckCollarBlend);

  const tailRootBlend = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), mats.tail);
  tailRootBlend.scale.set(0.95, 0.92, 1.12);
  tailRootBlend.position.set(0, 0.024, -0.168);
  bodyGroup.add(tailRootBlend);

  // === PESCOÇO & CABEÇA ===
  const neckGroup = new THREE.Group();
  neckGroup.position.set(0, 0.042, 0.155);
  bodyGroup.add(neckGroup);

  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.051, 0.088, 16), mats.body);
  neckMesh.position.set(0, 0.030, 0.016);
  neckMesh.rotation.x = 0.44;
  neckMesh.castShadow = true;
  neckGroup.add(neckMesh);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.070, 0.044);
  neckGroup.add(headGroup);

  const cranium = new THREE.Mesh(makeSculptedHeadGeo(), mats.head);
  cranium.castShadow = true;
  cranium.receiveShadow = true;
  headGroup.add(cranium);

  // Ponte nasal suave (branca no Rajado & Branco, rajada clara no Tigrado)
  const snoutBridge = new THREE.Mesh(new THREE.SphereGeometry(0.022, 14, 12), mats.cream);
  snoutBridge.scale.set(0.86, 0.74, 1.32);
  snoutBridge.position.set(0, -0.005, 0.046);
  headGroup.add(snoutBridge);

  // Almofadas dos bigodes (bochechas fofas do focinho)
  for (const side of [-1, 1]) {
    const whiskerPad = new THREE.Mesh(new THREE.SphereGeometry(0.0155, 14, 12), mats.cream);
    whiskerPad.scale.set(1.05, 0.82, 1.02);
    whiskerPad.position.set(side * 0.0135, -0.012, 0.054);
    headGroup.add(whiskerPad);
  }

  // Queixo delicado
  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.015, 12, 10), mats.cream);
  chin.scale.set(1.08, 0.66, 1.0);
  chin.position.set(0, -0.027, 0.046);
  headGroup.add(chin);

  // Narizinho triangular delicado
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.0082, 12, 10), mats.nose);
  nose.scale.set(1.22, 0.78, 0.85);
  nose.position.set(0, -0.007, 0.068);
  headGroup.add(nose);

  // Olhos expressivos com pálpebras animáveis (piscar)
  const eyelids = [];
  for (const side of [-1, 1]) {
    const eyeSocket = new THREE.Group();
    eyeSocket.position.set(side * 0.0245, 0.0085, 0.045);
    eyeSocket.rotation.y = side * 0.28;
    eyeSocket.rotation.z = -side * 0.14;
    headGroup.add(eyeSocket);

    const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.0138, 18, 14), mats.eye);
    eyeball.scale.set(1.06, 0.96, 0.72);
    eyeball.rotation.y = -Math.PI / 2;
    eyeSocket.add(eyeball);

    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.0150, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
      mats.eyelid
    );
    lid.scale.set(1.07, 0.98, 0.78);
    lid.rotation.x = -0.78;
    eyeSocket.add(lid);
    eyelids.push(lid);
  }

  // Orelhas articuladas independentes
  const earOuterGeo = makeEarGeo(false);
  const earInnerGeo = makeEarGeo(true);
  const ears = [];
  for (const side of [-1, 1]) {
    const earPivot = new THREE.Group();
    earPivot.position.set(side * 0.032, 0.032, -0.004);
    earPivot.rotation.set(0.14, side * 0.24, -side * 0.24);
    headGroup.add(earPivot);

    const earOuter = new THREE.Mesh(earOuterGeo, mats.earOuter);
    earOuter.castShadow = true;
    earPivot.add(earOuter);

    const earInner = new THREE.Mesh(earInnerGeo, mats.innerEar);
    earInner.position.set(0, 0.005, 0.009);
    earPivot.add(earInner);

    ears.push({ pivot: earPivot, baseRotZ: -side * 0.24, baseRotY: side * 0.24, side });
  }

  // Bigodes finos longos e brancos (como na foto!)
  for (const side of [-1, 1]) {
    for (let w = 0; w < 4; w++) {
      const spreadY = (w - 1.5) * 0.0045;
      const len = 0.056 + (w === 1 || w === 2 ? 0.014 : 0);
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.020, -0.012 + spreadY, 0.058),
        new THREE.Vector3(side * (0.020 + len * 0.55), -0.013 + spreadY * 1.35, 0.056 - w * 0.0015),
        new THREE.Vector3(side * (0.020 + len), -0.020 + spreadY * 2.0, 0.044 - w * 0.002),
      ]);
      const wMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 6, 0.00075, 4, false), mats.whisker);
      headGroup.add(wMesh);
    }
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.022, 0.024, 0.044),
      new THREE.Vector3(side * 0.037, 0.038, 0.045),
      new THREE.Vector3(side * 0.052, 0.044, 0.038),
    ]);
    headGroup.add(new THREE.Mesh(new THREE.TubeGeometry(browCurve, 5, 0.00065, 4, false), mats.whisker));
  }

  // === PATAS ARTICULADAS ===
  function createFrontLeg(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.042, -0.006, 0.114);
    bodyGroup.add(shoulder);

    const upperLen = 0.095;
    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.0238, 12, 10), mats.leg);
    shoulder.add(shoulderCap);

    const upper = new THREE.Mesh(makeTaperedLimbGeo(0.024, 0.017, upperLen), mats.leg);
    upper.castShadow = true;
    shoulder.add(upper);

    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), mats.leg);
    elbowJoint.position.y = -upperLen;
    shoulder.add(elbowJoint);

    const elbow = new THREE.Group();
    elbow.position.y = -upperLen;
    shoulder.add(elbow);

    const lowerLen = 0.108;
    const lower = new THREE.Mesh(makeTaperedLimbGeo(0.0165, 0.0125, lowerLen), mats.leg);
    lower.castShadow = true;
    elbow.add(lower);

    const pawGroup = new THREE.Group();
    pawGroup.position.set(0, -lowerLen, 0.008);
    elbow.add(pawGroup);

    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.017, 14, 10), mats.paw);
    paw.scale.set(0.95, 0.80, 1.32);
    paw.castShadow = true;
    pawGroup.add(paw);

    return { shoulder, elbow, pawGroup, shoulderCap, upper, elbowJoint, lower, pawMesh: paw };
  }

  function createBackLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.044, 0.001, -0.118);
    bodyGroup.add(hip);

    const thighLen = 0.090;
    const hipCap = new THREE.Mesh(new THREE.SphereGeometry(0.030, 12, 10), mats.leg);
    hipCap.scale.set(0.76, 0.95, 1.12);
    hip.add(hipCap);

    const thigh = new THREE.Mesh(makeTaperedLimbGeo(0.031, 0.0195, thighLen), mats.leg);
    thigh.scale.set(0.76, 1, 1.15);
    thigh.castShadow = true;
    hip.add(thigh);

    const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.0185, 10, 8), mats.leg);
    kneeJoint.position.y = -thighLen;
    hip.add(kneeJoint);

    const knee = new THREE.Group();
    knee.position.y = -thighLen;
    hip.add(knee);

    const shinLen = 0.085;
    const shin = new THREE.Mesh(makeTaperedLimbGeo(0.018, 0.0125, shinLen), mats.leg);
    shin.castShadow = true;
    knee.add(shin);

    const hockJoint = new THREE.Mesh(new THREE.SphereGeometry(0.0125, 10, 8), mats.leg);
    hockJoint.position.y = -shinLen;
    knee.add(hockJoint);

    const hock = new THREE.Group();
    hock.position.y = -shinLen;
    knee.add(hock);

    const metaLen = 0.052;
    const meta = new THREE.Mesh(makeTaperedLimbGeo(0.012, 0.0115, metaLen), mats.leg);
    meta.castShadow = true;
    hock.add(meta);

    const pawGroup = new THREE.Group();
    pawGroup.position.set(0, -metaLen, 0.010);
    hock.add(pawGroup);

    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.017, 14, 10), mats.paw);
    paw.scale.set(0.92, 0.80, 1.38);
    paw.castShadow = true;
    pawGroup.add(paw);

    return { hip, knee, hock, pawGroup, thigh, kneeJoint, shin, hockJoint, meta, pawMesh: paw };
  }

  const frontL = createFrontLeg(1);
  const frontR = createFrontLeg(-1);
  const backL = createBackLeg(1);
  const backR = createBackLeg(-1);

  // === CAUDA ARTICULADA EM 7 SEGMENTOS ===
  const tailSegments = [];
  const tailBase = new THREE.Group();
  tailBase.position.set(0, 0.028, -0.168);
  bodyGroup.add(tailBase);

  let parentSeg = tailBase;
  const segCount = 7;
  const segLen = 0.040;
  let tailTipCap = null;
  for (let i = 0; i < segCount; i++) {
    const segGroup = new THREE.Group();
    if (i > 0) segGroup.position.set(0, 0, -segLen);
    parentSeg.add(segGroup);

    const r0 = lerp(0.017, 0.0105, i / segCount);
    const r1 = lerp(0.0155, 0.009, (i + 1) / segCount);
    const jointSphere = new THREE.Mesh(new THREE.SphereGeometry(r0, 10, 8), mats.tail);
    segGroup.add(jointSphere);

    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, segLen, 10), mats.tail);
    cyl.rotation.x = -Math.PI / 2;
    cyl.position.z = -segLen / 2;
    cyl.castShadow = true;
    segGroup.add(cyl);

    if (i === segCount - 1) {
      tailTipCap = new THREE.Mesh(new THREE.SphereGeometry(r1, 10, 8), mats.tail);
      tailTipCap.position.z = -segLen;
      segGroup.add(tailTipCap);
    }

    tailSegments.push(segGroup);
    parentSeg = segGroup;
  }

  function applyCoat(coatKey) {
    const coat = CAT_COATS[coatKey] || CAT_COATS.tigrado;
    currentCoatKey = coatKey in CAT_COATS ? coatKey : 'tigrado';

    for (const t of currentTextures) t.dispose();
    currentTextures = [];

    const texBody = makeFurTexture(coat, 'body');
    const texHead = makeFurTexture(coat, 'head');
    const texLeg = makeFurTexture(coat, 'leg');
    const texChest = makeFurTexture(coat, 'chest');
    const texTail = makeFurTexture(coat, 'tail');
    const texCream = makeFurTexture(coat, 'cream');
    const texEye = makeEyeTexture(coat);
    currentTextures.push(texBody, texHead, texLeg, texChest, texTail, texCream, texEye);

    mats.body.map = texBody;
    mats.body.needsUpdate = true;

    mats.head.map = texHead;
    mats.head.needsUpdate = true;

    mats.leg.map = texLeg;
    mats.leg.needsUpdate = true;

    mats.chest.map = texChest;
    mats.chest.needsUpdate = true;

    mats.tail.map = texTail;
    mats.tail.needsUpdate = true;

    mats.cream.map = texCream;
    mats.cream.needsUpdate = true;

    mats.paw.color.set(coat.pawColor);
    mats.earOuter.color.set(coat.pattern === 'bicolor' ? '#4a4036' : coat.base);
    mats.innerEar.color.set(coat.innerEar);
    mats.nose.color.set(coat.nose);
    mats.eye.map = texEye;
    mats.eye.needsUpdate = true;
    mats.eyelid.color.set(coat.base);

    // Atribuição fiel por parte do corpo (ex: Rajado e Branco tem pescoço, peito e patas dianteiras 100% brancos!)
    neckMesh.material = coat.whiteNeck ? mats.cream : mats.body;
    neckCollarBlend.material = coat.whiteNeck ? mats.cream : mats.body;
    snoutBridge.material = coat.pattern === 'tigrado' ? mats.head : mats.cream;

    const frontLegMat = coat.whiteFrontLegs ? mats.cream : mats.leg;
    for (const leg of [frontL, frontR]) {
      leg.shoulderCap.material = frontLegMat;
      leg.upper.material = frontLegMat;
      leg.elbowJoint.material = frontLegMat;
      leg.lower.material = frontLegMat;
      leg.pawMesh.material = mats.paw;
    }

    const backLowerMat = coat.whiteBackLower ? mats.cream : mats.leg;
    for (const leg of [backL, backR]) {
      leg.thigh.material = mats.leg;
      leg.kneeJoint.material = backLowerMat;
      leg.shin.material = backLowerMat;
      leg.hockJoint.material = backLowerMat;
      leg.meta.material = backLowerMat;
      leg.pawMesh.material = mats.paw;
    }

    if (tailTipCap) {
      tailTipCap.material = coat.whiteTailTip ? mats.cream : mats.tail;
    }
  }
  applyCoat(initialCoat);

  // === ESTADO DA IA, ROTEIRO PELA CASA E TURNO NO SOFÁ ===
  let currentNodeId = startNode in NAV_NODES ? startNode : 'living_rug_n';
  let pathQueue = [];
  let state = 'walk'; // 'walk' | 'idle' | 'sit' | 'stretch' | 'to_sofa' | 'jump_up' | 'sofa_sit' | 'jump_down'
  let stateTimer = 0;
  let stateDuration = 0;
  let sitBlend = 0;
  let stretchBlend = 0;
  let walkBlend = 1;
  let jumpBlend = 0;
  let walkPhase = Math.random() * Math.PI * 2;
  let totalTime = Math.random() * 10;

  // Controle do roteiro pela casa vs. turno de 10s no sofá
  let strollStopsRemaining = initialStrollStops;
  let activeSofaSlot = null;
  let jumpStart = { x: 0, y: 0, h: 0 };
  let jumpEnd = { x: 0, y: 0, h: 0 };
  let jumpPeakH = 0.60;
  let jumpProgress = 0;

  let posX = NAV_NODES[currentNodeId].x;
  let posY = NAV_NODES[currentNodeId].y;
  let heading = startHeading;
  let floorY = getFloorElevation(posX, posY);

  let blinkTimer = 1.8 + Math.random() * 2.5;
  let blinkAmount = 0;
  let earTwitchTimer = 2.0 + Math.random() * 3.0;
  let earTwitchSide = 0;
  let earTwitchPhase = 0;
  let targetHeadYaw = 0;
  let targetHeadPitch = 0;
  let headYaw = 0;
  let headPitch = 0;
  let lookChangeTimer = 1.4;
  let happyBoost = 0;

  // Destinos de passeio pela casa (fora do sofá) para variar bem os cômodos
  const HOUSE_STROLL_DESTINATIONS = FAVORITE_DESTINATIONS.filter(
    (id) => id !== 'living_rug_n' && id !== 'living_rug_s'
  );

  function pickNextDestination(avoidId = currentNodeId) {
    // Se já passeou pelos cômodos e é a vez deste gato na Bancada Preta ou no Sofá, vai direto!
    if (sofaSchedule && strollStopsRemaining <= 0 && sofaSchedule.isMyTurn(catIndex)) {
      const slot = sofaSchedule.claimSofa(catIndex);
      if (slot) {
        activeSofaSlot = slot;
        const path = findShortestPath(currentNodeId, slot.nodeId);
        pathQueue = path.slice(1);
        state = 'to_sofa';
        return;
      }
    }

    const pool = strollStopsRemaining <= 1 ? FAVORITE_DESTINATIONS : HOUSE_STROLL_DESTINATIONS;
    const candidates = pool.filter((id) => id !== avoidId);
    const goalId = candidates[Math.floor(Math.random() * candidates.length)];
    const path = findShortestPath(currentNodeId, goalId);
    pathQueue = path.slice(1);
    if (pathQueue.length === 0) {
      const neighbors = ADJ[currentNodeId];
      if (neighbors && neighbors.length > 0) {
        pathQueue = [neighbors[Math.floor(Math.random() * neighbors.length)]];
      }
    }
    state = 'walk';
  }
  pickNextDestination();

  root.position.set(toX(posX), floorY, toZ(posY));
  root.rotation.y = heading;

  function triggerAttention(cameraPos) {
    happyBoost = 1.0;
    if (state === 'walk') {
      state = 'idle';
      stateTimer = 0;
      stateDuration = 2.4;
    }
    if (cameraPos) {
      const dx = cameraPos.x - root.position.x;
      const dz = cameraPos.z - root.position.z;
      const angToCam = Math.atan2(dx, dz);
      targetHeadYaw = THREE.MathUtils.clamp(wrapAngle(angToCam - heading), -0.85, 0.85);
      targetHeadPitch = -0.35;
      lookChangeTimer = 2.6;
    }
  }

  function update(dt, otherCats = []) {
    totalTime += dt;
    if (happyBoost > 0) happyBoost = Math.max(0, happyBoost - dt * 0.45);

    let moveSpeed = 0;
    let turnRate = 0;
    let onSofaOrJumping = false;

    if (state === 'walk' || state === 'to_sofa') {
      // Se estiver apenas passeando e chegar a vez do sofá, agenda ida assim que concluir este trajeto
      if (state === 'walk' && sofaSchedule && strollStopsRemaining <= 0 && sofaSchedule.isMyTurn(catIndex)) {
        const slot = sofaSchedule.claimSofa(catIndex);
        if (slot) {
          activeSofaSlot = slot;
          const path = findShortestPath(currentNodeId, slot.nodeId);
          // Mantém o nó atual como primeiro waypoint para não cortar cantos de paredes ao mudar de direção no meio do corredor
          pathQueue = path.length > 0 ? path : [slot.nodeId];
          state = 'to_sofa';
        }
      }

      if (pathQueue.length === 0) {
        if (state === 'to_sofa' && activeSofaSlot) {
          // Alinha na frente exata da almofada escolhida no sofá e prepara o salto
          const dxSlot = activeSofaSlot.frontX - posX;
          const dySlot = activeSofaSlot.frontY - posY;
          const dSlot = Math.hypot(dxSlot, dySlot);
          if (dSlot > 0.06) {
            const desiredHeading = Math.atan2(dxSlot, dySlot);
            const diff = wrapAngle(desiredHeading - heading);
            const stepTurn = THREE.MathUtils.clamp(diff, -3.8 * dt, 3.8 * dt);
            heading = wrapAngle(heading + stepTurn);
            turnRate = stepTurn / Math.max(dt, 0.001);
            moveSpeed = cruiseSpeed * Math.max(0.35, Math.cos(Math.min(Math.abs(diff), Math.PI * 0.5)));
            const stepDist = Math.min(dSlot, moveSpeed * dt);
            posX += Math.sin(heading) * stepDist;
            posY += Math.cos(heading) * stepDist;
          } else {
            // Vira de frente para o sofá (+X) ou bancada preta (-X) antes de pular
            const facePerch = activeSofaSlot.jumpHeading;
            const diff = wrapAngle(facePerch - heading);
            if (Math.abs(diff) > 0.12) {
              const stepTurn = THREE.MathUtils.clamp(diff, -4.2 * dt, 4.2 * dt);
              heading = wrapAngle(heading + stepTurn);
            } else {
              heading = facePerch;
              jumpStart = { x: posX, y: posY, h: getFloorElevation(posX, posY) };
              jumpEnd = { x: activeSofaSlot.seatX, y: activeSofaSlot.seatY, h: activeSofaSlot.seatHeight };
              jumpPeakH = activeSofaSlot.seatHeight + (activeSofaSlot.peakBoost || 0.22);
              jumpProgress = 0;
              state = 'jump_up';
              stateTimer = 0;
            }
          }
        } else {
          // Chegou a um ponto de passeio pela casa
          if (strollStopsRemaining > 0) strollStopsRemaining--;
          const node = NAV_NODES[currentNodeId];
          const r = Math.random();
          if (node && node.spot === 'arranhador' && r < 0.72) {
            state = 'stretch';
            stateTimer = 0;
            stateDuration = 2.6;
          } else if (r < 0.45) {
            state = 'sit';
            stateTimer = 0;
            stateDuration = 2.4 + Math.random() * 2.0;
          } else if (r < 0.78) {
            state = 'idle';
            stateTimer = 0;
            stateDuration = 1.8 + Math.random() * 1.8;
          } else {
            state = 'stretch';
            stateTimer = 0;
            stateDuration = 2.4;
          }
        }
      } else {
        const nextId = pathQueue[0];
        const target = NAV_NODES[nextId];
        const dx = target.x - posX;
        const dy = target.y - posY;
        const dist = Math.hypot(dx, dy);

        if (dist < 0.24 && pathQueue.length > 1) {
          currentNodeId = pathQueue.shift();
        } else if (dist < 0.08) {
          currentNodeId = pathQueue.shift();
        } else {
          let aimX = target.x;
          let aimY = target.y;
          let slowForCat = 1.0;

          // Desvio gentil se o outro gato estiver no chão perto do caminho
          for (const other of otherCats) {
            if (!other || other === api) continue;
            const op = other.getPlanPosition();
            if (op.state === 'sofa_sit' || op.state === 'jump_up' || op.state === 'jump_down') continue;
            const ox = posX - op.x;
            const oy = posY - op.y;
            const dCat = Math.hypot(ox, oy);
            if (dCat > 0.001 && dCat < 0.62) {
              const push = ((0.62 - dCat) / 0.62) * 0.42;
              aimX += (ox / dCat) * push;
              aimY += (oy / dCat) * push;
              if (dCat < 0.42) slowForCat = 0.45;
            }
          }

          const desiredHeading = Math.atan2(aimX - posX, aimY - posY);
          const diff = wrapAngle(desiredHeading - heading);
          const maxTurn = 3.4 * dt;
          const stepTurn = THREE.MathUtils.clamp(diff, -maxTurn, maxTurn);
          heading = wrapAngle(heading + stepTurn);
          turnRate = stepTurn / Math.max(dt, 0.001);

          const alignFactor = Math.max(0.28, Math.cos(Math.min(Math.abs(diff), Math.PI * 0.5)));
          moveSpeed = cruiseSpeed * slowForCat * alignFactor * (1 - sitBlend) * (1 - stretchBlend);

          const stepDist = Math.min(dist, moveSpeed * dt);
          posX += Math.sin(heading) * stepDist;
          posY += Math.cos(heading) * stepDist;
        }
      }
    } else if (state === 'jump_up') {
      onSofaOrJumping = true;
      stateTimer += dt;
      const crouchDur = 0.24;
      const airDur = activeSofaSlot && activeSofaSlot.kind === 'counter' ? 0.66 : 0.58;
      if (stateTimer < crouchDur) {
        jumpProgress = 0;
        floorY = jumpStart.h;
      } else {
        const t = Math.min(1, (stateTimer - crouchDur) / airDur);
        jumpProgress = t;
        posX = lerp(jumpStart.x, jumpEnd.x, t);
        posY = lerp(jumpStart.y, jumpEnd.y, t);
        // Arco parabólico elegante subindo no sofá ou na bancada preta
        const baseH = lerp(jumpStart.h, jumpEnd.h, t);
        const arcBoost = activeSofaSlot && activeSofaSlot.kind === 'counter' ? 0.26 : 0.16;
        const arc = 4 * t * (1 - t) * (jumpPeakH - Math.max(jumpStart.h, jumpEnd.h) + arcBoost);
        floorY = baseH + arc;
        if (t >= 1) {
          posX = jumpEnd.x;
          posY = jumpEnd.y;
          floorY = jumpEnd.h;
          state = 'sofa_sit';
          stateTimer = 0;
          stateDuration = activeSofaSlot ? activeSofaSlot.duration : PERCH_SIT_DURATION;
        }
      }
    } else if (state === 'sofa_sit') {
      onSofaOrJumping = true;
      stateTimer += dt;
      floorY = activeSofaSlot ? activeSofaSlot.seatHeight : SOFA_SEAT_Y;
      // Vira suavemente para olhar para a sala enquanto fica sentado 10s!
      const baseFace = activeSofaSlot ? activeSofaSlot.sitHeading : -Math.PI / 2;
      const faceRoom = baseFace + (catIndex === 0 ? 0.14 : -0.14);
      const diff = wrapAngle(faceRoom - heading);
      heading = wrapAngle(heading + THREE.MathUtils.clamp(diff, -3.4 * dt, 3.4 * dt));

      if (stateTimer >= stateDuration) {
        const frontX = activeSofaSlot ? activeSofaSlot.frontX : SOFA_FRONT_X;
        const frontY = activeSofaSlot ? activeSofaSlot.frontY : 3.52;
        jumpStart = { x: posX, y: posY, h: floorY };
        jumpEnd = { x: frontX, y: frontY, h: getFloorElevation(frontX, frontY) };
        jumpPeakH = floorY + 0.14;
        jumpProgress = 0;
        state = 'jump_down';
        stateTimer = 0;
      }
    } else if (state === 'jump_down') {
      onSofaOrJumping = true;
      stateTimer += dt;
      const prepDur = 0.25;
      const airDur = activeSofaSlot && activeSofaSlot.kind === 'counter' ? 0.58 : 0.50;
      const faceFloor = activeSofaSlot ? activeSofaSlot.downHeading : -Math.PI / 2;
      const diff = wrapAngle(faceFloor - heading);
      heading = wrapAngle(heading + THREE.MathUtils.clamp(diff, -4.5 * dt, 4.5 * dt));

      if (stateTimer < prepDur) {
        jumpProgress = 0;
        floorY = jumpStart.h;
      } else {
        const t = Math.min(1, (stateTimer - prepDur) / airDur);
        jumpProgress = t;
        posX = lerp(jumpStart.x, jumpEnd.x, t);
        posY = lerp(jumpStart.y, jumpEnd.y, t);
        const baseH = lerp(jumpStart.h, jumpEnd.h, t);
        const arc = 4 * t * (1 - t) * (activeSofaSlot && activeSofaSlot.kind === 'counter' ? 0.20 : 0.14);
        floorY = baseH + arc;
        if (t >= 1) {
          const finishedNode = activeSofaSlot ? activeSofaSlot.nodeId : 'living_sofa_f';
          const finishedKind = activeSofaSlot ? activeSofaSlot.kind : 'sofa';
          posX = jumpEnd.x;
          posY = jumpEnd.y;
          floorY = jumpEnd.h;
          currentNodeId = finishedNode;
          activeSofaSlot = null;
          // Passa o turno deste ponto (Bancada ou Sofá) para o OUTRO gato e vai passear pela casa!
          if (sofaSchedule) sofaSchedule.releaseSofa(catIndex, finishedKind);
          strollStopsRemaining = 2 + Math.floor(Math.random() * 2);
          pickNextDestination(finishedNode);
        }
      }
    } else {
      stateTimer += dt;
      if (stateTimer >= stateDuration) {
        if (state === 'sit' && Math.random() < 0.35) {
          state = 'stretch';
          stateTimer = 0;
          stateDuration = 2.4;
        } else {
          pickNextDestination();
        }
      }
    }

    const blendRate = Math.min(1, dt * 4.2);
    const isSeatedState = state === 'sit' || state === 'sofa_sit';
    const isAirborne = (state === 'jump_up' || state === 'jump_down') && jumpProgress > 0 && jumpProgress < 1;
    sitBlend = lerp(sitBlend, isSeatedState ? 1 : 0, blendRate);
    stretchBlend = lerp(stretchBlend, state === 'stretch' ? 1 : 0, blendRate);
    walkBlend = lerp(walkBlend, (state === 'walk' || state === 'to_sofa') && moveSpeed > 0.05 ? 1 : 0, Math.min(1, dt * 6));
    jumpBlend = lerp(jumpBlend, isAirborne ? 1 : 0, Math.min(1, dt * 12));

    if (!onSofaOrJumping) {
      const targetFloorY = getFloorElevation(posX, posY);
      floorY = lerp(floorY, targetFloorY, Math.min(1, dt * 10));
    }
    root.position.set(toX(posX), floorY, toZ(posY));
    root.rotation.y = heading;

    walkPhase += moveSpeed * dt * 12.2;
    const breath = Math.sin(totalTime * 2.4) * 0.0025;

    const walkBob = Math.abs(Math.sin(walkPhase)) * 0.007 * walkBlend;
    const walkRoll = Math.sin(walkPhase) * 0.035 * walkBlend;
    const walkYawSway = Math.cos(walkPhase) * 0.03 * walkBlend;

    const isCrouchingToJump = state === 'jump_up' && jumpProgress === 0;
    const standY = (isCrouchingToJump ? 0.185 : 0.224) + walkBob + breath;
    const sitY = 0.155 + breath * 0.7;
    const stretchY = 0.195;

    // Inclinação aerodinâmica felina no salto (sobe inclinado para cima, desce inclinado para baixo)
    const airPitch = state === 'jump_up'
      ? lerp(-0.55, 0.18, jumpProgress)
      : lerp(0.38, 0.08, jumpProgress);

    bodyGroup.position.y = lerp(lerp(standY, sitY, sitBlend), stretchY, stretchBlend);
    bodyGroup.rotation.x = lerp(
      lerp(lerp(isCrouchingToJump ? 0.16 : 0.0, -0.58, sitBlend), 0.32, stretchBlend),
      airPitch,
      jumpBlend
    );
    bodyGroup.rotation.z = walkRoll - THREE.MathUtils.clamp(turnRate * 0.04, -0.08, 0.08);
    bodyGroup.rotation.y = walkYawSway;

    const phaseFL = walkPhase;
    const phaseBR = walkPhase + Math.PI * 0.55;
    const phaseFR = walkPhase + Math.PI;
    const phaseBL = walkPhase + Math.PI * 1.55;

    function poseFrontLeg(leg, ph) {
      const swing = Math.sin(ph);
      const lift = Math.max(0, Math.cos(ph));

      const walkShoulder = 0.16 - swing * 0.44 * walkBlend;
      const walkElbow = -0.22 + lift * 0.58 * walkBlend - Math.max(0, -swing) * 0.10 * walkBlend;
      const sitShoulder = 0.60;
      const sitElbow = -0.08;
      const strShoulder = -0.88;
      const strElbow = 0.22;
      const airShoulder = -0.72;
      const airElbow = 0.35;

      const baseShoulder = lerp(lerp(walkShoulder, sitShoulder, sitBlend), strShoulder, stretchBlend);
      const baseElbow = lerp(lerp(walkElbow, sitElbow, sitBlend), strElbow, stretchBlend);

      leg.shoulder.rotation.x = lerp(baseShoulder, airShoulder, jumpBlend);
      leg.elbow.rotation.x = lerp(baseElbow, airElbow, jumpBlend);
      const worldAng = bodyGroup.rotation.x + leg.shoulder.rotation.x + leg.elbow.rotation.x;
      leg.pawGroup.rotation.x = -worldAng * 0.85 * (1 - jumpBlend);
    }

    function poseBackLeg(leg, ph) {
      const swing = Math.sin(ph);
      const lift = Math.max(0, Math.cos(ph));

      const walkHip = -0.34 - swing * 0.40 * walkBlend;
      const walkKnee = 0.84 + lift * 0.42 * walkBlend;
      const walkHock = -0.68 - lift * 0.28 * walkBlend + swing * 0.14 * walkBlend;
      const sitHip = -0.78;
      const sitKnee = 1.98;
      const sitHock = -0.82;
      const strHip = -0.05;
      const strKnee = 0.42;
      const strHock = -0.58;
      const airHip = 0.45;
      const airKnee = 0.35;
      const airHock = -0.25;

      const baseHip = lerp(lerp(walkHip, sitHip, sitBlend), strHip, stretchBlend);
      const baseKnee = lerp(lerp(walkKnee, sitKnee, sitBlend), strKnee, stretchBlend);
      const baseHock = lerp(lerp(walkHock, sitHock, sitBlend), strHock, stretchBlend);

      leg.hip.rotation.x = lerp(baseHip, airHip, jumpBlend);
      leg.knee.rotation.x = lerp(baseKnee, airKnee, jumpBlend);
      leg.hock.rotation.x = lerp(baseHock, airHock, jumpBlend);
      const worldAng = bodyGroup.rotation.x + leg.hip.rotation.x + leg.knee.rotation.x + leg.hock.rotation.x;
      leg.pawGroup.rotation.x = -worldAng * 0.80 * (1 - jumpBlend);
    }

    poseFrontLeg(frontL, phaseFL);
    poseFrontLeg(frontR, phaseFR);
    poseBackLeg(backL, phaseBL);
    poseBackLeg(backR, phaseBR);

    // Olhar curioso (se o outro gato passar por perto, às vezes olha para ele!)
    lookChangeTimer -= dt;
    if (lookChangeTimer <= 0) {
      let lookedAtBuddy = false;
      for (const other of otherCats) {
        if (!other || other === api) continue;
        const op = other.getPlanPosition();
        const distBuddy = Math.hypot(op.x - posX, op.y - posY);
        if (distBuddy < 1.8 && Math.random() < 0.55) {
          const ang = Math.atan2(op.x - posX, op.y - posY);
          targetHeadYaw = THREE.MathUtils.clamp(wrapAngle(ang - heading), -0.85, 0.85);
          targetHeadPitch = -0.04;
          lookChangeTimer = 1.6 + Math.random() * 1.4;
          lookedAtBuddy = true;
          break;
        }
      }
      if (!lookedAtBuddy) {
        if (state === 'walk') {
          targetHeadYaw = (Math.random() - 0.5) * 0.36;
          targetHeadPitch = (Math.random() - 0.5) * 0.14;
          lookChangeTimer = 1.8 + Math.random() * 2.4;
        } else {
          targetHeadYaw = (Math.random() - 0.5) * 0.95;
          targetHeadPitch = -0.08 + (Math.random() - 0.5) * 0.26;
          lookChangeTimer = 1.2 + Math.random() * 2.2;
        }
      }
    }

    headYaw = lerp(headYaw, targetHeadYaw, Math.min(1, dt * 3.5));
    headPitch = lerp(headPitch, targetHeadPitch, Math.min(1, dt * 3.5));

    neckGroup.rotation.x = -bodyGroup.rotation.x * 0.72 + (stretchBlend * -0.18);
    headGroup.rotation.y = headYaw + THREE.MathUtils.clamp(turnRate * 0.16, -0.35, 0.35);
    headGroup.rotation.x = headPitch - bodyGroup.rotation.x * 0.24 + Math.sin(totalTime * 1.9) * 0.02;
    headGroup.rotation.z = headYaw * 0.14;

    blinkTimer -= dt;
    if (blinkTimer <= 0) {
      blinkTimer = 2.6 + Math.random() * 3.4;
      blinkAmount = 1.0;
    }
    if (blinkAmount > 0) blinkAmount = Math.max(0, blinkAmount - dt * 5.2);
    const lidClose = Math.sin(blinkAmount * Math.PI);
    for (const lid of eyelids) {
      lid.rotation.x = lerp(-0.78, 0.34, lidClose);
    }

    earTwitchTimer -= dt;
    if (earTwitchTimer <= 0) {
      earTwitchTimer = 2.2 + Math.random() * 4.0;
      earTwitchSide = Math.random() < 0.5 ? -1 : 1;
      earTwitchPhase = 1.0;
    }
    if (earTwitchPhase > 0) earTwitchPhase = Math.max(0, earTwitchPhase - dt * 4.5);
    const twitchPulse = Math.sin(earTwitchPhase * Math.PI * 2) * earTwitchPhase;
    for (const e of ears) {
      const isTwitching = e.side === earTwitchSide ? twitchPulse : 0;
      const perk = happyBoost * 0.14;
      e.pivot.rotation.z = e.baseRotZ - e.side * (isTwitching * 0.22 - perk);
      e.pivot.rotation.y = e.baseRotY + isTwitching * 0.26;
    }

    const wagFreq = 2.3 + happyBoost * 3.2;
    for (let i = 0; i < tailSegments.length; i++) {
      const seg = tailSegments[i];
      const frac = i / (tailSegments.length - 1);

      const walkPitch = i === 0 ? 1.02 : (i < 4 ? 0.14 : -0.24);
      const walkYaw = Math.sin(totalTime * wagFreq - i * 0.45) * (0.06 + frac * 0.11);

      const sitPitch = i === 0 ? -0.32 : (i < 3 ? 0.08 : 0.06);
      const sitYaw = (i === 0 ? 0.42 : 0.30) + Math.sin(totalTime * 2.1 - i * 0.6) * frac * 0.12;

      const strPitch = i === 0 ? 1.15 : (i < 4 ? 0.10 : -0.18);
      const strYaw = Math.sin(totalTime * 3.5 - i * 0.4) * 0.05;

      seg.rotation.x = lerp(lerp(walkPitch, sitPitch, sitBlend), strPitch, stretchBlend);
      seg.rotation.y = lerp(lerp(walkYaw, sitYaw, sitBlend), strYaw, stretchBlend);
    }
  }

  const api = {
    name: catName,
    root,
    update,
    setCoat(coatKey) {
      applyCoat(coatKey);
    },
    getCoat() {
      return currentCoatKey;
    },
    getCoatMeta() {
      return CAT_COATS[currentCoatKey];
    },
    getPlanPosition() {
      const isPerching = state === 'sofa_sit' || state === 'jump_up' || state === 'jump_down';
      const perchKind = activeSofaSlot ? activeSofaSlot.kind : null;
      return {
        x: posX,
        y: posY,
        heading,
        room: isPerching && activeSofaSlot ? activeSofaSlot.roomLabel : (NAV_NODES[currentNodeId]?.room || 'Living'),
        state,
        perchKind,
        perchLabel: activeSofaSlot ? activeSofaSlot.label : 'Sofá',
        sofaRemaining: state === 'sofa_sit' ? Math.max(0, Math.ceil(stateDuration - stateTimer)) : 0,
      };
    },
    triggerAttention,
  };

  return api;
}
