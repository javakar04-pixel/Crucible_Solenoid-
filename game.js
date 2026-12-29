(() => {
  'use strict';

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  // UI elements
  const hud = document.getElementById('hud');
  const startScreen = document.getElementById('startScreen');
  const instructionsScreen = document.getElementById('instructionsScreen');
  const levelCompleteScreen = document.getElementById('levelCompleteScreen');
  const victoryScreen = document.getElementById('victoryScreen');
  const pauseScreen = document.getElementById('pauseScreen');
  const gameOverScreen = document.getElementById('gameOverScreen');

  const scoreVal = document.getElementById('scoreVal');
  const multVal = document.getElementById('multVal');
  const waveVal = document.getElementById('waveVal');
  const livesVal = document.getElementById('livesVal');
  const rhythmVal = document.getElementById('rhythmVal');
  const beatDot = document.getElementById('beatDot');
  const highScoreVal = document.getElementById('highScoreVal');
  const hpBar = document.getElementById('hpBar');
  const levelProgressBar = document.getElementById('levelProgressBar');
  const levelProgressText = document.getElementById('levelProgressText');
  const pulseBar = document.getElementById('pulseBar');

  const finalScoreEl = document.getElementById('finalScore');
  const finalWaveEl = document.getElementById('finalWave');
  const finalBestEl = document.getElementById('finalBest');
  const newRecordBadge = document.getElementById('newRecordBadge');

  const startBtn = document.getElementById('startBtn');
  const continueUnlockedBtn = document.getElementById('continueUnlockedBtn');
  const unlockStatus = document.getElementById('unlockStatus');
  const instructionsBtn = document.getElementById('instructionsBtn');
  const restartFromMenuBtn = document.getElementById('restartFromMenuBtn');
  const backFromInstructionsBtn = document.getElementById('backFromInstructionsBtn');
  const playFromInstructionsBtn = document.getElementById('playFromInstructionsBtn');
  const nextLevelBtn = document.getElementById('nextLevelBtn');
  const menuFromLevelBtn = document.getElementById('menuFromLevelBtn');
  const levelCompleteTitle = document.getElementById('levelCompleteTitle');
  const levelCompleteGreeting = document.getElementById('levelCompleteGreeting');
  const unlockBanner = document.getElementById('unlockBanner');
  const lcScore = document.getElementById('lcScore');
  const lcRhythm = document.getElementById('lcRhythm');
  const lcHp = document.getElementById('lcHp');
  const victoryScoreEl = document.getElementById('victoryScore');
  const victoryLivesEl = document.getElementById('victoryLives');
  const victoryBestEl = document.getElementById('victoryBest');
  const victoryRecordBadge = document.getElementById('victoryRecordBadge');
  const playAgainVictoryBtn = document.getElementById('playAgainVictoryBtn');
  const menuFromVictoryBtn = document.getElementById('menuFromVictoryBtn');
  const resumeBtn = document.getElementById('resumeBtn');
  const restartFromPauseBtn = document.getElementById('restartFromPauseBtn');
  const restartBtn = document.getElementById('restartBtn');
  const muteBtn = document.getElementById('muteBtn');
  const pauseBtn = document.getElementById('pauseBtn');

  const STORAGE_KEY = 'crucible_solenoid_world_record';
  const UNLOCKED_KEY = 'crucible_solenoid_unlocked_level';

  // --- Procedural Web Audio Synthesizer ---
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    play(type) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      if (type === 'shoot') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(640, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
      } else if (type === 'pulse') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.14);
        osc.frequency.exponentialRampToValueAtTime(90, now + 0.35);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
      } else if (type === 'hit') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(70, now + 0.07);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.start(now);
        osc.stop(now + 0.07);
      } else if (type === 'explode') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(35, now + 0.22);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.22);
      } else if (type === 'orb') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(980, now + 0.09);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.09);
      } else if (type === 'damage') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.linearRampToValueAtTime(50, now + 0.25);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (type === 'wave') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(330, now);
        osc.frequency.setValueAtTime(440, now + 0.1);
        osc.frequency.setValueAtTime(660, now + 0.2);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);
      } else if (type === 'jump') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.exponentialRampToValueAtTime(490, now + 0.12);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
      } else if (type === 'land') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.exponentialRampToValueAtTime(55, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
      } else if (type === 'switch') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.setValueAtTime(560, now + 0.05);
        osc.frequency.exponentialRampToValueAtTime(840, now + 0.16);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now);
        osc.stop(now + 0.16);
      } else if (type === 'pinlock') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(65, now + 0.14);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.start(now);
        osc.stop(now + 0.14);
      } else if (type === 'beat') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(175, now);
        osc.frequency.exponentialRampToValueAtTime(85, now + 0.045);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        osc.start(now);
        osc.stop(now + 0.045);
      } else if (type === 'beatPerfect') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.06);
        osc.frequency.setValueAtTime(783.99, now + 0.12);
        gain.gain.setValueAtTime(0.13, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.28);
      } else if (type === 'ricochet') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(1320, now + 0.07);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.start(now);
        osc.stop(now + 0.07);
      } else if (type === 'levelComplete') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(554.37, now + 0.09);
        osc.frequency.setValueAtTime(659.25, now + 0.18);
        osc.frequency.setValueAtTime(880, now + 0.27);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        osc.start(now);
        osc.stop(now + 0.55);
      }
    }
  }

  const sfx = new SoundFX();

  // --- Input State ---
  const keys = new Set();
  const mouse = { x: W / 2, y: H / 2, down: false };

  // --- Game State ---
  let state = 'start'; // 'start' | 'playing' | 'paused' | 'levelComplete' | 'gameover'
  let highScore = Number(localStorage.getItem(STORAGE_KEY) || 0);
  let unlockedLevel = Math.max(1, Number(localStorage.getItem(UNLOCKED_KEY) || 1));
  highScoreVal.textContent = highScore.toLocaleString();

  function refreshUnlockUI() {
    if (unlockedLevel >= 2) {
      unlockStatus.textContent = `HIGHEST UNLOCKED SECTOR: LEVEL ${unlockedLevel}`;
      unlockStatus.classList.remove('hidden');
      continueUnlockedBtn.textContent = `PLAY LEVEL ${unlockedLevel}`;
      continueUnlockedBtn.classList.remove('hidden');
    } else {
      unlockStatus.classList.add('hidden');
      continueUnlockedBtn.classList.add('hidden');
    }
  }
  refreshUnlockUI();

  let score = 0;
  let multiplier = 1;
  let multTimer = 0;
  let wave = 1;
  const FINAL_LEVEL = 3;
  let waveSpawned = 0;
  let waveTarget = 8;
  let waveDefeated = 0;
  let lives = 3;
  const MAX_LIVES = 3;
  let spawnTimer = 0;
  let shakeTime = 0;
  let shakeMag = 0;
  let magnetTimer = 0;

  let player;
  let bullets = [];
  let enemies = [];
  let orbs = [];
  let particles = [];
  let shockwaves = [];
  let floatingTexts = [];
  let solenoids = [];
  let pinLocks = [];
  let mirrors = [];
  let mirrorReceivers = [];
  let slagHazards = [];
  let movingHazards = [];
  let splitDividers = [];
  let slagBurnTimer = 0;
  let envTime = 0;

  // Rhythmic Challenge state (tempo & switch sequence speed scale with level)
  let beatTimer = 0;
  let rhythmStreak = 0;
  let targetSwitchId = 1;

  function getBeatDuration() {
    return Math.max(0.24, 0.5 - (wave - 1) * 0.09);
  }

  function getBeatWindow() {
    return Math.min(0.13, getBeatDuration() * 0.27);
  }

  function getSequenceTimeLimit() {
    return Math.max(3.0, 6.8 - (wave - 1) * 1.3);
  }

  // Level 2+ Dual Target Solenoid Challenge state
  let dualTargetIds = [1, 4];
  let dualHitIds = new Set();
  let dualSyncTimer = 0;
  let dualChallengesCleared = 0;
  let dualArcFlash = null;

  // Level 1 Training Hall progress & 3 simple switch challenges
  const training = {
    moved: false,
    jumped: false,
    switched: false,
    fired: false,
    challenge1: false, // Activate any switch
    challenge2: false, // Pass through a retracted Pin Lock gate
    challenge3: false  // Activate any switch ON-BEAT
  };

  // Floating forge embers (replacing space stars)
  const embers = Array.from({ length: 65 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: Math.random() * 2.1 + 0.6,
    alpha: Math.random() * 0.6 + 0.25,
    vy: -(Math.random() * 22 + 10),
    vx: (Math.random() - 0.5) * 14,
    phase: Math.random() * Math.PI * 2,
    hue: Math.random() > 0.35 ? '#fb923c' : '#fbbf24'
  }));

  // Pre-render static industrial foundry floor & architecture for 60fps performance
  const bgCanvas = document.createElement('canvas');
  bgCanvas.width = W;
  bgCanvas.height = H;
  const bgCtx = bgCanvas.getContext('2d');

  function buildFoundryBackdrop() {
    // 1. Base soot-dark forged steel floor
    bgCtx.fillStyle = '#111318';
    bgCtx.fillRect(0, 0, W, H);

    // 2. Heavy steel floor plates (64x64) with bevels & corner rivets
    const tile = 64;
    for (let y = 0; y < H; y += tile) {
      for (let x = 0; x < W; x += tile) {
        const checker = ((x / tile) + (y / tile)) % 2 === 0;
        bgCtx.fillStyle = checker ? '#15181f' : '#12151b';
        bgCtx.fillRect(x + 1, y + 1, tile - 2, tile - 2);

        // Subtle plate seam highlight
        bgCtx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
        bgCtx.lineWidth = 1;
        bgCtx.strokeRect(x + 1.5, y + 1.5, tile - 3, tile - 3);

        // Corner rivets
        bgCtx.fillStyle = '#262b36';
        const rOff = 6;
        for (const [rx, ry] of [
          [x + rOff, y + rOff],
          [x + tile - rOff, y + rOff],
          [x + rOff, y + tile - rOff],
          [x + tile - rOff, y + tile - rOff]
        ]) {
          bgCtx.beginPath();
          bgCtx.arc(rx, ry, 1.5, 0, Math.PI * 2);
          bgCtx.fill();
        }
      }
    }

    // 3. Recessed central furnace grates (warm under-glow slots)
    const grates = [
      { x: W * 0.25 - 64, y: H * 0.5 - 48, w: 128, h: 96 },
      { x: W * 0.75 - 64, y: H * 0.5 - 48, w: 128, h: 96 }
    ];
    for (const g of grates) {
      bgCtx.fillStyle = '#090a0d';
      bgCtx.fillRect(g.x, g.y, g.w, g.h);

      // Warm sub-floor furnace glow
      const grad = bgCtx.createRadialGradient(
        g.x + g.w / 2, g.y + g.h / 2, 8,
        g.x + g.w / 2, g.y + g.h / 2, 74
      );
      grad.addColorStop(0, 'rgba(234, 88, 12, 0.38)');
      grad.addColorStop(1, 'rgba(234, 88, 12, 0)');
      bgCtx.fillStyle = grad;
      bgCtx.fillRect(g.x, g.y, g.w, g.h);

      // Iron grate bars
      bgCtx.fillStyle = '#1d212b';
      for (let bx = g.x + 8; bx < g.x + g.w - 4; bx += 12) {
        bgCtx.fillRect(bx, g.y + 4, 5, g.h - 8);
      }
      bgCtx.strokeStyle = '#2d3342';
      bgCtx.lineWidth = 2;
      bgCtx.strokeRect(g.x, g.y, g.w, g.h);
    }

    // 4. Center Crucible Magnetic Ring marking on floor
    bgCtx.save();
    bgCtx.translate(W / 2, H / 2);
    bgCtx.strokeStyle = 'rgba(245, 158, 11, 0.14)';
    bgCtx.lineWidth = 3;
    bgCtx.beginPath();
    bgCtx.arc(0, 0, 110, 0, Math.PI * 2);
    bgCtx.stroke();

    bgCtx.setLineDash([10, 8]);
    bgCtx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
    bgCtx.lineWidth = 2;
    bgCtx.beginPath();
    bgCtx.arc(0, 0, 74, 0, Math.PI * 2);
    bgCtx.stroke();
    bgCtx.setLineDash([]);
    bgCtx.restore();

    // 5. Perimeter Molten Channels & Hazard Curbing
    const trench = 20;
    bgCtx.fillStyle = '#0a0b0e';
    bgCtx.fillRect(0, 0, W, trench);
    bgCtx.fillRect(0, H - trench, W, trench);

    // Hazard stripe curbing along top and bottom trenches
    const stripeW = 24;
    for (let sx = -stripeW; sx < W + stripeW; sx += stripeW) {
      bgCtx.fillStyle = (Math.floor(sx / stripeW) % 2 === 0) ? '#d97706' : '#181a20';
      // Top curb
      bgCtx.beginPath();
      bgCtx.moveTo(sx, trench);
      bgCtx.lineTo(sx + stripeW, trench);
      bgCtx.lineTo(sx + stripeW - 8, trench + 6);
      bgCtx.lineTo(sx - 8, trench + 6);
      bgCtx.closePath();
      bgCtx.fill();

      // Bottom curb
      bgCtx.beginPath();
      bgCtx.moveTo(sx, H - trench);
      bgCtx.lineTo(sx + stripeW, H - trench);
      bgCtx.lineTo(sx + stripeW - 8, H - trench - 6);
      bgCtx.lineTo(sx - 8, H - trench - 6);
      bgCtx.closePath();
      bgCtx.fill();
    }

    // 6. Four Corner Induction Pylons (copper-wound solenoid coils)
    const corners = [
      [34, 42],
      [W - 34, 42],
      [34, H - 42],
      [W - 34, H - 42]
    ];
    for (const [cx, cy] of corners) {
      bgCtx.fillStyle = '#1e222c';
      bgCtx.strokeStyle = '#363d4e';
      bgCtx.lineWidth = 2;
      bgCtx.beginPath();
      bgCtx.arc(cx, cy, 20, 0, Math.PI * 2);
      bgCtx.fill();
      bgCtx.stroke();

      // Copper coil ring
      bgCtx.strokeStyle = '#b45309';
      bgCtx.lineWidth = 4;
      bgCtx.beginPath();
      bgCtx.arc(cx, cy, 12, 0, Math.PI * 2);
      bgCtx.stroke();

      // Inner core socket
      bgCtx.fillStyle = '#090b10';
      bgCtx.beginPath();
      bgCtx.arc(cx, cy, 6, 0, Math.PI * 2);
      bgCtx.fill();
    }

    // 7. Subtle dark overhead gantry beam shadows (diagonal framing)
    bgCtx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
    bgCtx.lineWidth = 22;
    bgCtx.beginPath();
    bgCtx.moveTo(-20, 140);
    bgCtx.lineTo(140, -20);
    bgCtx.moveTo(W - 140, -20);
    bgCtx.lineTo(W + 20, 140);
    bgCtx.moveTo(-20, H - 140);
    bgCtx.lineTo(140, H + 20);
    bgCtx.moveTo(W - 140, H + 20);
    bgCtx.lineTo(W + 20, H - 140);
    bgCtx.stroke();
  }

  buildFoundryBackdrop();

  function createPlayer() {
    return {
      x: W / 2,
      y: H / 2,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      grounded: true,
      coyoteTimer: 0,
      jumpBuffer: 0,
      facing: 1,
      walkCycle: 0,
      squashX: 1,
      squashY: 1,
      radius: 15,
      angle: 0,
      hp: 100,
      maxHp: 100,
      fireCooldown: 0,
      pulseCooldown: 0,
      pulseMaxCooldown: 4.5,
      invuln: 0
    };
  }

  function createSolenoids() {
    const configs = [
      { x: 220, y: 185, sx: 145, sy: 185 },
      { x: 740, y: 185, sx: 815, sy: 185 },
      { x: 220, y: 455, sx: 145, sy: 455 },
      { x: 740, y: 455, sx: 815, sy: 455 }
    ];
    return configs.map((c, idx) => ({
      id: idx + 1,
      x: c.x,
      y: c.y,
      sx: c.sx,
      sy: c.sy,
      radius: 26,
      fieldRadius: 195,
      state: 'ready', // 'ready' | 'active' | 'cooldown'
      timer: 0,
      activeDuration: 6.5,
      cooldownDuration: 5.0
    }));
  }

  function createPinLocks() {
    return [
      { id: 1, solenoidId: 1, x: 310, y: 115, w: 24, h: 135, locked: true, openAnim: 0 },
      { id: 2, solenoidId: 2, x: 626, y: 115, w: 24, h: 135, locked: true, openAnim: 0 },
      { id: 3, solenoidId: 3, x: 310, y: 390, w: 24, h: 135, locked: true, openAnim: 0 },
      { id: 4, solenoidId: 4, x: 626, y: 390, w: 24, h: 135, locked: true, openAnim: 0 }
    ];
  }

  function createSlagHazards(level = 1) {
    if (level === 1) {
      return [
        { x: 480, y: 225, radius: 34, phase: 0 },
        { x: 480, y: 415, radius: 34, phase: 1.6 },
        { x: 245, y: 320, radius: 36, phase: 3.1 },
        { x: 715, y: 320, radius: 36, phase: 4.7 }
      ];
    }
    if (level === 2) {
      // Level 2: Horizontal Split-Lane Foundry slag hazards
      return [
        { x: 480, y: 235, radius: 34, phase: 0 },
        { x: 480, y: 405, radius: 34, phase: 1.6 },
        { x: 220, y: 110, radius: 30, phase: 2.3 },
        { x: 740, y: 110, radius: 30, phase: 3.4 },
        { x: 220, y: 530, radius: 30, phase: 4.2 },
        { x: 740, y: 530, radius: 30, phase: 5.1 }
      ];
    }
    // Level 3+: Vertical Split-Lane Foundry slag hazards guarding left/right lanes & crossover gaps
    return [
      { x: 380, y: 155, radius: 28, phase: 0.4 },
      { x: 580, y: 155, radius: 28, phase: 1.2 },
      { x: 380, y: 485, radius: 28, phase: 2.1 },
      { x: 580, y: 485, radius: 28, phase: 2.9 },
      { x: 185, y: 320, radius: 34, phase: 3.7 },
      { x: 775, y: 320, radius: 34, phase: 4.5 },
      { x: 280, y: 95, radius: 28, phase: 5.2 },
      { x: 680, y: 545, radius: 28, phase: 5.9 }
    ];
  }

  function createSplitDividers(level = 1) {
    if (level < 2) return [];
    if (level === 2) {
      // Level 2: Horizontal Split-Lane Foundry (Upper & Lower Lanes)
      return [
        { x: 85, y: 304, w: 245, h: 32, orientation: 'h' },
        { x: 630, y: 304, w: 245, h: 32, orientation: 'h' }
      ];
    }
    if (level === 3) {
      // Level 3: Vertical Split-Lane Foundry (Left & Right Lanes with narrow mirror-guarded gaps)
      return [
        { x: 466, y: 34, w: 28, h: 78, orientation: 'v' },
        { x: 466, y: 202, w: 28, h: 72, orientation: 'v' },
        { x: 466, y: 366, w: 28, h: 72, orientation: 'v' },
        { x: 466, y: 528, w: 28, h: 78, orientation: 'v' }
      ];
    }
    // Level 4+: Combined Cross-Split Foundry
    return [
      { x: 85, y: 304, w: 245, h: 32, orientation: 'h' },
      { x: 630, y: 304, w: 245, h: 32, orientation: 'h' },
      { x: 466, y: 34, w: 28, h: 78, orientation: 'v' },
      { x: 466, y: 528, w: 28, h: 78, orientation: 'v' }
    ];
  }

  function setupLevelLayout(level) {
    slagHazards = createSlagHazards(level);
    movingHazards = createMovingHazards(level);
    splitDividers = createSplitDividers(level);
    mirrors = createMirrors(level);
    mirrorReceivers = createMirrorReceivers(level);
    for (const div of splitDividers) {
      resolveCircleRect(player, div);
    }
  }

  function createMovingHazards(level = 1) {
    if (level === 1) {
      return [
        { x1: 350, y1: 520, x2: 610, y2: 520, x: 480, y: 520, radius: 16, speed: 1.4, phase: 0, rot: 0 }
      ];
    }
    const hazards = [
      { x1: 355, y1: 120, x2: 605, y2: 120, x: 480, y: 120, radius: 17, speed: 2.1, phase: 0, rot: 0 },
      { x1: 355, y1: 520, x2: 605, y2: 520, x: 480, y: 520, radius: 17, speed: 2.1, phase: Math.PI, rot: 0 }
    ];
    if (level >= 3) {
      hazards.push({ x1: 56, y1: 140, x2: 56, y2: 500, x: 56, y: 320, radius: 18, speed: 1.85, phase: 1.2, rot: 0 });
    }
    return hazards;
  }

  function createMirrors(level = 1) {
    const base = [
      { id: 1, solenoidId: 1, x: 480, y: 155, length: 72, thickness: 10, angle: Math.PI / 4, targetAngle: Math.PI / 4 },
      { id: 2, solenoidId: 2, x: 590, y: 320, length: 72, thickness: 10, angle: -Math.PI / 4, targetAngle: -Math.PI / 4 },
      { id: 3, solenoidId: 3, x: 370, y: 320, length: 72, thickness: 10, angle: -Math.PI / 4, targetAngle: -Math.PI / 4 },
      { id: 4, solenoidId: 4, x: 480, y: 485, length: 72, thickness: 10, angle: Math.PI / 4, targetAngle: Math.PI / 4 }
    ];
    if (level < 2) return base;
    // Level 2+: 8 rotating mirror panels (2 paired per switch) for multi-bounce puzzles
    return [
      ...base,
      { id: 5, solenoidId: 1, x: 165, y: 105, length: 64, thickness: 10, angle: -Math.PI / 4, targetAngle: -Math.PI / 4 },
      { id: 6, solenoidId: 2, x: 795, y: 105, length: 64, thickness: 10, angle: Math.PI / 4, targetAngle: Math.PI / 4 },
      { id: 7, solenoidId: 3, x: 165, y: 535, length: 64, thickness: 10, angle: Math.PI / 4, targetAngle: Math.PI / 4 },
      { id: 8, solenoidId: 4, x: 795, y: 535, length: 64, thickness: 10, angle: -Math.PI / 4, targetAngle: -Math.PI / 4 }
    ];
  }

  function createMirrorReceivers(level = 1) {
    if (level < 2) return [];
    const receivers = [
      { id: 1, x: 90, y: 82, radius: 17, charges: 0, maxCharges: 2, cooldown: 0 },
      { id: 2, x: 870, y: 558, radius: 17, charges: 0, maxCharges: 2, cooldown: 0 }
    ];
    if (level >= 3) {
      receivers.push({ id: 3, x: 870, y: 82, radius: 17, charges: 0, maxCharges: 2, cooldown: 0 });
    }
    return receivers;
  }

  function resolveCircleCircle(entity, obstacle) {
    const dx = entity.x - obstacle.x;
    const dy = entity.y - obstacle.y;
    const minDist = entity.radius + obstacle.radius;
    const distSq = dx * dx + dy * dy;
    if (distSq >= minDist * minDist) return;

    const dist = Math.sqrt(distSq) || 0.001;
    const overlap = minDist - dist;
    entity.x += (dx / dist) * overlap;
    entity.y += (dy / dist) * overlap;
  }

  function resolveCircleRect(entity, rect) {
    const closestX = Math.max(rect.x, Math.min(entity.x, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(entity.y, rect.y + rect.h));
    const dx = entity.x - closestX;
    const dy = entity.y - closestY;
    const distSq = dx * dx + dy * dy;
    if (distSq >= entity.radius * entity.radius) return;

    const dist = Math.sqrt(distSq);
    if (dist > 0.0001) {
      const overlap = entity.radius - dist;
      entity.x += (dx / dist) * overlap;
      entity.y += (dy / dist) * overlap;
    } else {
      // Entity center is inside rect: push out along shortest axis
      const leftPen = entity.x - rect.x;
      const rightPen = (rect.x + rect.w) - entity.x;
      const topPen = entity.y - rect.y;
      const botPen = (rect.y + rect.h) - entity.y;
      const minPen = Math.min(leftPen, rightPen, topPen, botPen);
      if (minPen === leftPen) entity.x = rect.x - entity.radius;
      else if (minPen === rightPen) entity.x = rect.x + rect.w + entity.radius;
      else if (minPen === topPen) entity.y = rect.y - entity.radius;
      else entity.y = rect.y + rect.h + entity.radius;
    }
  }

  function isOnBeat() {
    const dur = getBeatDuration();
    const win = getBeatWindow();
    return beatTimer <= win || beatTimer >= dur - win;
  }

  function pickNextTargetSwitch(excludeId = -1) {
    const readyOnes = solenoids.filter((s) => s.state === 'ready' && s.id !== excludeId);
    const pool = readyOnes.length > 0 ? readyOnes : solenoids.filter((s) => s.id !== excludeId);
    if (pool.length > 0) {
      targetSwitchId = pool[Math.floor(Math.random() * pool.length)].id;
    }
  }

  function pickDualTargets() {
    if (wave >= 3) {
      // Level 3+: 3-switch rapid sequence across lanes
      const all = [1, 2, 3, 4].sort(() => Math.random() - 0.5);
      dualTargetIds = all.slice(0, 3);
    } else {
      const upper = [1, 2];
      const lower = [3, 4];
      const u = upper[Math.floor(Math.random() * upper.length)];
      const l = lower[Math.floor(Math.random() * lower.length)];
      dualTargetIds = [u, l];
    }
    dualHitIds.clear();
    dualSyncTimer = 0;
  }

  function activateSolenoid(sol) {
    if (sol.state !== 'ready') return false;
    const onBeat = isOnBeat();
    const isTarget = sol.id === targetSwitchId;

    sol.state = 'active';
    sol.timer = sol.activeDuration + (onBeat ? 2.5 : 0);
    sol.fieldRadius = onBeat ? 240 : 195;

    for (const lock of pinLocks) {
      if (lock.solenoidId === sol.id) {
        lock.locked = false;
      }
    }
    for (const mirror of mirrors) {
      if (mirror.solenoidId === sol.id) {
        mirror.targetAngle += Math.PI / 4; // Rotate 45 degrees on switch activation
        spawnParticles(mirror.x, mirror.y, '#7dd3fc', 8, 120);
        addFloatingText(mirror.x, mirror.y - 22, 'MIRROR +45°', '#7dd3fc');
      }
    }

    if (onBeat) {
      rhythmStreak++;
      const beatBonus = (isTarget ? 500 : 250) * multiplier;
      score += beatBonus;
      sfx.play('beatPerfect');
      addShake(7, 0.2);
      spawnParticles(sol.sx, sol.sy, '#fbbf24', 16, 190);
      spawnParticles(sol.x, sol.y, '#38bdf8', 22, 240);

      if (isTarget) {
        player.hp = Math.min(player.maxHp, player.hp + 10);
        player.pulseCooldown = 0;
        addFloatingText(sol.sx, sol.sy - 26, `SYNC CHALLENGE! +${beatBonus}`, '#fbbf24');
        pickNextTargetSwitch(sol.id);
      } else {
        addFloatingText(sol.sx, sol.sy - 26, `PERFECT BEAT! x${rhythmStreak} +${beatBonus}`, '#fbbf24');
      }
    } else {
      rhythmStreak = 0;
      sfx.play('switch');
      addShake(4, 0.14);
      spawnParticles(sol.sx, sol.sy, '#38bdf8', 10, 140);
      spawnParticles(sol.x, sol.y, '#38bdf8', 16, 200);
      addFloatingText(sol.sx, sol.sy - 22, `OFF-BEAT (SOLENOID #${sol.id})`, '#fb923c');
      if (isTarget) {
        pickNextTargetSwitch(sol.id);
      }
    }

    sfx.play('pinlock');
    training.switched = true;

    // Level 2+ Multi-Switch Sequence Challenge (2 targets in Lv2, 3 rapid targets in Lv3+)
    if (wave >= 2 && dualTargetIds.includes(sol.id) && !dualHitIds.has(sol.id)) {
      dualHitIds.add(sol.id);
      const needed = dualTargetIds.length;
      if (dualHitIds.size < needed) {
        if (dualHitIds.size === 1) {
          dualSyncTimer = getSequenceTimeLimit();
        }
        addFloatingText(
          sol.sx,
          sol.sy - 42,
          `SEQUENCE ${dualHitIds.size}/${needed}! ${dualSyncTimer.toFixed(1)}s`,
          '#f43f5e'
        );
      } else {
        dualChallengesCleared++;
        const dualBonus = (needed >= 3 ? 1200 : 800) * multiplier;
        score += dualBonus;
        player.hp = Math.min(player.maxHp, player.hp + 15);
        player.pulseCooldown = 0;
        sfx.play('levelComplete');
        addShake(9, 0.28);

        const sA = solenoids.find((s) => s.id === dualTargetIds[0]);
        const sB = solenoids.find((s) => s.id === dualTargetIds[dualTargetIds.length - 1]);
        if (sA && sB) {
          dualArcFlash = { x1: sA.x, y1: sA.y, x2: sB.x, y2: sB.y, life: 0.75 };
          for (let i = enemies.length - 1; i >= 0; i--) {
            const en = enemies[i];
            en.hp -= 45;
            en.stun = 1.2;
            spawnParticles(en.x, en.y, '#38bdf8', 8, 160);
            if (en.hp <= 0) destroyEnemy(i);
          }
        }
        addFloatingText(
          player.x,
          player.y - 36,
          needed >= 3 ? `TRIPLE SEQUENCE! +${dualBonus}` : `DUAL SOLENOID SYNC! +${dualBonus}`,
          '#fbbf24'
        );
        pickDualTargets();
      }
    }

    // Level 1 Switch Challenges
    if (wave === 1) {
      if (!training.challenge1) {
        training.challenge1 = true;
        score += 150;
        addFloatingText(sol.sx, sol.sy - 42, 'SWITCH CHALLENGE 1/3 CLEAR! +150', '#4ade80');
      }
      if (onBeat && !training.challenge3 && training.challenge2) {
        training.challenge3 = true;
        score += 300;
        player.hp = Math.min(player.maxHp, player.hp + 10);
        addFloatingText(sol.sx, sol.sy - 42, 'SWITCH CHALLENGE 3/3 CLEAR! +300', '#fbbf24');
      }
    }
    return true;
  }

  function resetGame(startLevel = 1) {
    score = 0;
    multiplier = 1;
    multTimer = 0;
    wave = Math.max(1, startLevel);
    waveSpawned = 0;
    waveTarget = wave === 1 ? 5 : 8 + wave * 4;
    waveDefeated = 0;
    lives = MAX_LIVES;
    spawnTimer = wave === 1 ? 2.0 : 1.0;
    shakeTime = 0;
    shakeMag = 0;
    magnetTimer = 0;
    beatTimer = 0;
    rhythmStreak = 0;
    training.moved = false;
    training.jumped = false;
    training.switched = false;
    training.fired = false;
    training.challenge1 = false;
    training.challenge2 = false;
    training.challenge3 = false;

    player = createPlayer();
    bullets = [];
    enemies = [];
    orbs = [];
    particles = [];
    shockwaves = [];
    floatingTexts = [];
    solenoids = createSolenoids();
    pinLocks = createPinLocks();
    setupLevelLayout(wave);
    slagBurnTimer = 0;
    targetSwitchId = 1;
    dualChallengesCleared = 0;
    dualArcFlash = null;
    pickDualTargets();
    updateHUD();
  }

  function startGame(startLevel = 1) {
    sfx.init();
    resetGame(startLevel);
    state = 'playing';
    startScreen.classList.add('hidden');
    instructionsScreen.classList.add('hidden');
    levelCompleteScreen.classList.add('hidden');
    victoryScreen.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    hud.classList.remove('hidden');
  }

  function showVictoryScreen() {
    state = 'victory';
    hud.classList.add('hidden');
    bullets = [];
    orbs = [];
    sfx.play('levelComplete');

    const isNewRecord = score > highScore;
    if (isNewRecord) {
      highScore = score;
      localStorage.setItem(STORAGE_KEY, String(highScore));
      highScoreVal.textContent = highScore.toLocaleString();
    }

    for (const [fx, fy, col] of [
      [W * 0.2, H * 0.3, '#fbbf24'],
      [W * 0.8, H * 0.3, '#38bdf8'],
      [W * 0.5, H * 0.25, '#4ade80'],
      [W * 0.35, H * 0.65, '#f43f5e'],
      [W * 0.65, H * 0.65, '#fbbf24']
    ]) {
      spawnParticles(fx, fy, col, 30, 260);
    }

    victoryScoreEl.textContent = score.toLocaleString();
    victoryLivesEl.textContent = String(lives);
    victoryBestEl.textContent = highScore.toLocaleString();
    victoryRecordBadge.classList.toggle('hidden', !isNewRecord);
    victoryScreen.classList.remove('hidden');
  }

  function completeLevel() {
    if (wave >= FINAL_LEVEL) {
      showVictoryScreen();
      return;
    }

    state = 'levelComplete';
    const nextLevel = Math.min(FINAL_LEVEL, wave + 1);
    if (nextLevel > unlockedLevel) {
      unlockedLevel = nextLevel;
      localStorage.setItem(UNLOCKED_KEY, String(unlockedLevel));
      refreshUnlockUI();
    }

    bullets = [];
    orbs = [];
    sfx.play('levelComplete');
    // Celebration firework bursts & shockwave
    for (const [fx, fy, col] of [
      [W * 0.28, H * 0.35, '#fbbf24'],
      [W * 0.72, H * 0.35, '#38bdf8'],
      [W * 0.5, H * 0.5, '#4ade80']
    ]) {
      spawnParticles(fx, fy, col, 28, 250);
    }
    shockwaves.push({
      x: player.x,
      y: player.y,
      radius: player.radius,
      maxRadius: 280,
      life: 0.65,
      maxLife: 0.65
    });

    levelCompleteTitle.textContent = `LEVEL ${wave} COMPLETE!`;
    levelCompleteGreeting.textContent =
      wave === 1
        ? 'Greetings, Operator! Foundry Training Hall mastered — welcome to Sector 2!'
        : `Great job, Operator! Sector ${wave} cleared. Ready for Level ${nextLevel}?`;
    unlockBanner.textContent = `🔓 LEVEL ${nextLevel} UNLOCKED`;
    nextLevelBtn.textContent = `PROCEED TO LEVEL ${nextLevel}`;
    lcScore.textContent = score.toLocaleString();
    lcRhythm.textContent = rhythmStreak > 0 ? `🔥 ${rhythmStreak}` : '0';
    lcHp.textContent = `${Math.round((player.hp / player.maxHp) * 100)}%`;

    levelCompleteScreen.classList.remove('hidden');
  }

  function proceedToNextLevel() {
    wave++;
    waveSpawned = 0;
    waveTarget = 8 + wave * 4;
    waveDefeated = 0;
    spawnTimer = 1.2;
    player.x = W / 2;
    player.y = H / 2;
    player.vx = 0;
    player.vy = 0;
    player.z = 0;
    player.vz = 0;
    player.grounded = true;
    player.hp = Math.min(player.maxHp, player.hp + 20);
    bullets = [];
    orbs = [];
    solenoids = createSolenoids();
    pinLocks = createPinLocks();
    setupLevelLayout(wave);
    pickDualTargets();
    state = 'playing';
    levelCompleteScreen.classList.add('hidden');
    sfx.play('wave');
    const greeting =
      wave === 2
        ? 'SECTOR 02: HORIZONTAL SPLIT-LANE FOUNDRY!'
        : wave === 3
        ? 'FINAL LEVEL 03: VERTICAL SPLIT-LANE FOUNDRY!'
        : `WELCOME TO LEVEL ${wave}!`;
    addFloatingText(player.x, player.y - 30, greeting, '#fbbf24');
    updateHUD();
  }

  function returnToMainMenu() {
    state = 'start';
    levelCompleteScreen.classList.add('hidden');
    victoryScreen.classList.add('hidden');
    hud.classList.add('hidden');
    startScreen.classList.remove('hidden');
    refreshUnlockUI();
  }

  function showInstructions() {
    startScreen.classList.add('hidden');
    instructionsScreen.classList.remove('hidden');
  }

  function hideInstructions() {
    instructionsScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
  }

  function togglePause() {
    if (state === 'playing') {
      state = 'paused';
      pauseScreen.classList.remove('hidden');
    } else if (state === 'paused') {
      state = 'playing';
      pauseScreen.classList.add('hidden');
      lastTime = performance.now();
    }
  }

  function endGame() {
    state = 'gameover';
    hud.classList.add('hidden');
    gameOverScreen.classList.remove('hidden');

    const isNewRecord = score > highScore;
    if (isNewRecord) {
      highScore = score;
      localStorage.setItem(STORAGE_KEY, String(highScore));
      highScoreVal.textContent = highScore.toLocaleString();
    }

    finalScoreEl.textContent = score.toLocaleString();
    finalWaveEl.textContent = String(wave);
    finalBestEl.textContent = highScore.toLocaleString();
    newRecordBadge.classList.toggle('hidden', !isNewRecord);
  }

  function addShake(mag, dur) {
    shakeMag = Math.max(shakeMag, mag);
    shakeTime = Math.max(shakeTime, dur);
  }

  function spawnParticles(x, y, color, count, speed = 180) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = (Math.random() * 0.7 + 0.3) * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: Math.random() * 0.35 + 0.25,
        maxLife: 0.6,
        radius: Math.random() * 2.8 + 1.2,
        color
      });
    }
  }

  function addFloatingText(x, y, text, color = '#38bdf8') {
    floatingTexts.push({ x, y, text, color, life: 0.8, maxLife: 0.8 });
  }

  function triggerSolenoidPulse() {
    if (player.pulseCooldown > 0) return;
    player.pulseCooldown = player.pulseMaxCooldown;
    magnetTimer = 2.2; // Orbs get strongly pulled in after pulse
    sfx.play('pulse');
    addShake(7, 0.22);

    const pulseRadius = 210;
    shockwaves.push({
      x: player.x,
      y: player.y,
      radius: player.radius,
      maxRadius: pulseRadius,
      life: 0.38,
      maxLife: 0.38
    });

    // Repel & damage nearby enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      const dx = e.x - player.x;
      const dy = e.y - player.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < pulseRadius) {
        const force = (1 - dist / pulseRadius) * 520 + 180;
        e.vx += (dx / dist) * force;
        e.vy += (dy / dist) * force;
        e.stun = 0.75;
        e.hp -= 25;
        spawnParticles(e.x, e.y, '#818cf8', 6, 140);
        if (e.hp <= 0) {
          destroyEnemy(i);
        }
      }
    }
  }

  function spawnEnemy() {
    const side = Math.floor(Math.random() * 4);
    let x, y;
    const pad = 28;
    if (side === 0) { x = Math.random() * W; y = -pad; }
    else if (side === 1) { x = W + pad; y = Math.random() * H; }
    else if (side === 2) { x = Math.random() * W; y = H + pad; }
    else { x = -pad; y = Math.random() * H; }

    // Choose enemy archetype based on wave (Level 1 Training Hall only spawns gentle training seekers)
    const roll = Math.random();
    let type = 'seeker';
    if (wave >= 2 && roll > 0.65) type = 'dasher';
    if (wave >= 3 && roll > 0.85) type = 'heavy';

    const scale = wave === 1 ? 0.75 : 1 + (wave - 1) * 0.12;
    if (type === 'seeker') {
      enemies.push({
        type,
        x, y, vx: 0, vy: 0,
        radius: 13,
        hp: Math.round(20 * scale),
        maxHp: Math.round(20 * scale),
        speed: wave === 1 ? 78 : 115 + wave * 6,
        color: wave === 1 ? '#38bdf8' : '#f43f5e',
        points: 100,
        stun: 0
      });
    } else if (type === 'dasher') {
      enemies.push({
        type,
        x, y, vx: 0, vy: 0,
        radius: 11,
        hp: Math.round(14 * scale),
        maxHp: Math.round(14 * scale),
        speed: 185 + wave * 8,
        color: '#fb923c',
        points: 150,
        stun: 0
      });
    } else {
      enemies.push({
        type,
        x, y, vx: 0, vy: 0,
        radius: 21,
        hp: Math.round(60 * scale),
        maxHp: Math.round(60 * scale),
        speed: 72 + wave * 3,
        color: '#c084fc',
        points: 300,
        stun: 0
      });
    }
  }

  function destroyEnemy(index) {
    const e = enemies[index];
    enemies.splice(index, 1);
    waveDefeated++;
    sfx.play('explode');
    spawnParticles(e.x, e.y, e.color, e.type === 'heavy' ? 22 : 12, 210);
    addShake(e.type === 'heavy' ? 6 : 3, 0.12);

    const gained = e.points * multiplier;
    score += gained;
    addFloatingText(e.x, e.y - 10, `+${gained}`, '#fbbf24');

    // Drop energy orbs
    const orbCount = e.type === 'heavy' ? 4 : 2;
    for (let i = 0; i < orbCount; i++) {
      const a = Math.random() * Math.PI * 2;
      orbs.push({
        x: e.x,
        y: e.y,
        vx: Math.cos(a) * 80,
        vy: Math.sin(a) * 80,
        radius: 5.5,
        life: 10
      });
    }
  }

  function applyPlayerDamage(amount) {
    player.hp -= amount;
    if (player.hp <= 0) {
      if (lives > 1) {
        lives--;
        player.hp = player.maxHp;
        player.invuln = 1.8;
        addShake(10, 0.3);
        shockwaves.push({
          x: player.x,
          y: player.y,
          radius: player.radius,
          maxRadius: 190,
          life: 0.4,
          maxLife: 0.4
        });
        addFloatingText(player.x, player.y - 30, `CORE RESTORED! ${lives} LIVES LEFT`, '#4ade80');
        return false;
      }
      lives = 0;
      player.hp = 0;
      updateHUD();
      endGame();
      return true;
    }
    return false;
  }

  function updateHUD() {
    scoreVal.textContent = score.toLocaleString();
    multVal.textContent = `x${multiplier}`;
    waveVal.textContent = String(wave);
    livesVal.textContent = '❤️'.repeat(lives) + '🖤'.repeat(Math.max(0, MAX_LIVES - lives));
    rhythmVal.textContent = rhythmStreak > 0 ? `🔥 ${rhythmStreak}` : '0';
    beatDot.classList.toggle('on-beat', isOnBeat());
    hpBar.style.width = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;
    const progPct = Math.min(100, (waveDefeated / Math.max(1, waveTarget)) * 100);
    levelProgressBar.style.width = `${progPct}%`;
    levelProgressText.textContent = `${Math.min(waveDefeated, waveTarget)}/${waveTarget}`;
    const pulseReady = 1 - player.pulseCooldown / player.pulseMaxCooldown;
    pulseBar.style.width = `${Math.min(100, Math.max(0, pulseReady * 100))}%`;
  }

  function updateEmbers(dt) {
    envTime += dt;
    for (const e of embers) {
      e.y += e.vy * dt;
      e.x += (e.vx + Math.sin(envTime * 2 + e.phase) * 8) * dt;
      if (e.y < -10) {
        e.y = H + 10;
        e.x = Math.random() * W;
      }
      if (e.x < -10) e.x = W + 10;
      if (e.x > W + 10) e.x = -10;
    }
  }

  function update(dt) {
    // Advance foundry beat clock (tempo scales with level)
    const beatDur = getBeatDuration();
    beatTimer += dt;
    if (beatTimer >= beatDur) {
      beatTimer -= beatDur;
      sfx.play('beat');
    }

    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
      if (shakeTime === 0) shakeMag = 0;
    }

    // Multiplier decay
    if (multTimer > 0) {
      multTimer -= dt;
      if (multTimer <= 0) multiplier = 1;
    }

    if (magnetTimer > 0) magnetTimer -= dt;

    // Player movement
    let ax = 0;
    let ay = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) ay -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) ay += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) ax -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) ax += 1;

    if (ax !== 0 || ay !== 0) {
      training.moved = true;
      const len = Math.hypot(ax, ay);
      ax /= len;
      ay /= len;
    }

    const accel = 1950;
    const friction = 8.2;
    player.vx += ax * accel * dt;
    player.vy += ay * accel * dt;
    player.vx -= player.vx * friction * dt;
    player.vy -= player.vy * friction * dt;

    player.x = Math.max(player.radius + 8, Math.min(W - player.radius - 8, player.x + player.vx * dt));
    player.y = Math.max(player.radius + 26, Math.min(H - player.radius - 26, player.y + player.vy * dt));

    // Cooling Slag Hazards (slow & burn grounded player; jump with Space to clear safely)
    if (slagBurnTimer > 0) slagBurnTimer = Math.max(0, slagBurnTimer - dt);
    let onSlag = false;
    for (const slag of slagHazards) {
      if (player.z < 14 && Math.hypot(player.x - slag.x, player.y - slag.y) < slag.radius + player.radius * 0.45) {
        onSlag = true;
        break;
      }
    }
    if (onSlag) {
      player.vx *= Math.pow(0.18, dt);
      player.vy *= Math.pow(0.18, dt);
      if (slagBurnTimer <= 0) {
        slagBurnTimer = 0.6;
        sfx.play('hit');
        spawnParticles(player.x, player.y + 8, '#fb923c', 6, 110);
        addFloatingText(player.x, player.y - 22, 'SLAG HEAT! JUMP [SPACE]', '#fb923c');
        if (applyPlayerDamage(wave === 1 ? 6 : 12)) return;
      }
    }

    // Moving Foundry Saw Hazards & Circle-vs-Circle Collision (jump with Space to clear)
    for (const hz of movingHazards) {
      hz.phase += hz.speed * dt;
      hz.rot += 8.5 * dt;
      const t = 0.5 + 0.5 * Math.sin(hz.phase);
      hz.x = hz.x1 + (hz.x2 - hz.x1) * t;
      hz.y = hz.y1 + (hz.y2 - hz.y1) * t;

      const hdx = player.x - hz.x;
      const hdy = player.y - hz.y;
      const hdist = Math.hypot(hdx, hdy) || 1;
      if (player.invuln <= 0 && player.z < 18 && hdist < player.radius + hz.radius - 2) {
        player.invuln = 0.85;
        player.vx = (hdx / hdist) * 320;
        player.vy = (hdy / hdist) * 320;
        sfx.play('damage');
        addShake(9, 0.25);
        spawnParticles(player.x, player.y, '#ef4444', 14, 210);
        addFloatingText(player.x, player.y - 24, 'SAW HIT! JUMP [SPACE]', '#f43f5e');
        if (applyPlayerDamage(wave === 1 ? 15 : 24)) return;
      }
    }

    // Solid Solenoid Machine housing collisions
    for (const sol of solenoids) {
      resolveCircleCircle(player, sol);
    }

    // Split-Lane Foundry Divider collisions (Level 2+)
    for (const div of splitDividers) {
      resolveCircleRect(player, div);
    }

    // Mechanical Pin Lock collisions (block player path when locked)
    for (const lock of pinLocks) {
      const targetAnim = lock.locked ? 0 : 1;
      lock.openAnim += (targetAnim - lock.openAnim) * Math.min(1, 10 * dt);
      if (lock.locked) {
        resolveCircleRect(player, lock);
      } else if (
        wave === 1 &&
        training.challenge1 &&
        !training.challenge2 &&
        player.x >= lock.x - 4 &&
        player.x <= lock.x + lock.w + 4 &&
        player.y >= lock.y &&
        player.y <= lock.y + lock.h
      ) {
        training.challenge2 = true;
        score += 200;
        sfx.play('orb');
        addFloatingText(player.x, player.y - 28, 'SWITCH CHALLENGE 2/3 CLEAR! +200', '#4ade80');
      }
    }

    player.angle = Math.atan2(mouse.y - (player.y - player.z), mouse.x - player.x);

    const moveSpeed = Math.hypot(player.vx, player.vy);
    if (Math.abs(player.vx) > 15) {
      player.facing = player.vx >= 0 ? 1 : -1;
    } else {
      player.facing = Math.cos(player.angle) >= 0 ? 1 : -1;
    }
    if (player.grounded && moveSpeed > 18) {
      player.walkCycle += moveSpeed * dt * 0.065;
    }

    // Jump physics (smooth vertical arc, coyote time, jump buffer, variable jump height)
    if (player.grounded) {
      player.coyoteTimer = 0.1;
    } else {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
    }
    if (player.jumpBuffer > 0) {
      player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
    }

    if (player.jumpBuffer > 0 && player.coyoteTimer > 0) {
      training.jumped = true;
      player.vz = 560;
      player.grounded = false;
      player.coyoteTimer = 0;
      player.jumpBuffer = 0;
      player.squashX = 0.78;
      player.squashY = 1.26;
      sfx.play('jump');
      spawnParticles(player.x, player.y + 10, '#94a3b8', 6, 90);
    }

    if (!player.grounded) {
      const gravity = 1650;
      player.vz -= gravity * dt;
      // Variable jump height when Space is released early
      if (!keys.has('Space') && player.vz > 180) {
        player.vz -= gravity * 1.4 * dt;
      }
      player.z += player.vz * dt;

      if (player.z <= 0) {
        player.z = 0;
        player.vz = 0;
        player.grounded = true;
        player.squashX = 1.28;
        player.squashY = 0.74;
        sfx.play('land');
        spawnParticles(player.x, player.y + 10, '#fbbf24', 7, 110);
      }
    }

    // Smoothly recover squash & stretch
    player.squashX += (1 - player.squashX) * Math.min(1, 14 * dt);
    player.squashY += (1 - player.squashY) * Math.min(1, 14 * dt);

    if (player.invuln > 0) player.invuln -= dt;
    if (player.fireCooldown > 0) player.fireCooldown -= dt;
    if (player.pulseCooldown > 0) player.pulseCooldown = Math.max(0, player.pulseCooldown - dt);

    // Firing (Mouse Left-Click or F)
    if ((mouse.down || keys.has('KeyF')) && player.fireCooldown <= 0) {
      training.fired = true;
      player.fireCooldown = 0.13;
      const speed = 640;
      const muzzleX = player.x + Math.cos(player.angle) * 20;
      const muzzleY = (player.y - player.z) + Math.sin(player.angle) * 20;
      bullets.push({
        x: muzzleX,
        y: muzzleY,
        vx: Math.cos(player.angle) * speed,
        vy: Math.sin(player.angle) * speed,
        radius: 4.2,
        damage: 12
      });
      sfx.play('shoot');
    }

    // Wave / Level completion check
    if (waveSpawned < waveTarget) {
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnEnemy();
        waveSpawned++;
        spawnTimer = wave === 1 ? 1.7 : Math.max(0.28, 1.05 - wave * 0.06);
      }
    } else if (enemies.length === 0) {
      completeLevel();
      return;
    }

    // Update bullets & Mirror Panel ricochets
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      // Check collision with rotating Mirror Panels (capped at 4 bounces)
      for (const m of mirrors) {
        if (b.lastMirrorId === m.id || (b.bounces || 0) >= 4) continue;
        const cos = Math.cos(-m.angle);
        const sin = Math.sin(-m.angle);
        const dx = b.x - m.x;
        const dy = b.y - m.y;
        const localX = dx * cos - dy * sin;
        const localY = dx * sin + dy * cos;

        const halfL = m.length / 2;
        const halfT = m.thickness / 2 + b.radius;
        if (Math.abs(localX) <= halfL && Math.abs(localY) <= halfT) {
          // Reflect velocity across mirror's local normal
          let nx = -Math.sin(m.angle);
          let ny = Math.cos(m.angle);
          if (b.vx * nx + b.vy * ny > 0) {
            nx = -nx;
            ny = -ny;
          }
          const dot = b.vx * nx + b.vy * ny;
          b.vx = b.vx - 2 * dot * nx;
          b.vy = b.vy - 2 * dot * ny;
          b.x += nx * 6;
          b.y += ny * 6;
          b.lastMirrorId = m.id;
          b.ricocheted = true;
          b.bounces = (b.bounces || 0) + 1;
          b.damage = Math.round(b.damage * 1.45);
          sfx.play('ricochet');
          spawnParticles(b.x, b.y, b.bounces >= 2 ? '#fbbf24' : '#7dd3fc', 6, 130);
          break;
        }
      }

      // Check collision with Photonic Mirror Receivers (Advanced Ricochet Puzzles)
      let hitReceiver = false;
      for (const rec of mirrorReceivers) {
        if (rec.cooldown > 0) continue;
        if (Math.hypot(b.x - rec.x, b.y - rec.y) < rec.radius + b.radius) {
          bullets.splice(i, 1);
          hitReceiver = true;
          if (!b.ricocheted) {
            sfx.play('hit');
            spawnParticles(rec.x, rec.y, '#94a3b8', 5, 90);
            addFloatingText(rec.x, rec.y - 22, 'BOUNCE OFF MIRROR!', '#94a3b8');
          } else {
            const multiBounce = (b.bounces || 1) >= 2;
            rec.charges += multiBounce ? 2 : 1;
            sfx.play('beatPerfect');
            spawnParticles(rec.x, rec.y, '#38bdf8', 12, 160);

            if (rec.charges >= rec.maxCharges) {
              rec.charges = 0;
              rec.cooldown = 12.0;
              const puzzleBonus = (multiBounce ? 1200 : 600) * multiplier;
              score += puzzleBonus;
              player.hp = Math.min(player.maxHp, player.hp + 10);
              for (const lock of pinLocks) lock.locked = false;
              shockwaves.push({
                x: rec.x,
                y: rec.y,
                radius: rec.radius,
                maxRadius: 210,
                life: 0.45,
                maxLife: 0.45
              });
              addShake(6, 0.2);
              addFloatingText(
                rec.x,
                rec.y - 26,
                multiBounce ? `PRISM MASTERWORK! +${puzzleBonus}` : `RICOCHET PUZZLE SOLVED! +${puzzleBonus}`,
                '#fbbf24'
              );
            } else {
              addFloatingText(rec.x, rec.y - 22, `PRISM CHARGED (${rec.charges}/${rec.maxCharges})`, '#38bdf8');
            }
          }
          break;
        }
      }
      if (hitReceiver) continue;

      // Split-Lane Divider & Locked Pin Lock bullet collision
      let hitSolid = false;
      for (const div of splitDividers) {
        if (b.x + b.radius >= div.x && b.x - b.radius <= div.x + div.w && b.y + b.radius >= div.y && b.y - b.radius <= div.y + div.h) {
          spawnParticles(b.x, b.y, '#fb923c', 4, 90);
          bullets.splice(i, 1);
          hitSolid = true;
          break;
        }
      }
      if (!hitSolid) {
        for (const lock of pinLocks) {
          if (!lock.locked) continue;
          if (b.x + b.radius >= lock.x && b.x - b.radius <= lock.x + lock.w && b.y + b.radius >= lock.y && b.y - b.radius <= lock.y + lock.h) {
            spawnParticles(b.x, b.y, '#f59e0b', 4, 90);
            bullets.splice(i, 1);
            hitSolid = true;
            break;
          }
        }
      }
      if (hitSolid) continue;

      if (b.x < -20 || b.x > W + 20 || b.y < -20 || b.y > H + 20) {
        bullets.splice(i, 1);
      }
    }

    // Smoothly rotate Mirror Panels & tick Photonic Receiver cooldowns
    for (const m of mirrors) {
      m.angle += (m.targetAngle - m.angle) * Math.min(1, 10 * dt);
    }
    for (const rec of mirrorReceivers) {
      if (rec.cooldown > 0) rec.cooldown = Math.max(0, rec.cooldown - dt);
    }

    // Level 2+ Dual Target Sync countdown & arc flash
    if (dualSyncTimer > 0) {
      dualSyncTimer -= dt;
      if (dualSyncTimer <= 0) {
        dualSyncTimer = 0;
        dualHitIds.clear();
        addFloatingText(player.x, player.y - 26, 'DUAL SYNC EXPIRED', '#fb923c');
      }
    }
    if (dualArcFlash) {
      dualArcFlash.life -= dt;
      if (dualArcFlash.life <= 0) dualArcFlash = null;
    }

    // Magnetic Solenoid Machines & Interactive Switches
    for (const sol of solenoids) {
      if (sol.state === 'ready') {
        const dSwitch = Math.hypot(player.x - sol.sx, player.y - sol.sy);
        if (player.grounded && dSwitch < 25) {
          activateSolenoid(sol);
        }
      } else if (sol.state === 'active') {
        sol.timer -= dt;
        if (sol.timer <= 0) {
          sol.state = 'cooldown';
          sol.timer = Math.max(1.8, 3.8 - (wave - 1) * 0.5);
          for (const lock of pinLocks) {
            if (lock.solenoidId === sol.id) {
              lock.locked = true;
              resolveCircleRect(player, lock);
              sfx.play('pinlock');
            }
          }
        }
      } else if (sol.state === 'cooldown') {
        sol.timer -= dt;
        if (sol.timer <= 0) {
          sol.state = 'ready';
          sol.timer = 0;
          addFloatingText(sol.sx, sol.sy - 18, 'SWITCH ARMED', '#fbbf24');
        }
      }
    }

    // Update enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      const dx = player.x - e.x;
      const dy = player.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;

      if (e.stun > 0) {
        e.stun -= dt;
        e.vx *= Math.pow(0.05, dt);
        e.vy *= Math.pow(0.05, dt);
      } else {
        const targetVx = (dx / dist) * e.speed;
        const targetVy = (dy / dist) * e.speed;
        e.vx += (targetVx - e.vx) * 5 * dt;
        e.vy += (targetVy - e.vy) * 5 * dt;
      }

      // Active Magnetic Solenoid Machine pull & arc damage
      let inSolenoidField = false;
      for (const sol of solenoids) {
        if (sol.state !== 'active') continue;
        const sdx = sol.x - e.x;
        const sdy = sol.y - e.y;
        const sdist = Math.hypot(sdx, sdy) || 1;
        if (sdist < sol.fieldRadius) {
          inSolenoidField = true;
          const pullStrength = (1 - sdist / sol.fieldRadius) * 620 + 240;
          e.vx += (sdx / sdist) * pullStrength * dt;
          e.vy += (sdy / sdist) * pullStrength * dt;
          e.vx *= Math.pow(0.25, dt);
          e.vy *= Math.pow(0.25, dt);
          e.hp -= 28 * dt;
        }
      }

      e.x += e.vx * dt;
      e.y += e.vy * dt;

      // Proper enemy collision with Solenoid Housings, Split-Lane Dividers & Locked Pin Locks
      for (const sol of solenoids) {
        resolveCircleCircle(e, sol);
      }
      for (const div of splitDividers) {
        resolveCircleRect(e, div);
      }
      for (const lock of pinLocks) {
        if (lock.locked) resolveCircleRect(e, lock);
      }

      // Moving Saw Hazard vs Enemy collision
      let slicedBySaw = false;
      for (const hz of movingHazards) {
        const hdx = e.x - hz.x;
        const hdy = e.y - hz.y;
        const hdist = Math.hypot(hdx, hdy) || 1;
        if (hdist < e.radius + hz.radius) {
          e.hp -= 45 * dt;
          e.vx += (hdx / hdist) * 260 * dt;
          e.vy += (hdy / hdist) * 260 * dt;
          if (e.hp <= 0) {
            destroyEnemy(i);
            slicedBySaw = true;
            break;
          }
        }
      }
      if (slicedBySaw) continue;

      if (e.hp <= 0) {
        if (inSolenoidField) {
          score += 50 * multiplier;
          addFloatingText(e.x, e.y - 24, 'MAGNETIC CRUSH!', '#38bdf8');
        }
        destroyEnemy(i);
        continue;
      }

      // Bullet collisions
      let killed = false;
      for (let j = bullets.length - 1; j >= 0; j--) {
        const b = bullets[j];
        if (Math.hypot(b.x - e.x, b.y - e.y) < e.radius + b.radius) {
          bullets.splice(j, 1);
          e.hp -= b.damage;
          spawnParticles(b.x, b.y, '#38bdf8', 4, 110);
          if (e.hp <= 0) {
            destroyEnemy(i);
            killed = true;
            break;
          } else {
            sfx.play('hit');
          }
        }
      }
      if (killed) continue;

      // Player collision (can jump over ground enemies when airborne)
      if (player.invuln <= 0 && player.z < 18 && dist < e.radius + player.radius) {
        player.invuln = 0.85;
        sfx.play('damage');
        addShake(9, 0.25);
        spawnParticles(player.x, player.y, '#f43f5e', 16, 220);
        // Knockback enemy
        e.vx = -(dx / dist) * 260;
        e.vy = -(dy / dist) * 260;
        e.stun = 0.35;

        if (applyPlayerDamage(wave === 1 ? 10 : 20)) return;
      }
    }

    // Update energy orbs
    for (let i = orbs.length - 1; i >= 0; i--) {
      const o = orbs[i];
      o.life -= dt;
      if (o.life <= 0) {
        orbs.splice(i, 1);
        continue;
      }

      const dx = player.x - o.x;
      const dy = player.y - o.y;
      const dist = Math.hypot(dx, dy) || 1;
      const pullRadius = magnetTimer > 0 ? 480 : 120;

      if (dist < pullRadius) {
        const pull = magnetTimer > 0 ? 620 : 280;
        o.vx += (dx / dist) * pull * dt * 4;
        o.vy += (dy / dist) * pull * dt * 4;
      }
      o.vx *= Math.pow(0.15, dt);
      o.vy *= Math.pow(0.15, dt);
      o.x += o.vx * dt;
      o.y += o.vy * dt;

      if (dist < player.radius + o.radius + 4) {
        orbs.splice(i, 1);
        multiplier = Math.min(12, multiplier + 1);
        multTimer = 3.5;
        score += 25 * multiplier;
        sfx.play('orb');
      }
    }

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.12, dt);
      p.vy *= Math.pow(0.12, dt);
    }

    // Shockwaves
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) {
        shockwaves.splice(i, 1);
        continue;
      }
      const progress = 1 - sw.life / sw.maxLife;
      sw.radius = player.radius + (sw.maxRadius - player.radius) * progress;
    }

    // Floating text
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.life -= dt;
      ft.y -= 28 * dt;
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    updateHUD();
  }

  function drawFoundryEnvironment() {
    // 1. Pre-rendered steel floor plates, grates, curbing & pylons
    ctx.drawImage(bgCanvas, 0, 0);

    // 2. Animated molten slag channels (top & bottom trenches)
    const trenchH = 18;
    const moltenGradTop = ctx.createLinearGradient(0, 0, 0, trenchH);
    moltenGradTop.addColorStop(0, '#7c2d12');
    moltenGradTop.addColorStop(0.5, '#ea580c');
    moltenGradTop.addColorStop(1, '#fbbf24');

    const moltenGradBot = ctx.createLinearGradient(0, H - trenchH, 0, H);
    moltenGradBot.addColorStop(0, '#fbbf24');
    moltenGradBot.addColorStop(0.5, '#ea580c');
    moltenGradBot.addColorStop(1, '#7c2d12');

    ctx.fillStyle = moltenGradTop;
    ctx.fillRect(0, 0, W, trenchH);
    ctx.fillStyle = moltenGradBot;
    ctx.fillRect(0, H - trenchH, W, trenchH);

    // Animated molten wave highlights
    ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
    for (let x = 0; x < W; x += 48) {
      const waveOffset = Math.sin(envTime * 2.2 + x * 0.03) * 10;
      ctx.beginPath();
      ctx.ellipse(x + waveOffset, 9, 14, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(x - waveOffset, H - 9, 14, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Pulsing corner induction pylon cores
    const pulseGlow = 0.55 + Math.sin(envTime * 3.5) * 0.25;
    const corners = [
      [34, 42],
      [W - 34, 42],
      [34, H - 42],
      [W - 34, H - 42]
    ];
    for (const [cx, cy] of corners) {
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 26);
      g.addColorStop(0, `rgba(56, 189, 248, ${pulseGlow})`);
      g.addColorStop(0.5, `rgba(245, 158, 11, ${pulseGlow * 0.35})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, 26, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Rising forge embers
    for (const e of embers) {
      const flicker = 0.65 + 0.35 * Math.sin(envTime * 6 + e.phase);
      ctx.globalAlpha = e.alpha * flicker;
      ctx.fillStyle = e.hue;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 5. Subtle warm furnace edge vignette
    const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, W * 0.62);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(10, 6, 4, 0.55)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }

  function drawSolenoids() {
    for (const sol of solenoids) {
      const isActive = sol.state === 'active';
      const isReady = sol.state === 'ready';

      // 1. Power Conduit connecting Switch -> Solenoid Machine
      ctx.save();
      ctx.strokeStyle = isActive ? '#38bdf8' : (isReady ? '#78350f' : '#27272a');
      ctx.lineWidth = isActive ? 5 : 4;
      if (isActive) {
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.moveTo(sol.sx, sol.sy);
      ctx.lineTo(sol.x, sol.y);
      ctx.stroke();
      ctx.restore();

      // 2. Magnetic Field Radius & Lightning Arcs when active
      if (isActive) {
        const pulse = 0.85 + Math.sin(envTime * 10 + sol.id) * 0.15;
        const grad = ctx.createRadialGradient(sol.x, sol.y, 12, sol.x, sol.y, sol.fieldRadius);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
        grad.addColorStop(0.7, 'rgba(56, 189, 248, 0.08)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(sol.x, sol.y, sol.fieldRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(56, 189, 248, ${0.42 * pulse})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.arc(sol.x, sol.y, sol.fieldRadius * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Electric arcs zapping enemies inside field
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 2;
        for (const e of enemies) {
          if (Math.hypot(e.x - sol.x, e.y - sol.y) < sol.fieldRadius) {
            ctx.beginPath();
            ctx.moveTo(sol.x, sol.y);
            const mx = (sol.x + e.x) / 2 + (Math.random() - 0.5) * 24;
            const my = (sol.y + e.y) / 2 + (Math.random() - 0.5) * 24;
            ctx.lineTo(mx, my);
            ctx.lineTo(e.x, e.y);
            ctx.stroke();
          }
        }
      }

      // 3. Magnetic Solenoid Machine Housing & Copper Coils
      ctx.save();
      ctx.translate(sol.x, sol.y);

      // Heavy steel octagonal base
      ctx.fillStyle = '#1e222c';
      ctx.strokeStyle = isActive ? '#38bdf8' : '#475569';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, sol.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Copper solenoid windings
      ctx.strokeStyle = isActive ? '#f59e0b' : '#92400e';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, sol.radius - 7, 0, Math.PI * 2);
      ctx.stroke();

      // Inner electromagnetic core
      ctx.fillStyle = isActive ? '#38bdf8' : (isReady ? '#f59e0b' : '#334155');
      if (isActive) {
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 16;
      }
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Active duration arc
      if (isActive) {
        const frac = sol.timer / sol.activeDuration;
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, sol.radius + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
        ctx.stroke();
      }
      ctx.restore();

      // 4. Interactive Switch Pad & Lever
      ctx.save();
      ctx.translate(sol.sx, sol.sy);

      const onBeatNow = isOnBeat();
      const isTarget =
        wave >= 2
          ? dualTargetIds.includes(sol.id) && !dualHitIds.has(sol.id)
          : sol.id === targetSwitchId;

      // Rhythmic contracting timing ring on armed switches
      if (isReady) {
        const beatFrac = beatTimer / getBeatDuration();
        const ringR = 16 + (1 - beatFrac) * 22;
        ctx.strokeStyle = onBeatNow ? '#fbbf24' : (isTarget ? 'rgba(244, 63, 94, 0.75)' : 'rgba(56, 189, 248, 0.45)');
        ctx.lineWidth = onBeatNow ? 3 : 1.75;
        ctx.beginPath();
        ctx.arc(0, 0, ringR, 0, Math.PI * 2);
        ctx.stroke();

        if (isTarget) {
          ctx.font = '800 9px "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = onBeatNow ? '#fbbf24' : '#fb7185';
          ctx.fillText(wave >= 2 ? 'DUAL TARGET' : 'SYNC TARGET', 0, 27);
        }
      }

      // Switch base plate
      ctx.fillStyle = '#181b22';
      ctx.strokeStyle = isReady ? (onBeatNow ? '#fbbf24' : '#22c55e') : (isActive ? '#38bdf8' : '#52525b');
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-14, -14, 28, 28, 6);
      ctx.fill();
      ctx.stroke();

      // Cooldown progress ring
      if (sol.state === 'cooldown') {
        const frac = 1 - sol.timer / sol.cooldownDuration;
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
        ctx.stroke();
      }

      // Lever handle (tilts left when ready, right when active)
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(isActive ? 7 : -7, -8);
      ctx.stroke();

      ctx.fillStyle = isReady ? '#22c55e' : (isActive ? '#38bdf8' : '#71717a');
      ctx.beginPath();
      ctx.arc(isActive ? 7 : -7, -8, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Interaction prompt when player is near an armed switch
      if (isReady && Math.hypot(player.x - sol.sx, player.y - sol.sy) < 62) {
        ctx.font = '700 10px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#4ade80';
        ctx.fillText('STEP / [E]', 0, -20);
      }

      ctx.restore();
    }
  }

  function drawMovingHazards() {
    for (const hz of movingHazards) {
      // 1. Floor rail track
      ctx.save();
      ctx.strokeStyle = '#272c38';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hz.x1, hz.y1);
      ctx.lineTo(hz.x2, hz.y2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(hz.x1, hz.y1);
      ctx.lineTo(hz.x2, hz.y2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 2. Spinning serrated saw disc
      ctx.translate(hz.x, hz.y);
      ctx.rotate(hz.rot);

      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const teeth = 10;
      for (let k = 0; k < teeth * 2; k++) {
        const a = (k * Math.PI) / teeth;
        const r = k % 2 === 0 ? hz.radius + 3 : hz.radius - 3;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Hot molten hub
      ctx.fillStyle = '#fb923c';
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawSplitDividers() {
    for (const div of splitDividers) {
      ctx.save();
      // Heavy steel bulkhead
      ctx.fillStyle = '#181b22';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(div.x, div.y, div.w, div.h, 5);
      ctx.fill();
      ctx.stroke();

      // Glowing molten core channel down the divider's spine
      const glow = 0.7 + 0.3 * Math.sin(envTime * 4);
      if (div.orientation === 'v') {
        ctx.fillStyle = `rgba(234, 88, 12, ${glow})`;
        ctx.fillRect(div.x + div.w / 2 - 4, div.y + 8, 8, div.h - 16);

        ctx.fillStyle = `rgba(251, 191, 36, ${0.75 * glow})`;
        ctx.fillRect(div.x + div.w / 2 - 1.5, div.y + 12, 3, div.h - 24);

        ctx.fillStyle = '#272c38';
        for (let by = div.y + 20; by < div.y + div.h - 16; by += 30) {
          ctx.fillRect(div.x + 3, by, div.w - 6, 8);
        }
      } else {
        ctx.fillStyle = `rgba(234, 88, 12, ${glow})`;
        ctx.fillRect(div.x + 8, div.y + div.h / 2 - 4, div.w - 16, 8);

        ctx.fillStyle = `rgba(251, 191, 36, ${0.75 * glow})`;
        ctx.fillRect(div.x + 12, div.y + div.h / 2 - 1.5, div.w - 24, 3);

        ctx.fillStyle = '#272c38';
        for (let bx = div.x + 28; bx < div.x + div.w - 20; bx += 44) {
          ctx.fillRect(bx, div.y + 3, 10, div.h - 6);
        }
      }
      ctx.restore();
    }
  }

  function drawSlagHazards() {
    for (const slag of slagHazards) {
      const heat = 0.65 + 0.35 * Math.sin(envTime * 3.2 + slag.phase);
      ctx.save();
      ctx.translate(slag.x, slag.y);

      // Outer molten glow
      const glow = ctx.createRadialGradient(0, 0, slag.radius * 0.2, 0, 0, slag.radius + 10);
      glow.addColorStop(0, `rgba(234, 88, 12, ${0.42 * heat})`);
      glow.addColorStop(1, 'rgba(234, 88, 12, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, slag.radius + 10, 0, Math.PI * 2);
      ctx.fill();

      // Dark cooling slag crust
      ctx.fillStyle = '#1c1917';
      ctx.strokeStyle = `rgba(249, 115, 22, ${0.75 * heat})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        const r = slag.radius * (k % 2 === 0 ? 1 : 0.88);
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing molten cracks inside the cooling crust
      ctx.strokeStyle = `rgba(251, 191, 36, ${0.8 * heat})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-slag.radius * 0.55, -6);
      ctx.lineTo(-4, 2);
      ctx.lineTo(slag.radius * 0.5, -10);
      ctx.moveTo(-6, 2);
      ctx.lineTo(8, slag.radius * 0.52);
      ctx.stroke();

      ctx.restore();
    }
  }

  function drawMirrorReceivers() {
    for (const rec of mirrorReceivers) {
      const cooling = rec.cooldown > 0;
      ctx.save();
      ctx.translate(rec.x, rec.y);

      // Outer target ring
      ctx.strokeStyle = cooling ? '#52525b' : (rec.charges > 0 ? '#fbbf24' : '#38bdf8');
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, rec.radius + 4, 0, Math.PI * 2);
      ctx.stroke();

      // Diamond prism core
      ctx.fillStyle = cooling ? '#18181b' : '#0c4a6e';
      ctx.strokeStyle = cooling ? '#71717a' : '#7dd3fc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -rec.radius);
      ctx.lineTo(rec.radius, 0);
      ctx.lineTo(0, rec.radius);
      ctx.lineTo(-rec.radius, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner glow
      if (!cooling) {
        ctx.fillStyle = rec.charges > 0 ? '#fbbf24' : '#38bdf8';
        ctx.beginPath();
        ctx.arc(0, 0, 5 + rec.charges * 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '800 9px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#bae6fd';
        ctx.fillText(`PRISM ${rec.charges}/${rec.maxCharges}`, 0, rec.radius + 14);
      }

      ctx.restore();
    }
  }

  function drawMirrors() {
    for (const m of mirrors) {
      ctx.save();
      ctx.translate(m.x, m.y);

      // Subtle floor rotation ring
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.16)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, m.length / 2 + 4, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(m.angle);

      // Industrial steel backing
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-m.length / 2, -m.thickness / 2, m.length, m.thickness, 3);
      ctx.fill();
      ctx.stroke();

      // Reflective mirror surface
      ctx.fillStyle = '#bae6fd';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;
      ctx.fillRect(-m.length / 2 + 4, -2, m.length - 8, 4);
      ctx.shadowBlur = 0;

      // Center rotation pivot hub
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  function drawPinLocks() {
    for (const lock of pinLocks) {
      ctx.save();
      // 1. Recessed steel floor channel & pin sockets
      ctx.fillStyle = '#0b0d12';
      ctx.strokeStyle = '#2d3342';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(lock.x, lock.y, lock.w, lock.h, 4);
      ctx.fill();
      ctx.stroke();

      const pinCount = 4;
      const stepY = lock.h / (pinCount + 1);
      for (let i = 1; i <= pinCount; i++) {
        const py = lock.y + stepY * i;
        ctx.fillStyle = '#181b24';
        ctx.beginPath();
        ctx.arc(lock.x + lock.w / 2, py, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Mechanical locking bar & steel pins (retract when openAnim -> 1)
      const scale = Math.max(0.15, 1 - lock.openAnim * 0.85);
      if (lock.openAnim < 0.92) {
        ctx.globalAlpha = 1 - lock.openAnim * 0.75;
        const barW = lock.w * scale;
        const barX = lock.x + (lock.w - barW) / 2;

        // Steel barrier beam
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = lock.locked ? '#f59e0b' : '#38bdf8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(barX, lock.y + 4, barW, lock.h - 8, 3);
        ctx.fill();
        ctx.stroke();

        // Heavy cylindrical locking pins
        for (let i = 1; i <= pinCount; i++) {
          const py = lock.y + stepY * i;
          const pinR = 6.5 * scale;
          ctx.fillStyle = '#94a3b8';
          ctx.beginPath();
          ctx.arc(lock.x + lock.w / 2, py, pinR, 0, Math.PI * 2);
          ctx.fill();

          // Lock status LED on pin cap
          ctx.fillStyle = lock.locked ? '#ef4444' : '#38bdf8';
          ctx.beginPath();
          ctx.arc(lock.x + lock.w / 2, py, Math.max(1.5, pinR * 0.4), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      ctx.restore();
    }
  }

  function draw() {
    ctx.save();

    if (shakeTime > 0) {
      const sx = (Math.random() - 0.5) * 2 * shakeMag;
      const sy = (Math.random() - 0.5) * 2 * shakeMag;
      ctx.translate(sx, sy);
    }

    drawFoundryEnvironment();

    if (state === 'start') {
      ctx.restore();
      return;
    }

    if (wave === 1) {
      drawTrainingHallMarkings();
    } else {
      drawSectorMarkings();
    }

    drawSlagHazards();
    drawMovingHazards();
    drawSplitDividers();
    drawSolenoids();
    drawPinLocks();
    drawMirrors();
    drawMirrorReceivers();

    // Shockwaves
    for (const sw of shockwaves) {
      const alpha = sw.life / sw.maxLife;
      ctx.strokeStyle = `rgba(56, 189, 248, ${alpha * 0.85})`;
      ctx.lineWidth = 4 * alpha + 1;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Energy orbs
    for (const o of orbs) {
      ctx.fillStyle = '#fbbf24';
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Bullets
    for (const b of bullets) {
      ctx.fillStyle = b.ricocheted ? '#fbbf24' : '#7dd3fc';
      ctx.shadowColor = b.ricocheted ? '#fbbf24' : '#38bdf8';
      ctx.shadowBlur = b.ricocheted ? 16 : 12;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.ricocheted ? b.radius + 1 : b.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    // Enemies
    for (const e of enemies) {
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.fillStyle = e.stun > 0 ? '#a5b4fc' : e.color;
      ctx.shadowColor = e.color;
      ctx.shadowBlur = 12;

      if (e.type === 'dasher') {
        const a = Math.atan2(player.y - e.y, player.x - e.x);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(e.radius + 3, 0);
        ctx.lineTo(-e.radius, -e.radius * 0.85);
        ctx.lineTo(-e.radius * 0.5, 0);
        ctx.lineTo(-e.radius, e.radius * 0.85);
        ctx.closePath();
        ctx.fill();
      } else if (e.type === 'heavy') {
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = (k * Math.PI) / 3;
          const px = Math.cos(ang) * e.radius;
          const py = Math.sin(ang) * e.radius;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Player Character (Foundry Solenoid Engineer with smooth movement & jump)
    // Dynamic ground shadow
    const shadowScale = Math.max(0.42, 1 - player.z / 130);
    ctx.fillStyle = `rgba(0, 0, 0, ${0.48 * shadowScale})`;
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + 13, 14 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    const blink = player.invuln > 0 && Math.floor(player.invuln * 16) % 2 === 0;
    if (!blink) {
      ctx.save();
      ctx.translate(player.x, player.y - player.z);
      ctx.scale(player.squashX, player.squashY);

      // Solenoid readiness ring around feet/core
      ctx.strokeStyle = player.pulseCooldown <= 0 ? 'rgba(56, 189, 248, 0.7)' : 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, player.radius + 6, 0, Math.PI * 2);
      ctx.stroke();

      // Animated legs
      const stride = player.grounded ? Math.sin(player.walkCycle) * 4.5 : -3;
      ctx.fillStyle = '#334155';
      ctx.fillRect(-7, 6 + stride * 0.4, 5, 9);
      ctx.fillRect(2, 6 - stride * 0.4, 5, 9);

      // Solenoid backpack coil
      ctx.fillStyle = '#b45309';
      ctx.fillRect(player.facing > 0 ? -13 : 7, -6, 6, 13);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(player.facing > 0 ? -12 : 8, -3, 4, 7);

      // Armored torso
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-9, -7, 18, 15, 4);
      ctx.fill();
      ctx.stroke();

      // Helmet & glowing cyan visor
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(0, -11, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;
      ctx.fillRect(player.facing > 0 ? 1 : -7, -13, 6, 4);
      ctx.shadowBlur = 0;

      // Aiming plasma emitter arm
      ctx.save();
      ctx.rotate(player.angle);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(4, -2.5, 16, 5);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(16, -2, 5, 4);
      ctx.restore();

      ctx.restore();
    }

    // Particles
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Floating combat text
    ctx.font = '700 13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    for (const ft of floatingTexts) {
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;

    if (wave === 1 && state === 'playing') {
      drawTrainingBanner();
    } else if (wave >= 2 && state === 'playing') {
      drawDualChallengeBanner();
    }

    if (dualArcFlash) {
      ctx.save();
      ctx.strokeStyle = '#fbbf24';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(dualArcFlash.x1, dualArcFlash.y1);
      const mx = (dualArcFlash.x1 + dualArcFlash.x2) / 2 + (Math.random() - 0.5) * 32;
      const my = (dualArcFlash.y1 + dualArcFlash.y2) / 2 + (Math.random() - 0.5) * 32;
      ctx.lineTo(mx, my);
      ctx.lineTo(dualArcFlash.x2, dualArcFlash.y2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawDualChallengeBanner() {
    const bpm = Math.round(60 / getBeatDuration());
    const needed = dualTargetIds.length;
    const urgent = dualHitIds.size > 0 && dualSyncTimer < 2.2;
    let text = `RAPID SWITCH SEQUENCE (${dualChallengesCleared} CLEARED • ${bpm} BPM): HIT ${needed} [DUAL TARGET] SWITCHES!`;
    if (dualHitIds.size > 0) {
      text = `${urgent ? 'HURRY! ' : ''}SEQUENCE ${dualHitIds.size}/${needed} LOCKED! ${dualSyncTimer.toFixed(1)}s LEFT!`;
    }

    ctx.save();
    const boxW = Math.min(W - 60, 680);
    const boxX = (W - boxW) / 2;
    const boxY = H - 56;
    ctx.fillStyle = urgent ? 'rgba(69, 10, 10, 0.92)' : 'rgba(14, 16, 21, 0.88)';
    ctx.strokeStyle = dualHitIds.size > 0 ? 'rgba(244, 63, 94, 0.85)' : 'rgba(245, 158, 11, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, 28, 8);
    ctx.fill();
    ctx.stroke();

    ctx.font = '700 12px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = dualHitIds.size === 1 ? '#fda4af' : '#fde68a';
    ctx.fillText(text, W / 2, boxY + 18);
    ctx.restore();
  }

  function drawTrainingHallMarkings() {
    ctx.save();
    ctx.font = '800 13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
    ctx.fillText('SECTOR 01 // FOUNDRY TRAINING HALL', W / 2, H / 2 + 132);
    ctx.restore();
  }

  function drawSectorMarkings() {
    ctx.save();
    ctx.font = '800 13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(244, 63, 94, 0.32)';
    const name =
      wave === 2
        ? 'SECTOR 02 // HORIZONTAL SPLIT-LANE FOUNDRY'
        : wave === 3
        ? 'SECTOR 03 // VERTICAL SPLIT-LANE FOUNDRY'
        : `SECTOR 0${wave} // CROSS-SPLIT FOUNDRY`;
    ctx.fillText(name, W / 2, H / 2 + 132);
    ctx.restore();
  }

  function drawTrainingBanner() {
    const doneCount =
      (training.challenge1 ? 1 : 0) +
      (training.challenge2 ? 1 : 0) +
      (training.challenge3 ? 1 : 0);

    let prompt = `SWITCH CHALLENGES (${doneCount}/3) COMPLETE! CLEAR DRONES TO ADVANCE`;
    if (!training.challenge1) {
      prompt = 'CHALLENGE 1/3: STEP ON A GLOWING SWITCH (OR PRESS [E]) TO ACTIVATE SOLENOID';
    } else if (!training.challenge2) {
      prompt = 'CHALLENGE 2/3: WALK THROUGH AN OPENED MECHANICAL PIN LOCK GATE';
    } else if (!training.challenge3) {
      prompt = 'CHALLENGE 3/3: ACTIVATE A SWITCH ON-BEAT (GOLD RING FLASH) FOR OVERCHARGE';
    }

    ctx.save();
    const boxW = Math.min(W - 60, 680);
    const boxX = (W - boxW) / 2;
    const boxY = H - 56;
    ctx.fillStyle = 'rgba(14, 16, 21, 0.88)';
    ctx.strokeStyle = doneCount === 3 ? 'rgba(74, 222, 128, 0.6)' : 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, 28, 8);
    ctx.fill();
    ctx.stroke();

    ctx.font = '700 12px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = doneCount === 3 ? '#86efac' : '#e0f2fe';
    ctx.fillText(prompt, W / 2, boxY + 18);
    ctx.restore();
  }

  // --- Main Loop ---
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (state !== 'paused') {
      updateEmbers(dt);
    }
    if (state === 'playing') {
      update(dt);
    } else if (state === 'levelComplete' || state === 'victory') {
      // Animate celebration particles & shockwaves during greeting/victory overlay
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= Math.pow(0.12, dt);
        p.vy *= Math.pow(0.12, dt);
      }
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.life -= dt;
        if (sw.life <= 0) { shockwaves.splice(i, 1); continue; }
        sw.radius = player.radius + (sw.maxRadius - player.radius) * (1 - sw.life / sw.maxLife);
      }
    }
    draw();
    requestAnimationFrame(loop);
  }

  // --- Event Listeners ---
  window.addEventListener('keydown', (e) => {
    keys.add(e.code);
    if (e.code === 'Space') {
      if (state === 'playing') {
        e.preventDefault();
        player.jumpBuffer = 0.12;
      }
    } else if (e.code === 'KeyP' || e.code === 'Escape') {
      if (state === 'playing' || state === 'paused') togglePause();
    } else if (e.code === 'KeyM') {
      sfx.muted = !sfx.muted;
      muteBtn.textContent = sfx.muted ? '🔇' : '🔊';
    } else if ((e.code === 'KeyE' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') && state === 'playing') {
      if (e.code === 'KeyE') {
        // Activate nearest armed solenoid switch if within reach; otherwise trigger personal Solenoid Pulse
        let activated = false;
        for (const sol of solenoids) {
          if (sol.state === 'ready' && Math.hypot(player.x - sol.sx, player.y - sol.sy) < 56) {
            activated = activateSolenoid(sol);
            break;
          }
        }
        if (!activated) triggerSolenoidPulse();
      } else {
        triggerSolenoidPulse();
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
  });

  function updateMousePos(e) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * W;
    mouse.y = ((e.clientY - rect.top) / rect.height) * H;
  }

  canvas.addEventListener('mousemove', updateMousePos);
  canvas.addEventListener('mousedown', (e) => {
    updateMousePos(e);
    if (e.button === 0) mouse.down = true;
    if (e.button === 2 && state === 'playing') triggerSolenoidPulse();
  });
  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) mouse.down = false;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  startBtn.addEventListener('click', () => startGame(1));
  continueUnlockedBtn.addEventListener('click', () => startGame(unlockedLevel));
  restartFromMenuBtn.addEventListener('click', () => startGame(1));
  instructionsBtn.addEventListener('click', showInstructions);
  backFromInstructionsBtn.addEventListener('click', hideInstructions);
  playFromInstructionsBtn.addEventListener('click', () => startGame(1));
  nextLevelBtn.addEventListener('click', proceedToNextLevel);
  menuFromLevelBtn.addEventListener('click', returnToMainMenu);
  playAgainVictoryBtn.addEventListener('click', () => startGame(1));
  menuFromVictoryBtn.addEventListener('click', returnToMainMenu);
  restartBtn.addEventListener('click', () => startGame(1));
  restartFromPauseBtn.addEventListener('click', () => startGame(1));
  resumeBtn.addEventListener('click', togglePause);
  pauseBtn.addEventListener('click', togglePause);
  muteBtn.addEventListener('click', () => {
    sfx.muted = !sfx.muted;
    muteBtn.textContent = sfx.muted ? '🔇' : '🔊';
  });

  resetGame();
  requestAnimationFrame(loop);
})();
