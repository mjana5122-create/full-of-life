/* Full of Life pixel stickers.
   One sticker per colored card, chosen from what the card is about, plus your
   everyday favorites, and a mood sticker that follows today's check-in.
   Each sticker is a 12x12 pixel drawing with 2 or 3 frames, and hops when tapped. */
(function () {
  const COLORS = { k: '#27232a', w: '#fffdf8', l: '#d9f855', t: '#ef6a3f', a: '#fcdcc5', b: '#96a8fe', d: '#b8401d' };
  const E = '............';
  const rows = (start, list) => { const g = Array(12).fill(E); list.forEach((r, i) => { g[start + i] = r; }); return g; };
  const up = (grid, n) => grid.slice(n).concat(Array(n).fill(E));
  const right = (grid, n) => grid.map(r => ('.'.repeat(n) + r).slice(0, 12));

  // ---- drawings -------------------------------------------------------
  const catBase = [
    '.kk......kk.', '.kak....kak.', '.kaakkkkaak.', 'kaaaaaaaaaak', 'kaaaaaaaaaak', 'kaaaaaaaaaak',
    'kaaaaaaaaaak', 'kaaaattaaaak', 'kaaakaakaaak', '.kaaaaaaaak.', '..kkkkkkkk..', E];
  const catOpen = rows(4, ['...k....k...', '...k....k...']);
  const catShut = rows(5, ['..kk....kk..']);
  const catZ1 = rows(0, ['..........kk', '...........k', '..........kk']).map((r, i) => i === 5 ? '..kk....kk..' : r);
  const catZ2 = rows(0, ['.........kk.', '..........k.', '.........kk.']).map((r, i) => i === 5 ? '..kk....kk..' : r);

  const mug = fill => [E, E, E, '.kkkkkkkk...', '.kwwwwwwkkk.', `.k${fill.repeat(6)}k.k.`, `.k${fill.repeat(6)}k.k.`,
    `.k${fill.repeat(6)}kkk.`, `.k${fill.repeat(6)}k...`, `..k${fill.repeat(4)}k....`, '..kkkkkk....', E];
  const steam1 = rows(0, ['...b...b....', '..b...b.....', '...b...b....']);
  const steam2 = rows(0, ['..b...b.....', '...b...b....', '..b...b.....']);

  const pot = rows(7, ['..kkkkkkkk..', '..kttttttk..', '...kttttk...', '...kttttk...', '...kkkkkk...']);
  const leaves1 = rows(0, ['.....kk.....', '....klk..kk.', '.kk.klk.klk.', 'klk..kk.klk.', 'kllk.k.kk...', '.kkk.k.k....', '.....k......']);
  const leaves2 = rows(0, ['......kk....', '.kk..klk....', '.klk.klk.kk.', '.klk.kk..klk', '...kk.k.kllk', '....k.k.kkk.', '......k.....']);
  const bloom = rows(0, ['....kttk....', '....kttk....', '.kk..kk..kk.', 'klk..kk.klk.', 'kllk.k.kk...', '.kkk.k.k....', '.....k......']);

  const phones = [E, '...kkkkkk...', '..k......k..', '.k........k.', '.k........k.', '.k........k.',
    'kbk......kbk', 'kbbk....kbbk', 'kbbk....kbbk', 'kbk......kbk', E, E];
  const note1 = rows(3, ['....kk......', '....k.......', '...kk.......']);
  const note2 = rows(2, ['......kk....', '......k.....', '.....kk.....']);

  const book = [E, E, E, '.kkkk..kkkk.', 'kwwwwkkwwwwk', 'kwkkwkkwkkwk', 'kwwwwkkwwwwk', 'kwkkwkkwkkwk',
    'kwwwwkkwwwwk', 'kbbbbkkbbbbk', '.kkkkkkkkkk.', E];
  const pageFlip = rows(1, ['.......kk...', '......kwwk..', '......kwwk..']);

  const bell = [E, E, E, E, '.kk......kk.', 'kbbk....kbbk', 'kbbkkkkkkbbk', 'kbbk....kbbk', '.kk......kk.', E, E, E];

  const moon = [E, '....kkk.....', '...kaak.....', '..kaak......', '..kak.......', '.kaak.......', '.kaak.......',
    '.kaak.......', '..kaak...kk.', '..kaaakkkak.', '...kaaaaak..', '....kkkkk...'];
  const twinkle1 = rows(1, ['.........l..', '........lll.', '.........l..']);
  const twinkle2 = rows(2, ['.........l..']);
  const zz1 = rows(0, ['.......kkk..', '........k...', '.......kkk..']);
  const zz2 = rows(1, ['.........kkk', '..........k.', '.........kkk']);

  const note = [E, '.....kkkkk..', '.....kbbbk..', '.....kk..k..', '.....k...k..', '.....k...k..', '.....k...k..',
    '..kkkk.kkk..', '.kbbbkkbbbk.', '.kbbbkkbbbk.', '..kkk..kkk..', E];

  const pencil = ['.........kk.', '........kaak', '.......ktkak', '......ktttk.', '.....ktttk..', '....ktttk...',
    '...ktttk....', '..kwwtk.....', '..kwwk......', '..kkk.......', E, E];
  const scrib1 = rows(10, ['.b..........', '..b.b.......']);
  const scrib2 = rows(10, ['.b...b.b....', '..b.b.b.b...']);

  const sprout1 = rows(4, ['...ll.......', '....ll......', '.....k......']);
  const sprout2 = rows(2, ['...ll..ll...', '....llll....', '.....ll.....', '.....k......', '.....k......']);
  const sprout3 = rows(0, ['.....tt.....', '.....tt.....', '...ll..ll...', '....llll....', '.....ll.....', '.....k......', '.....k......']);

  const calPage = [E, '..k....k....', '.kkkkkkkkkk.', '.kttttttttk.', '.kttttttttk.', '.kwwwwwwwwk.', '.kwwwwwwwwk.',
    '.kwwwwwwwwk.', '.kwwwwwwwwk.', '.kwwwwwwwwk.', '.kkkkkkkkkk.', E];
  const calMark = (r, c) => rows(r, ['.'.repeat(c) + 'll' + '.'.repeat(10 - c), '.'.repeat(c) + 'll' + '.'.repeat(10 - c)]);

  const sunCore = rows(3, ['....kkkk....', '...kttttk...', '...kttttk...', '...kttttk...', '...kttttk...', '....kkkk....']);
  const rays1 = rows(0, [E, '.....tt.....', E, E, E, '.t........t.', '.t........t.', E, E, E, '.....tt.....']);
  const rays2 = rows(0, [E, '.t........t.', '..t......t..', E, E, E, E, E, E, '..t......t..', '.t........t.']);

  const cloud = fill => [E, E, E, '....kkk.....', `...k${fill.repeat(3)}kkk..`, `.kk${fill.repeat(7)}k.`, `k${fill.repeat(10)}k`,
    `k${fill.repeat(10)}k`, '.kkkkkkkkkk.', E, E, E];
  const rain1 = rows(9, ['..b...b...b.', E, '.b...b...b..']);
  const rain2 = rows(9, ['.b...b...b..', '..b...b...b.', E]);

  const lantern = ['.....kk.....', '....k..k....', '...kkkkkk...', '...kaaaak...', '...kallak...', '...kallak...',
    '...kaaaak...', '...kkkkkk...', E, E, E, E];
  const glow = rows(3, ['.l........l.', '..........l.', '.l..........', '.l........l.']);

  const tent = [E, E, '.....kk.....', '....kbbk....', '...kbbbbk...', '..kbbkkbbk..', '.kbbk..kbbk.', 'kbbbk..kbbbk',
    'kkkkkkkkkkkk', E, E, E];
  const fairy1 = rows(0, ['.l.......t..', E, '..t.....l...']);
  const fairy2 = rows(0, ['....t....l..', E, '.l........t.']);

  const sparkle = ['.....kk.....', '.....kk.....', '....kllk....', '...kllllk...', 'kkkllllllkkk', 'kkkllllllkkk',
    '...kllllk...', '....kllk....', '.....kk.....', '.....kk.....', E, E];
  const dots1 = rows(0, ['.t........b.', E, E, E, E, E, E, E, E, '.b........t.']);
  const dots2 = rows(1, ['..b......t..', E, E, E, E, E, E, E, E, '..t......b..']);


  // Month drawings for the calendar.
  const snow = ['.....kk.....', '..k..kk..k..', '...k.kk.k...', '....kkkk....', '.k..kwwk..k.', 'kkkkwwwwkkkk',
    'kkkkwwwwkkkk', '.k..kwwk..k.', '....kkkk....', '...k.kk.k...', '..k..kk..k..', '.....kk.....'];
  const snowTwinkle = rows(0, ['.....ww.....', E, E, E, E, 'w..........w', 'w..........w', E, E, E, E, '.....ww.....']);
  const heart = fill => [E, '..kkk..kkk..', `.k${fill.repeat(3)}kk${fill.repeat(3)}k.`, `k${fill}w${fill.repeat(8)}k`, `k${fill.repeat(10)}k`, `k${fill.repeat(10)}k`,
    `.k${fill.repeat(8)}k.`, `..k${fill.repeat(6)}k..`, `...k${fill.repeat(4)}k...`, `....k${fill.repeat(2)}k....`, '.....kk.....', E];
  const kite = ['.....kk.....', '....kltk....', '...kllttk...', '..klllttk...', '.kllllttttk.', '..kbbbwwwk..', '...kbbwwk...',
    '....kbwk....', '.....kk.....', E, E, E];
  const tail1 = rows(9, ['......k.....', '.....t.k....', '......t.....']);
  const tail2 = rows(9, ['......k.....', '.......kt...', '......t.....']);
  const flower = ['....kkkk....', '...kttttk...', '.kk.kttk.kk.', 'kttkkllkkttk', 'ktttkllktttk', 'kttkkllkkttk',
    '.kk.kttk.kk.', '...kttttk...', '....kkkk....', '.....kl.....', '...kklkk....', '.....k......'];
  const shine = rows(0, ['..........w.', '.........www', '..........w.']);
  const melon = [E, E, E, 'kkkkkkkkkkkk', 'kttkttttkttk', '.kttttttttk.', '..kllllllk..', '...kkkkkk...', E, E, E, E];
  const wave = [E, E, E, E, E, '....kkk.....', '..kkbbbk....', '.kbbbwbbk...', 'kbbbbbbbbkkk', 'bbbbbbbbbbbb', 'bbbbbbbbbbbb', E];
  const icecream = ['....kkkk....', '...kttttk...', '..kttwtttk..', '..kttttttk..', '..kkkkkkkk..', '...kaaaak...',
    '...kakaak...', '....kaak....', '....kaak....', '.....kk.....', E, E];
  const drip = rows(5, ['......t.....', '......t.....']);
  const leaf = ['........kk..', '......kkdk..', '....kkttdk..', '...kttttdk..', '..kttttdtk..', '..ktttdttk..',
    '..kttdtttk..', '..ktdttkk...', '..kdkkk.....', '.kk.........', E, E];

  // Each sticker: base drawing plus 2 or 3 frames that loop.
  const S = {
    cat:       { label: 'cat', base: catBase, frames: [catOpen, catOpen, catShut] },
    catSleep:  { label: 'sleeping cat', base: catBase, frames: [catZ1, catZ2] },
    catCurl:   { label: 'cat resting', base: catBase, frames: [catShut, catShut] },
    coffee:    { label: 'coffee', base: mug('t'), frames: [steam1, steam2] },
    tea:       { label: 'tea', base: mug('a'), frames: [steam1, steam2] },
    plant:     { label: 'houseplant', base: pot, frames: [leaves1, leaves2] },
    plantBloom:{ label: 'houseplant', base: pot, frames: [leaves1, leaves2, bloom] },
    headphones:{ label: 'headphones', base: phones, frames: [note1, note2] },
    book:      { label: 'book', base: book, frames: [rows(0, []), pageFlip] },
    dumbbell:  { label: 'dumbbell', base: rows(0, []), frames: [bell, up(bell, 2)] },
    moon:      { label: 'moon', base: moon, frames: [twinkle1, twinkle2, rows(0, [])] },
    sleepyMoon:{ label: 'sleepy moon', base: moon, frames: [zz1, zz2] },
    note:      { label: 'music note', base: rows(0, []), frames: [note, up(note, 1)] },
    pen:       { label: 'pencil', base: pencil, frames: [rows(0, []), scrib1, scrib2] },
    seedling:  { label: 'seedling', base: pot, frames: [sprout1, sprout2, sprout3] },
    calendar:  { label: 'calendar page', base: calPage, frames: [calMark(5, 2), calMark(5, 6), calMark(7, 4)] },
    sun:       { label: 'sun', base: sunCore, frames: [rays1, rays2] },
    cloud:     { label: 'little cloud', base: rows(0, []), frames: [cloud('w'), right(cloud('w'), 1)] },
    rain:      { label: 'rain cloud', base: cloud('b'), frames: [rain1, rain2] },
    lantern:   { label: 'lantern', base: lantern, frames: [rows(0, []), glow] },
    tent:      { label: 'blanket fort', base: tent, frames: [fairy1, fairy2] },
    sparkle:   { label: 'sparkle', base: sparkle, frames: [dots1, dots2] },
    snowflake: { label: 'snowflake', base: snow, frames: [rows(0, []), snowTwinkle] },
    heart:     { label: 'heart', base: rows(0, []), frames: [heart('t'), heart('d')] },
    kite:      { label: 'kite', base: kite, frames: [tail1, tail2] },
    flower:    { label: 'flower', base: flower, frames: [rows(0, []), shine] },
    melon:     { label: 'watermelon', base: rows(0, []), frames: [melon, up(melon, 1)] },
    wave:      { label: 'wave', base: rows(0, []), frames: [wave, right(wave, 2)] },
    icecream:  { label: 'ice cream', base: icecream, frames: [rows(0, []), drip] },
    leaf:      { label: 'falling leaf', base: rows(0, []), frames: [leaf, right(leaf, 1), up(right(leaf, 1), 1)] }
  };

  // ---- moods ----------------------------------------------------------
  const MOODS = {
    calm:        { sticker: 'cloud',      swap: { plant: 'plant' } },
    happy:       { sticker: 'sun',        swap: {} },
    hopeful:     { sticker: 'seedling',   swap: { plant: 'plantBloom' } },
    sad:         { sticker: 'rain',       swap: { cat: 'catCurl', coffee: 'tea' } },
    worried:     { sticker: 'lantern',    swap: {} },
    overwhelmed: { sticker: 'tent',       swap: {} },
    tired:       { sticker: 'sleepyMoon', swap: { cat: 'catSleep' } },
    lively:      { sticker: 'sparkle',    swap: {} }
  };
  const EVERYDAY = ['cat', 'coffee', 'plant', 'headphones', 'book'];
  const MATCHES = [
    [/designer/i, 'pen'], [/hobby|curiosity/i, 'plant'], [/self-discovery|memory|keepsake/i, 'book'],
    [/prayer/i, 'moon'], [/workout|movement|exercise/i, 'dumbbell'], [/song|music|listening|spotify/i, 'note'],
    [/journal|writing|prompt|vlog|note/i, 'pen'], [/goal|journey|step/i, 'seedling'],
    [/calendar|date|month|period|recap/i, 'calendar']
  ];

  function svg(key) {
    const s = S[key];
    const layer = grid => {
      let out = '';
      grid.forEach((row, y) => {
        let x = 0;
        while (x < row.length) {
          const c = row[x];
          if (c === '.' || !COLORS[c]) { x++; continue; }
          let w = 1; while (row[x + w] === c) w++;
          out += `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${COLORS[c]}"/>`;
          x += w;
        }
      });
      return out;
    };
    const n = s.frames.length;
    const frames = s.frames.map((f, i) => `<g class="px-frame px-frames-${n}${i === 0 ? ' px-f0' : ''}" style="animation-delay:calc(var(--px-speed) * ${-i} / ${n})">${layer(f)}</g>`).join('');
    return `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><g>${layer(s.base)}</g>${frames}</svg>`;
  }

  function hash(text) { let h = 2166136261; for (const ch of text) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return Math.abs(h); }

  function moodFor(day) {
    if (!day) return '';
    const feeling = String(day.feeling || '').toLowerCase();
    const energy = String(day.energy || '').toLowerCase();
    return MOODS[feeling] ? feeling : MOODS[energy] ? energy : '';
  }

  function make(key, extraClass) {
    const el = document.createElement('span');
    el.className = `pixel-sticker ${extraClass || ''}`.trim();
    el.dataset.sticker = key;
    el.setAttribute('aria-hidden', 'true');
    el.title = S[key].label;
    el.innerHTML = svg(key);
    return el;
  }

  function place(page, { day, dateKey, tab }) {
    if (!page) return;
    const mood = moodFor(day);
    document.body.dataset.mood = mood;
    const cards = [...page.querySelectorAll('.card-lime,.card-pink,.card-orange,.card-purple,.card-sky,.card-mint,.explore-card')];
    const usedEveryday = new Set();
    cards.forEach((card, index) => {
      if (card.dataset.month) return; // the calendar gets its month theme instead
      if (mood === 'overwhelmed' && index % 2 === 1) return; // fewer stickers on heavy days
      const text = (card.querySelector('.section-label')?.textContent || '') + ' ' + (card.querySelector('h2')?.textContent || '');
      let key = card.querySelector('.calendar-grid') ? 'calendar' : (MATCHES.find(([re]) => re.test(text)) || [])[1];
      if (!key) {
        const pool = EVERYDAY.filter(k => !usedEveryday.has(k));
        key = (pool.length ? pool : EVERYDAY)[hash(`${dateKey}-${tab}-${index}`) % (pool.length || EVERYDAY.length)];
        usedEveryday.add(key);
      }
      if (mood && MOODS[mood].swap[key]) key = MOODS[mood].swap[key];
      const el = make(key, card.classList.contains('explore-card') ? 'in-card' : '');
      card.querySelector('.explore-sticker')?.remove();
      el.style.setProperty('--sticker-tilt', `${(hash(`${tab}${index}`) % 21) - 10}deg`);
      el.style.setProperty('--px-speed', `${1.6 + (hash(`${index}${tab}`) % 9) / 10}s`);
      card.classList.add('has-sticker');
      card.append(el);
    });
    const heading = page.querySelector('.page-heading');
    if (heading && mood) {
      const el = make(MOODS[mood].sticker, 'mood-sticker');
      el.title = `Today's mood: ${day.feeling && MOODS[String(day.feeling).toLowerCase()] ? day.feeling : day.energy}`;
      heading.append(el);
    }
  }

  // Tap a sticker to make it hop.
  window.addEventListener('click', event => {
    const el = event.target.closest && event.target.closest('.pixel-sticker');
    if (!el) return;
    event.stopPropagation(); event.preventDefault(); // a tap on a sticker only plays with the sticker
    el.classList.remove('is-hopping'); void el.offsetWidth; el.classList.add('is-hopping');
  }, true);
  document.addEventListener('animationend', event => {
    if (event.animationName === 'sticker-hop') event.target.classList.remove('is-hopping');
  });

  // Bottom menu icons use the same pixel drawings; only the open tab's icon moves.
  const NAV = { today: 'sun', calendar: 'calendar', journal: 'pen', goals: 'plantBloom', explore: 'sparkle' };
  function navIcons() {
    document.querySelectorAll('.nav-item[data-tab]').forEach(btn => {
      const key = NAV[btn.dataset.tab]; const icon = btn.querySelector('.nav-icon');
      if (key && icon && !icon.dataset.pixel) { icon.innerHTML = svg(key); icon.dataset.pixel = key; }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', navIcons); else navIcons();

  function staticSvg(key) {
    const s = S[key]; let out = '';
    [s.base, s.frames[0]].forEach(grid => grid.forEach((row, y) => [...row].forEach((c, x) => { if (COLORS[c]) out += `<rect x="${x}" y="${y}" width="1" height="1" fill="${COLORS[c]}"/>`; })));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -2 24 16" shape-rendering="crispEdges">${out}</svg>`;
  }


  // A pixel landscape behind each month's scene: stepped sky, dithered edges, hills, sparkles.
  function mix(hex, to, t) {
    const a = hex.match(/\w\w/g).map(h => parseInt(h, 16)); const b = to.match(/\w\w/g).map(h => parseInt(h, 16));
    return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }
  function landscape(bg, index) {
    const W = 96, H = 52; let out = '';
    const px = (x, y, w, h, c) => { out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`; };
    const bands = [mix(bg, '#ffffff', .45), mix(bg, '#ffffff', .25), bg, mix(bg, '#27232a', .08)];
    const edges = [10, 20, 30];
    bands.forEach((c, i) => px(0, i ? edges[i - 1] : 0, W, H, c));
    edges.forEach((y, i) => { for (let x = (i % 2); x < W; x += 2) px(x, y, 1, 1, bands[i]); for (let x = (i + 1) % 2; x < W; x += 4) px(x, y + 1, 1, 1, bands[i]); });
    const snowy = index === 0 || index === 11;
    const far = snowy ? '#fffdf8' : mix(bg, '#27232a', .18), near = snowy ? mix('#fffdf8', '#96a8fe', .25) : mix(bg, '#27232a', .32);
    for (let x = 0; x < W; x++) {
      const h1 = Math.round(38 + 4 * Math.sin((x + index * 7) / 9)); px(x, h1, 1, H - h1, far);
      const h2 = Math.round(44 + 3 * Math.sin((x + index * 13) / 6 + 1)); px(x, h2, 1, H - h2, near);
      if (x % 7 === (index % 7)) px(x, h2 - 1, 1, 1, '#27232a');
    }
    let seed = index * 97 + 13; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let i = 0; i < 26; i++) { const x = Math.floor(rnd() * W), y = Math.floor(rnd() * 32); px(x, y, 1, 1, '#fffdf8'); if (rnd() > .6) { px(x - 1, y, 1, 1, '#fffdf8'); px(x + 1, y, 1, 1, '#fffdf8'); px(x, y - 1, 1, 1, '#fffdf8'); px(x, y + 1, 1, 1, '#fffdf8'); } }
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges">${out}</svg>`)}")`;
  }

  // Each month is a calendar page: a pixel scene with a giant month name, and your most common mood.
  const MONTHS = [
    { main: 'snowflake', extra: ['cat', 'snowflake', 'tea'], bg: '#96a8fe', word: 'snowy' },
    { main: 'heart', extra: ['heart', 'book', 'note'], bg: '#f7b8a4', word: 'soft' },
    { main: 'kite', extra: ['cloud', 'sun', 'plant'], bg: '#d9f855', word: 'windy' },
    { main: 'flower', extra: ['rain', 'seedling', 'flower'], bg: '#fcdcc5', word: 'blooming' },
    { main: 'sun', extra: ['flower', 'plantBloom', 'sparkle'], bg: '#d9f855', word: 'sunny' },
    { main: 'melon', extra: ['sun', 'icecream', 'wave'], bg: '#f7b8a4', word: 'juicy' },
    { main: 'wave', extra: ['sun', 'melon', 'sparkle'], bg: '#96a8fe', word: 'salty' },
    { main: 'icecream', extra: ['sun', 'cat', 'headphones'], bg: '#fcdcc5', word: 'sweet' },
    { main: 'pen', extra: ['book', 'coffee', 'headphones'], bg: '#d9f855', word: 'fresh-start' },
    { main: 'leaf', extra: ['leaf', 'tea', 'moon'], bg: '#ef6a3f', word: 'crunchy' },
    { main: 'tea', extra: ['cat', 'book', 'leaf'], bg: '#fcdcc5', word: 'cozy' },
    { main: 'sparkle', extra: ['moon', 'snowflake', 'tea'], bg: '#96a8fe', word: 'glowing' }
  ];
  const TITLE_FILL = ['#d9f855', '#ef6a3f', '#96a8fe', '#ef6a3f', '#ef6a3f', '#d9f855', '#d9f855', '#96a8fe', '#ef6a3f', '#fcdcc5', '#ef6a3f', '#d9f855'];
  const MOOD_WORDS = { calm: 'calm', happy: 'happy', hopeful: 'hopeful', sad: 'heavy', worried: 'worried', overwhelmed: 'full', tired: 'tired', lively: 'lively' };
  function decorateMonth(page, days) {
    const card = page && page.querySelector('[data-month]');
    if (!card) return;
    const month = card.dataset.month; const index = Number(month.slice(5, 7)) - 1; const theme = MONTHS[index];
    const name = new Date(Number(month.slice(0, 4)), index, 1).toLocaleString('en', { month: 'long' });
    card.classList.add('month-card');
    card.style.setProperty('--month-bg', theme.bg);
    card.style.setProperty('--month-title', TITLE_FILL[index]);
    card.style.setProperty('--month-land', landscape(theme.bg, index));
    const tally = {};
    Object.entries(days || {}).forEach(([date, day]) => { if (date.startsWith(month)) { const m = moodFor(day); if (m) tally[m] = (tally[m] || 0) + 1; } });
    const top = Object.entries(tally).sort((a, b) => b[1] - a[1])[0];

    const scene = document.createElement('div'); scene.className = 'month-scene'; scene.setAttribute('aria-hidden', 'true');
    scene.append(make(theme.main, 'scene-main'));
    theme.extra.forEach((key, i) => scene.append(make(key, `scene-extra scene-extra-${i + 1}`)));
    const title = document.createElement('span'); title.className = 'scene-title'; title.textContent = name;
    const year = document.createElement('span'); year.className = 'scene-year'; year.textContent = month.slice(0, 4);
    const tag = document.createElement('span'); tag.className = 'scene-tag';
    tag.textContent = top ? `${theme.word} + mostly ${MOOD_WORDS[top[0]]}` : `a ${theme.word} month`;
    scene.append(title, year, tag);
    if (top) scene.append(make(MOODS[top[0]].sticker, 'scene-mood'));
    card.prepend(scene);
    card.querySelector('.month-title')?.classList.add('visually-hidden');

    // Month name sits right on top of the grid; the month buttons move under it.
    const head = card.querySelector('.calendar-head'); const grid = card.querySelector('.calendar-grid');
    if (head && grid) grid.after(head);
    const cells = [...card.querySelectorAll('.calendar-day.is-other-month')];
    const notes = cells[cells.length - 1];
    if (notes) notes.classList.add('notes-cell');
  }

  window.PixelStickers = { place, svg, navIcons, decorateMonth, list: Object.keys(S) };
})();
