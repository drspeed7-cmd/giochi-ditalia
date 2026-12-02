// ===== Menü =====
(function () {
  const pos = (arr) => arr.map(([html, x, y, r]) => html.replace('class="cd ', `style="left:${x}px;top:${y}px;transform:rotate(${r}deg)" class="cd `)).join('');
  const tile = k => `<div class="cd" style="aspect-ratio:40/54;background:linear-gradient(150deg,#fffaf0,#f3e8cf);border-radius:6px;box-shadow:3px 3px 0 #d7c49a">${window.mjFace(k)}</div>`;
  const GAMES = [
    { id: 'mahjong', name: 'Mahjong', tag: 'Solitär · Steine', text: 'Paare freier Steine finden – mit Denari, Bastoni, Coppe und den italienischen Winden.',
      pic: tile(0).replace('class="cd"', 'class="cd" style="left:6px;top:14px;transform:rotate(-8deg);aspect-ratio:40/54;background:linear-gradient(150deg,#fffaf0,#f3e8cf);border-radius:6px;box-shadow:3px 3px 0 #d7c49a"') +
           tile(29).replace('class="cd"', 'class="cd" style="left:38px;top:8px;transform:rotate(7deg);aspect-ratio:40/54;background:linear-gradient(150deg,#fffaf0,#f3e8cf);border-radius:6px;box-shadow:3px 3px 0 #d7c49a"') },
    { id: 'scopa', name: 'Scopa', tag: 'Kartenspiel · gegen den Computer', text: 'Karten vom Tisch fegen, Denari sammeln und den Settebello holen.',
      pic: pos([[cardEl({ s: 'd', r: 7, id: 'd7' }, ''), 6, 4, -10], [cardEl({ s: 'c', r: 1, id: 'c1' }, ''), 38, 8, 8]]) },
    { id: 'briscola', name: 'Briscola', tag: 'Kartenspiel · gegen den Computer', text: 'Der Klassiker in jeder Bar: Stiche holen, Trumpf clever einsetzen, mehr als 60 Punkte.',
      pic: pos([[cardEl({ s: 's', r: 10, id: 's10' }, ''), 6, 6, -9], [cardEl({ s: 'b', r: 3, id: 'b3' }, ''), 38, 6, 9]]) },
    { id: 'scala40', name: 'Scala 40', tag: 'Rommé · gegen den Computer', text: 'Scale und Tris sammeln, mit 40 Punkten eröffnen und als Erster alle Karten loswerden.',
      pic: pos([[s40Card({ s: 'h', r: 7, id: 'h7' }), 0, 8, -14], [s40Card({ s: 'h', r: 8, id: 'h8' }), 22, 4, 0], [s40Card({ s: 'h', r: 9, id: 'h9' }), 44, 8, 14]]) },
    { id: 'settemezzo', name: 'Sette e mezzo', tag: 'Kartenspiel · gegen den Banco', text: 'So nah wie möglich an 7½ – aber bloß nicht darüber.',
      pic: pos([[cardEl({ s: 'c', r: 7, id: 'c7' }, ''), 6, 6, -9], [cardEl({ s: 'd', r: 9, id: 'd9' }, ''), 38, 6, 9]]) }
  ];
  $('games').innerHTML = GAMES.map(g => `<button class="game" data-go="${g.id}"><div class="pic">${g.pic}</div><div><h3>${g.name}</h3><p>${g.text}</p><span class="tag">${g.tag}</span></div></button>`).join('');
  go(location.hash.slice(1) || 'hub');
})();
