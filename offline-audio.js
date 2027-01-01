'use strict';
/* StoryVoice 1.7: IndexedDB-backed audio playback, no API key or external services. */
(()=>{
const $=id=>document.getElementById(id);
const audio=$('svAudio'), mode=$('svPlaybackMode'), file=$('svChapterAudio'), msg=$('svAudioStatus');
let url=null, generation=0, activeKey=null, lastSave=0;
function key(){const b=book();return b?`${b.id}:${b.chapter||0}`:null}
function openDB(){return new Promise((ok,fail)=>{const r=indexedDB.open('storyvoice-chapter-audio',1);r.onupgradeneeded=()=>r.result.createObjectStore('audio');r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)})}
async function dbAction(type,k,value){const db=await openDB();return new Promise((ok,fail)=>{const tx=db.transaction('audio',type==='get'?'readonly':'readwrite');const store=tx.objectStore('audio');const req=type==='get'?store.get(k):type==='put'?store.put(value,k):store.delete(k);req.onsuccess=()=>ok(req.result);req.onerror=()=>fail(req.error);tx.oncomplete=()=>db.close()})}
function cleanup(){audio.pause();audio.removeAttribute('src');audio.load();if(url){URL.revokeObjectURL(url);url=null}activeKey=null}
function persistPosition(){const b=book();if(!b||activeKey!==key())return;b.audioPositions??={};b.audioPositions[String(b.chapter||0)]=audio.currentTime||0;persist()}
function mediaInfo(){if(!('mediaSession' in navigator))return;const b=book();try{navigator.mediaSession.metadata=new MediaMetadata({title:b.chapters[b.chapter].title,artist:b.title,album:'StoryVoice'});navigator.mediaSession.setActionHandler('play',()=>audio.play());navigator.mediaSession.setActionHandler('pause',()=>audio.pause());navigator.mediaSession.setActionHandler('seekbackward',()=>{audio.currentTime=Math.max(0,audio.currentTime-15)});navigator.mediaSession.setActionHandler('seekforward',()=>{audio.currentTime=Math.min(audio.duration||Infinity,audio.currentTime+15)});navigator.mediaSession.setActionHandler('seekto',e=>{audio.currentTime=e.seekTime});navigator.mediaSession.setActionHandler('previoustrack',()=>stepAudio(-1));navigator.mediaSession.setActionHandler('nexttrack',()=>stepAudio(1))}catch(e){console.warn(e)}}
async function loadChapter(){const g=++generation;cleanup();const k=key();if(!k)return;msg.textContent='Prüfe gespeichertes Kapitel-Audio …';try{const blob=await dbAction('get',k);if(g!==generation)return;if(!blob){msg.textContent='Für dieses Kapitel ist noch keine Audiodatei gespeichert.';return}url=URL.createObjectURL(blob);audio.src=url;activeKey=k;audio.onloadedmetadata=()=>{if(g!==generation)return;const b=book();audio.currentTime=Math.min(b?.audioPositions?.[String(b.chapter||0)]||0,Math.max(0,(audio.duration||0)-1));mediaInfo()};msg.textContent='Offline-Audio bereit. ▶ startet die Wiedergabe.'}catch(e){msg.textContent='Audio-Speicherfehler: '+e.message}}
async function playAudio(){if(activeKey!==key())await loadChapter();if(!audio.src){msg.textContent='Bitte zuerst eine Audiodatei für dieses Kapitel importieren.';return}stopSpeech(false);stopSound();try{await audio.play();mediaInfo();msg.textContent='Audiowiedergabe läuft. Bildschirm kann gesperrt werden.'}catch(e){msg.textContent='Wiedergabe nicht möglich: '+e.message}}
async function stepAudio(delta){persistPosition();const b=book();if(!b)return;const next=(b.chapter||0)+delta;if(next<0||next>=b.chapters.length)return;b.chapter=next;b.offset=0;persist();renderPlayer();await loadChapter();await playAudio()}
file.addEventListener('change',async()=>{const f=file.files?.[0];if(!f)return;if(!f.type.startsWith('audio/')&&!/\.(mp3|m4a|ogg|wav|webm)$/i.test(f.name)){msg.textContent='Bitte eine Audiodatei auswählen.';return}try{await dbAction('put',key(),f);await loadChapter();msg.textContent='Gespeichert: '+f.name+' ('+(f.size/1048576).toFixed(1)+' MB)'}catch(e){msg.textContent='Import fehlgeschlagen: '+e.message}file.value=''});
$('svRemoveAudio').onclick=async()=>{if(!confirm('Audiodatei für dieses Kapitel entfernen?'))return;await dbAction('delete',key());await loadChapter()};
$('svAudioBack').onclick=()=>audio.currentTime=Math.max(0,audio.currentTime-15);
$('svAudioForward').onclick=()=>audio.currentTime=Math.min(audio.duration||Infinity,audio.currentTime+15);
audio.addEventListener('timeupdate',()=>{if(Date.now()-lastSave>4000){lastSave=Date.now();persistPosition()}});
audio.addEventListener('pause',persistPosition);
audio.addEventListener('ended',async()=>{persistPosition();const b=book();if($('autoNext').checked&&b&&b.chapter<b.chapters.length-1)await stepAudio(1);else msg.textContent='Kapitel beendet.'});
mode.addEventListener('change',()=>{cleanup();if(mode.value==='audio')loadChapter()});
const originalPlay=$('play').onclick,originalPause=$('pause').onclick,originalStop=$('stop').onclick;
$('play').onclick=()=>mode.value==='audio'?playAudio():originalPlay();
$('pause').onclick=()=>{if(mode.value==='audio'){audio.pause();msg.textContent='Pausiert.'}else originalPause()};
$('stop').onclick=()=>{cleanup();originalStop()};
for(const [id,d] of [['prev',-1],['next',1]]){const old=$(id).onclick;$(id).onclick=()=>mode.value==='audio'?stepAudio(d):old()}
$('chapterSelect').addEventListener('change',()=>{persistPosition();if(mode.value==='audio')loadChapter()});
const originalOpen=window.openBook;
window.openBook=function(b){cleanup();originalOpen(b);if(mode.value==='audio')loadChapter()};
const originalRender=window.renderPlayer;
window.renderPlayer=function(){originalRender();if(mode.value==='audio'&&activeKey!==key())loadChapter()};
window.addEventListener('pagehide',persistPosition);
})();
