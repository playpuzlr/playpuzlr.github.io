/* PUZLR: the inventory (everything that can be unlocked, where it comes from and how rare it is) and the 2026 countdown.
   The items themselves are listed in puzlr.js, and the homepage styles are drawn in rewards.js. */
(() => {
  const {ITEMS,RARITY,DOORS,read,store,clock,sound} = PUZLR, $ = id => document.getElementById(id), root = document.documentElement;
  const {win,head,flame,setSkin,strip,options} = PUZLR.rewards;
  const NOTE = '<path d="M17 36V12l20-5v24"/><circle cx="12" cy="36" r="5"/><circle cx="32" cy="31" r="5"/>', LOCK = '<svg class="lock" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const css = document.createElement('style'); css.textContent = `
#inv{width:min(720px,calc(100% - 28px))}#inv h3{font-size:18px;margin:20px 0 10px}#inv .sum_{font-weight:600;color:var(--muted);margin-top:2px}
.items{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:12px}
.thing{display:flex;flex-direction:column;gap:5px;border:2.5px solid var(--rare);border-radius:14px;padding:9px;background:color-mix(in srgb,var(--rare) 13%,var(--sheet));line-height:1.25}
.thing b{font-size:16px}.thing small{font-size:14px;color:var(--muted);font-weight:600}.thing .btn{min-height:44px;margin-top:auto;padding:4px 12px;font-size:15px;width:100%}.thing .on_{margin-top:auto;font-weight:700;font-size:14px;padding:8px 0 2px}
.rar{align-self:start;font-size:13px;line-height:1;font-weight:800;padding:4px 9px;border-radius:99px;background:var(--rare);color:#14232b;white-space:nowrap}
.pic{position:relative;height:82px;border-radius:9px;overflow:hidden;display:grid;place-items:center;border:2px solid #14232b;background:var(--p1);color:var(--p2)}.pic>svg:not(.lock){height:56px;width:56px;fill:none;stroke:currentColor;stroke-width:3;stroke-linejoin:round;stroke-linecap:round}.pic>.fl.fl{stroke:#14232b;stroke-width:1}
.mini{width:100%;height:100%;padding:9px 12px;display:grid;gap:5px;align-content:center}.mini i{display:block;height:13px;border-radius:var(--r,4px);background:var(--c,var(--p3));border:1.5px solid var(--p2)}.mini em{font:900 15px/1 var(--mf,Inter),system-ui,sans-serif;letter-spacing:-.04em}
/* not unlocked yet: no colour, and it sinks into the window */
.thing.locked{border:2.5px dashed color-mix(in srgb,var(--muted) 45%,transparent);background:none}.thing.locked .pic{filter:grayscale(1);opacity:.42;border-color:var(--muted)}.thing.locked b{color:var(--muted)}.thing .wrap_{position:relative}.lock{position:absolute;right:7px;top:7px;width:24px;height:24px;padding:3px;border-radius:50%;background:var(--sheet);fill:none;stroke:var(--ink);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;z-index:1}
.prizes .rar{display:inline-block;margin-left:6px;vertical-align:1px;font-size:12px;padding:3px 7px}
.here{flex:none;font-size:14px;font-weight:800;line-height:1;padding:5px 9px;border-radius:99px;background:#14131f;color:#ffd97a;border:2px solid #e2b74a;letter-spacing:.02em}
/* the countdown */
#doors{margin-bottom:16px;padding:14px 16px 16px;border:2.5px solid #e2b74a;border-radius:16px;background:#14131f;color:#ffeec2;box-shadow:5px 6px 0 var(--shadow)}#doors .top_{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:2px 14px}#doors h2{font-size:20px}#doors p{font-size:15px;font-weight:600;color:#dcc88f}
#doors ul{list-style:none;padding:0;margin:12px 0 0;display:grid;grid-template-columns:repeat(4,1fr);gap:10px}#doors button{position:relative;width:100%;min-height:98px;border-radius:12px;border:2.5px solid #7d6a35;background:#211e30;color:#cbb987;font:inherit;font-weight:700;font-size:14px;line-height:1.2;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:8px 4px;touch-action:manipulation}#doors button b{font-size:32px;line-height:1;font-weight:900}#doors .ready{background:#e2b74a;border-color:#ffe39a;color:#14131f;animation:wig 2.4s infinite}#doors .got{background:#2c2844;border-color:#e2b74a;color:#ffeec2}#doors .got svg{width:32px;height:32px;fill:none;stroke:#ffd97a;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}#doors button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.today .acts{position:relative}.here_{animation:wig 2.4s infinite}#invTip{position:absolute;z-index:5;border:2.5px solid #14232b;border-radius:12px;background:#ffd35c;color:#14232b;font:700 15px/1.3 Inter,system-ui,sans-serif;padding:10px 14px;box-shadow:3px 4px 0 var(--shadow);cursor:pointer;max-width:100%}#invTip::before{content:"";position:absolute;left:var(--at);top:-9px;width:14px;height:14px;margin-left:-7px;background:inherit;border:inherit;border-right:0;border-bottom:0;transform:rotate(45deg)}
#fun h2{font-size:18px;margin:26px 0 12px}
#door{text-align:center}#door .pic{width:190px;height:120px;margin:16px auto 10px}#door .pic>svg:not(.lock){width:78px;height:78px}#door .got_{display:grid;gap:18px}#door .won{font-size:23px;font-weight:800;line-height:1.2}#door .rar{display:inline-block;margin:6px 0}#door .acts{justify-content:center}
@media (max-width:420px){.items{grid-template-columns:1fr 1fr;gap:9px}#doors ul{gap:7px}#doors button{min-height:86px;font-size:13px}.here{font-size:13px;padding:4px 7px}.streak .here i{display:none}}
:root[data-motion=off] :is(#doors .ready,.here_){animation:none}@media (prefers-reduced-motion:reduce){#doors .ready,.here_{animation:none}}`; document.head.append(css);

  /* ---------- pictures of the items ---------- */
  const LOOKS = {paper:'--p1:#f3efe4;--p2:#191815;--p3:#fffdf6;--r:0;--mf:Georgia',terminal:'--p1:#04110a;--p2:#86ffad;--p3:#081d12;--r:2px;--mf:ui-monospace,Menlo',midnight:'--p1:radial-gradient(120% 90% at 50% 0,#1a4690,#040a1d);--p2:#9fdcff;--p3:#12264f',snowday:'--p1:linear-gradient(#cfe9fb,#fbfeff);--p2:#2f7fb8;--p3:#fff;--r:9px',y26:'--p1:radial-gradient(circle at 80% 20%,#5c4313,#0d0b14 60%);--p2:#ffd97a;--p3:#1d1828'}, TINTS = {midnight:['#35c6b655','#ffad4755'],snowday:['#c3efe9','#ffe3c2']};
  const pic = i => i.skin ? `<div class="pic" style="${LOOKS[i.skin]}"><div class="mini"><em>${i.skin === 'y26' ? '2026' : 'PUZLR'}</em>${[0,1].map(k => `<i${TINTS[i.skin] ? ` style="--c:${TINTS[i.skin][k]}"` : ''}></i>`).join('')}</div></div>`
    : i.look ? `<div class="pic flame" data-flame="${i.look}" style="--p1:#fff6e0;--p2:#14232b">${flame}</div>`
    : i.pack ? `<div class="pic" style="--p1:${({marimba:'#e9b27c',chip:'#b8a4ff',keys:'#cfd6da',box:'#bfe6f7'})[i.pack]};--p2:#14232b"><svg viewBox="0 0 48 48" aria-hidden="true">${NOTE}</svg></div>`
    : i.game ? `<div class="pic" style="--p1:#b8dc3c;--p2:#17200a"><svg viewBox="0 0 48 48" aria-hidden="true">${PN}</svg></div>`
    : `<div class="pic" style="--p1:#14131f"><span class="here">✦ 2026</span></div>`;
  const PN = '<path d="M14 18h20v15a10 10 0 0 1-20 0ZM17 18a7 7 0 0 1 14 0M24 18v24M14 25H6M14 34l-7 4M34 25h8M34 34l7 4M18 12l-4-5M30 12l4-5"/>';
  const pill = r => `<span class="rar" style="--rare:${RARITY[r]}">${r}</span>`;
  const using = i => i.skin ? (read('puzlr:settings')?.skin||'') === i.skin : i.pack ? sound.now.pack === i.pack : i.look ? PUZLR.lookNow() === i.look : false;
  const can = i => i.skin || i.pack || i.look && i.day === undefined;
  function use(i){ const on = !using(i); if (i.skin){ setSkin(on ? i.skin : ''); sound.cue('pick'); } else if (i.pack){ sound.set({pack:on ? i.pack : ''}); if (on) setTimeout(() => sound.voice('win'),120); } else { setSkin(read('puzlr:settings')?.skin||'',{flame:on ? i.look : ''}); sound.cue('pick'); } options(); strip(); }

  /* ---------- the inventory ---------- */
  const KINDS = [['Homepage styles','skin'],['Flames','look'],['Sounds','pack'],['Badges','badge']];
  function inventory(){
    const list = ITEMS.filter(i => !i.game), have = list.filter(PUZLR.has), over = clock() > DOORS.at(-1).date;
    const d = win('inv','Inventory',head('Inventory')+`<p class="sum_">${have.length} of ${list.length} unlocked</p>`+KINDS.map(([t,k]) => `<h3>${t}</h3><ul class="items">${list.filter(i => i[k]).map(i => { const own = PUZLR.has(i), live = using(i); return `<li class="thing${own ? '' : ' locked'}" style="--rare:${RARITY[i.rare]}"><div class="wrap_">${pic(i)}${own ? '' : LOCK}</div><b>${i.name.replace(/ (style|sounds)$/,'')}</b>${pill(i.rare)}<small>${i.day ? `Streak: day ${i.day}` : i.badge ? 'Played in 2026' : '2026 Countdown'}${!own && !i.day && over ? '. No longer available' : ''}</small>${own ? can(i) ? `<button class="btn${live ? '' : ' main'}" data-use="${ITEMS.indexOf(i)}">${live ? 'Turn off' : 'Use'}</button>` : `<span class="on_">${i.badge ? 'On your streak card' : live ? 'On now' : i.day > PUZLR.streak() ? `Back at day ${i.day}` : 'Unlocked'}</span>` : ''}</li>`; }).join('')}</ul>`).join(''));
    d.querySelectorAll('[data-use]').forEach(b => b.onclick = () => { use(ITEMS[b.dataset.use]); const y = d.scrollTop, k = b.dataset.use; inventory(); d.scrollTop = y; d.querySelector(`[data-use="${k}"]`)?.focus({preventScroll:true}); });
  }
  $('invBtn').onclick = () => { hush(); inventory(); };

  /* the first time something is unlocked, point at the Inventory button */
  function hush(){ $('invTip')?.remove(); $('invBtn').classList.remove('here_'); }
  function point(){
    if (read('puzlr:inv-tip') || !ITEMS.some(i => !i.badge && !i.game && PUZLR.has(i))) return; store('puzlr:inv-tip',1); hush();
    const b = $('invBtn'), t = document.createElement('button'); t.id = 'invTip'; t.type = 'button'; t.setAttribute('role','status'); t.textContent = 'Everything you unlock is kept in here'; t.onclick = hush; b.after(t); b.classList.add('here_');
    const box = b.parentElement.getBoundingClientRect(), r = b.getBoundingClientRect(), w = t.offsetWidth, x = Math.max(0,Math.min(box.width-w,r.left-box.left+r.width/2-w/2)); t.style.left = x+'px'; t.style.top = r.bottom-box.top+13+'px'; t.style.setProperty('--at',r.left-box.left+r.width/2-x+'px');
    b.scrollIntoView({block:'center',behavior:root.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}); b.focus({preventScroll:true});
  }

  /* ---------- the countdown: play a game that day, then open any door that has come up. All of it ends after the last door's day ---------- */
  const spot = $('doors'), dn = d => +d.date.slice(8), nice = d => PUZLR.nice(d,{day:'numeric',month:'long'});
  function doors(){
    const t = clock(), open = PUZLR.openDoors(), last = DOORS.at(-1).date; spot.hidden = t < PUZLR.plus(DOORS[0].date,-1) || t > last; $('fun').hidden = !PUZLR.funOpen(); if (spot.hidden) return;
    const played = PUZLR.data.last === PUZLR.today(), ready = DOORS.some(d => d.date <= t && !open.includes(d.date));
    spot.innerHTML = `<div class="top_"><h2>2026 Countdown</h2><p>${t < DOORS[0].date ? 'Starts tomorrow' : ready && !played ? 'Play any game to open a door' : ready ? 'A door is ready!' : t === last ? 'That’s all of them. Thank you!' : 'Next door tomorrow'}</p></div><ul>${DOORS.map((d,k) => { const got = open.includes(d.date), up = d.date <= t, i = ITEMS.find(x => x.door === d.date); return `<li><button data-k="${k}" class="${got ? 'got' : up ? 'ready' : ''}" aria-label="${nice(d.date)}: ${got ? d.short : up ? 'ready to open' : 'locked'}">${got ? `<svg viewBox="0 0 48 48" aria-hidden="true">${d.icon === 'note' ? NOTE : d.icon === 'bug' ? PN : d.icon === 'snow' ? '<path d="M24 5v38M8 14l32 20M40 14 8 34M19 8l5 5 5-5M19 40l5-5 5 5"/>' : '<path d="m24 5 5 13 14 6-14 6-5 13-5-13-14-6 14-6Z"/>'}</svg>${d.short}` : `<b>${dn(d)}</b>${up ? 'Open' : 'Dec'}`}</button></li>`; }).join('')}</ul>`;
    spot.querySelectorAll('button').forEach(b => b.onclick = () => { const d = DOORS[b.dataset.k], got = open.includes(d.date); if (got) return reveal(d,false); if (d.date > t) return PUZLR.toast(`This door opens on ${nice(d.date)}`); if (!played) return PUZLR.toast('Play any one of today’s games first'); if (PUZLR.openDoor(d.date)){ sound.cue('gift'); doors(); options(); strip(); reveal(d,true); } });
  }
  function reveal(d,fresh){
    const list = ITEMS.filter(i => i.door === d.date), x = win('door',d.title,head(nice(d.date))+`<div class="got_">${list.map(i => `<div>${pic(i)}<p class="won">${i.name}</p>${i.game ? '' : pill(i.rare)}${i.game ? `<p>${clock() >= '2026-12-31' ? 'It’s open to everyone now.' : 'You’re in a day before everyone else.'}</p><div class="acts"><a class="btn main" href="patch-notes/">Play it</a></div>` : `<div class="acts"><button class="btn main" data-use="${ITEMS.indexOf(i)}">${using(i) ? 'Turn off' : 'Use it'}</button></div>`}</div>`).join('')}</div>${d.say ? `<p style="margin-top:16px;font-weight:600">${d.say}</p>` : ''}`);
    if (fresh) x.addEventListener('close',point,{once:true});
    x.querySelectorAll('[data-use]').forEach(b => b.onclick = () => { use(ITEMS[b.dataset.use]); b.textContent = using(ITEMS[b.dataset.use]) ? 'Turn off' : 'Use it'; });
  }
  const badge = () => $('here').hidden = !PUZLR.has(ITEMS.find(i => i.badge)), all = () => { doors(); badge(); };
  all(); addEventListener('pageshow',all); addEventListener('storage',all); document.addEventListener('visibilitychange',() => document.hidden || all()); PUZLR.extras = {point,inventory,doors,all};
})();
