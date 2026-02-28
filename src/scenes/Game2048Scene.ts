import Phaser from 'phaser';
import { BaseGameScene } from './BaseGameScene';

export class Game2048Scene extends BaseGameScene {
  private gridSize: number = 4;
  private tileSize: number = 100;
  private tileSpacing: number = 10;
  private offsetX: number = 150;
  private offsetY: number = 80;

  private grid: number[][] = [];
  private tileContainer: Phaser.GameObjects.Container | null = null;
  private tileGraphics: Phaser.GameObjects.Graphics[] = [];
  private tileTexts: Phaser.GameObjects.Text[] = [];

  private colors: Map<number, number> = new Map([
    [2, 0xeee4da],
    [4, 0xede0c8],
    [8, 0xf2b179],
    [16, 0xf59563],
    [32, 0xf67c5f],
    [64, 0xf65e3b],
    [128, 0xedcf72],
    [256, 0xedcc61],
    [512, 0xedc850],
    [1024, 0xedc53f],
    [2048, 0xedc22e],
  ]);

  constructor() {
    super('Game2048Scene');
  }

  create(): void {
    super.init();

    // 添加返回按钮
    this.addBackButton();

    // 创建分数显示
    this.createScoreText(this.offsetX + this.gridSize * (this.tileSize + this.tileSpacing) - this.tileSpacing, 40);

    // 初始化网格
    this.initGrid();

    // 绘制背景
    this.drawBackground();

    // 初始化所有方块和文本
    for (let row = 0; row < this.gridSize; row++) {
      for (let col = 0; col < this.gridSize; col++) {
        const graphics = this.add.graphics();
        const text = this.add.text(0, 0, '', {
          font: '40px Arial',
          color: '#f9f6f2',
          fontStyle: 'bold',
        });
        text.setOrigin(0.5, 0.5);
        text.setDepth(10);

        this.tileGraphics.push(graphics);
        this.tileTexts.push(text);
      }
    }

    // 生成初始方块
    this.spawnTile();
    this.spawnTile();

    // 渲染初始状态
    this.render();

    // 键盘控制
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      this.handleInput(event);
    });
  }

  private initGrid(): void {
    this.grid = Array(this.gridSize)
      .fill(null)
      .map(() => Array(this.gridSize).fill(0));
  }

  private drawBackground(): void {
    const bg = this.add.graphics();
    bg.fillStyle(0xbbada0);
    bg.fillRoundedRect(
      this.offsetX - 10,
      this.offsetY - 10,
      this.gridSize * (this.tileSize + this.tileSpacing) - this.tileSpacing + 20,
      this.gridSize * (this.tileSize + this.tileSpacing) - this.tileSpacing + 20,
      10
    );
  }

  private spawnTile(): void {
    const emptyTiles: { x: number; y: number }[] = [];

    for (let row = 0; row < this.gridSize; row++) {
      for (let col = 0; col < this.gridSize; col++) {
        if (this.grid[row][col] === 0) {
          emptyTiles.push({ x: col, y: row });
        }
      }
    }

    if (emptyTiles.length > 0) {
      const { x, y } = emptyTiles[Math.floor(Math.random() * emptyTiles.length)];
      this.grid[y][x] = Math.random() < 0.9 ? 2 : 4;
    }
  }

  private handleInput(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        this.move('up');
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        this.move('down');
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        this.move('left');
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        this.move('right');
        break;
      case 'Escape':
        this.scene.start('MenuScene');
        break;
    }
  }

  private move(direction: string): void {
    const oldGrid = this.grid.map(row => [...row]);
    let moved = false;
    let scoreGained = 0;

    if (direction === 'left' || direction === 'right') {
      for (let row = 0; row < this.gridSize; row++) {
        const result = this.slideAndMerge(
          this.grid[row],
          direction === 'right'
        );
        scoreGained += result.score;
        if (result.row.join(',') !== oldGrid[row].join(',')) {
          moved = true;
        }
        this.grid[row] = result.row;
      }
    } else {
      for (let col = 0; col < this.gridSize; col++) {
        const column = this.grid.map(row => row[col]);
        const result = this.slideAndMerge(
          column,
          direction === 'down'
        );
        scoreGained += result.score;
        for (let row = 0; row < this.gridSize; row++) {
          if (result.row[row] !== oldGrid[row][col]) {
            moved = true;
          }
          this.grid[row][col] = result.row[row];
        }
      }
    }

    if (moved) {
      this.spawnTile();
      this.updateScore(scoreGained);
      this.render();

      if (this.checkGameOver()) {
        this.showGameOver(() => {
          this.scene.restart();
        });
      }
    }
  }

  private slideAndMerge(
    row: number[],
    reverse: boolean
  ): { row: number[]; score: number } {
    let score = 0;

    if (reverse) {
      row = row.reverse();
    }

    // 移除零
    let filtered = row.filter(n => n !== 0);

    // 合并相同数字
    for (let i = 0; i < filtered.length - 1; i++) {
      if (filtered[i] === filtered[i + 1]) {
        filtered[i] *= 2;
        score += filtered[i];
        filtered.splice(i + 1, 1);
      }
    }

    // 补齐零
    while (filtered.length < this.gridSize) {
      filtered.push(0);
    }

    if (reverse) {
      filtered = filtered.reverse();
    }

    return { row: filtered, score };
  }

  private checkGameOver(): boolean {
    // 检查是否有空格
    for (let row = 0; row < this.gridSize; row++) {
      if (this.grid[row].includes(0)) {
        return false;
      }
    }

    // 检查是否可以合并
    for (let row = 0; row < this.gridSize; row++) {
      for (let col = 0; col < this.gridSize; col++) {
        const current = this.grid[row][col];
        if (
          (col < this.gridSize - 1 && current === this.grid[row][col + 1]) ||
          (row < this.gridSize - 1 && current === this.grid[row + 1][col])
        ) {
          return false;
        }
      }
    }

    return true;
  }

  private render(): void {
    for (let row = 0; row < this.gridSize; row++) {
      for (let col = 0; col < this.gridSize; col++) {
        const index = row * this.gridSize + col;
        const value = this.grid[row][col];
        const x = this.offsetX + col * (this.tileSize + this.tileSpacing);
        const y = this.offsetY + row * (this.tileSize + this.tileSpacing);

        const graphics = this.tileGraphics[index];
        const text = this.tileTexts[index];

        if (value !== 0) {
          const color = this.colors.get(value) || 0x3c3a32;
          graphics.clear();
          graphics.fillStyle(color);
          graphics.fillRoundedRect(x, y, this.tileSize, this.tileSize, 5);

          const fontSize = value >= 1000 ? 32 : 40;
          const textColor = value <= 4 ? '#776e65' : '#f9f6f2';

          text.setText(value.toString());
          text.setFontSize(fontSize);
          text.setColor(textColor);
          text.setPosition(x + this.tileSize / 2, y + this.tileSize / 2);
          text.setVisible(true);
        } else {
          graphics.clear();
          text.setVisible(false);
        }
      }
    }
  }
}
