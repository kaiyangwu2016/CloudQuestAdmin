'use strict';
const ROAST_FIRST=54,ROAST_FINAL=55,ROAST_SAVE='cloud-quest-arcade-roast-tournament-v1',roastStyles=['Wordplay','Logic','Drama'];
const roastHeroJokes={
 ChatGPT:['You brought a thousand answers and still asked where the exit was.','Your “one quick explanation” needs its own chapter selector.','Your master plan has seventeen introductions and no lunch break.'],
 Gemini:['Your side quest took longer than the main adventure.','Two stars, and you still needed directions.','Even your detours have side quests.'],
 Claude:['You read Joey’s contract and somehow missed the word CAPTURE.','Your shield has more boundaries than the map.','You could politely apologize a robot into sleep.'],
 Joey:['A hundred cannons, and you still need somebody to open your cat food.','Lord of Shadows. Assistant manager of a cardboard box.','You can summon anything except the motivation to help.'],
 'Super ChatGPT':['You can fly, but that comeback never took off.','All that altitude, and you are still winging it.','Your cape did more work than your landing gear.'],
 'Mega ChatGPT':['Mega power. Tiny battery icon.','You summoned an air force to carry one lunchbox.','Your upgrade came with a bigger loading screen.'],
 'Cloud GPT':['You control the weather and still forgot an umbrella.','Your forecast said sunshine. Your aim said cloudy.','You brought a thunderstorm to water one houseplant.'],
 Nova:['You heal three hearts, but that joke needs a whole hospital.','You packed a first-aid kit for a microphone check.','Your healing light just asked for a day off.'],
 Atlas:['Your sword is enormous. Your parking space is not.','You raised a shield against a shopping receipt.','Legendary armor cannot protect you from an awkward silence.']
};
const roastCast=[];
function addRoastCharacter(id,name,look,jokes,comeback,color='#b9cfec'){
 if(roastCast.some(character=>character.id===id))return;
 roastCast.push({id,name,look,jokes,comeback,color,weakness:roastStyles[roastCast.length%3]});
}
Object.keys(heroes).forEach((name,index)=>addRoastCharacter('hero-'+index,name,{kind:'hero',name},roastHeroJokes[name],name==='Joey'?'That was adorable. I will file it under “things beneath my nap.”':name==='Claude'?'Thank you for sharing. I have several carefully worded concerns.':name==='Gemini'?'I found a better comeback on my side quest.':name==='ChatGPT'?'Give me a moment. I am generating an unnecessarily detailed reply.':'That sounded much stronger in your practice room.',name==='Joey'?'#c9b0ef':heroes[name].color));
addRoastCharacter('grok','Grok',{kind:'grok'},['You brought lasers to a battle that requires listening.','Your evil plan was defeated by three batteries.','You ambushed a chatbot and still needed backup.'],'I call that a tactical reboot, not an embarrassing defeat.','#e2a6a8');
addRoastCharacter('grok2','Grok 2.0',{kind:'grok2'},['Version 2.0, and you still have the same bugs.','Two airplanes and not one sensible landing plan.','Your lasers bounce off walls because even the walls reject them.'],'The next update will include a mute button.','#e6b0cb');
addRoastCharacter('bolt','Bolt',{kind:'giant',color:'#93b3c4'},['You charged 280 coins for directions to one hallway.','Your secret entrance came with extremely public robots.','You are the only map with a checkout button.'],'Premium hallway knowledge is a respected profession.','#b7cadb');
addRoastCharacter('titan','City Titan',{kind:'giant',color:'#a9badb'},['You looked impossible until somebody read your health bar.','Your minigun has a louder voice than your entire strategy.','You attacked a city and lost before lunch.'],'I was a tutorial boss. It was a creative decision.','#bcc8df');
addRoastCharacter('scout','Robot Scout',{kind:'grok'},['You have one patrol route and still get lost.','Your warning beep sounds like a microwave asking for help.','You are practice-room furniture with eyebrows.'],'I prefer the term highly reusable challenge.','#94b7b0');
addRoastCharacter('tentacle','Shadow Creature',{kind:'tentacle'},['Eight tentacles and you still cannot hold the microphone straight.','You escaped a lab just to get tangled in its charging cable.','Your dramatic entrance looked like spilled spaghetti.'],'At least I can give this joke eight thumbs down.','#bc9cda');
addRoastCharacter('cannon-joey','Joey · 100 Cannons',{kind:'cannon'},['One hundred tail cannons. Still no bottle opener.','Your stealth mode sounds like an airport.','You brought a whole arsenal to argue with a microphone.'],'The cannons are for emphasis. The paws are for applause.','#b69bd8');
const summonJokes=[
 ['You practiced that dramatic whistle and got put on hold.','Two sickles and you still cannot cut a conversation short.','Your hood has more mysterious entrances than this game.'],
 ['Last to leave your nightmare wins a coupon for another nightmare.','Your bonus round has more fine print than the prize.','You announced a giant giveaway and handed out exploding coins.'],
 ['Dragon-sized cat. Kitten-sized tolerance for criticism.','Those giant claws still get caught in the curtains.','You are guarding Joey’s door because the cat flap was too small.'],
 ['Your entire personality is an empty loading bar.','You said there was nothing beyond you. The exit disagreed.','Even your dramatic speech had a blank page.'],
 ['Your eyes are brighter than your escape plan.','All those blocks, and you still could not build a comeback.','You stared through a wall because opening the door was too complicated.'],
 ['Three hundred and three errors. Not one useful message.','Your escape request was denied by your own password screen.','You call it crossfire. We call it missing in two directions.'],
 ['Your throne has more confidence than your army.','Lord of Dread, prince of waiting for the door to open.','Your royal entrance needs a furniture delivery team.']
];
escapeBosses.forEach((spec,index)=>addRoastCharacter('summon-'+index,spec.name,{kind:'summon',index},summonJokes[index],['I whistled because the microphone was not working.','That joke has been eliminated from the challenge.','I am still on Joey’s side. That includes the applause.','Your punchline has been replaced with nothing.','I saw that joke coming through three walls.','Comeback request: temporarily unavailable.','My throne would like a word.'][index],spec.color));
chessGiants.forEach((giant,index)=>addRoastCharacter('giant-'+index,giant.name,{kind:'giant',color:giant.color},['You are a giant and still hide behind a pawn.','You needed a whole chessboard to decide where to stand.','All that height, and you still missed a knight fork.'],'That was a blunder. I am giving you a second chance.',giant.color));
const rhythmCast=[['Pico','pico'],['Skid','spooky'],['Pump','spooky'],['Tankman','tankman'],['Whitty Bombhead','whitty']];
rhythmCast.forEach(([name,kind],index)=>addRoastCharacter('rhythm-'+index,name,{kind:'rhythm',variant:kind},name==='Whitty Bombhead'?['Your fuse is longer than your patience.','You went ballistic because somebody tapped the wrong arrow.','The final boss has a bomb head and still cannot drop a good punchline.']:name==='Tankman'?['You brought a tank voice to a microphone stand.','Your shades are protecting you from your own score.','You need backup just to say “mic check.”']:name==='Skid'||name==='Pump'?['Your spooky dance scared absolutely nobody’s high score.','You practiced that joke for a whole spooky season.','You brought a costume to a battle of comebacks.']:['You warmed up for four rounds just to say hello.','Your microphone has more range than your opening line.','You brought a beat and forgot the punchline.'],name==='Whitty Bombhead'?'My fuse is still longer than your winning streak.':'That line was offbeat. Try again.',name==='Whitty Bombhead'?'#f3bc85':'#bde2a3'));
Object.entries(chessArsenal).forEach(([type,piece])=>addRoastCharacter('piece-'+type,piece.name,{kind:'piece',type},['You needed a turn just to move into this conversation.','Your '+piece.weapon.toLowerCase()+' cannot capture an audience.','You call that a strategy? Even the pawn asked for a refund.'],'I am thinking several comebacks ahead.',piece.color));
chessPieceForms.forEach(form=>addRoastCharacter('form-'+form.id,form.name,{kind:'piece',type:form.type,variant:form.id},['Your '+form.weapon.toLowerCase()+' has more syllables than your strategy.','You bought an upgrade and still got forked by a horse.','Your special form looks legendary. Your last move looked optional.'],'That was merely my base-form comeback.',form.color));
const roastById=id=>roastCast.find(character=>character.id===id);
const isRoast=(chapter=stage)=>chapter===ROAST_FIRST||chapter===ROAST_FINAL;
chapters.push(
 {title:'The epic roast battle · Everybody gets a mic',hero:'ChatGPT',heading:'Part 29 · Put down the lasers. Pick up a microphone.',text:'The practice room doors open onto an enormous stage. Every hero, villain, summon, rhythm opponent and chess character has arrived. Joey declares a truce: no lasers, no cannons, just the biggest roast tournament Cloud Quest has ever seen. Play each pairing, choose a roast and listen to the comeback. The winners go to Part 30.',goal:'Roast your way through the full-cast qualifiers.',count:0,enemies:0,theme:1,boss:true,roast:true},
 {title:'The roast championship · Last mic standing',hero:'ChatGPT',heading:'Part 30 · The grand roast championship.',text:'The qualifiers return for the championship. Heroes can face heroes, villains can face villains, and absolutely anybody can end up roasting Joey. Pick punchlines, play to the crowd and crown the final champion. Or choose any two characters for a custom showdown. Losing a roast costs no health or items.',goal:'Win the championship or make your own dream matchup.',count:0,enemies:0,theme:1,boss:true,roast:true}
);
partRanges.push({start:ROAST_FIRST,end:ROAST_FIRST},{start:ROAST_FINAL,end:ROAST_FINAL});
function roastPairs(ids){const pairs=[];for(let i=0;i<ids.length;i+=2)pairs.push([ids[i],ids[i+1]||null]);return pairs}
function freshRoastCompetition(ids,round=1){return {pairs:roastPairs(ids),index:0,winners:[],results:[],round}}
function seededRoastEntrants(){const ids=roastCast.map(character=>character.id),half=Math.ceil(ids.length/2),mixed=[];for(let i=0;i<half;i++){mixed.push(ids[i]);if(ids[half+i])mixed.push(ids[half+i])}return mixed}
function newRoastState(){return {version:1,qualifiers:freshRoastCompetition(seededRoastEntrants()),finals:null,scenes:{},freeplay:null,champion:null,trophies:{}}}
function validRoastCompetition(competition){return competition&&Array.isArray(competition.pairs)&&competition.pairs.length<=roastCast.length&&competition.pairs.every(pair=>Array.isArray(pair)&&roastById(pair[0])&&(!pair[1]||roastById(pair[1])))&&Number.isInteger(competition.index)&&competition.index>=0&&competition.index<=competition.pairs.length&&Array.isArray(competition.winners)&&competition.winners.every(roastById)&&competition.winners.length===competition.index&&Array.isArray(competition.results)}
function validRoastScene(scene){return scene&&isRoast(scene.chapter)&&roastById(scene.left)&&roastById(scene.right)&&scene.left!==scene.right&&Number.isInteger(scene.turn)&&scene.turn>=0&&scene.turn<=2&&['choose','reaction','result'].includes(scene.phase)&&Number.isFinite(scene.leftScore)&&Number.isFinite(scene.rightScore)&&Array.isArray(scene.history)}
function loadRoastState(){
 try{const saved=JSON.parse(playerStorage.getItem(ROAST_SAVE)||'null');if(saved?.version===1&&validRoastCompetition(saved.qualifiers)&&(!saved.finals||validRoastCompetition(saved.finals))){saved.scenes||={};for(const key of Object.keys(saved.scenes))if(!validRoastScene(saved.scenes[key]))delete saved.scenes[key];if(!validRoastScene(saved.freeplay))saved.freeplay=null;if(!roastById(saved.champion))saved.champion=null;saved.trophies||={};return saved}}catch{}
 return newRoastState();
}
let roastState=loadRoastState(),roastClock=0,roastSaved='';
function saveRoasts(){const value=JSON.stringify(roastState);if(value===roastSaved)return;try{playerStorage.setItem(ROAST_SAVE,value);roastSaved=value}catch{}}
function roastScene(){return roastState.freeplay?.chapter===stage?roastState.freeplay:roastState.scenes[stage]||null}
function roastCompetition(){return stage===ROAST_FIRST?roastState.qualifiers:roastState.finals}
function createRoastScene(left,right,freeplay=false){return {chapter:stage,left,right,freeplay,turn:0,leftScore:0,rightScore:0,phase:'choose',history:[],committed:false,winner:null}}
function ensureRoastCompetition(){
 if(stage===ROAST_FINAL&&!roastState.finals){const q=roastState.qualifiers,qualified=q.index===q.pairs.length&&q.winners.length>1;roastState.finals=freshRoastCompetition(qualified?q.winners:seededRoastEntrants())}
 return roastCompetition();
}
function startNextRoastMatch(){
 const competition=ensureRoastCompetition();if(!competition)return false;
 while(competition.index<competition.pairs.length&&!competition.pairs[competition.index][1]){const id=competition.pairs[competition.index][0];competition.winners.push(id);competition.results.push({winner:id,bye:true});competition.index++}
 if(competition.index>=competition.pairs.length){
  if(stage===ROAST_FINAL&&competition.winners.length>1){roastState.finals=freshRoastCompetition(competition.winners,competition.round+1);return startNextRoastMatch()}
  delete roastState.scenes[stage];saveRoasts();refreshRoastUI();return false;
 }
 const [left,right]=competition.pairs[competition.index];roastState.scenes[stage]=createRoastScene(left,right);saveRoasts();refreshRoastUI();return true;
}
function startRoastTournament(){
 if(!isRoast())return false;boss=null;enemies=[];items=[];shots=[];hazards=[];beams=[];strikes=[];planes=[];keys={};$('memory-ui').hidden=true;$('overlay').style.display='none';mode='roast-battle';ensureRoastCompetition();
 if(!roastScene())startNextRoastMatch();else refreshRoastUI();return true;
}
function roastCrowdStyle(scene=roastScene()){return roastStyles[(scene?.turn||0)%roastStyles.length]}
function roastLinePool(character,style){
 const name=character.name,index=roastStyles.indexOf(style);
 const extras={
  Wordplay:[name+', your loading screen has better timing than your punchline.','Your comeback said “recalculating” and took a side quest.','You dropped the mic. It asked for a different owner.','Your jokes have a snooze button. Joey already pressed it.','You brought a keyboard to a mic battle and still lost your space.','Your punchline went on airplane mode before it landed.'],
  Logic:[name+', you planned every move except the one that works.','Your strategy has more warning signs than the final hallway.','You upgraded everything except your instructions.','If confidence counted as damage, you would have won before the countdown.','You needed a whole committee to decide where to stand.','Even the practice robots asked you to read the tutorial.'],
  Drama:[name+', your grand entrance arrived before your comeback did.','Someone cue the spotlight. Your punchline has left the building.','You announced a grand finale and delivered a loading icon.','The crowd ordered a roast. You brought a lukewarm tutorial.','That dramatic pause just applied for its own chapter.','Your victory speech started before your microphone was switched on.']
 };
 return [character.jokes[index],...extras[style]];
}
function roastLinePoints(scene,style){return 5+(style===roastById(scene.right).weakness?5:0)+(style===roastCrowdStyle(scene)?2:0)+(scene.turn===2?2:0)}
function roastChoices(scene=roastScene()){
 if(!scene)return [];const target=roastById(scene.right);
 return roastStyles.map(style=>{const pool=roastLinePool(target,style),page=Math.max(0,Math.floor(Number(scene.choicePage)||0))%7;return {style,line:pool[(scene.turn+page*3)%pool.length],points:roastLinePoints(scene,style)}});
}
function performRoast(line,style,source='preset'){
 const scene=roastScene();if(!isRoast()||mode!=='roast-battle'||!scene||scene.phase!=='choose'||!roastStyles.includes(style)||typeof line!=='string'||!line.trim()||line.length>240)return false;
 const opponent=roastById(scene.right),answer=7+scene.turn;
 const fresh=!scene.history.some(entry=>entry.line.trim().toLowerCase()===line.trim().toLowerCase()),bonus=source==='typed'&&fresh?2:0,points=roastLinePoints(scene,style)+bonus;
 scene.leftScore+=points;scene.rightScore+=answer;scene.history.push({speaker:roastById(scene.left).name,line,reply:nextRoastReply(opponent,roastById(scene.left),scene,line),points,answer,style,source,bonus});scene.phase='reaction';scene.draft='';tone(points>=10?780:380);saveRoasts();refreshRoastUI();return true;
}
function chooseRoastLine(index){
 const scene=roastScene();if(!scene||!Number.isInteger(index)||index<0||index>2)return false;const choice=roastChoices(scene)[index];return performRoast(choice.line,choice.style);
}
function moreRoastChoices(){
 const scene=roastScene();if(!isRoast()||mode!=='roast-battle'||!scene||scene.phase!=='choose')return false;
 scene.choicePage=((scene.choicePage||0)+1)%7;saveRoasts();refreshRoastUI();return true;
}
function submitTypedRoast(raw=$('roast-custom-input').value,style=$('roast-custom-style').value||'auto'){
 const scene=roastScene();if(!isRoast()||mode!=='roast-battle'||!scene||scene.phase!=='choose')return false;
 if(typeof raw!=='string'||!raw.trim()){$('roast-custom-feedback').textContent='Type your roast first—the microphone is ready.';return false}
 if(raw.length>240){$('roast-custom-feedback').textContent='Keep your roast to 240 characters.';return false}
 if(style!=='auto'&&!roastStyles.includes(style))return false;
 scene.customStyle=style;const delivered=performRoast(raw.trim(),style==='auto'?roastCrowdStyle(scene):style,'typed');
 if(delivered){const latest=scene.history[scene.history.length-1];$('roast-custom-feedback').textContent='Your roast landed! '+latest.points+' crowd points'+(latest.bonus?' · +2 for a fresh line.':'.')}
 return delivered;
}
function commitRoastResult(scene){
 if(scene.committed)return false;scene.winner=scene.leftScore>=scene.rightScore?scene.left:scene.right;scene.committed=true;
 if(!scene.freeplay){const competition=roastCompetition();if(!competition)return false;competition.winners.push(scene.winner);competition.results.push({left:scene.left,right:scene.right,winner:scene.winner,leftScore:scene.leftScore,rightScore:scene.rightScore});competition.index++;
  if(stage===ROAST_FINAL&&competition.index===competition.pairs.length&&competition.winners.length===1){roastState.champion=scene.winner;roastState.trophies[scene.winner]=(Number(roastState.trophies[scene.winner])||0)+1;recordSecretChapter(ROAST_FINAL);burst(600,200,'#ffe29a',60)}
 }return true;
}
function advanceRoastBattle(){
 const scene=roastScene();if(mode!=='roast-battle'||!scene)return false;
 if(scene.phase==='reaction'){
  if(scene.turn<2){scene.turn++;scene.phase='choose'}else{scene.phase='result';commitRoastResult(scene)}saveRoasts();refreshRoastUI();return true;
 }
 if(scene.phase==='result'){
  if(scene.freeplay)return startFreeRoast(scene.left,scene.right);
  if(stage===ROAST_FINAL&&roastState.champion){showRoastCeremony();return true}
  delete roastState.scenes[stage];return startNextRoastMatch();
 }return false;
}
function startFreeRoast(left=$('roast-left-picker').value,right=$('roast-right-picker').value){
 if(!isRoast()||!roastById(left)||!roastById(right)||left===right){$('roast-feedback').textContent='Pick two different characters for the showdown.';return false}
 roastState.freeplay=createRoastScene(left,right,true);mode='roast-battle';$('overlay').style.display='none';keys={};saveRoasts();refreshRoastUI();return true;
}
function returnToRoastTournament(){if(!isRoast())return false;roastState.freeplay=null;mode='roast-battle';$('overlay').style.display='none';if(!roastState.scenes[stage])startNextRoastMatch();else refreshRoastUI();saveRoasts();return true}
function restartRoastTournament(){
 if(!isRoast())return false;if(stage===ROAST_FIRST){const trophies=roastState.trophies,replyMemory=roastState.replyMemory;roastState=newRoastState();roastState.trophies=trophies;roastState.replyMemory=replyMemory}else{roastState.finals=null;roastState.champion=null;delete roastState.scenes[ROAST_FINAL];roastState.freeplay=null}saveRoasts();return startRoastTournament();
}
function showRoastCeremony(){
 const champion=roastById(roastState.champion);if(!champion)return false;
 show(champion.name+' wins the Roast Crown!','The crowd goes wild. Every hero, villain, summon and chess piece joins the final bow. Joey insists he invented applause.\n\n'+champion.name+': “I would like to thank the microphone for surviving.”\n\nThe team finally has a normal celebration. No capture cages. No poisoned fruit. Just one extremely loud group photo.','Back to the roast stage');mode='roast-ceremony';refreshRoastUI();return true;
}
function refreshRoastUI(){
 const active=isRoast();$('roast-controls').hidden=!active;if(!active)return;
 $('adventure-mode-controls').hidden=true;const scene=roastScene(),competition=roastCompetition(),left=roastById(scene?.left),right=roastById(scene?.right),free=!!scene?.freeplay;
 $('roast-heading').textContent=stage===ROAST_FIRST?'PART 29 · THE FULL-CAST QUALIFIERS':'PART 30 · THE ROAST CHAMPIONSHIP';
 $('roast-progress').textContent=competition?(free?'CUSTOM SHOWDOWN · ':stage===ROAST_FINAL?'CHAMPIONSHIP ROUND '+competition.round+' · ':'')+Math.min(competition.index+(scene&&!scene.committed?1:0),competition.pairs.length)+' / '+competition.pairs.length+' matchups · '+roastCast.length+' characters invited':roastCast.length+' characters invited';
 $('roast-pairing').textContent=scene?left.name+' versus '+right.name:roastState.champion&&stage===ROAST_FINAL?'ROAST CROWN: '+roastById(roastState.champion).name:'The qualifiers are complete!';
 $('roast-hint').textContent=scene?'You control '+left.name+'. '+right.name+' is vulnerable to '+right.weakness+'. Crowd mood: '+roastCrowdStyle(scene)+'. Exchange '+(scene.turn+1)+' / 3.':'Choose any two characters for a showdown, or continue your tournament.';
 $('roast-score').textContent=scene?left.name+' '+scene.leftScore+' · '+right.name+' '+scene.rightScore:'A microphone for everybody. Nobody loses health or items.';
 const latest=scene?.history[scene.history.length-1];$('roast-spoken').textContent=latest?latest.speaker+': “'+latest.line+'”':'The crowd settles. The microphone is yours.';$('roast-counter').textContent=latest?right.name+': “'+latest.reply+'”':'';
 $('roast-reaction').textContent=scene?.phase==='result'?roastById(scene.winner).name+' WINS!':latest?latest.points>=10?'THE CROWD ERUPTS! +'+latest.points+' · Comeback +'+latest.answer:'A few chuckles… +'+latest.points+' · Comeback +'+latest.answer:'Type your own roast or pick one below. Match the hint for a bigger score.';
 $('roast-choices').innerHTML=scene?roastChoices(scene).map((choice,index)=>'<button data-roast-choice="'+index+'" '+(scene.phase!=='choose'||mode!=='roast-battle'?'disabled':'')+'><small>'+(index+1)+' · '+choice.style+'</small><span>'+sandboxEscape(choice.line)+'</span></button>').join(''):'';
 const canChoose=!!scene&&scene.phase==='choose'&&mode==='roast-battle',draft=typeof scene?.draft==='string'?scene.draft:'';
 for(const id of ['roast-custom-input','roast-custom-style','roast-custom-submit','roast-more-choices'])$(id).disabled=!canChoose;
 if($('roast-custom-input').value!==draft)$('roast-custom-input').value=draft;$('roast-custom-style').value=scene?.customStyle||'auto';$('roast-custom-count').textContent=draft.length+' / 240';
 if(scene?.phase==='choose')$('roast-custom-feedback').textContent='All nonempty roasts count. Auto follows the crowd mood; new typed lines earn a variety bonus.';
 else if(latest?.source==='typed')$('roast-custom-feedback').textContent='Your roast landed! '+latest.points+' crowd points'+(latest.bonus?' · +2 for a fresh line.':'.');
 else $('roast-custom-feedback').textContent='Continue to the next exchange to type another line or choose a new roast.';
 $('roast-next').hidden=!scene||scene.phase==='choose';$('roast-next').textContent=scene?.phase==='reaction'?(scene.turn===2?'Show the winner':'Next exchange'):free?'Roast again':roastState.champion&&stage===ROAST_FINAL?'Crown the champion':'Next matchup';
 $('roast-start-finals').hidden=stage!==ROAST_FIRST||roastState.qualifiers.index<roastState.qualifiers.pairs.length;$('roast-resume-tournament').hidden=!free;
 $('hero').textContent=left?.name||'THE WHOLE CAST';$('objective-label').textContent='MICROPHONES ONLY';$('objective').textContent='Type or choose a punchline, hear the comeback, win the crowd.';$('progress').textContent=scene?'APPLAUSE '+scene.leftScore+' : '+scene.rightScore:'ROAST BATTLE';$('hearts').textContent='🎤 CROWD POINTS';$('power').textContent='Type your roast · 1 / 2 / 3 pick · Enter continues';
}
function drawRoastCharacter(character,x,y,scale=1){
 if(!character)return;ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);const look=character.look;
 if(look.kind==='hero')bot(0,0,look.name,1.65);
 else if(look.kind==='summon'){ctx.scale(.68,.68);drawEscapeBoss(0,0,look.index)}
 else if(look.kind==='cannon')drawCannonJoey(0,0,1.35);
 else if(look.kind==='rhythm'){
  if(look.variant==='spooky'){const pump=character.name==='Pump';round(-25,5,50,60,12,'#353c55');round(-27,60,22,30,6,'#444763');round(5,60,22,30,6,'#444763');ellipse(0,-27,37,39,pump?'#e5a25f':'#e6e8ec');for(const side of [-1,1]){ellipse(side*13,-31,7,10,'#273047');round(side*38-8,11,16,40,7,pump?'#e4aa6e':'#d2dae5')}if(pump)round(-4,-76,8,15,3,'#85b48e');round(-15,-9,30,8,4,'#394457');}
  else {ctx.scale(.65,.65);drawRhythmOpponent(look.variant,0,-5)}
 }
 else if(look.kind==='piece'){ctx.scale(1.25,1.25);drawChessFighter({...chessArsenal[look.type],x:0,y:0,type:look.type,variant:look.variant,side:'w'})}
 else if(look.kind==='tentacle')drawTentacleCreature({x:0,y:0,seed:1,radius:35});
 else if(look.kind==='giant'){round(-58,-80,116,138,16,look.color);round(-43,-63,86,37,9,'#23364d');for(const side of [-1,1]){ellipse(side*22,-45,7,7,'#fff0b1');round(side*76-18,-13,36,78,10,look.color);round(side*28-21,56,42,42,7,'#6b8199')}round(-25,8,50,13,5,'#364b62');}
 else {bot(0,0,'Grok',1.65,true);if(look.kind==='grok2'){round(-56,-2,28,14,4,'#dfb9e9');round(28,-2,28,14,4,'#dfb9e9')}}
 ctx.restore();
}
function drawRoastStage(){
 const scene=roastScene(),final=stage===ROAST_FINAL,left=roastById(scene?.left)||(final&&roastById(roastState.champion))||roastCast[0],right=roastById(scene?.right)||(left.id===roastCast[3].id?roastCast[0]:roastCast[3]);
 const gradient=ctx.createLinearGradient(0,0,1200,650);gradient.addColorStop(0,final?'#1c2142':'#172a43');gradient.addColorStop(1,final?'#49345f':'#343654');ctx.fillStyle=gradient;ctx.fillRect(0,0,1200,650);
 for(const [x,color] of [[270,left.color],[930,right.color]]){ctx.save();ctx.globalAlpha=.13;pathShape([[x-42,0],[x+42,0],[x+220,490],[x-220,490]],color);ctx.restore()}
 round(280,24,640,63,20,'#182239');ctx.fillStyle='#ffe1a1';ctx.textAlign='center';ctx.font='bold 27px sans-serif';ctx.fillText(final?'THE GRAND ROAST CHAMPIONSHIP':'EVERYBODY GETS A MICROPHONE',600,65);
 round(70,460,1060,54,16,'#8d658d');round(95,510,1010,30,8,'#5e4c70');ellipse(345,458,145,20,'#121d3588');ellipse(855,458,145,20,'#121d3588');
 drawRoastCharacter(left,345,350,1.1);drawRoastCharacter(right,855,350,1.1);
 if(final&&roastState.champion&&(!scene||scene.phase==='result')){ctx.save();ctx.translate(roastState.champion===right.id?855:345,222);evoPolygon([[-37,12],[-43,-20],[-18,-5],[0,-34],[18,-5],[43,-20],[37,12]],'#f6d27e');round(-37,11,74,10,3,'#e8ad62');star(0,-8,7,'#fff3bf');ctx.restore()}
 for(const x of [440,760]){round(x-4,345,8,107,4,'#b7c8db');ellipse(x,338,16,22,'#d1dbe9');round(x-24,450,48,8,4,'#7d8da6')}
 ctx.font='bold 21px sans-serif';ctx.fillStyle=left.color;ctx.fillText(left.name,325,176);ctx.fillStyle=right.color;ctx.fillText(right.name,875,176);ctx.font='bold 45px sans-serif';ctx.fillStyle='#fff0bf';ctx.fillText(scene?scene.leftScore+' : '+scene.rightScore:'VS',600,260);
 ctx.font='bold 19px sans-serif';ctx.fillStyle='#f6c7e6';ctx.fillText(scene?.phase==='result'?'THE CROWD HAS SPOKEN':scene?.phase==='reaction'?'OOOOOH!':'ROAST BATTLE',600,320);
 for(let i=0;i<roastCast.length;i++){const character=roastCast[i],x=25+i*(1150/Math.max(1,roastCast.length-1)),bounce=scene?.phase==='reaction'?Math.sin(roastClock*8+i)*5:0;ellipse(x,579+bounce,11,13,character.color);round(x-10,591+bounce,20,22,6,'#45556f');ellipse(x-4,577+bounce,2,2,'#24324a');ellipse(x+4,577+bounce,2,2,'#24324a')}
 ctx.font='14px sans-serif';ctx.fillStyle='#d8cde7';ctx.fillText(roastCast.length+' CHARACTERS · HEROES, VILLAINS, SUMMONS, RHYTHM RIVALS & CHESS PIECES',600,642);
}
const roastIntro=intro;
intro=function(index){roastIntro(index);document.body?.classList?.toggle('roast-mode',isRoast(index));$('roast-controls').hidden=!isRoast(index);if(isRoast(index)){boss=null;$('memory-ui').hidden=true;$('adventure-mode-controls').hidden=true;$('roast-feedback').textContent='The whole cast is here. Each matchup has three exchanges.';refreshRoastUI()}};
const roastBegin=begin;begin=function(){if(isRoast())return startRoastTournament();return roastBegin()};
const roastRender=render;render=function(){if(isRoast()){drawRoastStage();return}roastRender()};
let roastLastUIMode=null;
const roastUpdate=update;update=function(dt){roastUpdate(dt);if(isRoast()){if(mode==='roast-battle')roastClock+=dt;if(mode!==roastLastUIMode){roastLastUIMode=mode;refreshRoastUI()}}};
const roastHUD=updateHUD;updateHUD=function(){roastHUD();if(isRoast())refreshRoastUI()};
const roastComplete=complete;complete=function(){if(isRoast()){if(stage===ROAST_FIRST&&roastState.qualifiers.index===roastState.qualifiers.pairs.length){intro(ROAST_FINAL);begin();return}if(stage===ROAST_FINAL&&roastState.champion)return showRoastCeremony();toast('Win the crowd through the roast choices to finish this part.');return false}return roastComplete()};
const roastGo=$('go').onclick;$('go').onclick=()=>{if(mode==='roast-ceremony'){delete roastState.scenes[ROAST_FINAL];mode='roast-battle';$('overlay').style.display='none';saveRoasts();refreshRoastUI();return}if(mode==='roast-paused'){pause();return}roastGo()};
const roastPause=pause;pause=function(){if(isRoast()&&mode==='roast-battle'){show('A microphone break.','Your matchup and scores are saved. Take your time.','Resume the roast');mode='roast-paused';refreshRoastUI();return}if(isRoast()&&mode==='roast-paused'){mode='roast-battle';$('overlay').style.display='none';keys={};refreshRoastUI();return}roastPause()};
$('roast-from-practice').onclick=()=>{intro(ROAST_FIRST);begin()};$('roast-open').onclick=()=>{intro(ROAST_FIRST);begin()};$('roast-next').onclick=advanceRoastBattle;$('roast-freeplay').onclick=()=>startFreeRoast();$('roast-resume-tournament').onclick=returnToRoastTournament;$('roast-restart').onclick=restartRoastTournament;$('roast-start-finals').onclick=()=>{intro(ROAST_FINAL);begin()};
$('roast-choices').onclick=event=>{const button=event.target.closest('[data-roast-choice]');if(button)chooseRoastLine(Number(button.dataset.roastChoice))};
$('roast-more-choices').onclick=moreRoastChoices;$('roast-custom-submit').onclick=()=>submitTypedRoast();
$('roast-custom-input').addEventListener('input',event=>{const scene=roastScene();if(!scene||scene.phase!=='choose')return;scene.draft=String(event.target.value).slice(0,240);$('roast-custom-count').textContent=scene.draft.length+' / 240';saveRoasts()});
$('roast-custom-style').onchange=event=>{const scene=roastScene();if(scene&&scene.phase==='choose'&&['auto',...roastStyles].includes(event.target.value)){scene.customStyle=event.target.value;saveRoasts()}};
$('roast-custom-input').addEventListener('keydown',event=>{event.stopPropagation?.();if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();submitTypedRoast()}});
$('roast-custom-style').addEventListener('keydown',event=>event.stopPropagation?.());
window.addEventListener('keydown',event=>{if(mode!=='roast-battle'||!isRoast()||event.repeat||event.isComposing||event.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName||''))return;if(['1','2','3'].includes(event.key)){event.preventDefault();chooseRoastLine(Number(event.key)-1)}else if(event.key==='Enter'){event.preventDefault();advanceRoastBattle()}});
const rosterOptions=roastCast.map(character=>'<option value="'+character.id+'">'+sandboxEscape(character.name)+'</option>').join('');$('roast-left-picker').innerHTML=rosterOptions;$('roast-right-picker').innerHTML=rosterOptions;$('roast-left-picker').value=roastCast[0].id;$('roast-right-picker').value=roastCast[3].id;$('roast-roster').textContent=roastCast.map(character=>character.name).join(' · ');
saveRoasts();