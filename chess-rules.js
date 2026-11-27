'use strict';
// Pure chess rules. Combat never creates a move that these rules disallow.
const chessValue={p:100,n:320,b:335,r:500,q:900,k:20000};
const chessOther=side=>side==='w'?'b':'w';
const chessSquare=index=>'abcdefgh'[index%8]+(8-Math.floor(index/8));
function chessIndex(square){return (8-Number(square[1]))*8+'abcdefgh'.indexOf(square[0])}
function chessInitial(){
 const board=Array(64).fill(null),back=['r','n','b','q','k','b','n','r'];
 for(let x=0;x<8;x++){board[x]={type:back[x],side:'b'};board[8+x]={type:'p',side:'b'};board[48+x]={type:'p',side:'w'};board[56+x]={type:back[x],side:'w'}}
 const state={board,turn:'w',rights:{wK:true,wQ:true,bK:true,bQ:true},ep:null,halfmove:0,fullmove:1,history:[],moves:[]};state.history=[chessPositionKey(state)];return state;
}
function chessAttacked(s,square,side){
 const tr=Math.floor(square/8),tc=square%8;
 for(let from=0;from<64;from++){
  const p=s.board[from];if(!p||p.side!==side)continue;
  const r=Math.floor(from/8),c=from%8,dr=tr-r,dc=tc-c,ar=Math.abs(dr),ac=Math.abs(dc);
  if(p.type==='p'){if(dr===(side==='w'?-1:1)&&ac===1)return true;continue}
  if(p.type==='n'){if(ar*ac===2)return true;continue}
  if(p.type==='k'){if(Math.max(ar,ac)===1)return true;continue}
  if(!(p.type==='b'&&ar===ac&&ar||p.type==='r'&&(dr===0||dc===0)&&ar+ac||p.type==='q'&&(ar===ac||dr===0||dc===0)&&ar+ac))continue;
  let rr=r+Math.sign(dr),cc=c+Math.sign(dc),blocked=false;
  while(rr!==tr||cc!==tc){if(s.board[rr*8+cc]){blocked=true;break}rr+=Math.sign(dr);cc+=Math.sign(dc)}if(!blocked)return true;
 }
 return false;
}
function chessInCheck(s,side=s.turn){const king=s.board.findIndex(p=>p?.type==='k'&&p.side===side);return king<0||chessAttacked(s,king,chessOther(side))}
function chessPseudoMoves(s,side=s.turn){
 const list=[];
 function add(from,to,extra={}){const victim=s.board[to];if(victim?.side===side||victim?.type==='k')return;list.push({from,to,...(victim?{capture:victim}:{}),...extra})}
 for(let from=0;from<64;from++){
  const p=s.board[from];if(!p||p.side!==side)continue;
  const r=Math.floor(from/8),c=from%8;
  if(p.type==='p'){
   const step=side==='w'?-1:1,rr=r+step,promotion=rr===0||rr===7;
   const pawnAdd=(to,extra={})=>{if(promotion)for(const type of ['q','r','b','n'])add(from,to,{...extra,promotion:type});else add(from,to,extra)};
   if(rr>=0&&rr<8){if(!s.board[rr*8+c]){pawnAdd(rr*8+c);if(r===(side==='w'?6:1)&&!s.board[(r+2*step)*8+c])add(from,(r+2*step)*8+c)}
    for(const dc of [-1,1]){const cc=c+dc;if(cc<0||cc>7)continue;const to=rr*8+cc,victim=s.board[to];if(victim&&victim.side!==side)pawnAdd(to);else if(to===s.ep&&s.board[r*8+cc]?.type==='p'&&s.board[r*8+cc].side!==side)add(from,to,{ep:true,capture:s.board[r*8+cc]})}
   }continue;
  }
  if(p.type==='n'||p.type==='k'){
   const offsets=p.type==='n'?[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]:[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
   for(const [dr,dc] of offsets){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8)add(from,rr*8+cc)}
   if(p.type==='k'&&from===(side==='w'?60:4)&&!chessInCheck(s,side)){
    const enemy=chessOther(side),base=side==='w'?56:0;
    if(s.rights[side+'K']&&s.board[base+7]?.type==='r'&&s.board[base+7].side===side&&![5,6].some(f=>s.board[base+f])&&![5,6].some(f=>chessAttacked(s,base+f,enemy)))add(from,base+6,{castle:'K'});
    if(s.rights[side+'Q']&&s.board[base]?.type==='r'&&s.board[base].side===side&&![1,2,3].some(f=>s.board[base+f])&&![3,2].some(f=>chessAttacked(s,base+f,enemy)))add(from,base+2,{castle:'Q'});
   }continue;
  }
  const dirs=p.type==='b'?[[1,1],[1,-1],[-1,1],[-1,-1]]:p.type==='r'?[[1,0],[-1,0],[0,1],[0,-1]]:[[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]];
  for(const [dr,dc] of dirs){for(let n=1;n<8;n++){const rr=r+dr*n,cc=c+dc*n;if(rr<0||rr>7||cc<0||cc>7)break;const to=rr*8+cc;add(from,to);if(s.board[to])break}}
 }
 return list;
}
function chessMakeMove(s,m,record=true){
 const next={...s,board:s.board.slice(),rights:{...s.rights},history:s.history||[],moves:s.moves||[]},p=s.board[m.from];
 if(!p)throw Error('No chess piece on origin square');
 next.board[m.from]=null;next.board[m.to]=m.promotion?{side:p.side,type:m.promotion}:p;
 if(m.ep)next.board[m.to+(p.side==='w'?8:-8)]=null;
 if(m.castle){const base=p.side==='w'?56:0,rf=base+(m.castle==='K'?7:0),rt=base+(m.castle==='K'?5:3);next.board[rt]=next.board[rf];next.board[rf]=null}
 if(p.type==='k'){next.rights[p.side+'K']=false;next.rights[p.side+'Q']=false}
 for(const [square,right] of [[63,'wK'],[56,'wQ'],[7,'bK'],[0,'bQ']])if(m.from===square||m.to===square)next.rights[right]=false;
 next.ep=p.type==='p'&&Math.abs(m.to-m.from)===16?(m.from+m.to)/2:null;
 next.halfmove=p.type==='p'||m.capture?0:(s.halfmove||0)+1;next.fullmove=(s.fullmove||1)+(p.side==='b'?1:0);next.turn=chessOther(p.side);next.lastMove=m;
 if(record){next.history=[...(s.history||[]),chessPositionKey(next)];next.moves=[...(s.moves||[]),chessMoveLabel(s,m)]}
 return next;
}
function chessLegalMoves(s,side=s.turn){return chessPseudoMoves(s,side).filter(m=>!chessInCheck(chessMakeMove(s,m,false),side))}
function chessPositionKey(s){
 let ep='-';
 if(s.ep!==null&&s.ep!==undefined){const side=s.turn,r=Math.floor(s.ep/8)+(side==='w'?1:-1),c=s.ep%8;for(const dc of [-1,1]){const from=r*8+c+dc;if(c+dc>=0&&c+dc<8&&s.board[from]?.type==='p'&&s.board[from].side===side&&s.board[r*8+c]?.type==='p'&&s.board[r*8+c].side!==side&&!chessInCheck(chessMakeMove(s,{from,to:s.ep,ep:true,capture:s.board[r*8+c]},false),side)){ep=chessSquare(s.ep);break}}}
 return s.board.map(p=>p?(p.side==='w'?p.type.toUpperCase():p.type):'.').join('')+' '+s.turn+' '+Object.keys(s.rights).filter(k=>s.rights[k]).sort().join('')+' '+ep;
}
function chessMoveLabel(s,m){const p=s.board[m.from];return m.castle?'O-O'+(m.castle==='Q'?'-O':''):(p.type==='p'?'':p.type.toUpperCase())+chessSquare(m.from)+(m.capture?'x':'–')+chessSquare(m.to)+(m.promotion?'='+m.promotion.toUpperCase():'')+(m.ep?' e.p.':'')}
function chessInsufficient(s){
 const rest=s.board.map((p,i)=>p&&p.type!=='k'?{...p,index:i}:null).filter(Boolean);
 if(!rest.length)return true;if(rest.some(p=>['p','r','q'].includes(p.type)))return false;
 if(rest.length===1)return true;
 return rest.every(p=>p.type==='b')&&new Set(rest.map(p=>(Math.floor(p.index/8)+p.index%8)%2)).size===1;
}
function chessOutcome(s){
 const moves=chessLegalMoves(s);if(!moves.length)return chessInCheck(s)?{winner:chessOther(s.turn),reason:'Checkmate'}:{winner:null,reason:'Stalemate'};
 if(s.halfmove>=100)return {winner:null,reason:'50-move draw'};
 if((s.history||[]).filter(key=>key===chessPositionKey(s)).length>=3)return {winner:null,reason:'Threefold repetition'};
 if(chessInsufficient(s))return {winner:null,reason:'Insufficient mating material'};
 return null;
}
function chessEvaluate(s){
 let score=0;
 for(let i=0;i<64;i++){const p=s.board[i];if(!p)continue;const r=Math.floor(i/8),c=i%8,center=7-(Math.abs(3.5-r)+Math.abs(3.5-c));let value=chessValue[p.type]+(p.type==='n'||p.type==='b'?center*9:0)+(p.type==='p'?(p.side==='w'?6-r:r-1)*8:0);score+=(p.side==='b'?1:-1)*value}
 return score;
}
function chessChooseMove(s,depth=2){
 const search=(position,d,alpha,beta)=>{
  if(d===0&&!chessInCheck(position))return chessEvaluate(position);
  const moves=chessLegalMoves(position);if(!moves.length)return chessInCheck(position)?(position.turn==='b'?-100000-d:100000+d):0;
  if(d===0)return chessEvaluate(position);
  moves.sort((a,b)=>(chessValue[b.capture?.type]||0)-(chessValue[a.capture?.type]||0));
  let best=position.turn==='b'?-Infinity:Infinity;
  for(const m of moves){const value=search(chessMakeMove(position,m,false),d-1,alpha,beta);if(position.turn==='b'){best=Math.max(best,value);alpha=Math.max(alpha,best)}else {best=Math.min(best,value);beta=Math.min(beta,best)}if(beta<=alpha)break}return best;
 };
 let bestMove=null,best=s.turn==='b'?-Infinity:Infinity;
 for(const m of chessLegalMoves(s)){const score=search(chessMakeMove(s,m,false),Math.max(0,depth-1),-Infinity,Infinity);if(bestMove===null||(s.turn==='b'?score>best:score<best)){best=score;bestMove=m}}
 return bestMove;
}
