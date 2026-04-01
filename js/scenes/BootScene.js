// ============================================================
//  BootScene — generates all game textures procedurally
// ============================================================
class BootScene extends Phaser.Scene {
  constructor() { super('BootScene'); }

  create() {
    this._makeTowerTextures();
    this._makeEnemyTextures();
    this._makeUITextures();
    this._makeParticleTextures();
    this._makeMapTextures();
    this.scene.start('LoadingScene');
  }

  // ── Helpers ─────────────────────────────────────────────
  _rt(key, w, h, drawFn) {
    const rt = this.add.renderTexture(0, 0, w, h);
    const g  = this.add.graphics();
    drawFn(g, w, h);
    rt.draw(g, 0, 0);
    rt.saveTexture(key);
    g.destroy();
    rt.destroy();
  }

  // ── Tower textures ───────────────────────────────────────
  _makeTowerTextures() {
    const S = CELL; // 64 px

    // Steam Cannon — squat cylinder with wide barrel
    this._rt('tower_steamCannon_0', S, S, (g) => {
      g.fillStyle(0x5c2d0e); g.fillCircle(S/2, S/2+4, 24);
      g.fillStyle(0x8B4513); g.fillCircle(S/2, S/2, 22);
      g.fillStyle(0xd4821a); g.fillCircle(S/2, S/2-4, 12);
      g.fillStyle(0x333333); g.fillRect(S/2-6, 4, 12, 28);
      g.lineStyle(2, 0xFFD700); g.strokeCircle(S/2, S/2, 22);
    });
    this._makeTierTextures('steamCannon', COLORS.steamCannon, [0xcf6f20, 0xffd700]);

    // Gear Turret — gear shape with thin barrel
    this._rt('tower_gearTurret_0', S, S, (g) => {
      g.fillStyle(0x4a5560); g.fillCircle(S/2, S/2, 22);
      g.fillStyle(0x778899); this._drawGearShape(g, S/2, S/2, 20, 8, 6);
      g.fillStyle(0x333333); g.fillRect(S/2-3, 6, 6, 26);
      g.lineStyle(2, 0x99bbcc); g.strokeCircle(S/2, S/2, 18);
    });
    this._makeTierTextures('gearTurret', COLORS.gearTurret, [0x99aabb, 0xffd700]);

    // Tesla Coil — tall spike
    this._rt('tower_teslaCoil_0', S, S, (g) => {
      g.fillStyle(0x4a1a6e); g.fillRect(S/2-10, S/2, 20, 26);
      g.fillStyle(0x9932CC); g.fillTriangle(S/2-12, S/2+2, S/2+12, S/2+2, S/2, 8);
      g.fillStyle(0xda70d6); g.fillCircle(S/2, 12, 8);
      g.lineStyle(2, 0xcc44ff); g.strokeTriangle(S/2-12, S/2+2, S/2+12, S/2+2, S/2, 8);
    });
    this._makeTierTextures('teslaCoil', COLORS.teslaCoil, [0xda70d6, 0xffffff]);

    // Flame Vents — squat with fire glow
    this._rt('tower_flameVents_0', S, S, (g) => {
      g.fillStyle(0x7a1a00); g.fillRect(S/2-16, S/2-4, 32, 28);
      g.fillStyle(0xFF4500); g.fillRect(S/2-12, S/2-12, 8, 16);
      g.fillStyle(0xFF4500); g.fillRect(S/2+4,  S/2-12, 8, 16);
      g.fillStyle(0xffaa00); g.fillRect(S/2-10, S/2-18, 6, 12);
      g.fillStyle(0xffaa00); g.fillRect(S/2+4,  S/2-18, 6, 12);
      g.lineStyle(2, 0xff7020); g.strokeRect(S/2-16, S/2-4, 32, 28);
    });
    this._makeTierTextures('flameVents', COLORS.flameVents, [0xff7020, 0xffffff]);

    // Clockwork Sniper — tall narrow with long barrel
    this._rt('tower_clockSniper_0', S, S, (g) => {
      g.fillStyle(0x1a2e2e); g.fillRect(S/2-8, S/2-10, 16, 30);
      g.fillStyle(0x2F4F4F); g.fillRect(S/2-6, S/2-14, 12, 36);
      g.fillStyle(0x444444); g.fillRect(S/2-2, 4, 4, 40);
      g.fillStyle(0xccaa00); g.fillRect(S/2-8, S/2-2, 16, 6);
      g.lineStyle(2, 0x668888); g.strokeRect(S/2-6, S/2-14, 12, 36);
    });
    this._makeTierTextures('clockSniper', COLORS.clockSniper, [0x44aa88, 0xffd700]);

    // Aether Mortar — bowl / mortar shape
    this._rt('tower_aetherMortar_0', S, S, (g) => {
      g.fillStyle(0x1a2a40); g.fillEllipse(S/2, S/2+8, 40, 24);
      g.fillStyle(0x4682B4); g.fillEllipse(S/2, S/2+4, 36, 20);
      g.fillStyle(0x7ab0e0); g.fillEllipse(S/2, S/2-2, 28, 14);
      g.fillStyle(0x333355); g.fillRect(S/2-3, 8, 6, 30);
      g.lineStyle(2, 0x88ccff); g.strokeEllipse(S/2, S/2+4, 36, 20);
    });
    this._makeTierTextures('aetherMortar', COLORS.aetherMortar, [0x88ccff, 0xffd700]);
  }

  _makeTierTextures(key, baseColor, tierColors) {
    const S = CELL;
    // Tier 1 — adds a gold ring
    this._rt(`tower_${key}_1`, S, S, (g) => {
      // copy base look with brighter color
      g.fillStyle(tierColors[0]); g.fillCircle(S/2, S/2, 22);
      g.lineStyle(3, 0xFFD700); g.strokeCircle(S/2, S/2, 22);
      g.fillStyle(0xFFD700); g.fillCircle(S/2, S/2, 8);
    });
    // Tier 2 — adds a purple ring
    this._rt(`tower_${key}_2`, S, S, (g) => {
      g.fillStyle(tierColors[1]); g.fillCircle(S/2, S/2, 22);
      g.lineStyle(3, 0xcc44ff); g.strokeCircle(S/2, S/2, 22);
      g.lineStyle(2, 0xFFD700); g.strokeCircle(S/2, S/2, 16);
      g.fillStyle(0xcc44ff); g.fillCircle(S/2, S/2, 8);
    });
  }

  _drawGearShape(g, cx, cy, r, teeth, toothH) {
    const pts = [];
    const teethAngle = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a = i * teethAngle;
      pts.push({ x: cx + Math.cos(a - teethAngle/3) * r,      y: cy + Math.sin(a - teethAngle/3) * r });
      pts.push({ x: cx + Math.cos(a - teethAngle/3) * (r+toothH), y: cy + Math.sin(a - teethAngle/3) * (r+toothH) });
      pts.push({ x: cx + Math.cos(a + teethAngle/3) * (r+toothH), y: cy + Math.sin(a + teethAngle/3) * (r+toothH) });
      pts.push({ x: cx + Math.cos(a + teethAngle/3) * r,      y: cy + Math.sin(a + teethAngle/3) * r });
    }
    g.fillPoints(pts, true);
  }

  // ── Enemy textures ───────────────────────────────────────
  _makeEnemyTextures() {
    const S = 44;

    // Gear Grunt — circle with gear markings
    this._rt('enemy_gearGrunt', S, S, (g) => {
      g.fillStyle(0x666666); g.fillCircle(S/2, S/2, 13);
      g.lineStyle(2, 0xaaaaaa); g.strokeCircle(S/2, S/2, 13);
      g.fillStyle(0x333333); g.fillCircle(S/2, S/2, 5);
    });

    // Iron Golem — large rectangle
    this._rt('enemy_ironGolem', S, S, (g) => {
      g.fillStyle(0x445566); g.fillRect(S/2-14, S/2-16, 28, 32);
      g.fillStyle(0x708090); g.fillRect(S/2-12, S/2-14, 24, 28);
      g.lineStyle(2, 0x99aacc); g.strokeRect(S/2-12, S/2-14, 24, 28);
      g.fillStyle(0x334455); g.fillRect(S/2-4, S/2-6, 8, 8);
    });

    // Steam Speeder — diamond
    this._rt('enemy_steamSpeeder', S, S, (g) => {
      g.fillStyle(0xcc9900);
      g.fillTriangle(S/2, S/2-12, S/2+10, S/2+8, S/2-10, S/2+8);
      g.fillTriangle(S/2, S/2+12, S/2+10, S/2-8, S/2-10, S/2-8);
      g.lineStyle(2, 0xFFD700); g.strokeTriangle(S/2, S/2-12, S/2+10, S/2+8, S/2-10, S/2+8);
    });

    // Armored Crawler — rectangle with armor plates
    this._rt('enemy_armoredCrawler', S, S, (g) => {
      g.fillStyle(0x2a3318); g.fillRect(S/2-14, S/2-10, 28, 20);
      g.fillStyle(0x556B2F); g.fillRect(S/2-12, S/2-8, 24, 16);
      g.lineStyle(2, 0x88aa44); g.strokeRect(S/2-12, S/2-8, 24, 16);
      // armor plates
      for (let i = 0; i < 3; i++) {
        g.fillStyle(0x445522); g.fillRect(S/2-11+i*8, S/2-4, 6, 8);
      }
    });

    // Sky Drone — circle with rotors
    this._rt('enemy_skyDrone', S, S, (g) => {
      g.fillStyle(0x5588aa); g.fillCircle(S/2, S/2, 10);
      g.lineStyle(2, 0x87CEEB);
      g.strokeEllipse(S/2, S/2-8, 16, 6);
      g.strokeEllipse(S/2, S/2+8, 16, 6);
      g.strokeEllipse(S/2-8, S/2, 6, 16);
      g.strokeEllipse(S/2+8, S/2, 6, 16);
    });

    // Toxic Spewer — bulbous with green markings
    this._rt('enemy_toxicSpewer', S, S, (g) => {
      g.fillStyle(0x3a4a10); g.fillCircle(S/2, S/2+2, 14);
      g.fillStyle(0x6B8E23); g.fillCircle(S/2, S/2, 12);
      g.fillStyle(0x99cc33); g.fillCircle(S/2-4, S/2-4, 4);
      g.fillStyle(0x99cc33); g.fillCircle(S/2+3, S/2-2, 3);
      g.lineStyle(1, 0xaadd00); g.strokeCircle(S/2, S/2, 12);
    });
  }

  // ── Projectile / effect textures ─────────────────────────
  _makeParticleTextures() {
    // Generic bullet
    this._rt('bullet', 12, 12, (g) => {
      g.fillStyle(0xffdd88); g.fillCircle(6, 6, 5);
    });
    // Tesla bolt
    this._rt('bolt', 12, 12, (g) => {
      g.fillStyle(0xcc44ff); g.fillCircle(6, 6, 5);
      g.lineStyle(1, 0xffffff); g.strokeCircle(6, 6, 5);
    });
    // Mortar shell
    this._rt('shell', 14, 14, (g) => {
      g.fillStyle(0x4682B4); g.fillCircle(7, 7, 6);
      g.lineStyle(2, 0x88ccff); g.strokeCircle(7, 7, 6);
    });
    // Sniper beam
    this._rt('beam', 8, 8, (g) => {
      g.fillStyle(0x00ffaa); g.fillCircle(4, 4, 3);
    });
    // Flame particle
    this._rt('flame_particle', 10, 10, (g) => {
      g.fillStyle(0xff6600); g.fillCircle(5, 5, 4);
    });
    // Explosion
    this._rt('explosion', 80, 80, (g) => {
      g.fillStyle(0xff4400, 0.5); g.fillCircle(40, 40, 38);
      g.fillStyle(0xff9900, 0.7); g.fillCircle(40, 40, 26);
      g.fillStyle(0xffdd00, 0.9); g.fillCircle(40, 40, 14);
      g.fillStyle(0xffffff);      g.fillCircle(40, 40, 6);
    });
    // Gas cloud
    this._rt('gas_cloud', 60, 60, (g) => {
      g.fillStyle(0x66aa00, 0.4); g.fillCircle(30, 30, 28);
      g.fillStyle(0x88cc00, 0.3); g.fillCircle(24, 26, 18);
      g.fillStyle(0xaadd00, 0.2); g.fillCircle(36, 34, 14);
    });
    // Range circle
    this._rt('range_ring', 8, 8, (g) => {
      g.lineStyle(1, 0xffffff, 0.4); g.strokeCircle(4, 4, 3);
    });
    // White dot (generic particle)
    this._rt('dot', 8, 8, (g) => {
      g.fillStyle(0xffffff, 0.8); g.fillCircle(4, 4, 3);
    });
  }

  // ── UI / map textures ────────────────────────────────────
  _makeUITextures() {
    // Panel background
    this._rt('panel_bg', PANEL_W, GH, (g) => {
      g.fillStyle(COLORS.panelBg); g.fillRect(0, 0, PANEL_W, GH);
      g.lineStyle(2, COLORS.panelBorder); g.strokeRect(1, 1, PANEL_W-2, GH-2);
    });

    // Tower card (for panel)
    this._rt('tower_card_normal', 80, 80, (g) => {
      g.fillStyle(0x2a1a0a); g.fillRoundedRect(2, 2, 76, 76, 6);
      g.lineStyle(2, COLORS.panelBorder); g.strokeRoundedRect(2, 2, 76, 76, 6);
    });
    this._rt('tower_card_selected', 80, 80, (g) => {
      g.fillStyle(0x3d2a0a); g.fillRoundedRect(2, 2, 76, 76, 6);
      g.lineStyle(2, 0xFFD700); g.strokeRoundedRect(2, 2, 76, 76, 6);
    });
    this._rt('tower_card_locked', 80, 80, (g) => {
      g.fillStyle(0x1a1208); g.fillRoundedRect(2, 2, 76, 76, 6);
      g.lineStyle(2, 0x444444); g.strokeRoundedRect(2, 2, 76, 76, 6);
    });

    // Star icons
    for (const [id, color] of [['star_full', 0xFFD700], ['star_empty', 0x444444]]) {
      this._rt(id, 24, 24, (g) => {
        g.fillStyle(color);
        const pts = this._starPoints(12, 12, 10, 4, 5);
        g.fillPoints(pts, true);
      });
    }

    // Lock icon
    this._rt('lock_icon', 32, 32, (g) => {
      g.fillStyle(0x888888); g.fillRoundedRect(6, 14, 20, 14, 3);
      g.lineStyle(2, 0xaaaaaa); g.strokeRoundedRect(6, 14, 20, 14, 3);
      g.lineStyle(3, 0x888888); g.strokeCircle(16, 12, 7);
    });

    // Boss skull icon
    this._rt('boss_icon', 32, 32, (g) => {
      g.fillStyle(0xcc2222); g.fillCircle(16, 13, 10);
      g.fillStyle(COLORS.bgDark); g.fillCircle(12, 12, 3); g.fillCircle(20, 12, 3);
      g.fillStyle(0xcc2222); g.fillRect(10, 20, 12, 8);
      g.lineStyle(1, 0xff4444); g.strokeRect(10, 20, 3, 8); g.strokeRect(15, 20, 3, 8);
    });

    // Gear (currency) icon
    this._rt('icon_gear', 24, 24, (g) => {
      g.fillStyle(COLORS.gold); this._drawGearShape2(g, 12, 12, 9, 6, 4);
      g.fillStyle(0x8B4513); g.fillCircle(12, 12, 4);
    });

    // Crystal icon
    this._rt('icon_crystal', 24, 24, (g) => {
      g.fillStyle(0x99ddff);
      g.fillTriangle(12, 2, 20, 12, 12, 22);
      g.fillTriangle(12, 2, 4, 12, 12, 22);
      g.lineStyle(1, 0xffffff); g.strokeTriangle(12, 2, 20, 12, 12, 22);
    });

    // Lives heart
    this._rt('icon_heart', 24, 24, (g) => {
      g.fillStyle(0xe03c3c);
      g.fillCircle(8, 9, 6);
      g.fillCircle(16, 9, 6);
      g.fillTriangle(2, 10, 22, 10, 12, 22);
    });

    // Loading bar frame
    this._rt('loadbar_bg', 400, 28, (g) => {
      g.fillStyle(0x2c1a0e); g.fillRoundedRect(0, 0, 400, 28, 8);
      g.lineStyle(2, COLORS.panelBorder); g.strokeRoundedRect(0, 0, 400, 28, 8);
    });
    this._rt('loadbar_fill', 400, 28, (g) => {
      g.fillStyle(COLORS.gold); g.fillRoundedRect(2, 2, 396, 24, 6);
    });

    // Button base textures
    this._makeButtonTextures('btn_primary',   0x8B4513, 0xFFD700, 220, 52);
    this._makeButtonTextures('btn_secondary', 0x2c1a0e, 0x7a5c3c, 220, 52);
    this._makeButtonTextures('btn_danger',    0x5a1010, 0xff4444, 180, 48);
    this._makeButtonTextures('btn_small',     0x2a1a0a, 0x7a5c3c, 140, 40);
    this._makeButtonTextures('btn_icon',      0x2a1a0a, 0x7a5c3c,  44, 44);
  }

  _makeButtonTextures(key, fill, border, w, h) {
    this._rt(key, w, h, (g) => {
      g.fillStyle(fill); g.fillRoundedRect(0, 0, w, h, 8);
      g.lineStyle(2, border); g.strokeRoundedRect(0, 0, w, h, 8);
    });
    this._rt(`${key}_hover`, w, h, (g) => {
      g.fillStyle(Phaser.Display.Color.ValueToColor(fill).brighten(20).color);
      g.fillRoundedRect(0, 0, w, h, 8);
      g.lineStyle(2, 0xFFD700); g.strokeRoundedRect(0, 0, w, h, 8);
    });
  }

  _makeMapTextures() {
    // Cell textures
    this._rt('cell_buildable', CELL, CELL, (g) => {
      g.fillStyle(0x2a1e10); g.fillRect(0, 0, CELL, CELL);
      g.lineStyle(1, 0x3a2e20, 0.5); g.strokeRect(0, 0, CELL, CELL);
    });
    this._rt('cell_path', CELL, CELL, (g) => {
      g.fillStyle(0x4a3520); g.fillRect(0, 0, CELL, CELL);
      g.fillStyle(0x5a4530, 0.5); g.fillRect(4, 4, CELL-8, CELL-8);
      g.lineStyle(1, 0x6b4f35, 0.6); g.strokeRect(0, 0, CELL, CELL);
    });
    this._rt('cell_hover', CELL, CELL, (g) => {
      g.fillStyle(0x5a4020); g.fillRect(0, 0, CELL, CELL);
      g.lineStyle(2, 0xFFD700, 0.8); g.strokeRect(1, 1, CELL-2, CELL-2);
    });
    this._rt('cell_invalid', CELL, CELL, (g) => {
      g.fillStyle(0x5a1010); g.fillRect(0, 0, CELL, CELL);
      g.lineStyle(2, 0xff4444, 0.8); g.strokeRect(1, 1, CELL-2, CELL-2);
    });

    // Spawn/exit markers
    this._rt('spawn_marker', CELL, CELL, (g) => {
      g.fillStyle(0x004400); g.fillRect(0, 0, CELL, CELL);
      g.fillStyle(0x00aa00); g.fillTriangle(CELL/2, 8, CELL-8, CELL-8, 8, CELL-8);
      g.lineStyle(2, 0x00ff44); g.strokeTriangle(CELL/2, 8, CELL-8, CELL-8, 8, CELL-8);
    });
    this._rt('base_marker', CELL, CELL, (g) => {
      g.fillStyle(0x220000); g.fillRect(0, 0, CELL, CELL);
      g.fillStyle(0xaa2222);
      g.fillRect(CELL/2-8, 12, 16, 28);
      g.fillRect(CELL/2-14, 22, 28, 16);
      g.lineStyle(2, 0xff4444); g.strokeRect(CELL/2-8, 12, 16, 28);
    });

    // Steampunk background tile
    this._rt('bg_tile', 128, 128, (g) => {
      g.fillStyle(0x1a0f08); g.fillRect(0, 0, 128, 128);
      g.lineStyle(1, 0x2a1a0a, 0.6);
      for (let i = 0; i < 128; i += 16) {
        g.lineBetween(i, 0, i, 128);
        g.lineBetween(0, i, 128, i);
      }
      // Gear decoration
      g.lineStyle(1, 0x3a2a15, 0.3);
      g.strokeCircle(64, 64, 30);
      g.strokeCircle(64, 64, 20);
    });
  }

  _starPoints(cx, cy, outerR, innerR, numPoints) {
    const pts = [];
    for (let i = 0; i < numPoints * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / numPoints - Math.PI / 2;
      pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
    return pts;
  }

  _drawGearShape2(g, cx, cy, r, teeth, toothH) {
    const pts = [];
    const teethAngle = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a = i * teethAngle;
      pts.push({ x: cx + Math.cos(a - teethAngle/3) * r,         y: cy + Math.sin(a - teethAngle/3) * r });
      pts.push({ x: cx + Math.cos(a - teethAngle/3) * (r+toothH), y: cy + Math.sin(a - teethAngle/3) * (r+toothH) });
      pts.push({ x: cx + Math.cos(a + teethAngle/3) * (r+toothH), y: cy + Math.sin(a + teethAngle/3) * (r+toothH) });
      pts.push({ x: cx + Math.cos(a + teethAngle/3) * r,         y: cy + Math.sin(a + teethAngle/3) * r });
    }
    g.fillPoints(pts, true);
  }
}
