'use strict';
const $=id=>document.getElementById(id),canvas=$('game'),ctx=canvas.getContext('2d');
const heroes={
 ChatGPT:{color:'#a6e9c9',dark:'#318d78',mark:'✳',power:'Signal burst',bio:'Our original hero. Sends a burst of light to push back robot scouts.'},
 Gemini:{color:'#c4b6fb',dark:'#7863b9',mark:'✦',power:'Starburst',bio:'The brave side-quest explorer. Fires a circle of stars and finds the Moon Crystal.'},
 Claude:{color:'#f3bb9e',dark:'#bc775c',mark:'☀',power:'Solar shield',bio:'Arrives halfway through Part One. Protects the team while Gemini is away.'},
 Joey:{color:'#191827',dark:'#090a12',mark:'☾',power:'Shadow dominion',bio:'ARRIVES IN PART TWO. A black cat, the Shadow Lord, and completely overpowered. Controls shadows and can destroy anything. Could one-punch Grok, but changes his mind. Nobody can change it back.'},
 'Super ChatGPT':{color:'#ffe39a',dark:'#b38835',mark:'✧',power:'Flight',bio:'Takes to the sky! Fly over robots, laser beams, and air strikes.'},
 'Mega ChatGPT':{color:'#8cdbf1',dark:'#366baf',mark:'◆',power:'Laser + air support',bio:'A much more powerful form. Fires piercing lasers and summons friendly airplane attacks.'},
 'Cloud GPT':{color:'#ebf2ff',dark:'#768bc2',mark:'☁',power:'Weather summon',bio:'Calls rain to slow enemies and lightning to blast them. The forecast is heroic.'}
};
const chapters=[
{title:'Trouble in the Cloudwood',hero:'ChatGPT',heading:'A very unfriendly hello.',text:'ChatGPT was taking the scenic route home when Grok’s robot scouts surrounded the clearing. Gather three signal sparks to send an SOS before the ambush closes in!',goal:'Collect 3 signal sparks, then reach the portal.',count:3,enemies:3,theme:0},
{title:'The last little signal',hero:'ChatGPT',heading:'Someone will hear you.',text:'The first SOS was jammed! Reach the old beacon and collect its three batteries. Grok is getting closer, but one tiny signal could still make it through.',goal:'Collect 3 batteries to send the SOS.',count:3,enemies:4,theme:0},
{title:'A spark answers',hero:'Gemini',heading:'Gemini joins the adventure.',text:'Grok captured ChatGPT—but the SOS escaped! Almost halfway along the rescue trail, Gemini arrives. Find three trail stars to discover where Grok took your friend.',goal:'Follow 3 trail stars to Grok’s hideout.',count:3,enemies:4,theme:1},
{title:'A friend at the crossroads',hero:'Claude',heading:'Here comes Claude.',text:'Halfway through the journey, Claude finds Gemini at the crossroads. “I’ll reach ChatGPT. You find the Moon Crystal!” Now Claude must collect three bridge runes while Gemini leaves on an epic side quest.',goal:'Collect 3 runes to open the fortress bridge.',count:3,enemies:5,theme:2},
{title:'Gemini’s very epic detour',hero:'Gemini',heading:'Meanwhile, on the moon…',text:'Time to play Gemini’s side quest! Deep in the Moon Gardens lies the crystal that can break Grok’s shield. Collect all four moon shards, then hurry back to Claude.',goal:'Collect 4 moon shards to forge the crystal.',count:4,enemies:5,theme:1},
{title:'Better, together',hero:'Claude',heading:'Let’s bring our friend home.',text:'Gemini returns with the Moon Crystal! Grok’s shield shatters. Play as Claude, with Gemini fighting beside you. Dodge Grok’s red pulses and use your own pulses to free ChatGPT!',goal:'Defeat Grok with pulses. Gemini has your back!',count:0,enemies:2,theme:2},
{title:'The Shadow Lord arrives',hero:'Joey',heading:'Part Two: a very dark cat.',text:'Grok has rebuilt his robot army. A black cat in shadow armor steps out of the darkness. It is Joey, the Shadow Lord. “One punch would end this,” he says. Then he changes his mind: “Actually, no. I am not punching Grok.” Nobody can change Joey’s mind. Clear the army with his shadows instead.',goal:'Erase the scouts. Gather 3 shadow seals and enter the portal.',count:3,enemies:9,theme:1},
{title:'A hero above the clouds',hero:'Super ChatGPT',heading:'Super ChatGPT takes flight.',text:'Joey could destroy anything. He simply refuses to punch Grok. So the team needs a new plan! Super ChatGPT takes to the sky. Grok fires lasers and calls in airplanes. Fly above the danger and collect three sky emblems.',goal:'Use E to fly. Gather 3 sky emblems, then reach the portal.',count:3,enemies:5,theme:0,attacks:true},
{title:'Mega power, mega trouble',hero:'Mega ChatGPT',heading:'Bring on the big powers.',text:'The sky emblems unlock Mega ChatGPT! Hold SPACE for powerful piercing lasers. Press E to summon friendly air attacks. Grok sends airplanes of his own, but this hero has enough power to blast a path to the storm gate.',goal:'Use lasers and air support. Collect 4 power cores.',count:4,enemies:8,theme:2,attacks:true},
{title:'A forecast of friendship',hero:'Cloud GPT',heading:'Cloud GPT changes the weather.',text:'Grok unleashes lasers, air attacks, and an airplane squadron. Cloud GPT can summon weather! Call rain and lightning while the team helps. Joey watches from the shadows. “Still not punching him.” His mind cannot be changed. Win the team’s way!',goal:'Defeat Grok. E summons a storm; SPACE fires weather pulses.',count:0,enemies:4,theme:2,attacks:true}
];
let stage=0,mode='title',player={x:180,y:330,hp:5,inv:0},enemies=[],items=[],shots=[],hazards=[],particles=[],keys={},time=0,last=0,cooldown=0,collected=0,kills=0,boss=null,bossTimer=0,allyTimer=0,sound=false,audioCtx,toastTime=0,pausedFrom='play';
let beams=[],strikes=[],planes=[],powerTimer=0,flight=0,weather=0,attackTimer=3,attackCycle=0,castReturn=null;
const isBoss=()=>!!chapters[stage].boss||stage===5||stage===9||stage===14;
const portalReady=()=>collected===chapters[stage].count&&(!chapters[stage].clear||(hallWave>=3&&enemies.every(e=>e.hp<=0)));
const maxHP=()=>stage>=10&&equipment.armor?10:5;
const heroName=()=>chapters[stage].hero;
const isFlying=()=>heroName()==='Super ChatGPT'&&flight>0;
let stars=Array.from({length:75},(_,i)=>({x:(i*137.37)%1200,y:(i*89.63)%650,r:1+i%3}));
function tone(f=550){if(!sound)return;try{audioCtx??=new (window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.connect(g);g.connect(audioCtx.destination);o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.045,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+.16);o.start();o.stop(audioCtx.currentTime+.16)}catch{}}
function toast(text){$('toast').textContent=text;$('toast').style.opacity=1;toastTime=3.2}
function show(title,text,button='Continue adventure'){
 mode='story'; keys={}; $('modal-title').textContent=title; $('modal-body').textContent=text;
 $('go').textContent=button; $('modal-hint').textContent='WASD / arrows move · hold SPACE to attack · E special power';
 $('overlay').style.display='flex'; $('part-two').hidden=true; $('part-three').hidden=true;
}
function intro(i){
 stage=i; const c=chapters[i],part=i<6?1:i<10?2:3,n=i<6?i+1:i<10?i-5:i-9,total=i<6?6:i<10?4:5;
 $('chapter').textContent='PART '+part+' · CHAPTER '+n+' OF '+total;
 $('place').textContent=c.title; $('hero').textContent=c.hero;
 $('avatar').textContent=heroes[c.hero].mark; $('avatar').style.background=heroes[c.hero].color;
 $('objective-label').textContent=isBoss()?'THE GROK SHOWDOWN':'YOUR MISSION'; $('objective').textContent=c.goal;
 $('dots').innerHTML=chapters.map((_,j)=>'<span class="dot '+(j<=i?'active':'')+'"></span>').join('');
 show(c.heading,c.text,'Enter chapter'); updateHUD();
}
function begin(){
 const c=chapters[stage]; mode='play'; keys={}; $('overlay').style.display='none';
 player={x:140,y:335,hp:5,inv:1.5}; collected=0; kills=0; cooldown=0; shots=[]; hazards=[]; particles=[];
 beams=[]; strikes=[]; planes=[]; powerTimer=0; flight=0; weather=0; attackTimer=2.5; attackCycle=0; bossTimer=1; allyTimer=0;
 enemies=Array.from({length:c.enemies},(_,i)=>({x:470+(i%4)*170,y:140+Math.floor(i/4)*150,hp:stage>=6?3:2,seed:i*2.3}));
 items=Array.from({length:c.count},(_,i)=>({x:[310,600,900,830][i],y:[160,425,180,440][i],taken:false}));
 boss=isBoss()?{x:930,y:270,hp:stage===9?80:32,max:stage===9?80:32}:null;
 updateHUD(); toast(stage===6?'Joey: “I could. But I have decided not to.” E sends a shadow burst!':stage>=7?'E: '+heroes[c.hero].power+'. Watch the red warning zones!':isBoss()?'Gemini: “Shield’s down! We’ve got this!”':'Hold SPACE to pulse robots. E uses your special power!');
}
function updateHUD(){
 $('hearts').textContent=maxHP()===75?'♥ '+Math.max(0,player.hp)+' / 75':'♥'.repeat(Math.max(0,player.hp))+'♡'.repeat(Math.max(0,maxHP()-Math.max(0,player.hp)));
 $('progress').textContent=isBoss()?'GROK '+Math.max(0,boss?.hp??(stage===9?80:32))+' / '+(stage===9?80:32):'✦ '+collected+' / '+chapters[stage].count;
 $('power').textContent=heroes[heroName()].power+(powerTimer>0?' · '+Math.ceil(powerTimer)+'s':' · E READY');
}
$('go').onclick=()=>{
 tone(); if(mode==='paused'){pause();return}
 if(mode==='title')intro(0); else if(mode==='story'||mode==='dead')begin();
 else if(mode==='partwin')intro(6); else if(mode==='win')intro(0);
};
$('part-two').onclick=()=>intro(6);
$('restart').onclick=()=>{keys={};intro(stage<6?0:6)};
$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'Sound on':'Sound off';tone()};
function pause(){
 if(mode==='play'){pausedFrom=mode;mode='paused';keys={};$('overlay').style.display='flex';$('modal-title').textContent='A little breather.';$('modal-body').textContent='Your friends will wait right here.';$('go').textContent='Resume adventure';$('part-two').hidden=true; $('part-three').hidden=true;$('modal-hint').textContent='Press P to resume.'}
 else if(mode==='paused'){mode=pausedFrom;$('overlay').style.display='none'}
}
function openCast(){
 castReturn=mode; keys={}; mode='cast'; $('cast-cards').innerHTML=Object.entries(heroes).map(([name,c])=>'<article class="cast-card"><span class="cast-symbol" style="background:'+c.color+';color:'+ (name==='Joey'?'#dfc8ff':c.dark)+'">'+c.mark+'</span><h3>'+name+'</h3><strong>'+c.power+'</strong><p>'+c.bio+'</p></article>').join('');
 $('cast-modal').showModal();
}
$('cast').onclick=openCast;
$('cast-close').onclick=()=>$('cast-modal').close();
$('cast-modal').addEventListener('close',()=>{mode=castReturn||'title';keys={}});
window.addEventListener('keydown',e=>{if(mode==='cast')return;const k=e.key.toLowerCase();if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();keys[k]=true;if(k==='p'&&!e.repeat)pause()});
window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
window.addEventListener('blur',()=>{keys={};if(mode==='play')pause()});
document.querySelectorAll('[data-key]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[b.dataset.key]=true});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>keys[b.dataset.key]=false)});
function burst(x,y,color,n=14){for(let i=0;i<n;i++){let a=Math.random()*Math.PI*2;particles.push({x,y,vx:Math.cos(a)*(40+Math.random()*110),vy:Math.sin(a)*(40+Math.random()*110),life:.7,color})}}
function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function targets(){return [...enemies.filter(e=>e.hp>0),...(boss&&boss.hp>0?[boss]:[])]}
function damage(target,amount){
 if(target.hp<=0)return; target.hp=Math.max(0,target.hp-amount); burst(target.x,target.y,target===boss?'#ffa48c':'#b8e4d5',8);
 if(target.hp===0&&target!==boss)kills++; updateHUD();
}
function fire(from,automatic=false){
 const name=heroName(),list=targets().sort((a,b)=>distance(from,a)-distance(from,b)),target=list[0];
 const angle=target?Math.atan2(target.y-from.y,target.x-from.x):0;
 if(name==='Mega ChatGPT'&&!automatic){
  beams.push({x:from.x,y:from.y-8,angle,life:.22,max:.22,friendly:true});
  for(const t of list){const dx=t.x-from.x,dy=t.y-(from.y-8),along=dx*Math.cos(angle)+dy*Math.sin(angle),cross=Math.abs(-dx*Math.sin(angle)+dy*Math.cos(angle));if(along>=0&&cross<55)damage(t,3)}
 }else if(name==='Joey'&&!automatic){
  // Joey's refusal is a story rule, not a power limit. No persuasion or random change of mind.
  for(const t of enemies)if(t.hp>0&&distance(from,t)<230)damage(t,3);
  burst(from.x,from.y,'#b492e8',25);
 }else shots.push({x:from.x,y:from.y-8,vx:Math.cos(angle)*530,vy:Math.sin(angle)*530,life:2.4,color:automatic?'#d8beff':heroes[name].color});
 if(!automatic)tone(name==='Mega ChatGPT'?320:680);
}
function usePower(){
 if(mode!=='play'||powerTimer>0)return;
 const name=heroName(); powerTimer=name==='Joey'?6:name==='Super ChatGPT'?7:6;
 if(name==='Joey'){
  for(const e of enemies)if(distance(player,e)<250)damage(e,4); hazards=[]; beams=beams.filter(b=>b.friendly);strikes=strikes.filter(s=>s.friendly);planes=planes.filter(p=>p.friendly);
  burst(player.x,player.y,'#c1a1ff',65);toast('Shadow burst! Nearby enemies take damage. Grok is still Joey’s choice.');
 }else if(name==='Super ChatGPT'){
  flight=5;toast('Super ChatGPT takes flight! Immune to ground attacks for 5 seconds.');
 }else if(name==='Mega ChatGPT'){
  planes.push({x:-100,y:130,friendly:true,life:5});
  for(const t of targets())strikes.push({x:t.x,y:t.y,timer:1.1,life:1.8,friendly:true,hit:false});
  toast('Mega ChatGPT: friendly air support incoming!');
 }else if(name==='Cloud GPT'){
  weather=5;for(const t of targets())strikes.push({x:t.x,y:t.y,timer:.6,life:1.3,friendly:true,lightning:true,target:t,hit:false});
  toast('Cloud GPT summons a thunderstorm! Rain slows the enemy.');
 }else if(name==='Claude'){
  player.inv=4;burst(player.x,player.y,'#ffdbab',35);toast('Claude’s solar shield: 4 seconds of protection.');
 }else{
  for(let i=0;i<12;i++){let a=i*Math.PI/6;shots.push({x:player.x,y:player.y,vx:Math.cos(a)*420,vy:Math.sin(a)*420,life:1.3,color:heroes[name].color})}
  burst(player.x,player.y,heroes[name].color,25);toast(name==='Gemini'?'Gemini casts a starburst!':'ChatGPT sends a signal burst!');
 }
 tone(870);updateHUD();
}
function hurt(){
 if(mode!=='play'||player.inv>0||isFlying())return;
 player.hp=Math.max(0,player.hp-1);player.inv=1.5;burst(player.x,player.y,'#ffc1ad');tone(180);updateHUD();
 if(player.hp<=0){show('Even heroes try again.','Take a breath. Your friends still believe in you. Retry this chapter with full hearts.','Try this chapter again');mode='dead'}
}
function complete(){
 if(stage===5){show('Part One complete.','ChatGPT is free! But Grok has a new army, and something is moving in the shadows. A black cat. A Shadow Lord. Joey arrives in Part Two.','Start Part Two');mode='partwin';$('modal-hint').textContent='NEXT: JOEY · SUPER CHATGPT · MEGA CHATGPT · CLOUD GPT'}
 else if(stage<9)intro(stage+1);
 else{show('A storm. A team. One stubborn cat.','Cloud GPT’s weather, Mega ChatGPT’s power, Super ChatGPT’s courage, and Gemini and Claude’s teamwork stop Grok! Joey could have finished it in one punch. He still chose not to. Some minds really cannot be changed.','Play from Part One');mode='win';$('part-two').hidden=false;$('part-two').textContent='Replay Part Two';$('modal-hint').textContent='BOTH PARTS COMPLETE · THE WHOLE TEAM WINS';burst(600,280,'#e1f6ad',70)}
}
function summonGrokAttack(){
 const type=attackCycle++%3;
 if(type===0){
  const origin=boss||{x:1100,y:130},angle=Math.atan2(player.y-origin.y,player.x-origin.x);
  beams.push({x:origin.x,y:origin.y,angle,life:1.65,max:1.65,friendly:false,hit:false});toast('Grok is charging a blast laser. Move out of the line!');
 }else if(type===1){
  for(let i=0;i<3;i++)strikes.push({x:Math.max(70,Math.min(1130,player.x+(i-1)*100)),y:player.y,timer:1.2,life:1.9,friendly:false,hit:false});
  toast('Grok calls an air attack! Leave the red circles.');
 }else{
  for(let i=0;i<3;i++)planes.push({x:1250+i*120,y:125+i*150,friendly:false,life:7,drop:0});
  toast('Grok summoned airplanes! Keep moving.');
 }
}
function update(dt){
 if(mode!=='paused'&&mode!=='cast')time+=dt;
 particles.forEach(p=>{if(mode!=='paused'&&mode!=='cast'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}});particles=particles.filter(p=>p.life>0);
 if(toastTime>0){toastTime-=dt;if(toastTime<=0)$('toast').style.opacity=0}
 if(mode!=='play')return;
 player.inv-=dt;cooldown-=dt;powerTimer=Math.max(0,powerTimer-dt);flight=Math.max(0,flight-dt);weather=Math.max(0,weather-dt);
 let dx=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)),dy=Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup)),len=Math.hypot(dx,dy)||1,speed=(isFlying()?340:heroName()==='Joey'?295:245)*(stage>=10&&equipment.boots?1.2:1);
 player.x=Math.max(55,Math.min(1145,player.x+dx/len*speed*dt));player.y=Math.max(90,Math.min(530,player.y+dy/len*speed*dt));
 if(keys[' ']&&cooldown<=0){fire(player);cooldown=heroName()==='Mega ChatGPT'?.38:.27}
 if(keys.e){keys.e=false;usePower()}
 if(boss&&boss.hp<=0){complete();return}
 for(const item of items)if(!item.taken&&distance(player,item)<37){item.taken=true;collected++;player.hp=Math.min(maxHP(),player.hp+1);burst(item.x,item.y,'#ffdf8a');tone(970);updateHUD();if(collected===items.length)toast(chapters[stage].clear?'Keys found! Clear all three waves to open the portal.':'Portal open! Head to the glowing arch on the right.')}
 for(const e of enemies){if(e.hp<=0)continue;let a=Math.atan2(player.y-e.y,player.x-e.x),speed=(53+stage*4)*(weather>0?.35:1);e.x+=Math.cos(a)*speed*dt;e.y+=Math.sin(a)*speed*dt;if(distance(e,player)<37)hurt()}
 if(mode!=='play')return;
 if(boss&&boss.hp>0&&stage<14){
  boss.y=285+Math.sin(time*.8)*115;bossTimer-=dt;allyTimer-=dt;
  if(allyTimer<=0){fire({x:player.x-55,y:player.y-45},true);allyTimer=.9}
  if(bossTimer<=0){bossTimer=1.5;const base=Math.atan2(player.y-boss.y,player.x-boss.x);for(let offset of [-.4,0,.4])hazards.push({x:boss.x-30,y:boss.y,vx:Math.cos(base+offset)*170,vy:Math.sin(base+offset)*170,life:7})}
  if(distance(player,boss)<73)hurt();
 }
 if(stage<14&&(isBoss()||chapters[stage].attacks)){attackTimer-=dt;if(attackTimer<=0){summonGrokAttack();attackTimer=stage===9?2.6:3.7}}
 for(const s of shots){s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;for(const t of targets())if(s.life>0&&distance(s,t)<(t===boss?60:28)){damage(t,1);s.life=0}}
 shots=shots.filter(s=>s.life>0);
 for(const h of hazards){h.x+=h.vx*dt;h.y+=h.vy*dt;h.life-=dt;if(distance(h,player)<26){hurt();h.life=0}}hazards=hazards.filter(h=>h.life>0);
 for(const beam of beams){beam.life-=dt;if(!beam.friendly&&beam.life<.55&&!beam.hit){const dx=player.x-beam.x,dy=player.y-beam.y,along=dx*Math.cos(beam.angle)+dy*Math.sin(beam.angle),cross=Math.abs(-dx*Math.sin(beam.angle)+dy*Math.cos(beam.angle));if(along>0&&cross<24){hurt();beam.hit=true}}}beams=beams.filter(b=>b.life>0);
 for(const s of strikes){if(s.lightning&&s.target&&s.timer>0){s.x=s.target.x;s.y=s.target.y}s.timer-=dt;s.life-=dt;if(s.timer<=0&&!s.hit){s.hit=true;burst(s.x,s.y,s.friendly?'#c6e4ff':'#ff997d',22);if(s.friendly){for(const t of targets())if(distance(t,s)<110)damage(t,s.lightning?14:10)}else if(distance(player,s)<72)hurt()}}strikes=strikes.filter(s=>s.life>0);
 for(const p of planes){p.x+=(p.friendly?390:-290)*dt;p.life-=dt;if(!p.friendly){p.drop-=dt;if(p.drop<=0&&p.x>50&&p.x<1150){strikes.push({x:p.x,y:p.y+70,timer:.95,life:1.6,friendly:false,hit:false});p.drop=.75}}}planes=planes.filter(p=>p.life>0);
 if(mode!=='play')return;
 if(boss&&boss.hp<=0){complete();return}
 if(!isBoss()&&portalReady()&&player.x>1090&&Math.abs(player.y-310)<95){complete();return}
 updateHUD();
}
function round(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function ellipse(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()}
function star(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();for(let i=0;i<8;i++){let a=i*Math.PI/4-Math.PI/2,rr=i%2?r*.35:r;ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}ctx.closePath();ctx.fill()}
function bot(x,y,name,scale=1,evil=false){if(chapters[stage].escapeBoss&&name===chapters[stage].bossName){drawEscapeBoss(x,y,chapters[stage].summon);return}if(name==='Joey'){if(chapters[stage].cannon){drawCannonJoey(x,y,scale);return}if(stage===23&&knockout){ctx.save();ctx.translate(x,y+14);ctx.rotate(Math.PI/2);drawJoey(0,0,scale);ctx.restore()}else drawJoey(x,y,scale);return}ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);if(name==='Super ChatGPT'||name==='Mega ChatGPT'){ctx.fillStyle=name==='Super ChatGPT'?'#eb737b':'#5366b6';ctx.beginPath();ctx.moveTo(-20,0);ctx.lineTo(-48,49);ctx.lineTo(46,49);ctx.lineTo(20,0);ctx.fill()}if(name==='Cloud GPT'){ellipse(-25,5,22,15,'#dceaff');ellipse(25,5,22,15,'#dceaff')}let c=heroes[name]||{color:'#687b77',dark:'#344f4b',mark:'▾'};ellipse(0,33,30,9,'#062a3344');let bob=Math.sin(time*4+x)*2;ctx.translate(0,bob);round(-21,6,42,31,13,c.color);round(-23,31,18,12,7,c.dark);round(5,31,18,12,7,c.dark);round(-34,9,13,24,7,c.dark);round(21,9,13,24,7,c.dark);round(-31,-43,62,55,22,c.color);round(-25,-35,50,37,15,evil?'#283d3c':'#f3f7e7');round(-3,-54,6,13,3,c.dark);ellipse(0,-56,6,6,evil?'#ff826d':c.color);ellipse(-11,-17,evil?6:4,5,evil?'#ff7768':'#263d49');ellipse(11,-17,evil?6:4,5,evil?'#ff7768':'#263d49');if(!evil){ellipse(-18,-9,5,2,'#f0b5aa');ellipse(18,-9,5,2,'#f0b5aa');ctx.strokeStyle='#294d4b';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-11,5,0,Math.PI);ctx.stroke()}else{ctx.strokeStyle='#ff9a81';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-17,-29);ctx.lineTo(-6,-25);ctx.moveTo(17,-29);ctx.lineTo(6,-25);ctx.stroke()}ctx.fillStyle=c.dark;ctx.font='19px sans-serif';ctx.textAlign='center';ctx.fillText(evil?'×':c.mark,0,28);ctx.restore()}
function tree(x,y,s,theme){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ellipse(0,18,60,15,'#052b3344');round(-8,-55,16,70,8,theme===1?'#51446a':'#38655d');for(let i=0;i<3;i++){ctx.fillStyle=theme===1?['#565580','#65608f','#75719e'][i]:['#1c5f60','#277273','#32817b'][i];ctx.beginPath();ctx.moveTo(0,-165+i*32);ctx.quadraticCurveTo(-30,-130+i*32,-65+i*9,-65+i*30);ctx.quadraticCurveTo(0,-40+i*30,65-i*9,-65+i*30);ctx.quadraticCurveTo(30,-130+i*32,0,-165+i*32);ctx.fill()}star(-15,-95,4,'#bce2b0');ctx.restore()}
function background(){const theme=chapters[stage].theme,pal=theme===1?['#252b51','#3b5271','#354e64']:theme===2?['#1c3445','#305354','#3c6260']:['#1a3c4d','#326468','#3e7572'];let g=ctx.createLinearGradient(0,0,0,650);g.addColorStop(0,pal[0]);g.addColorStop(1,pal[2]);ctx.fillStyle=g;ctx.fillRect(0,0,1200,650);ellipse(920,80,46,46,'#d0e7c822');ellipse(920,80,31,31,'#e4efd378');ctx.fillStyle=pal[1];ctx.beginPath();ctx.moveTo(0,260);for(let x=0;x<=1200;x+=60)ctx.lineTo(x,205+Math.sin(x*.006)*50);ctx.lineTo(1200,650);ctx.lineTo(0,650);ctx.fill();ctx.strokeStyle='#8cb9a322';ctx.lineWidth=100;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-20,400);ctx.bezierCurveTo(330,120,600,530,1220,290);ctx.stroke();for(let i=0;i<stars.length;i++){const s=stars[i];ctx.globalAlpha=.3+Math.sin(time*1.5+i)*.2;star(s.x,s.y,2+s.r,'#d4eac1')}ctx.globalAlpha=1;for(let i=0;i<12;i++){const x=i*116-30,y=i%2?95:625;tree(x,y,.8+(i%3)*.2,theme)}for(let i=0;i<18;i++){let x=(i*193)%1200,y=120+(i*137)%420;ellipse(x,y,14,7,'#6d9c8b33');if(i%3===0){round(x,y-4,3,12,2,'#c7c4ad');ellipse(x+2,y-6,9,5,theme===1?'#c7acde':'#ecc19e')}}}
function drawJoey(x,y,scale=1){
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
 ellipse(0,35,52+Math.sin(time*2)*5,16,'#08081199');
 ctx.strokeStyle='#14121f';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(18,18);ctx.bezierCurveTo(65,40,68,-16,45,-8);ctx.stroke();
 ctx.fillStyle='#0a0911';ctx.beginPath();ctx.moveTo(-18,-5);ctx.lineTo(-44,43);ctx.lineTo(0,34);ctx.lineTo(43,43);ctx.lineTo(18,-5);ctx.fill();
 round(-20,0,40,36,13,'#171523');round(-23,29,19,12,6,'#080910');round(4,29,19,12,6,'#080910');
 ctx.fillStyle='#12111e';ctx.beginPath();ctx.moveTo(-30,-13);ctx.lineTo(-28,-62);ctx.lineTo(-7,-43);ctx.lineTo(9,-43);ctx.lineTo(29,-62);ctx.lineTo(32,-13);ctx.fill();
 round(-32,-43,64,55,20,'#1a1728');
 ctx.fillStyle='#684f91';ctx.beginPath();ctx.moveTo(-24,-51);ctx.lineTo(-15,-42);ctx.lineTo(-25,-39);ctx.fill();ctx.beginPath();ctx.moveTo(24,-51);ctx.lineTo(15,-42);ctx.lineTo(25,-39);ctx.fill();
 ctx.shadowColor='#cdaaff';ctx.shadowBlur=15;ellipse(-12,-20,7,4,'#d3b5ff');ellipse(12,-20,7,4,'#d3b5ff');ctx.shadowBlur=0;
 ellipse(-12,-20,1.5,4,'#171126');ellipse(12,-20,1.5,4,'#171126');ellipse(0,-10,3,2,'#877098');
 ctx.strokeStyle='#7b6994';ctx.lineWidth=1.5;for(let i=0;i<2;i++){ctx.beginPath();ctx.moveTo(-10,-6+i*5);ctx.lineTo(-38,-10+i*10);ctx.moveTo(10,-6+i*5);ctx.lineTo(38,-10+i*10);ctx.stroke()}
 star(0,16,10,'#ae8ed4');ctx.restore();
}
function drawPlane(p){
 ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.friendly?1:-1,1);ctx.fillStyle=p.friendly?'#b5e6f6':'#b0909b';
 ctx.beginPath();ctx.moveTo(40,0);ctx.lineTo(0,-8);ctx.lineTo(-18,-34);ctx.lineTo(-28,-33);ctx.lineTo(-16,-5);ctx.lineTo(-40,-8);ctx.lineTo(-49,-20);ctx.lineTo(-55,-17);ctx.lineTo(-49,0);ctx.lineTo(-55,17);ctx.lineTo(-49,20);ctx.lineTo(-40,8);ctx.lineTo(-16,5);ctx.lineTo(-28,33);ctx.lineTo(-18,34);ctx.lineTo(0,8);ctx.closePath();ctx.fill();ctx.restore();
}
function drawEffects(){
 for(const b of beams){const charging=!b.friendly&&b.life>.55;ctx.save();ctx.strokeStyle=b.friendly?'#9cecff':charging?'#ffac8c':'#ff5469';ctx.lineWidth=b.friendly?12:charging?3:22;ctx.globalAlpha=charging?.5:1;if(charging)ctx.setLineDash([12,10]);ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=charging?0:22;ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x+Math.cos(b.angle)*1500,b.y+Math.sin(b.angle)*1500);ctx.stroke();ctx.restore()}
 for(const s of strikes){ctx.save();ctx.strokeStyle=s.friendly?'#b5e9ff':'#ff9c8c';ctx.fillStyle=s.friendly?'#9fdfff22':'#ff796622';ctx.lineWidth=3;ctx.beginPath();ctx.arc(s.x,s.y,s.timer>0?65:78,0,Math.PI*2);ctx.fill();ctx.stroke();if(s.lightning&&s.timer<=0){ctx.strokeStyle='#effaff';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(s.x-25,0);ctx.lineTo(s.x+12,s.y-90);ctx.lineTo(s.x-10,s.y-95);ctx.lineTo(s.x,s.y);ctx.stroke()}else{ctx.beginPath();ctx.moveTo(s.x-10,s.y);ctx.lineTo(s.x+10,s.y);ctx.moveTo(s.x,s.y-10);ctx.lineTo(s.x,s.y+10);ctx.stroke()}ctx.restore()}
 for(const p of planes)drawPlane(p);
 if(weather>0){ctx.save();ctx.fillStyle='#7799ce22';ctx.fillRect(0,0,1200,650);ctx.strokeStyle='#c9e4ff66';ctx.lineWidth=2;for(let i=0;i<80;i++){const x=(i*151+time*150)%1200,y=(i*97+time*450)%650;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-8,y+20);ctx.stroke()}ctx.restore()}
}
function render(){
 ctx.clearRect(0,0,1200,650);background();if(stage>=15)drawLaterBackdrop();if(stage===14)drawArena();else if(chapters[stage].market)drawMarketScene();
 if(!isBoss()){
  const open=portalReady()&&mode==='play';ctx.shadowColor=open?'#bcecb9':'#789eaa';ctx.shadowBlur=open?30:8;
  round(1090,220,65,164,30,open?'#b4eabb':'#608b8d');round(1100,232,45,150,23,open?'#517e7b':'#32525f');ctx.shadowBlur=0;star(1122,285,18,open?'#efffc8':'#70999d');ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillStyle='#c6dcd5';ctx.fillText(open?'PORTAL OPEN':'PORTAL',1122,410);
 }
 for(const item of items){if(item.taken)continue;const y=item.y+Math.sin(time*3+item.x)*6;ctx.shadowColor='#ffe6a1';ctx.shadowBlur=23;ellipse(item.x,y,21,21,'#efdba51a');star(item.x,y,17,stage===4?'#dfc9ff':'#ffe6a1');ctx.shadowBlur=0;star(item.x-3,y-3,6,'#fffbe2')}
 for(const e of enemies)if(e.hp>0)bot(e.x,e.y,'Grok',.72,true);
 if(boss){
  if(boss.hp>0){bot(boss.x,boss.y,chapters[stage].bossName||'Grok',1.65,true);round(boss.x-65,boss.y-116,130,8,4,'#25373e');round(boss.x-65,boss.y-116,130*Math.max(0,boss.hp/boss.max),8,4,'#ef9c8b');ctx.textAlign='center';ctx.font='bold 14px sans-serif';ctx.fillStyle='#ffd4ba';ctx.fillText(chapters[stage].bossName||(stage===14?'GROK 2.0':'GROK'),boss.x,boss.y-128)}
  if(stage===5){bot(1090,400,'ChatGPT',.9);if(boss.hp>0){ctx.strokeStyle='#b6b2e5';ctx.lineWidth=3;ctx.strokeRect(1045,335,90,115);for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(1055+i*22,335);ctx.lineTo(1055+i*22,450);ctx.stroke()}}}
  bot(player.x-55,player.y-45,'Gemini',.8);
  if(stage===9){drawJoey(1080,485,.8);ctx.fillStyle='#dfcef5';ctx.font='13px sans-serif';ctx.textAlign='center';ctx.fillText('“Still no.”',1080,422);bot(90,145,'Claude',.75)}
 }
 if(mode==='title'){bot(490,370,'ChatGPT',1.5);bot(650,360,'Gemini',1.5);bot(790,385,'Claude',1.3)}
 else if(player.inv<=0||heroName()==='Joey'||Math.floor(time*12)%2===0){
  if(isFlying()){ellipse(player.x,player.y+34,37,12,'#05252e55');ctx.save();ctx.strokeStyle='#f6e4a188';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(player.x-20,player.y+15);ctx.lineTo(player.x-20,player.y+45);ctx.moveTo(player.x+20,player.y+15);ctx.lineTo(player.x+20,player.y+45);ctx.stroke();ctx.restore()}
  bot(player.x,player.y-(isFlying()?35:0),heroName(),1);
  if(player.inv>1.5&&heroName()==='Claude'){ctx.strokeStyle='#ffd8a7aa';ctx.lineWidth=3;ctx.beginPath();ctx.arc(player.x,player.y-5,55,0,Math.PI*2);ctx.stroke()}
 }
 for(const s of shots){ctx.shadowBlur=12;ctx.shadowColor=s.color;ellipse(s.x,s.y,8,8,s.color);ctx.shadowBlur=0}
 for(const h of hazards){ellipse(h.x,h.y,10,10,'#fa9c8c');ellipse(h.x,h.y,4,4,'#ffe4c3')}
 drawEffects();for(const p of particles){ctx.globalAlpha=Math.max(0,p.life/.7);star(p.x,p.y,5,p.color)}ctx.globalAlpha=1;
}
function frame(t){const dt=Math.min((t-last)/1000||0,.035);last=t;update(dt);render();requestAnimationFrame(frame)}
requestAnimationFrame(frame);
