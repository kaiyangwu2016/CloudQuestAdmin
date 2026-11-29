'use strict';
const cloudQuestHelp={
 about:{title:'About this game',paragraphs:[
  'Cloud Quest is a story about ChatGPT, Gemini, Claude and their friends trying to rescue each other, survive ridiculous robot battles and finally enjoy one normal day. Grok brings the lasers and airplanes. Joey is a black cat with the powers of a Shadow Lord, an extraordinary collection of cannons and very little interest in making anybody’s adventure easy.',
  'The adventure grows across thirty-two parts: markets, secret hallways, laboratories, nightmare summons, a final chase, rhythm battles, two giant chess opponents and some extremely suspicious fruit, an enormous roast tournament and a player-led beat championship. Dragon Claw is Joey’s enormous tan-brown cat ally. The crew can respawn, argue, find alternate endings and discover stronger forms while the story keeps finding new ways to surprise them.',
  'Part 28 is the crew’s practice room. Here you can try heroes, train against thousands of robots and measure your power. The sandbox builder lets you design an arena, choose NPC strength, create weapons and place your own armory. Designs and custom weapons stay inside practice. Each named browser profile has its own adventure, collections and saved creations.'
 ]},
 play:{title:'How to play',paragraphs:[
  'Move with WASD or the arrow keys, hold Space to attack, press E for your hero’s special power and press P to pause. Touch controls provide movement and attacks too. Read the mission below the game, gather the chapter’s required items and reach its exit. Boss rooms have their own attack patterns. The Armory sells equipment, and Joey’s exposed head encounter specifically requires the 500-coin punching gun.',
  'Survivor lets you retry the current chapter without losing your items. Hardcore unlocks permanently the first time you reach one million coins: unlocking and entering do not spend coins. A real Hardcore defeat removes your items and sends you back to Part One. Scripted captures and unavoidable story respawns still advance the plot. Your cosmetic ending collection remains after a Hardcore defeat.',
  'Use the giant chessboards to make legal chess moves; your captures become piece battles, with Retry and Undo available where shown. In rhythm rooms, any arrow or WASD direction counts toward the required presses. In Parts 31 and 32, speak or type words and tap your own rhythm; followers who copy it advance, while mistakes eliminate them. In Parts 29 and 30, type your own roasts, use Speak my roast for voice typing, or choose from varied preset lines to win crowd points; any two characters can face each other. For experiments, open Practice, choose NPC power and health, spawn up to 2,000 targets, and watch your damage and training XP. Build a level to place walls, NPCs, an exit and an armory, then test your creations without risking your adventure items.'
 ]},
 make:{title:'How to make games like this',paragraphs:[
  'Start with a tiny playable idea: one hero, a room and one goal. Sketch the characters and decide how movement, attacks, health and winning should work. HTML can hold the page, CSS can style its menus, and JavaScript can run the game. A canvas is a drawing area where your program can redraw characters, scenery and effects as they move.',
  'Build one feature at a time and play it after each change. Make movement work before adding a boss. Give attacks clear rules, check collisions, and make sure losing always leaves the player a way to try again. Store progress separately for each player profile. For your own Cloud Quest creations, use the sandbox tools: place objects, set NPC power, design a weapon, save the level and press Test level.',
  'Ask someone else to try your game and notice where they get confused or stuck. Save working versions so you can return to them if a new idea breaks something. Keep powerful owner tools separate from the player edition. When the game is ready, put its files in a repository and publish a playable version; keep improving it with new stories, clearer controls and ideas that are fun to test.'
 ]}
};
let helpReturnMode=null,ownerCardFlipped=false,ownerCardEnabled=true;
function chooseHelpTopic(topic){const article=cloudQuestHelp[topic];if(!article)return false;$('game-help-title').textContent=article.title;$('game-help-content').innerHTML=article.paragraphs.map(paragraph=>'<p>'+paragraph+'</p>').join('');for(const name of Object.keys(cloudQuestHelp))$('help-tab-'+name).setAttribute?.('aria-pressed',String(name===topic));return true}
function refreshOwnerCard(){
 $('owner-prank-card').hidden=!ownerCardEnabled;$('owner-card-flip').hidden=!ownerCardEnabled;$('owner-card-front').hidden=ownerCardFlipped;$('owner-card-back').hidden=!ownerCardFlipped;
 $('owner-prank-card').className='owner-prank-card'+(ownerCardFlipped?' flipped':'');$('owner-card-flip').textContent=ownerCardFlipped?'Flip back':'Flip card';$('owner-card-flip').setAttribute?.('aria-pressed',String(ownerCardFlipped));
}
function openGameHelp(topic='about'){
 if(helpReturnMode!==null||['market','armory','cast','ending-gallery','chess-workshop','sandbox-armory'].includes(mode)){toast('Close the current menu before opening Help.');return false}
 helpReturnMode=mode;mode='game-help';keys={};chooseHelpTopic(topic);refreshOwnerCard();$('game-help-dialog').showModal();return true;
}
function closeGameHelp(){const previous=helpReturnMode;helpReturnMode=null;$('game-help-dialog').close();if(previous!==null){mode=previous;keys={}}}
$('game-help-open').onclick=()=>openGameHelp();$('game-help-close').onclick=closeGameHelp;
for(const name of Object.keys(cloudQuestHelp))$('help-tab-'+name).onclick=()=>chooseHelpTopic(name);
$('owner-card-flip').onclick=()=>{ownerCardFlipped=!ownerCardFlipped;refreshOwnerCard()};
$('owner-card-toggle').onchange=event=>{ownerCardEnabled=event.target.checked;refreshOwnerCard()};
$('game-help-dialog').addEventListener('cancel',event=>{event.preventDefault();closeGameHelp()});
$('game-help-dialog').addEventListener('close',()=>{if(helpReturnMode!==null&&!$('game-help-dialog').open){mode=helpReturnMode;helpReturnMode=null;keys={}}});