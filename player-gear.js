'use strict';
Object.assign(equipment,playerSave.gear);robotPaid=playerSave.paid;rewarded=new Set(playerSave.rewarded);
poisonedParty=playerSave.poisoned;
let playerSaved='',playerArmoryReturn=null;
function savePlayer(){
 playerSave.gear={...equipment};playerSave.paid=robotPaid;playerSave.rewarded=[...rewarded];playerSave.poisoned=poisonedParty;
 const value=JSON.stringify(playerSave);if(value===playerSaved)return;
 try{playerStorage.setItem(PLAYER_SAVE,value);playerSaved=value}catch{}
}
function evoPolygon(points,color){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.fill()}
function ownedWeapon(id){return id==='pulse'||['sword','punch'].includes(id)&&equipment[id]===true}
function equippedArmoryWeapons(){return [playerSave.weapon]}
function equipArmoryWeapon(id){if(!ownedWeapon(id))return false;playerSave.weapon=id;savePlayer();updateHUD();return true}
shop.find(x=>x.id==='sword').description='Equip this weapon to swing for 8 damage at nearby foes. Choose pulse instead for ranged attacks.';
const playerRefreshShop=refreshShop;
refreshShop=function(){
 playerRefreshShop();
 $('market-greeting').textContent='Buy gear with coins earned on your adventure. Choose one weapon; armor, boots and charm remain active.';
 for(const id of ['pulse','sword','punch'])if(ownedWeapon(id))$('shop-items').innerHTML+='<article class="shop-item"><h3>'+({pulse:'Signal pulse',sword:'Giant sword',punch:'Punching gun'}[id])+'</h3><button data-equip="'+id+'" '+(playerSave.weapon===id?'disabled':'')+'>'+(playerSave.weapon===id?'Equipped':'Equip weapon')+'</button></article>';
 if(stage>=22&&!equipment.punch)$('shop-items').innerHTML+='<article class="shop-item"><span class="shop-icon">🥊</span><h3>Punching gun</h3><p>Required for Joey’s head target. A spring-loaded cartoon glove. Costs 500 coins.</p><button data-buy="punch" '+(equipment.coins<500?'disabled':'')+'>500 coins</button></article>';
 $('leave-market').textContent=playerArmoryReturn?'Return to adventure':'Continue the quest';
};
const playerBuy=buyItem;
buyItem=function(id){
 if(!['market','armory'].includes(mode))return false;
 const optional=shop.find(item=>item.id===id);
 if(optional&&[17,18].includes(stage)&&!robotPaid&&equipment.coins-optional.price<280){$('shop-feedback').textContent='Keep 280 coins for Bolt’s hallway deal. You can shop again after paying him.';return false}
 if(id==='punch'){
  if(stage<22||equipment.punch||equipment.coins<500)return false;
  equipment.coins-=500;equipment.punch=true;playerSave.weapon='punch';savePlayer();refreshShop();return true;
 }
 const prior=mode;if(mode==='armory')mode='market';const result=playerBuy(id);mode=prior;
 if(result){if(id==='sword')playerSave.weapon='sword';savePlayer();refreshShop()}return result;
};
$('shop-items').onclick=e=>{const buy=e.target.closest('[data-buy]'),equip=e.target.closest('[data-equip]');if(buy)buyItem(buy.dataset.buy);else if(equip){equipArmoryWeapon(equip.dataset.equip);refreshShop()}};
$('weapon-picker').onchange=e=>equipArmoryWeapon(e.target.value);
function openArmory(){
 if(stage<10){toast('Reach the Starlight Market in Part Three to unlock the armory.');return false}
 if(playerArmoryReturn||['market','fruit-market','cast','ending-gallery'].includes(mode))return false;
 playerArmoryReturn={mode};mode='armory';keys={};refreshShop();$('market-modal').showModal();return true;
}
$('armory').onclick=openArmory;
const playerMarketLeave=$('leave-market').onclick;
$('leave-market').onclick=()=>{if(playerArmoryReturn){const saved=playerArmoryReturn;playerArmoryReturn=null;$('market-modal').close();mode=saved.mode;keys={};return}playerMarketLeave()};
$('market-modal').addEventListener('close',()=>{if(playerArmoryReturn){mode=playerArmoryReturn.mode;playerArmoryReturn=null;keys={}}});
let punchingGloves=[];
function joeyHeadTarget(){return {x:boss.x,y:boss.y-38}}
function firePunchingGun(from){
 if(mode!=='play'||!equipment.punch||playerSave.weapon!=='punch')return false;
 const target=stage===23&&boss?joeyHeadTarget():targets().filter(t=>t.hp>0).sort((a,b)=>distance(from,a)-distance(from,b))[0]||{x:from.x+500,y:from.y-8};
 const angle=Math.atan2(target.y-(from.y-8),target.x-from.x);punchingGloves.push({x:from.x,y:from.y-8,vx:Math.cos(angle)*600,vy:Math.sin(angle)*600,angle,life:2.4});tone(390);return true;
}
function landJoeyHeadPunch(){
 if(stage!==23||mode!=='play'||!boss||knockout||!equipment.punch||playerSave.weapon!=='punch')return false;
 knockout=true;burst(boss.x,boss.y-38,'#ffe9a6',45);
 show('Head punch. Shadow Lord: asleep.','BONK! The punching gun’s cartoon glove hits Joey’s exposed head target. Stars circle his head, and the surprised Shadow Lord flops down for a nap.\n\nChatGPT: “Can we PLEASE have a normal day now?”','Try to have a normal day');mode='joeyko';return true;
}
const playerFire=fire;
fire=function(from,automatic=false){
 if(stage===23){if(automatic)return;if(!equipment.punch||playerSave.weapon!=='punch'){toast('Buy the punching gun for 500 coins in the Armory, then equip it.');return}firePunchingGun(from);return}
 if(!automatic&&playerSave.weapon==='punch'){firePunchingGun(from);return}
 playerFire(from,automatic);
};
const playerComplete=complete;
complete=function(){if(stage===23&&!knockout){toast('Hit Joey’s head with the punching gun to continue.');return false}playerComplete();savePlayer()};
const playerBegin=begin;
begin=function(){
 punchingGloves=[];playerBegin();
 if(stage===23&&!equipment.punch&&equipment.coins<500){
  // Replenish only the shortfall for this mandatory quest purchase.
  for(const id of [...rewarded])if(id.startsWith('23:purse:'))rewarded.delete(id);
  items=Array.from({length:Math.ceil((500-equipment.coins)/50)},(_,i)=>({x:180+i%5*135,y:i<5?155:455,taken:false,value:50}));
 }
 updateHUD();
};
const playerUpdate=update;
update=function(dt){
 const active=mode==='play',chapter=stage;playerUpdate(dt);
 if(active&&mode==='play'&&chapter===stage){
  for(const glove of punchingGloves){
   glove.x+=glove.vx*dt;glove.y+=glove.vy*dt;glove.life-=dt;
   if(stage===23&&boss&&!knockout){if(distance(glove,joeyHeadTarget())<36){glove.life=0;landJoeyHeadPunch()}}
   else for(const t of targets())if(t.hp>0&&distance(glove,t)<45){damage(t,5);glove.life=0;break}
  }
  punchingGloves=punchingGloves.filter(g=>g.life>0);
 }
 savePlayer();
};
const playerHUD=updateHUD;
updateHUD=function(){
 playerHUD();$('hero').textContent=heroName();
 $('weapon-picker').innerHTML=['pulse','sword','punch'].filter(ownedWeapon).map(id=>'<option value="'+id+'">'+({pulse:'Signal pulse',sword:'Giant sword',punch:'Punching gun'}[id])+'</option>').join('');$('weapon-picker').value=playerSave.weapon;
 $('armory').disabled=stage<10;
 if(stage===23){$('progress').textContent='TARGET: HEAD';$('objective').textContent=equipment.punch?'Equip the punching gun. SPACE fires at Joey’s HEAD.':'Armory: punching gun · 500 coins. Collect coin caches if needed.'}
};
const playerRender=render;
render=function(){playerRender();for(const g of punchingGloves){ctx.save();ctx.translate(g.x,g.y);ctx.rotate(g.angle);round(-30,-3,28,6,3,'#e4caa0');round(-3,-13,25,26,10,'#e98294');round(-3,0,13,16,6,'#cf657e');ctx.restore()}};
