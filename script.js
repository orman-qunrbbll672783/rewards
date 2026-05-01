// ===================== TAB SWITCHING =====================
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    showScreen(tab.dataset.screen);
  });
});

function showScreen(screenId) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  const matchingTab = document.querySelector(`.tab[data-screen="${screenId}"]`);
  if (matchingTab) matchingTab.classList.add('active');

  document.querySelectorAll('.phone-frame').forEach(s => s.classList.remove('active'));
  const screen = document.getElementById(screenId);
  if (screen) screen.classList.add('active');

  if (screenId === 'screen1') startConfetti();
}

// ===================== CONFETTI =====================
const canvas = document.getElementById('confettiCanvas');
const ctx = canvas.getContext('2d');
let pieces = [];
let animId = null;
let frameCount = 0;

const COLORS = [
  '#059669', '#10B981', '#34D399', '#6EE7B7',
  '#A7F3D0', '#FBBF24', '#F59E0B', '#D1FAE5'
];

function resize() {
  const p = canvas.parentElement;
  canvas.width = p.offsetWidth;
  canvas.height = p.offsetHeight;
}

function piece() {
  const shapes = ['rect', 'circle', 'strip'];
  return {
    x: Math.random() * canvas.width,
    y: -10 - Math.random() * canvas.height * 0.5,
    w: Math.random() * 7 + 3,
    h: Math.random() * 5 + 2,
    shape: shapes[Math.floor(Math.random() * shapes.length)],
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    rot: Math.random() * 360,
    rSpeed: (Math.random() - 0.5) * 6,
    vy: Math.random() * 1.8 + 0.6,
    vx: (Math.random() - 0.5) * 1.2,
    wobble: Math.random() * Math.PI * 2,
    wobbleSpeed: Math.random() * 0.06 + 0.02,
    opacity: Math.random() * 0.4 + 0.6,
  };
}

function startConfetti() {
  resize();
  pieces = [];
  for (let i = 0; i < 60; i++) pieces.push(piece());
  frameCount = 0;
  if (animId) cancelAnimationFrame(animId);
  tick();
}

function tick() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  frameCount++;

  pieces.forEach(p => {
    p.y += p.vy;
    p.x += p.vx + Math.sin(p.wobble) * 0.4;
    p.wobble += p.wobbleSpeed;
    p.rot += p.rSpeed;

    // Slow fade after 3s (~180 frames)
    if (frameCount > 180) p.opacity -= 0.004;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rot * Math.PI) / 180);
    ctx.globalAlpha = Math.max(0, p.opacity);
    ctx.fillStyle = p.color;

    if (p.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.shape === 'strip') {
      ctx.fillRect(-p.w / 2, -1, p.w, 2.5);
    } else {
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    }
    ctx.restore();

    if (p.y > canvas.height + 20 || p.opacity <= 0) {
      if (frameCount < 300) {
        Object.assign(p, piece());
      }
    }
  });

  pieces = pieces.filter(p => p.opacity > 0);
  if (pieces.length > 0) {
    animId = requestAnimationFrame(tick);
  }
}

window.addEventListener('load', startConfetti);
window.addEventListener('resize', resize);

// ===================== BOOST TOGGLES (Screen 3) =====================
document.querySelectorAll('.boost-check').forEach(cb => {
  cb.addEventListener('change', updateCost);
});

function updateCost() {
  let total = 0;
  document.querySelectorAll('.boost-check').forEach(cb => {
    if (cb.checked) total += parseInt(cb.dataset.cost) || 0;
  });

  const el = document.getElementById('totalCost');
  el.textContent = total + ' PTS';
  el.style.transform = 'scale(1.12)';
  setTimeout(() => { el.style.transform = 'scale(1)'; }, 200);

  const btn = document.getElementById('battleBtn');
  const icon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>';
  btn.innerHTML = total > 0
    ? `${icon} Start Battle (-${total} PTS)`
    : `${icon} Start Battle`;
}

// ===================== RIPPLE EFFECT =====================
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
  @keyframes ripple {
    to { transform: scale(18); opacity: 0; }
  }
`;
document.head.appendChild(rippleStyle);

document.querySelectorAll('.cta-primary, .mkt-btn').forEach(btn => {
  btn.addEventListener('click', function(e) {
    const rect = this.getBoundingClientRect();
    const r = document.createElement('span');
    r.style.cssText = `
      position:absolute; border-radius:50%;
      background:rgba(255,255,255,0.35);
      width:12px; height:12px;
      left:${e.clientX - rect.left}px;
      top:${e.clientY - rect.top}px;
      transform:scale(0);
      animation:ripple 0.55s ease forwards;
      pointer-events:none;
    `;
    this.style.position = 'relative';
    this.style.overflow = 'hidden';
    this.appendChild(r);
    setTimeout(() => r.remove(), 600);
  });
});
