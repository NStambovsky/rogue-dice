import {distribution} from './sets.js?v=23';
import {createPresenter,resolvePreferences,timingFor} from './presentation.js?v=20';
import {ENHANCEMENTS,GODS,ACTIONS,HANDS,newRun,targetFor,effectiveColor,colorDetails,paletteRule,preview,bestHand,reroll,scoreHand,advanceRound,buy,refreshShop,sellGod,useAction,sellAction,voucherLimit,burnHand,validSave,migrateSave,bossFor,stakesFor,VOUCHERS,actionSlots,godSlots,crowned,SETS,setConfig,targetForState,godSellPrice,refreshCost,COLORS,COMBOS,EVOLUTIONS,moveGod,reorderGods,evolveGod,pendingEvolutions,BOSSES,acknowledgeBoss,handLimit,continueEndless} from './engine.js?v=26';
const $=id=>document.getElementById(id),KEY='rogue-dice-run-v1';
const random=()=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296;};
const fmt=n=>Math.abs(n)>=1e9?Number(n).toExponential(2):Number(n).toLocaleString('en-US',{maximumFractionDigits:6});
const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
function patronArt(id,cls){const wrap=node('span',cls),svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),use=document.createElementNS('http://www.w3.org/2000/svg','use');svg.setAttribute('viewBox','0 0 32 40');svg.setAttribute('class','patron-art');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');use.setAttribute('href',`./assets/patrons.svg?v=5#${id}`);svg.append(use);wrap.append(svg);return wrap;}
const button=(text,cls,fn)=>{const e=node('button',cls,text);e.type='button';e.addEventListener('click',fn);return e;};
let preferences=resolvePreferences(null);try{preferences=resolvePreferences(JSON.parse(localStorage.getItem('rogue-dice-preferences-v1')));}catch{}
const presenter=createPresenter(()=>preferences);
function savePreferences(){try{localStorage.setItem('rogue-dice-preferences-v1',JSON.stringify(preferences));}catch{}}
let restoredRun=false,bestHandAssist=false;
let state=newRun(random,'casual','standard'),selected=[],held=[],busy=false,generation=0,inspected=null;
try{const data=JSON.parse(localStorage.getItem(KEY));const migrated=data?migrateSave(data.state):null;if(migrated){restoredRun=true;bestHandAssist=data.bestHandAssist===true;state=migrated;selected=Array.isArray(data.selected)?data.selected.filter(id=>state.dice.some(d=>d.id===id)).slice(0,state.maxHandSize):[];held=Array.isArray(data.held)?data.held.filter(id=>state.dice.some(d=>d.id===id)):[];}}catch{/* A missing or invalid save starts a fresh run. */}
function save(){try{localStorage.setItem(KEY,JSON.stringify({state,selected,held,bestHandAssist}));$('save-label').textContent='Run saved on this device.';}catch{$('save-label').textContent='Saving unavailable. Keep this tab open.';}}
function message(text){const e=$('message');e.textContent=text;e.style.animation='none';void e.offsetWidth;e.style.animation='';}
function commit(fn,{reset=false,notice=''}={}){if(busy)return;try{state=fn();if(reset){selected=[];held=[];}save();render();message(notice);}catch(e){message(e.message);}}
function animate(fn,{notice=''}={}){if(busy)return;busy=true;render();$('dice').classList.add('rolling');const token=generation;setTimeout(()=>{if(token!==generation)return;busy=false;$('dice').classList.remove('rolling');commit(fn,{notice});},280);}
function header(){
 const round=state.round%3,ante=Math.floor(state.round/3)+1,target=targetForState(state),stakes=stakesFor(state.round,state.mode,state.bossChoices,state.setId);
 $('show-set').textContent=`Set: ${setConfig(state.setId).name} ↗`;$('gods').dataset.slots=godSlots(state);
 $('show-vouchers').textContent=`Vouchers · ${Object.values(state.vouchers).reduce((a,b)=>a+b,0)} ↗`;
 $('mode-picker').textContent=`${state.mode==='casual'?'CASUAL':state.mode==='market'?'OPEN MARKET':'HARD'} ▾`;$('mode-picker').classList.toggle('hard',state.mode!=='casual');
 document.body.dataset.phase=state.phase;document.body.dataset.boss=stakes.boss?.id||'';
 $('hud').replaceChildren();
 for(const [label,value,cls,sub] of [['ANTE',state.round>=24?`${ante} · ∞`:`${ante} / 8`,'',`Round ${round+1} / 3`],['ROUND SCORE',fmt(state.score),'score-cell',''],['TARGET',fmt(target),'target-cell',''],['MONEY',`$${state.money}`,'money',''],['HANDS',`${state.hands}`,'hands',`of ${state.maxHands+state.roundEffects.hands}`],['REROLLS',`${state.rerolls}`,'rerolls',`of ${state.maxRerolls+state.roundEffects.rerolls}`]]){
  const cell=node('div',`hud-cell ${cls}${String(value).length>7?' long-value':''}`);cell.append(node('span','',label),node('strong','',value));if(sub)cell.append(node('small','',` ${sub}`));if(cls==='target-cell'){const bar=node('div','progress');bar.style.width=`${Math.min(100,state.score/target*100)}%`;cell.append(bar);}$('hud').append(cell);
 }
 $('stake-title').textContent=`ANTE ${ante} · ${stakes.label}${stakes.boss?' · '+stakes.boss.name:stakes.scale>1?' · STAKES ×'+stakes.scale:''}`;
 $('stake-change').textContent=stakes.previous?`${fmt(stakes.previous)} → ${fmt(target)} · ${state.mode==='casual'?'+100 / round':'+'+stakes.increase+'%'}`:`Target ${fmt(target)} · Opening table`;
 $('boss-rule').textContent=stakes.boss?stakes.boss.text:stakes.next?`Next target: ${fmt(stakes.next)}${bossFor(state.round+1,state.mode,state.bossChoices)?' · BOSS: d20 roll on entry':''}`:'Final target. Beat this round to win.';
 $('stakes-strip').classList.toggle('boss-active',!!stakes.boss);
 $('round-name').textContent=`ANTE ${ante} / ${stakes.label}`;
 $('round-heading').textContent=stakes.boss?stakes.boss.name:['A little faith. A little fortune.','The table remembers.','One more roll could change everything.'][round];
}
function renderGods(){
 $('god-count').textContent=`${state.gods.length} / ${godSlots(state)}`;$('gods').replaceChildren();
 for(const [index,id] of state.gods.entries()){
  const g=GODS.find(g=>g.id===id),rule=EVOLUTIONS[id],progress=state.godStates[id]||{progress:0,path:null},ready=rule&&progress.progress>=rule.goal&&!progress.path,path=rule?.options.find(o=>o.id===progress.path);
  const b=button('',`god-card ${g.color}${ready?' evolution-ready':''}`,()=>openGod(id));b.append(patronArt(g.id,'god-symbol'),node('strong','',g.name),node('small','',id==='echo'?`+${fmt(state.pairGrowth)} MULT`:path?path.name:rule?`${progress.progress}/${rule.goal} · ${ready?'EVOLVE ✦':rule.label}`:id==='relic'?`+${(state.totalScored+1)*5} NEXT CHIPS`:'TAP TO ARRANGE'));
  b.append(node('span','god-position',String(index+1)));
  if(rule)b.append(node('span','god-progress',path?'✦':ready?'EVOLVE':`${progress.progress}/${rule.goal}`));
  b.dataset.god=id;b.setAttribute('aria-label',`${g.name}. Position ${index+1}. ${g.text}${path?' Evolved: '+path.name+'. '+path.text:''}${rule?` Evolution ${progress.progress}/${rule.goal}.${ready?' Ready to evolve.':''}`:''}`);b.disabled=busy;
  b.draggable=!busy;
  b.addEventListener('dragstart',e=>{if(busy){e.preventDefault();return;}e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='move';});
  b.addEventListener('dragover',e=>{if(!busy)e.preventDefault();});
  b.addEventListener('drop',e=>{e.preventDefault();if(busy)return;const source=e.dataTransfer.getData('text/plain');if(!state.gods.includes(source)||source===id)return;const order=state.gods.filter(g=>g!==source);order.splice(index,0,source);commit(()=>reorderGods(state,order),{notice:'God order updated. Effects fire left to right.'});});
  $('gods').append(b);
 }
 for(let i=state.gods.length;i<godSlots(state);i++){const e=node('div','god-slot','✧');e.setAttribute('aria-label','Empty Dice God slot');$('gods').append(e);}
 $('gods').style.gridTemplateColumns=`repeat(${Math.min(6,godSlots(state))},minmax(0,1fr))`;
}
const pipPositions={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const crownDefinition='Top two natural faces: 5–6 on a d6, or 3–4 on a d4. Enables Crowned Gods; no bonus alone.';
function selectedDieFacts(d){const paint=colorDetails(state,d),max=d.faces.at(-1);return [
 d.enhancement?`${ENHANCEMENTS[d.enhancement].name.toUpperCase()} ENHANCEMENT: ${ENHANCEMENTS[d.enhancement].text} One enhancement slot; applying another replaces it. Color, loading, Gold Leaf, Haunt and Radiance stack separately.`:'No enhancement. Shop action cards can permanently apply Bonus, Mult, Lucky or Glass; one slot per die.',
 `Die ${d.id}: ${paint.color} ${d.value} on a d${d.faces.length}${held.includes(d.id)?' · HELD':''}.`,
 crowned(d)?`♕ CROWNED: ${crownDefinition} This die qualifies because it shows ${d.value}.`:`Not Crowned this roll. Its Crowned faces are ${d.faces.slice(-2).join(' and ')}.`,
 `Underlying color: ${d.color}${d.colorLocked?' · permanently locked':' · rerolls when unheld'}. Showing ${paint.color} via ${paint.source}${paint.temporary?' until the round ends':''}.`,
 held.includes(d.id)?'Held: rerolling the tray preserves this die’s value and color. Scoring or burning clears holds.':'Unheld: a tray reroll changes its value and, unless permanently locked, its color.',
 `Permanent scoring bonuses: +${d.bonus} Chips${d.multBonus?` and +${d.multBonus} Mult per trigger`:''}.${d.haunted?' Haunted: pip and permanent bonus Chips are multiplied by 1.5, rounded down on each trigger.':''}`,
 d.load?`Loaded +${d.load}: add ${d.load} to future face rolls, capped at ${max}.`:'No loading: face rolls use the weights below.',
 `Face probabilities before loading: ${distribution(d.faces,d.faceWeights)}.`,
 `Rolled color probabilities before overrides: ${distribution(COLORS,d.colorWeights)}.${d.shifting?' Shifting Sands excludes the current color when rerolling.':''}${d.colorLocked?' The permanent color lock prevents color rerolls.':''}`
 ];}
function inspectSelectedDice(){if(busy)return;presenter.skip();const dice=selected.map(id=>state.dice.find(d=>d.id===id)).filter(Boolean);if(dice.length)showDetails('SELECTED DICE',dice.length===1?`Die ${dice[0].id}`:`${dice.length} selected dice`,dice.flatMap(selectedDieFacts));}
function renderDieInspector(){const dice=selected.map(id=>state.dice.find(d=>d.id===id)).filter(Boolean),d=dice.at(-1);$('die-inspector').hidden=!d;$('tip').hidden=!!d;if(!d)return;
 const paint=colorDetails(state,d),crowns=dice.filter(crowned),title=`Die ${d.id} · ${paint.color} ${d.value}${held.includes(d.id)?' · HELD':''}`;
 $('die-inspector-title').textContent=title+(dice.length>1?` · ${dice.length} selected`:'');
 $('crowned-callout').hidden=!crowns.length;$('crowned-callout').textContent=crowns.length?`♕ CROWNED · ${crowns.length===1?'Die':'Dice'} ${crowns.map(d=>d.id).join(', ')}. ${crownDefinition}`:'';$('inspect-selected').disabled=busy;
 const facts=[d.enhancement?`${ENHANCEMENTS[d.enhancement].name}: ${ENHANCEMENTS[d.enhancement].text}`:null,d.colorLocked?'Color locked':'Color rerolls',d.bonus?`+${d.bonus} Chips`:null,d.load?`Loaded +${d.load}`:null,d.haunted?'Haunted ×1.5 Chips':null,d.multBonus?`+${d.multBonus} Mult per trigger`:null,paint.source!=='Rolled color'&&paint.source!=='Locked color'?paint.source:null].filter(Boolean);
 $('die-inspector-summary').textContent=facts.join(' · ')+'.';
 const inline=node('span','selection-inline');inline.append(node('strong','',title),node('span','',facts.join(' · ')));if(crowns.length)inline.append(node('span','crowned-inline',`♕ Crowned: ${crowns.length===1?'die':'dice'} ${crowns.map(d=>d.id).join(', ')}. ${crownDefinition}`));inline.append(button('All die details ↗','tool',inspectSelectedDice));$('dice-hint').replaceChildren(inline);
}
function renderDice(){
 $('dice').dataset.count=state.dice.length;$('dice').dataset.expanded=String(state.dice.length>4);
 $('dice').replaceChildren();
 for(const d of state.dice){const wrap=node('div','die-wrap');const color=effectiveColor(state,d);const b=button('',`die ${color} ${selected.includes(d.id)?'selected':''} ${held.includes(d.id)?'held':''}`,()=>{if(busy)return;if(!selected.includes(d.id)&&selected.length>=handLimit(state)){message(`Hand limit: ${handLimit(state)} dice. Deselect one before choosing another.`);return;}selected=selected.includes(d.id)?selected.filter(id=>id!==d.id):[...selected,d.id];save();render();});b.dataset.die=d.id;b.disabled=busy;const paint=colorDetails(state,d);b.title=`Original: ${d.color}. Showing ${color} via ${paint.source}.${paint.temporary?' Ends after this round.':''}`;b.setAttribute('aria-label',`${color} d${d.faces.length} die ${d.value}, original ${d.color}, ${paint.source}${crowned(d)?', Crowned':''}${d.load?`, loaded +${d.load}`:''}${d.bonus?`, +${d.bonus} Chips`:''}${held.includes(d.id)?', held':''}`);b.setAttribute('aria-pressed',String(selected.includes(d.id)));for(let i=0;i<9;i++)b.append(node('span',`pip ${pipPositions[d.value].includes(i)?'on':''}`));wrap.append(b);if(d.enhancement){wrap.dataset.enhancement=d.enhancement;b.setAttribute('aria-label',b.getAttribute('aria-label')+`, ${ENHANCEMENTS[d.enhancement].name} enhancement`);}const faceBadge=node('span','die-face-badge',`d${d.faces.length}${d.enhancement?' · '+ENHANCEMENTS[d.enhancement].name:''}`);faceBadge.setAttribute('aria-hidden','true');wrap.append(faceBadge);if(held.includes(d.id))wrap.append(node('span','hold-badge','HELD'));if(d.bonus||d.load||d.roundColor||d.colorLocked||d.haunted||d.multBonus||crowned(d))wrap.append(node('span','die-mods',[d.bonus?`+${d.bonus}C`:null,d.load?`+${d.load}P`:null,d.roundColor?'WASH':null,d.colorLocked?'LOCK':null,d.haunted?'HAUNT':null,d.multBonus?`+${d.multBonus}M`:null,crowned(d)?'♕':null].filter(Boolean).join(' ')));$('dice').append(wrap);}
 $('palette-status').replaceChildren(node('strong','',paletteRule(state)+(state.dice.some(d=>d.roundColor)?' + Wash':'')));
 const counts=node('span','palette-counts');for(const c of COLORS){const count=state.dice.filter(d=>effectiveColor(state,d)===c).length;const label=node('span','',({red:'R',black:'K',blue:'B',gold:'G'})[c]+':'+count);label.title=`${c}: ${count}`;label.prepend(node('i',c+'-dot'));counts.append(label);}$('palette-status').append(counts);
 $('palette-status').setAttribute('aria-label',`Color effects: ${paletteRule(state)}. Tap to inspect original colors and overrides.`);
 const result=preview(state,selected);
 $('hand-label').textContent=result?(result.uncertain?'ESTIMATED PREVIEW · ':'PREVIEW · ')+(result.kind==='high'?'HIGHEST DIE · FALLBACK':result.sameColor?`${effectiveColor(state,state.dice.find(d=>d.id===selected[0])).toUpperCase()} HAND · ${bossFor(state.round,state.mode,state.bossChoices)?.id==='pale'?'COLOR BONUS BLOCKED':'COLOR BONUS'}`:'MIXED COLORS'):selected.length===1?'A REGULAR HAND EXISTS IN THE TRAY':`SELECT DICE TO PREVIEW · ${selected.length}/${handLimit(state)}`;
 $('hand-name').textContent=result?`${result.comboName||result.name}${result.kind==='run'?` of ${selected.length}`:''} · Lv.${state.levels[result.kind]}`:selected.length===1?'Highest Die is fallback only':selected.length?'Not a scoring hand':'No hand selected';
 $('chips').textContent=result?fmt(result.chips):'0';$('mult').textContent=result?fmt(result.mult):'0';$('points').textContent=result?fmt(result.points):'0';document.querySelector('.score-math').classList.toggle('large-score',!!result&&Math.max(fmt(result.chips).length,fmt(result.mult).length,fmt(result.points).length)>=9);
 $('effects').replaceChildren(...(result?result.effects.map(e=>node('span','effect',e)):[]));
 $('score').disabled=!result||busy||state.phase!=='play';$('score').textContent=result?.kind==='high'?'Play highest die':'Play hand';$('reroll').disabled=busy||state.rerolls<=0||state.dice.every(d=>held.includes(d.id));
 $('reroll').replaceChildren(node('span','button-title','Reroll'),node('small','button-counter',`${state.rerolls} left`));
 $('score-details').disabled=!result;
 $('hold').disabled=busy||selected.length===0;$('hold').textContent=selected.length&&selected.every(id=>held.includes(id))?'Release selected':'Hold selected';$('best').hidden=!bestHandAssist;$('best').disabled=busy||!bestHandAssist;$('clear').disabled=busy||selected.length===0;$('burn').disabled=busy;
 $('dice-hint').textContent=state.rerolls===0&&!bestHand(state)?'No regular hand. Score Highest Die, use an action, or burn a hand.':held.length?`${held.length} held · Reroll changes the other dice. Select a group to score.`:`Select up to ${handLimit(state)} dice to score. Hold useful dice before rerolling.`;
 renderDieInspector();
 $('last-score').textContent=state.lastScore?`Last hand: ${state.lastScore.comboName||state.lastScore.name} · ${fmt(state.lastScore.chips)} × ${fmt(state.lastScore.mult)} = ${fmt(state.lastScore.points)}${state.lastScore.money?` · +$${state.lastScore.money}`:''}`:'';
}
$('inspect-selected').addEventListener('click',inspectSelectedDice);
$('palette-status').addEventListener('click',()=>showDetails('YOUR COLOR PALETTE',paletteRule(state),[
 'New runs start with four independently colored dice. Unheld dice reroll values and colors. Holds preserve both. Permanent paint locks color, but values still roll. Older saves keep their previous colors locked; start a new run for a fully rolling palette.',
 'Priority: a die’s round Wash → equipped color-changing God → palette license → original color. Washes last through rerolls and scoring hands until the next round. Selling a color God reveals the underlying colors. Permanent Seals lock the underlying color, even while masked.',
 ...state.dice.map(d=>`Die ${d.id} (${d.value}): ${d.colorLocked?'locked':'rolled'} ${d.color} → ${effectiveColor(state,d)} · ${colorDetails(state,d).source}`),
 ...VOUCHERS.filter(v=>state.vouchers[v.id]&&['dichrome','oceanore','spectrum'].includes(v.id)).map(v=>`${v.name}: ${v.text}`)
]));
function renderActions(host){
 host.replaceChildren();if(!state.actions.length){host.append(node('div','empty-action','No tricks up your sleeve. Find action cards in the market.'));return;}
 for(const a of state.actions){const def=ACTIONS.find(c=>c.id===a.key),box=node('article','action'),title=button('','action-info',()=>showDetails('ACTION CARD',def.name,[def.text]));title.append(node('i','',def.symbol),node('span','',def.name));box.append(title,node('p','',def.text));const tools=node('div','action-buttons');const use=button('Use card →','',()=>{
  if(['reroll','spotroll'].includes(a.key))animate(()=>{const n=useAction(state,a.id,selected,held,random);selected=[];return n;},{notice:`Used ${def.name}.`});
  else commit(()=>useAction(state,a.id,selected,held,random),{notice:`Used ${def.name}.`});
 });use.disabled=state.phase!=='play'||busy;tools.append(use,button('Sell · $1','',()=>commit(()=>sellAction(state,a.id),{notice:'Action sold for $1.'})));box.append(tools);host.append(box);}
}
function renderGuide(){
 $('hand-guide').replaceChildren();for(const key of Object.keys(HANDS).filter(k=>HANDS[k].minDice<=Math.min(state.dice.length,handLimit(state)))){const h=HANDS[key],level=state.levels[key],row=node('div','hand-guide-row'),left=node('div');left.append(node('strong','',h.name),node('small','',`LEVEL ${level} · ${key==='high'?'FALLBACK ONLY':key==='pair'?'2 MATCHING':key==='twopair'?'2 DIFFERENT PAIRS':key==='pact'?'3+ SAME COLOR':key==='run'?'3+ SEQUENTIAL':HANDS[key].minDice+' MATCHING'}`));const vals=node('span','values');vals.append(node('span','chips',`${h.chips+(level-1)*(h.chipStep||12)}`),node('span','',' × '),node('span','mult',`${h.mult+(level-1)*(h.multStep||1)}`));row.append(left,vals);$('hand-guide').append(row);}
}
let marketCategory='god';
$('market-search').addEventListener('input',()=>{if(state.phase==='shop'&&state.mode==='market')renderShop();});
const voucherMeta=Object.fromEntries(VOUCHERS.map(v=>[v.id,v]));
function renderShop(){
 const next=stakesFor(state.round+1,state.mode,state.bossChoices,state.setId);$('next-stakes').replaceChildren(node('strong','',`UP NEXT · ANTE ${next.ante} · ${next.label}`),node('p','',`${fmt(targetForState(state))} → ${fmt(next.target)} target · ${state.mode==='casual'?'+100 / round':'+'+next.increase+'%'}${next.boss?' · '+'a d20 selects 1 of 20 handicaps on entry':''}`));
 $('next-stakes').classList.toggle('boss-active',!!next.boss);
 $('continue').textContent=`Ante ${next.ante} · Round ${next.stage+1} →`;
 $('echo-shop').hidden=state.setId!=='echo-chamber';$('echo-label').textContent=`Spend an Echo token to duplicate a purchased Study or action · ${state.echoTokens} available`;$('use-echo').disabled=state.echoTokens===0;if(!state.echoTokens)$('use-echo').checked=false;
 const r=state.receipt;$('receipt').textContent=r?`Round cleared · $${r.base} reward + $${r.unused} unused resources + $${r.interest} interest = $${r.earned} earned.`:'';
 $('refresh').textContent=`Refresh shop · $${refreshCost(state)}`;$('refresh').disabled=state.money<refreshCost(state);$('refresh').hidden=state.mode==='market';
 $('market-search-label').hidden=state.mode!=='market';
 const query=state.mode==='market'?$('market-search').value.trim().toLowerCase():'';
 $('offers').replaceChildren();
 if(state.mode==='market'){
  const tabs=node('div','market-categories');
  for(const [type,label]of [['god','Gods'],['upgrade','Hand upgrades'],['action','Actions'],['voucher','Vouchers']])tabs.append(button(label,'tool',()=>{marketCategory=type;$('market-search').value='';renderShop();}));
  $('offers').append(tabs);
 }
 const visible=state.offers.filter(o=>{
  if(state.mode!=='market')return true;
  if(!query)return o.type===marketCategory;
  const meta=o.type==='god'?GODS.find(g=>g.id===o.key):o.type==='action'?ACTIONS.find(a=>a.id===o.key):o.type==='voucher'?voucherMeta[o.key]:{name:HANDS[o.key].name+' Study',text:'Hand upgrade Chips Mult'};
  return `${meta.name} ${meta.text} ${o.type}`.toLowerCase().includes(query);
 });
 if(!visible.length)$('offers').append(node('p','market-empty','No available cards match your search.'));
 for(const item of visible){
  const meta=item.type==='god'?GODS.find(g=>g.id===item.key):item.type==='action'?ACTIONS.find(a=>a.id===item.key):item.type==='voucher'?voucherMeta[item.key]:{name:`${HANDS[item.key].name} Study`,symbol:item.key==='run'?'↗':item.key==='triplet'?'Ⅲ':'Ⅱ',color:'teal',text:item.bought?`Purchased. Current level ${state.levels[item.key]}. Added +${HANDS[item.key].chipStep||12} base Chips and +${HANDS[item.key].multStep||1} base Mult for ${HANDS[item.key].name} hands this run.`:`Level ${state.levels[item.key]} → ${state.levels[item.key]+1}. Permanently +${HANDS[item.key].chipStep||12} base Chips and +${HANDS[item.key].multStep||1} base Mult for ${HANDS[item.key].name} hands this run.`};
  const box=node('article',`offer ${meta.color} ${item.bought?'sold':''}`),top=node('div','offer-top');top.append(node('span','',item.type==='god'?'DICE GOD':item.type==='upgrade'?'HAND UPGRADE':item.type==='voucher'?'VOUCHER':'ACTION CARD'),node('span','',item.bought?'SOLD':`${meta.rarity||'common'} · $${item.price}`));box.append(top,patronArt(item.type==='god'?item.key:item.type==='upgrade'?'study':item.type==='voucher'?'voucher':'action','offer-symbol'),node('h3','',meta.name),node('p','',meta.text));
  const b=button(item.bought?'Purchased ✓':`Buy · $${item.price} →`,'',()=>commit(()=>buy(state,item.id,random,$('use-echo').checked),{notice:`Bought ${meta.name}.`}));b.disabled=item.bought||state.money<item.price;box.append(b);$('offers').append(box);
 }
 renderActions($('shop-actions'));
}
function renderEnd(){const won=state.phase==='won';$('endless').hidden=!(won&&state.mode!=='casual');$('end-kicker').textContent=won?'EIGHT ANTES. ONE SURVIVOR.':'THE HOUSE COLLECTS.';$('end-title').textContent=won?'Fortune is yours.':'The dice fall silent.';$('end-detail').textContent=won?'You beat all 24 rounds. Your Gods, upgrades, and a little luck carried you to victory.'+(state.mode!=='casual'?' Keep your build and enter Endless: accelerating targets and a boss at the end of every ante.':'')+'':`Your run ended at Ante ${Math.floor(state.round/3)+1}, round ${state.round%3+1}. You scored ${fmt(state.score)} of ${fmt(targetForState(state))}. Every run is a new build.`;$('end-stats').textContent=`${state.totalScored} hands scored · ${state.gods.length} Gods · ${state.dice.length} dice`;}
function render(){
 const focus=document.activeElement?.dataset?.die;
 header();$('score-speed').value=preferences.speed;$('sound-toggle').setAttribute('aria-pressed',String(preferences.sound));$('sound-toggle').textContent=preferences.sound?'Sound: on':'Sound: off';renderGods();renderGuide();renderActions($('actions'));$('actions').dataset.count=state.actions.length;$('action-count').textContent=`${state.actions.length} / ${actionSlots(state)}`;
 $('play-view').hidden=state.phase!=='play';$('shop-view').hidden=state.phase!=='shop';$('end-view').hidden=!['won','lost'].includes(state.phase);
 if(state.phase==='play')renderDice();if(state.phase==='shop')renderShop();if(['won','lost'].includes(state.phase))renderEnd();
 if(state.bossRevealPending&&!$('boss-roll').open)queueMicrotask(showBossRoll);
 if(focus)document.querySelector(`[data-die="${Number(focus)}"]`)?.focus({preventScroll:true});
}
function openGod(id){
 if(busy||!state.gods.includes(id))return;inspected=id;const g=GODS.find(g=>g.id===id),index=state.gods.indexOf(id),rule=EVOLUTIONS[id],progress=state.godStates[id]||{progress:0,path:null},path=rule?.options.find(o=>o.id===progress.path);
 $('god-detail-body').replaceChildren(patronArt(g.id,'god-symbol'),node('h2','',g.name),node('p','',g.text),...(path?[node('p','evolution-active',`${path.name}: ${path.text}`)]:[]),node('p','order-note',`Position ${index+1} of ${state.gods.length}. Active God effects fire left → right. Add Mult before ×Mult to amplify it. Paint rules apply upfront. On desktop, you can also drag God cards.`));
 if(id==='echo')$('god-detail-body').append(node('p','',`Current growth: +${fmt(state.pairGrowth)} Mult. Future Pair growth: +${progress.path==='resonance'?'1':'0.5'}; Two Pair: +${progress.path==='resonance'?'2':'1'}.`));
 if(['ladder','pactkeeper'].includes(id))$('god-detail-body').append(node('p','',`Current growth: +${fmt(progress.growth||0)} Mult. Each qualifying scored hand grows it by +0.5; selling resets it.`));
 if(id==='relic')$('god-detail-body').append(node('p','',`Next scoring hand: +${(state.totalScored+1)*5} Chips.`));
 $('god-evolutions').replaceChildren();
 if(rule){
  const meter=node('progress','evolution-meter');meter.max=rule.goal;meter.value=progress.progress;meter.setAttribute('aria-label',`${rule.label}: ${progress.progress} of ${rule.goal}`);
  $('god-evolutions').append(node('p','evolution-status',`${rule.label}: ${progress.progress}/${rule.goal}${progress.path?' · EVOLVED':progress.progress>=rule.goal?' · CHOOSE YOUR EVOLUTION':''}`),meter);
  for(const choice of rule.options){const box=node('article','evolution-option');box.append(node('strong','',choice.name),node('p','',choice.text));const choose=button(progress.path===choice.id?'Chosen ✦':progress.path?'Other path':progress.progress<rule.goal?'Keep scoring to unlock':`Evolve: ${choice.name} →`,'button cream-button',()=>{commit(()=>evolveGod(state,id,choice.id),{notice:`${g.name} evolved into ${choice.name}.`});openGod(id);});choose.disabled=!!progress.path||progress.progress<rule.goal||!['play','shop'].includes(state.phase);box.append(choose);$('god-evolutions').append(box);}
 }
 $('god-left').disabled=index===0||!['play','shop'].includes(state.phase);$('god-right').disabled=index===state.gods.length-1||!['play','shop'].includes(state.phase);
 $('sell-god').hidden=state.phase!=='shop';$('sell-god').textContent=`Sell for $${godSellPrice(state,id)}${id==='finger'?' · removes its extra die':''}`;
 if(!$('god-detail').open)$('god-detail').showModal();
}
for(const [buttonId,direction]of [['god-left',-1],['god-right',1]])$(buttonId).addEventListener('click',()=>{commit(()=>moveGod(state,inspected,direction),{notice:'God order updated. Compare your score preview.'});openGod(inspected);});
$('close-god').addEventListener('click',()=>$('god-detail').close());$('sell-god').addEventListener('click',()=>{commit(()=>sellGod(state,inspected),{reset:true,notice:'God sold.'});$('god-detail').close();});
function startScoring(){
 if(busy){presenter.skip();return;}let result=preview(state,selected);if(!result)return;
 let next;try{next=scoreHand(state,result.scoringIds,random);result=next.lastScore;}catch(error){message(error.message);return;}
 const before=state;busy=true;render();state=next;selected=[];held=[];save();
 const finish=()=>{busy=false;render();if(pendingEvolutions(state).length&&['play','shop'].includes(state.phase))message('A God can evolve! Tap its glowing EVOLVE badge to choose a path.');if(['shop','won','lost'].includes(state.phase)){window.scrollTo({top:0,behavior:'smooth'});message(state.phase==='shop'?'Round cleared. Your winnings are in.'+(pendingEvolutions(state).length?' A God is ready to evolve!':''):state.phase==='won'?'You beat the house.':'Run over. A new build awaits.');}if(result.shattered?.length)message(`${result.shattered.length} Glass ${result.shattered.length===1?'die':'dice'} shattered and was replaced by a plain die. All investments in the broken die were lost.`);};
 if(preferences.speed==='instant'){finish();return;}
 presenter.score({before,next,result,onFinish:finish});
}
$('score').addEventListener('click',startScoring);
$('reroll').addEventListener('click',()=>animate(()=>{const n=reroll(state,held,random);selected=[];return n;}));
$('hold').addEventListener('click',()=>{if(busy)return;held=selected.every(id=>held.includes(id))?held.filter(id=>!selected.includes(id)):[...new Set([...held,...selected])];save();render();message('Held dice keep their values and colors when you reroll.');});
$('clear').addEventListener('click',()=>{selected=[];save();render();message('');});
$('best').addEventListener('click',()=>{if(busy||!bestHandAssist)return;const best=bestHand(state);selected=best?best.ids:[];save();render();message(best?`Best hand: ${best.value.name} for ${fmt(best.value.points)}.`:'No legal hand. Hold useful dice and reroll, use an action, or burn a hand.');});
$('burn').addEventListener('click',()=>{commit(()=>burnHand(state,random),{reset:true,notice:'Burned one hand for a fresh tray.'});if(state.phase==='lost')window.scrollTo({top:0,behavior:'smooth'});});
$('endless').addEventListener('click',()=>{commit(()=>continueEndless(state,random),{reset:true,notice:'Endless unlocked. Keep your build; the house raises the stakes.'});});
$('continue').addEventListener('click',()=>{commit(()=>advanceRound(state,random),{reset:true});const st=stakesFor(state.round,state.mode,state.bossChoices,state.setId);message(st.boss?`BOSS: ${st.boss.name}. ${st.boss.text}`:`Ante ${st.ante}, ${st.label.toLowerCase()}. Target ${fmt(st.target)} (+${st.increase}%).`);window.scrollTo({top:0,behavior:'smooth'});});
$('refresh').addEventListener('click',()=>commit(()=>refreshShop(state,random),{notice:'New offerings. Choose carefully.'}));
$('help').addEventListener('click',()=>{presenter.skip();$('rules').showModal();});$('close-help').addEventListener('click',()=>$('rules').close());
function restart(mode=state.mode,setId=state.setId,prepared=null,assist=false){presenter.skip();bestHandAssist=assist===true;generation++;busy=false;state=prepared||newRun(random,mode,setId);selected=[];held=[];$('dice').classList.remove('rolling');save();render();message('A new run. May the Gods be kind.');window.scrollTo({top:0,behavior:'smooth'});}
let pendingRun=null;
$('set-picker').replaceChildren(...SETS.map(set=>{const option=node('option','',set.name);option.value=set.id;return option;}));
function setLines(s){const cfg=setConfig(s.setId);return [cfg.text||'Legacy baseline with four-color dice.',`${s.baseDice} starting dice · ${cfg.hands} hands · ${cfg.rerolls} rerolls · ${cfg.godSlots} God slots · ${cfg.actionSlots} action slots · starting $${cfg.money||8}. Submit at most four dice. ${s.setId==='equilibrium'?'Targets ×2.':'Normal targets.'}`,...s.dice.map((d,i)=>`Die ${i+1}${d.colorLocked?' · locked '+d.color:''}: faces ${distribution(d.faces,d.faceWeights)}. Colors ${distribution(COLORS,d.colorWeights)}.${d.shifting?' Must change color when rolled.':''}${d.haunted?' Haunted: ×1.5 Chip contribution.':''}`)];}
function updateSetPreview(){const mode=document.querySelector('input[name=run-mode]:checked').value,setId=$('set-picker').value;pendingRun=newRun(random,mode,setId,{seals:[$('seal-one').value,$('seal-two').value]});$('seal-choices').hidden=setId!=='sealed-fate';$('set-preview').replaceChildren(...setLines(pendingRun).map(line=>node('p','',line)));}
for(const id of ['set-picker','seal-one','seal-two','mode-casual','mode-hard','mode-market'])$(id).addEventListener('change',updateSetPreview);
$('reroll-set-preview').addEventListener('click',updateSetPreview);
function chooseMode(){if(busy)return;$('best-hand-assist').checked=false;$('mode-casual').checked=state.mode==='casual';$('mode-hard').checked=state.mode==='hard';$('mode-market').checked=state.mode==='market';$('set-picker').value=state.setId;updateSetPreview();$('confirm-new').showModal();}
$('new').addEventListener('click',chooseMode);$('mode-picker').addEventListener('click',chooseMode);$('again').addEventListener('click',chooseMode);$('cancel-new').addEventListener('click',()=>$('confirm-new').close());$('start-new').addEventListener('click',()=>{$('confirm-new').close();restart(pendingRun.mode,pendingRun.setId,pendingRun,$('best-hand-assist').checked);});
$('show-set').addEventListener('click',()=>{presenter.skip();showDetails('YOUR DICE SET',setConfig(state.setId).name,setLines(state));});
save();render();

function showDetails(kicker,title,lines){$('details-kicker').textContent=kicker;$('details-body').replaceChildren(node('h2','',title),...lines.map(line=>node('p','',line)));$('details-dialog').showModal();}
$('close-details').addEventListener('click',()=>$('details-dialog').close());
$('show-vouchers').addEventListener('click',()=>{presenter.skip();const owned=VOUCHERS.filter(v=>state.vouchers[v.id]>0);showDetails('ACTIVE VOUCHERS',`Your run · ${owned.reduce((n,v)=>n+state.vouchers[v.id],0)} purchased`,owned.length?owned.map(v=>`${v.name} · ${state.vouchers[v.id]} / ${voucherLimit(state,v)===Infinity?'∞':v.max} purchased. ${v.text}`):['No vouchers purchased yet. Find permanent run upgrades in the market. This inventory shows only vouchers you own.']);});
$('show-hands').addEventListener('click',()=>{presenter.skip();showDetails('HAND VALUES','Your scoring hands',Object.entries(HANDS).filter(([,h])=>h.minDice<=Math.min(state.dice.length,handLimit(state))).map(([key,h])=>`${h.name} · Lv.${state.levels[key]} · ${fmt(h.chips+(state.levels[key]-1)*(h.chipStep||12))} base Chips × ${fmt(h.mult+(state.levels[key]-1)*(h.multStep||1))} Mult. ${key==='high'?'Fallback only.':key==='run'?'Three or four sequential values; the fourth adds +4 base Chips.':key==='pact'?'Three or four dice in one effective color.':key==='twopair'?'Two different matching pairs.':h.minDice+' matching values.'}`));});
$('score-details').addEventListener('click',()=>{const p=preview(state,selected);if(!p)return;showDetails('SCORE PREVIEW',`${p.comboName||p.name} · ${fmt(p.points)} points`,[p.uncertain?'Lucky preview uses expected bonuses. Actual chances roll independently on each trigger when you play; points and cash may be higher or lower. The hand type is fixed before luck resolves.':'Selecting dice only previews the result. Play hand banks the points and spends one scoring hand.']);$('details-body').append(node('p','simple-equation',`${fmt(p.chips)} Chips × ${fmt(p.mult)} Mult = ${fmt(p.points)} points`));const details=node('details'),summary=node('summary','','Show scoring steps'),list=node('ol','help-list');for(const effect of p.effects)list.append(node('li','',effect));details.append(summary,list);$('details-body').append(details);});
function explainControls(){showDetails('YOUR MOVE','What do the controls do?',[]);const list=node('ul','help-list');for(const [name,text]of [['Play hand','Plays the selected hand, banks its points and spends one scoring hand. Lucky bonuses roll when played, so its preview is an estimate. Selection alone does not play anything.'],['Reroll','Spends one reroll to change unheld dice. Held dice keep their value and color; permanent paint keeps its color. Release at least one die first.'],['Hold selected','Keeps the selected dice through a reroll. Tap again to release them.'],['Best hand (optional assist)','Available only if you enable it when starting a new run. Selects a strong hand without spending a resource. Off by default; your choice lasts for that run.'],['Clear','Deselects the dice. It costs nothing.'],['Burn a hand','Spends one scoring hand for a fresh tray and earns zero points.']]){const li=node('li');li.append(node('strong','',name+': '),document.createTextNode(text));list.append(li);}$('details-body').append(list);}
$('control-help').addEventListener('click',()=>{presenter.skip();explainControls();});
$('cards-help').addEventListener('click',()=>{presenter.skip();showDetails('ACTION CARDS','Use a card once',['Select a die, then choose Use card. Most cards need exactly one die. Carbon Copy and Borrowed Hue need two dice selected in order: source first, destination second.','Cards such as Overcharge need no die selected. Tap a card’s name for its exact instructions.','Using a card consumes it. Permanent enhancements last for this run; Washes last for the round. Discard frees a slot without using the effect.']);});
$('show-stakes').addEventListener('click',()=>{$('map-description').textContent=state.mode==='casual'?'CASUAL: targets increase by 100 every round. No bosses.':`${state.mode==='market'?'OPEN MARKET: full catalog; targets scale an extra ×1.35 each ante.':'HARD:'} a smooth rising curve with boss handicaps at the end of Antes 3 and 6. After winning Ante 8, continue into Endless: accelerating targets and a boss every ante. Equilibrium doubles all targets.`;const host=$('stakes-map-body');host.replaceChildren();for(let ante=state.round>=24?Math.max(0,Math.floor(state.round/3)-2):0;ante<(state.mode!=='casual'?Math.max(10,Math.floor(state.round/3)+4):8);ante++){const box=node('section',`ante-map-row ${Math.floor(state.round/3)===ante?'current':''}`);box.append(node('strong','',`ANTE ${ante+1}${state.mode!=='casual'&&(ante===2||ante===5||ante>=8)?' · BOSS ANTE':''}`));const rounds=node('div','map-rounds');for(let stage=0;stage<3;stage++){const r=ante*3+stage,st=stakesFor(r,state.mode,state.bossChoices,state.setId),cell=node('div',`map-round ${st.boss?'boss':''} ${r===state.round?'current':''}`);cell.append(node('span','',`${r<state.round?'✓ ':r===state.round?'▶ ':''}${st.label}`),node('strong','',fmt(st.target)));if(st.boss)cell.append(node('small','',state.bossChoices[r]?st.boss.name:'d20 · 20 possible'));rounds.append(cell);}box.append(rounds);const boss=bossFor(ante*3+2,state.mode,state.bossChoices);if(boss)box.append(node('p','',state.bossChoices[ante*3+2]?boss.text:'A saved d20 roll selects the handicap on entry.'));host.append(box);}$('stakes-map').showModal();});
$('close-stakes').addEventListener('click',()=>$('stakes-map').close());

$('score-speed').addEventListener('change',()=>{preferences.speed=$('score-speed').value;savePreferences();if(preferences.speed==='instant')presenter.skip();message(`Scoring speed: ${preferences.speed}.`);});
$('sound-toggle').addEventListener('click',()=>{preferences.sound=!preferences.sound;savePreferences();presenter.audioReady();$('sound-toggle').setAttribute('aria-pressed',String(preferences.sound));$('sound-toggle').textContent=preferences.sound?'Sound: on':'Sound: off';});
document.addEventListener('visibilitychange',()=>{if(document.hidden)presenter.skip();});
let bossRolling=false,bossTimer=null;
function showBossRoll(){
 if(bossRolling||!state.bossRevealPending)return;bossRolling=true;busy=true;
 const boss=bossFor(state.round,state.mode,state.bossChoices),face=BOSSES.findIndex(b=>b.id===boss.id)+1,dialog=$('boss-roll');
 $('boss-result-name').textContent='The house is rolling…';$('boss-result-rule').textContent='One of twenty handicaps. Your result is saved for this run.';$('face-boss').disabled=true;$('boss-roll-die').classList.add('rolling');dialog.showModal();
 const duration=preferences.speed==='instant'?0:1800,start=performance.now();
 function tick(){if(performance.now()-start<duration){$('boss-roll-die').textContent=1+Math.floor(Math.random()*20);bossTimer=setTimeout(tick,65);return;}$('boss-roll-die').textContent=face;$('boss-roll-die').classList.remove('rolling');$('boss-result-name').textContent=boss.name;$('boss-result-rule').textContent=boss.text;$('face-boss').disabled=false;}
 tick();
}
$('face-boss').addEventListener('click',()=>{if($('face-boss').disabled||!state.bossRevealPending)return;state=acknowledgeBoss(state);save();bossRolling=false;busy=false;$('boss-roll').close();render();message('Boss round. Make the build count.');});
$('boss-roll').addEventListener('cancel',event=>event.preventDefault());
const catalogs={enhancements:Object.entries(ENHANCEMENTS).map(([id,e])=>({id,...e,color:'teal',text:e.text+' Apply with a shop action card. One enhancement slot per die; another replaces it. Other permanent buffs stack separately.'})),combos:COMBOS.map(c=>({...c,symbol:'✦',color:'teal'})),gods:GODS,vouchers:VOUCHERS,actions:ACTIONS,bosses:BOSSES.map(b=>({...b,symbol:'⚄',color:'red'}))};
function showCollection(type='gods'){$('collection-body').replaceChildren(...catalogs[type].map(item=>{const card=node('article',`collection-card ${item.color}`);card.append(patronArt(type==='gods'?item.id:type==='vouchers'?'voucher':type==='combos'?'study':'action','collection-symbol'),node('strong','',item.name),node('small','',item.price===undefined?(type==='enhancements'?'PERMANENT DIE BUFF':type==='combos'?'HAND COMBO':'BOSS HANDICAP'):`${item.rarity||'common'} · $${item.price}`),node('p','',item.text));if(type==='gods'&&EVOLUTIONS[item.id]){const e=EVOLUTIONS[item.id];card.append(node('p','',`Evolution: ${e.goal} ${e.label.toLowerCase()}. Choose ${e.options.map(o=>o.name).join(' or ')}.`));}return card;}));for(const b of document.querySelectorAll('[data-catalog]'))b.setAttribute('aria-pressed',String(b.dataset.catalog===type));}
$('open-collection').textContent=`Card collection · ${GODS.length} Gods / ${VOUCHERS.length} vouchers / ${ACTIONS.length} actions ↗`;for(const [type,items]of Object.entries(catalogs))document.querySelector(`[data-catalog="${type}"]`).textContent=`${items.length} ${type==='gods'?'Dice Gods':type[0].toUpperCase()+type.slice(1)}`;
$('open-collection').addEventListener('click',()=>{$('rules').close();showCollection();$('collection').showModal();});$('close-collection').addEventListener('click',()=>$('collection').close());for(const b of document.querySelectorAll('[data-catalog]'))b.addEventListener('click',()=>showCollection(b.dataset.catalog));

const onboardingKey='rogue-dice-onboarding-v1';function acknowledgeWelcome(){try{localStorage.setItem(onboardingKey,'seen');}catch{}}
for(const link of document.querySelectorAll('[data-learn]'))link.addEventListener('click',acknowledgeWelcome);
$('dismiss-welcome').addEventListener('click',()=>{acknowledgeWelcome();$('welcome').close();});$('welcome').addEventListener('cancel',acknowledgeWelcome);
try{if(!restoredRun&&!localStorage.getItem(onboardingKey))$('welcome').showModal();}catch{}

const compactGame=matchMedia('(orientation:landscape) and (max-height:500px) and (max-width:1000px)');compactGame.addEventListener('change',event=>{if(event.matches&&state.phase==='play')requestAnimationFrame(()=>window.scrollTo({top:0,left:0,behavior:'auto'}));});
