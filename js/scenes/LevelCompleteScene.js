/**
 * LevelCompleteScene.js
 * Displayed after successfully completing a level.
 * Shows star rating, gears earned, and navigation options.
 */
var LevelCompleteScene = new Phaser.Class({
    Extends: Phaser.Scene,

    initialize: function LevelCompleteScene() {
        Phaser.Scene.call(this, { key: 'LevelCompleteScene' });
    },

    init: function (data) {
        this.levelNum = data.levelNum || 1;
        this.livesRemaining = data.livesRemaining || 0;
        this.startLives = data.startLives || 20;
        this.gearsEarned = data.gearsEarned || 0;
    },

    create: function () {
        var cx = GW / 2;
        var cy = GH / 2;
        var isFinalLevel = this.levelNum >= 500;
        var isBossLevel = this.levelNum % 10 === 0;
        var lifePercent = this.startLives > 0 ? this.livesRemaining / this.startLives : 0;
        var stars = lifePercent >= 1 ? 3 : lifePercent >= 0.5 ? 2 : 1;
        var bossBonus = isBossLevel ? Math.floor(this.gearsEarned * 0.5) : 0;
        var totalGears = this.gearsEarned + bossBonus;

        // Persist progress
        SaveSystem.recordLevelComplete(this.levelNum, stars, totalGears);

        // Dark overlay
        this.add.rectangle(cx, cy, GW, GH, 0x000000, 0.75).setDepth(0);

        // Decorative border panel
        var panelW = 520;
        var panelH = isFinalLevel ? 440 : 400;
        var panelY = cy - 10;
        this.add.rectangle(cx, panelY, panelW + 8, panelH + 8, COLORS.panelBorder, 1).setDepth(1);
        this.add.rectangle(cx, panelY, panelW, panelH, COLORS.panelBg, 1).setDepth(1);
        this.add.rectangle(cx, panelY - panelH / 2 + 2, panelW, 4, COLORS.gold, 1).setDepth(2);
        this.add.rectangle(cx, panelY + panelH / 2 - 2, panelW, 4, COLORS.gold, 1).setDepth(2);

        // Title
        var titleY = panelY - panelH / 2 + 45;
        if (isFinalLevel) {
            this.add.text(cx, titleY - 10, 'CONGRATULATIONS!', {
                fontFamily: 'Georgia, serif', fontSize: '32px', color: '#f5c842',
                stroke: '#7a5c3c', strokeThickness: 3
            }).setOrigin(0.5).setDepth(3);
            this.add.text(cx, titleY + 25, "You've conquered SteamForge!", {
                fontFamily: 'Georgia, serif', fontSize: '18px', color: '#ffe48a'
            }).setOrigin(0.5).setDepth(3);
            titleY += 20;
        } else {
            this.add.text(cx, titleY, 'LEVEL COMPLETE', {
                fontFamily: 'Georgia, serif', fontSize: '34px', color: '#f5c842',
                stroke: '#7a5c3c', strokeThickness: 3
            }).setOrigin(0.5).setDepth(3);
        }

        // Level number
        this.add.text(cx, titleY + 35, 'Level ' + this.levelNum, {
            fontFamily: 'Georgia, serif', fontSize: '18px', color: '#b8864e'
        }).setOrigin(0.5).setDepth(3);

        // Star display
        var starY = titleY + 75;
        for (var i = 0; i < 3; i++) {
            var starX = cx + (i - 1) * 56;
            var texKey = i < stars ? 'star_full' : 'star_empty';
            var starImg = this.add.image(starX, starY, texKey).setDepth(3);
            starImg.setScale(1.2);
            if (i < stars) {
                this.tweens.add({
                    targets: starImg, scaleX: 1.4, scaleY: 1.4,
                    duration: 300, delay: i * 200, yoyo: true, ease: 'Back.easeOut'
                });
            }
        }

        // Gears earned
        var infoY = starY + 50;
        this.add.image(cx - 80, infoY, 'icon_gear').setScale(0.8).setDepth(3);
        this.add.text(cx - 55, infoY, 'Gears Earned: ' + this.gearsEarned, {
            fontFamily: 'Georgia, serif', fontSize: '18px', color: '#ffffff'
        }).setOrigin(0, 0.5).setDepth(3);

        // Boss bonus
        if (isBossLevel && bossBonus > 0) {
            infoY += 30;
            this.add.text(cx - 55, infoY, 'Boss Bonus: +' + bossBonus, {
                fontFamily: 'Georgia, serif', fontSize: '16px', color: '#f5c842'
            }).setOrigin(0, 0.5).setDepth(3);
        }

        // Lives remaining
        infoY += 30;
        this.add.image(cx - 80, infoY, 'icon_heart').setScale(0.7).setDepth(3);
        this.add.text(cx - 55, infoY, 'Lives: ' + this.livesRemaining + ' / ' + this.startLives, {
            fontFamily: 'Georgia, serif', fontSize: '16px', color: '#b8864e'
        }).setOrigin(0, 0.5).setDepth(3);

        // Buttons
        var btnY = panelY + panelH / 2 - 55;
        var scene = this;

        this._createButton(cx - 160, btnY, 130, 40, 'Main Menu', COLORS.panelBorder, function () {
            scene.scene.start('MenuScene');
        });

        this._createButton(cx, btnY, 130, 40, 'Replay', COLORS.panelBorder, function () {
            scene.scene.start('GameScene', { levelNum: scene.levelNum });
        });

        if (!isFinalLevel) {
            this._createButton(cx + 160, btnY, 130, 40, 'Next Level', 0x4a7a2e, function () {
                scene.scene.start('PreLevelScene', { levelNum: scene.levelNum + 1 });
            });
        }

        // Fade in
        this.cameras.main.setAlpha(0);
        this.tweens.add({ targets: this.cameras.main, alpha: 1, duration: 400 });
    },

    _createButton: function (x, y, w, h, label, color, callback) {
        var btn = this.add.rectangle(x, y, w, h, color, 1).setDepth(3).setInteractive({ useHandCursor: true });
        var border = this.add.rectangle(x, y, w + 4, h + 4, COLORS.gold, 1).setDepth(2);
        var txt = this.add.text(x, y, label, {
            fontFamily: 'Georgia, serif', fontSize: '15px', color: '#ffffff'
        }).setOrigin(0.5).setDepth(4);

        btn.on('pointerover', function () { btn.setFillStyle(0xffffff, 0.15); txt.setColor('#f5c842'); });
        btn.on('pointerout', function () { btn.setFillStyle(color, 1); txt.setColor('#ffffff'); });
        btn.on('pointerdown', callback);
        return btn;
    }
});
