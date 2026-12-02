// ===== Scopa: 2 Spieler, Partie bis 11 Punkte =====
(function () {
  const PRIM = { 7: 21, 6: 18, 1: 16, 5: 15, 4: 14, 3: 13, 2: 12, 8: 10, 9: 10, 10: 10 };
  let S = null, score = { p: 0, c: 0 }, firstP = false, lock = true, inited = false;

  function newMatch() { score = { p: 0, c: 0 }; firstP = false; round(); }
  function round() {
    firstP = !firstP;
    const d = newDeck();
    S = { deck: d, tbl: [], ph: [], ch: [], pc: [], cc: [], ps: 0, cs: 0, last: null, turn: firstP ? 'p' : 'c', hl: [], note: '' };
    for (let i = 0; i < 4; i++) S.tbl.push(d.pop());
    dealHands();
    lock = S.turn === 'c';
    render();
    if (lock) later(cpu, 900);
  }
  function dealHands() { for (let i = 0; i < 3; i++) { S.ph.push(S.deck.pop()); S.ch.push(S.deck.pop()); } }

  // Fangmöglichkeiten: gleicher Wert hat Vorrang, sonst Summen aus mehreren Karten
  function opts(card, tbl) {
    const same = tbl.filter(t => t.r === card.r);
    if (same.length) return same.map(t => [t]);
    const res = [], n = tbl.length;
    for (let m = 1; m < (1 << n); m++) {
      let sum = 0; const a = [];
      for (let i = 0; i < n; i++) if (m & (1 << i)) { sum += tbl[i].r; a.push(tbl[i]); }
      if (sum === card.r && a.length > 1) res.push(a);
    }
    return res;
  }
  const worth = (arr) => arr.reduce((v, c) => v + 1 + (c.s === 'd' ? 1.5 : 0) + (c.id === 'd7' ? 12 : 0) + (c.r === 7 ? 2.5 : c.r === 6 ? 1 : 0), 0);

  function render() {
    $('scOpp').innerHTML = backs(S.ch.length);
    $('scTbl').innerHTML = S.tbl.length
      ? S.tbl.map(c => cardEl(c, S.hl.includes(c) ? 'cap' : '')).join('')
      : '<div class="who" style="opacity:.7">Der Tisch ist leer</div>';
    const my = !lock && S.turn === 'p';
    $('scMe').innerHTML = S.ph.map((c, i) => cardEl(c, my ? 'ok' : '', `data-i="${i}"`)).join('');
    $('scMe').classList.toggle('wait', !my);
    $('scInfo').innerHTML = `<span class="chip">Stapel ${S.deck.length}</span><span class="chip">Deine Karten ${S.pc.length}</span><span class="chip${S.ps ? ' hl' : ''}">Deine Scope ${S.ps}</span><span class="chip${S.cs ? ' hl' : ''}">CPU-Scope ${S.cs}</span>`;
    $('scP').textContent = score.p; $('scC').textContent = score.c;
    $('scMsg').textContent = S.note || (my ? 'Du bist dran – tippe eine Karte an' : 'Der Computer überlegt …');
  }

  function play(who, i, choice) {
    const H = who === 'p' ? S.ph : S.ch;
    const card = H.splice(i, 1)[0];
    const o = choice ? [choice] : opts(card, S.tbl).sort((x, y) => worth(y) - worth(x));
    lock = true;
    S.tbl.push(card);
    if (o.length) {
      const take = o[0];
      S.hl = take.concat(card);
      S.note = (who === 'p' ? 'Du nimmst ' : 'Der Computer nimmt ') + take.map(c => c.r === 1 ? 'Asso' : FIG[c.r] || c.r).join(' + ');
      render();
      later(() => {
        S.tbl = S.tbl.filter(t => !S.hl.includes(t));
        (who === 'p' ? S.pc : S.cc).push(...S.hl); S.hl = []; S.last = who;
        const lastPlay = !S.deck.length && !S.ph.length && !S.ch.length;
        if (!S.tbl.length && !lastPlay) { if (who === 'p') S.ps++; else S.cs++; flash('Scopa!'); }
        next(who);
      }, 1000);
    } else {
      S.note = who === 'c' ? 'Der Computer legt ' + cardName(card) + ' ab' : '';
      render(); later(() => next(who), 500);
    }
  }
  function next(who) {
    S.turn = who === 'p' ? 'c' : 'p';
    if (!S.ph.length && !S.ch.length) {
      if (S.deck.length) dealHands();
      else return endRound();
    }
    if (S.turn === 'c') { render(); later(cpu, 900); } else { lock = false; S.note = S.note && S.note.startsWith('Der Computer') ? S.note : ''; render(); }
  }

  function prim(arr) {
    let t = 0;
    for (const s of SUITS) { const v = arr.filter(c => c.s === s).map(c => PRIM[c.r]); if (!v.length) return 0; t += Math.max(...v); }
    return t;
  }
  function endRound() {
    if (S.tbl.length && S.last) (S.last === 'p' ? S.pc : S.cc).push(...S.tbl);
    S.tbl = []; render();
    const rows = [], pts = { p: 0, c: 0 };
    const cmp = (name, a, b) => { const w = a > b ? 'p' : b > a ? 'c' : null; if (w) pts[w]++; rows.push([name, a, b, w]); };
    cmp('Karten', S.pc.length, S.cc.length);
    cmp('Denari', S.pc.filter(c => c.s === 'd').length, S.cc.filter(c => c.s === 'd').length);
    const sb = S.pc.some(c => c.id === 'd7');
    rows.push(['Settebello', sb ? 1 : 0, sb ? 0 : 1, sb ? 'p' : 'c']); pts[sb ? 'p' : 'c']++;
    cmp('Primiera', prim(S.pc), prim(S.cc));
    rows.push(['Scope', S.ps, S.cs, null]); pts.p += S.ps; pts.c += S.cs;
    score.p += pts.p; score.c += pts.c;
    const tbl = '<table><tr><th></th><th>Du</th><th>CPU</th></tr>' +
      rows.map(([n, a, b, w]) => `<tr><td>${n}</td><td>${w === 'p' ? '<b>' + a + '</b>' : a}</td><td>${w === 'c' ? '<b>' + b + '</b>' : b}</td></tr>`).join('') +
      `<tr class="sum"><td>Punkte dieser Runde</td><td>${pts.p}</td><td>${pts.c}</td></tr><tr class="sum"><td>Gesamt</td><td>${score.p}</td><td>${score.c}</td></tr></table>`;
    $('scP').textContent = score.p; $('scC').textContent = score.c;
    const over = (score.p >= 11 || score.c >= 11) && score.p !== score.c;
    if (over) {
      const won = score.p > score.c;
      dialog(won ? 'Hai vinto!' : 'Peccato!', tbl + `<p>${won ? 'Du gewinnst die Partie.' : 'Der Computer gewinnt die Partie.'}</p>`, [['Neue Partie', newMatch], ['Menü', () => go('hub'), 1]]);
    } else dialog('Runde vorbei', tbl + '<p>Gespielt wird bis 11 Punkte.</p>', [['Nächste Runde', round]]);
  }

  function cpu() {
    const H = S.ch;
    let best = -1, bi = 0;
    H.forEach((c, i) => {
      const o = opts(c, S.tbl);
      if (!o.length) return;
      const top = o.sort((x, y) => worth(y) - worth(x))[0];
      let v = 10 + worth(top.concat(c));
      if (top.length === S.tbl.length) v += 25; // Scopa!
      if (v > best) { best = v; bi = i; }
    });
    if (best < 0) {
      // ablegen: wertvolle Karten behalten, keine leichte Scopa anbieten
      const sum = S.tbl.reduce((a, c) => a + c.r, 0);
      let low = Infinity;
      H.forEach((c, i) => {
        let r = c.r + (c.s === 'd' ? 4 : 0) + (c.r === 7 ? 8 : 0) + (c.id === 'd7' ? 30 : 0);
        if (sum + c.r <= 10) r += 6;
        if (r < low) { low = r; bi = i; }
      });
    }
    play('c', bi);
  }

  $('scMe').addEventListener('click', e => {
    const el = e.target.closest('.cd'); if (!el || lock || S.turn !== 'p') return;
    const i = +el.dataset.i, card = S.ph[i], o = opts(card, S.tbl);
    S.note = '';
    if (o.length > 1) {
      const lbl = a => a.map(c => (c.r === 1 ? 'Asso' : FIG[c.r] || c.r) + ' ' + SUIT_NAME[c.s]).join(' + ');
      lock = true;
      dialog('Was nimmst du?', `<p>Mit ${esc(cardName(card))} kannst du mehrere Kombinationen nehmen.</p>`,
        o.map(a => [lbl(a), () => play('p', i, a)]).concat([['Andere Karte', () => { lock = false; render(); }, 1]]));
      return;
    }
    play('p', i);
  });
  $('scNew').onclick = () => dialog('Neue Partie?', '<p>Der Punktestand wird zurückgesetzt.</p>', [['Ja', newMatch], ['Abbrechen', null, 1]]);
  $('scRules').onclick = () => dialog('Scopa', `<div class="rules">
    <p>Auf dem Tisch liegen 4 Karten, jeder hat 3 auf der Hand. Spiele eine Karte: Liegt eine Karte <b>gleichen Werts</b> auf dem Tisch, nimmst du sie. Sonst darfst du mehrere Karten nehmen, deren <b>Summe</b> dem Wert entspricht (Fante 8, Cavallo 9, Re 10). Passt nichts, bleibt die Karte liegen.</p>
    <p>Räumst du den Tisch komplett ab, ist das eine <b>Scopa</b> und bringt einen Punkt.</p>
    <p><b>Am Ende jeder Runde</b> gibt es je einen Punkt für: die meisten Karten, die meisten Denari, den Settebello (7 di Denari) und die beste Primiera. Gespielt wird bis 11.</p></div>`, [['Verstanden', null]]);

  G.scopa = { open() { if (!inited) { inited = true; newMatch(); } } };
})();
