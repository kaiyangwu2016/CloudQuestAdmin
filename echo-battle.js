'use strict';
const ECHO_QUALIFIERS=56,ECHO_FINALS=57,ECHO_SAVE='cloud-quest-arcade-echo-tournament-v1',echoGlyphs=['←','↓','↑','→'],echoSyllables=['beep','bop','boop','yeah'];
const isEcho=(chapter=stage)=>chapter===ECHO_QUALIFIERS||chapter===ECHO_FINALS;
chapters.push(
 {title:'You lead. They follow. · Beat qualifiers',hero:'ChatGPT',heading:'Part 31 · Your words. Your rhythm.',text:'The roast stage becomes a rhythm arena. This time YOU lead the song. Speak or type your words, tap a rhythm with the four pads, and let the entire cast try to copy it. A wrong word, wrong note or missed beat eliminates the follower. Everyone who matches your pattern advances to Part 32. You qualify by performing the lead beat.',goal:'Create a beat. Eliminate followers who cannot copy it.',count:0,enemies:0,theme:1,boss:true,echo:true},
 {title:'The final echo · Rhythm championship',hero:'ChatGPT',heading:'Part 32 · Only the winners return.',text:'The successful followers return for the finals. Lead a new beat each heat. Anyone who makes a mistake is eliminated from the next heat. Your lead performer stays on stage, and the remaining cast must keep up until there is one champion. If nobody copied your qualifier beat, perform a victory encore to claim the crown.',goal:'Lead the final heats and earn the Echo Crown.',count:0,enemies:0,theme:1,boss:true,echo:true}
);
partRanges.push({start:ECHO_QUALIFIERS,end:ECHO_QUALIFIERS},{start:ECHO_FINALS,end:ECHO_FINALS});
const echoWord=word=>String(word||'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
function echoHash(text){let hash=2166136261;for(const char of String(text))hash=Math.imul(hash^char.charCodeAt(0),16777619)>>>0;return hash}
function freshEchoSeries(ids,heat=1){return {entrants:ids,index:0,survivors:[],results:[],pattern:[],words:'',heat,phase:'compose',elapsed:0,played:0,recording:false,recordStart:null,attempt:null,lastResult:null,complete:false,awarded:false}}
function newEchoState(leader='hero-0'){return {version:1,leader,qualifiers:freshEchoSeries(roastCast.map(c=>c.id).filter(id=>id!==leader)),finals:null,trophies:{}}}
function validEchoPattern(pattern){return Array.isArray(pattern)&&pattern.length<=16&&pattern.every((note,index)=>note&&Number.isInteger(note.lane)&&note.lane>=0&&note.lane<4&&Number.isFinite(note.at)&&note.at>=0&&note.at<=32&&(index===0||note.at>=pattern[index-1].at))}
function validEchoSeries(series){return series&&Array.isArray(series.entrants)&&series.entrants.length<=roastCast.length&&series.entrants.every(roastById)&&Number.isInteger(series.index)&&series.index>=0&&series.index<=series.entrants.length&&Array.isArray(series.survivors)&&series.survivors.every(roastById)&&Array.isArray(series.results)&&validEchoPattern(series.pattern)&&typeof series.words==='string'&&series.words.length<=160&&['compose','leader','opponent','result','complete','champion'].includes(series.phase)}
function loadEchoState(){try{const saved=JSON.parse(playerStorage.getItem(ECHO_SAVE)||'null');if(saved?.version===1&&roastById(saved.leader)&&validEchoSeries(saved.qualifiers)&&(!saved.finals||validEchoSeries(saved.finals))){saved.trophies||={};for(const series of [saved.qualifiers,saved.finals].filter(Boolean)){series.recording=false;if(['leader','opponent'].includes(series.phase)){series.elapsed=0;series.played=0}}return saved}}catch{}return newEchoState()}
let echoState=loadEchoState(),echoClock=0,echoLit=-1,echoFlash=0;
function saveEchoBattle(){try{playerStorage.setItem(ECHO_SAVE,JSON.stringify(echoState))}catch{}}
function echoSeries(){return stage===ECHO_QUALIFIERS?echoState.qualifiers:stage===ECHO_FINALS?echoState.finals:null}
function ensureEchoFinals(){
 if(stage===ECHO_FINALS&&!echoState.finals){const q=echoState.qualifiers,ids=q.complete?q.survivors:roastCast.map(c=>c.id).filter(id=>id!==echoState.leader);echoState.finals=freshEchoSeries(ids);echoState.finals.words=q.words}
 return echoSeries();
}
function echoMessage(message){$('echo-feedback').textContent=message;return message}
function beginEchoBattle(){
 if(!isEcho())return false;ensureEchoFinals();boss=null;enemies=[];items=[];shots=[];hazards=[];beams=[];strikes=[];planes=[];keys={};mode='echo-battle';$('overlay').style.display='none';$('memory-ui').hidden=true;refreshEchoUI();return true;
}
function setEchoWords(words){const series=echoSeries();if(!series||series.phase!=='compose')return false;series.words=String(words).slice(0,160);saveEchoBattle();return true}
function startEchoRecording(){
 const series=echoSeries();if(!series||mode!=='echo-battle'||series.phase!=='compose')return false;
 series.pattern=[];series.recording=true;series.recordStart=null;saveEchoBattle();refreshEchoUI();echoMessage('Tap 4–16 notes with the pads, WASD or arrows. Your tap spacing sets the rhythm.');return true;
}
function recordEchoTap(lane,at=echoClock){
 const series=echoSeries();if(!series||mode!=='echo-battle'||series.phase!=='compose'||!Number.isInteger(lane)||lane<0||lane>3||!Number.isFinite(at))return false;
 if(!series.recording)startEchoRecording();if(series.pattern.length>=16)return false;
 if(series.recordStart===null)series.recordStart=at;
 const previous=series.pattern[series.pattern.length-1],time=previous?Math.max(previous.at+.12,Math.min(previous.at+2,at-series.recordStart)):0;
 series.pattern.push({lane,at:time,word:echoSyllables[lane]});if(series.pattern.length===16)series.recording=false;echoLit=lane;echoFlash=.16;tone(300+lane*110);saveEchoBattle();refreshEchoUI();return true;
}
function stopEchoRecording(){const series=echoSeries();if(!series)return false;if(series.pattern.length<4){series.recording=true;echoMessage('Keep tapping until you have at least four notes.');return false}series.recording=false;saveEchoBattle();refreshEchoUI();echoMessage('Your beat is ready. Press Let them follow.');return true}
function starterEchoBeat(bpm=Number($('echo-bpm').value)||100){
 const series=echoSeries();if(!series||mode!=='echo-battle'||series.phase!=='compose')return false;const interval=60/Math.max(60,Math.min(240,bpm));series.pattern=[0,1,2,3,2,1,0,3].map((lane,index)=>({lane,at:index*interval,word:echoSyllables[lane]}));series.recording=false;saveEchoBattle();refreshEchoUI();echoMessage('Starter rhythm loaded. Add your words, or press Record to make a different rhythm.');return true;
}
function assignEchoWords(series){const words=series.words.trim().split(/\s+/).filter(Boolean),count=series.pattern.length;return series.pattern.map((note,index)=>({...note,word:!words.length?echoSyllables[note.lane]:words.length>count?words.slice(Math.floor(index*words.length/count),Math.floor((index+1)*words.length/count)).join(' '):words[index%words.length]}))}
function buildEchoAttempt(character,pattern,heat=1){
 const gaps=pattern.slice(1).map((note,index)=>note.at-pattern[index].at),average=gaps.reduce((sum,gap)=>sum+gap,0)/Math.max(1,gaps.length),spread=gaps.reduce((sum,gap)=>sum+Math.abs(gap-average),0);
 const difficulty=pattern.length*3+new Set(pattern.map(note=>note.lane)).size*3+Math.max(0,.45-average)*180+spread*15+(heat-1)*16;
 const skill=18+echoHash(character.id)%55+(character.name==='Whitty Bombhead'?24:character.name==='Joey'?20:0),pressure=Math.max(0,difficulty-skill),seed=character.id+'|'+heat+'|'+pattern.map(note=>note.lane+':'+note.at.toFixed(2)+':'+note.word).join(',');
 return pattern.map((note,index)=>{const hash=echoHash(seed+'|'+index),fault=hash%100<Math.min(90,pressure*2)+(hash%29===0?8:0),jitter=((hash%201)-100)/100*(.03+pressure*.006);return {lane:fault&&hash%3===0?(note.lane+1)%4:note.lane,at:Math.max(0,note.at+jitter+(fault&&hash%3===1?.24:0)),word:fault&&hash%3===2?'oops':note.word}});
}
function judgeEchoAttempt(pattern,attempt,tolerance=.16){
 let misses=Math.max(0,attempt.length-pattern.length),timingError=0;const details=[];
 for(let i=0;i<pattern.length;i++){const wanted=pattern[i],actual=attempt[i],error=actual?Math.abs(wanted.at-actual.at):1,correct=!!actual&&wanted.lane===actual.lane&&echoWord(wanted.word)===echoWord(actual.word)&&error<=tolerance;if(!correct)misses++;timingError+=error;details.push({correct,error,index:i})}
 return {passed:misses===0,misses,accuracy:Math.max(0,Math.round(100*(pattern.length-misses)/Math.max(1,pattern.length))),timingError:timingError/Math.max(1,pattern.length),details};
}
function leadEchoBeat(){
 const series=echoSeries();if(!series||mode!=='echo-battle'||series.phase!=='compose')return false;if(series.pattern.length<4){echoMessage('Record at least four notes, or load the starter beat first.');return false}
 if(voiceSession?.target==='beat')stopVoiceInput();series.pattern=assignEchoWords(series);series.recording=false;series.phase='leader';series.elapsed=0;series.played=0;series.index=0;series.survivors=[];series.results=[];series.lastResult=null;saveEchoBattle();refreshEchoUI();return true;
}
function finishEchoSeries(){
 const series=echoSeries();if(!series)return false;series.complete=true;
 if(stage===ECHO_FINALS&&!series.survivors.length){series.phase='champion';if(!series.awarded){series.awarded=true;echoState.trophies[echoState.leader]=(Number(echoState.trophies[echoState.leader])||0)+1;recordSecretChapter(ECHO_FINALS)}echoMessage(roastById(echoState.leader).name+' wins the Echo Crown! Nobody could keep up with your final beat.')}
 else{series.phase='complete';echoMessage(stage===ECHO_QUALIFIERS?(series.survivors.length+1)+' performers qualified for Part 32, including your lead performer.':(series.survivors.length+1)+' performers remain. Lead a new beat in the next heat.')}
 saveEchoBattle();refreshEchoUI();return true;
}
function startEchoOpponent(){
 const series=echoSeries();if(!series||series.index>=series.entrants.length)return finishEchoSeries();const character=roastById(series.entrants[series.index]);series.attempt=buildEchoAttempt(character,series.pattern,series.heat);series.phase='opponent';series.elapsed=0;series.played=0;saveEchoBattle();refreshEchoUI();return true;
}
function finishEchoOpponent(){
 const series=echoSeries();if(!series||series.phase!=='opponent'||!series.attempt)return false;
 const id=series.entrants[series.index],judgment=judgeEchoAttempt(series.pattern,series.attempt);series.lastResult={id,...judgment};series.results.push(series.lastResult);if(judgment.passed)series.survivors.push(id);series.index++;series.phase='result';saveEchoBattle();refreshEchoUI();return judgment;
}
function nextEchoOpponent(){const series=echoSeries();if(!series||mode!=='echo-battle'||series.phase!=='result')return false;return startEchoOpponent()}
function judgeEchoNow(){const series=echoSeries();if(!series||mode!=='echo-battle')return false;if(series.phase==='leader')return startEchoOpponent();if(series.phase==='opponent')return finishEchoOpponent();return false}
function nextEchoHeat(){
 const previous=echoState.finals;if(stage!==ECHO_FINALS||!previous||previous.phase!=='complete')return false;const series=freshEchoSeries([...previous.survivors],previous.heat+1);series.words=previous.words;series.pattern=clonePlayItems(previous.pattern);echoState.finals=series;saveEchoBattle();refreshEchoUI();return true;
}
function resetEchoTournament(leader=$('echo-leader').value||echoState.leader){if(!roastById(leader))return false;if(voiceSession?.target==='beat')stopVoiceInput();const trophies=echoState.trophies;echoState=newEchoState(leader);echoState.trophies=trophies;ensureEchoFinals();mode='echo-battle';saveEchoBattle();refreshEchoUI();return true}
function refreshEchoUI(){
 const active=isEcho();$('echo-controls').hidden=!active;if(!active)return;const series=ensureEchoFinals(),compose=series.phase==='compose',current=roastById(series.entrants[series.index]),leader=roastById(echoState.leader);
 $('adventure-mode-controls').hidden=true;$('echo-title').textContent=stage===ECHO_QUALIFIERS?'PART 31 · YOU LEAD. THEY FOLLOW.':'PART 32 · THE FINAL ECHO';$('echo-summary').textContent=leader.name+' leads · '+series.index+' / '+series.entrants.length+' followers judged · Heat '+series.heat;
 $('echo-phase').textContent=series.phase==='champion'?leader.name+' WINS THE ECHO CROWN!':series.phase==='leader'?'YOUR LEAD PERFORMANCE':series.phase==='opponent'?current.name+' IS COPYING YOU':series.phase==='result'?roastById(series.lastResult.id).name+(series.lastResult.passed?' MATCHED IT · QUALIFIED':' MISSED THE BEAT · ELIMINATED'):series.phase==='complete'?'THE HEAT IS COMPLETE':'CREATE YOUR WORDS AND RHYTHM';
 if($('echo-words').value!==series.words)$('echo-words').value=series.words;$('echo-words').disabled=!compose;$('echo-leader').value=echoState.leader;$('echo-leader').disabled=!compose||stage===ECHO_FINALS||echoState.qualifiers.index>0;
 for(const id of ['echo-record','echo-record-stop','echo-starter','echo-lead','echo-bpm'])$(id).disabled=!compose||mode!=='echo-battle';
 for(let lane=0;lane<4;lane++)$('echo-pad-'+lane).disabled=!compose||mode!=='echo-battle';
 $('echo-record').textContent=series.recording?'Recording · tap the pads':'Record my rhythm';$('echo-pattern').textContent=series.pattern.length?series.pattern.map(note=>echoGlyphs[note.lane]+' '+note.at.toFixed(2)+'s').join(' · '):'No beat yet. Tap 4–16 notes, or use a starter beat.';
 $('echo-judge-now').hidden=!['leader','opponent'].includes(series.phase);$('echo-next').hidden=series.phase!=='result';$('echo-to-finals').hidden=stage!==ECHO_QUALIFIERS||series.phase!=='complete';$('echo-next-heat').hidden=stage!==ECHO_FINALS||series.phase!=='complete';
 $('echo-qualified').textContent='Qualified: '+[leader.name,...series.survivors.map(id=>roastById(id).name)].join(' · ');$('echo-eliminated').textContent='Eliminated: '+(series.results.filter(result=>!result.passed).map(result=>roastById(result.id).name).join(' · ')||'Nobody yet.');
 if(series.lastResult)$('echo-result').textContent=roastById(series.lastResult.id).name+' · '+series.lastResult.accuracy+'% notes matched · '+series.lastResult.misses+' mistakes';else $('echo-result').textContent='A follower must match every word, direction and beat. Any mistake eliminates that follower.';
 $('hero').textContent=leader.name;$('power').textContent='You compose · The cast follows';$('hearts').textContent='♫ RHYTHM POINTS';$('objective-label').textContent='WORDS + NOTES + TIMING';$('objective').textContent='Speak or type the words, tap your beat, then let the cast follow.';$('progress').textContent=series.phase==='champion'?'ECHO CHAMPION':(series.survivors.length+1)+' QUALIFIED';refreshVoiceButtons();
}
function playEchoNote(note,correct=true){echoLit=note.lane;echoFlash=.18;$('echo-current-word').textContent=note.word+(correct?'':' · MISS!');tone(correct?300+note.lane*110:130)}
function drawEchoStage(){
 const series=echoSeries(),leader=roastById(echoState.leader),opponent=roastById(series?.phase==='result'?series.lastResult?.id:series?.entrants[Math.min(series.index,series.entrants.length-1)]),final=stage===ECHO_FINALS;ctx.fillStyle=final?'#28213d':'#192b42';ctx.fillRect(0,0,1200,650);
 for(let i=0;i<9;i++)round(35+i*145,90,80,5,2,i%2?'#bc9be744':'#98dbde44');round(80,465,1040,55,15,'#615277');
 ctx.textAlign='center';ctx.font='bold 28px sans-serif';ctx.fillStyle='#f7dda1';ctx.fillText(final?'PART 32 · THE FINAL ECHO':'PART 31 · YOU SET THE BEAT',600,53);
 drawRoastCharacter(leader,280,360,1.05);if(opponent)drawRoastCharacter(opponent,920,360,1.05);ctx.font='bold 20px sans-serif';ctx.fillStyle='#d5e9fa';ctx.fillText(leader.name,280,175);if(opponent)ctx.fillText(opponent.name,920,175);
 for(let lane=0;lane<4;lane++){const lit=lane===echoLit&&echoFlash>0;round(405+lane*100,235,85,95,15,lit?'#e3b9f2':'#38536c');ctx.font='bold 48px sans-serif';ctx.fillStyle=lit?'#23334a':'#d7e9f5';ctx.fillText(echoGlyphs[lane],447+lane*100,299)}
 ctx.font='bold 19px sans-serif';ctx.fillStyle='#e0c5f0';ctx.fillText(series?.phase==='opponent'?'FOLLOWER’S TURN':series?.phase==='leader'?'YOUR LEAD BEAT':series?.phase==='champion'?'ECHO CROWN EARNED':series?.phase==='result'?(series.lastResult.passed?'PERFECT ECHO · QUALIFIED':'MISSED THE BEAT · ELIMINATED'):'SPEAK THE WORDS · TAP THE RHYTHM',600,390);
 if(series){const length=Math.max(1,(series.pattern[series.pattern.length-1]?.at||0)+.8);round(360,425,480,9,4,'#35445e');round(360,425,480*Math.min(1,series.elapsed/length),9,4,'#b9dfcb')}
 ctx.font='16px sans-serif';ctx.fillStyle='#c5dfdf';ctx.fillText('A WRONG WORD, NOTE OR TIMING MEANS ELIMINATION',600,594);
}
const echoIntro=intro;intro=function(index){echoIntro(index);document.body?.classList?.toggle('echo-mode',isEcho(index));$('echo-controls').hidden=!isEcho(index);if(isEcho(index)){ensureEchoFinals();boss=null;refreshEchoUI()}};
const echoBegin=begin;begin=function(){if(isEcho())return beginEchoBattle();return echoBegin()};
const echoRender=render;render=function(){if(isEcho()){drawEchoStage();return}echoRender()};
const echoUpdate=update;update=function(dt){
 echoUpdate(dt);if(!isEcho()||mode!=='echo-battle')return;echoClock+=dt;echoFlash=Math.max(0,echoFlash-dt);const series=echoSeries();if(!['leader','opponent'].includes(series.phase))return;
 series.elapsed+=dt;const notes=series.phase==='leader'?series.pattern:series.attempt;
 while(series.played<notes.length&&series.elapsed>=notes[series.played].at+.25){const index=series.played,note=notes[index],wanted=series.pattern[index],correct=series.phase==='leader'||note.lane===wanted.lane&&echoWord(note.word)===echoWord(wanted.word)&&Math.abs(note.at-wanted.at)<=.16;playEchoNote(note,correct);series.played++}
 if(series.elapsed>(Math.max(series.pattern[series.pattern.length-1]?.at||0,notes[notes.length-1]?.at||0)+.9)){if(series.phase==='leader')startEchoOpponent();else finishEchoOpponent()}
};
const echoHUD=updateHUD;updateHUD=function(){echoHUD();if(isEcho())refreshEchoUI()};
const echoPause=pause;pause=function(){if(isEcho()&&mode==='echo-battle'){show('Beat break.','Your rhythm and tournament results are saved.','Resume the beat');mode='echo-paused';return}if(isEcho()&&mode==='echo-paused'){mode='echo-battle';$('overlay').style.display='none';keys={};refreshEchoUI();return}echoPause()};
const echoGo=$('go').onclick;$('go').onclick=()=>{if(mode==='echo-paused'){pause();return}echoGo()};
const echoComplete=complete;complete=function(){if(isEcho()){const series=echoSeries();if(stage===ECHO_QUALIFIERS&&series.complete){intro(ECHO_FINALS);begin();return true}echoMessage('Finish the beat-following heat to advance.');return false}return echoComplete()};
$('echo-open').onclick=()=>{intro(ECHO_QUALIFIERS);begin()};$('roast-to-beats').onclick=()=>{intro(ECHO_QUALIFIERS);begin()};$('echo-to-finals').onclick=()=>{intro(ECHO_FINALS);begin()};$('echo-next-heat').onclick=nextEchoHeat;$('echo-record').onclick=startEchoRecording;$('echo-record-stop').onclick=stopEchoRecording;$('echo-starter').onclick=()=>starterEchoBeat();$('echo-lead').onclick=leadEchoBeat;$('echo-next').onclick=nextEchoOpponent;$('echo-judge-now').onclick=judgeEchoNow;$('echo-reset').onclick=()=>resetEchoTournament();$('echo-leader').onchange=event=>resetEchoTournament(event.target.value);
$('echo-words').addEventListener('input',event=>setEchoWords(event.target.value));$('echo-words').addEventListener('keydown',event=>event.stopPropagation?.());$('echo-leader').addEventListener('keydown',event=>event.stopPropagation?.());$('echo-bpm').addEventListener('keydown',event=>event.stopPropagation?.());
for(let lane=0;lane<4;lane++)$('echo-pad-'+lane).onclick=()=>recordEchoTap(lane);
window.addEventListener('keydown',event=>{if(!isEcho()||mode!=='echo-battle'||event.repeat||/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName||''))return;const lane={a:0,arrowleft:0,s:1,arrowdown:1,w:2,arrowup:2,d:3,arrowright:3}[event.key.toLowerCase()];if(lane!==undefined){event.preventDefault();recordEchoTap(lane)}});
registerVoiceTarget('beat',{input:'echo-words',button:'echo-voice-button',status:'echo-voice-status',limit:160,label:'Speak my beat words',noun:'beat words',submitLabel:'Let them follow.',canEdit:()=>isEcho()&&mode==='echo-battle'&&echoSeries()?.phase==='compose',context:()=>echoSeries(),onText:setEchoWords});
$('echo-leader').innerHTML=roastCast.map(character=>'<option value="'+character.id+'">'+sandboxEscape(character.name)+'</option>').join('');