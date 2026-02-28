import Phaser from 'phaser';
import { BaseGameScene } from './BaseGameScene';
import { getPacmanDifficulty } from './MenuScene';

interface Position {
  x: number;
  y: number;
}

// 地图：1=墙，0=豆子，2=空，3=能量豆
const INITIAL_MAP = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 3, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 3, 1],
  [1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1],
  [1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 0, 1, 1, 1, 2, 1, 2, 1, 1, 1, 0, 1, 1, 1, 1],
  [2, 2, 2, 1, 0, 1, 2, 2, 2, 2, 2, 2, 2, 1, 0, 1, 2, 2, 2],
  [1, 1, 1, 1, 0, 1, 2, 1, 1, 2, 1, 1, 2, 1, 0, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 0, 1, 2, 2, 2, 1, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1],
  [1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1],
  [1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

const CELL_SIZE = 24;

// 难度配置
const DIFFICULTY = {
  EASY: { pacmanSpeed: 6, ghostSpeed: 4, name: '简单' },
  NORMAL: { pacmanSpeed: 8, ghostSpeed: 6, name: '普通' },
  HARD: { pacmanSpeed: 10, ghostSpeed: 8, name: '困难' },
};

export class PacmanScene extends BaseGameScene {
  private map: number[][] = [];
  private rows: number = 0;
  private cols: number = 0;
  private offsetX: number = 40;
  private offsetY: number = 40;

  private pacman: { x: number; y: number; dir: Position; nextDir: Position; mouthOpen: number; mouthDir: number } | null = null;
  private ghosts: { x: number; y: number; color: number; dir: Position; scared: boolean; originalColor: number }[] = [];
  private dots: { x: number; y: number; type: number }[] = [];
  private graphics: Phaser.GameObjects.Graphics | null = null;

  private powerMode: boolean = false;
  private powerTimer: number = 0;
  private lives: number = 3;
  private level: number = 1;
  private difficulty: 'EASY' | 'NORMAL' | 'HARD' = 'NORMAL';
  private pacmanSpeed: number = DIFFICULTY.NORMAL.pacmanSpeed;
  private ghostSpeed: number = DIFFICULTY.NORMAL.ghostSpeed;

  constructor() {
    super('PacmanScene');
  }

  create(): void {
    super.init();

    this.addBackButton();
    this.createScoreText(this.offsetX + INITIAL_MAP[0].length * CELL_SIZE + 20, 50);

    this.rows = INITIAL_MAP.length;
    this.cols = INITIAL_MAP[0].length;

    // 从全局配置读取难度
    this.difficulty = getPacmanDifficulty();
    this.pacmanSpeed = DIFFICULTY[this.difficulty].pacmanSpeed;
    this.ghostSpeed = DIFFICULTY[this.difficulty].ghostSpeed;

    this.resetGame();

    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      this.handleInput(event);
    });

    this.livesText = this.add.text(this.offsetX + this.cols * CELL_SIZE + 20, 80, `生命：${this.lives}`, {
      font: '20px Arial',
      color: '#ffff00',
    });

    this.difficultyText = this.add.text(this.offsetX + this.cols * CELL_SIZE + 20, 110, `难度：${DIFFICULTY[this.difficulty].name}`, {
      font: '20px Arial',
      color: '#00ff00',
    });
  }

  private livesText!: Phaser.GameObjects.Text;
  private difficultyText!: Phaser.GameObjects.Text;

  private resetGame(): void {
    this.map = INITIAL_MAP.map(row => [...row]);
    this.loadMap();
    this.resetPositions();
  }

  private loadMap(): void {
    this.dots = [];

    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        const cell = this.map[row][col];
        if (cell === 0 || cell === 3) {
          this.dots.push({ x: col, y: row, type: cell });
        }
      }
    }
  }

  private resetPositions(): void {
    this.pacman = {
      x: 1,
      y: 1,
      dir: { x: 0, y: 0 },
      nextDir: { x: 0, y: 0 },
      mouthOpen: 0,
      mouthDir: 1,
    };

    // 幽灵生成在鬼屋中心（第 9 行，第 9 列），确保是空地
    // 地图第 9 行：[2, 2, 2, 1, 0, 1, 2, 2, 2, 2, 2, 2, 2, 1, 0, 1, 2, 2, 2]
    // 第 9 行第 9 列是 2（空地）
    this.ghosts = [
      { x: 9, y: 9, color: 0xff0000, dir: { x: 0, y: 1 }, scared: false, originalColor: 0xff0000 },
      { x: 8, y: 9, color: 0xffb8ff, dir: { x: 1, y: 0 }, scared: false, originalColor: 0xffb8ff },
      { x: 10, y: 9, color: 0x00ffff, dir: { x: -1, y: 0 }, scared: false, originalColor: 0x00ffff },
      { x: 9, y: 8, color: 0xffb852, dir: { x: 0, y: -1 }, scared: false, originalColor: 0xffb852 },
    ];

    this.powerMode = false;
  }

  private handleInput(event: KeyboardEvent): void {
    if (!this.pacman || this.isGameOver) return;

    switch (event.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        this.pacman.nextDir = { x: 0, y: -1 };
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        this.pacman.nextDir = { x: 0, y: 1 };
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        this.pacman.nextDir = { x: -1, y: 0 };
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        this.pacman.nextDir = { x: 1, y: 0 };
        break;
      case 'Escape':
        this.scene.start('MenuScene');
        break;
    }
  }

  update(time: number): void {
    if (this.isGameOver) return;

    this.movePacman();
    this.moveGhosts();
    this.checkCollisions();
    this.checkDotCollision();
    this.render();

    if (this.dots.length === 0) {
      this.level++;
      this.loadMap();
      this.resetPositions();
    }

    if (this.powerMode && time > this.powerTimer) {
      this.powerMode = false;
      this.ghosts.forEach(ghost => {
        ghost.scared = false;
        ghost.color = ghost.originalColor;
      });
    }
  }

  private movePacman(): void {
    if (!this.pacman) return;

    // 尝试改变方向 - 必须在格子中心时才能转向
    const roundedX = Math.round(this.pacman.x);
    const roundedY = Math.round(this.pacman.y);
    const atCenter = Math.abs(this.pacman.x - roundedX) < 0.1 && Math.abs(this.pacman.y - roundedY) < 0.1;

    if (atCenter && (this.pacman.nextDir.x !== 0 || this.pacman.nextDir.y !== 0)) {
      const nextX = roundedX + this.pacman.nextDir.x;
      const nextY = roundedY + this.pacman.nextDir.y;
      if (!this.isWall(nextX, nextY)) {
        this.pacman.dir = { ...this.pacman.nextDir };
      }
    }

    // 移动
    const speed = this.pacmanSpeed / 60;
    const newX = this.pacman.x + this.pacman.dir.x * speed;
    const newY = this.pacman.y + this.pacman.dir.y * speed;

    // 检查碰撞 - 使用更严格的检测
    const checkMargin = 0.4; // 碰撞检测边距
    const willHitWall = this.pacman.dir.x !== 0 
      ? this.isWall(Math.round(newX + this.pacman.dir.x * checkMargin), Math.round(this.pacman.y))
      : this.isWall(Math.round(this.pacman.x), Math.round(newY + this.pacman.dir.y * checkMargin));

    if (!willHitWall) {
      this.pacman.x = newX;
      this.pacman.y = newY;

      // 隧道效果
      if (this.pacman.x < -0.5) this.pacman.x = this.cols - 0.5;
      if (this.pacman.x > this.cols - 0.5) this.pacman.x = -0.5;
    } else {
      // 撞墙时对齐到格子中心
      if (this.pacman.dir.x !== 0) {
        this.pacman.y = roundedY;
      } else {
        this.pacman.x = roundedX;
      }
    }

    // 嘴巴动画
    this.pacman.mouthOpen += 0.2 * this.pacman.mouthDir;
    if (this.pacman.mouthOpen > 1 || this.pacman.mouthOpen < 0) {
      this.pacman.mouthDir *= -1;
    }
  }

  private moveGhosts(): void {
    const speed = this.ghostSpeed / 60;

    this.ghosts.forEach(ghost => {
      const roundedX = Math.round(ghost.x);
      const roundedY = Math.round(ghost.y);
      const atCenter = Math.abs(ghost.x - roundedX) < 0.1 && Math.abs(ghost.y - roundedY) < 0.1;

      const directions = [
        { x: 0, y: -1 },
        { x: 0, y: 1 },
        { x: -1, y: 0 },
        { x: 1, y: 0 },
      ];

      // 在格子中心时可以选择新方向
      if (atCenter) {
        const validDirs = directions.filter(dir => {
          const nextX = roundedX + dir.x;
          const nextY = roundedY + dir.y;
          return !this.isWall(nextX, nextY);
        });

        if (validDirs.length > 0) {
          // 朝向或远离吃豆人
          if (!ghost.scared && Math.random() < 0.7) {
            validDirs.sort((a, b) => {
              const distA = Math.abs(ghost.x + a.x - (this.pacman?.x || 0)) + Math.abs(ghost.y + a.y - (this.pacman?.y || 0));
              const distB = Math.abs(ghost.x + b.x - (this.pacman?.x || 0)) + Math.abs(ghost.y + b.y - (this.pacman?.y || 0));
              return distA - distB;
            });
            ghost.dir = validDirs[0];
          } else {
            // 不要原路返回（除非死路）
            const oppositeDir = validDirs.find(d => d.x !== -ghost.dir.x || d.y !== -ghost.dir.y);
            if (oppositeDir) {
              ghost.dir = oppositeDir;
            } else {
              ghost.dir = validDirs[0];
            }
          }
        }
      }

      // 移动
      const newX = ghost.x + ghost.dir.x * speed;
      const newY = ghost.y + ghost.dir.y * speed;

      // 检查是否会撞墙
      const checkMargin = 0.45;
      const willHitWall = ghost.dir.x !== 0
        ? this.isWall(Math.round(newX + ghost.dir.x * checkMargin), Math.round(ghost.y))
        : this.isWall(Math.round(ghost.x), Math.round(newY + ghost.dir.y * checkMargin));

      if (!willHitWall) {
        ghost.x = newX;
        ghost.y = newY;
      } else {
        // 撞墙时对齐到格子中心
        ghost.x = roundedX;
        ghost.y = roundedY;
      }

      // 隧道效果
      if (ghost.x < -0.5) ghost.x = this.cols - 0.5;
      if (ghost.x > this.cols - 0.5) ghost.x = -0.5;
    });
  }

  private isWall(x: number, y: number): boolean {
    if (x < 0 || x >= this.cols || y < 0 || y >= this.rows) {
      return false; // 隧道
    }
    return this.map[y][x] === 1;
  }

  private checkCollisions(): void {
    if (!this.pacman) return;

    this.ghosts.forEach(ghost => {
      const dist = Math.sqrt((ghost.x - this.pacman!.x) ** 2 + (ghost.y - this.pacman!.y) ** 2);
      if (dist < 0.8) {
        if (ghost.scared) {
          // 吃掉幽灵
          this.updateScore(200);
          ghost.x = 9;
          ghost.y = 8;
          ghost.scared = false;
          ghost.color = ghost.originalColor;
        } else {
          // 被吃掉
          this.lives--;
          this.livesText.setText(`生命：${this.lives}`);
          if (this.lives <= 0) {
            this.gameOver();
          } else {
            this.resetPositions();
          }
        }
      }
    });
  }

  private checkDotCollision(): void {
    if (!this.pacman) return;

    const px = Math.round(this.pacman.x);
    const py = Math.round(this.pacman.y);

    for (let i = this.dots.length - 1; i >= 0; i--) {
      const dot = this.dots[i];
      if (dot.x === px && dot.y === py) {
        if (dot.type === 3) {
          // 能量豆
          this.powerMode = true;
          this.powerTimer = this.time.now + 8000;
          this.ghosts.forEach(ghost => {
            ghost.scared = true;
            ghost.color = 0x0000ff;
          });
          this.updateScore(50);
        } else {
          this.updateScore(10);
        }
        this.dots.splice(i, 1);
      }
    }
  }

  private render(): void {
    if (!this.graphics) {
      this.graphics = this.add.graphics();
    }
    this.graphics.clear();

    // 绘制墙壁
    this.graphics.fillStyle(0x1919a6);
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        if (this.map[row][col] === 1) {
          this.graphics.fillRect(
            this.offsetX + col * CELL_SIZE,
            this.offsetY + row * CELL_SIZE,
            CELL_SIZE,
            CELL_SIZE
          );
        }
      }
    }

    // 绘制豆子
    this.dots.forEach(dot => {
      if (!this.graphics) return;
      if (dot.type === 3) {
        this.graphics.fillStyle(0xffb8ff);
        this.graphics.fillCircle(
          this.offsetX + (dot.x + 0.5) * CELL_SIZE,
          this.offsetY + (dot.y + 0.5) * CELL_SIZE,
          6
        );
      } else {
        this.graphics.fillStyle(0xffb8ae);
        this.graphics.fillCircle(
          this.offsetX + (dot.x + 0.5) * CELL_SIZE,
          this.offsetY + (dot.y + 0.5) * CELL_SIZE,
          3
        );
      }
    });

    // 绘制吃豆人
    if (this.pacman && this.graphics) {
      const x = this.offsetX + this.pacman.x * CELL_SIZE + CELL_SIZE / 2;
      const y = this.offsetY + this.pacman.y * CELL_SIZE + CELL_SIZE / 2;
      const mouthAngle = 0.2 + this.pacman.mouthOpen * 0.5;

      let rotation = 0;
      if (this.pacman.dir.x === 1) rotation = 0;
      if (this.pacman.dir.x === -1) rotation = Math.PI;
      if (this.pacman.dir.y === -1) rotation = -Math.PI / 2;
      if (this.pacman.dir.y === 1) rotation = Math.PI / 2;

      this.graphics.fillStyle(0xffff00);
      // 使用弧线绘制吃豆人
      this.graphics.beginPath();
      this.graphics.moveTo(x, y);
      this.graphics.arc(x, y, CELL_SIZE / 2 - 2, rotation + mouthAngle, rotation + 2 * Math.PI - mouthAngle);
      this.graphics.closePath();
      this.graphics.fillPath();
    }

    // 绘制幽灵
    this.ghosts.forEach(ghost => {
      if (!this.graphics) return;
      const x = this.offsetX + ghost.x * CELL_SIZE;
      const y = this.offsetY + ghost.y * CELL_SIZE;

      this.graphics.fillStyle(ghost.color);
      this.graphics.fillCircle(x + CELL_SIZE / 2, y + CELL_SIZE / 2 - 2, CELL_SIZE / 2 - 2);
      this.graphics.fillRect(x + 4, y + CELL_SIZE / 2 - 2, CELL_SIZE - 8, CELL_SIZE / 2);

      // 眼睛
      this.graphics.fillStyle(0xffffff);
      this.graphics.fillCircle(x + CELL_SIZE / 3, y + CELL_SIZE / 2 - 4, 4);
      this.graphics.fillCircle(x + 2 * CELL_SIZE / 3, y + CELL_SIZE / 2 - 4, 4);
      this.graphics.fillStyle(0x0000ff);
      this.graphics.fillCircle(x + CELL_SIZE / 3, y + CELL_SIZE / 2 - 4, 2);
      this.graphics.fillCircle(x + 2 * CELL_SIZE / 3, y + CELL_SIZE / 2 - 4, 2);
    });
  }

  private gameOver(): void {
    this.isGameOver = true;
    this.showGameOver(() => {
      this.lives = 3;
      this.level = 1;
      this.scene.restart();
    });
  }
}
