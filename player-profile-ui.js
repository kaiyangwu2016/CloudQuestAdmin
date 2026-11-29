'use strict';
let profileReturnMode=null;
function escapeProfileName(name){return name.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function refreshPlayerProfiles(){
 refreshProfileMetadata();
 $('player-profiles-open').textContent='Player: '+activePlayerProfile.name;
 $('profile-current').textContent='Playing as '+activePlayerProfile.name+'. Profiles save separately in this browser. They do not sync between devices.';
 $('profile-list').innerHTML=playerProfiles.profiles.map(p=>'<article class="profile-card"><strong>'+escapeProfileName(p.name)+'</strong><button data-profile-switch="'+p.id+'" '+(p.id===activePlayerProfile.id?'disabled':'')+'>'+(p.id===activePlayerProfile.id?'Playing now':'Play this profile')+'</button></article>').join('');
}
function openPlayerProfiles(){
 if(profileReturnMode!==null||['market','armory','cast','ending-gallery','fruit-market'].includes(mode))return false;
 profileReturnMode=mode;mode='player-profiles';keys={};$('profile-name').value='';$('profile-feedback').textContent='Create a new profile to start a separate adventure, or rename your current profile.';refreshPlayerProfiles();$('player-profiles-dialog').showModal();return true;
}
function closePlayerProfiles(){const previous=profileReturnMode;profileReturnMode=null;$('player-profiles-dialog').close();if(previous!==null){mode=previous;keys={}}}
$('player-profiles-open').onclick=openPlayerProfiles;
$('player-profiles-close').onclick=closePlayerProfiles;
$('profile-new').onclick=()=>{const profile=createPlayerProfile($('profile-name').value);if(!profile){$('profile-feedback').textContent='Choose a new name with 1–30 characters. Up to 50 profiles can be saved. Your browser must allow saved data.';return}switchPlayerProfile(profile.id)};
$('profile-rename').onclick=()=>{if(renamePlayerProfile($('profile-name').value)){$('profile-feedback').textContent='Profile renamed. Your progress stays with you.';refreshPlayerProfiles()}else $('profile-feedback').textContent='Choose a different name with 1–30 characters.'};
$('profile-list').onclick=event=>{const button=event.target.closest('[data-profile-switch]');if(button)switchPlayerProfile(button.dataset.profileSwitch)};
$('player-profiles-dialog').addEventListener('cancel',event=>{event.preventDefault();closePlayerProfiles()});
$('player-profiles-dialog').addEventListener('close',()=>{if(profileReturnMode!==null&&!$('player-profiles-dialog').open){mode=profileReturnMode;profileReturnMode=null;keys={}}});
$('profile-name').addEventListener('keydown',event=>event.stopPropagation?.());
refreshPlayerProfiles();
