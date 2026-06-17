// Web Audio Dynamic Synthesizer
const AudioEngine = {
    ctx: null,
    init() { if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)(); },
    
    playFlip() {
        this.init();
        const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(450, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(); osc.stop(this.ctx.currentTime + 0.04);
    },

    playMatch(comboValue) {
        this.init();
        const now = this.ctx.currentTime;
        const baseFreq = 500 + (comboValue * 80);
        [baseFreq, baseFreq * 1.5].forEach((freq, i) => {
            const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
            osc.type = i === 1 ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(freq, now + i * 0.06);
            gain.gain.setValueAtTime(0.06, now + i * 0.06);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.12);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(now + i * 0.06); osc.stop(now + i * 0.06 + 0.12);
        });
    },

    playMismatch() {
        this.init();
        const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, this.ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(90, this.ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(); osc.stop(this.ctx.currentTime + 0.2);
    },

    playVictoryFanfare() {
        this.init();
        const now = this.ctx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 Arpeggio chords
        notes.forEach((freq, index) => {
            const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + index * 0.12);
            gain.gain.setValueAtTime(0.07, now + index * 0.12);
            gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.12 + 0.4);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(now + index * 0.12); osc.stop(now + index * 0.12 + 0.4);
        });
    }
};

// Canvas Confetti Celebration Module
const ConfettiEngine = {
    canvas: null, ctx: null, particles: [], active: false,

    init() {
        this.canvas = document.getElementById('celebration-canvas');
        this.ctx = this.canvas.getContext('2d');
        window.addEventListener('resize', () => this.resize());
        this.resize();
    },
    resize() {
        if (this.canvas) {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        }
    },
    spawn() {
        this.particles = [];
        this.active = true;
        const colors = ['#00f0ff', '#39ff14', '#ff0055', '#ffb700', '#ff00ff'];
        
        // Populate 120 cascading velocity shards
        for (let i = 0; i < 120; i++) {
            this.particles.push({
                x: window.innerWidth / 2,
                y: window.innerHeight / 2 + 50,
                radius: Math.random() * 4 + 4,
                color: colors[Math.floor(Math.random() * colors.colorsLength ?? colors.length)],
                vx: (Math.random() - 0.5) * 15,
                vy: (Math.random() - 0.7) * 18,
                rotation: Math.random() * Math.PI,
                rotationSpeed: (Math.random() - 0.5) * 0.2,
                opacity: 1
            });
        }
        this.animate();
    },
    animate() {
        if (!this.active) return;
        requestAnimationFrame(() => this.animate());
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.particles.forEach((p, index) => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.38; // Structural gravity downward pull
            p.rotation += p.rotationSpeed;
            p.opacity -= 0.006;

            if (p.opacity <= 0) {
                this.particles.splice(index, 1);
                return;
            }

            this.ctx.save();
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate(p.rotation);
            this.ctx.globalAlpha = p.opacity;
            this.ctx.fillStyle = p.color;
            
            // Draw square debris confetti paths
            this.ctx.fillRect(-p.radius, -p.radius, p.radius * 2, p.radius * 2);
            this.ctx.restore();
        });

        if (this.particles.length === 0) this.active = false;
    },
    stop() {
        this.active = false;
        if (this.ctx) this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
};

// UI Elements Hooking
const grid = document.getElementById('game-grid');
const timeLeftEl = document.getElementById('time-left');
const multiplierEl = document.getElementById('score-multiplier');
const accuracyRatingEl = document.getElementById('accuracy-rating');
const restartBtn = document.getElementById('restart-btn');
const comboUi = document.getElementById('combo-ui');
const mainWrapper = document.getElementById('main-wrapper');
const timerCard = document.getElementById('timer-card');

const winModal = document.getElementById('win-modal');
const modalBox = document.getElementById('modal-box-element');
const modalTitle = document.getElementById('modal-title');
const modalDesc = document.getElementById('modal-desc');
const modalTime = document.getElementById('modal-time');
const modalAccuracy = document.getElementById('modal-accuracy');
const modalCloseBtn = document.getElementById('modal-close-btn');

const matrixIcons = ['👾', '👾', '🚀', '🚀', '⚔️', '⚔️', '💎', '💎', '🛸', '🛸', '🔋', '🔋', '👑', '👑', '⚡', '⚡'];

let flippedCards = [];
let matchedPairs = 0;
let totalMoves = 0;
let correctSelections = 0;
let isLockBoard = false;

let timeLeft = 45; 
let gameInterval = null;
let currentCombo = 0;
let isGameActive = true;

function startCountdown() {
    clearInterval(gameInterval);
    gameInterval = setInterval(() => {
        if (!isGameActive) return;
        timeLeft--;
        timeLeftEl.textContent = `${timeLeft}s`;

        if (timeLeft <= 10) {
            timerCard.classList.add('warning');
        } else {
            timerCard.classList.remove('warning');
        }

        if (timeLeft <= 0) handleGameOver(false);
    }, 1000);
}

function createBoard() {
    grid.innerHTML = '';
    const optimizedPool = shuffle([...matrixIcons]);
    optimizedPool.forEach((icon, index) => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.dataset.icon = icon;
        card.innerHTML = `
            <div class="card-face card-front"></div>
            <div class="card-face card-back">${icon}</div>
        `;
        card.addEventListener('click', processCardRotation);
        grid.appendChild(card);
    });
    startCountdown();
}

function processCardRotation() {
    if (isLockBoard || !isGameActive) return;
    if (this.classList.contains('flipped') || this.classList.contains('matched')) return;

    this.classList.add('flipped');
    AudioEngine.playFlip();
    flippedCards.push(this);

    if (flippedCards.length === 2) {
        totalMoves++;
        evaluatePairMatch();
    }
}

function evaluatePairMatch() {
    const [card1, card2] = flippedCards;
    isLockBoard = true;

    if (card1.dataset.icon === card2.dataset.icon) {
        card1.classList.add('matched');
        card2.classList.add('matched');
        
        matchedPairs++;
        correctSelections++;
        currentCombo++;
        
        timeLeft += 5;
        timeLeftEl.textContent = `${timeLeft}s`;
        
        updateComboUI();
        AudioEngine.playMatch(currentCombo);
        
        clearActiveTurnState();
        if (matchedPairs === matrixIcons.length / 2) handleGameOver(true);
    } else {
        currentCombo = 0;
        updateComboUI();
        AudioEngine.playMismatch();

        mainWrapper.classList.add('shake');
        setTimeout(() => mainWrapper.classList.remove('shake'), 200);
        
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            clearActiveTurnState();
        }, 800);
    }
    
    accuracyRatingEl.textContent = `${Math.round((correctSelections / totalMoves) * 100)}%`;
}

function updateComboUI() {
    if (currentCombo > 1) {
        comboUi.textContent = `COMBO x${currentCombo}`;
        comboUi.classList.add('active');
        multiplierEl.textContent = `${(1 + currentCombo * 0.2).toFixed(1)}x`;
        if (currentCombo >= 3) mainWrapper.classList.add('overdrive-glow');
    } else {
        comboUi.textContent = `COMBO x1`;
        comboUi.classList.remove('active');
        multiplierEl.textContent = `1.0x`;
        mainWrapper.classList.remove('overdrive-glow');
    }
}

function clearActiveTurnState() {
    flippedCards = [];
    isLockBoard = false;
}

function handleGameOver(isVictory) {
    isGameActive = false;
    clearInterval(gameInterval);
    
    modalTime.textContent = `${timeLeft}s`;
    modalAccuracy.textContent = totalMoves > 0 ? `${Math.round((correctSelections / totalMoves) * 100)}%` : '100%';

    if (isVictory) {
        modalBox.classList.remove('fail');
        modalTitle.textContent = "SYSTEM PURGED";
        modalDesc.textContent = "Mainframe synchronized perfectly. All anomalies removed.";
        AudioEngine.playVictoryFanfare();
        ConfettiEngine.spawn(); // Ignite visual celebration burst here
    } else {
        modalBox.classList.add('fail');
        modalTitle.textContent = "SYSTEM CRASH";
        modalDesc.textContent = "Mainframe overloaded by glitch iterations. Connection dropped.";
    }
    winModal.classList.add('active');
}

function resetGameContext() {
    matchedPairs = 0;
    totalMoves = 0;
    correctSelections = 0;
    currentCombo = 0;
    timeLeft = 45;
    isGameActive = true;
    
    timeLeftEl.textContent = '45s';
    accuracyRatingEl.textContent = '100%';
    winModal.classList.remove('active');
    timerCard.classList.remove('warning');
    
    ConfettiEngine.stop();
    updateComboUI();
    clearActiveTurnState();
    createBoard();
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

restartBtn.addEventListener('click', resetGameContext);
modalCloseBtn.addEventListener('click', resetGameContext);

// Initial Execution Initialization
ConfettiEngine.init();
createBoard();