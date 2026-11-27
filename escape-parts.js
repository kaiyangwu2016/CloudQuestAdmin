'use strict';
// Exactly eight more escape chapters: seven distinct summon bosses and one chase/duel finale.
const escapeBosses=[
 {name:'Death · The great wolf',kind:'wolf',hp:100,hero:'Atlas',color:'#f06779',line:'You found another door. I found you.',reply:'Then we will get past you together.',taunt:'Listen closely. Those are my footsteps.',win:'The great wolf lowers his sickles. The next passage is open.'},
 {name:'Nightmare MrBeast',kind:'beast',hp:105,hero:'Mega ChatGPT',color:'#63d9f3',line:'Last team to leave the nightmare wins… absolutely nothing!',reply:'We would like to leave anyway.',taunt:'Bonus round. The coins explode.',win:'The nightmare stage cracks apart, revealing another laboratory corridor.'},
 {name:'Dragon Claw',kind:'cat',hp:120,hero:'Cloud GPT',color:'#efbd73',line:'I have always guarded Joey’s door. I always will.',reply:'We are not changing your mind. We are getting past this door.',taunt:'These claws are not decoration.',win:'The enormous cat stumbles back from the doorway. Still loyal to Joey, he lets out an amber-eyed glare as the team slips past.'},
 {name:'Null',kind:'block',hp:95,hero:'Gemini',color:'#bd96e5',line:'There is nothing beyond me.',reply:'Then we will make something.',taunt:'Find me in the dark.',win:'Null dissolves into a doorway-shaped shadow. The team runs through.'},
 {name:'Herobrine',kind:'block',hp:110,hero:'Super ChatGPT',color:'#e4f6ff',line:'Every wall has eyes. Mine are simply brighter.',reply:'Keep moving. Watch the floor!',taunt:'The next row is already chosen.',win:'The white glow fades from the stone sentry. Another set of doors unlocks.'},
 {name:'Entity 303',kind:'block',hp:115,hero:'Claude',color:'#ff8b9e',line:'Escape request: denied.',reply:'We would like to appeal that decision.',taunt:'Deploying crossfire.',win:'Entity 303 flickers out. Its red containment beams switch off.'},
 {name:'Dread Lord',kind:'lord',hp:135,hero:'Mega ChatGPT',color:'#c59bea',line:'Every escape ends at my throne.',reply:'Then this one will keep going.',taunt:'Rise, guardians. Hold the gate.',win:'The Dread Lord’s throne splits with a thunderous crack. Beyond it: the final hallway.'}
];
escapeBosses.forEach((s,i)=>chapters.push({title:s.name,hero:s.hero,heading:'Escape chapter '+(i+1)+' · '+s.name,text:'A larger, stronger summon guards the next exit. Listen to its challenge, dodge the warning zones, and win the boss fight to open the way.',goal:'Defeat '+s.name+' to open the next escape route.',count:0,enemies:0,theme:1,boss:true,bossName:s.name,escapeBoss:true,summon:i}));
chapters.push({title:'The last hallway · Joey’s bargain',hero:'ChatGPT',heading:'Run. All of you.',text:'The seven summon bosses are behind you. Everyone runs through the final hallways while lasers and traps sweep the route. Survive the chase, then face Joey’s ballistic button-mashing game. Joey fires 50 arrows in 0.10 seconds. Press any WASD key, arrow key, or screen arrow 50 times—every direction counts. Completing the mash earns a fair 50/50 escape coin flip. You can retry the duel until the team escapes.',goal:'Survive the hallway chase. Then mash any arrows against Joey.',count:0,enemies:0,theme:1,boss:true,bossName:'Joey',cannon:true});
for(let i=35;i<=42;i++)partRanges.push({start:i,end:i});
let eClock=0,eShot=0,eCycle=0,eOrbs=[],eZones=[],eGuards=[],eHalf=false,eMode='chase',eDialogue=[],eLine=0,eAfter='fight',eNext=35,eCheckpoint='chase',eChase=0;
let memory=null;
const noteGlyphs=['←','↓','↑','→'];
const noteKeys={a:0,arrowleft:0,s:1,arrowdown:1,w:2,arrowup:2,d:3,arrowright:3};
const twelveIntro=intro;
intro=function(i){
 twelveIntro(i);$('memory-ui').hidden=true;
 if(i>=35){eClock=0;eHalf=false;eOrbs=[];eZones=[];eGuards=[];$('battle-status').hidden=false;
  if(i<42){const s=escapeBosses[i-35];boss={x:930,y:305,hp:s.hp,max:s.hp};startEscapeDialogue([[s.name,s.line],[chapters[i].hero,s.reply],[s.name,'Show me how badly you want to escape.']],'fight')}
  else{boss=null;eCheckpoint='chase';eMode='chase'}
  updateHUD();
 }
};
function startEscapeDialogue(lines,after){eDialogue=lines;eLine=0;eAfter=after;showEscapeLine()}
function showEscapeLine(){const [name,line]=eDialogue[eLine];show(name,line,eLine===eDialogue.length-1?(eAfter==='memory'?'Start ballistic button mash':'Enter the boss fight'):'Next line');mode='escape-dialogue';$('modal-hint').textContent=(eLine+1)+' / '+eDialogue.length+' · Enter to continue'}
function advanceEscapeLine(){if(++eLine<eDialogue.length)showEscapeLine();else if(eAfter==='memory')startMemory();else begin()}
const twelveGo=$('go').onclick;
$('go').onclick=()=>{
 if(mode==='escape-dialogue'){advanceEscapeLine();return}
 if(mode==='escape-next'){intro(eNext);return}
 if(mode==='duel-retry'){startMemory();return}
 if(mode==='memory-paused'){mode='memory';$('overlay').style.display='none';return}
 if(mode==='escaped'){selectPart(35);return}
 if(mode==='trapped-ending'){intro(35);return}
 twelveGo();
};
const twelveBegin=begin;
begin=function(){
 twelveBegin();eClock=0;eShot=1.1;eCycle=0;eOrbs=[];eZones=[];eGuards=[];eHalf=false;
 if(stage>=35&&stage<42){const s=escapeBosses[stage-35];boss={x:930,y:305,hp:s.hp,max:s.hp};toast(s.name+': “'+s.line+'”')}
 if(stage===42){eMode='chase';eChase=0;boss=null;toast('EVERYONE RUNS! Dodge the moving laser gates. Survive 26 seconds.')}
};
const twelveComplete=complete;
complete=function(){
 if(stage>=35&&stage<42){const s=escapeBosses[stage-35];show(s.name+' · Gate cleared',s.win,stage===41?'Run into the final hallway':'Keep escaping');eNext=stage+1;mode='escape-next';return}
 if(stage===42){startJoeyBargain();return}
 twelveComplete();if(stage===34&&mode==='trapped-ending'){$('go').textContent='Find another way · Continue to Part Thirteen';$('modal-hint').textContent='THE FIRST ATTEMPT FAILED. EIGHT MORE ESCAPE CHAPTERS BEGIN.'}
};
// Also cover the Part Twelve ending reached by a tentacle hit.
const twelveFailedEscape=failedEscape;
failedEscape=function(){twelveFailedEscape();$('go').textContent='Find another way · Continue to Part Thirteen';$('modal-hint').textContent='THE FIRST ATTEMPT FAILED. THE TEAM HAS NOT GIVEN UP.'};
const twelveTargets=targets;
targets=function(){return [...twelveTargets(),...(stage>=35&&stage<42?eGuards.filter(g=>g.hp>0):[])]};
function escapeOrb(x,y,a,speed=175,radius=11,kind='orb'){eOrbs.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,radius,kind,life:6,spin:0})}
function escapeBeam(angle){beams.push({x:boss.x,y:boss.y,angle,life:1.7,max:1.7,friendly:false,hit:false})}
function summonBossAttack(){
 const type=eCycle++%3,index=stage-35,a=Math.atan2(player.y-boss.y,player.x-boss.x);
 if(index===0){
  if(type===0)for(const offset of [-.34,0,.34])escapeOrb(boss.x-50,boss.y,a+offset,190,19,'sickle');
  else if(type===1)eZones.push({x:player.x,y:player.y,radius:95,warn:1.1,life:2.1,color:'#f37786',kind:'claw'});
  else for(let i=0;i<3;i++)eZones.push({x:110,y:120+i*145,w:1000,h:45,warn:1.4,life:2.2,color:'#ed7c8d'});
 }else if(index===1){
  if(type===0)for(let i=0;i<5;i++)eZones.push({x:150+i*210,y:180+(i%2)*230,radius:65,warn:1.5,life:2.4,color:'#7ed8ee',kind:'coin'});
  else if(type===1)for(let i=-2;i<=2;i++)escapeOrb(boss.x,boss.y,a+i*.19,190,12,'coin');
  else escapeBeam(a);
 }else if(index===2){
  if(type===0)eZones.push({x:player.x,y:player.y,radius:115,warn:1.4,life:2.3,color:'#f4c681',kind:'paw'});
  else if(type===1)for(let i=-2;i<=2;i++)escapeOrb(boss.x-65,boss.y,a+i*.23,175,15,'claw');
  else{escapeBeam(a);eZones.push({x:80,y:player.y-40,w:1030,h:80,warn:1.6,life:2.5,color:'#eab875'})}
 }else if(index===3){
  if(type===0){boss.x=[850,1030,780][Math.floor(eClock)%3];boss.y=150+(eCycle%3)*140}
  for(let i=-2;i<=2;i++)escapeOrb(boss.x,boss.y,a+i*.2,165,14,'null');
 }else if(index===4){
  if(type===0){for(let i=0;i<5;i++)if(i!==eCycle%5)eZones.push({x:75+i*215,y:100,w:150,h:425,warn:1.6,life:2.4,color:'#d3f1ff'})}
  else if(type===1){escapeBeam(a-.2);escapeBeam(a+.2)}
  else for(let i=-1;i<=1;i++)escapeOrb(boss.x,boss.y,a+i*.32,185,16,'block');
 }else if(index===5){
  if(type===0){escapeBeam(a);escapeBeam(a+Math.PI/2)}
  else if(type===1){eZones.push({x:80,y:player.y-40,w:1040,h:80,warn:1.2,life:2,color:'#ff849a'});eZones.push({x:player.x-40,y:95,w:80,h:430,warn:1.2,life:2,color:'#ff849a'})}
  else for(let i=-2;i<=2;i++)escapeOrb(boss.x,boss.y,a+i*.2,195,10,'red');
 }else{
  if(type===0&&eGuards.filter(g=>g.hp>0).length<4)eGuards.push({x:760,y:150,hp:6,seed:0},{x:760,y:450,hp:6,seed:1});
  else if(type===1){escapeBeam(a);for(let i=-1;i<=1;i++)escapeOrb(boss.x,boss.y,a+i*.4,180,16,'null')}
  else eZones.push({x:player.x,y:player.y,radius:115,warn:1.5,life:2.4,color:'#c69ff1',kind:'rune'});
 }
}
function updateEscapeBoss(dt){
 eClock+=dt;eShot-=dt;
 if(stage!==38){boss.x=915+Math.sin(eClock*.65)*35;boss.y=300+Math.sin(eClock*.9)*55}
 if(!eHalf&&boss.hp<=boss.max*.5){eHalf=true;toast(escapeBosses[stage-35].name+': “'+escapeBosses[stage-35].taunt+'”')}
 if(eShot<=0){summonBossAttack();eShot=eHalf?1.65:2.3}
 if(distance(player,boss)<90)hurt();
 for(const g of eGuards){if(g.hp<=0)continue;const a=Math.atan2(player.y-g.y,player.x-g.x);g.x+=Math.cos(a)*90*dt;g.y+=Math.sin(a)*90*dt;if(distance(g,player)<35)hurt()}
 for(const o of eOrbs){o.x+=o.vx*dt;o.y+=o.vy*dt;o.life-=dt;o.spin+=dt*4;if(o.kind==='sickle')bounceInRoom(o,o.radius);if(distance(o,player)<o.radius+15)hurt()}
 eOrbs=eOrbs.filter(o=>o.life>0);
 updateEscapeZones(dt);
}
function updateEscapeZones(dt){for(const z of eZones){z.warn-=dt;z.life-=dt;if(z.warn<=0&&((z.radius&&distance(z,player)<z.radius)||(!z.radius&&player.x>z.x&&player.x<z.x+z.w&&player.y>z.y&&player.y<z.y+z.h)))hurt()}eZones=eZones.filter(z=>z.life>0)}
function startJoeyBargain(){
 if(mode==='escape-dialogue'||mode==='memory')return;
 eCheckpoint='memory';eMode='bargain';boss={x:930,y:285,hp:1000000,max:1000000};
 startEscapeDialogue([['Joey','Okay. If you let me capture you, I will let you escape in forever.'],['Gemini','Forever?'],['Claude','There is no end to forever.'],['ChatGPT','How about a game? If we win, you open the door.'],['Joey','Fifty arrows. One tenth of a second. Ballistic mode. Just mash any arrows you like.'],['Atlas','And every direction counts, even if we just press random arrows?'],['Joey','Yes. Any direction counts. Fifty presses, then a fair coin: 50% escape, 50% rematch.'],['Nova','Then we keep trying until everybody gets out.']],'memory');
}
function updateFinalChase(dt){
 eChase+=dt;eClock+=dt;eShot-=dt;
 if(eShot<=0){const gap=eCycle++%3;for(let row=0;row<3;row++)if(row!==gap)eZones.push({x:1160,y:100+row*145,w:28,h:120,warn:0,life:6,color:'#ff99b2',moving:true});eShot=1.3}
 for(const z of eZones)if(z.moving)z.x-=250*dt;
 updateEscapeZones(dt);
 if(eChase>=26&&mode==='play')startJoeyBargain();
}
function startMemory(){
 mode='memory';keys={};eMode='memory';$('overlay').style.display='none';$('memory-ui').hidden=false;
 memory={round:0,pattern:[],phase:'ready',clock:0,shown:-1,input:0,mistakes:0,lit:-1,flash:0,deadline:0,coinClock:0};
 nextMemoryRound();
}
const JOEY_MASH_NOTES=50,JOEY_NOTE_INTERVAL=.002;
function nextMemoryRound(){
 memory.pattern=Array.from({length:JOEY_MASH_NOTES},()=>Math.floor(Math.random()*4));memory.phase='ready';memory.clock=.35;memory.shown=0;memory.input=0;memory.lit=-1;
 $('memory-phase').textContent='JOEY: 50 arrows in 0.10 seconds';
 $('memory-detail').textContent='Mash any arrows or WASD. Any direction counts. Repeated keys count too. No timer!';refreshMemoryUI();
}
function refreshMemoryUI(){
 if(!memory)return;
 $('memory-round').textContent='JOEY '+memory.shown+' / 50 · YOU '+memory.input+' / 50';
 for(let i=0;i<4;i++)$('note-'+i).className='note-pad'+(memory.lit===i?' lit':'');
 $('memory-meter').style.width=(memory.input/JOEY_MASH_NOTES*100)+'%';
}
function finishButtonMash(){
 if(memory.input<JOEY_MASH_NOTES||memory.phase!=='input')return;
 memory.phase='coin';memory.coinClock=1.1;
 $('memory-phase').textContent='50 presses. Every one counted.';
 $('memory-detail').textContent='50% escape. 50% rematch. Joey is flipping the coin…';
}
function memoryPress(note){
 if(mode!=='memory'||!memory||!['ready','watch','input'].includes(memory.phase)||!Number.isInteger(note)||note<0||note>3)return;
 memory.lit=note;memory.flash=.09;memory.input=Math.min(JOEY_MASH_NOTES,memory.input+1);tone([330,392,494,587][note]);
 $('memory-detail').textContent=memory.input+' / 50 presses · ANY DIRECTION COUNTS · Keep mashing!';
 finishButtonMash();refreshMemoryUI();
}
function settleJoeyCoin(random=Math.random){
 if(mode!=='memory'||!memory||memory.phase!=='coin')return;
 $('memory-ui').hidden=true;
 if(random()<.5){
  eMode='escaped';show('The coin lands. The doors open.','Joey stares at the coin. Then, at last, he steps aside.\n\n“Fine. A deal is a deal.”\n\nChatGPT, Gemini, Claude, Super ChatGPT, Mega ChatGPT, Cloud GPT, Nova and Atlas race into daylight. Seven summon bosses. One impossible hallway. One ballistic button-mashing duel.\n\nThis time, everyone really escapes.','Replay the escape adventure');mode='escaped';$('modal-hint').textContent='ALL TWENTY PARTS COMPLETE · EVERYONE IS FREE';burst(600,260,'#ffe6a7',100);
 }else{show('Tails. Joey wants a rematch.','All 50 of your random arrow presses counted. The fair 50/50 coin chose another round.\n\nGemini: “We are not doing the hallway again.”\nJoey: “Just the arrows.”\n\nYour chase checkpoint is saved. Retry until the coin opens the door.','Retry the button mash');mode='duel-retry'}
}
function updateMemory(dt){
 if(!memory)return;
 if(memory.flash>0){memory.flash-=dt;if(memory.flash<=0)memory.lit=-1}
 if(memory.phase==='ready'){
  memory.clock-=dt;
  if(memory.clock<=0){memory.phase='watch';memory.clock=0;memory.shown=0;$('memory-phase').textContent='JOEY GOES BALLISTIC · 500 ARROWS / SECOND';tone(1100)}
 }else if(memory.phase==='watch'){
  memory.clock+=dt;memory.shown=Math.min(JOEY_MASH_NOTES,Math.floor((memory.clock+1e-9)/JOEY_NOTE_INTERVAL));
  if(memory.shown===JOEY_MASH_NOTES){memory.phase='input';memory.lit=-1;$('memory-phase').textContent='YOUR TURN · Mash any arrows';$('memory-detail').textContent=memory.input+' / 50 presses · No matching. No time limit. Holding a key counts too.';finishButtonMash()}
 }else if(memory.phase==='coin'){memory.coinClock-=dt;if(memory.coinClock<=0)settleJoeyCoin()}
 refreshMemoryUI();
}
function pauseMemory(){if(mode!=='memory')return;show('Ballistic breather.','Your button-mash progress is saved.','Resume button mash');mode='memory-paused'}
for(let i=0;i<4;i++)$('note-'+i).addEventListener('pointerdown',e=>{e.preventDefault();memoryPress(i)});
window.addEventListener('keydown',e=>{
 if(mode==='escape-dialogue'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();if(!e.repeat)advanceEscapeLine();return}
 if(mode==='memory'){const k=e.key.toLowerCase();if(k==='p'){e.preventDefault();if(!e.repeat)pauseMemory()}else if(noteKeys[k]!==undefined){e.preventDefault();memoryPress(noteKeys[k])}}
 else if(mode==='memory-paused'&&e.key.toLowerCase()==='p'&&!e.repeat){mode='memory';$('overlay').style.display='none'}
});
window.addEventListener('blur',()=>{if(mode==='memory')pauseMemory()});
const twelveUpdate=update;
update=function(dt){
 const previous=stage,active=mode==='play';
 twelveUpdate(dt);
 if(mode==='memory'){updateMemory(dt);return}
 if(!active||mode!=='play'||stage!==previous||stage<35)return;
 if(stage<42)updateEscapeBoss(dt);else if(eMode==='chase')updateFinalChase(dt);
 updateHUD();
};
const twelveHUD=updateHUD;
updateHUD=function(){twelveHUD();
 if(stage>=35&&stage<42){const s=escapeBosses[stage-35];$('progress').textContent=Math.max(0,boss?.hp??s.hp)+' / '+s.hp;$('battle-status').textContent=s.name.toUpperCase()+' · '+(eHalf?'ENRAGED · ':'')+'Watch the warning zones. SPACE attacks; E uses your power.'}
 if(stage===42){$('progress').textContent=eMode==='chase'?Math.min(100,Math.floor(eChase/26*100))+'% OF HALLWAY':eMode==='memory'?'BALLISTIC BUTTON MASH':'THE LAST DOOR';$('battle-status').textContent=eMode==='chase'?'FINAL CHASE · Everyone is running. Dodge the moving laser gates.':'JOEY’S BARGAIN · Mash any arrows 50 times, then a fair 50/50 coin flip.'}
};
function pathShape(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill()}
function drawEscapeBoss(x,y,index){
 const spec=escapeBosses[index];ctx.save();ctx.translate(x,y);ctx.translate(0,Math.sin(time*2)*4);
 ellipse(0,120,105,20,'#07071477');
 if(index===0){
  // White-grey wolf anatomy, red eyes, long muzzle and two crescent sickles.
  pathShape([[-72,130],[-65,-5],[-82,-55],[-30,-145],[25,-152],[80,-55],[63,15],[80,130]],'#161926');
  pathShape([[-45,-58],[-57,-139],[-14,-104],[24,-110],[56,-145],[49,-54]],'#b7c2ce');
  pathShape([[-45,-119],[-43,-75],[-23,-98]],'#6d7888');pathShape([[44,-124],[39,-80],[23,-101]],'#687383');
  ellipse(0,-61,49,59,'#c7d1d9');
  pathShape([[-50,-64],[-73,-28],[-44,-32],[-59,-6],[-27,-16],[0,3],[29,-16],[59,-6],[44,-33],[72,-28],[48,-64]],'#dce1e3');
  ellipse(-16,-38,24,17,'#e6e8e5');ellipse(16,-38,24,17,'#e6e8e5');ellipse(0,-48,15,9,'#303844');
  ctx.shadowColor='#ff536c';ctx.shadowBlur=18;ellipse(-23,-77,12,6,'#ff6d83');ellipse(23,-77,12,6,'#ff6d83');ctx.shadowBlur=0;
  ellipse(-23,-77,3,6,'#441a2b');ellipse(23,-77,3,6,'#441a2b');
  ctx.strokeStyle='#4d5867';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-39,-91);ctx.lineTo(-11,-83);ctx.moveTo(39,-91);ctx.lineTo(11,-83);ctx.moveTo(-23,-22);ctx.quadraticCurveTo(0,-11,23,-22);ctx.stroke();
  pathShape([[-17,-22],[-11,-11],[-5,-20]],'#f5f3e8');pathShape([[17,-22],[11,-11],[5,-20]],'#f5f3e8');
  pathShape([[-58,10],[-21,25],[0,86],[23,25],[58,10],[69,124],[-66,124]],'#252c3b');
  ctx.strokeStyle='#687082';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,21);ctx.lineTo(0,111);ctx.stroke();
  for(const side of [-1,1]){ellipse(side*64,49,17,23,'#b8c4cf');ctx.save();ctx.translate(side*89,35);ctx.rotate(side*.4);ctx.strokeStyle='#8b96a8';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(0,-70);ctx.lineTo(0,100);ctx.stroke();ctx.strokeStyle='#e2e9ef';ctx.lineWidth=13;ctx.beginPath();ctx.arc(side*17,-57,48,side<0?Math.PI*.25:Math.PI*.75,side<0?Math.PI*1.6:Math.PI*2.1);ctx.stroke();ctx.restore()}
 }else if(index===2){
  ctx.scale(1.45,1.45);drawSummon({...summonRoster[2],x:0,y:0});
  ctx.fillStyle='#f7e0b7';for(const side of [-1,1])for(let i=0;i<3;i++)pathShape([[side*(29+i*8),40],[side*(33+i*8),57],[side*(38+i*8),42]],'#f6dfb7');
 }else if(index===1){
  pathShape([[-82,80],[-104,-25],[-61,-107],[-28,-73],[31,-76],[71,-109],[105,-23],[80,80]],'#51bdd6');
  pathShape([[-73,-82],[-91,-128],[-39,-92]],'#ef82c2');pathShape([[73,-82],[91,-128],[39,-92]],'#ef82c2');
  ellipse(0,-22,68,61,'#6fd7e8');pathShape([[0,-79],[55,-55],[70,-15],[20,12]],'#d978bb');
  ellipse(-26,-35,16,11,'#172c44');ellipse(26,-35,16,11,'#351c42');ellipse(-26,-35,6,8,'#e5faff');ellipse(26,-35,6,8,'#ffe2f4');
  round(-36,4,72,18,7,'#24253c');for(let i=0;i<5;i++)pathShape([[-31+i*14,5],[-25+i*14,16],[-19+i*14,5]],'#f2eaf6');
  round(-55,35,110,86,25,'#317a9d');for(const side of [-1,1])round(side*65-14,32,28,71,12,'#70cadb');star(0,80,28,'#e78ac5');
 }else if(index===3||index===4||index===5){
  const body=index===3?'#181423':index===4?'#477482':'#e6dfec';const trim=index===3?'#433352':index===4?'#4d4a63':'#b5a9c4';
  round(-58,-102,116,109,1,body);round(-58,9,116,94,1,body);round(-93,9,31,96,1,trim);round(62,9,31,96,1,trim);round(-51,104,44,46,0,trim);round(7,104,44,46,0,trim);
  if(index===4){round(-58,-104,116,27,0,'#3e333e');round(-58,-78,19,37,0,'#3e333e');round(39,-78,19,37,0,'#3e333e');round(-21,-15,42,16,0,'#60474c')}
  ctx.shadowColor=spec.color;ctx.shadowBlur=25;round(-35,-61,25,17,0,index===5?'#ff637f':index===3?'#b795dc':'#f3feff');round(10,-61,25,17,0,index===5?'#ff637f':index===3?'#b795dc':'#f3feff');ctx.shadowBlur=0;
  if(index===3){for(let i=0;i<9;i++)round(-85+(i*37)%170,-120+i*29,15+(i%3)*9,4,0,'#9d79c177')}
  if(index===5){ctx.strokeStyle='#f18aa4';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-38,45);ctx.lineTo(38,78);ctx.moveTo(38,45);ctx.lineTo(-38,78);ctx.stroke()}
 }else{
  pathShape([[-101,134],[-82,-15],[-42,-69],[42,-69],[82,-15],[101,134]],'#322542');
  pathShape([[-54,-60],[-72,-137],[-22,-104],[0,-144],[24,-104],[72,-137],[54,-60]],'#9680b9');
  round(-53,-91,106,99,12,'#66517e');pathShape([[-44,-65],[0,-46],[44,-65],[32,-5],[0,19],[-32,-5]],'#33253f');
  ctx.shadowColor='#e3b6ff';ctx.shadowBlur=19;round(-32,-49,23,10,2,'#f0caff');round(9,-49,23,10,2,'#f0caff');ctx.shadowBlur=0;
  pathShape([[-70,15],[-34,37],[0,20],[35,37],[70,15],[62,115],[-62,115]],'#6a5084');star(0,69,32,'#b796d9');
  for(const side of [-1,1]){round(side*87-18,27,36,76,9,'#876aa4');ctx.strokeStyle='#c6a7e8';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(side*105,-43);ctx.lineTo(side*105,147);ctx.stroke();star(side*105,-57,25,'#d0b5ee')}
 }
 ctx.restore();
}
const twelveBackdrop=drawLaterBackdrop;
drawLaterBackdrop=function(){
 if(stage<35){twelveBackdrop();return}
 const c=stage<42?escapeBosses[stage-35].color:'#d18ada';
 const g=ctx.createLinearGradient(0,60,0,650);g.addColorStop(0,'#151a2e');g.addColorStop(1,'#30304a');ctx.fillStyle=g;ctx.fillRect(0,0,1200,650);
 const scroll=stage===42&&eMode==='chase'?(eChase*260)%180:0;
 for(let x=-180;x<1400;x+=180){round(x-scroll,80,11,480,2,'#646079');round(x-scroll+15,100,145,350,9,'#24273c');ctx.fillStyle=c+'33';ctx.fillRect(x-scroll+25,120,125,8)}
 ctx.strokeStyle='#81718c';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,85);ctx.lineTo(1200,85);ctx.moveTo(0,550);ctx.lineTo(1200,550);ctx.stroke();
 ellipse(930,440,160,28,c+'16');
 if(stage<42){ctx.strokeStyle=c+'77';ctx.lineWidth=3;ctx.beginPath();ctx.arc(930,330,195,0,Math.PI*2);ctx.stroke()}
};
function drawEscapeEffects(){
 for(const z of eZones){ctx.save();ctx.fillStyle=z.warn>0?z.color+'22':z.color+'77';ctx.strokeStyle=z.color;ctx.lineWidth=3;if(z.warn>0)ctx.setLineDash([12,10]);if(z.radius){ctx.beginPath();ctx.arc(z.x,z.y,z.radius,0,Math.PI*2);ctx.fill();ctx.stroke();if(z.kind==='paw'){ctx.font='44px sans-serif';ctx.textAlign='center';ctx.fillStyle=z.color;ctx.fillText('✦',z.x,z.y+15)}}else{ctx.fillRect(z.x,z.y,z.w,z.h);ctx.strokeRect(z.x,z.y,z.w,z.h)}ctx.restore()}
 for(const o of eOrbs){ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.spin);if(o.kind==='sickle'){ctx.strokeStyle='#e6edf3';ctx.lineWidth=9;ctx.beginPath();ctx.arc(0,0,23,.1,Math.PI*1.4);ctx.stroke();ctx.strokeStyle='#7f899a';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-16,2);ctx.lineTo(22,25);ctx.stroke()}else if(o.kind==='coin'){ellipse(0,0,o.radius,o.radius,'#edca8a');star(0,0,o.radius*.7,'#a06caf')}else if(o.kind==='block'){round(-o.radius,-o.radius,o.radius*2,o.radius*2,0,'#d5efff')}else{ctx.shadowColor=o.kind==='red'?'#ff839d':'#bf9cea';ctx.shadowBlur=16;ellipse(0,0,o.radius,o.radius,o.kind==='red'?'#ff9ab2':'#b795dc')}ctx.restore()}
 for(const g of eGuards)if(g.hp>0)drawSummon({x:g.x,y:g.y,name:'Dread guardian',kind:'lord',eyes:'#eac8ff'});
}
function drawMemoryStage(){
 const gradient=ctx.createLinearGradient(0,0,1200,650);gradient.addColorStop(0,'#23182e');gradient.addColorStop(1,'#212341');ctx.fillStyle=gradient;ctx.fillRect(0,0,1200,650);
 for(let i=0;i<18;i++){const h=25+(Math.sin(time*6+i)*.5+.5)*100;round(i*72,520-h,32,h,3,i%2?'#b079aa55':'#8278bb55')}
 ctx.save();ctx.translate(950,285);ctx.rotate(Math.sin(time*7)*.06);drawCannonJoey(0,0,1.7);ctx.restore();bot(175,355,heroName(),1.8);round(210,325,11,40,5,'#b6c2cf');ellipse(215,321,16,19,'#627183');
 if(memory?.phase==='watch'){ctx.save();ctx.globalAlpha=.2;ctx.font='24px sans-serif';ctx.fillStyle='#b6a6d9';for(let i=0;i<50;i++)ctx.fillText(noteGlyphs[memory.pattern[i]],260+(i*91+memory.clock*6000)%650,100+(i*43)%400);ctx.restore()}
 ctx.textAlign='center';ctx.font='bold 22px sans-serif';ctx.fillStyle='#e6c3ed';ctx.fillText('BALLISTIC SHADOW',950,555);ctx.font='14px sans-serif';ctx.fillStyle='#bcb0ce';ctx.fillText('50 random presses. Every direction counts.',950,580);
}
const twelveRender=render;
render=function(){
 twelveRender();if(stage<35)return;
 if(stage===42&&['memory','bargain'].includes(eMode))drawMemoryStage();else drawEscapeEffects();
 if(stage===42&&eMode==='chase'){
  teamHeroes.filter(name=>name!==heroName()).forEach((name,i)=>{const x=75+(i%4)*74,y=Math.max(140,Math.min(460,player.y+(Math.floor(i/4)-.5)*75));bot(x,y+Math.sin(time*11+i)*4,name,.72)});
  ctx.textAlign='center';ctx.font='bold 15px sans-serif';ctx.fillStyle='#f0d7ec';ctx.fillText('EVERYONE RUNS · THE EXIT IS AHEAD',600,600);
 }
 if(stage===42&&eMode==='escaped'){
  ctx.fillStyle='#b8d9d2';ctx.fillRect(0,0,1200,650);ellipse(1000,90,65,65,'#fff0b7');for(let i=0;i<teamHeroes.length;i++)bot(200+i*115,440+(i%2)*15,teamHeroes[i],1.1);
 }
};
