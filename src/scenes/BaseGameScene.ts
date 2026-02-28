import Phaser from 'phaser';

// 游戏场景基类
export abstract class BaseGameScene extends Phaser.Scene {
  protected scoreText!: Phaser.GameObjects.Text;
  protected score: number = 0;
  protected isGameOver: boolean = false;

  constructor(key: string) {
    super({ key });
  }

  init(): void {
    this.score = 0;
    this.isGameOver = false;
  }

  protected createScoreText(x: number, y: number): void {
    this.scoreText = this.add.text(x, y, '分数：0', {
      font: '24px Arial',
      color: '#ffffff',
    });
  }

  protected updateScore(points: number): void {
    this.score += points;
    this.scoreText.setText(`分数：${this.score}`);
  }

  protected showGameOver(restartCallback: () => void): void {
    this.isGameOver = true;

    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // 半透明背景
    const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7);
    overlay.setDepth(100);

    // 游戏结束文本
    const gameOverText = this.add.text(width / 2, height / 2 - 50, '游戏结束', {
      font: '48px Arial',
      color: '#ff0000',
      fontStyle: 'bold',
    });
    gameOverText.setOrigin(0.5, 0.5);
    gameOverText.setDepth(101);

    // 最终分数
    const finalScoreText = this.add.text(width / 2, height / 2 + 20, `最终分数：${this.score}`, {
      font: '28px Arial',
      color: '#ffffff',
    });
    finalScoreText.setOrigin(0.5, 0.5);
    finalScoreText.setDepth(101);

    // 重新开始按钮
    const restartBtn = this.add.rectangle(width / 2, height / 2 + 100, 200, 50, 0x00ff00);
    restartBtn.setInteractive({ useHandCursor: true });
    restartBtn.setDepth(101);

    const restartText = this.add.text(width / 2, height / 2 + 100, '重新开始', {
      font: '20px Arial',
      color: '#000000',
      fontStyle: 'bold',
    });
    restartText.setOrigin(0.5, 0.5);
    restartText.setDepth(102);

    restartBtn.on('pointerdown', restartCallback);

    // ESC 返回菜单
    this.input.keyboard?.once('keydown-ESC', () => {
      this.scene.start('MenuScene');
    });
  }

  protected addBackButton(): void {
    const backBtn = this.add.text(20, 20, '← 返回', {
      font: '20px Arial',
      color: '#ffffff',
    });
    backBtn.setInteractive({ useHandCursor: true });
    backBtn.on('pointerdown', () => {
      this.scene.start('MenuScene');
    });
  }
}
