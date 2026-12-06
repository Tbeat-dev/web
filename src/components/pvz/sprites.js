// Handcrafted 2D Pixel Art Sprite Matrices & Offscreen Cache (PvZ Hybrid Edition)
// Rendered onto offscreen canvases with imageSmoothingEnabled = false for crisp pixels.

const spriteCache = new Map();

export const PALETTES = {
  // Hybrid Plants
  peasunflower: {
    '.': null,
    K: '#162412', // dark outline
    Y: '#ffd93b', // golden petals
    O: '#f59e0b', // warm orange petals
    G: '#4ade80', // pea green head
    M: '#22c55e', // mid green
    D: '#15803d', // dark green
    H: '#bbf7d0', // highlight
    E: '#111827', // eye
    W: '#ffffff', // shine
    S: '#064e3b', // snout hole
  },
  icesunflower: {
    '.': null,
    K: '#0f2942',
    Y: '#fde047',
    C: '#67e8f9', // ice crystal petals
    B: '#06b6d4', // frost cyan
    b: '#78350f', // face brown
    E: '#0f172a',
    W: '#ffffff',
    G: '#22d3ee',
    g: '#0891b2',
  },
  spikewallnut: {
    '.': null,
    K: '#1f1612',
    N: '#c2834a', // nut shell
    L: '#e3a869',
    D: '#8f5829',
    C: '#451a03', // crack
    M: '#cbd5e1', // steel spikes
    m: '#64748b', // dark steel
    E: '#111827',
    W: '#ffffff',
  },
  icethreepeater: {
    '.': null,
    K: '#0c233a',
    G: '#67e8f9',
    M: '#22d3ee',
    D: '#0891b2',
    H: '#ecfeff',
    E: '#0f172a',
    W: '#ffffff',
    O: '#083344',
    L: '#22c55e',
    l: '#15803d',
  },
  firegatling: {
    '.': null,
    K: '#290d07',
    R: '#ef4444', // flame red
    O: '#f97316', // ember orange
    Y: '#fde047', // fire yellow
    G: '#22c55e', // stem/helmet trim
    D: '#15803d',
    M: '#64748b', // gatling barrel
    m: '#334155',
    E: '#111827',
    W: '#ffffff',
  },
  suncherry: {
    '.': null,
    K: '#2b0909',
    R: '#ef4444',
    r: '#b91c1c',
    H: '#fca5a5',
    Y: '#fde047', // sun aura
    O: '#f59e0b',
    G: '#22c55e',
    E: '#111827',
    W: '#ffffff',
  },

  // Hybrid Zombies
  zombie: {
    '.': null,
    K: '#161b18',
    S: '#84a98c',
    s: '#52796f',
    E: '#fef08a',
    e: '#dc2626',
    C: '#5c4738',
    c: '#3d2e24',
    T: '#b91c1c',
    P: '#334155',
    p: '#1e293b',
    B: '#451a03',
    // Hybrid Cone / Bucket / Newspaper
    N: '#f97316', // traffic cone
    n: '#c2410c',
    Y: '#fdba74',
    Z: '#a855f7', // zombie-pea snout purple
    z: '#6b21a8',
    M: '#94a3b8', // steel bucket
    m: '#475569',
    I: '#67e8f9', // ice rim on bucket
    W: '#f8fafc', // newspaper white
    w: '#cbd5e1', // newspaper shadow
    G: '#facc15',
  },
  gargantuar: {
    '.': null,
    K: '#111315',
    S: '#6d8a74',
    s: '#465b4c',
    E: '#ef4444',
    W: '#ffffff',
    C: '#4a3728',
    c: '#2f2218',
    P: '#2c3545',
    p: '#1a202c',
    L: '#92400e',
    l: '#5c2808',
    M: '#94a3b8',
    N: '#f97316', // hybrid cone shoulder/helm
  },
  sun: {
    '.': null,
    K: '#92400e',
    O: '#f59e0b',
    Y: '#fde047',
    W: '#fef9c3',
  },
  lawnmower: {
    '.': null,
    K: '#111827',
    R: '#ef4444',
    r: '#b91c1c',
    M: '#cbd5e1',
    m: '#64748b',
    B: '#1f2937',
    W: '#f8fafc',
  },
  shovel: {
    '.': null,
    K: '#111827',
    M: '#cbd5e1',
    m: '#64748b',
    W: '#f1f5f9',
    L: '#b45309',
    l: '#78350f',
    R: '#dc2626',
  },
};

export const SPRITES = {
  peasunflower_0: [
    '..KKYYYYKK..',
    '.KYOHHHGGKK.',
    'KYOGGGGGGSSK',
    'KYOGWEGGGSSK',
    'KYOGGGGGGGKK',
    '.KYOGGGGGK..',
    '..KKYMMKK...',
    '....KDDK....',
    '..KKGGGGKK..',
    '.KDGGGGGGDK.',
    '...KDDDDK...',
    '...KKKKKK...',
  ],
  peasunflower_1: [
    '.KKOYYYYOKK.',
    'KYOHGGGGGGKK',
    'KYOGGGGGGSSK',
    'KYOGWEGGGSSK',
    'KYOGGGGGGGKK',
    '.KYOGGGGGK..',
    '..KKYMMKK...',
    '....KDDK....',
    '..KKGGGGKK..',
    '.KDGGGGGGDK.',
    '...KDDDDK...',
    '...KKKKKK...',
  ],
  icesunflower_0: [
    '....KKKK....',
    '..KKCCCCKK..',
    '.KCCYYYYCCK.',
    'KCYbbbbbbYCK',
    'KCYbWEbEWbCK',
    'KCYbbbbbbYCK',
    '.KCCYYYYCCK.',
    '..KKGGGGKK..',
    '..KgGGGGgK..',
    '...KGGGGK...',
    '...KKKKKK...',
    '............',
  ],
  icesunflower_1: [
    '...KKKKKK...',
    '.KKBCCCCBKK.',
    '.KCCYYYYCCK.',
    'KCYbbbbbbYCK',
    'KCYbWEbEWbCK',
    'KCYbbbbbbYCK',
    '.KCCYYYYCCK.',
    '..KKGGGGKK..',
    '.KgGGGGGGgK.',
    '...KGGGGK...',
    '...KKKKKK...',
    '............',
  ],
  spikewallnut_0: [
    '...K.KK.K...',
    '..KMKNNKMK..',
    '.KLNNNNNNDK.',
    'KMNNWEWEWDMK',
    'KLNNEEEEENDK',
    'KNNNNNNNNNDK',
    'KMNNDDDDNDMK',
    'KNNDDDDDDNDK',
    '.KMNNDDNDMK.',
    '.KDDDDDDDDK.',
    '..KMKDDKMK..',
    '...KKKKKK...',
  ],
  spikewallnut_1: [
    '...K.KK.K...',
    '..KMKNCKMK..',
    '.KLNNCNNNDK.',
    'KMNNWEWEWDMK',
    'KLNNEEEEENDK',
    'KNNNCNNNNNDK',
    'KMNCNDDDNDMK',
    'KNNDDDDDCNDK',
    '.KMNNDCDDMK.',
    '.KDDDDDDDDK.',
    '..KMKDDKMK..',
    '...KKKKKK...',
  ],
  spikewallnut_2: [
    '...K.KK.K...',
    '..KMKCCKMK..',
    '.KLNCCCNNDK.',
    'KMCNWEWEWDMK',
    'KLNNEEEEECDK',
    'KNCCCNCCNNDK',
    'KMCNCNNCDDMK',
    'KNCDDDCCCDDK',
    '.KMCNDCCDMK.',
    '.KDDCCDDDCK.',
    '..KMKDDKMK..',
    '...KKKKKK...',
  ],
  icethreepeater_0: [
    '.KKKK.KKKK..',
    'KHHGGKHHGGKK',
    'KGGWEKGGWOOK',
    '.KKMMKKGGKK.',
    '..KHHGGGGGGK',
    '..KGGWEGGOOK',
    '...KKMMMMKK.',
    '.....KLLK...',
    '..KKKLLLLKKK',
    '.KlLLLLLLLLl',
    '...KllllllK.',
    '...KKKKKKKK.',
  ],
  icethreepeater_1: [
    '.KKKK.KKKK..',
    'KHHGKKHHGGGK',
    'KGGWKOGGWOOO',
    '.KKMMKKGGKK.',
    '...KHHGGGGGK',
    '...KGGWEGOOO',
    '...KKMMMMKK.',
    '.....KLLK...',
    '..KKKLLLLKKK',
    '.KlLLLLLLLLl',
    '...KllllllK.',
    '...KKKKKKKK.',
  ],
  firegatling_0: [
    '.KK.KKKK....',
    'KYKROOOORK..',
    'KRROYYYYRRKK',
    '.KROWEERRMMK',
    '.KROOOOORmmK',
    '..KKRRRRKKK.',
    '...KKGGKK...',
    '....KDDK....',
    '..KKGGGGKK..',
    '.KDGGGGGGDK.',
    '...KDDDDK...',
    '...KKKKKK...',
  ],
  firegatling_1: [
    '.KK.KKKK....',
    'KYRROOOORK..',
    'KRROYYYYRKKK',
    '.KROWEERMMMK',
    '.KROOOOORmmK',
    '..KKRRRRKKK.',
    '...KKGGKK...',
    '....KDDK....',
    '..KKGGGGKK..',
    '.KDGGGGGGDK.',
    '...KDDDDK...',
    '...KKKKKK...',
  ],
  suncherry_0: [
    '....GGGG....',
    '..YYGG..GG..',
    '.YGG....GGY.',
    '.KKK....KKK.',
    'KRHRKYYKRHRK',
    'KRRRKYYKRRRK',
    'KEWEKOOKEWEK',
    'KRRrKYYKRRrK',
    'KrrrK..KrrrK',
    '.KKK....KKK.',
    '............',
    '............',
  ],
  suncherry_1: [
    '...GGGGGG...',
    '.YYG....GYY.',
    '.KKK....KKK.',
    'KHHHKYYKHHHK',
    'KRRRKYYKRRRK',
    'KEWWKOOKEWWK',
    'KRRRKYYKRRRK',
    'KrrrKYYKrrrK',
    '.KKK....KKK.',
    '............',
    '............',
    '............',
  ],

  // Hybrid Zombies
  zombie_0: [
    '....KKKKK...',
    '...KSSSSSK..',
    '...KSEeSeK..',
    '...KSSSSsK..',
    '...KKssKK...',
    '..KCCCCCCK..',
    'KKSSKCTCK...',
    'KSSSKCCCK...',
    '....KCCcK...',
    '...KPPKPPK..',
    '...KppKppK..',
    '..KBBKKBBK..',
  ],
  zombie_1: [
    '....KKKKK...',
    '...KSSSSSK..',
    '...KSEeSeK..',
    '...KSSSSsK..',
    '...KKssKK...',
    '..KCCCCCCK..',
    '.KSSKCTCK...',
    'KSSSKCCCK...',
    '....KCCcK...',
    '..KPPKKPPK..',
    '.KppK..KppK.',
    'KBBK....KBBK',
  ],
  peacone_0: [
    '..KKKKK.....',
    '.KZZZNnK....',
    'KZZZNNnK....',
    '.KKKNNnnK...',
    '..KKKKKKKKK.',
    '...KSSSSSK..',
    '...KSEeSeK..',
    '...KSSSSsK..',
    '..KCCCCCCK..',
    'KKSSKCTCK...',
    '...KPPKPPK..',
    '..KBBKKBBK..',
  ],
  peacone_1: [
    '..KKKKK.....',
    '.KZZZNnK....',
    'KZZZNNnK....',
    '.KKKNNnnK...',
    '..KKKKKKKKK.',
    '...KSSSSSK..',
    '...KSEeSeK..',
    '...KSSSSsK..',
    '..KCCCCCCK..',
    '.KSSKCTCK...',
    '..KPPKKPPK..',
    'KBBK....KBBK',
  ],
  newspaper_0: [
    '....KKKKK...',
    '...KSSSSSK..',
    '...KSEeSeK..',
    '...KSSSSsK..',
    '..KKKKKKKK..',
    '.KWWWWWWWWK.',
    'KWWwwWWwwWK.',
    'KWWWWWWWWWK.',
    'KWWWWWWWWWK.',
    '..KKKKKKKK..',
    '...KPPKPPK..',
    '..KBBKKBBK..',
  ],
  newspaper_1: [
    '....KKKKK...',
    '...KSSSSSK..',
    '...KSEeSeK..',
    '...KSSSSsK..',
    '..KKKKKKKK..',
    '.KWWWWWWWWK.',
    'KWWwwWWwwWK.',
    'KWWWWWWWWWK.',
    'KWWWWWWWWWK.',
    '..KKKKKKKK..',
    '..KPPKKPPK..',
    '.KBBK..KBBK.',
  ],
  icebucket_0: [
    '...KKKKKKK..',
    '..KIIWWWWmK.',
    '..KIIMMMMmK.',
    '..KMMMMMMmK.',
    '..KKKKKKKKK.',
    '...KSSSSSK..',
    '...KSEeSeK..',
    '...KSSSSsK..',
    '..KCCCCCCK..',
    'KKSSKCTCK...',
    '...KPPKPPK..',
    '..KBBKKBBK..',
  ],
  icebucket_1: [
    '...KKKKKKK..',
    '..KIIWWWWmK.',
    '..KIIMMMMmK.',
    '..KMMMMMMmK.',
    '..KKKKKKKKK.',
    '...KSSSSSK..',
    '...KSEeSeK..',
    '...KSSSSsK..',
    '..KCCCCCCK..',
    '.KSSKCTCK...',
    '..KPPKKPPK..',
    'KBBK....KBBK',
  ],
  gargantuar_0: [
    '.....KKKKKKK....',
    '....KNNNNNNNK...',
    '....KSSSSSSsK...',
    '....KSEWKWEsK...',
    '..KKKCCCCCCCKKK.',
    '.KSSKCCCCCCCKSSK',
    'KSSSKCCCCCCCKSSK',
    'KLLLKCCCCCCcKSSK',
    'KllLKCCCCCCcKKKK',
    'KLLLKPPPPPPPK...',
    'KllLKPPPKPPPK...',
    'KLLLKpppKpppK...',
    '.KKKKKKK.KKKK...',
    '....KCCK.KCCK...',
  ],
  gargantuar_1: [
    '.....KKKKKKK....',
    '....KNNNNNNNK...',
    '....KSSSSSSsK...',
    '....KSEWKWEsK...',
    '..KKKCCCCCCCKKK.',
    '.KSSKCCCCCCCKSSK',
    'KSSSKCCCCCCCKSSK',
    'KLLLKCCCCCCcKSSK',
    'KllLKCCCCCCcKKKK',
    'KLLLKPPPPPPPK...',
    'KllLKPPK.KPPK...',
    'KLLLKppK..KppK..',
    '.KKKKCCK...KCCK.',
    '................',
  ],
  sun_0: [
    '....KK....',
    '..K.YY.K..',
    '.KYYYYYYK.',
    'KYWWYYYYOK',
    'KYWYYYYYOK',
    '.KYYYYOOK.',
    '..KOOOOOK.',
    '....KK....',
  ],
  sun_1: [
    '.K..KK..K.',
    '..KYYYYK..',
    '.KYYWWYYK.',
    'KYYWYYYYOK',
    'KYYYYYYYOK',
    '.KYYYYOOK.',
    '..KOOOOOK.',
    '.K..KK..K.',
  ],
  lawnmower: [
    '......KKKK..',
    '.....KMMMMK.',
    '..KKKK....K.',
    '.KRRRRKKKK..',
    'KRRRRRRRRRK.',
    'KBBBBBBBBBK.',
    'KBWK...KBWK.',
    '.KK.....KK..',
  ],
  shovel: [
    '......KKKK..',
    '.....KWWMMK.',
    '....KWWMMmK.',
    '...KWWMMmK..',
    '...KMMMMK...',
    '..KLKKKK....',
    '.KLlK.......',
    'KRRK........',
    'KKK.........',
  ],
};

function getOffscreenSprite(spriteKey, paletteKey, flip = false) {
  const cacheKey = `${spriteKey}:${paletteKey}:${flip ? '1' : '0'}`;
  if (spriteCache.has(cacheKey)) {
    return spriteCache.get(cacheKey);
  }

  const matrix = SPRITES[spriteKey];
  const palette = PALETTES[paletteKey];
  if (!matrix || !palette) return null;

  const h = matrix.length;
  const w = matrix[0].length;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  for (let y = 0; y < h; y++) {
    const row = matrix[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      const drawX = flip ? w - 1 - x : x;
      ctx.fillRect(drawX, y, 1, 1);
    }
  }

  spriteCache.set(cacheKey, canvas);
  return canvas;
}

export function drawPixelSprite(
  ctx,
  spriteKey,
  paletteKey,
  x,
  y,
  width,
  height,
  options = {}
) {
  const { flip = false, alpha = 1, tint = null } = options;
  const sprite = getOffscreenSprite(spriteKey, paletteKey, flip);
  if (!sprite) return;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (alpha !== 1) ctx.globalAlpha = alpha;
  ctx.drawImage(sprite, Math.round(x), Math.round(y), Math.round(width), Math.round(height));

  if (tint) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = tint;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height));
  }
  ctx.restore();
}

export function renderSpriteToDataUrl(spriteKey, paletteKey, scale = 4) {
  const sprite = getOffscreenSprite(spriteKey, paletteKey, false);
  if (!sprite) return '';
  const canvas = document.createElement('canvas');
  canvas.width = sprite.width * scale;
  canvas.height = sprite.height * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL();
}
