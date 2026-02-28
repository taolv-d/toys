import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { SnakeScene } from './scenes/SnakeScene';
import { TetrisScene } from './scenes/TetrisScene';
import { Game2048Scene } from './scenes/Game2048Scene';
import { Match3Scene } from './scenes/Match3Scene';
import { PacmanScene } from './scenes/PacmanScene';
import { PacmanDifficultyScene } from './scenes/PacmanDifficultyScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.CANVAS,
  width: 800,
  height: 600,
  parent: 'game-container',
  backgroundColor: '#1a1a2e',
  scene: [
    BootScene,
    MenuScene,
    SnakeScene,
    TetrisScene,
    Game2048Scene,
    Match3Scene,
    PacmanDifficultyScene,
    PacmanScene,
  ],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
};

const game = new Phaser.Game(config);

// 调试：检查 Phaser 是否加载成功
console.log('Phaser version:', Phaser.VERSION);
console.log('Game created:', game);

game.events.on('ready', () => {
  console.log('Game is ready!');
});

game.events.on('contextlost', () => {
  console.error('WebGL context lost!');
});
