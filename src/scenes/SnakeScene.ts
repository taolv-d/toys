import Phaser from 'phaser';
import { BaseGameScene } from './BaseGameScene';

interface Position {
  x: number;
  y: number;
}

export class SnakeScene extends BaseGameScene {
  private gridSize: number = 20;
  private gridWidth: number = 30;
  private gridHeight: number = 20;
  private offsetX: number = 100;
  private offsetY: number = 80;

  private snake: Position[] = [];
  private direction: Position = { x: 1, y: 0 };
  private nextDirection: Position = { x: 1, y: 0 };
  private food: Position | null = null;
  private moveInterval: number = 100;
  private lastMoveTime: number = 0;
  private snakeGraphics: Phaser.GameObjects.Graphics | null = null;
  private foodGraphics: Phaser.GameObjects.Graphics | null = null;

  constructor() {
    super('SnakeScene');
  }

  create(): void {
    super.init();

    // 添加返回按钮
    this.addBackButton();

    // 创建分数显示
    this.createScoreText(this.offsetX + this.gridWidth * this.gridSize + 20, 50);

    // 绘制游戏区域边框
    const border = this.add.graphics();
    border.lineStyle(2, 0x00ff00);
    border.strokeRect(
      this.offsetX - 2,
      this.offsetY - 2,
      this.gridWidth * this.gridSize + 4,
      this.gridHeight * this.gridSize + 4
    );

    // 初始化蛇
    this.snake = [
      { x: 5, y: 10 },
      { x: 4, y: 10 },
      { x: 3, y: 10 },
    ];
    this.direction = { x: 1, y: 0 };
    this.nextDirection = { x: 1, y: 0 };

    // 生成食物
    this.spawnFood();

    // 键盘控制
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      this.handleInput(event);
    });

    // ESC 返回菜单
    this.input.keyboard?.on('keydown-ESC', () => {
      this.scene.start('MenuScene');
    });
  }

  private handleInput(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        if (this.direction.y !== 1) {
          this.nextDirection = { x: 0, y: -1 };
        }
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        if (this.direction.y !== -1) {
          this.nextDirection = { x: 0, y: 1 };
        }
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        if (this.direction.x !== 1) {
          this.nextDirection = { x: -1, y: 0 };
        }
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        if (this.direction.x !== -1) {
          this.nextDirection = { x: 1, y: 0 };
        }
        break;
      case ' ':
        if (this.isGameOver) {
          this.scene.restart();
        }
        break;
    }
  }

  private spawnFood(): void {
    let newFood: Position;
    do {
      newFood = {
        x: Math.floor(Math.random() * this.gridWidth),
        y: Math.floor(Math.random() * this.gridHeight),
      };
    } while (this.snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    this.food = newFood;
  }

  update(time: number): void {
    if (this.isGameOver) return;

    if (time - this.lastMoveTime < this.moveInterval) return;
    this.lastMoveTime = time;

    this.move();
    this.render();
  }

  private move(): void {
    this.direction = { ...this.nextDirection };

    const head = {
      x: this.snake[0].x + this.direction.x,
      y: this.snake[0].y + this.direction.y,
    };

    // 检查碰撞（墙壁）
    if (head.x < 0 || head.x >= this.gridWidth || head.y < 0 || head.y >= this.gridHeight) {
      this.gameOver();
      return;
    }

    // 检查碰撞（自己）
    if (this.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
      this.gameOver();
      return;
    }

    this.snake.unshift(head);

    // 检查是否吃到食物
    if (this.food && head.x === this.food.x && head.y === this.food.y) {
      this.updateScore(10);
      this.spawnFood();
      // 加速
      this.moveInterval = Math.max(50, this.moveInterval - 2);
    } else {
      this.snake.pop();
    }
  }

  private render(): void {
    if (!this.snakeGraphics) {
      this.snakeGraphics = this.add.graphics();
    }
    this.snakeGraphics.clear();

    // 绘制蛇
    this.snake.forEach((segment, index) => {
      if (index === 0) {
        this.snakeGraphics?.fillStyle(0x00ff00);
      } else {
        this.snakeGraphics?.fillStyle(0x00aa00);
      }
      this.snakeGraphics?.fillRect(
        this.offsetX + segment.x * this.gridSize,
        this.offsetY + segment.y * this.gridSize,
        this.gridSize - 1,
        this.gridSize - 1
      );
    });

    if (!this.foodGraphics) {
      this.foodGraphics = this.add.graphics();
    }
    this.foodGraphics.clear();

    // 绘制食物
    if (this.food) {
      this.foodGraphics.fillStyle(0xff0000);
      this.foodGraphics.fillRect(
        this.offsetX + this.food.x * this.gridSize,
        this.offsetY + this.food.y * this.gridSize,
        this.gridSize - 1,
        this.gridSize - 1
      );
    }
  }

  private gameOver(): void {
    this.showGameOver(() => {
      this.scene.restart();
    });
  }
}
