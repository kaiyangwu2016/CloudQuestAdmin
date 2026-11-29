'use strict';
const chessPieceForms=[
 {id:'kaiju-pawn',type:'p',name:'Kaiju Pawn',price:6,hp:100,damage:20,range:25,color:'#a2df9d',weapon:'Kaiju claw sword',look:'kaiju'},
 {id:'area51-knight',type:'n',name:'Area 51 Knight',price:8,hp:70,damage:16,color:'#9cf5ce',weapon:'Alien plasma crossbow',look:'alien'},
 {id:'top-hat-monster',type:'n',name:'Top-Hat Monster Knight',price:10,hp:100,damage:20,color:'#d4aff8',weapon:'Monster crossbow',look:'hat'},
 {id:'gotham-rook',type:'r',name:'Gotham’s Rook',price:12,hp:100,damage:30,color:'#f1b09c',weapon:'THE ROOK cannon',look:'rook'},
 {id:'area51-bishop',type:'b',name:'Area 51 Bishop',price:10,hp:80,damage:22,color:'#8eead7',weapon:'UFO energy staff',look:'alien'},
 {id:'kaiju-rook',type:'r',name:'Kaiju Rook',price:15,hp:150,damage:35,color:'#bfdc84',weapon:'Monster siege cannon',look:'kaiju'},
 {id:'kaiju-queen',type:'q',name:'Kaiju Queen',price:18,hp:200,damage:40,color:'#efb0e6',weapon:'Triple kaiju breath',look:'kaiju'}
];
function loadChessWorkshop(){try{const s=JSON.parse(playerStorage.getItem('cloud-quest-arcade-chess-pieces-v1')||'null');if(s?.version===1)return s}catch{}return {version:1,balance:0,earned:0,starter:false,levels:{},owned:[],equipped:{}}}
const chessWorkshop=loadChessWorkshop();
chessWorkshop.levels||={};chessWorkshop.owned||=[];chessWorkshop.equipped||={};
let chessWorkshopReturn=null,chessWorkshopWalletCache="";
function saveChessWorkshop(){try{playerStorage.setItem('cloud-quest-arcade-chess-pieces-v1',JSON.stringify(chessWorkshop))}catch{}}
function equippedChessForm(type){return chessPieceForms.find(f=>f.id===chessWorkshop.equipped[type]&&f.type===type&&chessWorkshop.owned.includes(f.id))||null}
function chessUpgradePrice(type){return 3*((chessWorkshop.levels[type]||0)+1)}
function addPawnCoins(amount){if(!Number.isSafeInteger(amount)||amount<=0)return false;chessWorkshop.balance+=amount;chessWorkshop.earned+=amount;saveChessWorkshop();refreshChessWorkshopWallet();return true}
const baseWorkshopStats=chessPlayerStats;
chessPlayerStats=function(type){
 const base=baseWorkshopStats(type),level=chessWorkshop.levels[type]||0,form=equippedChessForm(type),hp=base.hp+level*25+(form?.hp||0);
 return {...base,hp,maxHp:hp,damage:base.damage+level*4+(form?.damage||0),range:base.range+Math.min(level*4,60)+(form?.range||0),attackInterval:Math.max(.12,base.attackInterval-level*.012),variant:form?.id||null,color:form?.color||base.color,name:form?.name||base.name,weapon:form?.weapon||base.weapon,level};
};
function refreshLiveChessPiece(){
 const unit=chessDuel?.attacker;if(!unit||chessDuel.automatic)return;
 const stats=typeof chessStatsForPiece==='function'?chessStatsForPiece(chessMatch?.board[chessPendingMove?.from]||{type:unit.type,side:'w'}):chessPlayerStats(unit.type),bonus=Math.min(chessDuelRetries,3)*30,damageTaken=(unit.maxHp||unit.hp)-unit.hp;
 Object.assign(unit,stats,{maxHp:stats.hp+bonus,hp:Math.max(1,stats.hp+bonus-damageTaken)});
}
function buyChessUpgrade(type){
 if(!chessArsenal[type]||(chessWorkshop.levels[type]||0)>=5)return false;const cost=chessUpgradePrice(type);if(chessWorkshop.balance<cost)return false;
 chessWorkshop.balance-=cost;chessWorkshop.levels[type]=(chessWorkshop.levels[type]||0)+1;saveChessWorkshop();refreshLiveChessPiece();refreshChessPieceShop();return true;
}
function buyChessForm(id){const form=chessPieceForms.find(f=>f.id===id);if(!form||chessWorkshop.owned.includes(id)||chessWorkshop.balance<form.price)return false;chessWorkshop.balance-=form.price;chessWorkshop.owned.push(id);chessWorkshop.equipped[form.type]=id;saveChessWorkshop();refreshLiveChessPiece();refreshChessPieceShop();return true}
function equipChessForm(id){if(id==='classic'){const type=$('chess-classic-type').value;if(!chessArsenal[type])return false;delete chessWorkshop.equipped[type]}else {const form=chessPieceForms.find(f=>f.id===id);if(!form||!chessWorkshop.owned.includes(id))return false;chessWorkshop.equipped[form.type]=id}saveChessWorkshop();refreshLiveChessPiece();refreshChessPieceShop();return true}
function refreshChessWorkshopWallet(){
 const wallet=chessWorkshop.balance.toLocaleString();if(wallet!==chessWorkshopWalletCache){$('chess-pieces-open').innerHTML='<span class="pawn-coin-icon">'+workshopBasePieceSVG('p','w')+'</span> Chess pieces · '+wallet;chessWorkshopWalletCache=wallet}
 $('chess-pieces-open').setAttribute?.('aria-label','Chess piece shop. '+chessWorkshop.balance+' pawn coins');
 $('chess-pawn-balance').textContent=chessWorkshop.balance.toLocaleString()+' pawn coins';
}
function refreshChessPieceShop(){
 refreshChessWorkshopWallet();
 $('chess-upgrade-grid').innerHTML=Object.keys(chessArsenal).map(type=>{const stats=chessPlayerStats(type),level=chessWorkshop.levels[type]||0,price=chessUpgradePrice(type);return '<article class="piece-shop-card"><div class="piece-shop-icon">'+chessPieceSVG(type,'w')+'</div><h3>'+chessArsenal[type].name+' · Level '+level+'</h3><p>'+stats.hp+' HP · '+stats.damage+' damage<br>'+stats.weapon+'</p><button data-piece-upgrade="'+type+'" '+(level>=5||chessWorkshop.balance<price?'disabled':'')+'>'+(level>=5?'Max level':'Upgrade · '+price+' pawn coins')+'</button></article>'}).join('');
 $('chess-form-grid').innerHTML=chessPieceForms.map(form=>{const owned=chessWorkshop.owned.includes(form.id),active=chessWorkshop.equipped[form.type]===form.id;return '<article class="piece-shop-card"><div class="piece-shop-icon form-'+form.look+'">'+chessFormPreview(form)+'</div><h3>'+form.name+'</h3><p>+'+form.hp+' HP · +'+form.damage+' damage<br>'+form.weapon+'<br>'+customChessRuleText(form.id)+'</p><button '+(owned?'data-piece-equip':'data-piece-buy')+'="'+form.id+'" '+(!owned&&chessWorkshop.balance<form.price?'disabled':'')+'>'+(owned?(active?'Equipped':'Equip form'):form.price+' pawn coins')+'</button></article>'}).join('');
 if(isChessChapter()&&chessMatch)refreshChessBoard();
}
function openChessPieceShop(){if($('chess-piece-shop').open)return;$('chess-shop-feedback').textContent='';chessWorkshopReturn={mode};mode='chess-workshop';keys={};refreshChessPieceShop();$('chess-piece-shop').showModal()}
function closeChessPieceShop(resume=true){const previous=chessWorkshopReturn;chessWorkshopReturn=null;$('chess-piece-shop').close();if(resume&&previous){mode=previous.mode;keys={};if(isChessChapter()&&chessMatch)refreshChessBoard()}refreshChessWorkshopWallet()}
$('chess-pieces-open').onclick=openChessPieceShop;$('chess-piece-shop-close').onclick=()=>closeChessPieceShop();
$('chess-piece-shop').addEventListener('cancel',e=>{e.preventDefault();closeChessPieceShop()});
$('chess-piece-shop').addEventListener('close',()=>{if(chessWorkshopReturn){const previous=chessWorkshopReturn;chessWorkshopReturn=null;mode=previous.mode;keys={}}});
$('chess-upgrade-grid').onclick=e=>{const b=e.target.closest('[data-piece-upgrade]');if(b)buyChessUpgrade(b.dataset.pieceUpgrade)};
$('chess-form-grid').onclick=e=>{const buy=e.target.closest('[data-piece-buy]'),equip=e.target.closest('[data-piece-equip]');if(buy)buyChessForm(buy.dataset.pieceBuy);else if(equip)equipChessForm(equip.dataset.pieceEquip)};
$('chess-classic-equip').onclick=()=>equipChessForm('classic');
const workshopBaseStart=startChessMatch;
startChessMatch=function(restart=false){
 if(stage===43&&!chessWorkshop.starter){chessWorkshop.starter=true;addPawnCoins(3)}
 return workshopBaseStart(restart);
};
const workshopBaseCommit=commitChessMove;
commitChessMove=function(move){
 if(!chessMatch||!move)return false;
 const legal=chessLegalMoves(chessMatch).find(m=>m.from===move.from&&m.to===move.to&&m.promotion===move.promotion);if(!legal)return false;
 const white=chessMatch.turn==='w',victory=white&&legal.capture&&mode==='chess-duel'&&chessDuel&&!chessDuel.automatic&&chessDuel.defender.hp<=0&&chessPendingMove?.from===legal.from&&chessPendingMove?.to===legal.to;
 workshopBaseCommit(legal);
 if(victory){addPawnCoins(({p:1,n:2,b:2,r:3,q:5,k:8})[legal.capture.type]||1);toast('Capture won! Pawn coins added to your Chess pieces shop.')}
 return true;
};
const workshopBaseSelection=selectChessSquare;
selectChessSquare=function(index){
 const result=workshopBaseSelection(index);
 if(mode==='chess-board'&&chessSelected!==null&&chessMatch?.board[chessSelected]?.side==='w'&&!chessLegalMoves(chessMatch).some(m=>m.from===chessSelected))$('chess-piece-detail').textContent=chessMatch.board[chessSelected].type==='p'?'This pawn is blocked or pinned. Pawns move forward and only capture diagonally. Choose another piece or a highlighted legal square.':'This piece has no legal move. Protect your king and choose another piece.';
 return result;
};
const workshopBaseIntro=intro;
intro=function(i){if($('chess-piece-shop').open)closeChessPieceShop(false);workshopBaseIntro(i);refreshChessWorkshopWallet()};
const workshopBaseHUD=updateHUD;
updateHUD=function(){workshopBaseHUD();refreshChessWorkshopWallet()};
const workshopBasePieceSVG=chessPieceSVG;
function chessFormDecoration(form){
 if(!form)return '';
 if(form.look==='hat')return '<path d="M21 9h29v5H21zM27 0h17v10H27z" fill="#252337" stroke="#dbc4f8" stroke-width="1.4"/><path d="M28 7h15" stroke="#c17fe5" stroke-width="3"/>';
 if(form.look==='alien')return '<path d="M23 14l-4-9m22 9l6-9" stroke="'+form.color+'" stroke-width="3"/><circle cx="19" cy="5" r="3" fill="'+form.color+'"/><circle cx="47" cy="5" r="3" fill="'+form.color+'"/><ellipse cx="33" cy="25" rx="10" ry="5" fill="'+form.color+'"/>';
 if(form.look==='rook')return '<path d="M16 8h9v8h15V8h9v18H16z" fill="#d99a87" stroke="#703e49" stroke-width="2"/><path d="M35 32h23v8H35" fill="#ad6872" stroke="#ffe4a3" stroke-width="2"/>';
 return '<path d="M18 27l-8-8 1 16-5 5 13 7m25-20l10-10-1 19 7 6-15 6" fill="'+form.color+'" stroke="#435b63" stroke-width="1.5"/><path d="M25 20l7-8 7 8" fill="'+form.color+'"/><circle cx="28" cy="25" r="2" fill="#e2f6a0"/><circle cx="37" cy="25" r="2" fill="#e2f6a0"/>';
}
function chessFormPreview(form){return workshopBasePieceSVG(form.type,'w').replace('</svg>',chessFormDecoration(form)+'</svg>')}
chessPieceSVG=function(type,side='w',variant=null){const base=workshopBasePieceSVG(type,side),form=variant?chessPieceForms.find(f=>f.id===variant):side==='w'?equippedChessForm(type):null,level=side==='w'?(chessWorkshop.levels[type]||0):0;return base.replace('</svg>',chessFormDecoration(form)+(level?'<circle cx="54" cy="11" r="8" fill="#315a63"/><text x="54" y="15" text-anchor="middle" font-size="10" fill="#fff1b9">'+level+'</text>':'')+'</svg>')};
const workshopBaseFighter=drawChessFighter;
drawChessFighter=function(unit){
 workshopBaseFighter(unit);if(!unit.variant)return;
 const form=chessPieceForms.find(f=>f.id===unit.variant);if(!form)return;ctx.save();ctx.translate(unit.x,unit.y);
 if(form.look==='hat'){round(-12,-94,42,38,4,'#252337');round(-20,-61,57,8,3,'#d1acf3');round(-9,-71,36,7,2,'#ae76cb');ellipse(6,-44,5,4,'#f3d19e')}
 else if(form.look==='alien'){for(const side of [-1,1]){ctx.strokeStyle=form.color;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(side*14,-49);ctx.lineTo(side*28,-82);ctx.stroke();ellipse(side*28,-82,7,7,form.color)}round(-17,-47,35,16,7,form.color);ellipse(-8,-40,4,5,'#344557');ellipse(8,-40,4,5,'#344557')}
 else if(form.look==='rook'){round(-35,-69,71,18,4,'#e6aa93');round(26,-12,92,30,6,'#a96573');ellipse(108,3,10,16,'#f1d39e');star(0,-15,15,'#f5d1b0')}
 else {for(const side of [-1,1])for(let i=0;i<3;i++)evoPolygon([[side*24,-5+i*15],[side*(43+i*3),-18+i*13],[side*28,13+i*15]],form.color);round(-18,-5,36,39,9,form.color);ellipse(0,-34,23,24,form.color);ellipse(-9,-36,5,4,'#ffe7a4');ellipse(9,-36,5,4,'#ffe7a4');evoPolygon([[-14,-52],[0,-77],[14,-52]],form.color)}ctx.restore();
};
const workshopBaseAttack=chessPieceAttack;
chessPieceAttack=function(from,to){const start=chessDuel?.projectiles.length||0,result=workshopBaseAttack(from,to);if(result&&from.side==='w'&&from.variant){const form=chessPieceForms.find(f=>f.id===from.variant);for(const shot of chessDuel.projectiles.slice(start)){shot.color=form.color;if(form.look==='alien')shot.alien=true;shot.radius+=3}}return result};
saveChessWorkshop();refreshChessWorkshopWallet();