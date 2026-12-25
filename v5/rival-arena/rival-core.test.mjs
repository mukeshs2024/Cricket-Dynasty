import test from 'node:test';import assert from 'node:assert/strict';import {createChallenge,join,result,winner,invite,liveAction,settings} from './rival-core.mjs';
const fresh=()=>createChallenge('abc123','Alice',{kind:'async',balls:6,seed:42});
test('validates settings',()=>{assert.equal(fresh().status,'waiting');assert.throws(()=>settings({kind:'live',balls:7,seed:1}));});
test('join exactly once',()=>{const c=join(fresh(),'Bob');assert.equal(c.status,'ready');assert.throws(()=>join(c,'Eve'));});
test('async winner',()=>{let c=join(fresh(),'Bob');c=result(c,'Alice',30);c=result(c,'Bob',24);assert.equal(winner(c),'Alice');});
test('ties',()=>{let c=join(fresh(),'Bob');c=result(c,'Alice',30);c=result(c,'Bob',30);assert.equal(winner(c),'tie');});
test('reject duplicate score',()=>{let c=result(join(fresh(),'Bob'),'Alice',20);assert.throws(()=>result(c,'Alice',25));});
test('invite link',()=>assert.equal(invite('https://example.com/','abc123'),'https://example.com/?rival=abc123'));
test('live action validation',()=>{assert.equal(liveAction('abc123','alice',0,'attack').turn,0);assert.throws(()=>liveAction('abc123','alice',-1,'attack'));});
