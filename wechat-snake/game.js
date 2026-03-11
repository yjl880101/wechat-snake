// 微信版贪吃蛇游戏
// 优化触控操作和移动端性能

// 游戏配置
const CONFIG = {
    CANVAS_SIZE: 400,
    GRID_SIZE: 20,
    INITIAL_SPEED: 150, // 毫秒
    SPEED_INCREMENT: 10, // 每吃5个食物减少的毫秒数
    SCORE_PER_FOOD: 10,
    TOUCH_HOLD_DELAY: 100 // 触摸保持的延迟(毫秒)
};

// 游戏状态
let game = {
    canvas: null,
    ctx: null,
    gridSize: CONFIG.GRID_SIZE,
    gridWidth: CONFIG.CANVAS_SIZE / CONFIG.GRID_SIZE,
    gridHeight: CONFIG.CANVAS_SIZE / CONFIG.GRID_SIZE,
    snake: [],
    food: { x: 0, y: 0 },
    direction: { x: 1, y: 0 },
    nextDirection: { x: 1, y: 0 },
    speed: CONFIG.INITIAL_SPEED,
    score: 0,
    highScore: 0,
    length: 1,
    gameRunning: false,
    gamePaused: false,
    gameLoop: null,
    foodEaten: 0,
    speedLevel: 1,
    touchHoldTimer: null,
    lastTouchDirection: null
};

// DOM 元素
let dom = {};

// 初始化游戏
function initGame() {
    // 获取DOM元素
    dom.canvas = document.getElementById('gameCanvas');
    dom.ctx = dom.canvas.getContext('2d');
    dom.score = document.getElementById('score');
    dom.length = document.getElementById('length');
    dom.highScore = document.getElementById('high-score');
    dom.finalScore = document.getElementById('finalScore');
    dom.startBtn = document.getElementById('startBtn');
    dom.restartBtn = document.getElementById('restartBtn');
    dom.restartBtn2 = document.getElementById('restartBtn2');
    dom.resumeBtn = document.getElementById('resumeBtn');
    dom.pauseBtn = document.getElementById('pauseBtn');
    dom.startScreen = document.getElementById('startScreen');
    dom.gameOverScreen = document.getElementById('gameOverScreen');
    dom.pauseScreen = document.getElementById('pauseScreen');
    
    // 触摸控制按钮
    dom.upBtn = document.getElementById('upBtn');
    dom.downBtn = document.getElementById('downBtn');
    dom.leftBtn = document.getElementById('leftBtn');
    dom.rightBtn = document.getElementById('rightBtn');
    dom.centerBtn = document.getElementById('centerBtn');
    
    // 设置画布尺寸
    dom.canvas.width = CONFIG.CANVAS_SIZE;
    dom.canvas.height = CONFIG.CANVAS_SIZE;
    
    // 加载最高分
    loadHighScore();
    
    // 绑定事件
    bindEvents();
    
    // 初始绘制
    drawStartScreen();
}

// 加载最高分
function loadHighScore() {
    try {
        const saved = localStorage.getItem('wechatSnakeHighScore');
        game.highScore = saved ? parseInt(saved) : 0;
        dom.highScore.textContent = game.highScore;
    } catch (e) {
        console.log('无法读取本地存储:', e);
        game.highScore = 0;
    }
}

// 保存最高分
function saveHighScore() {
    try {
        localStorage.setItem('wechatSnakeHighScore', game.highScore.toString());
    } catch (e) {
        console.log('无法保存到本地存储:', e);
    }
}

// 绑定事件
function bindEvents() {
    // 按钮事件
    dom.startBtn.addEventListener('click', startGame);
    dom.restartBtn.addEventListener('click', restartGame);
    dom.restartBtn2.addEventListener('click', restartGame);
    dom.resumeBtn.addEventListener('click', resumeGame);
    dom.pauseBtn.addEventListener('click', togglePause);
    
    // 触摸控制事件
    dom.upBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        handleDirectionChange(0, -1);
        startTouchHold(0, -1);
    });
    
    dom.downBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        handleDirectionChange(0, 1);
        startTouchHold(0, 1);
    });
    
    dom.leftBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        handleDirectionChange(-1, 0);
        startTouchHold(-1, 0);
    });
    
    dom.rightBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        handleDirectionChange(1, 0);
        startTouchHold(1, 0);
    });
    
    // 触摸结束事件
    [dom.upBtn, dom.downBtn, dom.leftBtn, dom.rightBtn].forEach(btn => {
        btn.addEventListener('touchend', (e) => {
            e.preventDefault();
            stopTouchHold();
        });
        btn.addEventListener('touchcancel', (e) => {
            e.preventDefault();
            stopTouchHold();
        });
    });
    
    // 中心按钮 - 暂停/继续
    dom.centerBtn.addEventListener('click', togglePause);
    
    // 键盘控制（备用）
    document.addEventListener('keydown', handleKeyDown);
    
    // 防止页面滚动
    document.addEventListener('touchmove', (e) => {
        if (e.target.classList.contains('control-btn')) {
            e.preventDefault();
        }
    }, { passive: false });
}

// 处理键盘输入
function handleKeyDown(e) {
    if (!game.gameRunning) return;
    
    switch(e.key) {
        case 'ArrowUp':
            if (game.direction.y !== 1) game.nextDirection = { x: 0, y: -1 };
            break;
        case 'ArrowDown':
            if (game.direction.y !== -1) game.nextDirection = { x: 0, y: 1 };
            break;
        case 'ArrowLeft':
            if (game.direction.x !== 1) game.nextDirection = { x: -1, y: 0 };
            break;
        case 'ArrowRight':
            if (game.direction.x !== -1) game.nextDirection = { x: 1, y: 0 };
            break;
        case ' ':
        case 'p':
        case 'P':
            togglePause();
            break;
    }
}

// 处理方向改变
function handleDirectionChange(x, y) {
    if (!game.gameRunning || game.gamePaused) return;
    
    // 防止反向移动
    if ((x === -1 && game.direction.x === 1) ||
        (x === 1 && game.direction.x === -1) ||
        (y === -1 && game.direction.y === 1) ||
        (y === 1 && game.direction.y === -1)) {
        return;
    }
    
    game.nextDirection = { x, y };
}

// 开始触摸保持
function startTouchHold(x, y) {
    if (game.touchHoldTimer) clearInterval(game.touchHoldTimer);
    
    game.lastTouchDirection = { x, y };
    
    game.touchHoldTimer = setInterval(() => {
        if (game.gameRunning && !game.gamePaused) {
            handleDirectionChange(x, y);
        }
    }, CONFIG.TOUCH_HOLD_DELAY);
}

// 停止触摸保持
function stopTouchHold() {
    if (game.touchHoldTimer) {
        clearInterval(game.touchHoldTimer);
        game.touchHoldTimer = null;
    }
}

// 开始游戏
function startGame() {
    // 重置游戏状态
    resetGame();
    
    // 隐藏开始界面
    dom.startScreen.classList.add('hidden');
    dom.gameOverScreen.classList.add('hidden');
    dom.pauseScreen.classList.add('hidden');
    
    // 开始游戏循环
    game.gameRunning = true;
    game.gamePaused = false;
    
    if (game.gameLoop) clearInterval(game.gameLoop);
    game.gameLoop = setInterval(gameUpdate, game.speed);
    
    // 更新按钮文本
    dom.pauseBtn.textContent = '⏸ 暂停';
    
    // 初始绘制
    draw();
}

// 重置游戏状态
function resetGame() {
    game.snake = [{ x: Math.floor(game.gridWidth / 2), y: Math.floor(game.gridHeight / 2) }];
    game.direction = { x: 1, y: 0 };
    game.nextDirection = { x: 1, y: 0 };
    game.score = 0;
    game.length = 1;
    game.foodEaten = 0;
    game.speedLevel = 1;
    game.speed = CONFIG.INITIAL_SPEED;
    
    // 更新UI
    dom.score.textContent = '0';
    dom.length.textContent = '1';
    
    // 生成食物
    generateFood();
}

// 游戏更新
function gameUpdate() {
    if (!game.gameRunning || game.gamePaused) return;
    
    // 更新方向
    game.direction = { ...game.nextDirection };
    
    // 计算新头部位置
    const head = { ...game.snake[0] };
    head.x += game.direction.x;
    head.y += game.direction.y;
    
    // 检查碰撞
    if (checkCollision(head)) {
        gameOver();
        return;
    }
    
    // 添加新头部
    game.snake.unshift(head);
    
    // 检查食物
    if (head.x === game.food.x && head.y === game.food.y) {
        // 得分
        game.score += CONFIG.SCORE_PER_FOOD * game.speedLevel;
        game.foodEaten++;
        game.length = game.snake.length;
        
        // 更新UI
        dom.score.textContent = game.score;
        dom.length.textContent = game.length;
        
        // 每吃5个食物加速
        if (game.foodEaten % 5 === 0) {
            game.speedLevel++;
            game.speed = Math.max(50, game.speed - CONFIG.SPEED_INCREMENT);
            clearInterval(game.gameLoop);
            game.gameLoop = setInterval(gameUpdate, game.speed);
        }
        
        // 生成新食物
        generateFood();
        
        // 更新最高分
        if (game.score > game.highScore) {
            game.highScore = game.score;
            dom.highScore.textContent = game.highScore;
            saveHighScore();
        }
    } else {
        // 移除尾部
        game.snake.pop();
    }
    
    // 绘制
    draw();
}

// 检查碰撞
function checkCollision(head) {
    // 墙壁碰撞
    if (head.x < 0 || head.x >= game.gridWidth || 
        head.y < 0 || head.y >= game.gridHeight) {
        return true;
    }
    
    // 自身碰撞
    for (let i = 0; i < game.snake.length; i++) {
        const segment = game.snake[i];
        if (segment.x === head.x && segment.y === head.y) {
            return true;
        }
    }
    
    return false;
}

// 生成食物
function generateFood() {
    let newFood;
    let validPosition = false;
    
    while (!validPosition) {
        newFood = {
            x: Math.floor(Math.random() * game.gridWidth),
            y: Math.floor(Math.random() * game.gridHeight)
        };
        
        validPosition = true;
        for (let segment of game.snake) {
            if (segment.x === newFood.x && segment.y === newFood.y) {
                validPosition = false;
                break;
            }
        }
    }
    
    game.food = newFood;
}

// 绘制游戏
function draw() {
    const ctx = dom.ctx;
    const gridSize = game.gridSize;
    
    // 清空画布
    ctx.fillStyle = '#0a0a15';
    ctx.fillRect(0, 0, CONFIG.CANVAS_SIZE, CONFIG.CANVAS_SIZE);
    
    // 绘制网格
    ctx.strokeStyle = 'rgba(100, 100, 255, 0.1)';
    ctx.lineWidth = 0.5;
    
    for (let x = 0; x <= game.gridWidth; x++) {
        ctx.beginPath();
        ctx.moveTo(x * gridSize, 0);
        ctx.lineTo(x * gridSize, CONFIG.CANVAS_SIZE);
        ctx.stroke();
    }
    
    for (let y = 0; y <= game.gridHeight; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * gridSize);
        ctx.lineTo(CONFIG.CANVAS_SIZE, y * gridSize);
        ctx.stroke();
    }
    
    // 绘制蛇
    game.snake.forEach((segment, index) => {
        const x = segment.x * gridSize;
        const y = segment.y * gridSize;
        
        // 头部和身体颜色不同
        if (index === 0) {
            // 头部 - 渐变
            const gradient = ctx.createRadialGradient(
                x + gridSize/2, y + gridSize/2, 0,
                x + gridSize/2, y + gridSize/2, gridSize/2
            );
            gradient.addColorStop(0, '#00dbde');
            gradient.addColorStop(1, '#0077ff');
            ctx.fillStyle = gradient;
        } else {
            // 身体 - 根据位置渐变
            const intensity = 0.6 + (0.4 * (index / game.snake.length));
            ctx.fillStyle = `rgba(0, 219, 222, ${intensity})`;
        }
        
        // 绘制圆角矩形
        const radius = gridSize / 4;
        roundRect(ctx, x + 2, y + 2, gridSize - 4, gridSize - 4, radius);
        ctx.fill();
        
        // 头部发光效果
        if (index === 0) {
            ctx.shadowColor = '#00dbde';
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    });
    
    // 绘制食物
    const foodX = game.food.x * gridSize;
    const foodY = game.food.y * gridSize;
    
    // 食物脉动效果
    const pulse = (Math.sin(Date.now() / 300) + 1) / 2;
    const foodSize = gridSize * (0.6 + 0.4 * pulse);
    
    // 食物渐变
    const foodGradient = ctx.createRadialGradient(
        foodX + gridSize/2, foodY + gridSize/2, 0,
        foodX + gridSize/2, foodY + gridSize/2, foodSize/2
    );
    foodGradient.addColorStop(0, '#ff0080');
    foodGradient.addColorStop(1, '#fc00ff');
    
    ctx.fillStyle = foodGradient;
    ctx.beginPath();
    ctx.arc(foodX + gridSize/2, foodY + gridSize/2, foodSize/2, 0, Math.PI * 2);
    ctx.fill();
    
    // 食物发光
    ctx.shadowColor = '#ff0080';
    ctx.shadowBlur = 15;
    ctx.fill();
    ctx.shadowBlur = 0;
}

// 绘制开始界面
function drawStartScreen() {
    const ctx = dom.ctx;
    
    // 背景
    ctx.fillStyle = '#0a0a15';
    ctx.fillRect(0, 0, CONFIG.CANVAS_SIZE, CONFIG.CANVAS_SIZE);
    
    // 标题
    ctx.fillStyle = '#00dbde';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('炫光贪吃蛇', CONFIG.CANVAS_SIZE/2, CONFIG.CANVAS_SIZE/2 - 40);
    
    ctx.fillStyle = '#a0a0ff';
    ctx.font = '16px sans-serif';
    ctx.fillText('点击"开始游戏"按钮', CONFIG.CANVAS_SIZE/2, CONFIG.CANVAS_SIZE/2);
    ctx.fillText('使用方向键控制', CONFIG.CANVAS_SIZE/2, CONFIG.CANVAS_SIZE/2 + 30);
    
    // 绘制示例蛇
    const exampleX = CONFIG.CANVAS_SIZE/2 - 30;
    const exampleY = CONFIG.CANVAS_SIZE/2 + 60;
    
    ctx.fillStyle = '#00dbde';
    roundRect(ctx, exampleX, exampleY, 60, 20, 5);
    ctx.fill();
    
    ctx.fillStyle = '#0077ff';
    roundRect(ctx, exampleX + 10, exampleY, 40, 20, 5);
    ctx.fill();
    
    // 绘制示例食物
    ctx.fillStyle = '#ff0080';
    ctx.beginPath();
    ctx.arc(exampleX + 70, exampleY + 10, 8, 0, Math.PI * 2);
    ctx.fill();
}

// 圆角矩形函数
function roundRect(ctx, x, y, width, height, radius) {
    if (typeof radius === 'number') {
        radius = {tl: radius, tr: radius, br: radius, bl: radius};
    } else {
        radius = {tl: 0, tr: 0, br: 0, bl: 0, ...radius};
    }
    
    ctx.beginPath();
    ctx.moveTo(x + radius.tl, y);
    ctx.lineTo(x + width - radius.tr, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius.tr);
    ctx.lineTo(x + width, y + height - radius.br);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius.br, y + height);
    ctx.lineTo(x + radius.bl, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius.bl);
    ctx.lineTo(x, y + radius.tl);
    ctx.quadraticCurveTo(x, y, x + radius.tl, y);
    ctx.closePath();
}

// 游戏结束
function gameOver() {
    game.gameRunning = false;
    
    if (game.gameLoop) {
        clearInterval(game.gameLoop);
        game.gameLoop = null;
    }
    
    stopTouchHold();
    
    // 显示最终得分
    dom.finalScore.textContent = game.score;
    
    // 显示结束界面
    dom.gameOverScreen.classList.remove('hidden');
    
    // 更新按钮文本
    dom.pauseBtn.textContent = '⏸ 暂停';
}

// 切换暂停状态
function togglePause() {
    if (!game.gameRunning) return;
    
    game.gamePaused = !game.gamePaused;
    
    if (game.gamePaused) {
        // 暂停游戏
        if (game.gameLoop) {
            clearInterval(game.gameLoop);
            game.gameLoop = null;
        }
        
        // 显示暂停界面
        dom.pauseScreen.classList.remove('hidden');
        
        // 更新按钮文本
        dom.pauseBtn.textContent = '▶ 继续';
    } else {
        // 继续游戏
        dom.pauseScreen.classList.add('hidden');
        game.gameLoop = setInterval(gameUpdate, game.speed);
        
        // 更新按钮文本
        dom.pauseBtn.textContent = '⏸ 暂停';
    }
}

// 继续游戏
function resumeGame() {
    if (game.gameRunning && game.gamePaused) {
        game.gamePaused = false;
        dom.pauseScreen.classList.add('hidden');
        game.gameLoop = setInterval(gameUpdate, game.speed);
        dom.pauseBtn.textContent = '⏸ 暂停';
    }
}

// 重新开始游戏
function restartGame() {
    // 停止当前游戏
    if (game.gameLoop) {
        clearInterval(game.gameLoop);
        game.gameLoop = null;
    }
    
    stopTouchHold();
    
    // 隐藏所有界面
    dom.startScreen.classList.add('hidden');
    dom.gameOverScreen.classList.add('hidden');
    dom.pauseScreen.classList.add('hidden');
    
    // 开始新游戏
    startGame();
}

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', initGame);

// 处理页面可见性变化（微信中切换标签页）
document.addEventListener('visibilitychange', function() {
    if (document.hidden && game.gameRunning && !game.gamePaused) {
        // 页面被隐藏，自动暂停
        togglePause();
    }
});

// 处理横竖屏切换
window.addEventListener('resize', function() {
    // 可以在这里调整布局
    console.log('屏幕尺寸变化:', window.innerWidth, window.innerHeight);
});

// 微信环境检测
function checkWechatEnvironment() {
    const ua = navigator.userAgent.toLowerCase();
    const isWechat = ua.indexOf('micromessenger') !== -1;
    
    if (isWechat) {
        console.log('运行在微信环境中');
        // 可以添加微信特定的初始化
    } else {
        console.log('运行在非微信环境中');
    }
    
    return isWechat;
}

// 初始化微信检测
checkWechatEnvironment();