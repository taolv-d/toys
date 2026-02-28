import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    // 加载进度条背景
    const progressBar = this.add.graphics();
    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x222222, 0.8);
    progressBox.fillRect(250, 270, 300, 50);

    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // 加载文本
    const loadingText = this.make.text({
      x: width / 2,
      y: height / 2 - 50,
      text: '加载中...',
      style: {
        font: '24px Arial',
        color: '#ffffff',
      },
    });
    loadingText.setOrigin(0.5, 0.5);

    // 更新进度条
    this.load.on('progress', (value: number) => {
      progressBar.clear();
      progressBar.fillStyle(0x00ff00, 1);
      progressBar.fillRect(260, 280, 280 * value, 30);
    });

    // 加载完成后清理
    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
    });
  }

  create(): void {
    this.scene.start('MenuScene');
  }
}
