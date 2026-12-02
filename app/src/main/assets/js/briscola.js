// ===== Briscola: 2 Spieler, 120 Punkte, wer mehr als 60 hat, gewinnt =====
(function () {
  const PTS = { 1: 11, 3: 10, 10: 4, 9: 3, 8: 2 };
  const ORD = { 1: 10, 3: 9, 10: 8, 9: 7, 8: 6, 7: 5, 6: 4, 5: 3, 4: 2, 2: 1 };
  const pt = c => PTS[c.r] || 0;
  let S = null, lock = true, first = 'c', inited = false;

  const other = w => (w === 'p' ? 'c' : 'p');
  const turn = () => (S.tbl.length ? other(S.tbl[0].who) : S.lead);
  const beats = (a, b) => (b.s === a.s ? ORD[b.r] > ORD[a.r] : b.s === S.tr.s);

  function start() {
    first = other(first);
    const d = newDeck();
    S = { deck: d, tr: d[0], ph: [], ch: [], pp: 0, cp: 0, lead: first, tbl: [], last: null };
    for (let i = 0; i < 3; i++) { S.ph.push(d.pop()); S.ch.push(d.pop()); }
    lock = S.lead === 'c';
    render();
    if (lock) later(cpu, 800);
  }

  function render() {
    $('brOpp').innerHTML = backs(S.ch.length);
    const pile = S.deck.length
      ? `<div class="pile">${S.deck.length > 1 ? cardEl(null) : ''}<div class="tr" style="${S.deck.length > 1 ? '' : 'position:static;transform:none'}">${cardEl(S.tr)}</div><div class="cnt">${S.deck.length} im Stapel</div></div>`
      : `<div class="chip">Briscola: ${SUIT_NAME[S.tr.s]}</div>`;
    const played = S.tbl.map(t => cardEl(t.c, 'new', `title="${t.who === 'p' ? 'Du' : 'CPU'}"`)).join('');
    $('brMid').innerHTML = pile + `<div class="crow" style="gap:10px">${played}</div>`;
    const my = !lock && turn() === 'p';
    $('brMe').innerHTML = S.ph.map((c, i) => cardEl(c, my ? 'ok' : '', `data-i="${i}"`)).join('');
    $('brMe').classList.toggle('wait', !my);
    $('brP').textContent = S.pp; $('brC').textContent = S.cp;
    $('brMsg').textContent = S.last || (my ? `Du bist dran · Briscola ist ${SUIT_NAME[S.tr.s]}` : 'Der Computer überlegt …');
  }

  function play(who, i) {
    const H = who === 'p' ? S.ph : S.ch;
    const c = H.splice(i, 1)[0];
    S.tbl.push({ who, c }); S.last = null;
    lock = true; render();
    if (S.tbl.length === 2) later(resolve, 1100);
    else if (who === 'p') later(cpu, 750);
    else { lock = false; render(); }
  }

  function resolve() {
    const [a, b] = S.tbl;
    const win = beats(a.c, b.c) ? b.who : a.who, gain = pt(a.c) + pt(b.c);
    if (win === 'p') S.pp += gain; else S.cp += gain;
    S.last = (win === 'p' ? 'Dein Stich' : 'Stich für den Computer') + (gain ? ` (+${gain})` : '');
    S.tbl = [];
    if (S.deck.length) { (win === 'p' ? S.ph : S.ch).push(S.deck.pop()); (win === 'p' ? S.ch : S.ph).push(S.deck.pop()); }
    S.lead = win;
    if (!S.ph.length && !S.ch.length) { render(); return later(end, 600); }
    if (win === 'c') { render(); later(cpu, 900); } else { lock = false; render(); }
  }

  function end() {
    const t = S.pp > 60 ? 'Hai vinto!' : S.pp === 60 ? 'Pareggio' : 'Peccato!';
    const p = S.pp > 60 ? 'Du hast gewonnen.' : S.pp === 60 ? 'Unentschieden, 60 zu 60.' : 'Der Computer hat gewonnen.';
    const w = store.get('br-stats', { w: 0, l: 0 }); if (S.pp > 60) w.w++; else if (S.pp < 60) w.l++; store.set('br-stats', w);
    dialog(t, `<table><tr><th></th><th>Du</th><th>CPU</th></tr><tr class="sum"><td>Punkte</td><td>${S.pp}</td><td>${S.cp}</td></tr></table><p>Bilanz: ${w.w} Siege, ${w.l} Niederlagen</p>`,
      [['Nochmal', start], ['Menü', () => go('hub'), 1]]);
  }

  // einfache, aber ordentliche Computer-Strategie
  function cpu() {
    const H = S.ch, T = S.tr.s;
    const cheap = arr => arr.slice().sort((x, y) => (pt(x) - pt(y)) || ((x.s === T) - (y.s === T)) || (ORD[x.r] - ORD[y.r]))[0];
    const nonT = H.filter(c => c.s !== T);
    let pick;
    if (!S.tbl.length) pick = cheap(nonT.length ? nonT : H);
    else {
      const L = S.tbl[0].c, win = H.filter(c => beats(L, c));
      const winSame = win.filter(c => c.s !== T).sort((x, y) => pt(y) - pt(x));
      const winTr = win.filter(c => c.s === T).sort((x, y) => pt(x) - pt(y) || ORD[x.r] - ORD[y.r]);
      if (winSame.length) pick = winSame[0];
      else if (winTr.length && (pt(L) >= 10 || (pt(L) >= 2 && pt(winTr[0]) === 0))) pick = winTr[0];
      else pick = cheap(nonT.length ? nonT : H);
    }
    play('c', H.indexOf(pick));
  }

  $('brMe').addEventListener('click', e => {
    const el = e.target.closest('.cd'); if (!el || lock || turn() !== 'p') return;
    play('p', +el.dataset.i);
  });
  $('brNew').onclick = () => dialog('Neue Partie?', '<p>Die laufende Partie wird abgebrochen.</p>', [['Ja', start], ['Abbrechen', null, 1]]);
  $('brRules').onclick = () => dialog('Briscola', `<div class="rules">
    <p>Jeder hat 3 Karten. Die aufgedeckte Karte unter dem Stapel bestimmt die <b>Briscola</b> (Trumpffarbe).</p>
    <p>Abwechselnd wird eine Karte gespielt, es gibt keinen Farbzwang. Den Stich gewinnt die höhere Karte der ausgespielten Farbe, außer es liegt eine Briscola – die sticht alles. Danach zieht jeder nach, der Gewinner zuerst.</p>
    <p><b>Rangfolge und Punkte:</b> Asso 11, Tre 10, Re 4, Cavallo 3, Fante 2, dann 7, 6, 5, 4, 2 ohne Punkte.</p>
    <p>Insgesamt gibt es 120 Punkte. Wer mehr als 60 hat, gewinnt.</p></div>`, [['Verstanden', null]]);

  G.briscola = { open() { if (!inited) { inited = true; start(); } } };
})();
