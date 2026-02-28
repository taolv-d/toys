import Phaser from 'phaser';

// 全局难度配置
let _pacmanDifficulty: 'EASY' | 'NORMAL' | 'HARD' = 'NORMAL';

export function getPacmanDifficulty(): 'EASY' | 'NORMAL' | 'HARD' {
  return _pacmanDifficulty;
}

export function setPacmanDifficulty(diff: 'EASY' | 'NORMAL' | 'HARD'): void {
  _pacmanDifficulty = diff;
}

export { _pacmanDifficulty as pacmanDifficulty };

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create(): void {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // 标题
    const title = this.add.text(width / 2, 80, '经典游戏合集', {
      font: '48px Arial',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    title.setOrigin(0.5, 0.5);

    // 游戏按钮配置
    const buttonConfig = {
      width: 250,
      height: 60,
      startY: 180,
      gap: 70,
    };

    const games = [
      { key: 'SnakeScene', text: '🐍 贪吃蛇', color: 0x00ff00 },
      { key: 'TetrisScene', text: '🧱 俄罗斯方块', color: 0xff00ff },
      { key: 'Game2048Scene', text: '🔢 2048', color: 0xffa500 },
      { key: 'Match3Scene', text: '💎 三消游戏', color: 0x00ffff },
      { key: 'PacmanDifficultyScene', text: '👻 吃豆人', color: 0xffff00 },
    ];

    // 创建游戏按钮
    games.forEach((game, index) => {
      const y = buttonConfig.startY + index * buttonConfig.gap;
      this.createButton(width / 2, y, game.text, game.color, () => {
        this.scene.start(game.key);
      });
    });

    // 退出提示
    const hint = this.add.text(width / 2, height - 50, '按 ESC 返回主菜单', {
      font: '16px Arial',
      color: '#888888',
    });
    hint.setOrigin(0.5, 0.5);
  }

  private createButton(
    x: number,
    y: number,
    text: string,
    color: number,
    callback: () => void
  ): void {
    const button = this.add.rectangle(x, y, 250, 60, color);
    button.setInteractive({ useHandCursor: true });

    const buttonText = this.add.text(x, y, text, {
      font: '24px Arial',
      color: '#000000',
      fontStyle: 'bold',
    });
    buttonText.setOrigin(0.5, 0.5);

    // 悬停效果
    button.on('pointerover', () => {
      const lighterColor = Phaser.Display.Color.Interpolate.ColorWithColor(
        Phaser.Display.Color.ValueToColor(color),
        Phaser.Display.Color.ValueToColor(0xffffff),
        50,
        100
      );
      button.setFillStyle((lighterColor.r << 16) | (lighterColor.g << 8) | lighterColor.b);
    });

    button.on('pointerout', () => {
      button.setFillStyle(color);
    });

    // 点击效果
    button.on('pointerdown', callback);
  }
}
