/* PUZLR's winter theme: fairy lights along the top of every page, falling snow, and a snowy homepage.
   puzlr.js loads this file only in December and January, and only while "Winter theme" is on in Settings (data-winter=on).
   Each page adds its own touches in its styles, under [data-winter=on]. */
(() => {
  const root = document.documentElement, home = !!document.getElementById('tiles') || !/\/[a-z]+\/(index\.html)?$/.test(location.pathname.replace(/^\/playpuzlr\.github\.io/,''));
  const css = document.createElement('style'); css.textContent = `
.pz-lights{position:absolute;inset:0 0 auto;height:44px;z-index:21;overflow:hidden;pointer-events:none;color:#3c5561}
.pz-lights svg{position:absolute;left:0;top:0;display:block;overflow:visible;fill:none;stroke:none}
.pz-lights .wire{stroke:currentColor;stroke-width:1.8;stroke-linecap:round}.pz-lights .cap{fill:#2d4650}
.pz-lights .off{fill:var(--c);stroke:#14232b;stroke-width:1.5}.pz-lights .off+.dark{fill:#0b1a22;opacity:.42}
.pz-lights .on,.pz-lights .glow{fill:var(--c);animation:pz-twinkle 3.2s ease-in-out infinite;animation-delay:var(--d)}.pz-lights .on{stroke:#14232b;stroke-width:1.5}.pz-lights .glow{--top:.34}
.pz-lights .shine{stroke:#fff;stroke-width:1.5;stroke-linecap:round;opacity:.85}
@keyframes pz-twinkle{0%,46%{opacity:var(--top,1)}58%,88%{opacity:0}100%{opacity:var(--top,1)}}
[data-bar=on] .pz-lights:not(.home){position:fixed}
.pz-snow{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none;color:#fff}
.pz-snow i{position:absolute;top:-12px;left:var(--x);width:var(--s);height:var(--s);border-radius:50%;background:currentColor;opacity:var(--o);animation:pz-fall var(--t) linear infinite;animation-delay:var(--d)}
@keyframes pz-fall{25%{transform:translate(calc(var(--w)*1px),27vh)}50%{transform:translate(0,54vh)}75%{transform:translate(calc(var(--w)*-1px),81vh)}100%{transform:translate(0,108vh)}}
[data-winter=on] body{isolation:isolate}
[data-winter=off] :is(.pz-lights,.pz-snow,.pz-hills){display:none}
[data-still=on] .pz-snow{display:none}[data-still=on] :is(.pz-lights,.pz-hills) *{animation:none!important}
@media (prefers-reduced-motion:reduce){.pz-snow{display:none}:is(.pz-lights,.pz-hills) *{animation:none!important}}
@media print{.pz-lights,.pz-snow,.pz-hills{display:none}}
/* games: the wire takes the colour of the buttons, and flakes are tinted where the page is pale */
.pz-lights:not(.home){color:color-mix(in srgb,var(--ni,#fff) 62%,transparent)}[data-screen=play] .pz-lights,[data-screen=result] .pz-lights{display:none}
.pz-snow:not(.home){color:#a9c8de}[data-theme=dark] .pz-snow:not(.home),:is([data-look=padlock],[data-look=sea],[data-mode]) .pz-snow:not(.home){color:#fff}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .pz-snow:not(.home){color:#fff}}
/* homepage */
[data-winter=on] body:has(.pz-hills){position:relative;min-height:100vh;padding-top:54px;padding-bottom:calc(clamp(165px,17.7vw,330px) + 26px)}
[data-winter=on] body:has(.pz-hills) .fresh{top:50px}
.pz-hills{position:absolute;inset:auto 0 0;height:clamp(165px,17.7vw,330px);z-index:-1;pointer-events:none;overflow:hidden;--back:#cfe0ec;--mid:#e3eef6;--front:#fff;--pine:#3d7f78;--line:#14232b;--air:#fff}
.pz-hills svg{position:absolute;left:50%;bottom:0;height:100%;width:max(100%,935px);transform:translateX(-50%)}
:root[data-theme=dark] .pz-hills{--back:#1a2e4b;--mid:#243d62;--front:#c7d8ea;--pine:#1f5556;--line:#0a1422;--air:#5d7ba3}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .pz-hills{--back:#1a2e4b;--mid:#243d62;--front:#c7d8ea;--pine:#1f5556;--line:#0a1422;--air:#5d7ba3}}
.pz-hills .lit{animation:pz-ember 4s ease-in-out infinite alternate}@keyframes pz-ember{from{opacity:.78}}
.pz-hills .puff{transform-box:fill-box;transform-origin:50% 100%;animation:pz-puff 6s ease-out infinite;opacity:0}@keyframes pz-puff{0%{transform:translateY(8px) scale(.4);opacity:0}25%{opacity:.8}100%{transform:translate(16px,-44px) scale(1.7);opacity:0}}
[data-still=on] .pz-hills .puff{opacity:.6}
[data-winter=on] :is(.card,.today)::before{content:"";position:absolute;z-index:1;top:-9px;left:14px;width:148px;height:21px;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 148 21'%3E%3Cpath d='M3 9.500Q6 3 16 4 24 0 36 3 50 0 62 3.500 78 0 92 3.500 108 1 122 4 137 3 145 9.500 143 13 136 11.500 131 11 129 14.500 126 18 121 14 117 11 108 12 100 12.500 98 16.500 94 21 89 16 86 11.500 74 12 62 12 58 15 54 18 50 14.500 46 11 36 12 28 12.500 25 17 21 20 17 15.500 14 11.500 9 12 4 12.500 3 9.500Z' fill='%23fff' stroke='%2314232b' stroke-width='2.200' stroke-linejoin='round'/%3E%3C/svg%3E") 0 0/100% 100% no-repeat}
[data-winter=on] :is(.card,.today){position:relative}[data-winter=on] .card:nth-of-type(even)::before{left:auto;right:18px;width:118px;transform:scaleX(-1)}
[data-winter=on] .today::before{width:190px;height:23px}`;
  document.head.append(css);

  /* ---- fairy lights ---- */
  const COLOURS = ['#ff5a4e','#ffc83d','#43cf7c','#4bb0ff','#ff86c0'], n = x => +x.toFixed(1);
  const lights = document.createElement('div'); lights.className = 'pz-lights'+(home ? ' home' : ''); lights.setAttribute('aria-hidden','true');
  let drawn = 0;
  function string(){
    const w = Math.round(document.body.clientWidth || innerWidth); if (!w || w === drawn) return; drawn = w;
    const k = home ? 1 : .8, swags = Math.max(2,Math.round(w/(home ? 230 : 190))), sw = w/swags, dip = home ? 15 : 7, gap = home ? 33 : 30, each = Math.max(3,Math.round(sw/gap)), top = home ? 3 : 0;
    let wire = `M0 ${top}`, bulbs = '', c = 0;
    for (let s = 0; s < swags; s++){
      const x0 = s*sw; wire += `Q${n(x0+sw/2)} ${top+dip*2} ${n(x0+sw)} ${top}`;
      for (let i = 0; i < each; i++, c++){ const u = (i+.5)/each, x = x0+u*sw, y = top+dip*4*u*(1-u), tilt = n((u-.5)*-26+(c%3-1)*5), col = COLOURS[c%5], d = n(-(c*1.37%3.2));
        bulbs += `<g transform="translate(${n(x)} ${n(y)}) rotate(${tilt}) scale(${k})" style="--c:${col};--d:${d}s"><circle class="glow" cy="10" r="13"/><path class="off" d="M-3.200 4Q-6 9-4.700 13.500 0 20 4.700 13.500 6 9 3.200 4Z"/><path class="dark" d="M-3.200 4Q-6 9-4.700 13.500 0 20 4.700 13.500 6 9 3.200 4Z"/><path class="on" d="M-3.200 4Q-6 9-4.700 13.500 0 20 4.700 13.500 6 9 3.200 4Z"/><path class="shine" d="M-1.900 8.500v3"/><rect class="cap" x="-3.400" y="-1" width="6.800" height="5.400" rx="1.300"/></g>`; }
    }
    lights.innerHTML = `<svg width="${w}" height="44" viewBox="0 0 ${w} 44"><path class="wire" d="${wire}"/>${bulbs}</svg>`;
  }

  /* ---- snow: a few flakes, behind everything ---- */
  const snow = document.createElement('div'); snow.className = 'pz-snow'+(home ? ' home' : ''); snow.setAttribute('aria-hidden','true');
  const busy = !home && /redacted|atlas|chronoline/.test(location.pathname);   /* fewer, fainter flakes behind pages full of text */
  const flakes = (innerWidth < 600 ? 20 : 38)*(busy ? .4 : 1); for (let i = 0; i < flakes; i++){ const r = Math.random, big = r(), f = document.createElement('i'), t = 13+(1-big)*13; f.style.cssText = `--x:${n(r()*100)}%;--s:${n(3+big*(busy ? 2 : 5))}px;--o:${n((.5+big*.45)*(busy ? .55 : 1))};--t:${n(t)}s;--d:${n(-r()*t)}s;--w:${n(6+r()*20)}`; snow.append(f); }

  /* ---- the homepage's snowy hills ---- */
  const pine = (x,y,k) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="var(--line)" stroke-width="${n(2.2/k)}" stroke-linejoin="round"><path d="M-4 0v-14h8V0z" fill="#8a5a3c"/><path d="M0-84 18-54H10L27-32H15L34-10h-68L-15-32h-12L-10-54h-8z" fill="var(--pine)"/><path d="M0-84 10-67Q5-63 1-66-5-62-10-67zM-14-54Q-4-49 4-53 9-49 14-52L20-41Q12-37 6-41-2-36-9-41-15-38-20-41zM-20-32Q-8-27 2-31 10-26 20-30L29-17Q18-12 9-17-2-11-13-17-21-13-29-17z" fill="var(--front)" stroke="none"/></g>`;
  const hills = document.createElement('div'); hills.className = 'pz-hills'; hills.setAttribute('aria-hidden','true');
  hills.innerHTML = `<svg viewBox="0 0 1300 230" preserveAspectRatio="xMidYMax slice"><path d="M0 120Q150 40 330 96T640 84 960 70 1300 110V230H0z" fill="var(--back)"/><path d="M0 160Q210 92 430 140T860 118 1300 146V230H0z" fill="var(--mid)"/>
${pine(70,176,.8)}${pine(128,186,1.05)}${pine(258,176,.7)}${pine(395,170,.62)}${pine(850,166,.72)}${pine(1010,168,.8)}${pine(1190,180,1)}${pine(1245,190,.78)}
<g fill="var(--air)"><circle class="puff" cx="744" cy="88" r="7"/><circle class="puff" cx="744" cy="88" r="6" style="animation-delay:-2s"/><circle class="puff" cx="744" cy="88" r="8" style="animation-delay:-4s"/></g>
<g stroke="var(--line)" stroke-width="2.500" stroke-linejoin="round"><path d="M734 124V92h20v40z" fill="#8c5a52"/><path d="M646 190v-46h120v46z" fill="#b5673f"/><path d="M646 156h120M646 168h120M646 180h120" stroke-width="1.400" opacity=".55"/><path d="M632 148 706 98l74 50q-9 8-17 2-9 8-18 1-10 7-19 0-10 8-20 0-10 7-19 0-9 7-18-1-9 6-17 0-12 6-20-2z" fill="var(--front)"/><path d="M731 92h26v-7q-13-6-26 0z" fill="var(--front)"/><path d="M695 190v-30h22v30z" fill="#7a4028"/><path class="lit" d="M660 162h22v17h-22zM730 162h22v17h-22z" fill="#ffd76a"/><path d="M671 162v17M660 170.500h22M741 162v17M730 170.500h22" stroke-width="1.800"/></g>
<path d="M0 200Q190 160 420 186T820 184 1300 176V230H0z" fill="var(--front)"/>${pine(505,214,1.12)}${pine(915,212,1.2)}${pine(565,218,.7)}</svg>`;

  const place = () => { const back = document.getElementById('scene'); back?.classList.contains('fancy') ? back.after(snow) : document.body.prepend(snow); document.body.append(lights); if (home) document.body.append(hills); string(); new ResizeObserver(string).observe(document.body); };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded',place) : place();
})();
