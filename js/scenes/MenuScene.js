// ============================================================
//  MenuScene — Main Menu
// ============================================================
class MenuScene extends Phaser.Scene {
  constructor() { super('MenuScene'); }

  create() {
    this._save = SaveSystem.load();
    const cx = GW / 2, cy = GH / 2;

    // ── Background ──────────────────────────────────────────
    this.add.rectangle(0, 0, GW, GH, COLORS.bgDark).setOrigin(0);
    this._drawSteampunkBg();

    // ── Animated gears ──────────────────────────────────────
    this._animGears = [];
    const gearDefs = [
      { x: 80,       y: 80,       r: 60, t: 12, speed: 0.4  },
      { x: GW - 80,  y: 80,       r: 60, t: 12, speed: -0.4 },
      { x: 80,       y: GH - 80,  r: 60, t: 12, speed: -0.4 },
      { x: GW - 80,  y: GH - 80,  r: 60, t: 12, speed: 0.4  },
      { x: 180,      y: GH / 2,   r: 40, t: 8,  speed: 0.7  },
      { x: GW - 180, y: GH / 2,   r: 40, t: 8,  speed: -0.7 },
    ];
    gearDefs.forEach(d => {
      const g = this.add.graphics();
      g.x = d.x; g.y = d.y;
      this._drawGear(g, 0, 0, d.r, d.t, 10, COLORS.panelBorder, 0.5);
      this._animGears.push({ g, speed: d.speed });
    });

    // ── Title ───────────────────────────────────────────────
    this.add.text(cx, 100, 'STEAMFORGE', {
      fontFamily: 'Courier New', fontSize: '80px', fontStyle: 'bold',
      color: '#f5c842', stroke: '#3d2b1f', strokeThickness: 8,
      shadow: { offsetX: 4, offsetY: 4, color: '#000', blur: 6, fill: true },
    }).setOrigin(0.5);

    this.add.text(cx, 180, 'D  E  F  E  N  S  E', {
      fontFamily: 'Courier New', fontSize: '32px', fontStyle: 'bold',
      color: '#b8864e', stroke: '#1a0f08', strokeThickness: 4,
      letterSpacing: 6,
    }).setOrigin(0.5);

    // Decorative divider
    this._drawDivider(cx, 218, 360);

    // ── Avatar preview (top-left) ───────────────────────────
    this._drawAvatarPreview(30, 30, this._save.avatar);

    // ── Currency display (top-right) ────────────────────────
    this._drawCurrencyBar();

    // ── Navigation buttons ──────────────────────────────────
    const btnY = [290, 360, 430, 500];
    const btnLabels = ['▶  PLAY', '★  AVATAR', '⚙  SHOP', '⚙  SETTINGS'];
    const btnScenes = ['LevelSelectScene', 'AvatarScene', 'ShopScene', null];

    btnLabels.forEach((label, i) => {
      const btn = this._makeButton(cx, btnY[i], 260, 52, label);
      btn.on('pointerup', () => {
        if (btnScenes[i]) {
          this.scene.start(btnScenes[i]);
        } else {
          this.scene.launch('SettingsScene');
        }
      });
    });

    // ── Social media links ──────────────────────────────────
    const fbBtn = this._makeIconButton(cx - 36, 580, '📘 Facebook');
    fbBtn.on('pointerup', () => {
      try {
        window.open('https://www.facebook.com', '_blank');
      } catch (e) {
        this._showToast('Link unavailable');
      }
    });

    const igBtn = this._makeIconButton(cx + 36, 580, '📷 Instagram');
    igBtn.on('pointerup', () => {
      try {
        window.open('https://www.instagram.com', '_blank');
      } catch (e) {
        this._showToast('Link unavailable');
      }
    });

    // ── Steam vents (particle effects) ─────────────────────
    this._spawnSteamVents();

    // ── Resume listening (from settings/shop return) ────────
    this.events.on('resume', () => {
      this._save = SaveSystem.load();
      this._refreshCurrency();
    });

    // Toast container
    this._toastText = this.add.text(cx, GH - 40, '', {
      fontFamily: 'Courier New', fontSize: '14px',
      color: '#ffffff', backgroundColor: '#00000088', padding: { x: 12, y: 6 },
    }).setOrigin(0.5).setAlpha(0).setDepth(100);
  }

  update(time, delta) {
    this._animGears.forEach(({ g, speed }) => { g.angle += speed * (delta / 16); });
  }

  // ── UI helpers ──────────────────────────────────────────
  _makeButton(x, y, w, h, label) {
    const bg = this.add.rectangle(x, y, w, h, 0x3d2010).setOrigin(0.5).setInteractive({ useHandCursor: true });
    this.add.rectangle(x, y, w - 2, h - 2, 0x5c3018).setOrigin(0.5);
    const border = this.add.graphics();
    border.lineStyle(2, COLORS.panelBorder); border.strokeRoundedRect(x - w/2, y - h/2, w, h, 8);
    const txt = this.add.text(x, y, label, {
      fontFamily: 'Courier New', fontSize: '20px', fontStyle: 'bold',
      color: '#f5c842',
    }).setOrigin(0.5);

    bg.on('pointerover',  () => { bg.setFillColor(0x6b4a20); border.clear(); border.lineStyle(2, COLORS.gold); border.strokeRoundedRect(x - w/2, y - h/2, w, h, 8); });
    bg.on('pointerout',   () => { bg.setFillColor(0x3d2010); border.clear(); border.lineStyle(2, COLORS.panelBorder); border.strokeRoundedRect(x - w/2, y - h/2, w, h, 8); });
    bg.on('pointerdown',  () => { bg.setFillColor(0x2a1208); });
    return bg;
  }

  _makeIconButton(x, y, label) {
    const btn = this.add.text(x, y, label, {
      fontFamily: 'Courier New', fontSize: '14px',
      color: '#7ecfff', backgroundColor: '#1e1208cc', padding: { x: 10, y: 6 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    btn.on('pointerover',  () => btn.setStyle({ color: '#ffffff' }));
    btn.on('pointerout',   () => btn.setStyle({ color: '#7ecfff' }));
    return btn;
  }

  _drawAvatarPreview(x, y, avatar) {
    const g = this.add.graphics();
    // Badge frame
    g.fillStyle(COLORS.panelBg); g.fillRoundedRect(x, y, 70, 80, 8);
    g.lineStyle(2, COLORS.panelBorder); g.strokeRoundedRect(x, y, 70, 80, 8);

    // Base avatar face
    const baseOpt = AVATAR_OPTIONS.base.find(b => b.id === avatar.base) || AVATAR_OPTIONS.base[0];
    g.fillStyle(baseOpt.color); g.fillCircle(x + 35, y + 36, 22);
    g.lineStyle(1, 0xffd700); g.strokeCircle(x + 35, y + 36, 22);

    // Goggles
    if (avatar.goggles !== 'none') {
      const gogOpt = AVATAR_OPTIONS.goggles.find(o => o.id === avatar.goggles);
      if (gogOpt) {
        g.fillStyle(gogOpt.color, 0.8);
        g.fillEllipse(x + 27, y + 32, 12, 8);
        g.fillEllipse(x + 43, y + 32, 12, 8);
        g.lineStyle(1, 0x333333); g.strokeEllipse(x + 27, y + 32, 12, 8); g.strokeEllipse(x + 43, y + 32, 12, 8);
      }
    }

    // Hat
    if (avatar.hat !== 'none') {
      const hatOpt = AVATAR_OPTIONS.hat.find(o => o.id === avatar.hat);
      if (hatOpt) {
        g.fillStyle(hatOpt.color);
        g.fillRect(x + 20, y + 10, 30, 14);
        g.fillRect(x + 17, y + 20, 36, 5);
      }
    }

    this.add.text(x + 35, y + 68, 'CMDR', {
      fontFamily: 'Courier New', fontSize: '10px', color: '#b8864e',
    }).setOrigin(0.5);
  }

  _drawCurrencyBar() {
    const x = GW - 200, y = 10;
    const g = this.add.graphics();
    g.fillStyle(COLORS.panelBg, 0.9); g.fillRoundedRect(x, y, 190, 52, 8);
    g.lineStyle(1, COLORS.panelBorder); g.strokeRoundedRect(x, y, 190, 52, 8);

    this._gearsText = this.add.text(x + 42, y + 8, `${this._save.gears.toLocaleString()}`, {
      fontFamily: 'Courier New', fontSize: '15px', fontStyle: 'bold', color: '#f5c842',
    });
    this.add.text(x + 12, y + 8, '⚙', { fontSize: '16px' });

    this._crystalText = this.add.text(x + 42, y + 30, `${this._save.crystals}`, {
      fontFamily: 'Courier New', fontSize: '15px', fontStyle: 'bold', color: '#7ecfff',
    });
    this.add.text(x + 12, y + 30, '◆', { fontSize: '14px', color: '#7ecfff' });
  }

  _refreshCurrency() {
    if (this._gearsText)  this._gearsText.setText(this._save.gears.toLocaleString());
    if (this._crystalText) this._crystalText.setText(String(this._save.crystals));
  }

  _drawDivider(cx, y, halfW) {
    const g = this.add.graphics();
    g.lineStyle(2, COLORS.panelBorder, 0.8);
    g.lineBetween(cx - halfW, y, cx - 20, y);
    g.lineBetween(cx + 20, y, cx + halfW, y);
    g.fillStyle(COLORS.gold); g.fillCircle(cx, y, 5);
  }

  _drawSteampunkBg() {
    const g = this.add.graphics();
    // Subtle grid
    g.lineStyle(1, 0x2a1a0a, 0.4);
    for (let x = 0; x < GW; x += 32) g.lineBetween(x, 0, x, GH);
    for (let y = 0; y < GH; y += 32) g.lineBetween(0, y, GW, y);

    // Corner pipe decorations
    const corners = [[0, 0], [GW, 0], [0, GH], [GW, GH]];
    corners.forEach(([cx, cy]) => {
      g.lineStyle(3, COLORS.panelBorder, 0.6);
      g.strokeRect(cx === 0 ? 10 : GW - 70, cy === 0 ? 10 : GH - 70, 60, 60);
      g.fillStyle(COLORS.panelBorder, 0.4);
      g.fillCircle(cx === 0 ? 40 : GW - 40, cy === 0 ? 40 : GH - 40, 8);
    });
  }

  _spawnSteamVents() {
    const ventPositions = [
      { x: 160, y: GH - 20 }, { x: GW - 160, y: GH - 20 },
      { x: 320, y: GH - 20 }, { x: GW - 320, y: GH - 20 },
    ];
    ventPositions.forEach(vp => {
      this._createSteamPuff(vp.x, vp.y);
    });
  }

  _createSteamPuff(x, y) {
    const g = this.add.graphics();
    g.fillStyle(0xbbbbbb, 0.12);
    const size = 10 + Math.random() * 15;
    g.fillCircle(x, y, size);
    g.setDepth(0);

    this.tweens.add({
      targets: g,
      y: g.y - 80 - Math.random() * 60,
      alpha: 0,
      scaleX: 2,
      scaleY: 2,
      duration: 2200 + Math.random() * 1800,
      ease: 'Sine.Out',
      onComplete: () => {
        g.destroy();
        this.time.delayedCall(200 + Math.random() * 800, () => {
          if (this.scene.isActive()) this._createSteamPuff(x + Phaser.Math.Between(-20, 20), y);
        });
      },
    });
  }

  _showToast(msg) {
    this._toastText.setText(msg).setAlpha(1);
    this.tweens.add({
      targets: this._toastText, alpha: 0, delay: 1800, duration: 500,
    });
  }

  _drawGear(g, cx, cy, r, teeth, toothH, color, alpha = 1) {
    g.fillStyle(color, alpha);
    const pts = [];
    const ta = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a = i * ta;
      pts.push({ x: cx + Math.cos(a - ta/3) * r,         y: cy + Math.sin(a - ta/3) * r });
      pts.push({ x: cx + Math.cos(a - ta/3) * (r+toothH), y: cy + Math.sin(a - ta/3) * (r+toothH) });
      pts.push({ x: cx + Math.cos(a + ta/3) * (r+toothH), y: cy + Math.sin(a + ta/3) * (r+toothH) });
      pts.push({ x: cx + Math.cos(a + ta/3) * r,         y: cy + Math.sin(a + ta/3) * r });
    }
    g.fillPoints(pts, true);
    g.fillStyle(COLORS.bgDark, 1);
    g.fillCircle(cx, cy, r * 0.35);
  }
}
