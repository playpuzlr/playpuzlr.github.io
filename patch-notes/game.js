{
const $ = id => document.getElementById(id), cv = $('cv'), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches || PUZLR.read('puzlr:settings')?.motion === false, KEY = 'patchnotes:run';
const FRESH = () => ({b:{gravity:7,jump:3,speed:3,size:5,floor:0,boing:0,goose:0,double:0},title:'my cool game',open:1,shoos:0,sat:-1,runs:0,seen:{},won:false});
let G = FRESH(); try { const o = JSON.parse(localStorage.getItem(KEY)); if (o?.b && !o.won) G = {...G,...o}; } catch {} const save = () => { try { localStorage.setItem(KEY,JSON.stringify(G)); } catch {} };
let s, clock = 0, hold = 0, bits = [], shake = 0, said = '', settled = false, fresh = -1;

/* ---------- drawing, in tiles ---------- */
const box = (x,y,w,h,c,r=0) => { g.fillStyle = c; g.beginPath(); r ? g.roundRect(x,y,w,h,r) : g.rect(x,y,w,h); g.fill(); }, INK = '#17200a';
function tile(c,x,y){
  const t = clock, b = s.b;
  if (c === '#' || c === 'B' && b.floor){ const top = !'#B'.includes(at(x,y-1)) || y === 0, loft = y < 10; box(x-.01,y-.01,1.02,1.02,loft ? '#8d7bd8' : '#a9693f'); if (loft){ if ((x+y)%2) box(x+.14,y+.24,.72,.54,'#7b69c6',.08); if (top) box(x-.01,y-.01,1.02,.2,'#b9acf2'); } else { box(x+.15+((x*7)%5)*.1,y+.5+((x*3+y)%3)*.12,.16,.12,'#8d5432',.05); if (top) box(x-.01,y-.01,1.02,.3,'#5fc26a'); } if (c === 'B') box(x+.3,y+.42,.4,.4,'#ffd35c',.08); return; }
  if (c === 'B'){ for (let i=0;i<4;i++) for (let j=0;j<4;j++) if ((i+j)%2 && (Math.floor(t*6)+i*3+j*5+x)%7) box(x+i*.25,y+j*.25,.25,.25,(i+x)%2 ? '#ff4fd8' : INK); return; }
  if (c === '^'){ if (b.boing){ box(x+.02,y+.3,.96,.2,x%2 ? '#ff6b5e' : '#fffbea',.08); box(x+.2,y+.5,.12,.5,INK); box(x+.68,y+.5,.12,.5,INK); } else { g.fillStyle = '#e6ecf2'; for (const k of [0,.5]){ g.beginPath(); g.moveTo(x+k,y+1); g.lineTo(x+k+.25,y+.12); g.lineTo(x+k+.5,y+1); g.fill(); } } }
}
function gooseAt(cx,b,k,f,mad){ g.save(); g.translate(cx,b); g.scale(k*f,k); box(-.36,-.5,.68,.42,'#fff',.2); box(.16,-.86,.16,.5,'#fff',.08); box(.1,-.94,.3,.24,'#fff',.1); box(.38,-.85,.2,.1,'#ff9d3c',.04); box(-.14,-.1,.07,.1,'#ff9d3c'); box(.08,-.1,.07,.1,'#ff9d3c'); box(.26,-.86,.05,.06,INK); if (mad){ g.strokeStyle = INK; g.lineWidth = .045; g.beginPath(); g.moveTo(.16,-.97); g.lineTo(.34,-.89); g.stroke(); } g.restore(); }
function hero(){
  const p = s.p, z = p.h/.92, wz = p.w/.72, air = !p.ground, st = air ? 1.08 : 1+Math.sin(clock*18)*.03; g.save(); g.translate(p.x+p.w/2,p.y+p.h); g.scale(wz*(2-st),z*st);
  const k = air ? .1 : Math.sin(clock*18)*.12; box(-.2+k,-.16,.14,.16,INK,.03); box(.07-k,-.16,.14,.16,INK,.03); box(-.36,-.92,.72,.8,'#ff7f6e',.16); box(-.36,-.92,.72,.16,'#ffd35c',.08);
  if (s.over === 'dead'){ g.strokeStyle = INK; g.lineWidth = .06; for (const x of [-.02,.22]){ g.beginPath(); g.moveTo(x-.07,-.62); g.lineTo(x+.07,-.48); g.moveTo(x+.07,-.62); g.lineTo(x-.07,-.48); g.stroke(); } } else { box(-.08,-.64,.13,.17,'#fff',.05); box(.16,-.64,.13,.17,'#fff',.05); box(-.01,-.6,.06,.1,INK,.02); box(.23,-.6,.06,.1,INK,.02); }
  box(0,-.38,.2,s.over === 'win' ? .1 : .05,INK,.02); g.restore();
}
function paint(){
  const w = cv.clientWidth, dpr = Math.min(3,devicePixelRatio||1), px = Math.round(w*dpr); if (cv.width !== px){ cv.width = px; cv.height = Math.round(px*11/24); }
  const k = cv.width/24; g.setTransform(k,0,0,k,shake ? (Math.random()-.5)*shake*k*.3 : 0,0); box(-1,-1,27,13,'#a5e4ff'); for (const [x,y,z] of [[3,2,1],[9.5,1.2,1.2],[19.5,2.4,1]]){ const q = (x+clock*.15)%27-1.5; box(q,y,2.4*z,.6*z,'#fff',.3*z); box(q+.5*z,y-.4*z,1.2*z,.8*z,'#fff',.4*z); }
  g.fillStyle = '#17200a99'; g.font = '700 .78px "Pixelify Sans",Figtree,sans-serif'; g.textAlign = 'left'; g.fillText(G.title.slice(0,26),.45,.95);
  for (let y=0;y<H;y++) for (let x=0;x<W;x++) if (AT[y][x] !== '.' && 'B#^'.includes(AT[y][x])) tile(AT[y][x],x,y);
  COINS.forEach(([x,y],i) => { if (s.coins[i]) return; const q = Math.abs(Math.cos(clock*2.6+i)); box(x+.5-.34*q-.05,y+.12,.68*q+.1,.78,INK,.34); box(x+.5-.34*q+.02,y+.19,Math.max(.03,.68*q-.04),.64,'#ffd35c',.3); });
  box(23.35,7.6,.1,2.4,INK); const f = Math.sin(clock*5)*.06; g.fillStyle = '#ff6b5e'; g.beginPath(); g.moveTo(23.36,7.65); g.lineTo(22.45,8.02+f); g.lineTo(23.36,8.4); g.fill();
  const e = s.goose; gooseAt(e.x+e.w/2,e.y+e.h,e.h/.94,s.b.goose ? -1 : e.d,!s.b.goose); if (s.b.goose){ g.fillStyle = '#ff6b5e'; g.font = '.6px sans-serif'; g.textAlign = 'center'; g.fillText('♥',e.x+e.w/2,e.y-.12+Math.sin(clock*4)*.07); }
  hero(); for (const b of bits){ g.globalAlpha = Math.max(0,b.l); box(b.x,b.y,.18,.18,b.c); g.globalAlpha = 1; }
}

/* ---------- sound ---------- */
let ac; const note = (f,at_,len,v=.07,type='square') => { const loud = PUZLR.sound.level('fx'); if (!loud) return; v *= loud; try { ac ||= new (window.AudioContext||window.webkitAudioContext)(); if (ac.state !== 'running') { ac.resume(); if (!ac.currentTime) return; } const o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime+at_; o.type = type; o.frequency.value = f; a.gain.setValueAtTime(v,t); a.gain.exponentialRampToValueAtTime(.0001,t+len); o.connect(a).connect(ac.destination); o.start(t); o.stop(t+len+.02); } catch {} };
const honk = () => { note(330,0,.12,.09,'sawtooth'); note(262,.09,.2,.09,'sawtooth'); };

/* ---------- playtest ---------- */
const WHY = {fell:'Fell through the floor',spikes:'Landed on the spikes',goose:'Defeated by a goose',stuck:'Stuck'};
const X = () => ({title:G.title,shoos:G.shoos}), judge = () => TICKETS.slice(0,G.open).map(t => t.ok(s,G.b,X()));
const burst = (x,y,n,c) => { for (let i=0;i<n;i++) bits.push({x,y,vx:(Math.random()-.5)*9,vy:-Math.random()*8,l:1,c:c[i%c.length]}); };
function restart(){ s = world({...G.b}); hold = 0; settled = false; }
function rush(){ while (!s.over) advance(); }
function advance(){ const c = s.coins.join(''), j = s.jumps; step(s); if (s.coins.join('') !== c){ const i = s.coins.findIndex((v,k) => v && c[k] === '0'); burst(COINS[i][0]+.5,COINS[i][1]+.5,8,['#ffd35c','#fff']); note(880,0,.07); note(1320,.06,.16); refresh(); } else if (s.jumps !== j){ note(300,0,.05,.025); refresh(); } if (s.over) settle(); }
function settle(){
  if (settled) return; settled = true; G.runs++; const r = judge(), all = r.every(v => v === true), p = s.p; burst(p.x+p.w/2,Math.min(10,p.y+p.h/2),s.over === 'win' ? 16 : 10,s.over === 'win' ? ['#ff6b5e','#ffd35c','#5fd39a','#fff'] : ['#fff']); if (s.over !== 'win'){ if (!calm) shake = .5; note(196,0,.12,.05); note(147,.1,.2,.05); }
  if (all){ if (G.open < TICKETS.length){ fresh = G.open++; if (TICKETS[fresh].goose && G.sat < 0){ G.sat = 0; land(); } [523,659,784].forEach((f,i) => note(f,i*.08,.16)); save(); dials(); refresh(); return; } if (!G.won) return ship(); }
  save(); refresh();
}
function refresh(){
  const r = judge(), out = r.map((v,i) => ({v,i,t:TICKETS[i]})), rank = o => o.v === false ? 0 : o.v === null ? 1 : 2;
  out.sort((a,b) => (settled ? rank(a)-rank(b) : (last[a.i]??0)-(last[b.i]??0)) || b.i-a.i); if (settled) r.forEach((v,i) => last[i] = v === true ? 2 : 0);
  const html = out.map(({v,i,t}) => { const n = t.note?.(s,G.b,X()) || ''; return `<li class="${v === true ? 'yes' : v === false ? 'no' : ''}${i === fresh ? ' new' : ''}"><i>${v === true ? '✓' : v === false ? '✗' : '…'}</i><div>${n ? `<small>${n}</small>` : ''}<b>${t.t}</b><p><strong>${t.by}:</strong> “${t.say}”</p></div></li>`; }).join(''); if (html !== said){ $('tix').innerHTML = said = html; if (settled && fresh >= 0) fresh = -1; }
  const bad = out.find(o => o.v === false), ok = r.filter(v => v === true).length; $('count').textContent = `${ok} of ${r.length} closed`;
  $('mark').textContent = settled ? bad ? '✗' : '✓' : '▸'; $('mark').style.color = settled ? bad ? '#ff9a90' : '#8fe8b8' : '#ffd35c'; $('state').textContent = !settled ? 'Playtesting…' : s.over !== 'win' && r[0] === false ? WHY[s.why] : bad ? bad.t.t : G.open < TICKETS.length ? 'All closed. Here comes another' : 'All closed. Shipping it!';
}
let last = [], prev = 0, acc = 0;
function tick(t){ const d = Math.min(.05,(t-prev)/1000||0); prev = t; if (!document.hidden){ clock += d; if ($('done').hidden){ acc += d*1.8; while (acc >= DT){ acc -= DT; if (!s.over) advance(); } if (s.over && (hold += d) > 2.2) restart(); } for (const b of bits){ b.vy += 24*d; b.x += b.vx*d; b.y += b.vy*d; b.l -= d*1.1; } bits = bits.filter(b => b.l > 0); shake = Math.max(0,shake-d*2.4); paint(); } requestAnimationFrame(tick); }
cv.onclick = () => s.over ? (restart(),refresh()) : rush();

/* ---------- controls ---------- */
const GOOSE = '<svg viewBox="0 0 112 66" aria-hidden="true"><g stroke="#17200a" stroke-width="3" stroke-linejoin="round"><path d="M30 58v7M48 58v7" stroke="#ff9d3c" stroke-width="5"/><path d="M12 34c8 4 20 0 32 2 10 2 14-2 14-10V16c0-8 6-13 13-13s12 5 12 11v18c0 18-14 27-32 27-20 0-36-8-39-25Z" fill="#fff"/><path d="m82 11 17 5-16 5Z" fill="#ff9d3c"/></g><circle cx="74" cy="12" r="2.600"/><path d="M67 5l9 3" stroke="#17200a" stroke-width="2.600" stroke-linecap="round"/><path d="M28 40c8 8 20 8 28 2" fill="none" stroke="#c9c4ad" stroke-width="3" stroke-linecap="round"/></svg>';
const SW = {floor:['Solid floor','Speed +2'],boing:['Spikes are trampolines','Gravity −2'],goose:['Friendly goose','Size +2'],double:['Double jump','Jump −2']};
function dials(){ const r = real(G.b), f = document.activeElement?.dataset, was = f?.d && f.d+f.k; $('dials').innerHTML = DIALS.map((d,i) => { const v = G.b[d], sat = G.sat === i; return `<div class="dial${sat ? ' sat' : ''}"><span>${d}${r[d] !== v ? `<small>really ${r[d]}</small>` : ''}</span><div><button data-d="${d}" data-k="-1" aria-label="${d} down"${v <= 1 || sat ? ' disabled' : ''}>−</button><output aria-label="${d}">${v}</output><button data-d="${d}" data-k="1" aria-label="${d} up"${v >= 9 || sat ? ' disabled' : ''}>+</button></div>${sat ? `<button class="goose" id="shoo" aria-label="Shoo the goose off ${d}">${GOOSE}</button><b class="now">${v}</b>` : ''}</div>`; }).join(''); if (was) $('dials').querySelector(`[data-d="${f.d}"][data-k="${f.k}"]`)?.focus({preventScroll:true}); }
function switches(){ $('sw').innerHTML = SWITCHES.map(k => `<button role="switch" aria-checked="${!!G.b[k]}" data-k="${k}"><i></i><b>${SW[k][0]}</b><small>${G.seen[k] ? SW[k][1] : ''}</small></button>`).join(''); }
const changed = () => { fresh = -1; save(); restart(); dials(); refresh(); };
const land = () => { const d = DIALS[G.sat]; G.b[d] = Math.min(9,G.b[d]+1); honk(); };
$('dials').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'shoo'){ G.sat = (G.sat+1)%4; G.shoos++; land(); changed(); $('shoo').focus({preventScroll:true}); return; } G.b[b.dataset.d] += +b.dataset.k; note(b.dataset.k > 0 ? 560 : 420,0,.05); changed(); };
$('sw').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; G.b[k] = G.b[k] ? 0 : 1; G.seen[k] = 1; note(G.b[k] ? 620 : 360,0,.08); changed(); switches(); $('sw').querySelector(`[data-k="${k}"]`).focus({preventScroll:true}); };
$('name').oninput = e => { G.title = e.target.value; save(); if (settled){ const r = judge(); if (r.every(v => v === true)){ settled = false; settle(); } else refresh(); } else refresh(); };
$('name').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };

/* ---------- the end, and starting over ---------- */
function ship(){ G.won = true; save(); refresh(); [523,659,784,1047,784,1047].forEach((f,i) => note(f,i*.11,.24)); $('name').blur(); setTimeout(() => { $('doneT').textContent = `“${G.title.trim()}” is live!`; $('doneP').textContent = `All ${TICKETS.length} tickets closed in ${G.runs} playtests.`; $('revs').innerHTML = [0,4,7,9].map(i => TICKETS[i]).map(t => `<li><b>${t.by}</b> <span class="st" aria-label="5 stars">★★★★★</span><p>${t.rev}</p></li>`).join(''); $('done').hidden = false; $('share').focus({preventScroll:true}); },1300); }
$('share').onclick = async () => { const t = `Patch Notes 🛠️\nI shipped “${G.title.trim()}”\n${TICKETS.length} tickets closed in ${G.runs} playtests. The goose helped.\n${location.href.split(/[?#]/)[0]}`; try { await navigator.clipboard.writeText(t); $('share').textContent = 'Copied!'; } catch { $('share').textContent = 'Couldn’t copy'; } setTimeout(() => $('share').textContent = 'Copy result',1800); };
const begin = () => { last = []; said = ''; $('name').value = G.title; $('done').hidden = true; restart(); dials(); switches(); refresh(); };
let sure = 0; $('reset').onclick = () => { if (G.open > 1 && Date.now()-sure > 4000){ sure = Date.now(); $('reset').textContent = 'Tap again to lose everything'; setTimeout(() => $('reset').textContent = 'Start over',4000); return; } sure = 0; $('reset').textContent = 'Start over'; G = FRESH(); save(); begin(); scrollTo(0,0); };
$('again').onclick = () => { G = FRESH(); save(); begin(); scrollTo(0,0); };
if (PUZLR.TEST) window.__p = {get G(){ return G; },get s(){ return s; },rush,restart,changed,judge}; begin(); requestAnimationFrame(tick);
}
