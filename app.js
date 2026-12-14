'use strict';
const $=id=>document.getElementById(id), KEY='storyvoice-books-v1', PREF='storyvoice-settings-v1';
const uid=()=>String(Date.now())+Math.random().toString(36).slice(2,7);
const sample={id:uid(),title:'Willkommen bei StoryVoice',type:'story',chapters:[{title:'Kapitel 1 – Eine ruhige Nacht',text:'Über den stillen Wiesen ging langsam der Mond auf. Die Blätter bewegten sich sanft im Abendwind. Weit entfernt rauschte das Meer. Es war eine gute Nacht, um eine Geschichte zu hören.'},{title:'Kapitel 2 – Der Morgen',text:'Am nächsten Morgen fiel warmes Licht durch die Fenster. Die Vögel sangen, und ein neuer Tag begann.'}],chapter:0,offset:0};
let books=read(KEY,[sample]), current=books[0]?.id, editing=null, draft=[], voices=[], speaking=false, paused=false, token=0, chunks=[], chunkIndex=0, charOffset=0, ambientCtx=null, ambientNodes=[], ambientAudio=null, ambientTimer=null, fadeTimer=null, afterTimer=null, sleepTimer=null, sleepDeadline=0, installPrompt=null;
function read(k,fallback){try{let v=JSON.parse(localStorage.getItem(k));return v??fallback}catch{return fallback}}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(books))}catch{alert('Speicher voll. Bitte Bibliothek sichern und ältere Einträge löschen.')}}
function book(){return books.find(b=>b.id===current)}
function tab(t){document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('active',x.dataset.tab===t));document.querySelectorAll('.panel').forEach(x=>x.classList.toggle('active',x.id===t));if(t==='player')renderPlayer()}
document.querySelectorAll('nav button').forEach(x=>x.onclick=()=>tab(x.dataset.tab));
function el(tag,txt){let e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;return e}
function renderBooks(){let area=$('books');area.replaceChildren();area.classList.toggle('book-grid',document.body.classList.contains('normal-view'));let visible=books.filter(b=>!$('bookFilter')||$('bookFilter').value==='all'||b.type===$('bookFilter').value);if(!visible.length)area.append(el('p','Noch keine Einträge.'));for(let b of visible){let box=el('div');box.className='book';if(document.body.classList.contains('normal-view')){let cover=el('div',b.type==='learn'?'📚':'🌙');cover.className='book-cover'+(b.type==='learn'?' learn':'');box.append(cover)}box.append(el('h3',b.title),el('p',`${b.type==='learn'?'Lernen':'Geschichte'} · ${b.chapters.length} Kapitel`));let r=el('div');r.className='row';let listen=el('button','▶ Anhören'),edit=el('button','✎ Bearbeiten');listen.onclick=()=>{stopSpeech(false);current=b.id;renderPlayer();tab('player')};edit.onclick=()=>openEditor(b);r.append(listen,edit);box.append(r);area.append(box)}}
function parseChapters(s){const lines=s.replace(/\r/g,'').split('\n'), regex=/^\s*(?:#{1,4}\s*)?(?:(?:kapitel|chapter|lektion|abschnitt|teil)\s+\d+\b[^\n]*|\d+[.)]\s+\S.+)\s*$/i;let out=[],title=null,buffer=[];function flush(){let text=buffer.join('\n').trim();if(text||title)out.push({title:title||`Kapitel ${out.length+1}`,text});buffer=[]}for(let line of lines){if(regex.test(line)){if(title!==null||buffer.some(x=>x.trim()))flush();title=line.replace(/^\s*#+\s*/,'').trim()}else buffer.push(line)}flush();return out.length?out:[{title:'Kapitel 1',text:s.trim()}]}
function openEditor(b){editing=b?.id||null;$('title').value=b?.title||'';$('type').value=b?.type||'story';draft=b?structuredClone(b.chapters):[];$('source').value='';renderDraft();tab('editor')}
function renderDraft(){let area=$('chapterEditor');area.replaceChildren();draft.forEach((c,i)=>{let box=el('div');box.className='chapter';box.append(el('h3',`Kapitel ${i+1}`));let name=el('input');name.value=c.title;name.placeholder='Kapitelname';name.oninput=()=>c.title=name.value;let text=el('textarea');text.value=c.text;text.oninput=()=>c.text=text.value;let r=el('div');r.className='row';for(let [label,action] of [['↑',()=>move(i,-1)],['↓',()=>move(i,1)],['Entfernen',()=>{draft.splice(i,1);renderDraft()}]]){let b=el('button',label);b.onclick=action;r.append(b)}box.append(name,text,r);area.append(box)})}
function move(i,d){let j=i+d;if(j<0||j>=draft.length)return;[draft[i],draft[j]]=[draft[j],draft[i]];renderDraft()}
$('newBook').onclick=()=>openEditor(null);$('parse').onclick=()=>{let s=$('source').value.trim();if(!s)return alert('Bitte zuerst Text einfügen.');draft.push(...parseChapters(s));$('source').value='';$('parseInfo').textContent=`${draft.length} Kapitel im Entwurf.`;renderDraft()};$('addChapter').onclick=()=>{draft.push({title:`Kapitel ${draft.length+1}`,text:''});renderDraft()};$('txt').onchange=async e=>{let f=e.target.files[0];if(f){$('source').value=await f.text();$('parse').click()}e.target.value=''};
$('saveBook').onclick=()=>{let title=$('title').value.trim();if(!title)return alert('Bitte einen Titel eingeben.');if(!draft.length)return alert('Bitte mindestens ein Kapitel anlegen.');let b=editing?books.find(x=>x.id===editing):null;if(b){Object.assign(b,{title,type:$('type').value,chapters:structuredClone(draft)});b.chapter=Math.min(b.chapter||0,draft.length-1);b.offset=0}else{b={id:uid(),title,type:$('type').value,chapters:structuredClone(draft),chapter:0,offset:0};books.unshift(b)}current=b.id;persist();renderBooks();tab('library')};
$('deleteBook').onclick=()=>{if(!editing)return openEditor(null);if(!confirm('Dieses Hörbuch wirklich löschen?'))return;books=books.filter(x=>x.id!==editing);current=books[0]?.id;persist();renderBooks();openEditor(null);tab('library')};
$('export').onclick=()=>{let blob=new Blob([JSON.stringify({format:'storyvoice-1',books},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='storyvoice-bibliothek.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('restore').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let data=JSON.parse(await f.text());if(data.format!=='storyvoice-1'||!Array.isArray(data.books))throw Error('Falsches Format');let valid=data.books.filter(b=>typeof b.title==='string'&&Array.isArray(b.chapters)&&b.chapters.every(c=>typeof c.title==='string'&&typeof c.text==='string'));if(!confirm(`${valid.length} Hörbücher importieren? Vorhandene bleiben erhalten.`))return;let existing=new Set(books.map(b=>b.id));for(let b of valid){if(existing.has(b.id))b.id=uid();books.push(b)}persist();renderBooks()}catch(err){alert('Import fehlgeschlagen: '+err.message)}e.target.value=''};
function renderPlayer(){let b=book();$('playerTitle').textContent=b?.title||'Hörbuch auswählen';let select=$('chapterSelect');select.replaceChildren();if(!b)return;for(let i=0;i<b.chapters.length;i++){let o=el('option',b.chapters[i].title);o.value=i;select.append(o)}select.value=Math.min(b.chapter||0,b.chapters.length-1);$('readingText').textContent=b.chapters[+select.value]?.text||'';updateProgress()}
$('chapterSelect').onchange=()=>{stopSpeech(false);let b=book();if(!b)return;b.chapter=+$('chapterSelect').value;b.offset=0;persist();renderPlayer()};
function updateProgress(){let b=book(),c=b?.chapters[b.chapter||0],pct=c?.text.length?Math.min(100,Math.round((b.offset||0)/c.text.length*100)):0;$('progressFill').style.width=pct+'%';$('position').textContent=`Fortschritt im Kapitel: ${pct} %`}
function status(s){$('status').textContent=s}
function splitText(text,start){let out=[],remaining=text.slice(start),offset=start;while(remaining.length){let n=Math.min(180,remaining.length);if(n<remaining.length){let sub=remaining.slice(0,n),cut=Math.max(sub.lastIndexOf('. '),sub.lastIndexOf('! '),sub.lastIndexOf('? '),sub.lastIndexOf('\n'));if(cut>65)n=cut+1;else{cut=sub.lastIndexOf(' ');if(cut>65)n=cut+1}}out.push({text:remaining.slice(0,n),offset});offset+=n;remaining=remaining.slice(n)}return out}
function stopSpeech(stopAmbient=true){token++;stopPiperAudio();speechSynthesis.cancel();speaking=false;paused=false;clearTimeout(afterTimer);clearTimeout(sleepTimer);if(stopAmbient)stopSound();status('Gestoppt.');}
function startSpeech(fromBeginning=false){if(!('speechSynthesis'in window)){alert('Dieser Browser unterstützt keine Sprachausgabe.');return}let b=book();if(!b)return;let c=b.chapters[b.chapter||0];if(!c)return;if(fromBeginning)b.offset=0;if((b.offset||0)>=c.text.length)b.offset=0;stopSpeech(false);speaking=true;let t=token;chunks=splitText(c.text,b.offset||0);chunkIndex=0;startSound();if(+$('sleepTimer').value>0){sleepDeadline=Date.now()+Number($('sleepTimer').value)*60000;scheduleSleep(t)}if($('speechEngine').value==='piper')sayPiperChunk(t);else sayChunk(t)}
function scheduleSleep(t){clearTimeout(sleepTimer);sleepTimer=setTimeout(()=>{if(t!==token)return;stopSpeech(false);finishSound()},Math.max(0,sleepDeadline-Date.now()))}
function sayChunk(t){if(t!==token||!speaking)return;let b=book();if(chunkIndex>=chunks.length){b.offset=0;persist();updateProgress();speaking=false;let last=b.chapter>=b.chapters.length-1;let shouldContinue=$('autoNext').checked&&!last;let afterChapter=$('afterWhen').value==='chapter';if(afterChapter||!shouldContinue){finishSound()}if(shouldContinue){b.chapter++;b.offset=0;persist();renderPlayer();if(afterChapter){status('Kapitel beendet. Musik läuft nach.');return}startSpeech()}else status('Kapitel beendet.');return}let part=chunks[chunkIndex],u=new SpeechSynthesisUtterance(part.text);u.lang='de-DE';let v=voices.find(x=>x.voiceURI===$('voice').value);if(v)u.voice=v;u.rate=Number($('rate').value);u.pitch=Number($('pitch').value);u.onstart=()=>{if(t===token)status('Wird vorgelesen …')};u.onend=()=>{if(t!==token)return;b.offset=part.offset+part.text.length;persist();updateProgress();chunkIndex++;if($('speechEngine').value==='piper')sayPiperChunk(t);else sayChunk(t)};u.onerror=e=>{if(t!==token)return;if(e.error==='interrupted'||e.error==='canceled')return;status('Sprachausgabe-Fehler: '+e.error);speaking=false};speechSynthesis.speak(u)}
$('play').onclick=()=>{if(paused){if($('speechEngine').value==='piper'&&piperAudio)piperAudio.play();else speechSynthesis.resume();paused=false;status('Wird vorgelesen …')}else if(!speaking)startSpeech()};$('pause').onclick=()=>{if(speaking&&!paused){if($('speechEngine').value==='piper'&&piperAudio)piperAudio.pause();else speechSynthesis.pause();paused=true;status('Pausiert.')}};$('stop').onclick=()=>stopSpeech();$('prev').onclick=()=>stepChapter(-1);$('next').onclick=()=>stepChapter(1);
function stepChapter(n){let b=book();if(!b)return;let was=speaking;stopSpeech(false);b.chapter=Math.max(0,Math.min(b.chapters.length-1,(b.chapter||0)+n));b.offset=0;persist();renderPlayer();if(was)startSpeech()}
function loadVoices(){voices=speechSynthesis.getVoices();let sel=$('voice'),prior=sel.value||read(PREF,{}).voice;sel.replaceChildren();let german=voices.filter(v=>/^de/i.test(v.lang)),list=$('allVoices').checked?voices:(german.length?german:voices);for(let v of list){let o=el('option',`${v.name} (${v.lang})${v.localService?' · offline':''}`);o.value=v.voiceURI;sel.append(o)}if(list.some(v=>v.voiceURI===prior))sel.value=prior;if($('voiceDiagnostics'))$('voiceDiagnostics').textContent=voices.length?voices.map((v,i)=>`${i+1}. ${v.name} · ${v.lang} · ${v.localService?'lokal':'online/unklar'}`).join('\n'):'Keine Stimmen gemeldet.';if($('voiceInfo'))$('voiceInfo').textContent=`${german.length} deutsche Stimme(n) erkannt · ${voices.length} insgesamt. Die verfügbaren Stimmen werden von Android und dem Browser bestimmt.`;if(!list.length){let o=el('option','Systemstandard – Stimmen werden geladen');o.value='';sel.append(o)}}
if('speechSynthesis'in window){loadVoices();speechSynthesis.onvoiceschanged=loadVoices;setTimeout(loadVoices,350);setTimeout(loadVoices,1200);setTimeout(loadVoices,3000)}
function setMode(m){let presets={sleep:[.8,.95,'narrator'],learn:[.95,1,'coach'],normal:[1,1,'narrator']};let [rate,pitch,profile]=presets[m];$('rate').value=rate;$('pitch').value=pitch;$('profile').value=profile;syncRanges()}
function syncRanges(){$('rateValue').textContent=Number($('rate').value).toFixed(2)+'×';$('pitchValue').textContent=Number($('pitch').value).toFixed(2);$('ambientValue').textContent=$('ambientVolume').value+' %';updateAmbientVolume()}
$('mode').onchange=()=>setMode($('mode').value);$('profile').onchange=()=>{let p=$('profile').value;let presets={narrator:[.85,.9],narratress:[.85,1.08],child:[.95,1.22],teen:[1.05,1.1],coach:[.9,1]};[$('rate').value,$('pitch').value]=presets[p];syncRanges()};
for(let id of ['rate','pitch','ambientVolume'])$(id).oninput=syncRanges;
$('testVoice').onclick=()=>{speechSynthesis.cancel();let u=new SpeechSynthesisUtterance('Willkommen bei StoryVoice. Ich lese dir jetzt ganz in Ruhe eine kleine Geschichte vor.');let v=voices.find(v=>v.voiceURI===$('voice').value);if(v)u.voice=v;u.lang='de-DE';u.rate=Number($('rate').value);u.pitch=Number($('pitch').value);speechSynthesis.speak(u)};
// Two ambience sources: local user recordings and original procedural WebAudio sound.
// A nonlinear volume curve keeps the background far below the spoken voice.
let recordingURL=null, recordingBlob=null, noiseSources=[];
function gainLevel(){let n=Number($('ambientVolume').value)/100;return Math.pow(n,1.7)*0.85}
function updateAmbientVolume(){let g=gainLevel();if(ambientCtx&&ambientNodes[0])ambientNodes[0].gain.setTargetAtTime(g,ambientCtx.currentTime,.12);if(ambientAudio)ambientAudio.volume=Math.min(1,g)}
function openSoundDB(){return new Promise((resolve,reject)=>{let r=indexedDB.open('storyvoice-sounds',1);r.onupgradeneeded=()=>r.result.createObjectStore('recordings');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function saveRecording(blob){let db=await openSoundDB();await new Promise((resolve,reject)=>{let t=db.transaction('recordings','readwrite');t.objectStore('recordings').put(blob,'nature');t.oncomplete=resolve;t.onerror=()=>reject(t.error)});db.close()}
async function loadRecording(){try{let db=await openSoundDB();let data=await new Promise((resolve,reject)=>{let r=db.transaction('recordings').objectStore('recordings').get('nature');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});db.close();recordingBlob=data||null;$('recordingName').textContent=data?`Gespeichert: ${(data.name||'Naturaufnahme')} (${(data.size/1048576).toFixed(1)} MB)`:'Noch keine Aufnahme gespeichert.'}catch(e){$('recordingName').textContent='Speicher nicht verfügbar: '+e.message}}
$('recordingFile').onchange=async e=>{let f=e.target.files[0];if(!f)return;if(!f.type.startsWith('audio/'))return alert('Bitte eine Audiodatei auswählen.');try{await saveRecording(f);await loadRecording();soundStatus('Aufnahme gespeichert. Mit „Klang testen“ abspielen.')}catch(err){alert('Speichern fehlgeschlagen: '+err.message)}e.target.value=''};
$('removeRecording').onclick=async()=>{try{let db=await openSoundDB();await new Promise((res,rej)=>{let t=db.transaction('recordings','readwrite');t.objectStore('recordings').delete('nature');t.oncomplete=res;t.onerror=()=>rej(t.error)});db.close();recordingBlob=null;stopSound();await loadRecording()}catch(e){alert(e.message)}};
$('soundSource').onchange=()=>{$('recordingOptions').hidden=$('soundSource').value!=='recording';stopSound()};
$('allVoices').onchange=()=>{loadVoices();savePrefs()};
function makeNoise(ctx,seconds=13){let b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*seconds),ctx.sampleRate),d=b.getChannelData(0);let prev=0;for(let i=0;i<d.length;i++){prev=prev*.82+(Math.random()*2-1)*.18;d[i]=prev*.85+(Math.random()*2-1)*.15}return b}
function startSound(){stopSound();if($('soundSource').value==='recording'){
 if(!recordingBlob){soundStatus('Bitte zuerst eine eigene Naturaufnahme auswählen.');return}
 recordingURL=URL.createObjectURL(recordingBlob);ambientAudio=new Audio();ambientAudio.preload='metadata';ambientAudio.loop=true;ambientAudio.volume=gainLevel();ambientAudio.onerror=()=>soundStatus('Datei kann nicht abgespielt werden. Bitte MP3 oder OGG testen.');ambientAudio.src=recordingURL;ambientAudio.play().then(()=>soundStatus('Naturaufnahme läuft.')).catch(e=>soundStatus('Abspielen fehlgeschlagen: '+e.message));return;
}
if($('ambient').value==='off'){soundStatus('Bitte zuerst ein künstliches Geräusch auswählen.');return}
try{let ctx=new (window.AudioContext||window.webkitAudioContext)();ambientCtx=ctx;let master=ctx.createGain();master.gain.value=gainLevel();master.connect(ctx.destination);ambientNodes=[master];let kind=$('ambient').value;
 if(kind==='music'){for(let freq of [130.81,196,261.63]){let osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.value=freq;gain.gain.value=.12;osc.connect(gain).connect(master);osc.start();ambientNodes.push(osc)}}
 else {let src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),motion=ctx.createGain();src.buffer=makeNoise(ctx);src.loop=true;filter.type=kind==='forest'?'bandpass':'lowpass';filter.frequency.value=kind==='sea'?450:kind==='forest'?1300:3200;motion.gain.value=.65;src.connect(filter).connect(motion).connect(master);src.start();ambientNodes.push(src);
 let next=()=>{if(ambientCtx!==ctx)return;let now=ctx.currentTime,seconds=kind==='sea'?3+Math.random()*5:kind==='forest'?1+Math.random()*4:2+Math.random()*4;motion.gain.cancelScheduledValues(now);motion.gain.setTargetAtTime(.2+Math.random()*.7,now,seconds/3);filter.frequency.setTargetAtTime((kind==='sea'?250:kind==='forest'?900:2000)+Math.random()*(kind==='sea'?550:kind==='forest'?1400:2300),now,seconds/3);ambientTimer=setTimeout(next,seconds*1000)};next();
 }soundStatus('Künstlicher Klang läuft.')}catch(e){soundStatus('Hintergrundklang nicht verfügbar: '+e.message)}}
function soundStatus(message){$('soundStatus').textContent=message}
function stopSound(){clearTimeout(ambientTimer);clearTimeout(fadeTimer);ambientTimer=null;fadeTimer=null;if(ambientAudio){ambientAudio.pause();ambientAudio.src='';ambientAudio=null}if(recordingURL){URL.revokeObjectURL(recordingURL);recordingURL=null}if(ambientCtx){ambientCtx.close().catch(()=>{});ambientCtx=null}ambientNodes=[]}
function finishSound(){clearTimeout(afterTimer);let m=$('afterMinutes').value;if(m==='unlimited')return;if(m==='0'){stopSound();return}let mins=Number(m);afterTimer=setTimeout(()=>{if(!$('fade').checked){stopSound();return}if(ambientCtx&&ambientNodes[0]){let ctx=ambientCtx,master=ambientNodes[0];master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(0,ctx.currentTime,5)}if(ambientAudio){let initial=ambientAudio.volume,steps=40,i=0;let interval=setInterval(()=>{if(!ambientAudio){clearInterval(interval);return}i++;ambientAudio.volume=Math.max(0,initial*(1-i/steps));if(i>=steps)clearInterval(interval)},500)}fadeTimer=setTimeout(stopSound,21000)},mins*60000)}
$('ambientTest').onclick=()=>{soundStatus('Starte Klang …');startSound()};$('ambientStop').onclick=()=>{stopSound();soundStatus('Klang gestoppt.')};
$('refreshVoices').onclick=()=>{loadVoices();setTimeout(loadVoices,700)};
// Piper TTS experiment: browser-only inference using @mintplex-labs/piper-tts-web.
// This library fetches model files and caches them in origin-private file storage.
let piperLib=null,piperAudio=null,piperAudioURL=null,piperLoading=null;
const PIPER_MODULES=['https://esm.sh/@mintplex-labs/piper-tts-web?bundle','https://cdn.jsdelivr.net/npm/@mintplex-labs/piper-tts-web/+esm'];
function piperStatus(message){$('piperStatus').textContent=message}
function stopPiperAudio(){if(piperAudio){piperAudio.pause();piperAudio.onended=null;piperAudio.onerror=null;piperAudio.src='';piperAudio=null}if(piperAudioURL){URL.revokeObjectURL(piperAudioURL);piperAudioURL=null}}
async function piperApi(){
 if(piperLib)return piperLib;
 if(!piperLoading)piperLoading=(async()=>{
  let errors=[];
  for(const url of PIPER_MODULES){
   try{
    const mod=await import(/* webpackIgnore: true */ url);
    if(typeof mod.predict!=='function'||typeof mod.voices!=='function')throw Error('Schnittstelle nicht vorhanden');
    piperStatus('Piper-Bibliothek geladen. Prüfe Sprachmodell …');
    return piperLib=mod;
   }catch(e){errors.push(new URL(url).hostname+': '+(e?.message||e));}
  }
  throw Error('Bibliothek konnte nicht geladen werden: '+errors.join(' | '));
 })().catch(e=>{piperLoading=null;throw e});
 return piperLoading;
}
// Version 1.3.3: explicitly probe the WASM resources and offer an alternate runtime path.
// This does not claim to bundle the runtime: it remains a network-dependent experiment.
const ORT_VERSION='1.18.0';
const ORT_BASES=[
 'https://cdn.jsdelivr.net/npm/onnxruntime-web@'+ORT_VERSION+'/dist/',
 'https://unpkg.com/onnxruntime-web@'+ORT_VERSION+'/dist/',
 'https://cdnjs.cloudflare.com/ajax/libs/onnxruntime-web/'+ORT_VERSION+'/'
];
let ortProbeResult=null;
async function probeOrt(){
 const info=$('piperDiagnostics');info.textContent='Prüfe WebAssembly und alternative ONNX-Quellen …';
 const results=[];
 for(const base of ORT_BASES){
  const url=base+'ort-wasm-simd.mjs';
  try{const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(9000)});
   const type=response.headers.get('content-type')||'';
   if(!response.ok)throw Error('HTTP '+response.status);
   const content=await response.text();
   if(!content.includes('WebAssembly')&&!content.includes('wasm'))throw Error('Unerwarteter Modulinhalt');
   results.push('✓ '+new URL(base).hostname+' erreichbar ('+Math.round(content.length/1024)+' KB)');
   if(!ortProbeResult)ortProbeResult=base;
  }catch(e){results.push('✗ '+new URL(base).hostname+': '+e.message)}
 }
 info.textContent=results.join(' · ')+(ortProbeResult?' · Mindestens eine Quelle erreichbar. Das beweist noch nicht, dass Piper startet.':' · Keine geprüfte Quelle erreichbar.');
 return ortProbeResult;
}
$('piperDiagnose').onclick=probeOrt;
$('piperReset').onclick=()=>{piperLib=null;piperLoading=null;stopPiperAudio();piperStatus('Piper-Engine zurückgesetzt. Bitte Laufzeit prüfen und erneut testen.');};
function piperError(e){const msg=e?.message||String(e);const hint=/ort-wasm|backend|onnx/i.test(msg)?'ONNX-Laufzeit konnte nicht starten. Bitte „Laufzeit prüfen“ ausführen. Die App verwendet derzeit noch externe ONNX-Dateien.':'Bitte Internetverbindung prüfen.';piperStatus('Fehler: '+msg+' · '+hint+' Android-Stimme bleibt verfügbar.');return msg}
async function piperFind(){piperStatus('Lade Piper-Stimmenliste …');try{let api=await piperApi(),all=await api.voices();let keys=Array.isArray(all)?all.map(v=>typeof v==='string'?v:(v.key||v.id||v.voiceId)).filter(Boolean):Object.keys(all||{});let german=keys.filter(k=>/^de[_-]/i.test(k)).sort();let sel=$('piperVoice'),old=sel.value||read(PREF,{}).piperVoice;sel.replaceChildren();for(let key of german){let o=document.createElement('option');o.value=key;o.textContent=key.replace(/^de_DE-/,'').replace(/-(low|medium|high)$/,' ($1)');sel.append(o)}if(german.includes(old))sel.value=old;else if(german.some(k=>/thorsten.*low/i.test(k)))sel.value=german.find(k=>/thorsten.*low/i.test(k));piperStatus(german.length?`${german.length} deutsche Modelle gefunden. Wähle eine Stimme und tippe auf „Piper testen“. Beim ersten Mal werden Modelldaten geladen.`:'Keine deutschen Modelle in dieser Bibliothek gefunden.');savePrefs()}catch(e){piperError(e)}}
$('piperFind').onclick=piperFind;
$('piperDownload').onclick=async()=>{let id=$('piperVoice').value;if(!id){piperStatus('Bitte zuerst deutsche Stimmen suchen.');return}piperStatus('Lade Modell '+id+' … das kann dauern.');try{let api=await piperApi();await api.download(id,p=>{if(p&&p.total){piperStatus(`Modell-Download: ${Math.round(p.loaded/p.total*100)} %`)}else piperStatus('Lade Sprachmodell …')});piperStatus('Modell gespeichert: '+id)}catch(e){piperError(e)}};
async function synthPiper(text){let id=$('piperVoice').value;if(!id)throw Error('Bitte zuerst eine Piper-Stimme auswählen.');let api=await piperApi();return await api.predict({text,voiceId:id},p=>{if(p&&p.total)piperStatus('Lade Modell: '+Math.round(p.loaded/p.total*100)+' %')})}
async function playPiperBlob(blob,finished){stopPiperAudio();piperAudioURL=URL.createObjectURL(blob);let audio=piperAudio=new Audio(piperAudioURL);audio.playbackRate=Number($('rate').value);audio.onended=()=>{if(piperAudio!==audio)return;stopPiperAudio();finished?.()};audio.onerror=()=>{if(piperAudio===audio){piperStatus('Audio konnte nicht wiedergegeben werden.');stopPiperAudio();speaking=false}};await audio.play()}
$('piperTest').onclick=async()=>{stopSpeech(false);piperStatus('Erzeuge Hörprobe auf dem Handy …');try{let blob=await synthPiper('Willkommen bei StoryVoice. Ich lese dir jetzt eine kleine Geschichte vor.');await playPiperBlob(blob,()=>piperStatus('Hörprobe beendet.'));piperStatus('Piper-Hörprobe läuft.')}catch(e){piperError(e)}};
async function sayPiperChunk(t){if(t!==token||!speaking)return;let b=book();if(chunkIndex>=chunks.length){sayChunk(t);return}let part=chunks[chunkIndex];status('Piper erzeugt Sprache …');try{let blob=await synthPiper(part.text);if(t!==token)return;await playPiperBlob(blob,()=>{if(t!==token)return;b.offset=part.offset+part.text.length;persist();updateProgress();chunkIndex++;sayPiperChunk(t)});if(t===token)status('Piper liest vor …')}catch(e){if(t!==token)return;speaking=false;piperError(e);status('Piper-Fehler. Bitte in Einstellungen zur Android-Stimme wechseln.')}}
$('speechEngine').onchange=()=>{stopSpeech();piperStatus($('speechEngine').value==='piper'?'Piper gewählt. Bitte Stimme suchen und Hörprobe starten.':'Android-Systemstimme gewählt.');savePrefs()};

$('bookFilter').onchange=renderBooks;
const VIEW_KEY='storyvoice-view-v1';function setView(v){document.body.classList.toggle('normal-view',v==='normal');$('themeToggle').textContent=v==='normal'?'☾ Schlafansicht':'☀ Normalansicht';localStorage.setItem(VIEW_KEY,v);renderBooks()}$('themeToggle').onclick=()=>setView(document.body.classList.contains('normal-view')?'sleep':'normal');
let prefIds=['speechEngine','piperVoice','soundSource','allVoices','mode','profile','voice','rate','pitch','ambient','ambientVolume','afterWhen','afterMinutes','fade','autoNext','sleepTimer'];let prefs=read(PREF,{});if(prefs.soundSource===undefined&&Number(prefs.ambientVolume)>5)prefs.ambientVolume='5';for(let id of prefIds){let e=$(id);if(prefs[id]!==undefined){if(e.type==='checkbox')e.checked=!!prefs[id];else e.value=prefs[id]}e.addEventListener('change',savePrefs)}function savePrefs(){let p={};for(let id of prefIds){let x=$(id);p[id]=x.type==='checkbox'?x.checked:x.value}localStorage.setItem(PREF,JSON.stringify(p))}
$('recordingOptions').hidden=$('soundSource').value!=='recording';loadRecording();loadVoices();syncRanges();setView(localStorage.getItem(VIEW_KEY)||'sleep');renderPlayer();
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install').hidden=false});$('install').onclick=async()=>{if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$('install').hidden=true}};
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});

// Versionsdiagnose: Netzwerkstand unabhängig vom Cache prüfen.
const STORYVOICE_VERSION='1.3.3';
$('appVersion').textContent=STORYVOICE_VERSION;
$('reloadApp').onclick=()=>location.reload();
$('checkUpdate').onclick=async()=>{
 const info=$('updateStatus');info.textContent='Prüfe GitHub-Pages-Version …';
 try{
  const response=await fetch('./index.html?versioncheck='+Date.now(),{cache:'no-store'});
  if(!response.ok)throw Error('HTTP '+response.status);
  const html=await response.text();
  const match=html.match(/StoryVoice\s+(\d+\.\d+\.\d+)\s*·/);
  if(!match)throw Error('Versionsnummer auf dem Server nicht gefunden');
  const remote=match[1];
  info.textContent=remote===STORYVOICE_VERSION?'Version '+remote+' ist aktuell.':'Server: '+remote+' · Installiert: '+STORYVOICE_VERSION+'. Falls der Server neuer ist: „App neu laden“ wählen.';
  if('serviceWorker'in navigator){const reg=await navigator.serviceWorker.getRegistration();await reg?.update()}
 }catch(err){info.textContent='Versionsprüfung fehlgeschlagen: '+err.message+'. Bitte Internetverbindung prüfen.'}
};
