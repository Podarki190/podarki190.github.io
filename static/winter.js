// Зимнее оформление lazerklin.ru: падающий снег, сезонный рубильник (1 декабря —
// 15 января по Москве) и кнопка «Снег вкл/выкл» в левом нижнем углу.
// Без внешних библиотек; вне сезона ничего не создаёт и не включает.

const STORAGE_KEY = 'lazerklin_snow';

function isWinterSeasonMoscow(now = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Europe/Moscow',
      month: 'numeric',
      day: 'numeric',
    }).formatToParts(now);
    const month = Number(parts.find(p => p.type === 'month')?.value);
    const day = Number(parts.find(p => p.type === 'day')?.value);
    if (month && day) return month === 12 || (month === 1 && day <= 15);
  } catch {
    // Fallback на UTC+3, если окружение без ICU timeZone
  }
  const msk = new Date(now.getTime() + 3 * 60 * 60 * 1000);
  const month = msk.getUTCMonth() + 1;
  const day = msk.getUTCDate();
  return month === 12 || (month === 1 && day <= 15);
}

function readSavedPref() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeSavedPref(val) {
  try {
    window.localStorage.setItem(STORAGE_KEY, val);
  } catch {
    // Игнорируем в приватном режиме
  }
}

function createFlakeSprite() {
  const size = 24;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  const half = size / 2;
  const g = ctx.createRadialGradient(half, half, 0, half, half, half);
  g.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
  g.addColorStop(0.45, 'rgba(242, 248, 255, 0.72)');
  g.addColorStop(0.75, 'rgba(182, 206, 228, 0.28)');
  g.addColorStop(1, 'rgba(182, 206, 228, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(half, half, half, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

function initWinter() {
  if (!isWinterSeasonMoscow()) return;

  document.documentElement.classList.add('winter-season');

  const motionQuery = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

  const saved = readSavedPref();
  let enabled = motionQuery.matches
    ? false
    : saved !== 'off';

  // Кнопка «Снег вкл/выкл» в левом нижнем углу (правый нижний занят связью).
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'winter-snow-toggle';
  btn.textContent = '❄';
  btn.setAttribute('aria-label', 'Снег вкл/выкл');
  btn.setAttribute('title', 'Снег вкл/выкл');
  document.body.appendChild(btn);

  let canvas = null;
  let ctx = null;
  let sprite = null;
  let flakes = [];
  let rafId = 0;
  let lastTs = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;

  const targetCount = () => (window.innerWidth >= 768 ? 60 : 25);

  function makeFlake(randomY) {
    const r = 3 + Math.random() * 5;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -r * 2,
      r,
      vy: 16 + Math.random() * 24,
      phase: Math.random() * Math.PI * 2,
      swayAmp: 8 + Math.random() * 20,
      swaySpeed: 0.45 + Math.random() * 0.75,
      alpha: 0.48 + Math.random() * 0.44,
    };
  }

  function resize() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const wanted = targetCount();
    while (flakes.length < wanted) flakes.push(makeFlake(true));
    if (flakes.length > wanted) flakes.length = wanted;
  }

  function ensureCanvas() {
    if (canvas) return;
    canvas = document.createElement('canvas');
    canvas.className = 'winter-snow';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    sprite = createFlakeSprite();
    resize();
  }

  function step(ts) {
    if (!enabled || document.hidden || !ctx) {
      rafId = 0;
      return;
    }
    const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.05) : 0.016;
    lastTs = ts;

    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.y += f.vy * dt;
      f.phase += f.swaySpeed * dt;
      const drawX = f.x + Math.sin(f.phase) * f.swayAmp;

      if (f.y - f.r * 2 > height) {
        flakes[i] = makeFlake(false);
        continue;
      }

      ctx.globalAlpha = f.alpha;
      const d = f.r * 2;
      ctx.drawImage(sprite, drawX - f.r, f.y - f.r, d, d);
    }
    ctx.globalAlpha = 1;
    rafId = window.requestAnimationFrame(step);
  }

  function startSnow() {
    if (motionQuery.matches) return;
    ensureCanvas();
    canvas.hidden = false;
    lastTs = 0;
    if (!rafId && !document.hidden) {
      rafId = window.requestAnimationFrame(step);
    }
  }

  function stopSnow() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (canvas) {
      if (ctx) ctx.clearRect(0, 0, width, height);
      canvas.hidden = true;
    }
  }

  function syncUi() {
    const active = enabled && !motionQuery.matches;
    btn.setAttribute('aria-pressed', String(active));
    btn.classList.toggle('is-off', !active);
    if (active) startSnow();
    else stopSnow();
  }

  btn.addEventListener('click', () => {
    if (motionQuery.matches) return;
    enabled = !enabled;
    writeSavedPref(enabled ? 'on' : 'off');
    syncUi();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    } else if (enabled && !motionQuery.matches && !rafId) {
      lastTs = 0;
      rafId = window.requestAnimationFrame(step);
    }
  });

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 150);
  });

  if (motionQuery.addEventListener) {
    motionQuery.addEventListener('change', () => {
      if (motionQuery.matches) enabled = false;
      syncUi();
    });
  }

  syncUi();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWinter, { once: true });
} else {
  initWinter();
}
