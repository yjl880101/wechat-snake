// Game Constants
const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 600;
const GRID_SIZE = 20;
const GRID_WIDTH = CANVAS_WIDTH / GRID_SIZE;
const GRID_HEIGHT = CANVAS_HEIGHT / GRID_SIZE;

// Game Variables
let canvas, ctx;
let snake = [];
let food = { x: 0, y: 0 };
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let gameSpeed = 150; // ms per move
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameRunning = false;
let gamePaused = false;
let gameLoop;
let foodEaten = 0;
let startTime;
let timerInterval;
let speedLevel = 1;

// DOM Elements
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const snakeLengthElement = document.getElementById('snake-length');
const foodEatenElement = document.getElementById('food-eaten');
const gameSpeedElement = document.getElementById('game-speed');
const gameTimeElement = document.getElementById('game-time');
const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const pauseScreen = document.getElementById('pauseScreen');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const resumeBtn = document.getElementById('resumeBtn');
const finalScoreElement = document.getElementById('finalScore');
const difficultyButtons = document.querySelectorAll('.difficulty-btn');
const currentYear = document.getElementById('current-year');

// Initialize
function init() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    
    // Set current year
    currentYear.textContent = new Date().getFullYear();
    
    // Set high score
    highScoreElement.textContent = highScore;
    
    // Event Listeners
    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', restartGame);
    resumeBtn.addEventListener('click', resumeGame);
    
    // Difficulty buttons
    difficultyButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            difficultyButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            gameSpeed = parseInt(this.getAttribute('data-speed'));
            gameSpeedElement.textContent = this.textContent;
        });
    });
    
    // Keyboard controls
    document.addEventListener('keydown', handleKeyPress);
    
    // Draw initial state
    draw();
}

// Handle keyboard input
function handleKeyPress(e) {
    switch(e.key) {
        case 'ArrowUp':
            if (direction.y !== 1) nextDirection = { x: 0, y: -1 };
            break;
        case 'ArrowDown':
            if (direction.y !== -1) nextDirection = { x: 0, y: 1 };
            break;
        case 'ArrowLeft':
            if (direction.x !== 1) nextDirection = { x: -1, y: 0 };
            break;
        case 'ArrowRight':
            if (direction.x !== -1) nextDirection = { x: 1, y: 0 };
            break;
        case ' ':
        case 'p':
        case 'P':
            togglePause();
            break;
        case 'r':
        case 'R':
            restartGame();
            break;
    }
}

// Start game
function startGame() {
    // Reset game state
    snake = [{ x: 10, y: 10 }];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score = 0;
    foodEaten = 0;
    speedLevel = 1;
    
    // Update UI
    scoreElement.textContent = score;
    snakeLengthElement.textContent = snake.length;
    foodEatenElement.textContent = foodEaten;
    
    // Generate first food
    generateFood();
    
    // Hide start screen
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    
    // Start game loop
    gameRunning = true;
    gamePaused = false;
    
    // Start timer
    startTime = new Date();
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(updateTimer, 1000);
    
    // Start game loop
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(update, gameSpeed);
}

// Update timer
function updateTimer() {
    if (!gameRunning || gamePaused) return;
    const now = new Date();
    const diff = Math.floor((now - startTime) / 1000);
    const minutes = Math.floor(diff / 60).toString().padStart(2, '0');
    const seconds = (diff % 60).toString().padStart(2, '0');
    gameTimeElement.textContent = `${minutes}:${seconds}`;
}

// Update game state
function update() {
    if (!gameRunning || gamePaused) return;
    
    // Update direction
    direction = { ...nextDirection };
    
    // Calculate new head position
    const head = { ...snake[0] };
    head.x += direction.x;
    head.y += direction.y;
    
    // Check wall collision
    if (head.x < 0 || head.x >= GRID_WIDTH || head.y < 0 || head.y >= GRID_HEIGHT) {
        gameOver();
        return;
    }
    
    // Check self collision
    for (let segment of snake) {
        if (segment.x === head.x && segment.y === head.y) {
            gameOver();
            return;
        }
    }
    
    // Add new head
    snake.unshift(head);
    
    // Check food collision
    if (head.x === food.x && head.y === food.y) {
        // Increase score
        score += 10 * speedLevel;
        scoreElement.textContent = score;
        
        // Update stats
        foodEaten++;
        foodEatenElement.textContent = foodEaten;
        snakeLengthElement.textContent = snake.length;
        
        // Increase speed every 5 foods
        if (foodEaten % 5 === 0) {
            speedLevel++;
            gameSpeed = Math.max(50, gameSpeed - 20);
            clearInterval(gameLoop);
            gameLoop = setInterval(update, gameSpeed);
            gameSpeedElement.textContent = `Level ${speedLevel}`;
        }
        
        // Generate new food
        generateFood();
        
        // Update high score
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
    } else {
        // Remove tail if no food eaten
        snake.pop();
    }
    
    // Draw everything
    draw();
}

// Draw game
function draw() {
    // Clear canvas with gradient
    const gradient = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    gradient.addColorStop(0, '#0a0a15');
    gradient.addColorStop(1, '#151530');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Draw grid (subtle)
    ctx.strokeStyle = 'rgba(100, 100, 255, 0.05)';
    ctx.lineWidth = 0.5;
    for (let x = 0; x <= GRID_WIDTH; x++) {
        ctx.beginPath();
        ctx.moveTo(x * GRID_SIZE, 0);
        ctx.lineTo(x * GRID_SIZE, CANVAS_HEIGHT);
        ctx.stroke();
    }
    for (let y = 0; y <= GRID_HEIGHT; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * GRID_SIZE);
        ctx.lineTo(CANVAS_WIDTH, y * GRID_SIZE);
        ctx.stroke();
    }
    
    // Draw snake
    snake.forEach((segment, index) => {
        const x = segment.x * GRID_SIZE;
        const y = segment.y * GRID_SIZE;
        
        // Head gradient
        if (index === 0) {
            const headGradient = ctx.createRadialGradient(
                x + GRID_SIZE/2, y + GRID_SIZE/2, 0,
                x + GRID_SIZE/2, y + GRID_SIZE/2, GRID_SIZE/2
            );
            headGradient.addColorStop(0, '#00dbde');
            headGradient.addColorStop(1, '#0077ff');
            ctx.fillStyle = headGradient;
        } else {
            // Body gradient
            const bodyGradient = ctx.createRadialGradient(
                x + GRID_SIZE/2, y + GRID_SIZE/2, 0,
                x + GRID_SIZE/2, y + GRID_SIZE/2, GRID_SIZE/2
            );
            const intensity = 0.7 + (0.3 * (index / snake.length));
            bodyGradient.addColorStop(0, `rgba(0, 219, 222, ${intensity})`);
            bodyGradient.addColorStop(1, `rgba(0, 119, 255, ${intensity})`);
            ctx.fillStyle = bodyGradient;
        }
        
        // Draw rounded rectangle
        const radius = GRID_SIZE / 4;
        ctx.beginPath();
        ctx.roundRect(x + 1, y + 1, GRID_SIZE - 2, GRID_SIZE - 2, radius);
        ctx.fill();
        
        // Glow effect
        ctx.shadowColor = index === 0 ? '#00dbde' : '#0077ff';
        ctx.shadowBlur = 15;
        ctx.fill();
        ctx.shadowBlur = 0;
    });
    
    // Draw food
    const foodX = food.x * GRID_SIZE;
    const foodY = food.y * GRID_SIZE;
    
    // Food glow animation
    const pulse = (Math.sin(Date.now() / 200) + 1) / 2;
    const foodSize = GRID_SIZE * (0.7 + 0.3 * pulse);
    
    // Food gradient
    const foodGradient = ctx.createRadialGradient(
        foodX + GRID_SIZE/2, foodY + GRID_SIZE/2, 0,
        foodX + GRID_SIZE/2, foodY + GRID_SIZE/2, foodSize/2
    );
    foodGradient.addColorStop(0, '#ff0080');
    foodGradient.addColorStop(1, '#fc00ff');
    
    ctx.fillStyle = foodGradient;
    ctx.beginPath();
    ctx.arc(foodX + GRID_SIZE/2, foodY + GRID_SIZE/2, foodSize/2, 0, Math.PI * 2);
    ctx.fill();
    
    // Food outer glow
    ctx.shadowColor = '#ff0080';
    ctx.shadowBlur = 20;
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Draw score on canvas (optional)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.font = '16px Orbitron';
    ctx.fillText(`SCORE: ${score}`, 20, 30);
    ctx.fillText(`LENGTH: ${snake.length}`, 20, 55);
}

// Generate food at random position
function generateFood() {
    let newFood;
    let validPosition = false;
    
    while (!validPosition) {
        newFood = {
            x: Math.floor(Math.random() * GRID_WIDTH),
            y: Math.floor(Math.random() * GRID_HEIGHT)
        };
        
        validPosition = true;
        for (let segment of snake) {
            if (segment.x === newFood.x && segment.y === newFood.y) {
                validPosition = false;
                break;
            }
        }
    }
    
    food = newFood;
}

// Game over
function gameOver() {
    gameRunning = false;
    clearInterval(gameLoop);
    clearInterval(timerInterval);
    
    // Update final score
    finalScoreElement.textContent = score;
    
    // Show game over screen
    gameOverScreen.classList.remove('hidden');
}

// Toggle pause
function togglePause() {
    if (!gameRunning) return;
    
    gamePaused = !gamePaused;
    if (gamePaused) {
        pauseScreen.classList.remove('hidden');
        clearInterval(gameLoop);
    } else {
        pauseScreen.classList.add('hidden');
        gameLoop = setInterval(update, gameSpeed);
    }
}

// Resume game
function resumeGame() {
    if (gameRunning && gamePaused) {
        gamePaused = false;
        pauseScreen.classList.add('hidden');
        gameLoop = setInterval(update, gameSpeed);
    }
}

// Restart game
function restartGame() {
    // Stop current game
    if (gameLoop) clearInterval(gameLoop);
    if (timerInterval) clearInterval(timerInterval);
    
    // Hide all overlays
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    
    // Start new game
    startGame();
}

// Initialize game when page loads
window.addEventListener('DOMContentLoaded', init);

// Add roundRect support if not available
if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, width, height, radius) {
        if (typeof radius === 'number') {
            radius = {tl: radius, tr: radius, br: radius, bl: radius};
        } else {
            radius = {tl: 0, tr: 0, br: 0, bl: 0, ...radius};
        }
        this.beginPath();
        this.moveTo(x + radius.tl, y);
        this.lineTo(x + width - radius.tr, y);
        this.quadraticCurveTo(x + width, y, x + width, y + radius.tr);
        this.lineTo(x + width, y + height - radius.br);
        this.quadraticCurveTo(x + width, y + height, x + width - radius.br, y + height);
        this.lineTo(x + radius.bl, y + height);
        this.quadraticCurveTo(x, y + height, x, y + height - radius.bl);
        this.lineTo(x, y + radius.tl);
        this.quadraticCurveTo(x, y, x + radius.tl, y);
        this.closePath();
        return this;
    };
}