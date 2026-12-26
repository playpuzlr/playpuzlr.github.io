/* Offcut: cut each shape as exactly as you can. Shapes are drawn on a 200 x 200 square and placed on a 240 x 240 mat. */
"use strict";
const $ = id => document.getElementById(id), NS = 'http://www.w3.org/2000/svg', {read, store, sound} = PUZLR, FROM = '2026-12-26';
const pad = n => String(n).padStart(2,'0'), today = () => { if (PUZLR.day) return PUZLR.day; const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; }, dayNo = key => Math.round((Date.parse(key)-Date.parse(FROM))/864e5)+1;
const SHAPES = {
  pear:{name:'pear',color:'#b9d650',face:[104,132],o:'M104 34C122 34 128 52 130 72C134 98 162 108 162 142C162 172 136 186 104 186C70 186 46 170 46 140C46 108 78 100 80 70C82 50 88 34 104 34Z',art:'<path d="M44 150C60 176 110 192 160 160V200H40Z" fill="#9fbd38"/>'},
  sock:{name:'sock',color:'#ff8a7a',face:[98,112],o:'M66 26L126 26L126 100C128 116 146 122 164 134C184 148 180 176 154 176L104 176C80 176 66 158 66 134Z',art:'<path d="M60 20H132V50H60Z" fill="#fff6e3"/><path d="M60 62H132V74H60Z" fill="#ffd35c"/><path d="M150 120L196 130V190H140C152 168 156 144 150 120Z" fill="#ffd35c"/>'},
  cloud:{name:'cloud',color:'#eef6fb',face:[106,114],o:'M58 152C30 152 20 132 26 114C31 102 43 98 52 101C52 76 77 60 99 71C109 48 148 49 154 80C178 78 190 98 184 118C192 140 174 153 154 152Z',art:'<path d="M20 134C70 150 140 150 196 130V170H20Z" fill="#cfe2ee"/>'},
  duck:{name:'duck',color:'#ffd35c',face:[112,72],o:'M28 114C20 94 34 88 47 101C59 111 75 113 87 108C78 96 76 78 84 64C94 43 127 41 139 62C142 67 144 73 144 78L172 82C179 90 169 100 156 100L142 100C140 106 136 110 135 114C160 122 166 142 154 159C145 171 130 177 108 177L78 177C46 177 31 146 28 114Z',art:'<path d="M141 60L190 70V106H141C147 92 147 74 141 60Z" fill="#ff8b3d"/><path d="M66 132C82 118 112 122 118 138C114 156 84 160 66 132Z" fill="#f2b92f"/>',noMouth:1},
  cat:{name:'cat',color:'#ffab6b',face:[99,78],o:'M66 38L84 58C94 54 106 54 116 58L134 38C139 60 140 76 134 90C130 98 126 102 124 106C138 124 144 146 142 164C152 166 160 158 160 146C160 130 148 122 156 112C166 101 184 124 182 148C180 174 158 187 136 185L62 185C53 185 53 174 62 170C56 148 62 122 78 106C68 98 62 88 62 74C62 62 63 50 66 38Z',art:'<path d="M84 185C78 160 84 136 100 128C116 136 122 160 116 185Z" fill="#fff0dc"/><path d="M92 52v10M100 50v12M108 52v10" class="ln" stroke="#d9722b"/><path d="M160 116l14 6M164 134l18 0" class="ln" stroke="#d9722b"/>'},
  whale:{name:'whale',color:'#6fb7ea',face:[62,98],o:'M18 106C20 70 56 50 94 55C128 59 145 84 150 108C160 104 162 88 151 72C164 69 172 75 176 84C180 73 188 67 199 70C197 92 191 108 180 124C168 148 140 162 100 162C50 162 16 142 18 106Z',art:'<path d="M10 128C50 142 110 142 150 126C140 170 60 180 10 150Z" fill="#dff1fb"/><path d="M34 146h60M46 154h40" class="ln" stroke="#9ccbe8"/>'},
  cactus:{name:'cactus',color:'#5dbb6d',face:[101,72],o:'M84 150L84 124C60 124 44 112 44 88L44 76C44 61 67 61 67 76L67 88C67 97 74 101 84 101L84 46C84 20 119 20 119 46L119 83C128 83 133 79 133 70L133 62C133 47 156 47 156 62L156 72C156 95 141 106 119 106L119 150L142 150L132 192L70 192L60 150Z',art:'<path d="M50 150H152V200H50Z" fill="#e8703a"/><path d="M50 150H152V162H50Z" fill="#c95524"/><path d="M98 104v8M104 122v8M96 136v7M54 84v8M145 66v8" class="ln" stroke="#2f8a43"/>'},
  teapot:{name:'teapot',color:'#c7a3ee',face:[104,116],o:'M60 84C52 68 24 72 20 100C16 130 40 150 62 147C70 165 86 173 104 173C130 173 146 157 150 135C167 132 170 108 190 92L177 80C164 87 156 96 148 100C144 84 132 74 117 70C119 56 92 56 94 70C78 72 66 78 60 84Z M54 97C43 90 35 98 35 110C35 123 46 131 57 129C52 118 52 107 54 97Z',art:'<path d="M50 142C80 156 130 156 160 142V180H50Z" fill="#a980da"/><path d="M66 82C90 94 122 94 142 84" class="ln" stroke="#8a5fc0"/>'},
  dino:{name:'dinosaur',color:'#7fd0b0',face:[162,46],small:1,o:'M20 150C40 146 48 130 62 118C82 102 112 104 128 96C138 90 138 70 138 54C138 35 156 27 173 33C189 39 190 55 179 59C170 62 160 60 158 69C158 88 160 108 152 125C148 134 145 142 145 150L145 182L123 182L122 157C108 163 92 163 82 157L81 182L59 182L59 153C46 161 31 161 20 150Z',art:'<circle cx="88" cy="126" r="7" fill="#4fae8a"/><circle cx="110" cy="118" r="9" fill="#4fae8a"/><circle cx="131" cy="128" r="6" fill="#4fae8a"/><circle cx="146" cy="94" r="5" fill="#4fae8a"/><path d="M50 172H156V190H50Z" fill="#4fae8a"/>'},
  mushroom:{name:'mushroom',color:'#ef6a55',face:[100,146],small:1,o:'M100 28C150 28 184 62 186 98C187 116 170 120 132 120C134 142 138 160 146 172C150 182 142 186 130 186L70 186C58 186 50 182 54 172C62 160 66 142 68 120C30 120 13 116 14 98C16 62 50 28 100 28Z',art:'<path d="M40 112Q100 126 160 112V192H40Z" fill="#fff0d8"/><g fill="#fff0d8"><circle cx="66" cy="72" r="13"/><circle cx="112" cy="54" r="10"/><circle cx="148" cy="86" r="12"/><circle cx="102" cy="92" r="7"/><circle cx="30" cy="96" r="7"/></g>'},
  fish:{name:'fish',color:'#ff9a5a',face:[56,96],o:'M14 104C34 64 86 46 128 72C140 80 148 88 154 94L186 62C192 58 196 64 193 72C186 92 186 116 193 136C196 144 192 150 186 146L154 114C146 124 136 134 124 140C84 162 36 146 14 104Z',art:'<path d="M88 40Q106 104 84 170H106Q126 104 110 40ZM136 60Q146 104 132 150H146Q158 104 150 60Z" fill="#fff6e8"/><path d="M182 78v14M180 100v12M184 120v12" class="ln" stroke="#c9682c"/>'},
  banana:{name:'banana',color:'#ffe066',face:[84,132],small:1,o:'M44 26C52 22 62 26 63 34C66 88 104 130 164 136C177 138 185 146 183 157C178 171 150 181 120 177C66 169 32 124 35 62C35 48 36 30 44 26Z',art:'<path d="M30 20H70V44Q50 50 30 44Z" fill="#8a6a3a"/><path d="M166 130H190V170H168Q172 150 166 130Z" fill="#8a6a3a"/><path d="M46 92C58 136 96 164 148 168" class="ln" stroke="#dcb43a"/>'},
  strawberry:{name:'strawberry',color:'#f0566a',face:[100,112],o:'M100 40C108 26 124 24 130 30C146 26 160 34 164 44C182 58 182 88 168 118C152 152 124 180 100 184C76 180 48 152 32 118C18 88 18 58 36 44C40 34 54 26 70 30C76 24 92 26 100 40Z',art:'<path d="M20 20H180V48L160 74L138 54L118 80L100 58L82 80L62 54L40 74L20 48Z" fill="#5dbb6d"/><g fill="#ffd9a0"><circle cx="48" cy="100" r="3.500"/><circle cx="152" cy="100" r="3.500"/><circle cx="66" cy="136" r="3.500"/><circle cx="134" cy="136" r="3.500"/><circle cx="100" cy="152" r="3.500"/><circle cx="100" cy="90" r="3.500"/></g>'},
  bulb:{name:'light bulb',color:'#ffe58a',face:[100,84],o:'M100 18C142 18 170 48 170 84C170 108 156 122 144 136C138 144 136 152 135 160L135 172C135 184 124 190 100 190C76 190 65 184 65 172L65 160C64 152 62 144 56 136C44 122 30 108 30 84C30 48 58 18 100 18Z',art:'<path d="M50 148H150V196H50Z" fill="#b9c4cc"/><path d="M60 162H140M60 176H140" class="ln" stroke="#83929c"/><path d="M50 78Q54 48 80 38" class="ln" stroke="#fff"/>'},
  penguin:{name:'penguin',color:'#46658f',face:[100,58],noMouth:1,o:'M100 18C134 18 150 42 152 70C158 86 176 104 184 126C186 136 176 138 164 130C164 150 158 166 148 176C156 178 160 184 156 188L108 188C104 188 100 186 100 184C100 186 96 188 92 188L44 188C40 184 44 178 52 176C42 166 36 150 36 130C24 138 14 136 16 126C24 104 42 86 48 70C50 42 66 18 100 18Z',art:'<ellipse cx="100" cy="134" rx="46" ry="50" fill="#fff"/><path d="M100 44C112 32 132 40 130 60C128 78 112 84 100 88C88 84 72 78 70 60C68 40 88 32 100 44Z" fill="#fff"/><path d="M36 174H164V194H36Z" fill="#ff9c3d"/><path d="M90 70H110L100 84Z" fill="#ff9c3d"/>'},
  mitten:{name:'mitten',color:'#5a9df0',face:[112,82],o:'M70 190C62 190 58 186 58 178L58 132C40 124 22 104 22 86C22 70 42 64 54 78L62 88L62 68C62 36 84 18 112 18C142 18 164 40 164 72L164 120C164 128 162 132 158 136L158 178C158 186 154 190 146 190Z',art:'<path d="M50 146H170V196H50Z" fill="#fff6e3"/><path d="M74 152v34M92 152v34M110 152v34M128 152v34M146 152v34" class="ln" stroke="#d9cdb2"/><path d="M40 122H180" stroke="#ffd35c" stroke-width="9"/>'},
  snowman:{name:'snowman',color:'#f4faff',face:[100,44],small:1,noMouth:1,o:'M100 16C122 16 136 32 136 50C136 62 131 71 124 77C150 84 170 108 170 138C170 170 140 188 100 188C60 188 30 170 30 138C30 108 50 84 76 77C69 71 64 62 64 50C64 32 78 16 100 16Z',art:'<path d="M20 160Q100 196 180 150V196H20Z" fill="#d3e6f4"/><path d="M58 68Q100 92 142 68V84Q122 94 128 122H106Q108 100 100 94Q76 92 58 82Z" fill="#ef6a55"/><path d="M98 52L122 57L98 62Z" fill="#ff9c3d"/><g fill="#14232b"><circle cx="92" cy="118" r="4.500"/><circle cx="92" cy="140" r="4.500"/><circle cx="92" cy="162" r="4.500"/></g>'},
  house:{name:'house',color:'#f7cf8e',face:[84,112],o:'M100 20L128 42L128 28L150 28L150 60L182 86L164 86L164 182L36 182L36 86L18 86Z',art:'<path d="M10 90L100 14L190 90H164L100 42L36 90Z" fill="#d8544a"/><path d="M126 20H154V64L126 42Z" fill="#a8453c"/><path d="M118 134H146V190H118Z" fill="#8b5a3c"/><circle cx="140" cy="160" r="3" fill="#ffd35c"/><path d="M36 172H164" class="ln" stroke="#d8a95e"/>'},
  cookie:{name:'cookie',top:['#5a3422','#3f2316','Chocolate'],color:'#e0aa6c',face:[100,100],o:'M104 20C150 20 182 54 182 100C182 146 148 181 101 181C54 181 19 146 19 101C19 92 20 84 22 77C34 82 47 74 46 61C58 62 67 52 62 40C74 28 88 20 104 20Z',art:'<path d="M20 130Q100 200 180 126V190H20Z" fill="#cc9253"/>'},
  pizza:{name:'pizza',top:['#d8402b','#a52a1a','Pepperoni'],color:'#e8a24a',face:[96,104],o:'M100 20C146 20 181 56 180 101C180 146 145 181 100 180C70 180 45 164 31 140C42 138 47 127 41 118C52 113 53 99 43 93C48 83 41 71 30 71C42 40 69 20 100 20Z',art:'<path d="M100 33C139 33 168 63 167 101C167 139 138 168 100 167C78 167 60 157 48 141C55 134 56 126 54 122C64 114 65 98 56 90C58 81 54 71 46 66C57 46 77 33 100 33Z" fill="#ffd97a"/>'},
};
const TOPS = {
  pizza:[[[92,52,11],[134,64,10],[150,104,11],[126,138,10],[84,148,11],[70,72,9],[120,82,8]],[[116,54,12],[146,84,11],[140,126,12],[104,150,9],[74,132,9],[78,62,8]],[[84,50,10],[108,60,9],[70,82,10],[72,136,11],[148,98,10],[104,146,10],[134,140,9]]],
  cookie:[[[92,58,9],[132,52,8],[154,92,10],[138,134,9],[92,152,10],[50,116,9],[160,120,5],[66,86,5]],[[112,46,10],[150,72,8],[142,112,7],[110,142,11],[62,138,9],[44,104,7],[76,76,8]],[[88,48,7],[124,68,9],[160,104,8],[122,132,8],[128,160,6],[74,144,10],[46,122,6],[62,92,8]]],
};
const TASKS = {
  half:['Cut it exactly in half','Both pieces should weigh the same.'],
  nail:['Half again, but mind the nail','Your cut has to go through the nail.'],
  quarter:['Cut off exactly a quarter','A small piece and a big one: 25 and 75.'],
  third:['Cut off exactly a third','A small piece and a big one: 33.3 and 66.7.'],
  share:['Share it fairly'],
};
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches || read('puzlr:settings')?.motion === false; document.documentElement.classList.toggle('calm',calm);

/* ---------- shapes as points, so any cut can be weighed ---------- */
const probe = document.createElementNS(NS,'path');
function outline(d){ return d.split(/(?=M)/).map(part => { probe.setAttribute('d',part); const len = probe.getTotalLength(), n = Math.ceil(len/1.2); return Array.from({length:n},(_,i) => { const p = probe.getPointAtLength(len*i/n); return [p.x,p.y]; }); }); }
const area = p => { let s = 0; for (let i=0,j=p.length-1;i<p.length;j=i++) s += p[j][0]*p[i][1]-p[i][0]*p[j][1]; return Math.abs(s/2); };
const side = (p,l) => (p[0]-l.x)*l.nx+(p[1]-l.y)*l.ny;
function clip(poly,l){ const out = []; for (let i=0,j=poly.length-1;i<poly.length;j=i++){ const a = poly[j], b = poly[i], da = side(a,l), db = side(b,l); if (da >= 0 !== db >= 0){ const t = da/(da-db); out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]); } if (db >= 0) out.push(b); } return out; }
const weigh = (rings,l) => { const f = r => rings.reduce((s,p,i) => s+(i ? -1 : 1)*area(r(p)),0), all = f(p => p); return f(p => clip(p,l))/all*100; };   /* rings after the first are holes */
const line = (a,b) => { const dx = b[0]-a[0], dy = b[1]-a[1], d = Math.hypot(dx,dy)||1; return {x:a[0],y:a[1],nx:-dy/d,ny:dx/d,dx:dx/d,dy:dy/d}; };

/* ---------- one round ---------- */
const prefs = {mode:'daily',...read('offcut:prefs')}; if (PUZLR.day) prefs.mode = 'daily';
const daily = () => prefs.mode === 'daily';
let set, at = 0, scores = [], cur = null, hold = null, done = false, date = today();
function place(r){
  const s = SHAPES[r.s], t = r.rot*Math.PI/180, c = Math.cos(t), n = Math.sin(t), f = r.flip ? -1 : 1, spin = ([x,y]) => [f*(x-100)*c-(y-100)*n,f*(x-100)*n+(y-100)*c];
  const rings = outline(s.o).map(p => p.map(spin)), xs = rings[0].map(p => p[0]), ys = rings[0].map(p => p[1]), k = Math.min(1.12,188/(Math.max(...xs)-Math.min(...xs)),188/(Math.max(...ys)-Math.min(...ys))), mx = 120-k*(Math.max(...xs)+Math.min(...xs))/2, my = 120-k*(Math.max(...ys)+Math.min(...ys))/2;
  const put = p => { const [x,y] = spin(p); return [k*x+mx,k*y+my]; };
  const tops = r.tops === undefined ? null : TOPS[r.s][r.tops].map(([x,y,q]) => { const o = put([x,y]); return Array.from({length:40},(_,i) => [o[0]+k*q*Math.cos(i*Math.PI/20),o[1]+k*q*Math.sin(i*Math.PI/20)]); });
  return {r,s,rings:rings.map(p => p.map(([x,y]) => [k*x+mx,k*y+my])),tops,nail:r.nail && put(r.nail),m:`matrix(${[k*f*c,k*f*n,-k*n,k*c,mx-k*(f*100*c-100*n),my-k*(f*100*n+100*c)].map(v => v.toFixed(4)).join(' ')})`,face:put(s.face),a:null,b:null};
}
const shares = l => ({main:weigh(cur.rings,l),tops:cur.tops ? cur.tops.reduce((s,p) => s+area(clip(p,l)),0)/cur.tops.reduce((s,p) => s+area(p),0)*100 : null});
const target = () => ({quarter:25,third:100/3})[cur.r.task] || 50;
const off = v => Math.abs(Math.min(v,100-v)-target());

function face(mood){
  const [x,y] = cur.face, z = cur.s.small ? .62 : 1, e = 11*z, r = 5.4*z;
  if (mood === 'sleep') return `<g class="ln2"><path d="M${x-e-r} ${y}q${r} ${r} ${2*r} 0M${x+e-r} ${y}q${r} ${r} ${2*r} 0"/></g>`;
  const eye = s => mood === 'dizzy' ? `<path class="ln2" d="M${x+s*e-r*.7} ${y-r*.7}l${r*1.4} ${r*1.4}m0 ${-r*1.4}l${-r*1.4} ${r*1.4}"/>` : mood === 'happy' ? `<path class="ln2" d="M${x+s*e-r} ${y+2}q${r} ${-r*1.5} ${2*r} 0"/>` : `<circle cx="${x+s*e}" cy="${y}" r="${r}" fill="#fff" stroke="#14232b" stroke-width="1.6"/><circle class="pupil" cx="${x+s*e}" cy="${y}" r="${r*.48}" fill="#14232b"/>`;
  const mouth = cur.s.noMouth ? '' : mood === 'happy' ? `<path class="ln2" d="M${x-5*z} ${y+9*z}q${5*z} ${6*z} ${10*z} 0"/>` : `<path class="ln2" d="M${x-5*z} ${y+13*z}q${2.5*z} ${-4*z} ${5*z} 0t${5*z} 0"/>`;
  return eye(-1)+eye(1)+mouth;
}
const art = mood => `<g clip-path="url(#sil)"><g transform="${cur.m}"><path d="${cur.s.o}" fill="${cur.s.color}" fill-rule="evenodd"/>${cur.s.art}</g>${(cur.tops||[]).map(p => `<polygon points="${p.map(q => q.map(v => v.toFixed(1)).join()).join(' ')}" fill="${cur.s.top[0]}" stroke="${cur.s.top[1]}" stroke-width="1.6"/>`).join('')}</g><g transform="${cur.m}"><path d="${cur.s.o}" class="edge"/></g>${face(mood)}`;
const big = (l,s) => { const f = 400, p = [[-f,0],[f,0],[f,f*s],[-f,f*s]].map(([u,v]) => [l.x+l.dx*u+l.nx*v,l.y+l.dy*u+l.ny*v]); return p.map(q => q.join()).join(' '); };

function draw(){
  $('shape').innerHTML = `<defs><clipPath id="sil"><path d="${cur.s.o}" transform="${cur.m}" clip-rule="evenodd"/></clipPath></defs><g class="shadow" transform="translate(4 6)"><path d="${cur.s.o}" transform="${cur.m}" fill-rule="evenodd"/></g>${art('worry')}`; $('pin').innerHTML = `${cur.nail ? `<g class="nail"><circle cx="${cur.nail[0]+1.5}" cy="${cur.nail[1]+2.5}" r="7.5" fill="#0004"/><circle cx="${cur.nail[0]}" cy="${cur.nail[1]}" r="7.5" fill="#dfe6ea" stroke="#14232b" stroke-width="2"/><path d="M${cur.nail[0]-3} ${cur.nail[1]}h6" stroke="#14232b" stroke-width="2"/></g>` : ''}`;
  aim();
}
function aim(){
  const g = $('blade'); if (!cur.a || done){ g.innerHTML = ''; $('cut').disabled = true; return; }
  const l = line(cur.a,cur.b), v = weigh(cur.rings,l), good = v > .4 && v < 99.6; $('cut').disabled = !good; $('tip').hidden = true;
  const e = s => [l.x+l.dx*s,l.y+l.dy*s];
  g.innerHTML = `<path class="far" d="M${e(-400)}L${e(400)}"/><path class="cutline" d="M${cur.a}L${cur.b}"/>${[cur.a,cur.b].map((p,i) => `<circle class="grip" cx="${p[0]}" cy="${p[1]}" r="8" data-i="${i}"/>`).join('')}`;
  const m = [(cur.a[0]+cur.b[0])/2,(cur.a[1]+cur.b[1])/2], [x,y] = cur.face, z = cur.s.small ? .62 : 1, d = -side([x,y],l), q = Math.min(1,Math.abs(d)/14)*Math.sign(d)*2.3*z;
  document.querySelectorAll('.pupil').forEach(p => { p.style.transform = `translate(${l.nx*q}px,${l.ny*q}px)`; });
}
const spot = e => { const r = $('mat').getBoundingClientRect(); return [(e.clientX-r.left)/r.width*240,(e.clientY-r.top)/r.height*240]; };
const inside = p => [Math.max(6,Math.min(234,p[0])),Math.max(6,Math.min(234,p[1]))];
/* on nail rounds the line always turns about the nail */
function swing(p){ const n = cur.nail, dx = p[0]-n[0], dy = p[1]-n[1], d = Math.hypot(dx,dy); if (d < 4) return; const reach = s => { let t = 400; for (const [o,v] of [[n[0],dx/d*s],[n[1],dy/d*s]]) if (v) t = Math.min(t,((v > 0 ? 230 : 10)-o)/v); return [n[0]+dx/d*s*t,n[1]+dy/d*s*t]; }; cur.a = reach(-1); cur.b = reach(1); }
$('mat').addEventListener('pointerdown',e => {
  if (done || !cur) return; e.preventDefault(); $('mat').setPointerCapture(e.pointerId); const p = spot(e); wake();
  if (cur.nail){ hold = 'nail'; swing(p); return aim(); }
  const near = cur.a ? [cur.a,cur.b].map(q => Math.hypot(q[0]-p[0],q[1]-p[1])) : [99,99], i = near[0] < near[1] ? 0 : 1;
  if (near[i] < 24) hold = i ? 'b' : 'a'; else { hold = 'new'; cur.start = inside(p); }
});
$('mat').addEventListener('pointermove',e => { if (hold === null) return; const p = inside(spot(e)); if (hold === 'nail') swing(p); else if (hold === 'new'){ if (Math.hypot(p[0]-cur.start[0],p[1]-cur.start[1]) < 12) return; cur.a = cur.start; cur.b = p; } else cur[hold] = p; aim(); });
for (const t of ['pointerup','pointercancel']) $('mat').addEventListener(t,() => { hold = null; });
$('mat').addEventListener('keydown',e => {
  if (done) return; if (e.key === 'Enter') return void ($('cut').disabled || slice()); const mv = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key], turn = {',':-1,'.':1,'<':-1,'>':1}[e.key]; if (!mv && !turn) return; e.preventDefault();
  if (!cur.a){ if (cur.nail) swing([cur.nail[0],10]); else { cur.a = [120,10]; cur.b = [120,230]; } return aim(); }
  const step = e.shiftKey ? 6 : 1, c = cur.nail || [(cur.a[0]+cur.b[0])/2,(cur.a[1]+cur.b[1])/2];
  if (turn || cur.nail){ const w = (turn || mv[0] || mv[1])*step*Math.PI/360, rot = p => [c[0]+(p[0]-c[0])*Math.cos(w)-(p[1]-c[1])*Math.sin(w),c[1]+(p[0]-c[0])*Math.sin(w)+(p[1]-c[1])*Math.cos(w)]; cur.nail ? swing(rot(cur.b)) : (cur.a = rot(cur.a),cur.b = rot(cur.b)); }
  else for (const k of ['a','b']) cur[k] = [cur[k][0]+mv[0]*step*.5,cur[k][1]+mv[1]*step*.5];
  aim();
});

/* ---------- sound ---------- */
let ctx, out; const wake = () => { try { if (!ctx){ ctx = new (window.AudioContext||window.webkitAudioContext)(); out = ctx.createGain(); out.connect(ctx.destination); sound.watch(() => out.gain.setTargetAtTime(sound.level('fx'),ctx.currentTime,.03)); } ctx.resume(); } catch {} };
const ok = () => ctx && sound.level('fx') > 0;
const beep = (f,t,len,vol,type='triangle') => { if (!ok()) return; const o = ctx.createOscillator(), g = ctx.createGain(), s = ctx.currentTime+t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001,s); g.gain.exponentialRampToValueAtTime(vol,s+.01); g.gain.exponentialRampToValueAtTime(.0001,s+len); o.connect(g).connect(out); o.start(s); o.stop(s+len+.05); };
function snip(){ if (!ok()) return; const n = ctx.sampleRate*.16|0, b = ctx.createBuffer(1,n,ctx.sampleRate), d = b.getChannelData(0); for (let i=0;i<n;i++) d[i] = (Math.random()*2-1)*Math.pow(1-i/n,2.2); const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.setValueAtTime(2200,ctx.currentTime); f.frequency.exponentialRampToValueAtTime(6500,ctx.currentTime+.14); g.gain.value = .5; s.connect(f).connect(g).connect(out); s.start(); }

/* ---------- the cut ---------- */
const VERDICT = [[100,'Perfect cut!'],[95,'Razor sharp'],[85,'Very neat'],[65,'Close enough to share'],[35,'Someone got the small half'],[0,'That was more of a nibble']];
const points = err => err < .15 ? 100 : Math.max(0,Math.min(99,Math.round(100-6*err)));
const pct = v => v.toFixed(1);
function slice(){
  if (!cur.a || done) return; done = true; wake(); const l = line(cur.a,cur.b), v = shares(l), errs = [off(v.main),...(v.tops === null ? [] : [off(v.tops)])], err = errs.reduce((a,b) => a+b)/errs.length, pts = points(err);
  scores.push({pts,main:+v.main.toFixed(2),tops:v.tops === null ? null : +v.tops.toFixed(2),name:cur.s.name}); if (daily()) store(`offcut:daily:${date}`,{cuts:scores,done:scores.length === 5}); snip();
  const mood = pts >= 85 ? 'happy' : pts < 35 ? 'dizzy' : 'sleep', gap = 9;
  $('blade').innerHTML = `<path class="flash" pathLength="1" d="M${l.x-l.dx*260} ${l.y-l.dy*260}L${l.x+l.dx*260} ${l.y+l.dy*260}"/>`;
  $('shape').innerHTML = `<defs><clipPath id="sil"><path d="${cur.s.o}" transform="${cur.m}" clip-rule="evenodd"/></clipPath><clipPath id="hA"><polygon points="${big(l,1)}"/></clipPath><clipPath id="hB"><polygon points="${big(l,-1)}"/></clipPath></defs>${[['hA',1],['hB',-1]].map(([id,s]) => `<g class="piece" style="--x:${l.nx*s*gap}px;--y:${l.ny*s*gap}px;--r:${s*1.6}deg"><g clip-path="url(#${id})"><g class="shadow" transform="translate(4 6)"><path d="${cur.s.o}" transform="${cur.m}" fill-rule="evenodd"/></g>${art(mood)}<g clip-path="url(#sil)"><path d="M${l.x-l.dx*400} ${l.y-l.dy*400}L${l.x+l.dx*400} ${l.y+l.dy*400}" stroke="#14232b" stroke-width="5"/></g></g></g>`).join('')}`;
  $('foot').classList.add('cut_'); $('cut').hidden = true; $('pin').innerHTML = ''; $('tip').hidden = true; $('ask').hidden = true; $('verdict').hidden = false; $('vtext').textContent = VERDICT.find(x => pts >= x[0])[1];
  const left = l.nx < 0 || (Math.abs(l.nx) < 1e-6 && l.ny < 0) ? v.main : 100-v.main, rows = [[cur.tops ? cap(cur.s.name) : null,left]]; if (cur.tops) rows.push([cur.s.top[2],l.nx < 0 ? v.tops : 100-v.tops]);
  balance(rows.map(([n,x]) => { const y = 100-x, want = target() === 50 ? 0 : x > y ? -1 : 1; return [n,pct(x)+'%',pct(y)+'%',target() === 50 ? Math.max(-9,Math.min(9,(y-x)*.7)) : want*Math.min(9,2+off(x)*.7)]; }));
  $('pts').textContent = calm ? pts : 0; if (!calm){ const t0 = performance.now(), run = t => { const k = Math.min(1,(t-t0-350)/650); if (k > 0) $('pts').textContent = Math.round(pts*(1-Math.pow(1-k,3))); if (k < 1) requestAnimationFrame(run); }; requestAnimationFrame(run); }
  setTimeout(() => (pts >= 85 ? [523,659,784] : pts >= 65 ? [523,659] : pts >= 35 ? [392,370] : [311,277,233]).forEach((f,i) => beep(f,i*.09,.35,.12)),calm ? 0 : 520);
  dots(); $('next').hidden = false; $('next').textContent = at < 4 ? 'Next' : 'Result'; $('next').focus({preventScroll:true});
}
const cap = t => t[0].toUpperCase()+t.slice(1);
const balance = rows => { $('scales').innerHTML = rows.map(([n,x,y,lean]) => `<svg viewBox="0 0 300 78" role="img" aria-label="${n ? n+': ' : ''}${x} and ${y}"><g class="beam" style="--lean:${lean||0}deg"><rect x="24" y="36" width="252" height="9" rx="4.5"/>${[[2,54,x],[194,246,y]].map(([a,b,t]) => `<rect class="pan" x="${a}" y="2" width="104" height="34" rx="8"/><text x="${b}" y="27">${t}</text>`).join('')}</g><path class="foot" d="M150 44l18 30h-36Z"/>${n ? `<text class="what" x="118" y="74">${n}</text>` : ''}</svg>`).join(''); $('scales').classList.toggle('two',rows.length > 1); };
const tone = p => p >= 95 ? 4 : p >= 80 ? 3 : p >= 50 ? 2 : 1;
const dots = () => { $('dots').innerHTML = set.map((_,i) => `<i class="${i < scores.length ? 't'+tone(scores[i].pts) : i === at ? 'now' : ''}">${i < scores.length ? scores[i].pts : ''}</i>`).join(''); $('dots').setAttribute('aria-label',`Shape ${at+1} of 5`); };
function start(){ done = false; hold = null; cur = place(set[at]); const [h,p] = TASKS[cur.r.task]; $('task').textContent = h; $('sub').textContent = p || `Half the ${cur.s.name} each, and half the ${cur.s.top[2].toLowerCase()} each.`; $('ask').hidden = false; $('verdict').hidden = true; $('next').hidden = true; $('cut').hidden = false; $('foot').classList.remove('cut_'); $('scales').innerHTML = ''; $('play').hidden = false; $('end').hidden = true; $('tip').hidden = false; $('tip').textContent = cur.nail ? 'Drag around the nail to turn the blade' : 'Drag across the shape, then press Cut'; dots(); draw(); }
function finish(){
  const all = scores.reduce((t,x) => t+x.pts,0), best = Math.max(...scores.map(x => x.pts)); $('play').hidden = true; $('end').hidden = false; $('total').textContent = all; $('dots').innerHTML = '';
  $('rank').textContent = all >= 480 ? 'Surgeon hands' : all >= 430 ? 'Master cutter' : all >= 350 ? 'Steady hands' : all >= 250 ? 'Weekend crafter' : 'Maybe use a ruler';
  $('list').innerHTML = scores.map((x,i) => `<li><b class="t${tone(x.pts)}">${x.pts}</b><span>${cap(x.name)}<small>${pct(Math.min(x.main,100-x.main))} / ${pct(Math.max(x.main,100-x.main))}${x.tops === null ? '' : `, ${SHAPES[set[i].s].top[2].toLowerCase()} ${pct(Math.min(x.tops,100-x.tops))} / ${pct(Math.max(x.tops,100-x.tops))}`}${{quarter:', aiming for 25 / 75',third:', aiming for 33.3 / 66.7'}[set[i].task]||''}</small></span></li>`).join('');
  $('again').hidden = $('retry').hidden = daily(); $('more').hidden = !daily(); $('share').className = daily() ? 'big' : 'big plain';
  $('share').onclick = async () => { const t = `Offcut ${daily() ? 'No. '+dayNo(date) : 'Unlimited'} · ${all}/500\n${scores.map(x => ['🟥','🟧','🟨','🟩'][tone(x.pts)-1]).join('')}\n✂️ Best cut: ${best}/100\n${location.href.split(/[?#]/)[0]}`; try { await navigator.clipboard.writeText(t); $('share').textContent = 'Copied!'; setTimeout(() => $('share').textContent = 'Share result',1800); } catch { prompt('Copy your result:',t); } };
}
/* ---------- today's five, or five more. Everything comes from the seed, so a day is the same for everyone */
/* places for the nail, checked to be well inside each shape and clear of its face */
const NAILS = {pear:[[104,167],[101,47],[134,107],[71,113],[146,152],[62,155],[101,86],[128,170]],sock:[[107,152],[80,38],[113,86],[164,158],[80,74],[113,50],[137,134],[80,137]],cloud:[[128,86],[38,131],[167,137],[71,86],[89,140],[167,95],[128,137],[65,116]],duck:[[98,164],[137,89],[41,113],[146,143],[98,116],[56,155],[116,140],[68,125]],cat:[[101,143],[134,173],[74,173],[110,107],[104,173],[83,119],[128,146],[74,146]],whale:[[107,101],[32,119],[179,98],[83,149],[140,143],[68,68],[137,110],[110,134]],cactus:[[101,155],[98,41],[107,104],[80,179],[122,179],[98,128],[101,176],[89,113]],teapot:[[104,158],[107,77],[158,113],[65,113],[134,140],[74,143],[131,98],[80,86]],dino:[[107,134],[146,92],[59,140],[137,122],[131,149],[80,122],[116,113],[86,143]],mushroom:[[101,59],[68,173],[173,101],[29,98],[131,170],[86,116],[53,56],[149,56]],fish:[[104,125],[176,89],[77,74],[53,128],[122,83],[137,113],[176,119],[86,101]],banana:[[116,137],[50,38],[53,107],[170,155],[137,164],[47,74],[101,158],[74,101]],strawberry:[[101,59],[95,170],[155,116],[41,107],[161,59],[47,50],[62,143],[119,137]],bulb:[[101,38],[83,176],[146,113],[47,101],[95,125],[149,59],[53,53],[122,158]],penguin:[[101,104],[65,176],[140,167],[80,35],[35,116],[161,110],[137,56],[59,77]],mitten:[[107,44],[146,176],[68,125],[152,101],[89,176],[38,83],[116,134],[149,56]],snowman:[[101,86],[77,173],[155,149],[47,116],[107,134],[143,104],[119,173],[47,152]],house:[[113,50],[50,170],[152,149],[50,92],[152,92],[98,140],[107,92],[59,131]]};
function rng(str){ let h = 2166136261; for (const c of str){ h ^= c.charCodeAt(0); h = Math.imul(h,16777619); } return () => { h = h+0x6D2B79F5|0; let t = Math.imul(h^h>>>15,1|h); t ^= t+Math.imul(t^t>>>7,61|t); return ((t^t>>>14)>>>0)/4294967296; }; }
const shuf = (a,r) => { a = a.slice(); for (let i=a.length-1;i>0;i--){ const j = Math.floor(r()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };
const PLAIN = Object.keys(SHAPES).filter(k => !TOPS[k]), DECK = 4;
/* daily shapes are dealt from a shuffled pack, so none comes back until the pack runs out */
function deal(seed){ const m = /^offcut:(\d{4}-\d\d-\d\d)$/.exec(seed), r = rng(seed), n = m ? dayNo(m[1])-1 : 0, days = Math.floor(PLAIN.length/DECK), pack = m ? shuf(PLAIN,rng('offcut:pack:'+Math.floor(n/days))) : shuf(PLAIN,r), from = m ? (n%days)*DECK : 0, s = pack.slice(from,from+DECK), last = m ? ['pizza','cookie'][n%2] : r() < .5 ? 'pizza' : 'cookie', part = (m ? n%2 : r() < .5) ? 'third' : 'quarter';
  const five = ['half','half','nail',part].map((task,i) => ({s:s[i],rot:Math.round(r()*70-35),flip:r() < .5,task})); five[2].nail = NAILS[s[2]][Math.floor(r()*NAILS[s[2]].length)]; five.push({s:last,rot:Math.round(r()*360),task:'share',tops:Math.floor(r()*3)}); return five; }
function open(){
  document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed',b.dataset.mode === prefs.mode)); date = today(); $('dayName').textContent = PUZLR.day ? `No. ${dayNo(date)}` : 'Daily';
  const saved = daily() ? read(`offcut:daily:${date}`) : null; set = deal(daily() ? `offcut:${date}` : `x${Date.now()}${Math.random()}`); scores = saved?.cuts || []; at = Math.min(4,scores.length); if (scores.length === 5) finish(); else start();
}
$('cut').onclick = slice; $('next').onclick = () => { if (at < 4){ at++; start(); } else finish(); };
const top0 = () => scrollTo({top:0});
$('again').onclick = () => { open(); top0(); }; $('retry').onclick = () => { at = 0; scores = []; start(); top0(); }; $('more').onclick = () => { mode('unlimited'); top0(); };
function mode(m){ prefs.mode = m; store('offcut:prefs',{mode:m}); open(); }
$('modes').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.mode !== prefs.mode) mode(b.dataset.mode); };
$('helpBtn').onclick = () => $('help').showModal(); $('help').onclick = e => { if (e.target === $('help')) $('help').close(); };
document.addEventListener('visibilitychange',() => { if (!document.hidden && daily() && date !== today()) open(); });
if (PUZLR.TEST) window.__o = {SHAPES,TOPS,NAILS,place,weigh,line,area,outline,deal,off,shares,points,slice,aim,get cur(){ return cur; },set cur(c){ cur = c; }};
if (Object.keys(NAILS).length) open();
