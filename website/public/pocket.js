// MIRAI Pocket 的表情。位置、顏色和節奏照實驗板的繪圖程式重現，畫面原始大小 320 × 240。
(() => {
  const cv = document.querySelector('#pocket-face'), c = cv.getContext('2d');
  const buttons = [...document.querySelectorAll('[data-mood]')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CYAN = 'rgb(86,229,255)', PINK = 'rgb(255,114,158)', WHITE = '#fff';
  const EYE = { angry: ['rgb(255,75,53)', 'rgb(255,175,53)'], sad: ['rgb(76,130,255)', 'rgb(176,230,255)'], other: ['rgb(40,180,255)', 'rgb(140,255,255)'] };

  const oval = (x, y, w, h, fill) => { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 7); c.fill(); };
  const line = (pts, width, color) => { c.strokeStyle = color; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(p => c.lineTo(...p)); c.stroke(); };
  const arc = (x, y, w, bend, thick, color) => line(Array.from({ length: 25 }, (_, n) => { const i = n / 12 - 1; return [x + i * w, y + bend * i * i]; }), thick * 2, color);
  const shade = (top, bottom, [a, b]) => { const g = c.createLinearGradient(0, top, 0, bottom); g.addColorStop(0, a); g.addColorStop(1, b); return g; };

  function heart(x, y, r) {
    const f = Array.from({ length: 61 }, (_, n) => n / 30 - 1);
    c.fillStyle = shade(y - r * .89, y + r, ['rgb(255,68,123)', 'rgb(255,102,191)']);
    c.beginPath();
    f.forEach(i => c.lineTo(x + i * r, y - r * (.39 + Math.sqrt(Math.max(0, .25 - (Math.abs(i) - .5) ** 2)))));
    f.reverse().forEach(i => c.lineTo(x + i * r, y + r * (1 - 1.38 * Math.abs(i) ** 1.28)));
    c.fill();
    oval(x - r / 2, y - r / 2, 6, 4, WHITE);
  }

  function draw(m, t, blink = 0, dx = 0, dy = 0) {
    c.setTransform(cv.width / 320, 0, 0, cv.height / 240, 0, 0);
    c.fillStyle = '#000'; c.fillRect(0, 0, 320, 240);
    const pulse = Math.sin(t * .003), base = 106 + 3 * pulse, mouth = base + 54;
    for (const side of [-1, 1]) {
      let x = 160 + side * 76 + dx, y = base + dy;
      if (m === 'think') { x += 15; y -= 12; }
      if (m === 'shy') { x -= 10; y += 8; }
      if (m === 'love') heart(x, y, 36 + 3 * Math.sin(t * .008));
      else if (m === 'happy') arc(x, y - 15, 29, 25, 8, CYAN);
      else if (m === 'sleep') arc(x, y + 17, 27, -12, 6, 'rgb(142,152,250)');
      else {
        const w = m === 'wow' ? 39 : 32, full = m === 'wow' ? 53 : m === 'shy' ? 28 : m === 'think' && side === 1 ? 32 : 45;
        const h = Math.max(4, full * (1 - blink)), frown = m === 'angry' ? -1 : m === 'sad' ? 1 : 0;
        c.fillStyle = shade(y - h, y + h, EYE[m] || EYE.other);
        c.beginPath(); c.roundRect(x - w, y - h, 2 * w, 2 * h, Math.min(w, h)); c.fill();
        if (frown) {
          const cut = i => y - h + h * (.58 + frown * side * i * .52);
          c.fillStyle = '#000'; c.beginPath();
          [[x - w - 1, y - h - 1], [x + w + 1, y - h - 1], [x + w + 1, cut(1)], [x - w - 1, cut(-1)]].forEach(p => c.lineTo(...p)); c.fill();
        }
        if (h > 17) { const sy = y - (frown ? -7 : h / 2); oval(x - 11, sy, 7, 7, WHITE); oval(x + 4, sy + 8, 3, 3, WHITE); }
        if (m === 'sad' && side === 1) oval(x + 19, y + 53 + (t % 1100) / 60, 5, 8, CYAN);
      }
      if (['happy', 'shy', 'love', 'idle'].includes(m)) {
        const cx = x + side * 25, shy = m === 'shy';
        oval(cx, mouth, shy ? 24 : 16, shy ? 9 : 5, PINK);
        if (shy) for (const a of [-10, 0, 10]) oval(cx + a, mouth, 2, 6, 'rgb(255,239,213)');
      }
    }
    if (m === 'wow' || m === 'happy') {
      const o = m === 'wow';
      oval(160, mouth, o ? 12 : 20, 15, 'rgb(255,247,255)'); oval(160, mouth, o ? 7 : 16, 10, 'rgb(74,0,99)'); oval(160, mouth + 6, o ? 5 : 11, 4, PINK);
    } else if (m === 'think') for (let i = 0; i < 3; i++) oval(144 + i * 16, mouth, 4, 4, Math.floor(t / 300) % 3 === i ? WHITE : 'rgb(49,97,148)');
    else if (m === 'sad' || m === 'angry') arc(160, mouth, 14, 8, 3, WHITE);
    else { arc(150, mouth + 4, 10, -7, 3, WHITE); arc(170, mouth + 4, 10, -7, 3, WHITE); }
    if (m === 'sleep') for (let i = 0; i < 2; i++) {
      const x = 245 + i * 26, v = 70 - i * 25 - 6 * pulse, r = 6 + i * 2;
      line([[x - r, v - r], [x + r, v - r], [x - r, v + r], [x + r, v + r]], 3, CYAN);
    }
  }

  const rand = (a, b) => a + Math.random() * (b - a);
  let mood = 'idle', until = 0, gaze = [0, 0], look = [0, 0], nextLook = 1100, nextBlink = 1800, visible = false, last = 0;

  function set(m) {
    mood = m; until = m === 'idle' ? 0 : performance.now() + 5200;
    buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.mood === m));
    cv.setAttribute('aria-label', 'Pocket 的螢幕表情：' + buttons.find(b => b.dataset.mood === m).textContent);
    if (calm) draw(m, 0);
  }
  function frame(now) {
    if (!visible) return;
    requestAnimationFrame(frame);
    if (now - last < 38) return;
    last = now;
    if (until && now > until) set('idle');
    if (now > nextLook) { look = [rand(-16, 16), rand(-7, 7)]; nextLook = now + rand(1100, 3200); }
    gaze = gaze.map((g, i) => g + (look[i] - g) * .3);
    if (now > nextBlink + 240) nextBlink = now + rand(2100, 5300);
    const p = now - nextBlink, blink = p >= 0 && p < 240 ? 1 - Math.abs(p - 120) / 120 : 0;
    draw(mood, now, blink, ...(mood === 'idle' ? gaze : [0, 0]));
  }

  buttons.forEach(b => b.addEventListener('click', () => set(b.dataset.mood)));
  set('idle'); draw('idle', 0);
  // 看得到時才播放。系統設定減少動態效果時，只顯示靜止的表情。
  if (!calm) new IntersectionObserver(([e]) => { if (e.isIntersecting && !visible) requestAnimationFrame(frame); visible = e.isIntersecting; }).observe(cv);
})();
