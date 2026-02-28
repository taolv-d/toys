import Phaser from 'phaser';
import { BaseGameScene } from './BaseGameScene';

// 方块形状定义
const TETROMINOES: number[][][] = [
  // I
  [[1, 1, 1, 1]],
  // O
  [
    [1, 1],
    [1, 1],
  ],
  // T
  [
    [0, 1, 0],
    [1, 1, 1],
  ],
  // S
  [
    [0, 1, 1],
    [1, 1, 0],
  ],
  // Z
  [
    [1, 1, 0],
    [0, 1, 1],
  ],
  // J
  [
    [1, 0, 0],
    [1, 1, 1],
  ],
  // L
  [
    [0, 0, 1],
    [1, 1, 1],
  ],
];

const COLORS = [0x00ffff, 0xffff00, 0xff00ff, 0x00ff00, 0xff0000, 0x0000ff, 0xffa500];

export class TetrisScene extends BaseGameScene {
  private gridWidth: number = 10;
  private gridHeight: number = 20;
  private blockSize: number = 25;
  private offsetX: number = 150;
  private offsetY: number = 50;

  private grid: (number | null)[][] = [];
  private currentPiece: number[][] | null = null;
  private currentColor: number = 0;
  private pieceX: number = 0;
  private pieceY: number = 0;
  private nextPiece: number[][] | null = null;
  private nextColor: number = 0;

  private dropInterval: number = 1000;
  private lastDropTime: number = 0;
  private blockGraphics: Phaser.GameObjects.Graphics | null = null;
  private nextGraphics: Phaser.GameObjects.Graphics | null = null;

  constructor() {
    super('TetrisScene');
  }

  create(): void {
    super.init();

    // 添加返回按钮
    this.addBackButton();

    // 创建分数显示
    this.createScoreText(this.offsetX + this.gridWidth * this.blockSize + 20, 50);

    // 初始化网格
    this.grid = Array(this.gridHeight)
      .fill(null)
      .map(() => Array(this.gridWidth).fill(null));

    // 生成新方块
    this.spawnPiece();

    // 绘制边框
    const border = this.add.graphics();
    border.lineStyle(2, 0xffffff);
    border.strokeRect(
      this.offsetX - 2,
      this.offsetY - 2,
      this.gridWidth * this.blockSize + 4,
      this.gridHeight * this.blockSize + 4
    );

    // 下一个方块标签
    this.add.text(this.offsetX + this.gridWidth * this.blockSize + 20, 150, '下一个:', {
      font: '20px Arial',
      color: '#ffffff',
    });

    // 键盘控制
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      this.handleInput(event);
    });
  }

  private handleInput(event: KeyboardEvent): void {
    if (this.isGameOver) {
      if (event.key === ' ') {
        this.scene.restart();
      }
      return;
    }

    switch (event.key) {
      case 'ArrowLeft':
      case 'a':
      case 'A':
        this.movePiece(-1, 0);
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        this.movePiece(1, 0);
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        this.movePiece(0, 1);
        break;
      case 'ArrowUp':
      case 'w':
      case 'W':
        this.rotatePiece();
        break;
      case ' ':
        this.hardDrop();
        break;
      case 'Escape':
        this.scene.start('MenuScene');
        break;
    }
  }

  private spawnPiece(): void {
    if (this.nextPiece === null) {
      const pieceIndex = Math.floor(Math.random() * TETROMINOES.length);
      this.currentPiece = this.clonePiece(TETROMINOES[pieceIndex]);
      this.currentColor = COLORS[pieceIndex];
    } else {
      this.currentPiece = this.nextPiece;
      this.currentColor = this.nextColor;
    }

    const nextIndex = Math.floor(Math.random() * TETROMINOES.length);
    this.nextPiece = this.clonePiece(TETROMINOES[nextIndex]);
    this.nextColor = COLORS[nextIndex];

    this.pieceX = Math.floor((this.gridWidth - this.currentPiece[0].length) / 2);
    this.pieceY = 0;

    // 检查游戏结束
    if (!this.isValidPosition(this.pieceX, this.pieceY, this.currentPiece)) {
      this.gameOver();
    }

    this.renderNextPiece();
  }

  private clonePiece(piece: number[][]): number[][] {
    return piece.map(row => [...row]);
  }

  private isValidPosition(x: number, y: number, piece: number[][]): boolean {
    for (let row = 0; row < piece.length; row++) {
      for (let col = 0; col < piece[row].length; col++) {
        if (piece[row][col]) {
          const newX = x + col;
          const newY = y + row;
          if (newX < 0 || newX >= this.gridWidth || newY >= this.gridHeight) {
            return false;
          }
          if (newY >= 0 && this.grid[newY][newX] !== null) {
            return false;
          }
        }
      }
    }
    return true;
  }

  private movePiece(dx: number, dy: number): boolean {
    if (!this.currentPiece) return false;

    const newX = this.pieceX + dx;
    const newY = this.pieceY + dy;

    if (this.isValidPosition(newX, newY, this.currentPiece)) {
      this.pieceX = newX;
      this.pieceY = newY;
      return true;
    }
    return false;
  }

  private rotatePiece(): void {
    if (!this.currentPiece) return;

    const rows = this.currentPiece.length;
    const cols = this.currentPiece[0].length;
    const rotated: number[][] = [];

    for (let col = 0; col < cols; col++) {
      rotated[col] = [];
      for (let row = rows - 1; row >= 0; row--) {
        rotated[col].push(this.currentPiece[row][col]);
      }
    }

    if (this.isValidPosition(this.pieceX, this.pieceY, rotated)) {
      this.currentPiece = rotated;
    }
  }

  private hardDrop(): void {
    if (!this.currentPiece) return;

    while (this.movePiece(0, 1)) {
      this.updateScore(1);
    }
    this.lockPiece();
  }

  private lockPiece(): void {
    if (!this.currentPiece) return;

    for (let row = 0; row < this.currentPiece.length; row++) {
      for (let col = 0; col < this.currentPiece[row].length; col++) {
        if (this.currentPiece[row][col]) {
          const y = this.pieceY + row;
          const x = this.pieceX + col;
          if (y >= 0) {
            this.grid[y][x] = this.currentColor;
          }
        }
      }
    }

    this.clearLines();
    this.spawnPiece();
  }

  private clearLines(): void {
    let linesCleared = 0;

    for (let row = this.gridHeight - 1; row >= 0; row--) {
      if (this.grid[row].every(cell => cell !== null)) {
        this.grid.splice(row, 1);
        this.grid.unshift(Array(this.gridWidth).fill(null));
        linesCleared++;
        row++; // 重新检查当前行
      }
    }

    if (linesCleared > 0) {
      const points = [0, 100, 300, 500, 800];
      this.updateScore(points[linesCleared] || linesCleared * 100);
      // 加速
      this.dropInterval = Math.max(100, this.dropInterval - 50 * linesCleared);
    }
  }

  update(time: number): void {
    if (this.isGameOver || !this.currentPiece) return;

    if (time - this.lastDropTime > this.dropInterval) {
      this.lastDropTime = time;
      if (!this.movePiece(0, 1)) {
        this.lockPiece();
      }
    }

    this.render();
  }

  private render(): void {
    if (!this.blockGraphics) {
      this.blockGraphics = this.add.graphics();
    }
    this.blockGraphics.clear();

    // 绘制已固定的方块
    for (let row = 0; row < this.gridHeight; row++) {
      for (let col = 0; col < this.gridWidth; col++) {
        if (this.grid[row][col] !== null) {
          this.drawBlock(col, row, this.grid[row][col] as number);
        }
      }
    }

    // 绘制当前方块
    if (this.currentPiece) {
      for (let row = 0; row < this.currentPiece.length; row++) {
        for (let col = 0; col < this.currentPiece[row].length; col++) {
          if (this.currentPiece[row][col]) {
            this.drawBlock(this.pieceX + col, this.pieceY + row, this.currentColor);
          }
        }
      }
    }
  }

  private drawBlock(x: number, y: number, color: number): void {
    if (!this.blockGraphics) return;

    const screenX = this.offsetX + x * this.blockSize;
    const screenY = this.offsetY + y * this.blockSize;

    this.blockGraphics.fillStyle(color);
    this.blockGraphics.fillRect(screenX, screenY, this.blockSize - 1, this.blockSize - 1);

    // 高光效果
    this.blockGraphics.lineStyle(1, 0xffffff, 0.5);
    this.blockGraphics.strokeRect(screenX, screenY, this.blockSize - 1, this.blockSize - 1);
  }

  private renderNextPiece(): void {
    if (!this.nextGraphics) {
      this.nextGraphics = this.add.graphics();
    }
    this.nextGraphics.clear();

    if (!this.nextPiece) return;

    const startX = this.offsetX + this.gridWidth * this.blockSize + 20;
    const startY = 180;
    const size = 20;

    for (let row = 0; row < this.nextPiece.length; row++) {
      for (let col = 0; col < this.nextPiece[row].length; col++) {
        if (this.nextPiece[row][col]) {
          this.nextGraphics.fillStyle(this.nextColor);
          this.nextGraphics.fillRect(
            startX + col * size,
            startY + row * size,
            size - 1,
            size - 1
          );
        }
      }
    }
  }

  private gameOver(): void {
    this.isGameOver = true;
    this.showGameOver(() => {
      this.scene.restart();
    });
  }
}
