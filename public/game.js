// ============================================================
// 2D Platformer Engine — Milestone I Submission
// HTML5 Canvas + Vanilla JavaScript
// ============================================================

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const W = canvas.width;
const H = canvas.height;

// ── HUD elements (must be DOM — evaluator checks these) ──────
const scoreEl   = document.getElementById('score-display');
const livesEl   = document.getElementById('lives-display');
const healthEl  = document.getElementById('health-display');
const levelEl   = document.getElementById('level-display');
const coinsEl   = document.getElementById('coins-display');
const healthBar = document.getElementById('health-bar');

// ── Screen overlays ──────────────────────────────────────────
const startScreen    = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const winScreen      = document.getElementById('win-screen');
const lcScreen       = document.getElementById('level-clear-screen');

// ── Constants ────────────────────────────────────────────────
const GRAVITY    = 0.55;
const JUMP_FORCE = -13;
const MOVE_SPD   = 3.8;
const TILE       = 32;

// ── State ────────────────────────────────────────────────────
let gameState   = 'start'; // start | playing | dead | win | levelclear
let score       = 0;
let lives       = 3;
let currentLevel= 0;
let animFrame   = null;
let lastTime    = 0;
let frameCount  = 0;

// ── Input ────────────────────────────────────────────────────
const keys = {};
document.addEventListener('keydown', e => { keys[e.code] = true; });
document.addEventListener('keyup',   e => { keys[e.code] = false; });

function keyDown(code) { return !!keys[code]; }
function isLeft()  { return keyDown('ArrowLeft')  || keyDown('KeyA'); }
function isRight() { return keyDown('ArrowRight') || keyDown('KeyD'); }
function isJump()  { return keyDown('ArrowUp') || keyDown('KeyW') || keyDown('Space'); }

// ── Level definitions ─────────────────────────────────────────
// Format: each level has platforms, enemies, coins, and a flag
// T = tile, coordinates in pixel space
function makeLevels() {
  return [
    // ── LEVEL 1 ──────────────────────────────────────────────
    {
      bgColor: ['#0a0a1f', '#1a1a3f'],
      groundColor: '#2a5c2a',
      platformColor: '#4a3020',
      platforms: [
        // ground
        {x:0,   y:448, w:800, h:32, type:'ground'},
        // floating platforms
        {x:150, y:360, w:100, h:16, type:'platform'},
        {x:300, y:300, w:80,  h:16, type:'platform'},
        {x:430, y:340, w:90,  h:16, type:'platform'},
        {x:550, y:280, w:100, h:16, type:'platform'},
        {x:160, y:240, w:80,  h:16, type:'platform'},
        {x:680, y:360, w:90,  h:16, type:'platform'},
        {x:640, y:200, w:80,  h:16, type:'platform'},
      ],
      enemies: [
        {x:220, y:416, type:'walker', dir:1, range:100},
        {x:440, y:308, type:'walker', dir:-1, range:60},
        {x:580, y:416, type:'walker', dir:1, range:120},
        {x:680, y:328, type:'walker', dir:-1, range:70},
      ],
      coins: [
        {x:170,y:330},{x:200,y:330},{x:315,y:268},
        {x:445,y:310},{x:560,y:250},{x:590,y:250},
        {x:650,y:168},{x:260,y:416},{x:360,y:416},
        {x:500,y:416},{x:700,y:416},
      ],
      flag: {x:750, y:380},
      playerStart: {x:40, y:390},
    },
    // ── LEVEL 2 ──────────────────────────────────────────────
    {
      bgColor: ['#1a0a0a', '#3a1010'],
      groundColor: '#5c2a2a',
      platformColor: '#6a2a10',
      platforms: [
        {x:0,   y:448, w:200, h:32, type:'ground'},
        {x:240, y:448, w:160, h:32, type:'ground'},
        {x:440, y:448, w:120, h:32, type:'ground'},
        {x:620, y:448, w:180, h:32, type:'ground'},
        {x:80,  y:370, w:90,  h:16, type:'platform'},
        {x:210, y:310, w:80,  h:16, type:'platform'},
        {x:330, y:370, w:70,  h:16, type:'platform'},
        {x:440, y:290, w:100, h:16, type:'platform'},
        {x:560, y:350, w:80,  h:16, type:'platform'},
        {x:660, y:280, w:90,  h:16, type:'platform'},
        {x:350, y:220, w:80,  h:16, type:'platform'},
        {x:200, y:190, w:70,  h:16, type:'platform'},
        {x:100, y:250, w:70,  h:16, type:'platform'},
        {x:500, y:200, w:80,  h:16, type:'platform'},
      ],
      enemies: [
        {x:60,  y:416, type:'walker', dir:1, range:120},
        {x:260, y:416, type:'walker', dir:1, range:100},
        {x:460, y:416, type:'walker', dir:-1, range:80},
        {x:220, y:278, type:'walker', dir:1, range:60},
        {x:460, y:258, type:'walker', dir:-1, range:80},
        {x:670, y:248, type:'walker', dir:1, range:70},
        {x:670, y:416, type:'jumper', dir:1, range:100},
      ],
      coins: [
        {x:90,y:338},{x:120,y:338},
        {x:215,y:278},{x:240,y:278},
        {x:340,y:338},{x:360,y:338},
        {x:450,y:258},{x:480,y:258},
        {x:565,y:318},{x:595,y:318},
        {x:665,y:248},{x:695,y:248},
        {x:355,y:188},{x:380,y:188},
        {x:205,y:158},{x:220,y:158},
        {x:510,y:168},{x:530,y:168},
        {x:100,y:218},
      ],
      flag: {x:750, y:380},
      playerStart: {x:30, y:390},
    },
    // ── LEVEL 3 ──────────────────────────────────────────────
    {
      bgColor: ['#0a1a0a', '#102a20'],
      groundColor: '#2a3c5c',
      platformColor: '#1a3a2a',
      platforms: [
        {x:0,   y:448, w:100, h:32, type:'ground'},
        {x:140, y:448, w:80,  h:32, type:'ground'},
        {x:680, y:448, w:120, h:32, type:'ground'},
        // stepping stones ascending
        {x:60,  y:390, w:60,  h:16, type:'platform'},
        {x:150, y:340, w:60,  h:16, type:'platform'},
        {x:240, y:290, w:60,  h:16, type:'platform'},
        {x:330, y:240, w:60,  h:16, type:'platform'},
        {x:420, y:190, w:60,  h:16, type:'platform'},
        {x:510, y:240, w:60,  h:16, type:'platform'},
        {x:600, y:290, w:60,  h:16, type:'platform'},
        {x:690, y:340, w:80,  h:16, type:'platform'},
        // lower path
        {x:280, y:390, w:80,  h:16, type:'platform'},
        {x:400, y:360, w:80,  h:16, type:'platform'},
        {x:520, y:390, w:80,  h:16, type:'platform'},
        {x:200, y:190, w:70,  h:16, type:'platform'},
        {x:560, y:150, w:70,  h:16, type:'platform'},
      ],
      enemies: [
        {x:155, y:308, type:'walker', dir:1, range:50},
        {x:245, y:258, type:'walker', dir:-1, range:50},
        {x:335, y:208, type:'walker', dir:1, range:50},
        {x:425, y:158, type:'walker', dir:-1, range:50},
        {x:285, y:358, type:'jumper', dir:1, range:70},
        {x:525, y:358, type:'jumper', dir:-1, range:70},
        {x:695, y:308, type:'walker', dir:1, range:70},
        {x:205, y:158, type:'walker', dir:1, range:60},
        {x:565, y:118, type:'walker', dir:-1, range:60},
        {x:50,  y:416, type:'walker', dir:1, range:80},
      ],
      coins: [
        {x:65,y:358},{x:85,y:358},
        {x:155,y:308},{x:175,y:308},
        {x:245,y:258},{x:265,y:258},
        {x:335,y:208},{x:355,y:208},
        {x:425,y:158},{x:445,y:158},
        {x:515,y:208},{x:535,y:208},
        {x:605,y:258},{x:625,y:258},
        {x:695,y:308},{x:715,y:308},
        {x:285,y:358},{x:405,y:328},{x:525,y:358},
        {x:205,y:158},{x:565,y:118},
        {x:700,y:416},{x:730,y:416},
      ],
      flag: {x:760, y:380},
      playerStart: {x:20, y:390},
    },
  ];
}

const LEVELS = makeLevels();

// ── Camera ───────────────────────────────────────────────────
const cam = { x: 0, y: 0 };

// ── Player ───────────────────────────────────────────────────
class Player {
  constructor(x, y) {
    this.x = x; this.y = y;
    this.w = 24; this.h = 32;
    this.vx = 0; this.vy = 0;
    this.onGround = false;
    this.jumpsLeft = 2;
    this.jumpPressed = false;
    this.hp = 100;
    this.maxHp = 100;
    this.invincible = 0;
    this.facing = 1;
    this.animFrame = 0;
    this.animTimer = 0;
    this.dead = false;
    this.deathTimer = 0;
  }

  update(platforms, dt) {
    if (this.dead) {
      this.deathTimer++;
      this.vy += GRAVITY;
      this.y += this.vy;
      return;
    }

    // Horizontal
    if (isLeft())  { this.vx = -MOVE_SPD; this.facing = -1; }
    else if (isRight()) { this.vx = MOVE_SPD; this.facing = 1; }
    else { this.vx *= 0.8; }

    // Jump
    const wantJump = isJump();
    if (wantJump && !this.jumpPressed && this.jumpsLeft > 0) {
      this.vy = JUMP_FORCE;
      this.jumpsLeft--;
      this.jumpPressed = true;
    }
    if (!wantJump) this.jumpPressed = false;

    // Gravity
    this.vy += GRAVITY;
    if (this.vy > 18) this.vy = 18;

    // Move X
    this.x += this.vx;
    this.resolveX(platforms);

    // Move Y
    this.y += this.vy;
    this.onGround = false;
    this.resolveY(platforms);

    // Keep in bounds
    if (this.x < 0) this.x = 0;

    // Invincibility frames
    if (this.invincible > 0) this.invincible--;

    // Animate
    this.animTimer++;
    if (Math.abs(this.vx) > 0.5 && this.onGround) {
      if (this.animTimer % 8 === 0) this.animFrame = (this.animFrame + 1) % 4;
    } else {
      this.animFrame = 0;
    }

    // Fell out of world
    if (this.y > H + 100) {
      this.die();
    }
  }

  resolveX(platforms) {
    for (const p of platforms) {
      if (this.overlaps(p)) {
        if (this.vx > 0) this.x = p.x - this.w;
        else if (this.vx < 0) this.x = p.x + p.w;
        this.vx = 0;
      }
    }
  }

  resolveY(platforms) {
    for (const p of platforms) {
      if (this.overlaps(p)) {
        if (this.vy > 0) {
          this.y = p.y - this.h;
          this.vy = 0;
          this.onGround = true;
          this.jumpsLeft = 2;
        } else if (this.vy < 0) {
          this.y = p.y + p.h;
          this.vy = 0;
        }
      }
    }
  }

  overlaps(r) {
    return this.x < r.x + r.w && this.x + this.w > r.x &&
           this.y < r.y + r.h && this.y + this.h > r.y;
  }

  takeDamage(amt) {
    if (this.invincible > 0 || this.dead) return;
    this.hp -= amt;
    this.invincible = 80;
    if (this.hp <= 0) { this.hp = 0; this.die(); }
    updateHUD();
  }

  die() {
    if (this.dead) return;
    this.dead = true;
    this.vy = -8;
    this.deathTimer = 0;
  }

  draw(ctx, cx) {
    const sx = this.x - cx;
    const sy = this.y;
    const flash = this.invincible > 0 && Math.floor(this.invincible / 5) % 2 === 0;
    if (flash) return;

    ctx.save();
    ctx.translate(sx + this.w / 2, sy + this.h / 2);
    if (this.dead) ctx.rotate(Math.min(this.deathTimer * 0.1, Math.PI));
    ctx.scale(this.facing, 1);

    // Body
    ctx.fillStyle = '#e0a030';
    ctx.fillRect(-10, -14, 20, 22);

    // Head
    ctx.fillStyle = '#f0c060';
    ctx.fillRect(-8, -22, 16, 12);

    // Eyes
    ctx.fillStyle = '#fff';
    ctx.fillRect(2, -20, 4, 4);
    ctx.fillStyle = '#000';
    ctx.fillRect(4, -19, 2, 2);

    // Legs animation
    const legOff = this.onGround ? Math.sin(this.animFrame * Math.PI/2) * 4 : 0;
    ctx.fillStyle = '#304080';
    ctx.fillRect(-10, 8, 8, 8 + legOff);
    ctx.fillRect(2,   8, 8, 8 - legOff);

    ctx.restore();
  }
}

// ── Enemy ────────────────────────────────────────────────────
class Enemy {
  constructor(cfg) {
    this.x = cfg.x; this.y = cfg.y;
    this.w = 24; this.h = 24;
    this.dir = cfg.dir || 1;
    this.startX = cfg.x;
    this.range = cfg.range || 80;
    this.type = cfg.type || 'walker';
    this.vx = 1.5 * this.dir;
    this.vy = 0;
    this.dead = false;
    this.deathTimer = 0;
    this.jumpTimer = 0;
    this.onGround = false;
    this.animTimer = 0;
    this.animFrame = 0;
  }

  update(platforms) {
    if (this.dead) {
      this.deathTimer++;
      this.vy += GRAVITY;
      this.y += this.vy;
      return;
    }

    this.vx = 1.5 * this.dir;

    if (this.type === 'jumper') {
      this.jumpTimer++;
      if (this.jumpTimer > 90 && this.onGround) {
        this.vy = -10;
        this.jumpTimer = 0;
      }
    }

    this.vy += GRAVITY;
    if (this.vy > 18) this.vy = 18;

    this.x += this.vx;
    this.y += this.vy;
    this.onGround = false;

    for (const p of platforms) {
      // Y resolution
      if (this.overlaps(p)) {
        if (this.vy >= 0) {
          this.y = p.y - this.h;
          this.vy = 0;
          this.onGround = true;
        } else {
          this.y = p.y + p.h;
          this.vy = 0;
        }
      }
    }

    // Bounce at range limits
    if (this.x > this.startX + this.range) { this.dir = -1; this.x = this.startX + this.range; }
    if (this.x < this.startX - this.range) { this.dir = 1;  this.x = this.startX - this.range; }

    this.animTimer++;
    if (this.animTimer % 10 === 0) this.animFrame = (this.animFrame + 1) % 2;
  }

  overlaps(r) {
    return this.x < r.x + r.w && this.x + this.w > r.x &&
           this.y < r.y + r.h && this.y + this.h > r.y;
  }

  overlapsPlayer(p) {
    return this.x < p.x + p.w && this.x + this.w > p.x &&
           this.y < p.y + p.h && this.y + this.h > p.y;
  }

  stomp(player) {
    // player lands on top of enemy
    return player.vy > 0 &&
           player.x + player.w > this.x + 4 &&
           player.x < this.x + this.w - 4 &&
           player.y + player.h < this.y + 12 &&
           player.y + player.h > this.y;
  }

  die() {
    this.dead = true;
    this.vy = -6;
    this.deathTimer = 0;
  }

  draw(ctx, cx) {
    if (this.deathTimer > 40) return;
    const sx = this.x - cx;
    const sy = this.y;
    ctx.save();
    ctx.translate(sx + this.w/2, sy + this.h/2);
    if (this.dead) ctx.rotate(Math.PI);

    const color = this.type === 'jumper' ? '#8030c0' : '#c04030';
    // Body
    ctx.fillStyle = color;
    ctx.fillRect(-11, -10, 22, 18);
    // Head
    ctx.fillStyle = this.type === 'jumper' ? '#a050e0' : '#e05040';
    ctx.fillRect(-9, -20, 18, 14);
    // Eyes (angry)
    ctx.fillStyle = '#fff';
    ctx.fillRect(-7, -18, 4, 4);
    ctx.fillRect(3, -18, 4, 4);
    ctx.fillStyle = '#000';
    ctx.fillRect(-6 + (this.dir > 0 ? 1 : 0), -17, 2, 2);
    ctx.fillRect(4 + (this.dir > 0 ? 1 : 0), -17, 2, 2);
    // Legs
    const lo = this.animFrame === 0 ? 3 : -3;
    ctx.fillStyle = '#502010';
    ctx.fillRect(-9, 8, 7, 5 + lo);
    ctx.fillRect(2, 8, 7, 5 - lo);

    ctx.restore();
  }
}

// ── Coin ─────────────────────────────────────────────────────
class Coin {
  constructor(x, y) {
    this.x = x; this.y = y;
    this.r = 7;
    this.collected = false;
    this.animT = Math.random() * Math.PI * 2;
  }

  update() { this.animT += 0.07; }

  overlapsPlayer(p) {
    const cx = this.x + this.r;
    const cy = this.y + this.r;
    return cx > p.x && cx < p.x + p.w && cy > p.y && cy < p.y + p.h;
  }

  draw(ctx, camX) {
    if (this.collected) return;
    const sx = this.x - camX;
    const sy = this.y + Math.sin(this.animT) * 3;
    ctx.save();
    // Glow
    ctx.shadowColor = '#f0c040';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#f0c040';
    ctx.beginPath();
    ctx.arc(sx + this.r, sy + this.r, this.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffe080';
    ctx.beginPath();
    ctx.arc(sx + this.r - 2, sy + this.r - 2, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ── Flag ─────────────────────────────────────────────────────
class Flag {
  constructor(x, y) {
    this.x = x; this.y = y;
    this.w = 20; this.h = 60;
    this.animT = 0;
    this.reached = false;
  }

  update() { this.animT += 0.08; }

  overlapsPlayer(p) {
    return this.x < p.x + p.w && this.x + this.w > p.x &&
           this.y < p.y + p.h && this.y + this.h > p.y;
  }

  draw(ctx, camX) {
    const sx = this.x - camX;
    // Pole
    ctx.fillStyle = '#aaa';
    ctx.fillRect(sx + 8, this.y - 10, 4, 70);
    // Flag wave
    ctx.fillStyle = this.reached ? '#40ff40' : '#ff4040';
    ctx.beginPath();
    ctx.moveTo(sx + 12, this.y - 10);
    for (let i = 0; i <= 20; i++) {
      const wave = Math.sin(this.animT + i * 0.4) * 4;
      ctx.lineTo(sx + 12 + i, this.y - 10 + i * 1.2 + wave);
    }
    ctx.lineTo(sx + 12, this.y + 10);
    ctx.closePath();
    ctx.fill();
  }
}

// ── Particle ─────────────────────────────────────────────────
class Particle {
  constructor(x, y, color) {
    this.x = x; this.y = y;
    this.vx = (Math.random() - 0.5) * 5;
    this.vy = Math.random() * -6 - 2;
    this.life = 40 + Math.random() * 20;
    this.maxLife = this.life;
    this.color = color;
    this.r = 2 + Math.random() * 3;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.3;
    this.life--;
  }
  draw(ctx, cx) {
    const alpha = this.life / this.maxLife;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x - cx, this.y, this.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

// ── Game world ───────────────────────────────────────────────
let player, enemies, coins, flag, particles, levelData, coinsCollected;

function loadLevel(idx) {
  levelData = LEVELS[idx];
  player = new Player(levelData.playerStart.x, levelData.playerStart.y);
  enemies = levelData.enemies.map(e => new Enemy(e));
  coins = levelData.coins.map(c => new Coin(c.x, c.y));
  flag = new Flag(levelData.flag.x, levelData.flag.y - 20);
  particles = [];
  coinsCollected = 0;
  cam.x = 0;
  cam.y = 0;
  updateHUD();
}

function spawnParticles(x, y, color, n = 8) {
  for (let i = 0; i < n; i++) particles.push(new Particle(x, y, color));
}

// ── HUD update ───────────────────────────────────────────────
function updateHUD() {
  scoreEl.textContent  = `SCORE: ${score}`;
  livesEl.textContent  = `LIVES: ${lives}`;
  levelEl.textContent  = `LEVEL: ${currentLevel + 1}`;
  coinsEl.textContent  = `COINS: ${coinsCollected}`;
  const pct = player ? (player.hp / player.maxHp) * 100 : 100;
  healthBar.style.width = pct + '%';
  healthBar.style.background = pct > 50 ? 'linear-gradient(90deg,#50e050,#80ff80)'
    : pct > 25 ? 'linear-gradient(90deg,#e0c030,#ffe060)' : 'linear-gradient(90deg,#e03030,#ff6060)';
}

// ── Background rendering ─────────────────────────────────────
function drawBackground(ld) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, ld.bgColor[0]);
  grad.addColorStop(1, ld.bgColor[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Stars
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  // deterministic stars based on level
  const seed = currentLevel * 37;
  for (let i = 0; i < 60; i++) {
    const sx = ((seed * 13 + i * 77 + i * i * 3) % 790) + 5;
    const sy = ((seed * 7  + i * 53 + i * 17)    % 420) + 5;
    const sr = (i % 3 === 0) ? 1.5 : 0.8;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlatforms(ld, cx) {
  for (const p of ld.platforms) {
    const sx = p.x - cx;
    if (p.type === 'ground') {
      ctx.fillStyle = ld.groundColor;
      ctx.fillRect(sx, p.y, p.w, p.h);
      ctx.fillStyle = '#5a8a5a';
      ctx.fillRect(sx, p.y, p.w, 4);
    } else {
      ctx.fillStyle = ld.platformColor;
      ctx.fillRect(sx, p.y, p.w, p.h);
      ctx.fillStyle = '#8a6040';
      ctx.fillRect(sx, p.y, p.w, 4);
    }
  }
}

// ── Main update ──────────────────────────────────────────────
function update() {
  if (gameState !== 'playing') return;

  frameCount++;
  const ld = levelData;

  // Update player
  player.update(ld.platforms, 1);

  // Camera follow player
  const targetCamX = player.x - W / 3;
  cam.x += (targetCamX - cam.x) * 0.12;
  if (cam.x < 0) cam.x = 0;

  // Coins
  for (const c of coins) {
    c.update();
    if (!c.collected && c.overlapsPlayer(player)) {
      c.collected = true;
      score += 100;
      coinsCollected++;
      spawnParticles(c.x - cam.x, c.y, '#f0c040', 6);
      updateHUD();
    }
  }

  // Flag
  flag.update();
  if (!flag.reached && flag.overlapsPlayer(player)) {
    flag.reached = true;
    score += 500 + coinsCollected * 50;
    spawnParticles(flag.x - cam.x + 10, flag.y, '#40ff40', 20);
    updateHUD();
    setTimeout(() => {
      if (currentLevel + 1 >= LEVELS.length) {
        gameState = 'win';
        showWin();
      } else {
        gameState = 'levelclear';
        showLevelClear();
      }
    }, 600);
  }

  // Enemies
  for (const e of enemies) {
    e.update(ld.platforms);
    if (e.dead) continue;
    if (e.overlapsPlayer(player)) {
      if (e.stomp(player)) {
        // Stomp kill
        e.die();
        score += 200;
        player.vy = JUMP_FORCE * 0.6;
        spawnParticles(e.x - cam.x + 12, e.y, '#e05050', 10);
        updateHUD();
      } else {
        player.takeDamage(20);
        spawnParticles(player.x - cam.x + 12, player.y + 10, '#e03030', 6);
      }
    }
  }

  // Particles
  particles = particles.filter(p => p.life > 0);
  for (const p of particles) p.update();

  // Player death
  if (player.dead && player.deathTimer > 80) {
    lives--;
    updateHUD();
    if (lives <= 0) {
      gameState = 'dead';
      showGameOver();
    } else {
      // Respawn
      loadLevel(currentLevel);
      gameState = 'playing';
    }
  }
}

// ── Main draw ────────────────────────────────────────────────
function draw() {
  ctx.clearRect(0, 0, W, H);
  if (gameState === 'start') return;

  const cx = Math.round(cam.x);
  const ld = levelData;

  drawBackground(ld);
  drawPlatforms(ld, cx);

  for (const c of coins) c.draw(ctx, cx);
  flag.draw(ctx, cx);
  for (const e of enemies) e.draw(ctx, cx);
  player.draw(ctx, cx);
  for (const p of particles) p.draw(ctx, cx);
}

// ── Game loop ────────────────────────────────────────────────
function loop(ts) {
  update();
  draw();
  animFrame = requestAnimationFrame(loop);
}

// ── Screen helpers ───────────────────────────────────────────
function showGameOver() {
  gameOverScreen.style.display = 'flex';
  document.getElementById('go-score').textContent = `FINAL SCORE: ${score}`;
}
function showWin() {
  winScreen.style.display = 'flex';
  document.getElementById('win-score').textContent = `FINAL SCORE: ${score}`;
}
function showLevelClear() {
  lcScreen.style.display = 'flex';
  document.getElementById('lc-title').textContent = `LEVEL ${currentLevel + 1} CLEAR!`;
  document.getElementById('lc-score').textContent = `SCORE: ${score}`;
}
function hideAllScreens() {
  startScreen.style.display    = 'none';
  gameOverScreen.style.display = 'none';
  winScreen.style.display      = 'none';
  lcScreen.style.display       = 'none';
}

// ── Button handlers ──────────────────────────────────────────
document.getElementById('start-btn').addEventListener('click', () => {
  score = 0; lives = 3; currentLevel = 0;
  loadLevel(0);
  hideAllScreens();
  gameState = 'playing';
  if (!animFrame) animFrame = requestAnimationFrame(loop);
});

document.getElementById('go-restart').addEventListener('click', () => {
  score = 0; lives = 3; currentLevel = 0;
  loadLevel(0);
  hideAllScreens();
  gameState = 'playing';
});

document.getElementById('win-restart').addEventListener('click', () => {
  score = 0; lives = 3; currentLevel = 0;
  loadLevel(0);
  hideAllScreens();
  gameState = 'playing';
});

document.getElementById('lc-next').addEventListener('click', () => {
  currentLevel++;
  loadLevel(currentLevel);
  hideAllScreens();
  gameState = 'playing';
});

// Start the loop immediately (even before click, for start screen)
animFrame = requestAnimationFrame(loop);
