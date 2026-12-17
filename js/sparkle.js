/* =========================================================================
   2026 YEPP · js/sparkle.js
   마우스를 따라오는 금빛 입자 — 인트로 영상 속 별 꼬리처럼

   - 마우스를 움직인 거리만큼 지나간 자리에 고운 노란 입자가 촘촘히 생기고, 흩날리며 사라집니다.
   - 중간중간 4각별(✦) 모양 반짝임이 섞여 나옵니다.
   - 마우스 바로 옆 · 꼬리 한가운데가 가장 진하고, 마우스에서 멀어질수록 · 꼬리 가장자리로 갈수록 은은해집니다.
   - 마우스를 멈추면 새 입자가 생기지 않아 1초 남짓 안에 모두 사라집니다. (가만히 있을 때는 보이지 않음)
   - 층 버튼을 누르면 입자를 바로 거두고, 엘리베이터 내부로 다시 돌아올 때까지 만들지 않습니다.
     (문 안으로 들어가는 장면에 집중하도록)
   - 입자가 하나도 없으면 그리기를 멈춥니다. (가만히 있을 때 CPU 를 쓰지 않음)
   - 색 · 크기 · 양은 js/config.js → sparkle 에서 바꿉니다.
   - OS '동작 줄이기' 설정이면 만들지 않습니다. 터치(손가락)로는 생기지 않습니다.
   - 화면 맨 위의 투명 캔버스에 그리며 클릭은 그대로 아래로 통과합니다. (css/main.css .sparkle-layer)
   ========================================================================= */

(function () {
  'use strict';

  const opts = (typeof CONFIG !== 'undefined' && CONFIG.sparkle) || {};
  if (!opts.enabled) return;

  const range = (pair, fallback) => (Array.isArray(pair) && pair.length === 2 ? pair : fallback);
  const LIFE = range(opts.life, [600, 1200]);
  const SIZE = range(opts.size, [0.25, 0.7]);
  const STAR_SIZE = range(opts.starSize, [2.5, 5]);
  const STAR_CHANCE = opts.starChance ?? 0.06;
  const DENSITY = opts.density ?? 0.55;
  const MAX_PER_MOVE = opts.maxPerMove ?? 18;
  const MAX_PARTICLES = opts.maxParticles ?? 500;
  const SPREAD = opts.spread ?? 6;
  const FALLOFF = opts.falloff ?? 160;
  const FAR = opts.farOpacity ?? 0.3;
  const DRIFT = opts.drift ?? 0.025;
  const FALL = opts.fall ?? 0.00004;
  const FOLLOW = opts.follow ?? 0.05;
  const STRENGTH = opts.strength ?? 1.5;
  const COLORS = Object.assign(
    { core: 'rgb(253, 250, 226)', yellow: 'rgb(255, 214, 64)', deep: 'rgb(240, 178, 63)' },
    opts.colors || {}
  );
  const GLOW = 3.5; //        점 입자의 빛 번짐 반지름 = 입자 크기 × 3.5
  const IDLE_GAP = 120; //    이 시간(ms) 넘게 멈췄다 다시 움직이면 멈춘 자리부터 잇지 않음
  const QUICK_FADE = 220; //  층 버튼을 눌렀을 때 남은 입자가 사라지는 시간 (ms)

  const rand = (min, max) => min + Math.random() * (max - min);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(Math.PI * 2 * Math.random());
  const reduced = () => !!(window.YEPP && YEPP.isReducedMotion && YEPP.isReducedMotion());
  const withAlpha = (rgb, a) => rgb.replace(/^rgb\(([^)]+)\)$/, `rgba($1, ${a})`);

  /* ---------------------------------------------------------------------
     입자 모양 (한 번만 그려 두고 크기만 바꿔 찍음)
     --------------------------------------------------------------------- */
  function makeCanvas(size) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    return c;
  }

  // 점: 가운데 밝은 심 → 진한 노랑 → 짙은 금색으로 번지며 투명해지는 원
  function makeDot(center, mid, edge) {
    const size = 64;
    const c = makeCanvas(size);
    const g = c.getContext('2d');
    const m = size / 2;
    const grad = g.createRadialGradient(m, m, 0, m, m, m);
    grad.addColorStop(0, withAlpha(center, 1));
    grad.addColorStop(0.1, withAlpha(mid, 1));
    grad.addColorStop(0.26, withAlpha(mid, 0.95)); // 여기까지가 입자 크기 (가운데만 진하게)
    grad.addColorStop(0.4, withAlpha(edge, 0.22)); //  번짐은 짧게 → 또렷하고 고운 점
    grad.addColorStop(0.65, withAlpha(edge, 0.04));
    grad.addColorStop(1, withAlpha(edge, 0));
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    return c;
  }

  // 4각별(✦): 안쪽으로 오목한 마름모. 가운데가 가장 밝고 네 꼭짓점으로 갈수록 옅어짐
  function makeStar(center, mid, edge) {
    const size = 128;
    const c = makeCanvas(size);
    const g = c.getContext('2d');
    const m = size / 2;

    const glow = g.createRadialGradient(m, m, 0, m, m, m * 0.42);
    glow.addColorStop(0, withAlpha(center, 0.75));
    glow.addColorStop(0.35, withAlpha(mid, 0.3));
    glow.addColorStop(1, withAlpha(edge, 0));
    g.fillStyle = glow;
    g.fillRect(0, 0, size, size);

    const tip = m * 0.98; //  꼭짓점까지 거리
    const waist = m * 0.09; // 오목한 정도 (작을수록 가는 빛줄기)
    g.beginPath();
    g.moveTo(m, m - tip);
    g.quadraticCurveTo(m + waist, m - waist, m + tip, m);
    g.quadraticCurveTo(m + waist, m + waist, m, m + tip);
    g.quadraticCurveTo(m - waist, m + waist, m - tip, m);
    g.quadraticCurveTo(m - waist, m - waist, m, m - tip);
    g.closePath();
    const fill = g.createRadialGradient(m, m, 0, m, m, tip);
    fill.addColorStop(0, withAlpha(center, 1));
    fill.addColorStop(0.1, withAlpha(center, 1));
    fill.addColorStop(0.25, withAlpha(mid, 1));
    fill.addColorStop(0.6, withAlpha(mid, 0.6));
    fill.addColorStop(1, withAlpha(edge, 0));
    g.fillStyle = fill;
    g.fill();
    return c;
  }

  const SPRITES = {
    dot: makeDot(COLORS.core, COLORS.yellow, COLORS.deep), //    밝은 노랑 (대부분)
    deep: makeDot(COLORS.yellow, COLORS.deep, COLORS.deep), //   짙은 금빛
    star: makeStar(COLORS.core, COLORS.yellow, COLORS.deep), //  4각별
  };

  /* ---------------------------------------------------------------------
     캔버스
     --------------------------------------------------------------------- */
  const canvas = document.createElement('canvas');
  canvas.className = 'sparkle-layer';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
  }
  resize();
  window.addEventListener('resize', resize);

  /* ---------------------------------------------------------------------
     입자
     --------------------------------------------------------------------- */
  const particles = [];
  const pointer = { x: -9999, y: -9999 }; // 지금 마우스 위치 (멀어질수록 은은하게 할 때 기준)
  let rafId = 0;
  let lastFrame = 0;
  let paused = false; // 층 버튼을 누른 뒤 ~ 엘리베이터 내부로 돌아올 때까지
  let last = null; //    직전 마우스 위치 { x, y, t }
  let carry = 0; //      소수점 아래로 남은 생성 수 (천천히 움직여도 조금씩 생기도록)

  function spawn(x, y, vx, vy) {
    if (particles.length >= MAX_PARTICLES) particles.shift();
    const isStar = Math.random() < STAR_CHANCE;
    // 꼬리 한가운데에 몰리고 가장자리로 갈수록 드물게 (정규분포)
    const ox = gauss() * SPREAD;
    const oy = gauss() * SPREAD;
    const off = Math.hypot(ox, oy) / SPREAD;
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * DRIFT;
    particles.push({
      isStar,
      x: x + ox,
      y: y + oy,
      vx: vx * FOLLOW + Math.cos(angle) * speed,
      vy: vy * FOLLOW + Math.sin(angle) * speed,
      age: 0,
      life: rand(LIFE[0], LIFE[1]) * (isStar ? 1.2 : 1),
      size: isStar ? rand(STAR_SIZE[0], STAR_SIZE[1]) : rand(SIZE[0], SIZE[1]),
      edge: 0.35 + 0.65 * Math.exp(-0.5 * off * off), // 꼬리 가장자리일수록 옅게
      sprite: isStar ? SPRITES.star : Math.random() < 0.5 ? SPRITES.dot : SPRITES.deep,
      rot: rand(-0.3, 0.3),
      spin: rand(-0.0015, 0.0015), // 별이 천천히 도는 속도 (rad/ms)
      twinkle: rand(0.01, 0.028), //  반짝임 속도 (rad/ms)
      phase: Math.random() * Math.PI * 2,
    });
  }

  function clearCanvas() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  function frame(now) {
    const dt = Math.min(now - lastFrame || 16, 50);
    lastFrame = now;

    clearCanvas();
    ctx.globalCompositeOperation = 'lighter'; // 빛이 겹치면 더 밝아지도록 (가운데가 더 진해짐)

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.age += dt;
      if (p.age >= p.life) {
        particles.splice(i, 1);
        continue;
      }
      p.vy += FALL * dt;
      p.vx *= 0.985;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      const t = p.age / p.life;
      const fade = Math.pow(1 - t, 1.2);
      const shimmer = 0.5 + 0.5 * Math.sin(p.age * p.twinkle + p.phase);
      const d = Math.hypot(p.x - pointer.x, p.y - pointer.y) / FALLOFF;
      const near = FAR + (1 - FAR) / (1 + d * d); // 마우스 옆 1 → FALLOFF(px) 에서 중간 → 아주 멀면 FAR
      ctx.globalAlpha = Math.min(1, STRENGTH * fade * (0.7 + 0.3 * shimmer) * p.edge * near);

      if (p.isStar) {
        p.rot += p.spin * dt;
        const r = p.size * (1 - 0.35 * t) * (0.7 + 0.3 * shimmer);
        const cos = Math.cos(p.rot) * dpr;
        const sin = Math.sin(p.rot) * dpr;
        ctx.setTransform(cos, sin, -sin, cos, p.x * dpr, p.y * dpr);
        ctx.drawImage(p.sprite, -r, -r, r * 2, r * 2);
      } else {
        const r = p.size * (1 - 0.4 * t) * GLOW;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.drawImage(p.sprite, p.x - r, p.y - r, r * 2, r * 2);
      }
    }
    ctx.globalAlpha = 1;

    if (particles.length) {
      rafId = requestAnimationFrame(frame);
    } else {
      rafId = 0;
      clearCanvas();
    }
  }

  function start() {
    if (rafId) return;
    lastFrame = performance.now();
    rafId = requestAnimationFrame(frame);
  }

  /** 남은 입자를 모두 지우고 그리기를 멈춤 */
  function clearAll() {
    particles.length = 0;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    last = null;
    clearCanvas();
  }

  /** 남은 입자를 짧게(QUICK_FADE) 사라지게 함 */
  function fadeOutAll() {
    particles.forEach((p) => {
      p.life = Math.min(p.life, p.age + QUICK_FADE);
    });
  }

  /* ---------------------------------------------------------------------
     마우스
     --------------------------------------------------------------------- */
  function onMove(e) {
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    const now = performance.now();
    const x = e.clientX;
    const y = e.clientY;
    pointer.x = x;
    pointer.y = y;
    if (paused || reduced()) return;

    if (!last || now - last.t > IDLE_GAP) {
      last = { x, y, t: now };
      return;
    }

    const dx = x - last.x;
    const dy = y - last.y;
    const dist = Math.hypot(dx, dy);
    const dt = Math.max(now - last.t, 1);
    last = { x, y, t: now };
    if (dist < 0.5) return;

    carry += dist * DENSITY;
    const count = Math.min(Math.floor(carry), MAX_PER_MOVE);
    carry -= Math.floor(carry);
    if (!count) return;

    const vx = dx / dt;
    const vy = dy / dt;
    for (let i = 0; i < count; i += 1) {
      const k = Math.random(); // 이번 움직임 경로 위 아무 지점
      spawn(x - dx * k, y - dy * k, vx, vy);
    }
    start();
  }

  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', () => {
    last = null;
  });
  window.addEventListener('blur', () => {
    last = null;
  });

  // 다른 사이트로 떠날 때: 그리던 것을 모두 정리 (뒤로 가기로 캐시된 페이지가 돌아와도 멈춘 채 남지 않도록)
  window.addEventListener('pagehide', clearAll);
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    paused = false;
    clearAll();
    resize();
  });

  if (window.YEPP && YEPP.events) {
    // 층 버튼을 누르면 입자를 거두고, 문 안으로 들어가는 동안은 만들지 않음
    YEPP.events.on('floorselect', () => {
      paused = true;
      last = null;
      fadeOutAll();
    });
    // 장면을 처음 상태로 되돌릴 때(엘리베이터 내부 복귀 · 뒤로 가기 복원 등) 다시 켬
    YEPP.events.on('reset', () => {
      paused = false;
      clearAll();
    });
    // '동작 줄이기'가 켜지면 남은 입자도 바로 지움
    YEPP.events.on('motionchange', () => {
      if (reduced()) clearAll();
    });
  }
})();
