'use strict';
// Four additional campaigns, all reachable through the part picker.
chapters.push(
 {title:'A victory interrupted',hero:'ChatGPT',heading:'We finally won. Right?',text:'',goal:'Celebrate. Briefly.',count:0,enemies:0,theme:0,scene:'capture'},
 {title:'Inside the holding cells',hero:'Atlas',heading:'Captured by Grok 2.0.',text:'The supposedly defeated Grok 2.0 returns and drops capture cages over the entire team. Joey slips into the shadows. Atlas finds three power cells that can unlock the prison route. Get everyone out of the cages—then find a way through the fortress.',goal:'Collect 3 cage power cells. Reach the prison exit.',count:3,enemies:5,theme:2},
 {title:'A very expensive favor',hero:'Gemini',heading:'The giant robot wants 280 coins.',text:'A giant robot named Bolt offers to help. “280 coins, and I reveal a secret hallway.” Search the fortress outskirts for eight coin caches worth 35 coins each. Your coins survive respawning. Once you have all eight, visit Bolt.',goal:'Find 8 coin caches. Bring 280 coins to Bolt.',count:8,enemies:6,theme:0},
 {title:'Bolt’s secret',hero:'Claude',heading:'A deal is a deal.',text:'Bolt towers above the team. “Exactly 280 coins. Then the secret hallway is yours.” He really does know the way. Pay once, and the hidden door opens.',goal:'Pay Bolt 280 coins to unlock the secret hallway.',count:0,enemies:0,theme:2,gate:true},
 {title:'The not-so-secret fighting hallway',hero:'Mega ChatGPT',heading:'The secret part was the entrance.',text:'Bolt keeps his promise. A hidden wall slides open. Unfortunately, the hallway behind it is full of robots. Collect four door keys and clear three waves of guards. Your giant sword and laser powers will come in handy.',goal:'Collect 4 keys AND defeat all 3 guard waves.',count:4,enemies:6,theme:2,clear:true},
 {title:'A familiar pair of amber shadows',hero:'Claude',heading:'Joey has a new idea.',text:'',goal:'Listen to Joey. This cannot possibly go badly.',count:0,enemies:0,theme:1,scene:'joey'},
 {title:'Joey’s impossible playground',hero:'Cloud GPT',heading:'Time to make this a little bit more fun.',text:'Joey becomes the boss. Shadow control, mind control, enormous lasers, giant missiles, portals, and summoned nightmare bosses fill the hallway. Dragon Claw, a dragon-sized cat with tan-brown fur and amber eyes, has ALWAYS been on Joey’s side. You cannot turn him. Survive as long as you can. Joey is still overwhelmingly powerful.',goal:'Dodge Joey’s shadows. Survive 48 seconds—or be captured.',count:0,enemies:0,theme:1,boss:true,bossName:'Joey'},
 {title:'The shadow research lab',hero:'Nova',heading:'There is always one weak spot.',text:'Joey’s shadows capture the team. In the holding lab, Nova discovers research terminals about the Shadow Lord. Study all three. His hidden weakness is his head. The files describe a special punching gun, sold in the armory for 500 coins. It is not changing his mind. Nothing changes that.',goal:'Read 3 research terminals. Discover the head weakness and the 500-coin punching gun.',count:3,enemies:3,theme:2},
 {title:'The head of the problem',hero:'Atlas',heading:'Aim for the head.',text:'The lab files reveal Joey’s weak spot: his head. Buy the punching gun in the Armory for 500 coins and equip it. Press SPACE to launch a cartoon boxing glove at his glowing head target. Other weapons and powers cannot clear this encounter. A few spinning stars, one sleeping cat, and perhaps everyone can finally have a normal day.',goal:'Buy and equip the 500-coin punching gun. SPACE targets Joey’s head.',count:0,enemies:0,theme:1,boss:true,bossName:'Joey'},
 {title:'Can we have ONE normal day?',hero:'Mega ChatGPT',heading:'Apparently not.',text:'The team heads into the city for a completely normal day. A giant robot attacks. It LOOKS almost impossible to defeat, but this story finally gives you an easy boss: a few lasers, a few missiles, and a little minigun fire. That’s it. Blast it down and go enjoy your day.',goal:'Defeat the city robot. SPACE lasers; E air support.',count:0,enemies:0,theme:0,boss:true,bossName:'CITY TITAN'}
);
const partRanges=[{start:0,end:5},{start:6,end:9},{start:10,end:14},{start:15,end:16},{start:17,end:19},{start:20,end:21},{start:22,end:24}];
let hallWave=1,robotPaid=false,sceneIndex=0,laterScene=null,joeyClock=0,joeyAttack=0,joeyShot=0,mindControl=0,portalCooldown=0,shadowClones=[],shadowZones=[],shadowMissiles=[],shadowPortals=[],summoned=[],cityClock=0,cityAttack=0,knockout=false;
const captureLines=[['ChatGPT','We won. We actually won!'],['Gemini','No more lasers. No more airplanes. No more respawning.'],['Claude','I would settle for a quiet lunch.'],['Grok 2.0','You celebrated before the capture system finished rebooting.'],['Atlas','Why is there a giant cage above us?'],['Joey','Interesting design choice.'],['Nova','GROK CAPTURED EVERYONE!'],['ChatGPT','Okay. New plan. Escape first. Lunch later.']];
const joeyLines=[['Claude','The hallway ends here. Is that Joey?'],['Joey','Time to make this a little bit more fun.'],['Gemini','Joey. Why are the shadows moving?'],['Joey','Because I asked them to.'],['Cloud GPT','And the giant cat?'],['Joey','Dragon Claw. Tan-brown fur. Amber eyes. Always on my side.'],['Atlas','Can we convince him to help us instead?'],['Joey','No. Him neither.'],['ChatGPT','I am beginning to miss the robot hallway.']];
const summonRoster=[
 {name:'Death · Puss in Boots',kind:'wolf',color:'#b9bdc8',eyes:'#ff777e',bio:'A hooded wolf with glowing red eyes, summoned into Joey’s fictional nightmare battle.'},
 {name:'Nightmare MrBeast',kind:'beast',color:'#5bc6dd',eyes:'#f3a5e0',bio:'An imaginary game monster with bright blue and pink nightmare energy.'},
 {name:'Dragon Claw',kind:'cat',color:'#b68b63',eyes:'#ffbf4b',bio:'A giant cat, as big as a dragon, with tan-brown fur and amber eyes. Originally and permanently loyal to Joey. He cannot be turned.'},
 {name:'Null',kind:'block',color:'#171223',eyes:'#a184c3',bio:'A blocky living shadow from the portal army.'},
 {name:'Herobrine',kind:'block',color:'#697c87',eyes:'#ffffff',bio:'A blocky summon with bright white eyes.'},
 {name:'Entity 303',kind:'block',color:'#dedbea',eyes:'#ff5c79',bio:'A pale, red-eyed figure from Joey’s shadow portals.'},
 {name:'Dread Lord',kind:'lord',color:'#775b9f',eyes:'#f4c1ff',bio:'A towering armored shadow summon.'}
];
function playLaterScene(kind){laterScene=kind;sceneIndex=0;showLaterLine()}
function showLaterLine(){const lines=laterScene==='capture'?captureLines:joeyLines;const [speaker,line]=lines[sceneIndex];show(speaker,line,sceneIndex===lines.length-1?'Continue the adventure':'Next line');mode='later-dialogue';$('modal-hint').textContent='PART '+(laterScene==='capture'?'FOUR':'SIX')+' · '+(sceneIndex+1)+' / '+lines.length+' · Enter to continue'}
function advanceLaterScene(){const lines=laterScene==='capture'?captureLines:joeyLines;if(++sceneIndex<lines.length)showLaterLine();else intro(laterScene==='capture'?16:21)}
function selectPart(start){if(!Number.isInteger(start)||start<0||start>playerSave.highest){toast('Complete the earlier chapters to unlock this part.');return false}intro(start);return true}
const previousIntro=intro;
intro=function(i){
 previousIntro(i);
 // The story screen renders before begin(); Joey must already exist here.
 if(i===23){boss={x:930,y:325,hp:1,max:1};knockout=false}
 const p=partRanges.findIndex(r=>i>=r.start&&i<=r.end),r=partRanges[p];
 $('chapter').textContent='PART '+(p+1)+' · CHAPTER '+(i-r.start+1)+' OF '+(r.end-r.start+1);
 $('part-picker').value=String(r.start);$('battle-status').hidden=![14,19,21,24].includes(i);
 if(i>=15)$('inventory').hidden=false;
 if(chapters[i].scene)playLaterScene(chapters[i].scene);
};
$('part-picker').onchange=e=>selectPart(Number(e.target.value));
const previousGo=$('go').onclick;
$('go').onclick=()=>{if(mode==='later-dialogue'){advanceLaterScene();return}if(mode==='partthreewin'){intro(15);return}if(mode==='captured'){intro(22);return}if(mode==='joeyko'){intro(24);return}if(mode==='robot-deal'){payRobot();return}previousGo()};
$('restart').onclick=()=>selectPart(partRanges.find(r=>stage>=r.start&&stage<=r.end).start);
window.addEventListener('keydown',e=>{if(mode==='later-dialogue'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();if(!e.repeat)advanceLaterScene()}});
const previousShow=show;
show=function(...args){previousShow(...args);$('robot-back').hidden=true};
function robotDeal(){
 if(robotPaid){intro(19);return}
 show('Bolt · The 280-coin deal','“280 coins. I reveal the secret hallway.”\n\nYour coins: '+equipment.coins+' / 280\n\n'+(equipment.coins>=280?'You have enough. Bolt is waiting.':'There are eight caches outside, worth 35 coins each.'),equipment.coins>=280?'Pay 280 coins':'Find more coins');mode='robot-deal';$('modal-hint').textContent='GAME COINS ONLY · ONE PAYMENT UNLOCKS THE HALLWAY';$('robot-back').hidden=equipment.coins<280;
}
function payRobot(){
 if(robotPaid){intro(19);return true}
 if(equipment.coins<280){intro(17);return false}
 equipment.coins-=280;robotPaid=true;intro(19);toast('Bolt slides the hidden wall open. A deal is a deal.');return true;
}
$('robot-back').onclick=()=>intro(17);
const previousBegin=begin;
begin=function(){
 previousBegin();hallWave=1;joeyClock=0;joeyAttack=-1;joeyShot=0;mindControl=0;portalCooldown=0;shadowClones=[];shadowZones=[];shadowMissiles=[];shadowPortals=[];summoned=[];cityClock=0;cityAttack=0;knockout=false;
 if(stage===17)items=Array.from({length:8},(_,i)=>({x:220+(i%4)*250,y:i<4?175:430,taken:false,value:35}));
 if(stage===18)robotDeal();
 if(stage===19){$('battle-status').textContent='SECRET HALLWAY · GUARD WAVE 1 / 3';toast('Collect four keys, but defeat all three waves before leaving.')}
 if(stage===21){boss={x:960,y:275,hp:9999999,max:9999999};setJoeyAttack(0)}
 if(stage===22)items.forEach((item,i)=>item.clue=['HEAD: the exposed target above Joey’s armor.','PUNCHING GUN: sold in the Armory for 500 coins.','Equip the punching gun. SPACE sends a boxing glove at Joey’s head.'][i]);
 if(stage===23)boss={x:930,y:325,hp:1,max:1};
 if(stage===24){boss={x:960,y:290,hp:36,max:36};$('battle-status').textContent='CITY TITAN · Looks enormous. Only 36 health. You’ve got this.';toast('Finally, an easy boss. Hold SPACE. E calls air support!')}
 updateHUD();
};
const previousComplete=complete;
complete=function(){
 if(stage===14){show('Grok 2.0: defeated… for now.','The team celebrates. Joey looks unimpressed. Somewhere behind them, a capture system starts rebooting.','Start Part Four');mode='partthreewin';return}
 if(stage===21){captureByJoey();return}
 if(stage===24){show('One normal afternoon. Finally.','The giant city robot tips over with a harmless CLANG. No surprise third form. No secret second health bar.\n\nChatGPT: “Lunch?”\nGemini: “Lunch.”\nClaude: “Joey?”\nJoey is still asleep, with little stars above his head.\n\nFor once, everyone gets a normal day.','Play from Part One');mode='win';$('modal-hint').textContent='ALL SEVEN PARTS COMPLETE · '+respawns+' RESPAWNS · LUNCH IS SAVED';burst(600,280,'#ffe3a1',90);return}
 if(stage>=15){intro(stage+1);return}
 previousComplete();
};
function captureByJoey(){
 if(stage!==21||mode==='captured')return;
 show('Almost escaped. Still captured.','The last sliver of the doorway is right there. Then a shadow portal folds over it. Dragon Claw guards the exit. Joey’s shadows scoop the whole team into a capture cage.\n\nJoey: “That was fun.”\nClaude: “We are going to need a lab.”','Start Part Seven');mode='captured';mindControl=0;keys={};
}
const previousHurt=hurt;
hurt=function(){previousHurt();if(stage===21&&mode==='dead')captureByJoey()};
const previousDamage=damage;
damage=function(target,amount){if((stage===21||stage===23)&&target===boss){if(stage===21)burst(target.x,target.y,'#a286cc',4);return}previousDamage(target,amount)};
const previousFire=fire;
fire=function(from,automatic=false){
 if(stage===23&&!automatic){toast('Buy and equip the punching gun from the Armory for 500 coins. SPACE targets Joey’s head.');return;}
 previousFire(from,automatic);
};
const previousHUD=updateHUD;
updateHUD=function(){previousHUD();
 if(stage===17||stage===18)$('progress').textContent='✦ '+equipment.coins+' / 280';
 if(stage===19)$('battle-status').textContent='SECRET HALLWAY · WAVE '+hallWave+' / 3 · '+enemies.filter(e=>e.hp>0).length+' GUARDS LEFT';
 if(stage===21)$('progress').textContent='SURVIVE '+Math.max(0,Math.ceil(48-joeyClock))+'s';
 if(stage===23)$('progress').textContent='TARGET: HEAD · PUNCHING GUN';
 if(stage===24)$('progress').textContent='TITAN '+Math.max(0,boss?.hp??36)+' / 36';
};
function setJoeyAttack(n){
 joeyAttack=n;joeyShot=0;shadowZones=[];
 const names=['SHADOW CONTROL + MIND CONTROL','HALLWAY-SIZED SHADOW LASER','PORTALS + GIANT MISSILES','SCREEN-SIZED SHADOW LASER','THE NIGHTMARE SUMMONS','THE FINAL SHADOW NET'];
 $('battle-status').textContent='JOEY · '+names[n]+' · He is still overwhelmingly powerful.';
 if(n===0){mindControl=3;shadowClones.push({x:player.x,y:player.y+80,life:12});toast('Mind control! Your movement is reversed for 3 seconds.')}
 if(n===1)shadowZones.push({x:80,y:200,w:1040,h:180,warn:1.6,life:3.5});
 if(n===2){shadowPortals=[{x:240,y:165},{x:1050,y:465}];toast('Portals teleport you. Keep clear of the giant missiles!')}
 if(n===3){shadowZones.push({x:50,y:95,w:995,h:435,warn:2,life:4.4});toast('Almost a whole screen of shadow laser. RUN TO THE RIGHT EDGE!')}
 if(n===4){summonRoster.forEach((spec,i)=>summoned.push({...spec,x:280+(i%4)*220,y:160+Math.floor(i/4)*260,hp:spec.kind==='cat'?9999:10,life:20,attack:1+i*.2}));toast('Joey summons his nightmare army. Dragon Claw is ALWAYS on his side.')}
 if(n===5){mindControl=2;shadowClones.push({x:400,y:200,life:9},{x:800,y:420,life:9});shadowZones.push({x:70,y:200,w:1050,h:145,warn:1.6,life:4});toast('One last opening. Could you almost make it?')}
}
function updateJoey(dt){
 joeyClock+=dt;portalCooldown=Math.max(0,portalCooldown-dt);joeyShot-=dt;
 const phase=Math.min(5,Math.floor(joeyClock/8));if(phase!==joeyAttack)setJoeyAttack(phase);
 if((phase===0||phase===2||phase===5)&&joeyShot<=0){const a=Math.atan2(player.y-boss.y,player.x-boss.x);shadowMissiles.push({x:boss.x-40,y:boss.y,vx:Math.cos(a)*210,vy:Math.sin(a)*210,warn:1.1,life:6});joeyShot=2.4}
 for(const c of shadowClones){const a=Math.atan2(player.y-c.y,player.x-c.x);c.x+=Math.cos(a)*115*dt;c.y+=Math.sin(a)*115*dt;c.life-=dt;if(distance(c,player)<35)hurt()}
 shadowClones=shadowClones.filter(c=>c.life>0);
 for(const z of shadowZones){z.warn-=dt;z.life-=dt;if(z.warn<=0&&player.x>z.x&&player.x<z.x+z.w&&player.y>z.y&&player.y<z.y+z.h)hurt()}
 shadowZones=shadowZones.filter(z=>z.life>0);
 for(const m of shadowMissiles){m.warn-=dt;m.life-=dt;if(m.warn<=0){m.x+=m.vx*dt;m.y+=m.vy*dt;if(distance(m,player)<43)hurt()}}
 shadowMissiles=shadowMissiles.filter(m=>m.life>0);
 if(shadowPortals.length&&portalCooldown===0)for(let i=0;i<2;i++)if(distance(player,shadowPortals[i])<30){const to=shadowPortals[1-i];player.x=to.x;player.y=to.y;portalCooldown=2;burst(player.x,player.y,'#bb9cf1',20);break}
 for(const s of summoned){const a=Math.atan2(player.y-s.y,player.x-s.x);s.x+=Math.cos(a)*(s.kind==='cat'?40:65)*dt;s.y+=Math.sin(a)*(s.kind==='cat'?40:65)*dt;s.life-=dt;s.attack-=dt;if(distance(s,player)<(s.kind==='cat'?80:35))hurt();if(s.attack<=0){hazards.push({x:s.x,y:s.y,vx:Math.cos(a)*140,vy:Math.sin(a)*140,life:5});s.attack=3}}
 summoned=summoned.filter(s=>s.life>0&&s.hp>0);
 if(joeyClock>=48&&mode==='play')captureByJoey();
}
function updateCity(dt){
 cityClock-=dt;if(cityClock>0)return;cityClock=2.4;const type=cityAttack++%3;
 if(type===0)beams.push({x:boss.x,y:boss.y,angle:Math.atan2(player.y-boss.y,player.x-boss.x),life:1.7,max:1.7,friendly:false,hit:false});
 else if(type===1)for(const offset of [-.18,.18]){const a=Math.atan2(player.y-boss.y,player.x-boss.x)+offset;hazards.push({x:boss.x,y:boss.y,vx:Math.cos(a)*145,vy:Math.sin(a)*145,life:6,kind:'missile'})}
 else for(let i=-2;i<=2;i++){const a=Math.atan2(player.y-boss.y,player.x-boss.x)+i*.2;hazards.push({x:boss.x-45,y:boss.y,vx:Math.cos(a)*140,vy:Math.sin(a)*140,life:6})}
 $('battle-status').textContent='CITY TITAN · '+['A little laser fire.','A couple of missiles.','A short minigun burst.'][type]+' That’s the whole arsenal.';
}
const previousUpdate=update;
update=function(dt){
 const before=stage,active=mode==='play',clues=stage===22?items.filter(i=>!i.taken):[];
 const invert=active&&stage===21&&mindControl>0;
 const originalKeys=keys;if(invert){keys={...keys,a:originalKeys.d,d:originalKeys.a,w:originalKeys.s,s:originalKeys.w,arrowleft:originalKeys.arrowright,arrowright:originalKeys.arrowleft,arrowup:originalKeys.arrowdown,arrowdown:originalKeys.arrowup}}
 previousUpdate(dt);if(invert){const altered=keys;keys=originalKeys;if(altered.e===false)keys.e=false;mindControl=Math.max(0,mindControl-dt)}
 if(!active||mode!=='play'||stage!==before)return;
 if(stage===19&&enemies.every(e=>e.hp<=0)&&hallWave<3){hallWave++;enemies=Array.from({length:5+hallWave},(_,i)=>({x:450+(i%4)*185,y:150+Math.floor(i/4)*250,hp:3,seed:i}));toast('Hallway guard wave '+hallWave+' of 3!')}
 if(stage===21)updateJoey(dt);
 if(stage===22){const found=clues.find(i=>i.taken);if(found)toast(found.clue)}
 if(stage===24&&boss?.hp>0)updateCity(dt);
 if(stage>=15)updateHUD();
};
const previousTargets=targets;
targets=function(){return [...previousTargets(),...(stage===21?summoned.filter(s=>s.hp>0):[])]};
const previousOpenCast=openCast;
openCast=function(){previousOpenCast();$('cast-cards').innerHTML+='<article class="cast-card"><span class="cast-symbol" style="background:#8a9fb2;color:#213644">▣</span><h3>Bolt</h3><strong>The 280-coin deal</strong><p>A giant robot who really does reveal a secret hallway after one payment.</p></article>'+summonRoster.map(s=>'<article class="cast-card villain-card"><span class="cast-symbol" style="background:'+s.color+';color:'+s.eyes+'">'+(s.kind==='cat'?'🐈':'✧')+'</span><h3>'+s.name+'</h3><strong>JOEY’S SUMMON · PART SIX</strong><p>'+s.bio+'</p></article>').join('')};
$('cast').onclick=openCast;
function drawLaterBackdrop(){
 if(stage===24){
  ctx.fillStyle='#243e58';ctx.fillRect(0,80,1200,490);for(let i=0;i<10;i++){const x=i*130,h=130+(i%3)*65;round(x,390-h,105,h,3,'#36546c');for(let a=0;a<3;a++)for(let b=0;b<4;b++)round(x+12+a*29,410-h+b*28,12,12,2,'#c0dcb866')}
  round(0,390,1200,180,0,'#465b6b');ctx.strokeStyle='#c7cfbd';ctx.lineWidth=5;ctx.setLineDash([50,36]);ctx.beginPath();ctx.moveTo(0,480);ctx.lineTo(1200,480);ctx.stroke();ctx.setLineDash([]);return;
 }
 ctx.fillStyle=stage===21||stage===23?'#29243e':'#253644';ctx.fillRect(25,85,1150,475);
 for(let x=30;x<1180;x+=115){round(x,80,12,480,2,stage===21?'#514367':'#4c5a66');round(x,90,100,12,2,'#596574')}
 for(let y=150;y<550;y+=90){ctx.strokeStyle='#8b9ba41f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(25,y);ctx.lineTo(1175,y);ctx.stroke()}
 if(stage===16){ctx.strokeStyle='#a4b1c288';ctx.lineWidth=7;for(let x=50;x<1180;x+=75){ctx.beginPath();ctx.moveTo(x,90);ctx.lineTo(x,540);ctx.stroke()}}
 if(stage===17){ctx.fillStyle='#4a6369';ctx.fillRect(25,85,1150,475);for(let i=0;i<8;i++){round(120+i*145,100,70,65,8,'#738681');star(155+i*145,130,10,'#f4d88b')}}
 if(stage===18){bot(860,310,'Bolt',3.5);ctx.textAlign='center';ctx.font='bold 26px sans-serif';ctx.fillStyle='#ffe0a3';ctx.fillText('BOLT · 280 COINS',860,110);round(130,210,190,300,20,robotPaid?'#aee9c2':'#334150')}
 if(stage===22){for(let i=0;i<3;i++){round(270+i*295,130+(i%2)*270,90,90,10,'#314f65');round(282+i*295,143+(i%2)*270,66,45,5,'#a5e5c6');ctx.textAlign='center';ctx.font='bold 26px sans-serif';ctx.fillStyle='#224b47';ctx.fillText(['HEAD','GUN','500'][i],315+i*295,175+(i%2)*270)}}
}
function drawSummon(s){
 ctx.save();ctx.translate(s.x,s.y);
 if(s.kind==='cat'){
  ctx.scale(1.25,1.25);
  ellipse(0,36,100,23,'#10101c66');
  // A large fluffy cat: curved tail, triangular ears, muzzle, whiskers and four paws.
  ctx.strokeStyle='#aa7d57';ctx.lineWidth=22;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(54,16);ctx.bezierCurveTo(117,27,128,-57,86,-48);ctx.stroke();
  ellipse(0,2,66,46,'#b68b63');ellipse(-12,14,42,30,'#c49c75');
  round(-54,23,26,27,11,'#a67e58');round(24,23,26,27,11,'#a67e58');
  round(-30,25,25,29,10,'#d1ab82');round(1,25,25,29,10,'#d1ab82');
  ctx.fillStyle='#b68b63';
  for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*37,-29);ctx.lineTo(side*34,-88);ctx.lineTo(side*8,-57);ctx.closePath();ctx.fill()}
  ellipse(0,-39,44,36,'#c49b72');
  ctx.fillStyle='#dbb0a0';
  for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*30,-72);ctx.lineTo(side*26,-48);ctx.lineTo(side*13,-54);ctx.closePath();ctx.fill()}
  ellipse(-17,-46,10,8,'#ffbf4b');ellipse(17,-46,10,8,'#ffbf4b');
  ellipse(-17,-46,2,7,'#382719');ellipse(17,-46,2,7,'#382719');
  ellipse(-10,-26,14,10,'#e2c19a');ellipse(10,-26,14,10,'#e2c19a');
  ctx.fillStyle='#8c6056';ctx.beginPath();ctx.moveTo(-6,-32);ctx.lineTo(6,-32);ctx.lineTo(0,-26);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#76563e';ctx.lineWidth=1.7;
  for(const side of [-1,1])for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(side*15,-27+i*5);ctx.lineTo(side*62,-34+i*11);ctx.stroke()}
  ctx.strokeStyle='#d8b48d';ctx.lineWidth=3;
  for(let i=0;i<7;i++){const x=-50+i*16;ctx.beginPath();ctx.moveTo(x,-3);ctx.lineTo(x-5,5);ctx.stroke()}
 }else if(s.kind==='wolf'){
  ctx.fillStyle='#1a1728';ctx.beginPath();ctx.moveTo(0,-67);ctx.lineTo(-42,40);ctx.lineTo(40,40);ctx.closePath();ctx.fill();ellipse(0,-15,24,28,'#b5bac3');ellipse(-10,-20,5,4,'#ff777e');ellipse(10,-20,5,4,'#ff777e');ellipse(0,-5,9,7,'#dfe0e2');ctx.strokeStyle='#b6bdca';ctx.lineWidth=4;ctx.beginPath();ctx.arc(-40,-8,27,Math.PI,Math.PI*1.8);ctx.stroke();
 }else if(s.kind==='block'){
  round(-23,-37,46,42,0,s.color);round(-23,5,46,44,0,s.color);round(-34,6,10,30,0,s.color);round(24,6,10,30,0,s.color);round(-13,-21,8,6,0,s.eyes);round(5,-21,8,6,0,s.eyes);
 }else{
  const c=s.kind==='beast'?'#58c2db':'#70518b';round(-32,-36,64,59,18,c);round(-23,20,46,32,8,c);ctx.fillStyle=s.kind==='beast'?'#e689c5':'#a58bc7';for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*28,-20);ctx.lineTo(side*43,-60);ctx.lineTo(side*9,-35);ctx.fill()}ellipse(-13,-12,7,5,s.eyes);ellipse(13,-12,7,5,s.eyes);round(-13,3,26,6,2,'#1d2335');
 }
 ctx.restore();ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillStyle=s.kind==='cat'?'#ffdb92':'#e9d3f3';ctx.fillText(s.name,s.x,s.y+(s.kind==='cat'?80:70));
 if(s.kind==='cat'){ctx.font='10px sans-serif';ctx.fillText('ALWAYS ON JOEY’S SIDE',s.x,s.y+95)}
}
const previousRender=render;
render=function(){
 previousRender();
 if(stage===17){for(const item of items)if(!item.taken){ctx.textAlign='center';ctx.font='13px sans-serif';ctx.fillStyle='#fff0b5';ctx.fillText('35 COINS',item.x,item.y+38)}}
 if(stage===15){bot(900,260,'Grok',2.7,true);ctx.strokeStyle='#bdabdd';ctx.lineWidth=5;for(let x=250;x<830;x+=70){ctx.beginPath();ctx.moveTo(x,170);ctx.lineTo(x,470);ctx.stroke()}bot(400,350,'ChatGPT');bot(550,350,'Gemini');bot(700,350,'Claude')}
 if(stage===20)drawSummon({...summonRoster[2],x:650,y:360});
 if(stage===21){
  for(const z of shadowZones){ctx.save();ctx.fillStyle=z.warn>0?'#b99aea33':'#bb8eeedb';ctx.strokeStyle='#ecd4ff';ctx.lineWidth=3;if(z.warn>0)ctx.setLineDash([15,10]);ctx.fillRect(z.x,z.y,z.w,z.h);ctx.strokeRect(z.x,z.y,z.w,z.h);ctx.restore()}
  for(const p of shadowPortals){ctx.save();ctx.strokeStyle='#c69af6';ctx.lineWidth=8;ctx.shadowColor='#d9b5ff';ctx.shadowBlur=20;ctx.beginPath();ctx.ellipse(p.x,p.y,26,44,0,0,Math.PI*2);ctx.stroke();ctx.restore()}
  for(const c of shadowClones){ctx.save();ctx.globalAlpha=.65;ctx.filter='brightness(0.15)';bot(c.x,c.y,heroName(),.9);ctx.restore()}
  for(const m of shadowMissiles){ctx.save();ctx.translate(m.x,m.y);ctx.rotate(Math.atan2(m.vy,m.vx));if(m.warn>0)ctx.globalAlpha=.5;round(-35,-15,70,30,13,'#a585c4');star(-40,0,22,'#e9b8ff');ctx.restore()}
  for(const s of summoned)if(s.hp>0)drawSummon(s);
  if(mindControl>0){ctx.textAlign='center';ctx.fillStyle='#ffe2fb';ctx.font='bold 20px sans-serif';ctx.fillText('MIND CONTROL · REVERSED MOVEMENT',600,140)}
 }
 if(stage===23&&boss){
  if(!knockout){ctx.strokeStyle='#ffdf9a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(boss.x,boss.y-38,27+Math.sin(time*4)*3,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#ffe7b6';ctx.font='14px sans-serif';ctx.textAlign='center';ctx.fillText('HEAD · PUNCHING GUN + SPACE',boss.x,boss.y+105)}
  else{for(let i=0;i<5;i++){let a=time*2+i*Math.PI*2/5;star(boss.x+Math.cos(a)*55,boss.y-65+Math.sin(a)*15,8,'#ffe0a0')}}
 }
 if(stage===24){for(const h of hazards)if(h.kind==='missile'){ctx.save();ctx.translate(h.x,h.y);ctx.rotate(Math.atan2(h.vy,h.vx));round(-19,-8,38,16,7,'#e4b5a7');star(-24,0,11,'#ffdc94');ctx.restore()}bot(boss?.x??960,boss?.y??290,'CITY TITAN',3.4,true);ctx.fillStyle='#e5e8ee';ctx.font='bold 15px sans-serif';ctx.textAlign='center';ctx.fillText('HUGE ROBOT. SMALL HEALTH BAR.',960,125)}
};
