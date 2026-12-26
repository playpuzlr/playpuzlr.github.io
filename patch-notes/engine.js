/* Patch Notes: the little game being patched. It plays itself, so the same build always ends the same way.
   Tiles are 1 x 1. Four dials (1 to 9) and four switches; the switches quietly push the dials about too. */
const MAP = [
'........................',
'........................',
'........................',
'.............o..........',
'........................',
'........................',
'........................',
'.................###....',
'............####.###....',
'.P..o.......####..o.E..G',
'#####BBB#^^#############'];
const DIALS = ['gravity','jump','speed','size'], SWITCHES = ['floor','boing','goose','double'];
const EFFECT = {floor:{speed:2},boing:{gravity:-2},goose:{size:2},double:{jump:-2}};
function real(b){ const r = {}; for (const d of DIALS) r[d] = b[d]; for (const k of SWITCHES) if (b[k]) for (const d in EFFECT[k]) r[d] += EFFECT[k][d]; for (const d of DIALS) r[d] = Math.max(1,Math.min(9,r[d])); return r; }
const W = MAP[0].length, H = MAP.length, DT = 1/60;
const AT = Array.from({length:H},(_,y) => Array.from(MAP[y])), at = (x,y) => x < 0 || x >= W ? '#' : y < 0 || y >= H ? '.' : AT[y][x];
const START = [1,9], GOAL = [23,9], COINS = [[4,9],[13,3],[18,9]], GOOSE = 20;
function world(b){
  const r = real(b), z = .3+r.size*.14, p = {w:.76*z,h:.98*z,vx:0,vy:0,ground:true}; p.x = START[0]+.5-p.w/2; p.y = 10-p.h;
  const gz = b.goose ? 1.7 : 1, gw = .9*gz;
  return {b,r,p,g:6+r.gravity*4.8,j:4.5+r.jump*1.35,v:1.2+r.speed*.75,goose:{x:GOOSE+.5-gw/2,y:10-.9*gz,w:gw,h:.9*gz,d:-1,home:GOOSE},t:0,over:null,why:'',jumps:0,air:0,coins:[0,0,0],top:p.y,bonk:0,boings:0,overGoose:false,since:0,best:p.x,used:false,log:[]};
}
const solid = (s,x,y) => { const c = at(x,y); return c === '#' || c === 'B' && s.b.floor; };
const hits = (s,x,y,w,h) => { const x1 = Math.floor(x+w-1e-6), y1 = Math.floor(y+h-1e-6); for (let j=Math.floor(y+1e-6);j<=y1;j++) for (let i=Math.floor(x+1e-6);i<=x1;i++) if (solid(s,i,j)) return true; return false; };
function step(s){
  if (s.over) return; const {p,b,goose:e} = s; s.t += DT;
  const end = (o,y) => { s.over = o; s.why = y; };
  if (p.ground){   /* the tester holds right and jumps at walls, gaps, sharp things and geese */
    const f = p.x+p.w, foot = p.y+p.h, row = Math.floor(foot+.5), ahead = Math.floor(f+.1); let go = hits(s,f,p.y+.02,.28,p.h-.04);
    if (!solid(s,ahead,row)){ const c = at(ahead,row); if (c === '^' ? !b.boing : foot > 9.5) go = true; }
    if (!b.goose && e.x-f < .9 && e.x+e.w > p.x && Math.abs(e.y+e.h-foot) < .4) go = true;
    if (b.goose && e.x-f < .28 && e.x+e.w > p.x && foot > e.y+.05) go = true;
    if (go){ p.vy = -s.j; p.ground = false; p.used = false; s.jumps++; s.hop = s.t; }
  } else if (b.double && !p.used && p.vy > 0){ p.vy = -s.j*.85; p.used = true; s.jumps++; s.hop = s.t; }
  p.vx = s.v; p.vy = Math.min(24,p.vy+s.g*DT);
  const big = (x,y) => b.goose && x < e.x+e.w && x+p.w > e.x && y < e.y+e.h && y+p.h > e.y, block = (x,y) => hits(s,x,y,p.w,p.h) || big(x,y);
  const nx = p.x+p.vx*DT; if (block(nx,p.y)){ let k = 0; while (k++ < 12 && !block(p.x+.01,p.y)) p.x += .01; } else p.x = nx;
  const ny = p.y+p.vy*DT, was = p.ground; p.ground = false;
  if (block(p.x,ny)){ const g = Math.sign(p.vy); let k = 0; while (k++ < 45 && !block(p.x,p.y+g*.01)) p.y += g*.01; if (g > 0) p.ground = true; else s.bonk++; p.vy = 0; } else p.y = ny;
  if (!p.ground) s.air += DT;
  if (!b.goose){ e.x += e.d*1.1*DT; if (Math.abs(e.x+e.w/2-e.home-.5) > .9) e.d *= -1; }
  const x0 = Math.floor(p.x+.12), x1 = Math.floor(p.x+p.w-.12), foot = p.y+p.h;
  for (let i=x0;i<=x1;i++) if (at(i,10) === '^' && foot > 10.35){ if (b.boing){ if (p.vy > 0 || p.ground){ p.vy = -s.j*1.3; p.y = 10.34-p.h; p.ground = false; p.used = false; s.boings++; s.hop = s.t; } } else return end('dead','spikes'); }
  COINS.forEach(([x,y],i) => { if (!s.coins[i] && p.x < x+.8 && p.x+p.w > x+.2 && p.y < y+.8 && foot > y+.2){ s.coins[i] = 1; s.log.push([s.t,i]); } });
  if (p.x < e.x+e.w && p.x+p.w > e.x){ if (!b.goose && p.y+.1 < e.y+e.h && foot > e.y+.12) return end('dead','goose'); if (foot <= e.y+.1) s.overGoose = true; }
  s.top = Math.min(s.top,p.y); if (p.y > H+.5) return end('dead','fell');
  if (p.x+p.w > GOAL[0]+.35 && p.y < 10 && foot > 7.6){ s.flying = !p.ground; return end('win','goal'); }
  if (p.x+p.w > W-.02 && foot <= 7.6){ /* sails over the flag and slides down the edge */ s.over_ = true; }
  if (p.x > s.best+.3){ s.best = p.x; s.since = s.t; } if (s.t-s.since > 3 || s.t > 25) return end('dead','stuck');
}
const run = b => { const s = world(b); while (!s.over) step(s); return s; };
if (typeof module !== 'undefined') module.exports = {MAP,DIALS,SWITCHES,EFFECT,real,world,step,run};
