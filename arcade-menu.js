 'use strict';
const arcadeAdventureIntro=intro;
intro=function(index){if(stage<53&&index>=53){playModes.returnStage=stage;savePlayModes()}arcadeAdventureIntro(index)};
$('adventure-open').onclick=()=>intro(Math.min(playModes.returnStage,52));
const arcadeEndingGallery=refreshEndingGallery;
refreshEndingGallery=function(){arcadeEndingGallery();for(const id of Object.keys(endingState.collection)){const ending=endingById(id);if(!ending)continue;$('ending-cards').innerHTML+='<button data-public-replay="'+id+'">Replay '+ending.title+'</button>'}};
function endingById(id){if(id.startsWith('sword-')){const finisher=swordFinishers.find(f=>id==='sword-'+f.id);return finisher?{...finisher,id,finisher}:null}return extraEndings.find(e=>e.id===id)}
let arcadeReplayMode=null;
$('ending-cards').addEventListener('click',event=>{const button=event.target.closest('[data-public-replay]');if(!button||!endingState.collection[button.dataset.publicReplay])return;const ending=endingById(button.dataset.publicReplay);if(!ending)return;arcadeReplayMode=endingGalleryReturn;$('endings-modal').close();endingScene={...ending,chapter:21,clock:0,guaranteed:false};mode='arcade-ending-replay';$('overlay').style.display='none'});
const arcadeMenuGo=$('go').onclick;$('go').onclick=()=>{if(mode==='arcade-ending-replay-done'){mode=arcadeReplayMode||'title';arcadeReplayMode=null;$('endings').onclick();return}arcadeMenuGo()};

const arcadeReplayUpdate=update;update=function(dt){if(mode==='arcade-ending-replay'){endingScene.clock+=dt;if(endingScene.clock>=5){show(endingScene.title,endingScene.text,'Back to endings');mode='arcade-ending-replay-done'}return}arcadeReplayUpdate(dt)};
const arcadeReplayRender=render;render=function(){arcadeReplayRender();if(mode==='arcade-ending-replay'||mode==='arcade-ending-replay-done')drawSecretEndingScene()};
