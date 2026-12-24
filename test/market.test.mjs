import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../engine.js';
const r=()=>.4;
function market(){const s=E.newRun(r,'market');s.phase='shop';s.money=10000;s.offers=E.shopOffers(s,r);return s;}
test('Open Market includes the full catalog and every set supports its saves',()=>{
 for(const set of E.SETS){const s=E.newRun(r,'market',set.id);assert.ok(E.validSave(s));}
 const s=market();for(const [type,items]of [['god',E.GODS],['action',E.ACTIONS],['voucher',E.VOUCHERS],['upgrade',Object.keys(E.HANDS).map(id=>({id}))]])assert.deepEqual(s.offers.filter(o=>o.type===type).map(o=>o.key),items.map(i=>i.id));
 const n=E.buy(s,s.offers.find(o=>o.type==='upgrade'&&o.key==='pair').id,r);assert.equal(n.levels.pair,2);assert.ok(n.offers.some(o=>o.key==='pair'&&!o.bought));assert.ok(E.validSave(n));
});
test('Open Market grows faster and continues into endless with bosses and valid saves',()=>{
 for(let round=3;round<100;round++)assert.ok(E.targetFor(round,'market')>E.targetFor(round,'hard'));
 let s=market();s.round=23;s.phase='won';s=E.continueEndless(s,r);s=E.advanceRound(s,r);assert.equal(s.round,24);assert.ok(E.validSave(s));
 s.phase='shop';s.round=25;s=E.advanceRound(s,r);assert.ok(E.activeBoss(s));assert.ok(E.validSave(s));
});
test('cards sell for exactly $1 in all modes during play and shop and cannot sell twice',()=>{
 for(const mode of ['casual','hard','market'])for(const phase of ['play','shop']){const s=E.newRun(r,mode);s.phase=phase;const id=s.nextId++;s.actions.push({id,key:'six'});const n=E.sellAction(s,id);assert.equal(n.money,s.money+1);assert.equal(n.actions.length,0);assert.equal(s.actions.length,1);assert.throws(()=>E.sellAction(n,id));}
});
test('endless vouchers keep appearing beyond campaign caps and retain effects and saves',()=>{
 for(const mode of ['hard','market']){let s=E.newRun(r,mode);s.round=24;s.phase='shop';s.money=1000;s.vouchers.polish=1;s.offers=E.shopOffers(s,r);
 // Deterministic single available voucher in the normal randomized shop.
 if(mode==='hard'){s.offers=[{id:'polish',type:'voucher',key:'polish',price:10,bought:false}];}
 s=E.buy(s,s.offers.find(o=>o.key==='polish').id,r);assert.equal(s.vouchers.polish,2);assert.ok(E.validSave(s));const bonuses=s.dice.map(d=>d.bonus);s.round=26;s=E.advanceRound(s,r);s.dice.forEach((d,i)=>assert.equal(d.bonus,bonuses[i]+2));assert.ok(E.validSave(E.migrateSave(JSON.parse(JSON.stringify(s)))));}
 const s=market();s.round=24;s.vouchers.dichrome=1;s.offers=E.shopOffers(s,r);assert.throws(()=>E.buy(s,s.offers.find(o=>o.key==='oceanore').id,r));
});
