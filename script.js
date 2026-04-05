/* ================== Cake Parts Config ================== */
const cakePartsConfig = {
  cakeBase: { name: '底层蛋糕', default: '#ffb7b2' },
  cakeMiddle: { name: '中层蛋糕', default: '#ffdac1' },
  cakeTop: { name: '顶层蛋糕', default: '#fce4ec' },
  cakeSurface: { name: '蛋糕顶部', default: '#f8bbd0' },
  frosting: { name: '糖霜滴落', default: '#e2f0cb' },
  sprinkles: { name: '糖针装饰', default: null },
  candle1: { name: '左蜡烛', default: '#80deea' },
  candle2: { name: '右蜡烛', default: '#f48fb1' },
  candle3: { name: '中蜡烛', default: '#b39ddb' },
  plate: { name: '盘子外圈', default: '#c0c0c0' },
  plateInner: { name: '盘子内圈', default: '#e8e8e8' }
};

const colorPalettes = {
  pinkPalette: ['#ffb6c1','#ffc0cb','#ff69b4','#ff1493','#db7093','#e6e6fa','#f0e68c','#fff0f5'],
  bluePalette: ['#87ceeb','#4169e1','#1e90ff','#00bfff','#8080c0','#dda0dd','#9370db','#6a5acd'],
  greenPalette: ['#98fb98','#90ee90','#3cb371','#2e8b57','#8fbc8f','#7cfc00','#00fa9a','#6b8e23'],
  rainbowPalette: ['#ff6b6b','#feca57','#48dbfb','#ff9ff3','#54a0ff','#5f27cd','#01a3a4','#f368e0']
};

let selectedPart = null;

function initColorPalettes() {
  Object.entries(colorPalettes).forEach(([id, colors]) => {
    const container = document.getElementById(id);
    colors.forEach(color => {
      const swatch = document.createElement('div');
      swatch.className = 'color-swatch';
      swatch.style.background = color;
      swatch.onclick = () => applyColorToPart(color);
      container.appendChild(swatch);
    });
  });
}

function selectPart(partId, el) {
  document.querySelectorAll('.cake-part').forEach(p => p.classList.remove('active'));
  
  selectedPart = partId;
  el.classList.add('active');
  
  const config = cakePartsConfig[partId];
  const svgEl = document.getElementById(partId);
  const currentColor = svgEl ? (svgEl.getAttribute('fill') || config.default) : config.default;
  
  document.getElementById('selectedPartPreview').style.background = currentColor;
  document.getElementById('selectedPartName').textContent = config ? config.name : partId;
  document.getElementById('customColorPicker').value = currentColor;
  document.getElementById('hexInput').value = currentColor;
}

function applyColorToPart(color) {
  if (!selectedPart) {
    showToast('请先点击蛋糕选择一个部位');
    return;
  }
  
  const svgEl = document.getElementById(selectedPart);
  if (!svgEl) return;
  
  if (selectedPart === 'sprinkles') {
    svgEl.querySelectorAll('rect').forEach(rect => rect.setAttribute('fill', color));
  } else {
    svgEl.setAttribute('fill', color);
  }
  
  document.getElementById('selectedPartPreview').style.background = color;
  document.getElementById('customColorPicker').value = color;
  document.getElementById('hexInput').value = color;
  
  playSoundEffect('pop');
}

function applyCustomColor(color) {
  if (/^#[0-9A-Fa-f]{6}$/.test(color)) {
    applyColorToPart(color);
  }
}

function resetColors() {
  Object.entries(cakePartsConfig).forEach(([id, config]) => {
    const svgEl = document.getElementById(id);
    if (!svgEl) return;
    if (config.default) {
      svgEl.setAttribute('fill', config.default);
    }
  });
  
  const sprinklesEl = document.getElementById('sprinkles');
  if (sprinklesEl) {
    const rects = sprinklesEl.querySelectorAll('rect');
    const originalColors = ['#ff007f','#00b4d8','#ffd700','#7b2cbf','#ff4500','#00ff7f','#ff69b4','#ff007f','#4169e1','#ffd700'];
    rects.forEach((r, i) => r.setAttribute('fill', originalColors[i]));
  }
  
  selectedPart = null;
  document.querySelectorAll('.cake-part').forEach(p => p.classList.remove('active'));
  document.getElementById('selectedPartPreview').style.background = '#ffb7b2';
  document.getElementById('selectedPartName').textContent = '点击蛋糕选择部位';
  showToast('颜色已重置');
}

/* ================== Cake Logic ================== */
let candlesLit = true;

function blowCandles() {
  if (!candlesLit) return;
  const flames = document.querySelectorAll('.candle-flame');
  flames.forEach((f, i) => setTimeout(() => f.classList.add('out'), i * 200));
  
  setTimeout(() => {
    candlesLit = false;
    document.getElementById('wishText').classList.add('show');
    triggerBigConfetti();
    showToast('🎉 蜡烛吹灭了，许个愿吧！');
  }, 800);
}

function lightCandles() {
  candlesLit = true;
  const flames = document.querySelectorAll('.candle-flame');
  flames.forEach(f => f.classList.remove('out'));
  document.getElementById('wishText').classList.remove('show');
  showToast('🔥 蜡烛重新点燃了');
}

/* ================== Music - Happy Birthday Song ================== */
let musicPlaying = false;
let musicInterval = null;
let songLoopTimeout = null;

const happyBirthdayNotes = [
  { freq: 262, dur: 0.4 }, { freq: 262, dur: 0.2 }, { freq: 294, dur: 0.6 },
  { freq: 262, dur: 0.6 }, { freq: 349, dur: 0.6 }, { freq: 330, dur: 1.0 },
  { freq: 262, dur: 0.4 }, { freq: 262, dur: 0.2 }, { freq: 294, dur: 0.6 },
  { freq: 262, dur: 0.6 }, { freq: 392, dur: 0.6 }, { freq: 349, dur: 1.0 },
  { freq: 262, dur: 0.4 }, { freq: 262, dur: 0.2 }, { freq: 523, dur: 0.6 },
  { freq: 440, dur: 0.6 }, { freq: 349, dur: 0.6 }, { freq: 330, dur: 0.6 },
  { freq: 294, dur: 1.0 }, { freq: 466, dur: 0.4 }, { freq: 466, dur: 0.2 },
  { freq: 440, dur: 0.6 }, { freq: 349, dur: 0.6 }, { freq: 392, dur: 0.6 },
  { freq: 349, dur: 1.2 }
];

function playHappyBirthday() {
  try {
    const audioCtx = getAudioContext();
    let time = audioCtx.currentTime + 0.05;

    happyBirthdayNotes.forEach(note => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = note.freq;
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(0.15, time + 0.02);
      gain.gain.setValueAtTime(0.15, time + note.dur - 0.05);
      gain.gain.linearRampToValueAtTime(0, time + note.dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(time);
      osc.stop(time + note.dur);

      const osc2 = audioCtx.createOscillator();
      const gain2 = audioCtx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.value = note.freq * 0.5;
      gain2.gain.setValueAtTime(0, time);
      gain2.gain.linearRampToValueAtTime(0.04, time + 0.05);
      gain2.gain.linearRampToValueAtTime(0, time + note.dur);
      osc2.connect(gain2);
      gain2.connect(audioCtx.destination);
      osc2.start(time);
      osc2.stop(time + note.dur);

      time += note.dur + 0.05;
    });

    return (time - audioCtx.currentTime) * 1000;
  } catch (e) {
    console.log("Audio not supported");
    return 12000;
  }
}

const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx;

function getAudioContext() {
  if (!audioCtx) audioCtx = new AudioContext();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function toggleMusic() {
  musicPlaying = !musicPlaying;
  const btn = document.getElementById('playBtn');
  const bars = document.querySelectorAll('.bar');
  
  if (musicPlaying) {
    btn.textContent = '⏸';
    
    musicInterval = setInterval(() => {
      bars.forEach(b => {
        b.style.height = Math.random() * 20 + 4 + 'px';
      });
    }, 100);
    
    const songDuration = playHappyBirthday();
    
    if (songLoopTimeout) clearTimeout(songLoopTimeout);
    
    const loopSong = () => {
      if (musicPlaying) {
        const dur = playHappyBirthday();
        songLoopTimeout = setTimeout(loopSong, dur);
      }
    };
    songLoopTimeout = setTimeout(loopSong, songDuration);
    
  } else {
    btn.textContent = '▶';
    clearInterval(musicInterval);
    bars.forEach(b => b.style.height = '4px');
    if (songLoopTimeout) clearTimeout(songLoopTimeout);
  }
}

/* ================== Sound Effects ================== */
function playSoundEffect(type) {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'pop') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } else if (type === 'chime') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.setValueAtTime(1200, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    }
  } catch (e) {}
}

/* ================== Gifts ================== */
const giftsData = [
  { icon: '🎫', label: '好运连连', reward: '🍀' },
  { icon: '💸', label: '暴富机会', reward: '💰' },
  { icon: '📅', label: '快乐假期', reward: '🏖️' },
  { icon: '🧁', label: '洋芋特权', reward: '🥔' },
  { icon: '🎵', label: '专属歌曲', reward: '🎧' },
  { icon: '🐶', label: '萌宠陪伴', reward: '🐈' },
  { icon: '🌟', label: '超级欧气', reward: '🔮' },
  { icon: '🎁', label: '神秘惊喜', reward: '🎈' }
];

function initGifts() {
  const grid = document.getElementById('giftsGrid');
  grid.innerHTML = '';
  giftsData.forEach(g => {
    const box = document.createElement('div');
    box.className = 'gift-box';
    box.onclick = () => openGift(box, g);
    box.innerHTML = `
      <div class="gift-icon">${g.icon}</div>
      <div class="gift-content">
        <div class="gift-result">${g.reward}</div>
        <div class="gift-label">${g.label}</div>
      </div>
    `;
    grid.appendChild(box);
  });
}

function openGift(el, data) {
  if (el.classList.contains('opened')) return;
  el.classList.add('opened');
  playSoundEffect('pop');
  triggerMiniConfetti(el);
}

/* ================== Wish Board ================== */
const board = document.getElementById('wishBoard');
const input = document.getElementById('wishInput');

function addWish() {
  const text = input.value.trim();
  if (!text) return;
  
  const wish = document.createElement('div');
  wish.className = 'wish-item';
  wish.textContent = text;
  
  const x = Math.random() * 70 + 5;
  const y = Math.random() * 70 + 5;
  const delay = Math.random() * 5;
  
  wish.style.left = x + '%';
  wish.style.top = y + '%';
  wish.style.animationDelay = '-' + delay + 's';
  wish.style.animationDuration = Math.random() * 8 + 8 + 's';
  
  board.appendChild(wish);
  input.value = '';
  playSoundEffect('chime');
  triggerMiniConfetti(wish);
}

function addInitialWishes() {
  const wishes = ['生日快乐！🎂', '愿你永远开心！✨', '岁岁平安🍎', '心想事成🌟', '暴富暴富💰', '天天好心情😊'];
  wishes.forEach((w) => {
    const el = document.createElement('div');
    el.className = 'wish-item';
    el.textContent = w;
    el.style.left = (Math.random() * 70 + 5) + '%';
    el.style.top = (Math.random() * 70 + 5) + '%';
    el.style.animationDelay = '-' + (Math.random() * 5) + 's';
    board.appendChild(el);
  });
}

input.addEventListener('keypress', e => {
  if (e.key === 'Enter') addWish();
});

/* ================== Confetti ================== */
const confettiCanvas = document.getElementById('confettiCanvas');
const confettiCtx = confettiCanvas.getContext('2d');
let particles = [];

function resizeCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function createParticle(x, y, isBig = false) {
  const colors = ['#ff007f', '#ffd700', '#00b4d8', '#8a2be2', '#00ff7f', '#ff4500', '#ff69b4', '#4169e1'];
  return {
    x: x || Math.random() * confettiCanvas.width,
    y: y || -20,
    w: Math.random() * (isBig ? 12 : 7) + 4,
    h: Math.random() * (isBig ? 12 : 7) + 4,
    color: colors[Math.floor(Math.random() * colors.length)],
    vx: (Math.random() - 0.5) * (isBig ? 15 : 5),
    vy: Math.random() * (isBig ? 18 : 3) + 2,
    angle: Math.random() * 360,
    spin: (Math.random() - 0.5) * 12,
    opacity: 1,
    decay: Math.random() * 0.008 + 0.003
  };
}

function initConfetti() {
  for (let i = 0; i < 40; i++) {
    const p = createParticle(Math.random() * confettiCanvas.width, Math.random() * confettiCanvas.height);
    p.vy = Math.random() * 2 + 1;
    particles.push(p);
  }
  animateConfetti();
}

function animateConfetti() {
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  
  particles.forEach((p, i) => {
    p.x += p.vx;
    p.y += p.vy;
    p.angle += p.spin;
    p.opacity -= p.decay;

    if (p.opacity <= 0 || p.y > confettiCanvas.height + 20) {
      particles[i] = createParticle();
      particles[i].vy = Math.random() * 2 + 1;
    } else {
      confettiCtx.save();
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.angle * Math.PI / 180);
      confettiCtx.globalAlpha = p.opacity;
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      confettiCtx.restore();
    }
  });

  requestAnimationFrame(animateConfetti);
}

function triggerBigConfetti() {
  for (let i = 0; i < 200; i++) {
    particles.push(createParticle(confettiCanvas.width / 2, confettiCanvas.height / 2, true));
  }
}

function triggerMiniConfetti(el) {
  const rect = el.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  for (let i = 0; i < 25; i++) {
    particles.push(createParticle(cx, cy, false));
  }
}

/* ================== Music Bars Init ================== */
function initMusicBars() {
  const container = document.getElementById('musicBars');
  for (let i = 0; i < 6; i++) {
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.height = '4px';
    container.appendChild(bar);
  }
}

/* ================== Balloons ================== */
function startBalloonGenerator() {
  setInterval(createBalloon, 4000);
  createBalloon();
}

function createBalloon() {
  if (document.querySelectorAll('.balloon').length > 8) return;
  
  const colors = ['#ff007f', '#7b2cbf', '#00b4d8', '#ffd700', '#00ff7f'];
  const color = colors[Math.floor(Math.random() * colors.length)];
  const balloon = document.createElement('div');
  balloon.className = 'balloon';
  balloon.style.left = Math.random() * 90 + 5 + 'vw';
  balloon.style.background = `radial-gradient(circle at 30% 30%, ${color}dd, ${color}88)`;
  balloon.style.color = color;
  balloon.style.animationDuration = (Math.random() * 6 + 10) + 's';
  
  balloon.onclick = () => {
    playSoundEffect('pop');
    triggerMiniConfetti(balloon);
    balloon.style.transform = 'scale(1.5)';
    balloon.style.opacity = '0';
    setTimeout(() => balloon.remove(), 200);
  };
  
  document.body.appendChild(balloon);
  setTimeout(() => balloon.remove(), 16000);
}

/* ================== Toast ================== */
function showToast(msg) {
  const existing = document.querySelector('.toast-msg');
  if (existing) existing.remove();
  
  const toast = document.createElement('div');
  toast.className = 'toast-msg';
  toast.textContent = msg;
  toast.style.cssText = `
    position: fixed; bottom: 80px; left: 50%; transform: translateX(-50%);
    background: rgba(20,20,40,0.95); color: #fff; padding: 12px 24px;
    border-radius: 12px; font-size: 0.95rem; z-index: 2000;
    border: 1px solid rgba(123,44,191,0.4); backdrop-filter: blur(10px);
    animation: fadeInUp 0.3s ease;
  `;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.5s';
    setTimeout(() => toast.remove(), 500);
  }, 2500);
}

/* ================== Init ================== */
document.addEventListener('DOMContentLoaded', () => {
  initColorPalettes();
  initGifts();
  initMusicBars();
  initConfetti();
  addInitialWishes();
  startBalloonGenerator();
  
  document.querySelectorAll('.section').forEach((s, i) => {
    s.style.animationDelay = (i * 0.15) + 's';
  });
});