const canvas = document.getElementById('fireworksCanvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

// --- MÚSICA AUTOMÁTICA ---
const bgMusic = document.getElementById('bgMusic');
const musicToggle = document.getElementById('musicToggle');
const musicStatus = document.getElementById('musicStatus');
let isPlaying = false;
let userPaused = false;

function syncMusicUI(playing) {
    isPlaying = playing;
    musicStatus.textContent = playing ? 'Pausar' : 'Continuar';
}

function tryPlayMusic() {
    if (userPaused) return;
    bgMusic.play().then(() => {
        syncMusicUI(true);
    }).catch(() => {
        syncMusicUI(false);
    });
}

window.addEventListener('DOMContentLoaded', tryPlayMusic);
window.addEventListener('load', tryPlayMusic);

const unlockAudio = () => {
    if (!isPlaying && !userPaused) {
        tryPlayMusic();
    }
};
window.addEventListener('pointerdown', unlockAudio, { passive: true });
window.addEventListener('touchstart', unlockAudio, { passive: true });
window.addEventListener('keydown', unlockAudio);

musicToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isPlaying) {
        userPaused = true;
        bgMusic.pause();
        syncMusicUI(false);
    } else {
        userPaused = false;
        bgMusic.play().then(() => syncMusicUI(true)).catch(() => syncMusicUI(false));
    }
});

// --- ESTRELLAS, POLVO DORADO Y FUEGOS ARTIFICIALES ---
const stars = [];
for (let i = 0; i < 95; i++) {
    stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 1.5,
        alpha: Math.random(),
        speed: Math.random() * 0.02 + 0.005
    });
}

const goldDust = [];
for (let i = 0; i < 35; i++) {
    goldDust.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 2 + 0.8,
        speedY: Math.random() * 0.5 + 0.2,
        alpha: Math.random() * 0.6 + 0.2
    });
}

let shootingStars = [];
function createShootingStar() {
    shootingStars.push({
        x: Math.random() * canvas.width * 0.8,
        y: Math.random() * canvas.height * 0.3,
        length: Math.random() * 80 + 50,
        speed: Math.random() * 8 + 6,
        alpha: 1
    });
}
setInterval(() => {
    if (Math.random() > 0.35) createShootingStar();
}, 3800);

let particles = [];
const colors = ['#f7d794', '#ff7979', '#badc58', '#7ed6df', '#e056fd', '#ffbe76', '#ffffff'];

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 1;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.alpha = 1;
        this.decay = Math.random() * 0.015 + 0.01;
        this.gravity = 0.04;
    }

    update() {
        this.vx *= 0.98;
        this.vy *= 0.98;
        this.vy += this.gravity;
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= this.decay;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.restore();
    }
}

function createFirework(x, y) {
    const color = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 45; i++) {
        particles.push(new Particle(x, y, color));
    }
}

setInterval(() => {
    const x = Math.random() * (canvas.width * 0.8) + canvas.width * 0.1;
    const y = Math.random() * (canvas.height * 0.45) + canvas.height * 0.1;
    createFirework(x, y);
}, 1600);

window.addEventListener('click', (e) => {
    if (e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') {
        createFirework(e.clientX, e.clientY);
    }
});

// Confeti dorado
let confetti = [];
function spawnConfetti() {
    const confColors = ['#f7d794', '#ffeaa7', '#e1b12c', '#ffffff', '#dcdde1'];
    for (let i = 0; i < 90; i++) {
        confetti.push({
            x: Math.random() * canvas.width,
            y: -Math.random() * canvas.height * 0.5,
            w: Math.random() * 8 + 4,
            h: Math.random() * 4 + 3,
            color: confColors[Math.floor(Math.random() * confColors.length)],
            speedY: Math.random() * 3 + 2,
            speedX: Math.random() * 2 - 1,
            angle: Math.random() * 360,
            spin: Math.random() * 6 - 3
        });
    }
}

function animate() {
    ctx.fillStyle = 'rgba(9, 10, 15, 0.22)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    stars.forEach(star => {
        star.alpha += star.speed;
        if (star.alpha > 1 || star.alpha < 0.2) star.speed = -star.speed;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
        ctx.fill();
    });

    goldDust.forEach(d => {
        d.y -= d.speedY;
        if (d.y < -10) {
            d.y = canvas.height + 10;
            d.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(247, 215, 148, ${d.alpha})`;
        ctx.fill();
    });

    for (let i = shootingStars.length - 1; i >= 0; i--) {
        const s = shootingStars[i];
        ctx.save();
        ctx.globalAlpha = s.alpha;
        const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.length, s.y - s.length * 0.5);
        grad.addColorStop(0, '#fff6e0');
        grad.addColorStop(1, 'transparent');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.length, s.y - s.length * 0.5);
        ctx.stroke();
        ctx.restore();

        s.x += s.speed;
        s.y += s.speed * 0.5;
        s.alpha -= 0.02;
        if (s.alpha <= 0) shootingStars.splice(i, 1);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw();
        if (particles[i].alpha <= 0) particles.splice(i, 1);
    }

    for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.y += c.speedY;
        c.x += c.speedX;
        c.angle += c.spin;
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate((c.angle * Math.PI) / 180);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
        if (c.y > canvas.height + 20) confetti.splice(i, 1);
    }

    requestAnimationFrame(animate);
}

animate();

// --- CONTADOR REGRESIVO ---
const targetDate = new Date('January 1, 2027 00:00:00').getTime();
const countdownEl = document.getElementById('countdown');

function updateCountdown() {
    const now = new Date().getTime();
    const diff = targetDate - now;

    if (diff <= 0) {
        countdownEl.innerHTML = '<div class="new-year-live">¡Bienvenido 2027! ✨</div>';
        return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    document.getElementById('days').textContent = String(days).padStart(2, '0');
    document.getElementById('hours').textContent = String(hours).padStart(2, '0');
    document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
    document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
}

updateCountdown();
setInterval(updateCountdown, 1000);

// --- ABRIR MENSAJE + MÁQUINA DE ESCRIBIR ---
const revealBtn = document.getElementById('revealBtn');
const hiddenMessage = document.getElementById('hiddenMessage');
const typedTextEl = document.getElementById('typedText');
const messageToType = "Aunque nuestros caminos tomaron rumbos distintos y no hayamos hablado en un buen tiempo, siempre te deseo lo mejor. Que este nuevo año te sorprenda bonito, te cuide mucho y te regale motivos reales para sonreír todos los días.";

function startTypewriter() {
    let i = 0;
    function type() {
        if (i < messageToType.length) {
            typedTextEl.textContent += messageToType.charAt(i);
            i++;
            setTimeout(type, 32);
        }
    }
    type();
}

revealBtn.addEventListener('click', () => {
    revealBtn.classList.add('hide');
    hiddenMessage.classList.add('show');
    startTypewriter();
    if (!isPlaying) tryPlayMusic();

    for (let i = 0; i < 6; i++) {
        setTimeout(() => {
            createFirework(
                Math.random() * (canvas.width * 0.7) + canvas.width * 0.15,
                Math.random() * (canvas.height * 0.4) + canvas.height * 0.15
            );
        }, i * 220);
    }
});

// --- 1. SOBRES INTERACTIVOS ---
const envelopes = document.querySelectorAll('.envelope');
const envelopeContent = document.getElementById('envelopeContent');

envelopes.forEach(env => {
    env.addEventListener('click', () => {
        envelopes.forEach(e => e.classList.remove('opened'));
        env.classList.add('opened');
        env.querySelector('.env-icon').textContent = '📩';
        const title = env.getAttribute('data-title');
        const msg = env.getAttribute('data-msg');
        env.querySelector('.env-label').textContent = title;
        envelopeContent.innerHTML = `<strong>${title}:</strong> ${msg}`;
        createFirework(window.innerWidth / 2, window.innerHeight * 0.25);
    });
});

// --- 2. GALLETA DE LA FORTUNA ---
const fortunes = [
    '“Lo mejor que te va a pasar este 2027 todavía no lo tienes planeado.”',
    '“Rodéate de lugares donde tu risa suene fuerte y tu mente descanse.”',
    '“No tengas prisa: lo que es para ti llega en el momento exacto.”',
    '“Este año será el inicio de una versión aún más feliz de ti.”',
    '“Los pequeños momentos son los que terminan siendo los mejores recuerdos.”'
];
const fortuneBtn = document.getElementById('fortuneBtn');
const fortuneText = document.getElementById('fortuneText');
let lastFortune = -1;

fortuneBtn.addEventListener('click', () => {
    let idx;
    do { idx = Math.floor(Math.random() * fortunes.length); } while (idx === lastFortune);
    lastFortune = idx;
    fortuneText.textContent = fortunes[idx];
});

// --- 3. BRINDIS VIRTUAL ---
const toastBtn = document.getElementById('toastBtn');
const toastOverlay = document.getElementById('toastOverlay');

toastBtn.addEventListener('click', () => {
    toastOverlay.classList.add('active');
    for (let i = 0; i < 4; i++) {
        setTimeout(() => {
            createFirework(
                window.innerWidth / 2 + (Math.random() * 140 - 70),
                window.innerHeight * 0.35
            );
        }, i * 180);
    }
    setTimeout(() => {
        toastOverlay.classList.remove('active');
    }, 2600);
});

// --- 4. CONFETI DORADO ---
const confettiBtn = document.getElementById('confettiBtn');
confettiBtn.addEventListener('click', () => {
    document.body.classList.add('celebration-mode');
    spawnConfetti();
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            createFirework(
                Math.random() * canvas.width * 0.8 + canvas.width * 0.1,
                Math.random() * canvas.height * 0.35 + canvas.height * 0.1
            );
        }, i * 200);
    }
});

// --- 5. BOTÓN MISTERIOSO ENCADENADO ---
const mysteryBtn = document.getElementById('mysteryBtn');
const mysteryText = document.getElementById('mysteryText');

const mysterySteps = [
    {
        button: 'Desbloquear mi nombre',
        text: 'No te lo voy a poner tan fácil. Si te quedaste con la duda... ya sabes qué chat abrir.',
        burst: 1
    },
    {
        button: 'Una última cosa...',
        text: 'Error 404: Nombre no encontrado. Tendrás que escribirme para averiguarlo.',
        burst: 2
    },
    {
        button: 'Volver a empezar',
        text: 'Si te sacó una sonrisa, ya valió la pena. Aquí sigo si algún día quieres saludar. ✨',
        burst: 4
    }
];

let mysteryStep = 0;

if (mysteryBtn) {
    mysteryBtn.addEventListener('click', () => {
        if (mysteryStep < mysterySteps.length) {
            const current = mysterySteps[mysteryStep];
            mysteryText.textContent = current.text;
            mysteryBtn.textContent = current.button;

            for (let i = 0; i < current.burst; i++) {
                setTimeout(() => {
                    createFirework(
                        window.innerWidth / 2 + (Math.random() * 160 - 80),
                        window.innerHeight * (0.22 + Math.random() * 0.14)
                    );
                }, i * 160);
            }

            mysteryStep++;
        } else {
            mysteryStep = 0;
            mysteryText.textContent = '';
            mysteryBtn.textContent = '¿Adivinas quién soy?';
        }
    });
}