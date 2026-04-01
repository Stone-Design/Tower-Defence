// ============================================================
//  LevelSelectScene — Scrollable 500-level world map grid
// ============================================================
class LevelSelectScene extends Phaser.Scene {
  constructor() { super('LevelSelectScene'); }

  create() {
    this._save = SaveSystem.load();

    const LEVELS = 500;
    const COLS   = 10;
    const CARD_W = 90;
    const CARD_H = 72;
    const GAP_X  = 14;
    const GAP_Y  = 10;
    const ROWS   = Math.ceil(LEVELS / COLS);

    const totalH = ROWS * (CARD_H + GAP_Y) + 100;
    const gridX  = (GW - COLS * (CARD_W + GAP_X) + GAP_X) / 2;

    // ── Static background ───────────────────────────────────
    this.add.rectangle(0, 0, GW, GH, COLORS.bgDark).setOrigin(0);
    this._drawBgPattern();

    // ── Header ──────────────────────────────────────────────
    this._drawHeader();

    // ── Scrollable container ────────────────────────────────
    this._container = this.add.container(0, 100);
    this._totalScrollH = totalH;
    this._scrollY = 0;
    this._maxScroll = Math.max(0, totalH - (GH - 120));

    // Draw all level cards into the container
    this._buildLevelGrid(LEVELS, COLS, CARD_W, CARD_H, GAP_X, GAP_Y, gridX);

    // ── Scroll input ────────────────────────────────────────
    this.input.on('wheel', (pointer, gameObjects, deltaX, deltaY) => {
      this._scrollY = Phaser.Math.Clamp(this._scrollY + deltaY * 0.5, 0, this._maxScroll);
    });

    // Touch drag
    this._dragStart = null;
    this.input.on('pointerdown', p => { if (p.y > 100) this._dragStart = p.y; });
    this.input.on('pointermove', p => {
      if (this._dragStart !== null && p.isDown) {
        this._scrollY = Phaser.Math.Clamp(this._scrollY - (p.y - this._dragStart) * 0.8, 0, this._maxScroll);
        this._dragStart = p.y;
      }
    });
    this.input.on('pointerup', () => { this._dragStart = null; });

    // ── Selected level preview card ─────────────────────────
    this._selectedLevel = null;
    this._previewCard   = null;

    // ── Back button ─────────────────────────────────────────
    this._makeBackButton();

    // Scroll to current highest unlocked level
    const targetRow = Math.floor((this._save.highestLevel - 1) / COLS);
    this._scrollY = Phaser.Math.Clamp(targetRow * (CARD_H + GAP_Y) - GH / 2, 0, this._maxScroll);
  }

  update() {
    // Smooth scroll
    this._container.y = 100 - this._scrollY;
  }

  // ── Level grid ──────────────────────────────────────────
  _buildLevelGrid(total, cols, cardW, cardH, gapX, gapY, startX) {
    for (let i = 1; i <= total; i++) {
      const col = (i - 1) % cols;
      const row = Math.floor((i - 1) / cols);
      const x   = startX + col * (cardW + gapX);
      const y   = row * (cardH + gapY) + 10;

      const levelData  = this._save.levelData[i] || null;
      const unlocked   = i <= this._save.highestLevel;
      const completed  = !!levelData;
      const isBoss     = (i % 10 === 0);
      const stars      = completed ? levelData.stars : 0;

      this._drawLevelCard(x, y, cardW, cardH, i, unlocked, completed, isBoss, stars);
    }
  }

  _drawLevelCard(x, y, w, h, levelNum, unlocked, completed, isBoss, stars) {
    // Background
    let bgColor = 0x1e1208;
    let borderColor = 0x3a2a18;
    if (!unlocked)  { bgColor = 0x0e0a06; borderColor = 0x222222; }
    else if (isBoss){ bgColor = 0x2a0808; borderColor = 0xcc2222; }
    else if (completed) { bgColor = 0x0e1e10; borderColor = 0x336633; }

    const card = this.add.graphics();
    card.fillStyle(bgColor); card.fillRoundedRect(x, y, w, h, 6);
    card.lineStyle(2, borderColor); card.strokeRoundedRect(x, y, w, h, 6);
    this._container.add(card);

    // Level number
    const numColor = !unlocked ? '#444444' : isBoss ? '#ff6666' : completed ? '#aaddaa' : '#f5c842';
    const numTxt = this.add.text(x + w/2, y + 14, String(levelNum), {
      fontFamily: 'Courier New', fontSize: '14px', fontStyle: 'bold', color: numColor,
    }).setOrigin(0.5);
    this._container.add(numTxt);

    // Lock icon
    if (!unlocked) {
      const lockTxt = this.add.text(x + w/2, y + h/2 + 4, '🔒', { fontSize: '20px' }).setOrigin(0.5);
      this._container.add(lockTxt);
      return;
    }

    // Boss icon
    if (isBoss) {
      const bossTxt = this.add.text(x + w/2, y + 28, '☠', {
        fontSize: '22px', color: '#ff4444',
      }).setOrigin(0.5);
      this._container.add(bossTxt);
    }

    // Stars
    if (completed) {
      for (let s = 0; s < 3; s++) {
        const sx = x + 10 + s * 22;
        const sy = y + h - 18;
        const starTxt = this.add.text(sx, sy, '★', {
          fontSize: '14px', color: s < stars ? '#f5c842' : '#444444',
        });
        this._container.add(starTxt);
      }
    } else if (!isBoss) {
      const readyTxt = this.add.text(x + w/2, y + 34, '►', {
        fontSize: '18px', color: '#f5c842',
      }).setOrigin(0.5);
      this._container.add(readyTxt);
    }

    // Interactive zone
    const zone = this.add.zone(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: true });
    this._container.add(zone);

    zone.on('pointerup', () => this._showLevelPreview(levelNum));
    zone.on('pointerover', () => { card.clear(); card.fillStyle(Phaser.Display.Color.ValueToColor(bgColor).brighten(15).color); card.fillRoundedRect(x, y, w, h, 6); card.lineStyle(2, COLORS.gold); card.strokeRoundedRect(x, y, w, h, 6); });
    zone.on('pointerout',  () => { card.clear(); card.fillStyle(bgColor); card.fillRoundedRect(x, y, w, h, 6); card.lineStyle(2, borderColor); card.strokeRoundedRect(x, y, w, h, 6); });
  }

  // ── Level preview popup ─────────────────────────────────
  _showLevelPreview(levelNum) {
    // Dismiss existing
    if (this._previewCard) this._previewCard.destroy();

    const cx = GW / 2, cy = GH / 2;
    const pw = 380, ph = 300;
    const px = cx - pw / 2, py = cy - ph / 2;

    const levelDef  = generateLevel(levelNum);
    const diff       = getLevelDifficulty(levelNum);
    const levelData  = this._save.levelData[levelNum] || null;
    const stars      = levelData ? levelData.stars : 0;

    // Overlay
    const overlay = this.add.rectangle(0, 0, GW, GH, 0x000000, 0.6).setOrigin(0).setDepth(20);
    const panel   = this.add.graphics().setDepth(21);
    panel.fillStyle(COLORS.panelBg); panel.fillRoundedRect(px, py, pw, ph, 12);
    panel.lineStyle(2, levelDef.isBoss ? 0xcc2222 : COLORS.panelBorder);
    panel.strokeRoundedRect(px, py, pw, ph, 12);

    this._previewCard = this.add.container(0, 0, [overlay, panel]).setDepth(20);

    // Title
    const title = this.add.text(cx, py + 28, levelDef.name, {
      fontFamily: 'Courier New', fontSize: '20px', fontStyle: 'bold',
      color: levelDef.isBoss ? '#ff6666' : '#f5c842',
    }).setOrigin(0.5).setDepth(22);
    this._previewCard.add(title);

    // Level number
    const lvlTxt = this.add.text(cx, py + 56, `Level ${levelNum}`, {
      fontFamily: 'Courier New', fontSize: '14px', color: '#b8864e',
    }).setOrigin(0.5).setDepth(22);
    this._previewCard.add(lvlTxt);

    // Difficulty
    const diffTxt = this.add.text(cx, py + 78, diff.label, {
      fontFamily: 'Courier New', fontSize: '14px', fontStyle: 'bold',
      color: '#' + diff.color.toString(16).padStart(6, '0'),
    }).setOrigin(0.5).setDepth(22);
    this._previewCard.add(diffTxt);

    // Stars display
    for (let s = 0; s < 3; s++) {
      const stxt = this.add.text(cx - 26 + s * 26, py + 104, '★', {
        fontSize: '22px', color: s < stars ? '#f5c842' : '#444444',
      }).setOrigin(0.5).setDepth(22);
      this._previewCard.add(stxt);
    }

    // Waves info
    const waveInfo = levelDef.isBoss
      ? `Boss Encounter  •  ${levelDef.waves[0]?.boss?.name || 'Unknown Boss'}`
      : `${levelDef.waves.length} waves  •  Lives: ${levelDef.startLives}  •  Gears: ${levelDef.startGears}`;
    const infTxt = this.add.text(cx, py + 148, waveInfo, {
      fontFamily: 'Courier New', fontSize: '12px', color: '#888888',
      wordWrap: { width: pw - 40 },
    }).setOrigin(0.5).setDepth(22);
    this._previewCard.add(infTxt);

    // Play button
    const playBtn = this.add.rectangle(cx, py + 210, 160, 46, 0x5c2a08)
      .setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(22);
    const playBg  = this.add.graphics().setDepth(22);
    playBg.lineStyle(2, COLORS.gold); playBg.strokeRoundedRect(cx - 80, py + 187, 160, 46, 8);
    const playTxt = this.add.text(cx, py + 210, '▶  PLAY LEVEL', {
      fontFamily: 'Courier New', fontSize: '16px', fontStyle: 'bold', color: '#f5c842',
    }).setOrigin(0.5).setDepth(22);

    playBtn.on('pointerup', () => {
      this._previewCard.destroy();
      this.scene.start('PreLevelScene', { levelNum });
    });
    playBtn.on('pointerover', () => playBtn.setFillColor(0x8B4513));
    playBtn.on('pointerout',  () => playBtn.setFillColor(0x5c2a08));
    this._previewCard.add([playBtn, playBg, playTxt]);

    // Skip token button (if available)
    if (SaveSystem.canUseSkipToken(this._save) && levelNum <= this._save.highestLevel) {
      const skipBtn = this.add.text(cx, py + 264, `⏭ Skip (${this._save.owned.skipTokens} tokens)`, {
        fontFamily: 'Courier New', fontSize: '12px', color: '#7ecfff',
        backgroundColor: '#1e1208aa', padding: { x: 8, y: 4 },
      }).setOrigin(0.5).setDepth(22).setInteractive({ useHandCursor: true });
      skipBtn.on('pointerup', () => {
        SaveSystem.useSkipToken(this._save, levelNum);
        this._previewCard.destroy();
        this.scene.restart();
      });
      this._previewCard.add(skipBtn);
    }

    // Close on overlay click
    overlay.setInteractive();
    overlay.on('pointerup', () => this._previewCard.destroy());
  }

  // ── Header & back button ────────────────────────────────
  _drawHeader() {
    const g = this.add.graphics();
    g.fillStyle(COLORS.panelBg, 0.95); g.fillRect(0, 0, GW, 96);
    g.lineStyle(2, COLORS.panelBorder); g.lineBetween(0, 96, GW, 96);

    this.add.text(GW/2, 30, 'SELECT LEVEL', {
      fontFamily: 'Courier New', fontSize: '28px', fontStyle: 'bold',
      color: '#f5c842', stroke: '#1a0f08', strokeThickness: 4,
    }).setOrigin(0.5);

    const highest = this._save.highestLevel;
    this.add.text(GW/2, 62, `Progress: ${highest}/500  •  Stars: ${this._totalStars()}`, {
      fontFamily: 'Courier New', fontSize: '14px', color: '#b8864e',
    }).setOrigin(0.5);
  }

  _makeBackButton() {
    const btn = this.add.text(28, 52, '◀ BACK', {
      fontFamily: 'Courier New', fontSize: '14px', color: '#f5c842',
      backgroundColor: '#1e1208cc', padding: { x: 10, y: 6 },
    }).setOrigin(0, 0.5).setInteractive({ useHandCursor: true }).setDepth(10);
    btn.on('pointerup',   () => this.scene.start('MenuScene'));
    btn.on('pointerover', () => btn.setStyle({ color: '#ffffff' }));
    btn.on('pointerout',  () => btn.setStyle({ color: '#f5c842' }));
  }

  _totalStars() {
    return Object.values(this._save.levelData).reduce((s, d) => s + (d.stars || 0), 0);
  }

  _drawBgPattern() {
    const g = this.add.graphics();
    g.lineStyle(1, 0x2a1a0a, 0.3);
    for (let x = 0; x < GW; x += 40) g.lineBetween(x, 0, x, GH);
    for (let y = 0; y < GH; y += 40) g.lineBetween(0, y, GW, y);
  }
}
