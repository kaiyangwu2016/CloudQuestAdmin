const test=require('node:test'),assert=require('node:assert/strict');const {game}=require('./game-harness.cjs');
test('two profiles have independent chapters, coins, equipment, endings and chess matches',()=>{
 const storage=new Map(),joey=game({storage});joey.run('renamePlayerProfile("Joey");intro(43);begin();equipment.coins=345;equipment.armor=true;endingState.collection["sword-mega"]=1;saveEndings();savePlayer();selectChessSquare(chessIndex("e2"));selectChessSquare(chessIndex("e4"));var guest=createPlayerProfile("Gemini");switchPlayerProfile(guest.id)');
 const second=game({storage});assert.equal(second.run('activePlayerProfile.name'),'Gemini');assert.equal(second.run('playerSave.highest'),0);assert.equal(second.run('equipment.coins'),180);assert.equal(second.run('equipment.armor'),false);assert.equal(second.run('Object.keys(endingState.collection).length'),0);assert.equal(second.run('Object.keys(chessSaves.matches).length'),0);
 second.run('intro(10);equipment.coins=25;savePlayer();switchPlayerProfile("p1")');
 const back=game({storage});assert.equal(back.run('activePlayerProfile.name'),'Joey');assert.equal(back.run('playerSave.current'),43);assert.equal(back.run('equipment.coins'),345);assert.equal(back.run('endingState.collection["sword-mega"]'),1);back.element('go').onclick();back.run('begin()');assert.equal(back.run('chessMatch.board[chessIndex("e4")].type'),'p');
});
test('existing player progress migrates into Player 1 without importing admin saves',()=>{
 const legacy={version:1,highest:12,current:12,gear:{coins:77,sword:true},weapon:'sword'},storage=new Map([['cloud-quest-arcade-progress-v1',JSON.stringify(legacy)],['cloud-quest-secret-armory-v1',JSON.stringify({balance:1000000})]]);
 const g=game({storage});assert.equal(g.run('activePlayerProfile.name'),'Player 1');assert.equal(g.run('equipment.coins'),77);assert.equal(g.run('equipment.sword'),true);
 g.run('var other=createPlayerProfile("New adventurer");switchPlayerProfile(other.id)');const fresh=game({storage});assert.equal(fresh.run('equipment.coins'),180);assert.equal(fresh.run('equipment.sword'),false);assert.equal(fresh.run('playerSave.highest'),0);
});
test('switching in another tab never redirects writes from the original profile',()=>{
 const storage=new Map(),first=game({storage});first.run('var second=createPlayerProfile("Guest");switchPlayerProfile(second.id)');const other=game({storage});other.run('equipment.coins=90;savePlayer()');
 first.run('equipment.coins=600;savePlayer()');const again=game({storage});assert.equal(again.run('equipment.coins'),90);again.run('switchPlayerProfile("p1")');const original=game({storage});assert.equal(original.run('equipment.coins'),600);
});
test('profile menus pause gameplay; renaming preserves the save and escapes display text',()=>{
 const g=game();g.run('intro(12);begin();openPlayerProfiles()');const x=g.run('player.x');g.key('keydown','d');g.tick(20);assert.equal(g.run('player.x'),x);g.run('closePlayerProfiles()');assert.equal(g.run('mode'),'play');
 assert.equal(g.run('renamePlayerProfile("<b>Joey</b>")'),true);g.run('refreshPlayerProfiles()');assert.ok(g.element('profile-list').innerHTML.includes('&lt;b&gt;Joey&lt;/b&gt;'));assert.equal(g.run('playerSave.current'),12);
 assert.equal(g.run('createPlayerProfile("   ")'),null);assert.equal(g.run('createPlayerProfile("<b>Joey</b>")'),null);assert.equal(g.run('switchPlayerProfile("unknown")'),false);
});
test('older tabs see newly created profiles and do not overwrite their names',()=>{
 const storage=new Map(),first=game({storage}),oldTab=game({storage});first.run('createPlayerProfile("Gemini")');oldTab.run('createPlayerProfile("Claude");renamePlayerProfile("Joey")');
 first.run('refreshPlayerProfiles()');assert.equal(first.run('playerProfiles.profiles.length'),3);assert.equal(first.run('activePlayerProfile.name'),'Joey');assert.ok(first.element('profile-list').innerHTML.includes('Gemini'));assert.ok(first.element('profile-list').innerHTML.includes('Claude'));
});
