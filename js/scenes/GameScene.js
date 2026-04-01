// ============================================================
//  GameScene — Core Tower Defense Gameplay  (Part 1/3)
// ============================================================
class GameScene extends Phaser.Scene {
  constructor() { super('GameScene'); }

  init(data) {
    this._levelNum        = data.levelNum        || 1;
    this._loadout         = data.loadout         || Object.keys(TOWER_DEFS).slice(0, 5);
    this._continuedWave   = data.continuedFromWave || 0;
    this._fullLives       = data.fullLives        || false;
  }

  create() {
    this._save      = SaveSystem.load();
    this._levelDef  = generateLevel(this._levelNum);
    this._map       = MAP_DEFS[this._levelDef.mapIndex] || MAP_DEFS[0];

    // World-space path from waypoints
    this._worldPath = this._map.waypoints.map(([col, row]) => ({
      x: GRID_X + col * CELL + CELL / 2,
      y: GRID_Y + row * CELL + CELL / 2,
    }));
    this._pathSet = new Set(
      this._map.pathCells.map(p => `${p.col},${p.row}`)
    );

    // Game state
    this._lives           = this._fullLives ? this._levelDef.startLives : this._levelDef.startLives;
    this._gears           = this._levelDef.startGears;
    this._gearsThisLevel  = 0;
    this._gameSpeed       = 1;
    this._paused          = false;
    this._gameOver        = false;
    this._won             = false;

    // Wave state
    this._waveIndex    = this._continuedWave;
    this._waveActive   = false;
    this._betweenWaves = true;
    this._countdownMs  = 3000;
    this._spawnQueue   = [];
    this._spawnTimer   = 0;
    this._uid          = 0;

    // Entities
    this._enemies     = [];
    this._towers      = new Map();
    this._projectiles = [];
    this._gasClouds   = [];

    // UI state
    this._selectedType  = this._loadout[0] || null;  // tower type string from loadout panel
    this._selectedTower = null;                       // placed tower object (for info panel)
    this._hoveredCell   = null;
    this._hoverCol      = -1;
    this._hoverRow      = -1;
    this._towerMenu     = null;
    this._towerMenuObjs = [];
    this._pauseObjs     = [];
    this._toastTxt      = null;

    // Graphics layers
    this._mapGfx = this.add.graphics().setDepth(0);
    this._dynGfx = this.add.graphics().setDepth(5);

    this._drawMap();
    this._buildPanel();
    this._buildHUD();

    // Input
    this.input.on('pointermove', p => this._onMove(p));
    this.input.on('pointerdown', p => this._onClick(p));
    this.input.keyboard.on('keydown-P',   () => this._togglePause());
    this.input.keyboard.on('keydown-ESC', () => this._togglePause());
    this.input.keyboard.on('keydown-ONE', () => this._setSpeed(1));
    this.input.keyboard.on('keydown-TWO', () => this._setSpeed(2));

    if (this._levelDef.isBoss) {
      const bossData = BOSS_DEFS[this._levelDef.bossIndex] || { name: 'BOSS' };
      this._bossIntro(bossData);
    }
  }

  update(time, delta) {
    if (this._paused || this._gameOver) return;
    const dt = delta * this._gameSpeed;
    this._tickCountdown(dt);
    this._tickSpawning(dt);
    this._tickEnemies(dt);
    this._tickTowers(dt);
    this._tickProjectiles(dt);
    this._tickGasClouds(dt);
    this._checkWaveDone();
    this._redraw();
    this._refreshHUD();
  }

  // ── Map ──────────────────────────────────────────────────
  _drawMap() {
    const g = this._mapGfx;
    g.clear();
    g.fillStyle(this._map.bgColor || COLORS.bgDark);
    g.fillRect(0, 0, PANEL_X, GH);

    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const px = GRID_X + c * CELL, py = GRID_Y + r * CELL;
        const onPath = this._pathSet.has(`${c},${r}`);
        if (onPath) {
          g.fillStyle(this._map.pathColor || COLORS.path);
          g.fillRect(px, py, CELL, CELL);
          g.fillStyle(0x000000, 0.12);
          g.fillRect(px + 3, py + 3, CELL - 6, CELL - 6);
        } else {
          g.fillStyle(COLORS.buildable);
          g.fillRect(px, py, CELL, CELL);
          g.lineStyle(1, 0x3a2e20, 0.35);
          g.strokeRect(px, py, CELL, CELL);
        }
      }
    }

    // Path border lines
    g.lineStyle(1, this._map.pathColor
      ? Phaser.Display.Color.ValueToColor(this._map.pathColor).brighten(20).color
      : COLORS.pathBorder, 0.5);
    this._map.pathCells.forEach(({ col, row }) => {
      g.strokeRect(GRID_X + col * CELL, GRID_Y + row * CELL, CELL, CELL);
    });

    // Spawn marker (first on-grid waypoint)
    const entry = this._worldPath.find(p =>
      p.x >= GRID_X && p.x < PANEL_X && p.y > GRID_Y);
    if (entry) {
      g.fillStyle(0x00cc44, 0.8);
      g.fillTriangle(entry.x - 10, entry.y + 8, entry.x + 10, entry.y + 8, entry.x, entry.y - 8);
    }
    // Base marker (last on-grid waypoint)
    const base = [...this._worldPath].reverse().find(p =>
      p.x >= GRID_X && p.x < PANEL_X && p.y > GRID_Y);
    if (base && base !== entry) {
      g.fillStyle(0xcc2222, 0.85);
      g.fillRect(base.x - 10, base.y - 10, 20, 20);
      g.lineStyle(2, 0xff4444); g.strokeRect(base.x - 10, base.y - 10, 20, 20);
    }
  }

  // ── Right panel ──────────────────────────────────────────
  _buildPanel() {
    const g = this.add.graphics().setDepth(1);
    g.fillStyle(COLORS.panelBg); g.fillRect(PANEL_X, 0, PANEL_W, GH);
    g.lineStyle(2, COLORS.panelBorder); g.lineBetween(PANEL_X, 0, PANEL_X, GH);

    this.add.text(PANEL_X + PANEL_W / 2, 14, 'TOWERS', {
      fontFamily: 'Courier New', fontSize: '13px', fontStyle: 'bold', color: '#f5c842',
    }).setOrigin(0.5).setDepth(2);

    // Selection border (redrawn on select)
    this._selBorder = this.add.graphics().setDepth(3);
    this._cardPos   = {};

    const cols = 2, cW = 154, cH = 86, gap = 6;
    const sx = PANEL_X + 8, sy = 32;
    this._loadout.forEach((key, i) => {
      if (!TOWER_DEFS[key]) return;
      const col = i % cols, row = Math.floor(i / cols);
      const cx = sx + col * (cW + gap), cy = sy + row * (cH + gap);
      this._cardPos[key] = { x: cx, y: cy, w: cW, h: cH };
      this._drawTowerCard(g, cx, cy, cW, cH, key, i);
    });

    this._drawSelBorder();

    // Speed buttons
    const speedY = GH - 112;
    this.add.text(PANEL_X + PANEL_W / 2, speedY, 'SPEED', {
      fontFamily: 'Courier New', fontSize: '11px', color: '#b8864e',
    }).setOrigin(0.5).setDepth(2);

    this._speedTxts = [];
    [{ label: '1×', val: 1 }, { label: '2×', val: 2 }].forEach((s, i) => {
      const bx = PANEL_X + 24 + i * 88, by = speedY + 22;
      const btn = this.add.rectangle(bx + 36, by, 72, 28, 0x2c1a0e)
        .setOrigin(0.5).setDepth(2).setInteractive({ useHandCursor: true });
      const bdg = this.add.graphics().setDepth(2);
      bdg.lineStyle(2, COLORS.panelBorder); bdg.strokeRoundedRect(bx, by - 14, 72, 28, 5);
      const txt = this.add.text(bx + 36, by, s.label, {
        fontFamily: 'Courier New', fontSize: '15px', fontStyle: 'bold',
        color: this._gameSpeed === s.val ? '#f5c842' : '#555555',
      }).setOrigin(0.5).setDepth(2);
      this._speedTxts.push({ txt, val: s.val });
      btn.on('pointerup', () => { this._setSpeed(s.val); this._refreshSpeedBtns(); });
      btn.on('pointerover', () => btn.setFillColor(0x4a2a0e));
      btn.on('pointerout',  () => btn.setFillColor(0x2c1a0e));
    });

    // Pause / Quit
    const pauseBtn = this.add.text(PANEL_X + PANEL_W / 2, GH - 64, '⏸  PAUSE', {
      fontFamily: 'Courier New', fontSize: '13px', color: '#f5c842',
      backgroundColor: '#2c1a0e', padding: { x: 12, y: 5 },
    }).setOrigin(0.5).setDepth(2).setInteractive({ useHandCursor: true });
    pauseBtn.on('pointerup', () => this._togglePause());

    const quitBtn = this.add.text(PANEL_X + PANEL_W / 2, GH - 28, '✕  QUIT TO MENU', {
      fontFamily: 'Courier New', fontSize: '11px', color: '#e03c3c',
      backgroundColor: '#1a0808', padding: { x: 10, y: 4 },
    }).setOrigin(0.5).setDepth(2).setInteractive({ useHandCursor: true });
    quitBtn.on('pointerup', () => this.scene.start('MenuScene'));
  }

  _drawTowerCard(g, x, y, w, h, key, idx) {
    const def = TOWER_DEFS[key];
    const canAfford = this._gears >= def.cost[0];
    g.fillStyle(canAfford ? 0x2a1a0a : 0x161008);
    g.fillRoundedRect(x, y, w, h, 5);
    g.lineStyle(1, canAfford ? COLORS.panelBorder : 0x333333);
    g.strokeRoundedRect(x, y, w, h, 5);

    const tileS = h - 12;
    g.fillStyle(def.color); g.fillRoundedRect(x + 6, y + 6, tileS, tileS, 3);

    this.add.text(x + tileS + 14, y + 9, def.name, {
      fontFamily: 'Courier New', fontSize: '10px', fontStyle: 'bold',
      color: canAfford ? '#b8864e' : '#554433',
    }).setDepth(2);
    this.add.text(x + tileS + 14, y + 23, def.desc.substring(0, 22), {
      fontFamily: 'Courier New', fontSize: '8px', color: '#555555',
    }).setDepth(2);
    this.add.text(x + tileS + 14, y + h - 18, `⚙ ${def.cost[0]}`, {
      fontFamily: 'Courier New', fontSize: '11px',
      color: canAfford ? '#f5c842' : '#883333',
    }).setDepth(2);
    this.add.text(x + w - 8, y + 6, String(idx + 1), {
      fontFamily: 'Courier New', fontSize: '9px', color: '#444444',
    }).setOrigin(1, 0).setDepth(2);

    // Click zone
    const zone = this.add.zone(x, y, w, h).setOrigin(0)
      .setInteractive({ useHandCursor: true }).setDepth(3);
    zone.on('pointerup', () => { this._selectedType = key; this._drawSelBorder(); this._closeTowerMenu(); });
  }

  _drawSelBorder() {
    this._selBorder.clear();
    const pos = this._cardPos[this._selectedType];
    if (!pos) return;
    this._selBorder.lineStyle(2, COLORS.gold);
    this._selBorder.strokeRoundedRect(pos.x, pos.y, pos.w, pos.h, 5);
  }

  _refreshSpeedBtns() {
    this._speedTxts?.forEach(({ txt, val }) => {
      txt.setColor(this._gameSpeed === val ? '#f5c842' : '#555555');
    });
  }

  // ── HUD (top bar) ────────────────────────────────────────
  _buildHUD() {
    const g = this.add.graphics().setDepth(8);
    g.fillStyle(COLORS.panelBg, 0.94); g.fillRect(0, 0, PANEL_X, 42);
    g.lineStyle(1, COLORS.panelBorder); g.lineBetween(0, 42, PANEL_X, 42);

    this.add.text(10, 6, '♥', { fontSize: '14px', color: '#e03c3c' }).setDepth(9);
    this._livesText = this.add.text(26, 6, '20', {
      fontFamily: 'Courier New', fontSize: '14px', fontStyle: 'bold', color: '#ff8888',
    }).setDepth(9);

    this.add.text(80, 6, '⚙', { fontSize: '13px', color: '#f5c842' }).setDepth(9);
    this._gearsText = this.add.text(96, 6, '0', {
      fontFamily: 'Courier New', fontSize: '14px', fontStyle: 'bold', color: '#f5c842',
    }).setDepth(9);

    this._waveText = this.add.text(PANEL_X / 2, 6, 'Wave 1', {
      fontFamily: 'Courier New', fontSize: '13px', color: '#b8864e',
    }).setOrigin(0.5, 0).setDepth(9);

    this._waveSendBtn = this.add.text(PANEL_X - 10, 6, '▶ SEND WAVE EARLY (+bonus)', {
      fontFamily: 'Courier New', fontSize: '10px', color: '#f5c842',
      backgroundColor: '#2a1a08aa', padding: { x: 6, y: 3 },
    }).setOrigin(1, 0).setDepth(9).setInteractive({ useHandCursor: true });
    this._waveSendBtn.on('pointerup', () => this._startNextWave(true));
  }

  _refreshHUD() {
    this._livesText?.setText(String(this._lives));
    this._gearsText?.setText(String(this._gears));
    const total = this._levelDef.waves.length;
    this._waveText?.setText(this._levelDef.isBoss
      ? 'BOSS BATTLE'
      : `Wave ${Math.min(this._waveIndex + 1, total)} / ${total}`);
    if (this._waveSendBtn)
      this._waveSendBtn.setVisible(this._betweenWaves && this._waveIndex < total);
  }

  // ── Wave management ──────────────────────────────────────
  _tickCountdown(dt) {
    if (!this._betweenWaves || this._waveIndex >= this._levelDef.waves.length) return;
    this._countdownMs -= dt;
    if (this._countdownMs <= 0) this._startNextWave(false);
  }

  _startNextWave(manual) {
    if (!this._betweenWaves || this._waveIndex >= this._levelDef.waves.length) return;
    if (manual) {
      const bonus = Math.floor(8 + this._waveIndex * 4);
      this._gears += bonus;
      this._floatText(`+${bonus}⚙ bonus!`, PANEL_X / 2, 55, '#f5c842');
    }
    this._betweenWaves = false;
    this._waveActive   = true;
    this._spawnQueue   = [];
    this._spawnTimer   = 0;

    const waveDef = this._levelDef.waves[this._waveIndex];
    if (waveDef.isBossWave) {
      this._buildBossQueue(waveDef);
    } else {
      let delay = 0;
      waveDef.groups.forEach(grp => {
        for (let i = 0; i < grp.count; i++) {
          this._spawnQueue.push({ ...grp, delay });
          delay += Math.floor(grp.interval * 1000);
        }
      });
    }
    this._waveAnnounce(this._waveIndex, this._levelDef.waves.length);
  }

  _buildBossQueue(waveDef) {
    let delay = 0;
    (waveDef.minions || []).forEach(grp => {
      for (let i = 0; i < grp.count; i++) {
        this._spawnQueue.push({ ...grp, delay });
        delay += 600;
      }
    });
    const boss = waveDef.boss;
    this._spawnQueue.push({
      type: '__boss__', hp: boss.hp, speed: boss.speed, reward: boss.reward,
      armor: 0.3, flying: false, leavesCloud: false,
      size: boss.size || 40, color: boss.color,
      bossName: boss.name, phases: boss.phases,
      delay: delay + 1200,
    });
  }

  _tickSpawning(dt) {
    if (!this._waveActive || this._spawnQueue.length === 0) return;
    this._spawnTimer += dt;
    while (this._spawnQueue.length && this._spawnQueue[0].delay <= this._spawnTimer) {
      this._spawnEnemy(this._spawnQueue.shift());
    }
  }

  _spawnEnemy(cfg) {
    const start = this._worldPath[0];
    const isBoss = cfg.type === '__boss__';
    const texKey = `enemy_${cfg.type}`;
    let sprite;
    if (!isBoss && this.textures.exists(texKey)) {
      sprite = this.add.image(start.x, start.y, texKey).setDepth(4);
      if (cfg.elite) sprite.setTint(0xff6666);
    } else {
      const sg = this.add.graphics().setDepth(4);
      sg.fillStyle(cfg.color || 0xffffff);
      sg.fillCircle(0, 0, (cfg.size || 14) * (isBoss ? 1.5 : 1));
      sg.x = start.x; sg.y = start.y;
      sprite = sg;
    }
    this._enemies.push({
      uid: this._uid++, type: cfg.type, sprite,
      x: start.x, y: start.y,
      hp: cfg.hp, maxHp: cfg.hp,
      speed: cfg.speed, armor: cfg.armor || 0,
      flying: cfg.flying || false, leavesCloud: cfg.leavesCloud || false,
      reward: cfg.reward || 0, size: cfg.size || 14, color: cfg.color || 0xffffff,
      isBoss, bossName: cfg.bossName, phases: cfg.phases || 1, currentPhase: 0,
      pathIdx: 0, statusEffects: [], dead: false, leaked: false,
    });
  }

  // ── Enemy tick ───────────────────────────────────────────
  _tickEnemies(dt) {
    for (const e of this._enemies) {
      if (e.dead || e.leaked) continue;
      this._tickFX(e, dt);
      if (e.dead) continue;

      let spd = e.speed;
      e.statusEffects.forEach(fx => {
        if (fx.type === 'slow') spd *= (1 - fx.magnitude);
        if (fx.type === 'stun') spd = 0;
      });

      if (e.pathIdx < this._worldPath.length - 1) {
        const tgt = this._worldPath[e.pathIdx + 1];
        const dx = tgt.x - e.x, dy = tgt.y - e.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const move = spd * (dt / 1000);
        if (dist <= move) { e.x = tgt.x; e.y = tgt.y; e.pathIdx++; }
        else { e.x += (dx / dist) * move; e.y += (dy / dist) * move; }
        if (e.sprite.setPosition) e.sprite.setPosition(e.x, e.y);
        else { e.sprite.x = e.x; e.sprite.y = e.y; }
      } else {
        this._leakEnemy(e);
        continue;
      }

      // Boss phase check
      if (e.isBoss && e.phases > 1) {
        const phase = Math.floor((1 - e.hp / e.maxHp) * e.phases);
        if (phase > e.currentPhase) {
          e.currentPhase = phase;
          e.speed *= 1.2;
          this._floatText('PHASE CHANGE!', e.x, e.y - 40, '#ff4444');
        }
      }
    }
    this._enemies = this._enemies.filter(e => !e.dead && !e.leaked);
  }

  _tickFX(e, dt) {
    const next = [];
    for (const fx of e.statusEffects) {
      if (fx.type === 'burn') {
        const dmg = fx.dps * (dt / 1000);
        e.hp -= dmg;
        if (e.hp <= 0) { this._killEnemy(e); return; }
      }
      fx.duration -= dt;
      if (fx.duration > 0) next.push(fx);
    }
    e.statusEffects = next;
  }

  _leakEnemy(e) {
    e.leaked = true;
    e.sprite?.destroy?.();
    this._lives = Math.max(0, this._lives - (e.isBoss ? 3 : 1));
    this._floatText(e.isBoss ? '-3 ♥' : '-1 ♥', 55, 28, '#e03c3c');
    if (e.leavesCloud) this._gasClouds.push({ x: e.x, y: e.y, radius: 55, duration: 4000, dps: 10 });
    if (this._lives <= 0 && !this._gameOver) { this._gameOver = true; this._doGameOver(); }
  }

  _killEnemy(e) {
    if (e.dead) return;
    e.dead = true;
    e.sprite?.destroy?.();
    this._gears += e.reward;
    this._gearsThisLevel += e.reward;
    this._floatText(`+${e.reward}⚙`, e.x, e.y - 18, '#f5c842');
    this._fxDeath(e);
    if (e.leavesCloud) this._gasClouds.push({ x: e.x, y: e.y, radius: 55, duration: 4000, dps: 10 });
  }

  // ── Tower tick ───────────────────────────────────────────
  _tickTowers(dt) {
    for (const tower of this._towers.values()) {
      tower.cooldown -= dt;
      if (tower.cooldown > 0) continue;
      const def   = TOWER_DEFS[tower.type];
      if (!def) continue;
      const tier  = tower.tier;
      const range = def.range[tier];
      const wp    = this._cellToWorld(tower.col, tower.row);
      const r2    = range * range;

      const candidates = this._enemies.filter(e =>
        !e.dead && !e.leaked && this._dist2(wp, e) <= r2);
      if (!candidates.length) continue;

      let target;
      switch (def.targeting) {
        case 'first':     target = candidates.reduce((a,b) => b.pathIdx > a.pathIdx ? b : a); break;
        case 'strongest': target = candidates.reduce((a,b) => b.hp > a.hp ? b : a); break;
        case 'closest':   target = candidates.reduce((a,b) => this._dist2(wp,b) < this._dist2(wp,a) ? b : a); break;
        default:          target = candidates[0];
      }

      tower.cooldown = 1000 / def.fireRate[tier];

      if (tower.type === 'flameVents') {
        candidates.forEach(e => {
          const ex = e.statusEffects.find(f => f.type === 'burn');
          if (ex) ex.duration = 600;
          else e.statusEffects.push({ type: 'burn', dps: def.damage[tier] * def.fireRate[tier], duration: 600 });
        });
        this._fxFlame(wp.x, wp.y);
        continue;
      }

      if (tower.type === 'teslaCoil') {
        this._doChain(wp, target, def.damage[tier], def.chain[tier], range);
        continue;
      }

      // Projectile
      const texMap = { steamCannon:'shell', aetherMortar:'shell', clockSniper:'beam', gearTurret:'bullet' };
      const texKey = texMap[tower.type] || 'bullet';
      const spdMap = { steamCannon:220, aetherMortar:180, clockSniper:500 };
      const spd    = spdMap[tower.type] || 300;
      const sprite = this.textures.exists(texKey)
        ? this.add.image(wp.x, wp.y, texKey).setDepth(5)
        : (() => { const g=this.add.graphics().setDepth(5); g.fillStyle(0xffdd88); g.fillCircle(0,0,5); g.x=wp.x; g.y=wp.y; return g; })();

      this._projectiles.push({
        sprite, x: wp.x, y: wp.y, target,
        speed: spd,
        damage:      def.damage[tier],
        splashRadius:def.splash ? def.splash[tier] : 0,
        armorPierce: def.armorPierce ? def.armorPierce[tier] : 0,
        dead: false,
      });
    }
  }

  _doChain(from, primary, dmg, maxChain, range) {
    const hit = new Set([primary.uid]);
    const targets = [primary];
    let src = primary;
    for (let i = 1; i < maxChain; i++) {
      const next = this._enemies.find(e =>
        !e.dead && !e.leaked && !hit.has(e.uid) &&
        this._dist2(src, e) <= (range * 0.55) ** 2);
      if (!next) break;
      hit.add(next.uid); targets.push(next); src = next;
    }
    targets.forEach((t, i) => this._applyDmg(t, dmg * Math.pow(0.65, i), 0, [{ type:'stun', duration:180 }]));
    const lg = this.add.graphics().setDepth(6);
    lg.lineStyle(2, 0xcc44ff, 0.9);
    lg.moveTo(from.x, from.y);
    targets.forEach(t => lg.lineTo(t.x, t.y));
    lg.strokePath();
    this.tweens.add({ targets: lg, alpha: 0, duration: 220, onComplete: () => lg.destroy() });
  }

  // ── Projectile tick ──────────────────────────────────────
  _tickProjectiles(dt) {
    const dead = [];
    for (const p of this._projectiles) {
      if (p.dead) { dead.push(p); continue; }
      if (p.target.dead || p.target.leaked) { p.dead = true; dead.push(p); continue; }
      const dx = p.target.x - p.x, dy = p.target.y - p.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      const move = p.speed * (dt / 1000);
      if (dist <= move + 4) {
        this._onProjHit(p);
        p.dead = true; dead.push(p);
      } else {
        p.x += (dx/dist)*move; p.y += (dy/dist)*move;
        if (p.sprite.setPosition) p.sprite.setPosition(p.x, p.y);
        else { p.sprite.x = p.x; p.sprite.y = p.y; }
        p.sprite.setRotation?.(Math.atan2(dy, dx));
      }
    }
    dead.forEach(p => p.sprite?.destroy?.());
    this._projectiles = this._projectiles.filter(p => !p.dead);
  }

  _onProjHit(p) {
    if (p.splashRadius > 0) {
      const r2 = p.splashRadius * p.splashRadius;
      this._enemies.forEach(e => {
        if (!e.dead && !e.leaked && this._dist2(p.target, e) <= r2)
          this._applyDmg(e, p.damage, p.armorPierce, []);
      });
      this._fxExplosion(p.target.x, p.target.y, p.splashRadius);
    } else {
      this._applyDmg(p.target, p.damage, p.armorPierce, []);
    }
  }

  _applyDmg(e, dmg, armorPierce, effects) {
    if (e.dead || e.leaked) return;
    e.hp -= dmg * (1 - e.armor * (1 - (armorPierce || 0)));
    effects?.forEach(fx => {
      if (!e.statusEffects.find(s => s.type === fx.type))
        e.statusEffects.push({ ...fx });
    });
    if (e.hp <= 0) this._killEnemy(e);
  }

  // ── Gas clouds ───────────────────────────────────────────
  _tickGasClouds(dt) {
    this._gasClouds.forEach(c => {
      c.duration -= dt;
      this._enemies.forEach(e => {
        if (e.dead || e.leaked || e.flying) return;
        const dx = e.x-c.x, dy = e.y-c.y;
        if (dx*dx+dy*dy <= c.radius*c.radius)
          this._applyDmg(e, c.dps*(dt/1000), 0, []);
      });
    });
    this._gasClouds = this._gasClouds.filter(c => c.duration > 0);
  }

  // ── Wave complete ─────────────────────────────────────────
  _checkWaveDone() {
    if (!this._waveActive) return;
    if (this._spawnQueue.length > 0 || this._enemies.length > 0) return;
    this._waveActive = false;
    const waveDef = this._levelDef.waves[this._waveIndex];
    const bonus = waveDef.bonusGears || 0;
    if (bonus) { this._gears += bonus; this._floatText(`Wave done! +${bonus}⚙`, PANEL_X/2, GH/2, '#f5c842'); }
    this._waveIndex++;
    if (this._waveIndex >= this._levelDef.waves.length) {
      this._doLevelComplete();
    } else {
      this._betweenWaves = true;
      this._countdownMs  = 4000;
      this._toast(`Wave ${this._waveIndex} complete! Next in 4s…`);
    }
  }

  _doLevelComplete() {
    if (this._won) return;
    this._won = true;
    this.time.delayedCall(800, () => this.scene.start('LevelCompleteScene', {
      levelNum: this._levelNum,
      livesRemaining: this._lives,
      startLives: this._levelDef.startLives,
      gearsEarned: this._gearsThisLevel,
    }));
  }

  _doGameOver() {
    this.time.delayedCall(400, () => this.scene.start('GameOverScene', {
      levelNum: this._levelNum,
      wavesCompleted: this._waveIndex,
      totalWaves: this._levelDef.waves.length,
      gearsEarned: this._gearsThisLevel,
    }));
  }

  // ── Map redrawn each frame (hover highlight + range ring) ──
  _redraw() {
    this._mapGfx.clear();
    const map = this._map;

    // Path fill
    this._mapGfx.fillStyle(0x6b5b3e, 1);
    for (const p of map.pathCells) {
      this._mapGfx.fillRect(
        GRID_X + p.col * CELL + 1, GRID_Y + p.row * CELL + 1, CELL - 2, CELL - 2
      );
    }

    // Hover cell
    if (this._hoverCol >= 0 && this._hoverRow >= 0) {
      const key = `${this._hoverCol},${this._hoverRow}`;
      const onPath = this._pathSet.has(key);
      const occupied = this._towers.has(key);
      this._mapGfx.lineStyle(2, onPath || occupied ? 0xe03c3c : 0x4caf50, 0.8);
      this._mapGfx.strokeRect(
        GRID_X + this._hoverCol * CELL + 1,
        GRID_Y + this._hoverRow * CELL + 1,
        CELL - 2, CELL - 2
      );
    }

    // Range ring for selected tower
    if (this._selectedTower) {
      const t = this._selectedTower;
      const def = TOWER_DEFS[t.type];
      if (def) {
        const range = def.range[t.tier] || def.range[0];
        const cx = GRID_X + t.col * CELL + CELL / 2;
        const cy = GRID_Y + t.row * CELL + CELL / 2;
        this._mapGfx.lineStyle(1, 0xffffff, 0.35);
        this._mapGfx.strokeCircle(cx, cy, range);
      }
    }
  }

  // ── Input ──────────────────────────────────────────────────
  _onClick(pointer) {
    if (this._paused || this._gameOver || this._won) return;
    const col = Math.floor((pointer.x - GRID_X) / CELL);
    const row = Math.floor((pointer.y - GRID_Y) / CELL);
    if (col >= 0 && col < GRID_COLS && row >= 0 && row < GRID_ROWS) {
      this._handleCellClick(col, row);
    } else {
      this._closeTowerMenu();
    }
  }

  _onMove(pointer) {
    const col = Math.floor((pointer.x - GRID_X) / CELL);
    const row = Math.floor((pointer.y - GRID_Y) / CELL);
    this._hoverCol = (col >= 0 && col < GRID_COLS) ? col : -1;
    this._hoverRow = (row >= 0 && row < GRID_ROWS) ? row : -1;
  }

  _handleCellClick(col, row) {
    const key = `${col},${row}`;
    if (this._towers.has(key)) {
      this._showTowerInfo(this._towers.get(key));
    } else if (!this._pathSet.has(key)) {
      if (this._selectedType) {
        this._placeTower(col, row, this._selectedType);
      } else {
        this._closeTowerMenu();
      }
    }
  }

  _placeTower(col, row, type) {
    const key = `${col},${row}`;
    if (this._towers.has(key) || this._pathSet.has(key)) return;
    const def = TOWER_DEFS[type];
    if (!def) return;
    const cost = def.cost[0];
    if (this._gears < cost) {
      this._toast(`Need ${cost}⚙ to build ${def.name}`);
      return;
    }
    this._gears -= cost;
    const cx = GRID_X + col * CELL + CELL / 2;
    const cy = GRID_Y + row * CELL + CELL / 2;
    const sprite = this.add.image(cx, cy, `tower_${type}_0`).setDepth(5);
    const tower = { type, col, row, tier: 0, sprite, cooldown: 0, totalInvested: cost };
    this._towers.set(key, tower);
    this._refreshHUD();
    this._toast(`${def.name} built!`);
  }

  _showTowerInfo(tower) {
    this._selectedTower = tower;
    this._closeTowerMenu(true); // pass true = don't clear selectedTower

    const def = TOWER_DEFS[tower.type];
    const tierIdx = tower.tier;
    const maxTier = def.cost.length - 1;
    const hasNext = tierIdx < maxTier;
    const sellVal = Math.floor(tower.totalInvested * 0.6);

    const px = PANEL_X + 10;
    let py = GH / 2 + 30;
    this._towerMenuObjs = [];

    const bg = this.add.rectangle(PANEL_X + PANEL_W / 2, py + 80, PANEL_W - 10, 200, 0x1a130a).setDepth(20);
    this._towerMenuObjs.push(bg);

    const title = this.add.text(px + 8, py, `${def.name} (Tier ${tierIdx + 1})`, {
      fontFamily: 'Georgia, serif', fontSize: '14px', color: '#f5c842'
    }).setDepth(21);
    this._towerMenuObjs.push(title);
    py += 22;

    const stats = `DMG: ${def.damage[tierIdx]}  RNG: ${def.range[tierIdx]}  RoF: ${def.fireRate[tierIdx]}`;
    this._towerMenuObjs.push(
      this.add.text(px + 8, py, stats, { fontFamily: 'Georgia, serif', fontSize: '11px', color: '#ccbbaa' }).setDepth(21)
    );
    py += 20;

    if (hasNext) {
      const upgCost = def.cost[tierIdx + 1];
      const canUpg = this._gears >= upgCost;
      const upgColor = canUpg ? 0x4a7a2e : 0x3a3020;
      const upgBtn = this.add.rectangle(px + 70, py + 14, 130, 26, upgColor).setDepth(21).setInteractive({ useHandCursor: true });
      const upgTxt = this.add.text(px + 70, py + 14, `Upgrade (${upgCost}⚙)`, {
        fontFamily: 'Georgia, serif', fontSize: '12px', color: canUpg ? '#ffffff' : '#665540'
      }).setOrigin(0.5).setDepth(22);
      if (canUpg) {
        upgBtn.on('pointerdown', () => this._upgradeTower(tower));
        upgBtn.on('pointerover', () => upgBtn.setFillStyle(0x5a9a3e));
        upgBtn.on('pointerout', () => upgBtn.setFillStyle(0x4a7a2e));
      }
      this._towerMenuObjs.push(upgBtn, upgTxt);
      py += 34;
    } else {
      this._towerMenuObjs.push(
        this.add.text(px + 8, py, 'MAX TIER', { fontFamily: 'Georgia, serif', fontSize: '12px', color: '#f5c842' }).setDepth(21)
      );
      py += 22;
    }

    const sellBtn = this.add.rectangle(px + 70, py + 14, 130, 26, 0x7a2020).setDepth(21).setInteractive({ useHandCursor: true });
    const sellTxt = this.add.text(px + 70, py + 14, `Sell (+${sellVal}⚙)`, {
      fontFamily: 'Georgia, serif', fontSize: '12px', color: '#ffffff'
    }).setOrigin(0.5).setDepth(22);
    sellBtn.on('pointerdown', () => this._sellTower(tower));
    sellBtn.on('pointerover', () => sellBtn.setFillStyle(0x9a3030));
    sellBtn.on('pointerout', () => sellBtn.setFillStyle(0x7a2020));
    this._towerMenuObjs.push(sellBtn, sellTxt);
  }

  _closeTowerMenu(keepSelected) {
    if (!keepSelected) this._selectedTower = null;
    if (this._towerMenuObjs) {
      for (const obj of this._towerMenuObjs) obj.destroy();
      this._towerMenuObjs = [];
    }
  }

  _upgradeTower(tower) {
    const def = TOWER_DEFS[tower.type];
    const nextTierIdx = tower.tier + 1;
    if (nextTierIdx >= def.cost.length) return;
    const cost = def.cost[nextTierIdx];
    if (this._gears < cost) { this._toast(`Need ${cost}⚙`); return; }
    this._gears -= cost;
    tower.totalInvested += cost;
    tower.tier = nextTierIdx;
    tower.sprite.setTexture(`tower_${tower.type}_${tower.tier}`);
    this._closeTowerMenu();
    this._showTowerInfo(tower);
    this._refreshHUD();
    this._toast(`Upgraded to Tier ${tower.tier + 1}!`);
  }

  _sellTower(tower) {
    const sellVal = Math.floor(tower.totalInvested * 0.6);
    this._gears += sellVal;
    const key = `${tower.col},${tower.row}`;
    this._towers.delete(key);
    tower.sprite.destroy();
    this._closeTowerMenu();
    this._refreshHUD();
    this._toast(`Sold for ${sellVal}⚙`);
  }

  // ── Pause ──────────────────────────────────────────────────
  _togglePause() {
    if (this._gameOver || this._won) return;
    this._paused = !this._paused;
    if (this._paused) this._showPauseMenu();
    else this._hidePauseMenu();
  }

  _showPauseMenu() {
    this._pauseObjs = [];
    const cx = GW / 2, cy = GH / 2;
    const overlay = this.add.rectangle(cx, cy, GW, GH, 0x000000, 0.6).setDepth(30);
    const panel = this.add.rectangle(cx, cy, 360, 280, COLORS.panelBg).setDepth(31);
    const border = this.add.rectangle(cx, cy, 364, 284, COLORS.panelBorder).setDepth(30);
    const title = this.add.text(cx, cy - 100, 'PAUSED', {
      fontFamily: 'Georgia, serif', fontSize: '32px', color: '#f5c842'
    }).setOrigin(0.5).setDepth(32);
    this._pauseObjs.push(overlay, panel, border, title);

    const scene = this;
    const makeBtn = (label, y, color, cb) => {
      const btn = this.add.rectangle(cx, y, 220, 40, color).setDepth(32).setInteractive({ useHandCursor: true });
      const txt = this.add.text(cx, y, label, { fontFamily: 'Georgia, serif', fontSize: '16px', color: '#ffffff' }).setOrigin(0.5).setDepth(33);
      btn.on('pointerdown', cb);
      btn.on('pointerover', () => btn.setFillStyle(color, 0.7));
      btn.on('pointerout', () => btn.setFillStyle(color, 1));
      scene._pauseObjs.push(btn, txt);
    };

    makeBtn('Resume', cy - 30, COLORS.panelBorder, () => this._togglePause());
    makeBtn('Restart Level', cy + 20, COLORS.panelBorder, () => {
      this._hidePauseMenu();
      this.scene.start('GameScene', { levelNum: this._levelNum });
    });
    makeBtn('Main Menu', cy + 70, 0x7a2020, () => this.scene.start('MenuScene'));
  }

  _hidePauseMenu() {
    if (this._pauseObjs) {
      for (const obj of this._pauseObjs) obj.destroy();
      this._pauseObjs = [];
    }
  }

  // ── Speed control ──────────────────────────────────────────
  _setSpeed(s) {
    this._gameSpeed = s;
    // Update speed button highlights
    if (this._speedBtns) {
      for (const [speed, btn] of Object.entries(this._speedBtns)) {
        btn.setFillStyle(Number(speed) === s ? COLORS.gold : COLORS.panelBorder);
      }
    }
  }

  // ── Cinematic helpers ──────────────────────────────────────
  _bossIntro(boss) {
    const cx = GW / 2, cy = GH / 2;
    const overlay = this.add.rectangle(cx, cy, GW, GH, 0x000000, 0.0).setDepth(40);
    const nameTxt = this.add.text(cx, cy - 30, boss.name || 'BOSS INCOMING', {
      fontFamily: 'Georgia, serif', fontSize: '36px', color: '#e03c3c',
      stroke: '#4a0f0f', strokeThickness: 4
    }).setOrigin(0.5).setDepth(41).setAlpha(0);
    const subTxt = this.add.text(cx, cy + 20, 'PREPARE DEFENSES', {
      fontFamily: 'Georgia, serif', fontSize: '20px', color: '#f5c842'
    }).setOrigin(0.5).setDepth(41).setAlpha(0);

    this.tweens.add({ targets: overlay, fillAlpha: 0.7, duration: 400 });
    this.tweens.add({ targets: [nameTxt, subTxt], alpha: 1, duration: 400, delay: 200 });
    this.time.delayedCall(2200, () => {
      this.tweens.add({ targets: [overlay, nameTxt, subTxt], alpha: 0, duration: 600,
        onComplete: () => { overlay.destroy(); nameTxt.destroy(); subTxt.destroy(); }
      });
    });
  }

  _waveAnnounce(waveIdx, total) {
    const txt = this.add.text(GW / 2, 90, `Wave ${waveIdx + 1} / ${total}`, {
      fontFamily: 'Georgia, serif', fontSize: '22px', color: '#ffffff',
      stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(15).setAlpha(0);
    this.tweens.add({
      targets: txt, alpha: 1, duration: 300, yoyo: true, hold: 1200,
      onComplete: () => txt.destroy()
    });
  }

  // ── Visual effects ─────────────────────────────────────────
  _fxExplosion(x, y, radius) {
    const r = Math.min(radius, 80);
    const gfx = this.add.graphics().setDepth(14);
    gfx.fillStyle(0xff8800, 0.8);
    gfx.fillCircle(x, y, r * 0.5);
    gfx.fillStyle(0xffdd00, 0.6);
    gfx.fillCircle(x, y, r * 0.3);
    this.tweens.add({
      targets: gfx, alpha: 0, scaleX: 1.8, scaleY: 1.8,
      duration: 350, ease: 'Quad.easeOut',
      onComplete: () => gfx.destroy()
    });
  }

  _fxDeath(enemy) {
    const parts = 6;
    for (let i = 0; i < parts; i++) {
      const angle = (i / parts) * Math.PI * 2;
      const dist = 18 + Math.random() * 14;
      const px = enemy.x + Math.cos(angle) * dist * 0.3;
      const py = enemy.y + Math.sin(angle) * dist * 0.3;
      const p = this.add.circle(px, py, 3, enemy.color || 0x888888).setDepth(13);
      this.tweens.add({
        targets: p,
        x: enemy.x + Math.cos(angle) * dist,
        y: enemy.y + Math.sin(angle) * dist,
        alpha: 0, duration: 400 + Math.random() * 200,
        onComplete: () => p.destroy()
      });
    }
    // Small gear drop icon
    const g = this.add.image(enemy.x, enemy.y, 'icon_gear').setScale(0.4).setDepth(14);
    this.tweens.add({
      targets: g, y: enemy.y - 28, alpha: 0, duration: 600,
      onComplete: () => g.destroy()
    });
  }

  _fxFlame(x, y) {
    const colors = [0xff4400, 0xff8800, 0xffcc00];
    for (let i = 0; i < 3; i++) {
      const p = this.add.circle(
        x + (Math.random() - 0.5) * 16,
        y + (Math.random() - 0.5) * 16,
        4 + Math.random() * 6,
        colors[Math.floor(Math.random() * colors.length)]
      ).setDepth(12).setAlpha(0.85);
      this.tweens.add({
        targets: p, y: p.y - 20 - Math.random() * 15,
        alpha: 0, duration: 300 + Math.random() * 200,
        onComplete: () => p.destroy()
      });
    }
  }

  // ── Text helpers ───────────────────────────────────────────
  _floatText(msg, x, y, color) {
    const txt = this.add.text(x, y, msg, {
      fontFamily: 'Georgia, serif', fontSize: '15px', color: color || '#ffffff',
      stroke: '#000000', strokeThickness: 2
    }).setOrigin(0.5).setDepth(20);
    this.tweens.add({
      targets: txt, y: y - 40, alpha: 0, duration: 900,
      onComplete: () => txt.destroy()
    });
  }

  _toast(msg) {
    if (this._toastTxt) this._toastTxt.destroy();
    this._toastTxt = this.add.text(PANEL_X + PANEL_W / 2, GH - 30, msg, {
      fontFamily: 'Georgia, serif', fontSize: '13px', color: '#ffe48a',
      stroke: '#000000', strokeThickness: 2, align: 'center',
      wordWrap: { width: PANEL_W - 20 }
    }).setOrigin(0.5).setDepth(20);
    this.time.delayedCall(2500, () => {
      if (this._toastTxt) { this._toastTxt.destroy(); this._toastTxt = null; }
    });
  }

  // ── Utilities ──────────────────────────────────────────────
  _cellToWorld(col, row) {
    return {
      x: GRID_X + col * CELL + CELL / 2,
      y: GRID_Y + row * CELL + CELL / 2,
    };
  }

  // Accepts either _dist2(objA, objB) or _dist2(ax, ay, bx, by)
  _dist2(ax, ay, bx, by) {
    if (typeof ax === 'object') {
      const dx = ax.x - ay.x, dy = ax.y - ay.y;
      return dx * dx + dy * dy;
    }
    const dx = ax - bx, dy = ay - by;
    return dx * dx + dy * dy;
  }
}
