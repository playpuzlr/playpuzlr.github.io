/* PUZLR: save a copy of your progress, or carry it to another device.
   Everything lives in this browser. A copy is a link or a small text file that holds the progress itself, so nothing is sent to a server.
   Loading a copy adds it to what is already here: for each puzzle the version that got further is kept, and nothing is erased. */
(() => {
  const {FIRST,today,nice,read} = PUZLR, $ = id => document.getElementById(id);
  const DATE = /\d{4}-\d\d-\d\d/, LINK = 8000, ROOM = 8e6;
  /* only these are copied. Atlas Daily's private data key (atlas-key) is left out on purpose */
  const MINE = [/^puzlr:(progress|settings|looks|sound|extras)$/, /^atlas-(passport|days)$/, /^atlas-game:\d{4}-\d\d-\d\d$/, /^redacted\.v1$/, /^redacted:day:\d{4}-\d\d-\d\d$/, /^chronoline:(records|prefs|run:[\w:-]+)$/, /^(letterlock|beacon|wordbridge|krilliant2|offcut|patchnotes):[\w:-]+$/, /^atlas-flags$/];
  const ours = k => MINE.some(r => r.test(k));
  const plain = o => o && typeof o === 'object' && !Array.isArray(o);

  /* ---------- making a copy ---------- */
  function gather(since){
    const data = {};
    for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i), day = k.match(DATE)?.[0]; if (!ours(k) || since && day && day < since) continue; const v = read(k); if (v !== null) data[k] = v; }
    return {puzlr:1, at:today(), data};
  }
  const b64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i,i+8192)); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); };
  const bytes = s => Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')), c => c.charCodeAt(0));
  async function through(stream, input){ /* runs bytes through a (de)compressor, and stops if the result is absurdly large */
    const out = [], r = new Blob([input]).stream().pipeThrough(stream).getReader(); let n = 0;
    for (;;){ const {done,value} = await r.read(); if (done) break; if ((n += value.length) > ROOM) { r.cancel(); throw Error('too big'); } out.push(value); }
    return new Uint8Array(await new Blob(out).arrayBuffer());
  }
  async function pack(copy){
    const raw = new TextEncoder().encode(JSON.stringify(copy));
    try { return 'z' + b64(await through(new CompressionStream('deflate-raw'), raw)); } catch { return 'j' + b64(raw); }
  }
  async function unpack(text){
    let t = String(text).trim(), copy;
    if (t[0] === '{') copy = JSON.parse(t);
    else {
      t = (t.match(/load=([\s\S]*)/)?.[1] ?? t).replace(/\s+/g,''); if (!/^[zj][\w-]+$/.test(t)) throw Error('not a copy');
      const b = bytes(t.slice(1)); copy = JSON.parse(new TextDecoder().decode(t[0] === 'z' ? await through(new DecompressionStream('deflate-raw'), b) : b));
    }
    if (copy?.puzlr !== 1 || !plain(copy.data)) throw Error('not a copy');
    const data = {};
    for (const [k,v] of Object.entries(copy.data)) if (ours(k) && fits(k,v)) data[k] = clean(v, !k.startsWith('krilliant2:'));
    return {at:DATE.test(copy.at) ? copy.at.match(DATE)[0] : null, data};
  }
  /* a link can come from anyone, so check the kind of thing each save holds and take out anything that could act as page code */
  const fits = (k,v) => /:best:/.test(k) ? Number.isFinite(v) : /^letterlock:seen:/.test(k) ? Array.isArray(v) : k === 'wordbridge:seen' ? v === 1 : k === 'puzlr:progress' ? plain(v) && plain(v.done) && Array.isArray(v.opened) && Object.values(v.done).every(Array.isArray) : k === 'redacted.v1' ? plain(v) && plain(v.stats) : plain(v);
  const clean = (v,strict) => typeof v === 'string' ? v.replace(strict ? /[<>"`]/g : /[<>]/g,'') : Array.isArray(v) ? v.map(x => clean(x,strict)) : plain(v) ? Object.fromEntries(Object.entries(v).filter(([k]) => k !== '__proto__' && !/[<>"`]/.test(k)).map(([k,x]) => [k,clean(x,strict)])) : v;

  /* ---------- adding a copy to what is here ---------- */
  const num = n => Number.isFinite(n) ? n : 0, both = (a,b) => [...new Set([...(a||[]),...(b||[])])];
  const over = g => g.done || Array.isArray(g.deck) && (g.lives <= 0 || g.i >= g.deck.length);
  const far = g => (over(g) ? 1e6 : 0) + (g.guesses?.length||0) + (g.answers?.length||0) + Math.max(0,(g.chain?.length||0)-1) + (Array.isArray(g.marks) ? g.marks.filter(Boolean).length : 0) + num(g.i);
  const better = (a,b) => far(b) > far(a) ? b : a;
  const live = g => g && !over(g) && far(g) > 0;
  const biggest = (a = {},b = {}) => { const o = {...a}; for (const k in b) o[k] = plain(b[k]) ? biggest(plain(o[k]) ? o[k] : {},b[k]) : Math.max(num(o[k]),num(b[k])); return o; };
  const next = (d,n) => new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10);
  const played = p => Object.keys(p.done).filter(d => DATE.test(d) && d >= FIRST && d <= today() && p.done[d].length && !p.opened.includes(d)).sort();
  function progress(a,b){
    const p = {...b,...a, done:{}, opened:both(a.opened,b.opened).filter(d => DATE.test(d)), ice:Math.max(num(a.ice),num(b.ice)), frozen:both(a.frozen,b.frozen).filter(d => DATE.test(d)), gifts:both(a.gifts,b.gifts).filter(d => DATE.test(d))};
    for (const d of both(Object.keys(a.done),Object.keys(b.done))) p.done[d] = both(a.done[d],b.done[d]);
    p.last = [a.last,b.last].filter(d => DATE.test(d||'') && d <= today()).sort().at(-1) || null;
    const days = new Set(played(p)); let run = 0; const held = new Set(p.frozen); if (p.last) for (let d = p.last; days.has(d) || held.has(d); d = next(d,-1)) if (days.has(d)) run++;
    p.streak = Math.max(run, ...[a,b].filter(x => x.last === p.last).map(x => num(x.streak))); p.best = Math.max(num(a.best),num(b.best),p.streak); p.earned = Math.max(num(a.earned),num(b.earned),days.size);
    return p;
  }
  function redacted(a,b){
    const [s,t] = num(b.stats.played) > num(a.stats.played) ? [b.stats,a.stats] : [a.stats,b.stats], newer = (t.lastWin||'') > (s.lastWin||'') ? t : s;
    const day = !a.daily || !b.daily ? a.daily || b.daily : a.daily.date === b.daily.date ? better(a.daily,b.daily) : a.daily.date > b.daily.date ? a.daily : b.daily;
    return {...b,...a, daily:day, random:live(a.random) ? a.random : b.random || a.random, seen:both(a.seen,b.seen), stats:{...s, best:Math.max(num(s.best),num(t.best)), streak:num(newer.streak), lastWin:newer.lastWin||null}};
  }
  function join(k,a,b){
    if (a === null) return b;
    if (k === 'puzlr:progress') return fits(k,a) ? progress(a,b) : b;
    if (k === 'puzlr:extras') return {...b,...a,doors:both(a.doors||[],b.doors||[]),badges:{...a.badges,...b.badges}};
    if (k === 'redacted.v1') return fits(k,a) ? redacted(a,b) : b;
    if (k === 'chronoline:records' || k === 'atlas-flags') return biggest(a,b);
    if (/^atlas-(passport|days)$/.test(k)) return {...b,...a};
    if (Array.isArray(a) && Array.isArray(b)) return both(a,b);
    if (typeof a === 'number' && typeof b === 'number') return Math.max(a,b);
    if (/:prefs$|^puzlr:/.test(k) || !plain(a)) return a;                          /* choices made on this device stay */
    return DATE.test(k) ? better(a,b) : live(a) ? a : live(b) ? b : better(a,b);   /* a game in progress is never replaced */
  }
  function add(copy){
    const before = {};
    try { for (const [k,v] of Object.entries(copy.data)){ before[k] = localStorage.getItem(k); localStorage.setItem(k,JSON.stringify(join(k,read(k),v))); } return true; }
    catch { for (const k in before) try { before[k] === null ? localStorage.removeItem(k) : localStorage.setItem(k,before[k]); } catch {} return false; }
  }

  /* ---------- the window ---------- */
  const count = (n,w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  function sum(data){
    const p = data['puzlr:progress'], solved = p ? Object.values(p.done).reduce((n,l) => n+l.length,0) : 0, stamps = Object.keys(data['atlas-passport']||{}).length, out = [];
    if (solved) out.push(`${count(solved,'puzzle')} finished`); if (p?.best) out.push(`best streak ${count(p.best,'day')}`); if (stamps) out.push(count(stamps,'passport stamp'));
    return out.join(', ');
  }
  const say = t => $('keepMsg').textContent = t, flash = (b,t) => { const was = b.dataset.name ||= b.textContent; b.textContent = t; setTimeout(() => b.textContent = was,2200); };
  let waiting = null;
  function show(copy){ waiting = copy; $('keepMain').hidden = !!copy; $('keepAsk').hidden = !copy; if (copy) $('keepWhat').textContent = `${copy.at ? `Saved on ${nice(copy.at,{day:'numeric',month:'long',year:'numeric'})}: ` : ''}${sum(copy.data) || 'no finished puzzles yet, only settings and games in progress'}.`; }
  function open(){ $('set').close(); show(null); say(''); $('keepIn').value = ''; $('keepNow').textContent = sum(gather().data) || 'No finished puzzles yet'; if (!$('keep').open) $('keep').showModal(); make(); }
  async function check(text){
    if (!text.trim()) return say('Paste your link in the box first.');
    try { const c = await unpack(text); say(''); show(c); $('keepAdd').focus(); } catch { say('That doesn’t look like a PUZLR copy. Make sure you copied the whole link, then try again.'); }
  }
  for (const id of ['keepBtn','keepSet']) $(id).onclick = open;
  /* the link is made as the window opens, because iPhones only allow copying at the moment of the tap */
  let made = null;
  async function make(){
    made = null; let code = await pack(gather()), short = false;
    for (const days of [60,30,14,7]){ if (code.length <= LINK) break; code = await pack(gather(next(today(),-days))); short = true; }
    return made = {url:`${location.origin}${location.pathname}#load=${code}`, short};
  }
  $('keepLink').onclick = async e => {
    const b = e.currentTarget, {url,short} = made || await make();
    try { await navigator.clipboard.writeText(url); flash(b,'Copied!'); } catch { prompt('Copy your link:',url); }
    say(short ? 'To keep the link short, it leaves out details of older puzzles. Your streak, archive and stamps are all in it, and the file has everything.' : 'Now send it to yourself and open it on your other device.');
  };
  $('keepFile').onclick = async e => {
    const b = e.currentTarget, file = new File([JSON.stringify(gather())],`puzlr-progress-${today()}.txt`,{type:'text/plain'});
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({files:[file]})) try { await navigator.share({files:[file]}); return; } catch (x) { if (x.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href),6e4); flash(b,'Saved!');
  };
  $('keepForm').onsubmit = e => { e.preventDefault(); check($('keepIn').value); };
  $('keepPick').onclick = () => $('keepRead').click();
  $('keepRead').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (f.size > ROOM) return say('That file is too big to be a PUZLR copy.'); check(await f.text() || '?'); };
  $('keepNo').onclick = () => { show(null); say(''); };
  $('keepAdd').onclick = () => {
    if (!waiting) return; if (!add(waiting)) { show(null); return say('This browser has no room left to save it. Nothing was changed.'); }
    try { sessionStorage.setItem('puzlr:added','1'); } catch {} location.reload();
  };
  /* opened from a link: ask first, and take the long code out of the address bar */
  function arrive(){ const h = location.hash; if (!h.startsWith('#load=')) return; history.replaceState(null,'',location.pathname+location.search); document.querySelectorAll('dialog[open]').forEach(d => d.close()); open(); check(h); }
  /* PUZLR has two addresses, and a browser keeps separate progress for each.
     Sync: this address packs up everything and opens the other one, which adds it and sends the combined progress straight back.
     Forwarding (when MOVED is on): the old address does the first half only, and carries on to the same page at the new one.
     A packed link is accepted unasked only when it really came from our other address. Anyone else's has to be confirmed like any other copy. */
  const {OLD,NEW,MOVED,HOST} = PUZLR, OTHER = HOST === NEW ? OLD : HOST === OLD ? NEW : null, hide = () => document.documentElement.style.visibility = 'hidden';
  const bundle = async () => { try { const all = await pack(gather()); return all.length > 1e6 ? await pack(gather(next(today(),-30))) : all; } catch { return ''; } };
  const send = async rest => { const code = await bundle(); location.replace(`https://${OTHER}/#carry=${code}&${new URLSearchParams(rest)}`); };
  async function sync(){ const code = await bundle(); location.href = `https://${OTHER}/#carry=${code}&back=1`; }
  async function leave(){
    const q = new URLSearchParams(location.search), bring = q.has('bring'); if (HOST !== OLD || !MOVED && !bring) return false;
    hide(); await send({to:q.get('to') || (bring ? '/' : location.pathname+location.search+location.hash), ...(bring && {done:1})}); return true;
  }
  async function land(){
    const q = new URLSearchParams(location.hash.slice(1)), code = q.get('carry'); let ref = ''; try { ref = new URL(document.referrer).hostname; } catch {}
    history.replaceState(null,'',location.pathname);
    if (ref !== OTHER){ if (code) { open(); check('load='+code); } return; }
    hide(); let ok = false; try { ok = add(await unpack(code)); } catch {}
    if (q.has('back')) return send({done:ok ? 1 : 0});
    if (q.has('done')) try { sessionStorage.setItem('puzlr:synced',ok && q.get('done') === '1' ? 'yes' : 'no'); } catch {}
    let to = new URL('/',location.href); try { const u = new URL(q.get('to')||'/',location.href); if (u.origin === location.origin) to = u; } catch {}
    history.replaceState(null,'',to); location.reload();
  }
  const carried = () => OTHER && location.hash.startsWith('#carry=');
  addEventListener('hashchange',() => carried() ? land() : arrive());
  if (carried()) land(); else leave().then(gone => { if (!gone) arrive(); });

  /* ---------- Missing your data? ---------- */
  { const app = navigator.standalone || matchMedia('(display-mode:standalone)').matches, none = !sum(gather().data);   /* a Home Screen app keeps its own progress and can't visit the other address */
    if (OTHER){ document.querySelectorAll('[data-lost]').forEach(e => { if (!e.hasAttribute('data-empty') || none) e.hidden = false; });
      $('lostHere').textContent = HOST; $('lostThere').textContent = OTHER; $('lostOpen').href = `https://${OTHER}/`; $('lostOpen').hidden = MOVED; $('lostWeb').hidden = !!app; $('lostApp').hidden = !app; }
    document.querySelectorAll('[data-lost] button,button[data-lost]').forEach(b => b.onclick = () => { $('keep').close(); $('lost').showModal(); });
    $('lostSync').onclick = e => { e.currentTarget.disabled = true; e.currentTarget.textContent = 'Syncing…'; sync(); };
    addEventListener('pageshow',() => { $('lostSync').disabled = false; $('lostSync').textContent = 'Sync both now'; });
    document.querySelectorAll('.lostCopy').forEach(b => b.onclick = () => { $('lost').close(); open(); });
  }
  try { if (sessionStorage.getItem('puzlr:added')){ sessionStorage.removeItem('puzlr:added'); PUZLR.toast('Your progress has been added'); }
    const w = sessionStorage.getItem('puzlr:synced'), all = sum(gather().data); if (w){ sessionStorage.removeItem('puzlr:synced'); PUZLR.toast(w === 'no' ? 'The sync didn’t work. Nothing was lost, so try again' : all ? `Synced! ${all[0].toUpperCase()+all.slice(1)}` : 'Synced, but neither address has a finished puzzle in this browser',true); } } catch {}
  window.PUZLR.save = {gather,pack,unpack,join,add};
})();
