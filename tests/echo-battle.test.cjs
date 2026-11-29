const test=require('node:test'),assert=require('node:assert/strict');const {game}=require('./game-harness.cjs');
function enter(g,chapter=56){g.run(`intro(${chapter});begin()`)}
function finishWave(g){g.run('leadEchoBeat()');if(g.run('echoSeries().phase')==='leader')g.run('judgeEchoNow()');let guard=0;while(['opponent','result'].includes(g.run('echoSeries().phase'))&&guard++<100){if(g.run('echoSeries().phase')==='opponent')g.run('judgeEchoNow()');else g.run('nextEchoOpponent()')}assert.ok(guard<100)}
test('Parts 31 and 32 follow the roast tournament and invite the full cast to follow the player',()=>{
 const g=game();assert.equal(g.run('chapters.length'),58);g.element('roast-to-beats').onclick();assert.equal(g.run('stage'),56);assert.equal(g.run('mode'),'echo-battle');assert.equal(g.run('echoSeries().entrants.length'),42);assert.equal(g.element('echo-controls').hidden,false);g.tick();
});
test('the player records note directions, timing and their own words',()=>{
 const g=game();enter(g);g.run('setEchoWords("beep pineapple bop");startEchoRecording();recordEchoTap(0,10);recordEchoTap(2,10.3);recordEchoTap(1,10.8)');assert.equal(g.run('stopEchoRecording()'),false);g.run('recordEchoTap(3,11.2)');assert.equal(g.run('stopEchoRecording()'),true);assert.equal(g.run('echoSeries().pattern.length'),4);assert.ok(Math.abs(g.run('echoSeries().pattern[2].at')-.8)<.00001);g.run('leadEchoBeat()');assert.equal(g.run('echoSeries().pattern[0].word'),'beep');assert.equal(g.run('echoSeries().pattern[1].word'),'pineapple');assert.equal(g.run('echoSeries().phase'),'leader');
});
test('wrong notes, wrong words and late beats eliminate a follower; correct echoes pass',()=>{
 const g=game();enter(g);g.run('starterEchoBeat(120);var pattern=assignEchoWords(echoSeries());var attempt=clonePlayItems(pattern)');assert.equal(g.run('judgeEchoAttempt(pattern,attempt).passed'),true);
 g.run('attempt[1].lane=(attempt[1].lane+1)%4');assert.equal(g.run('judgeEchoAttempt(pattern,attempt).misses'),1);g.run('attempt=clonePlayItems(pattern);attempt[2].word="oops"');assert.equal(g.run('judgeEchoAttempt(pattern,attempt).passed'),false);g.run('attempt=clonePlayItems(pattern);attempt[3].at+=.3');assert.equal(g.run('judgeEchoAttempt(pattern,attempt).passed'),false);g.run('attempt=clonePlayItems(pattern);attempt.pop()');assert.equal(g.run('judgeEchoAttempt(pattern,attempt).misses'),1);
});
test('qualifiers advance only the followers whose actual recorded attempts match',()=>{
 const g=game();enter(g);g.run('starterEchoBeat(100)');finishWave(g);assert.equal(g.run('echoSeries().phase'),'complete');assert.equal(g.run('echoSeries().results.length'),42);assert.ok(g.run('echoSeries().survivors.length')>0);assert.ok(g.run('echoSeries().survivors.length')<42);assert.equal(g.run('echoSeries().survivors.every(id=>echoSeries().results.find(r=>r.id===id).passed)'),true);
 const survivors=Array.from(g.run('echoSeries().survivors'));g.element('echo-to-finals').onclick();assert.equal(g.run('stage'),57);assert.deepEqual(Array.from(g.run('echoSeries().entrants')),survivors);
});
test('final heats eliminate followers permanently and award the Echo Crown once',()=>{
 const g=game();enter(g);g.run('starterEchoBeat(100)');finishWave(g);g.element('echo-to-finals').onclick();let heats=0,previous=100;
 while(g.run('echoSeries().phase')!=='champion'&&heats++<12){if(!g.run('echoSeries().pattern.length'))g.run('starterEchoBeat(160)');finishWave(g);assert.ok(g.run('echoSeries().survivors.length')<=previous);previous=g.run('echoSeries().survivors.length');if(g.run('echoSeries().phase')==='complete')g.run('nextEchoHeat()')}
 assert.ok(heats<12);assert.equal(g.run('echoSeries().phase'),'champion');assert.equal(g.run('echoState.trophies[echoState.leader]'),1);g.run('finishEchoSeries()');assert.equal(g.run('echoState.trophies[echoState.leader]'),1);assert.equal(g.run('playerSave.highest')<53,true);
});
test('normal playback judges an opponent and does not count the same result twice',()=>{
 const g=game();enter(g);g.run('starterEchoBeat(240);leadEchoBeat()');g.tick(400);assert.equal(g.run('echoSeries().phase'),'result');assert.equal(g.run('echoSeries().index'),1);assert.equal(g.run('finishEchoOpponent()'),false);assert.equal(g.run('echoSeries().results.length'),1);
});
test('beat playback pauses and words cannot trigger movement or roast shortcuts',()=>{
 const g=game();enter(g);g.run('starterEchoBeat();leadEchoBeat();pause()');const time=g.run('echoSeries().elapsed');g.tick(30);assert.equal(g.run('echoSeries().elapsed'),time);g.element('go').onclick();assert.equal(g.run('mode'),'echo-battle');
});
test('rhythm words integrate with microphone dictation without automatically starting a performance',()=>{
 const instances=[];class Mic{constructor(){instances.push(this)}start(){this.onstart?.()}abort(){}stop(){this.onend?.()}}
 const g=game({speechRecognition:Mic});enter(g);assert.equal(g.run('startVoiceInput("beat")'),true);instances[0].onresult({results:[[{transcript:'beep bop banana'}]]});assert.equal(g.element('echo-words').value,'beep bop banana');assert.equal(g.run('echoSeries().words'),'beep bop banana');assert.equal(g.run('echoSeries().phase'),'compose');g.run('starterEchoBeat();leadEchoBeat()');assert.equal(g.run('voiceSession'),null);
});
test('rhythm progress saves, eliminated followers remain eliminated, and reload does not request a microphone',()=>{
 const storage=new Map(),g=game({storage});enter(g);g.run('starterEchoBeat(180);leadEchoBeat();judgeEchoNow();judgeEchoNow()');const result=g.run('JSON.stringify(echoSeries().lastResult)'),restored=game({storage});enter(restored);assert.equal(restored.run('echoSeries().phase'),'result');assert.equal(restored.run('JSON.stringify(echoSeries().lastResult)'),result);assert.equal(restored.run('echoSeries().index'),1);assert.equal(restored.run('voiceSession'),null);
});
test('rhythm losses never consume adventure items or trigger Hardcore defeat',()=>{
 const g=game();g.run('equipment.coins=1000000;setAdventureMode("hardcore");equipment.sword=true');enter(g);g.run('starterEchoBeat(200)');finishWave(g);assert.equal(g.run('equipment.sword'),true);assert.equal(g.run('playModes.restartPending'),false);assert.equal(g.run('equipment.coins'),1000000);assert.equal(g.run('typeof oneShotClear'),'undefined');
});
test('every opponent has a distinct opening and rotating replies instead of a repeated catchphrase',()=>{
 const g=game();const first=[];for(const id of g.run('roastCast.map(c=>c.id)')){const replies=[];for(let n=0;n<8;n++)replies.push(g.run(`nextRoastReply(roastById(${JSON.stringify(id)}),roastCast[0],null,"Your loading screen needs an update")`));assert.equal(new Set(replies).size,8,id);first.push(replies[0])}assert.equal(new Set(first).size,43);
});
test('roast reply variety persists between battles and after reload',()=>{
 const storage=new Map(),g=game({storage});g.run('intro(54);begin();startFreeRoast("hero-0","hero-3");submitTypedRoast("Your nap needs a software update")');const reply=g.run('roastScene().history[0].reply');const restored=game({storage});restored.run('intro(54);begin();startFreeRoast("hero-0","hero-3");submitTypedRoast("Your nap needs a software update")');assert.notEqual(restored.run('roastScene().history[0].reply'),reply);
});
test('unsupported and between-turn Speak buttons stay clickable and explain the next step',()=>{
 const g=game();g.run('intro(54);begin()');assert.equal(g.element('roast-voice-button').disabled,false);g.element('roast-voice-button').onclick();assert.ok(g.element('roast-voice-status').textContent.includes('browser tab'));g.run('chooseRoastLine(0)');assert.equal(g.element('roast-voice-button').disabled,false);g.element('roast-voice-button').onclick();assert.ok(g.element('roast-voice-status').textContent.includes('Next exchange'));
});
