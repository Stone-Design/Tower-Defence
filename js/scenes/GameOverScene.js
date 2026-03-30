/**
 * GameOverScene.js
 * Displayed when the player loses all lives.
 * Offers crystal-based continue, retry, or return to menu.
 */
var GameOverScene = new Phaser.Class({
    Extends: Phaser.Scene,

    initialize: function GameOverScene() {
        Phaser.Scene.call(this, { key: 'GameOverScene' });
    },

    init: function (data) {
        this.levelNum = data.levelNum || 1;
        this.wavesCompleted = data.wavesCompleted || 0;
        this.totalWaves = data.totalWaves || 1;
        this.gearsEarned = data.gearsEarned || 0;
    },

    create: function () {
        var cx = GW / 2;
        var cy = GH / 2;
        var save = SaveSystem.load();
        var crystals = save.crystals || 0;
        var canContinue = crystals >= 30;

        // Dark overlay with red tint
        this.add.rectangle(cx, cy, GW, GH, 0x000000, 0.7).setDepth(0);
        this.add.rectangle(cx, cy, GW, GH, 0xe03c3c, 0.08).setDepth(0);

        // Panel
        var panelW = 480;
        var panelH = 380;
        this.add.rectangle(cx, cy, panelW + 6, panelH + 6, 0x8b2020, 1).setDepth(1);
        this.add.rectangle(cx, cy, panelW, panelH, COLORS.panelBg, 1).setDepth(1);
        this.add.rectangle(cx, cy - panelH / 2 + 2, panelW, 4, COLORS.red, 1).setDepth(2);
        this.add.rectangle(cx, cy + panelH / 2 - 2, panelW, 4, COLORS.red, 1).setDepth(2);

        // Title
        var topY = cy - panelH / 2 + 50;
        this.add.text(cx, topY, 'DEFENSES BREACHED', {
            fontFamily: 'Georgia, serif', fontSize: '30px', color: '#e03c3c',
            stroke: '#4a0f0f', strokeThickness: 3
        }).setOrigin(0.5).setDepth(3);

        // Wave info
        this.add.text(cx, topY + 45, 'Wave Reached: ' + this.wavesCompleted + ' / ' + this.totalWaves, {
            fontFamily: 'Georgia, serif', fontSize: '18px', color: '#ffffff'
        }).setOrigin(0.5).setDepth(3);

        // Gears earned
        var gearsY = topY + 80;
        this.add.image(cx - 60, gearsY, 'icon_gear').setScale(0.7).setDepth(3);
        this.add.text(cx - 35, gearsY, 'Gears Salvaged: ' + this.gearsEarned, {
            fontFamily: 'Georgia, serif', fontSize: '16px', color: '#b8864e'
        }).setOrigin(0, 0.5).setDepth(3);

        // Divider
        this.add.rectangle(cx, gearsY + 35, panelW - 60, 2, COLORS.panelBorder, 0.5).setDepth(2);

        // Continue button (costs crystals)
        var btnStartY = gearsY + 70;
        var scene = this;

        var continueColor = canContinue ? 0x2a6e9e : 0x3a3020;
        var continueBtn = this._createButton(cx, btnStartY, 260, 44, '', continueColor, function () {
            if (!canContinue) return;
            if (SaveSystem.spendCrystals(30)) {
                scene.scene.start('GameScene', {
                    levelNum: scene.levelNum,
                    continuedFromWave: scene.wavesCompleted,
                    fullLives: true
                });
            }
        });

        // Continue label with crystal icon
        var contLabel = canContinue ? 'Continue  (30 \u25C6)' : 'Need 30 \u25C6';
        var contColor = canContinue ? '#7ecfff' : '#665540';
        this.add.text(cx, btnStartY, contLabel, {
            fontFamily: 'Georgia, serif', fontSize: '16px', color: contColor
        }).setOrigin(0.5).setDepth(4);

        if (!canContinue) {
            continueBtn.setAlpha(0.5);
            continueBtn.disableInteractive();
        }

        // Retry button
        this._createButton(cx, btnStartY + 56, 260, 44, 'Retry Level', COLORS.panelBorder, function () {
            scene.scene.start('GameScene', { levelNum: scene.levelNum });
        });

        // Main Menu button
        this._createButton(cx, btnStartY + 112, 260, 44, 'Main Menu', COLORS.panelBorder, function () {
            scene.scene.start('MenuScene');
        });

        // Crystal count display
        this.add.image(cx + panelW / 2 - 70, cy - panelH / 2 + 20, 'icon_crystal').setScale(0.5).setDepth(3);
        this.add.text(cx + panelW / 2 - 50, cy - panelH / 2 + 20, '' + crystals, {
            fontFamily: 'Georgia, serif', fontSize: '14px', color: '#7ecfff'
        }).setOrigin(0, 0.5).setDepth(3);

        // Fade in
        this.cameras.main.setAlpha(0);
        this.tweens.add({ targets: this.cameras.main, alpha: 1, duration: 400 });
    },

    _createButton: function (x, y, w, h, label, color, callback) {
        var border = this.add.rectangle(x, y, w + 4, h + 4, COLORS.gold, 0.4).setDepth(2);
        var btn = this.add.rectangle(x, y, w, h, color, 1).setDepth(3).setInteractive({ useHandCursor: true });
        if (label) {
            this.add.text(x, y, label, {
                fontFamily: 'Georgia, serif', fontSize: '16px', color: '#ffffff'
            }).setOrigin(0.5).setDepth(4);
        }
        btn.on('pointerover', function () { btn.setFillStyle(color, 0.7); });
        btn.on('pointerout', function () { btn.setFillStyle(color, 1); });
        btn.on('pointerdown', callback);
        return btn;
    }
});
