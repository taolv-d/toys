import Phaser from 'phaser';
import { BaseGameScene } from './BaseGameScene';

export class Match3Scene extends BaseGameScene {
  private gridWidth: number = 8;
  private gridHeight: number = 8;
  private tileSize: number = 60;
  private offsetX: number = 140;
  private offsetY: number = 80;

  private grid: (number | null)[][] = [];
  private gemTypes: number = 6;
  private selectedTile: { x: number; y: number } | null = null;
  private isAnimating: boolean = false;

  private colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff];
  private tileGraphics: Phaser.GameObjects.Graphics | null = null;
  private selectionGraphics: Phaser.GameObjects.Graphics | null = null;

  constructor() {
    super('Match3Scene');
  }

  create(): void {
    super.init();

    // 添加返回按钮
    this.addBackButton();

    // 创建分数显示
    this.createScoreText(this.offsetX + this.gridWidth * this.tileSize + 20, 50);

    // 初始化网格
    this.initGrid();

    // 消除初始匹配
    this.removeInitialMatches();

    // 绘制背景
    const bg = this.add.graphics();
    bg.fillStyle(0x2a2a4a);
    bg.fillRoundedRect(
      this.offsetX - 10,
      this.offsetY - 10,
      this.gridWidth * this.tileSize + 20,
      this.gridHeight * this.tileSize + 20,
      10
    );

    // 鼠标点击
    this.input.on('gameobjectdown', (pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject) => {
      const tile = gameObject as Phaser.GameObjects.Rectangle;
      const col = tile.getData('col');
      const row = tile.getData('row');
      this.handleTileClick(col, row);
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const worldX = pointer.x - this.offsetX;
      const worldY = pointer.y - this.offsetY;

      if (
        worldX >= 0 &&
        worldX < this.gridWidth * this.tileSize &&
        worldY >= 0 &&
        worldY < this.gridHeight * this.tileSize
      ) {
        const col = Math.floor(worldX / this.tileSize);
        const row = Math.floor(worldY / this.tileSize);
        this.handleTileClick(col, row);
      } else if (!this.isTileClicked(worldX, worldY)) {
        this.deselect();
      }
    });
  }

  private isTileClicked(worldX: number, worldY: number): boolean {
    if (this.selectedTile === null) return false;
    const tileX = this.selectedTile.x * this.tileSize;
    const tileY = this.selectedTile.y * this.tileSize;
    return (
      worldX >= tileX &&
      worldX < tileX + this.tileSize &&
      worldY >= tileY &&
      worldY < tileY + this.tileSize
    );
  }

  private initGrid(): void {
    this.grid = Array(this.gridHeight)
      .fill(null)
      .map(() => Array(this.gridWidth).fill(null));

    for (let row = 0; row < this.gridHeight; row++) {
      for (let col = 0; col < this.gridWidth; col++) {
        this.grid[row][col] = Math.floor(Math.random() * this.gemTypes);
      }
    }
  }

  private removeInitialMatches(): void {
    let hasMatches = true;
    while (hasMatches) {
      hasMatches = false;
      for (let row = 0; row < this.gridHeight; row++) {
        for (let col = 0; col < this.gridWidth; col++) {
          const current = this.grid[row][col];
          if (current === null) continue;

          // 检查横向
          if (
            col >= 2 &&
            this.grid[row][col - 1] === current &&
            this.grid[row][col - 2] === current
          ) {
            this.grid[row][col] = Math.floor(Math.random() * this.gemTypes);
            hasMatches = true;
          }

          // 检查纵向
          if (
            row >= 2 &&
            this.grid[row - 1][col] === current &&
            this.grid[row - 2][col] === current
          ) {
            this.grid[row][col] = Math.floor(Math.random() * this.gemTypes);
            hasMatches = true;
          }
        }
      }
    }
  }

  private handleTileClick(col: number, row: number): void {
    if (this.isAnimating) return;

    if (this.selectedTile === null) {
      this.selectedTile = { x: col, y: row };
      this.renderSelection();
    } else {
      const dx = Math.abs(col - this.selectedTile.x);
      const dy = Math.abs(row - this.selectedTile.y);

      if (dx + dy === 1) {
        // 相邻，交换
        this.swapTiles(this.selectedTile, { x: col, y: row });
      } else if (col === this.selectedTile.x && row === this.selectedTile.y) {
        // 点击同一个，取消选择
        this.deselect();
      } else {
        // 选择新的
        this.selectedTile = { x: col, y: row };
        this.renderSelection();
      }
    }
  }

  private async swapTiles(pos1: { x: number; y: number }, pos2: { x: number; y: number }): Promise<void> {
    this.isAnimating = true;
    this.deselect();

    // 交换数据
    const temp = this.grid[pos1.y][pos1.x];
    this.grid[pos1.y][pos1.x] = this.grid[pos2.y][pos2.x];
    this.grid[pos2.y][pos2.x] = temp;

    this.render();

    // 检查是否有匹配
    const matches = this.findMatches();

    if (matches.length > 0) {
      await this.processMatches(matches);
    } else {
      // 没有匹配，换回来
      await this.sleep(200);
      const temp2 = this.grid[pos1.y][pos1.x];
      this.grid[pos1.y][pos1.x] = this.grid[pos2.y][pos2.x];
      this.grid[pos2.y][pos2.x] = temp2;
      this.render();
    }

    this.isAnimating = false;
  }

  private findMatches(): { x: number; y: number }[] {
    const matched = new Set<string>();

    // 横向检查
    for (let row = 0; row < this.gridHeight; row++) {
      for (let col = 0; col < this.gridWidth - 2; col++) {
        const current = this.grid[row][col];
        if (current === null) continue;

        if (
          this.grid[row][col + 1] === current &&
          this.grid[row][col + 2] === current
        ) {
          matched.add(`${col},${row}`);
          matched.add(`${col + 1},${row}`);
          matched.add(`${col + 2},${row}`);
        }
      }
    }

    // 纵向检查
    for (let row = 0; row < this.gridHeight - 2; row++) {
      for (let col = 0; col < this.gridWidth; col++) {
        const current = this.grid[row][col];
        if (current === null) continue;

        if (
          this.grid[row + 1][col] === current &&
          this.grid[row + 2][col] === current
        ) {
          matched.add(`${col},${row}`);
          matched.add(`${col},${row + 1}`);
          matched.add(`${col},${row + 2}`);
        }
      }
    }

    return Array.from(matched).map(s => {
      const [x, y] = s.split(',').map(Number);
      return { x, y };
    });
  }

  private async processMatches(matches: { x: number; y: number }[]): Promise<void> {
    // 计算分数
    this.updateScore(matches.length * 10);

    // 消除
    for (const match of matches) {
      this.grid[match.y][match.x] = null;
    }
    this.render();

    await this.sleep(200);

    // 下落
    this.applyGravity();
    this.render();

    await this.sleep(200);

    // 填充顶部
    this.fillTop();
    this.render();

    await this.sleep(200);

    // 检查是否有新的匹配（连击）
    const newMatches = this.findMatches();
    if (newMatches.length > 0) {
      await this.processMatches(newMatches);
    }
  }

  private applyGravity(): void {
    for (let col = 0; col < this.gridWidth; col++) {
      let writePos = this.gridHeight - 1;
      for (let row = this.gridHeight - 1; row >= 0; row--) {
        if (this.grid[row][col] !== null) {
          this.grid[writePos][col] = this.grid[row][col];
          if (writePos !== row) {
            this.grid[row][col] = null;
          }
          writePos--;
        }
      }
    }
  }

  private fillTop(): void {
    for (let col = 0; col < this.gridWidth; col++) {
      for (let row = 0; row < this.gridHeight; row++) {
        if (this.grid[row][col] === null) {
          this.grid[row][col] = Math.floor(Math.random() * this.gemTypes);
        }
      }
    }
  }

  private deselect(): void {
    this.selectedTile = null;
    if (this.selectionGraphics) {
      this.selectionGraphics.clear();
    }
  }

  private renderSelection(): void {
    if (!this.selectedTile) return;

    if (!this.selectionGraphics) {
      this.selectionGraphics = this.add.graphics();
    }
    this.selectionGraphics.clear();

    const x = this.offsetX + this.selectedTile.x * this.tileSize;
    const y = this.offsetY + this.selectedTile.y * this.tileSize;

    this.selectionGraphics.lineStyle(3, 0xffffff);
    this.selectionGraphics.strokeRect(x, y, this.tileSize, this.tileSize);
  }

  private render(): void {
    if (!this.tileGraphics) {
      this.tileGraphics = this.add.graphics();
    }
    this.tileGraphics.clear();

    for (let row = 0; row < this.gridHeight; row++) {
      for (let col = 0; col < this.gridWidth; col++) {
        const value = this.grid[row][col];
        if (value !== null) {
          this.drawGem(col, row, value);
        }
      }
    }

    this.renderSelection();
  }

  private drawGem(col: number, row: number, type: number): void {
    if (!this.tileGraphics) return;

    const x = this.offsetX + col * this.tileSize + this.tileSize / 2;
    const y = this.offsetY + row * this.tileSize + this.tileSize / 2;
    const radius = this.tileSize / 2 - 5;

    this.tileGraphics.fillStyle(this.colors[type]);
    this.tileGraphics.fillCircle(x, y, radius);

    // 高光
    this.tileGraphics.fillStyle(0xffffff, 0.3);
    this.tileGraphics.fillCircle(x - radius / 3, y - radius / 3, radius / 3);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
