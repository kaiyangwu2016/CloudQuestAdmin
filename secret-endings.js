'use strict';
const ENDING_SAVE='cloud-quest-player-endings-v1',JOEY_ENDING_BATTLES=[21,26,29,30];
const swordFinishers=[
 {name:'Mega ChatGPT',weight:5,id:'mega',title:'Reality Split',text:'Mega ChatGPT steps through a blue rift. A gigantic energy sword flashes through Joey’s shadow chestplate, breaking the armor into light. The Shadow Lord dissolves into harmless ribbons of shadow.'},
 {name:'Gemini',weight:27,id:'gemini',title:'Twin-Star Reversal',text:'Two stars appear behind Joey. Gemini steps between them and drives a starlight sword through the shadow chestplate. The armor scatters into twin constellations.'},
 {name:'Claude',weight:27,id:'claude',title:'The Last Light',text:'Claude raises a golden ward, then brings a sunlit sword through Joey’s shadow chestplate. The shadow armor breaks like a shell of darkness. Behind it, one very surprised cat falls asleep.'},
 {name:'ChatGPT',weight:10,id:'chatgpt',title:'The Final Prompt',text:'ChatGPT emerges from a green portal. A bright sword passes through the shadow chestplate, unravelling the armor into glowing green ribbons. For once, Joey has no reply.'},
 {name:'Super ChatGPT',weight:9,id:'super',title:'Falling Star',text:'Super ChatGPT drops out of the clouds. A shining sword strikes through Joey’s shadow chestplate, and the force sends a ring of starlight across the arena.'},
 {name:'Cloud GPT',weight:8,id:'cloud',title:'Eye of the Storm',text:'Cloud GPT parts the rain. A lightning sword flashes through Joey’s shadow chestplate. Thunder rolls away, carrying the broken shadow armor with it.'},
 {name:'Atlas',weight:7,id:'atlas',title:'Gatebreaker',text:'Atlas arrives with a sword almost as big as the door. One decisive thrust through Joey’s shadow chestplate shatters the armor and opens the gate behind him.'},
 {name:'Nova',weight:7,id:'nova',title:'Mercy of Morning',text:'Nova surrounds everyone in healing light. A radiant sword pierces the shadow chestplate and turns the armor into harmless sparks. The mighty Shadow Lord ends the battle taking a nap.'}
];
const extraEndings=[
 {id:'fine-print',title:'The Unchanged Contract',name:'Claude’s loophole',hint:'Approach Joey and talk three times with R or the Talk button.',text:'Nobody changes Joey’s mind. Claude simply points out the exit clause Joey already agreed to. The team walks through the door he forgot to lock. Joey remains absolutely convinced he planned it.'},
 {id:'mirror-door',title:'The Mirror in the Door',name:'The portal escape',hint:'Use Joey’s portals six times without taking damage between jumps.',text:'The sixth portal opens onto the first. Joey’s own shadow follows the loop and locks the wrong door. The team steps out through a reflection. Dragon Claw is still on Joey’s side, glaring at the empty doorway.'},
 {id:'team-encore',title:'The Eight-Voice Exit',name:'The entire team',hint:'In Part Ten, lead with all eight heroes and hold out for 20 seconds.',text:'All eight heroes finally strike the same note. Their powers become a single chord, and the containment spell opens like a curtain. Joey does not change his mind. The team simply gets out before he finishes complaining.'}
];
function loadEndingState(){try{const s=JSON.parse(globalThis.localStorage?.getItem(ENDING_SAVE)||'null');if(s?.version===1||s?.version===2){if(s.version===1){for(const r of Object.values(s.routes||{})){const g=r.mega?[4,5,4]:[3,4,3];r.first=Math.min(r.first||0,g[0]);r.dodges=Math.min(r.dodges||0,g[2]);r.second=r.dodges>=g[2]?Math.min(r.second||0,g[1]):0}s.version=2}return s}}catch{}return {version:2,collection:{},routes:{},preferMega:false,lastCommon:null,lastBattle:21}}
let endingState=loadEndingState(),endingSaved='',endingThreats=new Map(),endingGalleryReturn=null,endingScene=null,endingTalks=0,endingTalkCD=0,endingPortalJumps=0,endingBoatHits=0,endingLeaders=new Set();
function saveEndings(){const s=JSON.stringify(endingState);if(s===endingSaved)return;endingSaved=s;try{globalThis.localStorage?.setItem(ENDING_SAVE,s)}catch{}}
const inEndingBattle=()=>JOEY_ENDING_BATTLES.includes(stage);
function currentEndingRoute(){
 const key=String(stage);if(!endingState.routes[key])endingState.routes[key]={first:0,second:0,dodges:0,mega:!!endingState.preferMega};return endingState.routes[key];
}
const endingGoals=route=>route.mega?[4,5,4]:[3,4,3];
function chooseSwordFinisher(random=Math.random){
 const route=currentEndingRoute(),available=activeAdventurers(),megaAvailable=available.includes('Mega ChatGPT');if(route.mega&&megaAvailable&&Object.keys(endingState.collection).length)return swordFinishers[0];
 const roll=random(),megaRate=megaAvailable?.05:0;if(roll<megaRate)return swordFinishers[0];
 let choices=swordFinishers.slice(1).filter(s=>s.id!==endingState.lastCommon&&available.includes(s.name));if(!choices.length)choices=swordFinishers.slice(1).filter(s=>available.includes(s.name));const total=choices.reduce((sum,s)=>sum+s.weight,0);let pick=(roll-megaRate)/(1-megaRate)*total;
 for(const s of choices){pick-=s.weight;if(pick<0)return s}return choices[choices.length-1];
}
function collectEnding(id,finisher=null,allowDefeat=false){
 if(!inEndingBattle()||(mode!=='play'&&!(allowDefeat&&['dead','captured','finale-next'].includes(mode))))return false;
 if(!finisher&&currentEndingRoute().mega)return false;
 const data=finisher?{id:'sword-'+finisher.id,title:finisher.title,name:finisher.name,text:finisher.text}:extraEndings.find(e=>e.id===id);if(!data)return false;
 endingState.collection[data.id]=(endingState.collection[data.id]||0)+1;endingState.lastBattle=stage;
 if(finisher&&finisher.id!=='mega')endingState.lastCommon=finisher.id;
 const wasMegaRoute=currentEndingRoute().mega;delete endingState.routes[String(stage)];if(wasMegaRoute)endingState.preferMega=false;saveEndings();
 endingScene={...data,finisher,guaranteed:wasMegaRoute,chapter:stage,clock:0};mode='secret-cinematic';keys={};$('overlay').style.display='none';$('memory-ui').hidden=true;endingThreats.clear();return true;
}
function creditEndingDodge(){
 if(!inEndingBattle()||mode!=='play')return false;
 const route=currentEndingRoute(),goals=endingGoals(route);if(route.first<goals[0]||route.dodges>=goals[2])return false;
 route.dodges++;saveEndings();
 toast(route.dodges===goals[2]?'Dodges complete! Now lose '+goals[1]+' more hearts.':'Glitch dodge '+route.dodges+' / '+goals[2]);
 updateHUD();return true;
}
function countEndingDamage(hearts){
 if(!inEndingBattle())return;
 const route=currentEndingRoute(),goals=endingGoals(route),before=route.first;
 for(let i=0;i<hearts;i++){if(route.first<goals[0])route.first++;else if(route.dodges>=goals[2]&&route.second<goals[1])route.second++}
 endingPortalJumps=0;
 if(before<goals[0]&&route.first===goals[0]){endingThreats.clear();toast('First damage complete! Dodge '+goals[2]+' attacks, then lose '+goals[1]+' more hearts.')}
 saveEndings();
 if(route.first>=goals[0]&&route.dodges>=goals[2]&&route.second>=goals[1])collectEnding(null,chooseSwordFinisher(),true);
}
const beforeEndingHurt=hurt;
hurt=function(){const battle=stage,before=player.hp,active=mode==='play';beforeEndingHurt();if(active&&stage===battle&&inEndingBattle()&&player.hp<before)countEndingDamage(before-player.hp)};
function endingAttackEntries(){
 const entries=[];
 function orbs(array,radius,warning=false){for(const a of array)entries.push({object:a,kind:'circle',x:a.x,y:a.y,radius:typeof radius==='function'?radius(a):radius,warning:warning&&a.warn>0,active:!(warning&&a.warn>0)})}
 orbs(hazards,26);orbs(shadowMissiles,43,true);orbs(fBullets,b=>b.radius+15);orbs(shadowClones,35);orbs(fClones,33);
 for(const a of [...shadowZones,...fZones])entries.push({object:a,kind:a.radius?'circle':'rect',x:a.x,y:a.y,w:a.w,h:a.h,radius:a.radius,warning:a.warn>0,active:a.warn<=0});
 for(const a of strikes)if(!a.friendly)entries.push({object:a,kind:'circle',x:a.x,y:a.y,radius:72,warning:a.timer>0,active:a.timer<=0});
 for(const a of beams)if(!a.friendly)entries.push({object:a,kind:'beam',x:a.x,y:a.y,angle:a.angle,warning:a.life>.55,active:a.life<=.55});
 return entries;
}
function endingAttackGap(a){
 if(a.kind==='circle')return Math.hypot(player.x-a.x,player.y-a.y)-a.radius;
 if(a.kind==='rect'){const dx=Math.max(a.x-player.x,0,player.x-a.x-a.w),dy=Math.max(a.y-player.y,0,player.y-a.y-a.h);return dx===0&&dy===0?-1:Math.hypot(dx,dy)}
 const dx=player.x-a.x,dy=player.y-a.y;return dx*Math.cos(a.angle)+dy*Math.sin(a.angle)<0?9999:Math.abs(-dx*Math.sin(a.angle)+dy*Math.cos(a.angle))-24;
}
function observeEndingAttacks(entries,after=false,damaged=false){
 for(const a of entries){let info=endingThreats.get(a.object);if(!info){info={near:false,warned:false,collided:false,counted:false,last:a};endingThreats.set(a.object,info)}info.last=a;
  const gap=endingAttackGap(a);
  if(a.warning&&gap<40)info.warned=true;
  if(a.active){if(gap<=0)info.collided=true;else if(gap<70)info.near=true;
   if(after&&!damaged&&!info.counted&&!info.collided&&((info.warned&&gap>12)||(info.near&&gap>95))){info.counted=true;creditEndingDodge()}}
 }
}
function settleRemovedEndingAttacks(live,damaged){const objects=new Set(live.map(a=>a.object));for(const [object,info] of endingThreats){if(objects.has(object))continue;const final={...info.last,x:object.x??info.last.x,y:object.y??info.last.y};if(endingAttackGap(final)<=0)info.collided=true;if(!damaged&&!info.counted&&!info.collided&&info.near){info.counted=true;creditEndingDodge()}endingThreats.delete(object)}}
const beforeEndingBegin=begin;
begin=function(){beforeEndingBegin();endingThreats.clear();endingTalks=0;endingTalkCD=0;endingPortalJumps=0;endingBoatHits=0;endingLeaders=new Set([heroName()]);if(inEndingBattle()){endingState.lastBattle=stage;currentEndingRoute();saveEndings();updateHUD()}};
const beforeEndingCycle=cycleTeamHero;
cycleTeamHero=function(){beforeEndingCycle();if(stage===30&&mode==='play')endingLeaders.add(heroName())};$('switch-hero').onclick=cycleTeamHero;
function talkForEnding(){
 if(!inEndingBattle()||mode!=='play'||endingTalkCD>0||!boss)return false;
 if(distance(player,boss)>180){toast('Get closer to Joey to talk.');return false}
 endingTalks++;endingTalkCD=1.5;const lines=['Joey: “You cannot change my mind.”','Claude: “I’m reading the agreement, actually.”','Claude: “The exit clause was there all along.”'];toast(lines[Math.min(endingTalks-1,2)]);if(endingTalks>=3)collectEnding('fine-print');return true;
}
$('talk-joey').onclick=talkForEnding;
window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='r'&&!e.repeat)talkForEnding()});
const beforeEndingUpdate=update;
update=function(dt){
 const chapter=stage,active=mode==='play'&&inEndingBattle(),hp=player.hp,position={x:player.x,y:player.y},portal=portalCooldown;
 if(active)observeEndingAttacks(endingAttackEntries());beforeEndingUpdate(dt);
 if(mode==='secret-cinematic'&&endingScene){endingScene.clock+=dt;if(endingScene.clock>=3.4)showCollectedEnding();return}
 if(!active||mode!=='play'||stage!==chapter)return;
 endingTalkCD=Math.max(0,endingTalkCD-dt);const attacks=endingAttackEntries(),damaged=player.hp<hp;
 observeEndingAttacks(attacks,true,damaged);if(mode==='play')settleRemovedEndingAttacks(attacks,damaged);
 if(stage===21&&portalCooldown>portal&&Math.hypot(player.x-position.x,player.y-position.y)>250){endingPortalJumps++;if(endingPortalJumps>=6)collectEnding('mirror-door')}
 if(stage===30&&fClock>=20&&endingLeaders.size===8)collectEnding('team-encore');updateHUD();
};
function showCollectedEnding(){
 const data=endingScene;show(data.title,data.text,'Replay this Joey battle');mode='secret-ending';$('modal-hint').textContent='ALTERNATE ENDING COLLECTED · '+data.name+(data.finisher?.id==='mega'?' · MEGA CHATGPT':'');$('ending-main').hidden=false;$('ending-mega').hidden=false;$('ending-mega').disabled=!!poisonedParty['Mega ChatGPT'];$('ending-mega').textContent=poisonedParty['Mega ChatGPT']?'Mega returns after '+poisonedParty['Mega ChatGPT'].remaining+' recovery levels':'Try the guaranteed Mega route';
}
const beforeEndingShow=show;
show=function(...args){beforeEndingShow(...args);$('ending-main').hidden=true;$('ending-mega').hidden=true};
const beforeEndingGo=$('go').onclick;
$('go').onclick=()=>{if(mode==='secret-ending'){intro(endingScene.chapter);return}beforeEndingGo()};
$('ending-main').onclick=()=>intro(Math.min(chapters.length-1,endingScene.chapter+1));
function startEndingAttempt(guaranteed=false){
 if(playerSave.highest<21){toast('Reach Joey in Part Six first.');return false}
 if(guaranteed&&(!Object.keys(endingState.collection).length||poisonedParty['Mega ChatGPT']))return false;
 if($('endings-modal').open)$('endings-modal').close();endingState.preferMega=guaranteed;
 const chapter=JOEY_ENDING_BATTLES.includes(endingState.lastBattle)?endingState.lastBattle:21;
 endingState.routes[String(chapter)]={first:0,second:0,dodges:0,mega:guaranteed};
 saveEndings();intro(chapter);toast(guaranteed?'Guaranteed Mega route: lose 4 hearts, dodge 4 attacks, then lose 5 more hearts. Progress survives retries.':'Sword glitch: lose 3 hearts, dodge 3 attacks, then lose 4 more hearts. Progress survives retries.');return true;
}
$('ending-mega').onclick=()=>startEndingAttempt(true);
function refreshEndingGallery(){
 const all=[...swordFinishers.map(f=>({id:'sword-'+f.id,title:f.title,name:f.name,text:f.text,hint:'Lose 3 hearts, dodge 3 attacks, then lose 4 more hearts.',mega:f.id==='mega'})),...extraEndings];
 const count=all.filter(e=>endingState.collection[e.id]).length;$('endings-count').textContent=count+' / '+all.length+' different endings collected. Common finishers rotate to help you find new endings.';
 $('ending-cards').innerHTML=all.map(e=>'<article class="ending-card '+(endingState.collection[e.id]?'':'locked')+(e.mega?' mega':'')+'"><small>'+(e.mega?'RAREST FINISHER · 5% NORMAL CHANCE':endingState.collection[e.id]?'COLLECTED':'UNDISCOVERED')+'</small><h3>'+e.title+'</h3><strong>'+e.name+'</strong><p>'+(endingState.collection[e.id]?e.text:e.hint)+'</p>'+(endingState.collection[e.id]?'<strong>Collected '+endingState.collection[e.id]+' time'+(endingState.collection[e.id]===1?'':'s')+'</strong>':'')+'</article>').join('');
 const any=Object.keys(endingState.collection).length>0;$('endings-arm-mega').disabled=!any||!!poisonedParty['Mega ChatGPT'];$('endings-arm-mega').textContent=poisonedParty['Mega ChatGPT']?'Mega is sitting out for '+poisonedParty['Mega ChatGPT'].remaining+' levels':any?'Try guaranteed Mega · 4 hearts, 4 dodges, 5 hearts':'Unlock an ending to try Mega';$('endings-retry').textContent=endingState.lastBattle===21?'Try the first Joey battle':'Resume this Joey battle';
}
function openEndingGallery(){if($('endings-modal').open||['armory','market','fruit-market','cast'].includes(mode))return;endingGalleryReturn=mode;mode='ending-gallery';keys={};refreshEndingGallery();$('endings-modal').showModal()}
$('endings').onclick=openEndingGallery;$('endings-close').onclick=()=>$('endings-modal').close();$('endings-modal').addEventListener('close',()=>{if(mode==='ending-gallery')mode=endingGalleryReturn||'title';keys={}});
$('endings-retry').onclick=()=>{if(playerSave.highest<21){toast('Reach Joey in Part Six first.');return}if($('endings-modal').open)$('endings-modal').close();intro(endingState.lastBattle||21)};
$('endings-arm-mega').onclick=()=>startEndingAttempt(true);
const beforeEndingHUD=updateHUD;
updateHUD=function(){beforeEndingHUD();$('talk-joey').hidden=!inEndingBattle();$('ending-progress').hidden=!inEndingBattle();if(inEndingBattle()){const r=currentEndingRoute(),g=endingGoals(r);$('ending-progress').textContent=(r.mega?'GUARANTEED MEGA':'SWORD ENDING')+' · First hearts '+r.first+'/'+g[0]+' · Dodges '+r.dodges+'/'+g[2]+' · Then more hearts '+r.second+'/'+g[1]+' · Progress survives retries'}};
function drawEndingSword(x,y,length,color){
 round(x-30,y-7,36,14,5,'#6d6485');round(x-4,y-26,10,52,3,'#e4c88d');
 pathShape([[x+7,y-14],[x+length-25,y-14],[x+length,y],[x+length-25,y+14],[x+7,y+14]],color);
 ctx.strokeStyle='#ffffffbb';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+15,y);ctx.lineTo(x+length-25,y);ctx.stroke();
}
function drawSecretEndingScene(){
 if(!endingScene)return;
 const s=endingScene,t=s.clock,hero=s.finisher?.name||'Claude',color=s.finisher?heroes[hero].color:'#c2acd8';
 const bg=ctx.createLinearGradient(0,0,1200,650);bg.addColorStop(0,'#17172c');bg.addColorStop(1,'#35304c');ctx.fillStyle=bg;ctx.fillRect(0,0,1200,650);
 for(let i=0;i<9;i++){ctx.fillStyle=color+'15';ctx.fillRect(i*150,80,4,490)}
 ellipse(825,450,125,24,'#0b0d1f77');ellipse(490,450,115,24,'#0b0d1f66');
 ctx.textAlign='center';ctx.font='bold 19px sans-serif';ctx.fillStyle='#e1c9ee';ctx.fillText('A DIFFERENT ENDING',600,65);ctx.font='bold 33px sans-serif';ctx.fillStyle=color;ctx.fillText(s.title.toUpperCase(),600,110);
 if(s.finisher){
  const arrival=Math.min(1,t/1.1),strike=Math.max(0,Math.min(1,(t-1.1)/.45));
  const x=180+arrival*385,y=hero==='Super ChatGPT'?80+arrival*300:375;
  ctx.strokeStyle=color+'aa';ctx.lineWidth=6;ctx.beginPath();ctx.ellipse(190,335,45,85,0,0,Math.PI*2);ctx.stroke();
  bot(x,y,hero,hero==='Mega ChatGPT'?1.9:1.6);
  drawEndingSword(x+56,y+16,100+strike*270,color);
  ctx.save();ctx.globalAlpha=t>2.25?Math.max(.08,1-(t-2.25)*.9):1;
  if(chapters[s.chapter].cannon)drawCannonJoey(835,375,1.65);else drawJoey(835,375,1.65);
  // The blade passes through a clearly magical shadow chestplate: light, ribbons and stars.
  round(810,373,50,38,10,'#443752');star(835,391,17,'#b99bdc');ctx.restore();
  if(strike>.65){for(let i=0;i<22;i++){const a=i*Math.PI*2/22,r=25+Math.max(0,t-1.4)*75;star(835+Math.cos(a)*r,391+Math.sin(a)*r*.8,5+i%4,color)}ctx.strokeStyle=color;ctx.lineWidth=4;ctx.beginPath();ctx.arc(835,391,45+(t-1.4)*50,0,Math.PI*2);ctx.stroke()}
  if(hero==='Cloud GPT'&&t>1.2){ctx.strokeStyle='#d7edff66';ctx.lineWidth=2;for(let i=0;i<40;i++){let rx=(i*133+time*100)%1200,ry=(i*83+time*260)%650;ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx-6,ry+18);ctx.stroke()}}
  if(hero==='Mega ChatGPT'&&t>1.2){ctx.strokeStyle='#a7e4ff88';ctx.lineWidth=3;for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(835,390);ctx.lineTo(610+i*116,140+i%2*110);ctx.stroke()}}
  ctx.font='18px sans-serif';ctx.fillStyle='#e9e0f0';ctx.fillText(hero+' breaks Joey’s shadow armor.',600,540);
  if(hero==='Mega ChatGPT'){ctx.fillStyle='#ffe0a1';ctx.fillText(s.guaranteed?'GUARANTEED MEGA ROUTE · 4 HEARTS / 4 DODGES / 5 HEARTS':'MEGA CHATGPT · THE 5% FINISHER',600,575)}
 }else if(s.id==='boat-armada'){
  drawCannonJoey(850,325,1.4);for(let i=0;i<5;i++){const x=150+i*150,y=410+(i%2)*25;ellipse(x,y+24,60,10,'#8bceec44');pathShape([[x-47,y],[x+47,y],[x+31,y+28],[x-31,y+28]],'#8b6b65');round(x-25,y-25,50,26,4,'#b8c9de');round(x,y-37,60,10,3,'#71849b');if(t>1)star(x+75+Math.min(1,t-1)*80,y-29,12,'#e4d0a5')}
 }else if(s.id==='fine-print'){
  drawJoey(900,355,1.7);bot(400,375,'Claude',1.8);round(470,230,180,230,10,'#ded2bc');ctx.fillStyle='#5a4868';ctx.font='bold 20px sans-serif';ctx.fillText('THE EXIT CLAUSE',560,265);for(let i=0;i<7;i++)round(490,290+i*20,140-(i%3)*20,4,1,'#8e7b88');ctx.strokeStyle='#d0b1e9';ctx.lineWidth=4;ctx.strokeRect(90,200,140,270);
 }else if(s.id==='mirror-door'){
  for(const x of [270,850]){ctx.strokeStyle='#c8a8ef';ctx.lineWidth=10;ctx.beginPath();ctx.ellipse(x,340,80,140,0,0,Math.PI*2);ctx.stroke()}drawJoey(850,350,1.5);bot(340+Math.sin(t)*30,390,'Gemini',1.6);bot(500,390,'ChatGPT',1.4);
 }else{for(let i=0;i<teamHeroes.length;i++){const x=190+i*117;bot(x,380+(i%2)*15,teamHeroes[i],1.05);star(x,220+Math.sin(t*3+i)*20,12,heroes[teamHeroes[i]].color)}}
}
const beforeEndingRender=render;
render=function(){beforeEndingRender();if((mode==='secret-cinematic'||mode==='secret-ending')&&endingScene)drawSecretEndingScene()};
saveEndings();
