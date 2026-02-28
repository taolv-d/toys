<div align="center">

# 🎮 经典游戏合集

一个使用 **TypeScript + Phaser.js** 开发的网页版经典小游戏合集

![License](https://img.shields.io/github/license/taolv-d/toys)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)
![Phaser](https://img.shields.io/badge/Phaser-3.88-orange)

</div>

---

## 🎯 游戏列表

### 🐍 贪吃蛇
经典中的经典！控制蛇移动，吃掉食物变长，撞到墙壁或自己就游戏结束。

**操作方式：**
- `方向键` 或 `WASD` - 控制移动方向
- `空格` - 游戏结束后重新开始
- `ESC` - 返回主菜单

---

### 🧱 俄罗斯方块
旋转和移动下落的方块，填满一行即可消除得分！

**操作方式：**
- `← →` 或 `AD` - 左右移动
- `↑` 或 `W` - 旋转方块
- `↓` 或 `S` - 加速下落
- `空格` - 直接落底（硬降）
- `ESC` - 返回主菜单

---

### 🔢 2048
滑动数字方块，合并相同的数字，挑战达到 2048！

**操作方式：**
- `方向键` 或 `WASD` - 滑动所有方块
- 相同数字碰撞时会合并
- 无法移动时游戏结束
- `ESC` - 返回主菜单

---

### 💎 三消游戏
交换相邻宝石，3 个或以上相同颜色连成一线即可消除！

**操作方式：**
- `鼠标点击` - 选择宝石
- `点击相邻宝石` - 交换位置
- 形成长条可触发连击
- `ESC` - 返回主菜单

---

### 👻 吃豆人
经典街机游戏！控制吃豆人在迷宫中吃掉所有豆子，躲避幽灵的追捕！

**操作方式：**
- `方向键` 或 `WASD` - 控制移动方向
- 吃掉普通豆子得 10 分，能量豆得 50 分
- 吃掉幽灵得 200 分
- 能量豆时间内幽灵变蓝，可以吃掉它们
- `ESC` - 返回主菜单

---

## 🚀 快速开始

### 环境要求
- [Node.js](https://nodejs.org/) (v18+)

### 安装与运行

```bash
# 克隆仓库
git clone git@github.com:taolv-d/toys.git
cd toys

# 安装依赖
npm install

# 启动开发服务器（自动打开浏览器）
npm run dev
```

或者双击运行 `start.bat` 一键启动！

### 构建生产版本

```bash
npm run build
```

构建产物在 `dist/` 目录，可部署到任意静态服务器。

---

## 📁 项目结构

```
toys/
├── src/
│   ├── main.ts                 # 入口文件
│   └── scenes/
│       ├── BootScene.ts        # 加载场景
│       ├── MenuScene.ts        # 主菜单
│       ├── BaseGameScene.ts    # 游戏基类
│       ├── SnakeScene.ts       # 贪吃蛇
│       ├── TetrisScene.ts      # 俄罗斯方块
│       ├── Game2048Scene.ts    # 2048
│       ├── Match3Scene.ts      # 三消
│       └── PacmanScene.ts      # 吃豆人
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── start.bat                   # 一键启动脚本
```

---

## 🛠️ 技术栈

- **TypeScript** - 类型安全的 JavaScript
- **Phaser.js 3** - 强大的 2D 游戏框架
- **Vite** - 快速的前端构建工具

---

## 📸 游戏截图

<div align="center">

| 贪吃蛇 | 俄罗斯方块 |
|:------:|:----------:|
| 🐍 经典玩法，停不下来！ | 🧱 考验空间想象力 |

| 2048 | 三消 |
|:----:|:----:|
| 🔢 烧脑数字游戏 | 💎 休闲解压神器 |

| 吃豆人 |
|:------:|
| 👻 经典街机回忆杀 |

</div>

---

## 📝 开发说明

### 添加新游戏

1. 在 `src/scenes/` 下创建新场景类，继承 `BaseGameScene`
2. 在 `src/main.ts` 中注册新场景
3. 在 `src/scenes/MenuScene.ts` 中添加菜单按钮

### 可用命令

```bash
npm run dev      # 开发模式（热重载）
npm run build    # 构建生产版本
npm run preview  # 预览构建结果
```

---

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

---

<div align="center">

**🎮 享受游戏时光！**

如果这个项目对你有帮助，欢迎 ⭐ Star 支持一下！

</div>
