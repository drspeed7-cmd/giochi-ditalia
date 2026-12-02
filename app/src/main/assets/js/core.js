// ===== Gemeinsame Basis: Navigation, Dialog, neapolitanisches Blatt =====
const $ = id => document.getElementById(id);
const G = {};                 // registrierte Spiele: G.name = {open(), title, ...}
let CUR = null;
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const later = (f, ms = 700) => setTimeout(f, ms);
const store = {
  get(k, d) { try { const v = localStorage.getItem('gdi-' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('gdi-' + k, JSON.stringify(v)); } catch (e) {} }
};

function go(v) {
  if (!document.getElementById('v-' + v)) v = 'hub';
  if (v === CUR) return;
  CUR = v;
  document.querySelectorAll('.view').forEach(e => e.classList.toggle('on', e.id === 'v-' + v));
  closeDlg();
  if (G[v] && G[v].open) G[v].open();
  try { if ((location.hash.slice(1) || 'hub') !== v) location.hash = v === 'hub' ? '' : v; } catch (e) {}
}
window.addEventListener('hashchange', () => go(location.hash.slice(1) || 'hub'));
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });

// ---- Dialog ----
function dialog(title, html, buttons, extra) {
  $('ovT').textContent = title;
  const p = $('ovP'); p.innerHTML = html || '';
  if (extra) p.appendChild(extra);
  const b = $('ovB'); b.innerHTML = '';
  buttons.forEach(([label, fn, ghost]) => {
    const x = document.createElement('button'); x.textContent = label; if (ghost) x.className = 'ghost';
    x.onclick = () => { closeDlg(); fn && fn(); }; b.appendChild(x);
  });
  $('ov').classList.add('on');
}
function closeDlg() { $('ov').classList.remove('on'); }
function flash(text) {
  const f = document.createElement('div'); f.className = 'flash'; f.textContent = text;
  document.body.appendChild(f); setTimeout(() => f.remove(), 1300);
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---- Neapolitanisches Blatt: 40 Karten, Farben Denari, Coppe, Spade, Bastoni, Werte 1–10 (8 Fante, 9 Cavallo, 10 Re) ----
const SUITS = ['d', 'c', 's', 'b'];
const SUIT_NAME = { d: 'Denari', c: 'Coppe', s: 'Spade', b: 'Bastoni' };
const SUIT_COL = { d: '#8a6510', c: '#a51d16', s: '#2a4a8a', b: '#2c5520' };
const FIG = { 8: 'Fante', 9: 'Cavallo', 10: 'Re' };
const cardName = c => (c.r === 1 ? 'Asso' : FIG[c.r] || c.r) + ' di ' + SUIT_NAME[c.s];
function newDeck() { const d = []; for (const s of SUITS) for (let r = 1; r <= 10; r++) d.push({ s, r, id: s + r }); return shuffle(d); }

const PIP = {
  d: '<circle r="7" fill="#e0ac2a" stroke="#8a6510" stroke-width="1.4"/><circle r="4.2" fill="none" stroke="#8a6510" stroke-width="1"/><circle r="1.6" fill="#8a6510"/>',
  c: '<path d="M-7-7h14q0 10-7 10t-7-10z" fill="#c8261e" stroke="#7d140e" stroke-width="1"/><path d="M-1.3 3h2.6v4h3.6v2h-9.8v-2h3.6z" fill="#e0ac2a"/>',
  s: '<path d="M-1.6-6h3.2v10h-3.2zM-1.6-6l1.6-4l1.6 4z" fill="#8fb0d4" stroke="#2a4a8a" stroke-width=".8"/><rect x="-5.5" y="4" width="11" height="2.2" rx="1" fill="#e0ac2a"/><rect x="-1.2" y="6.2" width="2.4" height="4" fill="#7a4a1e"/>',
  b: '<rect x="-2.6" y="-9" width="5.2" height="18" rx="2.6" fill="#4f8a3c" stroke="#2c5520" stroke-width="1"/><rect x="-3.2" y="-1.5" width="6.4" height="2.6" rx="1" fill="#7a4a1e"/>'
};
const LAY = {
  1: [[30, 48]], 2: [[30, 27], [30, 69]], 3: [[30, 22], [30, 48], [30, 74]],
  4: [[19, 27], [41, 27], [19, 69], [41, 69]], 5: [[19, 26], [41, 26], [30, 48], [19, 70], [41, 70]],
  6: [[19, 24], [41, 24], [19, 48], [41, 48], [19, 72], [41, 72]], 7: [[19, 22], [41, 22], [30, 35], [19, 48], [41, 48], [19, 74], [41, 74]]
};
const CROWN = '<path d="M-9 0l2-9 4.5 5 2.5-7 2.5 7 4.5-5 2 9z" fill="#e0ac2a" stroke="#8a6510" stroke-width=".8"/>';
const _cardCache = {};
function cardSVG(c) {
  if (_cardCache[c.id]) return _cardCache[c.id];
  const col = SUIT_COL[c.s];
  let body = '';
  if (c.r <= 7) {
    const sc = c.r === 1 ? 2.6 : c.r <= 3 ? 1.35 : 1.1;
    body = LAY[c.r].map(([x, y]) => `<g transform="translate(${x} ${y}) scale(${sc})">${PIP[c.s]}</g>`).join('');
  } else {
    const bg = { d: '#fbe7a6', c: '#f6c9c0', s: '#cfe0f2', b: '#d6ebc8' }[c.s];
    body = `<rect x="9" y="15" width="42" height="66" rx="4" fill="${bg}" stroke="${col}" stroke-width="1.2"/>` +
      (c.r === 10 ? `<g transform="translate(30 27)">${CROWN}</g>` : '') +
      `<text x="30" y="${c.r === 10 ? 52 : 48}" text-anchor="middle" font-family="Cinzel,serif" font-weight="700" font-size="22" fill="${col}">${FIG[c.r][0]}</text>` +
      `<g transform="translate(30 ${c.r === 10 ? 64 : 63}) scale(.9)">${PIP[c.s]}</g>` +
      `<text x="30" y="78" text-anchor="middle" font-family="Cinzel,serif" font-weight="700" font-size="6" fill="${col}">${FIG[c.r].toUpperCase()}</text>`;
  }
  const corner = `<text x="5" y="11" font-family="Cinzel,serif" font-weight="700" font-size="9" fill="${col}">${c.r}</text>` +
    `<text x="55" y="92" text-anchor="end" font-family="Cinzel,serif" font-weight="700" font-size="9" fill="${col}">${c.r}</text>`;
  return _cardCache[c.id] = `<svg viewBox="0 0 60 96" role="img" aria-label="${cardName(c)}"><rect x=".5" y=".5" width="59" height="95" rx="5.5" fill="#fffdf7" stroke="#cdbf9f"/>${corner}${body}</svg>`;
}
const BACK = (() => {
  let d = '';
  for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) d += `<path d="M${10 + x * 10} ${10 + y * 11}l5 5.5-5 5.5-5-5.5z" fill="none" stroke="#d8b45a" stroke-opacity=".7" stroke-width=".8"/><circle cx="${10 + x * 10}" cy="${15.5 + y * 11}" r="1.1" fill="#f3dc95"/>`;
  return `<svg viewBox="0 0 60 96" aria-label="verdeckte Karte"><rect x=".5" y=".5" width="59" height="95" rx="5.5" fill="#fffdf7" stroke="#cdbf9f"/><rect x="4" y="4" width="52" height="88" rx="3.5" fill="#5c0f1f"/><clipPath id="bk"><rect x="5" y="5" width="50" height="86"/></clipPath><g clip-path="url(#bk)">${d}</g><rect x="4" y="4" width="52" height="88" rx="3.5" fill="none" stroke="#d8b45a" stroke-width="1.4"/></svg>`;
})();
const cardEl = (c, cls = '', attr = '') => `<div class="cd ${cls}" ${attr}>${c ? cardSVG(c) : BACK}</div>`;
const backs = n => Array.from({ length: n }, () => cardEl(null)).join('');

// Android-Zurück-Taste: Dialog schließen → Menü → App beenden
window.appBack = () => {
  if ($('ov').classList.contains('on')) { closeDlg(); return true; }
  if (CUR && CUR !== 'hub') { go('hub'); return true; }
  return false;
};
