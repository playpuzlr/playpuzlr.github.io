"use strict";
const $ = id => document.getElementById(id), root = document.documentElement, {read, store, sound} = PUZLR;
const pad = n => String(n).padStart(2,'0');
const today = () => { if (PUZLR.day) return PUZLR.day; const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; };
const dayNo = key => Math.round((Date.parse(key) - Date.parse('2026-12-24'))/864e5) + 1;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || read('puzlr:settings')?.motion === false; root.classList.toggle('calm',calm);
const flat = () => root.dataset.look === 'classic';   /* the plain board, or the night sea */
function rng(str){ let h = 2166136261; for (const c of str){ h ^= c.charCodeAt(0); h = Math.imul(h,16777619); }
  return () => { h = h+0x6D2B79F5|0; let t = Math.imul(h^h>>>15,1|h); t ^= t+Math.imul(t^t>>>7,61|t); return ((t^t>>>14)>>>0)/4294967296; }; }
function shuffle(a,r){ a = a.slice(); for (let i=a.length-1;i>0;i--){ const j = Math.floor(r()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; }
/* ---------- generator: a puzzle is kept only if the logic solver can finish it, so it has one solution ---------- */
const near = (a,b,n) => Math.abs((a/n|0)-(b/n|0)) <= 1 && Math.abs(a%n-b%n) <= 1;
const clash = (a,b,n,reg) => a !== b && ((a/n|0) === (b/n|0) || a%n === b%n || reg[a] === reg[b] || near(a,b,n));
function solvable(n, reg){
  const N = n*n, T = new Uint8Array(N*N), hits = [];
  for (let a=0;a<N;a++) { hits.push([]); for (let b=0;b<N;b++) if (clash(a,b,n,reg)) { T[a*N+b] = 1; hits[a].push(b); } }
  const units = [...Array(3*n)].map(() => []);
  for (let c=0;c<N;c++) { units[c/n|0].push(c); units[n+c%n].push(c); units[2*n+reg[c]].push(c); }
  const state = new Uint8Array(N); /* 0 open, 1 ruled out, 2 lighthouse */
  let placed = 0, moved = true;
  while (moved && placed < n) {
    moved = false;
    for (const u of units) {
      let first = -1, count = 0, done = false;
      for (const c of u) { if (state[c] === 2) { done = true; break; } if (!state[c]) { if (first < 0) first = c; count++; } }
      if (done) continue;
      if (!count) return false;
      if (count === 1) { state[first] = 2; placed++; moved = true; for (const d of hits[first]) if (!state[d]) state[d] = 1; }
      else next: for (const d of hits[first]) {  /* a square that clashes with every place left in a unit is ruled out */
        if (state[d]) continue;
        for (const c of u) if (!state[c] && (c === d || !T[c*N+d])) continue next;
        state[d] = 1; moved = true;
      }
    }
  }
  return placed === n;
}
function generate(n, seed){
  const r = rng(seed);
  for (let attempt=0; attempt<20000; attempt++) {
    let cols;
    do cols = shuffle([...Array(n).keys()], r); while (cols.some((c,i) => i && Math.abs(c-cols[i-1]) < 2));
    const reg = Array(n*n).fill(-1), sol = cols.map((c,i) => i*n+c);
    sol.forEach((c,i) => reg[c] = i);
    const beside = c => [c%n ? c-1 : -1, c%n < n-1 ? c+1 : -1, c-n, c+n].filter(d => d >= 0 && d < n*n);
    const grow = shuffle([...Array(n).keys()], r).map((id,i) => [id, i < 2 ? .15 : .4 + r()]);
    let free = n*n-n;
    while (free) {
      let pick = r()*grow.reduce((s,g) => s+g[1], 0), id = grow[0][0];
      for (const [g,w] of grow) { if ((pick -= w) <= 0) { id = g; break; } }
      const edge = [];
      reg.forEach((v,c) => { if (v === id) beside(c).forEach(d => { if (reg[d] < 0) edge.push(d); }); });
      if (edge.length) { reg[edge[Math.floor(r()*edge.length)]] = id; free--; }
    }
    if (solvable(n, reg)) return {reg, sol};
  }
  return null;
}

/* ---------- sounds: bells, lamps and a foghorn ---------- */
let ctx, out;
const wake = () => { if (!ctx){ const A = window.AudioContext||window.webkitAudioContext; if (!A) return; ctx = new A(); out = ctx.createGain(); const c = ctx.createDynamicsCompressor(); out.connect(c).connect(ctx.destination); sound.watch(() => out.gain.setTargetAtTime(.6*sound.level('fx'),ctx.currentTime,.03)); } if (ctx.state === 'suspended') ctx.resume(); };
const ok = () => ctx && sound.level('fx') > 0;
function tone(f,at,len,vol,{type='sine',to,rise=.004}={}){ const t = ctx.currentTime+at, o = ctx.createOscillator(), a = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f,t); if (to) o.frequency.exponentialRampToValueAtTime(to,t+len); a.gain.setValueAtTime(.0001,t); a.gain.exponentialRampToValueAtTime(vol,t+rise); a.gain.exponentialRampToValueAtTime(.0001,t+len); o.connect(a).connect(out); o.start(t); o.stop(t+len+.05); }
function noise(at,len,f,vol,q=1,to){ const t = ctx.currentTime+at, m = ctx.sampleRate*len|0, b = ctx.createBuffer(1,m,ctx.sampleRate), d = b.getChannelData(0); for (let i=0;i<m;i++) d[i] = Math.random()*2-1; const s = ctx.createBufferSource(), c = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = b; c.type = 'bandpass'; c.frequency.setValueAtTime(f,t); if (to) c.frequency.exponentialRampToValueAtTime(to,t+len); c.Q.value = q; a.gain.setValueAtTime(vol,t); a.gain.exponentialRampToValueAtTime(.0001,t+len); s.connect(c).connect(a).connect(out); s.start(t); }
const SCALE = [392,440,494,587,659,784,880,988];
const bell = (f,at=0,v=.16) => { tone(f,at,1.1,v); tone(f*2.4,at,.5,v*.35); tone(f*3.9,at,.22,v*.2); };
const horn = (f,at,len,v) => { [1,1.5,2].forEach((m,i) => tone(f*m,at,len,v/(i+1),{type:'triangle',rise:.09})); };
const sfx = {
  cross(){ if (ok()){ noise(0,.03,2400,.3,3); tone(520,0,.05,.07,{type:'triangle',to:400}); } },
  wipe(){ if (ok()) noise(0,.09,1500,.22,1.2,600); },
  tap(){ if (ok()) noise(0,.03,1900,.28,3); },
  light(k){ if (ok()){ noise(0,.05,700,.4,1.5); bell(SCALE[Math.min(k,8)-1]||392,.05); } },
  clash(){ if (ok()) horn(98,0,.55,.2); },
  hint(){ if (ok()) [784,988,1175].forEach((f,i) => tone(f,i*.07,.4,.1)); },
  win(){ if (!ok()) return; horn(131,.1,1.5,.2); [392,494,587,784,988,1175].forEach((f,i) => bell(f,.75+i*.13,.13)); noise(.2,2.4,500,.12,.6,1100); },
};

/* ---------- drawing ---------- */
/* each patch of sea in the dark, and once it is lit */
const DIM = ['#80631d','#8b3d34','#554892','#226b4a','#1f6a96','#8d3f73','#6b5f57','#5f7022'], GLOW = ['#ffd75e','#ff9f8a','#cbb9ff','#8fdfa8','#86d5f2','#f9b2da','#ecdcc0','#cbe06a'];
const HOUSE = '<svg class="house" viewBox="0 0 48 48" aria-hidden="true"><circle class="halo" cx="24" cy="13" r="12" fill="#fff6c2" fill-opacity=".75"/><path class="rays" d="M20 13 2 7v12zM28 13 46 7v12z" fill="#fff6c2" fill-opacity=".85"/><path d="M8 45q2-7 9-7h14q7 0 9 7z" fill="#3b4663"/><path d="M19.500 18h9L32 41H16z" fill="#fff"/><path d="M18.800 23h10.400l.9 6H17.900zM17 35h14l.9 6H16z" fill="#e0483a"/><path d="M24 18h4.500L32 41h-7z" fill="#10204a" fill-opacity=".18"/><path d="M16.500 16h15v2.600h-15z" fill="#1d2743"/><path class="lamp" d="M20 9.500h8V16h-8z" fill="#ffc928" stroke="#1d2743" stroke-width="1.400"/><path d="M18.500 10Q19.500 4.500 24 3.500 28.500 4.500 29.500 10z" fill="#e0483a"/></svg>';
const CROSS = '<svg class="no" viewBox="0 0 24 24" aria-hidden="true"><path d="m4 4 16 16M20 4 4 20"/></svg>';
const PLAIN = '<svg class="plain" viewBox="0 0 48 48" aria-hidden="true"><path d="M19 20h10l4 23H15zM18 12h12v8H18zM15 43h18M5 9l6 3M43 9l-6 3M24 5v2"/></svg>';
const SAILS = ['#fff','#ffd75e','#ff9f8a','#8fdfa8','#f9b2da','#86d5f2','#fff','#ffd75e'];
$('boats').innerHTML = [3,0,5,2,6,1,4,7].map((p,i) => `<div class="boat" style="--x:${p/7}"><svg viewBox="0 0 26 24"><path fill="${SAILS[i]}" d="M12 1v15H3zM14 4l8 12h-8z"/><path fill="#a5442f" d="M2 18h22l-4 6H6z"/></svg></div>`).join('');
{ const eg = (cells,marks) => cells.map((k,i) => `<rect x="${i%3*32}" y="${(i/3|0)*32}" width="32.500" height="32.500" fill="${k}"/>`).join('')+marks.map(([x,y]) => `<g transform="translate(${x*32} ${y*32}) scale(.667)">${HOUSE.replace('<svg ','<svg width="48" height="48" ')}</g>`).join(''), [a,b,c] = [GLOW[4],GLOW[0],GLOW[3]], z = '#35506f';
  $('egGood').innerHTML = eg([a,a,b,c,a,b,c,c,b],[[0,0],[2,1]]); $('egBad').innerHTML = eg([z,z,z,z,z,z,z,z,z],[[0,0],[1,1]])+'<path d="M34 34 30 30" stroke="#e0322a" stroke-width="7" stroke-linecap="round"/><circle cx="32" cy="32" r="46" fill="none" stroke="#e0322a" stroke-width="4" stroke-dasharray="7 7"/>'; }

/* ---------- game ---------- */
const prefs = {mode:'daily', size:7, ...read('beacon:prefs')}; if (PUZLR.day) prefs.mode = 'daily';
let g, puzzle, key, n, history = [], hinted = -1;
const say = t => $('msg').textContent = t;
const clock = s => `${s/60|0}:${pad(s%60)}`;
const save = () => store(key, g);
function fresh(){ return {seed: prefs.mode === 'daily' ? `beacon:${today()}` : `beacon:${Date.now()}:${Math.random()}`, date: today(), size: prefs.mode === 'daily' ? 7 : prefs.size, marks: null, secs:0, hints:0, done:false}; }
function load(another){
  store('beacon:prefs', prefs);
  key = prefs.mode === 'daily' ? `beacon:daily:${today()}` : `beacon:unlimited:${prefs.size}`;
  g = (!another && read(key)) || fresh();
  n = g.size;
  puzzle = generate(n, g.seed);
  if (!puzzle) { g = fresh(); g.seed += ':retry'; puzzle = generate(n, g.seed); }
  g.marks ||= Array(n*n).fill(0); /* 0 empty, 1 cross, 2 lighthouse */
  history = []; hinted = -1;
  build(); save(); render(); if (g.done) ending(true);
}
function build(){
  const {reg} = puzzle; let d = '';
  $('grid').style.gridTemplate = `repeat(${n},1fr) / repeat(${n},1fr)`;
  $('grid').innerHTML = reg.map((id,c) => { const x = c%n, y = c/n|0; if (y && reg[c-n] !== id) d += `M${x} ${y}h1`; if (x && reg[c-1] !== id) d += `M${x} ${y}v1`; return `<button class="c" data-c="${c}" tabindex="${c ? -1 : 0}" style="--dim:${DIM[id]};--glow:${GLOW[id]};--row:${y}"></button>`; }).join('');
  $('edges').setAttribute('viewBox',`0 0 ${n} ${n}`); $('edges').innerHTML = ['','foam'].map(k => `<path class="${k}" d="${d}" vector-effect="non-scaling-stroke"/>`).join('');
}
const houses = () => g.marks.flatMap((v,c) => v === 2 ? [c] : []);
function broken(){ const on = houses(); return new Set(on.filter(a => on.some(b => clash(a,b,n,puzzle.reg)))); }
/* say which rule is broken, starting with the lighthouse just placed */
function reason(c){
  const on = houses(), pairs = on.flatMap(a => on.filter(b => clash(a,b,n,puzzle.reg)).map(b => [a,b])), [a,b] = pairs.find(p => p[0] === c) || pairs[0] || [];
  if (a === undefined) return '';
  return near(a,b,n) ? 'Lighthouses can’t touch' : (a/n|0) === (b/n|0) ? 'Two in the same row' : a%n === b%n ? 'Two in the same column' : 'Two in the same region';
}
function render(){
  const bad = broken(), on = houses(), lamp = {}; on.forEach(c => { if (!bad.has(c)) lamp[puzzle.reg[c]] = c; });
  [...$('grid').children].forEach((el,c) => {
    const v = g.marks[c], from = lamp[puzzle.reg[c]], lit = from !== undefined;
    if (lit) el.style.setProperty('--far', Math.hypot((c/n|0)-(from/n|0), c%n-from%n).toFixed(1));
    el.classList.toggle('lit', lit); el.classList.toggle('bad', bad.has(c)); el.classList.toggle('hint', c === hinted);
    const art = v+root.dataset.look; if (el.dataset.v !== art) { el.dataset.v = art; el.innerHTML = ['',CROSS,flat() ? PLAIN : HOUSE][v]; }
    el.setAttribute('aria-label', `Row ${(c/n|0)+1}, column ${c%n+1}, region ${puzzle.reg[c]+1}: ${['empty','crossed out','lighthouse'][v]}${bad.has(c)?', breaks a rule':''}`);
  });
  const count = Object.keys(lamp).length;
  [...$('boats').children].forEach((b,i) => b.classList.toggle('on', i < count));
  document.body.classList.toggle('dawn', g.done);
  document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === prefs.mode));
  document.querySelectorAll('[data-size]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.size === prefs.size));
  $('sizes').hidden = prefs.mode === 'daily'; $('tools').hidden = $('info').hidden = g.done; $('end').hidden = !g.done;
  $('undoBtn').disabled = !history.length; $('clearBtn').disabled = !g.marks.some(Boolean);
  $('label').textContent = prefs.mode === 'daily' ? `Daily No. ${dayNo(g.date)}` : `Unlimited, ${n} by ${n}`;
  $('time').textContent = clock(g.secs);
  return count;
}
function ending(now){
  const daily = prefs.mode === 'daily', times = [];
  $('endTitle').textContent = `All lit in ${clock(g.secs)}!`;
  if (daily) try { for (let i=0;i<localStorage.length;i++){ const k = localStorage.key(i); if (k.startsWith('beacon:daily:')){ const d = read(k); if (d?.done) times.push(d.secs); } } } catch {}
  $('endText').textContent = `${g.hints ? `${g.hints} hint${g.hints > 1 ? 's' : ''} used.` : 'No hints used.'} ${daily ? times.length > 1 ? `${times.length} dailies solved, best time ${clock(Math.min(...times))}.` : 'There’s a new sea to light tomorrow.' : flat() ? 'Ready for another?' : 'The boats are home safe.'}`;
  $('nextBtn').hidden = daily; $('moreBtn').hidden = !daily; $('shareBtn').className = daily ? 'btn main' : 'btn';
  $('end').classList.remove('in'); if (!now){ void $('end').offsetWidth; $('end').classList.add('in'); }
}
const tally = k => k ? `${k} of ${n} lit` : '';
function check(c, quiet){
  if (houses().length === n && !broken().size) { g.done = true; hinted = -1; say(`All lit in ${clock(g.secs)}!`); save(); render(); ending(); sfx.win(); return; }
  save(); const k = render(), why = reason(c); say(why || tally(k));
  if (!quiet){ const v = g.marks[c]; v === 1 ? sfx.cross() : v === 0 ? sfx.wipe() : broken().has(c) ? sfx.clash() : sfx.light(k); }
}
let paint = null;
function set(c, v){ if (g.marks[c] !== v) { history.push([c, g.marks[c]]); g.marks[c] = v; return true; } }
function tap(c){ wake(); hinted = -1; set(c, (g.marks[c]+1)%3); check(c); }
$('grid').addEventListener('pointerdown', e => {
  const el = e.target.closest('.c'); if (!el || g.done || e.button > 0) return;
  wake(); paint = {start:+el.dataset.c, dragged:false};
});
addEventListener('pointermove', e => {
  if (!paint) return;
  const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('.c'); if (!el) return;
  const c = +el.dataset.c;
  if (c === paint.start && !paint.dragged) return;
  let drew = false;
  if (!paint.dragged) { paint.dragged = true; hinted = -1; if (!g.marks[paint.start]) drew = set(paint.start, 1); }
  if (!g.marks[c]) drew = set(c, 1);
  if (drew) { sfx.cross(); render(); }
});
addEventListener('pointerup', () => { if (!paint) return; const p = paint; paint = null; if (p.dragged) { save(); render(); } else tap(p.start); });
addEventListener('pointercancel', () => paint = null);
$('grid').addEventListener('click', e => { const el = e.target.closest('.c'); if (el && e.detail === 0 && !g.done) tap(+el.dataset.c); }); /* keyboard */
$('grid').addEventListener('keydown', e => {
  const c = +e.target.dataset?.c, x = c%n, y = c/n|0, to = {ArrowLeft:x ? c-1 : c, ArrowRight:x < n-1 ? c+1 : c, ArrowUp:y ? c-n : c, ArrowDown:y < n-1 ? c+n : c}[e.key];
  if (to === undefined) return; e.preventDefault(); e.target.tabIndex = -1; const el = $('grid').children[to]; el.tabIndex = 0; el.focus();
});
$('undoBtn').onclick = () => { wake(); const last = history.pop(); if (last) { g.marks[last[0]] = last[1]; hinted = -1; sfx.wipe(); check(last[0], true); } };
$('clearBtn').onclick = () => { wake(); g.marks.forEach((v,c) => set(c,0)); hinted = -1; sfx.wipe(); check(0, true); };
$('hintBtn').onclick = () => {
  wake();
  const wrong = g.marks.findIndex((v,c) => v === 2 && !puzzle.sol.includes(c));
  const missed = g.marks.findIndex((v,c) => v === 1 && puzzle.sol.includes(c));
  g.hints++;
  let text;
  if (wrong >= 0) { set(wrong,1); hinted = wrong; text = 'That lighthouse was in the wrong place'; }
  else if (missed >= 0) { set(missed,0); hinted = missed; text = 'Take a second look at this square'; }
  else { const c = puzzle.sol.find(c => g.marks[c] !== 2); set(c,2); hinted = c; text = 'A lighthouse goes here'; }
  check(hinted, true); if (!g.done) { sfx.hint(); say(text); }
};
const pick = (id,f) => $(id).onclick = e => { const b = e.target.closest('button'); if (b) { wake(); sfx.tap(); f(b); } };
const show = another => { load(another); say(g.done ? '' : reason() || tally(document.querySelectorAll('.boat.on').length)); };
pick('modes', b => { prefs.mode = b.dataset.mode; show(); });
pick('sizes', b => { prefs.size = +b.dataset.size; show(); });
pick('nextBtn', () => { show(true); scrollTo({top:0}); });
pick('moreBtn', () => { prefs.mode = 'unlimited'; show(); scrollTo({top:0}); });
$('shareBtn').onclick = async () => {
  const text = `Beacon ${prefs.mode === 'daily' ? 'No. '+dayNo(g.date) : 'Unlimited'} · ${n}×${n}\n🗼 All lit in ${clock(g.secs)}\n${g.hints ? '💡 Hints: '+g.hints : 'No hints'}\n${location.href.split(/[?#]/)[0]}`;
  try { await navigator.clipboard.writeText(text); $('shareBtn').textContent = 'Copied!'; setTimeout(() => $('shareBtn').textContent = 'Share result', 1800); } catch { prompt('Copy your result:', text); }
};
setInterval(() => {
  if (document.hidden || g.done || document.querySelector('dialog[open]') || !g.marks.some(Boolean)) return;
  g.secs++; save(); $('time').textContent = clock(g.secs);
}, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && prefs.mode === 'daily' && g.date !== today()) show(); });
const edgeColour = () => document.querySelector('meta[name=theme-color]').content = flat() ? getComputedStyle(root).backgroundColor : '#0c1b3f';
PUZLR.look.button($('lookBtn'),'beacon',() => { wake(); sfx.tap(); render(); if (g.done) ending(true); edgeColour(); }); edgeColour();
sound.button(document.querySelector('.mute')); document.querySelector('.mute').addEventListener('click', () => { wake(); sfx.tap(); });
$('helpBtn').onclick = () => $('help').showModal(); $('help').onclick = e => { if (e.target === $('help')) $('help').close(); };
show();
