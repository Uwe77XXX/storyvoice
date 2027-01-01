'use strict';
/* StoryVoice 1.7.1: Screen Wake Lock API. Works only in secure contexts and while page is visible. */
(() => {
  const box = document.getElementById('keepScreenAwake');
  const status = document.getElementById('screenAwakeStatus');
  const audio = document.getElementById('svAudio');
  let lock = null;
  let desired = false;
  let requesting = false;
  const setStatus = (message) => { status.textContent = message; };
  const supported = 'wakeLock' in navigator && window.isSecureContext;
  function isPlaying() {
    const speech = window.speechSynthesis;
    return !!(speech && speech.speaking && !speech.paused) || !!(audio && !audio.paused && !audio.ended);
  }
  async function release() {
    const old = lock; lock = null;
    if (old) { try { await old.release(); } catch (_) {} }
  }
  async function sync() {
    if (!box.checked || !desired || !isPlaying()) {
      if (lock) await release();
      return;
    }
    if (document.visibilityState !== 'visible') {
      setStatus('App nicht sichtbar – Android kann den Bildschirm ausschalten.');
      return;
    }
    if (!supported) {
      setStatus('Bildschirm-Wachhalten wird von diesem Browser nicht unterstützt.');
      return;
    }
    if (lock || requesting) return;
    requesting = true;
    try {
      const current = await navigator.wakeLock.request('screen');
      lock = current;
      current.addEventListener('release', () => {
        if (lock === current) lock = null;
        if (desired && box.checked && isPlaying()) setStatus('Displayschutz unterbrochen – wird bei sichtbarer App erneut angefordert.');
      });
      setStatus('☀ Bildschirm bleibt während der Wiedergabe eingeschaltet.');
    } catch (error) {
      setStatus('Wachhalten nicht möglich: ' + (error?.message || 'Android hat die Anfrage abgelehnt.'));
    } finally { requesting = false; }
  }
  const enabled = localStorage.getItem('sv-keep-screen-awake');
  if (enabled !== null) box.checked = enabled === 'true';
  box.addEventListener('change', () => {
    localStorage.setItem('sv-keep-screen-awake', String(box.checked));
    if (!box.checked) { desired = false; release(); setStatus('Bildschirm-Wachhalten deaktiviert.'); }
    else { desired = isPlaying(); sync(); if (!desired) setStatus('Wird beim Start des Vorlesens aktiviert.'); }
  });
  document.getElementById('play').addEventListener('click', () => {
    desired = true;
    // The existing player starts speech on this same click. Request from user gesture.
    if (box.checked && supported && document.visibilityState === 'visible' && !lock && !requesting) {
      requesting = true;
      navigator.wakeLock.request('screen').then(current => {
        lock = current;
        current.addEventListener('release', () => { if (lock === current) lock = null; });
        setStatus('☀ Bildschirm bleibt während der Wiedergabe eingeschaltet.');
      }).catch(e => setStatus('Wachhalten nicht möglich: ' + (e.message || 'Anfrage abgelehnt.')))
        .finally(() => { requesting = false; });
    }
  });
  for (const id of ['pause','stop']) {
    document.getElementById(id).addEventListener('click', () => {
      desired = false; release();
      setStatus(id === 'pause' ? 'Pausiert – Bildschirm darf sich ausschalten.' : 'Gestoppt – Bildschirm darf sich ausschalten.');
    });
  }
  audio?.addEventListener('play', () => { desired = true; sync(); });
  audio?.addEventListener('pause', () => { if (!isPlaying()) { desired = false; release(); } });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') sync();
    else { lock = null; }
  });
  // Wake Lock can be released by Android, so retry on resumed/ongoing speech.
  setInterval(() => {
    if (desired && box.checked) {
      if (!isPlaying()) return; // between utterances: keep the existing lock
      sync();
    }
  }, 2500);
  window.addEventListener('pagehide', release);
  if (!supported) setStatus('Dieser Browser unterstützt die Bildschirm-Wachhaltefunktion nicht.');
})();
