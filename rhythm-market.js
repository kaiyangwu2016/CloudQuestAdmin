'use strict';
const rhythmRooms=[
 {name:'Green Knight Giant',rounds:0,color:'#94b7ba',line:'A real chess match. Your captures become piece battles.',kind:'granite',chess:true},
 {name:'Storm Giant',rounds:0,color:'#c4a6ee',line:'A second real chess match, with a stronger giant opponent.',kind:'storm',chess:true},
 {name:'Pico',rounds:4,color:'#b7df88',line:'Another door, another track. Let’s hear it.',kind:'pico'},
 {name:'Skid and Pump',rounds:4,color:'#efbe82',line:'It’s a spooky room! And a very long song!',kind:'spooky'},
 {name:'Tankman',rounds:5,color:'#c7ceda',line:'One more opponent after me. Hope you saved some energy.',kind:'tankman'},
 {name:'Whitty Bombhead',rounds:8,color:'#f3af72',line:'Final boss. Bomb head. Burning fuse. Eight ballistic rounds. Let’s go.',kind:'whitty'}
];
rhythmRooms.forEach((r,i)=>chapters.push({title:r.name+(r.chess?' · Chess match':' · Rhythm room'),hero:'ChatGPT',heading:i===5?'FINAL RHYTHM BOSS · WHITTY BOMBHEAD':r.name+' is waiting.',text:r.chess?r.line+' Play White, protect your king and win by checkmate. Captures pause the board for a piece battle.':r.line+' Every arrow or WASD press counts. No matching, no timer. Finish '+r.rounds+' rounds of 50 presses to open the next room.',goal:r.chess?'Checkmate the giant. Win battles to complete your captures.':'Clear '+r.rounds+' rhythm rounds. Any direction counts.',count:0,enemies:0,theme:1,boss:true,bossName:r.name,rhythmRoom:i}));
chapters.push(
 {title:'Finally, the farmer’s market',hero:'ChatGPT',heading:'One normal day. Some very suspicious fruit.',text:'Whitty Bombhead is defeated. The team heads to the farmer’s market to finally enjoy a normal day. The fruit looks perfectly ordinary, but some pieces are poisoned. Choose who eats and pick two fruits. Anyone who eats poison is removed from the adventure for the next two completed levels.',goal:'Choose two fruits for the team, then take the orchard road.',count:0,enemies:0,theme:0,fruitMarket:true},
 {title:'The orchard road',hero:'Atlas',heading:'Keep going with the remaining team.',text:'The adventure continues along the orchard road. Characters who ate poisoned fruit must sit this level out. Gather four picnic supplies and reach the far gate. Only completing the level counts toward their recovery.',goal:'Collect 4 picnic supplies. Reach the orchard gate.',count:4,enemies:3,theme:0},
 {title:'Across the town square',hero:'Gemini',heading:'One more level before they return.',text:'The team crosses the busy square. Collect three lost basket tags and reach the picnic entrance. Poisoned teammates still cannot participate in this level. After this second completed level, they return.',goal:'Collect 3 basket tags. Finish the second recovery level.',count:3,enemies:3,theme:0},
 {title:'The picnic reunion',hero:'Nova',heading:'Everybody gets a seat.',text:'Two whole levels later, the eliminated teammates return. The group meets at the picnic field, with sealed lunches this time. Everyone is finally together again. Walk to the picnic gate and finish the adventure.',goal:'Reunite at the picnic. Reach the gate.',count:0,enemies:0,theme:0}
);
for(let i=43;i<=48;i++)partRanges.push({start:i,end:i});partRanges.push({start:49,end:52});
let roomNext=43,roomLine=0,roomStage=43,marketFruits=[],marketTasted=0,poisonedParty={},fruitVisit=0;
const mashRounds=()=>stage===42?6:stage>=43&&stage<=48?rhythmRooms[stage-43].rounds:1;
const mashOpponent=()=>stage>=43&&stage<=48?rhythmRooms[stage-43].name:'Joey';
const oldMashRound=nextMemoryRound;
nextMemoryRound=function(){oldMashRound();$('memory-phase').textContent=mashOpponent()+' · Round '+(memory.round+1)+' / '+mashRounds();$('memory-detail').textContent='50 random presses this round. Any arrow, WASD, or screen button counts. No timer.'};
const oldMashFinish=finishButtonMash;
finishButtonMash=function(){
 if(!memory||memory.input<50||memory.phase!=='input')return;
 if(memory.round+1<mashRounds()){memory.round++;nextMemoryRound();return}
 if(stage===42){oldMashFinish();$('memory-phase').textContent='300 presses. Fair coin.';return}
 if(stage>=43&&stage<=48){$('memory-ui').hidden=true;const last=stage===48;show(last?'Whitty Bombhead · Final rhythm boss cleared':mashOpponent()+' · Song cleared',last?'Whitty lowers the microphone. His bomb-head fuse settles to a tiny spark. The final rhythm-room door opens.\n\n“Now,” says ChatGPT, “can we PLEASE just go to the farmer’s market?”':'The track finishes. '+mashOpponent()+' steps aside and opens the next rhythm-room door.',last?'Visit the farmer’s market':'Enter the next rhythm room');roomNext=stage+1;mode='rhythm-next'}
};
const oldMashUI=refreshMemoryUI;
refreshMemoryUI=function(){oldMashUI();if(!memory)return;$('mash-rules').textContent=stage===42?'Any direction counts. Six rounds of 50, then Joey’s fair 50/50 coin.':'Any direction counts. Finish all '+mashRounds()+' rounds to open the next door.';const total=mashRounds()*50,done=memory.round*50+memory.input;$('memory-round').textContent=mashOpponent().toUpperCase()+' · ROUND '+(memory.round+1)+' / '+mashRounds()+' · '+done+' / '+total;$('memory-meter').style.width=(done/total*100)+'%';if(memory.phase==='watch')$('memory-phase').textContent=mashOpponent().toUpperCase()+' GOES BALLISTIC · 50 ARROWS / 0.10s';else if(memory.phase==='input')$('memory-phase').textContent='YOUR TURN · '+mashOpponent()+' · '+(memory.round+1)+' / '+mashRounds()};
const oldJoeyCoin=settleJoeyCoin;
settleJoeyCoin=function(random=Math.random){oldJoeyCoin(random);if(stage!==42)return;if(mode==='escaped'){eMode='corridor';show('We won! Wait… more rooms?','Joey lets the team through the door. Everyone starts celebrating.\n\nThen another set of speakers switches on. The Green Knight Giant is waiting beside a chessboard in the next room. And somewhere much farther down the corridor, Whitty Bombhead is warming up for the final battle.','Enter the rhythm rooms');mode='rhythm-next';roomNext=43}else if(mode==='duel-retry')$('modal-body').textContent='All 300 random arrow presses counted. The fair 50/50 coin chose a rematch.\n\nThe hallway checkpoint is saved. Only Joey’s longer six-round duel restarts.'};
function activeAdventurers(){return teamHeroes.filter(name=>!poisonedParty[name])}
function suitableHero(preferred){return poisonedParty[preferred]?activeAdventurers()[0]:preferred}
function setAdventureHero(name){if(!activeAdventurers().includes(name))return false;chapters[stage].hero=name;$('hero').textContent=name;$('avatar').textContent=heroes[name].mark;$('avatar').style.background=heroes[name].color;powerTimer=0;flight=0;updateHUD();return true}
const twentyCycle=cycleTeamHero;
cycleTeamHero=function(){if(mode==='play'&&stage>=49){const active=activeAdventurers();setAdventureHero(active[(active.indexOf(heroName())+1)%active.length]);return}twentyCycle()};
$('switch-hero').onclick=cycleTeamHero;
window.addEventListener('keydown',e=>{if(mode==='play'&&stage>=49&&e.key.toLowerCase()==='q'&&!e.repeat)cycleTeamHero();if(mode==='rhythm-dialogue'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();if(!e.repeat)nextRoomLine()}});
const twentyIntro=intro;
intro=function(i){
 if(i===49){poisonedParty={};marketFruits=[];marketTasted=0;fruitVisit++}
 chapters[i].hero=suitableHero(chapters[i].hero);twentyIntro(i);$('party-status').hidden=i<49;
 if(i>=43){boss=null;eMode='rhythm-room';$('battle-status').hidden=i>=49;$('switch-hero').hidden=i<49;if(i<=48){roomStage=i;roomLine=0;showRoomLine()}updateHUD()}
};
function showRoomLine(){const r=rhythmRooms[roomStage-43],lines=[[r.name,r.line],['ChatGPT','We will keep going. Every direction still counts, right?'],[r.name,'Every direction. '+r.rounds+' rounds. Fifty presses each.']];show(lines[roomLine][0],lines[roomLine][1],roomLine===2?'Start the longer song':'Next line');mode='rhythm-dialogue';$('modal-hint').textContent='RHYTHM ROOM '+(roomStage-42)+' / 6 · '+(roomLine+1)+' / 3'}
function nextRoomLine(){if(++roomLine<3)showRoomLine();else startMemory()}
const twentyGo=$('go').onclick;
$('go').onclick=()=>{if(mode==='rhythm-next'){intro(roomNext);return}if(mode==='rhythm-dialogue'){nextRoomLine();return}if(mode==='picnic-ending'){selectPart(49);return}twentyGo()};
const twentyBegin=begin;
begin=function(){twentyBegin();if(stage>=43&&stage<=48){boss=null;startMemory()}if(stage===49)openFruitMarket();if(stage>=50){chapters[stage].hero=suitableHero(heroName());setAdventureHero(heroName())}};
function generateMarketFruits(random=Math.random){
 const names=[['Apple','🍎'],['Pear','🍐'],['Orange','🍊'],['Peach','🍑'],['Plum','🟣'],['Grapes','🍇'],['Apple','🍎'],['Pear','🍐'],['Orange','🍊'],['Peach','🍑'],['Plum','🟣'],['Grapes','🍇']];
 const flags=Array.from({length:12},(_,i)=>i<6);for(let i=flags.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[flags[i],flags[j]]=[flags[j],flags[i]]}
 return names.map(([name,icon],i)=>({id:i,name,icon,poisoned:flags[i],eaten:false}));
}
function openFruitMarket(){if(!marketFruits.length)marketFruits=generateMarketFruits();mode='fruit-market';keys={};$('overlay').style.display='none';$('memory-ui').hidden=true;$('fruit-result').textContent='Pick the eater, then choose a fruit. Both safe and poisoned fruit look ordinary.';refreshFruitMarket();$('fruit-modal').showModal()}
function refreshFruitMarket(){
 const chosen=$('fruit-eater').value,active=activeAdventurers();$('fruit-eater').innerHTML=active.map(n=>'<option value="'+n+'">'+n+'</option>').join('');$('fruit-eater').value=active.includes(chosen)?chosen:active[0];
 $('fruit-grid').innerHTML=marketFruits.map(f=>'<button class="fruit-card" data-fruit="'+f.id+'" '+(f.eaten?'disabled':'')+'><span class="fruit-icon">'+f.icon+'</span><strong>'+f.name+'</strong><small>'+(f.eaten?(f.poisoned?'Poisoned · eaten':'Safe · eaten'):'Looks fresh')+'</small></button>').join('');
 $('fruit-counter').textContent=marketTasted+' / 2 tasted';$('leave-fruit-market').disabled=marketTasted<2;$('leave-fruit-market').textContent=marketTasted<2?'Choose two fruits first':'Take the orchard road';
 $('fruit-roster').innerHTML=teamHeroes.map(n=>'<span class="roster-chip '+(poisonedParty[n]?'out':'')+'">'+n+(poisonedParty[n]?' · OUT for 2 levels':' · ready')+'</span>').join('');updateHUD();
}
function eatMarketFruit(id,eater=$('fruit-eater').value){
 const f=marketFruits.find(x=>x.id===Number(id));if(mode!=='fruit-market'||!f||f.eaten||!activeAdventurers().includes(eater))return false;
 f.eaten=true;marketTasted++;
 if(f.poisoned){poisonedParty[eater]={remaining:2,source:49,completed:[]};$('fruit-result').textContent=eater+' ate a poisoned '+f.name.toLowerCase()+' and is eliminated from the adventure for the next two completed levels.';if(heroName()===eater)chapters[stage].hero=activeAdventurers()[0]}
 else $('fruit-result').textContent=eater+' ate the '+f.name.toLowerCase()+'. This one was safe.';
 refreshFruitMarket();return true;
}
$('fruit-grid').onclick=e=>{const b=e.target.closest('[data-fruit]');if(b)eatMarketFruit(b.dataset.fruit)};
$('leave-fruit-market').onclick=()=>{if(marketTasted<2)return;$('fruit-modal').close();complete()};
$('fruit-modal').addEventListener('cancel',e=>{e.preventDefault();if(marketTasted>=2)$('leave-fruit-market').onclick()});
function advancePoisonRecovery(completedLevel){
 const returned=[];
 for(const [name,status] of Object.entries(poisonedParty)){if(completedLevel<=status.source||status.completed.includes(completedLevel))continue;status.completed.push(completedLevel);status.remaining--;if(status.remaining===0){delete poisonedParty[name];returned.push(name)}}
 return returned;
}
const twentyComplete=complete;
complete=function(){
 if(stage>=49&&stage<=51){const current=stage,returned=advancePoisonRecovery(current);intro(current+1);if(returned.length)toast(returned.join(', ')+' returned after two completed levels!');return}
 if(stage===52){show('A normal picnic. At last.','The whole team sits down together. Everyone who ate poisoned fruit has returned after two more levels. Whitty Bombhead is behind them. The speakers are finally quiet.\n\nChatGPT checks the sealed lunch boxes.\n\n“Okay. NOW we can eat.”','Replay the farmer’s market');mode='picnic-ending';return}
 twentyComplete();
};
const twentyHUD=updateHUD;
updateHUD=function(){twentyHUD();if(stage===42&&eMode==='memory')$('battle-status').textContent='JOEY’S LONGER DUEL · Six rounds · 300 presses · Any direction counts';if(stage>=43&&stage<=48){$('progress').textContent=rhythmRooms[stage-43].rounds+' RHYTHM ROUNDS';$('battle-status').textContent=rhythmRooms[stage-43].name.toUpperCase()+' · Any direction counts. No timer.'}if(stage>=49){const out=Object.entries(poisonedParty);$('party-status').textContent=out.length?'SITTING OUT: '+out.map(([n,s])=>n+' ('+s.remaining+' level'+(s.remaining===1?'':'s')+' left)').join(' · '):'THE WHOLE TEAM IS AVAILABLE';$('party-status').hidden=false}};
function drawRhythmOpponent(kind,x,y){
 ctx.save();ctx.translate(x,y);ctx.translate(0,Math.sin(time*5)*5);
 if(kind==='echo'||kind==='bass'){
  const color=kind==='echo'?'#83d7ee':'#e8a3c5';
  round(-58,-81,116,98,24,color);round(-45,-66,90,60,13,'#26354e');
  for(const side of [-1,1]){ellipse(side*22,-39,10,12,'#d3f9ff');round(side*64-12,32,24,67,10,color);round(side*31-17,114,34,41,9,'#516482')}
  round(-17,-113,34,17,5,'#637495');ellipse(0,-119,12,12,'#f8df98');
  round(-48,22,96,97,17,'#526784');
  if(kind==='bass'){ellipse(0,69,34,34,'#29374d');ellipse(0,69,23,23,color);ellipse(0,69,10,10,'#344761')}
  else for(let i=0;i<5;i++)round(-32+i*14,67-Math.sin(time*6+i)*14,8,20+Math.sin(time*6+i)*14,3,'#b8f2ee');
  round(61,66,12,40,5,'#a4b1c4');ellipse(67,61,19,22,'#37445f');
 }else if(kind==='whitty'){
  ellipse(0,149,95,19,'#100d21');round(-47,8,94,102,20,'#3e6963');pathShape([[-45,10],[0,57],[45,10],[22,-4],[-22,-4]],'#659588');round(-45,99,37,49,8,'#4d4668');round(8,99,37,49,8,'#4d4668');round(-59,140,55,22,10,'#f5eee4');round(4,140,55,22,10,'#f5eee4');
  for(const side of [-1,1]){round(side*63-14,23,29,71,12,'#477972');ellipse(side*63,96,15,15,'#edb982')}
  ellipse(0,-55,68,68,'#171a27');ellipse(-18,-78,20,13,'#262d3c');
  ctx.shadowColor='#ffb46c';ctx.shadowBlur=20;pathShape([[-45,-67],[-10,-55],[-16,-27],[-40,-40]],'#ffc67d');pathShape([[45,-67],[10,-55],[16,-27],[40,-40]],'#ffc67d');ctx.shadowBlur=0;
  ctx.strokeStyle='#aa9274';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(5,-121);ctx.bezierCurveTo(21,-154,-20,-151,-6,-177);ctx.stroke();star(-6,-180,17,'#ffdba0');star(-6,-180,8,'#fff3d7');
  round(-84,61,13,49,6,'#989fb1');ellipse(-78,58,20,23,'#4d566c');
 }else if(kind==='spooky'){
  round(-85,17,58,85,14,'#252938');ellipse(-56,-10,40,42,'#ecedf1');ellipse(-70,-15,10,13,'#28283c');ellipse(-43,-15,10,13,'#28283c');round(-71,9,30,9,3,'#484457');for(let i=0;i<3;i++)round(-75,42+i*16,39,6,3,'#d5d4e0');round(-80,96,20,35,5,'#dedee8');round(-51,96,20,35,5,'#dedee8');
  round(26,22,64,85,12,'#3d4661');ellipse(57,-13,45,40,'#da8a3e');ctx.strokeStyle='#a75d2c';ctx.lineWidth=3;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(57,-13,12+i*11,39,0,0,Math.PI*2);ctx.stroke()}round(50,-61,12,15,3,'#74904c');pathShape([[29,-23],[45,-35],[48,-13]],'#383047');pathShape([[85,-23],[69,-35],[66,-13]],'#383047');round(39,7,37,9,4,'#473044');
 }else{
  const pico=kind==='pico',tank=kind==='tankman',body=pico?'#70a956':tank?'#272b3b':'#eeeaf4';
  round(-43,20,86,88,15,body);round(-42,99,33,43,7,tank?'#232632':'#4f4b6f');round(9,99,33,43,7,tank?'#232632':'#4f4b6f');round(-52,135,44,18,8,'#e6e4ec');round(8,135,44,18,8,'#e6e4ec');
  ellipse(0,-25,47,52,tank?'#333749':'#edc2a1');
  if(pico)pathShape([[-46,-30],[-58,-67],[-30,-69],[-17,-96],[2,-75],[29,-92],[50,-59],[45,-28],[22,-54],[-21,-52]],'#ce8550');
  if(tank){ellipse(0,-41,55,48,'#202536');round(-53,-42,106,30,10,'#e2e6ec');round(-48,-38,43,21,6,'#505873');round(5,-38,43,21,6,'#505873');round(-20,2,40,11,5,'#dbe0e9')}
  else{ellipse(-17,-24,5,10,'#363049');ellipse(17,-24,5,10,'#363049');ctx.strokeStyle='#9d6f6c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-1,11,0,Math.PI);ctx.stroke()}
  round(-71,40,22,48,9,body);ellipse(-61,92,14,13,'#ebbf9e');round(49,39,22,48,9,body);ellipse(60,92,14,13,'#ebbf9e');round(65,48,11,42,5,'#a7b0c2');ellipse(70,43,18,22,'#505c74');
 }
 ctx.restore();
}
function drawRhythmRoom(){
 const r=rhythmRooms[stage-43],g=ctx.createLinearGradient(0,0,1200,650);g.addColorStop(0,'#1a243c');g.addColorStop(1,'#38243c');ctx.fillStyle=g;ctx.fillRect(0,0,1200,650);
 for(let i=0;i<10;i++){round(i*145,75,75,6,3,r.color+'55');round(i*145,550,75,6,3,r.color+'55')}
 for(const x of [45,1030]){round(x,320,125,230,10,'#151b2a');ellipse(x+62,382,39,39,'#414257');ellipse(x+62,382,23,23,'#252a3c');ellipse(x+62,485,41,41,'#414257');ellipse(x+62,485,26,26,'#252a3c')}
 drawRhythmOpponent(r.kind,905,305);bot(205,390,heroName(),1.5);ctx.textAlign='center';ctx.font='bold 24px sans-serif';ctx.fillStyle=r.color;ctx.fillText(r.name.toUpperCase(),900,570);ctx.font='14px sans-serif';ctx.fillStyle='#d6c3df';ctx.fillText(stage===48?'FINAL RHYTHM BOSS · BOMB HEAD · BURNING FUSE':'RHYTHM ROOM '+(stage-42)+' / 6',900,597);
}
const twentyBackdrop=drawLaterBackdrop;
drawLaterBackdrop=function(){
 if(stage<49){twentyBackdrop();return}
 const sky=ctx.createLinearGradient(0,0,0,650);sky.addColorStop(0,'#6d9e9e');sky.addColorStop(1,'#9daf7c');ctx.fillStyle=sky;ctx.fillRect(0,0,1200,650);ellipse(1030,85,38,38,'#f4e1a5');
 ctx.strokeStyle='#d1c6a0';ctx.lineWidth=130;ctx.beginPath();ctx.moveTo(-40,400);ctx.bezierCurveTo(300,200,750,500,1250,280);ctx.stroke();
 for(let i=0;i<8;i++)tree(i*180-20,i%2?630:120,.8,0);
 if(stage===49){for(let i=0;i<4;i++){const x=170+i*280;round(x-90,175,180,170,8,'#7e6553');round(x-105,150,210,45,8,i%2?'#a07985':'#cc9a6b');for(let j=0;j<6;j++)round(x-100+j*34,150,17,45,3,'#ebd6af');for(let j=0;j<5;j++)ellipse(x-64+j*31,250,12,12,['#b76e68','#b2b66f','#d7ac68'][j%3])}}
 if(stage===52){round(400,270,420,145,12,'#d8c5ae');for(let i=0;i<8;i++)round(425+i*45,305,32,25,5,'#f0e3c5')}
};
const twentyRender=render;
render=function(){twentyRender();if(stage>=43&&stage<=48){drawRhythmRoom();return}if(stage>=49){activeAdventurers().filter(n=>n!==heroName()).forEach((name,i)=>bot(190+i*115,stage===52?440:540+(i%2)*10,name,.8))}};
