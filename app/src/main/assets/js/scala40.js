// ===== Scala 40: Rommé auf Italienisch, 2 Spieler, Eröffnung ab 40 Punkten, Partie bis 101 Strafpunkte =====
(function () {
  // ---- Französisches Blatt (2 × 52 + 4 Jolly) ----
  const FS = ['h', 'd', 'c', 's'];
  const FCOL = { h: '#b3162b', d: '#b3162b', c: '#1b1b1b', s: '#1b1b1b' };
  const FPATH = {
    h: '<path d="M0 7C-7 1-9-3-6.5-6c2-2.3 5-1.5 6.5 1c1.5-2.5 4.5-3.3 6.5-1C9-3 7 1 0 7z"/>',
    d: '<path d="M0-8L6 0L0 8L-6 0z"/>',
    s: '<path d="M0-8C-4-3-8-.5-6.5 2.5c1.3 2.4 4.3 2 5.5.3C-1.2 4.5-1.8 6-3 7.5h6C1.8 6 1.2 4.5 1 2.8c1.2 1.7 4.2 2.1 5.5-.3C8-.5 4-3 0-8z"/>',
    c: '<circle cy="-4" r="3.4"/><circle cx="-3.8" cy="1.2" r="3.4"/><circle cx="3.8" cy="1.2" r="3.4"/><path d="M-1 0h2l1.6 7.5h-5.2z"/>'
  };
  const RL = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
  const rl = r => RL[r] || String(r);
  const isJ = c => c.s === 'x';
  function fDeck() {
    const d = [];
    for (let k = 0; k < 2; k++) { for (const s of FS) for (let r = 1; r <= 13; r++) d.push({ s, r, id: s + r + '_' + k }); d.push({ s: 'x', r: 0, id: 'x_' + k + 'a' }, { s: 'x', r: 0, id: 'x_' + k + 'b' }); }
    return shuffle(d);
  }
  const fc = {};
  function fSVG(c) {
    const key = isJ(c) ? 'x' : c.s + c.r;
    if (fc[key]) return fc[key];
    const frame = '<rect x=".5" y=".5" width="59" height="95" rx="5.5" fill="#fffdf7" stroke="#cdbf9f"/>';
    if (isJ(c)) return fc[key] = `<svg viewBox="0 0 60 96" aria-label="Jolly">${frame}<text x="5" y="17" font-family="Cinzel,serif" font-weight="700" font-size="13" fill="#5c0f1f">J</text>
      <path d="M32 30l5 10 11 1.6-8 7.8 1.9 11-9.9-5.2-9.9 5.2 1.9-11-8-7.8 11-1.6z" fill="#d8b45a" stroke="#8a6a24"/><text x="32" y="80" text-anchor="middle" font-family="Cinzel,serif" font-weight="700" font-size="10" fill="#5c0f1f">JOLLY</text></svg>`;
    const col = FCOL[c.s], P = FPATH[c.s];
    const corner = `<text x="4" y="17" font-family="Cinzel,serif" font-weight="700" font-size="${c.r === 10 ? 13 : 16}" fill="${col}">${rl(c.r)}</text><g transform="translate(10 27) scale(.7)" fill="${col}">${P}</g>`;
    let body;
    if (c.r <= 10) body = `<g transform="translate(35 60) scale(2.1)" fill="${col}">${P}</g>`;
    else body = `<rect x="20" y="32" width="34" height="56" rx="3" fill="#f7e6c0" stroke="${col}"/><g transform="translate(37 42)"><path d="M-8 3l2-8 4 4.5 2-6.5 2 6.5 4-4.5 2 8z" fill="#d8b45a" stroke="#8a6a24" stroke-width=".7"/></g>
      <text x="37" y="70" text-anchor="middle" font-family="Cinzel,serif" font-weight="700" font-size="20" fill="${col}">${rl(c.r)}</text><g transform="translate(37 80) scale(.6)" fill="${col}">${P}</g>`;
    return fc[key] = `<svg viewBox="0 0 60 96" aria-label="${rl(c.r)}">${frame}${corner}${body}</svg>`;
  }
  const fEl = (c, cls = '', attr = '') => `<div class="cd ${cls}" ${attr}>${c ? fSVG(c) : BACK}</div>`;

  // ---- Regeln: Kombinationen prüfen ----
  const pv = p => (p === 1 ? 1 : p >= 14 ? 11 : p >= 11 ? 10 : p);       // Wert in einer Scala
  const sv = r => (r === 0 ? 25 : r === 1 ? 11 : r >= 11 ? 10 : r);      // Wert in Tris/Poker und als Strafpunkte
  function check(cards) {
    const n = cards.length; if (n < 3) return null;
    const J = cards.filter(isJ), N = cards.filter(c => !isJ(c));
    if (J.length > 1 || !N.length) return null;
    if (N.every(c => c.r === N[0].r)) {                       // Tris / Poker
      if (n > 4 || new Set(N.map(c => c.s)).size !== N.length) return null;
      return { type: 'set', cards: N.concat(J), pts: sv(N[0].r) * n };
    }
    if (!N.every(c => c.s === N[0].s)) return null;           // Scala
    for (const hi of [false, true]) {
      const pos = N.map(c => (c.r === 1 && hi ? 14 : c.r));
      if (new Set(pos).size !== pos.length) continue;
      let lo = Math.min(...pos), up = Math.max(...pos);
      if (up - lo + 1 > n) continue;
      if (up - lo + 1 < n) { if (up < 14) up++; else if (lo > 1) lo--; else continue; }
      const pool = N.slice(), jj = J.slice(), out = []; let pts = 0;
      for (let p = lo; p <= up; p++) { const i = pool.findIndex(c => (c.r === 1 && hi ? 14 : c.r) === p); out.push(i >= 0 ? pool.splice(i, 1)[0] : jj.pop()); pts += pv(p); }
      return { type: 'run', cards: out, pts };
    }
    return null;
  }
  function cands(hand) {
    const res = [], J = hand.filter(isJ), N = hand.filter(c => !isJ(c));
    for (let r = 1; r <= 13; r++) {
      const u = {}; N.filter(c => c.r === r).forEach(c => { u[c.s] = u[c.s] || c; });
      const v = Object.values(u);
      if (v.length >= 3) res.push(v.slice(0, 4)); else if (v.length === 2 && J.length) res.push([...v, J[0]]);
    }
    for (const s of FS) {
      const m = {}; N.filter(c => c.s === s).forEach(c => { m[c.r] = m[c.r] || c; if (c.r === 1) m[14] = m[14] || c; });
      for (let a = 1; a <= 12; a++) for (let len = 3; a + len - 1 <= 14 && len <= 13; len++) {
        let miss = 0; const cs = [];
        for (let p = a; p < a + len; p++) { const c = m[p]; if (c && !cs.includes(c)) cs.push(c); else miss++; }
        if (miss === 0) res.push(cs); else if (miss === 1 && J.length) res.push([...cs, J[0]]);
      }
    }
    return res.map(check).filter(Boolean);
  }
  function pick(cs, hand) {
    const used = new Set(), out = [];
    cs.sort((a, b) => b.pts - a.pts || a.cards.filter(isJ).length - b.cards.filter(isJ).length);
    for (const m of cs) {
      if (m.cards.some(c => used.has(c)) || used.size + m.cards.length >= hand.length) continue;
      m.cards.forEach(c => used.add(c)); out.push(m);
    }
    return out;
  }

  // ---- Spielzustand ----
  let S = null, pen = { p: 0, c: 0 }, sortMode = 'suit', inited = false, starter = 'c';
  const other = w => (w === 'p' ? 'c' : 'p');
  function newMatch() { pen = { p: 0, c: 0 }; starter = 'c'; round(); }
  function round() {
    starter = other(starter);
    const d = fDeck();
    S = { deck: d, disc: [], ph: [], ch: [], melds: [], open: { p: false, c: false }, phase: starter === 'p' ? 'draw' : 'cpu', sel: new Set(), took: null, newId: null, note: '' };
    for (let i = 0; i < 13; i++) { S.ph.push(d.pop()); S.ch.push(d.pop()); }
    S.disc.push(d.pop());
    sortHand(); render();
    if (S.phase === 'cpu') later(cpuTurn, 900);
  }
  function sortHand() {
    const so = { h: 0, s: 1, d: 2, c: 3, x: 4 };
    S.ph.sort(sortMode === 'suit' ? (a, b) => so[a.s] - so[b.s] || a.r - b.r : (a, b) => (isJ(a) - isJ(b)) || a.r - b.r || so[a.s] - so[b.s]);
  }
  function drawStock(hand) {
    if (!S.deck.length) { const top = S.disc.pop(); S.deck = shuffle(S.disc); S.disc = [top]; }
    const c = S.deck.pop(); hand.push(c); return c;
  }
  const pendingPts = () => S.melds.filter(m => m.pend).reduce((a, m) => a + m.pts, 0);
  function withdraw() {
    const back = S.melds.filter(m => m.pend);
    back.forEach(m => S.ph.push(...m.cards));
    S.melds = S.melds.filter(m => !m.pend);
    sortHand();
  }

  function render() {
    const me = S.phase === 'draw' || S.phase === 'play';
    $('s4Opp').innerHTML = `<span class="chip">Computer: ${S.ch.length} Karten${S.open.c ? ' · eröffnet' : ''}</span>`;
    const top = S.disc[S.disc.length - 1];
    const piles = `<div class="crow" style="gap:44px;margin-bottom:24px">
      <div class="pile" id="s4Stock" role="button" aria-label="Vom Stapel ziehen">${fEl(null, S.phase === 'draw' ? 'ok glow' : '')}<div class="cnt">${S.deck.length} im Stapel</div></div>
      <div class="pile" id="s4Disc" role="button" aria-label="Ablage nehmen">${top ? fEl(top, S.phase === 'draw' && S.open.p ? 'ok glow' : '') : '<div class="cd" style="border:2px dashed rgba(255,255,255,.3)"></div>'}<div class="cnt">Ablage</div></div></div>`;
    const ml = w => S.melds.map((m, i) => m.own !== w ? '' :
      `<div class="meld${m.pend ? ' pend' : ''}${S.phase === 'play' && S.open.p && !m.pend ? ' tap' : ''}" data-m="${i}">${m.cards.map(c => fEl(c, c.id === S.newId ? 'new' : '')).join('')}</div>`).join('');
    const cm = ml('c'), pm = ml('p');
    $('s4Felt').innerHTML = piles +
      `<div class="mlab">Computer</div><div class="melds">${cm || '<span class="empty">noch nichts ausgelegt</span>'}</div>` +
      `<div class="mlab">Du${!S.open.p && pendingPts() ? ` · Eröffnung ${pendingPts()} / 40` : ''}</div><div class="melds">${pm || '<span class="empty">noch nichts ausgelegt</span>'}</div>`;
    $('s4Me').innerHTML = S.ph.map((c, i) => fEl(c, (me ? 'ok ' : '') + (S.sel.has(c.id) ? 'pick ' : '') + (c.id === S.newId ? 'new' : ''), `data-i="${i}"`)).join('');
    $('s4Me').classList.toggle('wait', !me);
    $('s4P').textContent = pen.p; $('s4C').textContent = pen.c;
    let hint = '';
    if (S.phase === 'draw') hint = S.open.p ? 'Ziehe vom Stapel oder nimm die Ablage' : 'Ziehe eine Karte vom Stapel';
    else if (S.phase === 'play') hint = S.sel.size ? `${S.sel.size} markiert – auslegen, anlegen (Kombination antippen) oder ablegen` : (S.open.p ? 'Karten markieren zum Auslegen/Anlegen – zum Schluss eine ablegen' : 'Markiere Karten für deine Eröffnung (mind. 40 Punkte) – oder lege eine ab');
    else if (S.phase === 'cpu') hint = 'Der Computer ist dran …';
    $('s4Msg').textContent = S.note || hint;
    const n = $('s4Nav');
    if (S.phase === 'play') n.innerHTML = `<button id="s4Meld" ${S.sel.size >= 3 ? '' : 'disabled'}>Auslegen</button><button id="s4Drop" ${S.sel.size === 1 ? '' : 'disabled'}>Ablegen</button>` +
      (S.melds.some(m => m.pend) ? '<button class="ghost" id="s4Back">Zurück</button>' : '') + `<button class="ghost" id="s4Sort">${sortMode === 'suit' ? 'Nach Wert' : 'Nach Farbe'}</button>`;
    else n.innerHTML = `<button id="s4New">Neue Partie</button><button class="ghost" id="s4Sort">${sortMode === 'suit' ? 'Nach Wert' : 'Nach Farbe'}</button><button class="ghost" id="s4Rules">Regeln</button>`;
  }
  const say = t => { S.note = t; render(); setTimeout(() => { if (S && S.note === t) { S.note = ''; render(); } }, 2600); };

  // ---- Spieler ----
  function pDraw(fromDisc) {
    if (S.phase !== 'draw') return;
    if (fromDisc) {
      if (!S.open.p) return say('Die Ablage darfst du erst nach dem Eröffnen nehmen');
      const c = S.disc.pop(); S.ph.push(c); S.took = c; S.newId = c.id;
    } else { const c = drawStock(S.ph); S.newId = c.id; S.took = null; }
    S.phase = 'play'; S.sel.clear(); sortHand(); S.note = ''; render();
  }
  const selCards = () => S.ph.filter(c => S.sel.has(c.id));
  function pMeld() {
    const cs = selCards();
    if (cs.length >= S.ph.length) return say('Behalte eine Karte zum Ablegen');
    const v = check(cs);
    if (!v) return say('Das ist keine gültige Kombination');
    S.ph = S.ph.filter(c => !S.sel.has(c.id)); S.sel.clear();
    S.melds.push({ own: 'p', cards: v.cards, pts: v.pts, pend: !S.open.p });
    if (!S.open.p && pendingPts() >= 40) { S.open.p = true; S.melds.forEach(m => m.pend = false); flash('Aperto!'); }
    S.newId = null; render();
  }
  function pLay(i) {
    const m = S.melds[i]; if (!m || m.pend || !S.open.p || S.phase !== 'play') return;
    const cs = selCards(); if (!cs.length) return say('Markiere zuerst die Karten, die du anlegen willst');
    if (cs.length >= S.ph.length) return say('Behalte eine Karte zum Ablegen');
    const v = check(m.cards.concat(cs)); if (!v) return say('Das passt nicht an diese Kombination');
    m.cards = v.cards; m.pts = v.pts;
    S.ph = S.ph.filter(c => !S.sel.has(c.id)); S.sel.clear(); render();
  }
  function pDrop() {
    const cs = selCards(); if (cs.length !== 1) return;
    const c = cs[0];
    if (S.took && c.id === S.took.id && S.ph.length > 1) return say('Die gerade genommene Ablage darfst du nicht sofort wieder ablegen');
    if (S.melds.some(m => m.pend)) { withdraw(); S.note = 'Unter 40 Punkten – deine Kombinationen gehen zurück auf die Hand'; }
    S.ph = S.ph.filter(x => x !== c); S.disc.push(c); S.sel.clear(); S.newId = null;
    if (!S.ph.length) return endRound('p');
    S.phase = 'cpu'; render(); later(cpuTurn, 900);
  }

  // ---- Computer ----
  function cpuTurn() {
    if (S.phase !== 'cpu') return;
    const top = S.disc[S.disc.length - 1];
    let took = null;
    if (S.open.c && top && !isJ(top) && (S.melds.some(m => check(m.cards.concat(top))) || cands(S.ch.concat(top)).some(m => m.cards.includes(top)))) {
      took = S.disc.pop(); S.ch.push(took); S.note = 'Der Computer nimmt die Ablage';
    } else { drawStock(S.ch); S.note = 'Der Computer zieht vom Stapel'; }
    render();
    later(() => {
      let did = false;
      const ms = pick(cands(S.ch), S.ch);
      if (S.open.c || ms.reduce((a, m) => a + m.pts, 0) >= 40) {
        if (ms.length) {
          if (!S.open.c) flash('Aperto!');
          S.open.c = true;
          for (const m of ms) { S.ch = S.ch.filter(c => !m.cards.includes(c)); S.melds.push({ own: 'c', cards: m.cards, pts: m.pts, pend: false }); did = true; }
        }
      }
      if (S.open.c) {
        let again = true;
        while (again && S.ch.length > 1) {
          again = false;
          for (const c of S.ch) {
            if (S.ch.length <= 1) break;
            const m = S.melds.find(m => !m.pend && check(m.cards.concat(c)));
            if (m) { const v = check(m.cards.concat(c)); m.cards = v.cards; m.pts = v.pts; S.ch = S.ch.filter(x => x !== c); again = did = true; S.newId = c.id; break; }
          }
        }
      }
      if (did) { S.note = 'Der Computer legt aus'; render(); }
      later(() => cpuDiscard(took), did ? 900 : 300);
    }, 800);
  }
  function cpuDiscard(took) {
    const H = S.ch;
    let best = null, bs = Infinity;
    for (const c of H) {
      if (isJ(c) && H.length > 1) continue;
      if (took && c === took && H.length > 1) continue;
      let keep = 0;
      for (const o of H) if (o !== c && !isJ(o)) { if (o.r === c.r && o.s !== c.s) keep += 3; if (o.s === c.s && Math.abs(o.r - c.r) <= 2 && o.r !== c.r) keep += 2; }
      const sc = keep * 10 - sv(c.r);
      if (sc < bs) { bs = sc; best = c; }
    }
    best = best || H[0];
    S.ch = H.filter(c => c !== best); S.disc.push(best);
    S.note = 'Der Computer legt ab'; S.newId = null;
    if (!S.ch.length) { render(); return later(() => endRound('c'), 600); }
    S.phase = 'draw'; render();
    setTimeout(() => { if (S.phase === 'draw' && S.note === 'Der Computer legt ab') { S.note = ''; render(); } }, 1500);
  }

  // ---- Rundenende ----
  function endRound(w) {
    S.phase = 'over';
    if (S.melds.some(m => m.pend)) withdraw();
    const loser = other(w), hand = loser === 'p' ? S.ph : S.ch;
    const pts = hand.reduce((a, c) => a + sv(c.r), 0) + (S.open[loser] ? 0 : 0);
    pen[loser] += pts; render();
    if (w === 'p') flash('Chiuso!');
    const tbl = `<table><tr><th></th><th>Du</th><th>CPU</th></tr><tr><td>Strafpunkte dieser Runde</td><td>${loser === 'p' ? pts : 0}</td><td>${loser === 'c' ? pts : 0}</td></tr><tr class="sum"><td>Gesamt</td><td>${pen.p}</td><td>${pen.c}</td></tr></table>`;
    if (pen.p >= 101 || pen.c >= 101) {
      const won = pen.c >= 101;
      dialog(won ? 'Hai vinto!' : 'Peccato!', tbl + `<p>${won ? 'Der Computer hat 101 Strafpunkte erreicht – du gewinnst die Partie.' : 'Du hast 101 Strafpunkte erreicht – der Computer gewinnt.'}</p>`, [['Neue Partie', newMatch], ['Menü', () => go('hub'), 1]]);
    } else dialog(w === 'p' ? 'Runde gewonnen!' : 'Runde verloren', tbl + '<p>Wer zuerst 101 Strafpunkte hat, verliert die Partie.</p>', [['Nächste Runde', round]]);
  }

  // ---- Bedienung ----
  $('s4Me').addEventListener('click', e => {
    const el = e.target.closest('.cd'); if (!el || S.phase !== 'play') return;
    const c = S.ph[+el.dataset.i]; if (!c) return;
    S.sel.has(c.id) ? S.sel.delete(c.id) : S.sel.add(c.id); S.note = ''; render();
  });
  $('s4Felt').addEventListener('click', e => {
    if (e.target.closest('#s4Stock')) return pDraw(false);
    if (e.target.closest('#s4Disc')) return pDraw(true);
    const m = e.target.closest('.meld'); if (m) pLay(+m.dataset.m);
  });
  $('s4Nav').addEventListener('click', e => {
    const id = e.target.id;
    if (id === 's4Meld') pMeld();
    else if (id === 's4Drop') pDrop();
    else if (id === 's4Back') { withdraw(); render(); }
    else if (id === 's4Sort') { sortMode = sortMode === 'suit' ? 'rank' : 'suit'; sortHand(); render(); }
    else if (id === 's4New') dialog('Neue Partie?', '<p>Der Punktestand wird zurückgesetzt.</p>', [['Ja', newMatch], ['Abbrechen', null, 1]]);
    else if (id === 's4Rules') dialog('Scala 40', `<div class="rules">
      <p>Jeder bekommt 13 Karten. In deinem Zug <b>ziehst</b> du eine Karte (Stapel antippen), kannst Kombinationen <b>auslegen</b> und legst zum Schluss eine Karte <b>ab</b>.</p>
      <p><b>Scala:</b> mindestens 3 Karten in Folge, gleiche Farbe (A-2-3 oder Q-K-A). <b>Tris/Poker:</b> 3 oder 4 gleiche Werte in verschiedenen Farben. Ein <b>Jolly</b> ersetzt eine Karte, höchstens einer pro Kombination.</p>
      <p><b>Eröffnen:</b> Deine ersten Kombinationen müssen zusammen mindestens <b>40 Punkte</b> ergeben (Bilder 10, Ass 11 bzw. 1 in A-2-3). Erst danach darfst du anlegen und die Ablage nehmen.</p>
      <p><b>Anlegen:</b> Karten markieren, dann eine ausgelegte Kombination antippen – auch die des Computers.</p>
      <p>Wer zuerst alle Karten los ist, gewinnt die Runde. Der andere bekommt die Werte seiner Handkarten als Strafpunkte (Jolly 25). Bei 101 Strafpunkten ist die Partie verloren.</p></div>`, [['Verstanden', null]]);
  });

  window.s40Card = fEl;
  G.scala40 = { open() { if (!inited) { inited = true; newMatch(); } } };
})();
