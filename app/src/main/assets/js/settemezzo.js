// ===== Sette e mezzo: gegen den Banco, so nah wie möglich an 7½ =====
(function () {
  let chips = store.get('sm-chips', 100), bet = 10, S = null, inited = false;
  const val = c => (c.r <= 7 ? c.r : 0.5);
  const tot = h => h.reduce((a, c) => a + val(c), 0);
  const f = n => (n % 1 ? (n < 1 ? '' : Math.floor(n)) + '½' : String(n));
  const reale = h => h.length === 2 && tot(h) === 7.5;

  function betPhase(note) {
    if (chips <= 0) { chips = 100; note = 'Neue Chips! Du startest wieder mit 100.'; store.set('sm-chips', chips); }
    bet = Math.max(5, Math.min(bet, chips));
    S = S ? Object.assign(S, { phase: 'bet', note }) : { p: [], b: [], phase: 'bet', note };
    render();
  }
  function deal() {
    const d = newDeck();
    S = { d, p: [d.pop()], b: [d.pop()], phase: 'play', note: '' };
    render();
  }
  function hit() {
    S.p.push(S.d.pop());
    const t = tot(S.p);
    if (t > 7.5) { S.phase = 'done'; render(); return later(() => finish('bust'), 600); }
    if (t === 7.5) { render(); return later(stand, 500); }
    render();
  }
  function stand() {
    S.phase = 'bank'; render();
    const step = () => {
      const pb = tot(S.b), pp = tot(S.p);
      if (pb < pp && pb < 7.5) { S.b.push(S.d.pop()); render(); later(step, 750); }
      else finish(pb > 7.5 ? 'bankbust' : pb >= pp ? (pb === pp ? 'push' : 'lose') : 'win');
    };
    later(step, 700);
  }
  function finish(r) {
    let win = 0, t;
    if (r === 'bust') { win = -bet; t = 'Sballato! Über 7½ – du verlierst ' + bet + '.'; }
    else if (r === 'lose') { win = -bet; t = 'Der Banco gewinnt mit ' + f(tot(S.b)) + '.'; }
    else if (r === 'push') { t = 'Gleichstand – dein Einsatz bleibt.'; }
    else { win = reale(S.p) ? bet * 2 : bet; t = (r === 'bankbust' ? 'Der Banco ist über 7½! ' : 'Gewonnen! ') + (reale(S.p) ? 'Sette e mezzo reale – doppelter Gewinn: +' : '+') + win; }
    if (win > 0 && reale(S.p)) flash('7½!');
    chips += win; store.set('sm-chips', chips);
    S.phase = 'done';
    betPhase(t);
  }

  function render() {
    const hideB = S.phase === 'play';
    $('smBank').innerHTML = S.b.map((c, i) => cardEl(hideB && i === 0 ? null : c, 'new')).join('');
    $('smMe').innerHTML = S.p.map(c => cardEl(c, 'new')).join('');
    $('smBT').textContent = S.b.length ? (hideB ? '?' : f(tot(S.b))) : '';
    $('smPT').textContent = S.p.length ? f(tot(S.p)) : '';
    $('smChips').textContent = chips;
    $('smMid').innerHTML = S.phase === 'bet'
      ? `<div class="big">Einsatz ${bet}</div>`
      : `<div class="chip">Einsatz ${bet}</div>`;
    $('smMsg').textContent = S.note || (S.phase === 'play' ? 'Noch eine Karte – oder stehen bleiben?' : S.phase === 'bank' ? 'Der Banco spielt …' : 'Wähle deinen Einsatz');
    const nav = $('smNav');
    if (S.phase === 'bet') nav.innerHTML = `<button class="ghost" id="smMinus" ${bet <= 5 ? 'disabled' : ''}>− 5</button><button id="smDeal">Austeilen</button><button class="ghost" id="smPlus" ${bet + 5 > chips ? 'disabled' : ''}>+ 5</button><button class="ghost" id="smRules">Regeln</button>`;
    else if (S.phase === 'play') nav.innerHTML = `<button id="smHit">Karte</button><button class="ghost" id="smStand">Stopp</button>`;
    else nav.innerHTML = `<button disabled>Karte</button><button class="ghost" disabled>Stopp</button>`;
  }

  $('smNav').addEventListener('click', e => {
    const id = e.target.id;
    if (id === 'smMinus') { bet = Math.max(5, bet - 5); S.note = ''; render(); }
    else if (id === 'smPlus') { bet = Math.min(chips, bet + 5); S.note = ''; render(); }
    else if (id === 'smDeal') deal();
    else if (id === 'smHit' && S.phase === 'play') hit();
    else if (id === 'smStand' && S.phase === 'play') stand();
    else if (id === 'smRules') dialog('Sette e mezzo', `<div class="rules">
      <p>Ziel ist es, mit deinen Karten möglichst nah an <b>7½</b> heranzukommen, ohne darüber zu gehen.</p>
      <p>Asso bis 7 zählen ihren Wert, Fante, Cavallo und Re zählen je <b>½</b>.</p>
      <p>Ziehe so viele Karten, wie du willst, und tippe dann auf Stopp. Danach spielt der Banco und versucht, dich zu schlagen. Bei Gleichstand bekommst du deinen Einsatz zurück.</p>
      <p><b>Sette e mezzo reale</b> – eine 7 und eine Bildkarte – zahlt doppelt.</p></div>`, [['Verstanden', null]]);
  });

  G.settemezzo = { open() { if (!inited) { inited = true; betPhase(''); } } };
})();
