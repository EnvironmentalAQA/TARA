(function () {
  'use strict';

  /* ================= data ================= */
  const LEGACY = window.LEGACY || [];
  const MOCKS = window.MOCKS || [];
  const PAPERS = Object.fromEntries(LEGACY.map(p => [p.id, p]));
  const LETTERS = 'ABCDEFGH';
  const CT_TYPES = ['Main conclusion', 'Drawing a conclusion', 'Identifying an assumption', 'Assessing the impact of additional evidence', 'Detecting reasoning errors', 'Matching arguments', 'Applying principles'];
  const PS_TYPES = ['Relevant selection', 'Finding procedures', 'Identifying similarity'];
  const LEG_TYPE = {
    'Main conclusion': 'Main conclusion', 'Drawing conclusions': 'Drawing a conclusion', 'Identifying assumptions': 'Identifying an assumption',
    'Additional evidence': 'Assessing the impact of additional evidence', 'Reasoning errors': 'Detecting reasoning errors',
    'Matching arguments': 'Matching arguments', 'Applying principles': 'Applying principles', 'Problem solving': 'Problem solving'
  };
  const SPEC_URL = 'https://uat-wp.s3.eu-west-2.amazonaws.com/wp-content/uploads/2026/06/08142350/TARA_Content_Specification.pdf';
  const GUIDE_URL = 'https://uat-wp.s3.eu-west-2.amazonaws.com/wp-content/uploads/2026/06/08142344/TARA_Question_Guide.pdf';
  const ARCHIVE_URL = 'https://esat-tmua.ac.uk/tara-preparation-materials/';
  const PEARSON_URL = 'https://www.pearsonvue.com/us/en/uatuk.html';
  const TARA_PACE = 40 / 22; // minutes per question in the TARA

  /* ================= utilities ================= */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* storage unavailable */ } }
  };
  // subject icon, shared with the Stanley Studying Section hub
  const BRAND_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9.2 18h5.6M10.2 21h3.6"/><path d="M12 2.8a6.2 6.2 0 0 0-3.7 11.2c.6.5.9 1.1.9 1.9v.1h5.6v-.1c0-.8.3-1.4.9-1.9A6.2 6.2 0 0 0 12 2.8z"/><path d="M12 15.9v-4.4l-1.8-1.8M12 11.5l1.8-1.8"/></svg>';
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat(Infinity)) { if (c == null || c === false) continue; el.append(c.nodeType ? c : document.createTextNode(String(c))); }
    return el;
  }
  const NS = 'http://www.w3.org/2000/svg';
  function s(tag, attrs, ...kids) {
    const el = document.createElementNS(NS, tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, v);
    for (const c of kids.flat()) { if (c == null) continue; el.append(c.nodeType ? c : document.createTextNode(String(c))); }
    return el;
  }
  const uid = () => Math.random().toString(36).slice(2, 10);
  const fmt = sec => { sec = Math.max(0, Math.round(sec)); const m = Math.floor(sec / 60), x = sec % 60; return (m >= 60 ? Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') : String(m)) + ':' + String(x).padStart(2, '0'); };
  const words = t => (t.trim().match(/\S+/g) || []).length;
  const taraMins = n => Math.max(1, Math.round(n * TARA_PACE));
  const inFrame = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();

  /* ================= visuals ================= */
  function norm(c) {
    const mx = Math.min(...c.map(p => p[0])), my = Math.min(...c.map(p => p[1]));
    return c.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  }
  const rot90 = c => norm(c.map(([x, y]) => [-y, x]));
  const flipX = c => norm(c.map(([x, y]) => [-x, y]));
  const flipY = c => norm(c.map(([x, y]) => [x, -y]));
  const rotN = (c, k) => { let r = norm(c); for (let i = 0; i < k; i++) r = rot90(r); return r; };
  function rng(seed) { let a = (seed >>> 0) || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(arr, r) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  const genCache = new Map();
  function genOptions(q) {
    if (genCache.has(q)) return genCache.get(q);
    const g = q.gen, r = rng(g.seed || 1), ai = LETTERS.indexOf(q.a);
    let correct, others;
    if (g.kind === 'rot') {
      const base = norm(g.cells);
      if (g.mode === 'is') { correct = rotN(base, 1 + Math.floor(r() * 3)); others = shuffle([0, 1, 2, 3].map(k => rotN(flipX(base), k)), r); }
      else { correct = rotN(flipX(base), Math.floor(r() * 4)); others = shuffle([0, 1, 2, 3].map(k => rotN(base, k)), r); }
      correct = { grid: correct, filled: true }; others = others.map(x => ({ grid: x, filled: true }));
    } else if (g.kind === 'mirror') {
      const base = norm(g.cells);
      correct = { grid: flipX(base), filled: true };
      others = shuffle([base, rotN(base, 2), flipY(base), rotN(base, 1)], r).map(x => ({ grid: x, filled: true }));
    } else {
      const v = g.v, swaps = [];
      for (let i = 0; i < v.length - 1; i++) if (v[i] !== v[i + 1]) swaps.push(i);
      correct = { bar: { l: g.l, v: v, max: g.max, step: g.step } };
      others = shuffle(swaps, r).slice(0, 4).map(i => { const w = v.slice(); [w[i], w[i + 1]] = [w[i + 1], w[i]]; return { bar: { l: g.l, v: w, max: g.max, step: g.step } }; });
    }
    const out = []; let k = 0;
    for (let i = 0; i < 5; i++) out.push(i === ai ? correct : others[k++]);
    genCache.set(q, out);
    return out;
  }

  function barChart(d, small) {
    const W = small ? 230 : 420, H = small ? 150 : 240, pl = small ? 30 : 46, pr = 8, pt = 10, pb = 24;
    const iw = W - pl - pr, ih = H - pt - pb, n = d.v.length;
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': 'Bar chart: ' + d.l.map((l, i) => l + ' ' + d.v[i]).join(', ') });
    for (let t = 0; t <= d.max; t += d.step) {
      const y = pt + ih - t / d.max * ih;
      svg.append(s('line', { x1: pl, x2: W - pr, y1: y, y2: y, class: 'gl' }), s('text', { x: pl - 5, y: y + 4, 'text-anchor': 'end' }, t));
    }
    const bw = iw / n * 0.62;
    d.v.forEach((v, i) => {
      const cx = pl + iw / n * (i + 0.5), bh = v / d.max * ih;
      svg.append(s('rect', { x: cx - bw / 2, y: pt + ih - bh, width: bw, height: bh, class: 'barr' }), s('text', { x: cx, y: H - 7, 'text-anchor': 'middle' }, d.l[i]));
    });
    svg.append(s('line', { x1: pl, x2: pl, y1: pt, y2: pt + ih, class: 'ax' }), s('line', { x1: pl, x2: W - pr, y1: pt + ih, y2: pt + ih, class: 'ax' }));
    if (d.y && !small) svg.append(s('text', { x: 12, y: pt + ih / 2, transform: `rotate(-90 12 ${pt + ih / 2})`, 'text-anchor': 'middle' }, d.y));
    return svg;
  }
  function lineChart(d) {
    const W = 420, H = 240, pl = 46, pr = 14, pt = 10, pb = 24, iw = W - pl - pr, ih = H - pt - pb, n = d.v.length;
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': 'Line graph: ' + d.l.map((l, i) => l + ' ' + d.v[i]).join(', ') });
    for (let t = 0; t <= d.max; t += d.step) {
      const y = pt + ih - t / d.max * ih;
      svg.append(s('line', { x1: pl, x2: W - pr, y1: y, y2: y, class: 'gl' }), s('text', { x: pl - 5, y: y + 4, 'text-anchor': 'end' }, t));
    }
    const xs = i => pl + (n === 1 ? iw / 2 : iw * i / (n - 1)), ys = v => pt + ih - v / d.max * ih;
    svg.append(s('polyline', { points: d.v.map((v, i) => xs(i) + ',' + ys(v)).join(' '), class: 'ln' }));
    d.v.forEach((v, i) => svg.append(s('circle', { cx: xs(i), cy: ys(v), r: 3.5, class: 'pt' }), s('text', { x: xs(i), y: H - 7, 'text-anchor': 'middle' }, d.l[i])));
    svg.append(s('line', { x1: pl, x2: pl, y1: pt, y2: pt + ih, class: 'ax' }), s('line', { x1: pl, x2: W - pr, y1: pt + ih, y2: pt + ih, class: 'ax' }));
    if (d.y) svg.append(s('text', { x: 12, y: pt + ih / 2, transform: `rotate(-90 12 ${pt + ih / 2})`, 'text-anchor': 'middle' }, d.y));
    return svg;
  }
  function pieChart(d, small) {
    const R = small ? 56 : 82, padX = d.l ? (small ? 52 : 72) : 8, padY = d.l ? 22 : 8;
    const W = 2 * (R + padX), H = 2 * (R + padY), cx = W / 2, cy = H / 2;
    const total = d.v.reduce((a, b) => a + b, 0);
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': 'Pie chart' + (d.l ? ': ' + d.l.join(', ') : ''), style: `max-width:${small ? 230 : 360}px` });
    let a0 = -Math.PI / 2;
    d.v.forEach((v, i) => {
      const a1 = a0 + v / total * 2 * Math.PI, large = a1 - a0 > Math.PI ? 1 : 0;
      const p0 = [cx + R * Math.cos(a0), cy + R * Math.sin(a0)], p1 = [cx + R * Math.cos(a1), cy + R * Math.sin(a1)];
      svg.append(s('path', { d: `M${cx},${cy} L${p0[0]},${p0[1]} A${R},${R} 0 ${large} 1 ${p1[0]},${p1[1]} Z`, class: 'slice', fill: `var(--c${(i % 5) + 1})` }));
      const am = (a0 + a1) / 2;
      if (d.pct) svg.append(s('text', { x: cx + R * .62 * Math.cos(am), y: cy + R * .62 * Math.sin(am) + 4, 'text-anchor': 'middle', class: 'plabel', style: 'fill:var(--surface)' }, v + '%'));
      if (d.l) {
        const lx = cx + (R + 8) * Math.cos(am), ly = cy + (R + 8) * Math.sin(am) + 4;
        svg.append(s('text', { x: lx, y: ly, 'text-anchor': Math.cos(am) > 0.15 ? 'start' : Math.cos(am) < -0.15 ? 'end' : 'middle', class: 'plabel' }, d.l[i]));
      }
      a0 = a1;
    });
    return svg;
  }
  function shapeSvg(cells, filled) {
    const c = norm(cells), S = 22, box = 4 * S, w = Math.max(...c.map(p => p[0])) + 1, hgt = Math.max(...c.map(p => p[1])) + 1;
    const ox = (box - w * S) / 2 + 4, oy = (box - hgt * S) / 2 + 4;
    const svg = s('svg', { viewBox: `0 0 ${box + 8} ${box + 8}`, class: 'shape', role: 'img', 'aria-label': 'Shape made of ' + c.length + ' squares' });
    c.forEach(([x, y]) => svg.append(s('rect', { x: ox + x * S, y: oy + y * S, width: S, height: S, class: filled ? 'cell' : 'ncell' })));
    if (filled) c.forEach(([x, y]) => svg.append(s('rect', { x: ox + x * S + .5, y: oy + y * S + .5, width: S - 1, height: S - 1, fill: 'none', stroke: 'var(--surface)', 'stroke-width': 1 })));
    return svg;
  }
  function table(t) {
    return h('div', { class: 'tbl' }, h('table', null,
      h('thead', null, h('tr', null, t.h.map(x => h('th', { scope: 'col' }, x)))),
      h('tbody', null, t.r.map(row => h('tr', null, row.map((x, i) => i === 0 ? h('th', { scope: 'row' }, x) : h('td', null, x)))))));
  }
  function block(b, small) {
    if (typeof b === 'string') return h('p', null, b);
    if (b.table) return table(b.table);
    if (b.bar) return barChart(b.bar, small);
    if (b.line) return lineChart(b.line);
    if (b.pie) return pieChart(b.pie, small);
    if (b.grid) return shapeSvg(b.grid, b.filled);
    return h('p', null, '');
  }

  /* ================= items ================= */
  function itemQ(it) {
    if (it.paper) return PAPERS[it.paper].q[it.n - 1];
    return MOCKS.find(m => m.id === it.src)[it.mod][it.i];
  }
  function itemSection(it) { if (it.paper) return itemQ(it).c === 'CT' ? 'CT' : 'PS'; return it.mod === 'ct' ? 'CT' : 'PS'; }
  function itemType(it) { const q = itemQ(it); return it.paper ? (LEG_TYPE[q.s] || 'Problem solving') : q.t; }
  function itemLabel(it) { if (it.paper) { const p = PAPERS[it.paper]; return `${p.exam} ${p.year} Q${it.n}`; } return null; }
  function itemOptions(it) {
    const q = itemQ(it);
    if (it.paper) return q.t === 'free' ? [] : LETTERS.slice(0, q.o).split('');
    return ['A', 'B', 'C', 'D', 'E'];
  }
  function itemAnswerText(it) { const q = itemQ(it); if (it.paper && q.t === 'free') return q.key; if (it.paper && q.t === 'multi') return q.a.split('').join(' and '); return q.a; }
  function freeOk(q, a) {
    const clean = a.replace(/(\d),(\d{3})\b/g, '$1$2');
    const nums = (clean.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
    if (!nums.length) return false;
    if (q.seq) return nums.length === q.seq.length && q.seq.every((v, i) => nums[i] === v);
    if (q.range) return nums[0] >= q.range[0] && nums[0] <= q.range[1];
    return q.vals.some(v => Math.abs(v - nums[0]) < 1e-9);
  }
  function mark(it, a) {
    if (a == null || a === '') return null;
    const q = itemQ(it);
    if (it.paper && q.t === 'free') return freeOk(q, a);
    if (it.paper && q.t === 'multi') return a.split('').sort().join('') === q.a;
    return a === q.a;
  }
  const isTaraFormat = q => q.o === 5 && !q.t;

  /* ================= sessions ================= */
  function mcqModule(name, items, mins) { return { name, kind: 'mcq', mins, items, ans: {}, flags: {}, seen: {}, struck: {}, q: 0, view: 'q', done: false }; }
  function writingModule(prompts) { return { name: 'Writing Task', kind: 'writing', mins: 40, prompts, choice: null, text: '', done: false }; }
  function mockSession(id, which) {
    const m = MOCKS.find(x => x.id === id);
    const mods = [];
    if (which === 'full' || which === 'ct') mods.push(mcqModule('Critical Thinking', m.ct.map((q, i) => ({ src: id, mod: 'ct', i })), 40));
    if (which === 'full' || which === 'ps') mods.push(mcqModule('Problem Solving', m.ps.map((q, i) => ({ src: id, mod: 'ps', i })), 40));
    if (which === 'full' || which === 'wt') mods.push(writingModule(m.writing));
    const sub = { full: 'Full test', ct: 'Critical Thinking', ps: 'Problem Solving', wt: 'Writing Task' }[which];
    return { id: uid(), title: `TARA ${m.title}`, sub, kind: 'native', modules: mods, cur: 0, phase: 'intro', timed: true, created: Date.now() };
  }
  function paperSession(pid, which) {
    const p = PAPERS[pid];
    let qs = p.q, name = 'Section 1', mins = p.mins, sub = `Full Section 1 · ${p.q.length} questions · ${p.mins} minutes`;
    if (which !== 'full') {
      qs = p.q.filter(q => q.c === which && isTaraFormat(q));
      name = which === 'CT' ? 'Critical Thinking' : 'Problem Solving';
      mins = taraMins(qs.length);
      sub = `${name} questions at TARA pace`;
    }
    return { id: uid(), title: `${p.exam} ${p.year}`, sub, kind: 'pdf', modules: [mcqModule(name, qs.map(q => ({ paper: pid, n: q.n })), mins)], cur: 0, phase: 'intro', timed: true, created: Date.now() };
  }
  function builtSession(cfg) {
    let pool = [];
    LEGACY.forEach(p => {
      const okSrc = (p.exam === 'TSA' && cfg.tsa) || (p.exam === 'BMAT' && p.year >= 2020 && cfg.bmatNew) || (p.exam === 'BMAT' && p.year < 2020 && cfg.bmatOld);
      if (!okSrc || p.year < cfg.from || p.year > cfg.to) return;
      p.q.forEach(q => {
        if (!isTaraFormat(q) || q.c !== cfg.section) return;
        if (cfg.section === 'CT' && cfg.types.length && !cfg.types.includes(LEG_TYPE[q.s])) return;
        pool.push({ paper: p.id, n: q.n });
      });
    });
    pool = shuffle(pool, rng(Date.now() % 2147483647)).slice(0, cfg.count);
    const name = cfg.section === 'CT' ? 'Critical Thinking' : 'Problem Solving';
    return { id: uid(), title: `Custom ${name} module`, sub: `${pool.length} official questions`, kind: 'pdf', modules: [mcqModule(name, pool, taraMins(pool.length))], cur: 0, phase: 'intro', timed: true, created: Date.now() };
  }
  function poolSize(cfg) {
    let n = 0;
    LEGACY.forEach(p => {
      const okSrc = (p.exam === 'TSA' && cfg.tsa) || (p.exam === 'BMAT' && p.year >= 2020 && cfg.bmatNew) || (p.exam === 'BMAT' && p.year < 2020 && cfg.bmatOld);
      if (!okSrc || p.year < cfg.from || p.year > cfg.to) return;
      p.q.forEach(q => { if (isTaraFormat(q) && q.c === cfg.section && (cfg.section !== 'CT' || !cfg.types.length || cfg.types.includes(LEG_TYPE[q.s]))) n++; });
    });
    return n;
  }

  let S = null; // active session
  const save = () => { if (S && S.phase !== 'results') store.set('tara.session', S); };
  const curMod = () => S.modules[S.cur];

  function modScore(mod) {
    let raw = 0;
    mod.items.forEach((it, i) => { if (mark(it, mod.ans[i])) raw++; });
    return { raw, total: mod.items.length };
  }
  function finishSession() {
    S.phase = 'results'; S.finished = Date.now();
    const attempts = store.get('tara.attempts', []);
    attempts.unshift(S);
    store.set('tara.attempts', attempts.slice(0, 40));
    store.del('tara.session');
  }

  /* ================= site views ================= */
  const app = document.getElementById('app');
  const ROUTES = ['home', 'guides', 'mocks', 'tsa', 'bmat', 'builder', 'history'];
  function route() { const r = (location.hash || '#home').slice(1); return ROUTES.includes(r) ? r : 'home'; }
  function navLink(id, label) { return h('a', { href: '#' + id, 'aria-current': route() === id ? 'page' : null }, label); }

  function header() {
    return h('header', { class: 'site-head' }, h('div', { class: 'wrap' },
      h('a', { class: 'brand', href: '#home' }, Object.assign(h('span', { class: 'brand-mark', 'aria-hidden': 'true' }), { innerHTML: BRAND_ICON }), 'TARA Practice Room'),
      h('nav', { class: 'nav', 'aria-label': 'Sections' }, navLink('home', 'Overview'), navLink('guides', 'Question guides'), navLink('mocks', 'TARA papers'), navLink('tsa', 'TSA archive'), navLink('bmat', 'BMAT archive'), navLink('builder', 'Build a module'), navLink('history', 'My results'))));
  }

  function renderSite() {
    document.body.classList.remove('in-test');
    const r = route();
    const main = h('main', { class: 'wrap' });
    const rb = resumeBanner(); if (rb) main.append(rb);
    ({ home: viewHome, guides: viewGuides, mocks: viewMocks, tsa: viewArchive('TSA'), bmat: viewArchive('BMAT'), builder: viewBuilder, history: viewHistory })[r](main);
    app.replaceChildren(header(), main);
  }

  function resumeBanner() {
    const saved = store.get('tara.session', null);
    if (!saved || saved.phase === 'results') return null;
    const m = saved.modules[saved.cur];
    return h('div', { class: 'resume' },
      h('div', null, h('b', null, 'Unfinished test: '), `${saved.title} (${saved.sub}), ${m.name} module`),
      h('div', { class: 'row' },
        h('button', { class: 'btn omr small', onclick: () => { S = saved; if (S.pausedLeft != null) { const mm = curMod(); mm.endsAt = Date.now() + S.pausedLeft * 1000; S.pausedLeft = null; } openPlayer(); } }, 'Resume'),
        h('button', { class: 'btn small', onclick: () => { store.del('tara.session'); renderSite(); } }, 'Discard')));
  }

  function bankCounts() {
    const c = {};
    LEGACY.forEach(p => p.q.forEach(q => { if (isTaraFormat(q)) { const t = LEG_TYPE[q.s]; c[t] = (c[t] || 0) + 1; } }));
    MOCKS.forEach(m => [...m.ct, ...m.ps].forEach(q => { c[q.t] = (c[q.t] || 0) + 1; }));
    return c;
  }

  function viewHome(main) {
    const totalQ = LEGACY.reduce((a, p) => a + p.q.length, 0);
    const mockQ = MOCKS.reduce((a, m) => a + m.ct.length + m.ps.length, 0);
    const counts = bankCounts();
    const psOfficial = counts['Problem solving'] || 0;
    main.append(
      h('section', { class: 'cover' },
        h('div', { class: 'cover-text' },
          h('span', { class: 'eyebrow' }, 'Test of Academic Reasoning for Admissions'),
          h('h1', null, 'Practise the TARA the way you will sit it'),
          h('p', { class: 'lede' }, `Timed modules, five-option questions, flag for review, a navigator and a review screen, then instant marking. ${MOCKS.length} original TARA-format papers sit alongside every official TSA and BMAT Section 1 paper (${totalQ} questions), each one tagged with the TARA question type it practises.`),
          h('div', { class: 'row' },
            h('button', { class: 'btn primary', onclick: () => startSession(mockSession(MOCKS[0].id, 'full')) }, `Sit ${MOCKS[0].title}`),
            h('a', { class: 'btn', href: '#builder' }, 'Build a TARA module from official questions'))),
        h('div', { class: 'spec-card' },
          h('span', { class: 'eyebrow' }, 'TARA format, October 2026 and January 2027'),
          h('table', null,
            h('thead', null, h('tr', null, h('th', null, 'Module'), h('th', null, 'Format'), h('th', null, 'Time'))),
            h('tbody', null,
              h('tr', null, h('td', null, 'Critical Thinking'), h('td', null, '22 multiple-choice questions'), h('td', { class: 'tnum' }, '40 min')),
              h('tr', null, h('td', null, 'Problem Solving'), h('td', null, '22 multiple-choice questions'), h('td', { class: 'tnum' }, '40 min')),
              h('tr', null, h('td', null, 'Writing Task'), h('td', null, 'One task from a choice of three, up to 750 words'), h('td', { class: 'tnum' }, '40 min')))),
          h('p', { class: 'spec-foot' }, 'Five options per question and one correct answer. No marks deducted for wrong answers. Each module is timed separately and unused time is not carried over. No calculator or dictionary. Critical Thinking and Problem Solving are each reported on a 1.0 to 9.0 scale; the Writing Task is not marked but is sent to your universities.'),
          h('p', { class: 'spec-foot' }, 'Source: ', h('a', { href: SPEC_URL, target: '_blank', rel: 'noopener' }, 'UAT-UK TARA Content Specification'), ' and ', h('a', { href: GUIDE_URL, target: '_blank', rel: 'noopener' }, 'Question Guide'), '.'))),
      h('section', null,
        h('div', { class: 'section-head' }, h('h2', null, 'Every question is tagged with its TARA type'), h('span', { class: 'note' }, 'Counts across the whole bank (official five-option questions plus original papers)')),
        h('div', { class: 'types' },
          h('div', null, h('h3', null, 'Critical Thinking: seven types'), h('ul', null, CT_TYPES.map(t => h('li', null, h('span', null, t), h('span', { class: 'tnum muted' }, counts[t] || 0))))),
          h('div', null, h('h3', null, 'Problem Solving: three types'), h('ul', null,
            PS_TYPES.map(t => h('li', null, h('span', null, t), h('span', { class: 'tnum muted' }, counts[t] || 0))),
            h('li', null, h('span', null, 'Official TSA and BMAT problem-solving questions'), h('span', { class: 'tnum muted' }, psOfficial)))))),
      h('section', null,
        h('h2', null, 'Three sources of practice'),
        h('div', { class: 'grid3' },
          h('div', { class: 'card' }, h('span', { class: 'eyebrow' }, 'Original'), h('h3', null, `${MOCKS.length} TARA practice papers`), h('p', { class: 'meta' }, `${mockQ} new questions written to the 2026–27 specification: 22 Critical Thinking and 22 Problem Solving per paper, plus three Writing Task prompts. Every answer comes with a worked explanation.`), h('div', { class: 'actions' }, h('a', { class: 'btn small primary', href: '#mocks' }, 'Open TARA papers'))),
          h('div', { class: 'card' }, h('span', { class: 'eyebrow' }, 'Official'), h('h3', null, 'TSA Section 1, 2008–2023'), h('p', { class: 'meta' }, `${LEGACY.filter(p => p.exam === 'TSA').length} papers of 50 questions. UAT-UK says TARA Critical Thinking and Problem Solving share a common history with the TSA. The TSA pace of 1.8 minutes per question matches the TARA.`), h('div', { class: 'actions' }, h('a', { class: 'btn small primary', href: '#tsa' }, 'Open TSA archive'))),
          h('div', { class: 'card' }, h('span', { class: 'eyebrow' }, 'Official'), h('h3', null, 'BMAT Section 1, 2003–2023'), h('p', { class: 'meta' }, `${LEGACY.filter(p => p.exam === 'BMAT').length} papers. From 2020 the section was Critical Thinking and Problem Solving only, so 2020–2023 are the closest match. Earlier papers include data analysis and some non-multiple-choice formats.`), h('div', { class: 'actions' }, h('a', { class: 'btn small primary', href: '#bmat' }, 'Open BMAT archive'))))),
      h('section', null,
        h('h2', null, 'How the older tests line up with the TARA'),
        h('div', { class: 'table-wrap' }, h('table', { class: 'list' },
          h('thead', null, h('tr', null, h('th', null, 'Test'), h('th', null, 'Questions'), h('th', null, 'Time'), h('th', null, 'Minutes per question'), h('th', null, 'Use for the TARA'))),
          h('tbody', null,
            h('tr', null, h('td', null, h('b', null, 'TARA module')), h('td', { class: 'tnum' }, '22'), h('td', { class: 'tnum' }, '40 min'), h('td', { class: 'tnum' }, '1.82'), h('td', { class: 'wrapcell' }, 'The target.')),
            h('tr', null, h('td', null, 'TSA Section 1'), h('td', { class: 'tnum' }, '50'), h('td', { class: 'tnum' }, '90 min'), h('td', { class: 'tnum' }, '1.80'), h('td', { class: 'wrapcell' }, 'Same question styles and pace, Critical Thinking and Problem Solving mixed (about 25 of each). Split each paper into TARA-style CT and PS sets.')),
            h('tr', null, h('td', null, 'BMAT Section 1, 2020–2023'), h('td', { class: 'tnum' }, '32'), h('td', { class: 'tnum' }, '60 min'), h('td', { class: 'tnum' }, '1.88'), h('td', { class: 'wrapcell' }, '16 Critical Thinking and 16 Problem Solving questions, all with five options.')),
            h('tr', null, h('td', null, 'BMAT Section 1, 2003–2019'), h('td', { class: 'tnum' }, '35 (40 in 2003)'), h('td', { class: 'tnum' }, '60 min'), h('td', { class: 'tnum' }, '1.71'), h('td', { class: 'wrapcell' }, 'Problem solving, understanding argument, and data analysis. Questions with other than five options, or with written answers, are left out of TARA sets.'))))),
        h('p', { class: 'note' }, 'UAT-UK publishes TARA specimen and practice tests only inside the Pearson VUE test player, so they cannot be reproduced here. Sit them there too: ', h('a', { href: PEARSON_URL, target: '_blank', rel: 'noopener' }, 'Pearson VUE UAT-UK page'), '. The TSA and BMAT papers in this site open from the official ', h('a', { href: ARCHIVE_URL, target: '_blank', rel: 'noopener' }, 'UAT-UK archive'), '.'))
    );
  }

  function bestFor(match) {
    const at = store.get('tara.attempts', []).filter(match);
    if (!at.length) return null;
    return at[0];
  }
  function attemptSummary(a) {
    return a.modules.filter(m => m.kind === 'mcq').map(m => { const sc = modScore(m); return `${m.name} ${sc.raw}/${sc.total}`; }).join(' · ') || 'Writing Task';
  }

  // A step-through diagram: elements with data-s="n" appear from step n; captions change with each step.
  function guideDiagram(d) {
    const n = d.caps.length;
    const fig = h('figure', { class: 'dk-anim' }, h('figcaption', { class: 'dk-at' }, h('b', null, 'Diagram: '), d.title));
    const pic = h('div', { class: 'dk-svg' }); pic.innerHTML = d.svg; fig.append(pic);
    const cap = h('p', { class: 'dk-cap', 'aria-live': 'polite' });
    const cnt = h('span', { class: 'dk-n' });
    let i = 1;
    const show = k => {
      i = Math.max(1, Math.min(n, k));
      pic.querySelectorAll('[data-s]').forEach(el => el.classList.toggle('dk-hide', i < +el.getAttribute('data-s')));
      cap.innerHTML = d.caps[i - 1]; cnt.textContent = 'Step ' + i + ' of ' + n;
    };
    fig.append(cap, h('div', { class: 'dk-ctl' },
      h('button', { type: 'button', class: 'btn small', onclick: () => show(i - 1) }, '← Back'),
      h('button', { type: 'button', class: 'btn small', onclick: () => show(i + 1) }, 'Next →'),
      h('button', { type: 'button', class: 'btn small', onclick: () => show(n) }, 'Show all'), cnt));
    show(1);
    return fig;
  }

  function viewGuides(main) {
    const G = window.GUIDES || [];
    const list = (t, xs) => h('div', null, h('h3', null, t), h('ul', null, xs.map(x => h('li', null, x))));
    main.append(
      h('section', null,
        h('span', { class: 'eyebrow' }, 'How to answer'),
        h('h1', null, 'Question guides'),
        h('p', { class: 'lede' }, 'Every TARA question type: what it asks, how to recognise it, a method that works under time pressure, the wrong-answer patterns the options are built from, and a worked example.'),
        h('nav', { class: 'guide-toc' }, G.map(g => h('a', { href: '#guides', onclick: e => { e.preventDefault(); document.getElementById('g-' + g.id).scrollIntoView({ behavior: 'smooth' }); } }, g.title)))),
      ...['Critical Thinking', 'Problem Solving', 'Writing Task'].map(mod => h('section', null,
        h('h2', null, mod),
        h('div', { class: 'guides' }, G.filter(g => g.module === mod).map(g => h('article', { class: 'card guide', id: 'g-' + g.id },
          h('h3', { class: 'guide-title' }, g.title),
          h('p', null, g.what),
          list('How to spot it', g.spot), list('Method', g.method), list('Wrong-answer patterns', g.traps),
          g.deep ? list('In depth', g.deep) : null,
          (window.GUIDE_DIAGRAMS || {})[g.id] ? guideDiagram(window.GUIDE_DIAGRAMS[g.id]) : null,
          h('details', { class: 'guide-ex' }, h('summary', null, 'Worked example'), h('p', null, g.example.q), h('p', null, h('b', null, 'Answer: '), g.example.a)),
          ...(g.practice || []).map((x, i) => h('details', { class: 'guide-ex' }, h('summary', null, 'More practice ' + (i + 1)), h('p', null, x.q), h('p', null, h('b', null, 'Answer: '), x.a)))))))));
  }

  function viewMocks(main) {
    main.append(
      h('section', null,
        h('span', { class: 'eyebrow' }, 'Original papers'),
        h('h1', null, 'TARA practice papers'),
        h('p', { class: 'lede' }, 'Each paper follows the specification exactly: 22 Critical Thinking questions covering all seven question types, 22 Problem Solving questions covering relevant selection, finding procedures and identifying similarity, and three Writing Task prompts. Sit the full two-hour test or one module at a time.')),
      h('section', null, h('div', { class: 'grid3' }, MOCKS.map(m => {
        const last = bestFor(a => a.title === `TARA ${m.title}`);
        const ctTypes = new Set(m.ct.map(q => q.t)).size;
        return h('div', { class: 'card' },
          h('h2', null, m.title),
          h('dl', { class: 'kv' },
            h('dt', null, 'Critical Thinking'), h('dd', null, `22 questions, ${ctTypes} types`),
            h('dt', null, 'Problem Solving'), h('dd', null, '22 questions, 3 types'),
            h('dt', null, 'Writing Task'), h('dd', null, '3 prompts, choose one'),
            h('dt', null, 'Last attempt'), h('dd', null, last ? attemptSummary(last) : 'Not attempted')),
          h('div', { class: 'actions' },
            h('button', { class: 'btn primary small', onclick: () => startSession(mockSession(m.id, 'full')) }, 'Full test, 120 min'),
            h('button', { class: 'btn small', onclick: () => startSession(mockSession(m.id, 'ct')) }, 'Critical Thinking'),
            h('button', { class: 'btn small', onclick: () => startSession(mockSession(m.id, 'ps')) }, 'Problem Solving'),
            h('button', { class: 'btn small', onclick: () => startSession(mockSession(m.id, 'wt')) }, 'Writing Task')));
      }))),
      h('section', null, h('div', { class: 'callout' }, 'In the full test the modules run in the official order and you cannot go back to a module once it has ended, as in the real TARA. Time left over in one module is not added to the next.'))
    );
  }

  function viewArchive(exam) {
    return function (main) {
      const papers = LEGACY.filter(p => p.exam === exam).sort((a, b) => b.year - a.year);
      const isTSA = exam === 'TSA';
      main.append(
        h('section', null,
          h('span', { class: 'eyebrow' }, 'Official past papers'),
          h('h1', null, isTSA ? 'TSA Section 1, 2008–2023' : 'BMAT Section 1, 2003–2023'),
          h('p', { class: 'lede' }, isTSA
            ? 'Sit a whole paper at its original timing (50 questions in 90 minutes), or sit just its Critical Thinking or Problem Solving questions as a TARA-style module, timed at the TARA pace of 40 minutes per 22 questions.'
            : 'BMAT Section 1 is the other forerunner of the TARA. Papers from 2020 to 2023 contain only Critical Thinking and Problem Solving questions with five options. Earlier papers can be sat in full; their TARA sets keep only five-option, single-answer questions.')),
        h('section', null,
          h('div', { class: 'callout' }, inFrame
            ? 'The question paper opens on the official UAT-UK site in a new tab, at the right page. Keep it beside this window and record your answers here, on the answer sheet. Answers are marked against the official answer key.'
            : 'The question paper is shown beside the answer sheet. If your browser cannot display it, switch to "Open in new tab" in the test. Answers are marked against the official answer key.'),
          h('div', { class: 'table-wrap' }, h('table', { class: 'list' },
            h('thead', null, h('tr', null, h('th', null, 'Year'), h('th', null, 'Questions'), h('th', null, 'Time'), h('th', null, 'TARA types'), h('th', null, 'Sit'), h('th', null, 'Documents'))),
            h('tbody', null, papers.map(p => {
              const ct = p.q.filter(q => q.c === 'CT' && isTaraFormat(q)).length, ps = p.q.filter(q => q.c === 'PS' && isTaraFormat(q)).length;
              const last = bestFor(a => a.title === `${p.exam} ${p.year}`);
              return h('tr', null,
                h('td', null, h('b', { class: 'tnum' }, p.year), last ? h('div', { class: 'note' }, attemptSummary(last)) : ''),
                h('td', { class: 'tnum' }, p.q.length),
                h('td', { class: 'tnum' }, p.mins + ' min'),
                h('td', null, h('span', { class: 'pill ct' }, ct + ' CT'), ' ', h('span', { class: 'pill ps' }, ps + ' PS')),
                h('td', null, h('div', { class: 'row' },
                  h('button', { class: 'btn small primary', onclick: () => startSession(paperSession(p.id, 'full')) }, 'Full paper'),
                  h('button', { class: 'btn small', onclick: () => startSession(paperSession(p.id, 'CT')) }, `CT set · ${taraMins(ct)} min`),
                  h('button', { class: 'btn small', onclick: () => startSession(paperSession(p.id, 'PS')) }, `PS set · ${taraMins(ps)} min`))),
                h('td', null, h('div', { class: 'row' },
                  h('a', { class: 'btn small ghost', href: p.pdf, target: '_blank', rel: 'noopener' }, 'Paper ↗'),
                  h('a', { class: 'btn small ghost', href: p.key, target: '_blank', rel: 'noopener' }, 'Key ↗'),
                  p.explained ? h('a', { class: 'btn small ghost', href: p.explained, target: '_blank', rel: 'noopener' }, 'Explained ↗') : '')));
            })))),
          h('p', { class: 'note' }, 'TARA types for official questions are assigned automatically from each question\'s wording (for example "Which one of the following is an underlying assumption...") and match the published splits: 25 and 25 in every TSA paper and 16 and 16 in BMAT 2020–2023. Papers © UCLES, published free by UAT-UK.'))
      );
    };
  }

  function viewBuilder(main) {
    const cfg = store.get('tara.builder', { section: 'CT', tsa: true, bmatNew: true, bmatOld: false, from: 2008, to: 2023, types: [], count: 22 });
    const out = h('div');
    function draw() {
      const n = poolSize(cfg);
      const count = Math.min(cfg.count, n);
      store.set('tara.builder', cfg);
      out.replaceChildren(h('div', { class: 'form' },
        h('div', { class: 'field' }, h('span', { class: 'label' }, 'Module'),
          h('div', { class: 'seg', role: 'group' }, [['CT', 'Critical Thinking'], ['PS', 'Problem Solving']].map(([k, l]) => h('button', { 'aria-pressed': String(cfg.section === k), onclick: () => { cfg.section = k; draw(); } }, l)))),
        h('div', { class: 'field' }, h('span', { class: 'label' }, 'Sources'),
          h('div', { class: 'checks' },
            [['tsa', 'TSA Section 1'], ['bmatNew', 'BMAT Section 1, 2020–2023'], ['bmatOld', 'BMAT Section 1, 2003–2019']].map(([k, l]) =>
              h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'src-' + k, checked: cfg[k], onchange: e => { cfg[k] = e.target.checked; draw(); } }), l)))),
        h('div', { class: 'field' }, h('span', { class: 'label' }, 'Years'),
          h('div', { class: 'row' },
            h('label', { for: 'yr-from', class: 'muted' }, 'From'), h('input', { type: 'number', id: 'yr-from', min: 2003, max: 2023, value: cfg.from, onchange: e => { cfg.from = +e.target.value || 2003; draw(); } }),
            h('label', { for: 'yr-to', class: 'muted' }, 'to'), h('input', { type: 'number', id: 'yr-to', min: 2003, max: 2023, value: cfg.to, onchange: e => { cfg.to = +e.target.value || 2023; draw(); } }))),
        cfg.section === 'CT' ? h('div', { class: 'field' }, h('span', { class: 'label' }, 'Question types (leave all unticked for a TARA-style mix)'),
          h('div', { class: 'checks' }, CT_TYPES.map((t, i) => h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'ty-' + i, checked: cfg.types.includes(t), onchange: e => { cfg.types = e.target.checked ? [...cfg.types, t] : cfg.types.filter(x => x !== t); draw(); } }), t)))) : '',
        h('div', { class: 'field' }, h('label', { for: 'qcount' }, 'Number of questions'),
          h('div', { class: 'row' }, h('input', { type: 'number', id: 'qcount', min: 1, max: 60, value: cfg.count, onchange: e => { cfg.count = Math.max(1, Math.min(60, +e.target.value || 22)); draw(); } }),
            h('span', { class: 'muted' }, `Time allowed: ${taraMins(count)} minutes at TARA pace. ${n} matching questions available.`))),
        h('div', { class: 'row' }, h('button', { class: 'btn primary', disabled: n === 0, onclick: () => startSession(builtSession(cfg)) }, n === 0 ? 'No questions match these settings' : `Start ${count}-question module`))));
    }
    draw();
    main.append(
      h('section', null,
        h('span', { class: 'eyebrow' }, 'Custom practice'),
        h('h1', null, 'Build a TARA module from official questions'),
        h('p', { class: 'lede' }, 'Draw a random set of five-option TSA and BMAT questions of one module type. The default, 22 questions in 40 minutes, is a full TARA module. Choose specific Critical Thinking types to drill a weakness.')),
      h('section', { class: 'card' }, out));
  }

  function viewHistory(main) {
    const at = store.get('tara.attempts', []);
    const body = h('section', null);
    let confirmClear = false;
    function draw() {
      body.replaceChildren(
        h('div', { class: 'section-head' }, h('h1', null, 'My results'),
          at.length ? (confirmClear
            ? h('div', { class: 'confirm' }, 'Delete all saved results from this browser?', h('button', { class: 'btn small', onclick: () => { store.set('tara.attempts', []); at.length = 0; confirmClear = false; draw(); } }, 'Delete all'), h('button', { class: 'btn small ghost', onclick: () => { confirmClear = false; draw(); } }, 'Keep'))
            : h('button', { class: 'btn small ghost', onclick: () => { confirmClear = true; draw(); } }, 'Clear results')) : ''),
        h('p', { class: 'note' }, 'Results are kept in this browser only.'),
        at.length ? h('div', { class: 'table-wrap' }, h('table', { class: 'list' },
          h('thead', null, h('tr', null, h('th', null, 'Date'), h('th', null, 'Test'), h('th', null, 'Score'), h('th', null, ''))),
          h('tbody', null, at.map(a => h('tr', null,
            h('td', { class: 'tnum' }, new Date(a.finished || a.created).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })),
            h('td', { class: 'wrapcell' }, h('b', null, a.title), h('div', { class: 'note' }, a.sub)),
            h('td', { class: 'tnum' }, attemptSummary(a)),
            h('td', null, h('button', { class: 'btn small', onclick: () => { S = a; openPlayer(); } }, 'Review')))))))
          : h('div', { class: 'card' }, h('h3', null, 'No results yet'), h('p', { class: 'meta' }, 'Finish a test and your score, answers and Writing Task response will appear here.'), h('div', { class: 'actions' }, h('a', { class: 'btn small primary', href: '#mocks' }, 'Choose a paper'))));
    }
    draw();
    main.append(body);
  }

  /* ================= player ================= */
  let player = null, pdfHost = null, pdfFrame = null, dyn = null, inner = null, modal = null;
  let reviewFilter = 'all', confirmEnd = false, timerHidden = false;
  const pdfMode = () => store.get('tara.pdfmode', inFrame ? 'tab' : 'embed');

  function startSession(sess) { S = sess; save(); openPlayer(); }
  function openPlayer() {
    document.body.classList.add('in-test');
    player = h('div', { class: 'player', role: 'application', 'aria-label': 'Test player' });
    pdfFrame = h('iframe', { class: 'pdfframe', title: 'Question paper' });
    pdfHost = h('div', { hidden: true }, pdfFrame);
    dyn = h('div', { style: 'min-width:0' });
    inner = h('div', null, pdfHost, dyn);
    player.append(h('div', { class: 'p-top' }), h('div', { class: 'p-body' }, inner), h('div', { class: 'p-bottom' }));
    app.replaceChildren(player);
    reviewFilter = 'all'; confirmEnd = false;
    render();
  }
  function closePlayer() { S = null; player = null; modal = null; renderSite(); window.scrollTo(0, 0); }

  function remaining() {
    const m = curMod();
    if (!S.timed) return null;
    if (!m.endsAt) return m.mins * 60;
    return (m.endsAt - Date.now()) / 1000;
  }
  function startModule() {
    const m = curMod();
    S.phase = 'module';
    m.startedAt = Date.now();
    if (S.timed) m.endsAt = Date.now() + m.mins * 60 * 1000;
    if (m.kind === 'mcq') { m.q = 0; m.view = 'q'; m.seen[0] = true; }
    save(); render();
  }
  function endModule() {
    const m = curMod();
    m.done = true; m.endedAt = Date.now(); confirmEnd = false; reviewFilter = 'all';
    if (S.cur < S.modules.length - 1) { S.cur++; S.phase = 'between'; save(); }
    else finishSession();
    closeModal(); render();
    if (player) player.querySelector('.p-body').scrollTop = 0;
  }
  function go(i) {
    const m = curMod();
    m.q = Math.max(0, Math.min(m.items.length - 1, i)); m.view = 'q'; m.seen[m.q] = true; confirmEnd = false;
    save(); closeModal(); render();
    player.querySelector('.p-body').scrollTop = 0;
  }
  function setAnswer(i, val) {
    const m = curMod();
    if (val == null || val === '') delete m.ans[i]; else m.ans[i] = val;
    save(); render();
  }
  function toggleLetter(i, L, multi) {
    const m = curMod(), cur = m.ans[i] || '';
    if (multi) { const set = new Set(cur.split('').filter(Boolean)); set.has(L) ? set.delete(L) : set.add(L); setAnswer(i, [...set].sort().join('')); }
    else setAnswer(i, cur === L ? '' : L);
  }
  function toggleStrike(i, L) {
    const m = curMod(), k = i + ':' + L;
    m.struck[k] ? delete m.struck[k] : (m.struck[k] = true);
    save(); render();
  }
  function status(m, i) { return m.ans[i] != null ? 'Complete' : m.seen[i] ? 'Incomplete' : 'Unseen'; }

  function render() {
    if (!player || !S) return;
    const top = player.querySelector('.p-top'), bottom = player.querySelector('.p-bottom');
    const m = curMod();
    const showPdf = S.kind === 'pdf' && S.phase === 'module' && m.view === 'q' && pdfMode() === 'embed';
    pdfHost.hidden = !showPdf;
    inner.className = showPdf ? 'pdfwrap' : '';
    top.replaceChildren(renderTop());
    bottom.replaceChildren(...renderBottom());
    bottom.hidden = !(S.phase === 'module');
    let content;
    if (S.phase === 'intro') content = screenIntro();
    else if (S.phase === 'between') content = screenBetween();
    else if (S.phase === 'results') content = screenResults();
    else if (m.kind === 'writing') content = screenWriting();
    else if (m.view === 'review') content = screenReview();
    else content = S.kind === 'pdf' ? (showPdf ? screenPaperQ(true) : h('div', { class: 'screen' }, screenPaperQ(false))) : screenQ();
    dyn.replaceChildren(content);
    tick();
  }

  function renderTop() {
    const m = curMod();
    const frag = document.createDocumentFragment();
    const title = h('div', { class: 'p-title' }, h('b', null, S.title), h('span', null, S.phase === 'results' ? 'Results' : S.phase === 'module' ? m.name : S.sub));
    const tools = h('div', { class: 'p-tools' });
    if (S.phase === 'module') {
      tools.append(h('span', { class: 'timer', id: 'timer' }, h('span', { class: 'lbl' }, S.timed ? 'Time remaining' : 'Time used'), h('span', { id: 'tval' }, timerHidden ? 'hidden' : '')),
        h('button', { class: 'p-btn', onclick: () => { timerHidden = !timerHidden; tick(); } }, timerHidden ? 'Show time' : 'Hide time'));
      if (m.kind === 'mcq' && m.view === 'q') {
        tools.append(h('span', { class: 'qcount' }, `${m.q + 1} of ${m.items.length}`),
          h('button', { class: 'p-btn', 'aria-pressed': String(!!m.flags[m.q]), onclick: () => { m.flags[m.q] ? delete m.flags[m.q] : (m.flags[m.q] = true); save(); render(); } }, m.flags[m.q] ? '⚑ Flagged' : '⚐ Flag for review'));
      }
    } else if (S.phase !== 'module') {
      tools.append(h('button', { class: 'p-btn', onclick: () => { if (S.phase !== 'results' && S.phase !== 'intro') { S.pausedLeft = null; save(); } if (S.phase === 'intro') store.del('tara.session'); closePlayer(); } }, S.phase === 'results' ? 'Back to site' : S.phase === 'intro' ? 'Cancel' : 'Save and exit'));
    }
    frag.append(title, tools);
    return frag;
  }
  function renderBottom() {
    const m = curMod();
    if (S.phase !== 'module') return [];
    if (m.kind === 'writing') return [h('span', { class: 'hint-keys' }, 'Write your answer to one question only.'), h('button', { class: 'btn primary', onclick: () => { m.view = 'confirm'; render(); } }, 'End module')];
    if (m.view === 'review') return [h('button', { class: 'btn', onclick: () => go(m.q) }, '‹ Return to question'), h('span'), h('span')];
    const last = m.q === m.items.length - 1;
    return [
      h('button', { class: 'btn', disabled: m.q === 0, onclick: () => go(m.q - 1) }, '‹ Previous'),
      h('div', { class: 'mid' }, h('button', { class: 'btn', onclick: openNavigator }, 'Navigator')),
      last ? h('button', { class: 'btn primary', onclick: () => { m.view = 'review'; save(); render(); } }, 'Review ›') : h('button', { class: 'btn primary', onclick: () => go(m.q + 1) }, 'Next ›')];
  }

  function tick() {
    if (!S || !player || S.phase !== 'module') return;
    const el = player.querySelector('#tval'), wrap = player.querySelector('#timer');
    if (!el) return;
    const m = curMod();
    if (S.timed) {
      const left = remaining();
      if (left <= 0) { endModule(); return; }
      if (!timerHidden) el.textContent = fmt(left);
      wrap.classList.toggle('low', left <= 300);
    } else if (!timerHidden) el.textContent = fmt((Date.now() - (m.startedAt || Date.now())) / 1000);
    if (timerHidden) el.textContent = '';
  }
  setInterval(tick, 1000);

  function openNavigator() {
    const m = curMod();
    closeModal();
    modal = h('div', { class: 'modal-bg', onclick: e => { if (e.target === modal) closeModal(); } },
      h('div', { class: 'modal', role: 'dialog', 'aria-label': 'Navigator' },
        h('div', { class: 'section-head' }, h('h3', null, 'Navigator: ' + m.name), h('button', { class: 'btn small', onclick: closeModal }, 'Close')),
        h('table', null, h('thead', null, h('tr', null, h('th', null, 'Question'), h('th', null, 'Status'), h('th', null, 'Flagged'))),
          h('tbody', null, m.items.map((it, i) => h('tr', { class: 'go', tabindex: 0, onclick: () => go(i), onkeydown: e => { if (e.key === 'Enter') go(i); } },
            h('td', { class: 'tnum' }, 'Question ' + (i + 1), itemLabel(it) ? h('span', { class: 'muted' }, ' · ' + itemLabel(it)) : ''),
            h('td', null, h('span', { class: 'pill ' + (status(m, i) === 'Complete' ? 'ok' : status(m, i) === 'Incomplete' ? 'bad' : '') }, status(m, i))),
            h('td', null, m.flags[i] ? h('span', { class: 'pill flag' }, 'Flagged') : ''))))),
        h('div', { class: 'row' },
          h('button', { class: 'btn', onclick: () => { m.view = 'review'; closeModal(); save(); render(); } }, 'Go to review screen'),
          h('button', { class: 'btn ghost', onclick: () => { S.pausedLeft = S.timed ? remaining() : null; save(); closeModal(); closePlayer(); } }, 'Save and exit'))));
    player.append(modal);
  }
  function closeModal() { if (modal) { modal.remove(); modal = null; } }

  /* ---- screens ---- */
  function screenIntro() {
    const pdf = S.kind === 'pdf';
    return h('div', { class: 'screen' },
      h('span', { class: 'eyebrow' }, pdf ? 'Official paper' : 'TARA practice test'),
      h('h1', null, S.title),
      h('p', { class: 'lede' }, S.sub),
      h('table', { class: 'modtable' },
        h('thead', null, h('tr', null, h('th', null, 'Module'), h('th', null, 'Questions'), h('th', null, 'Time'))),
        h('tbody', null, S.modules.map(m => h('tr', null, h('td', null, m.name), h('td', { class: 'tnum' }, m.kind === 'writing' ? 'Choose 1 of 3' : m.items.length), h('td', { class: 'tnum' }, m.mins + ' minutes'))))),
      h('ul', { class: 'instr' },
        h('li', null, 'Calculators and dictionaries are not permitted. Use paper for working, as you would use the erasable booklet in the test centre.'),
        S.modules.some(m => m.kind === 'mcq') ? h('li', null, pdf ? 'Choose the one answer you think is correct for each question. Most questions have five options; older BMAT questions may have a different number or need a written answer.' : 'Each question has five options (A to E) and exactly one correct answer.') : '',
        S.modules.some(m => m.kind === 'mcq') ? h('li', null, 'No marks are deducted for wrong answers, so answer every question. Use "Flag for review" to mark questions to come back to. Right-click an option, or use "Eliminate", to cross it out.') : '',
        S.modules.length > 1 ? h('li', null, 'Each module is timed separately. Once a module ends you cannot return to it, and unused time is not carried over.') : '',
        S.modules.some(m => m.kind === 'writing') ? h('li', null, 'In the Writing Task, answer one of the three questions in no more than 750 words. Spell-checking is switched off.') : '',
        pdf ? h('li', null, pdfMode() === 'embed' ? 'The question paper appears on the left and your answer sheet on the right.' : 'Each question has a link that opens the official paper at the right page in a new tab. Record your answers here.') : ''),
      h('div', { class: 'field' }, h('span', { class: 'label' }, 'Timing'),
        h('div', { class: 'seg', role: 'group' },
          h('button', { 'aria-pressed': String(S.timed), onclick: () => { S.timed = true; render(); } }, 'Test conditions'),
          h('button', { 'aria-pressed': String(!S.timed), onclick: () => { S.timed = false; render(); } }, 'Untimed practice'))),
      h('div', { class: 'row' }, h('button', { class: 'btn omr', onclick: startModule }, `Start ${S.modules[0].name}`)));
  }
  function screenBetween() {
    const prev = S.modules[S.cur - 1], m = curMod();
    return h('div', { class: 'screen' },
      h('span', { class: 'eyebrow' }, 'Module complete'),
      h('h1', null, `${prev.name} has ended`),
      h('p', { class: 'lede' }, 'You cannot return to that module. Your answers have been saved and will be marked at the end of the test.'),
      h('div', { class: 'card' }, h('span', { class: 'eyebrow' }, 'Next module'), h('h2', null, m.name),
        h('p', { class: 'meta' }, m.kind === 'writing' ? 'Choose one of three questions and write up to 750 words. 40 minutes.' : `${m.items.length} questions, ${m.mins} minutes.`),
        h('div', { class: 'actions' }, h('button', { class: 'btn omr', onclick: startModule }, `Start ${m.name}`))));
  }

  function optionButton(i, L, content, sel, struck, multi) {
    return h('div', { class: 'opt' + (struck ? ' struck' : ''), role: multi ? 'checkbox' : 'radio', 'aria-checked': String(sel), tabindex: 0,
      onclick: e => { if (e.target.closest('.elim')) return; toggleLetter(i, L, multi); },
      oncontextmenu: e => { e.preventDefault(); toggleStrike(i, L); },
      onkeydown: e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggleLetter(i, L, multi); } } },
      h('span', { class: 'bubble' }, L), h('div', { class: 'otext' }, content),
      h('button', { class: 'elim', 'aria-label': (struck ? 'Restore option ' : 'Eliminate option ') + L, onclick: () => toggleStrike(i, L) }, struck ? 'Restore' : 'Eliminate'));
  }
  function nativeBlocks(q) {
    const blocks = q.s.map(b => block(b));
    if (q.gen && q.gen.kind !== 'barmatch') blocks.push(shapeSvg(q.gen.cells, true));
    return blocks;
  }
  function nativeOptions(q) { return q.gen ? genOptions(q) : q.o; }
  function screenQ() {
    const m = curMod(), i = m.q, it = m.items[i], q = itemQ(it);
    const opts = nativeOptions(q), visual = opts.some(o => typeof o !== 'string');
    return h('div', { class: 'qwrap' },
      h('div', { class: 'stim' }, nativeBlocks(q)),
      h('div', { class: 'qside' },
        h('span', { class: 'qnum' }, `Question ${i + 1} · ${m.name}`),
        h('p', { class: 'qstem' }, q.q),
        h('div', { class: visual ? 'opts opt-visual' : 'opts', role: 'radiogroup', 'aria-label': 'Answer options' },
          opts.map((o, k) => { const L = LETTERS[k]; return optionButton(i, L, typeof o === 'string' ? o : block(o, true), m.ans[i] === L, !!m.struck[i + ':' + L], false); })),
        h('p', { class: 'hint-keys' }, 'Keys: A–E to answer, ← → to move, F to flag.')));
  }
  function screenPaperQ(embedded) {
    const m = curMod(), i = m.q, it = m.items[i], q = itemQ(it), p = PAPERS[it.paper];
    const url = `${p.pdf}#page=${q.p}`;
    if (embedded && pdfFrame.getAttribute('src') !== url) pdfFrame.setAttribute('src', url);
    const opts = itemOptions(it), multi = q.t === 'multi';
    const answer = q.t === 'free'
      ? h('div', { class: 'field' }, h('label', { for: 'free-' + i }, 'Write your answer'),
          h('input', { type: 'text', id: 'free-' + i, value: m.ans[i] || '', autocomplete: 'off', placeholder: q.hint || 'e.g. 42', onchange: e => setAnswer(i, e.target.value.trim()) }),
          h('span', { class: 'note' }, q.hint || 'Numbers only are needed; units are optional.'))
      : h('div', { class: 'lozenges', role: multi ? 'group' : 'radiogroup', 'aria-label': 'Answer' }, opts.map(L => {
          const on = (m.ans[i] || '').includes(L), st = !!m.struck[i + ':' + L];
          return h('button', { class: 'loz' + (st ? ' struck' : ''), 'aria-pressed': String(on), onclick: () => toggleLetter(i, L, multi), oncontextmenu: e => { e.preventDefault(); toggleStrike(i, L); } }, L);
        }));
    const panel = h('div', { class: 'qside' },
      embedded ? '' : h('div', { class: 'paperpanel' },
        h('span', { class: 'eyebrow' }, `${p.exam} ${p.year} · Section 1`),
        h('div', { class: 'row', style: 'align-items:baseline' }, h('span', { class: 'big' }, 'Q' + it.n), h('span', { class: 'muted' }, `on page ${q.p} of the question paper`)),
        h('div', { class: 'row' }, h('a', { class: 'btn omr', href: url, target: '_blank', rel: 'noopener' }, `Open page ${q.p} ↗`)),
        h('p', { class: 'note' }, 'The paper opens on the official UAT-UK site. Keep it beside this window and answer here.')),
      h('div', { class: 'answerbox' },
        h('span', { class: 'qnum' }, `Question ${i + 1} of ${m.items.length}` + (S.modules[0].items.some(x => x.paper !== it.paper) || m.items.length !== p.q.length ? ` · ${p.exam} ${p.year} Q${it.n}` : '')),
        multi ? h('p', { class: 'qstem' }, 'Select every correct option.') : h('p', { class: 'qstem' }, embedded ? `Answer question ${it.n} (page ${q.p})` : 'Your answer'),
        answer,
        h('div', { class: 'row' },
          h('span', { class: 'hint-keys' }, 'Right-click a letter to cross it out.'),
          h('span', { style: 'flex:1' }),
          h('button', { class: 'btn small ghost', onclick: () => { store.set('tara.pdfmode', embedded ? 'tab' : 'embed'); render(); } }, embedded ? 'Open paper in new tab instead' : 'Show paper beside answers'))),
      answerSheet());
    return panel;
  }
  function answerSheet() {
    const m = curMod();
    const sheet = h('div', { class: 'sheet', 'aria-label': 'Answer sheet' }, m.items.map((it, i) => {
      const q = itemQ(it), opts = itemOptions(it), multi = q.t === 'multi';
      return h('div', { class: 'sheet-row' + (i === m.q ? ' cur' : '') },
        h('span', { class: 'n', onclick: () => go(i), title: 'Go to question ' + (i + 1) }, (m.flags[i] ? '⚑' : '') + (i + 1)),
        h('div', { class: 'ls' }, q.t === 'free'
          ? h('button', { class: 'sl free', 'aria-pressed': String(m.ans[i] != null), onclick: () => go(i) }, m.ans[i] != null ? m.ans[i] : 'write')
          : opts.map(L => h('button', { class: 'sl', 'aria-pressed': String((m.ans[i] || '').includes(L)), 'aria-label': `Question ${i + 1} option ${L}`, onclick: () => { m.q = i; m.seen[i] = true; toggleLetter(i, L, multi); } }, L))));
    }));
    return h('div', { class: 'field' }, h('span', { class: 'eyebrow' }, 'Answer sheet'), sheet);
  }

  function screenReview() {
    const m = curMod();
    const idx = m.items.map((_, i) => i).filter(i => reviewFilter === 'all' || (reviewFilter === 'incomplete' && m.ans[i] == null) || (reviewFilter === 'flagged' && m.flags[i]));
    const answered = Object.keys(m.ans).length, flagged = Object.keys(m.flags).length;
    return h('div', { class: 'screen wide' },
      h('span', { class: 'eyebrow' }, 'Review screen'),
      h('h1', null, `Review ${m.name}`),
      h('p', { class: 'lede' }, `${answered} of ${m.items.length} answered · ${m.items.length - answered} incomplete · ${flagged} flagged. Select a question to return to it.`),
      h('div', { class: 'seg', role: 'group', 'aria-label': 'Show' }, [['all', 'Review all'], ['incomplete', 'Review incomplete'], ['flagged', 'Review flagged']].map(([k, l]) => h('button', { 'aria-pressed': String(reviewFilter === k), onclick: () => { reviewFilter = k; render(); } }, l))),
      idx.length ? h('div', { class: 'review-grid' }, idx.map(i => h('button', { class: 'rtile' + (m.ans[i] == null ? ' incomplete' : '') + (m.flags[i] ? ' flagged' : ''), onclick: () => go(i) },
        h('b', null, 'Question ' + (i + 1)), h('span', null, (m.ans[i] != null ? 'Complete · ' + m.ans[i] : 'Incomplete') + (m.flags[i] ? ' · flagged' : '')))))
        : h('p', { class: 'muted' }, 'No questions in this view.'),
      confirmEnd
        ? h('div', { class: 'confirm' }, h('span', null, S.cur < S.modules.length - 1 ? 'End this module? You will not be able to return to it.' : 'End the test and see your results?'),
            h('button', { class: 'btn primary small', onclick: endModule }, 'Yes, end module'), h('button', { class: 'btn small', onclick: () => { confirmEnd = false; render(); } }, 'Keep working'))
        : h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => { confirmEnd = true; render(); } }, 'End module')));
  }

  function screenWriting() {
    const m = curMod();
    const wc = words(m.text);
    if (m.view === 'confirm') {
      return h('div', { class: 'screen' }, h('h1', null, 'End the Writing Task?'),
        h('p', { class: 'lede' }, m.choice == null ? 'You have not chosen a question yet.' : `Your response is ${wc} words long.`),
        h('div', { class: 'confirm' }, h('span', null, 'You will not be able to change your response.'),
          h('button', { class: 'btn primary small', onclick: endModule }, 'Yes, end module'), h('button', { class: 'btn small', onclick: () => { m.view = 'write'; render(); } }, 'Keep writing')));
    }
    const ta = h('textarea', { class: 'essay', id: 'essay', spellcheck: 'false', autocorrect: 'off', autocapitalize: 'sentences', 'aria-label': 'Your response' });
    ta.value = m.text;
    const counter = h('span', { class: 'wc' + (wc > 750 ? ' over' : '') }, `${wc} / 750 words`);
    ta.addEventListener('input', () => {
      let t = ta.value;
      if (words(t) > 750) {
        const parts = t.match(/\S+\s*/g) || []; t = parts.slice(0, 750).join('').replace(/\s+$/, ''); const pos = ta.selectionStart; ta.value = t; ta.setSelectionRange(Math.min(pos, t.length), Math.min(pos, t.length));
        counter.textContent = '750 / 750 words: limit reached'; counter.classList.add('over');
      } else { counter.textContent = `${words(t)} / 750 words`; counter.classList.remove('over'); }
      m.text = ta.value; save();
    });
    return h('div', { class: 'screen wide' },
      h('span', { class: 'eyebrow' }, 'Writing Task · answer ONE question'),
      h('div', { class: 'prompts', role: 'radiogroup', 'aria-label': 'Writing Task questions' }, m.prompts.map((p, k) => h('div', { class: 'prompt', role: 'radio', tabindex: 0, 'aria-checked': String(m.choice === k), onclick: () => { m.choice = k; save(); render(); }, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); m.choice = k; save(); render(); } } },
        h('span', { class: 'bubble mono', style: 'color:var(--omr);font-weight:600' }, k + 1),
        h('div', null, h('p', { class: 'stmt' }, p), h('ul', { class: 'tasks' }, h('li', null, 'Explain what you think is meant by the statement.'), h('li', null, 'Give a reasoned argument against the statement.'), h('li', null, 'To what extent do you agree with the statement?')))))),
      m.choice == null ? h('p', { class: 'callout' }, 'Select a question to begin writing. Planning for 5 to 10 minutes first is recommended in the official guidance.')
        : h('div', { class: 'field' }, h('div', { class: 'row', style: 'justify-content:space-between' }, h('label', { for: 'essay' }, `Your response to question ${m.choice + 1}`), counter), ta));
  }

  /* ---- results ---- */
  function screenResults() {
    const mcq = S.modules.filter(m => m.kind === 'mcq');
    const byType = {};
    mcq.forEach(m => m.items.forEach((it, i) => { const t = itemType(it); byType[t] = byType[t] || { c: 0, n: 0 }; byType[t].n++; if (mark(it, m.ans[i])) byType[t].c++; }));
    const order = [...CT_TYPES, ...PS_TYPES, 'Problem solving'].filter(t => byType[t]);
    const wrap = h('div', { class: 'screen wide' },
      h('span', { class: 'eyebrow' }, 'Results · ' + new Date(S.finished || Date.now()).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })),
      h('h1', null, S.title), h('p', { class: 'lede' }, S.sub),
      mcq.length ? h('div', { class: 'scorebar' }, mcq.map(m => {
        const sc = modScore(m), pct = Math.round(sc.raw / sc.total * 100), est = (1 + 8 * sc.raw / sc.total).toFixed(1);
        return h('div', { class: 'score' }, h('span', { class: 'eyebrow' }, m.name), h('span', { class: 'v tnum' }, `${sc.raw}/${sc.total}`),
          h('div', { class: 'meter' }, h('i', { style: `width:${pct}%` })),
          h('span', { class: 's' }, `${pct}% correct · indicative ${est} on the 1.0–9.0 scale`));
      })) : '',
      mcq.length ? h('p', { class: 'note' }, 'The indicative score is a straight-line conversion of your raw mark. UAT-UK scales real results against all candidates and does not publish its conversion, so treat it as a rough guide only.') : '',
      order.length > 1 ? h('section', null, h('h2', null, 'By question type'), h('div', { class: 'bytype' }, order.map(t => {
        const b = byType[t], pct = Math.round(b.c / b.n * 100);
        return h('div', { class: 'r' }, h('span', null, t), h('div', { class: 'meter' }, h('i', { style: `width:${pct}%` })), h('span', { class: 'tnum mono' }, `${b.c}/${b.n}`));
      }))) : '');
    mcq.forEach(m => wrap.append(h('section', null, h('h2', null, m.name), h('div', { style: 'display:grid;gap:8px' }, m.items.map((it, i) => resultRow(m, it, i))))));
    S.modules.filter(m => m.kind === 'writing').forEach(m => wrap.append(writingResult(m)));
    wrap.append(h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: closePlayer }, 'Back to site')));
    return wrap;
  }
  function resultRow(m, it, i) {
    const q = itemQ(it), a = m.ans[i], ok = mark(it, a);
    const markEl = h('span', { class: 'mark ' + (ok == null ? 'skip' : ok ? 'ok' : 'bad') }, ok == null ? '—' : ok ? '✓' : '✗');
    const sum = h('summary', null, h('span', { class: 'mono tnum' }, 'Q' + (i + 1)),
      h('span', { style: 'min-width:0' }, h('span', { class: 'pill ' + (itemSection(it) === 'CT' ? 'ct' : 'ps') }, itemType(it)), itemLabel(it) ? h('span', { class: 'muted' }, ' · ' + itemLabel(it) + ', p.' + q.p) : '', m.flags[i] ? h('span', { class: 'pill flag' }, ' flagged') : ''),
      h('span', { class: 'row', style: 'gap:10px' }, h('span', { class: 'mono' }, `${a == null ? 'no answer' : 'you: ' + a} · key: ${itemAnswerText(it)}`), markEl));
    const det = h('details', { class: 'qresult' }, sum);
    det.addEventListener('toggle', () => {
      if (!det.open || det.dataset.built) return;
      det.dataset.built = '1';
      const body = h('div', { class: 'body' });
      if (it.paper) {
        const p = PAPERS[it.paper];
        body.append(h('div', { class: 'row' }, h('a', { class: 'btn small', href: `${p.pdf}#page=${q.p}`, target: '_blank', rel: 'noopener' }, `Open question ${it.n} (page ${q.p}) ↗`),
          p.explained ? h('a', { class: 'btn small ghost', href: p.explained, target: '_blank', rel: 'noopener' }, 'Official explained answers ↗') : '',
          h('a', { class: 'btn small ghost', href: p.key, target: '_blank', rel: 'noopener' }, 'Official answer key ↗')));
      } else {
        const opts = nativeOptions(q), visual = opts.some(o => typeof o !== 'string');
        body.append(h('div', { class: 'stim' }, nativeBlocks(q)), h('p', { class: 'qstem' }, q.q),
          h('div', { class: visual ? 'opts opt-visual' : 'opts' }, opts.map((o, k) => {
            const L = LETTERS[k];
            return h('div', { class: 'opt' + (L === q.a ? ' correct' : L === a ? ' wrong' : '') }, h('span', { class: 'bubble' }, L), h('div', { class: 'otext' }, typeof o === 'string' ? o : block(o, true)), h('span'));
          })),
          h('div', { class: 'exp' }, h('b', null, `Answer ${q.a}. `), q.x));
      }
      det.append(body);
    });
    return det;
  }
  function writingResult(m) {
    const items = ['All three parts of the question are clearly and fully addressed.', 'Points are made precisely, without repetition, and similar points are grouped together.', 'The answer engages closely with the wording of the statement and takes a nuanced view of its general terms.', 'The counter-argument is strong and covers a range of points from different angles.', 'Concrete, targeted examples support the arguments, and no argument rests on examples alone.', 'Your own view is clearly expressed, in enough depth, and supported by the rest of the answer rather than just summarising it.'];
    return h('section', null, h('h2', null, 'Writing Task'),
      h('p', { class: 'note' }, 'The Writing Task is not marked by UAT-UK. Your universities receive a copy. Check your response against the official guidance below.'),
      m.choice == null ? h('p', { class: 'muted' }, 'No question was chosen.') : h('div', { class: 'card' },
        h('span', { class: 'eyebrow' }, `Question ${m.choice + 1} · ${words(m.text)} words`),
        h('p', { class: 'stmt', style: 'font-family:var(--font-text);font-size:17px' }, m.prompts[m.choice]),
        h('div', { class: 'essay-out' }, m.text || '(No text written)'),
        h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: e => { const b = e.currentTarget; (navigator.clipboard ? navigator.clipboard.writeText(m.text) : Promise.reject()).then(() => { b.textContent = 'Copied'; }, () => { const sel = window.getSelection(); const r = document.createRange(); r.selectNodeContents(b.closest('.card').querySelector('.essay-out')); sel.removeAllRanges(); sel.addRange(r); b.textContent = 'Text selected, press Ctrl+C'; }); } }, 'Copy response'))),
      h('div', { class: 'checklist' }, items.map((t, k) => h('label', null, h('input', { type: 'checkbox', id: 'chk-' + k }), t))));
  }

  /* ---- keyboard ---- */
  document.addEventListener('keydown', e => {
    if (!player || !S || S.phase !== 'module' || modal) return;
    const m = curMod();
    if (m.kind !== 'mcq' || m.view !== 'q') return;
    if (e.target.closest('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toUpperCase();
    const opts = itemOptions(m.items[m.q]);
    if (opts.includes(k)) { e.preventDefault(); toggleLetter(m.q, k, itemQ(m.items[m.q]).t === 'multi'); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); if (m.q < m.items.length - 1) go(m.q + 1); else { m.view = 'review'; render(); } }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(m.q - 1); }
    else if (k === 'F') { e.preventDefault(); m.flags[m.q] ? delete m.flags[m.q] : (m.flags[m.q] = true); save(); render(); }
  });

  window.addEventListener('hashchange', () => { if (!player) { renderSite(); window.scrollTo(0, 0); } });
  window.__tara = { genOptions, mark, MOCKS, PAPERS };
  renderSite();
})();
