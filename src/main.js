import Phaser from 'phaser';
import { WIDTH, HEIGHT } from './ui/theme.js';
import BootScene from './scenes/BootScene.js';
import TitleScene from './scenes/TitleScene.js';
import CutsceneScene from './scenes/CutsceneScene.js';
import LevelScene from './scenes/LevelScene.js';
import BattleScene from './scenes/BattleScene.js';
import EndScene from './scenes/EndScene.js';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: WIDTH,
  height: HEIGHT,
  backgroundColor: '#1b1410',
  pixelArt: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { activePointers: 3 },
  audio: { noAudio: true }, // suara dibuat sendiri di src/audio/sound.js
  physics: { default: 'arcade', arcade: { debug: false } },
  scene: [BootScene, TitleScene, CutsceneScene, LevelScene, BattleScene, EndScene],
});

// Untuk pengujian otomatis di browser.
window.__game = game;
