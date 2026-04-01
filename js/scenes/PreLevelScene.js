// ============================================================
//  PreLevelScene — Tower Loadout Selection before a level
// ============================================================
class PreLevelScene extends Phaser.Scene {
  constructor() { super('PreLevelScene'); }

  init(data) {
    this._levelNum = data.levelNum || 1;
  }

  create() {
    this._save     = SaveSystem.load();
    this._levelDef = generateLevel(this._levelNum);
    this._loadout  = [...(this._save.selectedLoadout || TOWER_KEYS.slice(0, 5))];
    const MAX_SLOTS = 5;

    const cx = GW / 2, cy = GH / 2;

    // ── Background ──────────────────────────────────────────
    this.add.rectangle(0, 0, GW, GH, COLORS.bgDark).setOrigin(0);
    this._drawGrid();

    // ── Header ──────────────────────────────────────────────
    const headerG = this.add.graphics();
    headerG.fillStyle(COLORS.panelBg, 0.95); headerG.fillRect(0, 0, GW, 84);
    headerG.lineStyle(2, COLORS.panelBorder); headerG.lineBetween(0, 84, GW, 84);

    this.add.text(cx, 26, `LEVEL ${this._levelNum}: ${this._levelDef.name}`, {
      fontFamily: 'Courier New', fontSize: '22px', fontStyle: 'bold',
      color: this._levelDef.isBoss ? '#ff6666' : '#f5c842',
    }).setOrigin(0.5);

    const diff = getLevelDifficulty(this._levelNum);
    this.add.text(cx, 56, `${diff.label}  •  ${this._levelDef.waves.length} Waves  •  Lives: ${this._levelDef.startLives}  •  Starting Gears: ${this._levelDef.startGears}`, {
      fontFamily: 'Courier New', fontSize: '13px', color: '#b8864e',
    }).setOrigin(0.5);

    // ── Map preview (left panel) ─────────────────────────────
    this._drawMapPreview(60, 120);

    // ── Loadout slots (center) ──────────────────────────────
    this.add.text(cx, 110, 'SELECT YOUR TOWERS (up to 5)', {
      fontFamily: 'Courier New', fontSize: '16px', fontStyle: 'bold', color: '#f5c842',
    }).setOrigin(0.5);

    // 5 loadout slots
    this._slotGraphics = [];
    this._slotTexts    = [];
    for (let i = 0; i < MAX_SLOTS; i++) {
      this._drawLoadoutSlot(i, cx - 200 + i * 100, 160);
    }

    // ── All available towers ─────────────────────────────────
    this.add.text(cx, 260, 'AVAILABLE TOWERS', {
      fontFamily: 'Courier New', fontSize: '14px', color: '#b8864e',
    }).setOrigin(0.5);

    const allKeys = Object.keys(TOWER_DEFS);
    // Also include premium towers if owned
    if (this._save.owned.premiumTowers.includes('tower_etherblaster')) allKeys.push('etherBlaster');
    if (this._save.owned.premiumTowers.includes('tower_chronofield'))  allKeys.push('chronoField');

    this._towerCards = [];
    allKeys.forEach((key, idx) => {
      const tx = cx - (allKeys.length * 100) / 2 + idx * 100 + 50;
      this._drawTowerOption(key, tx, 340, idx);
    });

    // ── Wave preview (right panel) ──────────────────────────
    this._drawWavePreview(GW - 220, 120);

    // ── Start / back buttons ─────────────────────────────────
    this._startBtn = this._makeButton(cx + 80, GH - 60, 200, 50, '▶  START', 0x5c2a08, COLORS.gold);
    this._startBtn.on('pointerup', () => this._startLevel());

    const backBtn = this._makeButton(cx - 120, GH - 60, 160, 50, '◀  BACK', 0x2c1a0e, COLORS.panelBorder);
    backBtn.on('pointerup', () => this.scene.start('LevelSelectScene'));

    // Currency display
    this.add.text(GW - 12, GH - 12, `⚙ ${this._save.gears.toLocaleString()}  ◆ ${this._save.crystals}`, {
      fontFamily: 'Courier New', fontSize: '13px', color: '#b8864e',
    }).setOrigin(1, 1);
  }

  // ── Loadout slot ────────────────────────────────────────
  _drawLoadoutSlot(slotIdx, x, y) {
    const W = 88, H = 88;
    const key = this._loadout[slotIdx] || null;

    const bg = this.add.rectangle(x, y, W, H, key ? 0x3a2010 : 0x1e1208).setOrigin(0.5).setInteractive({ useHandCursor: true });
    const border = this.add.graphics();
    border.lineStyle(2, key ? COLORS.gold : 0x5a3a20); border.strokeRoundedRect(x - W/2, y - H/2, W, H, 8);

    this._slotGraphics[slotIdx] = { bg, border, x, y, W, H };

    if (key) {
      const def = TOWER_DEFS[key];
      const icon = this.add.rectangle(x, y - 14, 40, 40, def ? def.color : 0x888888).setOrigin(0.5);
      const nameTxt = this.add.text(x, y + 16, def ? def.name.split(' ')[0] : key, {
        fontFamily: 'Courier New', fontSize: '9px', color: '#f5c842',
      }).setOrigin(0.5);
      this._slotTexts[slotIdx] = { icon, nameTxt };
    } else {
      const emptyTxt = this.add.text(x, y, '+', {
        fontFamily: 'Courier New', fontSize: '24px', color: '#5a3a20',
      }).setOrigin(0.5);
      this._slotTexts[slotIdx] = { emptyTxt };
    }

    bg.on('pointerup', () => this._clearSlot(slotIdx));
  }

  _refreshLoadoutSlots() {
    // Destroy and redraw all slots
    if (this._slotGraphics) {
      this._slotGraphics.forEach(s => {
        if (s.bg)     s.bg.destroy();
        if (s.border) s.border.destroy();
      });
    }
    if (this._slotTexts) {
      this._slotTexts.forEach(s => {
        if (s) Object.values(s).forEach(o => o && o.destroy && o.destroy());
      });
    }
    this._slotGraphics = [];
    this._slotTexts    = [];
    for (let i = 0; i < 5; i++) {
      this._drawLoadoutSlot(i, GW/2 - 200 + i * 100, 160);
    }
  }

  _clearSlot(slotIdx) {
    this._loadout[slotIdx] = null;
    this._refreshLoadoutSlots();
  }

  // ── Tower option card ───────────────────────────────────
  _drawTowerOption(key, x, y, idx) {
    const def     = TOWER_DEFS[key];
    if (!def) return;
    const W = 88, H = 110;
    const inLoadout = this._loadout.includes(key);

    const bg = this.add.rectangle(x, y, W, H, inLoadout ? 0x2a3010 : 0x2a1a0a)
      .setOrigin(0.5).setInteractive({ useHandCursor: true });
    const bdr = this.add.graphics();
    bdr.lineStyle(2, inLoadout ? COLORS.green : COLORS.panelBorder);
    bdr.strokeRoundedRect(x - W/2, y - H/2, W, H, 6);

    // Tower visual
    this.add.rectangle(x, y - 22, 38, 38, def.color).setOrigin(0.5);

    this.add.text(x, y + 8, def.name.replace(' ', '\n'), {
      fontFamily: 'Courier New', fontSize: '9px', color: '#b8864e',
      align: 'center',
    }).setOrigin(0.5);

    this.add.text(x, y + 38, `⚙${def.cost[0]}`, {
      fontFamily: 'Courier New', fontSize: '11px', color: '#f5c842',
    }).setOrigin(0.5);

    bg.on('pointerup', () => this._toggleTower(key));
    bg.on('pointerover', () => { bg.setFillColor(0x4a3020); this._showTooltip(def, x, y - 120); });
    bg.on('pointerout',  () => { bg.setFillColor(inLoadout ? 0x2a3010 : 0x2a1a0a); this._hideTooltip(); });
  }

  _toggleTower(key) {
    const idx = this._loadout.indexOf(key);
    if (idx !== -1) {
      this._loadout[idx] = null;
    } else {
      // Find first empty slot
      const empty = this._loadout.indexOf(null);
      if (empty !== -1) {
        this._loadout[empty] = key;
      } else {
        this._showToast('All 5 slots filled — remove a tower first');
        return;
      }
    }
    this._refreshLoadoutSlots();
    // Refresh card visuals
    this._refreshTowerCards();
  }

  _refreshTowerCards() {
    // Just restart the scene to refresh cleanly
    this.scene.restart({ levelNum: this._levelNum });
  }

  // ── Map preview ─────────────────────────────────────────
  _drawMapPreview(x, y) {
    const map     = MAP_DEFS[this._levelDef.mapIndex] || MAP_DEFS[0];
    const W = 180, H = 140, cellW = W / GRID_COLS, cellH = H / GRID_ROWS;
    const pathSet = new Set(map.pathCells.map(p => `${p.col},${p.row}`));

    const panel = this.add.graphics();
    panel.fillStyle(COLORS.panelBg); panel.fillRoundedRect(x, y, W + 20, H + 30, 8);
    panel.lineStyle(1, COLORS.panelBorder); panel.strokeRoundedRect(x, y, W + 20, H + 30, 8);

    this.add.text(x + W/2 + 10, y + 8, 'MAP PREVIEW', {
      fontFamily: 'Courier New', fontSize: '10px', color: '#b8864e',
    }).setOrigin(0.5);

    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const isPath = pathSet.has(`${c},${r}`);
        panel.fillStyle(isPath ? 0x4a3520 : 0x2a1e10);
        panel.fillRect(x + 10 + c * cellW, y + 18 + r * cellH, cellW - 1, cellH - 1);
      }
    }

    // Draw spawn & exit
    const wp = map.waypoints;
    if (wp && wp.length > 0) {
      const [sc, sr] = wp[0];
      const [ec, er] = wp[wp.length - 1];
      panel.fillStyle(0x00aa00);
      panel.fillCircle(x + 10 + Math.max(0, sc) * cellW + cellW/2, y + 18 + Math.max(0, sr) * cellH + cellH/2, 5);
      panel.fillStyle(0xaa2222);
      panel.fillCircle(x + 10 + Math.min(GRID_COLS-1, ec) * cellW + cellW/2, y + 18 + Math.min(GRID_ROWS-1, er) * cellH + cellH/2, 5);
    }
  }

  // ── Wave preview ────────────────────────────────────────
  _drawWavePreview(x, y) {
    const waves = this._levelDef.waves;
    const panel = this.add.graphics();
    const W = 200, H = 260;
    panel.fillStyle(COLORS.panelBg); panel.fillRoundedRect(x, y, W, H, 8);
    panel.lineStyle(1, COLORS.panelBorder); panel.strokeRoundedRect(x, y, W, H, 8);

    this.add.text(x + W/2, y + 14, 'ENEMY PREVIEW', {
      fontFamily: 'Courier New', fontSize: '11px', color: '#b8864e',
    }).setOrigin(0.5);

    if (this._levelDef.isBoss) {
      const boss = waves[0]?.boss;
      if (boss) {
        this.add.text(x + W/2, y + 50, '☠ BOSS BATTLE ☠', {
          fontFamily: 'Courier New', fontSize: '14px', fontStyle: 'bold', color: '#ff4444',
        }).setOrigin(0.5);
        this.add.text(x + W/2, y + 76, boss.name, {
          fontFamily: 'Courier New', fontSize: '12px', color: '#ffaaaa', wordWrap: { width: W - 20 },
        }).setOrigin(0.5);
        this.add.text(x + W/2, y + 100, `${boss.phases} phases`, {
          fontFamily: 'Courier New', fontSize: '11px', color: '#b8864e',
        }).setOrigin(0.5);
      }
      return;
    }

    waves.slice(0, 8).forEach((wave, i) => {
      const wy = y + 34 + i * 26;
      const total = wave.groups ? wave.groups.reduce((s, g) => s + g.count, 0) : 0;
      const types = wave.groups ? [...new Set(wave.groups.map(g => g.type))].join(', ') : '';
      this.add.text(x + 10, wy, `W${i + 1}: ${total}×`, {
        fontFamily: 'Courier New', fontSize: '10px', color: '#f5c842',
      });
      this.add.text(x + 70, wy, types.substring(0, 22), {
        fontFamily: 'Courier New', fontSize: '9px', color: '#888888',
      });
    });

    if (waves.length > 8) {
      this.add.text(x + W/2, y + H - 22, `...and ${waves.length - 8} more waves`, {
        fontFamily: 'Courier New', fontSize: '10px', color: '#666666',
      }).setOrigin(0.5);
    }
  }

  // ── Tooltip ─────────────────────────────────────────────
  _showTooltip(def, x, y) {
    this._hideTooltip();
    const W = 200, H = 100;
    const g = this.add.graphics().setDepth(50);
    g.fillStyle(COLORS.panelBg, 0.98); g.fillRoundedRect(x - W/2, y, W, H, 8);
    g.lineStyle(1, COLORS.panelBorder); g.strokeRoundedRect(x - W/2, y, W, H, 8);

    const t1 = this.add.text(x, y + 12, def.name, {
      fontFamily: 'Courier New', fontSize: '13px', fontStyle: 'bold', color: '#f5c842',
    }).setOrigin(0.5).setDepth(51);

    const t2 = this.add.text(x, y + 32, def.desc, {
      fontFamily: 'Courier New', fontSize: '10px', color: '#888888',
      wordWrap: { width: W - 16 }, align: 'center',
    }).setOrigin(0.5).setDepth(51);

    const t3 = this.add.text(x, y + 70, `DMG: ${def.damage[0]}  RNG: ${def.range[0]}  Rate: ${def.fireRate[0]}/s`, {
      fontFamily: 'Courier New', fontSize: '9px', color: '#b8864e',
    }).setOrigin(0.5).setDepth(51);

    this._tooltip = { g, t1, t2, t3 };
  }

  _hideTooltip() {
    if (this._tooltip) {
      Object.values(this._tooltip).forEach(o => o.destroy && o.destroy());
      this._tooltip = null;
    }
  }

  // ── Start level ─────────────────────────────────────────
  _startLevel() {
    const loadout = this._loadout.filter(Boolean);
    if (loadout.length === 0) { this._showToast('Select at least one tower!'); return; }

    // Save loadout
    this._save.selectedLoadout = loadout;
    SaveSystem.save(this._save);

    this.scene.start('GameScene', { levelNum: this._levelNum, loadout });
  }

  // ── Helpers ─────────────────────────────────────────────
  _makeButton(x, y, w, h, label, fill, border) {
    const bg = this.add.rectangle(x, y, w, h, fill).setOrigin(0.5).setInteractive({ useHandCursor: true });
    const bdg = this.add.graphics();
    bdg.lineStyle(2, border); bdg.strokeRoundedRect(x - w/2, y - h/2, w, h, 8);
    this.add.text(x, y, label, {
      fontFamily: 'Courier New', fontSize: '16px', fontStyle: 'bold', color: '#f5c842',
    }).setOrigin(0.5);
    bg.on('pointerover', () => bg.setFillColor(Phaser.Display.Color.ValueToColor(fill).brighten(20).color));
    bg.on('pointerout',  () => bg.setFillColor(fill));
    return bg;
  }

  _showToast(msg) {
    const t = this.add.text(GW/2, GH - 120, msg, {
      fontFamily: 'Courier New', fontSize: '14px',
      color: '#ffffff', backgroundColor: '#00000099', padding: { x: 12, y: 6 },
    }).setOrigin(0.5).setDepth(100);
    this.tweens.add({ targets: t, alpha: 0, delay: 2000, duration: 600, onComplete: () => t.destroy() });
  }

  _drawGrid() {
    const g = this.add.graphics();
    g.lineStyle(1, 0x2a1a0a, 0.3);
    for (let x = 0; x < GW; x += 40) g.lineBetween(x, 0, x, GH);
    for (let y = 0; y < GH; y += 40) g.lineBetween(0, y, GW, y);
  }
}
