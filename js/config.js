// ============================================================
//  SteamForge Defense — Game Configuration
//  All static data: towers, enemies, maps, shop, level generator
// ============================================================

const GW = 1280;   // game width
const GH = 720;    // game height
const CELL = 64;   // grid cell size in pixels
const GRID_COLS = 14;
const GRID_ROWS = 10;
const GRID_X = 20;       // grid left offset
const GRID_Y = 16;       // grid top offset
const PANEL_X = GRID_X + GRID_COLS * CELL + 12; // 916
const PANEL_W = GW - PANEL_X;  // 364

// ──────────────────────────────────────────────
//  Colour Palette
// ──────────────────────────────────────────────
const COLORS = {
  bgDark:       0x1a0f08,
  bgMid:        0x2c1a0e,
  bgLight:      0x3d2b1f,
  path:         0x4a3520,
  pathBorder:   0x6b4f35,
  buildable:    0x2a1e10,
  buildHover:   0x3d3015,
  panelBg:      0x1e1208,
  panelBorder:  0x7a5c3c,
  gold:         0xf5c842,
  crystal:      0x7ecfff,
  red:          0xe03c3c,
  green:        0x4caf50,
  white:        0xffffff,
  textDim:      0xb8864e,

  // Tower colours
  steamCannon:  0x8B4513,
  gearTurret:   0x778899,
  teslaCoil:    0x9932CC,
  flameVents:   0xFF4500,
  clockSniper:  0x2F4F4F,
  aetherMortar: 0x4682B4,

  // Enemy colours
  gearGrunt:    0x999999,
  ironGolem:    0x708090,
  steamSpeeder: 0xFFD700,
  armoredCrawler: 0x556B2F,
  skyDrone:     0x87CEEB,
  toxicSpewer:  0x6B8E23,
};

// ──────────────────────────────────────────────
//  Tower Definitions
// ──────────────────────────────────────────────
// cost[tier], damage[tier], range[tier], fireRate[tier]=shots/s
// special: splash radius / chain count / burn dps / armor pierce
const TOWER_DEFS = {
  steamCannon: {
    key: 'steamCannon',
    name: 'Steam Cannon',
    desc: 'High damage area blast. Slow but devastating.',
    color: COLORS.steamCannon,
    shape: 'cannon',
    cost:     [100, 175, 275],
    damage:   [35,  60,  100],
    range:    [130, 150, 175],
    fireRate: [0.6, 0.75, 0.9],
    splash:   [70,  90,  115],
    targeting: 'first',
  },
  gearTurret: {
    key: 'gearTurret',
    name: 'Gear Turret',
    desc: 'Rapid single-target fire. Reliable all-rounder.',
    color: COLORS.gearTurret,
    shape: 'turret',
    cost:     [80,  140, 220],
    damage:   [12,  20,  35],
    range:    [120, 140, 160],
    fireRate: [2.5, 3.5, 5.0],
    splash:   [0,   0,   0],
    targeting: 'first',
  },
  teslaCoil: {
    key: 'teslaCoil',
    name: 'Tesla Coil',
    desc: 'Chain lightning hits multiple foes.',
    color: COLORS.teslaCoil,
    shape: 'coil',
    cost:     [120, 200, 320],
    damage:   [20,  35,  60],
    range:    [110, 130, 155],
    fireRate: [1.0, 1.3, 1.7],
    chain:    [3,   4,   6],
    splash:   [0,   0,   0],
    targeting: 'closest',
  },
  flameVents: {
    key: 'flameVents',
    name: 'Flame Vents',
    desc: 'Short-range continuous burn damage.',
    color: COLORS.flameVents,
    shape: 'vent',
    cost:     [90,  150, 240],
    damage:   [8,   15,  25],   // dps burn
    range:    [85,  100, 120],
    fireRate: [8.0, 10.0, 14.0],
    splash:   [55,  70,  85],
    targeting: 'closest',
  },
  clockSniper: {
    key: 'clockSniper',
    name: 'Clockwork Sniper',
    desc: 'Extreme range, armor-piercing single shot.',
    color: COLORS.clockSniper,
    shape: 'sniper',
    cost:     [140, 230, 360],
    damage:   [60,  110, 180],
    range:    [220, 260, 310],
    fireRate: [0.4, 0.55, 0.75],
    armorPierce: [0.5, 0.75, 1.0],
    splash:   [0,   0,   0],
    targeting: 'strongest',
  },
  aetherMortar: {
    key: 'aetherMortar',
    name: 'Aether Mortar',
    desc: 'Lobs explosive shells with massive AoE.',
    color: COLORS.aetherMortar,
    shape: 'mortar',
    cost:     [130, 210, 330],
    damage:   [45,  80,  130],
    range:    [160, 185, 215],
    fireRate: [0.45, 0.6, 0.8],
    splash:   [100, 125, 155],
    targeting: 'first',
  },
};

const TOWER_KEYS = Object.keys(TOWER_DEFS);

// ──────────────────────────────────────────────
//  Enemy Definitions
// ──────────────────────────────────────────────
const ENEMY_DEFS = {
  gearGrunt: {
    key: 'gearGrunt',
    name: 'Gear Grunt',
    color: COLORS.gearGrunt,
    shape: 'grunt',
    hp: 80,
    speed: 70,
    reward: 8,
    armor: 0,
    flying: false,
    size: 14,
  },
  ironGolem: {
    key: 'ironGolem',
    name: 'Iron Golem',
    color: COLORS.ironGolem,
    shape: 'golem',
    hp: 600,
    speed: 35,
    reward: 30,
    armor: 0.2,
    flying: false,
    size: 22,
  },
  steamSpeeder: {
    key: 'steamSpeeder',
    name: 'Steam Speeder',
    color: COLORS.steamSpeeder,
    shape: 'speeder',
    hp: 50,
    speed: 145,
    reward: 12,
    armor: 0,
    flying: false,
    size: 10,
  },
  armoredCrawler: {
    key: 'armoredCrawler',
    name: 'Armored Crawler',
    color: COLORS.armoredCrawler,
    shape: 'crawler',
    hp: 250,
    speed: 50,
    reward: 20,
    armor: 0.4,
    flying: false,
    size: 18,
  },
  skyDrone: {
    key: 'skyDrone',
    name: 'Sky Drone',
    color: COLORS.skyDrone,
    shape: 'drone',
    hp: 120,
    speed: 100,
    reward: 18,
    armor: 0,
    flying: true,
    size: 13,
  },
  toxicSpewer: {
    key: 'toxicSpewer',
    name: 'Toxic Spewer',
    color: COLORS.toxicSpewer,
    shape: 'spewer',
    hp: 180,
    speed: 55,
    reward: 22,
    armor: 0.1,
    flying: false,
    leavesCloud: true,
    size: 16,
  },
};

const ENEMY_KEYS = Object.keys(ENEMY_DEFS);

// ──────────────────────────────────────────────
//  Map Definitions
//  Path is defined as waypoints in grid coords [col, row]
//  Enemies travel from waypoints[0] to waypoints[last]
//  spawnDir: direction enemy enters from (for off-screen start)
// ──────────────────────────────────────────────
const MAP_DEFS = [
  {
    name: 'Iron Corridor',
    bgColor: 0x1e1208,
    pathColor: 0x4a3520,
    // S-curve: enters left row 2, goes right, turns down, left, down, right
    waypoints: [
      [-1, 2], [13, 2], [13, 6], [0, 6], [0, 9], [14, 9]
    ],
    // Path cells derived from waypoints
    get pathCells() { return computePathCells(this.waypoints); },
  },
  {
    name: 'Clockwork City',
    bgColor: 0x1a1a2e,
    pathColor: 0x3a3050,
    waypoints: [
      [7, -1], [7, 3], [1, 3], [1, 7], [13, 7], [13, 4], [9, 4], [9, 10]
    ],
    get pathCells() { return computePathCells(this.waypoints); },
  },
  {
    name: 'Volcanic Forge',
    bgColor: 0x1f0800,
    pathColor: 0x5c2200,
    waypoints: [
      [-1, 5], [5, 5], [5, 1], [12, 1], [12, 8], [3, 8], [3, 4], [14, 4]
    ],
    get pathCells() { return computePathCells(this.waypoints); },
  },
  {
    name: 'Airship Docks',
    bgColor: 0x0a1a2e,
    pathColor: 0x1a3050,
    waypoints: [
      [0, -1], [0, 4], [13, 4], [13, 0], [8, 0], [8, 9], [14, 9]
    ],
    get pathCells() { return computePathCells(this.waypoints); },
  },
  {
    name: 'Underground Mines',
    bgColor: 0x100d08,
    pathColor: 0x3d2b15,
    waypoints: [
      [-1, 1], [6, 1], [6, 5], [11, 5], [11, 2], [14, 2]
    ],
    get pathCells() { return computePathCells(this.waypoints); },
  },
  {
    name: 'Aether Wastes',
    bgColor: 0x0d0520,
    pathColor: 0x2a1050,
    waypoints: [
      [14, 8], [2, 8], [2, 2], [11, 2], [11, 6], [6, 6], [6, -1]
    ],
    get pathCells() { return computePathCells(this.waypoints); },
  },
  {
    name: 'Steam Marshes',
    bgColor: 0x0f1a0a,
    pathColor: 0x2a401a,
    waypoints: [
      [-1, 8], [4, 8], [4, 1], [9, 1], [9, 5], [13, 5], [13, -1]
    ],
    get pathCells() { return computePathCells(this.waypoints); },
  },
  {
    name: 'Titan\'s Crucible',
    bgColor: 0x1a0808,
    pathColor: 0x501010,
    waypoints: [
      [7, -1], [7, 9], // straight line boss arena
    ],
    get pathCells() { return computePathCells(this.waypoints); },
  },
];

// Derive path cells from a waypoint list
function computePathCells(waypoints) {
  const cells = new Set();
  for (let i = 0; i < waypoints.length - 1; i++) {
    const [c1, r1] = waypoints[i];
    const [c2, r2] = waypoints[i + 1];
    if (c1 === c2) {
      const rMin = Math.min(r1, r2), rMax = Math.max(r1, r2);
      for (let r = rMin; r <= rMax; r++) cells.add(`${c1},${r}`);
    } else {
      const cMin = Math.min(c1, c2), cMax = Math.max(c1, c2);
      for (let c = cMin; c <= cMax; c++) cells.add(`${c},${r1}`);
    }
  }
  // Remove out-of-bounds cells
  const result = [];
  cells.forEach(key => {
    const [c, r] = key.split(',').map(Number);
    if (c >= 0 && c < GRID_COLS && r >= 0 && r < GRID_ROWS) {
      result.push({ col: c, row: r });
    }
  });
  return result;
}

// Convert grid coords to pixel (centre of cell)
function gridToPixel(col, row) {
  return {
    x: GRID_X + col * CELL + CELL / 2,
    y: GRID_Y + row * CELL + CELL / 2,
  };
}

// ──────────────────────────────────────────────
//  Boss Definitions (one per world tier)
// ──────────────────────────────────────────────
const BOSS_DEFS = [
  { name: 'Clockwork Titan',    color: 0xc0a030, hp: 2000,  phases: 3, speed: 30, reward: 500,  size: 36 },
  { name: 'Steam Leviathan',    color: 0x40a0c0, hp: 4000,  phases: 3, speed: 28, reward: 800,  size: 40 },
  { name: 'Iron Behemoth',      color: 0x708090, hp: 8000,  phases: 4, speed: 25, reward: 1200, size: 44 },
  { name: 'Aether Colossus',    color: 0x9040c0, hp: 15000, phases: 4, speed: 22, reward: 2000, size: 48 },
  { name: 'Infernal Goliath',   color: 0xe05010, hp: 25000, phases: 4, speed: 20, reward: 3000, size: 52 },
  { name: 'Chrono Juggernaut',  color: 0xffd700, hp: 40000, phases: 5, speed: 18, reward: 4500, size: 56 },
  { name: 'Void Titan',         color: 0x200040, hp: 60000, phases: 5, speed: 16, reward: 6000, size: 58 },
  { name: 'The Archon',         color: 0xffffff, hp: 90000, phases: 5, speed: 15, reward: 8000, size: 60 },
  { name: 'Eternal Engine',     color: 0xff8000, hp:130000, phases: 5, speed: 14, reward:10000, size: 62 },
  { name: 'Omega Construct',    color: 0xff00ff, hp:200000, phases: 5, speed: 12, reward:15000, size: 64 },
];

// ──────────────────────────────────────────────
//  Level Generator
// ──────────────────────────────────────────────
function generateLevel(levelNum) {
  const isBoss    = (levelNum % 10 === 0);
  const tier      = Math.floor((levelNum - 1) / 50);      // 0-9
  const tierPos   = ((levelNum - 1) % 50) / 49;           // 0..1 within tier
  const mapIndex  = isBoss ? 7 : (Math.floor(levelNum / 3)) % 7;
  const bossIndex = Math.min(Math.floor((levelNum - 1) / 50), BOSS_DEFS.length - 1);

  // Difficulty scaling
  const hpMult    = 1 + (levelNum - 1) * 0.06;
  const speedMult = 1 + (levelNum - 1) * 0.008;
  const rewardMult= 1 + (levelNum - 1) * 0.02;

  // Starting resources
  const startGears  = Math.max(50, 200 - tier * 20);
  const startLives  = tier < 2 ? 20 : tier < 4 ? 15 : tier < 7 ? 12 : 10;

  // Available enemy pool grows with level
  const availEnemies = [];
  if (levelNum >= 1)  availEnemies.push('gearGrunt');
  if (levelNum >= 5)  availEnemies.push('steamSpeeder');
  if (levelNum >= 15) availEnemies.push('ironGolem');
  if (levelNum >= 25) availEnemies.push('armoredCrawler');
  if (levelNum >= 40) availEnemies.push('skyDrone');
  if (levelNum >= 60) availEnemies.push('toxicSpewer');

  // Wave count
  const waveCount = isBoss ? 1 : Math.min(3 + Math.floor(levelNum / 18), 12);

  // Build waves
  const waves = [];

  if (isBoss) {
    // Boss wave — one large boss + minion spawns
    const boss = BOSS_DEFS[bossIndex];
    waves.push({
      isBossWave: true,
      boss: {
        ...boss,
        hp: Math.floor(boss.hp * hpMult),
        speed: boss.speed * speedMult,
        reward: Math.floor(boss.reward * rewardMult),
      },
      minions: buildMinionWaves(levelNum, availEnemies, hpMult, speedMult, rewardMult),
    });
  } else {
    for (let w = 0; w < waveCount; w++) {
      const waveProgress = w / Math.max(waveCount - 1, 1);
      const enemiesInWave = Math.floor(
        (8 + levelNum * 0.8 + w * 3) * (1 + waveProgress * 0.3)
      );
      const groups = buildEnemyGroups(levelNum, w, availEnemies, enemiesInWave,
        hpMult, speedMult, rewardMult);
      waves.push({ groups, bonusGears: Math.floor(5 + w * 3 + levelNum * 0.5) });
    }
  }

  // Star thresholds
  const name = getLevelName(levelNum);

  return {
    levelNum,
    name,
    isBoss,
    mapIndex,
    bossIndex,
    waves,
    startGears,
    startLives,
    hpMult,
    speedMult,
    tier,
  };
}

function buildEnemyGroups(level, waveIdx, availEnemies, total, hpMult, speedMult, rewardMult) {
  const groups = [];
  let remaining = total;
  const numTypes = Math.min(availEnemies.length, 1 + Math.floor(level / 15));
  const split = Math.ceil(total / numTypes);

  for (let t = 0; t < numTypes && remaining > 0; t++) {
    const typeKey = availEnemies[Math.min(t + waveIdx, availEnemies.length - 1)];
    const base = ENEMY_DEFS[typeKey];
    const count = Math.min(split, remaining);
    groups.push({
      type: typeKey,
      count,
      interval: Math.max(0.3, 1.2 - level * 0.005),
      hp:    Math.floor(base.hp    * hpMult),
      speed: base.speed * speedMult,
      reward:Math.floor(base.reward* rewardMult),
      armor: base.armor,
      flying:base.flying,
      leavesCloud: base.leavesCloud || false,
      size:  base.size,
      color: base.color,
      elite: (level > 100 && Math.random() < 0.15 + level * 0.001),
    });
    remaining -= count;
  }
  return groups;
}

function buildMinionWaves(level, availEnemies, hpMult, speedMult, rewardMult) {
  const count = Math.floor(6 + level * 0.3);
  return buildEnemyGroups(level, 0, availEnemies, count, hpMult * 0.5, speedMult, rewardMult * 0.3);
}

function getLevelName(n) {
  const names = [
    'Copper Outpost','Gear Junction','Steam Alley','Iron Pass','Bronze Reach',
    'Clocktower Heights','Furnace Road','Aether Bridge','Forge District','Smog Vale',
    'Piston Row','Coal Basin','Boiler Bay','Cog Ravine','Brass Hollow',
    'Engine Flats','Rivet Crossing','Exhaust Peaks','Turbine Ridge','Ember Wastes',
    'Anvil Gorge','Bellows Marsh','Chain Gulch','Drive Shaft Canyon','Flywheel Bluff',
    'Gasket Plains','Hex Nut Hills','Iron Lung Valley','Junction Box Moor','Keel Harbor',
    'Lever Lock','Manifold Market','Nozzle Narrows','Oil Drum Reef','Pipe Dream',
    'Quench Bay','Ratchet Run','Sprocket Shore','Tread Mill','Under-Boiler',
    'Valve City','Weld Ward','Xenolith Works','Yard Gauge','Zero Point',
    'Alloy Abyss','Blast Furnace','Crucible Core','Delta Foundry','Engine Room',
  ];
  const idx = ((n - 1) % names.length);
  const suffix = n > 50 ? ` Mk.${Math.floor((n - 1) / 50) + 1}` : '';
  if (n % 10 === 0) return `BOSS: ${BOSS_DEFS[Math.min(Math.floor((n-1)/50), BOSS_DEFS.length-1)].name}`;
  return names[idx] + suffix;
}

// ──────────────────────────────────────────────
//  Shop / Premium Store Items
// ──────────────────────────────────────────────
const SHOP_ITEMS = {
  crystalPacks: [
    { id: 'crystals_sm',  name: 'Small Pouch',   crystals: 100,  price: 0.99,  label: '$0.99'  },
    { id: 'crystals_md',  name: 'Satchel',       crystals: 550,  price: 4.99,  label: '$4.99'  },
    { id: 'crystals_lg',  name: 'Chest',         crystals: 1200, price: 9.99,  label: '$9.99'  },
    { id: 'crystals_xl',  name: 'Vault',         crystals: 6500, price: 49.99, label: '$49.99' },
  ],
  towerSkins: [
    { id: 'skin_cannon_gold',   name: 'Gilded Cannon',      tower: 'steamCannon',  crystals: 150 },
    { id: 'skin_turret_chrome', name: 'Chrome Turret',      tower: 'gearTurret',   crystals: 150 },
    { id: 'skin_tesla_arcane',  name: 'Arcane Tesla',       tower: 'teslaCoil',    crystals: 200 },
    { id: 'skin_flame_infernal',name: 'Infernal Vents',     tower: 'flameVents',   crystals: 200 },
    { id: 'skin_sniper_obsid',  name: 'Obsidian Sniper',    tower: 'clockSniper',  crystals: 250 },
    { id: 'skin_mortar_aether', name: 'Void Mortar',        tower: 'aetherMortar', crystals: 250 },
    { id: 'skin_bundle_all',    name: 'Forgemaster Bundle', tower: 'all',          crystals: 999 },
  ],
  avatarOutfits: [
    { id: 'outfit_archmage',   name: 'Archmage Coat',    crystals: 200 },
    { id: 'outfit_warlord',    name: 'Iron Warlord',     crystals: 200 },
    { id: 'outfit_phantom',    name: 'Phantom Cloak',    crystals: 300 },
    { id: 'outfit_royalgold',  name: 'Royal Gold Suit',  crystals: 400 },
  ],
  premiumTowers: [
    { id: 'tower_etherblaster', name: 'Ether Blaster', desc: 'Rapid void energy, ignores armor.', crystals: 500 },
    { id: 'tower_chronofield',  name: 'Chrono Field',  desc: 'Slows all enemies within range.',    crystals: 500 },
  ],
  convenience: [
    { id: 'skip_token',    name: 'Level Skip',     desc: 'Skip one level (max 3/day)', crystals: 50,  gears: 0 },
    { id: 'continue_token',name: 'Continue Token', desc: 'Revive with full lives',      crystals: 30,  gears: 0 },
    { id: 'gear_booster',  name: '2× Gear Boost',  desc: '2× Gears for 30 min',        crystals: 80,  gears: 0 },
  ],
  subscriptions: [
    { id: 'adfree_monthly', name: 'Ad-Free Pass', desc: 'Remove all ads — monthly', price: 2.99, label: '$2.99/mo' },
  ],
};

// ──────────────────────────────────────────────
//  Avatar Customisation Options
// ──────────────────────────────────────────────
const AVATAR_OPTIONS = {
  base: [
    { id: 'engineer',  name: 'Engineer',        color: 0x8B4513, unlockLevel: 0 },
    { id: 'inventor',  name: 'Inventor',         color: 0x4682B4, unlockLevel: 0 },
    { id: 'captain',   name: 'Airship Captain',  color: 0x2F4F4F, unlockLevel: 0 },
  ],
  hat: [
    { id: 'none',      name: 'None',            color: 0x000000, unlockLevel: 0  },
    { id: 'tophat',    name: 'Top Hat',          color: 0x222222, unlockLevel: 5  },
    { id: 'gogglehat', name: 'Goggle Hat',       color: 0x8B6914, unlockLevel: 15 },
    { id: 'capn',      name: 'Captain\'s Cap',   color: 0x1a3050, unlockLevel: 30 },
    { id: 'crown',     name: 'Gear Crown',       color: 0xFFD700, unlockLevel: 100 },
  ],
  goggles: [
    { id: 'none',      name: 'None',             color: 0x000000, unlockLevel: 0 },
    { id: 'basic',     name: 'Basic Goggles',    color: 0x555555, unlockLevel: 3 },
    { id: 'tinted',    name: 'Tinted Lenses',    color: 0x0080FF, unlockLevel: 20 },
    { id: 'red',       name: 'Red Visors',       color: 0xFF2020, unlockLevel: 50 },
    { id: 'golden',    name: 'Golden Optics',    color: 0xFFD700, unlockLevel: 80 },
  ],
  outfit: [
    { id: 'coveralls', name: 'Work Coveralls',   color: 0x5C4033, unlockLevel: 0  },
    { id: 'jacket',    name: 'Leather Jacket',   color: 0x3B2110, unlockLevel: 10 },
    { id: 'coat',      name: 'Long Coat',        color: 0x1A2A3A, unlockLevel: 25 },
    { id: 'armor',     name: 'Iron Armor',       color: 0x607080, unlockLevel: 60 },
  ],
  accessory: [
    { id: 'none',      name: 'None',             color: 0x000000, unlockLevel: 0 },
    { id: 'wrench',    name: 'Wrench',            color: 0x888888, unlockLevel: 0 },
    { id: 'compass',   name: 'Compass',           color: 0xA07030, unlockLevel: 8 },
    { id: 'monocle',   name: 'Monocle',           color: 0xFFFFAA, unlockLevel: 35 },
    { id: 'pipe',      name: 'Steam Pipe',        color: 0x808080, unlockLevel: 70 },
  ],
};

// ──────────────────────────────────────────────
//  Difficulty Names
// ──────────────────────────────────────────────
function getLevelDifficulty(levelNum) {
  if (levelNum <= 50)  return { label: 'Tutorial',  color: 0x4caf50 };
  if (levelNum <= 150) return { label: 'Easy',      color: 0x8bc34a };
  if (levelNum <= 300) return { label: 'Medium',    color: 0xffc107 };
  if (levelNum <= 450) return { label: 'Hard',      color: 0xff5722 };
  return                      { label: 'Extreme',   color: 0xe91e63 };
}
