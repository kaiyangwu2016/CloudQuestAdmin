'use strict';
// This tab keeps the profile it opened with. Another tab switching its active
// profile cannot redirect this tab's writes into somebody else's progress.
const PLAYER_PROFILES_KEY='cloud-quest-arcade-profiles-v1';
const PLAYER_PROFILE_SAVE_KEYS=['cloud-quest-arcade-progress-v1','cloud-quest-arcade-endings-v1','cloud-quest-arcade-chess-v1'];
function readPlayerProfiles(){
 try{
  const saved=JSON.parse(localStorage.getItem(PLAYER_PROFILES_KEY)||'null');
  if(saved?.version===1&&Array.isArray(saved.profiles)){
   const seen=new Set(),profiles=saved.profiles.filter(p=>p&&/^p\d+$/.test(p.id)&&typeof p.name==='string'&&p.name.trim()&&!seen.has(p.id)&&(seen.add(p.id),true)).slice(0,50).map(p=>({id:p.id,name:p.name.trim().slice(0,30)}));
   if(profiles.length)return {version:1,active:profiles.some(p=>p.id===saved.active)?saved.active:profiles[0].id,nextId:Math.max(...profiles.map(p=>Number(p.id.slice(1))),0)+1,profiles};
  }
 }catch{}
 const fresh={version:1,active:'p1',nextId:2,profiles:[{id:'p1',name:'Player 1'}]};
 // Preserve an existing player's local adventure once; new profiles start fresh.
 try{
  for(const key of PLAYER_PROFILE_SAVE_KEYS){const old=localStorage.getItem(key);if(old!==null&&localStorage.getItem(key+'.profile.p1')===null)localStorage.setItem(key+'.profile.p1',old)}
  localStorage.setItem(PLAYER_PROFILES_KEY,JSON.stringify(fresh));
 }catch{}
 return fresh;
}
let playerProfiles=readPlayerProfiles();
const activePlayerProfile=playerProfiles.profiles.find(p=>p.id===playerProfiles.active);
const playerStorage={getItem:key=>localStorage.getItem(key+'.profile.'+activePlayerProfile.id),setItem:(key,value)=>localStorage.setItem(key+'.profile.'+activePlayerProfile.id,value)};
function persistPlayerProfiles(){try{localStorage.setItem(PLAYER_PROFILES_KEY,JSON.stringify(playerProfiles));return true}catch{return false}}
function refreshProfileMetadata(){playerProfiles=readPlayerProfiles();const current=playerProfiles.profiles.find(p=>p.id===activePlayerProfile.id);if(current)activePlayerProfile.name=current.name}
function validPlayerProfileName(name){return typeof name==='string'&&name.trim().length>=1&&name.trim().length<=30}
function createPlayerProfile(name){
 refreshProfileMetadata();
 if(!validPlayerProfileName(name)||playerProfiles.profiles.length>=50)return null;
 name=name.trim();if(playerProfiles.profiles.some(p=>p.name.toLowerCase()===name.toLowerCase()))return null;
 const profile={id:'p'+playerProfiles.nextId++,name};playerProfiles.profiles.push(profile);
 if(!persistPlayerProfiles()){playerProfiles.profiles.pop();return null}return profile;
}
function renamePlayerProfile(name){
 refreshProfileMetadata();
 if(!validPlayerProfileName(name)||playerProfiles.profiles.some(p=>p.id!==activePlayerProfile.id&&p.name.toLowerCase()===name.trim().toLowerCase()))return false;
 const current=playerProfiles.profiles.find(p=>p.id===activePlayerProfile.id);if(!current)return false;
 const old=current.name;current.name=name.trim();if(!persistPlayerProfiles()){current.name=old;return false}activePlayerProfile.name=current.name;return true;
}
function switchPlayerProfile(id){
 refreshProfileMetadata();
 if(!playerProfiles.profiles.some(p=>p.id===id))return false;
 if(typeof savePlayer==='function')savePlayer();if(typeof saveEndings==='function')saveEndings();if(typeof saveChessMatch==='function')saveChessMatch();
 const previous=playerProfiles.active;playerProfiles.active=id;if(!persistPlayerProfiles()){playerProfiles.active=previous;return false}
 window.location.reload();return true;
}
