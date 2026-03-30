// ============================================================
//  LoadingScene — steampunk loading screen
// ============================================================
class LoadingScene extends Phaser.Scene {
  constructor() { super('LoadingScene'); }

  create() {
    const cx = GW / 2, cy = GH / 2;

    // Background
    this.add.rectangle(0, 0, GW, GH, COLORS.bgDark).setOrigin(0);

    // Animated gear decorations
    this._gears = [];
    const gearPositions = [
      { x: cx - 260, y: cy - 60, r: 55, speed: 0.6  },
      { x: cx + 260, y: cy - 60, r: 55, speed: -0.6 },
      { x: cx - 190, y: cy - 50, r: 35, speed: -1.0 },
      { x: cx + 190, y: cy - 50, r: 35, speed: 1.0  },
    ];

    gearPositions.forEach(gp => {
      const g = this.add.graphics();
      g.x = gp.x; g.y = gp.y;
      this._drawGear(g, 0, 0, gp.r, 10, 8, COLORS.panelBorder);
      this._gears.push({ g, speed: gp.speed });
    });

    // Steam particle emitters (simulated via tweened circles)
    this._steamPuffs = [];
    for (let i = 0; i < 12; i++) {
      const puff = this.add.graphics();
      const px = cx - 240 + Math.random() * 480;
      const py = cy + 30 + Math.random() * 20;
      this._spawnSteamPuff(puff, px, py);
    }

    // Game logo
    this.add.text(cx, cy - 120, 'STEAMFORGE', {
      fontFamily: 'Courier New',
      fontSize: '72px',
      fontStyle: 'bold',
      color: '#f5c842',
      stroke: '#3d2b1f',
      strokeThickness: 6,
      shadow: { offsetX: 3, offsetY: 3, color: '#000', blur: 4, fill: true },
    }).setOrigin(0.5);

    this.add.text(cx, cy - 60, 'DEFENSE', {
      fontFamily: 'Courier New',
      fontSize: '38px',
      fontStyle: 'bold',
      color: '#b8864e',
      stroke: '#1a0f08',
      strokeThickness: 4,
    }).setOrigin(0.5);

    // Tagline
    this.add.text(cx, cy - 15, '— Forge your defenses. Repel the horde. —', {
      fontFamily: 'Courier New',
      fontSize: '16px',
      color: '#7a5c3c',
      fontStyle: 'italic',
    }).setOrigin(0.5);

    // Loading bar
    const barW = 400, barH = 24, barX = cx - barW/2, barY = cy + 50;

    this.add.rectangle(barX - 2, barY - 2, barW + 4, barH + 4, COLORS.panelBorder).setOrigin(0);
    this.add.rectangle(barX, barY, barW, barH, 0x2c1a0e).setOrigin(0);

    this._barFill = this.add.rectangle(barX, barY, 4, barH, COLORS.gold).setOrigin(0);

    this._pctText = this.add.text(cx, barY + barH + 12, 'Loading... 0%', {
      fontFamily: 'Courier New',
      fontSize: '14px',
      color: '#b8864e',
    }).setOrigin(0.5);

    this._loadMsgs = [
      'Firing up the boilers...',
      'Winding the clockwork...',
      'Pressurising steam valves...',
      'Calibrating gear ratios...',
      'Assembling tower components...',
      'Mapping enemy patrol routes...',
      'Polishing the aether crystals...',
      'Ready!',
    ];

    this._loadProgress = 0;
    this._targetProgress = 0;
    this._msgIndex = 0;
    this._barW = barW;

    // Simulate loading (textures are already created in BootScene)
    this._simulateLoading();

    // Version stamp
    this.add.text(GW - 8, GH - 8, 'v1.0.0', {
      fontFamily: 'Courier New',
      fontSize: '11px',
      color: '#4a3520',
    }).setOrigin(1, 1);
  }

  _simulateLoading() {
    const steps = this._loadMsgs.length;
    const stepTime = 220;

    for (let i = 0; i < steps; i++) {
      this.time.delayedCall(i * stepTime, () => {
        this._targetProgress = (i + 1) / steps;
        this._msgIndex = i;
        this._pctText.setText(this._loadMsgs[i]);
      });
    }

    this.time.delayedCall(steps * stepTime + 200, () => {
      this.scene.start('MenuScene');
    });
  }

  update(time, delta) {
    // Smooth bar
    const diff = this._targetProgress - this._loadProgress;
    this._loadProgress += diff * 0.08;
    this._barFill.width = Math.max(4, this._loadProgress * this._barW);

    // Update percentage text
    const pct = Math.floor(this._loadProgress * 100);
    if (this._msgIndex < this._loadMsgs.length - 1) {
      // keep the message, just update percent
    }

    // Spin gears
    this._gears.forEach(({ g, speed }) => {
      g.angle += speed * (delta / 16);
    });
  }

  _drawGear(g, cx, cy, r, teeth, toothH, color) {
    g.fillStyle(color, 0.7);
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
    g.fillCircle(cx, cy, r * 0.4);
    g.lineStyle(1, 0xffd700, 0.3);
    g.strokeCircle(cx, cy, r * 0.4);
  }

  _spawnSteamPuff(puff, x, y) {
    puff.clear();
    puff.fillStyle(0xcccccc, 0.15);
    puff.fillCircle(x, y, 8 + Math.random() * 12);
    this.tweens.add({
      targets: puff,
      y: y - 60 - Math.random() * 40,
      alpha: 0,
      duration: 2000 + Math.random() * 1500,
      ease: 'Linear',
      onComplete: () => {
        puff.y = 0;
        puff.alpha = 1;
        const nx = GW/2 - 240 + Math.random() * 480;
        const ny = GH/2 + 30 + Math.random() * 20;
        this.time.delayedCall(Math.random() * 1000, () => this._spawnSteamPuff(puff, nx, ny));
      },
    });
  }
}
