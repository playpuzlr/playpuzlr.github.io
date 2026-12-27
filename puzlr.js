/* PUZLR: the daily set, the streak, the archive and the sound settings, shared by the homepage and every game.
   Finishing any daily puzzle on its own day adds one to the streak and earns one archive day.
   An archive day opens every puzzle from one past date. Archive games never change the streak. */
(() => {
  /* PUZLR lives at two addresses. The large files are always fetched from the old one, which has far more room for traffic.
     MAIN is where people play. The other address sends everyone to the same page there, along with their progress (see save.js).
     To swap them, for example when web.app gets close to its free traffic limit, change MAIN to OLD. Do it before the limit is reached, because web.app has to be up to send people on. */
  const OLD = 'playpuzlr.github.io', NEW = 'playpuzlr.web.app', HOST = location.hostname, MAIN = NEW, AWAY = MAIN === NEW ? OLD : NEW,
    moved = () => { try { return sessionStorage.getItem('puzlr:landed'); } catch {} },   /* just sent here by the other address: never bounce back, even while an old copy of this file is still around */
    MOVED = HOST === AWAY && !moved() && !(navigator.standalone || matchMedia('(display-mode:standalone)').matches),   /* a Home Screen icon can't leave its own address, so it stays */
    ROOT = !!document.querySelector('meta[name="puzlr-home"]');
  if (HOST === NEW.replace('web.app','firebaseapp.com')){ location.replace(location.href.replace(HOST,NEW)); return; }
  if (MOVED && !ROOT) location.replace('/?to='+encodeURIComponent(location.pathname+location.search+location.hash));
  const TEST = /--/.test(HOST) || HOST === 'localhost';   /* the private test copy, where a streak of any length can be tried */
  const big = async file => {
    if (HOST === NEW) try { const u = new URL(file,location.href), r = await fetch(`https://${OLD}${u.pathname}${u.search}`); if (r.ok) return r; } catch {}
    return fetch(file);
  };

  const FIRST = '2026-12-24', STORE = 'puzlr:progress';
  const GAMES = [
    {id:'shrillion',  name:'Shrillion',   emoji:'🦐', from:'2026-12-24'},
    {id:'wordbridge', name:'Wordbridge',  emoji:'🐐', from:'2026-12-24'},
    {id:'redacted',   name:'Redacted',    emoji:'🕵️', from:FIRST},
    {id:'atlas',      name:'Atlas Daily', emoji:'🌍', from:FIRST},
    {id:'chronoline', name:'Chronoline',  emoji:'⏳', from:FIRST},
    {id:'letterlock', name:'Letterlock',  emoji:'🔒', from:'2026-12-24'},
    {id:'beacon',     name:'Beacon',      emoji:'🗼', from:'2026-12-24'},
    {id:'offcut',     name:'Offcut',      emoji:'✂️', from:'2026-12-26'},
  ];
  const pad = n => String(n).padStart(2,'0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  const today = () => iso(new Date());
  const gap = (a,b) => Math.round((Date.parse(b)-Date.parse(a))/864e5);
  const plus = (d,n) => new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10);
  const nice = (d,o) => new Date(d+'T12:00').toLocaleDateString('en-GB',o||{weekday:'long',day:'numeric',month:'long'});
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const store = (k,v) => { try { localStorage.setItem(k,JSON.stringify(v)); return true; } catch { return false; } };
  const all = keys => keys.map(read).filter(Boolean);

  /* every saved round of one game on one day, as {done, going, note} */
  const TOPICS = ['mixed','history','science','nature','screen','gaming','minecraft','geography','sports','music','words'];
  const clock = s => `${s/60|0}:${pad(s%60)}`;
  const ROUNDS = {
    shrillion: d => { const r = all(TOPICS.map(t => `krilliant2:daily:${d}:${t}`)), dig = read(`krilliant2:daily:${d}:dig`), sum = x => x.answers.reduce((s,a) => s+a.points,0), pts = r.filter(x => x.done).map(x => sum(x)/7); if (dig){ r.push(dig); if (dig.done) pts.push(sum(dig)/2.1); }
      return {done:!!pts.length, going:!!r.length, note:`${Math.round(Math.max(...pts))}%`, pts:Math.max(...pts)}; },
    wordbridge: d => { const r = ['classic','creative'].map(m => [m,read(`wordbridge:daily:${d}:${m}`)]).filter(x => x[1]);
      return {done:r.some(x => x[1].done), going:r.some(x => x[1].chain?.length > 1), note:r.filter(x => x[1].done).map(([m,s]) => `${m === 'classic' ? 'Classic' : 'Creative'} ${s.gave ? 'bridge out' : `${s.chain.length-1}/${s.par}`}`).join(', '), pts:Math.max(...r.filter(x => x[1].done && !x[1].gave).map(([,s]) => s.par ? 100-10*Math.max(0,s.chain.length-1-s.par) : 80))}; },
    redacted: d => { const live = read('redacted.v1')?.daily, g = read(`redacted:day:${d}`) || (live?.date === d ? live : null), n = g?.guesses?.filter(x => !x.hint).length;
      return {done:!!g?.done, going:!!g?.guesses?.length, note:g?.gaveUp ? 'gave up' : `${n} ${n === 1 ? 'guess' : 'guesses'}`, pts:g?.gaveUp ? 0 : Math.max(40,102-2*n)}; },
    atlas: d => { const g = read(`atlas-game:${d}`); return {done:!!read('atlas-days')?.[d] || !!g?.done, going:!!g?.guesses?.length, note:!g?.done ? 'stamped' : g.gave ? 'gave up' : `${g.won ? g.guesses.length : 'X'}/6`, pts:g?.done && g.won ? 110-10*g.guesses.length : 0}; },
    chronoline: d => { const r = all(['all','h','s','i','w'].map(c => `chronoline:run:daily:${d}:${c}`)), f = r.filter(s => s.lives <= 0 || s.i >= s.deck?.length), n = s => s.results.filter(Boolean).length;
      const top = f.sort((a,b) => n(b)-n(a))[0]; return {done:!!top, going:r.some(s => s.i > 0), note:top ? `${n(top)}/${top.deck.length}` : '', pts:top ? 100*n(top)/top.deck.length : 0}; },
    letterlock: d => { const r = all([4,5,6].map(n => `letterlock:daily:${d}:${n}`));
      return {done:r.some(w => w.done), going:r.some(w => w.guesses?.length), note:r.filter(w => w.done).map(w => `${w.guesses.includes(w.word) ? w.guesses.length : 'X'}/6`).join(', '), pts:Math.max(...r.filter(w => w.done && w.guesses.includes(w.word)).map(w => 110-10*w.guesses.length))}; },
    offcut: d => { const g = read(`offcut:daily:${d}`), n = (g?.cuts||[]).reduce((t,c) => t+c.pts,0); return {done:!!g?.done, going:!!g?.cuts?.length, note:`${n}/500`, pts:n/5}; },
    beacon: d => { const g = read(`beacon:daily:${d}`); return {done:!!g?.done, going:!!g?.marks?.some(Boolean), note:clock(g?.secs||0), pts:100-Math.max(0,(g?.secs||0)-60)/6}; },
  };
  /* what a streak earns. look = the flame and the edge of the streak card (these follow the streak you have now);
     skin = a homepage style and pack = a sound pack (these stay yours once unlocked) */
  const REWARDS = [
    {day:3,  look:'ember',   name:'Ember flame'},
    {day:5,  skin:'paper',   name:'Paper & Ink style'},
    {day:7,  look:'blue',    name:'Blue flame', ice:2},
    {day:10, pack:'marimba', name:'Marimba sounds'},
    {day:14, look:'gold',    name:'Gold trim'},
    {day:15, skin:'terminal',name:'Retro Terminal style'},
    {day:21, pack:'chip',    name:'8-bit sounds'},
    {day:30, look:'aurora',  name:'Aurora card', ice:2, big:true},
    {day:30, skin:'midnight',name:'Midnight Glow style'},
    {day:45, pack:'keys',    name:'Typewriter sounds'},
    {day:90, name:'2 bonus freezes', ice:2, big:true}, {day:180, name:'2 bonus freezes', ice:2, big:true}, {day:365, name:'2 bonus freezes', ice:2, big:true},
  ];
  /* everything in the inventory: the streak rewards, rarer the longer the streak, and limited items that can only be had for a while.
     door = the countdown day that gives it */
  const RARITY = {Common:'#b9c5cc',Uncommon:'#7ed492',Rare:'#62b6ff',Epic:'#b892ff',Legendary:'#ffc53a',Limited:'#ff7d9c'}, rarity = d => d < 7 ? 'Common' : d < 14 ? 'Uncommon' : d < 21 ? 'Rare' : d < 45 ? 'Epic' : 'Legendary';
  const DOORS = [
    {date:'2026-12-28', title:'A limited style', short:'Snow Day', icon:'snow'},
    {date:'2026-12-29', title:'Limited sounds', short:'Music Box', icon:'note'},
    {date:'2026-12-30', title:'Early access', short:'Patch Notes', icon:'bug'},
    {date:'2026-12-31', title:'Goodbye, 2026', short:'2026', icon:'star', say:'Thank you for being here at the very start. See you in 2027!'},
  ];
  const ITEMS = [...REWARDS.filter(r => r.look || r.skin || r.pack).map(r => ({...r,rare:rarity(r.day)})),
    {skin:'snowday', name:'Snow Day style', rare:'Limited', door:'2026-12-28'}, {pack:'box', name:'Music Box sounds', rare:'Limited', door:'2026-12-29'},
    {game:'patch-notes', name:'Early access to Patch Notes', rare:'Limited', door:'2026-12-30'},
    {skin:'y26', name:'2026 style', rare:'Limited', door:'2026-12-31'}, {look:'spark', name:'Sparkler flame', rare:'Limited', door:'2026-12-31'},
    {badge:'here26', name:'Here in 2026', rare:'Limited'}];
  /* Streak freezes. Every 7 days played tops you up to 2. Days 30, 90, 180 and 365 add 2 more on top of that limit, once per streak.
     A missed day uses one by itself. Frozen days hold the streak but never count towards it. */
  const ICE_MAX = 2, BONUS = new Set(REWARDS.filter(r => r.big).map(r => r.day));
  /* winter gifts: one free freeze every two weeks from 12 December to the end of February, also on top of the limit */
  function giftId(d = today()){ const y = +d.slice(0,4)-(d.slice(5) < '03-01' ? 1 : 0), start = `${y}-12-12`; if (d < start || d >= `${y+1}-03-01`) return null; return plus(start,Math.floor(gap(start,d)/14)*14); }

  const round = (id,d) => { try { return ROUNDS[id](d); } catch { return {done:false,going:false,note:''}; } };
  /* the day's score: each finished game gives 10 to 100 points, from how well it went. It is only for fun and never touches the streak */
  const points = (id,d) => { const r = round(id,d); return r?.done ? Math.round(Math.min(100,Math.max(10,r.pts||0))) : 0; };
  const gamesOn = d => GAMES.filter(g => g.from <= d);

  /* saved progress: done {date:[ids]}, streak, best, last (last day played), earned, opened [dates] */
  let p;
  const load = () => { p = {done:{},streak:0,best:0,last:null,earned:0,opened:[],ice:0,frozen:[],gifts:[],...read(STORE)};
    /* nothing counts from before PUZLR opened */
    for (const d in p.done) if (d < FIRST) delete p.done[d]; for (const d in p.done) p.done[d] = p.done[d].map(id => id === 'krilliant' ? 'shrillion' : id); p.opened = p.opened.filter(d => d >= FIRST); if (p.last < FIRST) p.last = null;
    const most = TEST ? 1e4 : p.last ? gap(FIRST,p.last)+1 : 0; for (const k of ['streak','best','earned']) p[k] = Math.min(p[k],most); return p; };
  const note = (d,id) => { const l = p.done[d] ||= []; if (l.includes(id)) return false; l.push(id); return true; };
  let gain = null;   /* what the last finished day brought */
  function credit(d){
    if (p.last && d <= p.last) return false;
    const missed = p.last ? gap(p.last,d)-1 : 0, saved = missed > 0 && missed <= p.ice;
    if (saved){ for (let k = 1; k <= missed; k++) p.frozen.push(plus(p.last,k)); p.ice -= missed; }
    p.streak = p.last && (!missed || saved) ? p.streak+1 : 1; p.best = Math.max(p.best,p.streak); p.last = d; p.earned++;
    gain = {saved:saved ? missed : 0, ice:0}; const before = p.ice; if (p.streak % 7 === 0) p.ice = Math.max(p.ice,ICE_MAX); if (BONUS.has(p.streak)) p.ice += 2; gain.ice = p.ice-before; return true;
  }
  /* days missed since the last one played, while freezes still cover them. null = the streak is over */
  const pending = () => { const m = p.last ? gap(p.last,today())-1 : -1; return !p.last || m > p.ice ? null : Math.max(0,m); };
  const collect = d => gamesOn(d).filter(g => round(g.id,d).done && note(d,g.id)).length > 0;
  const born = today();
  let day = null;
  function sync(){
    const now = today(), fresh = !read(STORE), out = {streak:false,full:false,won:false}; let changed = fresh; load();
    if (fresh){ /* first visit since streaks arrived: count the days already played */
      const won = read('redacted.v1')?.stats?.lastWin; if (won && won >= FIRST && won < now) note(won,'redacted');
      for (let d = FIRST; d < now; d = plus(d,1)){ collect(d); if (p.done[d]) credit(d); }
    }
    if (day && collect(day)) changed = true;
    for (const d of new Set([born,now])){  /* a round begun before midnight still counts for its own day */
      if (d > now || p.opened.includes(d) || !collect(d)) continue;
      changed = out.won = true; if (credit(d)) out.streak = true; if (d === now && p.done[d].length === gamesOn(d).length) out.full = true;
    }
    if (out.streak && !/firefox/i.test(navigator.userAgent)) try { navigator.storage?.persist?.().catch(() => {}); } catch {}   /* ask the browser not to clear saved progress; Firefox would show a pop-up */
    if (changed) store(STORE,p); return out;
  }
  const streak = () => { load(); return pending() === null ? 0 : p.streak; };
  /* freezes left once any missed days are covered, how many days they are covering now, and whether a winter gift is waiting */
  const ice = () => { load(); const m = pending(); return {left:p.ice-(m||0), covering:m||0, gift:p.best > 0 && !p.gifts.includes(giftId()) ? giftId() : null}; };
  function unwrap(){ load(); const g = giftId(); if (!g || p.gifts.includes(g)) return false; p.gifts.push(g); p.ice++; return store(STORE,p); }
  const dayNow = () => TEST && read('puzlr:test-day') || today();   /* the test copy can pretend it is another day */
  const openDoors = () => read('puzlr:extras')?.doors||[], openDoor = d => { const e = read('puzlr:extras')||{}, l = e.doors||[]; return d <= dayNow() && dayNow() <= DOORS.at(-1).date && !l.includes(d) && store('puzlr:extras',{...e,doors:[...l,d]}); };
  /* the badge is also written down as a record of its own, so it can be handed to an account if PUZLR ever has them */
  const earned26 = () => { if (!Object.keys(p.done).some(d => d < '2027-01-01' && p.done[d].length && !p.opened.includes(d))) return false; const e = read('puzlr:extras')||{}; store('puzlr:extras',{...e,badges:{...e.badges,here26:today()}}); return true; };
  const has = i => { p ?? load(); return i.day ? i.day <= p.best : i.door ? openDoors().includes(i.door) : !!read('puzlr:extras')?.badges?.[i.badge] || earned26(); };
  const owns = (kind,id) => !id || ITEMS.some(i => i[kind] === id && has(i));
  const funOpen = () => dayNow() >= '2026-12-31' || openDoors().includes('2026-12-30');   /* Patch Notes: for everyone from New Year's Eve, a day earlier through the countdown */
  const lookNow = () => { const n = streak(), own = read('puzlr:settings')?.flame; if (own && owns('look',own)) return own; return REWARDS.filter(r => r.look && r.day <= n).at(-1)?.look || ''; };
  const spare = () => { load(); return Math.max(0,p.earned-p.opened.length); };
  const opened = d => { load(); return p.opened.includes(d); };
  function open(d){
    if (opened(d)) return true; if (!(d >= FIRST && d < today()) || !spare()) return false;
    p.opened.push(d); return store(STORE,p);
  }
  const state = (id,d) => { load(); const r = round(id,d); return r.done || p.done[d]?.includes(id) ? 'done' : r.going ? 'going' : ''; };

  /* a small notice that sits above everything, including an open results window */
  function toast(text,quiet){   /* quiet = a small note at the bottom, without the flame */
    document.getElementById('puzlr-toast')?.remove();
    const t = document.createElement('div'); t.id = 'puzlr-toast'; t.setAttribute('role','status');
    t.style.cssText = 'position:fixed;inset:max(14px,env(safe-area-inset-top)) 0 auto;margin:0 auto;width:max-content;max-width:calc(100% - 28px);z-index:99;box-sizing:border-box;display:flex;gap:10px;align-items:center;padding:10px 18px 10px 12px;background:#ffd35c;color:#14232b;border:2.5px solid #14232b;border-radius:14px;box-shadow:4px 5px 0 #14232b;font:700 15px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:left;pointer-events:none';
    t.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" style="flex:none;fill:#e8503a;stroke:#14232b;stroke-width:1.8;stroke-linejoin:round" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-2 1-4 2.500-5 .2 1.500 1 2.500 2 3C10 8 10 5 12 2Z"/></svg><span></span>';
    if (quiet){ t.style.inset = 'auto 0 max(16px,env(safe-area-inset-bottom))'; t.style.padding = '11px 18px'; t.firstChild.remove(); }
    t.lastChild.textContent = text; document.body.append(t);
    if (t.showPopover){ t.popover = 'manual'; t.showPopover(); }
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches || read('puzlr:settings')?.motion === false, slide = [{transform:`translateY(${quiet ? 90 : -90}px)`,opacity:0},{transform:'none',opacity:1}];
    if (!calm) t.animate(slide,{duration:420,easing:'cubic-bezier(.2,1.3,.4,1)'});
    setTimeout(() => { if (calm || !t.isConnected) return t.remove(); t.animate(slide,{duration:260,direction:'reverse'}).onfinish = () => t.remove(); },quiet ? 3400 : 5200);
  }


  /* ---------- sound: one setting for the whole site ----------
     on = the mute button. all, fx and music are sliders from 0 to 100. keys = typing sounds.
     Games ask for sound.level('fx') or sound.level('music') and listen with sound.watch(). */
  const sound = (() => {
    const KEY = 'puzlr:sound', base = {on:true, all:80, fx:80, music:60, keys:true, pack:''}, hears = [];
    const old = read(KEY), quiet = [read('krilliant2:prefs')?.sound === false, read('wordbridge:prefs')?.sound === false, read('chronoline:muted') === true];
    let v = {...base,...old}; if (!old && quiet.some(Boolean)) v.on = false;   /* anyone who had already muted a game stays muted */
    const tell = () => hears.forEach(f => f(v));
    const set = change => { v = {...v,...change}; store(KEY,v); tell(); };
    const again = () => { const now = read(KEY); if (now && JSON.stringify(now) !== JSON.stringify(v)){ v = {...base,...now}; tell(); } };
    addEventListener('storage',e => { if (e.key === KEY) again(); }); addEventListener('pageshow',again);
    const curve = n => Math.pow(n/100,1.6);   /* so half-way sounds half as loud */
    const level = kind => v.on ? curve(v.all)*curve(v[kind])/curve(base.all)/curve(base[kind]) : 0;   /* 1 at the starting settings */
    const watch = f => { hears.push(f); f(v); };
    /* a mute button: any button with .on and .off drawings inside it */
    const button = b => { if (!b) return; b.onclick = () => set({on:!v.on}); watch(() => { b.setAttribute('aria-pressed',v.on); b.setAttribute('aria-label',v.on ? 'Mute all sound' : 'Turn sound on'); b.title = v.on ? 'Mute' : 'Unmute'; }); };
    /* a short sample, so you can hear what a slider does */
    let ctx; const sample = kind => { const loud = level(kind); if (!loud) return; try { ctx ||= new (window.AudioContext||window.webkitAudioContext)(); ctx.resume(); } catch { return; }
      (kind === 'fx' ? [[784,0,.5],[1175,.09,.7]] : [[196,0,1.8],[294,.05,1.8],[392,.1,1.8],[494,.4,1.5]]).forEach(([f,at,len]) => { const t = ctx.currentTime+at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime((kind === 'fx' ? .16 : .07)*loud+.0002,t+(kind === 'fx' ? .01 : .09)); g.gain.exponentialRampToValueAtTime(.0001,t+len); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t+len+.05); }); };
    /* sound packs, unlocked by streaks: a tap for buttons and a chime when a daily puzzle is finished. The games keep their own sounds */
    const PACKS = {
      marimba:{name:'Marimba', tap:[[880,0,.12,.5]], win:[[523,0,.5,.5],[659,.12,.5,.5],[784,.24,.5,.5],[1047,.36,.9,.5]], type:'sine', knock:.25},
      chip:{name:'8-bit', tap:[[1175,0,.05,.12],[1568,.045,.06,.12]], win:[[523,0,.09,.14],[659,.09,.09,.14],[784,.18,.09,.14],[1047,.27,.09,.14],[784,.36,.09,.14],[1047,.45,.35,.14]], type:'square'},
      box:{name:'Music Box', tap:[[2093,0,.35,.3]], win:[[1047,0,.9,.4],[1319,.16,.9,.4],[1568,.32,.9,.4],[1319,.48,.7,.3],[2093,.64,1.5,.45]], type:'sine', knock:.12},
      keys:{name:'Typewriter', tap:[], win:[], clack:true},
    };
    function noise(at,len,freq,vol){ const n = Math.ceil(ctx.sampleRate*len), b = ctx.createBuffer(1,n,ctx.sampleRate), d = b.getChannelData(0); for (let i=0;i<n;i++) d[i] = (Math.random()*2-1)*(1-i/n)**3; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.4; g.gain.value = vol; s.connect(f).connect(g).connect(ctx.destination); s.start(ctx.currentTime+at); }
    function voice(kind,id = v.pack){ const P = PACKS[id], loud = level('fx'); if (!P || !loud) return; try { ctx ||= new (window.AudioContext||window.webkitAudioContext)(); ctx.resume(); } catch { return; }
      if (P.clack){ for (const at of kind === 'tap' ? [0] : [0,.09,.17,.27,.34,.44]) { noise(at,.03,2600+Math.random()*900,1.1*loud); noise(at+.055,.02,1700,.5*loud); } if (kind === 'win') noise(.58,.09,900,1.8*loud); return; }
      for (const [f,at,len,vol] of P[kind]){ const t = ctx.currentTime+at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = P.type; o.frequency.value = f; g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(vol*.32*loud+.0002,t+.006); g.gain.exponentialRampToValueAtTime(.0001,t+len); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t+len+.03); if (P.knock){ const o2 = ctx.createOscillator(), g2 = ctx.createGain(); o2.frequency.value = f*4; g2.gain.setValueAtTime(vol*P.knock*.3*loud+.0002,t); g2.gain.exponentialRampToValueAtTime(.0001,t+.07); o2.connect(g2).connect(ctx.destination); o2.start(t); o2.stop(t+.1); } } }
    /* short sounds for streaks and gifts, the same for everyone; with a sound pack on, its own chime plays instead.
       A browser keeps a page silent until it is touched, so a sound that is not allowed yet plays with the next press (within a minute) */
    const CUES = {
      streak:[[392,0,.16,.4],[587,.1,.42,.5]],
      unlock:[[523,0,.16,.42],[659,.09,.16,.42],[784,.18,.16,.42],[1047,.27,.6,.5]],
      gift:[[1319,.12,.3,.3],[1568,.2,.3,.3],[2093,.28,.7,.34],[330,0,.09,.45]],
      pick:[[660,0,.07,.35],[880,.06,.14,.35]],
    };
    let waiting = null;
    const chime = kind => { const loud = level('fx'); if (!loud) return; if (v.pack && kind !== 'pick') return voice('win'); for (const [f,at,len,vol] of CUES[kind]){ const t = ctx.currentTime+at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(vol*.4*loud+.0002,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+len); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t+len+.04); } };
    function cue(kind){ if (!level('fx')) return; try { ctx ||= new (window.AudioContext||window.webkitAudioContext)(); } catch { return; } waiting = null;
      if (ctx.state === 'running') return chime(kind); waiting = {kind,at:Date.now()}; ctx.resume().then(ring,() => {}); }
    const ring = () => { const w = waiting; if (!w || ctx.state !== 'running') return; waiting = null; if (Date.now()-w.at < 6e4) chime(w.kind); };
    addEventListener('click',() => { if (waiting) ctx.resume().then(ring,() => {}); },true);
    /* a button that puts every sound setting back; it greys out when there is nothing to change */
    const reset = b => { b.onclick = () => set(base); watch(() => b.disabled = Object.keys(base).every(k => v[k] === base[k])); };
    const ROWS = [['all','Overall volume'],['fx','Sound effects'],['music','Music','Plays in Shrillion']];
    /* the same controls appear in the homepage settings and inside the games */
    function controls(box){
      if (!document.getElementById('pz-sound')){ const c = document.createElement('style'); c.id = 'pz-sound'; c.textContent = '.pz-reset{all:unset;box-sizing:border-box;cursor:pointer;min-height:44px;display:inline-flex;align-items:center;font-size:15px;text-decoration:underline;text-underline-offset:3px}.pz-reset:focus-visible{outline:3px solid currentColor;outline-offset:3px;border-radius:4px}.pz-reset:disabled{opacity:.5;text-decoration:none;cursor:default}.pz-row{display:grid;grid-template-columns:1fr auto;align-items:center;gap:4px 12px;border-top:1px solid color-mix(in srgb,currentColor 28%,transparent);padding:12px 0;text-align:left}.pz-row small{display:block;font-size:13px;font-weight:400;opacity:.72}.pz-row output{font-variant-numeric:tabular-nums;opacity:.8}.pz-row input[type=range]{grid-column:1/-1;width:100%;height:30px;margin:0;-webkit-appearance:none;appearance:none;background:linear-gradient(90deg,var(--pz,#e8503a) var(--v,50%),color-mix(in srgb,currentColor 24%,transparent) var(--v,50%)) center/100% 8px no-repeat;border-radius:4px;cursor:pointer}.pz-row input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;border-radius:50%;background:var(--pz,#e8503a);border:3px solid #fff;box-shadow:0 1px 5px #0006}.pz-row input[type=range]::-moz-range-thumb{width:19px;height:19px;border-radius:50%;background:var(--pz,#e8503a);border:3px solid #fff;box-shadow:0 1px 5px #0006}.pz-row input[type=checkbox]{width:22px;height:22px;margin:0;accent-color:var(--pz,#e8503a)}.pz-off .pz-dim{opacity:.45}'; document.head.append(c); }
      box.innerHTML = `<label class="pz-row"><span>Sound on<small>The mute button in any game turns this off</small></span><input type="checkbox" data-pz="on"></label>${ROWS.map(([k,name,note]) => `<label class="pz-row pz-dim"><span>${name}${note ? `<small>${note}</small>` : ''}</span><output data-for="${k}"></output><input type="range" min="0" max="100" step="5" data-pz="${k}"></label>`).join('')}<label class="pz-row pz-dim"><span>Typing sounds</span><input type="checkbox" data-pz="keys"></label>`;
      box.querySelectorAll('[data-pz]').forEach(e => { const k = e.dataset.pz; e.oninput = () => set({[k]:e.type === 'checkbox' ? e.checked : +e.value,...(e.type === 'range' && !v.on ? {on:true} : {})}); if (e.type === 'range') e.onchange = () => { if (k !== 'music' || !box.dataset.live) sample(k === 'music' ? 'music' : 'fx'); }; });
      watch(() => { box.classList.toggle('pz-off',!v.on); box.querySelectorAll('[data-pz]').forEach(e => { const k = e.dataset.pz; e.type === 'checkbox' ? e.checked = v[k] : (e.value = v[k], e.style.setProperty('--v',v[k]+'%')); const o = box.querySelector(`[data-for="${k}"]`); if (o) o.textContent = v[k]+'%'; }); });
    }
    /* inside a game, any button with data-sound-settings opens them; live = this page is already playing music */
    let sheet; function panel(live){ if (!sheet){ sheet = document.createElement('dialog'); sheet.setAttribute('aria-label','Sound settings'); sheet.innerHTML = '<h2>Sound settings</h2><div></div><form method="dialog" style="display:flex;align-items:center;gap:16px"><button class="second">Done</button><button type="button" class="pz-reset">Reset to default</button></form>'; reset(sheet.querySelector('.pz-reset')); sheet.onclick = e => { if (e.target === sheet) sheet.close(); }; document.body.append(sheet); if (live) sheet.children[1].dataset.live = 1; controls(sheet.children[1]); } sheet.showModal(); }
    addEventListener('click',e => { const b = e.target.closest?.('[data-sound-settings]'); if (b){ e.preventDefault(); b.closest('dialog')?.close(); panel(b.dataset.soundSettings === 'live'); } });
    return {level,watch,set,reset,button,controls,panel,voice,cue,PACKS,get now(){ return v; }};
  })();

  /* ---------- light or dark: one choice for the whole site, made in Settings or with the button inside a game ----------
     "auto" follows the device, and leaves data-theme off the page */
  const theme = (() => {
    const root = document.documentElement, told = [], media = matchMedia('(prefers-color-scheme:dark)'), get = () => { const t = read('puzlr:settings')?.theme; return t === 'light' || t === 'dark' ? t : 'auto'; };
    const apply = () => { const t = get(); if (t === 'auto') delete root.dataset.theme; else if (root.dataset.theme !== t) root.dataset.theme = t; told.forEach(f => f(dark())); };
    const dark = () => get() === 'auto' ? media.matches : get() === 'dark', watch = f => { told.push(f); f(dark()); };
    const set = t => { store('puzlr:settings',{...read('puzlr:settings'),theme:t}); apply(); };
    apply(); media.addEventListener?.('change',apply); addEventListener('pageshow',apply); addEventListener('storage',e => { if (e.key === 'puzlr:settings' || e.key === null) apply(); });
    return {get,set,apply,dark,watch,flip:() => set(dark() ? 'light' : 'dark')};
  })();

  /* ---------- looks: some games can be drawn in more than one style, and the first one listed is the default ----------
     each style sheet in the page is marked data-look, and only the chosen one is switched on */
  const LOOKS = {letterlock:[['classic','Classic'],['padlock','Padlock']], beacon:[['sea','Night sea'],['classic','Classic']]};
  const look = {
    all: LOOKS,
    get: g => { const v = read('puzlr:looks')?.[g]; return LOOKS[g].some(([id]) => id === v) ? v : LOOKS[g][0][0]; },
    set: (g,v) => store('puzlr:looks',{...read('puzlr:looks'),[g]:v}),
    apply(g){ const v = look.get(g), d = document.documentElement; d.dataset.look = v; document.querySelectorAll('style[data-look]').forEach(s => s.media = s.dataset.look === v ? 'all' : 'not all'); return v; },
    /* a button that swaps between a game's two looks */
    button(b,g,change){ const name = () => { const next = LOOKS[g].find(([id]) => id !== look.get(g)); b.title = `${next[1]} look`; b.setAttribute('aria-label',`Switch to the ${next[1].toLowerCase()} look`); return next[0]; }; name();
      const again = () => { if (document.documentElement.dataset.look !== look.get(g)){ look.apply(g); name(); change(); } };
      b.onclick = () => { look.set(g,name()); again(); }; addEventListener('storage',e => { if (e.key === 'puzlr:looks') again(); }); addEventListener('pageshow',again); },
  };

  /* ---------- the top bar: the same buttons, in the same place and order, in every game ----------
     PUZLR.bar({look, scores, sound, theme, help}) in a script tag draws it right there. Each option is the button's id (or true).
     Some games are pictures with one set of colours (scene:true, or the looks in SCENES). There the light and dark button still changes the site, and says so. */
  const SCENES = '[data-look=padlock],[data-look=sea],[data-mode=creative]';
  const ART = {
    theme:'<path class="moon" d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z"/><g class="sun"><circle cx="12" cy="12" r="4.200"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/></g>',
    look:'<path d="M12 3a9 9 0 1 0 0 18c1.700 0 2.200-1.200 1.600-2.300-.8-1.500 0-3.200 1.900-3.200H18a3 3 0 0 0 3-3C21 7 17 3 12 3Z"/><path d="M7.500 12.500v.01M9.500 8v.01M14.500 7.500v.01" stroke-width="3"/>',
    sound:'<path d="M4 9v6h4l5 4V5L8 9Z"/><path class="on" d="M16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/><path class="off" d="m17 9 5 6M22 9l-5 6"/>',
    scores:'<path d="M5 20v-8M12 20V4M19 20v-5"/>',
    help:'<path d="M8.500 8.800a3.600 3.600 0 1 1 5.200 3.200c-1.100.6-1.700 1.300-1.700 2.700M12 19v.01" stroke-width="2.600"/>',
  };
  const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ART[k]}</svg>`;
  const themeButton = b => { b.classList.add('pz-theme'); b.innerHTML = icon('theme'); b.onclick = theme.flip; theme.watch(d => { b.classList.toggle('is-dark',d); b.title = d ? 'Light mode' : 'Dark mode'; b.setAttribute('aria-label',`Switch to ${d ? 'light' : 'dark'} mode`); }); };
  const NAMES = {scores:'Scores and stats',help:'How to play'};
  function bar(o){
    const nav = document.createElement('nav'); nav.className = 'pz-bar'; nav.setAttribute('aria-label','PUZLR');
    nav.innerHTML = '<a class="pz-b pz-back" href="../">← PUZLR</a>' + ['look','scores','sound','theme','help'].filter(k => o[k]).map(k => `<button class="pz-b pz-${k}"${typeof o[k] === 'string' ? ` id="${o[k]}"` : ''}${NAMES[k] ? ` title="${NAMES[k]}" aria-label="${NAMES[k]}"` : ''}>${icon(k)}</button>`).join('');
    const t = nav.querySelector('.pz-theme'), s = nav.querySelector('.pz-sound'); if (t){ themeButton(t); t.addEventListener('click',() => { if (o.scene || document.documentElement.matches(SCENES)) PUZLR.toast(`${theme.dark() ? 'Dark' : 'Light'} mode is on for PUZLR. This scene keeps its own colours.`,true); }); } if (s) sound.button(s);
    document.currentScript.before(nav); return nav;
  }
  /* Each game dresses the bar in its own colours and shapes, in its styles:
     (The bar is off unless it is switched on in Settings, which sets data-bar=on. Settings can also give every game the same round buttons, which sets data-buttons=same)
     --nav (the bar) --nav-line (its edge) --nb --ni --ne (a button's fill, picture and outline) --nr --nw (its corners and outline width) */
  { const c = document.createElement('style'); c.textContent = `:root{--pz-top:60px;--pzb:#fffdf7;--pzi:#14232b}:root[data-bar=off]{--pz-top:0px}:root[data-theme=dark]{--pzb:#1b262d;--pzi:#f0ede4}@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--pzb:#1b262d;--pzi:#f0ede4}}
.pz-bar.pz-bar{position:sticky;top:0;z-index:20;display:flex;gap:6px;box-sizing:border-box;width:100%;margin:0;padding:max(8px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) 8px max(14px,env(safe-area-inset-left));background:var(--nav,#f7f4ecb8);border-bottom:var(--nav-w,1px) solid var(--nav-line,#14232b1f);-webkit-backdrop-filter:var(--nav-blur,blur(16px));backdrop-filter:var(--nav-blur,blur(16px))}
.pz-b.pz-b.pz-b{all:unset;box-sizing:border-box;flex:none;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;display:grid;place-items:center;width:44px;height:44px;border:var(--nw,1.5px) solid var(--ne,#14232b33);border-radius:var(--nr,99px);background:var(--nb,#fff);color:var(--ni,#14232b);font:700 15px/1 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.pz-b.pz-b.pz-back{width:auto;padding:0 15px;margin-right:auto}.pz-b.pz-b.pz-b:focus-visible{outline:3px solid var(--nf,var(--ni,#14232b));outline-offset:2px}
@media (hover:hover){.pz-b.pz-b.pz-b:hover{background:color-mix(in srgb,var(--ni,#14232b) 16%,var(--nb,#fff))}}
[data-buttons=same] .pz-b.pz-b.pz-b{--nb:var(--pzb);--ni:var(--pzi);--ne:var(--pzi);--nr:99px;--nw:2px;--nf:var(--pzi)}
[data-bar=off] .pz-bar.pz-bar{position:relative;background:none;border-color:transparent;-webkit-backdrop-filter:none;backdrop-filter:none;pointer-events:none}[data-bar=off] .pz-bar.pz-bar::before{display:none}[data-bar=off] .pz-b.pz-b.pz-b{pointer-events:auto}
.pz-b.pz-b svg{width:22px;height:22px;display:block;fill:none;stroke:currentColor;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round}
.pz-theme .sun,.pz-theme.is-dark .moon,.pz-b .off,.pz-b[aria-pressed=false] .on{display:none}.pz-theme.is-dark .sun,.pz-b[aria-pressed=false] .off{display:inline}
@media (max-width:374px){.pz-bar.pz-bar{gap:4px;padding-inline:10px}.pz-b.pz-b.pz-b{width:40px;height:40px;font-size:14px}.pz-b.pz-b.pz-back{width:auto;padding:0 11px}}`; document.head.append(c); }

  /* the winter theme (winter.js) comes round every December and January, unless it is switched off in Settings */
  /* Text size: Large. In the games every small size in the stylesheets grows by 2 or 3 px; headings, tiles and boards keep theirs.
     A rule opts out with --fixed-text:1. The homepage has its own rule. */
  const sizes = new Map(); let large = false;
  function enlarge(on){
    if (document.querySelector('meta[name="puzlr-home"]') || !on && !large) return; large = on;
    const visit = rules => { for (const r of rules){
      if (r.cssRules?.length) visit(r.cssRules);
      if (!r.style || r.style.getPropertyValue('--fixed-text')) continue;
      if (!sizes.has(r)){   /* a `font` that names its family with a variable can only be read, and changed, as a whole */
        const own = r.style.fontSize, font = own ? '' : r.style.getPropertyValue('font'), was = own || font.match(/clamp\([^)]*\)|[\d.]+(?:px|rem)/)?.[0] || '', n = was.match(/[\d.]+(?=px|rem)/g)?.at(-1), px = /^[\d.]+px$|^[\d.]+rem$|^clamp\([^()]*px\)$/.test(was) ? n*(was.endsWith('rem') ? 16 : 1) : 99;
        sizes.set(r,px > 21 ? null : {key:own ? 'font-size' : 'font',was:own || font,big:(own || font).replace(was,`calc(${was} + ${px <= 16 ? 3 : 2}px)`)});
      }
      const s = sizes.get(r); if (s) r.style.setProperty(s.key,on ? s.big : s.was,r.style.getPropertyPriority(s.key));
    } };
    for (const sheet of document.styleSheets) try { visit(sheet.cssRules); } catch {}   /* a font service's sheet can't be read, and needn't be */
    dispatchEvent(new Event('resize'));
  }
  const winter = [11,0].includes(new Date().getMonth()), WINTER = new URL('winter.js?v=2',document.currentScript.src).href; let dress;
  { let asked = false; dress = () => { const s = read('puzlr:settings'), d = document.documentElement.dataset; d.bar = s?.bar === true ? 'on' : 'off'; d.buttons = s?.buttons === 'same' ? 'same' : 'match'; d.still = s?.motion === false ? 'on' : 'off'; d.winter = winter && s?.winter !== false ? 'on' : 'off'; d.size = s?.size === 'large' ? 'large' : 'normal'; d.colours = s?.colours === 'safe' ? 'safe' : 'normal'; if (document.readyState !== 'loading') enlarge(d.size === 'large');
      if (d.winter === 'on' && !asked){ asked = true; const js = document.createElement('script'); js.src = WINTER; document.head.append(js); } };
    dress(); addEventListener('DOMContentLoaded',dress); addEventListener('load',dress); addEventListener('pageshow',dress); addEventListener('storage',e => { if (e.key === 'puzlr:settings' || e.key === null) dress(); }); }

  /* Report a problem: any button with data-report opens this, on the homepage and in every game's How to play */
  const report = (() => {
    const MAIL = ['PlayPuzlr','proton.me'].join('@'); let sheet;
    const details = () => { const d = document.documentElement.dataset, name = GAMES.find(g => location.pathname.includes(`/${g.id}/`))?.name || 'Homepage';
      return {name,text:['What happened?','','','','What did you expect to happen?','','','','---- These details help find the problem ----',`Where: ${name}${day ? `, archive ${day}` : ''}`,`Date: ${today()}`,`Screen: ${innerWidth} x ${innerHeight}`,`Look: ${theme.dark() ? 'dark' : 'light'}, ${d.size} text${d.look ? `, ${d.look}` : ''}`,`Browser: ${navigator.userAgent}`].join('\r\n')}; };
    const c = document.createElement('style'); c.textContent = `.pz-more.pz-more{margin:12px 0 0;padding:0;text-align:center}.pz-link.pz-link{all:unset;box-sizing:border-box;cursor:pointer;min-height:44px;display:inline-flex;align-items:center;font-size:15px;font-weight:700;text-decoration:underline;text-underline-offset:3px}.pz-link.pz-link:focus-visible,.pz-report .pz-do.pz-do:focus-visible{outline:3px solid currentColor;outline-offset:3px;border-radius:4px}
.pz-report.pz-report p{margin:10px 0;max-width:none}.pz-report .pz-to.pz-to{font-weight:700;overflow-wrap:anywhere;-webkit-user-select:all;user-select:all}.pz-report .pz-acts{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0 12px}
.pz-report .pz-do.pz-do{all:unset;box-sizing:border-box;cursor:pointer;touch-action:manipulation;min-height:46px;padding:0 18px;display:inline-flex;align-items:center;justify-content:center;border:2px solid currentColor;border-radius:var(--nr,99px);font-size:16px;font-weight:700}.pz-report .pz-do.pz-main{background:#ffd35c;color:#14232b;border-color:#14232b}.pz-report .pz-small.pz-small{font-size:14px;opacity:.8}.pz-report form{margin:0}`; document.head.append(c);
    function open(){
      if (!sheet){ sheet = document.createElement('dialog'); sheet.className = 'pz-report'; sheet.setAttribute('aria-label','Report a problem');
        sheet.innerHTML = `<h2>Report a problem</h2><p>Something broken, or a right answer marked wrong? Send an email to:</p><p class="pz-to">${MAIL}</p><div class="pz-acts"><a class="pz-do pz-main" target="_blank" rel="noopener">Write the email</a><button type="button" class="pz-do">Copy the address</button></div><p class="pz-small">The game, date, look, screen size and browser are filled in for you, so the problem is easier to find. You can delete any of it. A screenshot helps too.</p><form method="dialog"><button class="pz-link">Close</button></form>`;
        const [write,copy] = sheet.querySelectorAll('.pz-do'); copy.onclick = async () => { try { await navigator.clipboard.writeText(MAIL); copy.textContent = 'Copied'; } catch { getSelection().selectAllChildren(sheet.querySelector('.pz-to')); copy.textContent = 'Selected, now copy it'; } setTimeout(() => copy.textContent = 'Copy the address',2500); };
        sheet.onclick = e => { if (e.target === sheet) sheet.close(); }; document.body.append(sheet); }
      const d = details(); sheet.querySelector('a').href = `mailto:${MAIL}?subject=${encodeURIComponent('PUZLR problem: '+d.name)}&body=${encodeURIComponent(d.text)}`; sheet.showModal();
    }
    addEventListener('click',e => { const b = e.target.closest?.('[data-report]'); if (b){ e.preventDefault(); b.closest('dialog')?.close(); open(); } });
    addEventListener('DOMContentLoaded',() => { if (!document.querySelector('meta[name="puzlr-home"]')) document.querySelector('dialog#how,dialog#help,dialog#helpDlg')?.insertAdjacentHTML('beforeend','<p class="pz-more"><button type="button" class="pz-link" data-report>Report a problem</button></p>'); });
    return open;
  })();

  window.PUZLR = {ITEMS,RARITY,DOORS,clock:dayNow,has,openDoors,openDoor,funOpen,REWARDS,TEST,ice,unwrap,owns,lookNow,giftId,OLD,NEW,MAIN,AWAY,MOVED,HOST,big,report,winter,dress,bar,icon,themeButton,theme,look,FIRST,GAMES,today,plus,nice,read,store,round,points,state,gamesOn,sync,streak,spare,opened,open,toast,sound,get day(){ return day; },get data(){ return load(); }};

  const cheer = () => { const n = p.streak, got = REWARDS.find(r => r.day === n && r.day === p.best && (r.look || r.skin || r.pack)), f = k => `${k} streak freeze${k === 1 ? '' : 's'}`;
    return gain?.saved ? `A freeze saved your streak! ${n} days and counting.` : got ? `${n}-day streak! Unlocked: ${got.name}${gain?.ice ? ` and ${f(gain.ice)}` : ''}.` : gain?.ice ? `${n}-day streak! You earned ${f(gain.ice)}.` : n > 1 ? `${n}-day streak! You earned an archive day.` : 'Streak started! Play any game tomorrow to keep it going.'; };
  /* sound packs add a tap to the pages that have no sounds of their own, and to the bar at the top of every game */
  { const own = /\/(shrillion|wordbridge|chronoline|letterlock|beacon|offcut|patch-notes)\//.test(location.pathname); addEventListener('click',e => { const b = e.target.closest?.('button,a[href],summary,select'); if (b && (!own || b.closest('.pz-bar'))) sound.voice('tap'); },true); }

  /* ---------- inside a game ---------- */
  const game = GAMES.find(g => location.pathname.includes(`/${g.id}/`)); if (!game) return;
  const asked = new URLSearchParams(location.search).get('day');
  if (asked && /^\d{4}-\d\d-\d\d$/.test(asked) && asked >= game.from && asked < born && opened(asked)) day = asked;
  else if (asked) try { history.replaceState(null,'',location.pathname+location.hash); } catch {}
  addEventListener('DOMContentLoaded',() => {
    if (day) for (const a of document.querySelectorAll('a[href="../"]')){ a.href = `../?archive=${day}`; a.textContent = `← Archive · ${nice(day,{day:'numeric',month:'short'})}`; a.style.background = '#ffd35c'; a.style.color = '#14232b'; }
    const check = () => { const r = sync(); if (r.won) setTimeout(() => sound.voice('win'),900); if (r.streak || r.full) setTimeout(() => { if (!sound.now.pack) sound.cue(r.full || REWARDS.some(x => x.day === p.streak && x.day === p.best) ? 'unlock' : 'streak'); toast(r.full ? `Full set! All ${gamesOn(today()).length} done today.` : cheer()); },1600); };
    sync(); setInterval(() => { if (!document.hidden) check(); },1500); addEventListener('pagehide',sync);
  });
})();
