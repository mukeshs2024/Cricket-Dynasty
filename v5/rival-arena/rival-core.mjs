// Cricket Dynasty V5 Rival Arena — protocol foundation
export const PROTOCOL_VERSION=1;
export function settings(s){if(!s||!['live','async'].includes(s.kind)||![6,12,18].includes(s.balls)||!Number.isSafeInteger(s.seed)||s.seed<0||s.seed>4294967295)throw Error('Invalid settings');return {...s};}
export function createChallenge(id,host,config){if(!/^[\w-]{6,64}$/.test(id)||!host||host.length>32)throw Error('Invalid challenge');return {version:1,id,host,config:settings(config),guest:null,status:'waiting',results:{}};}
export function join(c,guest){if(c.status!=='waiting'||!guest||guest===c.host||guest.length>32)throw Error('Cannot join');return {...c,guest,status:'ready'};}
export function result(c,player,score){if(!['ready','playing'].includes(c.status)||![c.host,c.guest].includes(player)||c.results[player]||!Number.isInteger(score)||score<0)throw Error('Invalid result');const results={...c.results,[player]:score};return {...c,results,status:results[c.host]!==undefined&&results[c.guest]!==undefined?'completed':'playing'};}
export function winner(c){if(c.status!=='completed')return null;return c.results[c.host]===c.results[c.guest]?'tie':c.results[c.host]>c.results[c.guest]?c.host:c.guest;}
export function invite(base,id){if(!base.startsWith('https://')||!/^[\w-]{6,64}$/.test(id))throw Error('Invalid URL');const u=new URL(base);u.searchParams.set('rival',id);return u.toString();}
export function liveAction(roomId,playerId,turn,choice){if(!/^[\w-]{6,64}$/.test(roomId)||!playerId||!Number.isInteger(turn)||turn<0||!['attack','defend','balanced','yorker','pace','spin'].includes(choice))throw Error('Invalid action');return {version:1,roomId,playerId,turn,choice};}
