// ============================================================
//  SteamForge Defense — ShopScene
//  Premium Store: Crystal Packs, Cosmetics, Convenience Upgrades
// ============================================================
class ShopScene extends Phaser.Scene {
  constructor() { super('ShopScene'); }

  create() {
    this._activeTab = 'crystals';
    this._tabBtns   = {};
    this._contentGroup = [];   // display objects cleared on tab switch

    // ── Background ──────────────────────────────────────────
    this.add.rectangle(0, 0, GW, GH, COLORS.bgDark).setOrigin(0);
    this._drawSteampunkBg();

    // ── Header bar ──────────────────────────────────────────
    const headerG = this.add.graphics();
    headerG.fillStyle(COLORS.panelBg, 1);
    headerG.fillRect(0, 0, GW, 64);
    headerG.lineStyle(2, COLORS.panelBorder, 1);
    headerG.lineBetween(0, 64, GW, 64);

    this.add.text(GW / 2, 32, 'PREMIUM STORE', {
      fontFamily: 'Courier New', fontSize: '28px', fontStyle: 'bold',
      color: '#f5c842', stroke: '#1a0f08', strokeThickness: 5,
    }).setOrigin(0.5);

    // Back button
    const backBtn = this._makeButton(60, 32, 90, 36, '◀ BACK', 0x3d2010, () => {
      this.scene.start('MenuScene');
    });

    // ── Crystal balance (top-right) ─────────────────────────
    this._balanceG = this.add.graphics();
    this._balanceTxt = this.add.text(GW - 20, 20, '', {
      fontFamily: 'Courier New', fontSize: '18px', fontStyle: 'bold',
      color: '#7ecfff',
    }).setOrigin(1, 0).setDepth(10);
    this._balanceIcon = this.add.text(GW - 20 - 10, 20, '◆', {
      fontSize: '16px', color: '#7ecfff',
    }).setOrigin(1, 0).setDepth(10);
    this._refreshBalance();

    // ── Tab buttons ─────────────────────────────────────────
    const tabs = [
      { key: 'crystals',   label: '💎 CRYSTALS' },
      { key: 'cosmetics',  label: '🎨 COSMETICS' },
      { key: 'upgrades',   label: '⚡ UPGRADES'  },
    ];
    const tabY = 90;
    const tabW = 220, tabH = 38;
    const totalW = tabs.length * tabW + (tabs.length - 1) * 8;
    let tabStartX = (GW - totalW) / 2;

    tabs.forEach((tab, i) => {
      const tx = tabStartX + i * (tabW + 8) + tabW / 2;
      const bg = this.add.rectangle(tx, tabY, tabW, tabH, 0x2c1a0e)
        .setOrigin(0.5).setInteractive({ useHandCursor: true });
      const border = this.add.graphics();
      const txt = this.add.text(tx, tabY, tab.label, {
        fontFamily: 'Courier New', fontSize: '15px', fontStyle: 'bold',
        color: '#b8864e',
      }).setOrigin(0.5);

      const drawBorder = (active, hover) => {
        border.clear();
        border.lineStyle(2, active ? COLORS.gold : hover ? COLORS.panelBorder : 0x4a3520);
        border.strokeRoundedRect(tx - tabW / 2, tabY - tabH / 2, tabW, tabH, 6);
      };

      drawBorder(false, false);

      bg.on('pointerover', () => {
        if (this._activeTab !== tab.key) {
          bg.setFillColor(0x3d2b1f);
          drawBorder(false, true);
        }
      });
      bg.on('pointerout', () => {
        if (this._activeTab !== tab.key) {
          bg.setFillColor(0x2c1a0e);
          drawBorder(false, false);
        }
      });
      bg.on('pointerup', () => {
        this._selectTab(tab.key);
      });

      this._tabBtns[tab.key] = { bg, border, txt, drawBorder, tx, tabW, tabH };
    });

    // ── Toast ────────────────────────────────────────────────
    this._toastTxt = this.add.text(GW / 2, GH - 36, '', {
      fontFamily: 'Courier New', fontSize: '14px',
      color: '#ffffff', backgroundColor: '#00000099',
      padding: { x: 14, y: 7 },
    }).setOrigin(0.5).setAlpha(0).setDepth(200);

    // ── Draw default tab ─────────────────────────────────────
    this._selectTab('crystals');
  }

  // ── Tab management ───────────────────────────────────────
  _selectTab(key) {
    this._activeTab = key;

    // Update tab visuals
    Object.entries(this._tabBtns).forEach(([k, t]) => {
      const active = k === key;
      t.bg.setFillColor(active ? 0x5c3a10 : 0x2c1a0e);
      t.txt.setStyle({ color: active ? '#f5c842' : '#b8864e' });
      t.drawBorder(active, false);
    });

    // Clear previous content
    this._contentGroup.forEach(o => o.destroy());
    this._contentGroup = [];

    // Draw selected tab
    if (key === 'crystals')  this._drawCrystalsTab();
    if (key === 'cosmetics') this._drawCosmeticsTab();
    if (key === 'upgrades')  this._drawUpgradesTab();
  }

  // ── CRYSTALS TAB ─────────────────────────────────────────
  _drawCrystalsTab() {
    const startY = 140;
    const cardW = 260, cardH = 200;
    const cols = 4;
    const gapX = (GW - cols * cardW) / (cols + 1);

    this._addContent(this.add.text(GW / 2, startY - 16, 'All purchases are simulated for this web demo — crystals are granted for free.', {
      fontFamily: 'Courier New', fontSize: '12px', color: '#b8864e',
    }).setOrigin(0.5));

    SHOP_ITEMS.crystalPacks.forEach((pack, i) => {
      const cx = gapX + (cardW / 2) + i * (cardW + gapX);
      const cy = startY + cardH / 2 + 20;

      const card = this._makeCard(cx - cardW / 2, cy - cardH / 2, cardW, cardH, pack.name, `${pack.crystals} Crystals`, COLORS.crystal);
      card.forEach(o => this._addContent(o));

      // Crystal icon cluster
      const iconTxt = this._addContent(this.add.text(cx, cy - 44, '◆◆◆', {
        fontFamily: 'Courier New', fontSize: '22px', color: '#7ecfff',
      }).setOrigin(0.5));

      // Crystal count
      this._addContent(this.add.text(cx, cy - 10, `+${pack.crystals}`, {
        fontFamily: 'Courier New', fontSize: '26px', fontStyle: 'bold',
        color: '#7ecfff', stroke: '#1a0f08', strokeThickness: 3,
      }).setOrigin(0.5));

      // Price label (crossed out, replaced by FREE)
      this._addContent(this.add.text(cx, cy + 26, pack.label, {
        fontFamily: 'Courier New', fontSize: '13px',
        color: '#888888',
      }).setOrigin(0.5));

      const buyBtn = this._makeButton(cx, cy + 64, 180, 38, '[Demo] Purchase', 0x1a4020, () => {
        const save = SaveSystem.load();
        save.crystals += pack.crystals;
        SaveSystem.save(save);
        this._refreshBalance();
        this._showToast(`+${pack.crystals} Crystals added!`);
      });
      this._addContent(buyBtn);
    });

    // Note about bundles
    const noteY = startY + cardH + 80;
    this._addContent(this.add.text(GW / 2, noteY, 'In a real build, these buttons would trigger platform IAP (iOS / Android / Steam).\nCrystals are used to unlock cosmetics and convenience items.', {
      fontFamily: 'Courier New', fontSize: '12px', color: '#7a5c3c',
      align: 'center',
    }).setOrigin(0.5));
  }

  // ── COSMETICS TAB ────────────────────────────────────────
  _drawCosmeticsTab() {
    const save = SaveSystem.load();
    const sectionY = [148, 148 + 220];
    const labels   = ['TOWER SKINS', 'AVATAR OUTFITS'];
    const datasets  = [SHOP_ITEMS.towerSkins, SHOP_ITEMS.avatarOutfits];
    const ownedKeys = ['towerSkins', 'outfits'];

    datasets.forEach((items, sIdx) => {
      const baseY  = sectionY[sIdx];
      const cardW  = 158, cardH = 168;
      const maxCols = 7;
      const totalW  = Math.min(items.length, maxCols) * (cardW + 10) - 10;
      const startX  = (GW - totalW) / 2;

      // Section header
      this._addContent(this.add.text(GW / 2, baseY, labels[sIdx], {
        fontFamily: 'Courier New', fontSize: '16px', fontStyle: 'bold',
        color: '#f5c842',
      }).setOrigin(0.5));

      this._addContent(this._makeDividerGfx(GW / 2, baseY + 16, 320));

      items.forEach((item, i) => {
        const col = i % maxCols;
        const cx  = startX + col * (cardW + 10) + cardW / 2;
        const cy  = baseY + 36 + cardH / 2;
        const owned = save.owned[ownedKeys[sIdx]].includes(item.id);

        const card = this._makeCard(cx - cardW / 2, cy - cardH / 2, cardW, cardH, item.name, '', owned ? COLORS.green : COLORS.panelBorder);
        card.forEach(o => this._addContent(o));

        // Preview icon
        this._addContent(this.add.text(cx, cy - 36, sIdx === 0 ? '🔧' : '👘', {
          fontSize: '28px',
        }).setOrigin(0.5));

        // Cost
        if (!owned) {
          this._addContent(this.add.text(cx, cy - 4, `◆ ${item.crystals}`, {
            fontFamily: 'Courier New', fontSize: '14px', fontStyle: 'bold',
            color: '#7ecfff',
          }).setOrigin(0.5));
        }

        // Button
        if (owned) {
          this._addContent(this.add.text(cx, cy + 36, 'OWNED', {
            fontFamily: 'Courier New', fontSize: '13px', fontStyle: 'bold',
            color: '#4caf50',
          }).setOrigin(0.5));
        } else {
          const buyBtn = this._makeButton(cx, cy + 36, 120, 30, 'BUY', 0x102a18, () => {
            const s = SaveSystem.load();
            if (s.crystals < item.crystals) {
              this._showToast('Not enough crystals!');
              return;
            }
            const ok = SaveSystem.spendCrystals(s, item.crystals);
            if (ok) {
              if (!s.owned[ownedKeys[sIdx]]) s.owned[ownedKeys[sIdx]] = [];
              if (!s.owned[ownedKeys[sIdx]].includes(item.id)) {
                s.owned[ownedKeys[sIdx]].push(item.id);
              }
              SaveSystem.save(s);
              this._refreshBalance();
              this._showToast(`${item.name} unlocked!`);
              this._selectTab('cosmetics');  // refresh
            }
          });
          this._addContent(buyBtn);
        }
      });
    });
  }

  // ── UPGRADES TAB ─────────────────────────────────────────
  _drawUpgradesTab() {
    const save   = SaveSystem.load();
    const items  = SHOP_ITEMS.convenience;
    const cardW  = 300, cardH = 210;
    const totalW = items.length * cardW + (items.length - 1) * 24;
    const startX = (GW - totalW) / 2;
    const cy     = GH / 2 - 10;

    this._addContent(this.add.text(GW / 2, 148, 'CONVENIENCE UPGRADES', {
      fontFamily: 'Courier New', fontSize: '18px', fontStyle: 'bold',
      color: '#f5c842',
    }).setOrigin(0.5));

    this._addContent(this._makeDividerGfx(GW / 2, 168, 300));

    items.forEach((item, i) => {
      const cx = startX + i * (cardW + 24) + cardW / 2;

      const card = this._makeCard(cx - cardW / 2, cy - cardH / 2, cardW, cardH, item.name, item.desc, COLORS.gold);
      card.forEach(o => this._addContent(o));

      // Icon based on item
      const icons = { skip_token: '⏭', continue_token: '❤', gear_booster: '⚙' };
      this._addContent(this.add.text(cx, cy - 52, icons[item.id] || '★', {
        fontSize: '36px',
      }).setOrigin(0.5));

      // Desc text
      this._addContent(this.add.text(cx, cy - 8, item.desc, {
        fontFamily: 'Courier New', fontSize: '13px',
        color: '#b8864e', wordWrap: { width: cardW - 24 }, align: 'center',
      }).setOrigin(0.5));

      // Cost
      this._addContent(this.add.text(cx, cy + 34, `◆ ${item.crystals}`, {
        fontFamily: 'Courier New', fontSize: '16px', fontStyle: 'bold',
        color: '#7ecfff',
      }).setOrigin(0.5));

      // Owned count (for tokens)
      if (item.id === 'skip_token') {
        this._addContent(this.add.text(cx, cy + 56, `Owned: ${save.owned.skipTokens}`, {
          fontFamily: 'Courier New', fontSize: '12px', color: '#b8864e',
        }).setOrigin(0.5));
      } else if (item.id === 'continue_token') {
        this._addContent(this.add.text(cx, cy + 56, `Owned: ${save.owned.continueTokens}`, {
          fontFamily: 'Courier New', fontSize: '12px', color: '#b8864e',
        }).setOrigin(0.5));
      } else if (item.id === 'gear_booster') {
        const active = Date.now() < save.owned.gearBoosterExpiry;
        this._addContent(this.add.text(cx, cy + 56, active ? 'ACTIVE' : 'Inactive', {
          fontFamily: 'Courier New', fontSize: '12px',
          color: active ? '#4caf50' : '#b8864e',
        }).setOrigin(0.5));
      }

      // Buy button
      const buyBtn = this._makeButton(cx, cy + 84, 180, 36, 'BUY', 0x1a2a10, () => {
        const s = SaveSystem.load();
        if (s.crystals < item.crystals) {
          this._showToast('Not enough crystals!');
          return;
        }
        const ok = SaveSystem.spendCrystals(s, item.crystals);
        if (ok) {
          if (item.id === 'skip_token') {
            s.owned.skipTokens = (s.owned.skipTokens || 0) + 1;
          } else if (item.id === 'continue_token') {
            s.owned.continueTokens = (s.owned.continueTokens || 0) + 1;
          } else if (item.id === 'gear_booster') {
            const now = Date.now();
            const expiry = Math.max(now, s.owned.gearBoosterExpiry || 0) + 30 * 60 * 1000;
            s.owned.gearBoosterExpiry = expiry;
          }
          SaveSystem.save(s);
          this._refreshBalance();
          this._showToast(`${item.name} purchased!`);
          this._selectTab('upgrades');  // refresh counts
        }
      });
      this._addContent(buyBtn);
    });
  }

  // ── Helpers ──────────────────────────────────────────────

  /** Track a display object so it can be cleared on tab switch */
  _addContent(obj) {
    this._contentGroup.push(obj);
    return obj;
  }

  /**
   * _makeButton(x, y, w, h, label, fillColor, callback)
   * Returns the interactive rectangle (hit zone).
   */
  _makeButton(x, y, w, h, label, fillColor, callback) {
    const col    = fillColor !== undefined ? fillColor : 0x3d2010;
    const hover  = Phaser.Display.Color.ValueToColor(col);
    const hCol   = Phaser.Display.Color.HSLToColor(
      hover.h / 360, Math.min(hover.s / 100 + 0.2, 1), Math.min(hover.v / 100 + 0.15, 1)
    ).color;

    const bg = this.add.rectangle(x, y, w, h, col).setOrigin(0.5).setInteractive({ useHandCursor: true });
    const border = this.add.graphics();
    const drawBdr = (c) => {
      border.clear();
      border.lineStyle(1, c);
      border.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 6);
    };
    drawBdr(COLORS.panelBorder);

    const txt = this.add.text(x, y, label, {
      fontFamily: 'Courier New', fontSize: '13px', fontStyle: 'bold',
      color: '#f5c842',
    }).setOrigin(0.5);

    bg.on('pointerover',  () => { bg.setFillColor(hCol); drawBdr(COLORS.gold); });
    bg.on('pointerout',   () => { bg.setFillColor(col);  drawBdr(COLORS.panelBorder); });
    bg.on('pointerdown',  () => { bg.setFillColor(0x1a0a04); });
    bg.on('pointerup',    () => { bg.setFillColor(col);  if (callback) callback(); });

    // Return a container-like object that can be destroyed together
    const group = { _objs: [bg, border, txt], destroy() { this._objs.forEach(o => o.destroy()); } };
    return group;
  }

  /**
   * _makeCard(x, y, w, h, title, subtitle, accentColor)
   * Draws a decorated card. Returns array of display objects.
   */
  _makeCard(x, y, w, h, title, subtitle, accentColor) {
    const objs = [];
    const g = this.add.graphics();

    // Shadow
    g.fillStyle(0x000000, 0.4);
    g.fillRoundedRect(x + 4, y + 4, w, h, 10);

    // Body
    g.fillStyle(COLORS.panelBg, 1);
    g.fillRoundedRect(x, y, w, h, 10);

    // Top accent bar
    g.fillStyle(accentColor, 0.25);
    g.fillRoundedRect(x, y, w, 8, { tl: 10, tr: 10, bl: 0, br: 0 });

    // Border
    g.lineStyle(1, accentColor, 0.6);
    g.strokeRoundedRect(x, y, w, h, 10);

    // Corner rivets
    const rivetPositions = [
      [x + 10, y + 10], [x + w - 10, y + 10],
      [x + 10, y + h - 10], [x + w - 10, y + h - 10],
    ];
    rivetPositions.forEach(([rx, ry]) => {
      g.fillStyle(COLORS.panelBorder, 0.7);
      g.fillCircle(rx, ry, 3);
      g.lineStyle(1, 0x000000, 0.5);
      g.strokeCircle(rx, ry, 3);
    });

    objs.push(g);

    // Title
    const titleTxt = this.add.text(x + w / 2, y + 22, title, {
      fontFamily: 'Courier New', fontSize: '14px', fontStyle: 'bold',
      color: '#f5c842', wordWrap: { width: w - 16 }, align: 'center',
    }).setOrigin(0.5);
    objs.push(titleTxt);

    // Subtitle
    if (subtitle) {
      const subTxt = this.add.text(x + w / 2, y + 42, subtitle, {
        fontFamily: 'Courier New', fontSize: '12px',
        color: '#b8864e', wordWrap: { width: w - 16 }, align: 'center',
      }).setOrigin(0.5);
      objs.push(subTxt);
    }

    return objs;
  }

  _makeDividerGfx(cx, y, halfW) {
    const g = this.add.graphics();
    g.lineStyle(1, COLORS.panelBorder, 0.7);
    g.lineBetween(cx - halfW, y, cx - 16, y);
    g.lineBetween(cx + 16, y, cx + halfW, y);
    g.fillStyle(COLORS.gold); g.fillCircle(cx, y, 4);
    return g;
  }

  _refreshBalance() {
    const save = SaveSystem.load();
    if (this._balanceTxt) this._balanceTxt.setText(`${save.crystals}`);
    if (this._balanceIcon) {
      // Position icon just left of text
      const txtX = GW - 20 - this._balanceTxt.width - 6;
      this._balanceIcon.setX(txtX);
    }
  }

  _drawSteampunkBg() {
    const g = this.add.graphics();
    g.lineStyle(1, 0x2a1a0a, 0.3);
    for (let x = 0; x < GW; x += 40) g.lineBetween(x, 0, x, GH);
    for (let y = 0; y < GH; y += 40) g.lineBetween(0, y, GW, y);

    // Corner decorations
    const corners = [[0, 0], [GW, 0], [0, GH], [GW, GH]];
    corners.forEach(([cx, cy]) => {
      g.lineStyle(2, COLORS.panelBorder, 0.4);
      g.strokeRect(
        cx === 0 ? 8 : GW - 68,
        cy === 0 ? 8 : GH - 68,
        60, 60
      );
      g.fillStyle(COLORS.panelBorder, 0.3);
      g.fillCircle(cx === 0 ? 38 : GW - 38, cy === 0 ? 38 : GH - 38, 6);
    });
  }

  _showToast(msg) {
    this._toastTxt.setText(msg).setAlpha(1);
    this.tweens.killTweensOf(this._toastTxt);
    this.tweens.add({
      targets: this._toastTxt, alpha: 0, delay: 2000, duration: 600, ease: 'Power2',
    });
  }
}
