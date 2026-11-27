const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {game}=require('./game-harness.cjs');

test('the shipped release excludes private modules, tools and hidden controls',()=>{
 const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const shipped=fs.readdirSync(root).filter(f=>/\.(html|js)$/.test(f));
 const source=shipped.map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
 for(const forbidden of ['millionPerSecond','armoryState','ownerSpawn','ownerSandbox','equipAllEvolutions','oneShotClear','destroyEvolutionLevel','openEndingChest','friendlyBoats'])assert.equal(source.includes(forbidden),false,forbidden);
 for(const file of ['armory-glitches.js','ending-tickets.js','ending-evolutions.js','stacked-loadout.js','chess-workshop.js','chess-custom-powers.js'])assert.equal(fs.existsSync(path.join(root,file)),false,file);
 for(const match of source.matchAll(/\$\('([^']+)'\)/g))assert.ok(html.includes('id="'+match[1]+'"'), 'DOM element exists: '+match[1]);
});
test('admin saves never grant the player currency, powers or chapter access',()=>{
 const storage=new Map([
  ['cloud-quest-secret-armory-v1',JSON.stringify({version:1,balance:1000000,millionPerSecond:true,oneShot:true,owned:['cannon','punch']})],
  ['cloud-quest-chess-pieces-v1',JSON.stringify({version:1,owner:true,balance:1000000})],
  ['cloud-quest-joey-endings-v1',JSON.stringify({version:2,collection:{'sword-mega':75}})]
 ]),g=game({storage});
 assert.equal(g.run('equipment.coins'),180);assert.equal(g.run('playerSave.highest'),0);assert.equal(g.run('equipment.punch'),false);
 assert.equal(g.run('Object.keys(endingState.collection).length'),0);
 assert.equal(g.run('selectPart(43)'),false);assert.equal(g.run('stage'),0);
 const before=g.run('equipment.coins');g.tick(180);assert.equal(g.run('equipment.coins'),before);
 g.key('keydown','g');g.key('keydown','f');g.tick();assert.equal(g.run('stage'),0);
});
test('all 53 chapter story and entry frames render without stopping the game loop',()=>{
 for(let stage=0;stage<53;stage++){
  const g=game();g.run(`intro(${stage})`);g.tick();g.run('begin()');g.tick(3);
  assert.equal(g.run('stage'),stage,'stage '+stage);
 }
});
test('progress, purchases, currency and selected weapon survive reload and chapter revisits',()=>{
 const storage=new Map(),g=game({storage});g.run('intro(11);begin();buyItem("armor");buyItem("sword");savePlayer()');
 assert.equal(g.run('equipment.coins'),20);assert.equal(g.run('playerSave.weapon'),'sword');
 const restored=game({storage});assert.equal(restored.run('equipment.coins'),20);assert.equal(restored.run('equipment.armor'),true);
 restored.element('go').onclick();assert.equal(restored.run('stage'),11);
 restored.run('selectPart(10)');assert.equal(restored.run('equipment.coins'),20);assert.equal(restored.run('equipment.sword'),true);
 assert.equal(restored.run('selectPart(43)'),false);
});
test('only the selected weapon fires and powerful hero powers still have cooldowns',()=>{
 const g=game();g.run('intro(12);begin();equipment.sword=true;playerSave.weapon="sword";enemies=[{x:player.x+50,y:player.y,hp:30}];shots=[];fire(player)');
 assert.equal(g.run('shots.length'),0);assert.equal(g.run('enemies[0].hp'),22);
 g.run('equipArmoryWeapon("pulse");fire(player)');assert.ok(g.run('shots.length')>0);assert.equal(g.run('enemies[0].hp'),22);
 assert.equal(g.run('equipArmoryWeapon("cannon")'),false);
});
test('Joey head encounter remains mobile and requires the purchased punching gun',()=>{
 const g=game();g.run('intro(23)');g.tick();g.run('begin();equipment.coins=500;complete()');assert.equal(g.run('stage'),23);
 const x=g.run('player.x');g.key('keydown','d');g.tick(15);g.key('keyup','d');assert.ok(g.run('player.x')>x);
 g.run('openArmory();buyItem("punch")');assert.equal(g.run('equipment.coins'),0);g.element('leave-market').onclick();
 assert.equal(g.run('mode'),'play');g.run('fire(player)');g.tick(160);assert.equal(g.run('mode'),'joeyko');g.element('go').onclick();assert.equal(g.run('stage'),24);
});
test('missing punching-gun funds can be collected even after retrying',()=>{
 const g=game();g.run('intro(23);equipment.coins=0;begin()');assert.equal(g.run('items.reduce((n,i)=>n+i.value,0)'),500);
 g.run('items[0].taken=true');g.tick();assert.equal(g.run('equipment.coins'),50);
 g.run('begin()');assert.ok(g.run('items.reduce((n,i)=>n+i.value,0)')>=450);
});
test('Second chance retries both giant duels with full health without consuming a chess turn',()=>{
 const {fromFen}=require('./chess-fixtures.cjs');
 for(const stage of [43,44]){
  const g=game();g.run(`intro(${stage});begin();chessMatch=${JSON.stringify(fromFen('4k3/8/8/3n4/4P3/8/8/4K3 w - - 0 1'))};chessMatch.history=[chessPositionKey(chessMatch)];refreshChessBoard();selectChessSquare(chessIndex('e4'));selectChessSquare(chessIndex('d5'))`);
  const before=g.run('chessPositionKey(chessMatch)');g.run('chessDuel.attacker.hp=0');g.tick();g.element('chess-second-chance').onclick();
  assert.equal(g.run('mode'),'chess-duel');assert.equal(g.run('chessDuel.attacker.hp'),g.run('chessDuel.attacker.maxHp'));assert.equal(g.run('chessPositionKey(chessMatch)'),before);
  g.key('keydown',' ');g.tick(650);g.key('keyup',' ');assert.ok(['chess-board','chess-duel'].includes(g.run('mode')));
 }
});
test('public endings are cosmetic and cannot activate a currency or combat boost',()=>{
 const g=game();g.run('intro(21);begin();collectEnding(null,swordFinishers[0]);endingScene.clock=4;update(.01)');assert.equal(g.run('mode'),'secret-ending');
 const coins=g.run('equipment.coins');g.tick(150);assert.equal(g.run('equipment.coins'),coins);assert.equal(g.run('maxHP()'),5);
 assert.equal(g.run('typeof useEvolutionPower'),'undefined');assert.equal(g.run('typeof chessOwnerSpawn'),'undefined');
});
test('playable Joey takes damage and cannot erase the whole army in one attack',()=>{
 const g=game();g.run('intro(6);begin();player.inv=0');const hp=g.run('player.hp');g.run('hurt()');assert.equal(g.run('player.hp'),hp-1);
 g.run('enemies=[{x:player.x+50,y:player.y,hp:20},{x:player.x+600,y:player.y,hp:20}];fire(player)');assert.equal(g.run('enemies[0].hp'),17);assert.equal(g.run('enemies[1].hp'),20);
 g.run('usePower()');assert.equal(g.run('powerTimer'),6);assert.ok(!g.element('hearts').textContent.includes('∞'));
});
test('optional shopping cannot spend Bolt’s mandatory hallway payment',()=>{
 const g=game();g.run('intro(18);equipment.coins=280;openArmory()');assert.equal(g.run('buyItem("armor")'),false);assert.equal(g.run('equipment.coins'),280);
 g.element('leave-market').onclick();g.run('payRobot()');assert.equal(g.run('stage'),19);assert.equal(g.run('robotPaid'),true);
});
test('poisoned heroes remain unavailable across reload until two levels are completed',()=>{
 const storage=new Map(),g=game({storage});g.run('intro(50);poisonedParty.Gemini={remaining:2,source:49,completed:[]};savePlayer()');
 const restored=game({storage});assert.equal(restored.run('poisonedParty.Gemini.remaining'),2);restored.element('go').onclick();
 restored.run('complete()');assert.equal(restored.run('poisonedParty.Gemini.remaining'),1);restored.run('complete()');assert.equal(restored.run('poisonedParty.Gemini'),undefined);
});
