// ===== Tavola Reale (Backgammon): Du (Elfenbein, ziehst 24 → 1) gegen den Computer (Ebenholz, 1 → 24) =====
(function () {
  const W = 640, H = 460, X0 = 12, PW = 44, BAR = 40, TRAY = 588, TOPY = 14, BOTY = 446, TRI = 176, R = 19;
  const colX = c => (c < 6 ? X0 + c * PW : X0 + 6 * PW + BAR + (c - 6) * PW);
  const ptCol = p => (p <= 12 ? 12 - p : p - 13);
  const isTop = p => p > 12;
  const BARX = X0 + 6 * PW;
  const opp = s => (s === 'p' ? 'c' : 'p');

  // ---- Regeln ----
  const own = (s, side, i) => (side === 'p' ? Math.max(0, s.pts[i]) : Math.max(0, -s.pts[i]));
  const open = (s, side, t) => own(s, opp(side), t) < 2;
  function allHome(s, side) {
    if (s.bar[side]) return false;
    for (let i = 1; i <= 24; i++) if (own(s, side, i) && (side === 'p' ? i > 6 : i < 19)) return false;
    return true;
  }
  function canMove(s, side, from, d) {
    if (s.bar[side] && from !== 'bar') return null;
    if (from === 'bar') { if (!s.bar[side]) return null; const t = side === 'p' ? 25 - d : d; return open(s, side, t) ? t : null; }
    if (!own(s, side, from)) return null;
    const t = side === 'p' ? from - d : from + d;
    if (t >= 1 && t <= 24) return open(s, side, t) ? t : null;
    if (!allHome(s, side)) return null;
    if (side === 'p' ? from - d === 0 : from + d === 25) return 'off';
    if (side === 'p') { for (let i = from + 1; i <= 6; i++) if (own(s, 'p', i)) return null; }
    else { for (let i = 19; i < from; i++) if (own(s, 'c', i)) return null; }
    return 'off';
  }
  function apply(s, side, f, t) {
    const n = { pts: s.pts.slice(), bar: { ...s.bar }, off: { ...s.off } }, sg = side === 'p' ? 1 : -1;
    if (f === 'bar') n.bar[side]--; else n.pts[f] -= sg;
    if (t === 'off') n.off[side]++;
    else { if (n.pts[t] === -sg) { n.pts[t] = 0; n.bar[opp(side)]++; } n.pts[t] += sg; }
    return n;
  }
  function seqs(s, side, dice) {
    const out = [], seen = new Set();
    (function rec(st, ds, path) {
      let any = false; const tried = new Set();
      for (let k = 0; k < ds.length; k++) {
        const d = ds[k]; if (tried.has(d)) continue; tried.add(d);
        const froms = st.bar[side] ? ['bar'] : [...Array(24).keys()].map(i => i + 1).filter(i => own(st, side, i));
        for (const f of froms) {
          const t = canMove(st, side, f, d); if (t === null) continue;
          any = true;
          const n = apply(st, side, f, t), rest = ds.slice(0, k).concat(ds.slice(k + 1));
          const key = n.pts.join() + n.bar.p + n.bar.c + n.off.p + n.off.c + '|' + rest.join();
          if (seen.has(key)) continue; seen.add(key);
          rec(n, rest, path.concat({ f, t, d }));
        }
      }
      if (!any) out.push({ path, st });
    })(s, dice, []);
    const mx = Math.max(...out.map(o => o.path.length));
    let ok = out.filter(o => o.path.length === mx);
    if (mx === 1 && dice.length === 2 && dice[0] !== dice[1]) {
      const hi = Math.max(...dice), withHi = ok.filter(o => o.path[0].d === hi);
      if (withHi.length) ok = withHi;
    }
    return mx ? ok : [];
  }
  const pip = (s, side) => { let t = s.bar[side] * 25; for (let i = 1; i <= 24; i++) t += own(s, side, i) * (side === 'p' ? i : 25 - i); return t; };

  // Computer bewertet Endstellungen (höher = besser für Ebenholz)
  function evalC(s) {
    let sc = pip(s, 'p') - pip(s, 'c') + s.bar.p * 8 + s.off.c * 2;
    for (let i = 1; i <= 24; i++) {
      const v = s.pts[i];
      if (v <= -2) sc += i >= 19 ? 3 : i >= 13 ? 1.5 : 1;
      if (v === -1) {
        let danger = s.bar.p && i >= 19;
        for (let j = i + 1; j <= 24 && !danger; j++) if (s.pts[j] > 0 && j - i <= 12) danger = true;
        if (danger && !allHome(s, 'p')) sc -= 2 + i / 4;
      }
    }
    return sc;
  }

  // ---- Zustand ----
  let S = null, score = store.get('tr-score', { p: 0, c: 0 }), inited = false, starter = 'c';
  function newGame() {
    const pts = Array(26).fill(0);
    pts[24] = 2; pts[13] = 5; pts[8] = 3; pts[6] = 5;
    pts[1] = -2; pts[12] = -5; pts[17] = -3; pts[19] = -5;
    starter = opp(starter);
    S = { b: { pts, bar: { p: 0, c: 0 }, off: { p: 0, c: 0 } }, turn: starter, phase: 'roll', dice: [], left: [], sel: null, hist: [], note: '', allowed: [] };
    render();
    if (S.turn === 'c') later(cpuTurn, 900);
  }
  const roll = () => { const a = 1 + rnd(6), b = 1 + rnd(6); return a === b ? [a, a, a, a] : [a, b]; };
  function refreshAllowed() {
    const sq = seqs(S.b, 'p', S.left), m = new Map();
    for (const o of sq) { const x = o.path[0]; const k = x.f + '>' + x.t; if (!m.has(k) || x.d < m.get(k).d) m.set(k, x); }
    S.allowed = [...m.values()];
    if (S.b.bar.p && S.allowed.length) S.sel = 'bar';
  }

  // ---- Zeichnen ----
  const checker = (x, y, side, hl) => `<g><circle cx="${x}" cy="${y}" r="${R}" fill="${side === 'p' ? 'url(#tvI)' : 'url(#tvE)'}" stroke="${hl ? '#f3dc95' : '#8a6a24'}" stroke-width="${hl ? 4 : 2}"/><circle cx="${x}" cy="${y}" r="${R - 7}" fill="none" stroke="${side === 'p' ? '#c9b58a' : '#5a4a3a'}" stroke-width="1.5"/></g>`;
  function stack(cx, n, side, top, hl) {
    let g = ''; const sp = n > 5 ? (TRI - 2 * R) / (n - 1) : 2 * R;
    for (let k = 0; k < n; k++) { const y = top ? TOPY + R + k * sp : BOTY - R - k * sp; g += checker(cx, y, side, hl && k === n - 1); }
    return g;
  }
  function render() {
    const b = S.b, targets = S.sel ? S.allowed.filter(m => m.f === S.sel) : [];
    const srcs = new Set(S.phase === 'move' ? S.allowed.map(m => m.f) : []);
    let g = `<defs><radialGradient id="tvI" cx=".4" cy=".35"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#e3cf9f"/></radialGradient>
      <radialGradient id="tvE" cx=".4" cy=".35"><stop offset="0" stop-color="#4a3a30"/><stop offset="1" stop-color="#151010"/></radialGradient>
      <linearGradient id="tvW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6b3d1e"/><stop offset="1" stop-color="#3a1f0e"/></linearGradient></defs>
      <rect width="${W}" height="${H}" rx="14" fill="url(#tvW)"/>
      <rect x="${X0}" y="${TOPY}" width="${6 * PW}" height="${BOTY - TOPY}" fill="#0f5132"/><rect x="${BARX + BAR}" y="${TOPY}" width="${6 * PW}" height="${BOTY - TOPY}" fill="#0f5132"/>
      <rect x="${TRAY}" y="${TOPY}" width="40" height="${BOTY - TOPY}" rx="4" fill="#2a1508" stroke="#d8b45a" stroke-width="1"/>
      <rect x="${X0}" y="${TOPY}" width="${TRAY - 8 - X0}" height="${BOTY - TOPY}" fill="none" stroke="#d8b45a" stroke-width="1.5"/>`;
    for (let p = 1; p <= 24; p++) {
      const x = colX(ptCol(p)), top = isTop(p), y0 = top ? TOPY : BOTY, y1 = top ? TOPY + TRI : BOTY - TRI;
      const col = (p % 2) ? '#7a1a2c' : '#e9d8b0';
      g += `<path d="M${x + 2} ${y0}L${x + PW / 2} ${y1}L${x + PW - 2} ${y0}z" fill="${col}" stroke="${srcs.has(p) ? '#f3dc95' : 'none'}" stroke-width="2.5"/>`;
      g += `<text x="${x + PW / 2}" y="${top ? TOPY - 3 : H - 2}" text-anchor="middle" font-family="Cinzel,serif" font-size="10" fill="#e9d8b0" opacity=".75">${p}</text>`;
      const v = b.pts[p]; if (v) g += stack(x + PW / 2, Math.abs(v), v > 0 ? 'p' : 'c', top, S.sel === p);
    }
    // Bar
    const bcx = BARX + BAR / 2;
    for (let k = 0; k < b.bar.c; k++) g += checker(bcx, H / 2 - 30 - k * 14, 'c');
    for (let k = 0; k < b.bar.p; k++) g += checker(bcx, H / 2 + 30 + k * 14, 'p', S.sel === 'bar' && k === b.bar.p - 1);
    // Abgetragene Steine
    for (let k = 0; k < b.off.c; k++) g += `<rect x="${TRAY + 4}" y="${TOPY + 4 + k * 11}" width="32" height="9" rx="3" fill="url(#tvE)" stroke="#8a6a24"/>`;
    for (let k = 0; k < b.off.p; k++) g += `<rect x="${TRAY + 4}" y="${BOTY - 13 - k * 11}" width="32" height="9" rx="3" fill="url(#tvI)" stroke="#8a6a24"/>`;
    // Ziele
    for (const m of targets) {
      if (m.t === 'off') { g += `<rect x="${TRAY}" y="${H / 2}" width="40" height="${BOTY - H / 2}" rx="4" fill="rgba(243,220,149,.25)" stroke="#f3dc95" stroke-width="3"/>`; continue; }
      const top = isTop(m.t), n = Math.abs(b.pts[m.t]) && Math.sign(b.pts[m.t]) === 1 ? b.pts[m.t] : 0;
      const sp = n >= 5 ? (TRI - 2 * R) / n : 2 * R, cx = colX(ptCol(m.t)) + PW / 2, y = top ? TOPY + R + n * sp : BOTY - R - n * sp;
      g += `<circle cx="${cx}" cy="${y}" r="${R - 2}" fill="rgba(243,220,149,.35)" stroke="#f3dc95" stroke-width="3" stroke-dasharray="5 4"/>`;
    }
    // Würfel
    if (S.dice.length) {
      const used = S.dice.length - S.left.length, side = S.turn === 'p' ? 'right' : 'left';
      const dx = side === 'right' ? BARX + BAR + 3 * PW - 46 : X0 + 3 * PW - 46;
      const show = S.dice.length === 4 ? [S.dice[0], S.dice[1]] : S.dice;
      show.forEach((d, i) => {
        const x = dx + i * 50, y = H / 2 - 21, fade = S.dice.length === 4 ? (used >= (i + 1) * 2) : !S.left.includes(d);
        const pp = { 1: [[21, 21]], 2: [[11, 11], [31, 31]], 3: [[11, 11], [21, 21], [31, 31]], 4: [[11, 11], [31, 11], [11, 31], [31, 31]], 5: [[11, 11], [31, 11], [21, 21], [11, 31], [31, 31]], 6: [[11, 10], [31, 10], [11, 21], [31, 21], [11, 32], [31, 32]] }[d];
        g += `<g transform="translate(${x} ${y})" opacity="${fade ? .35 : 1}"><rect width="42" height="42" rx="8" fill="${S.turn === 'p' ? '#fffaf0' : '#5c0f1f'}" stroke="#d8b45a" stroke-width="2"/>${pp.map(([a, c]) => `<circle cx="${a}" cy="${c}" r="4" fill="${S.turn === 'p' ? '#2a0a10' : '#f3dc95'}"/>`).join('')}</g>`;
      });
      if (S.dice.length === 4) g += `<text x="${dx + 100}" y="${H / 2 + 6}" font-family="Cinzel,serif" font-weight="700" font-size="16" fill="#f3dc95">×2</text>`;
    }
    // Klickflächen
    for (let p = 1; p <= 24; p++) { const x = colX(ptCol(p)); g += `<rect data-p="${p}" x="${x}" y="${isTop(p) ? TOPY : H / 2}" width="${PW}" height="${H / 2 - TOPY}" fill="transparent"/>`; }
    g += `<rect data-p="bar" x="${BARX}" y="${H / 2}" width="${BAR}" height="${H / 2 - TOPY}" fill="transparent"/><rect data-p="off" x="${TRAY}" y="${TOPY}" width="40" height="${BOTY - TOPY}" fill="transparent"/>`;
    $('tvBoard').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Spielbrett">${g}</svg>`;
    layout();
    $('tvP').textContent = score.p; $('tvC').textContent = score.c;
    $('tvInfo').innerHTML = `<span class="chip">Deine Pips ${pip(b, 'p')}</span><span class="chip">CPU-Pips ${pip(b, 'c')}</span><span class="chip">Draußen ${b.off.p} : ${b.off.c}</span>`;
    let hint = '';
    if (S.turn === 'p' && S.phase === 'roll') hint = 'Du bist dran – würfeln!';
    else if (S.turn === 'p' && S.phase === 'move') hint = S.allowed.length ? (S.sel ? 'Tippe ein goldenes Ziel an' : 'Tippe einen Stein mit goldenem Rand an') : 'Zug fertig – tippe auf „Fertig“';
    else if (S.turn === 'c') hint = 'Der Computer ist dran …';
    $('tvMsg').textContent = S.note || hint;
    const nav = $('tvNav');
    if (S.turn === 'p' && S.phase === 'roll') nav.innerHTML = `<button id="tvRoll">Würfeln</button><button class="ghost" id="tvRules">Regeln</button>`;
    else if (S.turn === 'p' && S.phase === 'move') nav.innerHTML = `<button class="ghost" id="tvUndo" ${S.hist.length ? '' : 'disabled'}>Rückgängig</button><button id="tvDone" ${S.allowed.length ? 'disabled' : ''}>Fertig</button>`;
    else if (S.turn === 'p') nav.innerHTML = `<button disabled>Würfeln</button><button class="ghost" id="tvRules">Regeln</button>`;
    else nav.innerHTML = `<button id="tvNew">Neues Spiel</button><button class="ghost" id="tvRules">Regeln</button>`;
  }

  // Hochformat: Brett um 90° drehen, damit die Felder groß genug zum Antippen sind
  function layout() {
    const wrap = $('tvWrap'), host = $('tvBoard'), svg = host.firstChild;
    if (!svg || !wrap.clientWidth) return;
    const aw = wrap.clientWidth, ah = wrap.clientHeight;
    const rot = ah > aw * 1.05 && Math.min(aw / H, ah / W) > Math.min(aw / W, ah / H);
    const sc = rot ? Math.min(aw / H, ah / W) : Math.min(aw / W, ah / H);
    host.style.width = (rot ? H : W) * sc + 'px'; host.style.height = (rot ? W : H) * sc + 'px';
    svg.style.width = W * sc + 'px'; svg.style.height = H * sc + 'px';
    svg.style.transform = `translate(-50%,-50%)${rot ? ' rotate(90deg)' : ''}`;
  }
  const ro = new ResizeObserver(layout); ro.observe($('tvWrap'));

  // ---- Spieler ----
  function pRoll() {
    S.dice = roll(); S.left = S.dice.slice(); S.phase = 'move'; S.hist = []; S.sel = null; S.note = '';
    refreshAllowed();
    if (!S.allowed.length) { S.note = 'Kein Zug möglich'; S.phase = 'pass'; render(); return later(endTurn, 1400); }
    render();
  }
  function pTap(p) {
    if (S.turn !== 'p' || S.phase !== 'move') return;
    if (p !== 'off') p = p === 'bar' ? 'bar' : +p;
    const tgt = S.sel != null ? S.allowed.find(m => m.f === S.sel && m.t === p) : null;
    if (tgt) {
      S.hist.push({ b: S.b, left: S.left.slice() });
      S.b = apply(S.b, 'p', tgt.f, tgt.t); S.left.splice(S.left.indexOf(tgt.d), 1); S.sel = null;
      if (S.b.off.p === 15) { render(); return later(() => win('p'), 500); }
      refreshAllowed(); render(); return;
    }
    S.sel = S.allowed.some(m => m.f === p) ? p : null;
    render();
  }
  function endTurn() { if (S.phase === 'over') return; S.turn = opp(S.turn); S.phase = 'roll'; S.dice = []; S.left = []; S.sel = null; S.allowed = []; S.note = ''; render(); if (S.turn === 'c') later(cpuTurn, 700); }

  // ---- Computer ----
  function cpuTurn() {
    if (!S || S.turn !== 'c') return;
    S.dice = roll(); S.left = S.dice.slice(); S.note = 'Der Computer würfelt ' + (S.dice.length === 4 ? 'einen Pasch ' + S.dice[0] : S.dice.join(' und ')); render();
    const sq = seqs(S.b, 'c', S.dice);
    if (!sq.length) { S.note = 'Der Computer kann nicht ziehen'; render(); return later(endTurn, 1400); }
    let best = sq[0], bv = -Infinity;
    for (const o of sq) { const v = evalC(o.st) + Math.random() * .3; if (v > bv) { bv = v; best = o; } }
    const steps = best.path.slice();
    const step = () => {
      const m = steps.shift();
      if (!m) { if (S.b.off.c === 15) return later(() => win('c'), 400); return later(endTurn, 600); }
      S.b = apply(S.b, 'c', m.f, m.t); S.left.splice(S.left.indexOf(m.d), 1); render(); later(step, 600);
    };
    later(step, 900);
  }

  function win(w) {
    const l = opp(w), b = S.b;
    let mult = 1, kind = '';
    if (b.off[l] === 0) {
      mult = 2; kind = ' – Gammon (doppelt)';
      const inHome = w === 'p' ? [1, 2, 3, 4, 5, 6].some(i => own(b, l, i)) : [19, 20, 21, 22, 23, 24].some(i => own(b, l, i));
      if (b.bar[l] || inHome) { mult = 3; kind = ' – Backgammon (dreifach)'; }
    }
    score[w] += mult; store.set('tr-score', score);
    S.phase = 'over'; S.turn = 'x'; render();
    if (w === 'p') flash('Vittoria!');
    dialog(w === 'p' ? 'Hai vinto!' : 'Peccato!', `<p>${w === 'p' ? 'Du hast alle Steine abgetragen' : 'Der Computer war schneller'}${kind}. +${mult} ${mult > 1 ? 'Punkte' : 'Punkt'}.</p><table><tr><th></th><th>Du</th><th>CPU</th></tr><tr class="sum"><td>Gesamt</td><td>${score.p}</td><td>${score.c}</td></tr></table>`,
      [['Nochmal', newGame], ['Menü', () => go('hub'), 1]]);
  }

  // ---- Bedienung ----
  $('tvBoard').addEventListener('click', e => { const r = e.target.closest('[data-p]'); if (r) pTap(r.dataset.p); });
  $('tvNav').addEventListener('click', e => {
    const id = e.target.id;
    if (id === 'tvRoll') pRoll();
    else if (id === 'tvDone') endTurn();
    else if (id === 'tvUndo') { const h = S.hist.pop(); if (h) { S.b = h.b; S.left = h.left; S.sel = null; refreshAllowed(); render(); } }
    else if (id === 'tvNew') dialog('Neues Spiel?', '<p>Das laufende Spiel wird abgebrochen.</p>', [['Ja', newGame], ['Abbrechen', null, 1]]);
    else if (id === 'tvRules') dialog('Tavola Reale', `<div class="rules">
      <p>Tavola Reale ist der italienische Name für <b>Backgammon</b>. Du spielst mit den hellen Steinen und ziehst von Feld 24 hinunter zu Feld 1, der Computer in die Gegenrichtung.</p>
      <p>Würfle und ziehe mit jedem Würfel einen Stein um so viele Felder weiter. Bei einem <b>Pasch</b> ziehst du viermal. Felder mit zwei oder mehr gegnerischen Steinen sind gesperrt. Ein einzelner Stein kann <b>geschlagen</b> werden und muss dann von der Mitte (Bar) neu einsetzen.</p>
      <p>Sind alle deine Steine im Heimfeld (1–6), darfst du sie <b>abtragen</b> (Ablage rechts antippen). Wer zuerst alle 15 Steine draußen hat, gewinnt – doppelt (Gammon), wenn der Gegner noch keinen abgetragen hat.</p>
      <p><b>Bedienung:</b> Stein mit goldenem Rand antippen, dann das goldene Ziel.</p></div>`, [['Verstanden', null]]);
  });

  G.tavola = { open() { if (!inited) { inited = true; newGame(); } } };
})();
