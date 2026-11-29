'use strict';
const PRACTICE_CHAPTER=53,PRACTICE_ROBOT_LIMIT=2000,HARDCORE_MIN_COINS=1000000,PLAY_MODES_SAVE='cloud-quest-arcade-play-modes-v1';
const adventureHeroDefaults=chapters.map(chapter=>chapter.hero);
chapters.push({title:'The practice room',hero:'ChatGPT',heading:'Part 28 · Everybody needs practice.',text:'The whole crew lands in a training room. Spawn up to 2,000 robots at a time, blast them, test your powers and level up. Reset the room whenever you want. Nobody loses items here. Training levels strengthen your attacks inside this room.',goal:'Spawn robots, try every hero and measure your power.',count:0,enemies:0,theme:2,boss:true,practice:true});
partRanges.push({start:PRACTICE_CHAPTER,end:PRACTICE_CHAPTER});
function loadPlayModes(){
 try{const saved=JSON.parse(playerStorage.getItem(PLAY_MODES_SAVE)||'null');if(saved?.version===1)return {version:1,adventure:saved.adventure==='hardcore'?'hardcore':'survivor',hardcoreUnlocked:saved.hardcoreUnlocked===true||saved.adventure==='hardcore',xp:Math.max(0,Math.min(1000000000,Math.floor(Number(saved.xp)||0))),returnStage:Math.max(0,Math.min(57,Math.floor(Number(saved.returnStage)||0))),restartPending:saved.restartPending===true}}
 catch{}return {version:1,adventure:'survivor',hardcoreUnlocked:false,xp:0,returnStage:0,restartPending:false};
}
let playModes=loadPlayModes(),practiceSession={clock:0,damage:0,lastHit:0,kills:0,hits:[]},practiceSerial=0,handlingHardcoreDeath=false,practiceStatsNext=0,practiceXPDirty=false;
function savePlayModes(){try{playerStorage.setItem(PLAY_MODES_SAVE,JSON.stringify(playModes))}catch{}}
const isPractice=()=>stage===PRACTICE_CHAPTER;
const practiceLevel=()=>Math.min(100,1+Math.floor(playModes.xp/100));
const practiceMultiplier=()=>1+(practiceLevel()-1)*.12;
function unlockHardcoreIfEligible(){if(!playModes.hardcoreUnlocked&&equipment.coins>=HARDCORE_MIN_COINS){playModes.hardcoreUnlocked=true;savePlayModes()}return playModes.hardcoreUnlocked}
function refreshPracticeStats(force=false){
 unlockHardcoreIfEligible();$('hardcore-unlock-status').textContent=playModes.hardcoreUnlocked?'Hardcore unlocked forever · no entry fee':'Hardcore unlocks forever at 1,000,000 coins';
 const active=isPractice();$('practice-controls').hidden=!active;$('adventure-mode-controls').hidden=active;$('adventure-mode').value=playModes.adventure;
 
 if(!active)return;
 if(!force&&enemies.length>250&&practiceSession.clock<practiceStatsNext)return;
 practiceStatsNext=practiceSession.clock+.1;
 const level=practiceLevel(),dps=practiceSession.hits.reduce((n,hit)=>n+hit.damage,0)/Math.max(1,Math.min(5,practiceSession.clock));
 $('practice-level').textContent='LEVEL '+level+' · '+(level===100?'MAX LEVEL':playModes.xp%100+' / 100 XP')+' · Training damage ×'+practiceMultiplier().toFixed(2);
 $('practice-power').textContent=heroName()+' · Power ×'+practiceMultiplier().toFixed(2)+' · Last hit '+practiceSession.lastHit.toLocaleString()+' · Total damage '+practiceSession.damage.toLocaleString()+' · 5-second DPS '+Math.round(dps).toLocaleString();
 $('practice-robots').textContent=enemies.filter(enemy=>enemy.hp>0).length+' / 2,000 robots · '+practiceSession.kills+' defeated this session';
 $('practice-hero').value=heroName();$('progress').textContent='PRACTICE LEVEL '+level;$('objective').textContent='Create robots, blast them, reset and try again. Your items are safe.';$('objective-label').textContent='CREATIVE PRACTICE · NO DEATH PENALTY';
}
function enterPracticeRoom(){
 if(!isPractice())playModes.returnStage=stage;savePlayModes();intro(PRACTICE_CHAPTER);begin();return true;
}
function leavePracticeRoom(){intro(playModes.returnStage);return true}
function spawnPracticeRobots(count=Number($('practice-count').value),health=Number($('practice-robot-health').value)){
 if(!isPractice()||mode!=='play')return false;
 if(!Number.isFinite(count)||!Number.isFinite(health)||count<1||health<1){toast('Choose 1–2,000 robots and at least 1 health per robot.');return false}
 enemies=enemies.filter(enemy=>enemy.hp>0);const amount=Math.min(Math.floor(count),PRACTICE_ROBOT_LIMIT-enemies.length),hp=Math.min(1000000,Math.floor(health));
 for(let i=0;i<amount;i++){const index=enemies.length;enemies.push({x:265+index%50*17,y:195+Math.floor(index/50)*8,hp,max:hp,seed:index*2.3,practiceId:++practiceSerial,practiceCredited:false})}
 refreshPracticeStats();toast(amount+' training robots spawned · '+hp.toLocaleString()+' HP each.');return amount;
}
function creditPracticeDefeats(){
 if(!isPractice())return;
 let changed=false;
 for(const enemy of enemies)if(enemy.practiceId&&enemy.hp<=0&&!enemy.practiceCredited){enemy.practiceCredited=true;practiceSession.kills++;playModes.xp+=10;changed=true}
 if(changed){if(enemies.length>250)practiceXPDirty=true;else savePlayModes()}
}
function creditPracticeTarget(enemy){
 if(!enemy.practiceId||enemy.hp>0||enemy.practiceCredited)return;
 enemy.practiceCredited=true;practiceSession.kills++;playModes.xp+=10;
 if(enemies.length>250)practiceXPDirty=true;else savePlayModes();
}
function clearPracticeRobots(){if(!isPractice())return false;enemies=[];shots=[];hazards=[];beams=[];strikes=[];planes=[];punchingGloves=[];refreshPracticeStats();return true}
function resetPracticeRoom(){if(!isPractice())return false;begin();toast('Practice room reset. Your training level and items are kept.');return true}
function setPracticeHero(name){if(!isPractice()||!heroes[name])return false;chapters[PRACTICE_CHAPTER].hero=name;powerTimer=0;flight=0;$('avatar').textContent=heroes[name].mark;$('avatar').style.background=heroes[name].color;updateHUD();refreshPracticeStats();return true}
function setAdventureMode(next){
 if(!['survivor','hardcore'].includes(next)||isPractice())return false;
 if(next===playModes.adventure)return true;
 if(next==='hardcore'&&!unlockHardcoreIfEligible()){$('adventure-mode').value=playModes.adventure;toast('Reach 1,000,000 coins once to unlock Hardcore forever. There is no entry fee.');return false}
 if(playModes.restartPending){toast('Restart the adventure first.');$('adventure-mode').value=playModes.adventure;return false}
 playModes.adventure=next;savePlayModes();
 if(next==='hardcore'){resetAdventureProgress();intro(0);toast('HARDCORE · A real defeat loses your items and restarts the entire adventure. Scripted story captures still advance.');}
 else toast('SURVIVOR · Respawn at the current chapter and keep your items.');
 updateHUD();return true;
}
const clonePlayItems=value=>JSON.parse(JSON.stringify(value));
function resetAdventureProgress(){
 robotPaid=false;rewarded=new Set();poisonedParty={};chessSaves.matches={};adventureHeroDefaults.forEach((hero,index)=>{chapters[index].hero=hero});
 try{playerStorage.setItem('cloud-quest-arcade-chess-v1',JSON.stringify(chessSaves))}catch{}
}
function clearHardcoreItems(){
 for(const item of ['armor','sword','boots','charm','punch'])equipment[item]=false;
 playerSave.weapon='pulse';playerSave.current=0;playerSave.highest=0;
 chessWorkshop.owned=[];chessWorkshop.levels={};chessWorkshop.equipped={};
 resetAdventureProgress();saveChessWorkshop();savePlayer();
}
function endHardcoreRun(){
 if(handlingHardcoreDeath||playModes.adventure!=='hardcore'||isPractice()||playModes.restartPending)return false;
 handlingHardcoreDeath=true;playModes.restartPending=true;savePlayModes();clearHardcoreItems();
 show('Hardcore run ended.','Your gear is lost. Your coins and cosmetic endings remain. Restart the whole adventure at Part One.','Restart adventure');mode='hardcore-ended';keys={};handlingHardcoreDeath=false;return true;
}
const practiceIntro=intro;
intro=function(index){
 if(index===PRACTICE_CHAPTER&&!isPractice()){playModes.returnStage=stage;savePlayModes()}
 practiceIntro(index);refreshPracticeStats();
 if(index===PRACTICE_CHAPTER){$('modal-body').textContent=chapters[index].text;$('modal-hint').textContent='PART 28 · SAFE PRACTICE · UP TO 2,000 ROBOTS · YOUR WHOLE CREW';}
};
const practiceBegin=begin;
begin=function(){
 practiceBegin();
 if(isPractice()){
  boss=null;items=[];enemies=[];shots=[];hazards=[];beams=[];strikes=[];planes=[];punchingGloves=[];practiceSession={clock:0,damage:0,lastHit:0,kills:0,hits:[]};player.hp=maxHP();player.inv=0;
  practiceStatsNext=0;$('memory-ui').hidden=true;$('overlay').style.display='none';mode='play';refreshPracticeStats();
 }
};
const practiceDamage=damage;
damage=function(target,amount){
 if(!isPractice()){practiceDamage(target,amount);return}
 const before=target.hp,coins=equipment.coins;practiceDamage(target,Math.max(1,Math.round(amount*practiceMultiplier())));equipment.coins=coins;
 const dealt=Math.max(0,before-target.hp);if(dealt){practiceSession.damage+=dealt;practiceSession.lastHit=dealt;const last=practiceSession.hits[practiceSession.hits.length-1];if(last&&last.at===practiceSession.clock)last.damage+=dealt;else practiceSession.hits.push({at:practiceSession.clock,damage:dealt})}
 creditPracticeTarget(target);refreshPracticeStats();savePlayer();
};
const practiceHurt=hurt;
hurt=function(){
 if(isPractice())return;
 const active=mode==='play',chapter=stage;practiceHurt();
 if(active&&chapter===stage&&mode==='dead'){
  if(playModes.adventure==='hardcore')endHardcoreRun();
  else {$('modal-body').textContent='Survivor mode: your items are safe. Respawn here with full health and try this chapter again.';$('go').textContent='Respawn this chapter';}
 }
};
const practiceDuelLoss=loseChessDuel;
loseChessDuel=function(){practiceDuelLoss();if(playModes.adventure==='hardcore')endHardcoreRun()};
const practiceComplete=complete;
complete=function(){if(isPractice()){toast('Practice is open-ended. Reset the room or return to your adventure.');return}practiceComplete();if(stage===52&&mode==='picnic-ending')$('go').textContent='Enter Part 28 · Practice room'};
const practiceGo=$('go').onclick;
$('go').onclick=()=>{
 if(playModes.restartPending){playModes.restartPending=false;savePlayModes();intro(0);return}
 if(stage===52&&mode==='picnic-ending'){enterPracticeRoom();return}
 practiceGo();
};
const practiceUpdate=update;
update=function(dt){
 const active=isPractice()&&mode==='play';if(active)practiceSession.clock+=dt;
 practiceUpdate(dt);
 if(isPractice()){creditPracticeDefeats();if(practiceXPDirty){savePlayModes();practiceXPDirty=false}practiceSession.hits=practiceSession.hits.filter(hit=>hit.at>=practiceSession.clock-5);refreshPracticeStats()}
};
const practiceHUD=updateHUD;
updateHUD=function(){practiceHUD();refreshPracticeStats()};
function drawPracticeRoom(){
 ctx.fillStyle='#182a41';ctx.fillRect(0,0,1200,650);ctx.fillStyle='#213b54';ctx.fillRect(30,175,1140,385);
 ctx.strokeStyle='#74c7cc33';ctx.lineWidth=1;for(let x=30;x<1180;x+=55){ctx.beginPath();ctx.moveTo(x,175);ctx.lineTo(x,560);ctx.stroke()}for(let y=175;y<=560;y+=38){ctx.beginPath();ctx.moveTo(30,y);ctx.lineTo(1170,y);ctx.stroke()}
 round(340,15,520,55,18,'#294960');ctx.fillStyle='#cff4dc';ctx.font='bold 25px sans-serif';ctx.textAlign='center';ctx.fillText('PART 28 · THE PRACTICE ROOM',600,51);
 Object.keys(heroes).forEach((hero,index)=>bot(95+index*125,130,hero,.62));
 ctx.font='16px sans-serif';ctx.fillStyle='#b5dce5';ctx.fillText('SPAWN · BLAST · LEVEL UP · RESET · TRY SOMETHING BIGGER',600,604);
}
const practiceBackdrop=drawLaterBackdrop;
drawLaterBackdrop=function(){if(isPractice())drawPracticeRoom();else practiceBackdrop()};
$('practice-open').onclick=enterPracticeRoom;$('practice-leave').onclick=leavePracticeRoom;$('practice-spawn').onclick=()=>spawnPracticeRobots();$('practice-spawn-200').onclick=()=>spawnPracticeRobots(200,Number($('practice-robot-health').value)||100);$('practice-reset').onclick=resetPracticeRoom;$('practice-clear').onclick=clearPracticeRobots;$('practice-hero').onchange=event=>setPracticeHero(event.target.value);$('adventure-mode').onchange=event=>setAdventureMode(event.target.value);
if(playModes.restartPending){clearHardcoreItems();$('go').textContent='Restart the whole adventure';$('modal-body').textContent='Your Hardcore run ended. Items were lost, and the adventure restarts at Part One.';}
refreshPracticeStats();
window.addEventListener('pagehide',()=>savePlayModes());
