'use strict';
// This edition reads only its own progress. Existing saves from other editions
// are intentionally never imported, even when both games share an origin.
const PLAYER_SAVE='cloud-quest-arcade-progress-v1';
function newPlayerSave(){return {version:1,highest:0,current:0,gear:{coins:180,armor:false,sword:false,boots:false,charm:false,punch:false},weapon:'pulse',paid:false,rewarded:[],poisoned:{},pawns:0,levels:{}}}
function loadPlayer(){
 const fresh=newPlayerSave();
 try{
  const saved=JSON.parse(playerStorage.getItem(PLAYER_SAVE)||'null');
  if(saved?.version!==1)return fresh;
  fresh.highest=Math.max(0,Math.min(57,Math.floor(Number(saved.highest)||0)));
  fresh.current=Math.max(0,Math.min(fresh.highest,Math.floor(Number(saved.current)||0)));
  fresh.gear.coins=Math.max(0,Math.min(1000000000,Math.floor(Number(saved.gear?.coins)||0)));
  for(const id of ['armor','sword','boots','charm','punch'])fresh.gear[id]=saved.gear?.[id]===true;
  fresh.weapon=['pulse','sword','punch'].includes(saved.weapon)?saved.weapon:'pulse';
  if(fresh.weapon!=='pulse'&&!fresh.gear[fresh.weapon])fresh.weapon='pulse';
  fresh.paid=saved.paid===true;
  fresh.rewarded=Array.isArray(saved.rewarded)?saved.rewarded.filter(s=>typeof s==='string').slice(0,3000):[];
  for(const [name,status] of Object.entries(saved.poisoned||{}))if(['ChatGPT','Gemini','Claude','Super ChatGPT','Mega ChatGPT','Cloud GPT','Nova','Atlas'].includes(name)&&[1,2].includes(status?.remaining))fresh.poisoned[name]={remaining:status.remaining,source:49,completed:Array.isArray(status.completed)?status.completed.filter(n=>n===50||n===51):[]};
  fresh.pawns=Math.max(0,Math.min(9999,Math.floor(Number(saved.pawns)||0)));
  for(const type of ['p','n','b','r','q','k'])fresh.levels[type]=Math.max(0,Math.min(2,Math.floor(Number(saved.levels?.[type])||0)));
 }catch{}
 return fresh;
}
let playerSave=loadPlayer();
