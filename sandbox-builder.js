'use strict';
const SANDBOX_SAVE='cloud-quest-arcade-sandbox-builder-v1',sandboxNPCTypes=['robot','cat','knight','helper'],sandboxTools=['select','robot','cat','knight','helper','wall','armory','spawn','exit','erase'];
const sandboxEscape=text=>String(text).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const sandboxClamp=(value,min,max,fallback=min)=>Number.isFinite(Number(value))?Math.max(min,Math.min(max,Number(value))):fallback;
function cleanSandboxEntity(entity){
 if(!entity||!['robot','cat','knight','helper','wall','armory','exit'].includes(entity.kind))return null;
 return {kind:entity.kind,x:sandboxClamp(entity.x,65,1135,650),y:sandboxClamp(entity.y,190,520,330),power:Math.round(sandboxClamp(entity.power,1,1000,1)),health:Math.round(sandboxClamp(entity.health,1,1000000,100))};
}
function cleanSandboxLevel(level){
 if(!level||typeof level.name!=='string'||!Array.isArray(level.entities))return null;
 return {id:typeof level.id==='string'&&/^l\d+$/.test(level.id)?level.id:'',name:level.name.slice(0,50)||'My level',spawn:{x:sandboxClamp(level.spawn?.x,65,1135,140),y:sandboxClamp(level.spawn?.y,190,520,335)},entities:level.entities.slice(0,2400).map(cleanSandboxEntity).filter(Boolean)};
}
function cleanSandboxWeapon(weapon){
 if(!weapon||typeof weapon.name!=='string'||!weapon.name.trim())return null;
 return {id:typeof weapon.id==='string'&&/^w\d+$/.test(weapon.id)?weapon.id:'',name:weapon.name.trim().slice(0,40),type:['pulse','spread','beam','rocket'].includes(weapon.type)?weapon.type:'pulse',damage:Math.round(sandboxClamp(weapon.damage,1,1000000,10)),interval:sandboxClamp(weapon.interval,.05,3,.3),price:Math.round(sandboxClamp(weapon.price,0,1000000,0)),color:/^#[0-9a-f]{6}$/i.test(weapon.color)?weapon.color:'#9cddff'};
}
function loadSandboxStore(){
 try{const saved=JSON.parse(playerStorage.getItem(SANDBOX_SAVE)||'null');if(saved?.version===1)return {version:1,serial:sandboxClamp(saved.serial,1,1000000,1),levels:(Array.isArray(saved.levels)?saved.levels:[]).slice(0,12).map(cleanSandboxLevel).filter(Boolean),weapons:(Array.isArray(saved.weapons)?saved.weapons:[]).slice(0,40).map(cleanSandboxWeapon).filter(Boolean)}}catch{}
 return {version:1,serial:1,levels:[],weapons:[]};
}
let sandboxStore=loadSandboxStore(),sandboxSession={editing:false,testing:false,level:{id:'',name:'My first arena',spawn:{x:140,y:335},entities:[]},selected:-1,undo:[],weapon:'',credits:10000,purchased:[],bullets:[],cooldown:0,nearArmory:false},sandboxArmoryReturn=null,sandboxNPCSprites=new Map();
function saveSandboxStore(){try{playerStorage.setItem(SANDBOX_SAVE,JSON.stringify(sandboxStore));return true}catch{$('sandbox-feedback').textContent='The browser could not save this design. Your current scene is still open.';return false}}
function sandboxMessage(message){$('sandbox-feedback').textContent=message;return message}
function refreshSandboxControls(){
 $('sandbox-controls').hidden=!(isPractice()&&(sandboxSession.editing||sandboxSession.testing));$('sandbox-level-name').value=sandboxSession.level.name;
 $('sandbox-edit-tools').hidden=!sandboxSession.editing;$('sandbox-edit-again').hidden=!sandboxSession.testing;$('sandbox-test').hidden=!sandboxSession.editing;
 $('sandbox-saved-levels').innerHTML='<option value="">Choose a saved level</option>'+sandboxStore.levels.map(level=>'<option value="'+level.id+'">'+sandboxEscape(level.name)+'</option>').join('');
 $('sandbox-weapon').innerHTML='<option value="">Adventure loadout</option>'+sandboxStore.weapons.map(weapon=>'<option value="'+weapon.id+'">'+sandboxEscape(weapon.name)+'</option>').join('');$('sandbox-weapon').value=sandboxSession.weapon;
 $('sandbox-status').textContent=(sandboxSession.editing?'EDITING':'TESTING')+' · '+sandboxSession.level.entities.length+' placed objects · '+sandboxSession.credits.toLocaleString()+' sandbox credits';
 for(const id of ['practice-spawn','practice-spawn-200','practice-spawn-2000','practice-reset','practice-clear'])$(id).disabled=sandboxSession.editing;
}
function openSandboxBuilder(){
 if(!isPractice())enterPracticeRoom();clearPracticeRobots();sandboxSession.editing=true;sandboxSession.testing=false;sandboxSession.bullets=[];sandboxSession.nearArmory=false;$('sandbox-near-armory').hidden=true;mode='sandbox-edit';keys={};$('overlay').style.display='none';refreshSandboxControls();sandboxMessage('Choose a tool, then click the room. Save your level and press Test level.');return true;
}
function rememberSandboxEdit(){sandboxSession.undo.push(JSON.stringify(sandboxSession.level));if(sandboxSession.undo.length>20)sandboxSession.undo.shift()}
function newSandboxLevel(name='My new arena'){
 openSandboxBuilder();sandboxSession.level={id:'',name:String(name).trim().slice(0,50)||'My new arena',spawn:{x:140,y:335},entities:[]};sandboxSession.selected=-1;sandboxSession.undo=[];refreshSandboxControls();return true;
}
function placeSandboxObject(x,y,tool=$('sandbox-tool').value){
 if(!sandboxSession.editing||mode!=='sandbox-edit'||!sandboxTools.includes(tool)||!Number.isFinite(x)||!Number.isFinite(y)||x<55||x>1145||y<175||y>535)return false;
 const at={x:Math.max(65,Math.min(1135,Math.round(x/25)*25)),y:Math.max(190,Math.min(520,Math.round(y/25)*25))},entities=sandboxSession.level.entities,index=entities.findIndex(entity=>Math.abs(entity.x-at.x)<24&&Math.abs(entity.y-at.y)<24);
 if(tool==='select'){sandboxSession.selected=index;if(index>=0){$('practice-npc-power').value=entities[index].power;$('practice-robot-health').value=entities[index].health;sandboxMessage('Selected '+entities[index].kind+'. Change NPC power and press Apply power.')}return true}
 if(entities.length>=2400&&tool!=='erase'&&tool!=='spawn'){sandboxMessage('This design is full. Erase an object before placing another.');return false}
 rememberSandboxEdit();
 if(tool==='erase'){if(index>=0)entities.splice(index,1)}
 else if(tool==='spawn')sandboxSession.level.spawn=at;
 else if(index<0)entities.push({kind:tool,...at,power:Math.round(sandboxClamp($('practice-npc-power').value,1,1000,1)),health:Math.round(sandboxClamp($('practice-robot-health').value,1,1000000,100))});
 sandboxSession.selected=-1;refreshSandboxControls();return true;
}
function undoSandboxEdit(){if(!sandboxSession.editing||!sandboxSession.undo.length)return false;sandboxSession.level=JSON.parse(sandboxSession.undo.pop());sandboxSession.selected=-1;refreshSandboxControls();return true}
function saveSandboxLevel(){
 const level=cleanSandboxLevel(sandboxSession.level);if(!level||!level.name.trim())return false;
 const previous=clonePlayItems(sandboxStore.levels),index=sandboxStore.levels.findIndex(item=>item.id===level.id);
 if(index<0){if(sandboxStore.levels.length>=12){sandboxMessage('You have 12 saved levels. Load an existing level to update it.');return false}level.id='l'+sandboxStore.serial++;sandboxStore.levels.push(level)}else sandboxStore.levels[index]=level;
 if(!saveSandboxStore()){sandboxStore.levels=previous;return false}sandboxSession.level=clonePlayItems(level);refreshSandboxControls();sandboxMessage('Saved “'+level.name+'” in this browser.');return true;
}
function loadSandboxLevel(id){const level=sandboxStore.levels.find(item=>item.id===id);if(!level)return false;openSandboxBuilder();sandboxSession.level=clonePlayItems(level);sandboxSession.selected=-1;sandboxSession.undo=[];refreshSandboxControls();sandboxMessage('Loaded “'+level.name+'”.');return true}
const sandboxSpawnBase=spawnPracticeRobots;
spawnPracticeRobots=function(count,health,power=Number($('practice-npc-power').value)||1,kind=$('practice-npc-kind').value||'robot'){
 const before=new Set(enemies),hp=Math.round(sandboxClamp(health??$('practice-robot-health').value,1,1000000,100)),level=Math.round(sandboxClamp(power,1,1000,1));
 const amount=sandboxSpawnBase(count,hp);if(amount===false)return false;
 for(const enemy of enemies)if(!before.has(enemy)){enemy.npcKind=sandboxNPCTypes.includes(kind)?kind:'robot';enemy.npcPower=level;enemy.baseHealth=hp;enemy.max=hp*level;enemy.hp=enemy.max;enemy.npcCooldown=1;enemy.practiceFriendly=enemy.npcKind==='helper'}
 refreshPracticeStats();return amount;
};
function setSandboxNPCPower(power){
 const level=Math.round(sandboxClamp(power,1,1000,1));$('practice-npc-power').value=level;
 if(sandboxSession.editing){const chosen=sandboxSession.level.entities[sandboxSession.selected],list=chosen&&sandboxNPCTypes.includes(chosen.kind)?[chosen]:sandboxSession.level.entities.filter(entity=>sandboxNPCTypes.includes(entity.kind));rememberSandboxEdit();for(const entity of list)entity.power=level;sandboxMessage('Power '+level+' applied to '+list.length+' NPCs.');return list.length}
 if(!isPractice())return false;
 for(const enemy of enemies){const fraction=enemy.max>0?enemy.hp/enemy.max:1;enemy.npcPower=level;enemy.baseHealth||=enemy.max||100;enemy.max=enemy.baseHealth*level;enemy.hp=Math.max(0,enemy.max*fraction)}
 sandboxMessage('All training NPCs are power '+level+'. Health, movement and attack strength scale with power.');refreshPracticeStats();return enemies.length;
}
const sandboxTargets=targets;
targets=function(){const list=sandboxTargets();return isPractice()?list.filter(target=>!target.practiceFriendly):list};
function testSandboxLevel(){
 if(!isPractice())return false;sandboxSession.editing=false;sandboxSession.testing=true;sandboxSession.bullets=[];sandboxSession.cooldown=0;sandboxSession.credits=10000;sandboxSession.purchased=[];begin();
 player.x=sandboxSession.level.spawn.x;player.y=sandboxSession.level.spawn.y;
 for(const entity of sandboxSession.level.entities)if(sandboxNPCTypes.includes(entity.kind)&&enemies.length<PRACTICE_ROBOT_LIMIT)enemies.push({x:entity.x,y:entity.y,hp:entity.health*entity.power,max:entity.health*entity.power,baseHealth:entity.health,seed:enemies.length*2.3,practiceId:++practiceSerial,practiceCredited:false,npcKind:entity.kind,npcPower:entity.power,npcCooldown:1,practiceFriendly:entity.kind==='helper'});
 refreshPracticeStats(true);refreshSandboxControls();sandboxMessage('Testing your level. E opens a nearby armory. Defeat hostile NPCs and reach your exit.');return true;
}
function editSandboxLevel(){if(!isPractice())return false;sandboxSession.editing=true;sandboxSession.testing=false;sandboxSession.bullets=[];sandboxSession.nearArmory=false;$('sandbox-near-armory').hidden=true;mode='sandbox-edit';keys={};$('overlay').style.display='none';refreshSandboxControls();return true}
function closeSandboxBuilder(){sandboxSession.editing=false;sandboxSession.testing=false;sandboxSession.bullets=[];begin();refreshSandboxControls()}
function addSandboxWeapon(config){
 const weapon=cleanSandboxWeapon(config);if(!weapon||sandboxStore.weapons.length>=40){sandboxMessage('Choose a weapon name. Your armory can hold up to 40 custom weapons.');return false}
 weapon.id='w'+sandboxStore.serial++;sandboxStore.weapons.push(weapon);if(!saveSandboxStore()){sandboxStore.weapons.pop();return false}sandboxSession.weapon=weapon.id;refreshSandboxControls();sandboxMessage('Created “'+weapon.name+'”. Select it in Sandbox weapon and hold Space to test.');return weapon.id;
}
function createSandboxWeaponFromForm(){return addSandboxWeapon({name:$('sandbox-weapon-name').value,type:$('sandbox-weapon-type').value,damage:$('sandbox-weapon-damage').value,interval:$('sandbox-weapon-interval').value,price:$('sandbox-weapon-price').value,color:$('sandbox-weapon-color').value})}
function refreshSandboxArmory(){
 $('sandbox-armory-balance').textContent=sandboxSession.credits.toLocaleString()+' sandbox credits';$('sandbox-armory-items').innerHTML=sandboxStore.weapons.length?sandboxStore.weapons.map(weapon=>{const owned=weapon.price===0||sandboxSession.purchased.includes(weapon.id);return '<article class="shop-item"><h3>'+sandboxEscape(weapon.name)+'</h3><p>'+weapon.type+' · '+weapon.damage.toLocaleString()+' damage · '+weapon.interval.toFixed(2)+'s between attacks</p><button data-sandbox-buy="'+weapon.id+'" '+(!owned&&sandboxSession.credits<weapon.price?'disabled':'')+'>'+(owned?'Equip':weapon.price.toLocaleString()+' credits')+'</button></article>'}).join(''):'<p>Create a weapon in the builder to stock this armory.</p>';
}
function openSandboxArmory(){if(!isPractice()||sandboxArmoryReturn!==null)return false;sandboxArmoryReturn=mode;mode='sandbox-armory';keys={};refreshSandboxArmory();$('sandbox-armory-dialog').showModal();return true}
function closeSandboxArmory(){const previous=sandboxArmoryReturn;sandboxArmoryReturn=null;$('sandbox-armory-dialog').close();if(previous!==null){mode=previous;keys={}}}
function buySandboxWeapon(id){
 if(mode!=='sandbox-armory')return false;const weapon=sandboxStore.weapons.find(item=>item.id===id);if(!weapon)return false;
 if(weapon.price>0&&!sandboxSession.purchased.includes(id)){if(sandboxSession.credits<weapon.price)return false;sandboxSession.credits-=weapon.price;sandboxSession.purchased.push(id)}
 sandboxSession.weapon=id;refreshSandboxArmory();refreshSandboxControls();return true;
}
function sandboxWalls(){return sandboxSession.testing?sandboxSession.level.entities.filter(entity=>entity.kind==='wall'):[]}
function sandboxLineHitsWall(from,to){
 for(const wall of sandboxWalls()){
  let near=0,far=1;for(const axis of ['x','y']){const delta=to[axis]-from[axis],low=wall[axis]-25,high=wall[axis]+25;if(Math.abs(delta)<.00001){if(from[axis]<low||from[axis]>high){near=2;break}}else{let a=(low-from[axis])/delta,b=(high-from[axis])/delta;if(a>b)[a,b]=[b,a];near=Math.max(near,a);far=Math.min(far,b)}}if(near<=far&&near<=1&&far>=0)return true;
 }return false;
}
function sandboxResolveWall(unit){for(const wall of sandboxWalls()){const dx=unit.x-wall.x,dy=unit.y-wall.y,margin=43;if(Math.abs(dx)<margin&&Math.abs(dy)<margin){if(Math.abs(dx)>Math.abs(dy))unit.x=wall.x+(dx<0?-margin:margin);else unit.y=wall.y+(dy<0?-margin:margin)}}unit.x=Math.max(55,Math.min(1145,unit.x));unit.y=Math.max(100,Math.min(530,unit.y))}
function fireSandboxWeapon(from,weapon){
 let target=null,closest=Infinity;for(const enemy of targets()){const gap=distance(from,enemy);if(gap<closest){target=enemy;closest=gap}}
 const angle=target?Math.atan2(target.y-from.y,target.x-from.x):0;
 if(weapon.type==='beam'){
  const end={x:from.x+Math.cos(angle)*1200,y:from.y+Math.sin(angle)*1200};sandboxSession.bullets.push({beam:true,x:from.x,y:from.y,end,color:weapon.color,life:.18});
  for(const enemy of targets()){const dx=enemy.x-from.x,dy=enemy.y-from.y;if(dx*Math.cos(angle)+dy*Math.sin(angle)>0&&Math.abs(-dx*Math.sin(angle)+dy*Math.cos(angle))<25&&!sandboxLineHitsWall(from,enemy))damage(enemy,weapon.damage)}
 }else for(const offset of weapon.type==='spread'?[-.2,-.1,0,.1,.2]:[0])sandboxSession.bullets.push({x:from.x,y:from.y,vx:Math.cos(angle+offset)*600,vy:Math.sin(angle+offset)*600,life:2.5,color:weapon.color,damage:weapon.damage,blast:weapon.type==='rocket'?110:0});
 sandboxSession.bullets=sandboxSession.bullets.slice(-500);tone(400);return true;
}
const sandboxCustomFire=fire;
fire=function(from,automatic=false){const weapon=isPractice()&&!automatic&&sandboxStore.weapons.find(item=>item.id===sandboxSession.weapon);if(weapon)return fireSandboxWeapon(from,weapon);return sandboxCustomFire(from,automatic)};
const sandboxCustomPower=usePower;
usePower=function(){if(isPractice()&&sandboxSession.testing&&sandboxSession.nearArmory)return openSandboxArmory();return sandboxCustomPower()};
const sandboxCustomReset=resetPracticeRoom;
resetPracticeRoom=function(){if(sandboxSession.editing)return false;return sandboxSession.testing?testSandboxLevel():sandboxCustomReset()};$('practice-reset').onclick=resetPracticeRoom;
const sandboxBuilderBegin=begin;
begin=function(){sandboxSession.bullets=[];sandboxSession.cooldown=0;sandboxHUDNext=0;sandboxBuilderBegin()};
const sandboxEditorIntro=intro;
intro=function(index){sandboxSession.editing=false;sandboxSession.testing=false;sandboxSession.bullets=[];sandboxSession.nearArmory=false;$('sandbox-near-armory').hidden=true;sandboxEditorIntro(index);refreshSandboxControls()};
const sandboxEditorUpdate=update;
update=function(dt){
 const active=isPractice()&&mode==='play',chapter=stage,weapon=active&&sandboxStore.weapons.find(item=>item.id===sandboxSession.weapon),held=!!keys[' '],positions=active?enemies.map(enemy=>({enemy,x:enemy.x,y:enemy.y})):[];
 if(weapon)keys[' ']=false;
 if(active&&sandboxSession.testing)shots=shots.filter(shot=>!sandboxLineHitsWall(shot,{x:shot.x+shot.vx*dt,y:shot.y+shot.vy*dt}));
 sandboxEditorUpdate(dt);if(!active||mode!=='play'||stage!==chapter)return;
 if(enemies.length>250&&particles.length>1800)particles=particles.slice(-1800);
 if(weapon){keys[' ']=held;sandboxSession.cooldown=Math.max(0,sandboxSession.cooldown-dt);if(held&&sandboxSession.cooldown<=0){fireSandboxWeapon(player,weapon);sandboxSession.cooldown=weapon.interval}}
 for(const before of positions){const enemy=before.enemy;if(enemy.hp<=0)continue;const scale=Math.min(2.5,1+Math.log10(enemy.npcPower||1)*.5);enemy.x=before.x+(enemy.x-before.x)*scale;enemy.y=before.y+(enemy.y-before.y)*scale;if(sandboxSession.testing)sandboxResolveWall(enemy);enemy.npcCooldown=(enemy.npcCooldown||0)-dt;
  if(enemy.npcKind==='helper'&&enemy.npcCooldown<=0){enemy.npcCooldown=1.5;const target=targets().find(item=>item!==enemy);if(target){damage(target,5*(enemy.npcPower||1));burst(target.x,target.y,'#9eebc5',4)}}
  if(!enemy.practiceFriendly&&distance(enemy,player)<45&&enemy.npcCooldown<=0){enemy.npcCooldown=1;$('sandbox-npc-hit').textContent='Last NPC attack: '+(enemy.npcPower||1)+' power · practice protection absorbed it.'}
 }
 for(const bullet of sandboxSession.bullets){bullet.life-=dt;if(bullet.beam||bullet.life<=0)continue;const next={x:bullet.x+bullet.vx*dt,y:bullet.y+bullet.vy*dt};if(sandboxLineHitsWall(bullet,next)){bullet.life=0;continue}Object.assign(bullet,next);for(const enemy of targets())if(enemy.hp>0&&distance(bullet,enemy)<28){bullet.life=0;if(bullet.blast){for(const target of targets())if(distance(target,enemy)<bullet.blast)damage(target,bullet.damage);burst(enemy.x,enemy.y,bullet.color,16)}else damage(enemy,bullet.damage);break}}
 sandboxSession.bullets=sandboxSession.bullets.filter(bullet=>bullet.life>0);
 if(sandboxSession.testing){sandboxResolveWall(player);sandboxSession.nearArmory=sandboxSession.level.entities.some(entity=>entity.kind==='armory'&&distance(entity,player)<100);$('sandbox-near-armory').hidden=!sandboxSession.nearArmory;
  if(!targets().length&&sandboxSession.level.entities.some(entity=>entity.kind==='exit'&&distance(entity,player)<43)){show('Your level is cleared!','Your arena, NPCs and armory worked together. Go back to the editor to build another challenge.','Back to my level');mode='sandbox-level-cleared';keys={}}
 }
};
const sandboxEditorGo=$('go').onclick;$('go').onclick=()=>{if(mode==='sandbox-level-cleared'){editSandboxLevel();return}sandboxEditorGo()};
function drawSandboxPlaced(entity,selected=false){
 if(entity.kind==='wall')round(entity.x-25,entity.y-25,50,50,4,'#6b8298');
 else if(entity.kind==='armory'){round(entity.x-29,entity.y-34,58,65,7,'#b58c60');round(entity.x-35,entity.y-42,70,14,4,'#e5bd7b');ctx.fillStyle='#22384d';ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText('ARMORY',entity.x,entity.y);}
 else if(entity.kind==='exit'){round(entity.x-23,entity.y-37,46,74,18,'#a3e4bf');round(entity.x-15,entity.y-28,30,56,13,'#2a6b66');}
 else {bot(entity.x,entity.y,entity.kind==='cat'?'Joey':entity.kind==='knight'?'Atlas':entity.kind==='helper'?'Nova':'Grok',.6,entity.kind==='robot');ctx.fillStyle='#f6e6bd';ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillText('P'+entity.power,entity.x,entity.y-40)}
 if(selected){ctx.strokeStyle='#ffe49c';ctx.lineWidth=3;ctx.strokeRect(entity.x-32,entity.y-40,64,80)}
}
const sandboxNPCBot=bot;
bot=function(x,y,name,scale=1,evil=false){
 const npc=isPractice()&&evil&&name==='Grok'?sandboxNPCSprites.get(x+':'+y):null;
 if(npc&&enemies.length>250){ctx.fillStyle=npc.practiceFriendly?'#91dfb6':npc.npcPower>10?'#d2a5ec':'#849eaa';ctx.fillRect(x-5,y-6,10,13);ctx.fillStyle=npc.practiceFriendly?'#e5ffe7':'#ff9a98';ctx.fillRect(x-3,y-3,2,2);ctx.fillRect(x+2,y-3,2,2);return}
 if(npc?.npcKind==='cat')return sandboxNPCBot(x,y,'Joey',scale,false);if(npc?.npcKind==='knight')return sandboxNPCBot(x,y,'Atlas',scale,false);if(npc?.npcKind==='helper')return sandboxNPCBot(x,y,'Nova',scale,false);sandboxNPCBot(x,y,name,scale,evil);
};
const sandboxEditorRender=render;
render=function(){
 sandboxNPCSprites=isPractice()?new Map(enemies.map(enemy=>[enemy.x+':'+enemy.y,enemy])):new Map();sandboxEditorRender();if(!isPractice())return;
 if(sandboxSession.editing){drawPracticeRoom();for(const [index,entity] of sandboxSession.level.entities.entries())drawSandboxPlaced(entity,index===sandboxSession.selected);bot(sandboxSession.level.spawn.x,sandboxSession.level.spawn.y,heroName(),.85);ctx.fillStyle='#f2e9b7';ctx.font='16px sans-serif';ctx.textAlign='left';ctx.fillText('PLAYER START',sandboxSession.level.spawn.x-50,sandboxSession.level.spawn.y+55)}
 else if(sandboxSession.testing)for(const entity of sandboxSession.level.entities)if(!sandboxNPCTypes.includes(entity.kind))drawSandboxPlaced(entity);
 for(const bullet of sandboxSession.bullets){ctx.save();ctx.strokeStyle=bullet.color;ctx.fillStyle=bullet.color;if(bullet.beam){ctx.globalAlpha=Math.max(0,bullet.life/.18);ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(bullet.x,bullet.y);ctx.lineTo(bullet.end.x,bullet.end.y);ctx.stroke()}else ellipse(bullet.x,bullet.y,bullet.blast?11:5,bullet.blast?11:5,bullet.color);ctx.restore()}
};
const sandboxClearPractice=clearPracticeRobots;
clearPracticeRobots=function(){sandboxSession.bullets=[];return sandboxClearPractice()};$('practice-clear').onclick=clearPracticeRobots;
let sandboxHUDNext=0;
const sandboxBusyHUD=updateHUD;
updateHUD=function(){if(isPractice()&&mode==='play'&&enemies.length>250){if(practiceSession.clock<sandboxHUDNext)return;sandboxHUDNext=practiceSession.clock+.1}sandboxBusyHUD()};
$('sandbox-build-open').onclick=openSandboxBuilder;$('sandbox-new').onclick=()=>newSandboxLevel();$('sandbox-save').onclick=saveSandboxLevel;$('sandbox-load').onclick=()=>loadSandboxLevel($('sandbox-saved-levels').value);$('sandbox-test').onclick=testSandboxLevel;$('sandbox-edit-again').onclick=editSandboxLevel;$('sandbox-close').onclick=closeSandboxBuilder;$('sandbox-undo').onclick=undoSandboxEdit;$('sandbox-weapon-create').onclick=createSandboxWeaponFromForm;$('sandbox-armory-open').onclick=openSandboxArmory;$('sandbox-armory-close').onclick=closeSandboxArmory;
$('sandbox-weapon').onchange=event=>{sandboxSession.weapon=event.target.value;sandboxSession.cooldown=0};$('sandbox-level-name').addEventListener('input',event=>{sandboxSession.level.name=event.target.value.slice(0,50)});
$('practice-apply-power').onclick=()=>setSandboxNPCPower($('practice-npc-power').value);$('practice-spawn-2000').onclick=()=>spawnPracticeRobots(2000,Number($('practice-robot-health').value)||100);
$('sandbox-armory-items').onclick=event=>{const button=event.target.closest('[data-sandbox-buy]');if(button)buySandboxWeapon(button.dataset.sandboxBuy)};
$('sandbox-armory-dialog').addEventListener('cancel',event=>{event.preventDefault();closeSandboxArmory()});$('sandbox-armory-dialog').addEventListener('close',()=>{if(sandboxArmoryReturn!==null&&!$('sandbox-armory-dialog').open){mode=sandboxArmoryReturn;sandboxArmoryReturn=null;keys={}}});
$('game').addEventListener('pointerdown',event=>{if(!sandboxSession.editing)return;event.preventDefault();const rect=canvas.getBoundingClientRect();placeSandboxObject((event.clientX-rect.left)*1200/rect.width,(event.clientY-rect.top)*650/rect.height)});
for(const id of ['sandbox-level-name','sandbox-weapon-name'])$(id).addEventListener('keydown',event=>event.stopPropagation?.());
unlockHardcoreIfEligible();
refreshSandboxControls();
const publicUnlockSave=savePlayer;savePlayer=function(){unlockHardcoreIfEligible();return publicUnlockSave()};
