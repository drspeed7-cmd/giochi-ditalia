// ===== Mahjong all'Italiana =====
(function(){
// ---------- Steine ----------
const K=[]; // {g:group, n:number/name, m:matchKey}
for(const g of ['d','b','c'])for(let n=1;n<=9;n++)K.push({g,n,m:g+n});
['Tramontana','Scirocco','Libeccio','Maestrale'].forEach(n=>K.push({g:'w',n,m:n}));
['Verde','Bianco','Rosso'].forEach(n=>K.push({g:'r',n,m:n}));
['Primavera','Estate','Autunno','Inverno'].forEach(n=>K.push({g:'s',n,m:'s'}));
['Rosa','Giglio','Girasole','Limone'].forEach(n=>K.push({g:'f',n,m:'f'}));

const PIPS={1:[[1,1]],2:[[1,0],[1,2]],3:[[0,0],[1,1],[2,2]],4:[[0,0],[2,0],[0,2],[2,2]],
 5:[[0,0],[2,0],[1,1],[0,2],[2,2]],6:[[0,0],[2,0],[0,1],[2,1],[0,2],[2,2]],7:[[0,0],[2,0],[0,1],[1,1],[2,1],[0,2],[2,2]],
 8:[[0,0],[1,0],[2,0],[0,1],[2,1],[0,2],[1,2],[2,2]],9:[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]]};
const pip={
 d:'<circle r="4.3" fill="#e0ac2a" stroke="#8a6510" stroke-width="1"/><circle r="2.6" fill="none" stroke="#8a6510" stroke-width=".7"/><circle r="1" fill="#8a6510"/>',
 b:'<rect x="-1.7" y="-5.4" width="3.4" height="10.8" rx="1.7" fill="#4f8a3c" stroke="#2c5520" stroke-width=".7"/><rect x="-2.1" y="-1" width="4.2" height="1.6" rx=".6" fill="#7a4a1e"/>',
 c:'<path d="M-4.2-4.5h8.4q0 6.2-4.2 6.2t-4.2-6.2z" fill="#c8261e" stroke="#7d140e" stroke-width=".7"/><path d="M-.8 1.7h1.6v2.4h2.2v1.2h-6v-1.2h2.2z" fill="#e0ac2a"/>'};
const col={d:'#8a6510',b:'#2c5520',c:'#a51d16'};
const svg=b=>`<svg viewBox="0 0 40 54" aria-hidden="true">${b}</svg>`;
const lbl=(t,c='#5a2318')=>`<text x="20" y="50" text-anchor="middle" font-family="Cinzel,serif" font-size="5" font-weight="700" fill="${c}">${t}</text>`;
function face(k){
  const t=K[k];
  if('dbc'.includes(t.g)){
    const s=t.n===1?2:1;
    const P=PIPS[t.n].map(([c,r])=>`<g transform="translate(${t.n===1?20:9+c*11} ${t.n===1?27:14+r*13}) scale(${s})">${pip[t.g]}</g>`).join('');
    return svg(P+`<text x="3" y="8" font-family="Cinzel,serif" font-size="7" font-weight="700" fill="${col[t.g]}">${t.n}</text>`);
  }
  if(t.g==='w')return svg(`<text x="20" y="35" text-anchor="middle" font-family="Cinzel,serif" font-size="26" font-weight="700" fill="#1d2b4a">${t.n[0]}</text>`+lbl(t.n.toUpperCase(),'#1d2b4a').replace('font-size="5"','font-size="4.2"'));
  if(t.g==='r'){
    const c={Verde:'#1f8a4c',Bianco:'#fffaf0',Rosso:'#c8261e'}[t.n];
    return svg(`<rect x="11" y="8" width="18" height="32" rx="2" fill="${c}" stroke="${t.n==='Bianco'?'#2a4a8a':'#00000033'}" stroke-width="${t.n==='Bianco'?2:1}"/>`+(t.n==='Bianco'?'<rect x="14.5" y="11.5" width="11" height="25" rx="1" fill="none" stroke="#2a4a8a" stroke-width=".8"/>':'')+lbl(t.n.toUpperCase()));
  }
  const art={
   Primavera:[0,72,144,216,288].map(a=>`<circle cx="${20+6*Math.cos(a*Math.PI/180)}" cy="${25+6*Math.sin(a*Math.PI/180)}" r="5" fill="#f19bb5"/>`).join('')+'<circle cx="20" cy="25" r="3.5" fill="#f2c230"/>',
   Estate:[...Array(12)].map((_,i)=>{const a=i*Math.PI/6;return `<line x1="${20+9*Math.cos(a)}" y1="${25+9*Math.sin(a)}" x2="${20+14*Math.cos(a)}" y2="${25+14*Math.sin(a)}" stroke="#e8791e" stroke-width="2" stroke-linecap="round"/>`}).join('')+'<circle cx="20" cy="25" r="7.5" fill="#f2c230"/>',
   Autunno:'<path d="M20 10C30 16 31 30 20 40C9 30 10 16 20 10z" fill="#d9661c"/><path d="M20 12V44M20 22l6-4M20 29l-6-4M20 35l6-4" stroke="#7a3410" stroke-width="1.2" fill="none"/>',
   Inverno:[0,60,120].map(a=>`<g transform="rotate(${a} 20 25)" stroke="#3a7bbf" stroke-width="1.8" stroke-linecap="round"><line x1="20" y1="12" x2="20" y2="38"/><path d="M16 15l4 3 4-3M16 35l4-3 4 3" fill="none"/></g>`).join(''),
   Rosa:'<path d="M20 30l-7 9M20 30l6 8" stroke="#3f7a3a" stroke-width="1.5"/><ellipse cx="26" cy="36" rx="4" ry="2" fill="#4f8a3c" transform="rotate(-30 26 36)"/><circle cx="20" cy="22" r="9" fill="#c8261e"/><path d="M20 15a6 6 0 1 1-5 9M20 19a3 3 0 1 1-2 4" stroke="#7d140e" stroke-width="1.2" fill="none"/>',
   Giglio:'<text x="20" y="36" text-anchor="middle" font-size="28" fill="#c8261e">&#x269C;&#xFE0E;</text>',
   Girasole:[...Array(12)].map((_,i)=>`<ellipse cx="20" cy="14" rx="3" ry="6" fill="#f2c230" transform="rotate(${i*30} 20 25)"/>`).join('')+'<circle cx="20" cy="25" r="6" fill="#6b3b14"/>',
   Limone:'<path d="M24 13q6-4 9 0q-5 4-9 0z" fill="#4f8a3c"/><ellipse cx="19" cy="27" rx="12" ry="9" fill="#f6d321" stroke="#c9a40c" transform="rotate(-25 19 27)"/>'
  }[t.n];
  return svg(art+lbl(t.n.toUpperCase(),t.g==='s'?'#2a4a8a':'#8a2a1a'));
}

window.mjFace = face;
function turtle(){
  const P=[],rows=[[1,12],[3,10],[2,11],[1,12],[1,12],[2,11],[3,10],[1,12]];
  rows.forEach(([a,b],y)=>{for(let x=a;x<=b;x++)P.push([x*2,y*2,0])});
  P.push([0,7,0],[26,7,0],[28,7,0]);
  [[1,4,9,1,6],[2,5,8,2,5],[3,6,7,3,4]].forEach(([z,x0,x1,y0,y1])=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)P.push([x*2,y*2,z])});
  P.push([13,7,4]);
  return P;
}
const area=$('mjArea'),board=$('mjBoard');
let T=[],sel=null,hist=[],t0=0,timer=0,cols=15,rows=8,started=false,inited=false;
const alive=()=>T.filter(t=>!t.gone);
function free(t,L){
  let l=false,r=false;
  for(const o of L){if(o===t)continue;
    if(o.z>t.z&&Math.abs(o.x-t.x)<2&&Math.abs(o.y-t.y)<2)return false;
    if(o.z===t.z&&Math.abs(o.y-t.y)<2){if(o.x===t.x-2)l=true;if(o.x===t.x+2)r=true}}
  return !(l&&r);
}
// lösbar verteilen: Paare rückwärts auf gleichzeitig freie Plätze legen
function deal(slots,pairs){
  for(let tries=0;tries<200;tries++){
    const rem=slots.slice(),pp=shuffle(pairs.slice()),out=new Map;let ok=true;
    while(rem.length){
      const f=rem.filter(s=>free(s,rem));
      if(f.length<2){ok=false;break}
      const a=f.splice(rnd(f.length),1)[0],b=f[rnd(f.length)],[k1,k2]=pp.pop();
      out.set(a,k1);out.set(b,k2);rem.splice(rem.indexOf(a),1);rem.splice(rem.indexOf(b),1);
    }
    if(ok)return out;
  }
  return null;
}
function newGame(){
  const portrait=area.clientHeight>area.clientWidth*1.05;
  const pos=turtle().map(([x,y,z])=>portrait?{x:y,y:x,z}:{x,y,z});
  cols=portrait?8:15;rows=portrait?15:8;
  const pairs=[];
  K.forEach((k,i)=>{if(k.g!=='s'&&k.g!=='f')pairs.push([i,i],[i,i])});
  const sI=K.map((k,i)=>k.g==='s'?i:-1).filter(i=>i>=0),fI=K.map((k,i)=>k.g==='f'?i:-1).filter(i=>i>=0);
  for(const g of [shuffle(sI),shuffle(fI)])pairs.push([g[0],g[1]],[g[2],g[3]]);
  const m=deal(pos,pairs);
  board.innerHTML='';
  T=pos.map((p,i)=>{const el=document.createElement('div');el.className='t';el.dataset.i=i;el.innerHTML=face(m.get(p));
    board.appendChild(el);return {...p,k:m.get(p),el,gone:false}});
  sel=null;hist=[];started=false;clearInterval(timer);$('mjTime').textContent='0:00';
  msg('Tippe zwei gleiche, freie Steine an');
  place();update();
}
function place(){
  if(!area.clientWidth)return;
  const W=Math.min(area.clientWidth/(cols+.7),(area.clientHeight-8)/(rows*1.3+.7)),H=W*1.3,d=W*.09;
  const bw=cols*W+d*6,bh=rows*H+d*6;
  board.style.left=(area.clientWidth-bw)/2+'px';board.style.top=Math.max(0,(area.clientHeight-bh)/2)+'px';
  board.style.setProperty('--w',W+'px');board.style.setProperty('--d',d+'px');
  for(const t of T){const s=t.el.style;
    s.width=W+'px';s.height=H+'px';s.left=(4*d+t.x*W/2-t.z*d)+'px';s.top=(4*d+t.y*H/2-t.z*d)+'px';
    s.zIndex=t.z*1000+t.y*30+t.x;}
}
function update(){
  const L=alive();
  for(const t of L)t.el.classList.toggle('blk',!free(t,L));
  $('mjPairs').textContent=L.length/2;
}
function freePair(){
  const L=alive(),seen={};
  for(const t of L){if(!free(t,L))continue;const m=K[t.k].m;if(seen[m])return [seen[m],t];seen[m]=t}
  return null;
}
const fmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function tick(){$('mjTime').textContent=fmt(Math.floor((Date.now()-t0)/1000))}
function msg(s){$('mjMsg').textContent=s}

board.addEventListener('click',e=>{
  const el=e.target.closest('.t');if(!el)return;
  const t=T[el.dataset.i];if(t.gone)return;
  const L=alive();
  if(!free(t,L)){el.classList.remove('no');void el.offsetWidth;el.classList.add('no');return}
  if(!started){started=true;t0=Date.now();timer=setInterval(tick,1000);msg('')}
  T.forEach(o=>o.el.classList.remove('hint'));
  if(sel===t){t.el.classList.remove('sel');sel=null;return}
  if(sel&&K[sel.k].m===K[t.k].m){
    sel.gone=t.gone=true;sel.el.classList.remove('sel');sel.el.classList.add('gone');t.el.classList.add('gone');
    hist.push([sel,t]);sel=null;update();check();return;
  }
  if(sel)sel.el.classList.remove('sel');
  sel=t;t.el.classList.add('sel');
});
function check(){
  const L=alive();
  if(!L.length){
    clearInterval(timer);const s=Math.floor((Date.now()-t0)/1000);const best=store.get('mj-best',null);
    const rec=!best||s<best;if(rec)store.set('mj-best',s);
    dialog('Bravissimo!',`<p>Alle Steine abgeräumt in ${fmt(s)}.${rec?' Neuer Rekord!':' Rekord: '+fmt(best)}</p>`,[['Nochmal',newGame],['Menü',()=>go('hub'),1]]);
  }else if(!freePair()){
    dialog('Che peccato!','<p>Keine Züge mehr möglich. Mischen oder einen Zug zurück?</p>',[['Mischen',reshuffle],['Zurück',undo,1]]);
  }
}
function undo(){
  const p=hist.pop();if(!p)return;
  for(const t of p){t.gone=false;t.el.classList.remove('gone')}
  if(sel){sel.el.classList.remove('sel');sel=null}
  update();
}
function hint(){
  const p=freePair();
  T.forEach(o=>o.el.classList.remove('hint'));
  if(!p){check();return}
  p.forEach(t=>{void t.el.offsetWidth;t.el.classList.add('hint')});
}
function reshuffle(){
  const L=alive();if(!L.length)return;
  const by={};L.forEach(t=>(by[K[t.k].m]=by[K[t.k].m]||[]).push(t.k));
  const pairs=[];Object.values(by).forEach(a=>{for(let i=0;i+1<a.length;i+=2)pairs.push([a[i],a[i+1]])});
  const m=deal(L,pairs);if(!m)return;
  for(const t of L){t.k=m.get(t);t.el.innerHTML=face(t.k);t.el.classList.remove('sel','hint')}
  sel=null;hist=[];update();
}
const applyDim=v=>{board.classList.toggle('dim',v);store.set('mj-dim',v)};
applyDim(store.get('mj-dim',false));
$('mjNew').onclick=()=>{
  const l=document.createElement('label');l.className='chk';
  l.innerHTML='<input type="checkbox"> Blockierte Steine abdunkeln';
  const c=l.querySelector('input');c.checked=board.classList.contains('dim');c.onchange=()=>applyDim(c.checked);
  dialog('Neues Spiel?','<p>Die aktuelle Partie wird beendet.</p>',[['Ja, neu',newGame],['Abbrechen',null,1]],l);
};
$('mjHint').onclick=hint;$('mjUndo').onclick=undo;$('mjShuf').onclick=reshuffle;
const ro=new ResizeObserver(()=>place());ro.observe(area);
G.mahjong={open(){if(!inited){inited=true;requestAnimationFrame(newGame)}else place()}};
})();
