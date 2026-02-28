import Phaser from 'phaser';
import { setPacmanDifficulty, pacmanDifficulty } from './MenuScene';

export class PacmanDifficultyScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PacmanDifficultyScene' });
  }

  create(): void {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // 标题
    const title = this.add.text(width / 2, 100, '👻 吃豆人', {
      font: '48px Arial',
      color: '#ffff00',
      fontStyle: 'bold',
    });
    title.setOrigin(0.5, 0.5);

    // 副标题
    const subtitle = this.add.text(width / 2, 160, '选择难度', {
      font: '28px Arial',
      color: '#ffffff',
    });
    subtitle.setOrigin(0.5, 0.5);

    // 难度按钮配置
    const difficulties = [
      { key: 'EASY', name: '简单', color: 0x00ff00, y: 240 },
      { key: 'NORMAL', name: '普通', color: 0xffff00, y: 320 },
      { key: 'HARD', name: '困难', color: 0xff0000, y: 400 },
    ];

    difficulties.forEach(diff => {
      const btn = this.add.rectangle(width / 2, diff.y, 200, 50, diff.color);
      btn.setInteractive({ useHandCursor: true });
      btn.on('pointerover', () => {
        btn.setScale(1.05);
      });
      btn.on('pointerout', () => {
        btn.setScale(1);
      });
      btn.on('pointerdown', () => {
        setPacmanDifficulty(diff.key as 'EASY' | 'NORMAL' | 'HARD');
        this.scene.start('PacmanScene');
      });

      const btnText = this.add.text(width / 2, diff.y, diff.name, {
        font: '24px Arial',
        color: '#000000',
        fontStyle: 'bold',
      });
      btnText.setOrigin(0.5, 0.5);
    });

    // 返回按钮
    const backBtn = this.add.text(20, 20, '← 返回', {
      font: '20px Arial',
      color: '#ffffff',
    });
    backBtn.setInteractive({ useHandCursor: true });
    backBtn.on('pointerdown', () => {
      this.scene.start('MenuScene');
    });

    // 当前难度提示
    const currentDiff = this.add.text(width / 2, 500, `当前难度：${pacmanDifficulty}`, {
      font: '20px Arial',
      color: '#888888',
    });
    currentDiff.setOrigin(0.5, 0.5);
  }
}
