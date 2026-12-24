import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../engine.js';
import {EXTRA_GODS,EXTRA_ACTIONS,EXTRA_VOUCHERS,ruleUnits} from '../expansion.js';
const r=()=>.7;
function setup(){const s=E.newRun(r);s.round=4;s.money=100;s.dice.forEach((d,i)=>{d.value=[3,3,4,4][i];d.color=E.COLORS[i];});return s;}
function action(s,key,ids=[]){const id=s.nextId++;s.actions.push({id,key});return E.useAction(s,id,ids,[],r);}
test('expansion has exactly 50 Gods, 20 actions and 20 vouchers with unique catalog IDs',()=>{
 assert.equal(EXTRA_GODS.length,50);assert.equal(EXTRA_ACTIONS.length,20);assert.equal(EXTRA_VOUCHERS.length,20);
 for(const list of [E.GODS,E.ACTIONS,E.VOUCHERS]){assert.equal(new Set(list.map(i=>i.id)).size,list.length);assert.equal(new Set(list.map(i=>i.name)).size,list.length);}
});
// Exercise actual classified hands; every God must fire in at least one legal build.
for(const god of EXTRA_GODS)test(`${god.name} activates, previews without mutation and resolves in the actual score`,()=>{
 let found=false;
 for(let i=0;i<1600&&!found;i++){
  const s=setup();s.gods=[god.id];s.hands=1+i%3;s.rerolls=i%4;s.rerollsThisRound=i%5;s.scoredThisRound=i%3;s.actions=Array.from({length:i%3},(_,j)=>({id:s.nextId++,key:'six'}));
  if(god.id==='packed-house')s.gods.push('ember','odd','tide');
  if(god.id==='curator')s.vouchers.interest=1;
  const patterns=[[1,1,1,1],[2,2,3,3],[3,3,3,4],[4,4,4,4],[1,2,3,4],[3,4,5,6],[6,6,6,6],[1,1,2,2]];
  s.dice.forEach((d,j)=>{d.value=patterns[Math.floor(i/4)%patterns.length][j];d.color=E.COLORS[(j+i)%4];d.colorLocked=i%2===0;d.load=i%3===0?1:0;d.bonus=i%2===0?4:0;d.haunted=i%5===0;d.multBonus=i%3===0?1:0;if(i%7===0)d.roundColor='blue';if(i%3===0)d.enhancement=['bonus','mult','glass','lucky'][j];if(god.id==='small-bones-idol'){d.faces=[1,2,3,4];d.faceWeights=[1,1,1,1];d.value=Math.min(4,d.value);}});
  if(i%8===0)s.dice.forEach(d=>d.color='red');if(god.id==='two-crowns')s.dice.forEach((d,j)=>{delete d.roundColor;d.color=j<2?'red':'blue';});
  for(const ids of [[1,2],[1,2,3],[1,2,3,4],[4,3,2,1]]){
   const before=structuredClone(s),p=E.preview(s,ids);assert.deepEqual(s,before);
   if(!p?.activeGods.includes(god.id))continue;
   const n=E.scoreHand(s,ids,r);assert.ok(n.lastScore.activeGods.includes(god.id));assert.ok(Number.isFinite(n.lastScore.points));assert.equal(n.lastScore.steps.at(-1).points,n.lastScore.points);found=true;break;
  }
 }
 assert.ok(found,`${god.id} never activated`);
});
test('all twenty new actions consume once, preserve valid saves, and have concrete effects',()=>{
 for(const def of EXTRA_ACTIONS){let s=setup();s.dice[0].bonus=6;s.dice[0].colorLocked=true;s.dice[1].roundColor='blue';if(def.id==='midpoint')s.dice[0].value=2;
  const ids=def.targets===2?[1,2]:def.targets===1?[def.id==='odd-step'?3:1]:[];
  const before=structuredClone(s);const n=action(s,def.id,ids);assert.ok(E.validSave(n),def.id);assert.equal(n.actions.length,0);const effectBefore={dice:before.dice,levels:before.levels,money:before.money,roundEffects:before.roundEffects};const effectAfter={dice:n.dice,levels:n.levels,money:n.money,roundEffects:n.roundEffects};assert.notDeepEqual(effectAfter,effectBefore,def.id);assert.throws(()=>E.useAction(n,n.nextId-1,ids));
 }
 let s=setup();s=action(s,'twin-peak',[1,2]);assert.equal(s.dice[0].value,6);assert.equal(s.dice[1].value,6);
 s=setup();s.dice[0].bonus=10;s.dice[1].bonus=3;s=action(s,'soul-transfer',[1,2]);assert.equal(s.dice[0].bonus,0);assert.equal(s.dice[1].bonus,13);
 s=setup();s=action(s,'all-in');assert.equal(s.money,95);assert.equal(s.roundEffects.nextChips,50);assert.equal(s.roundEffects.nextMult,5);
 s=setup();s.money=4;const id=s.nextId++;s.actions.push({id,key:'all-in'});const before=structuredClone(s);assert.throws(()=>E.useAction(s,id));assert.deepEqual(s,before);
});
test('new scoring vouchers add exact listed bonuses and stack above campaign caps in endless',()=>{
 for(const v of EXTRA_VOUCHERS.filter(v=>v.rule)){
  let activated=false;
  for(const vals of [[2,2,3,3],[4,4,4,4],[1,2,3,4],[5,5,6,6]])for(const size of [2,3,4]){
   const s=setup();s.round=24;s.hands=1;s.dice.forEach((d,i)=>{d.value=vals[i];d.color='red';d.enhancement='bonus';d.roundColor='blue';d.load=1;});
   if(v.rule[0]==='high'){s.dice.forEach((d,i)=>{d.value=[1,2,4,6][i];d.color=E.COLORS[i];delete d.roundColor;});}
   if(v.rule[0].startsWith('red-'))s.dice.forEach(d=>{delete d.roundColor;d.color='red';});
   if(v.rule[0].startsWith('black-'))s.dice.forEach(d=>{delete d.roundColor;d.color='black';});
   if(v.rule[0].startsWith('gold-'))s.dice.forEach(d=>{delete d.roundColor;d.color='gold';});
   const ids=s.dice.slice(0,size).map(d=>d.id),base=E.preview(s,ids);if(!base)continue;
   const dice=base.scoringIds.map(id=>s.dice.find(d=>d.id===id)),units=ruleUnits(v.rule[0],{s,dice,kind:base.kind,color:d=>E.effectiveColor(s,d),crowned:E.crowned,slots:E.godSlots(s),retriggers:0});if(!units)continue;
   s.vouchers[v.id]=3;const p=E.preview(s,ids),gain=units*v.rule[2]*3*(v.rule[1]==='mult'?(E.COMBOS.find(c=>c.id===p.combo)?.factor||1):1);
   assert.equal(p[v.rule[1]==='chips'?'chips':'mult']-base[v.rule[1]==='chips'?'chips':'mult'],gain,v.id);assert.ok(E.validSave(s));activated=true;
  }
  assert.ok(activated,v.id);
 }
});
test('voucher coupons affect correct shop types; dividends pay exactly once on clear',()=>{
 const s=E.newRun(r,'market');s.phase='shop';s.money=1000;s.offers=E.shopOffers(s,r);const baseline=structuredClone(s.offers);s.vouchers['action-coupon']=1;s.vouchers['altar-coupon']=2;s.offers=E.shopOffers(s,r);
 for(const o of s.offers){const old=baseline.find(b=>b.id===o.id);assert.equal(o.price,Math.max(1,old.price-(o.type==='action'?1:o.type==='god'?2:0)));}
 const t=setup();t.score=E.targetForState(t)-1;t.vouchers['reroll-dividend']=2;t.vouchers['hand-dividend']=1;const n=E.scoreHand(t,[1,2],r);assert.equal(n.receipt.unused,(t.hands-1)*3+t.rerolls*2);assert.ok(E.validSave(n));
});
test('schema 11 migration retains a live build and initializes every new voucher',()=>{
 const s=setup();s.version=11;s.gods=['echo'];s.pairGrowth=3;s.levels.pair=8;for(const v of EXTRA_VOUCHERS)delete s.vouchers[v.id];const n=E.migrateSave(s);assert.ok(E.validSave(n));assert.deepEqual(n.dice,s.dice);assert.equal(n.money,s.money);assert.equal(n.levels.pair,8);assert.equal(n.pairGrowth,3);assert.ok(EXTRA_VOUCHERS.every(v=>n.vouchers[v.id]===0));assert.deepEqual(E.migrateSave(n),n);
});
test('every target and stakes-map target is a finite whole number in every mode and set',()=>{
 for(const mode of ['casual','hard','market'])for(const set of E.SETS)for(let round=0;round<90;round++){const target=E.targetFor(round,mode,set.id);assert.ok(Number.isFinite(target)&&Number.isInteger(target));assert.equal(E.stakesFor(round,mode,null,set.id).target,target);}
});
