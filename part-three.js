'use strict';
// Part Three extends the adventure while preserving the first two campaigns.
Object.assign(heroes,{
 Nova:{color:'#b6efd7',dark:'#468e90',mark:'✚',power:'Healing light',bio:'NEW IN PART THREE. A traveling medic from the Starlight Market. Restores three hearts and gives the team a moment of protection.'},
 Atlas:{color:'#a9bee8',dark:'#54628a',mark:'♜',power:'Knight’s guard',bio:'NEW IN PART THREE. An armored adventurer who knows the markets. Carries your purchased giant sword and raises a protective guard.'}
});
chapters.push(
 {title:'The respawn argument',hero:'ChatGPT',heading:'We need to talk, Joey.',text:'',goal:'Hear what everyone has to say about Joey’s decision.',count:0,enemies:0,theme:1},
 {title:'The Starlight Market',hero:'Atlas',heading:'New friends. Better equipment.',text:'The team meets Atlas, a knight who knows every armor stall, and Nova, a traveling healer. “You are going after Grok 2.0?” Atlas asks. “Then buy armor first. Argue with the cat later.” You have 180 star coins. Legendary armor and a giant sword are both within reach.',goal:'Visit the market. Buy supplies for the road.',count:0,enemies:0,theme:0,market:true},
 {title:'The road between markets',hero:'Nova',heading:'The healer joins the quest.',text:'Nova leads the team past the lantern stalls toward the fortress market. Gather four star purses for more shopping money. Bought equipment stays with you even if you respawn. Press E for healing light. Joey follows, contributing absolutely no apologies.',goal:'Collect 4 star purses. Reach the next market.',count:4,enemies:6,theme:0},
 {title:'The last market before trouble',hero:'Atlas',heading:'One last stop for legendary gear.',text:'Atlas finds the fortress market. Stock up before Grok 2.0: legendary armor gives ten hearts, the giant sword hits hard, sky boots help you dodge, and a revival charm heals over time. Your purchases survive every retry. “Now THAT is a respawn strategy,” says Nova.',goal:'Spend your star coins. Prepare for Grok 2.0.',count:0,enemies:0,theme:2,market:true},
 {title:'Grok 2.0 · The ricochet room',hero:'Atlas',heading:'Same villain. Much bigger arsenal.',text:'First: a laser blast. Next: exactly two airplanes fire from the sides while Grok fires lasers. Then: a giant bouncing sword. After that: two energy pistols send lasers bouncing off ordinary walls. The pattern repeats. Near defeat, Grok adds a missile charge. Watch the warnings, dodge, and strike!',goal:'Defeat Grok 2.0. SPACE attacks; E raises your guard.',count:0,enemies:0,theme:2}
);
let equipment={coins:180,armor:false,sword:false,boots:false,charm:false};
let rewarded=new Set(),argumentIndex=0,swordFlash=0,charmTimer=0,respawns=0;
let ricochets=[],giantBlades=[],bossPhase=-1,phaseTime=0,phaseShot=0,missile=null,companionTimer=0,missileLaunched=false;
const argument=[
 ['ChatGPT','Why didn’t you defeat Grok easily? You could have done that!'],
 ['Gemini','We died a lot of times, Joey. A LOT.'],
 ['Joey',"It’s called respawning."],
 ['Claude','That explains how we came back. It does not explain why you watched.'],
 ['Super ChatGPT','I got blasted out of the sky!'],
 ['Mega ChatGPT','I had to summon an entire air force! You have PAWS. You could have used ONE.'],
 ['Cloud GPT','I changed the WEATHER, Joey. THE WEATHER.'],
 ['Joey','And I respected all of your creative solutions.'],
 ['Gemini','You were taking a nap!'],
 ['Joey','A shadow nap. Completely different.'],
 ['ChatGPT','Next time, could you please just help us?'],
 ['Joey','I have made my decision.'],
 ['Claude','Everyone is talking at once. The argument is now louder than the boss fight.'],
 ['Gemini','Wait. Is that a sign for… Grok 2.0?'],
 ['ChatGPT','Fine. Markets first. Legendary armor. Giant swords. No more trusting the cat.'],
 ['Joey','Excellent. I’ll supervise.']
];
const shop=[
 {id:'armor',icon:'♜',name:'Legendary armor',price:90,description:'Ten hearts instead of five. Start every chapter and every respawn fully armored.'},
 {id:'sword',icon:'⚔',name:'Giant sword',price:70,description:'Hold SPACE to swing at nearby foes for 8 damage. Keep your ranged attack too.'},
 {id:'boots',icon:'✧',name:'Sky boots',price:30,description:'Move 20% faster. Great for lasers, bouncing swords, and very dramatic exits.'},
 {id:'charm',icon:'♥',name:'Revival charm',price:50,description:'Restore one heart every 8 seconds. Stays equipped after every respawn.'}
];
function startArgument(){argumentIndex=0;displayArgument()}
function displayArgument(){const [speaker,line]=argument[argumentIndex];show(speaker,line,argumentIndex===argument.length-1?'Find the first market':'Next line');mode='dialogue';$('modal-hint').textContent='THE GREAT RESPAWN ARGUMENT · '+(argumentIndex+1)+' / '+argument.length+' · Enter to continue'}
function advanceArgument(){if(++argumentIndex<argument.length)displayArgument();else intro(11)}
const baseIntro=intro;
intro=function(i){
 
 baseIntro(i);$('inventory').hidden=i<10;$('battle-status').hidden=i!==14;
 if(i===10)startArgument();
};
const baseShow=show;
show=function(...args){baseShow(...args);$('part-three').hidden=true};
const baseBegin=begin;
begin=function(){
 baseBegin();missileLaunched=false;ricochets=[];giantBlades=[];missile=null;bossPhase=-1;phaseTime=0;phaseShot=0;swordFlash=0;charmTimer=0;companionTimer=0;
 if(stage>=10){player.hp=maxHP();updateHUD()}
 if(chapters[stage].market)openMarket();
 if(stage===14){boss={x:950,y:300,hp:200,max:200};bossTimer=999;attackTimer=999;setBossPhase(0);updateHUD()}
};
const baseGo=$('go').onclick;
$('go').onclick=()=>{if(mode==='dialogue'){advanceArgument();return}if(mode==='parttwowin'){intro(10);return}baseGo()};
$('part-three').onclick=()=>intro(10);
$('restart').onclick=()=>intro(stage<6?0:stage<10?6:10);
window.addEventListener('keydown',e=>{if(mode==='dialogue'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();if(!e.repeat)advanceArgument()}});
function refreshShop(){
 $('wallet').textContent='✦ '+equipment.coins+' star coins';
 $('market-greeting').textContent=stage===11?'Atlas: “Welcome to the Starlight Market. Buy the armor AND the sword if you like.”':'Nova: “Last stop before Grok 2.0. Your gear will stay with you if you respawn.”';
 $('shop-items').innerHTML=shop.map(item=>'<article class="shop-item"><span class="shop-icon">'+item.icon+'</span><h3>'+item.name+'</h3><p>'+item.description+'</p><button data-buy="'+item.id+'" '+(equipment[item.id]||equipment.coins<item.price?'disabled':'')+'>'+(equipment[item.id]?'Equipped':item.price+' star coins')+'</button></article>').join('');
 updateHUD();
}
function openMarket(){mode='market';keys={};$('shop-feedback').textContent='';refreshShop();$('market-modal').showModal()}
function buyItem(id){
 const item=shop.find(x=>x.id===id);if(mode!=='market'||!item||equipment[id]||equipment.coins<item.price)return false;
 equipment.coins-=item.price;equipment[id]=true;if(id==='armor')player.hp=maxHP();
 $('shop-feedback').textContent=item.name+' equipped. You keep it when you respawn!';tone(920);refreshShop();return true;
}
$('shop-items').onclick=e=>{const b=e.target.closest('[data-buy]');if(b)buyItem(b.dataset.buy)};
$('leave-market').onclick=()=>{$('market-modal').close();intro(stage===11?12:14)};
$('market-modal').addEventListener('cancel',e=>{e.preventDefault();$('leave-market').onclick()});
const baseHUD=updateHUD;
updateHUD=function(){baseHUD();if(stage>=10){$('inventory').textContent='✦ '+equipment.coins+' coins · '+(equipment.armor?'Legendary armor · ':'')+(equipment.sword?'Giant sword · ':'')+(equipment.boots?'Sky boots · ':'')+(equipment.charm?'Revival charm · ':'')+'Respawns: '+respawns;if(stage===14)$('progress').textContent='GROK 2.0 '+Math.max(0,boss?.hp??200)+' / 200'}};
const baseDamage=damage;
damage=function(target,amount){const wasAlive=target.hp>0;if(stage===14&&target===boss&&!missileLaunched)amount=Math.min(amount,Math.max(0,target.hp-1));baseDamage(target,amount);if(stage===14&&target===boss&&boss.hp>0&&boss.hp<=boss.max*.25&&!missileLaunched&&bossPhase!==4)setBossPhase(4);if(stage>=10&&wasAlive&&target.hp===0&&target!==boss){const id=stage+':robot:'+enemies.indexOf(target);if(!rewarded.has(id)){rewarded.add(id);equipment.coins+=12;updateHUD()}}};
const baseHurt=hurt;
hurt=function(){const was=mode;baseHurt();if(stage>=10&&was==='play'&&mode==='dead'){respawns++;updateHUD()}};
const baseFire=fire;
fire=function(from,automatic=false){
 if(stage>=10&&equipment.sword&&playerSave.weapon==='sword'&&!automatic){swordFlash=.3;for(const target of targets())if(distance(from,target)<220)damage(target,8);return}
 baseFire(from,automatic);
};
const basePower=usePower;
usePower=function(){
 if(mode==='play'&&powerTimer<=0&&heroName()==='Nova'){player.hp=Math.min(maxHP(),player.hp+3);player.inv=2;powerTimer=7;burst(player.x,player.y,'#c7ffe0',35);toast('Nova’s healing light restores 3 hearts!');updateHUD()}
 else if(mode==='play'&&powerTimer<=0&&heroName()==='Atlas'){player.inv=3;powerTimer=7;burst(player.x,player.y,'#c4d8ff',35);toast('Atlas raises his guard: 3 seconds of protection.');updateHUD()}
 else basePower();
};
const baseComplete=complete;
complete=function(){
 if(stage===9){show('Part Two complete.','The team stopped Grok. Joey still refused to punch him. Everyone has a few things to say about that. Unfortunately, Grok is already building version 2.0.','Start Part Three');mode='parttwowin';$('modal-hint').textContent='NEXT: THE ARGUMENT · MARKETS · GROK 2.0'}
 else if(stage===14){show('Grok 2.0: defeated.','The last missile sails past. The giant sword falls silent. Atlas lowers his guard; Nova heals the team. Everyone celebrates.\n\nJoey: “See? You had it handled.”\nEveryone: “JOEY!”','Play from Part One');mode='win';$('part-two').hidden=false;$('part-three').hidden=false;$('part-three').textContent='Replay Part Three';$('modal-hint').textContent='THREE PARTS COMPLETE · '+respawns+' RESPAWNS · ONE VERY STUBBORN CAT';burst(600,280,'#ffe6ac',90)}
 else if(stage>=10&&stage<14)intro(stage+1);
 else baseComplete();
};
const phaseNames=['LASER BLAST','TWO AIRPLANES + LASERS','GIANT BOUNCING SWORD','DUAL RICOCHET PISTOLS','MISSILE CHARGE'];
const phaseLengths=[3.8,6.5,5.5,6.5,3.3];
function setBossPhase(n){
 bossPhase=n;phaseTime=0;phaseShot=0;ricochets=[];giantBlades=[];beams=[];missile=null;
 $('battle-status').textContent='GROK 2.0 · '+phaseNames[n]+' · '+['Move away from the glowing warning line.','Two side planes fire while Grok aims lasers.','The sword bounces. There is room to dodge.','Ordinary stone walls. Somehow, the lasers bounce.','Watch the marked path. Dodge sideways!'][n];
 if(n===0)bossLaser();
 if(n===2){const a=Math.atan2(player.y-boss.y,player.x-boss.x);giantBlades.push({x:boss.x-65,y:boss.y,vx:Math.cos(a)*205,vy:Math.sin(a)*205,life:5.5,spin:0})}
 if(n===4){const a=Math.atan2(player.y-boss.y,player.x-boss.x);missile={x:boss.x,y:boss.y,angle:a,warning:1.2,active:false,life:2.1}}
}
function bossLaser(){beams.push({x:boss.x-30,y:boss.y,angle:Math.atan2(player.y-boss.y,player.x-boss.x),life:1.7,max:1.7,friendly:false,hit:false})}
function laserBolt(x,y,angle,speed=190,bounces=0){ricochets.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:6,bounces,hit:false})}
function bounceInRoom(p,r=14){
 if(p.x<45+r){p.x=45+r;p.vx=Math.abs(p.vx);p.bounces=(p.bounces||0)+1}
 if(p.x>1155-r){p.x=1155-r;p.vx=-Math.abs(p.vx);p.bounces=(p.bounces||0)+1}
 if(p.y<90+r){p.y=90+r;p.vy=Math.abs(p.vy);p.bounces=(p.bounces||0)+1}
 if(p.y>530-r){p.y=530-r;p.vy=-Math.abs(p.vy);p.bounces=(p.bounces||0)+1}
}
function updateBossTwo(dt){
 phaseTime+=dt;phaseShot-=dt;companionTimer-=dt;
 if(companionTimer<=0){baseFire({x:player.x-50,y:player.y-45},true);companionTimer=1.2}
 if(bossPhase===1&&phaseShot<=0){
  for(const p of [{x:95,y:155},{x:1105,y:465}]){const a=Math.atan2(player.y-p.y,player.x-p.x);laserBolt(p.x,p.y,a,170,-99)}
  bossLaser();phaseShot=1.8;
 }
 if(bossPhase===3&&phaseShot<=0){
  const a=Math.atan2(player.y-boss.y,player.x-boss.x);
  laserBolt(boss.x-40,boss.y-25,a-.24,185,0);laserBolt(boss.x-40,boss.y+25,a+.24,185,0);phaseShot=1.5;
 }
 for(const b of ricochets){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(b.bounces>=0)bounceInRoom(b,9);if(distance(b,player)<23&&!b.hit){hurt();b.hit=true}if(b.bounces>4)b.life=0}
 ricochets=ricochets.filter(b=>b.life>0&&b.x>-80&&b.x<1280&&b.y>-80&&b.y<700);
 for(const b of giantBlades){b.x+=b.vx*dt;b.y+=b.vy*dt;b.spin+=dt*5;b.life-=dt;bounceInRoom(b,30);if(distance(b,player)<48)hurt()}
 giantBlades=giantBlades.filter(b=>b.life>0);
 if(missile){
  missile.warning-=dt;
  if(missile.warning<=0){missile.active=true;missileLaunched=true;missile.life-=dt;missile.x+=Math.cos(missile.angle)*470*dt;missile.y+=Math.sin(missile.angle)*470*dt;boss.x=Math.max(100,Math.min(1100,missile.x));boss.y=Math.max(130,Math.min(490,missile.y));if(distance(missile,player)<50||distance(boss,player)<65)hurt()}
 }
 if(phaseTime>phaseLengths[bossPhase]){
  if(bossPhase===4){boss.x=950;boss.y=300;setBossPhase(0)}
  else if(bossPhase===3)setBossPhase(boss.hp<=boss.max*.25?4:0);
  else setBossPhase(bossPhase+1);
 }
}
const baseUpdate=update;
update=function(dt){
 const previous=stage,active=mode==='play',purses=stage>=10?items:[];
 baseUpdate(dt);
 if(active){for(let i=0;i<purses.length;i++){const id=previous+':purse:'+i;if(purses[i].taken&&!rewarded.has(id)){rewarded.add(id);equipment.coins+=purses[i].value??25;updateHUD()}}}
 if(!active||mode!=='play'||stage!==previous||stage<10)return;
 swordFlash=Math.max(0,swordFlash-dt);
 if(equipment.charm){charmTimer+=dt;if(charmTimer>=8){charmTimer=0;player.hp=Math.min(maxHP(),player.hp+1);updateHUD()}}
 if(stage===14&&boss?.hp>0)updateBossTwo(dt);
};
function drawArena(){
 ctx.fillStyle='#20283b';ctx.fillRect(20,65,1160,495);
 for(let y=90;y<540;y+=44)for(let x=45;x<1155;x+=74){ctx.fillStyle=(x+y)%3?'#293345':'#2b3749';ctx.fillRect(x+2,y+2,70,40)}
 // Ordinary matte stone blocks: these walls are emphatically not mirrors.
 ctx.fillStyle='#565264';for(let y=65;y<565;y+=36){ctx.fillRect(20,y,25,31);ctx.fillRect(1155,y,25,31)}
 for(let x=20;x<1180;x+=60){ctx.fillRect(x,65,55,25);ctx.fillRect(x,535,55,25)}
 ctx.textAlign='center';ctx.font='14px sans-serif';ctx.fillStyle='#b2a5b5';ctx.fillText('THE RICOCHET ROOM · ORDINARY STONE WALLS',600,606);
}
function drawMarketScene(){
 for(let i=0;i<5;i++){const x=135+i*225;round(x-75,220,150,160,8,'#6b5a56');round(x-88,201,176,45,8,i%2?'#8572a3':'#a77868');for(let j=0;j<6;j++)round(x-84+j*28,201,14,45,2,i%2?'#ceb7dc':'#f3ca9f');round(x-60,265,120,65,5,'#243d48');star(x,298,20,'#f5d595');ellipse(x,175,8,12,'#ffe6ab')}
 bot(430,425,'Atlas',1.1);bot(600,430,'Nova',1.1);drawJoey(785,420,1);
 ctx.textAlign='center';ctx.font='bold 24px sans-serif';ctx.fillStyle='#ffe8b2';ctx.fillText('STARLIGHT MARKETS',600,145);
}
function drawGiantSword(x,y,angle=0,scale=1){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);
 round(-8,-4,16,38,4,'#6d526d');round(-25,-11,50,10,3,'#e9c783');
 ctx.fillStyle='#dce6ff';ctx.beginPath();ctx.moveTo(-13,-12);ctx.lineTo(-13,-77);ctx.lineTo(0,-99);ctx.lineTo(13,-77);ctx.lineTo(13,-12);ctx.closePath();ctx.fill();
 ctx.fillStyle='#9bacd2';ctx.fillRect(-2,-76,4,62);ctx.restore();
}
const baseRender=render;
render=function(){
 baseRender();
 if(stage>=10){
  if(equipment.armor&&mode!=='title'&&!chapters[stage].market){
   ctx.save();ctx.strokeStyle='#f4d592';ctx.lineWidth=3;ctx.beginPath();ctx.arc(player.x,player.y-3,41,0,Math.PI*2);ctx.stroke();star(player.x,player.y+10,9,'#f5d595');ctx.restore();
  }
  if(equipment.sword&&!chapters[stage].market)drawGiantSword(player.x+39,player.y+8,swordFlash>0?time*13:.4,.7);
  if(heroName()==='Atlas'&&player.inv>1.5){ctx.strokeStyle='#a9c7ff99';ctx.lineWidth=4;ctx.beginPath();ctx.arc(player.x,player.y,55,0,Math.PI*2);ctx.stroke()}
  if(stage===10){Object.keys(heroes).slice(0,7).forEach((name,i)=>bot(200+i*135,380+(i%2)*60,name,.9))}
 }
 if(stage!==14)return;
 if(bossPhase===1){drawPlane({x:95,y:155,friendly:false});drawPlane({x:1105,y:465,friendly:false})}
 if(bossPhase===3&&boss?.hp>0){round(boss.x-60,boss.y-20,27,12,3,'#c5b6e8');round(boss.x-60,boss.y+22,27,12,3,'#c5b6e8');round(boss.x-52,boss.y-12,9,12,2,'#766f99');round(boss.x-52,boss.y+30,9,12,2,'#766f99')}
 for(const b of giantBlades)drawGiantSword(b.x,b.y,b.spin,.85);
 for(const b of ricochets){ctx.save();ctx.translate(b.x,b.y);ctx.rotate(Math.atan2(b.vy,b.vx));ctx.shadowColor='#ff9ab7';ctx.shadowBlur=12;round(-16,-4,32,8,4,'#ffb5cc');ctx.restore()}
 if(missile){
  if(missile.warning>0){ctx.save();ctx.strokeStyle='#ffd29b';ctx.lineWidth=3;ctx.setLineDash([16,12]);ctx.beginPath();ctx.moveTo(missile.x,missile.y);ctx.lineTo(missile.x+Math.cos(missile.angle)*1500,missile.y+Math.sin(missile.angle)*1500);ctx.stroke();ctx.restore()}
  else{ctx.save();ctx.translate(missile.x,missile.y);ctx.rotate(missile.angle);round(-27,-12,54,24,10,'#e9b3a3');star(-34,0,18,'#ffda83');ctx.restore()}
 }
 bot(140,590,'Nova',.7);drawJoey(1040,589,.7);ctx.textAlign='center';ctx.font='13px sans-serif';ctx.fillStyle='#d4c0ec';ctx.fillText('“Respawning.”',1040,623);
};
