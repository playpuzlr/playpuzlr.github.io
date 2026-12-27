"use strict";
const $ = id => document.getElementById(id), root = document.documentElement, {read, store, sound} = PUZLR;
const pad = n => String(n).padStart(2,'0');
const today = () => { if (PUZLR.day) return PUZLR.day; const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; };
const dayNo = key => Math.round((Date.parse(key) - Date.parse('2026-12-24'))/864e5) + 1;
function rng(str){ let h = 2166136261; for (const c of str){ h ^= c.charCodeAt(0); h = Math.imul(h,16777619); }
  return () => { h = h+0x6D2B79F5|0; let t = Math.imul(h^h>>>15,1|h); t ^= t+Math.imul(t^t>>>7,61|t); return ((t^t>>>14)>>>0)/4294967296; }; }
function shuffle(a,r){ a = a.slice(); for (let i=a.length-1;i>0;i--){ const j = Math.floor(r()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; }
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || read('puzlr:settings')?.motion === false; root.classList.toggle('calm',calm);
const flat = () => root.dataset.look === 'classic';   /* the plain grid, or the padlock on the door */

/* ---------- sounds: a small mechanical lock ---------- */
let ctx, out;
const wake = () => { if (!ctx){ const A = window.AudioContext||window.webkitAudioContext; if (!A) return; ctx = new A(); out = ctx.createGain(); const c = ctx.createDynamicsCompressor(); out.connect(c).connect(ctx.destination); sound.watch(() => out.gain.setTargetAtTime(.6*sound.level('fx'),ctx.currentTime,.03)); } if (ctx.state === 'suspended') ctx.resume(); };
const ok = () => ctx && sound.level('fx') > 0;
function tone(f,at,len,vol,{type='sine',to}={}){ const t = ctx.currentTime+at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f,t); if (to) o.frequency.exponentialRampToValueAtTime(to,t+len); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+.004); g.gain.exponentialRampToValueAtTime(.0001,t+len); o.connect(g).connect(out); o.start(t); o.stop(t+len+.05); }
function noise(at,len,f,vol,q=1,to){ const t = ctx.currentTime+at, n = ctx.sampleRate*len|0, b = ctx.createBuffer(1,n,ctx.sampleRate), d = b.getChannelData(0); for (let i=0;i<n;i++) d[i] = Math.random()*2-1; const s = ctx.createBufferSource(), c = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; c.type = 'bandpass'; c.frequency.setValueAtTime(f,t); if (to) c.frequency.exponentialRampToValueAtTime(to,t+len); c.Q.value = q; g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.0001,t+len); s.connect(c).connect(g).connect(out); s.start(t); }
const clank = (at,v=1) => { [523,1290,2117,3310].forEach((f,i) => tone(f,at,.5-i*.09,.13*v/(i+1),{type:i?'sine':'triangle'})); noise(at,.06,2600,.5*v,1.2); };
const sfx = {
  key(){ if (ok() && sound.now.keys){ noise(0,.028,2900+Math.random()*700,.32,2.5); tone(230,0,.04,.09,{type:'triangle',to:150}); } },
  back(){ if (ok() && sound.now.keys){ noise(0,.03,1700,.28,2); tone(170,0,.05,.09,{type:'triangle',to:110}); } },
  tap(){ if (ok()) noise(0,.03,2200,.28,3); },
  no(){ if (ok()) [0,.07,.14].forEach(t => { noise(t,.05,900,.5,1.5); tone(120,t,.06,.18,{type:'triangle',to:80}); }); },
  /* the reels tick round, then stop one at a time: a dull thud, a brass ting or a clear bell */
  roll(res){ if (!ok()) return; const end = stop(res.length-1); if (!flat()) for (let t=0,g=.034;t<end-.04;t+=g,g*=1.045) noise(t,.016,3400,.16,3);
    let bells = 0; res.forEach((r,i) => { const t = stop(i); noise(t,.04,r === 'n' ? 700 : 1900,flat() ? .3 : .5,1.3); if (r === 'n') tone(140,t,.09,.2,{type:'triangle',to:85}); if (r === 'y') tone(587,t,.3,.13,{type:'triangle'}); if (r === 'g'){ const f = 784*[1,1.122,1.26,1.498,1.682,2][bells++]; tone(f,t,.7,.17); tone(f*2.76,t,.25,.05); } }); },
  open(){ if (!ok()) return; const s = flat() ? .05 : .75; if (!flat()){ clank(.05,1.3); noise(.06,.16,500,.6,.8,1800); noise(.55,1.1,260,.22,5,480); tone(96,.6,.9,.05,{type:'sawtooth',to:150}); } [523,659,784,1047,1319].forEach((f,i) => { tone(f,s+i*.1,1.2,.14); tone(f*2,s+i*.1,.5,.04); }); },
  shut(){ if (!ok()) return; if (!flat()) [0,.16].forEach(t => clank(t,.5)); [330,277,220].forEach((f,i) => tone(f,.35+i*.17,.4,.14,{type:'triangle'})); },
};

/* ---------- the game ---------- */
const split = (s,n) => s.match(new RegExp('.{'+n+'}','g')) || [];
const valid = {}, answers = {}; for (const n of [4,5,6]){ valid[n] = new Set(split(W.g[n],n)); answers[n] = W.a[n].split(' '); }
const prefs = {mode:'daily', len:5, pack:'classic', hard:false, ...read('letterlock:prefs')}; if (PUZLR.day) prefs.mode = 'daily';
let game, key, typed = '', rolling = -1, winning = false, popped = -1, timer, finish = null;
const FACES = 9, stop = i => (flat() ? .28 : .5)+i*.28;   /* seconds until letter i shows its colour */
/* a freshly painted door every day, and one for each word pack */
const DOORS = ['#a5322a','#1d6a68','#5d3473','#b2551a','#2a4f86','#2f6338','#8c2f58'], PACKS = {classic:'#3a4656',science:'#1d6a68',geography:'#2a4f86'};

const pool = () => prefs.mode === 'daily' || prefs.pack === 'classic' ? answers[prefs.len] : W.p[prefs.pack].split(' ').filter(w => w.length === prefs.len);
function newGame(){
  if (prefs.mode === 'daily'){
    const list = shuffle(answers[prefs.len], rng('letterlock'+prefs.len));
    return {word: list[(((dayNo(today())-1) % list.length) + list.length) % list.length], guesses:[], done:false, hard:false, date:today()};
  }
  const seenKey = `letterlock:seen:${prefs.pack}:${prefs.len}`;
  let seen = read(seenKey) || [], left = pool().filter(w => !seen.includes(w));
  if (!left.length){ left = pool(); seen = []; }
  const word = left[Math.floor(Math.random()*left.length)];
  store(seenKey,[...seen,word]);
  return {word, guesses:[], done:false, hard:false};
}
function score(guess,word){
  const res = Array(word.length).fill('n'), left = {};
  [...word].forEach((c,i) => { if (guess[i] === c) res[i] = 'g'; else left[c] = (left[c]||0)+1; });
  [...guess].forEach((c,i) => { if (res[i] !== 'g' && left[c] > 0){ res[i] = 'y'; left[c]--; } });
  return res;
}
function hardProblem(guess){
  for (const old of game.guesses){
    const res = score(old,game.word), need = {};
    for (let i=0;i<old.length;i++){
      if (res[i] === 'g' && guess[i] !== old[i]) return `Letter ${i+1} must be ${old[i].toUpperCase()}`;
      if (res[i] !== 'n') need[old[i]] = (need[old[i]]||0)+1;
    }
    for (const c in need) if ([...guess].filter(x => x === c).length < need[c]) return `Your guess must use ${c.toUpperCase()}`;
  }
  return '';
}
const say = t => $('msg').textContent = t;
const solved = () => game.guesses.includes(game.word);
const dailyKey = n => `letterlock:daily:${today()}:${n}`;
function again(id,cls){ const e = $(id); e.classList.remove('jolt','click'); void e.offsetWidth; e.classList.add(cls); }
/* now = already finished, so show the open door without the show */
function door(open,now){ document.body.classList.toggle('now',!!now); void document.body.offsetWidth; document.body.classList.toggle('open',open); if (now) requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove('now'))); }
function rest(){ clearTimeout(timer); finish = null; rolling = -1; winning = false; popped = -1; }
function load(){
  store('letterlock:prefs',prefs);
  key = prefs.mode === 'daily' ? dailyKey(prefs.len) : `letterlock:unlimited:${prefs.pack}:${prefs.len}`;
  game = read(key);
  if (!game?.word || game.word.length !== prefs.len){ game = newGame(); store(key,game); }
  typed = ''; rest(); say(''); const c = prefs.mode === 'daily' ? DOORS[(dayNo(today())-1)%DOORS.length] : PACKS[prefs.pack];
  root.style.setProperty('--door',c); paint();
  document.body.classList.add('now'); render(); if (game.done) ending(true); door(game.done && solved(),true);
}
/* the colour round the edge of the phone's browser */
const paint = () => document.querySelector('meta[name=theme-color]').content = flat() ? getComputedStyle(root).backgroundColor : getComputedStyle(root).getPropertyValue('--door').trim();
function render(){
  const n = prefs.len, marks = {}, rank = {n:0,y:1,g:2}; root.style.setProperty('--n',n);
  $('sub').textContent = prefs.mode === 'daily' ? `Daily No. ${dayNo(game.date)}` : 'Unlimited';
  document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed',b.dataset.mode === prefs.mode));
  document.querySelectorAll('[data-len]').forEach(b => b.setAttribute('aria-pressed',+b.dataset.len === n));
  document.querySelectorAll('[data-pack]').forEach(b => b.setAttribute('aria-pressed',b.dataset.pack === prefs.pack));
  $('packs').hidden = prefs.mode === 'daily'; $('hard').setAttribute('aria-pressed',prefs.hard);
  let html = '';
  for (let r=0;r<6;r++){
    const guess = game.guesses[r], res = guess && score(guess,game.word), live = r === game.guesses.length && !game.done, text = guess || (live ? typed : '');
    html += `<div class="r${live && rolling < 0 ? ' live' : ''}${game.done && rolling < 0 && !guess && !flat() ? ' gone' : ''}">` + Array.from({length:n},(_,i) => {
      const c = text[i] || '', label = res ? `${c}, ${{g:'right place',y:'wrong place',n:'not in the word'}[res[i]]}` : c || 'empty';
      if (res && r !== rolling && (marks[c] === undefined || rank[res[i]] > rank[marks[c]])) marks[c] = res[i];
      if (r === rolling && !flat()){ const spin = [c,...Array.from({length:FACES+i*4},() => 'abcdefghijklmnopqrstuvwxyz'[Math.random()*26|0])]; return `<div class="t full" aria-label="${label}"><div class="strip" style="--d:${stop(i)}s;--k:${spin.length}">${spin.map(x => `<div class="face">${x}</div>`).join('')}<div class="face ${res[i]}">${c}</div></div></div>`; }
      const anim = r === rolling ? 'flip' : winning && r === game.guesses.length-1 ? 'win' : live && i === popped ? 'pop' : '';
      return `<div class="t ${res ? res[i] : c ? 'full' : ''} ${anim}" style="--i:${i}" role="img" aria-label="${label}">${c}</div>`;
    }).join('') + '</div>';
  }
  $('board').innerHTML = html;
  document.querySelectorAll('.key[data-k]').forEach(b => b.className = 'key '+(b.dataset.k.length > 1 ? 'wide' : marks[b.dataset.k] || ''));
  const over = game.done && rolling < 0; $('kb').hidden = over; $('tag').hidden = !over; popped = -1;
}
/* the tag that says how it went, what is left to open today, and how your guesses add up */
function ending(now){
  const won = solved(), n = game.guesses.length;
  $('endTitle').textContent = won ? ['First try!','Unlocked in 2!','Unlocked in 3!','Unlocked in 4!','Unlocked in 5!','Unlocked in 6. Phew!'][n-1] : flat() ? 'Out of guesses' : 'Still locked';
  $('endText').innerHTML = won ? `The word was <b>${game.word.toUpperCase()}</b>.` : `The word was <b>${game.word.toUpperCase()}</b>. ${prefs.mode === 'daily' ? 'There’s a new one tomorrow.' : 'Try another one.'}`;
  const daily = prefs.mode === 'daily'; $('nextBtn').hidden = daily; $('nextBtn').className = 'btn main'; $('shareBtn').className = daily ? 'btn main' : 'btn';
  $('more').innerHTML = daily ? [4,5,6].filter(l => l !== prefs.len && !read(dailyKey(l))?.done).map(l => `<button class="btn" data-go="${l}">Play ${l} letters</button>`).join('') : '';
  const count = Array(6).fill(0); let lost = 0;
  if (daily) try { for (let i=0;i<localStorage.length;i++){ const k = localStorage.key(i); if (!k.startsWith('letterlock:daily:') || !k.endsWith(':'+prefs.len)) continue; const g = read(k); if (g?.done) g.guesses.includes(g.word) ? count[g.guesses.length-1]++ : lost++; } } catch {}
  const all = count.reduce((a,b) => a+b,0)+lost, top = Math.max(1,...count); $('tallyTitle').hidden = $('tally').hidden = all < 2;
  $('tallyTitle').textContent = `Your ${prefs.len}-letter words: ${all-lost} of ${all} solved`;
  $('tally').innerHTML = count.map((c,i) => `<span>${i+1}</span><i class="${won && i === n-1 ? 'me' : ''}" style="width:${Math.max(8,c/top*100)}%">${c}</i>`).join('');
  $('tag').classList.remove('in'); if (!now){ $('tag').style.setProperty('--wait',flat() ? '.15s' : won ? '.9s' : '.3s'); void $('tag').offsetWidth; $('tag').classList.add('in'); }
}
function press(k){
  if (game.done || rolling >= 0) return; wake();
  if (prefs.mode === 'daily' && game.date !== today()) return load();
  if (k === 'enter') return submit();
  if (k === 'back'){ if (typed) sfx.back(); typed = typed.slice(0,-1); }
  else if (typed.length < prefs.len){ popped = typed.length; typed += k; sfx.key(); }
  say(''); render();
}
function submit(){
  const problem = typed.length < prefs.len ? 'Not enough letters' : !valid[prefs.len].has(typed) ? 'Not in the word list' : prefs.hard ? hardProblem(typed) : '';
  if (problem){ say(problem); sfx.no(); const row = $('board').children[game.guesses.length]; row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake'); return; }
  game.hard = prefs.hard && (game.hard || !game.guesses.length);
  game.guesses.push(typed); typed = ''; game.done = solved() || game.guesses.length === 6; store(key,game); say('');
  const res = score(game.guesses.at(-1),game.word);
  finish = () => { clearTimeout(timer); finish = null; rolling = -1; winning = !calm && solved(); render(); if (!game.done){ const l = 6-game.guesses.length; return say(l === 1 ? 'Last guess!' : ''); } ending();
    if (solved()){ sfx.open(); again('lock','click'); door(true); } else { sfx.shut(); again('lock','jolt'); } };
  if (calm){ if (!game.done) sfx.tap(); return finish(); }
  rolling = game.guesses.length-1; sfx.roll(res); render(); timer = setTimeout(() => finish?.(),stop(prefs.len-1)*1000+(flat() ? 300 : solved() ? 330 : 140));
}
$('kb').innerHTML = ['qwertyuiop','asdfghjkl','zxcvbnm'].map((row,i) => `<div class="kr">${i===2?'<button class="key wide" data-k="enter">Enter</button>':''}${[...row].map(c => `<button class="key" data-k="${c}">${c}</button>`).join('')}${i===2?'<button class="key wide" data-k="back" aria-label="Delete"><svg viewBox="0 0 24 24"><path d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6-7ZM12 9l5 6M17 9l-5 6"/></svg></button>':''}</div>`).join('');
$('kb').onclick = e => { const b = e.target.closest('[data-k]'); if (b){ press(b.dataset.k); b.blur(); } };
addEventListener('keydown',e => {
  if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
  if (e.key === 'Enter'){ if (e.target.closest('button,a')) return; press('enter'); }
  else if (e.key === 'Backspace') press('back');
  else if (/^[a-z]$/i.test(e.key)) press(e.key.toLowerCase());
});
const pick = (id,f) => $(id).onclick = e => { const b = e.target.closest('button'); if (b){ wake(); sfx.tap(); f(b); b.blur(); } };
pick('modes',b => { prefs.mode = b.dataset.mode; load(); });
pick('lens',b => { prefs.len = +b.dataset.len; load(); });
pick('packs',b => { prefs.pack = b.dataset.pack; load(); });
pick('more',b => { prefs.len = +b.dataset.go; load(); scrollTo({top:0}); });
$('hard').onclick = () => { wake(); sfx.tap(); if (!prefs.hard && game.guesses.length && !game.done) return say('Turn Hard on before your first guess'); prefs.hard = !prefs.hard; store('letterlock:prefs',prefs); render(); if (!game.done) say(prefs.hard ? 'Hard: use every clue you find' : ''); $('hard').blur(); };
$('nextBtn').onclick = () => { wake(); sfx.tap(); game = newGame(); store(key,game); typed = ''; rest(); say(''); door(false); render(); scrollTo({top:0}); };
$('shareBtn').onclick = async () => {
  const text = `Letterlock ${prefs.mode === 'daily' ? 'No. '+dayNo(game.date) : 'Unlimited'} · ${prefs.len} letters ${solved() ? game.guesses.length : 'X'}/6${game.hard ? ' *' : ''}\n` + game.guesses.map(g => score(g,game.word).map(r => ({...(document.documentElement.dataset.colours === 'safe' ? {g:'🟧',y:'🟦'} : {g:'🟩',y:'🟨'}),n:'⬛'})[r]).join('')).join('\n') + '\n' + location.href.split(/[?#]/)[0];
  try { await navigator.clipboard.writeText(text); $('shareBtn').textContent = 'Copied!'; setTimeout(() => $('shareBtn').textContent = 'Share result',1800); } catch { prompt('Copy your result:',text); }
};
document.addEventListener('visibilitychange',() => { if (!document.hidden && prefs.mode === 'daily' && game.date !== today()) load(); });
PUZLR.look.button($('lookBtn'),'letterlock',() => { wake(); sfx.tap(); if (rolling >= 0) finish?.(); document.body.classList.add('now'); render(); if (game.done) ending(true); door(game.done && solved(),true); paint(); });
document.querySelector('.pz-sound').addEventListener('click',() => { wake(); sfx.tap(); });
document.querySelector('.pz-bar').addEventListener('click',e => { if (e.detail) e.target.closest('button')?.blur(); });
document.addEventListener('close',() => setTimeout(() => $('helpBtn').blur()),true);
$('helpBtn').onclick = () => $('help').showModal(); $('help').onclick = e => { if (e.target === $('help')) $('help').close(); };
load();
