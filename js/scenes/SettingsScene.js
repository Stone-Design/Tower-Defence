// ============================================================
//  SteamForge Defense — SettingsScene
//  Can run as full-screen overlay (launched from GameScene pause)
//  or as a standalone scene (started from MainMenu).
// ============================================================
class SettingsScene extends Phaser.Scene {
  constructor() { super('SettingsScene'); }

  // ── init ─────────────────────────────────────────────────
  init(data) {
    this._isOverlay = (data && data.overlay) ? true : false;
  }

  // ── create ───────────────────────────────────────────────
  create() {
    this._confirmPanel = null;   // reset progress confirmation sub-panel

    // ── Semi-transparent overlay ─────────────────────────────
    const overlay = this.add.rectangle(0, 0, GW, GH, 0x000000, 0.7).setOrigin(0).setInteractive();

    // Clicking outside panel closes settings (only in overlay mode)
    if (this._isOverlay) {
      overlay.on('pointerup', () => this._close());
    }

    // ── Panel ─────────────────────────────────────────────────
    const PW = 480, PH = 420;
    const PX = GW / 2 - PW / 2;
    const PY = GH / 2 - PH / 2;

    const panelG = this.add.graphics();
    // Drop shadow
    panelG.fillStyle(0x000000, 0.5);
    panelG.fillRoundedRect(PX + 6, PY + 6, PW, PH, 14);
    // Body
    panelG.fillStyle(COLORS.panelBg, 1);
    panelG.fillRoundedRect(PX, PY, PW, PH, 14);
    // Border
    panelG.lineStyle(2, COLORS.panelBorder, 1);
    panelG.strokeRoundedRect(PX, PY, PW, PH, 14);
    // Top accent
    panelG.fillStyle(COLORS.panelBorder, 0.2);
    panelG.fillRoundedRect(PX, PY, PW, 10, { tl: 14, tr: 14, bl: 0, br: 0 });

    // Corner rivets
    [[PX + 12, PY + 12], [PX + PW - 12, PY + 12],
     [PX + 12, PY + PH - 12], [PX + PW - 12, PY + PH - 12]].forEach(([rx, ry]) => {
      panelG.fillStyle(COLORS.panelBorder, 0.8);
      panelG.fillCircle(rx, ry, 4);
    });

    // ── Title ─────────────────────────────────────────────────
    this.add.text(GW / 2, PY + 28, '⚙ SETTINGS', {
      fontFamily: 'Courier New', fontSize: '22px', fontStyle: 'bold',
      color: '#f5c842', stroke: '#1a0f08', strokeThickness: 4,
    }).setOrigin(0.5);

    // Divider
    this._drawDivider(GW / 2, PY + 50, 180);

    // ── Close (X) button ─────────────────────────────────────
    const closeBtn = this.add.text(PX + PW - 16, PY + 14, '✕', {
      fontFamily: 'Courier New', fontSize: '18px', color: '#b8864e',
    }).setOrigin(1, 0).setInteractive({ useHandCursor: true });
    closeBtn.on('pointerover',  () => closeBtn.setStyle({ color: '#f5c842' }));
    closeBtn.on('pointerout',   () => closeBtn.setStyle({ color: '#b8864e' }));
    closeBtn.on('pointerup',    () => this._close());

    // ── Load current settings ─────────────────────────────────
    const save = SaveSystem.load();
    this._settings = { ...save.settings };

    // ── Controls layout ───────────────────────────────────────
    // Two-column layout inside the panel
    const ROW_H = 46;
    const COL1_X = PX + 24;        // label left edge
    const COL2_X = PX + PW - 24;   // control right edge
    const FIRST_ROW_Y = PY + 68;

    const rows = [
      { key: 'musicVol',  label: 'Music Volume',   type: 'slider' },
      { key: 'sfxVol',    label: 'SFX Volume',      type: 'slider' },
      { key: 'musicOn',   label: 'Music',            type: 'toggle' },
      { key: 'sfxOn',     label: 'SFX',              type: 'toggle' },
      { key: 'notifs',    label: 'Notifications',    type: 'toggle' },
      { key: 'language',  label: 'Language',         type: 'label',  value: 'English' },
    ];

    rows.forEach((row, i) => {
      const ry = FIRST_ROW_Y + i * ROW_H;

      // Row separator (except first)
      if (i > 0) {
        const sepG = this.add.graphics();
        sepG.lineStyle(1, COLORS.panelBorder, 0.2);
        sepG.lineBetween(PX + 16, ry - ROW_H / 2, PX + PW - 16, ry - ROW_H / 2);
      }

      // Label
      this.add.text(COL1_X, ry, row.label, {
        fontFamily: 'Courier New', fontSize: '14px', color: '#b8864e',
      }).setOrigin(0, 0.5);

      if (row.type === 'slider') {
        this._drawSlider(COL2_X - 140, ry, 140, row.key);
      } else if (row.type === 'toggle') {
        this._drawToggle(COL2_X, ry, row.key);
      } else if (row.type === 'label') {
        this.add.text(COL2_X, ry, row.value, {
          fontFamily: 'Courier New', fontSize: '13px', color: '#7a5c3c',
        }).setOrigin(1, 0.5);
      }
    });

    // ── Reset Progress button ─────────────────────────────────
    const resetY = PY + PH - 76;
    const resetBtn = this._makeRedButton(PX + 24 + 80, resetY, 160, 32, 'RESET PROGRESS', () => {
      this._showResetConfirm(PX, PY, PW, PH);
    });

    // ── DONE button ───────────────────────────────────────────
    const doneBtn = this._makeGoldButton(GW / 2, PY + PH - 24, 140, 36, 'DONE', () => {
      this._close();
    });
  }

  // ── Slider ───────────────────────────────────────────────
  _drawSlider(x, y, w, key) {
    const H = 6, KNOB_R = 9;
    const val = this._settings[key] !== undefined ? this._settings[key] : 0.5;

    const trackG = this.add.graphics();
    const knobG  = this.add.graphics();

    let currentVal = val;

    const redraw = (v) => {
      currentVal = Phaser.Math.Clamp(v, 0, 1);

      trackG.clear();
      // Track background
      trackG.fillStyle(0x2c1a0e, 1);
      trackG.fillRoundedRect(x, y - H / 2, w, H, H / 2);
      // Fill
      trackG.fillStyle(COLORS.panelBorder, 1);
      trackG.fillRoundedRect(x, y - H / 2, w * currentVal, H, H / 2);

      knobG.clear();
      knobG.fillStyle(COLORS.gold, 1);
      knobG.fillCircle(x + w * currentVal, y, KNOB_R);
      knobG.lineStyle(2, 0x3d2010);
      knobG.strokeCircle(x + w * currentVal, y, KNOB_R);
    };

    redraw(val);

    // Percentage text (right of slider)
    const pctTxt = this.add.text(x + w + 34, y, `${Math.round(val * 100)}%`, {
      fontFamily: 'Courier New', fontSize: '12px', color: '#b8864e',
    }).setOrigin(0.5);

    // Hit zone for clicking/dragging
    const hitZone = this.add.rectangle(x + w / 2, y, w + KNOB_R * 2, KNOB_R * 3, 0x000000, 0)
      .setOrigin(0.5).setInteractive({ useHandCursor: true, draggable: true });

    const updateFromPointer = (px) => {
      const newVal = Phaser.Math.Clamp((px - x) / w, 0, 1);
      redraw(newVal);
      pctTxt.setText(`${Math.round(newVal * 100)}%`);
      this._saveSetting(key, newVal);
    };

    hitZone.on('pointerdown', (ptr) => updateFromPointer(ptr.x));
    hitZone.on('pointermove', (ptr) => {
      if (ptr.isDown) updateFromPointer(ptr.x);
    });
    hitZone.on('drag', (ptr) => updateFromPointer(ptr.x));
  }

  // ── Toggle ───────────────────────────────────────────────
  _drawToggle(rightX, y, key) {
    const W = 56, H = 26;
    const x = rightX - W;
    let val = this._settings[key] !== undefined ? !!this._settings[key] : true;

    const bg  = this.add.graphics();
    const knob = this.add.graphics();
    const lbl  = this.add.text(x - 10, y, val ? 'ON' : 'OFF', {
      fontFamily: 'Courier New', fontSize: '12px',
      color: val ? '#4caf50' : '#888888',
    }).setOrigin(1, 0.5);

    const redraw = (v) => {
      bg.clear();
      bg.fillStyle(v ? COLORS.green : 0x444444, 1);
      bg.fillRoundedRect(x, y - H / 2, W, H, H / 2);
      bg.lineStyle(1, v ? COLORS.green : 0x666666);
      bg.strokeRoundedRect(x, y - H / 2, W, H, H / 2);

      knob.clear();
      knob.fillStyle(0xffffff, 1);
      const kx = v ? x + W - H / 2 - 1 : x + H / 2 + 1;
      knob.fillCircle(kx, y, H / 2 - 3);

      lbl.setText(v ? 'ON' : 'OFF').setStyle({ color: v ? '#4caf50' : '#888888' });
    };

    redraw(val);

    const hitZone = this.add.rectangle(x + W / 2, y, W, H, 0x000000, 0)
      .setOrigin(0.5).setInteractive({ useHandCursor: true });

    hitZone.on('pointerup', () => {
      val = !val;
      redraw(val);
      this._saveSetting(key, val);
    });
    hitZone.on('pointerover', () => bg.setAlpha(0.85));
    hitZone.on('pointerout',  () => bg.setAlpha(1));
  }

  // ── Reset confirm sub-panel ───────────────────────────────
  _showResetConfirm(PX, PY, PW, PH) {
    if (this._confirmPanel) return;

    const cW = 320, cH = 160;
    const cX = GW / 2 - cW / 2;
    const cY = GH / 2 - cH / 2;

    const group = [];

    const block = this.add.rectangle(0, 0, GW, GH, 0x000000, 0.5)
      .setOrigin(0).setInteractive().setDepth(50);
    group.push(block);

    const bg = this.add.graphics().setDepth(51);
    bg.fillStyle(COLORS.panelBg, 1);
    bg.fillRoundedRect(cX, cY, cW, cH, 10);
    bg.lineStyle(2, COLORS.red, 1);
    bg.strokeRoundedRect(cX, cY, cW, cH, 10);
    group.push(bg);

    const title = this.add.text(GW / 2, cY + 28, 'RESET PROGRESS', {
      fontFamily: 'Courier New', fontSize: '16px', fontStyle: 'bold',
      color: '#e03c3c',
    }).setOrigin(0.5).setDepth(52);
    group.push(title);

    const msg = this.add.text(GW / 2, cY + 62, 'Are you sure?\nAll progress and crystals will be lost!', {
      fontFamily: 'Courier New', fontSize: '13px', color: '#b8864e',
      align: 'center',
    }).setOrigin(0.5).setDepth(52);
    group.push(msg);

    // Confirm button
    const confirmObjs = this._makeStandaloneButton(GW / 2 - 74, cY + 110, 120, 30, 'CONFIRM', 0x4a1010, '#e03c3c', 52, () => {
      SaveSystem.reset();
      this._dismissConfirm();
      this._close();
      this.scene.start('MenuScene');
    });
    group.push(...confirmObjs);

    // Cancel button
    const cancelObjs = this._makeStandaloneButton(GW / 2 + 74, cY + 110, 100, 30, 'CANCEL', 0x1e3010, '#4caf50', 52, () => {
      this._dismissConfirm();
    });
    group.push(...cancelObjs);

    this._confirmPanel = group;
  }

  _dismissConfirm() {
    if (this._confirmPanel) {
      this._confirmPanel.forEach(o => o.destroy());
      this._confirmPanel = null;
    }
  }

  // ── Button helpers ────────────────────────────────────────
  _makeRedButton(x, y, w, h, label, callback) {
    const bg = this.add.rectangle(x, y, w, h, 0x4a1010).setOrigin(0.5).setInteractive({ useHandCursor: true });
    const border = this.add.graphics();
    const drawBdr = (c) => { border.clear(); border.lineStyle(1, c); border.strokeRoundedRect(x - w/2, y - h/2, w, h, 5); };
    drawBdr(COLORS.red);
    this.add.text(x, y, label, {
      fontFamily: 'Courier New', fontSize: '12px', fontStyle: 'bold', color: '#e03c3c',
    }).setOrigin(0.5);

    bg.on('pointerover',  () => { bg.setFillColor(0x6e1818); drawBdr(COLORS.red); });
    bg.on('pointerout',   () => { bg.setFillColor(0x4a1010); drawBdr(COLORS.red); });
    bg.on('pointerdown',  () => bg.setFillColor(0x2a0808));
    bg.on('pointerup',    () => { bg.setFillColor(0x4a1010); if (callback) callback(); });
    return bg;
  }

  _makeGoldButton(x, y, w, h, label, callback) {
    const bg = this.add.rectangle(x, y, w, h, 0x3d2a08).setOrigin(0.5).setInteractive({ useHandCursor: true });
    const border = this.add.graphics();
    const drawBdr = (c) => { border.clear(); border.lineStyle(2, c); border.strokeRoundedRect(x - w/2, y - h/2, w, h, 6); };
    drawBdr(COLORS.gold);
    this.add.text(x, y, label, {
      fontFamily: 'Courier New', fontSize: '15px', fontStyle: 'bold', color: '#f5c842',
    }).setOrigin(0.5);

    bg.on('pointerover',  () => { bg.setFillColor(0x5c4010); drawBdr(COLORS.gold); });
    bg.on('pointerout',   () => { bg.setFillColor(0x3d2a08); drawBdr(COLORS.gold); });
    bg.on('pointerdown',  () => bg.setFillColor(0x1e1404));
    bg.on('pointerup',    () => { bg.setFillColor(0x3d2a08); if (callback) callback(); });
    return bg;
  }

  /**
   * Creates a button as an array of individual display objects (for overlay panels that need depth control).
   */
  _makeStandaloneButton(x, y, w, h, label, fillColor, textColor, depth, callback) {
    const bg = this.add.rectangle(x, y, w, h, fillColor).setOrigin(0.5)
      .setInteractive({ useHandCursor: true }).setDepth(depth);
    const border = this.add.graphics().setDepth(depth);
    const drawBdr = (c) => { border.clear(); border.lineStyle(1, c); border.strokeRoundedRect(x - w/2, y - h/2, w, h, 5); };
    drawBdr(COLORS.panelBorder);

    const txt = this.add.text(x, y, label, {
      fontFamily: 'Courier New', fontSize: '12px', fontStyle: 'bold', color: textColor,
    }).setOrigin(0.5).setDepth(depth);

    bg.on('pointerover',  () => { bg.setAlpha(0.8); });
    bg.on('pointerout',   () => { bg.setAlpha(1); });
    bg.on('pointerdown',  () => bg.setAlpha(0.6));
    bg.on('pointerup',    () => { bg.setAlpha(1); if (callback) callback(); });

    return [bg, border, txt];
  }

  // ── Persist a single setting ──────────────────────────────
  _saveSetting(key, value) {
    this._settings[key] = value;
    const save = SaveSystem.load();
    save.settings[key] = value;
    SaveSystem.save(save);
  }

  // ── Close scene (overlay vs. standalone) ─────────────────
  _close() {
    this._dismissConfirm();
    if (this._isOverlay) {
      this.scene.stop();
    } else {
      this.scene.start('MenuScene');
    }
  }

  // ── Graphics helpers ──────────────────────────────────────
  _drawDivider(cx, y, halfW) {
    const g = this.add.graphics();
    g.lineStyle(1, COLORS.panelBorder, 0.7);
    g.lineBetween(cx - halfW, y, cx - 14, y);
    g.lineBetween(cx + 14, y, cx + halfW, y);
    g.fillStyle(COLORS.gold); g.fillCircle(cx, y, 4);
  }
}
