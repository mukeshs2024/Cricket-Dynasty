import test from 'node:test';import assert from 'node:assert/strict';import {createMatch,playBall,matchResult,dailySeed,challengeURL,parseChallenge} from './solo-engine.mjs';
const cfg={scenario:'close',difficulty:'pro',seed:42};
test('initial state',()=>{const s=createMatch(cfg);assert.equal(s.target,18);assert.equal(s.balls,6)});
test('deterministic same shot sequence',()=>{let a=createMatch(cfg),b=createMatch(cfg);for(const shot of ['drive','rotate','loft','defend']){if(matchResult(a))break;a=playBall(a,shot);b=playBall(b,shot)}assert.deepEqual(a,b)});
test('reject invalid shot and seed',()=>{assert.throws(()=>playBall(createMatch(cfg),'hack'));assert.throws(()=>createMatch({...cfg,seed:-1}))});
test('no play after result',()=>{let s=createMatch(cfg);while(!matchResult(s))s=playBall(s,'defend');assert.throws(()=>playBall(s,'drive'))});
test('share and parse challenge',()=>{const u=challengeURL('https://example.com/v5/preview.html',cfg);assert.deepEqual(parseChallenge(new URL(u).search),cfg)});
test('reject forged challenge parameters',()=>assert.throws(()=>parseChallenge('?v5=1&scenario=close&difficulty=pro&seed=-1')));
test('UTC daily challenge stable',()=>assert.equal(dailySeed(new Date('2026-12-25T08:00:00Z')),20261225));
