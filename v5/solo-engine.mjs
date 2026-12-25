// Independent V5 solo gameplay prototype. Does not modify V4 rules.
export const scenarios={close:{target:18,balls:6,wickets:2},power:{target:30,balls:12,wickets:3},survive:{target:20,balls:12,wickets:1}};
const difficulties={rookie:0.12,pro:0,legend:-0.13};
export function validate(c){if(!c||!scenarios[c.scenario]||!(c.difficulty in difficulties)||!Number.isSafeInteger(c.seed)||c.seed<0||c.seed>4294967295)throw Error('Invalid challenge');return c}
export function dailySeed(date){const y=date.getUTCFullYear(),m=date.getUTCMonth()+1,d=date.getUTCDate();return y*10000+m*100+d}
export function createMatch(config){validate(config);return {...config,...scenarios[config.scenario],runs:0,turn:0,delivery:'Ready',last:'',rng:config.seed>>>0}}
function rand(n){const rng=(Math.imul(n,1664525)+1013904223)>>>0;return {rng,value:rng/4294967296}}
export function matchResult(s){if(s.runs>=s.target)return 'win';if(s.balls===0||s.wickets===0)return 'loss';return null}
export function playBall(s,shot){if(matchResult(s))throw Error('Match ended');const shots={defend:{risk:.025,power:0},rotate:{risk:.08,power:1},drive:{risk:.18,power:3},loft:{risk:.36,power:6}};if(!shots[shot])throw Error('Invalid shot');const a=rand(s.rng),b=rand(a.rng),risk=Math.min(.85,Math.max(.01,shots[shot].risk-difficulties[s.difficulty]));const out=a.value<risk;const runs=out?0:Math.max(0,shots[shot].power+(b.value<.25?-1:b.value>.85?1:0));return {...s,rng:b.rng,turn:s.turn+1,balls:s.balls-1,wickets:s.wickets-(out?1:0),runs:s.runs+runs,delivery:'Ball '+(s.turn+2),last:out?'WICKET!':runs+' run'+(runs===1?'':'s')+' from '+shot}}
export function challengeURL(base,c){validate(c);const u=new URL(base);u.searchParams.set('v5','1');u.searchParams.set('scenario',c.scenario);u.searchParams.set('difficulty',c.difficulty);u.searchParams.set('seed',String(c.seed));return u.toString()}
export function parseChallenge(search){const q=new URLSearchParams(search);if(q.get('v5')!=='1')return null;const raw=q.get('seed');if(!raw||!/^[0-9]{1,10}$/.test(raw))throw Error('Invalid seed');return validate({scenario:q.get('scenario'),difficulty:q.get('difficulty'),seed:Number(raw)})}
