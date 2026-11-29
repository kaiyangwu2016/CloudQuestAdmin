const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');const {game}=require('./game-harness.cjs');
test('Hardcore unlocks once at a million, costs nothing and stays unlocked below the threshold and after reload',()=>{
 const storage=new Map(),g=game({storage});g.run('equipment.coins=999999;savePlayer()');assert.equal(g.run('playModes.hardcoreUnlocked'),false);
 g.run('equipment.coins=1000000;savePlayer()');assert.equal(g.run('playModes.hardcoreUnlocked'),true);assert.equal(g.run('equipment.coins'),1000000);
 g.run('equipment.coins=12;savePlayer()');assert.equal(g.run('setAdventureMode("hardcore")'),true);assert.equal(g.run('equipment.coins'),12);g.run('setAdventureMode("survivor")');assert.equal(g.run('setAdventureMode("hardcore")'),true);assert.equal(g.run('equipment.coins'),12);
 const restored=game({storage});assert.equal(restored.run('playModes.hardcoreUnlocked'),true);restored.run('setAdventureMode("survivor");equipment.coins=0');assert.equal(restored.run('setAdventureMode("hardcore")'),true);assert.equal(restored.run('equipment.coins'),0);
});
test('practice accepts 2,000 active NPCs and power levels change their real health and attacks',()=>{
 const g=game();g.run('enterPracticeRoom();spawnPracticeRobots(2000,100,5)');assert.equal(g.run('enemies.length'),2000);assert.equal(g.run('enemies[0].hp'),500);assert.equal(g.run('spawnPracticeRobots(1,100)'),0);g.tick(2);
 g.run('setSandboxNPCPower(10)');assert.equal(g.run('enemies[0].hp'),1000);assert.equal(g.run('enemies[0].npcPower'),10);g.run('enemies[0].x=player.x;enemies[0].y=player.y;enemies[0].npcCooldown=0');g.tick();assert.ok(g.element('sandbox-npc-hit').textContent.includes('10 power'));
});
test('shadow cats, knights and helpers have distinct kinds; helpers fight enemies',()=>{
 const g=game();g.run('enterPracticeRoom();spawnPracticeRobots(1,100,1,"robot");spawnPracticeRobots(1,100,2,"cat");spawnPracticeRobots(1,100,3,"knight");spawnPracticeRobots(1,100,4,"helper")');assert.equal(g.run('enemies[1].npcKind'),'cat');assert.equal(g.run('enemies[2].npcPower'),3);assert.equal(g.run('targets().length'),3);g.tick(80);assert.ok(g.run('enemies[0].hp')<100);
});
test('level tools place NPCs, walls, armories, player starts and exits, and Undo restores a placement',()=>{
 const g=game();g.run('newSandboxLevel("Robot castle")');assert.equal(g.run('mode'),'sandbox-edit');g.element('practice-npc-power').value='7';g.element('practice-robot-health').value='200';
 for(const [tool,x] of [['robot',450],['cat',500],['knight',550],['helper',600],['wall',700],['armory',300],['exit',1050],['spawn',150]])assert.equal(g.run(`placeSandboxObject(${x},350,${JSON.stringify(tool)})`),true);
 assert.equal(g.run('sandboxSession.level.entities.length'),7);assert.equal(g.run('sandboxSession.level.entities[0].power'),7);assert.equal(g.run('sandboxSession.level.spawn.x'),150);
 g.run('placeSandboxObject(700,350,"erase")');assert.equal(g.run('sandboxSession.level.entities.length'),6);g.run('undoSandboxEdit()');assert.equal(g.run('sandboxSession.level.entities.length'),7);
 g.run('placeSandboxObject(450,350,"select");setSandboxNPCPower(15)');assert.equal(g.run('sandboxSession.level.entities[0].power'),15);assert.equal(g.run('sandboxSession.level.entities[1].power'),7);
});
test('saved levels and created weapons reload without interpreting names as HTML',()=>{
 const storage=new Map(),g=game({storage});g.run('newSandboxLevel("<b>Cat castle</b>");placeSandboxObject(600,350,"cat");saveSandboxLevel();addSandboxWeapon({name:"<img src=x>",damage:123,type:"spread",interval:.1,price:50,color:"#ff3366"})');const id=g.run('sandboxSession.level.id');
 const restored=game({storage});assert.equal(restored.run('sandboxStore.weapons[0].damage'),123);assert.equal(restored.run(`loadSandboxLevel(${JSON.stringify(id)})`),true);assert.equal(restored.run('sandboxSession.level.entities[0].kind'),'cat');assert.ok(restored.element('sandbox-saved-levels').innerHTML.includes('&lt;b&gt;'));assert.ok(!restored.element('sandbox-weapon').innerHTML.includes('<img'));
});
test('testing a level spawns powered NPCs, blocks walls, opens a placed armory and supports returning to edit',()=>{
 const g=game();g.run('newSandboxLevel("Wall test");placeSandboxObject(900,350,"robot");placeSandboxObject(650,350,"wall");placeSandboxObject(250,350,"armory");testSandboxLevel()');assert.equal(g.run('mode'),'play');assert.equal(g.run('enemies.length'),1);g.run('player.x=250;player.y=350');g.tick();assert.equal(g.run('sandboxSession.nearArmory'),true);g.run('usePower()');assert.equal(g.run('mode'),'sandbox-armory');g.run('closeSandboxArmory();player.x=650;player.y=350');g.tick();assert.ok(g.run('Math.abs(player.x-650)>=43||Math.abs(player.y-350)>=43'));
 g.run('editSandboxLevel()');assert.equal(g.run('mode'),'sandbox-edit');assert.equal(g.run('sandboxSession.level.entities.length'),3);
});
test('custom beams obey their damage and level walls',()=>{
 const g=game();g.run('newSandboxLevel("Beam test");placeSandboxObject(900,350,"robot");placeSandboxObject(650,350,"wall");addSandboxWeapon({name:"Rainbow ray",type:"beam",damage:25,interval:.2,color:"#aa77ff"});testSandboxLevel();player.x=200;player.y=350;fire(player)');assert.equal(g.run('enemies[0].hp'),100);
 g.run('sandboxSession.level.entities=sandboxSession.level.entities.filter(e=>e.kind!=="wall");fire(player)');assert.equal(g.run('enemies[0].hp'),75);assert.ok(g.run('sandboxSession.bullets.some(b=>b.beam)'));
});
test('spread, rocket and rapid-fire weapons create their own real attacks without changing adventure weapons',()=>{
 const g=game();g.run('enterPracticeRoom();spawnPracticeRobots(1,1000000);enemies[0].x=1100;enemies[0].y=335;addSandboxWeapon({name:"Fast",type:"pulse",damage:2,interval:.05});keys[" "]=true');g.tick(12);g.run('keys[" "]=false');assert.ok(g.run('sandboxSession.bullets.length')>=3);
 for(const type of ['spread','rocket']){g.run(`addSandboxWeapon({name:${JSON.stringify(type)},type:${JSON.stringify(type)},damage:10,interval:.2});sandboxSession.bullets=[];fire(player)`);assert.equal(g.run('sandboxSession.bullets.length'),type==='spread'?5:1);if(type==='rocket')assert.equal(g.run('sandboxSession.bullets[0].blast'),110)}
 g.run('intro(12);begin();shots=[];fire(player)');assert.equal(g.run('sandboxSession.bullets.length'),0);assert.ok(g.run('shots.length')>0);
});
test('a custom armory spends only test credits and does not charge twice for the same weapon',()=>{
 const g=game();g.run('enterPracticeRoom();addSandboxWeapon({name:"Cannon",type:"rocket",damage:99,price:750,interval:.5});sandboxSession.credits=500;openSandboxArmory()');const coins=g.run('equipment.coins'),id=g.run('sandboxStore.weapons[0].id');assert.equal(g.run(`buySandboxWeapon(${JSON.stringify(id)})`),false);
 g.run('sandboxSession.credits=1000');assert.equal(g.run(`buySandboxWeapon(${JSON.stringify(id)})`),true);assert.equal(g.run('sandboxSession.credits'),250);g.run(`buySandboxWeapon(${JSON.stringify(id)})`);assert.equal(g.run('sandboxSession.credits'),250);assert.equal(g.run('equipment.coins'),coins);
});
test('a custom level exit completes only after its hostile NPCs are defeated',()=>{
 const g=game();g.run('newSandboxLevel("Exit test");placeSandboxObject(1000,350,"robot");placeSandboxObject(500,350,"exit");testSandboxLevel();player.x=500;player.y=350');g.tick();assert.equal(g.run('mode'),'play');g.run('damage(enemies[0],1000)');g.tick();assert.equal(g.run('mode'),'sandbox-level-cleared');g.element('go').onclick();assert.equal(g.run('mode'),'sandbox-edit');assert.equal(g.run('stage'),53);
});
test('editor buttons and free-practice controls recover after leaving or reopening the builder',()=>{
 const g=game();g.run('newSandboxLevel()');assert.equal(g.element('practice-spawn').disabled,true);g.run('enterPracticeRoom()');assert.equal(g.element('practice-spawn').disabled,false);assert.equal(g.run('sandboxSession.editing'),false);g.run('openSandboxBuilder();closeSandboxBuilder()');assert.equal(g.run('mode'),'play');assert.equal(g.element('sandbox-controls').hidden,true);
});
test('each Help topic has exactly three paragraphs and opening Help pauses play',()=>{
 const g=game();g.run('intro(12);begin();openGameHelp()');assert.equal(g.run('mode'),'game-help');const x=g.run('player.x');g.key('keydown','d');g.tick(20);assert.equal(g.run('player.x'),x);
 for(const topic of ['about','play','make']){assert.equal(g.run(`chooseHelpTopic(${JSON.stringify(topic)})`),true);assert.equal((g.element('game-help-content').innerHTML.match(/<p>/g)||[]).length,3)}g.run('closeGameHelp()');assert.equal(g.run('mode'),'play');
});
test('About the Person deliberately does nothing; its separate flip and On/Off controls reveal the joke',()=>{
 const g=game();g.run('openGameHelp()');assert.equal(g.element('about-person').onclick,undefined);const html=fs.readFileSync(__dirname+'/../index.html','utf8');assert.ok(html.includes('<button id="about-person" disabled>'));assert.ok(html.includes('Lol, you just got tricked.'));
 g.element('owner-card-flip').onclick();assert.equal(g.element('owner-card-back').hidden,false);assert.equal(g.element('owner-card-front').hidden,true);g.element('owner-card-toggle').onchange({target:{checked:false}});assert.equal(g.element('owner-prank-card').hidden,true);g.element('owner-card-toggle').onchange({target:{checked:true}});assert.equal(g.element('owner-prank-card').hidden,false);g.element('owner-card-flip').onclick();assert.equal(g.element('owner-card-front').hidden,false);
});
