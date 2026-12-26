/* The tickets pile up: every one has to stay closed for the next to arrive.
   live = it depends on the playtest, ok(s,b,x): true closed, false open, null not known yet */
const words = t => t.trim().split(/\s+/).filter(w => /[a-z0-9]/i.test(w));
const dialSum = b => DIALS.reduce((n,d) => n+b[d],0), onCount = b => SWITCHES.filter(k => b[k]).length;
const TICKETS = [
  {t:'Players never reach the flag',by:'xX_Gary_Xx',say:'walked right. fell out of the universe. 2/10',live:1,ok:s => s.over ? s.over === 'win' : null,rev:'I reached the flag. I cried'},
  {t:'It’s over too fast. Make it last 6 seconds',by:'RefundRick',say:'I sneezed and missed the whole game',live:1,ok:s => s.t >= 6 ? true : s.over ? false : null,note:s => s.over ? s.t.toFixed(1)+' seconds' : '',rev:'so long. so much content'},
  {t:'Spend exactly $17 on your dials',by:'Brenda from Accounting',say:'Each point on a dial costs $1. Go over $17 and we’re broke. Go under and they cut our budget.',ok:(s,b) => dialSum(b) === 17,note:(s,b) => '$'+dialSum(b)+' of $17',rev:'Within budget. Suspicious.'},
  {t:'The title needs one word for every jump',by:'Kyle from Marketing',say:'The title should show people how much jumping they get. If they jump five times, give me five words.',live:1,ok:(s,b,x) => words(x.title).length < s.jumps ? false : s.over ? words(x.title).length === s.jumps : null,note:(s,b,x) => s.over ? `${s.jumps} ${s.jumps === 1 ? 'jump' : 'jumps'}, ${words(x.title).length} ${words(x.title).length === 1 ? 'word' : 'words'}` : '',rev:'the title really captures the jumping'},
  {t:'Nobody can get the coin in the sky',by:'CoinGoblin',say:'it LOOKS at me',live:1,ok:s => s.coins[1] ? true : s.over ? false : null,rev:'I have the sky coin. it is mine'},
  {t:'No two dials can show the same number',by:'QA Dave',say:'When two match, I mix them up and break things.',ok:(s,b) => new Set(DIALS.map(d => b[d])).size === 4,rev:'Four different numbers. Went home happy.'},
  {t:'The title must mention the goose',by:'The goose’s agent',say:'My client is the star. Keep it to 24 letters so it fits the poster, and use no word twice.',ok:(s,b,x) => { const w = words(x.title.toLowerCase()); return /\bgoose\b/i.test(x.title) && x.title.trim().length <= 24 && new Set(w).size === w.length; },note:(s,b,x) => `${x.title.trim().length} of 24 letters`,rev:'My client is satisfied.'},
  {t:'The goose is sitting on your dials',by:'QA Dave',say:'Tap it to shoo it. It hops to the next dial and always pushes that one up by 1.',ok:(s,b,x) => x.shoos > 0,goose:1,rev:'It’s fine. We share the desk now.'},
  {t:'Turn on at least two switches',by:'Sue, the office manager',say:'We paid for four and you’re barely using them.',ok:(s,b) => onCount(b) >= 2,note:(s,b) => onCount(b)+' on',rev:'Finally, a return on our switches.'},
  {t:'Get every coin in one go',by:'CoinGoblin',say:'yes. the tunnel one too. I have needs',live:1,ok:s => s.coins.every(Boolean) ? true : s.over ? false : null,note:s => `${s.coins.reduce((a,c) => a+c,0)} of 3`,rev:'ALL the coins. goodbye, daylight'},
];
if (typeof module !== 'undefined') module.exports = {TICKETS};
