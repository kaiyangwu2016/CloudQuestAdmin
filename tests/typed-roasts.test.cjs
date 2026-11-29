const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');const {game}=require('./game-harness.cjs');
function enter(g,chapter=54){g.run(`intro(${chapter});begin()`)}
test('typed roasts work in both parts and freeplay without choosing a preset',()=>{
 for(const chapter of [54,55]){
  const g=game();enter(g,chapter);assert.equal(g.run('submitTypedRoast("Your airplane needs a map to find its own wings.")'),true);
  assert.equal(g.run('roastScene().history[0].source'),'typed');assert.equal(g.run('roastScene().history[0].line'),'Your airplane needs a map to find its own wings.');assert.equal(g.run('roastScene().phase'),'reaction');assert.ok(g.run('roastScene().leftScore')>0);
  g.run('startFreeRoast("hero-3","grok2")');assert.equal(g.run('submitTypedRoast("Version two, same old loading screen!", "Logic")'),true);assert.equal(g.run('roastScene().history[0].style'),'Logic');g.tick();
 }
});
test('a whole match can use typed lines and still commits the winner exactly once',()=>{
 const g=game();enter(g);for(const line of ['Your cape needs its own rescue mission.','Even my loading screen is faster than your plan.','That microphone just requested a new owner.']){assert.equal(g.run(`submitTypedRoast(${JSON.stringify(line)})`),true);assert.equal(g.run('submitTypedRoast("Double click")'),false);g.run('advanceRoastBattle()')}
 assert.equal(g.run('roastScene().phase'),'result');assert.equal(g.run('roastState.qualifiers.index'),1);assert.equal(g.run('roastScene().winner'),g.run('roastScene().left'));assert.equal(g.run('roastScene().history.every(h=>h.source==="typed")'),true);
});
test('blank and oversized input do not spend a turn; short lines and Unicode are accepted',()=>{
 const g=game();enter(g);const before=g.run('JSON.stringify(roastScene())');for(const raw of ['', '   ', 'x'.repeat(241)])assert.equal(g.run(`submitTypedRoast(${JSON.stringify(raw)})`),false);assert.equal(g.run('JSON.stringify(roastScene())'),before);
 assert.equal(g.run('submitTypedRoast("😹 你好, microphone!")'),true);g.run('advanceRoastBattle()');assert.equal(g.run('submitTypedRoast("x")'),true);
});
test('fresh typed lines earn a variety bonus while repeated lines still count',()=>{
 const g=game();enter(g);g.run('submitTypedRoast("lol", "Logic")');assert.equal(g.run('roastScene().history[0].bonus'),2);g.run('advanceRoastBattle();submitTypedRoast("LOL", "Logic")');assert.equal(g.run('roastScene().history[1].bonus'),0);assert.ok(g.run('roastScene().history[1].points')>0);
});
test('all 43 opponents offer 21 distinct preset lines and More choices does not spend a turn',()=>{
 const g=game();enter(g);for(const id of g.run('roastCast.map(c=>c.id)')){
  g.run(`startFreeRoast(${JSON.stringify(id==='hero-0'?'hero-1':'hero-0')},${JSON.stringify(id)})`);const lines=new Set();for(let page=0;page<7;page++){for(const line of g.run('roastChoices().map(c=>c.line)'))lines.add(line);assert.equal(g.run('moreRoastChoices()'),true)}assert.equal(lines.size,21,id);assert.equal(g.run('roastScene().turn'),0);assert.equal(g.run('roastScene().leftScore'),0);
 }
 g.run('chooseRoastLine(0)');assert.equal(g.run('moreRoastChoices()'),false);
});
test('drafts and delivery style survive More choices, menus and reloads',()=>{
 const storage=new Map(),g=game({storage});enter(g);const input=g.element('roast-custom-input');input.value='My unfinished comeback…';input.handlers.input({target:input});g.element('roast-custom-style').onchange({target:{value:'Drama'}});g.run('moreRoastChoices();refreshRoastUI()');assert.equal(input.value,'My unfinished comeback…');g.run('openGameHelp()');g.tick();g.run('closeGameHelp()');g.tick();assert.equal(input.value,'My unfinished comeback…');
 const restored=game({storage});enter(restored);assert.equal(restored.element('roast-custom-input').value,'My unfinished comeback…');assert.equal(restored.element('roast-custom-style').value,'Drama');restored.element('roast-custom-submit').onclick();assert.equal(restored.run('roastScene().history[0].line'),'My unfinished comeback…');
});
test('typed text is displayed literally and never inserted as HTML',()=>{
 const g=game();enter(g);const line='<img src=x onerror="alert(1)"> Your plans need a reboot.';g.run(`submitTypedRoast(${JSON.stringify(line)})`);assert.ok(g.element('roast-spoken').textContent.includes(line));assert.equal(g.element('roast-spoken').innerHTML,'');assert.equal(g.run('roastScene().history[0].line'),line);
});
test('typing handlers isolate game shortcuts and Enter submits instead of advancing the round',()=>{
 const g=game();enter(g);const input=g.element('roast-custom-input');for(const key of ['1','2','3','p','w','a','s','d']){let stopped=false;input.handlers.keydown({key,stopPropagation(){stopped=true},preventDefault(){}});assert.equal(stopped,true);assert.equal(g.run('roastScene().phase'),'choose')}
 input.value='You brought a map and still lost the punchline.';input.handlers.input({target:input});input.handlers.keydown({key:'Enter',stopPropagation(){},preventDefault(){}});assert.equal(g.run('roastScene().phase'),'reaction');assert.equal(g.run('roastScene().turn'),0);
 g.run('advanceRoastBattle()');input.handlers.keydown({key:'Enter',shiftKey:true,stopPropagation(){},preventDefault(){assert.fail('Shift+Enter should keep its normal newline behavior')}});assert.equal(g.run('roastScene().phase'),'choose');
});
test('typed and preset lines can be mixed in the same matchup',()=>{
 const g=game();enter(g);g.run('submitTypedRoast("One little microphone, one giant loading screen.");advanceRoastBattle();moreRoastChoices();chooseRoastLine(1);advanceRoastBattle();submitTypedRoast("That finale needs a restart.");advanceRoastBattle()');assert.equal(g.run('roastScene().phase'),'result');assert.deepEqual(Array.from(g.run('roastScene().history.map(h=>h.source)')),['typed','preset','typed']);
});
test('the own-roast box and more-choice button appear once in the deployed page',()=>{
 const html=fs.readFileSync(__dirname+'/../index.html','utf8');for(const id of ['roast-custom-input','roast-custom-submit','roast-custom-style','roast-more-choices'])assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1);assert.ok(html.includes('maxlength="240"'));
});
