// MIRAI 角色繪圖。首屏互動場景和操作畫面示意圖共用這一份，全部輸出成 SVG 字串。
(function (root) {
  const C = {
    cream: '#F5E9D9', pupil: '#1B2836', mouth: '#D8505B', tongue: '#F59DA3',
    screen: '#312A2C', panel: '#453C3F', ring: '#E9DFD3',
    bobo: { iris: '#5FAEE6', spark: '#9AD6F7', shell: '#A8CBE9', dark: '#86B2DA', light: '#C4DDF2' },
    momo: { iris: '#D9773F', spark: '#F59BB0', shell: '#F2B8C4', dark: '#E497A8', light: '#F9D3DB' },
    lulu: { iris: '#9A83E6', spark: '#F0A3C6', shell: '#C9BAEC', dark: '#A996DA', light: '#DED4F5' },
  };

  // 張開的眼睛。gx、gy 是 -1 到 1 的注視方向。
  function eye(cx, cy, gx, gy, iris, star) {
    const ix = cx + gx * 20, iy = cy + gy * 18;
    return `<g class="eye" style="transform-origin:${cx}px ${cy}px">
      <ellipse cx="${cx}" cy="${cy}" rx="60" ry="72" fill="${C.cream}"/>
      <ellipse cx="${ix}" cy="${iy + 4}" rx="42" ry="52" fill="${iris}"/>
      <ellipse cx="${ix}" cy="${iy + 6}" rx="25" ry="33" fill="${C.pupil}"/>
      ${star
        ? `<path d="M${ix - 14} ${iy - 42}q3 17 18 20q-15 3 -18 20q-3 -17 -18 -20q15 -3 18 -20Z" fill="#fff"/>`
        : `<circle cx="${ix - 14}" cy="${iy - 20}" r="13" fill="#fff"/>`}
      <circle cx="${ix + 14}" cy="${iy + 24}" r="6" fill="#fff" opacity=".85"/></g>`;
  }
  // 彎彎的笑眼，down 為真時改成睡著的下垂弧線。
  function arc(cx, cy, down) {
    const k = down ? 34 : -46;
    return `<path d="M${cx - 56} ${cy + (down ? -6 : 22)}Q${cx} ${cy + k * 1.5} ${cx + 56} ${cy + (down ? -6 : 22)}" fill="none" stroke="${C.cream}" stroke-width="17" stroke-linecap="round"/>`;
  }
  function dots(cx, cy, color) {
    return `<g fill="${color}"><circle cx="${cx}" cy="${cy - 17}" r="8"/><circle cx="${cx}" cy="${cy + 17}" r="8"/><circle cx="${cx - 17}" cy="${cy}" r="8"/><circle cx="${cx + 17}" cy="${cy}" r="8"/></g>`;
  }
  function blush(cx, cy) {
    return `<ellipse cx="${cx}" cy="${cy}" rx="48" ry="24" fill="#E2606B" opacity=".45"/>`;
  }
  const smile = (y, w = 34) => `<path d="M${400 - w} ${y}Q400 ${y + 34} ${400 + w} ${y}" fill="none" stroke="${C.cream}" stroke-width="11" stroke-linecap="round"/>`;
  const catMouth = y => `<path d="M366 ${y}q4 26 18 26t16 -22q2 22 16 22t18 -26" fill="none" stroke="${C.cream}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
  const openMouth = (y, h = 62) => `<path d="M346 ${y}H454Q452 ${y + h + 14} 400 ${y + h + 14}T346 ${y}Z" fill="${C.mouth}" stroke="${C.mouth}" stroke-width="10" stroke-linejoin="round"/><path d="M368 ${y + h * .78}Q400 ${y + h * .42} 432 ${y + h * .78}Q420 ${y + h + 8} 400 ${y + h + 8}T368 ${y + h * .78}Z" fill="${C.tongue}"/>`;
  const label = (t, y = 440, size = 40) => `<text x="400" y="${y}" text-anchor="middle" font-family="Huninn, 'Noto Sans TC', 'Microsoft JhengHei', sans-serif" font-size="${size}" fill="${C.cream}">${t}</text>`;

  // 800 × 480 的主螢幕畫面，回傳螢幕內的圖形。
  function face(state, o = {}) {
    const who = o.who || 'bobo', p = C[who] || C.bobo, [gx, gy] = o.gaze || [0, 0], star = who === 'lulu';
    const shift = `transform="translate(${gx * 46} ${gy * 22})"`;
    const open = eye(262, 214, gx, gy, p.iris, star) + eye(538, 214, gx, gy, p.iris, star);
    const marks = dots(120, 306, p.spark) + dots(680, 306, p.spark);
    switch (state) {
      case 'laugh':
        return `<g ${shift}>${arc(262, 214)}${arc(538, 214)}${dots(134, 196, p.spark)}${dots(666, 196, p.spark)}${blush(176, 300)}${blush(624, 300)}${openMouth(286, 66)}</g>`;
      case 'smile':
        return `<g ${shift}>${open}${blush(152, 320)}${blush(648, 320)}${catMouth(318)}</g>`;
      case 'squint':
        return `<g ${shift}>${arc(262, 206, true)}${arc(538, 206, true)}${marks}${catMouth(300)}</g>`;
      case 'listen': {
        const s = gx < 0 ? -1 : 1, x = 400 + s * 330;
        const wave = [0, 1, 2].map(i => `<path d="M${x + s * i * 20} ${190 - i * 22}q${s * 26} ${50 + i * 22} 0 ${100 + i * 44}" fill="none" stroke="${p.spark}" stroke-width="10" stroke-linecap="round" opacity="${1 - i * .28}"/>`).join('');
        return `<g ${shift}>${open}${smile(330, 26)}</g>${o.wave === false ? '' : wave}`;
      }
      case 'think':
        return `<g transform="translate(14 -8)">${eye(262, 220, .55, -.8, p.iris, star)}${eye(538, 220, .55, -.8, p.iris, star)}<path d="M376 342H424" stroke="${C.cream}" stroke-width="11" stroke-linecap="round"/></g>
          <g fill="${p.spark}"><circle class="dot" cx="352" cy="424" r="11"/><circle class="dot" cx="400" cy="424" r="11" opacity=".65"/><circle class="dot" cx="448" cy="424" r="11" opacity=".35"/></g>`;
      case 'talk':
        return `<g ${shift}>${open}${marks}<g class="mouth" style="transform-origin:400px 330px"><ellipse cx="400" cy="338" rx="36" ry="${o.mouth || 28}" fill="${C.mouth}"/><ellipse cx="400" cy="${338 + (o.mouth || 28) * .45}" rx="22" ry="${(o.mouth || 28) * .42}" fill="${C.tongue}"/></g></g>`;
      case 'ask':
        return `<g ${shift}>${open}<path d="M212 116Q262 84 312 112" fill="none" stroke="${C.cream}" stroke-width="12" stroke-linecap="round"/><path d="M492 92Q542 72 588 104" fill="none" stroke="${C.cream}" stroke-width="12" stroke-linecap="round"/><ellipse cx="400" cy="336" rx="20" ry="18" fill="none" stroke="${C.cream}" stroke-width="10"/></g>${o.text === false ? '' : label(o.text || '是誰在叫我？', 438)}`;
      case 'sleep':
        return `${arc(262, 226, true)}${arc(538, 226, true)}<path d="M380 330H420" stroke="${C.cream}" stroke-width="10" stroke-linecap="round"/>
          <g fill="none" stroke="${p.spark}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><path d="M610 128h40l-40 44h40"/><path d="M676 66h28l-28 32h28" opacity=".6"/></g>`;
      case 'offline':
        return `<g opacity=".8"><path d="M212 196H312M488 196H588" stroke="${C.cream}" stroke-width="16" stroke-linecap="round"/><path d="M366 268Q400 244 434 268" fill="none" stroke="${C.cream}" stroke-width="11" stroke-linecap="round"/></g>
          ${label('無法連接', 366, 56)}<text x="400" y="420" text-anchor="middle" font-family="'Noto Sans TC','Microsoft JhengHei',sans-serif" font-size="28" fill="${C.cream}" opacity=".72">正在重新連線</text>`;
      default:
        return `<g ${shift}>${open}${marks}${smile(326)}</g>`;
    }
  }

  // 只有螢幕，含深色邊框。
  function screen(state, o = {}) {
    return `<svg viewBox="0 0 800 480" role="img" aria-label="${o.label || ''}" xmlns="http://www.w3.org/2000/svg"><rect width="800" height="480" rx="${o.rx ?? 56}" fill="${C.screen}"/>${face(state, o)}</svg>`;
  }

  // 機身顏色的臉框，用來代表某一款機器人。
  function badge(who, state, o = {}) {
    const p = C[who];
    const ears = who === 'momo'
      ? `<g><ellipse cx="190" cy="34" rx="62" ry="158" transform="rotate(-10 190 60)" fill="${p.shell}"/><ellipse cx="192" cy="44" rx="34" ry="116" transform="rotate(-10 190 60)" fill="${p.dark}"/><ellipse cx="730" cy="34" rx="62" ry="158" transform="rotate(10 730 60)" fill="${p.shell}"/><ellipse cx="728" cy="44" rx="34" ry="116" transform="rotate(10 730 60)" fill="${p.dark}"/></g>`
      : who === 'lulu'
        ? `<g stroke-linejoin="round"><path d="M110 170L176 -40L372 90Z" fill="${p.shell}" stroke="${p.shell}" stroke-width="40"/><path d="M160 110L190 16L282 82Z" fill="#F2B7CF" stroke="#F2B7CF" stroke-width="16"/><path d="M810 170L744 -40L548 90Z" fill="${p.shell}" stroke="${p.shell}" stroke-width="40"/><path d="M760 110L730 16L638 82Z" fill="#F2B7CF" stroke="#F2B7CF" stroke-width="16"/></g>`
        : `<g fill="${p.shell}"><path d="M90 250C10 240 -40 190 -70 96C-110 260 -40 470 110 520Z"/><path d="M830 250C910 240 960 190 990 96C1030 260 960 470 810 520Z"/><path d="M560 90C640 60 690 0 704 -96C712 -130 762 -128 760 -92C752 10 700 80 660 110Z" fill="${p.dark}"/></g>
           <g fill="#fff" opacity=".75"><ellipse cx="-30" cy="280" rx="20" ry="27" transform="rotate(20 -30 280)"/><ellipse cx="24" cy="330" rx="13" ry="18"/><ellipse cx="950" cy="280" rx="20" ry="27" transform="rotate(-20 950 280)"/><ellipse cx="896" cy="330" rx="13" ry="18"/></g>`;
    return `<svg viewBox="-110 -150 1140 800" role="img" aria-label="${o.label || ''}" xmlns="http://www.w3.org/2000/svg">${ears}
      <rect x="0" y="50" width="920" height="600" rx="170" fill="${p.shell}"/><rect x="26" y="78" width="868" height="544" rx="146" fill="${C.ring}"/><rect x="48" y="100" width="824" height="500" rx="126" fill="${C.screen}"/>
      <g transform="translate(60 110)">${face(state, { ...o, who })}</g></svg>`;
  }

  // 波波魟全身，單螢幕版本。
  function bobo(state, o = {}) {
    const p = C.bobo;
    return `<svg class="bobo ${o.cls || ''}" viewBox="0 0 640 440" style="overflow:visible" role="img" aria-label="${o.label || '波波魟'}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bb-shell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.light}"/><stop offset=".45" stop-color="${p.shell}"/><stop offset="1" stop-color="${p.dark}"/></linearGradient>
        <linearGradient id="bb-wing" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.shell}"/><stop offset="1" stop-color="${p.dark}"/></linearGradient>
      </defs>
      <ellipse cx="320" cy="412" rx="210" ry="16" fill="#12354F" opacity=".16"/>
      <path d="M382 104C432 88 468 52 482 8C488 -12 520 -8 516 14C506 66 480 104 446 128Z" fill="${p.dark}"/>
      <g class="wing wl" style="transform-origin:160px 230px"><path d="M170 150C116 160 76 144 46 96C38 84 26 88 24 102C14 206 70 318 176 344Z" fill="url(#bb-wing)"/><g fill="#fff" opacity=".78"><ellipse cx="66" cy="172" rx="10" ry="14" transform="rotate(24 66 172)"/><ellipse cx="92" cy="196" rx="7" ry="9"/><ellipse cx="80" cy="226" rx="8" ry="11"/></g></g>
      <g class="wing wr" style="transform-origin:480px 230px"><path d="M470 150C524 160 564 144 594 96C602 84 614 88 616 102C626 206 570 318 464 344Z" fill="url(#bb-wing)"/><g fill="#fff" opacity=".78"><ellipse cx="574" cy="172" rx="10" ry="14" transform="rotate(-24 574 172)"/><ellipse cx="548" cy="196" rx="7" ry="9"/><ellipse cx="560" cy="226" rx="8" ry="11"/></g></g>
      <g fill="#2B2F38"><rect x="184" y="372" width="96" height="40" rx="14"/><rect x="360" y="372" width="96" height="40" rx="14"/></g>
      <g stroke="#454B57" stroke-width="5"><path d="M192 386H272M192 398H272M368 386H448M368 398H448"/></g>
      <rect x="132" y="84" width="376" height="304" rx="104" fill="url(#bb-shell)"/>
      <g fill="#fff" opacity=".7"><ellipse cx="226" cy="110" rx="15" ry="9" transform="rotate(-12 226 110)"/><ellipse cx="262" cy="103" rx="8" ry="6"/><ellipse cx="404" cy="108" rx="12" ry="7" transform="rotate(10 404 108)"/></g>
      <rect x="148" y="134" width="344" height="244" rx="78" fill="${C.ring}"/>
      <rect x="160" y="146" width="320" height="220" rx="67" fill="${C.panel}"/>
      <svg x="190" y="178" width="260" height="156" viewBox="0 0 800 480"><rect width="800" height="480" rx="70" fill="${C.screen}"/><g class="face">${face(state, o)}</g></svg>
    </svg>`;
  }

  // 簡化的人物。look 是臉轉向，-1 向左、1 向右。原點在頭部中央。
  function person(o = {}) {
    const { skin = '#F0C6A4', shade = '#DFAB86', hair = '#2E2A33', top = '#E2606B', look = 0, style = 'short', talk = false, brow = hair } = o;
    const f = look * 17;
    const back = { bob: `<rect x="-72" y="-78" width="144" height="146" rx="64" fill="${hair}"/>`, long: `<path d="M-72 -10C-78 -92 78 -92 72 -10L82 120H-82Z" fill="${hair}"/>`, bun: `<circle cx="${-look * 20}" cy="-86" r="27" fill="${hair}"/><rect x="-64" y="-76" width="128" height="100" rx="56" fill="${hair}"/>`, short: '' }[style];
    const front = style === 'short'
      ? `<path d="M-61 2C-72 -60 -34 -88 6 -84C48 -82 70 -46 61 2C56 -16 48 -30 34 -38C6 -28 -24 -30 -40 -38C-52 -28 -57 -14 -61 2Z" fill="${hair}"/>`
      : `<path d="M-60 6C-64 -54 -32 -78 0 -78C32 -78 64 -54 60 6C48 -20 ${24 + f} -34 ${4 + f} -42C-18 -26 -44 -18 -60 6Z" fill="${hair}"/>`;
    const mouth = talk
      ? `<ellipse cx="${f}" cy="38" rx="12" ry="14" fill="#A8323E"/><ellipse cx="${f}" cy="45" rx="8" ry="6" fill="#F08A90"/>`
      : `<path d="M${f - 13} 35Q${f} 47 ${f + 13} 35" fill="none" stroke="#8C4A3C" stroke-width="4.5" stroke-linecap="round"/>`;
    return `<g class="person">${back}
      <path d="M-124 208C-124 128 -72 104 0 104C72 104 124 128 124 208Z" fill="${top}"/>
      <path d="M-24 44H24V104Q0 128 -24 104Z" fill="${shade}"/>
      <ellipse cx="${-60 * (look >= 0 ? 1 : -1)}" cy="8" rx="11" ry="15" fill="${shade}"/>${look === 0 ? `<ellipse cx="60" cy="8" rx="11" ry="15" fill="${shade}"/>` : ''}
      <path d="M-58 -8C-58 -72 58 -72 58 -8C58 44 34 68 0 68C-34 68 -58 44 -58 -8Z" fill="${skin}"/>
      ${front}
      <g fill="#2A2530"><ellipse cx="${f - 21}" cy="5" rx="5.5" ry="7.5"/><ellipse cx="${f + 21}" cy="5" rx="5.5" ry="7.5"/></g>
      <path d="M${f - 30} -10q9 -7 18 -2M${f + 12} -12q9 -5 18 2" fill="none" stroke="${brow}" stroke-width="4" stroke-linecap="round"/>
      <g fill="#E2606B" opacity=".28"><ellipse cx="${f - 32}" cy="25" rx="10" ry="6.5"/><ellipse cx="${f + 32}" cy="25" rx="10" ry="6.5"/></g>
      ${mouth}</g>`;
  }

  // 示意圖裡固定出現的虛構人物。
  const people = {
    yu: { style: 'bob', hair: '#3A2C33', top: '#D96A73' },
    ze: { style: 'short', hair: '#27303D', top: '#3E7E8C', skin: '#E3B48E', shade: '#CE9A72' },
    nai: { style: 'bun', hair: '#B9B4BE', top: '#8C7BC0', brow: '#8E8893' },
  };

  root.MIRAI = { C, face, screen, badge, bobo, person, people };
})(typeof window === 'undefined' ? globalThis : window);
