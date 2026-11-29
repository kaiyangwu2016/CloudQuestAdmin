'use strict';
// Browser speech recognition fills the existing text boxes. It never submits
// a roast. Only one microphone session is active.
const voiceTargets={
 roast:{input:'roast-custom-input',button:'roast-voice-button',status:'roast-voice-status',limit:240,label:'Speak my roast'},
};
let voiceSession=null,voiceSerial=0;
const voiceRecognitionClass=()=>window.SpeechRecognition||window.webkitSpeechRecognition;
function voiceTargetEditable(key){
 if(voiceTargets[key]?.canEdit)return voiceTargets[key].canEdit();
 if(key==='roast')return isRoast()&&mode==='roast-battle'&&roastScene()?.phase==='choose';
 return false;
}
function voiceContext(key){return voiceTargets[key]?.context?voiceTargets[key].context():key==='roast'?roastScene():null}
function voiceSessionValid(session){return voiceSession===session&&voiceTargetEditable(session.target)&&voiceContext(session.target)===session.context}
function setVoiceStatus(key,message){$(voiceTargets[key].status).textContent=message}
function refreshVoiceButtons(){
 const supported=!!voiceRecognitionClass();
 for(const [key,target] of Object.entries(voiceTargets)){
  const active=voiceSession?.target===key,button=$(target.button);button.disabled=false;button.textContent=active?'Stop microphone':target.label;button.setAttribute?.('aria-pressed',String(active));
  if(!supported&&!$(target.status).textContent)setVoiceStatus(key,'Click for voice-typing help. This browser does not expose speech recognition here.');
 }
}
function storeVoiceText(session,text){
 if(!voiceSessionValid(session))return false;
 const target=voiceTargets[session.target],value=text.slice(0,target.limit);$(target.input).value=value;session.preview=value;
 if(session.target==='roast'){const scene=roastScene();scene.draft=value;$('roast-custom-count').textContent=value.length+' / 240';saveRoasts()}
 if(target.onText)target.onText(value);
 return true;
}
function detachVoiceRecognition(session){for(const name of ['onstart','onresult','onerror','onend','onspeechend'])session.recognition[name]=null}
function stopVoiceInput(message='Microphone stopped. Review your text, then submit it yourself.'){
 const session=voiceSession;if(!session)return false;voiceSession=null;detachVoiceRecognition(session);
 try{session.recognition.abort()}catch{}
 setVoiceStatus(session.target,message);refreshVoiceButtons();return true;
}
function startVoiceInput(key){
 const target=voiceTargets[key];if(!target)return false;
 if(voiceSession?.target===key)return stopVoiceInput();
 if(!voiceTargetEditable(key)){setVoiceStatus(key,key==='roast'?'Press Next exchange, or enter the chapter, before speaking your next roast.':'Return to the beat composer before speaking.');return false}
 if(voiceSession)stopVoiceInput();
 const Recognition=voiceRecognitionClass();if(!Recognition){setVoiceStatus(key,'Speech recognition is unavailable in this browser view. Open the game in a browser tab using the link below, or click the text box and use your device’s keyboard Dictation. You can still type.');$(target.input).focus?.();refreshVoiceButtons();return false}
 if(String($(target.input).value||'').length>=target.limit){setVoiceStatus(key,'This text box is full. Shorten it before adding speech.');return false}
 let recognition;try{recognition=new Recognition()}catch{setVoiceStatus(key,'The microphone service could not start. You can still type.');return false}
 const session={id:++voiceSerial,target:key,recognition,context:voiceContext(key),prefix:String($(target.input).value||'').trimEnd(),preview:String($(target.input).value||'')};
 voiceSession=session;recognition.lang=window.navigator?.language||'en-US';recognition.continuous=false;recognition.interimResults=true;recognition.maxAlternatives=1;
 recognition.onstart=()=>{if(voiceSession!==session)return;if(!voiceSessionValid(session)){stopVoiceInput('Microphone stopped because you left this input.');return}session.listening=true;setVoiceStatus(key,'Listening… Speak your '+(target.noun||(key==='roast'?'roast':'beat'))+'. Nothing is submitted automatically.');refreshVoiceButtons()};
 recognition.onresult=event=>{
  if(!voiceSessionValid(session)){if(voiceSession===session)stopVoiceInput('Microphone stopped because you left this input.');return}
  // Rebuild the recognition result instead of appending each interim update:
  // a final result often replaces earlier guesses of the same spoken words.
  const chunks=[];for(let i=0;i<event.results.length;i++){const text=event.results[i]?.[0]?.transcript;if(typeof text==='string')chunks.push(text)}
  const spoken=chunks.join(' ').replace(/\s+/g,' ').trim();if(!spoken)return;
  const combined=(session.prefix?session.prefix+' ':'')+spoken;storeVoiceText(session,combined);
  if(combined.length>=target.limit)stopVoiceInput('Reached the '+target.limit+'-character limit. Review and edit the text before submitting.');
 };
 recognition.onerror=event=>{
  if(voiceSession!==session)return;
  const errors={'not-allowed':'Microphone access was blocked. Allow it in this site’s browser permissions, or keep typing.','service-not-allowed':'Speech recognition is blocked by this browser. You can still type.','audio-capture':'No microphone was found. Connect or enable one, or keep typing.','no-speech':'No speech was heard. Press the microphone button to try again.',network:'The speech service could not connect. Check your connection, or keep typing.',aborted:'Microphone stopped. Your text is kept.','language-not-supported':'This speech language is unavailable. You can still type.'};
  stopVoiceInput(errors[event.error]||'Voice typing stopped. Your text is kept; you can edit it or try again.');
 };
 recognition.onend=()=>{if(voiceSession!==session)return;voiceSession=null;detachVoiceRecognition(session);setVoiceStatus(key,'Voice typing finished. Review your text, then press '+(target.submitLabel||(key==='roast'?'Drop my roast.':'Lead this beat.')));refreshVoiceButtons()};
 recognition.onspeechend=()=>{if(voiceSession===session)try{recognition.stop()}catch{stopVoiceInput()}};
 setVoiceStatus(key,'Starting microphone… Allow microphone access if your browser asks.');refreshVoiceButtons();
 try{recognition.start();return true}catch{stopVoiceInput('Voice typing could not start. Press the microphone to retry, or keep typing.');return false}
}
function registerVoiceTarget(key,target){
 voiceTargets[key]=target;
 $(target.button).onclick=()=>startVoiceInput(key);
 $(target.input).addEventListener('input',()=>{if(voiceSession?.target===key)stopVoiceInput('Microphone stopped so you can edit. Your typed text is kept.')});
 refreshVoiceButtons();
}
for(const [key,target] of Object.entries(voiceTargets))registerVoiceTarget(key,target);
const voiceRoastPerform=performRoast;
performRoast=function(...args){if(voiceSession?.target==='roast')stopVoiceInput();return voiceRoastPerform(...args)};
const voiceRoastRefresh=refreshRoastUI;
refreshRoastUI=function(){voiceRoastRefresh();refreshVoiceButtons()};
const voiceIntro=intro;
intro=function(...args){if(voiceSession)stopVoiceInput('Microphone stopped because you changed chapters.');voiceIntro(...args);refreshVoiceButtons()};
const voiceUpdate=update;
update=function(dt){if(voiceSession&&!voiceSessionValid(voiceSession))stopVoiceInput('Microphone stopped because you left this input.');voiceUpdate(dt)};
window.addEventListener('blur',()=>{if(voiceSession?.listening)stopVoiceInput('Microphone stopped because you switched away. Your text is kept.')});
window.addEventListener('pagehide',()=>{if(voiceSession)stopVoiceInput()});
document.addEventListener?.('visibilitychange',()=>{if(document.visibilityState==='hidden'&&voiceSession)stopVoiceInput('Microphone stopped because this tab is hidden. Your text is kept.')});
refreshVoiceButtons();