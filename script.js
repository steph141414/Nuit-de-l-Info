// --- ANIMATION DE LA FRESQUE ---
document.addEventListener('DOMContentLoaded', () => {
  const etapes = document.querySelectorAll('.etape');
  if (!etapes.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        } else if (entry.boundingClientRect.top > 0) {
          entry.target.classList.remove('visible');
        }
      });
    },
    {
      threshold: 0.25,
      rootMargin: '0px 0px -60px 0px'
    }
  );

  etapes.forEach((etape) => observer.observe(etape));
});

// --- JEU FRESQUE JUMP ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const hud = document.getElementById('hud');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const currentScoreEl = document.getElementById('current-score');
const finalScoreEl = document.getElementById('final-score');
const gameOverlay = document.getElementById('game-overlay');
const playGameBtn = document.getElementById('play-game-btn');
const exitBtns = document.querySelectorAll('.exit-btn');

const GAME_WIDTH = 400;
const GAME_HEIGHT = 600;
const dpr = window.devicePixelRatio || 1;

if(canvas) {
    canvas.width = GAME_WIDTH * dpr;
    canvas.height = GAME_HEIGHT * dpr;
    ctx.scale(dpr, dpr);
}

let animationId;
let gameRunning = false;
let score = 0;
let cameraY = 0;
let fresqueDates = [];

const tuxImg = new Image();
tuxImg.src = 'https://upload.wikimedia.org/wikipedia/commons/a/af/Tux.png';

const player = {
    x: 0,
    y: 0,
    width: 40,
    height: 48,
    vx: 0,
    vy: 0,
    speed: 5,
    jumpStrength: -9.5,
    gravity: 0.35
};

let platforms = [];
const platformWidth = 80;
const platformHeight = 25;

const keys = { ArrowLeft: false, ArrowRight: false };

window.addEventListener('keydown', (e) => { if (keys.hasOwnProperty(e.code)) keys[e.code] = true; });
window.addEventListener('keyup', (e) => { if (keys.hasOwnProperty(e.code)) keys[e.code] = false; });

if(playGameBtn) {
    playGameBtn.addEventListener('click', () => {
        fresqueDates = Array.from(document.querySelectorAll('.annee')).map(el => el.textContent.trim());
        if (fresqueDates.length === 0) fresqueDates = ['2026', '2031', '2036', '2041', '2046'];
        gameOverlay.classList.remove('hidden');
    });
}

function quitGame() {
    gameRunning = false;
    gameOverlay.classList.add('hidden');
    startScreen.classList.remove('hidden');
    gameOverScreen.classList.add('hidden');
    hud.classList.add('hidden');
}

exitBtns.forEach(btn => btn.addEventListener('click', quitGame));

function spawnPlatform(y) {
    const x = Math.random() * (GAME_WIDTH - platformWidth);
    const rand = Math.random();
    let type = 'normal';
    
    if (rand < 0.1) type = 'boost';
    else if (rand < 0.25) type = 'once';
    
    const text = fresqueDates[Math.floor(Math.random() * fresqueDates.length)];
    platforms.push({ x, y, type, text });
}

function initGame() {
    score = 0;
    cameraY = 0;
    platforms = [];
    
    const startY = GAME_HEIGHT - 100;
    platforms.push({ x: GAME_WIDTH / 2 - platformWidth / 2, y: startY, type: 'normal', text: 'Départ' });
    
    player.x = GAME_WIDTH / 2 - player.width / 2;
    player.y = startY - player.height;
    player.vx = 0;
    player.vy = player.jumpStrength;
    
    for (let i = 1; i < 8; i++) spawnPlatform(startY - i * 80);
    
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    hud.classList.remove('hidden');
    gameRunning = true;
    loop();
}

function update() {
    if (keys.ArrowLeft) player.vx = -player.speed;
    else if (keys.ArrowRight) player.vx = player.speed;
    else player.vx = 0;

    player.x += player.vx;
    player.vy += player.gravity;
    player.y += player.vy;

    if (player.x < -player.width) player.x = GAME_WIDTH;
    if (player.x > GAME_WIDTH) player.x = -player.width;

    if (player.y < GAME_HEIGHT / 2) {
        const diff = (GAME_HEIGHT / 2) - player.y;
        player.y = GAME_HEIGHT / 2;
        cameraY += diff;
        score += Math.floor(diff);
        platforms.forEach(p => p.y += diff);
    }

    platforms = platforms.filter(p => p.y < GAME_HEIGHT);

    if (platforms.length === 0 || platforms[platforms.length - 1].y > 80) {
        spawnPlatform(platforms.length > 0 ? platforms[platforms.length - 1].y - 80 : 0);
    }

    if (player.vy > 0) {
        platforms.forEach((p, index) => {
            if (
                player.x < p.x + platformWidth &&
                player.x + player.width > p.x &&
                player.y + player.height > p.y &&
                player.y + player.height < p.y + platformHeight + player.vy
            ) {
                player.y = p.y - player.height;
                player.vy = (p.type === 'boost') ? player.jumpStrength * 1.5 : player.jumpStrength;
                if (p.type === 'once') platforms.splice(index, 1);
            }
        });
    }

    if (player.y > GAME_HEIGHT) {
        gameRunning = false;
        gameOverScreen.classList.remove('hidden');
        hud.classList.add('hidden');
        finalScoreEl.textContent = score;
    }

    currentScoreEl.textContent = score;
}

function draw() {
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    platforms.forEach(p => {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.05)';
        ctx.fillRect(p.x, p.y + 4, platformWidth, platformHeight);

        if (p.type === 'normal') {
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = '#e2e8f0'; 
        } else if (p.type === 'boost') {
            ctx.fillStyle = '#0f766e';
            ctx.strokeStyle = '#0f766e';
        } else if (p.type === 'once') {
            ctx.fillStyle = '#64748b';
            ctx.strokeStyle = '#64748b';
        }
        
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, platformWidth, platformHeight, 4);
        ctx.fill();
        if(p.type === 'normal') ctx.stroke();
        
        ctx.fillStyle = (p.type === 'normal') ? '#1e293b' : '#ffffff';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.text, p.x + platformWidth / 2, p.y + platformHeight / 2);
    });

    if (tuxImg.complete && tuxImg.naturalWidth !== 0) {
        ctx.drawImage(tuxImg, player.x, player.y, player.width, player.height);
    } else {
        ctx.fillStyle = '#000';
        ctx.fillRect(player.x, player.y, player.width, player.height);
    }
}

function loop() {
    if (!gameRunning) return;
    update();
    draw();
    animationId = requestAnimationFrame(loop);
}

if(startBtn) startBtn.addEventListener('click', initGame);
if(restartBtn) restartBtn.addEventListener('click', initGame);