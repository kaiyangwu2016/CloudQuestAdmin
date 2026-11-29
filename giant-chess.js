'use strict';
const chessGiants=[{name:'Green Knight Giant',subtitle:'The keeper of the stone board',color:'#8cba9e',depth:1},{name:'Storm Giant',subtitle:'The keeper of the thunder board',color:'#c4a6ee',depth:2}];
const chessArsenal={
 p:{name:'Pawn',weapon:'Short sword',hp:60,damage:12,range:78,speed:295,cooldown:.4,color:'#dce8c5'},
 n:{name:'Knight',weapon:'Crossbow',hp:95,damage:16,range:800,speed:280,cooldown:.65,color:'#a6e7e9'},
 b:{name:'Bishop',weapon:'Twin-bolt magic staff',hp:100,damage:19,range:800,speed:270,cooldown:.75,color:'#ceb9f0'},
 r:{name:'Rook',weapon:'Heavy cannon',hp:130,damage:26,range:800,speed:245,cooldown:.95,color:'#e6c28f'},
 q:{name:'Queen',weapon:'Triple royal blasters',hp:165,damage:32,range:900,speed:290,cooldown:.7,color:'#f3b5d1'},
 k:{name:'King',weapon:'Royal sword and shield',hp:145,damage:24,range:105,speed:265,cooldown:.55,color:'#fae1a2'}
};
let chessMatch=null,chessSelected=null,chessPromotion=null,chessPendingMove=null,chessDuel=null,chessThink=.65,chessPauseMode=null,chessDuelRetries=0;
const isChessChapter=(i=stage)=>i===43||i===44;
const chessGiant=()=>chessGiants[stage-43];
function chessPlayerStats(type){const base=chessArsenal[type];return {...base,hp:base.hp*2,maxHp:base.hp*2,damage:Math.round(base.damage*1.5),range:type==='p'?135:type==='k'?145:base.range,speed:base.speed+50,attackInterval:base.cooldown*.8}}
function chessTurnSnapshot(state){const {whiteCheckpoint,...snapshot}=state;return JSON.parse(JSON.stringify(snapshot))}
function recoverChessCheckpoint(state){
 if(state.whiteCheckpoint||!state.moves?.length)return state;
 let replay=chessInitial(),checkpoint=null;
 for(const label of state.moves){const move=chessLegalMoves(replay).find(m=>chessMoveLabel(replay,m)===label);if(!move)return state;if(replay.turn==='w')checkpoint=chessTurnSnapshot(replay);replay=chessMakeMove(replay,move)}
 if(checkpoint&&chessPositionKey(replay)===chessPositionKey(state))state.whiteCheckpoint=checkpoint;
 return state;
}
function secondChessChance(){
 if(mode!=='chess-board'||!chessMatch?.whiteCheckpoint)return false;
 chessMatch=chessMatch.whiteCheckpoint;chessSelected=null;chessPromotion=null;chessPendingMove=null;chessDuel=null;keys={};saveChessMatch();refreshChessBoard();toast('Second chance! Your last turn is restored. Choose another move.');return true;
}
$('chess-second-chance').onclick=secondChessChance;
function loadChessSaves(){try{const saved=JSON.parse(playerStorage.getItem('cloud-quest-arcade-chess-v1')||'{}');return saved.version===1?saved:{version:1,matches:{}}}catch{return {version:1,matches:{}}}}
const chessSaves=loadChessSaves();
function saveChessMatch(){if(!isChessChapter()||!chessMatch)return;chessSaves.matches[stage]=chessMatch;try{playerStorage.setItem('cloud-quest-arcade-chess-v1',JSON.stringify(chessSaves))}catch{}}
function validChessSave(s){return s&&Array.isArray(s.board)&&s.board.length===64&&s.rights&&['w','b'].includes(s.turn)&&s.board.filter(p=>p?.type==='k'&&p.side==='w').length===1&&s.board.filter(p=>p?.type==='k'&&p.side==='b').length===1&&s.board.every(p=>p===null||chessArsenal[p.type]&&['w','b'].includes(p.side))}
function chessPieceSVG(type,side='w'){
 const fill=side==='w'?'#fff1cf':'#465575',stroke=side==='w'?'#596278':'#d2c8ee';
 const shapes={p:'<circle cx="32" cy="17" r="9"/><path d="M25 28h14l4 19H21z"/>',n:'<path d="M20 46l5-15-9-3 10-17 12-4 9 12-2 27z"/><circle cx="36" cy="19" r="2" fill="'+stroke+'"/>',b:'<path d="M32 5c-19 16-13 23-4 26l-7 16h22l-7-16c9-4 15-11-4-26z"/><path d="M30 13l7 9" fill="none"/>',r:'<path d="M17 8h8v8h7V8h8v8h7V8h1v19l-7 6 3 14H20l3-14-6-6z"/>',q:'<path d="M14 15l11 8 7-15 7 15 11-8-8 28H22z"/><circle cx="14" cy="13" r="4"/><circle cx="32" cy="7" r="4"/><circle cx="50" cy="13" r="4"/>',k:'<path d="M29 5h6v7h7v6h-7v8h-6v-8h-7v-6h7zM21 28h22l-5 9 6 10H20l6-10z"/>'};
 return '<svg viewBox="0 0 64 64" aria-hidden="true" class="chess-piece"><g fill="'+fill+'" stroke="'+stroke+'" stroke-width="2.4" stroke-linejoin="round">'+shapes[type]+'<path d="M18 48h28l4 8H14z"/></g></svg>';
}
function chessGiantSVG(){const g=chessGiant();return '<svg viewBox="0 0 320 210" aria-hidden="true"><path d="M25 197l27-82 64-31h92l61 31 27 82z" fill="#44506c"/><path d="M111 85l-9-55 24-17h72l23 18-10 55-33 27h-33z" fill="'+g.color+'"/><path d="M117 45l30-5 9 15-34 5m81-15l-30-5-9 15 34 5" fill="#29314a"/><path d="M130 52h14m34 0h14" stroke="#fff0b5" stroke-width="7"/><path d="M140 82h40" stroke="#46516b" stroke-width="7"/><path d="M66 120l-35 28 12 48h77l-4-28-42-9m180-39l35 28-12 48h-77l4-28 42-9" fill="'+g.color+'"/><path d="M126 120l34 41 35-41" fill="none" stroke="'+g.color+'" stroke-width="12"/>'+(stage===44?'<path d="M232 6l-20 31h18l-12 30 40-39h-20l13-22" fill="#fce5a1"/>':'<path d="M129 17l11 14m37-14l-6 15m-22 47l7-10" stroke="#536778" stroke-width="3"/>')+'</svg>'}
function setChessView(boardVisible,duelVisible=false){$('chess-panel').hidden=!boardVisible;$('adventure-viewport').style.display=boardVisible?'none':'';$('chess-duel-controls').hidden=!duelVisible;}
function startChessMatch(restart=false){
 if(!isChessChapter())return false;
 const saved=chessSaves.matches[stage];chessMatch=!restart&&validChessSave(saved)?recoverChessCheckpoint(saved):chessInitial();chessSelected=null;chessPromotion=null;chessPendingMove=null;chessDuel=null;chessDuelRetries=0;keys={};chessThink=.7;
 $('overlay').style.display='none';$('memory-ui').hidden=true;mode='chess-board';setChessView(true);saveChessMatch();refreshChessBoard();return true;
}
function refreshChessBoard(){
 if(!chessMatch||!isChessChapter())return;
 const result=chessOutcome(chessMatch),legal=chessSelected===null?[]:chessLegalMoves(chessMatch).filter(m=>m.from===chessSelected),checked=chessInCheck(chessMatch)?chessMatch.board.findIndex(p=>p?.type==='k'&&p.side===chessMatch.turn):-1;
 $('chess-board').innerHTML=chessMatch.board.map((piece,i)=>{
  const move=legal.find(m=>m.to===i),selected=i===chessSelected,previous=chessMatch.lastMove&&(chessMatch.lastMove.from===i||chessMatch.lastMove.to===i);
  const label=(piece?(piece.side==='w'?'White ':'Black ')+chessArsenal[piece.type].name:'Empty')+' on '+chessSquare(i)+(move?(move.capture?' · legal capture':' · legal move'):'');
  return '<button class="chess-square '+((Math.floor(i/8)+i%8)%2?'dark':'light')+(selected?' selected':'')+(previous?' previous':'')+(move?' legal':'')+(move?.capture?' capture':'')+(checked===i?' in-check':'')+'" data-chess-square="'+i+'" aria-label="'+label+'" '+(chessMatch.turn!=='w'||result||mode!=='chess-board'?'disabled':'')+'>'+(piece?chessPieceSVG(piece.type,piece.side,piece.variant):'')+(move?'<span class="chess-move-dot"></span>':'')+(i%8===0?'<span class="chess-rank">'+(8-Math.floor(i/8))+'</span>':'')+(i>=56?'<span class="chess-file">'+'abcdefgh'[i%8]+'</span>':'')+'</button>';
 }).join('');
 $('chess-giant-art').innerHTML=chessGiantSVG();$('chess-giant-name').textContent=chessGiant().name;$('chess-giant-subtitle').textContent=chessGiant().subtitle;
 $('chess-turn').textContent=result?(result.winner==='w'?'Checkmate! You won.':result.winner==='b'?'The giant wins. Try a rematch.':result.reason+' · Play a rematch.'):(chessMatch.turn==='w'?'YOUR MOVE · WHITE':'GIANT THINKING · BLACK')+(checked>=0?' · CHECK!':'');
 const selected=chessMatch.board[chessSelected];$('chess-piece-detail').textContent=selected?chessArsenal[selected.type].name+' · '+chessArsenal[selected.type].weapon+' · '+chessPlayerStats(selected.type).hp+' battle HP':'Select a white piece. Highlighted squares are legal moves. Red rings mean capture battles.';
 $('chess-move-log').textContent=(chessMatch.moves||[]).slice(-10).join('  ·  ')||'A fresh board. White moves first.';
 $('chess-hint').disabled=chessMatch.turn!=='w'||!!result;$('chess-second-chance').hidden=!chessMatch.whiteCheckpoint||result?.winner==='w';$('chess-second-chance').disabled=mode!=='chess-board'||chessMatch.turn!=='w'&&!result;$('chess-restart').textContent=result?'Play again · Unlimited rematches':'Restart match';
 $('chess-next').hidden=result?.winner!=='w';$('chess-next').textContent=stage===43?'Challenge the Storm Giant':'Continue to Pico';
 $('chess-promotion').hidden=!chessPromotion;
 if(chessPromotion)$('chess-promotion').innerHTML='<strong>Choose your promotion</strong>'+['q','r','b','n'].map(type=>'<button data-chess-promote="'+type+'">'+chessPieceSVG(type,'w')+chessArsenal[type].name+'</button>').join('');
 $('battle-status').textContent='REAL CHESS · '+chessGiant().name.toUpperCase();$('objective').textContent='Checkmate the giant. Win piece battles to complete your captures.';$('progress').textContent='CHESS '+(stage-42)+' / 2';
}
function selectChessSquare(index){
 if(mode!=='chess-board'||!chessMatch||chessMatch.turn!=='w'||chessOutcome(chessMatch)||!Number.isInteger(index)||index<0||index>63)return false;
 const choices=chessLegalMoves(chessMatch).filter(m=>m.from===chessSelected&&m.to===index);
 if(choices.length){if(choices.some(m=>m.promotion)){chessPromotion=choices;mode='chess-promotion';refreshChessBoard();return true}return requestChessMove(choices[0])}
 chessSelected=chessMatch.board[index]?.side==='w'?index:null;refreshChessBoard();return false;
}
function requestChessMove(move){
 const legal=chessLegalMoves(chessMatch).find(m=>m.from===move.from&&m.to===move.to&&m.promotion===move.promotion);if(!legal)return false;
 chessPromotion=null;chessSelected=null;
 if(legal.capture){chessDuelRetries=0;chessPendingMove=legal;if(chessMatch.turn==='w')startChessDuel();else startGiantCapture();return true}
 commitChessMove(legal);return true;
}
function commitChessMove(move){
 const checkpoint=chessMatch.turn==='w'?chessTurnSnapshot(chessMatch):chessMatch.whiteCheckpoint;chessMatch=chessMakeMove(chessMatch,move);if(checkpoint)chessMatch.whiteCheckpoint=checkpoint;chessPendingMove=null;chessDuel=null;mode='chess-board';keys={};setChessView(true);$('overlay').style.display='none';saveChessMatch();chessThink=.7;refreshChessBoard();
}
function promoteChessPiece(type){if(!chessPromotion||mode!=='chess-promotion')return false;const m=chessPromotion.find(m=>m.promotion===type);if(!m)return false;return requestChessMove(m)}
$('chess-board').onclick=e=>{const b=e.target.closest('[data-chess-square]');if(b)selectChessSquare(Number(b.dataset.chessSquare))};
$('chess-promotion').onclick=e=>{const b=e.target.closest('[data-chess-promote]');if(b)promoteChessPiece(b.dataset.chessPromote)};
$('chess-hint').onclick=()=>{if(mode!=='chess-board'||chessMatch.turn!=='w'||chessOutcome(chessMatch))return;const move=chessChooseMove(chessMatch,2);if(move){chessSelected=move.from;refreshChessBoard();$('chess-piece-detail').textContent='Hint: '+chessArsenal[chessMatch.board[move.from].type].name+' '+chessSquare(move.from)+' to '+chessSquare(move.to)+(move.capture?' · Win the capture duel.':'.')}};
$('chess-restart').onclick=()=>startChessMatch(true);
$('chess-next').onclick=()=>{if(chessMatch&&chessOutcome(chessMatch)?.winner==='w'){savePlayer();intro(stage+1)}};
function startChessDuel(){
 if(!chessPendingMove)return false;
 const attacker=chessMatch.board[chessPendingMove.from],defender=chessPendingMove.capture;
 const playerStats=chessPlayerStats(attacker.type),bonus=Math.min(chessDuelRetries,3)*30;chessDuel={attacker:{...playerStats,type:attacker.type,x:300,y:345,hp:playerStats.hp+bonus,maxHp:playerStats.hp+bonus,side:'w',cooldown:0,inv:1.5},defender:{...chessArsenal[defender.type],type:defender.type,x:960,y:330,hp:chessArsenal[defender.type].hp,side:'b',cooldown:2.2,inv:0},projectiles:[],flash:[],clock:0};
 mode='chess-duel';$('chess-duel-retry').hidden=true;$('chess-duel-back').disabled=false;$('chess-duel-attack').disabled=false;keys={};setChessView(false,true);$('memory-ui').hidden=true;$('overlay').style.display='none';$('chess-duel-instructions').textContent=chessDuel.attacker.name+' with '+chessDuel.attacker.weapon+' vs '+chessDuel.defender.name+' with '+chessDuel.defender.weapon+'. Your piece uses its equipped weapon and powers. Move with WASD/arrows. Hold SPACE or Attack to swing. Hold Attack to approach and swing automatically. Unlimited retries.';return true;
}
function startGiantCapture(){
 const move=chessPendingMove;if(!move||chessMatch?.turn!=='b')return false;
 const victim=move.capture?.type,result=commitChessMove(move);
 if(result!==false){const outcome=chessOutcome(chessMatch);toast(outcome?.winner==='b'?'Checkmate. Second chance starts a fresh match.':outcome?outcome.reason+'. Second chance starts a fresh match.':chessInCheck(chessMatch)?'Your king is in check. Choose a highlighted move that protects it.':chessGiant().name+' captured your '+(chessArsenal[victim]?.name||'piece')+'. Your move.')}return result;
}
function chessBasicAttackHeld(){return keys[' ']||keys.e}

function applyChessDuelDamage(unit,amount){unit.hp=Math.max(0,unit.hp-Math.max(1,Math.round(amount*(unit.side==='w'&&!chessDuel?.automatic? .5:1)*(unit.type==='k'?.65:1))));unit.inv=unit.side==='w'?.75:.2}
function chessPieceAttack(from,to){
 if(!chessDuel||from.cooldown>0)return false;from.cooldown=from.attackInterval||chessArsenal[from.type].cooldown;
 const d=Math.hypot(to.x-from.x,to.y-from.y),angle=Math.atan2(to.y-from.y,to.x-from.x);
 if(from.type==='p'||from.type==='k'){
  chessDuel.flash.push({x:from.x,y:from.y,angle,life:.2,range:from.range,color:from.color});
  if(d<from.range+23&&to.inv<=0){applyChessDuelDamage(to,from.damage)}return true;
 }
 const shotSpeed=from.side==='b'&&!chessDuel.automatic?210:from.type==='n'?430:from.type==='r'?300:360;
 const offsets=from.type==='q'?[-.14,0,.14]:from.type==='b'?[-.08,.08]:[0];
 for(const offset of offsets)chessDuel.projectiles.push({x:from.x,y:from.y-12,vx:Math.cos(angle+offset)*shotSpeed,vy:Math.sin(angle+offset)*shotSpeed,side:from.side,type:from.type,damage:from.damage,radius:from.type==='r'?14:7,life:3.5,color:from.color});return true;
}
function chessDuelAttack(){if(mode==='chess-duel'&&chessDuel)chessPieceAttack(chessDuel.attacker,chessDuel.defender)}
function loseChessDuel(){chessDuelRetries++;$('chess-duel-retry').hidden=false;show('The capture needs another try.','Your '+chessDuel.attacker.name.toLowerCase()+' was knocked down by the '+chessDuel.defender.name.toLowerCase()+'. The chessboard and turn stay exactly as they were. Retry this duel to complete your legal capture, or return to the board and choose another legal move.','Retry with full health');mode='chess-duel-lost';keys={};$('modal-hint').textContent='UNLIMITED SECOND CHANCES · Retry button, ENTER or R · Board and turn unchanged'}
function updateChessDuel(dt){
 const d=chessDuel;if(!d)return;d.clock+=dt;
 if(d.automatic){
  const a=d.attacker,b=d.defender;a.cooldown=Math.max(0,a.cooldown-dt);b.inv=Math.max(0,b.inv-dt);
  const gap=Math.hypot(a.x-b.x,a.y-b.y);if(['p','k'].includes(a.type)&&gap>65)a.x+=350*dt;
  if(d.clock>.2&&Math.hypot(a.x-b.x,a.y-b.y)<a.range+23)chessPieceAttack(a,b);
  for(const shot of d.projectiles){shot.x+=shot.vx*dt;shot.y+=shot.vy*dt;shot.life-=dt;if(Math.hypot(shot.x-b.x,shot.y-b.y)<40){shot.life=0;d.flash.push({x:b.x,y:b.y,life:.2,range:25,color:shot.color,blast:true})}}
  d.projectiles=d.projectiles.filter(p=>p.life>0);d.flash.forEach(f=>f.life-=dt);d.flash=d.flash.filter(f=>f.life>0);
  if(d.clock>=1.8)commitChessMove(chessPendingMove);return;
 }
 const a=d.attacker,b=d.defender;b.stun=Math.max(0,(b.stun||0)-dt);
 for(const unit of [a,b]){unit.cooldown=Math.max(0,unit.cooldown-dt);unit.inv=Math.max(0,unit.inv-dt)}
 let dx=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)),dy=Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup)),len=Math.hypot(dx,dy)||1;
 if(['p','k'].includes(a.type)&&chessBasicAttackHeld()&&dx===0&&dy===0&&Math.hypot(b.x-a.x,b.y-a.y)>a.range*.75){dx=b.x-a.x;dy=b.y-a.y;len=Math.hypot(dx,dy)||1}
 // Sword assist keeps a beginner from running straight past the target while attacking. Retreat still works.
 if(['p','k'].includes(a.type)&&chessBasicAttackHeld()&&Math.hypot(b.x-a.x,b.y-a.y)<85&&(b.x-a.x)*dx+(b.y-a.y)*dy>0){dx=0;dy=0;len=1}
 a.x=Math.max(65,Math.min(1135,a.x+dx/len*a.speed*dt));a.y=Math.max(160,Math.min(535,a.y+dy/len*a.speed*dt));
 if(chessBasicAttackHeld())chessPieceAttack(a,b);
 const distanceTo=Math.hypot(a.x-b.x,a.y-b.y),ideal=['p','k'].includes(b.type)?68:300,angle=Math.atan2(a.y-b.y,a.x-b.x),direction=distanceTo>ideal+25?1:0;
 if(b.stun<=0){b.x=Math.max(65,Math.min(1135,b.x+Math.cos(angle)*direction*110*dt));b.y=Math.max(160,Math.min(535,b.y+Math.sin(angle)*direction*110*dt));}
 if(b.stun<=0&&b.cooldown<=0){if(distanceTo<b.range+25)chessPieceAttack(b,a);else b.cooldown=.2;if(b.cooldown>0)b.cooldown=Math.max(b.cooldown,1.8)}
 for(const shot of d.projectiles){shot.x+=shot.vx*dt;shot.y+=shot.vy*dt;shot.life-=dt;if(shot.bounces>0){if(shot.x<55||shot.x>1145){shot.vx*=-1;shot.x=Math.max(55,Math.min(1145,shot.x));shot.bounces--}if(shot.y<150||shot.y>540){shot.vy*=-1;shot.y=Math.max(150,Math.min(540,shot.y));shot.bounces--}}const target=shot.side==='w'?b:a;if(Math.hypot(shot.x-target.x,shot.y-target.y)<shot.radius+24&&target.inv<=0){applyChessDuelDamage(target,shot.damage);shot.life=0;d.flash.push({x:shot.x,y:shot.y,life:.2,range:shot.type==='r'?65:20,color:shot.color,blast:true})}}
 d.projectiles=d.projectiles.filter(p=>p.life>0);d.flash.forEach(f=>f.life-=dt);d.flash=d.flash.filter(f=>f.life>0);
 if(b.hp<=0){equipment.coins+=20;savePlayer();commitChessMove(chessPendingMove);return}if(a.hp<=0){loseChessDuel();return}
}
$('chess-duel-attack').onclick=chessDuelAttack;
$('chess-duel-retry').onclick=()=>{if(mode==='chess-duel-lost')startChessDuel()};
$('chess-duel-attack').addEventListener('pointerdown',e=>{if(mode!=='chess-duel')return;e.preventDefault();$('chess-duel-attack').setPointerCapture?.(e.pointerId);keys[' ']=true;chessDuelAttack()});
for(const event of ['pointerup','pointercancel','lostpointercapture'])$('chess-duel-attack').addEventListener(event,()=>keys[' ']=false);
$('chess-duel-back').onclick=()=>{if(!chessMatch)return;chessDuel=null;chessPendingMove=null;chessSelected=null;mode='chess-board';keys={};$('overlay').style.display='none';setChessView(true);refreshChessBoard()};
for(const [id,key] of [['chess-duel-up','w'],['chess-duel-down','s'],['chess-duel-left','a'],['chess-duel-right','d']]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);keys[key]=true});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>keys[key]=false)}
const beforeChessPause=pause;
pause=function(){if(mode==='chess-duel'){chessPauseMode=mode;show('Piece battle paused','Your chess position and duel progress are safe.','Resume piece battle');mode='chess-paused';return}if(mode==='chess-paused'){mode=chessPauseMode;keys={};$('overlay').style.display='none';return}beforeChessPause()};
window.addEventListener('blur',()=>{if(mode==='chess-duel')pause()});
window.addEventListener('keydown',e=>{if(mode==='chess-duel-lost'&&!e.repeat&&(e.key==='Enter'||e.key.toLowerCase()==='r')){e.preventDefault();startChessDuel();return}if(mode==='chess-intro'&&e.key==='Enter')startChessMatch();if(mode==='chess-board'&&e.key==='Escape'){chessSelected=null;refreshChessBoard()}});
const beforeChessIntro=intro;
intro=function(i){setChessView(false);chessPendingMove=null;chessDuel=null;chessMatch=null;beforeChessIntro(i);if(isChessChapter(i)){show(chessGiants[i-43].name+' · Real chess','The giant sets down a full chessboard. You play White. Every piece follows real chess rules, including check, castling, en passant and promotion. Checkmate opens the next door.\n\nWhen you capture, fight as your attacking piece. A pawn has a sword; a knight has a crossbow. Stronger pieces carry stronger weapons. Win the duel to complete the legal capture. Failed duels can be retried.','Play chess');mode='chess-intro';$('memory-ui').hidden=true;$('modal-hint').textContent='CHESS MATCH '+(i-42)+' / 2 · REAL RULES · CAPTURE BATTLES'}};
const beforeChessBegin=begin;
begin=function(){if(isChessChapter()){startChessMatch();return}beforeChessBegin()};
const beforeChessGo=$('go').onclick;
$('go').onclick=()=>{if(mode==='chess-intro'){startChessMatch();return}if(mode==='chess-duel-lost'){startChessDuel();return}if(mode==='chess-paused'){pause();return}beforeChessGo()};
const beforeChessMemory=startMemory;
startMemory=function(){if(isChessChapter())return false;return beforeChessMemory()};
const beforeChessComplete=complete;
complete=function(){if(isChessChapter()){if(chessMatch&&chessOutcome(chessMatch)?.winner==='w'){$('chess-next').onclick()}else toast('Checkmate the giant to pass this chess room.');return}beforeChessComplete()};
const beforeChessUpdate=update;
update=function(dt){beforeChessUpdate(dt);if(!isChessChapter())return;if(mode==='chess-board'&&chessMatch?.turn==='b'&&!chessOutcome(chessMatch)){chessThink-=dt;if(chessThink<=0){const move=chessChooseMove(chessMatch,chessGiant().depth);if(move)requestChessMove(move)}}if(mode==='chess-duel'||mode==='chess-auto-capture')updateChessDuel(dt)};
const beforeChessHUD=updateHUD;
updateHUD=function(){beforeChessHUD();if(isChessChapter()){$('progress').textContent='CHESS '+(stage-42)+' / 2';$('battle-status').textContent='REAL CHESS · '+chessGiant().name.toUpperCase()}};
function drawChessFighter(unit){
 const x=unit.x,y=unit.y,color=unit.side==='w'?'#f3e5bf':'#8c9fcd';ctx.save();ctx.translate(x,y);ellipse(0,43,40,10,'#10132988');
 if(unit.type==='p'){ellipse(0,-33,22,23,color);round(-19,-5,38,43,9,color)}
 else if(unit.type==='n'){evoPolygon([[-27,-25],[-30,-48],[-5,-70],[20,-57],[27,-28],[12,-12]],color);round(-20,-8,40,44,9,color);ellipse(5,-46,4,5,'#293348')}
 else if(unit.type==='r'){round(-27,-50,54,85,6,color);for(let i=0;i<3;i++)round(-29+i*23,-64,13,23,3,color)}
 else {ellipse(0,-31,25,27,color);round(-23,-1,46,37,8,color);if(unit.type==='b')evoPolygon([[-21,-45],[0,-82],[21,-45]],color);if(unit.type==='q')evoPolygon([[-28,-49],[-28,-75],[-12,-62],[0,-84],[12,-62],[28,-75],[28,-49]],'#f5cc8d');if(unit.type==='k'){round(-5,-85,10,31,2,'#f2d28d');round(-15,-76,30,8,2,'#f2d28d')}}
 round(-31,34,62,15,4,color);
 if(['p','k'].includes(unit.type)){ctx.strokeStyle='#def4ff';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(30,20);ctx.lineTo(75,-25);ctx.stroke();ctx.strokeStyle='#b88d59';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(39,-4);ctx.lineTo(57,15);ctx.stroke();if(unit.type==='k'){ellipse(-35,7,18,26,'#d8bf76');star(-35,7,9,'#fff1c5')}}
 else if(unit.type==='n'){ctx.strokeStyle='#b18b67';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(28,-8);ctx.lineTo(68,24);ctx.stroke();ctx.beginPath();ctx.arc(43,10,27,-1,1.5);ctx.stroke();ctx.strokeStyle='#c4e9eb';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(26,24);ctx.lineTo(70,-16);ctx.stroke()}
 else if(unit.type==='r'){round(25,-3,66,28,6,'#55637d');ellipse(85,11,8,14,'#20293c')}
 else if(unit.type==='b'){round(36,-40,7,89,3,'#aa8d73');star(40,-46,22,'#cdb6fa')}
 else for(const side of [-1,1]){round(side*39-12,-10,28,35,7,'#a7658b');star(side*39,7,8,'#ffe3b8')}
 ctx.restore();
}
function drawChessDuel(){
 ctx.fillStyle='#181e33';ctx.fillRect(0,0,1200,650);for(let r=0;r<6;r++)for(let c=0;c<12;c++)round(c*110-50,145+r*75,107,72,2,(r+c)%2?'#2b354c':'#313b54');
 const d=chessDuel;if(!d)return;
 ctx.textAlign='center';ctx.fillStyle='#f3e3c2';ctx.font='bold 25px sans-serif';ctx.fillText(d.automatic?'THE GIANT’S CAPTURE':'CAPTURE BATTLE · '+d.attacker.name.toUpperCase()+' VS '+d.defender.name.toUpperCase(),600,49);
 for(const [unit,x] of [[d.attacker,55],[d.defender,705]]){const hp=d.automatic?Math.max(0,1-d.clock/(unit===d.defender?1.8:8)):unit.hp/(unit.maxHp||chessArsenal[unit.type].hp);round(x,80,440,16,8,'#3c4560');round(x,80,Math.max(0,440*hp),16,8,unit.side==='w'?'#addcc1':'#d1aceb');ctx.textAlign='left';ctx.font='16px sans-serif';ctx.fillStyle='#e2dbec';ctx.fillText(unit.name+' · '+unit.weapon+(d.automatic?'':' · '+Math.ceil(unit.hp)+' HP'),x,124)}
 drawChessFighter(d.attacker);drawChessFighter(d.defender);
 for(const shot of d.projectiles){if(shot.type==='n'&&!shot.alien){ctx.save();ctx.translate(shot.x,shot.y);ctx.rotate(Math.atan2(shot.vy,shot.vx));ctx.strokeStyle='#f3d6a2';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-17,0);ctx.lineTo(16,0);ctx.stroke();evoPolygon([[18,0],[7,-6],[7,6]],'#d8f0f4');ctx.restore()}else {ellipse(shot.x,shot.y,shot.radius,shot.radius,shot.color);star(shot.x,shot.y,4,'#fff4d4')}}
 for(const flash of d.flash){ctx.strokeStyle=flash.color;ctx.lineWidth=7;ctx.beginPath();if(flash.blast)ctx.arc(flash.x,flash.y,flash.range,0,Math.PI*2);else ctx.arc(flash.x,flash.y,flash.range,flash.angle-.7,flash.angle+.7);ctx.stroke()}
 ctx.textAlign='center';ctx.font='18px sans-serif';ctx.fillStyle='#d7dfee';ctx.fillText(d.automatic?'A legal capture, then your turn.':'WASD / ARROWS move · SPACE attacks · P pauses · Win to complete the capture',600,610);
}
function drawGiantChessBackdrop(){
 ctx.fillStyle='#20283e';ctx.fillRect(0,0,1200,650);
 for(let r=0;r<5;r++)for(let c=0;c<12;c++)round(c*110-30,340+r*80,108,78,2,(r+c)%2?'#46556c':'#6b7c87');
 ctx.save();ctx.translate(940,265);ctx.scale(2,2);const color=chessGiant().color;
 evoPolygon([[-65,24],[-98,80],[-77,156],[77,156],[98,80],[65,24]],'#47516d');round(-50,-88,100,105,17,color);evoPolygon([[-52,-84],[-26,-108],[28,-108],[52,-84]],'#606d85');
 for(const side of [-1,1]){round(side*69-19,28,38,91,12,color);ellipse(side*69,119,25,18,color);round(side*23-15,-53,30,13,3,'#30394f');ellipse(side*22,-47,6,4,'#fff0b9')}
 round(-20,-9,40,7,2,'#46516b');evoPolygon([[-29,27],[0,74],[29,27]],color);ctx.restore();
 drawChessFighter({...chessArsenal.p,type:'p',side:'w',x:225,y:445});ctx.fillStyle='#f7e2b5';ctx.textAlign='center';ctx.font='bold 25px sans-serif';ctx.fillText(chessGiant().name.toUpperCase(),940,95);
}
const beforeChessRender=render;
render=function(){beforeChessRender();if(isChessChapter()&&mode==='chess-intro')drawGiantChessBackdrop();if(isChessChapter()&&chessDuel&&['chess-duel','chess-auto-capture','chess-duel-lost','chess-paused'].includes(mode))drawChessDuel()};
