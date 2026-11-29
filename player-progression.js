'use strict';
const playerIntro=intro;
intro=function(i){
 if(!Number.isInteger(i)||i<0||i>=chapters.length)return false;
 punchingGloves=[];if(i<53){playerSave.highest=Math.max(playerSave.highest,i);playerSave.current=i;}
 playerIntro(i);savePlayer();refreshPlayerParts();return true;
};
function refreshPlayerParts(){
 for(const option of Array.from($('part-picker').options||[]))option.disabled=Number(option.value)>playerSave.highest;
 $('part-two').hidden=playerSave.highest<6;$('part-three').hidden=playerSave.highest<10;
}
$('part-two').onclick=()=>selectPart(6);$('part-three').onclick=()=>selectPart(10);
const playerShow=show;
show=function(...args){playerShow(...args);$('part-two').hidden=true;$('part-three').hidden=true};
const playerGo=$('go').onclick;
$('go').onclick=()=>{if(mode==='title'){intro(playerSave.current);return}if(['chess-board','chess-duel','chess-promotion'].includes(mode))return;playerGo()};
$('restart').onclick=()=>{if(isChessChapter()&&mode.startsWith('chess')){startChessMatch(true);return}intro(stage)};
// Every retry preserves the pending capture and restores the fighter's health.
// Undoing a board turn remains a distinct action.
const undoLastChessTurn=secondChessChance;
secondChessChance=function(){if(mode==='chess-duel-lost')return startChessDuel();if(mode==='chess-board'||mode==='chess-promotion')return startChessMatch(true);return false};
$('chess-second-chance').onclick=secondChessChance;
$('chess-undo-turn').onclick=undoLastChessTurn;
const playerChessBoard=refreshChessBoard;
refreshChessBoard=function(){
 playerChessBoard();if(!chessMatch)return;
 $('chess-second-chance').hidden=false;$('chess-second-chance').disabled=!['chess-board','chess-promotion'].includes(mode);
 $('chess-undo-turn').hidden=!chessMatch.whiteCheckpoint;$('chess-undo-turn').disabled=mode!=='chess-board';
};
function repositionChessFighters(){
 if(mode!=='chess-duel'||!chessDuel)return false;
 chessDuel.attacker.x=300;chessDuel.attacker.y=345;chessDuel.defender.x=960;chessDuel.defender.y=330;chessDuel.projectiles=[];chessDuel.stuckClock=0;
 toast('Fighters repositioned. Health and chess position are unchanged.');return true;
}
$('chess-duel-unstick').onclick=repositionChessFighters;
const playerChessUpdate=updateChessDuel;
updateChessDuel=function(dt){
 const duel=chessDuel;if(!duel)return;const hp=duel.attacker.hp+duel.defender.hp;playerChessUpdate(dt);
 if(mode!=='chess-duel'||chessDuel!==duel)return;
 if(![duel.attacker.x,duel.attacker.y,duel.defender.x,duel.defender.y].every(Number.isFinite)){repositionChessFighters();return}
 duel.stuckClock=chessBasicAttackHeld()&&hp===duel.attacker.hp+duel.defender.hp?(duel.stuckClock||0)+dt:0;
 if(duel.stuckClock>8)repositionChessFighters();
};
const playerToast=toast;
toast=function(message){playerToast(message);if(isChessChapter())$('chess-feedback').textContent=message};
// The collection grants story scenes only. It never changes combat stats.
const playerGallery=refreshEndingGallery;
refreshEndingGallery=function(){
 playerGallery();$('endings-count').textContent+=' Endings are cosmetic story scenes.';
 $('endings-retry').disabled=playerSave.highest<21;$('endings-arm-mega').disabled=playerSave.highest<21||!Object.keys(endingState.collection).length;
};
const playerCast=$('cast').onclick;
// Releasing held controls when focus changes prevents stuck movement.
window.addEventListener('blur',()=>{keys={}});
if(playerSave.current>0){$('go').textContent='Continue adventure';$('modal-body').textContent='Your adventure is saved. Continue from '+chapters[playerSave.current].title+'. Earlier unlocked parts are available in the part selector.'}
refreshPlayerParts();updateHUD();savePlayer();

function recordSecretChapter(chapter){if(chapter<53)playerSave.highest=Math.max(playerSave.highest,chapter);savePlayer()}
function resumeArcadeAdventure(){intro(Math.min(playModes.returnStage,52))}
$('adventure-open').onclick=resumeArcadeAdventure;
for(const [value,label] of [[53,'28 · Practice'],[54,'29 · Epic roast battle'],[55,'30 · Roast finals'],[56,'31 · Lead the beat'],[57,'32 · Echo championship']]){
 const select=$('part-picker');select.innerHTML+='<option value="'+value+'">'+label+'</option>';
}
