'use strict';
// Optional fairy-chess powers. Classic mode keeps the original chess rules.
const customChessRules={
 'kaiju-pawn':{name:'Kaiju stomp',text:'Normal pawn moves plus one-square monster steps in any direction. E: shockwave and stun.'},
 'area51-knight':{name:'Clone warp',text:'Knight jumps plus warps to empty squares within four steps. Captures leave a pawn clone behind. E: blink and plasma volley.'},
 'top-hat-monster':{name:'Shadow knights',text:'Combines knight jumps with bishop diagonals. E: summon two shooting shadow copies.'},
 'gotham-rook':{name:'Cannon rook',text:'Rook lines plus knight jumps. Rook-line captures fire a cannon without moving. E: heavy cannon beam.'},
 'area51-bishop':{name:'UFO tractor beam',text:'Bishop captures plus teleporting to any empty square. E: pull the enemy, stun it and turn invisible briefly.'},
 'kaiju-rook':{name:'Siege stomp',text:'Rook lines plus one-square diagonals. Captures stomp adjacent enemy pieces, except kings. E: a giant shockwave.'},
 'kaiju-queen':{name:'Royal kaiju breath',text:'Combines queen movement with knight jumps. E: breath beam and bouncing fireballs.'}
};
chessWorkshop.customPowers??=true;
function customChessRuleText(id){return customChessRules[id]?.text||'Normal chess movement.'}
function customStateForm(s,piece){if(!s.powerMode||!piece)return null;return piece.variant&&customChessRules[piece.variant]?piece.variant:piece.side==='w'?s.customForms?.[piece.type]||null:null}
function syncCustomChessState(s=chessMatch){
 if(!s)return;
 const before=chessPositionKey(s),forms={};for(const type of Object.keys(chessArsenal)){const f=equippedChessForm(type);if(f)forms[type]=f.id}
 s.powerMode=chessWorkshop.customPowers;s.customForms=forms;
 if(chessPositionKey(s)!==before){s.history=[chessPositionKey(s)];delete s.whiteCheckpoint}
}
const powerBasePseudo=chessPseudoMoves;
chessPseudoMoves=function(s,side=s.turn){
 const list=powerBasePseudo(s,side);if(!s.powerMode)return list;
 function add(from,to,special){
  const piece=s.board[from],target=s.board[to];if(target?.side===side||target?.type==='k')return;
  const extra={from,to,special,...(target?{capture:target}:{})};
  const promotion=piece.type==='p'&&Math.floor(to/8)===0;
  for(const p of promotion?['q','r','b','n']:[null])if(!list.some(m=>m.from===from&&m.to===to&&m.promotion===(p||undefined)))list.push({...extra,...(p?{promotion:p}:{})});
 }
 const knights=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
 for(let from=0;from<64;from++){
  const piece=s.board[from],id=customStateForm(s,piece);if(!id||piece.side!==side)continue;const r=Math.floor(from/8),c=from%8;
  for(const move of list.filter(m=>m.from===from&&m.capture)){if(id==='area51-knight')move.clone=true;if(id==='kaiju-rook')move.stomp=true;if(id==='gotham-rook')move.stationary=true}
  if(['top-hat-monster'].includes(id))for(const [dr,dc] of [[1,1],[1,-1],[-1,1],[-1,-1]])for(let n=1;n<8;n++){const rr=r+dr*n,cc=c+dc*n;if(rr<0||rr>7||cc<0||cc>7)break;add(from,rr*8+cc,'Bishop slide');if(s.board[rr*8+cc])break}
  if(['gotham-rook','kaiju-queen'].includes(id))for(const [dr,dc] of knights){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8)add(from,rr*8+cc,'Knight leap')}
  if(id==='kaiju-pawn'||id==='kaiju-rook')for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc||id==='kaiju-rook'&&(!dr||!dc))continue;const rr=r+dr,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8)add(from,rr*8+cc,id==='kaiju-pawn'?'Monster step':'Siege step')}
  if(id==='area51-knight'||id==='area51-bishop')for(let to=0;to<64;to++)if(!s.board[to]&&(id==='area51-bishop'||Math.max(Math.abs(Math.floor(to/8)-r),Math.abs(to%8-c))<=4))add(from,to,'Alien warp');
  for(const move of list.filter(m=>m.from===from&&m.capture)){
   if(id==='area51-knight')move.clone=true;
   if(id==='kaiju-rook')move.stomp=true;
  }
 }
 return list;
};
const powerBaseAttacked=chessAttacked;
chessAttacked=function(s,square,side){
 if(powerBaseAttacked(s,square,side))return true;if(!s.powerMode)return false;
 const tr=Math.floor(square/8),tc=square%8;
 for(let from=0;from<64;from++){
  const id=customStateForm(s,s.board[from]);if(!id||s.board[from].side!==side)continue;
  const r=Math.floor(from/8),c=from%8,dr=tr-r,dc=tc-c,ar=Math.abs(dr),ac=Math.abs(dc);
  if((id==='gotham-rook'||id==='kaiju-queen')&&ar*ac===2)return true;
  if(id==='kaiju-pawn'&&Math.max(ar,ac)===1)return true;
  if(id==='kaiju-rook'&&ar===1&&ac===1)return true;
  if(id==='top-hat-monster'&&ar===ac&&ar){let rr=r+Math.sign(dr),cc=c+Math.sign(dc),clear=true;while(rr!==tr){if(s.board[rr*8+cc]){clear=false;break}rr+=Math.sign(dr);cc+=Math.sign(dc)}if(clear)return true}
 }
 return false;
};
const powerBaseMake=chessMakeMove;
chessMakeMove=function(s,m,record=true){
 const next=powerBaseMake(s,m,false),piece=s.board[m.from];
 if(s.powerMode){
  if(m.stationary){next.board[m.from]=next.board[m.to];next.board[m.to]=null;for(const [square,right] of [[63,'wK'],[56,'wQ'],[7,'bK'],[0,'bQ']])if(m.from===square)next.rights[right]=s.rights[right]}
  if(m.clone&&!next.board[m.from])next.board[m.from]={type:'p',side:piece.side};
  if(m.stomp){const r=Math.floor(m.to/8),c=m.to%8;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const rr=r+dr,cc=c+dc;if(rr<0||rr>7||cc<0||cc>7)continue;const index=rr*8+cc,target=next.board[index];if(target&&target.side!==piece.side&&target.type!=='k'){next.board[index]=null;for(const [square,right] of [[63,'wK'],[56,'wQ'],[7,'bK'],[0,'bQ']])if(index===square)next.rights[right]=false}}}
 }
 if(record){next.history=[...(s.history||[]),chessPositionKey(next)];next.moves=[...(s.moves||[]),chessMoveLabel(s,m)]}
 return next;
};
const powerBaseKey=chessPositionKey;
chessPositionKey=function(s){const key=powerBaseKey(s),individual=s.board.flatMap((p,i)=>p?.variant?[i+':'+p.variant]:[]);return s.powerMode&&(Object.keys(s.customForms||{}).length||individual.length)?key+' POWERS '+Object.keys(s.customForms||{}).sort().map(type=>type+':'+s.customForms[type]).join(',')+' '+individual.join(','):key};
const powerBaseMoveLabel=chessMoveLabel;
chessMoveLabel=function(s,m){return powerBaseMoveLabel(s,m)+(m.stationary?' [cannon]':m.clone?' [clone]':m.stomp?' [stomp]':m.special?' ['+m.special+']':'')};
const powerBaseInsufficient=chessInsufficient;
chessInsufficient=function(s){if(s.powerMode&&s.board.some(p=>p?.type!=='k'&&customStateForm(s,p)))return false;return powerBaseInsufficient(s)};
const powerBaseOutcome=chessOutcome,powerOutcomeCache=new WeakMap();
chessOutcome=function(s){const key=chessPositionKey(s),cached=powerOutcomeCache.get(s);if(cached&&cached.key===key&&cached.halfmove===s.halfmove&&cached.history===s.history&&cached.length===(s.history||[]).length)return cached.result;const result=powerBaseOutcome(s);powerOutcomeCache.set(s,{key,halfmove:s.halfmove,history:s.history,length:(s.history||[]).length,result});return result};
function setCustomChessPowers(enabled){
 if(chessPendingMove){toast('Finish or leave the current capture before changing board powers.');return false}
 chessWorkshop.customPowers=!!enabled;saveChessWorkshop();syncCustomChessState();if(isChessChapter()&&chessMatch)saveChessMatch();refreshChessPieceShop();return true;
}
$('chess-custom-powers').onclick=()=>setCustomChessPowers(!chessWorkshop.customPowers);
const powerBaseShop=refreshChessPieceShop;
refreshChessPieceShop=function(){powerBaseShop();$('chess-custom-powers').textContent='Custom piece powers: '+(chessWorkshop.customPowers?'On':'Off');$('chess-custom-powers').setAttribute?.('aria-pressed',String(chessWorkshop.customPowers));$('chess-custom-note').textContent=chessPendingMove?'Board powers are locked until this capture finishes. New battle upgrades still work.':'Special forms change movement and capture effects when On. Turn Off for classic chess. Levels and battle upgrades stay equipped.'};
const powerBaseStart=startChessMatch;
startChessMatch=function(...args){const result=powerBaseStart(...args);if(result){syncCustomChessState();saveChessMatch();refreshChessBoard()}return result};
const powerBaseEquip=equipChessForm,powerBaseBuy=buyChessForm;
equipChessForm=function(...args){const result=powerBaseEquip(...args);if(result&&!chessPendingMove){syncCustomChessState();if(chessMatch&&isChessChapter()){saveChessMatch();refreshChessBoard()}}return result};
buyChessForm=function(...args){const result=powerBaseBuy(...args);if(result&&!chessPendingMove){syncCustomChessState();if(chessMatch&&isChessChapter()){saveChessMatch();refreshChessBoard()}}return result};
const powerBaseCommit=commitChessMove;
commitChessMove=function(move){const result=powerBaseCommit(move);if(result){syncCustomChessState();saveChessMatch();refreshChessBoard()}return result};
const powerBaseRefresh=refreshChessBoard;
refreshChessBoard=function(){
 powerBaseRefresh();if(!chessMatch||!isChessChapter())return;
 const special=chessMatch.powerMode&&(Object.keys(chessMatch.customForms||{}).length||chessMatch.board.some(p=>p?.variant));
 $('battle-status').textContent=(special?'CUSTOM PIECE CHESS · ':'CLASSIC CHESS · ')+chessGiant().name.toUpperCase();
 const piece=chessMatch.board[chessSelected],id=customStateForm(chessMatch,piece);
 if(piece?.variant){const stats=chessStatsForPiece(piece);$('chess-piece-detail').textContent=stats.name+' · '+stats.hp+' HP · '+stats.damage+' damage · '+stats.weapon}
 if(id&&customChessRules[id])$('chess-piece-detail').textContent+=' · '+customChessRuleText(id);
 if(chessSelected!==null){const moves=chessLegalMoves(chessMatch).filter(m=>m.from===chessSelected);$('chess-board').innerHTML=$('chess-board').innerHTML.replace(/class="chess-square([^"]*)" data-chess-square="(\d+)"/g,(full,classes,index)=>{const move=moves.find(m=>m.to===Number(index)&&(m.special||m.stationary||m.clone||m.stomp));return move?'class="chess-square'+classes+' power-move" data-chess-square="'+index+'" title="'+(move.stationary?'Cannon capture: your rook stays in place':move.clone?'Capture and leave a pawn clone':move.stomp?'Capture and stomp adjacent enemies':move.special)+'"':full})}
};
function chessCustomAbilityAvailable(){return !!(mode==='chess-duel'&&chessMatch?.powerMode&&customChessRules[chessDuel?.attacker.variant])}
function useChessCustomAbility(){
 if(!chessCustomAbilityAvailable()||(chessDuel.attacker.powerCooldown||0)>0)return false;
 const d=chessDuel,a=d.attacker,b=d.defender,id=a.variant;keys.e=false;a.powerCooldown=4.5;d.powerEffects||=[];
 const hit=(amount,stun=0)=>{applyChessDuelDamage(b,amount);b.stun=Math.max(b.stun||0,stun)};
 if(id==='area51-knight'){
  a.x=Math.max(70,Math.min(1130,b.x-145));a.y=Math.max(170,Math.min(525,b.y+65));a.inv=Math.max(a.inv,1.2);a.cooldown=0;chessPieceAttack(a,b);d.powerEffects.push({kind:'portal',x:a.x,y:a.y,color:'#9cf5ce',life:1});
 }else if(id==='top-hat-monster'){
  d.allies=[-1,1].map(side=>({...a,x:Math.max(65,Math.min(1135,a.x+side*85)),y:Math.max(160,a.y-70),hp:1,cooldown:0,attackInterval:.85,damage:Math.max(1,Math.round(a.damage*.5)),life:5,shadow:true}));
 }else if(id==='area51-bishop'){
  d.powerEffects.push({kind:'beam',x:a.x,y:a.y,tx:b.x,ty:b.y,color:'#8eead7',life:.7});b.x=Math.max(65,Math.min(1135,a.x+145));b.y=a.y;hit(a.damage,.9);a.inv=Math.max(a.inv,2);a.invisibleFor=2;
 }else if(id==='gotham-rook'){
  hit(a.damage*1.3,.8);d.powerEffects.push({kind:'beam',x:a.x,y:a.y,tx:b.x,ty:b.y,color:'#f1b09c',life:.7});
 }else if(id==='kaiju-queen'){
  hit(a.damage*1.4,.7);a.cooldown=0;const before=d.projectiles.length;chessPieceAttack(a,b);for(const shot of d.projectiles.slice(before)){shot.bounces=2;shot.color='#efb0e6'}d.powerEffects.push({kind:'beam',x:a.x,y:a.y,tx:b.x,ty:b.y,color:'#efb0e6',life:.8});
 }else {
  const radius=id==='kaiju-rook'?350:260;if(Math.hypot(a.x-b.x,a.y-b.y)>=radius+30){a.powerCooldown=0;toast('Move closer for the shockwave. Your power is still ready.');return false}hit(a.damage*1.5,1.4);d.powerEffects.push({kind:'ring',x:a.x,y:a.y,radius,color:'#b4e39b',life:.7});
 }
 toast(customChessRules[id].name+'!');return true;
}
$('chess-duel-power').onclick=useChessCustomAbility;
window.addEventListener('keydown',e=>{if(mode==='chess-duel'&&e.key.toLowerCase()==='e'&&!e.repeat){e.preventDefault();useChessCustomAbility()}});
const powerBaseAttack=chessPieceAttack;
chessPieceAttack=function(from,to){const before=chessDuel?.projectiles.length||0,result=powerBaseAttack(from,to);if(result&&from.variant==='area51-bishop')for(const shot of chessDuel.projectiles.slice(before)){shot.bounces=2;shot.alien=true}return result};
const powerBaseUpdate=update;
update=function(dt){
 const active=mode==='chess-duel',d=chessDuel;
 if(active&&d){
  const a=d.attacker;a.powerCooldown=Math.max(0,(a.powerCooldown||0)-dt);a.invisibleFor=Math.max(0,(a.invisibleFor||0)-dt);
  if(keys.e&&chessCustomAbilityAvailable()){keys.e=false;useChessCustomAbility()}
  for(const ally of d.allies||[]){ally.life-=dt;ally.cooldown=Math.max(0,ally.cooldown-dt);if(ally.life>0)chessPieceAttack(ally,d.defender)}d.allies=(d.allies||[]).filter(ally=>ally.life>0);
  for(const effect of d.powerEffects||[])effect.life-=dt;d.powerEffects=(d.powerEffects||[]).filter(effect=>effect.life>0);
 }
 powerBaseUpdate(dt);$('chess-duel-power').hidden=!chessCustomAbilityAvailable();if(chessCustomAbilityAvailable())$('chess-duel-power').textContent=customChessRules[chessDuel.attacker.variant].name+' · '+((chessDuel.attacker.powerCooldown||0)>0?Math.ceil(chessDuel.attacker.powerCooldown)+'s':'E');
};
const powerBaseFighter=drawChessFighter;
drawChessFighter=function(unit){ctx.save();if(unit.shadow)ctx.globalAlpha=.45;if(unit.invisibleFor>0)ctx.globalAlpha=.3;powerBaseFighter(unit);ctx.restore()};
const powerBaseRender=render;
render=function(){
 powerBaseRender();if(!chessDuel||!['chess-duel','chess-duel-lost','chess-paused'].includes(mode))return;
 for(const ally of chessDuel.allies||[])drawChessFighter(ally);
 for(const effect of chessDuel.powerEffects||[]){ctx.save();ctx.strokeStyle=effect.color;ctx.lineWidth=effect.kind==='beam'?22:5;ctx.globalAlpha=Math.min(1,effect.life*2);ctx.beginPath();if(effect.kind==='beam'){ctx.moveTo(effect.x,effect.y);ctx.lineTo(effect.tx,effect.ty)}else if(effect.kind==='portal')ctx.ellipse(effect.x,effect.y,43,72,0,0,Math.PI*2);else ctx.arc(effect.x,effect.y,effect.radius*(1-effect.life/.75),0,Math.PI*2);ctx.stroke();ctx.restore()}
};
const powerBaseIntro=intro;
intro=function(i){powerBaseIntro(i);if(isChessChapter(i)&&chessWorkshop.customPowers&&(Object.keys(chessWorkshop.equipped).length||chessSaves.matches[i]?.board?.some(p=>p?.variant))){$('modal-title').textContent=chessGiants[i-43].name+' · Custom piece chess';$('modal-body').textContent='Your equipped special forms have real board powers. Purple highlights show special moves. Each piece’s card explains its movement and capture effects. Your captures start battles where you control the attacker; E activates its custom power. The giant’s captures resolve on the board, then you get your turn. You can turn Custom piece powers off in the Chess pieces shop for classic movement.'}};
saveChessWorkshop();

function chessStatsForPiece(piece){
 if(!piece)return null;
 const form=chessPieceForms.find(f=>f.id===piece.variant);
 if(piece.side==='w'){
  if(!form)return chessPlayerStats(piece.type);
  const previous=chessWorkshop.equipped[piece.type],had=Object.hasOwn(chessWorkshop.equipped,piece.type),owned=chessWorkshop.owned.includes(form.id);
  chessWorkshop.equipped[piece.type]=form.id;if(!owned)chessWorkshop.owned.push(form.id);const stats=chessPlayerStats(piece.type);
  if(had)chessWorkshop.equipped[piece.type]=previous;else delete chessWorkshop.equipped[piece.type];if(!owned)chessWorkshop.owned.pop();return stats;
 }
 const base=chessArsenal[piece.type];return {...base,name:form?.name||base.name,weapon:form?.weapon||base.weapon,hp:base.hp+(form?.hp||0),maxHp:base.hp+(form?.hp||0),damage:base.damage+(form?.damage||0),variant:form?.id||null,color:form?.color||base.color};
}
const powerBaseDuelStart=startChessDuel;
startChessDuel=function(){
 const result=powerBaseDuelStart();if(!result||!chessDuel)return result;
 const aPiece=chessMatch.board[chessPendingMove.from],bPiece=chessMatch.board[chessPendingMove.to]||chessPendingMove.capture,stats=chessStatsForPiece(aPiece),bonus=Math.min(chessDuelRetries,3)*30;
 Object.assign(chessDuel.attacker,stats,{hp:stats.hp+bonus,maxHp:stats.hp+bonus,cooldown:0,inv:1.5});
 if(bPiece.variant){const enemy=chessStatsForPiece(bPiece);Object.assign(chessDuel.defender,enemy,{cooldown:2.2,inv:0})}
 $('chess-duel-instructions').textContent=chessDuel.attacker.name+' · '+chessDuel.attacker.weapon+' vs '+chessDuel.defender.name+'. WASD / arrows move. SPACE attacks. '+(customChessRules[chessDuel.attacker.variant]&&chessMatch.powerMode?'E: '+customChessRules[chessDuel.attacker.variant].name+'. ':'')+'Retries keep your board position.';
 return result;
};
// Chess hides the adventure canvas, so feedback must also appear on the visible board/shop.
const powerBaseToast=toast;
toast=function(message){powerBaseToast(message);if(isChessChapter())$('chess-feedback').textContent=message;if($('chess-piece-shop').open)$('chess-shop-feedback').textContent=message};
const powerStartWithFeedback=startChessMatch;
startChessMatch=function(...args){$('chess-feedback').textContent='';return powerStartWithFeedback(...args)};