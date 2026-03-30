/**
 * AvatarScene.js
 * Full avatar customization screen with category tabs and live preview.
 */
var AvatarScene = new Phaser.Class({
    Extends: Phaser.Scene,

    initialize: function AvatarScene() {
        Phaser.Scene.call(this, { key: 'AvatarScene' });
    },

    create: function () {
        var save = SaveSystem.load();
        this.avatarState = Object.assign({
            base: 'base_default', hat: 'hat_none', goggles: 'goggles_none',
            outfit: 'outfit_default', accessory: 'acc_none'
        }, save.avatar || {});
        this.highestLevel = save.highestLevel || 0;
        this.categories = ['base', 'hat', 'goggles', 'outfit', 'accessory'];
        this.activeCategory = 'base';
        this.optionObjects = [];

        // Background
        this.add.rectangle(GW / 2, GH / 2, GW, GH, COLORS.bgDark);

        // Left panel — avatar preview
        this._drawPreviewPanel();

        // Right panel — options
        this._drawOptionsPanel();

        // Category tabs
        this._drawTabs();

        // Populate initial tab
        this._populateOptions();

        // Save and Back buttons
        var scene = this;
        this._createButton(160, GH - 50, 140, 40, 'Back', COLORS.panelBorder, function () {
            scene.scene.start('MenuScene');
        });
        this._createButton(340, GH - 50, 140, 40, 'Save', 0x4a7a2e, function () {
            var s = SaveSystem.load();
            s.avatar = scene.avatarState;
            SaveSystem.save(s);
            scene._showSaveConfirm();
        });
    },

    _drawPreviewPanel: function () {
        // Left panel background
        this.add.rectangle(200, 300, 340, 420, COLORS.panelBg);
        this.add.rectangle(200, 300, 344, 424, COLORS.panelBorder).setDepth(0).setStrokeStyle(2, COLORS.panelBorder);
        this.add.rectangle(200, 300, 340, 420, COLORS.panelBg).setDepth(1);

        this.add.text(200, 105, 'PREVIEW', {
            fontFamily: 'Georgia, serif', fontSize: '18px', color: '#f5c842'
        }).setOrigin(0.5).setDepth(2);

        this.previewGroup = this.add.group();
        this._updatePreview();
    },

    _updatePreview: function () {
        if (this.previewGroup) {
            this.previewGroup.clear(true, true);
        }

        var cx = 200;
        var cy = 300;

        // Find items by ID
        var baseItem = this._findItem('base', this.avatarState.base);
        var hatItem = this._findItem('hat', this.avatarState.hat);
        var gogglesItem = this._findItem('goggles', this.avatarState.goggles);
        var outfitItem = this._findItem('outfit', this.avatarState.outfit);
        var accItem = this._findItem('accessory', this.avatarState.accessory);

        var baseColor = baseItem ? baseItem.color : 0xd4a574;

        // Body / outfit
        var outfitColor = outfitItem && outfitItem.color ? outfitItem.color : 0x6b5b4f;
        var body = this.add.rectangle(cx, cy + 60, 80, 100, outfitColor).setDepth(3);
        this.previewGroup.add(body);

        // Head
        var head = this.add.circle(cx, cy - 30, 45, baseColor).setDepth(4);
        this.previewGroup.add(head);

        // Eyes
        var eyeL = this.add.circle(cx - 15, cy - 35, 5, 0x333333).setDepth(5);
        var eyeR = this.add.circle(cx + 15, cy - 35, 5, 0x333333).setDepth(5);
        this.previewGroup.add(eyeL);
        this.previewGroup.add(eyeR);

        // Hat
        if (hatItem && hatItem.color) {
            var hat = this.add.rectangle(cx, cy - 75, 70, 25, hatItem.color).setDepth(6);
            var hatBrim = this.add.rectangle(cx, cy - 62, 90, 8, hatItem.color).setDepth(6);
            this.previewGroup.add(hat);
            this.previewGroup.add(hatBrim);
        }

        // Goggles
        if (gogglesItem && gogglesItem.color) {
            var goggleL = this.add.circle(cx - 18, cy - 38, 12, gogglesItem.color).setDepth(7);
            var goggleR = this.add.circle(cx + 18, cy - 38, 12, gogglesItem.color).setDepth(7);
            var band = this.add.rectangle(cx, cy - 38, 60, 5, 0x555555).setDepth(6);
            this.previewGroup.add(goggleL);
            this.previewGroup.add(goggleR);
            this.previewGroup.add(band);
        }

        // Accessory
        if (accItem && accItem.color) {
            var acc = this.add.star(cx + 60, cy - 10, 5, 8, 16, accItem.color).setDepth(7);
            this.previewGroup.add(acc);
        }
    },

    _findItem: function (category, id) {
        var options = AVATAR_OPTIONS[category] || [];
        for (var i = 0; i < options.length; i++) {
            if (options[i].id === id) return options[i];
        }
        return null;
    },

    _drawOptionsPanel: function () {
        this.add.rectangle(800, 360, 560, 600, COLORS.panelBg).setDepth(1);
        this.add.rectangle(800, 360, 564, 604, COLORS.panelBorder).setDepth(0);
    },

    _drawTabs: function () {
        var scene = this;
        var labels = ['Base', 'Hat', 'Goggles', 'Outfit', 'Accessory'];
        this.tabButtons = [];

        for (var i = 0; i < labels.length; i++) {
            (function (idx) {
                var tx = 570 + idx * 105;
                var ty = 80;
                var bg = scene.add.rectangle(tx, ty, 95, 32, COLORS.panelBorder).setDepth(2)
                    .setInteractive({ useHandCursor: true });
                var txt = scene.add.text(tx, ty, labels[idx], {
                    fontFamily: 'Georgia, serif', fontSize: '14px', color: '#ffffff'
                }).setOrigin(0.5).setDepth(3);

                bg.on('pointerdown', function () {
                    scene.activeCategory = scene.categories[idx];
                    scene._updateTabHighlights();
                    scene._populateOptions();
                });

                scene.tabButtons.push({ bg: bg, txt: txt, cat: scene.categories[idx] });
            })(i);
        }
        this._updateTabHighlights();
    },

    _updateTabHighlights: function () {
        for (var i = 0; i < this.tabButtons.length; i++) {
            var tab = this.tabButtons[i];
            if (tab.cat === this.activeCategory) {
                tab.bg.setFillStyle(COLORS.gold, 1);
                tab.txt.setColor('#1a0f08');
            } else {
                tab.bg.setFillStyle(COLORS.panelBorder, 1);
                tab.txt.setColor('#ffffff');
            }
        }
    },

    _populateOptions: function () {
        // Clear old options
        for (var i = 0; i < this.optionObjects.length; i++) {
            this.optionObjects[i].destroy();
        }
        this.optionObjects = [];

        var options = AVATAR_OPTIONS[this.activeCategory] || [];
        var scene = this;
        var cols = 4;
        var cellSize = 110;
        var startX = 590;
        var startY = 130;
        var currentId = this.avatarState[this.activeCategory];

        for (var i = 0; i < options.length; i++) {
            (function (item, idx) {
                var col = idx % cols;
                var row = Math.floor(idx / cols);
                var ix = startX + col * cellSize;
                var iy = startY + row * (cellSize + 10);
                var locked = scene.highestLevel < (item.unlockLevel || 0);
                var isEquipped = currentId === item.id;

                // Card background
                var borderColor = isEquipped ? COLORS.gold : 0x3a3020;
                var border = scene.add.rectangle(ix, iy, cellSize - 6, cellSize - 6, borderColor).setDepth(2);
                var card = scene.add.rectangle(ix, iy, cellSize - 12, cellSize - 12, 0x2a2018).setDepth(3);
                scene.optionObjects.push(border, card);

                // Color swatch or preview
                var swatchColor = item.color || 0x888888;
                var swatch = scene.add.circle(ix, iy - 12, 22, swatchColor).setDepth(4);
                scene.optionObjects.push(swatch);

                // Name
                var name = scene.add.text(ix, iy + 28, item.name, {
                    fontFamily: 'Georgia, serif', fontSize: '11px', color: locked ? '#665540' : '#ffffff',
                    align: 'center', wordWrap: { width: cellSize - 20 }
                }).setOrigin(0.5).setDepth(4);
                scene.optionObjects.push(name);

                if (locked) {
                    // Lock overlay
                    var lockOverlay = scene.add.rectangle(ix, iy, cellSize - 12, cellSize - 12, 0x000000, 0.5).setDepth(5);
                    scene.optionObjects.push(lockOverlay);
                    var lockTxt = scene.add.text(ix, iy - 5, '\uD83D\uDD12', {
                        fontSize: '24px'
                    }).setOrigin(0.5).setDepth(6);
                    var lvlTxt = scene.add.text(ix, iy + 18, 'Lv ' + item.unlockLevel, {
                        fontFamily: 'Georgia, serif', fontSize: '11px', color: '#b8864e'
                    }).setOrigin(0.5).setDepth(6);
                    scene.optionObjects.push(lockTxt, lvlTxt);
                } else {
                    // Interactive
                    card.setInteractive({ useHandCursor: true });
                    card.on('pointerover', function () { card.setFillStyle(0x3a3020, 1); });
                    card.on('pointerout', function () { card.setFillStyle(0x2a2018, 1); });
                    card.on('pointerdown', function () {
                        scene.avatarState[scene.activeCategory] = item.id;
                        scene._populateOptions();
                        scene._updatePreview();
                    });
                }
            })(options[i], i);
        }
    },

    _createButton: function (x, y, w, h, label, color, callback) {
        this.add.rectangle(x, y, w + 4, h + 4, COLORS.gold, 0.4).setDepth(8);
        var btn = this.add.rectangle(x, y, w, h, color).setDepth(9).setInteractive({ useHandCursor: true });
        this.add.text(x, y, label, {
            fontFamily: 'Georgia, serif', fontSize: '15px', color: '#ffffff'
        }).setOrigin(0.5).setDepth(10);
        btn.on('pointerover', function () { btn.setFillStyle(color, 0.7); });
        btn.on('pointerout', function () { btn.setFillStyle(color, 1); });
        btn.on('pointerdown', callback);
        return btn;
    },

    _showSaveConfirm: function () {
        var txt = this.add.text(260, GH - 90, 'Saved!', {
            fontFamily: 'Georgia, serif', fontSize: '16px', color: '#4caf50'
        }).setOrigin(0.5).setDepth(10);
        this.tweens.add({
            targets: txt, alpha: 0, duration: 1200, delay: 600,
            onComplete: function () { txt.destroy(); }
        });
    }
});
