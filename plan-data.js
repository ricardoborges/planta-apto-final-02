/**
 * Modelo geométrico paramétrico em escala real (metros)
 * Apartamento Final 02 (Aptos 102 à 302) — Pavimento Tipo
 *
 * Sistema de coordenadas:
 * - Origem (0, 0) no eixo central do prédio (parede divisória entre final 01 e 02), face externa superior.
 * - X cresce para a direita até 13.425 m (metade de 26.85 m).
 * - Y cresce para baixo até 8.800 m (profundidade total do bloco).
 * - Todas as medidas seguem rigorosamente as cotas da planta original.
 */

export const PLAN_META = {
  title: 'Apartamento Final 02',
  subtitle: 'Pavimento Tipo — Aptos 102 à 302',
  totalWidth: 13.425,
  totalDepth: 8.80,
  usefulAreaOriginal: 89.93,
  scaleNote: '1:50 (escala real em metros)',
};

/**
 * Ambientes internos (polígonos em metros)
 * floor: 'wood' | 'tile' | 'balcony' | 'hall' | 'planter'
 */
export const ROOMS = [
  {
    id: 'living',
    name: 'Living',
    area: 23.52,
    floor: 'porcelain',
    dimensions: '5,43 × 3,20 m + 2,80 × 2,20 m',
    labelPos: { x: 5.55, y: 2.35 },
    points: [
      [1.50, 0.15],
      [6.925, 0.15],
      [6.925, 5.55],
      [4.125, 5.55],
      [4.125, 3.35],
      [1.50, 3.35],
    ],
  },
  {
    id: 'varanda',
    name: 'Varanda',
    area: 4.10,
    floor: 'balcony',
    dimensions: '1,50 × 2,10 m (+ banco alvenaria 0,45 m)',
    labelPos: { x: 7.825, y: 1.20 },
    points: [
      [7.075, 0.15],
      [8.575, 0.15],
      [8.575, 2.25],
      [7.075, 2.25],
    ],
  },
  {
    id: 'banco-varanda',
    name: 'Banco Varanda',
    area: 0.95,
    floor: 'balcony',
    dimensions: '0,45 × 2,10 m (alvenaria revestida)',
    hideLabel: true,
    labelPos: { x: 8.80, y: 1.20 },
    points: [
      [8.575, 0.15],
      [9.025, 0.15],
      [9.025, 2.25],
      [8.575, 2.25],
    ],
  },
  {
    id: 'sanit-social',
    name: 'Banho Social',
    originalName: 'Sanit.',
    area: 4.10,
    floor: 'tile',
    dimensions: '1,95 × 2,10 m',
    labelPos: { x: 7.62, y: 4.12 },
    points: [
      [7.075, 2.40],
      [9.025, 2.40],
      [9.025, 4.50],
      [7.075, 4.50],
    ],
  },
  {
    id: 'circulacao',
    name: 'Circ.',
    area: 1.75,
    floor: 'wood',
    dimensions: '1,95 × 0,90 m',
    labelPos: { x: 8.05, y: 5.10 },
    points: [
      [7.075, 4.65],
      [9.025, 4.65],
      [9.025, 5.55],
      [7.075, 5.55],
    ],
  },
  {
    id: 'suite',
    name: 'Suíte',
    originalName: 'Quarto',
    area: 12.92,
    floor: 'wood',
    dimensions: '4,10 × 3,15 m',
    labelPos: { x: 11.225, y: 4.15 },
    points: [
      [9.175, 2.40],
      [13.275, 2.40],
      [13.275, 5.55],
      [9.175, 5.55],
    ],
  },
  {
    id: 'sanit-suite',
    name: 'Banho Suíte',
    originalName: 'Sanit.',
    area: 3.84,
    floor: 'tile',
    dimensions: '1,30 × 2,95 m',
    labelPos: { x: 12.625, y: 7.05 },
    points: [
      [11.975, 5.70],
      [13.275, 5.70],
      [13.275, 8.65],
      [11.975, 8.65],
    ],
  },
  {
    id: 'quarto-2',
    name: 'Quarto 2',
    originalName: 'Quarto',
    area: 10.92,
    floor: 'wood',
    dimensions: '3,70 × 2,95 m',
    labelPos: { x: 9.75, y: 7.20 },
    points: [
      [8.125, 5.70],
      [11.825, 5.70],
      [11.825, 8.65],
      [8.125, 8.65],
    ],
  },
  {
    id: 'quarto-3',
    name: 'Quarto 3',
    originalName: 'Quarto',
    area: 10.03,
    floor: 'wood',
    dimensions: '3,40 × 2,95 m',
    labelPos: { x: 6.45, y: 7.20 },
    points: [
      [4.575, 5.70],
      [7.975, 5.70],
      [7.975, 8.65],
      [4.575, 8.65],
    ],
  },
  {
    id: 'q-emp',
    name: 'Q. Serviço',
    originalName: 'Q. Emp.',
    area: 5.00,
    floor: 'wood',
    dimensions: '1,70 × 2,95 m',
    labelPos: { x: 3.575, y: 6.90 },
    points: [
      [2.725, 5.70],
      [4.425, 5.70],
      [4.425, 8.65],
      [2.725, 8.65],
    ],
  },
  {
    id: 'cozinha',
    name: 'Cozinha',
    area: 10.08,
    floor: 'tile',
    dimensions: '3,90 × 2,05 m + ampliação 2,50 × 0,95 m',
    labelPos: { x: 2.05, y: 4.95 },
    points: [
      [0.075, 3.50],
      [3.975, 3.50],
      [3.975, 5.55],
      [2.575, 5.55],
      [2.575, 6.50],
      [0.075, 6.50],
    ],
  },
  {
    id: 'servico',
    name: 'Área de Serviço',
    originalName: 'Serviço + antigo W.C.',
    area: 4.13,
    floor: 'tile',
    dimensions: '2,50 × 1,40 m + nicho 1,05 × 0,60 m',
    labelPos: { x: 1.35, y: 7.45 },
    points: [
      [0.075, 6.65],
      [2.575, 6.65],
      [2.575, 8.05],
      [1.125, 8.05],
      [1.125, 8.65],
      [0.075, 8.65],
    ],
  },
];

/**
 * Hall / Escada comum (apenas referência visual externa ao apartamento)
 */
export const HALL_REF = {
  id: 'hall',
  name: 'Hall / Escada',
  area: 9.04,
  x: 0,
  y: 0.15,
  w: 1.35,
  h: 3.20,
};

/**
 * Paredes estruturais e alvenaria (retângulos sólidos em metros: { x, y, w, h, kind })
 * As aberturas de portas e janelas já estão recortadas nos trechos de parede
 * para permitir renderização limpa tanto em SVG quanto em DXF.
 */
export const WALLS = [
  // === PAREDE SUPERIOR (Y = 0.00 a 0.15) ===
  // Living topo (esquerda da janela 1.20)
  { x: 1.35, y: 0.00, w: 2.00, h: 0.15 },
  // Living topo (direita da janela 1.20: janela de x=3.35 a 4.55)
  { x: 4.55, y: 0.00, w: 2.525, h: 0.15 },
  // Mureta baixa da Varanda (altura do banco: 0,46 m)
  { x: 7.075, y: 0.00, w: 2.10, h: 0.15, kind: 'low', height: 0.46 },
  // Mureta lateral direita da Varanda (altura do banco: 0,46 m)
  { x: 9.025, y: 0.15, w: 0.15, h: 2.10, kind: 'low', height: 0.46 },

  // === PAREDE SUPERIOR SUÍTE + SANIT. SOCIAL (Y = 2.25 a 2.40) ===
  // Parede entre Varanda e Sanit. Social (janela alta x=7.20 a 8.20)
  { x: 6.925, y: 2.25, w: 0.275, h: 0.15 },
  { x: 8.20, y: 2.25, w: 0.975, h: 0.15 },
  // Parede superior da Suíte
  { x: 9.175, y: 2.25, w: 4.25, h: 0.15 },

  // === PAREDE EXTERNA DIREITA (X = 13.275 a 13.425) ===
  // Suíte acima da janela 1.80 (janela y=3.10 a 4.90)
  { x: 13.275, y: 2.40, w: 0.15, h: 0.70 },
  // Suíte abaixo da janela 1.80 até topo da janela do Banho Suíte (janela y=6.55 a 7.35)
  { x: 13.275, y: 4.90, w: 0.15, h: 1.65 },
  // Banho Suíte abaixo da janela até o canto inferior
  { x: 13.275, y: 7.35, w: 0.15, h: 1.45 },

  // === PAREDE EXTERNA INFERIOR (Y = 8.65 a 8.80) ===
  // W.C. Serviço fundo
  { x: 0.00, y: 8.65, w: 1.125, h: 0.15 },
  // (Trecho X=1.125..2.575 em Y=8.05 é a janela grande da Área de Serviço em WINDOWS -> w-servico)
  // Q. Emp fundo (janela 1.00 de x=3.075 a 4.075)
  { x: 2.575, y: 8.65, w: 0.50, h: 0.15 },
  { x: 4.075, y: 8.65, w: 0.50, h: 0.15 },
  // Quarto 3 fundo (janela 1.60 de x=5.575 a 7.175)
  { x: 4.575, y: 8.65, w: 1.00, h: 0.15 },
  { x: 7.175, y: 8.65, w: 0.95, h: 0.15 },
  // Quarto 2 fundo (janela 1.60 de x=9.125 a 10.725)
  { x: 8.125, y: 8.65, w: 1.00, h: 0.15 },
  { x: 10.725, y: 8.65, w: 2.55, h: 0.15 },

  // === PAREDE CENTRAL DO PRÉDIO (X = 0.00 a 0.075, meia parede divisória) ===
  { x: 0.00, y: 3.35, w: 0.075, h: 5.30 },

  // === PAREDE ENTRE HALL E LIVING (X = 1.35 a 1.50) ===
  // Trecho acima da porta social 80 (porta y=2.45 a 3.25)
  { x: 1.35, y: 0.15, w: 0.15, h: 2.30 },
  // Trecho abaixo da porta social
  { x: 1.35, y: 3.25, w: 0.15, h: 0.25 },

  // === PAREDE ENTRE HALL/LIVING E COZINHA (Y = 3.35 a 3.50) ===
  // Esquerda da porta de serviço 80 (porta x=0.25 a 1.05)
  { x: 0.075, y: 3.35, w: 0.175, h: 0.15 },
  // Direita da porta de serviço até canto da Cozinha
  { x: 1.05, y: 3.35, w: 3.075, h: 0.15 },

  // === PAREDE DIREITA DA COZINHA (X = 3.975 a 4.125) — COZINHA AMERICANA REAL ===
  // Pilar de canto superior da cozinha americana (restante é balcão de tijolo de vidro + passagem aberta)
  { x: 3.975, y: 3.35, w: 0.15, h: 0.35 },

  // === PAREDE ENTRE LIVING/COZINHA/CIRC/SUÍTE E FAIXA INFERIOR (Y = 5.55 a 5.70) ===
  // (Trecho Cozinha/Serviço removido na reforma — começa no Q. Serviço em X = 2.575)
  { x: 2.575, y: 5.55, w: 4.65, h: 0.15 },
  // Pilar/encontro entre portas Q3 e Q2
  { x: 7.925, y: 5.55, w: 0.25, h: 0.15 },
  // Da porta Quarto 2 (x=8.175 a 8.875) até porta Banho Suíte (x=12.15 a 12.75)
  { x: 8.875, y: 5.55, w: 3.275, h: 0.15 },
  // Direita da porta Banho Suíte
  { x: 12.75, y: 5.55, w: 0.525, h: 0.15 },

  // === PAREDES DO SANITÁRIO SOCIAL E CIRCULAÇÃO ===
  // Parede esquerda do Sanit. Social (X = 6.925 a 7.075, Y = 2.40 a 4.65)
  { x: 6.925, y: 2.40, w: 0.15, h: 2.25 },
  // Parede entre Sanit. Social e Circulação (Y = 4.50 a 4.65, porta 60 em x=7.75 a 8.35)
  { x: 7.075, y: 4.50, w: 0.675, h: 0.15 },
  { x: 8.35, y: 4.50, w: 0.825, h: 0.15 },
  // Parede direita do Sanit. Social / esquerda da Suíte (X = 9.025 a 9.175)
  // Acima da porta Suíte 70 (porta y=4.75 a 5.45)
  { x: 9.025, y: 2.40, w: 0.15, h: 2.35 },
  // Abaixo da porta Suíte
  { x: 9.025, y: 5.45, w: 0.15, h: 0.10 },
  // Divisória interna box / lavatório do Sanit. Social
  { x: 8.15, y: 2.40, w: 0.10, h: 0.95, kind: 'partition' },
  { x: 8.15, y: 3.30, w: 0.875, h: 0.10, kind: 'partition' },
  { x: 8.15, y: 3.40, w: 0.10, h: 1.10, kind: 'partition' },

  // === PAREDES DA ÁREA DE SERVIÇO REFORMADA (Y = 6.50 a 8.65) ===
  // Nova parede divisória Cozinha / Área de Serviço (Y = 6.50 a 6.65, porta 70 em x=1.75 a 2.45)
  { x: 0.075, y: 6.50, w: 1.675, h: 0.15 },
  { x: 2.45, y: 6.50, w: 0.125, h: 0.15 },
  // Fechamento externo do recuo da Área de Serviço (onde ficava o fundo do antigo W.C.)
  { x: 0.975, y: 8.05, w: 0.15, h: 0.60 },
  // Serviço / Q. Emp (X = 2.575 a 2.725, porta 60 em y=6.75 a 7.35)
  { x: 2.575, y: 5.70, w: 0.15, h: 1.05 },
  { x: 2.575, y: 7.35, w: 0.15, h: 1.30 },
  // Q. Emp / Quarto 3 (X = 4.425 a 4.575)
  { x: 4.425, y: 5.70, w: 0.15, h: 2.95 },
  // Quarto 3 / Quarto 2 (X = 7.975 a 8.125)
  { x: 7.975, y: 5.70, w: 0.15, h: 2.95 },
  // Quarto 2 / Banho Suíte (X = 11.825 a 11.975)
  { x: 11.825, y: 5.70, w: 0.15, h: 2.95 },
];

/**
 * Pilares estruturais aproximados (destaque visual arquitetônico)
 */
export const PILLARS = [
  { x: 1.35, y: 0.00, w: 0.15, h: 0.30 },
  { x: 6.925, y: 0.00, w: 0.15, h: 0.30 },
  { x: 9.025, y: 2.25, w: 0.15, h: 0.30 },
  { x: 13.125, y: 2.25, w: 0.30, h: 0.25 },
  { x: 13.125, y: 8.55, w: 0.30, h: 0.25 },
  { x: 7.975, y: 5.55, w: 0.15, h: 0.25 },
  { x: 7.975, y: 8.55, w: 0.15, h: 0.25 },
  { x: 2.575, y: 8.55, w: 0.30, h: 0.25 },
];

/**
 * Portas (com arco de abertura 90°)
 * hinge: [x, y] ponto da dobradiça
 * leafEnd: [x, y] ponta da folha aberta (90° da parede)
 * closedEnd: [x, y] ponta da folha fechada (alinhada à parede)
 */
export const DOORS = [
  {
    id: 'd-social',
    label: '80×210',
    hinge: [1.50, 3.25],
    closedEnd: [1.50, 2.45],
    leafEnd: [2.30, 3.25],
    sweep: 1,
  },
  {
    id: 'd-servico-hall',
    label: '80×210',
    hinge: [0.25, 3.50],
    closedEnd: [1.05, 3.50],
    leafEnd: [0.25, 4.30],
    sweep: 1,
  },
  {
    id: 'd-cozinha-servico',
    label: '70×210',
    hinge: [2.45, 6.65],
    closedEnd: [1.75, 6.65],
    leafEnd: [2.45, 7.35],
    sweep: 0,
  },
  {
    id: 'd-q-emp',
    label: '60×210',
    hinge: [2.725, 7.35],
    closedEnd: [2.725, 6.75],
    leafEnd: [3.325, 7.35],
    sweep: 1,
  },
  {
    id: 'd-quarto-3',
    label: '70×210',
    hinge: [7.925, 5.70],
    closedEnd: [7.225, 5.70],
    leafEnd: [7.925, 6.40],
    sweep: 0,
  },
  {
    id: 'd-quarto-2',
    label: '70×210',
    hinge: [8.175, 5.70],
    closedEnd: [8.875, 5.70],
    leafEnd: [8.175, 6.40],
    sweep: 1,
  },
  {
    id: 'd-sanit-social',
    label: '60×210',
    hinge: [8.35, 4.50],
    closedEnd: [7.75, 4.50],
    leafEnd: [8.35, 3.90],
    sweep: 1,
  },
  {
    id: 'd-suite',
    label: '70×210',
    hinge: [9.175, 5.45],
    closedEnd: [9.175, 4.75],
    leafEnd: [9.875, 5.45],
    sweep: 1,
  },
  {
    id: 'd-sanit-suite',
    label: '60×210',
    hinge: [12.75, 5.70],
    closedEnd: [12.15, 5.70],
    leafEnd: [12.75, 6.30],
    sweep: 0,
  },
];

/**
 * Janelas e portas de correr (esquadrias)
 * orientation: 'h' | 'v'
 */
export const WINDOWS = [
  { id: 'w-living', x: 3.35, y: 0.00, w: 1.20, h: 0.15, orientation: 'h', sill: 1.00, winH: 1.20, label: '1.20×1.20 H=1.00' },
  { id: 'w-varanda', x: 6.925, y: 0.15, w: 0.15, h: 2.10, orientation: 'v', kind: 'sliding', sill: 0.00, winH: 2.55, label: '2.10×2.60' },
  { id: 'w-sanit-social', x: 7.20, y: 2.25, w: 1.00, h: 0.15, orientation: 'h', sill: 1.90, winH: 0.50, label: '1.00×0.50 H=1.90' },
  { id: 'w-suite', x: 13.275, y: 3.10, w: 0.15, h: 1.80, orientation: 'v', sill: 1.00, winH: 1.20, label: '1.80×1.20 H=1.00' },
  { id: 'w-sanit-suite', x: 13.275, y: 6.55, w: 0.15, h: 0.80, orientation: 'v', sill: 1.90, winH: 0.50, label: '0.80×0.50 H=1.90' },
  { id: 'w-quarto-2', x: 9.125, y: 8.65, w: 1.60, h: 0.15, orientation: 'h', sill: 1.00, winH: 1.20, label: '1.60×1.20 H=1.00' },
  { id: 'w-quarto-3', x: 5.575, y: 8.65, w: 1.60, h: 0.15, orientation: 'h', sill: 1.00, winH: 1.20, label: '1.60×1.20 H=1.00' },
  { id: 'w-q-emp', x: 3.075, y: 8.65, w: 1.00, h: 0.15, orientation: 'h', sill: 1.35, winH: 0.85, label: '1.00×0.85 H=1.35' },
  { id: 'w-servico', x: 1.125, y: 8.05, w: 1.45, h: 0.15, orientation: 'h', sill: 1.00, winH: 1.20, label: '1.45×1.20 H=1.00' },
];

/**
 * Armários embutidos presentes na planta original
 */
export const CLOSETS = [
  { id: 'cl-suite', x: 9.175, y: 2.40, w: 4.10, h: 0.60, label: 'Armário' },
  { id: 'cl-quarto-2', x: 11.225, y: 5.70, w: 0.60, h: 2.95, label: 'Armário' },
  { id: 'cl-quarto-3', x: 4.575, y: 5.70, w: 0.60, h: 2.95, label: 'Armário' },
  { id: 'cl-q-emp', x: 2.725, y: 5.70, w: 1.70, h: 0.55, label: 'Armário' },
];

/**
 * Cotas externas (horizontal topo, horizontal base, vertical direita)
 */
export const DIMENSIONS = {
  top: [
    { start: 1.50, end: 6.925, text: '5.425' },
    { start: 7.075, end: 9.025, text: '1.95' },
    { start: 9.175, end: 13.275, text: '4.10' },
  ],
  topTotal: { start: 0.00, end: 13.425, text: '13.425 m' },
  bottom: [
    { start: 0.075, end: 0.975, text: '0.90' },
    { start: 1.125, end: 2.575, text: '1.45' },
    { start: 2.725, end: 4.425, text: '1.70' },
    { start: 4.575, end: 7.975, text: '3.40' },
    { start: 8.125, end: 11.825, text: '3.70' },
    { start: 11.975, end: 13.275, text: '1.30' },
  ],
  right: [
    { start: 0.15, end: 2.25, text: '2.10' },
    { start: 2.40, end: 5.55, text: '3.15' },
    { start: 5.70, end: 8.65, text: '2.95' },
  ],
  rightTotal: { start: 0.00, end: 8.80, text: '8.80 m' },
};
