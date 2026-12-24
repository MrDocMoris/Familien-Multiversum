// Pi-Modus (index.html?kiosk=1): Touch, Bildschirmtastatur und Dauerbetrieb für ein Wanddisplay am Raspberry Pi.
// Ohne ?kiosk=1 macht diese Datei nichts – die Handy-App bleibt unverändert.
if(KIOSK) (() => {
  /* ===== Zuletzt berührt ===== */
  let lastUse = Date.now();
  const used = () => { lastUse = Date.now(); };
  ['pointerdown', 'keydown', 'wheel'].forEach(t => document.addEventListener(t, used, {capture:true, passive:true}));
  const idle = () => Date.now() - lastUse;

  // Langes Drücken soll kein Browser-Menü öffnen
  document.addEventListener('contextmenu', e => e.preventDefault());

  /* ===== Touch, der als Maus ankommt =====
     Raspberry Pi OS kann den Touchscreen als Maus melden („Mouse Emulation“), manche Displays tun das von sich aus.
     Dann kämen Wischen, Ziehen und langes Drücken nicht an. Hier werden daraus wieder Touch-Ereignisse, dazu Scrollen per Ziehen. */
  let m = null, noClick = false;
  const fire = (type, x, y) => {
    const t = new Touch({identifier:1, target:m.el, clientX:x, clientY:y});
    return m.el.dispatchEvent(new TouchEvent(type, {touches:type === 'touchend' ? [] : [t], changedTouches:[t], bubbles:true, cancelable:true}));
  };
  const scroller = (el, axis) => {
    for(; el && el !== document.body; el = el.parentElement){
      const o = getComputedStyle(el)[axis === 'x' ? 'overflowX' : 'overflowY'];
      if((o === 'auto' || o === 'scroll') && (axis === 'x' ? el.scrollWidth > el.clientWidth + 1 : el.scrollHeight > el.clientHeight + 1)) return el;
    }
    return null;
  };
  document.addEventListener('pointerdown', e => {
    noClick = false;
    if(e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('#kb,input,select,textarea')) return;
    m = {el:e.target, x:e.clientX, y:e.clientY, lx:e.clientX, ly:e.clientY, axis:'', sc:null};
    fire('touchstart', e.clientX, e.clientY);
  }, true);
  document.addEventListener('pointermove', e => {
    if(!m || e.pointerType !== 'mouse') return;
    if(!(e.buttons & 1)) return up(e);
    const dx = e.clientX - m.x, dy = e.clientY - m.y;
    if(!m.axis){
      if(Math.hypot(dx, dy) < 9) return;
      m.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; m.sc = scroller(m.el, m.axis); noClick = true;
    }
    const free = fire('touchmove', e.clientX, e.clientY); // false: die App zieht gerade selbst (z. B. Fenster nach unten)
    if(free && m.sc){ if(m.axis === 'x') m.sc.scrollLeft -= e.clientX - m.lx; else m.sc.scrollTop -= e.clientY - m.ly; }
    m.lx = e.clientX; m.ly = e.clientY;
  }, true);
  const up = e => { if(!m) return; fire('touchend', e.clientX, e.clientY); m = null; };
  document.addEventListener('pointerup', e => { if(e.pointerType === 'mouse') up(e); }, true);
  // Nach dem Ziehen nicht noch den Knopf unter dem Finger auslösen (Klicks aus dem Code, z. B. Monatswechsel, bleiben)
  document.addEventListener('click', e => { if(noClick && e.isTrusted){ noClick = false; e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('dragstart', e => e.preventDefault());

  /* ===== Bildschirmtastatur ===== */
  const ABC = ['1234567890ß', 'qwertzuiopü', 'asdfghjklöä', 'yxcvbnm'], SYM = ['1234567890€', '!"§$%&/()=?', '+-*#\'_:;<>@', '[]{}~|\\'];
  const kb = document.createElement('div'); kb.id = 'kb'; document.body.appendChild(kb);
  let el = null, shift = false, sym = false, dirty = false;
  const editable = x => x && x.matches && x.matches('textarea,input[type=text],input[type=search],input[type=password],input[type=number],input:not([type])') && !x.readOnly && !x.disabled;
  const isAddr = () => el && (/email|url/.test(el.inputMode) || el.type === 'password');
  function drawKb(){
    const rows = sym ? SYM : ABC, k = c => `<button data-c="${esc(c)}">${esc(c)}</button>`;
    const row = r => [...r].map(c => k(shift && !sym && c !== 'ß' ? c.toUpperCase() : c)).join('');
    kb.innerHTML = `<div>${row(rows[0])}</div><div>${row(rows[1])}</div><div>${row(rows[2])}</div>
      <div><button class="w${shift ? ' on' : ''}" data-k="shift">⇧</button>${row(rows[3])}${k(',')}${k('.')}<button class="w" data-k="del">⌫</button></div>
      <div><button class="w" data-k="sym">${sym ? 'ABC' : '?123'}</button>${isAddr() ? k('@') + k('-') : ''}<button class="sp" data-c=" ">Leertaste</button><button class="w" data-k="enter">↵</button><button class="w" data-k="hide">▼ Zu</button></div>`;
  }
  function showKb(x){
    el = x; dirty = false; sym = x.type === 'number';
    shift = !x.value && !isAddr() && x.type !== 'number' && x.getAttribute('autocapitalize') !== 'off';
    drawKb(); document.documentElement.classList.add('kb');
    document.documentElement.style.setProperty('--kbh', kb.offsetHeight + 'px');
    setTimeout(() => { if(el === x) x.scrollIntoView({block:'center'}); }, 60);
  }
  function hideKb(){ document.documentElement.classList.remove('kb'); el = null; }
  document.addEventListener('focusin', e => { if(editable(e.target)) showKb(e.target); });
  document.addEventListener('focusout', e => {
    if(e.target === el && dirty){ dirty = false; e.target.dispatchEvent(new Event('change', {bubbles:true})); } // „change“ kommt nur bei echter Tastatur von selbst
    setTimeout(() => { if(!editable(document.activeElement)) hideKb(); }, 30);
  });
  // Echte Tastatur angeschlossen? Dann ist die auf dem Bildschirm nur im Weg.
  document.addEventListener('keydown', e => { if(e.isTrusted && el && e.key.length === 1) document.documentElement.classList.remove('kb'); });
  function edit(c){ // c = Zeichen oder '' für Löschen
    if(!el) return;
    if(el.type === 'number'){
      if(c && !/\d/.test(c)) return;
      el.value = c ? el.value + c : el.value.slice(0, -1);
    } else {
      let a = el.selectionStart, b = el.selectionEnd; const v = el.value;
      if(!c && a === b){ if(!a) return; a -= [...v.slice(0, a)].pop().length; }
      if(c && el.maxLength >= 0 && v.length - (b - a) + c.length > el.maxLength) return;
      el.setRangeText(c, a, b, 'end');
    }
    dirty = true; el.dispatchEvent(new InputEvent('input', {bubbles:true, data:c || null, inputType:c ? 'insertText' : 'deleteContentBackward'}));
  }
  let rep = null; const stopRep = () => { clearTimeout(rep); clearInterval(rep); rep = null; };
  kb.addEventListener('mousedown', e => e.preventDefault()); // Eingabefeld behält den Cursor
  kb.addEventListener('pointerdown', e => {
    const b = e.target.closest('button'); if(!b || !el) return; e.preventDefault(); stopRep();
    b.classList.add('dn'); setTimeout(() => b.classList.remove('dn'), 110);
    if(b.dataset.c){ edit(b.dataset.c); if(shift && b.dataset.c !== ' '){ shift = false; setTimeout(drawKb, 90); } return; }
    const k = b.dataset.k;
    if(k === 'shift'){ shift = !shift; drawKb(); }
    if(k === 'sym'){ sym = !sym; drawKb(); }
    if(k === 'hide') el.blur();
    if(k === 'del'){ edit(''); rep = setTimeout(() => { rep = setInterval(() => edit(''), 70); }, 450); }
    if(k === 'enter'){
      if(el.tagName === 'TEXTAREA') edit('\n');
      else { const x = el; if(x.dispatchEvent(new KeyboardEvent('keydown', {key:'Enter', bubbles:true, cancelable:true})) && el === x) x.blur(); }
    }
  });
  ['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, stopRep));

  /* ===== Dauerbetrieb =====
     Auf dem Handy frischt die App beim Öffnen auf. Das Display ist immer an, also passiert das hier nach der Uhr. */
  let day = todayStr(), wxT = Date.now(), mlT = Date.now(), home = true;
  function tick(){
    const t = todayStr();
    if(t !== day){ day = t; select(t); renderAll(); }
    if(idle() < 5 * 60000) home = false;
    else if(!home){ // 5 Minuten nicht berührt: zurück zum heutigen Tag (ein offenes Fenster würde sonst auch den Abgleich aufhalten)
      home = true; if(el) el.blur(); closeSheet(); select(t); showView('cal');
    }
    if(S.view === 'cal') renderStats();
    if(SY.token) syncRefreshToken(); // erneuert die Anmeldung höchstens einmal am Tag, sonst läuft sie irgendwann ab
    if(Date.now() - wxT > 31 * 60000){ wxT = Date.now(); wxBg(); }
    if(Date.now() - mlT > 24 * 36e5){ mlT = Date.now(); fetchMuell(false); }
  }
  setInterval(tick, 60000);
  // Neue Fassung auf dem Pi? Dann neu laden, sobald gerade niemand tippt.
  async function reloadIfNew(){
    if(!APP_BUILD || idle() < 2 * 60000) return;
    try{ const r = await fetch('version.json', {cache:'no-store'}); if(r.ok && (await r.json()).build !== APP_BUILD) location.reload(); }catch(e){}
  }
  setInterval(reloadIfNew, 10 * 60000);
  window.addEventListener('resize', () => { if(S.view === 'cal') renderMonth(); });
  window._kiosk = {tick, setLastUse:t => { lastUse = t; }}; // für den automatischen Test
})();
