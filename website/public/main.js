// 首屏互動：誰叫波波，波波就看向誰。只有畫面示意，沒有使用攝影機或麥克風。
(() => {
  const M = window.MIRAI, $ = q => document.querySelector(q);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('[data-badge]').forEach(e => { e.innerHTML = M.badge(e.dataset.badge, e.dataset.state); e.firstElementChild.setAttribute('aria-hidden', 'true'); });
  $('#offline-bobo').innerHTML = M.bobo('offline', { label: '波波魟的螢幕顯示無法連接' });

  const bubble = (id, x, y, w, tail) => `<g class="bubble" id="${id}" transform="translate(${x} ${y})"><path d="${tail}" fill="#fff"/><rect x="${-w / 2}" y="-34" width="${w}" height="62" rx="22" fill="#fff"/><text y="8" text-anchor="middle" font-size="30" font-family="Huninn, 'Microsoft JhengHei', sans-serif" fill="#12354F">波波！</text></g>`;
  // 寬螢幕看到整張桌子，手機裁掉兩側的留白。
  const narrow = matchMedia('(max-width: 720px)');
  $('#scene').innerHTML = `<svg viewBox="0 0 1200 480" role="img" aria-label="波波魟在桌上，左右各坐著一個人" preserveAspectRatio="xMidYMax meet">
    <g id="p-left"></g><g id="p-right"></g>
    <rect x="-2000" y="404" width="5200" height="80" fill="#F0B93F"/>
    <svg id="bobo" x="346" y="58" width="508" height="376" overflow="visible">${M.bobo('idle')}</svg>
    ${bubble('b-left', 306, 66, 138, 'M-44 14L-66 58L-8 22Z')}${bubble('b-right', 894, 66, 138, 'M44 14L66 58L8 22Z')}${bubble('b-me', 600, 436, 138, 'M-16 20L0 48L16 20Z')}</svg>`;
  const svg = $('#scene > svg'), fit = () => svg.setAttribute('viewBox', narrow.matches ? '250 0 700 480' : '0 0 1200 480');
  narrow.addEventListener('change', () => { fit(); people(); });

  function people(talking = []) {
    const [lx, rx, s] = narrow.matches ? [322, 878, .92] : [170, 1030, 1.22];
    $('#p-left').innerHTML = `<g transform="translate(${lx} 212) scale(${s})">${M.person({ ...M.people.yu, look: 1, talk: talking.includes('left') })}</g>`;
    $('#p-right').innerHTML = `<g transform="translate(${rx} 212) scale(${s})">${M.person({ ...M.people.ze, look: -1, talk: talking.includes('right') })}</g>`;
  }
  fit(); people();

  const bobo = $('#bobo .bobo'), faceEl = bobo.querySelector('.face'), status = $('#status');
  let gaze = 0, frame = 0, timers = [];
  const draw = (state, g = gaze) => { faceEl.innerHTML = M.face(state, { gaze: [g, 0] }); };
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));

  // 眼神平滑轉到新的方向。
  function lookAt(target, done) {
    const from = gaze, t0 = performance.now(), ms = calm ? 1 : 360;
    cancelAnimationFrame(frame);
    (function step(t) {
      const k = Math.min(1, Math.max(0, t - t0) / ms), e = 1 - (1 - k) ** 3;
      gaze = from + (target - from) * e;
      draw(target === 0 ? 'idle' : 'listen');
      if (k < 1) frame = requestAnimationFrame(step); else done();
    })(t0);
  }

  const calls = {
    left: { to: -1, who: ['left'], text: '聲音在左邊，左邊也有一張臉。波波看過去，笑了。' },
    right: { to: 1, who: ['right'], text: '聲音在右邊，右邊也有一張臉。波波看過去，笑了。' },
    me: { to: 0, who: ['me'], text: '聲音在正前方。波波看著你，笑了。' },
    both: { who: ['left', 'right'], text: '兩邊同時叫，分不出是誰。波波先看著原本的方向，再開口問。' },
  };

  function call(name) {
    const c = calls[name];
    timers.forEach(clearTimeout); timers = [];
    bobo.classList.remove('flap');
    document.querySelectorAll('[data-call]').forEach(b => b.setAttribute('aria-pressed', b.dataset.call === name));
    ['left', 'right', 'me'].forEach(k => $('#b-' + k).classList.toggle('on', c.who.includes(k)));
    people(c.who);
    status.textContent = c.text;
    later(1300, () => { people(); document.querySelectorAll('.bubble').forEach(b => b.classList.remove('on')); });
    if (name === 'both') {
      cancelAnimationFrame(frame);
      later(300, () => draw('ask'));
      later(4200, () => draw('idle'));
      return;
    }
    later(220, () => lookAt(c.to, () => later(420, () => {
      draw('laugh');
      void bobo.getBoundingClientRect();
      bobo.classList.add('flap');
      later(2800, () => { bobo.classList.remove('flap'); draw('idle'); });
    })));
  }

  document.querySelectorAll('[data-call]').forEach(b => { b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { touched = true; call(b.dataset.call); }); });
  // 開場示範一次，使用者先按了就不播。
  let touched = false;
  if (!calm) setTimeout(() => { if (!touched) call('left'); }, 1100);
})();
