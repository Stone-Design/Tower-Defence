// ============================================================
//  SteamForge Defense — Phaser Game Entry Point
// ============================================================

const config = {
  type: Phaser.AUTO,
  width: GW,
  height: GH,
  backgroundColor: '#1a130a',
  parent: 'game-container',
  scene: [
    BootScene,
    LoadingScene,
    MenuScene,
    LevelSelectScene,
    PreLevelScene,
    GameScene,
    LevelCompleteScene,
    GameOverScene,
    AvatarScene,
    ShopScene,
    SettingsScene,
  ],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  audio: {
    disableWebAudio: false,
  },
};

window.game = new Phaser.Game(config);
