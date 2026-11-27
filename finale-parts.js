'use strict';
// Parts Seven–Twelve: the lab changes Joey; the escape attempt ends in captivity.
chapters.push(
 {title:'Joey on the laboratory table',hero:'Nova',heading:'Taking the Shadow Lord to the lab.',text:'After the city robot falls, the team drags the still-unconscious Joey to their lab. They scan his armor, test his shadow energy, and experiment with three strange machines. The machines begin glowing brighter. Complete three scans. What could possibly go wrong?',goal:'Activate 3 experimental scanners, then reach the door.',count:3,enemies:0,theme:2},
 {title:'The experiment escapes',hero:'Atlas',heading:'You made him stronger.',text:'Joey wakes up. Every shadow in the laboratory moves with him. The experiments have made him far more powerful. The old head weakness is now protected by reinforced shadow armor. Nobody can survive this encounter. You can move, dodge and fight—but this story ends in an unavoidable defeat and a respawn.',goal:'Face the empowered Joey. Defeat leads to a respawn.',count:0,enemies:0,theme:1,boss:true,bossName:'Joey'},
 {title:'The emergency respawn beacon',hero:'Gemini',heading:'Nobody survived. Everybody respawned.',text:'The emergency beacon brings the team back outside the broken lab. Joey is already gone. Gather three shadow fragments to trace him. His newest obsession is extremely specific: cannons.',goal:'Collect 3 shadow fragments. Find Joey’s trail.',count:3,enemies:4,theme:0},
 {title:'Joey discovers cannons',hero:'Claude',heading:'One hundred tails. One hundred cannons.',text:'',goal:'Witness Joey’s new cannon armor.',count:0,enemies:0,theme:1,boss:true,bossName:'Joey',cannon:true,finalScene:'cannons'},
 {title:'The cannon cat',hero:'Super ChatGPT',heading:'The cat has become an entire arsenal.',text:'Joey’s tail splits into exactly 100 cannon tails. Four of them are enormous. He also has cannon armor, a cannon helmet, one face cannon with two eye openings, and four paw cannons. He summons cartoon nukes and bombs while keeping his shadow powers. Dodge as long as you can. The team must regroup.',goal:'Dodge cannon volleys and shadow attacks. Regroup after 20 seconds.',count:0,enemies:0,theme:1,boss:true,bossName:'Joey',cannon:true},
 {title:'Everybody versus Joey',hero:'Mega ChatGPT',heading:'All hands. All powers. One cat.',text:'ChatGPT, Gemini, Claude, Super ChatGPT, Mega ChatGPT, Cloud GPT, Nova and Atlas all join the battle. Everyone fires together. Press Q—or use Switch hero—to change your playable teammate. Joey’s armor breaks and reforms, his shadows keep moving, and the whole team fights until the capture net closes.',goal:'Fight as the whole team. Q switches heroes. Hold out together.',count:0,enemies:0,theme:1,boss:true,bossName:'Joey',cannon:true},
 {title:'Captured. Again.',hero:'ChatGPT',heading:'Those machines do not look friendly.',text:'',goal:'Wake up in the room of strange machines.',count:0,enemies:0,theme:2,finalScene:'machines'},
 {title:'The room that watches',hero:'Atlas',heading:'Find the machine-room override.',text:'The team wakes inside another locked room. Strange machines loom over them: enormous clamps, glowing tubes, and devices that look as if they might destroy anything placed inside. Search four control panels to open the inner door. A shadow moves inside one of the glass tanks.',goal:'Inspect 4 control panels. Open the inner laboratory.',count:4,enemies:0,theme:2},
 {title:'The destruction creature laboratory',hero:'Nova',heading:'The machines were making creatures.',text:'This is a destruction creature lab. The glass tanks contain random shadowy tentacle creatures. Some tanks are already open. Collect three containment logs while avoiding the reaching tentacles. The team thinks the next door leads outside.',goal:'Collect 3 containment logs. Avoid the shadow tentacles.',count:3,enemies:0,theme:1},
 {title:'The almost-escape',hero:'Super ChatGPT',heading:'The exit is right there.',text:'The team makes one last escape attempt. Activate three emergency switches and reach the far door. Shadowy tentacle creatures follow. The controls still work. Your powers still work. But the lab will not let the team leave. This chapter ends with the escape attempt failing.',goal:'Try the 3 escape switches and reach the exit.',count:3,enemies:0,theme:1}
);
partRanges[6].end=25;
partRanges.push({start:26,end:27},{start:28,end:29},{start:30,end:30},{start:31,end:32},{start:33,end:34});
heroes.Joey.bio+=' AFTER THE EXPERIMENTS: even more powerful. In Part Nine he gains 100 cannon tails (four giant), cannon armor, a helmet cannon, a face cannon with two eye openings, four paw cannons, and bomb summons. His shadow powers remain.';
const cannonTails=Array.from({length:100},(_,i)=>({index:i,giant:i%25===0}));
const teamHeroes=['ChatGPT','Gemini','Claude','Super ChatGPT','Mega ChatGPT','Cloud GPT','Nova','Atlas'];
let fClock=0,fShot=0,fVolley=0,fMind=0,fPortalCD=0,fBullets=[],fZones=[],fClones=[],fPortals=[],fCreatures=[],fAlly=0,fArmor=100,fBreaks=0,fScene=null,fLine=0,fNext=26;
const finaleLines={
 cannons:[['Claude','Is that… cannon armor?'],['Joey','Yes. I like cannons now.'],['Gemini','Your tail is splitting!'],['Joey','One hundred tails. One cannon on every tail. Four are giant cannons.'],['Atlas','And the helmet? And the paws?'],['Joey','Cannon helmet. Face cannon. Two eye openings. Four paw cannons.'],['Cloud GPT','Did you at least stop using shadows?'],['Joey','No. I also summon bombs and nukes now.'],['ChatGPT','We need literally everyone for this.']],
 machines:[['ChatGPT','We got captured again, didn’t we?'],['Claude','Yes. Everybody. Again.'],['Gemini','What are all these machines?'],['Atlas','That one looks like it could destroy you.'],['Nova','So does that one. And that one.'],['Cloud GPT','Something just moved inside the tank.'],['ChatGPT','Find a way out. And please do not press the big glowing button.']]
};
const sevenIntro=intro;
intro=function(i){
 sevenIntro(i);
 $('switch-hero').hidden=i!==30;
 if(i>=25){boss=chapters[i].boss?{x:930,y:285,hp:1000000,max:1000000}:null;$('battle-status').hidden=![26,29,30,33,34].includes(i)}
 if(chapters[i].finalScene){fScene=chapters[i].finalScene;fLine=0;showFinaleLine()}
};
function showFinaleLine(){const lines=finaleLines[fScene],[speaker,text]=lines[fLine];show(speaker,text,fLine===lines.length-1?'Continue':'Next line');mode='finale-dialogue';$('modal-hint').textContent=(fLine+1)+' / '+lines.length+' · Enter to continue'}
function nextFinaleLine(){if(++fLine<finaleLines[fScene].length)showFinaleLine();else intro(fScene==='cannons'?29:32)}
function fStory(title,text,next,button='Continue the adventure'){show(title,text,button);fNext=next;mode='finale-next'}
const sevenGo=$('go').onclick;
$('go').onclick=()=>{if(mode==='finale-dialogue'){nextFinaleLine();return}if(mode==='finale-next'){intro(fNext);return}if(mode==='trapped-ending'){selectPart(33);return}sevenGo()};
window.addEventListener('keydown',e=>{if(mode==='finale-dialogue'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();if(!e.repeat)nextFinaleLine()}if(mode==='play'&&stage===30&&e.key.toLowerCase()==='q'&&!e.repeat)cycleTeamHero()});
function cycleTeamHero(){
 if(stage!==30||mode!=='play')return;
 const next=teamHeroes[(teamHeroes.indexOf(heroName())+1)%teamHeroes.length];chapters[30].hero=next;
 $('hero').textContent=next;$('avatar').textContent=heroes[next].mark;$('avatar').style.background=heroes[next].color;flight=0;powerTimer=0;toast(next+' takes the lead!');updateHUD();
}
$('switch-hero').onclick=cycleTeamHero;
const sevenBegin=begin;
begin=function(){
 sevenBegin();fClock=0;fShot=1;fVolley=0;fMind=0;fPortalCD=0;fBullets=[];fZones=[];fClones=[];fPortals=[];fCreatures=[];fAlly=0;fArmor=100;fBreaks=0;
 if(stage===25){items.forEach((item,i)=>item.scan=['Armor resonance test complete.','Shadow-energy experiment complete.','Containment test complete. The readings are rising.'][i]);toast('Nova: “Three scanners. Gentle tests. What could go wrong?”')}
 if([26,29,30].includes(stage))boss={x:930,y:285,hp:1000000,max:1000000};
 if(stage===26){fMind=2;fPortals=[{x:220,y:160},{x:1060,y:460}];toast('Joey has escaped stronger. This encounter cannot be won. Respawning is part of the story.')}
 if(stage===30)toast('EVERYONE JOINS! Press Q or Switch hero to lead with another teammate.');
 if(stage===33||stage===34)fCreatures=Array.from({length:stage===33?6:9},(_,i)=>({x:350+(i%3)*270,y:160+Math.floor(i/3)*145,seed:i*.8,radius:24+(i%3)*6}));
 updateHUD();
};
const sevenComplete=complete;
complete=function(){
 if(stage===24){fStory('The robot is down. The lab is next.','The easy city robot falls over. Instead of leaving Joey asleep in the street, the team drags him to their laboratory. Nova prepares the scanners. Atlas carries the very heavy cat.',25,'Take Joey to the lab');return}
 if(stage===26){fDefeat(26);return}
 if(stage===29){fDefeat(29);return}
 if(stage===30){fDefeat(30);return}
 if(stage===34){failedEscape();return}
 if(stage>=25){intro(stage+1);return}
 sevenComplete();
};
function fDefeat(chapter){
 if(chapter===26){if(mode!=='dead')respawns++;player.hp=0;fStory('There was no surviving that.','Joey fills the lab with shadow energy. Nobody survives the encounter. The emergency respawn beacon catches the team and brings them back outside. Joey escapes, much more powerful than before.',27,'Respawn at the beacon');}
 else if(chapter===29)fStory('We need EVERYONE.','One hundred tail cannons fire. Four giant barrels thunder. A shadow portal swallows the last safe path. The team pulls back to gather every hero for one enormous battle.',30,'Gather the whole team');
 else fStory('Everybody fought. Everybody got captured.','Every hero joined the battle. Joey’s cannon armor broke and reformed. Then his shadows wrapped around the entire team. The next thing anyone hears is the hum of unfamiliar machinery.',31,'Wake up');
}
function failedEscape(){
 if(mode==='trapped-ending')return;
 show('They tried to escape. They didn’t.','The final switch glows green. The exit opens just a crack. Then a shadowy tentacle slips through, and the enormous door shuts again.\n\nGemini: “Please tell me there is another way out.”\nClaude studies the rows of strange machines. Nova watches the tanks. Atlas grips his sword.\n\nNo one escapes the destruction creature lab.\n\nEND OF PART TWELVE.','Replay Part Twelve');mode='trapped-ending';$('modal-hint').textContent='TWELVE PARTS · THE TEAM REMAINS CAPTURED';keys={};
}
const sevenHurt=hurt;
hurt=function(){sevenHurt();if(mode==='dead'&&[26,29,30,34].includes(stage)){if(stage===34)failedEscape();else fDefeat(stage)}};
const sevenDamage=damage;
damage=function(target,amount){
 if([26,29,30].includes(stage)&&target===boss){burst(target.x,target.y,'#bf9fea',4);if(stage===30){fArmor-=amount;if(fArmor<=0){fBreaks++;fArmor=100;toast('The team breaks Joey’s armor! The shadows rebuild it.')}}return}
 sevenDamage(target,amount);
};
const sevenHUD=updateHUD;
updateHUD=function(){
 sevenHUD();
 if(stage===26)$('progress').textContent='UNSTOPPABLE';
 if(stage===29)$('progress').textContent='100 TAIL CANNONS';
 if(stage===30)$('progress').textContent='ARMOR BREAKS: '+fBreaks;
 if(stage>=25&&[26,29,30,33,34].includes(stage))$('battle-status').textContent=stage===26?'EMPOWERED JOEY · '+(fMind>0?'REVERSED CONTROLS · ':'')+'Nobody can survive this encounter.':stage===29?'100 TAIL CANNONS · 4 GIANT · 4 PAW · HELMET + FACE CANNON':stage===30?'EVERYONE FIGHTS · Q switches heroes · Joey’s shadows rebuild his armor.':stage===33?'DESTRUCTION CREATURE LAB · Shadowy tentacles are reaching out.':'ESCAPE ATTEMPT · Try the switches. Reach the far door.';
};
function fRound(x,y,angle,speed=155,radius=9){fBullets.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:7,radius})}
function cannonAttack(){
 const aimed=Math.atan2(player.y-boss.y,player.x-boss.x),type=fVolley++%5;
 if(type===0){for(let i=0;i<10;i++)fRound(boss.x-25,boss.y+(i-4.5)*7,aimed+(i-4.5)*.11);toast('Tail cannons fire: ten barrels at a time, one hundred in all.')}
 if(type===1){for(let i=0;i<4;i++)fRound(boss.x-35,boss.y-65+i*42,aimed+(i-1.5)*.18,180,12)}
 if(type===2){for(let i=0;i<4;i++)fRound(boss.x-60,boss.y,aimed+(i-1.5)*.28,135,22);toast('The four giant tail cannons fire!')}
 if(type===3){fZones.push({x:70,y:player.y-55,w:1040,h:110,warn:1.7,life:2.6,shadow:true});fMind=1.5;fPortals=[{x:200,y:170},{x:1050,y:465}];toast('Joey still has shadow powers. Controls reversed briefly!')}
 if(type===4){fZones.push({x:player.x,y:player.y,radius:145,warn:2,life:3,shadow:false});fClones.push({x:boss.x-50,y:boss.y,life:8});toast('Cartoon nuke summon! Leave the glowing circle.')}
}
function updateNewCombat(dt){
 fShot-=dt;fPortalCD=Math.max(0,fPortalCD-dt);
 if(fShot<=0){fShot=stage===26?2:2.6;if(stage===26){fZones.push({x:70,y:Math.max(100,player.y-65),w:1040,h:130,warn:1.2,life:2.5,shadow:true});fClones.push({x:boss.x,y:boss.y,life:7})}else cannonAttack()}
 for(const b of fBullets){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(distance(b,player)<b.radius+15)hurt()}
 fBullets=fBullets.filter(b=>b.life>0&&b.x>-60&&b.x<1260&&b.y>-60&&b.y<700);
 for(const z of fZones){z.warn-=dt;z.life-=dt;if(z.warn<=0&&((z.radius&&distance(z,player)<z.radius)||(!z.radius&&player.x>z.x&&player.x<z.x+z.w&&player.y>z.y&&player.y<z.y+z.h)))hurt()}
 fZones=fZones.filter(z=>z.life>0);
 for(const c of fClones){const a=Math.atan2(player.y-c.y,player.x-c.x);c.x+=Math.cos(a)*100*dt;c.y+=Math.sin(a)*100*dt;c.life-=dt;if(distance(c,player)<33)hurt()}
 fClones=fClones.filter(c=>c.life>0);
 if(fPortalCD===0&&fPortals.length===2)for(let i=0;i<2;i++)if(distance(player,fPortals[i])<28){const to=fPortals[1-i];player.x=to.x;player.y=to.y;fPortalCD=2;break}
 if(stage===30){fAlly-=dt;if(fAlly<=0){const others=teamHeroes.filter(n=>n!==heroName());others.forEach((name,i)=>{const from={x:100+(i%4)*83,y:160+Math.floor(i/4)*255};fire(from,true)});fAlly=.85}}
}
const sevenUpdate=update;
update=function(dt){
 const before=stage,active=mode==='play',scans=stage===25?items.filter(item=>!item.taken):[];
 const original=keys,reverse=active&&[26,29,30].includes(stage)&&fMind>0;
 if(reverse)keys={...original,a:original.d,d:original.a,w:original.s,s:original.w,arrowleft:original.arrowright,arrowright:original.arrowleft,arrowup:original.arrowdown,arrowdown:original.arrowup};
 sevenUpdate(dt);
 if(reverse){const used=keys;keys=original;if(used.e===false)keys.e=false;fMind=Math.max(0,fMind-dt)}
 if(!active||mode!=='play'||stage!==before||stage<25)return;
 fClock+=dt;
 if(stage===25){const found=scans.find(item=>item.taken);if(found)toast(found.scan)}
 if([26,29,30].includes(stage)){updateNewCombat(dt);if(mode==='play'&&fClock>=(stage===26?18:stage===29?20:28))fDefeat(stage)}
 if(stage===33||stage===34)for(const t of fCreatures){const reach=55+Math.sin(time*1.6+t.seed)*24;if(distance(player,t)<reach&&!isFlying())hurt()}
 if(stage>=25)updateHUD();
};
function drawCannonJoey(x,y,scale=1){
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
 // Exactly 100 cannon tails. Four, at quarter-turn intervals, have giant barrels.
 for(const tail of cannonTails){
  const a=-Math.PI*.95+tail.index/99*Math.PI*1.9,reach=tail.giant?145:85+(tail.index%5)*10;
  const ex=Math.cos(a)*reach,ey=Math.sin(a)*reach*.65;
  ctx.strokeStyle=tail.giant?'#79728e':'#514961';ctx.lineWidth=tail.giant?11:2;
  ctx.beginPath();ctx.moveTo(15,19);ctx.quadraticCurveTo(ex*.6,ey*.45+30,ex,ey);ctx.stroke();
  ctx.save();ctx.translate(ex,ey);ctx.rotate(a);round(-5,tail.giant?-9:-3,tail.giant?32:17,tail.giant?18:6,3,tail.giant?'#a19ab4':'#756b8b');ellipse(tail.giant?27:12,0,tail.giant?3:1.5,tail.giant?7:2,'#211b31');ctx.restore();
 }
 drawJoey(0,0,1);
 round(-25,3,50,34,9,'#5b586b');round(-20,8,40,24,6,'#777085');star(0,21,9,'#c2a4e9');
 // Four paw cannons; each has its own barrel and dark muzzle.
 for(const p of [{x:-37,y:13},{x:28,y:13},{x:-27,y:37},{x:17,y:37}]){round(p.x-4,p.y-6,17,23,4,'#9790a4');ellipse(p.x+4,p.y+16,7,3,'#211d2d')}
 round(-35,-48,70,43,13,'#676073');
 // Two clear eye openings above the face cannon.
 round(-27,-35,22,13,5,'#201b2e');round(5,-35,22,13,5,'#201b2e');ellipse(-16,-28,7,3,'#dfbeff');ellipse(16,-28,7,3,'#dfbeff');
 round(-9,-19,18,31,4,'#aaa0b6');ellipse(0,12,8,4,'#191525');
 // Helmet cannon sits above the ears, distinct from the face cannon.
 round(-11,-75,22,30,4,'#93899f');ellipse(0,-75,11,4,'#221b30');
 ctx.restore();
}
const sevenBackdrop=drawLaterBackdrop;
drawLaterBackdrop=function(){
 if(stage<25){sevenBackdrop();return}
 ctx.fillStyle=stage>=31?'#181c31':'#262039';ctx.fillRect(20,80,1160,485);
 for(let x=25;x<1180;x+=90){round(x,80,6,480,2,'#53506a');round(x,81,80,12,2,'#686079')}
 for(let y=150;y<550;y+=80){ctx.strokeStyle='#a0a6bd18';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(25,y);ctx.lineTo(1175,y);ctx.stroke()}
 if(stage===25){
  round(675,310,330,75,12,'#778b9a');round(695,300,290,30,8,'#c5d5d8');ctx.save();ctx.translate(840,300);ctx.rotate(Math.PI/2);drawJoey(0,0,1.15);ctx.restore();
  for(let i=0;i<3;i++){round(170+i*240,120+(i%2)*250,90,75,8,'#496479');round(185+i*240,133+(i%2)*250,60,35,4,'#abd9d6');star(215+i*240,150+(i%2)*250,10,'#f4d79c')}
 }
 if(stage===31||stage===32){
  for(let i=0;i<5;i++){const x=110+i*235;round(x-62,125,124,170,10,'#4b4c64');round(x-45,143,90,95,8,'#354154');ellipse(x,190,24,29,'#a07eb666');round(x-77,275,154,20,5,'#77728b');ctx.strokeStyle='#a89ab8';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(x-62,140);ctx.lineTo(x-87,190);ctx.lineTo(x-60,235);ctx.moveTo(x+62,140);ctx.lineTo(x+87,190);ctx.lineTo(x+60,235);ctx.stroke()}
 }
 if(stage===33||stage===34){
  for(let i=0;i<5;i++){let x=135+i*235;round(x-60,105,120,230,24,'#384a6266');ctx.strokeStyle='#b1b8e780';ctx.lineWidth=3;ctx.strokeRect(x-57,115,114,208);round(x-67,320,134,22,5,'#6a6480');if(i%2===0)drawTentacleCreature({x,y:230,seed:i,radius:19},.65)}
  ctx.textAlign='center';ctx.fillStyle='#d7bce5';ctx.font='14px sans-serif';ctx.fillText('DESTRUCTION CREATURE LAB · CONTAINMENT ACTIVE',600,605);
 }
};
function drawTentacleCreature(t,opacity=1){
 ctx.save();ctx.globalAlpha=opacity;ctx.translate(t.x,t.y);
 ctx.strokeStyle='#5d3d7b';ctx.lineWidth=11;ctx.lineCap='round';
 for(let i=0;i<7;i++){const a=i*Math.PI*2/7+t.seed,reach=50+Math.sin(time*1.7+t.seed+i)*23;ctx.beginPath();ctx.moveTo(Math.cos(a)*12,Math.sin(a)*12);ctx.bezierCurveTo(Math.cos(a+.5)*reach*.6,Math.sin(a+.5)*reach*.6,Math.cos(a-.5)*reach,Math.sin(a-.5)*reach,Math.cos(a)*reach,Math.sin(a)*reach);ctx.stroke()}
 ellipse(0,0,t.radius,t.radius*.8,'#21192d');ellipse(-8,-3,4,5,'#d4a6ed');ellipse(8,-3,4,5,'#d4a6ed');ctx.restore();
}
const sevenRender=render;
render=function(){
 sevenRender();
 if(stage<25)return;
 for(const z of fZones){ctx.save();ctx.strokeStyle=z.shadow?'#dfb9ff':'#ffdfa8';ctx.fillStyle=z.warn>0?'#cfa2ef22':z.shadow?'#ae7edcbb':'#efb89988';ctx.lineWidth=4;if(z.warn>0)ctx.setLineDash([13,9]);if(z.radius){ctx.beginPath();ctx.arc(z.x,z.y,z.radius,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.textAlign='center';ctx.font='bold 18px sans-serif';ctx.fillStyle='#fff0cc';ctx.fillText(z.warn>0?'BOMB SUMMON':'BOOM',z.x,z.y)}else{ctx.fillRect(z.x,z.y,z.w,z.h);ctx.strokeRect(z.x,z.y,z.w,z.h)}ctx.restore()}
 for(const b of fBullets){ctx.save();ctx.translate(b.x,b.y);ctx.rotate(Math.atan2(b.vy,b.vx));round(-b.radius*1.7,-b.radius,b.radius*3.4,b.radius*2,5,'#b8a1c9');star(-b.radius*2,0,b.radius,'#f6d5a2');ctx.restore()}
 for(const c of fClones){ctx.save();ctx.globalAlpha=.5;ctx.filter='brightness(.2)';bot(c.x,c.y,heroName(),.85);ctx.restore()}
 for(const p of fPortals){ctx.strokeStyle='#b892e5';ctx.lineWidth=6;ctx.beginPath();ctx.ellipse(p.x,p.y,23,40,0,0,Math.PI*2);ctx.stroke()}
 if(stage===30){teamHeroes.filter(n=>n!==heroName()).forEach((name,i)=>{const x=100+(i%4)*83,y=160+Math.floor(i/4)*255;bot(x,y,name,.72);ctx.textAlign='center';ctx.font='10px sans-serif';ctx.fillStyle=heroes[name].color;ctx.fillText(name,x,y+53)});ctx.textAlign='center';ctx.font='13px sans-serif';ctx.fillStyle='#d7c0ee';ctx.fillText('THE WHOLE TEAM · Q TO SWITCH LEADER',310,540)}
 if(stage===28||stage===29||stage===30){ctx.textAlign='center';ctx.font='bold 14px sans-serif';ctx.fillStyle='#ead5fb';ctx.fillText('100 TAIL CANNONS · FOUR GIANT',boss?.x??930,495);ctx.font='12px sans-serif';ctx.fillText('SHADOW ABILITIES: STILL ACTIVE',boss?.x??930,516)}
 if(stage===26&&boss){ctx.strokeStyle='#c79ded';ctx.lineWidth=5;ctx.beginPath();ctx.arc(boss.x,boss.y,110+Math.sin(time*2)*15,0,Math.PI*2);ctx.stroke()}
 for(const t of fCreatures)drawTentacleCreature(t);
};
