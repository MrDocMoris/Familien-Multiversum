// Familien-Multiversum – App-Logik. Abschnitte sind mit "===== Name =====" markiert.
const APP_BUILD = 0; // wird beim Bauen der APK durch die Build-Nummer ersetzt
const APP_DEV = 0; // 1 = Test-App „Familien-Multiversum DEV“ (dev-Zweig) – wird beim Bauen gesetzt
const UPDATE_INFO = APP_DEV ? 'https://git.mrdocmoris-multiversum.de/maurice/Familien-Multiversum/raw/branch/dev/app/dev/version.json'
  : 'https://git.mrdocmoris-multiversum.de/maurice/Familien-Multiversum/raw/branch/main/app/version.json';

// Pi-Modus: Wanddisplay im Querformat mit Touch, wird mit index.html?kiosk=1 geöffnet (siehe pi/ANLEITUNG.md)
const KIOSK = /[?&]kiosk\b/.test(location.search);
if(KIOSK) document.documentElement.classList.add('kiosk');

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function store(k, v){ try{ if(v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); }catch(e){ return null; } }
let toastT; function toast(msg){ const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200); }
function openSheet(html){ $('#sheet').innerHTML = '<div class="grab"></div>' + html; $('#sheet').classList.add('on'); $('#scrim').classList.add('on'); $('#sheet').scrollTop = 0; }
function closeSheet(){ $('#sheet').classList.remove('on'); $('#scrim').classList.remove('on'); }
$('#scrim').onclick = closeSheet;
// Fenster nach unten wegwischen (am Griff oder wenn ganz oben gescrollt)
(function(){
  const sh = $('#sheet'); let y0 = null, x0 = 0, dy = 0, t0 = 0, drag = false, fromGrab = false;
  sh.addEventListener('touchstart', e => {
    if(!sh.classList.contains('on') || e.touches.length !== 1) return;
    const t = e.touches[0], top = sh.getBoundingClientRect().top;
    fromGrab = t.clientY - top < 44;
    if(!fromGrab && sh.scrollTop > 0) return;
    if(!fromGrab && e.target.closest('input[type=range],input[type=color],textarea')) return;
    y0 = t.clientY; x0 = t.clientX; dy = 0; t0 = Date.now(); drag = false;
  }, {passive:true});
  sh.addEventListener('touchmove', e => {
    if(y0 === null) return;
    const t = e.touches[0], d = t.clientY - y0;
    if(!drag){
      if(Math.abs(t.clientX - x0) > Math.abs(d) && Math.abs(t.clientX - x0) > 8){ y0 = null; return; }
      if(d < 6){ if(d < -6 && !fromGrab) y0 = null; return; }
      if(!fromGrab && sh.scrollTop > 0){ y0 = null; return; }
      drag = true; sh.style.transition = 'none';
      if(document.activeElement && sh.contains(document.activeElement)) document.activeElement.blur();
    }
    dy = Math.max(0, d); sh.style.transform = 'translateY(' + dy + 'px)';
    $('#scrim').style.opacity = String(Math.max(.2, 1 - dy / (sh.offsetHeight || 1)));
    if(e.cancelable) e.preventDefault();
  }, {passive:false});
  const end = () => {
    if(y0 === null) return; y0 = null; if(!drag) return; drag = false;
    const fast = dy > 40 && dy / Math.max(1, Date.now() - t0) > .6;
    sh.style.transition = ''; $('#scrim').style.opacity = '';
    if(dy > Math.min(140, sh.offsetHeight * .3) || fast){ sh.style.transform = ''; haptic(); closeSheet(); }
    else sh.style.transform = '';
  };
  sh.addEventListener('touchend', end); sh.addEventListener('touchcancel', end);
})();


/* ===== Eigene Symbole (statt Emojis – sehen auf jedem Handy gleich aus) ===== */
const _P = {
  users:'<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2c2.3.2 3.9 1.8 4.5 4.3"/>',
  calendar:'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  sync:'<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.5 4.5L20 16"/><path d="M20 20v-4h-4"/>',
  save:'<path d="M5 4h11l3.5 3.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
  info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.1"/>',
  bell:'<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  lock:'<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  cake:'<path d="M4 20.5h16M5 20.5v-6.5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6.5"/><path d="M5 15.5c1.4 1.2 2.6 1.2 4 0s2.6-1.2 4 0 2.6 1.2 4 0 1.6-.8 2-.6"/><path d="M12 12V9M8 12V9.5M16 12V9.5"/><path d="M12 6.5c-.8-.8-.8-1.8 0-3 .8 1.2.8 2.2 0 3z"/>',
  heart:'<path d="M12 20s-7.5-4.6-7.5-10a4.2 4.2 0 0 1 7.5-2.6A4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  party:'<path d="M4 20l4.5-12 7.5 7.5z"/><path d="M14 4.5c.5 1.2.3 2.3-.6 3.2M18.5 9.5c1.2-.5 2.3-.3 3.2.6M16.5 3.5v.1M20.5 5.5v.1M19 13v.1"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/>',
  trash:'<path d="M4 7h16M9.5 7V4.5h5V7M6 7l1 13h10l1-13"/><path d="M10 11v5.5M14 11v5.5"/>',
  sprout:'<path d="M12 21v-9"/><path d="M12 12c0-4 2.6-6.5 7-6.5 0 4.2-2.7 6.5-7 6.5z"/><path d="M12 14.5c0-3.3-2.2-5.5-6.5-5.5 0 3.6 2.4 5.5 6.5 5.5z"/>',
  pill:'<g transform="rotate(-45 12 12)"><rect x="2.5" y="8" width="19" height="8" rx="4"/><path d="M12 8v8"/><path d="M12 8H6.5a4 4 0 0 0 0 8H12z" fill="currentColor"/></g>',
  paw:'<ellipse cx="12" cy="16.2" rx="4.2" ry="3.6"/><circle cx="6" cy="10.5" r="1.9"/><circle cx="9.5" cy="6.3" r="1.9"/><circle cx="14.5" cy="6.3" r="1.9"/><circle cx="18" cy="10.5" r="1.9"/>',
  pin:'<path d="M9 3.5h6l-1 5 3.5 3.5h-11L10 8.5z"/><path d="M12 12v8.5"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  star:'<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
  cloudok:'<path d="M7 18.5h10.5a4 4 0 0 0 .6-8 6 6 0 0 0-11.6-1A4.5 4.5 0 0 0 7 18.5z"/><path d="M9.5 13.5l2 2 3.5-3.5"/>',
  cloudoff:'<path d="M7 18.5h10.5a4 4 0 0 0 1.9-.5M20.8 15a4 4 0 0 0-2.7-4.5 6 6 0 0 0-8.8-4.9M6.4 9.6A4.5 4.5 0 0 0 7 18.5"/><path d="M3.5 3.5l17 17"/>',
  bug:'<rect x="7.5" y="8" width="9" height="12" rx="4.5"/><path d="M9.5 8a2.5 2.5 0 0 1 5 0M3.5 13h4M16.5 13h4M4.5 8.5l3 2M19.5 8.5l-3 2M4.5 18.5l3-2M19.5 18.5l-3-2M12 11v9"/>',
  imp:'<path d="M12 3.5v11M7.5 10l4.5 4.5 4.5-4.5"/><path d="M4 15.5v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  cart:'<path d="M3 4h2.5l2 11h10.5l2-8H6.5"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>',
};
const ICON = new Proxy({}, {get:(_, k) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${_P[k] || _P.info}</svg>`});
const EMO2ICON = {'🌱':'sprout', '💊':'pill', '📌':'pin', '🐶':'paw', '🗑️':'trash', '⚙️':'gear', '🎂':'cake', '💍':'heart', '🎉':'party', '🏖️':'sun', '📅':'calendar', '🔒':'lock', '👥':'users', '⭐':'star'};
const deEmoji = h => h.replace(/🔒|⭐/g, m => ICON[EMO2ICON[m]]);

/* ===== Fehler-Melder ===== */
function reportError(msg, stack){
  msg = String(msg || 'Unbekannter Fehler');
  if(/ResizeObserver loop|Script error\.?$/.test(msg)) return;
  const e = {t:new Date().toISOString(), msg:msg.slice(0, 300), stack:String(stack || '').slice(0, 1500), view:(typeof S !== 'undefined' && S.view) || '', build:APP_BUILD};
  try{ const all = JSON.parse(localStorage.getItem('fm_errors') || '[]').concat(e).slice(-10); localStorage.setItem('fm_errors', JSON.stringify(all)); }catch(_){}
  showErrBanner();
}
window.addEventListener('error', ev => reportError(ev.message, ev.error && ev.error.stack));
window.addEventListener('unhandledrejection', ev => reportError('Promise: ' + ((ev.reason && ev.reason.message) || ev.reason), ev.reason && ev.reason.stack));
let _errShown = 0;
function showErrBanner(){
  if(Date.now() - _errShown < 5000) return; _errShown = Date.now();
  let b = document.getElementById('errbar');
  if(!b){ b = document.createElement('div'); b.id = 'errbar'; document.body.appendChild(b); }
  b.innerHTML = '<span>😕 Ups, da ging was schief.</span><button id="err-rep">Fehlerbericht</button><button id="err-x" aria-label="Schließen">✕</button>';
  b.classList.add('on');
  b.querySelector('#err-x').onclick = () => b.classList.remove('on');
  b.querySelector('#err-rep').onclick = () => { b.classList.remove('on'); openErrReport(); };
  clearTimeout(showErrBanner._t); showErrBanner._t = setTimeout(() => b.classList.remove('on'), 12000);
}
const errList = () => { try{ return JSON.parse(localStorage.getItem('fm_errors') || '[]'); }catch(e){ return []; } };
function errReportText(){
  return `Familien-Multiversum – Fehlerbericht\nVersion 1.${APP_BUILD || '–'} · ${navigator.userAgent}\n\n` +
    (errList().slice(-5).map(e => `[${e.t}] Version 1.${e.build || '–'} · Ansicht: ${e.view || '–'}\n${e.msg}\n${e.stack}`).join('\n\n') || 'Keine Fehler gespeichert 🎉');
}
function openErrReport(){
  const t = errReportText();
  openSheet(`<h2>Fehlerbericht</h2><p class="muted">Kopieren und an Claude schicken – dann kann der Fehler behoben werden. Es stehen keine Termine oder persönlichen Daten drin.</p>
    <textarea readonly style="min-height:200px;font-size:12px">${esc(t)}</textarea>
    <div class="btns"><button class="btn pri" id="er-copy">Kopieren</button><button class="btn" id="er-clr">Leeren</button></div>`);
  $('#er-copy').onclick = async () => { try{ await navigator.clipboard.writeText(t); toast('Kopiert – jetzt an Claude schicken'); }catch(e){ toast('Bitte Text markieren und kopieren'); } };
  $('#er-clr').onclick = () => { localStorage.removeItem('fm_errors'); closeSheet(); toast('Fehlerliste geleert'); };
}


/* Android-App (Capacitor) */
const NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const _plugs = {};
function plug(name){
  if(!NATIVE) return null;
  if(!_plugs[name]) _plugs[name] = (window.capacitorExports && window.capacitorExports.registerPlugin) ? window.capacitorExports.registerPlugin(name) : window.Capacitor.Plugins[name];
  return _plugs[name];
}
if(NATIVE){
  try{ plug('App').addListener('backButton', () => { if($('#sheet').classList.contains('on')) closeSheet(); else if(S.view === 'list') showView('lists'); else if(S.view === 'sub') showView('more'); else if(S.view !== 'cal') showView('cal'); else plug('App').exitApp(); }); }catch(e){}
}


/* ===== Vibration (kurz und sanft) ===== */
function haptic(kind = 'light'){
  try{
    const H = plug('Haptics');
    if(H){ if(kind === 'success') H.notification({type:'SUCCESS'}); else H.impact({style:kind === 'medium' ? 'MEDIUM' : 'LIGHT'}); return; }
  }catch(e){}
  if(navigator.vibrate) navigator.vibrate(kind === 'success' ? [10, 40, 12] : 10);
}

/* ================= Daten (offline, auf dem Gerät) ================= */
const S = {
  events: store('fm_events') || [],
  cfg: Object.assign({nameA:'Ich', nameB:'Meine Frau', colorA:'#7fe3ff', colorB:'#e59bff', showHol:true, showFer:true, me:'a', notify:true}, store('fm_cfg') || {}),
  month: null, sel: null, update: null,
};

/* ===== Design-Farben wie bei TCG Multiversum: fertige Farbwelten oder jede Farbe einzeln ===== */
function hexRgb(h){ h = String(h || '').replace('#', ''); if(h.length === 3) h = h.split('').map(c => c + c).join(''); if(!/^[0-9a-f]{6}$/i.test(h)) return null; const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function rgbHex(r){ return '#' + r.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
function mixRgb(a, b, f){ return a.map((v, i) => v + (b[i] - v) * f); }
function lumRgb(r){ const c = r.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
const CC_KEYS = ['cAcc', 'cAcc2', 'cBg', 'cPanel', 'cText'];
const CC_PALETTES = [
  ['Mitternacht', '#6fe3ff', '#a78bff', '#0b0a1a', '#17152e', '#f2f0ff'],
  ['Feuer', '#ff6a3a', '#ffc23a', '#160c08', '#2a1712', '#fff1e6'],
  ['Wald', '#5be49b', '#c8f05a', '#0b140f', '#16261c', '#eefcf2'],
  ['Ozean', '#3ab8ff', '#5affd8', '#06121c', '#10243a', '#eaf7ff'],
  ['Gold', '#f0c75a', '#fff1b8', '#0e0c08', '#1f1a10', '#fbf3dc'],
  ['Violett', '#b07aff', '#ff7ad9', '#120a1e', '#22163a', '#f6eeff'],
  ['Blutrot', '#e5383b', '#ff9e7a', '#120707', '#241010', '#fff0ee'],
  ['Papier', '#2a6ae8', '#14b8a6', '#f4f3fb', '#ffffff', '#17142e'],
  ['Rosé', '#e0508a', '#ff9a6a', '#fff4f7', '#ffffff', '#2a1420'],
  ['Sonne', '#e3350d', '#ffcb05', '#f3f6fb', '#ffffff', '#1d2a3a']];
const CC_VARS = ['--acc', '--accrgb', '--acc2', '--acc2rgb', '--grad', '--glow', '--h1grad', '--ontext', '--bg', '--panel', '--panel2', '--line', '--text', '--mute',
  '--card', '--tile1', '--tile2', '--nav', '--chip', '--fgrgb', '--bgfx', '--stars', '--scheme'];
function applyCustomColors(){
  const H = document.documentElement, st = H.style;
  CC_VARS.forEach(v => st.removeProperty(v));
  const a = hexRgb(S.cfg.cAcc), a2 = hexRgb(S.cfg.cAcc2), b = hexRgb(S.cfg.cBg), p = hexRgb(S.cfg.cPanel), t = hexRgb(S.cfg.cText);
  const W = [255, 255, 255], K = [0, 0, 0], X = rgbHex, Rr = c => c.map(Math.round).join(',');
  let meta = '#0b0a1a';
  if(a || a2){
    const A = a || [111, 227, 255], A2 = a2 || mixRgb(A, W, .35), M = mixRgb(A, A2, .5);
    st.setProperty('--acc', X(A)); st.setProperty('--accrgb', Rr(A)); st.setProperty('--acc2', X(A2)); st.setProperty('--acc2rgb', Rr(A2));
    st.setProperty('--grad', `linear-gradient(120deg,${X(A)} 0%,${X(M)} 55%,${X(A2)} 100%)`);
    st.setProperty('--h1grad', `linear-gradient(120deg,${X(mixRgb(A, W, .55))},${X(A2)})`);
    st.setProperty('--glow', `0 0 18px rgba(${Rr(A)},.4)`);
    st.setProperty('--ontext', lumRgb(M) > .45 ? '#14121f' : '#ffffff');
  }
  const base = b || p;
  if(base){
    const dark = lumRgb(base) < .35, T = dark ? W : K;
    const BG = b || mixRgb(p, K, dark ? .35 : .04), P = p || mixRgb(BG, T, .06), TX = t || (dark ? [246, 245, 251] : [23, 20, 46]);
    st.setProperty('--bg', X(BG)); st.setProperty('--panel', X(P)); st.setProperty('--panel2', X(mixRgb(P, T, .08)));
    st.setProperty('--line', X(mixRgb(P, TX, .2))); st.setProperty('--text', X(TX)); st.setProperty('--mute', X(mixRgb(TX, P, .42)));
    st.setProperty('--card', `rgba(${Rr(mixRgb(P, BG, .25))},.9)`);
    st.setProperty('--tile1', X(mixRgb(P, T, .05))); st.setProperty('--tile2', X(mixRgb(P, BG, .5)));
    st.setProperty('--nav', `rgba(${Rr(mixRgb(P, BG, .4))},.95)`); st.setProperty('--chip', `rgba(${Rr(mixRgb(P, T, .04))},.9)`);
    st.setProperty('--fgrgb', dark ? '255,255,255' : '0,0,0'); st.setProperty('--scheme', dark ? 'dark' : 'light');
    st.setProperty('--stars', dark ? '.35' : '0');
    const A = a || [111, 227, 255];
    st.setProperty('--bgfx', `radial-gradient(ellipse 120% 60% at 50% -10%,rgba(${Rr(A)},${dark ? .16 : .10}),transparent 60%)`);
    if(!dark && (a || a2)){ const A1 = a || a2, A2 = a2 || a; st.setProperty('--h1grad', `linear-gradient(120deg,${X(mixRgb(A1, K, .25))},${X(mixRgb(A2, K, .3))})`); }
    H.classList.toggle('light', !dark); meta = X(BG);
  } else { H.classList.remove('light'); if(t){ st.setProperty('--text', X(t)); st.setProperty('--mute', X(mixRgb(t, K, .35))); } }
  const m = document.querySelector('meta[name=theme-color]'); if(m) m.content = meta;
}
function openColorSettings(){
  const cur = k => S.cfg[k] || '';
  const cs = getComputedStyle(document.documentElement), cv = n => { const v = cs.getPropertyValue(n).trim(); return /^#[0-9a-f]{6}$/i.test(v) ? v : null; };
  const defs = {cAcc:cv('--acc') || '#6fe3ff', cAcc2:cv('--acc2') || '#a78bff', cBg:cv('--bg') || '#0b0a1a', cPanel:cv('--panel') || '#17152e', cText:cv('--text') || '#f2f0ff'};
  const L = {cAcc:['Akzentfarbe', 'Knöpfe, Markierungen'], cAcc2:['Zweite Akzentfarbe', 'Farbverlauf, Zahlen'], cBg:['Hintergrund', 'ganze Seite'], cPanel:['Kacheln & Fenster', 'Flächen, Listen, Felder'], cText:['Schrift', 'Texte']};
  openSheet(`<h2 style="margin:0 0 6px">🎨 Farben</h2>
    <p class="muted" style="font-size:13px;margin:0 0 8px">Wähle eine fertige Farbwelt oder stell jede Farbe einzeln ein. Leere Felder rechnet die App passend aus.</p>
    <div class="cc-pals">${CC_PALETTES.map((pl, i) => `<button class="cc-pal${CC_KEYS.every((k, j) => cur(k) === pl[j + 1]) ? ' on' : ''}" data-i="${i}"><span style="background:${pl[3]}"><i style="background:${pl[4]}"></i><i style="background:linear-gradient(120deg,${pl[1]},${pl[2]})"></i></span><small>${pl[0]}</small></button>`).join('')}</div>
    ${CC_KEYS.map(k => `<div class="cc-pick"><span><b>${L[k][0]}</b><br><small class="muted">${L[k][1]}</small></span><span style="display:flex;align-items:center;gap:8px">${cur(k) ? `<button class="btn cc-auto" data-k="${k}" style="min-width:0;padding:5px 9px;font-size:12px">Auto</button>` : '<small class="muted">Auto</small>'}<input type="color" data-k="${k}" value="${cur(k) || defs[k]}"></span></div>`).join('')}
    <div id="cc-prev"><b>Vorschau</b> <span class="muted">so sehen Texte aus</span><div style="display:flex;gap:8px;margin-top:8px"><button class="btn pri" style="flex:1">Knopf</button><button class="btn" style="flex:1">Normal</button></div><input type="text" placeholder="Eingabefeld" style="width:100%;margin-top:8px"></div>
    <button class="btn" id="cc-reset" style="width:100%;margin-top:8px">↺ Original-Farben (Multiversum)</button>
    <button class="btn" id="cc-x" style="width:100%;margin-top:8px">Fertig</button>`);
  const upd = re => { store('fm_cfg', S.cfg); applyCustomColors(); if(re) openColorSettings(); };
  $$('#sheet input[type=color][data-k]').forEach(i => { i.oninput = () => { S.cfg[i.dataset.k] = i.value; upd(); }; i.onchange = () => upd(true); });
  $$('#sheet .cc-auto').forEach(b => b.onclick = () => { S.cfg[b.dataset.k] = ''; upd(true); });
  $$('#sheet .cc-pal').forEach(b => b.onclick = () => { const pl = CC_PALETTES[+b.dataset.i]; CC_KEYS.forEach((k, j) => S.cfg[k] = pl[j + 1]); haptic(); upd(true); toast('Farbwelt „' + pl[0] + '“'); });
  $('#cc-reset').onclick = () => { CC_KEYS.forEach(k => S.cfg[k] = ''); upd(true); toast('Original-Farben wiederhergestellt'); };
  $('#cc-x').onclick = closeSheet;
}

/* ===== Kategorien & eigene Farben ===== */
const DEFAULT_CATS = [
  {id:'arbeit', name:'Arbeit', color:'#4fc3c7'}, {id:'familie', name:'Familie & Kinder', color:'#9c27b0'},
  {id:'termine', name:'Arzt & Termine', color:'#ff5722'}, {id:'freizeit', name:'Freizeit', color:'#f6c026'},
  {id:'haushalt', name:'Haushalt', color:'#2e7d32'}, {id:'sonst', name:'Sonstiges', color:'#757575'},
];
const TCOL_DEFAULT = {bday:'#f6c026', anniv:'#ff6fae', vac:'#7986cb', fer:'#ffab76', hol:'#1f9d55'};
const TCOL_NAMES = {bday:'Geburtstage', anniv:'Jahrestage', vac:'Urlaub', fer:'Schulferien', hol:'Feiertage'};
if(!Array.isArray(S.cfg.cats)) S.cfg.cats = DEFAULT_CATS.map(c => ({...c}));
S.cfg.tcol = Object.assign({...TCOL_DEFAULT}, S.cfg.tcol || {});
const tcol = k => (S.cfg.tcol && S.cfg.tcol[k]) || TCOL_DEFAULT[k];
const catOf = e => e && e.cat ? (S.cfg.cats || []).find(c => c.id === e.cat) : null;
function evColor(e){
  const c = catOf(e); if(c) return c.color;
  if(e.type === 'bday' || e.type === 'anniv' || e.type === 'vac') return tcol(e.type);
  return e.who === 'a' ? S.cfg.colorA : e.who === 'b' ? S.cfg.colorB : '#8e7cff';
}
// Lesbare Schriftfarbe auf farbigem Balken
const textOn = c => { const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(c || ''); if(!m) return '#fff';
  const [r, g, b] = [1, 2, 3].map(i => parseInt(m[i], 16) / 255); return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.58 ? '#16122e' : '#fff'; };
const saveEvents = () => { store('fm_events', S.events); store('fm_evdel', S.evDel); scheduleReminders(); autoBackup(); };
const saveCfg = () => { store('fm_cfg', S.cfg); applyColors(); scheduleReminders(); autoBackup(); };
// Löschmarker (ID → Zeitpunkt), damit gelöschte Einträge beim Abgleich nicht vom anderen Handy zurückkommen
S.evDel = store('fm_evdel') || {};
const markDel = (map, id) => { map[id] = Date.now(); const k = Object.keys(map); if(k.length > 3000) k.sort((a, b) => map[a] - map[b]).slice(0, k.length - 3000).forEach(x => delete map[x]); };
const isShared = x => !x.vis || x.vis === 'both';
function applyColors(){
  applyCustomColors(); document.documentElement.style.setProperty('--pa', S.cfg.colorA); document.documentElement.style.setProperty('--pb', S.cfg.colorB); }

/* Datum-Helfer (immer lokale Zeit, Format JJJJ-MM-TT) */
const pad2 = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const todayStr = () => ymd(new Date());
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
const mondayOf = ds => { const d = parse(ds); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); };
const MONTHS = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const fmtLong = s => parse(s).toLocaleDateString('de-DE', {weekday:'long', day:'numeric', month:'long'});
const fmtShort = s => parse(s).toLocaleDateString('de-DE', {weekday:'short', day:'numeric', month:'short'});
const REPEAT = {none:'Einmalig', weekly:'Jede Woche', monthly:'Jeden Monat', yearly:'Jedes Jahr'};
const REPEAT_SHORT = {none:'Einmal', weekly:'Wöchentl.', monthly:'Monatl.', yearly:'Jährlich'};

/* Findet ein Termin (ggf. wiederholt) an diesem Tag statt? */
// Dauer in Tagen (0 = eintägig)
const YEARLY = t => t === 'bday' || t === 'anniv';
const spanDays = ev => (ev.endDate && ev.endDate > ev.date && !YEARLY(ev.type)) ? Math.round((parse(ev.endDate) - parse(ev.date)) / 864e5) : 0;
// Beginnt an diesem Tag ein Vorkommen (bei Serien) – und welches Vorkommen deckt einen Tag ab?
function occStart(ev, ds){
  const n = spanDays(ev);
  for(let k = 0; k <= n; k++){ const s0 = addDays(ds, -k); if(startsOn(ev, s0)) return s0; }
  return null;
}
const occursOn = (ev, ds) => occStart(ev, ds) !== null;
function startsOn(ev, ds){
  if(ds < ev.date) return false;
  if(ev.until && ds > ev.until) return false;
  if(ev.ex && ev.ex.includes(ds)) return false;
  if(ds === ev.date) return true;
  const a = parse(ev.date), b = parse(ds), n = ev.every > 1 ? ev.every : 1;
  switch(ev.repeat){
    case 'weekly': return Math.round((b - a) / 864e5) % (7 * n) === 0;
    case 'monthly': return a.getDate() === b.getDate() && ((b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth()) % n === 0;
    case 'yearly': return a.getDate() === b.getDate() && a.getMonth() === b.getMonth() && (b.getFullYear() - a.getFullYear()) % n === 0;
    default: return false;
  }
}
const sortEv = (a, b) => (b.allDay - a.allDay) || (a.start || '').localeCompare(b.start || '') || a.title.localeCompare(b.title);
// Sichtbarkeit: 'both' = beide, 'a'/'b' = nur diese Person (auf ihrem Handy)
const hiddenForMe = e => Array.isArray(e.hide) && e.hide.includes(S.cfg.me === 'b' ? 'b' : 'a');
const visible = e => (!e.vis || e.vis === 'both' || e.vis === S.cfg.me) && (S.cfg.showHidden || !hiddenForMe(e));
function setHidden(e, on){
  const k = S.cfg.me === 'b' ? 'b' : 'a', h = (Array.isArray(e.hide) ? e.hide : []).filter(x => x !== k);
  if(on) h.push(k);
  if(h.length) e.hide = h; else delete e.hide;
  e.changed = Date.now() + 1; saveEvents(); renderAll();
}
const meName = () => S.cfg.me === 'b' ? S.cfg.nameB : S.cfg.nameA;
const eventsOn = ds => S.events.filter(e => visible(e) && occursOn(e, ds)).sort(sortEv);
const BDAY_COLOR = 'linear-gradient(180deg,#ffd23f,#ff8a3d)', ANNIV_COLOR = 'linear-gradient(180deg,#ff8ad8,#d6336c)';
function ageOn(e, ds){ return (YEARLY(e.type) && !e.noYear) ? +ds.slice(0, 4) - +e.date.slice(0, 4) : null; }
const hexA = (h, a) => { const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(h || ''); return m ? `rgba(${parseInt(m[1], 16)},${parseInt(m[2], 16)},${parseInt(m[3], 16)},${a})` : `rgba(127,227,255,${a})`; };
const vacTint = (w, a = .22) => w === 'a' ? hexA(S.cfg.colorA, a) : w === 'b' ? hexA(S.cfg.colorB, a) : `linear-gradient(135deg,${hexA(S.cfg.colorA, a)},${hexA(S.cfg.colorB, a)})`;
const vacWho = e => e.who === 'a' ? S.cfg.nameA : e.who === 'b' ? S.cfg.nameB : 'Beide';
const vacsOn = ds => eventsOn(ds).filter(e => e.type === 'vac');
const whoColor = w => w === 'a' ? 'var(--pa)' : w === 'b' ? 'var(--pb)' : 'linear-gradient(180deg,var(--pa),var(--pb))';
const whoName = w => w === 'a' ? S.cfg.nameA : w === 'b' ? S.cfg.nameB : 'Beide';


/* ================= Feiertage & Schulferien NRW ================= */
// Ostersonntag (Gauß / anonymer gregorianischer Algorithmus)
function easter(y){
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
    mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
  return ymd(new Date(y, mo - 1, da));
}
const _holCache = {};
function holidaysNRW(y){
  if(_holCache[y]) return _holCache[y];
  const o = easter(y), m = {};
  m[`${y}-01-01`] = 'Neujahr';
  m[addDays(o, -2)] = 'Karfreitag';
  m[o] = 'Ostersonntag';
  m[addDays(o, 1)] = 'Ostermontag';
  m[`${y}-05-01`] = 'Tag der Arbeit';
  m[addDays(o, 39)] = 'Christi Himmelfahrt';
  m[addDays(o, 49)] = 'Pfingstsonntag';
  m[addDays(o, 50)] = 'Pfingstmontag';
  m[addDays(o, 60)] = 'Fronleichnam';
  m[`${y}-10-03`] = 'Tag der Deutschen Einheit';
  m[`${y}-11-01`] = 'Allerheiligen';
  m[`${y}-12-25`] = '1. Weihnachtstag';
  m[`${y}-12-26`] = '2. Weihnachtstag';
  return _holCache[y] = m;
}
const holidayOn = ds => S.cfg.showHol ? holidaysNRW(+ds.slice(0, 4))[ds] || null : null;
// Schulferien NRW laut Ferienordnung des Schulministeriums (bis Schuljahr 2029/30)
const FERIEN_NRW = [
  ['Weihnachtsferien', '2025-12-22', '2026-01-06'],
  ['Osterferien', '2026-03-30', '2026-04-11'],
  ['Pfingstferien', '2026-05-26', '2026-05-26'],
  ['Sommerferien', '2026-07-20', '2026-09-01'],
  ['Herbstferien', '2026-10-17', '2026-10-31'],
  ['Weihnachtsferien', '2026-12-23', '2027-01-06'],
  ['Osterferien', '2027-03-22', '2027-04-03'],
  ['Pfingstferien', '2027-05-18', '2027-05-18'],
  ['Sommerferien', '2027-07-19', '2027-08-31'],
  ['Herbstferien', '2027-10-23', '2027-11-06'],
  ['Weihnachtsferien', '2027-12-24', '2028-01-08'],
  ['Osterferien', '2028-04-10', '2028-04-22'],
  ['Sommerferien', '2028-07-10', '2028-08-22'],
  ['Herbstferien', '2028-10-23', '2028-11-04'],
  ['Weihnachtsferien', '2028-12-21', '2029-01-05'],
  ['Osterferien', '2029-03-26', '2029-04-07'],
  ['Pfingstferien', '2029-05-22', '2029-05-22'],
  ['Sommerferien', '2029-07-02', '2029-08-14'],
  ['Herbstferien', '2029-10-15', '2029-10-27'],
  ['Weihnachtsferien', '2029-12-20', '2030-01-04'],
  ['Osterferien', '2030-04-15', '2030-04-27'],
  ['Sommerferien', '2030-06-24', '2030-08-06'],
];
const ferienOn = ds => S.cfg.showFer ? FERIEN_NRW.find(f => ds >= f[1] && ds <= f[2]) || null : null;
const fmtDM = s => { const d = parse(s); return `${d.getDate()}.${d.getMonth() + 1}.`; };
function specRows(ds){
  const h = holidayOn(ds), f = ferienOn(ds);
  const w = wasteOn(ds), dg = dogDueOn(ds);
  return (w.length ? `<div class="spec waste"><span class="si" style="color:#b9bfcc">${ICON.trash}</span><span><b>${w.map(x => `<i class="bin" style="background:${x.c}"></i>${esc(x.name)}`).join(' &nbsp;')}</b><small>Müllabfuhr – Tonnen am Vorabend rausstellen</small></span></div>` : '') +
    dg.map(it => `<div class="spec dog"><span class="si" style="color:#ffb13d">${ICON.paw}</span><span><b>${esc(it.icon + ' ' + it.name)} fällig</b><small>${esc(S.dog.name || 'Hunde-Ecke')}</small></span></div>`).join('') +
    (h ? `<div class="spec hol"><span class="si" style="color:#ff9ab0">${ICON.party}</span><span><b>${esc(h)}</b><small>Feiertag in NRW</small></span></div>` : '') +
    (f ? `<div class="spec fer"><span class="si" style="color:#7dffb5">${ICON.sun}</span><span><b>${esc(f[0])}</b><small>${f[1] === f[2] ? 'Schulfrei in NRW' : `Schulferien NRW · ${fmtDM(f[1])} – ${fmtDM(f[2])}${f[2].slice(0, 4)}`}</small></span></div>` : '');
}

/* ================= Anzeige ================= */
function renderStats(){
  if(S.lists) renderBadges();
  const t = todayStr();
  const nToday = eventsOn(t).length;
  let nWeek = 0; for(let i = 0; i < 7; i++) nWeek += eventsOn(addDays(t, i)).length;
  let next = null;
  for(let i = 0; i < 366 && !next; i++){
    const ds = addDays(t, i), now = new Date(), hm = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
    const list = eventsOn(ds).filter(e => i > 0 || e.allDay || (e.end || e.start || '') >= hm);
    if(list.length) next = {ds, i};
  }
  const nextTxt = !next ? '–' : next.i === 0 ? 'Heute' : next.i === 1 ? 'Morgen' : next.i === 2 ? 'Übermorgen' : `in ${next.i} Tagen`;
  $('#stats').innerHTML = `<div><b>${nToday}</b><span>heute</span></div><div><b>${nWeek}</b><span>nächste 7 Tage</span></div><div><b>${nextTxt}</b><span>nächster Termin</span></div>`;
  const h = new Date().getHours();
  const nm = meName(); $('#greet').textContent = (h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend') + (nm && !/^(ich|du|partner)$/i.test(nm.trim()) ? ', ' + nm : '') + ' ✨';
}

const weekMode = () => S.cfg.calMode === 'week';
// Beschriftung eines Balkens
function barLabel(e, ds){
  if(e.type === 'bday') return e.title;
  if(e.type === 'anniv'){ const n = ageOn(e, ds); return n > 0 ? `${n}. ${e.title}` : e.title; }
  if(e.type === 'vac') return (e.title === 'Urlaub' ? 'Urlaub' : 'Urlaub ' + e.title) + (e.who !== 'both' ? ' · ' + vacWho(e) : '');
  return e.title;
}
function renderBigMonth(){
  const [y, m] = S.month, t = todayStr();
  $('#mtitle').innerHTML = `${MONTHS[m]} ${y}`; $('#mmode').textContent = 'Woche';
  $('.card').classList.add('big'); $('#legend').innerHTML = ''; $('#stats').style.display = 'none';
  const first = new Date(y, m, 1), last = ymd(new Date(y, m + 1, 0));
  let ws = ymd(new Date(y, m, 1 - (first.getDay() + 6) % 7)), html = '';
  // Pi-Modus: die Wochen füllen die Bildschirmhöhe, je nach Platz mit 2 bis 6 Terminen pro Tag
  const weeks = Math.round((parse(mondayOf(last)) - parse(ws)) / 6048e5) + 1;
  const wkH = KIOSK ? Math.max(92, Math.floor((window.innerHeight - 134) / weeks)) : 0;
  const MAXL = KIOSK ? Math.max(2, Math.min(6, Math.floor((wkH - 52) / 23))) : 4;
  const rowsCss = KIOSK ? `34px repeat(${MAXL}, 23px) minmax(17px, 1fr);min-height:${wkH}px` : `26px repeat(${MAXL}, 19px) 15px`;
  while(ws <= last){
    const days = [...Array(7)].map((_, i) => addDays(ws, i)), we = days[6], idx = ds => Math.round((parse(ds) - parse(ws)) / 864e5);
    const items = [], seen = new Set();
    // Termine (mehrtägige nur einmal, über die Tage gezogen)
    days.forEach(ds => eventsOn(ds).forEach(e => {
      const st = occStart(e, ds) || ds, key = e.id + '|' + st; if(seen.has(key)) return; seen.add(key);
      const en = addDays(st, spanDays(e)), a = st < ws ? ws : st, b = en > we ? we : en;
      items.push({e, a, c0:idx(a), c1:idx(b), cl:st < ws, cr:en > we, color:evColor(e), title:barLabel(e, a), rank:e.type === 'vac' ? 1 : spanDays(e) ? 2 : e.allDay ? 3 : 4, time:e.start || ''});
    }));
    if(S.cfg.showFer) FERIEN_NRW.forEach(f => { if(f[2] < ws || f[1] > we) return; const a = f[1] < ws ? ws : f[1], b = f[2] > we ? we : f[2];
      items.push({a, c0:idx(a), c1:idx(b), cl:f[1] < ws, cr:f[2] > we, color:tcol('fer'), title:f[0], rank:0}); });
    days.forEach(ds => { const h = holidayOn(ds); if(h) items.push({a:ds, c0:idx(ds), c1:idx(ds), color:tcol('hol'), title:h, rank:0}); });
    items.sort((p, q) => (q.c1 - q.c0) - (p.c1 - p.c0) || p.rank - q.rank || String(p.time).localeCompare(String(q.time)) || p.c0 - q.c0);
    // Spuren vergeben
    const lanes = [], more = [0, 0, 0, 0, 0, 0, 0];
    items.forEach(it => {
      let l = 0; while(lanes[l] && lanes[l].some(([a, b]) => !(it.c1 < a || it.c0 > b))) l++;
      (lanes[l] = lanes[l] || []).push([it.c0, it.c1]); it.lane = l;
      if(l >= MAXL) for(let c = it.c0; c <= it.c1; c++) more[c]++;
    });
    const rows = Math.min(MAXL, lanes.length);
    html += `<div class="bmw" style="grid-template-rows:${rowsCss}">`;
    days.forEach((ds, i) => { const d = parse(ds), w = wasteOn(ds);
      const cls = ['bmd', d.getMonth() !== m && 'other', ds === t && 'today', ds === S.sel && 'sel', i >= 5 && 'we'].filter(Boolean).join(' ');
      html += `<button class="${cls}" data-d="${ds}" style="grid-column:${i + 1};grid-row:1 / -1"><span class="bn">${d.getDate()}</span>${w.length ? `<span class="bw">${w.slice(0, 3).map(x => `<i style="background:${x.c}"></i>`).join('')}</span>` : ''}</button>`;
      if(more[i]) html += `<span class="bmm" style="grid-column:${i + 1};grid-row:${MAXL + 2}">+${more[i]}</span>`;
    });
    items.filter(it => it.lane < MAXL).forEach(it => {
      html += `<button class="bmb${it.cl ? ' cl' : ''}${it.cr ? ' cr' : ''}" data-d="${it.a}"${it.e ? ` data-id="${esc(it.e.id)}"` : ''} style="grid-column:${it.c0 + 1} / ${it.c1 + 2};grid-row:${it.lane + 2};background:${it.color};color:${textOn(it.color)}">${esc(it.title)}</button>`;
    });
    html += '</div>';
    ws = addDays(ws, 7);
  }
  $('#grid').innerHTML = html;
  const jump = ds => { select(ds); setTimeout(() => { const h = $('#dtitle'); if(h) $('#v-cal').scrollTo({top:h.offsetTop - 70, behavior:'smooth'}); }, 50); };
  $$('#grid .bmd').forEach(b => b.onclick = () => jump(b.dataset.d));
  $$('#grid .bmb').forEach(b => b.onclick = ev => { ev.stopPropagation(); haptic(); if(b.dataset.id) editEvent(b.dataset.id, b.dataset.d); else jump(b.dataset.d); });
}
function renderMonth(){
  const wk = weekMode();
  if(!wk) return renderBigMonth();
  $('.card').classList.remove('big'); $('#stats').style.display = '';
  if(wk && !S.wkStart) S.wkStart = mondayOf(S.sel);
  const [y, m] = wk ? (() => { const d = parse(addDays(S.wkStart, 3)); return [d.getFullYear(), d.getMonth()]; })() : S.month;
  const kw = d => { const x = parse(d); x.setDate(x.getDate() + 3 - ((x.getDay() + 6) % 7)); const w1 = new Date(x.getFullYear(), 0, 4); return 1 + Math.round(((x - w1) / 864e5 - 3 + ((w1.getDay() + 6) % 7)) / 7); };
  $('#mtitle').innerHTML = wk ? `${MONTHS[m]} ${y}<small>KW ${kw(S.wkStart)}</small>` : `${MONTHS[m]} ${y}`;
  $('#mmode').textContent = wk ? 'Monat' : 'Woche';
  const first = new Date(y, m, 1), off = wk ? Math.round((parse(S.wkStart) - first) / 864e5) * -1 : (first.getDay() + 6) % 7;
  const start = new Date(y, m, 1 - off), t = todayStr(), N = wk ? 7 : 42;
  let html = '';
  // Spuren für mehrtägige Balken festlegen, damit ein Balken nicht springt
  const lane = {}, busy = {};
  for(let i = 0; i < N; i++){
    const ds = ymd(new Date(y, m, 1 - off + i));
    eventsOn(ds).filter(e => spanDays(e)).map(e => ({e, st:occStart(e, ds)})).sort((a, b) => a.st.localeCompare(b.st) || a.e.id.localeCompare(b.e.id)).forEach(({e, st}) => {
      const key = e.id + '|' + st; if(key in lane) return;
      const en = addDays(st, spanDays(e)); let l = 0;
      const free = l => { for(let x = ds; x <= en; x = addDays(x, 1)) if(busy[x] && busy[x].has(l)) return false; return true; };
      while(!free(l)) l++;
      for(let x = ds; x <= en; x = addDays(x, 1)) (busy[x] = busy[x] || new Set()).add(l);
      lane[key] = l;
    });
  }
  for(let i = 0; i < N; i++){
    const d = new Date(start); d.setDate(start.getDate() + i);
    if(!wk && i >= 35 && d.getMonth() !== m) break;
    const ds = ymd(d), evs = eventsOn(ds);
    const who = [...new Set(evs.filter(e => !spanDays(e)).map(evColor))].slice(0, 3);
    // Mehrtägige Termine als durchgehender Balken
    const bars = evs.filter(e => spanDays(e)).map(e => [e, lane[e.id + '|' + occStart(e, ds)] || 0]).filter(([, bi]) => bi < 2).map(([e, bi]) => {
      const st = occStart(e, ds), en = addDays(st, spanDays(e)), dow = (d.getDay() + 6) % 7;
      const l = ds === st || dow === 0, r = ds === en || dow === 6;
      return `<i class="mb" style="bottom:${3 + bi * 6}px;background:${evColor(e)};${l ? 'left:5px;border-top-left-radius:3px;border-bottom-left-radius:3px;' : ''}${r ? 'right:5px;border-top-right-radius:3px;border-bottom-right-radius:3px;' : ''}"></i>`;
    }).join('');
    const hol = holidayOn(ds), fer = ferienOn(ds), vac = evs.find(e => e.type === 'vac');
    const cls = ['day', vac && 'vac', !wk && d.getMonth() !== m && 'other', ds === t && 'today', ds === S.sel && 'sel', hol && 'hol', fer && 'fer'].filter(Boolean).join(' ');
    html += `<button class="${cls}" data-d="${ds}"${vac && ds !== S.sel ? ` style="background:${vacTint(vac.who, .36)}"` : ''}><span>${d.getDate()}</span><span class="dots">${who.map(c => `<i style="background:${c}"></i>`).join('')}${wasteOn(ds).slice(0, 2).map(x => `<i class="w" style="background:${x.c}"></i>`).join('')}</span>${bars}</button>`;
  }
  $('#grid').innerHTML = html;
  $('#legend').innerHTML = (S.cfg.showHol ? '<span><i style="background:#ff9ab0"></i>Feiertag</span>' : '') + (S.cfg.showFer ? '<span><i style="background:rgba(125,255,181,.45)"></i>Schulferien</span>' : '') + (S.waste && (S.waste.bins.length || S.waste.dates.length) ? '<span><i style="background:#8d93a3;border-radius:2px"></i>Müll</span>' : '') + (S.events.some(e => e.type === 'vac' && visible(e)) ? `<span><i style="background:${vacTint('both', .7)}"></i>Urlaub</span>` : '');
  $$('#grid .day').forEach(b => b.onclick = () => select(b.dataset.d));
}

function evRow(e, ds, showDate){
  const lock = (e.vis && e.vis !== 'both' ? (e.vis === S.cfg.me ? '🔒 nur für dich' : '🔒 nur ' + (e.vis === 'b' ? S.cfg.nameB : S.cfg.nameA)) : '') + (hiddenForMe(e) ? (e.vis && e.vis !== 'both' ? ' · ' : '') + '🙈 für dich ausgeblendet' : '');
  const star = e.star ? '⭐ Countdown' : '';
  if(YEARLY(e.type)){
    const age = ageOn(e, ds), bd = e.type === 'bday';
    const name = !bd && age > 0 ? `${age}. ${e.title}` : e.title;
    const meta = deEmoji([bd ? (age !== null && age > 0 ? `wird ${age}` : 'Geburtstag') : 'Jahrestag', star, lock].filter(Boolean).map(esc).join(' · '));
    return `<button class="ev" data-id="${esc(e.id)}" data-d="${ds}"><span class="bar" style="background:${evColor(e)}"></span>
    <span class="tm tmi" style="color:${bd ? '#ffb13d' : '#ff6fae'}">${bd ? ICON.cake : ICON.heart}</span>
    <span class="mid">${showDate ? `<div class="dt">${esc(fmtShort(ds))}</div>` : ''}<div class="nm">${esc(name)}</div><div class="meta">${meta}</div>${e.note ? `<div class="note">${esc(e.note)}</div>` : ''}</span></button>`;
  }
  if(e.type === 'vac'){
    const n = spanDays(e), st = occStart(e, ds) || ds, dno = Math.round((parse(ds) - parse(st)) / 864e5) + 1, en = addDays(st, n);
    const meta = deEmoji([vacWho(e), n ? `Tag ${dno} von ${n + 1}` : 'ein Tag', n ? 'bis ' + fmtShort(en) : '', star].filter(Boolean).map(esc).join(' · '));
    return `<button class="ev vacrow" data-id="${esc(e.id)}" data-d="${ds}" style="background:${vacTint(e.who, .16)}"><span class="bar" style="background:${evColor(e)}"></span>
    <span class="tm tmi" style="color:${e.who === 'b' ? S.cfg.colorB : S.cfg.colorA}">${ICON.sun}</span>
    <span class="mid">${showDate ? `<div class="dt">${esc(fmtShort(ds))}</div>` : ''}<div class="nm">${esc(e.title === 'Urlaub' ? 'Urlaub' : 'Urlaub · ' + e.title)}</div><div class="meta">${meta}</div>${e.note ? `<div class="note">${esc(e.note)}</div>` : ''}</span></button>`;
  }
  const n = spanDays(e), st = n ? occStart(e, ds) : ds, dayNo = n ? Math.round((parse(ds) - parse(st)) / 864e5) + 1 : 0;
  const first = !n || dayNo === 1, last = !n || dayNo === n + 1;
  const small = t => `<span style="font-size:12px;font-weight:500">${t}</span>`;
  let time, sub = '';
  if(e.allDay || (!first && !last)) time = small('ganztägig');
  else if(first){ time = esc(e.start || ''); if(!n && e.end) sub = `<small>bis ${esc(e.end)}</small>`; else if(n) sub = '<small>Beginn</small>'; }
  else { time = small('bis'); sub = `<small style="font-size:14px;color:var(--text);font-weight:700">${esc(e.end || '')}</small>`; }
  const meta = [n ? `Tag ${dayNo} von ${n + 1}` : '', whoName(e.who), e.repeat && e.repeat !== 'none' ? '↻ ' + REPEAT[e.repeat] : '', star, lock].filter(Boolean).map(esc).join(' · '); const metaH = deEmoji(meta);
  return `<button class="ev" data-id="${esc(e.id)}" data-d="${ds}"><span class="bar" style="background:${evColor(e)}"></span>
    <span class="tm">${time}${sub}</span>
    <span class="mid">${showDate ? `<div class="dt">${esc(fmtShort(ds))}</div>` : ''}<div class="nm">${esc(e.title)}</div><div class="meta">${metaH}</div>${e.note ? `<div class="note">${esc(e.note)}</div>` : ''}</span></button>`;
}

function renderDay(){
  const t = todayStr();
  { const w = wxDay(S.sel); $('#dtitle').innerHTML = esc(S.sel === t ? 'Heute · ' + fmtLong(S.sel) : fmtLong(S.sel)) + (w ? ` <span class="wxtag" title="Wetter">${wxC(w.code)[0]} ${w.max}°/${w.min}°</span>` : ''); }
  const list = eventsOn(S.sel);
  $('#dlist').innerHTML = specRows(S.sel) + (list.length ? list.map(e => evRow(e, S.sel)).join('') : '<div class="empty">Keine Termine an diesem Tag.<br>Tippe auf <b>+</b>, um einen anzulegen.</div>');
  // Demnächst: die nächsten 14 Tage ab morgen (bzw. ab dem Tag nach der Auswahl, wenn diese heute ist)
  let up = [];
  for(let i = 1; i <= 14 && up.length < 6; i++){
    const ds = addDays(t, i);
    if(ds === S.sel) continue;
    const h = holidayOn(ds); if(h && up.length < 6) up.push(`<div class="spec hol"><span class="si" style="color:#ff9ab0">${ICON.party}</span><span><small>${esc(fmtShort(ds))}</small><b>${esc(h)}</b></span></div>`);
    const f = ferienOn(ds); if(f && f[1] === ds && up.length < 6) up.push(`<div class="spec fer"><span class="si" style="color:#7dffb5">${ICON.sun}</span><span><small>${esc(fmtShort(ds))}</small><b>${esc(f[0])} beginnen</b></span></div>`);
    eventsOn(ds).filter(e => !spanDays(e) || occStart(e, ds) === ds).forEach(e => up.length < 6 && up.push(evRow(e, ds, true)));
  }
  $('#upcoming').innerHTML = up.join('') || '<div class="empty">In den nächsten zwei Wochen steht nichts an.</div>';
  $$('.ev').forEach(b => b.onclick = () => editEvent(b.dataset.id, b.dataset.d));
}

function renderAll(){ renderStats(); renderCountdowns(); renderHints(); renderMonth(); renderDay(); }
function select(ds){ S.sel = ds; const d = parse(ds); S.month = [d.getFullYear(), d.getMonth()]; S.wkStart = mondayOf(ds); renderMonth(); renderDay(); }
const stepCal = dir => {
  if(weekMode()){ S.wkStart = addDays(S.wkStart || mondayOf(S.sel), 7 * dir); renderMonth(); haptic(); return; }
  let [y, m] = S.month; m += dir; if(m < 0){ m = 11; y--; } if(m > 11){ m = 0; y++; } S.month = [y, m]; renderMonth(); haptic();
};
$('#prev').onclick = () => stepCal(-1);
$('#next').onclick = () => stepCal(1);
$('#mmode').onclick = () => {
  S.cfg.calMode = weekMode() ? 'month' : 'week';
  const d = parse(S.sel); S.month = [d.getFullYear(), d.getMonth()]; S.wkStart = mondayOf(S.sel);
  store('fm_cfg', S.cfg); renderMonth(); haptic();
};
$('#today').onclick = () => select(todayStr());

/* Wischen im Monat: links/rechts = Monat wechseln */
(() => { let x0 = null, y0 = null; const g = $('.card');
  g.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, {passive:true});
  g.addEventListener('touchend', e => { if(x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if(Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? $('#next') : $('#prev')).click(); }, {passive:true});
})();

/* ================= Termin anlegen / bearbeiten ================= */
$('#fab').onclick = () => { haptic(); editEvent(null); };
(() => { let lastY = 0; const v = $('#v-cal');
  v.addEventListener('scroll', () => { const y = v.scrollTop; $('#fab').classList.toggle('hide', y > lastY + 4 && y > 80); if(y < lastY - 4 || y < 80) $('#fab').classList.remove('hide'); lastY = y; }, {passive:true});
})();

function editEvent(id, day){
  const ex = id ? S.events.find(e => e.id === id) : null;
  // angetippter Einzeltermin einer Serie (für „Nur diesen Termin löschen“)
  const occ = ex && day && !YEARLY(ex.type) && ex.repeat && ex.repeat !== 'none' ? occStart(ex, day) : null;
  const now = new Date(), h = Math.min(now.getHours() + 1, 22);
  const f = ex ? {type:'event', vis:'both', ...ex} : {type:'event', vis:'both', title:'', date:S.sel, allDay:false, start:`${pad2(h)}:00`, end:`${pad2(h + 1)}:00`, who:'both', repeat:'none', note:''};
  const meKey = S.cfg.me === 'b' ? 'b' : 'a', otherKey = meKey === 'a' ? 'b' : 'a', otherName = otherKey === 'b' ? S.cfg.nameB : S.cfg.nameA;
  f._priv = f.vis !== 'both' || !!(ex && isShared(ex) && hiddenForMe(ex)); f._lockMe = f.vis !== 'both'; // war „nur ich“ → bleibt so, bis „Für wen?“ geändert wird
  openSheet(`
    <h2 id="e-h">${ex ? 'Bearbeiten' : 'Neu'}</h2>
    <div class="seg seg4" id="e-type"><button data-k="event" class="${!YEARLY(f.type) && f.type !== 'vac' ? 'on' : ''}">${ICON.calendar} Termin</button><button data-k="vac" class="${f.type === 'vac' ? 'on' : ''}">${ICON.sun} Urlaub</button><button data-k="bday" class="${f.type === 'bday' ? 'on' : ''}">${ICON.cake} Geburtstag</button><button data-k="anniv" class="${f.type === 'anniv' ? 'on' : ''}">${ICON.heart} Jahrestag</button></div>
    <label class="f" id="e-tl">Titel</label><input type="text" id="e-title" maxlength="80" value="${esc(f.title)}">
    <label class="f">Kategorie &amp; Farbe</label>
    <div class="chips" id="e-cat"></div>
    <div id="e-catnew" class="catpanel" hidden></div>
    <div id="e-catmgr" class="catpanel" hidden></div>
    <div class="two" id="e-daterow"><div style="flex:1.2"><label class="f" id="e-dl">Datum</label><input type="date" id="e-date" value="${esc(f.date)}"></div>
      <div class="ev-only"><label class="f" id="e-edl">Bis (mehrtägig)</label><input type="date" id="e-enddate" value="${esc(f.endDate || '')}"></div></div>
    <div class="two" id="e-dmrow" hidden>
      <div><label class="f" id="e-dml">Tag</label><select id="e-dd">${[...Array(31)].map((_, i) => `<option value="${pad2(i + 1)}"${+f.date.slice(8, 10) === i + 1 ? ' selected' : ''}>${i + 1}.</option>`).join('')}</select></div>
      <div style="flex:1.6"><label class="f">Monat</label><select id="e-mm">${MONTHS.map((n, i) => `<option value="${pad2(i + 1)}"${+f.date.slice(5, 7) === i + 1 ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
    </div>
    <div class="sw bd-only"><span id="e-yl">Jahr weglassen<br><small class="muted">wenn du das Geburtsjahr nicht weißt – dann nur Tag und Monat</small></span><button class="tog${f.noYear ? ' on' : ''}" id="e-year" aria-label="Jahr weglassen"></button></div>
    <div class="ev-only"><div class="nv"><div class="sw"><span>Ganztägig</span><button class="tog${f.allDay ? ' on' : ''}" id="e-all" aria-label="Ganztägig"></button></div>
    <div class="two" id="e-times" style="${f.allDay ? 'display:none' : ''}">
      <div><label class="f">Von</label><input type="time" id="e-start" value="${esc(f.start || '')}"></div>
      <div><label class="f">Bis</label><input type="time" id="e-end" value="${esc(f.end || '')}"></div>
    </div></div>
    <label class="f" id="e-wl">Für wen?</label>
    <div class="seg" id="e-who">${[['a', S.cfg.nameA], ['b', S.cfg.nameB], ['both', 'Beide']].map(([k, n]) => `<button data-k="${k}" class="${f.who === k ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>
    <div class="nv"><label class="f">Wiederholen</label>
    <div class="seg" id="e-rep">${Object.entries(REPEAT_SHORT).map(([k, n]) => `<button data-k="${k}" class="${(f.repeat || 'none') === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>
    </div>
    <label class="f">Erinnerung</label>
    <div class="seg" id="e-rem"></div>
    <div class="nv"><div class="sw" style="margin-top:12px"><span id="e-privl"></span><button class="tog${f._priv ? ' on' : ''}" id="e-priv" aria-label="Privat"></button></div></div>
    <p class="muted vac-only" style="font-size:12px;margin:10px 0 0">${ICON.users} Urlaub sehen immer alle – im Kalender farbig hinterlegt.</p>
    <div class="sw"><span>⭐ Countdown auf der Startseite<br><small class="muted">„Noch 12 Tage bis …“</small></span><button class="tog${f.star ? ' on' : ''}" id="e-star" aria-label="Countdown"></button></div>
    <label class="f">Notiz</label><textarea id="e-note" maxlength="500" placeholder="optional">${esc(f.note || '')}</textarea>
    <div class="btns"><button class="btn pri" id="e-save">Speichern</button><button class="btn" id="e-cancel">Abbrechen</button></div>
    ${occ ? `<div class="btns" style="margin-top:8px"><button class="btn del" id="e-del1">Nur diesen Termin löschen<br><small style="font-weight:500">${esc(fmtShort(occ))}</small></button></div>
      ${occ > ex.date ? `<div class="btns" style="margin-top:8px"><button class="btn del" id="e-delfrom">Ab diesem Termin alle löschen</button></div>` : ''}` : ''}
    ${ex ? `<div class="btns" style="margin-top:8px"><button class="btn del" id="e-del">Löschen</button></div>` : ''}`);
  let applyType = () => {
    const yr = YEARLY(f.type), an = f.type === 'anniv', bd = f.type === 'bday', vac = f.type === 'vac';
    $$('#sheet .bd-only').forEach(x => x.style.display = yr ? '' : 'none');
    $$('#sheet .ev-only').forEach(x => x.style.display = yr ? 'none' : '');
    $$('#sheet .nv').forEach(x => x.style.display = vac ? 'none' : '');
    $$('#sheet .vac-only').forEach(x => x.style.display = vac ? '' : 'none');
    const word = bd ? 'Geburtstag' : an ? 'Jahrestag' : vac ? 'Urlaub' : 'Termin';
    $('#e-h').textContent = ex ? word + ' bearbeiten' : (an ? 'Neuer Jahrestag' : 'Neuer ' + word);
    $('#e-tl').textContent = bd ? 'Wessen Geburtstag?' : an ? 'Was feiert ihr?' : vac ? 'Bezeichnung (optional)' : 'Titel';
    $('#e-title').placeholder = bd ? 'z. B. Oma Gisela, Kollege Thomas …' : an ? 'z. B. Hochzeitstag, Kennenlerntag …' : vac ? 'z. B. Holland, Ostsee, Zuhause …' : 'z. B. Zahnarzt, Elternabend …';
    $('#e-dl').textContent = bd ? (f.noYear ? 'Geburtstag (Jahr egal)' : 'Geburtsdatum') : an ? (f.noYear ? 'Datum (Jahr egal)' : 'Datum (das erste Mal)') : vac ? 'Erster Urlaubstag' : 'Datum';
    $('#e-edl').textContent = vac ? 'Letzter Urlaubstag' : 'Bis (mehrtägig)';
    $('#e-wl').textContent = vac ? 'Wer hat Urlaub?' : 'Für wen?';
    $('#e-yl').innerHTML = an ? 'Jahr weglassen<br><small class="muted">mit Jahr zählt die App mit, z. B. „5. Hochzeitstag“</small>' : 'Jahr weglassen<br><small class="muted">wenn du das Geburtsjahr nicht weißt – dann nur Tag und Monat</small>';
    const dm = yr && f.noYear; $('#e-dmrow').hidden = !dm; $('#e-daterow').style.display = dm ? 'none' : '';
    if(dm){ $('#e-dml').textContent = bd ? 'Geburtstag: Tag' : 'Tag'; }
    if(ex) $('#e-del').textContent = yr ? word + ' löschen' : (f.repeat && f.repeat !== 'none' ? 'Ganze Serie löschen' : 'Termin löschen');
  };
  const drawRem = () => {
    const opts = (YEARLY(f.type) || f.allDay || f.type === 'vac') ? REM_DAY : REM_TIMED, cur = normRemind(f);
    $('#e-rem').innerHTML = opts.map(([k, n]) => `<button data-k="${k}" class="${cur === k ? 'on' : ''}">${n}</button>`).join('') + (opts === REM_DAY ? '<small class="muted" style="width:100%;font-size:11px">Am Tag um 9 Uhr · Vortag und 3 Tage vorher um 18 Uhr</small>' : '');
    $$('#e-rem button').forEach(b => b.onclick = () => { f.remind = b.dataset.k; $$('#e-rem button').forEach(x => x.classList.toggle('on', x === b)); });
  };
  const _applyType = applyType;
  applyType = () => { _applyType(); drawRem(); };
  applyType();
  $$('#e-type button').forEach(b => b.onclick = () => { f.type = b.dataset.k; $$('#e-type button').forEach(x => x.classList.toggle('on', x === b)); applyType(); });
  // Kategorien: auswählen, neu anlegen, bearbeiten – alles direkt hier
  const drawCats = () => {
    if(f.cat && !catOf(f)) delete f.cat;
    $('#e-cat').innerHTML = `<button class="chip catc${!f.cat ? ' on' : ''}" data-c=""><i style="background:conic-gradient(${S.cfg.colorA} 0 50%, ${S.cfg.colorB} 0)"></i>Standard</button>` +
      (S.cfg.cats || []).map(c => `<button class="chip catc${f.cat === c.id ? ' on' : ''}" data-c="${esc(c.id)}"><i style="background:${c.color}"></i>${esc(c.name)}</button>`).join('') +
      `<button class="chip catadd" id="e-catadd">＋ Neue Kategorie</button><button class="chip catadd" id="e-catedit">✎ Bearbeiten</button>`;
    $$('#e-cat .catc').forEach(b => b.onclick = () => { f.cat = b.dataset.c || undefined; if(!f.cat) delete f.cat; $$('#e-cat .catc').forEach(x => x.classList.toggle('on', x === b)); haptic(); });
    $('#e-catadd').onclick = () => { $('#e-catmgr').hidden = true; const p = $('#e-catnew'); p.hidden = !p.hidden; if(!p.hidden) drawNew(); };
    $('#e-catedit').onclick = () => { $('#e-catnew').hidden = true; const p = $('#e-catmgr'); p.hidden = !p.hidden; if(!p.hidden) renderCatBox('#e-catmgr', drawCats); };
  };
  const drawNew = () => {
    let col = CAT_PALETTE.find(c => !(S.cfg.cats || []).some(x => x.color.toLowerCase() === c)) || CAT_PALETTE[0];
    const p = $('#e-catnew');
    p.innerHTML = `<label class="f" style="margin-top:0">Name der neuen Kategorie</label>
      <input type="text" id="nc-name" maxlength="24" placeholder="z. B. Kindergarten, Schicht, Sport …">
      <label class="f">Farbe</label>
      <div class="cols" id="nc-cols">${CAT_PALETTE.map(c => `<button data-c="${c}" class="${c === col ? 'on' : ''}" style="background:${c}" aria-label="Farbe ${c}"></button>`).join('')}<label class="colpick" title="Eigene Farbe"><input type="color" id="nc-own" value="${col}">🎨</label></div>
      <div class="btns" style="margin-top:10px"><button class="btn pri" id="nc-ok">Anlegen &amp; auswählen</button><button class="btn" id="nc-x">Abbrechen</button></div>`;
    setTimeout(() => $('#nc-name').focus(), 50);
    const pick = c => { col = c; $$('#nc-cols button').forEach(x => x.classList.toggle('on', x.dataset.c === c)); $('#nc-own').value = c; };
    $$('#nc-cols button').forEach(b => b.onclick = () => { pick(b.dataset.c); haptic(); });
    $('#nc-own').oninput = e => pick(e.target.value);
    $('#nc-x').onclick = () => { p.hidden = true; };
    $('#nc-ok').onclick = () => {
      const name = $('#nc-name').value.trim(); if(!name){ toast('Bitte einen Namen eingeben'); $('#nc-name').focus(); return; }
      const exist = (S.cfg.cats || []).find(c => c.name.toLowerCase() === name.toLowerCase());
      const c = exist || {id:'c' + uid(), name, color:col};
      if(!exist){ S.cfg.cats.push(c); S.cfg.changed = Date.now(); saveCfg(); renderAll(); }
      f.cat = c.id; p.hidden = true; drawCats(); haptic('success'); toast(exist ? `„${name}“ gibt es schon – ausgewählt` : `Kategorie „${name}“ angelegt`);
    };
  };
  drawCats();
  $('#e-star').onclick = () => { f.star = !f.star; $('#e-star').classList.toggle('on', f.star); };
  // Ein Schalter statt doppelter Auswahl: „Für wen?“ bestimmt, wer den privaten Eintrag sieht
  const privLabel = () => { const other = f.who === otherKey && !f._lockMe;
    $('#e-privl').innerHTML = other ? `🙈 Nur ${esc(otherName)} sieht das<br><small class="muted">du siehst es nach dem Speichern nicht mehr (zurückholen: Einstellungen → Personen)</small>`
      : `🔒 Nur ich sehe das<br><small class="muted">${esc(otherName)} sieht den Eintrag nicht</small>`; };
  privLabel();
  $('#e-priv').onclick = () => { f._priv = !f._priv; $('#e-priv').classList.toggle('on', f._priv); haptic(); };
  $('#e-year').onclick = () => {
    // Datum zwischen Kalenderfeld und Tag/Monat-Auswahl mitnehmen
    if(!f.noYear){ const v = $('#e-date').value; if(v){ $('#e-dd').value = v.slice(8, 10); $('#e-mm').value = v.slice(5, 7); } }
    else { const v = $('#e-date').value || todayStr(); $('#e-date').value = `${v.slice(0, 4)}-${$('#e-mm').value}-${$('#e-dd').value}`; }
    f.noYear = !f.noYear; $('#e-year').classList.toggle('on', f.noYear); applyType(); haptic();
  };
  if(!ex) setTimeout(() => $('#e-title').focus(), 260);
  $('#e-all').onclick = () => { f.allDay = !f.allDay; $('#e-all').classList.toggle('on', f.allDay); $('#e-times').style.display = f.allDay ? 'none' : ''; drawRem(); };
  $$('#e-who button').forEach(b => b.onclick = () => { f.who = b.dataset.k; $$('#e-who button').forEach(x => x.classList.toggle('on', x === b)); f._lockMe = false; privLabel(); });
  $$('#e-rep button').forEach(b => b.onclick = () => { f.repeat = b.dataset.k; $$('#e-rep button').forEach(x => x.classList.toggle('on', x === b)); });
  // Beginn verschoben -> Ende mit gleicher Dauer mitverschieben
  let prevStart = f.start;
  $('#e-start').onchange = () => {
    const s = $('#e-start').value, e = $('#e-end').value;
    if(prevStart && s && e){ const toM = t => +t.slice(0, 2) * 60 + +t.slice(3); const dur = toM(e) - toM(prevStart);
      if(dur >= 0){ const m = Math.min(toM(s) + dur, 23 * 60 + 59); $('#e-end').value = `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`; } }
    prevStart = s;
  };
  $('#e-date').onchange = () => { const d = $('#e-date').value, e2 = $('#e-enddate').value; if(e2 && d && e2 < d) $('#e-enddate').value = d; $('#e-enddate').min = d; };
  $('#e-enddate').min = f.date;
  $('#e-cancel').onclick = closeSheet;
  $('#e-save').onclick = () => {
    f.title = $('#e-title').value.trim(); f.date = $('#e-date').value; f.note = $('#e-note').value.trim();
    if(YEARLY(f.type) && f.noYear){ // nur Tag + Monat: passendes Jahr wählen (29. Februar → letztes Schaltjahr)
      const dd = +$('#e-dd').value, mm = +$('#e-mm').value; let y = new Date().getFullYear();
      if(new Date(y, mm - 1, dd).getMonth() !== mm - 1){ if(mm === 2 && dd === 29){ while(new Date(y, 1, 29).getMonth() !== 1) y--; } else { toast(`Den ${dd}. ${MONTHS[mm - 1]} gibt es nicht`); return; } }
      f.date = `${y}-${pad2(mm)}-${pad2(dd)}`;
    }
    f.endDate = YEARLY(f.type) ? '' : $('#e-enddate').value;
    if(f.endDate && f.endDate < f.date){ toast('Das Enddatum liegt vor dem Beginn'); return; }
    if(f.endDate === f.date) f.endDate = '';
    f.start = $('#e-start').value; f.end = $('#e-end').value;
    if(f.type === 'vac'){ f.allDay = true; f.repeat = 'none'; f.vis = 'both'; if(!f.title) f.title = 'Urlaub'; }
    if(!f.title){ toast(f.type === 'bday' ? 'Bitte einen Namen eingeben' : 'Bitte einen Titel eingeben'); $('#e-title').focus(); return; }
    if(!f.date){ toast('Bitte ein Datum wählen'); return; }
    if(YEARLY(f.type)){
      f.allDay = true; f.repeat = 'yearly'; f.who = 'both';
      if(f.noYear && !(f.date.slice(5) === '02-29')){ const d = parse(f.date), cy = new Date().getFullYear(); // ohne Jahr: ab diesem Jahr jährlich
        let ds = ymd(new Date(cy, d.getMonth(), d.getDate())); if(ds > todayStr()) ds = ymd(new Date(cy - 1, d.getMonth(), d.getDate())); f.date = ds; }
    } else { delete f.noYear; }
    if(!f.allDay && !f.start){ toast('Bitte eine Uhrzeit wählen oder „Ganztägig“'); return; }
    if(!f.allDay && !f.endDate && f.end && f.end < f.start){ toast('Das Ende liegt vor dem Beginn'); return; }
    if(f.allDay){ f.start = ''; f.end = ''; }
    f.remind = normRemind(f);
    { const priv = f.type !== 'vac' && f._priv, hideMe = priv && f.who === otherKey && !f._lockMe, h = (Array.isArray(f.hide) ? f.hide : []).filter(x => x !== meKey);
      f.vis = priv && !hideMe ? meKey : 'both';
      if(hideMe) h.push(meKey); if(h.length) f.hide = h; else delete f.hide; delete f._priv; delete f._lockMe; }
    if(ex){ if(isShared(ex) && !isShared(f)) markDel(S.evDel, ex.id); Object.assign(ex, f, {changed:Date.now() + 1}); if(!f.hide) delete ex.hide; }
    else S.events.push({...f, id:Date.now().toString(36) + Math.random().toString(36).slice(2, 7), created:Date.now()});
    saveEvents(); closeSheet(); if(!YEARLY(f.type)) select(f.date); renderAll();
    const em = f.type === 'bday' ? '🎂 ' : f.type === 'anniv' ? '💍 ' : f.type === 'vac' ? '🌴 ' : '';
    toast(em + (f.vis !== 'both' ? 'Gespeichert – nur für dich sichtbar' : (f.hide || []).includes(meKey) ? `Gespeichert – nur ${otherName} sieht es` : ex ? 'Gespeichert' : f.type === 'event' ? 'Termin angelegt' : f.type === 'vac' ? 'Urlaub eingetragen – sehen alle' : 'Gespeichert'));
  };
  const sure = b => { if(b.dataset.sure) return true; b.dataset.sure = '1'; b.innerHTML = 'Wirklich löschen?'; haptic(); return false; };
  if($('#e-del1')) $('#e-del1').onclick = () => { if(!sure($('#e-del1'))) return;
    ex.ex = [...new Set([...(ex.ex || []), occ])].sort(); ex.changed = Date.now() + 1; saveEvents(); closeSheet(); renderAll(); toast(`Termin am ${fmtShort(occ)} gelöscht – die Serie bleibt`); };
  if($('#e-delfrom')) $('#e-delfrom').onclick = () => { if(!sure($('#e-delfrom'))) return;
    ex.until = addDays(occ, -1); if(ex.ex) ex.ex = ex.ex.filter(d => d < occ); ex.changed = Date.now() + 1; saveEvents(); closeSheet(); renderAll(); toast(`Serie endet jetzt am ${fmtShort(ex.until)}`); };
  if(ex) $('#e-del').onclick = () => {
    const b = $('#e-del');
    if(!b.dataset.sure){ b.dataset.sure = '1'; b.textContent = 'Wirklich löschen?'; return; }
    markDel(S.evDel, ex.id); S.events = S.events.filter(e => e.id !== ex.id); saveEvents(); closeSheet(); renderAll(); toast('Termin gelöscht');
  };
}

/* ================= Einstellungen ================= */
$('#gear').onclick = openSettings;


const CAT_PALETTE = ['#e53935', '#ff5722', '#ff9800', '#f6c026', '#8bc34a', '#2e7d32', '#00bcd4', '#4fc3c7', '#3f51b5', '#7986cb', '#9c27b0', '#e91e63', '#795548', '#757575'];
function renderCatBox(sel = '#cat-box', onChange){
  const box = $(sel); if(!box) return;
  box.innerHTML = `<p class="muted" style="font-size:12px;margin:0 0 6px">Beim Anlegen eines Termins wählst du die Kategorie – im Kalender erscheint er dann in dieser Farbe. Ohne Kategorie gilt die Farbe der Person.</p>
    ${(S.cfg.cats || []).map(c => `<div class="set-row catrow" data-id="${esc(c.id)}"><input type="color" value="${esc(c.color)}"><input type="text" maxlength="24" value="${esc(c.name)}"><button class="iconbtn cdel" aria-label="Löschen">✕</button></div>`).join('')}
    <div class="btns" style="margin-top:8px"><button class="btn" id="cat-add">+ Kategorie hinzufügen</button></div>
    <label class="f" style="margin-top:14px">Feste Farben</label>
    ${Object.keys(TCOL_DEFAULT).map(k => `<div class="set-row"><span>${TCOL_NAMES[k]}</span><input type="color" data-t="${k}" value="${esc(tcol(k))}"></div>`).join('')}
    <div class="btns" style="margin-top:8px"><button class="btn" id="cat-reset">Farben zurücksetzen</button></div>`;
  const touch = () => { S.cfg.changed = Date.now(); saveCfg(); renderAll(); if(onChange) onChange(); };
  $$(sel + ' .catrow').forEach(r => { const c = S.cfg.cats.find(x => x.id === r.dataset.id);
    r.querySelector('input[type=color]').onchange = e => { c.color = e.target.value; touch(); };
    r.querySelector('input[type=text]').onchange = e => { c.name = e.target.value.trim() || c.name; touch(); };
    r.querySelector('.cdel').onclick = () => { const b = r.querySelector('.cdel'); if(!b.dataset.sure){ b.dataset.sure = '1'; b.textContent = '?'; b.style.color = 'var(--bad)'; return; }
      S.cfg.cats = S.cfg.cats.filter(x => x.id !== c.id); touch(); renderCatBox(sel, onChange); };
  });
  $$(sel + ' input[data-t]').forEach(i => i.onchange = () => { S.cfg.tcol[i.dataset.t] = i.value; touch(); });
  box.querySelector('#cat-add').onclick = () => {
    S.cfg.cats.push({id:'c' + uid(), name:'Neue Kategorie', color:CAT_PALETTE[S.cfg.cats.length % CAT_PALETTE.length]}); touch(); renderCatBox(sel, onChange);
    const ins = $$(sel + ' .catrow input[type=text]'); const last = ins[ins.length - 1]; if(last){ last.focus(); last.select(); } };
  box.querySelector('#cat-reset').onclick = () => { S.cfg.tcol = {...TCOL_DEFAULT}; touch(); renderCatBox(sel, onChange); toast('Feste Farben zurückgesetzt'); };
}
function renderSettingsStatus(){
  const set = (id, t) => { const el = $('#' + id); if(el) el.textContent = t; };
  set('gs-pers', `${S.cfg.nameA} & ${S.cfg.nameB}`);
  set('gs-sync', typeof SY !== 'undefined' && SY.token ? (SY.err ? 'Problem' : 'Verbunden') : 'Aus');
  set('gs-kal', S.cfg.notify ? 'Erinnerungen an' : 'Erinnerungen aus');
  const t = store('fm_lastbk'); set('gs-bk', t ? 'gesichert ' + agoTxt(t) : '');
  set('gs-app', `Version 1.${APP_BUILD || '–'}${APP_DEV ? ' · DEV' : ''}`);
}
function renderHidList(){
  const box = $('#s-hidlist'); if(!box) return;
  const hid = S.events.filter(hiddenForMe).sort((a, b) => (a.title || '').localeCompare(b.title || ''));
  box.innerHTML = hid.length ? hid.map(e => `<div class="set-row" style="align-items:center"><span style="flex:1;min-width:0">${esc(e.title || 'Ohne Titel')}<br><small class="muted">${esc(YEARLY(e.type) ? (e.type === 'bday' ? 'Geburtstag ' : 'Jahrestag ') + fmtShort(e.date) : fmtShort(e.date))}</small></span><button class="btn" data-unhide="${esc(e.id)}" style="flex:none;min-width:0;padding:7px 12px">Einblenden</button></div>`).join('')
    : '<p class="muted" style="font-size:12px;margin:2px 0 0">Nichts ausgeblendet. Öffne einen gemeinsamen Eintrag und tippe „Für mich ausblenden“.</p>';
  $$('#s-hidlist [data-unhide]').forEach(b => b.onclick = () => { const e = S.events.find(x => x.id === b.dataset.unhide); if(e){ setHidden(e, false); haptic(); toast('👁 Wieder eingeblendet'); renderHidList(); } });
}
function openSettings(){
  openSheet(`
    <h2>Einstellungen</h2>
    <details class="grp" data-g="pers"><summary><span class="gi">${ICON.users}</span><span class="gt">Personen</span><span class="gs" id="gs-pers"></span></summary><div class="gb">
    <div class="set-row"><input type="text" id="s-na" maxlength="20" value="${esc(S.cfg.nameA)}"><input type="color" id="s-ca" value="${esc(S.cfg.colorA)}"></div>
    <div class="set-row"><input type="text" id="s-nb" maxlength="20" value="${esc(S.cfg.nameB)}"><input type="color" id="s-cb" value="${esc(S.cfg.colorB)}"></div>
    <label class="f" style="margin-top:12px">Wem gehört dieses Handy?</label>
    <div class="seg" id="s-me"><button data-k="a" class="${S.cfg.me !== 'b' ? 'on' : ''}">${esc(S.cfg.nameA)}</button><button data-k="b" class="${S.cfg.me === 'b' ? 'on' : ''}">${esc(S.cfg.nameB)}</button></div>
    <p class="muted" style="font-size:12px;margin:6px 0 0">Einträge mit „🔒 Nur …“ sieht nur diese Person.</p>
    <label class="f" style="margin-top:14px">🙈 Für mich ausgeblendet</label>
    <div class="sw" style="padding:4px 0"><span>Ausgeblendete trotzdem anzeigen<br><small class="muted">z. B. wenn aus Versehen etwas weg ist</small></span><button class="tog${S.cfg.showHidden ? ' on' : ''}" id="s-showhid"></button></div>
    <div id="s-hidlist"></div>

    </div></details>
    <details class="grp" data-g="sync"><summary><span class="gi">${ICON.sync}</span><span class="gt">Gemeinsamer Speicher</span><span class="gs" id="gs-sync"></span></summary><div class="gb">
    <div id="sync-box"></div>

    </div></details>
    <details class="grp" data-g="kal"><summary><span class="gi">${ICON.calendar}</span><span class="gt">Kalender &amp; Erinnerungen</span><span class="gs" id="gs-kal"></span></summary><div class="gb">
    <div class="sw" style="padding:8px 0"><span>Erinnerungen aufs Handy<br><small class="muted" id="s-notinfo"></small></span><button class="tog${S.cfg.notify ? ' on' : ''}" id="s-not"></button></div>
    <div class="sw" style="padding:8px 0"><span>Feiertage NRW anzeigen</span><button class="tog${S.cfg.showHol ? ' on' : ''}" id="s-hol"></button></div>
    <div class="sw" style="padding:8px 0"><span>Schulferien NRW anzeigen</span><button class="tog${S.cfg.showFer ? ' on' : ''}" id="s-fer"></button></div>

    </div></details>
    <details class="grp" data-g="look"><summary><span class="gi"><span class="gdots"><i style="background:var(--acc)"></i><i style="background:var(--acc2)"></i><i style="background:var(--panel2)"></i><i style="background:var(--text)"></i></span></span><span class="gt">Design &amp; Farben</span><span class="gs" id="gs-look">${(CC_PALETTES.find(pl => CC_KEYS.every((k, j) => (S.cfg[k] || '') === pl[j + 1])) || [S.cfg.cAcc || S.cfg.cBg ? 'Eigene Farben' : 'Multiversum'])[0]}</span></summary><div class="gb">
    <p class="muted" style="font-size:13px;margin:0 0 8px">Wie bei TCG Multiversum: fertige Farbwelten (auch hell) oder jede Farbe einzeln. Gilt nur für dieses Handy.</p>
    <div class="btns" style="margin-top:0"><button class="btn pri" id="s-colors">🎨 Farben anpassen</button></div>
    </div></details>
    <details class="grp" data-g="cats"><summary><span class="gi"><span class="gdots">${(S.cfg.cats || []).slice(0, 4).map(c => `<i style="background:${c.color}"></i>`).join('')}</span></span><span class="gt">Kategorien &amp; Farben</span><span class="gs">${(S.cfg.cats || []).length} Kategorien</span></summary><div class="gb" id="cat-box"></div></details>
    <details class="grp" data-g="imp"><summary><span class="gi">${ICON.imp}</span><span class="gt">Daten übernehmen</span><span class="gs">FamilyWall, Google</span></summary><div class="gb">
    <p class="muted" style="font-size:13px;margin:0 0 8px">Termine aus FamilyWall (iCal-Link) oder einer .ics-Datei übernehmen – ohne doppelte Einträge.</p>
    <div class="btns" style="margin-top:0"><button class="btn pri" id="s-import">${ICON.imp} Termine übernehmen</button></div>
    </div></details>
    <details class="grp" data-g="bk"><summary><span class="gi">${ICON.save}</span><span class="gt">Sicherung &amp; Teilen</span><span class="gs" id="gs-bk"></span></summary><div class="gb">
    <div class="set-row" style="border:0;padding-top:0"><span class="muted" id="bk-info"></span></div>
    <div class="btns" style="margin-top:0"><button class="btn" id="s-bk">💾 Jetzt sichern</button><button class="btn" id="s-load">📂 Aus Datei laden</button></div>
    <label class="f" style="margin-top:14px">Teilen ohne Server</label>
    <div class="btns" style="margin-top:6px"><button class="btn pri" id="s-share">Mit ${esc(S.cfg.me === 'b' ? S.cfg.nameA : S.cfg.nameB)} teilen</button></div>
    <div class="btns" style="margin-top:8px"><button class="btn" id="s-exp">Komplette Sicherung</button><button class="btn" id="s-imp">Einfügen</button></div>
    <p class="muted" style="font-size:12px;margin-top:10px">Die App sichert sich jeden Tag selbst in <b>Dokumente/Familien-Multiversum</b> (die letzten 7 Tage). Nach einer Neuinstallation: „Aus Datei laden“. „Teilen“ kopiert alles <b>ohne</b> deine privaten 🔒-Einträge – per WhatsApp schicken, auf dem anderen Handy „Einfügen“. Beim Einfügen wird zusammengeführt, nichts geht verloren.</p>

    </div></details>
    <details class="grp" data-g="app"><summary><span class="gi">${ICON.info}</span><span class="gt">App</span><span class="gs" id="gs-app"></span></summary><div class="gb">
    <div class="set-row"><span id="upd-info">Version</span><button class="btn" id="upd-check" style="flex:none;min-width:0;padding:7px 12px">Nach Updates suchen</button></div>
    ${KIOSK ? '<div class="set-row"><span>Vollbild<br><small class="muted">Zurück zum Pi-Desktop oder Menü</small></span><button class="btn" id="s-quit" style="flex:none;min-width:0;padding:7px 12px">Beenden</button></div>' : ''}
    <div class="set-row"><span>Termine gespeichert</span><b>${S.events.length}</b></div>
    <div class="set-row"><span>Listen / Einträge</span><b>${S.lists.length} / ${S.lists.reduce((n, l) => n + l.items.length, 0)}</b></div>
    ${APP_DEV ? `<div class="set-row"><span>🧪 Testliste (DEV)<br><small class="muted">${testDone()}/${TESTLISTE.length} neue Funktionen abgehakt</small></span><button class="btn pri" id="s-testl" style="flex:none;min-width:0;padding:7px 12px">Öffnen</button></div>` : ''}
    <div class="set-row"><span>Fehlerberichte<br><small class="muted">${errList().length ? errList().length + ' gespeichert' : 'keine – alles gut'}</small></span><button class="btn" id="s-err" style="flex:none;min-width:0;padding:7px 12px">Anzeigen</button></div>

    </div></details>
    <div class="btns"><button class="btn pri" id="s-ok">Fertig</button></div>`);
  if($('#s-testl')) $('#s-testl').onclick = openTestList;
  if($('#s-quit')) $('#s-quit').onclick = () => { window.close(); setTimeout(() => toast('Lässt sich hier nicht schließen'), 600); };
  renderUpdateInfo(); renderBackupInfo(); renderNotifyInfo(); renderSyncInfo(); renderSettingsStatus();
  // Immer nur ein Bereich offen; der zuletzt geöffnete bleibt gemerkt
  const lastG = store('fm_setgrp');
  $$('#sheet details.grp').forEach(d => {
    if(d.dataset.g === lastG) d.open = true;
    d.addEventListener('toggle', () => { if(d.open){ store('fm_setgrp', d.dataset.g); $$('#sheet details.grp').forEach(x => { if(x !== d) x.open = false; }); haptic(); } });
  });
  $('#s-err').onclick = openErrReport;
  $('#s-import').onclick = openImport;
  $('#s-colors').onclick = openColorSettings;
  renderCatBox();
  $('#s-not').onclick = async () => { S.cfg.notify = !S.cfg.notify; $('#s-not').classList.toggle('on', S.cfg.notify); if(S.cfg.notify) await askNotify(true); saveCfg(); renderNotifyInfo(); };
  $('#s-bk').onclick = () => writeBackup(true);
  $('#s-load').onclick = () => $('#bk-file').click();
  const upd = () => { const old = [S.cfg.nameA, S.cfg.nameB, S.cfg.colorA, S.cfg.colorB].join('|'); S.cfg.nameA = $('#s-na').value.trim() || 'Ich'; S.cfg.nameB = $('#s-nb').value.trim() || 'Partner'; S.cfg.colorA = $('#s-ca').value; S.cfg.colorB = $('#s-cb').value; if(old !== [S.cfg.nameA, S.cfg.nameB, S.cfg.colorA, S.cfg.colorB].join('|')) S.cfg.changed = Date.now(); saveCfg(); renderAll(); };
  ['#s-na', '#s-nb', '#s-ca', '#s-cb'].forEach(s => $(s).onchange = upd);
  $$('#s-me button').forEach(b => b.onclick = () => { S.cfg.me = b.dataset.k; $$('#s-me button').forEach(x => x.classList.toggle('on', x === b)); saveCfg(); renderAll(); renderHidList(); });
  $('#s-showhid').onclick = () => { S.cfg.showHidden = !S.cfg.showHidden; $('#s-showhid').classList.toggle('on', !!S.cfg.showHidden); saveCfg(); renderAll(); haptic(); };
  renderHidList();
  $('#s-hol').onclick = () => { S.cfg.showHol = !S.cfg.showHol; $('#s-hol').classList.toggle('on', S.cfg.showHol); saveCfg(); renderAll(); };
  $('#s-fer').onclick = () => { S.cfg.showFer = !S.cfg.showFer; $('#s-fer').classList.toggle('on', S.cfg.showFer); saveCfg(); renderAll(); };
  $('#upd-check').onclick = () => { if(S.otaReady) otaApply(); else if(S.update && !S.update.ota) showUpdateSheet(); else checkUpdate(true); };
  $('#s-ok').onclick = () => { upd(); closeSheet(); };
  const doExport = async (share) => {
    const evs = share ? S.events.filter(e => !e.vis || e.vis === 'both') : S.events;
    const cfg = share ? {nameA:S.cfg.nameA, nameB:S.cfg.nameB, colorA:S.cfg.colorA, colorB:S.cfg.colorB, cats:S.cfg.cats, tcol:S.cfg.tcol, changed:S.cfg.changed || 0} : S.cfg;
    const notes = share ? S.notes.filter(n => !n.vis || n.vis === 'both') : S.notes;
    const data = JSON.stringify({app:'familien-multiversum', v:3, date:new Date().toISOString(), cfg, events:evs, evDel:S.evDel, lists:S.lists, listsDel:S.listsDel, meals:S.meals, favs:S.favs, favsDel:S.favsDel, notes, notesDel:S.notesDel, dog:S.dog, waste:S.waste, plants:S.plants, plantsDel:S.plantsDel, ...(share ? {} : {meds:S.meds})});
    try{ await navigator.clipboard.writeText(data); toast(share ? 'Kopiert – jetzt per WhatsApp schicken' : 'Sicherung kopiert'); }
    catch(e){ openSheet(`<h2>Sicherung</h2><p class="muted">Text markieren und kopieren:</p><textarea style="min-height:200px" readonly>${esc(data)}</textarea><div class="btns"><button class="btn" onclick="closeSheet()">Schließen</button></div>`); }
  };
  $('#s-exp').onclick = () => doExport(false);
  $('#s-share').onclick = () => doExport(true);
  $('#s-imp').onclick = () => {
    openSheet(`<h2>Sicherung einfügen</h2><p class="muted">Kopierten Text hier einfügen. Neue Einträge kommen dazu, geänderte werden aktualisiert – deine eigenen bleiben erhalten.</p>
      <textarea id="imp-t" style="min-height:160px"></textarea><div class="btns"><button class="btn pri" id="imp-go">Wiederherstellen</button><button class="btn" id="imp-x">Abbrechen</button></div>`);
    $('#imp-x').onclick = closeSheet;
    $('#imp-go').onclick = () => {
      importBackup($('#imp-t').value);
    };
  };
}

/* ================= App-Updates (wie bei TCG Multiversum) ================= */
async function checkUpdate(manual){
  if(!APP_BUILD && !manual) return; // Browser-Fassung ohne Build-Nummer
  if(KIOSK){ if(manual) toast('Der Pi holt sich Updates jede Nacht selbst'); return; }
  try{
    let r;
    try{ r = await fetch(UPDATE_INFO + '?t=' + Date.now(), {cache:'no-store'}); }
    catch(e){ if(manual) toast('Keine Verbindung – bist du online?'); return; }
    if(!r.ok){ if(manual) toast(r.status === 404 ? 'Update-Info nicht gefunden – ist das GitHub-Repo öffentlich?' : `Update-Server antwortet nicht (Fehler ${r.status})`); return; }
    const v = await r.json(); // {build, notes, size, apk, web, minNative}
    const build = parseInt(v.build, 10);
    S.update = (build > APP_BUILD && v.apk) ? {build, url:v.apk, notes:v.notes || '', size:v.size} : null;
    // Automatisches Update ohne APK: nur die App-Dateien werden ausgetauscht (geht, solange die installierte APK neu genug ist)
    const UPD = NATIVE && plug('CapacitorUpdater');
    if(S.update && UPD && /^[0-9a-f]{64}$/.test(v.checksum || '') && v.web){
      let nat = 0; try{ nat = parseInt(String((await UPD.getBuiltinVersion()).version).split('.').pop(), 10) || 0; }catch(e){}
      if(nat && nat >= (parseInt(v.minNative, 10) || Infinity)){ S.update.ota = true; renderUpdateInfo(); await otaLoad(UPD, build, v.web, v.checksum, manual); return; }
    }
    renderUpdateInfo();
    if(S.update){ if(manual || store('fm_upd_skip') !== build) showUpdateSheet(); }
    else if(manual) toast('Du hast die neueste Version');
  }catch(e){ if(manual) toast('Update-Info ist fehlerhaft'); }
}
let _otaBusy = false;
async function otaLoad(UPD, build, url, checksum, manual){
  if(S.otaReady && S.otaReady.build === build){ showOtaBar(); if(manual) otaApply(); return; }
  if(_otaBusy) return; _otaBusy = true;
  try{
    const ver = '1.' + build;
    let b = null; try{ b = ((await UPD.list()).bundles || []).find(x => x.version === ver && x.status !== 'error'); }catch(e){}
    if(!b){ if(manual) toast(`Update ${ver} wird geladen …`); b = await UPD.download({url, version:ver, checksum}); }
    await UPD.next({id:b.id}); // wird spätestens beim nächsten Öffnen der App aktiv
    S.otaReady = {build, id:b.id}; renderUpdateInfo(); showOtaBar();
    if(manual) otaApply();
  }catch(e){
    console.log('Auto-Update:', e);
    // Klappt nicht -> sichtbar machen; „Nach Updates suchen“ holt dann die APK
    S.update.ota = false; S.otaErr = String((e && e.message) || e); renderUpdateInfo();
    if(manual) showUpdateSheet();
  }finally{ _otaBusy = false; }
}
function showOtaBar(){
  if(!S.otaReady || $('#otabar')) return;
  const b = document.createElement('button'); b.id = 'otabar'; b.className = 'otabar';
  b.innerHTML = `✨ <span><b>Update 1.${S.otaReady.build} ist da</b> · Tippen zum Neustarten – sonst beim nächsten Öffnen</span>`;
  b.onclick = otaApply; document.body.appendChild(b);
}
async function otaApply(){
  const UPD = plug('CapacitorUpdater'); if(!UPD || !S.otaReady) return;
  toast('Update wird eingespielt …');
  try{ await UPD.set({id:S.otaReady.id}); }catch(e){ toast('Update klappt gerade nicht – kommt beim nächsten Öffnen'); }
}
function renderUpdateInfo(){
  const el = $('#upd-info'); if(!el) return;
  el.innerHTML = `Version 1.${APP_BUILD || '–'}` + (S.otaReady ? ` · <b style="color:var(--acc)">1.${S.otaReady.build} geladen – Neustart</b>` : S.update ? ` · <b style="color:var(--acc)">1.${S.update.build} verfügbar</b>` : '') + (NATIVE && plug('CapacitorUpdater') ? (S.otaErr ? '<br><small class="muted">Automatisches Update hat nicht geklappt – „Nach Updates suchen“ holt die APK</small>' : '<br><small class="muted">Updates kommen automatisch</small>') : '');
}
function showUpdateSheet(){
  const u = S.update; if(!u) return;
  const notes = u.notes.replace(/\r/g, '').replace(/^#+\s*/gm, '').replace(/\*\*/g, '').trim();
  openSheet(`
    <h2 style="margin:0 0 4px">Neue Version 1.${u.build}</h2>
    <p class="muted" style="margin:0 0 10px">Du hast 1.${APP_BUILD}.${u.size ? ` Download ca. ${(u.size / 1048576).toLocaleString('de-DE', {maximumFractionDigits:1})} MB.` : ''}</p>
    ${notes ? `<div style="white-space:pre-wrap;background:var(--panel2);border-radius:10px;padding:10px;font-size:14px;margin-bottom:12px">${esc(notes)}</div>` : ''}
    <div class="btns"><button class="btn pri" id="u-go">Jetzt aktualisieren</button><button class="btn" id="u-later">Später</button></div>
    <p class="muted" style="font-size:12px;margin-top:10px">Die neue APK wird im Browser geladen. Danach auf die Datei tippen und „Installieren" wählen. Deine Termine bleiben erhalten.</p>`);
  $('#u-go').onclick = () => {
    if(NATIVE) plug('Browser').open({url:u.url}).catch(() => { location.href = u.url; });
    else location.href = u.url;
  };
  $('#u-later').onclick = () => { store('fm_upd_skip', u.build); closeSheet(); };
}


/* ================= Navigation ================= */
S.view = 'cal';
function showView(v){
  const prevView = S.view; S.view = v;
  if(prevView !== v) haptic();
  $$('.view').forEach(x => { const on = x.id === 'v-' + v; if(on && !x.classList.contains('on')){ x.classList.remove('enter'); void x.offsetWidth; x.classList.add('enter'); } x.classList.toggle('on', on); });
  $$('nav button').forEach(b => b.classList.toggle('on', b.dataset.v === v || (v === 'list' && b.dataset.v === 'lists') || (v === 'sub' && b.dataset.v === 'more')));
  $('#fab').style.display = v === 'cal' ? '' : 'none';
  if(v === 'lists') renderLists();
  if(v === 'list') renderList();
  if(v === 'cal') renderAll();
  if(v === 'meals') renderMeals();
  if(v === 'more') renderMore();
  if(v === 'wx') renderWeather();
  if(v === 'sub') renderSub();
  const view = $('#v-' + v); if(view && v !== 'list') view.scrollTop = 0;
}
$$('nav button').forEach(b => b.onclick = () => showView(b.dataset.v));

/* ================= Listen ================= */
const LIST_ICONS = ['🛒','✅','🎁','✈️','🏠','🍽️','📚','🧹','🐾','🎄','⭐','💡','📦','🧳','🐶','💼','🎉','🌱'];
const LIST_COLORS = ['#6fe3ff,#4f7bff','#a78bff,#6b4cff','#ffd23f,#ff8a3d','#e59bff,#a14cff','#ff7a8a,#d6336c','#7dffb5,#1fa37a'];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
S.lists = store('fm_lists') || [
  {id:uid(), name:'Einkaufsliste', icon:'🛒', color:LIST_COLORS[2], items:[]},
  {id:uid(), name:'To-dos', icon:'✅', color:LIST_COLORS[0], items:[]},
];
S.listId = null;
S.listsDel = store('fm_listsdel') || [];
const saveLists = () => { store('fm_lists', S.lists); renderBadges(); autoBackup(); };
const curList = () => S.lists.find(l => l.id === S.listId);
const grad = c => `linear-gradient(135deg,${c})`;
const openCount = l => l.items.filter(i => !i.done).length;

function renderBadges(){
  const n = S.lists.reduce((a, l) => a + openCount(l), 0);
  $('#b-lists').textContent = n ? (n > 99 ? '99+' : n) : '';
  const t = eventsOn(todayStr()).length;
  $('#b-cal').textContent = t || '';
}

function renderLists(){
  $('#ltiles').innerHTML = S.lists.map(l => {
    const o = openCount(l), d = l.items.length - o;
    const sub = !l.items.length ? 'Leer' : o ? `${o} offen${d ? ` · ${d} erledigt` : ''}` : 'Alles erledigt 🎉';
    return `<button class="tile" data-id="${esc(l.id)}"><span class="ti" style="background:${grad(l.color)}">${esc(l.icon)}</span><span class="tt">${esc(l.name)}</span><span class="ts">${sub}</span></button>`;
  }).join('') + `<button class="tile new" id="l-new"><span class="ti"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span><span>Neue Liste</span></button>`;
  $$('#ltiles .tile[data-id]').forEach(b => b.onclick = () => { S.listId = b.dataset.id; showView('list'); });
  $('#l-new').onclick = () => editListMeta(null);
}

function renderList(){
  const l = curList(); if(!l){ showView('lists'); return; }
  const open = l.items.filter(i => !i.done), done = l.items.filter(i => i.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
  const row = i => `<div class="li${i.done ? ' done' : ''}" data-id="${esc(i.id)}"><button class="ck" aria-label="Abhaken"><i></i></button><button class="tx">${esc(i.text)}${i.note ? `<small>${esc(i.note)}</small>` : ''}</button>${i.who && i.who !== 'both' ? `<span class="who" style="background:${i.who === 'a' ? 'var(--pa)' : 'var(--pb)'}"></span>` : ''}</div>`;
  $('#ldetail').innerHTML = `
    <div class="lhead">
      <button class="iconbtn" id="l-back" aria-label="Zurück"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg></button>
      <span class="lic" style="background:${grad(l.color)}">${esc(l.icon)}</span>
      <h1>${esc(l.name)}</h1>
      <button class="iconbtn" id="l-menu" aria-label="Liste bearbeiten"><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button>
    </div>
    <form class="addrow" id="l-add"><input type="text" id="l-input" placeholder="Eintrag hinzufügen …" maxlength="120" autocomplete="off" enterkeyhint="done"><button type="submit" aria-label="Hinzufügen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></button></form>
    ${open.length ? open.map(row).join('') : `<div class="empty">${l.items.length ? 'Alles erledigt 🎉' : 'Noch nichts auf der Liste.<br>Oben eintippen und Enter drücken.'}</div>`}
    ${done.length ? `<div class="dhead"><h3>Erledigt (${done.length})</h3><button class="chip" id="l-clear">Entfernen</button></div>${done.map(row).join('')}` : ''}`;
  $('#l-back').onclick = () => showView('lists');
  $('#l-menu').onclick = () => listMenu(l);
  $('#l-add').onsubmit = e => {
    e.preventDefault();
    const inp = $('#l-input'), t = inp.value.trim(); if(!t) return;
    l.items.unshift({id:uid(), text:t, done:false, created:Date.now()});
    saveLists(); renderList(); $('#l-input').focus();
  };
  $$('#ldetail .li').forEach(r => {
    const it = l.items.find(i => i.id === r.dataset.id);
    r.querySelector('.ck').onclick = () => { it.done = !it.done; it.doneAt = it.done ? Date.now() : null; it.changed = Date.now(); haptic(it.done ? 'success' : 'light'); saveLists(); renderList(); };
    r.querySelector('.tx').onclick = () => editItem(l, it);
  });
  if($('#l-clear')) $('#l-clear').onclick = () => {
    const b = $('#l-clear'); if(!b.dataset.sure){ b.dataset.sure = '1'; b.textContent = 'Sicher?'; return; }
    l.del = [...(l.del || []), ...l.items.filter(i => i.done).map(i => i.id)].slice(-500); l.items = l.items.filter(i => !i.done); saveLists(); renderList(); toast('Erledigte entfernt');
  };
}

function editItem(l, it){
  openSheet(`
    <h2>Eintrag bearbeiten</h2>
    <label class="f">Text</label><input type="text" id="i-text" maxlength="120" value="${esc(it.text)}">
    <label class="f">Notiz (z. B. Menge, Marke)</label><input type="text" id="i-note" maxlength="120" value="${esc(it.note || '')}" placeholder="optional">
    <label class="f">Wer kümmert sich?</label>
    <div class="seg" id="i-who">${[['a', S.cfg.nameA], ['b', S.cfg.nameB], ['both', 'Egal']].map(([k, n]) => `<button data-k="${k}" class="${(it.who || 'both') === k ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>
    <div class="btns"><button class="btn pri" id="i-save">Speichern</button><button class="btn" id="i-x">Abbrechen</button></div>
    <div class="btns" style="margin-top:8px"><button class="btn del" id="i-del">Eintrag löschen</button></div>`);
  let who = it.who || 'both';
  $$('#i-who button').forEach(b => b.onclick = () => { who = b.dataset.k; $$('#i-who button').forEach(x => x.classList.toggle('on', x === b)); });
  $('#i-x').onclick = closeSheet;
  $('#i-save').onclick = () => { const t = $('#i-text').value.trim(); if(!t){ toast('Text darf nicht leer sein'); return; }
    it.text = t; it.note = $('#i-note').value.trim(); it.who = who; it.changed = Date.now(); saveLists(); closeSheet(); renderList(); };
  $('#i-del').onclick = () => { l.del = [...(l.del || []), it.id].slice(-500); l.items = l.items.filter(i => i.id !== it.id); saveLists(); closeSheet(); renderList(); toast('Eintrag gelöscht'); };
}

function listMenu(l){
  openSheet(`
    <h2>${esc(l.name)}</h2>
    <div class="btns" style="flex-direction:column;margin-top:4px">
      <button class="btn" id="m-edit">Name, Symbol &amp; Farbe ändern</button>
      <button class="btn" id="m-paste">Einträge einfügen (z. B. aus FamilyWall)</button>
      <button class="btn" id="m-uncheck">Alle Haken entfernen</button>
      <button class="btn" id="m-share">Liste als Text kopieren</button>
      <button class="btn del" id="m-del">Liste löschen</button>
    </div>`);
  $('#m-edit').onclick = () => editListMeta(l);
  $('#m-paste').onclick = () => pasteItems(l);
  $('#m-uncheck').onclick = () => { l.items.forEach(i => { i.done = false; i.doneAt = null; i.changed = Date.now(); }); saveLists(); closeSheet(); renderList(); toast('Alle Einträge wieder offen'); };
  $('#m-share').onclick = async () => {
    const txt = `${l.icon} ${l.name}\n` + l.items.filter(i => !i.done).map(i => `• ${i.text}${i.note ? ` (${i.note})` : ''}`).join('\n');
    try{ await navigator.clipboard.writeText(txt); toast('Liste kopiert – z. B. in WhatsApp einfügen'); closeSheet(); }
    catch(e){ openSheet(`<h2>Liste</h2><textarea style="min-height:200px" readonly>${esc(txt)}</textarea><div class="btns"><button class="btn" onclick="closeSheet()">Schließen</button></div>`); }
  };
  $('#m-del').onclick = () => {
    const b = $('#m-del'); if(!b.dataset.sure){ b.dataset.sure = '1'; b.textContent = `„${l.name}“ wirklich löschen?`; return; }
    S.listsDel = [...(S.listsDel || []), l.id]; store('fm_listsdel', S.listsDel); S.lists = S.lists.filter(x => x.id !== l.id); saveLists(); closeSheet(); showView('lists'); toast('Liste gelöscht');
  };
}

function editListMeta(l){
  const f = l ? {name:l.name, icon:l.icon, color:l.color} : {name:'', icon:LIST_ICONS[S.lists.length % LIST_ICONS.length], color:LIST_COLORS[(S.lists.length * 2 + 1) % LIST_COLORS.length]};
  openSheet(`
    <h2>${l ? 'Liste bearbeiten' : 'Neue Liste'}</h2>
    ${l ? '' : `<label class="f">Vorlage</label><div class="chips" id="n-tpl"><button class="chip on" data-t="">Leer</button>${Object.entries(LIST_TPL).map(([k, t]) => `<button class="chip" data-t="${k}">${t.icon} ${esc(t.name)}</button>`).join('')}</div>`}
    <label class="f">Name</label><input type="text" id="n-name" maxlength="30" placeholder="z. B. Drogerie, Urlaub packen …" value="${esc(f.name)}">
    <label class="f">Symbol</label><div class="icons" id="n-icons">${LIST_ICONS.map(i => `<button data-i="${i}" class="${i === f.icon ? 'on' : ''}">${i}</button>`).join('')}</div>
    <label class="f">Farbe</label><div class="cols" id="n-cols">${LIST_COLORS.map(c => `<button data-c="${c}" class="${c === f.color ? 'on' : ''}" style="background:${grad(c)}"></button>`).join('')}</div>
    <div class="btns"><button class="btn pri" id="n-save">${l ? 'Speichern' : 'Liste anlegen'}</button><button class="btn" id="n-x">Abbrechen</button></div>`);
  if(!l) setTimeout(() => $('#n-name').focus(), 260);
  $$('#n-tpl button').forEach(b => b.onclick = () => {
    $$('#n-tpl button').forEach(x => x.classList.toggle('on', x === b)); f.tpl = b.dataset.t;
    const t = LIST_TPL[f.tpl]; if(!t) return;
    $('#n-name').value = t.name; f.icon = t.icon; f.color = t.color;
    $$('#n-icons button').forEach(x => x.classList.toggle('on', x.dataset.i === f.icon)); $$('#n-cols button').forEach(x => x.classList.toggle('on', x.dataset.c === f.color));
  });
  $$('#n-icons button').forEach(b => b.onclick = () => { f.icon = b.dataset.i; $$('#n-icons button').forEach(x => x.classList.toggle('on', x === b)); });
  $$('#n-cols button').forEach(b => b.onclick = () => { f.color = b.dataset.c; $$('#n-cols button').forEach(x => x.classList.toggle('on', x === b)); });
  $('#n-x').onclick = closeSheet;
  $('#n-save').onclick = () => {
    f.name = $('#n-name').value.trim(); if(!f.name){ toast('Bitte einen Namen eingeben'); return; }
    const tpl = LIST_TPL[f.tpl]; delete f.tpl;
    if(l) Object.assign(l, f, {changed:Date.now()}); else { const n = {id:uid(), ...f, items:tpl ? tpl.items.map((t, i) => ({id:uid(), text:t, done:false, created:Date.now() - i})) : [], created:Date.now()}; S.lists.push(n); S.listId = n.id; }
    saveLists(); closeSheet(); showView(l ? 'list' : 'list');
  };
}


/* ================= Listen-Vorlagen ================= */
const LIST_TPL = {
  umzug:{name:'Umzug', icon:'📦', color:'#ffd23f,#ff8a3d', items:[
    'Mietvertrag kündigen (Kündigungsfrist beachten)', 'Umzugstermin festlegen & Urlaub nehmen', 'Helfer oder Umzugsfirma organisieren',
    'Umzugskartons besorgen', 'Halteverbotszone beantragen', 'Nachsendeauftrag bei der Post einrichten',
    'Strom- & Gasanbieter ummelden', 'Internet & Telefon umziehen oder kündigen', 'Rundfunkbeitrag ummelden',
    'Zählerstände alte Wohnung notieren (Foto)', 'Heizöl-Stand ablesen & mit Vermieter klären', 'Wohnungsübergabe-Protokoll (alte Wohnung)',
    'Schönheitsreparaturen prüfen', 'Kaution zurückfordern', 'Wohnungsgeberbestätigung vom neuen Vermieter holen',
    'Ummelden beim Bürgeramt (innerhalb von 2 Wochen)', 'Fahrzeugschein ändern lassen', 'Hund bei der neuen Gemeinde anmelden (Hundesteuer)',
    'Bank, Versicherungen & Arbeitgeber: neue Adresse', 'Hausratversicherung anpassen', 'Schlüssel übergeben',
    'Müllabfuhr-Termine für die neue Adresse eintragen']},
  urlaub:{name:'Urlaub packen', icon:'🧳', color:'#6fe3ff,#4f7bff', items:[
    'Ausweise / Reisepässe', 'Krankenkassenkarte', 'Ladekabel & Powerbank', 'Medikamente & Reiseapotheke', 'Sonnencreme',
    'Kleidung', 'Badesachen', 'Kulturbeutel', 'Hund: Futter, Leine, Napf, Impfpass', 'Fenster zu & Heizung runter',
    'Mülleimer leeren', 'Pflanzen gießen lassen', 'Briefkasten leeren lassen']},
  einkauf:{name:'Wocheneinkauf', icon:'🛒', color:'#7dffb5,#1fa37a', items:[
    'Milch', 'Brot', 'Eier', 'Butter', 'Käse', 'Obst', 'Gemüse', 'Kaffee', 'Toilettenpapier', 'Spülmittel']},
  hund:{name:'Für den Hund', icon:'🐶', color:'#ff7a8a,#d6336c', items:['Hundefutter', 'Leckerlis', 'Kotbeutel', 'Kauknochen', 'Hundeshampoo']},
};

/* Etwas auf die Einkaufsliste setzen (doppelte offene Einträge werden übersprungen) */
function shoppingList(){
  let l = S.lists.find(x => x.icon === '🛒') || S.lists.find(x => /einkauf/i.test(x.name));
  if(!l){ l = {id:uid(), name:'Einkaufsliste', icon:'🛒', color:LIST_COLORS[2], items:[], created:Date.now()}; S.lists.unshift(l); }
  return l;
}
function addToShopping(texts){
  const l = shoppingList(); let n = 0;
  texts.map(t => t.trim()).filter(Boolean).forEach(t => {
    if(l.items.some(i => !i.done && i.text.toLowerCase() === t.toLowerCase())) return;
    l.items.unshift({id:uid(), text:t, done:false, created:Date.now()}); n++;
  });
  saveLists(); return n;
}
const splitIng = t => String(t || '').split(/[\n,;]+/).map(x => x.trim()).filter(Boolean);

/* ================= Countdowns & Hinweise auf der Startseite ================= */
function nextStart(e, from, maxDays = 800){
  for(let i = 0; i <= maxDays; i++){ const ds = addDays(from, i); if(startsOn(e, ds)) return ds; }
  return null;
}
function renderCountdowns(){
  const t = todayStr();
  const list = S.events.filter(e => e.star && visible(e)).map(e => ({e, ds:nextStart(e, t)})).filter(x => x.ds).sort((a, b) => a.ds.localeCompare(b.ds));
  $('#cdowns').style.display = list.length ? '' : 'none';
  $('#cdowns').innerHTML = list.map(({e, ds}) => {
    const n = Math.round((parse(ds) - parse(t)) / 864e5);
    const em = e.type === 'bday' ? ICON.cake : e.type === 'anniv' ? ICON.heart : ICON.star;
    const age = ageOn(e, ds), title = e.type === 'anniv' && age > 0 ? `${age}. ${e.title}` : e.title;
    return `<button class="cd" data-d="${ds}"><span>${em} ${n === 0 ? '' : 'noch'}</span><b>${n === 0 ? 'Heute!' : n === 1 ? '1 Tag' : n + ' Tage'}</b><div class="t">${esc(title)}</div></button>`;
  }).join('');
  $$('#cdowns .cd').forEach(b => b.onclick = () => select(b.dataset.d));
}
function renderHints(){
  const t = todayStr(), out = [];
  for(let i = 0; i <= 1; i++){ const w = wasteOn(addDays(t, i)); if(w.length){ out.push(`<button class="hint${i === 0 ? ' warn' : ''}" data-go="waste">${ICON.trash} <span><b>${i === 0 ? 'Heute' : 'Morgen'}:</b> ${w.map(x => `<i class="bin" style="background:${x.c}"></i>${esc(x.name)}`).join(' ')}</span></button>`); break; } }
  // Urlaub: gerade im Urlaub oder bald
  const vNow = vacsOn(t);
  vNow.forEach(e => { const en = addDays(occStart(e, t), spanDays(e)); const left = Math.round((parse(en) - parse(t)) / 864e5);
    out.push(`<button class="hint vac" data-vd="${t}" style="background:${vacTint(e.who, .16)}">${ICON.sun} <span><b>${esc(vacWho(e) === 'Beide' ? 'Ihr seid' : vacWho(e) + ' ist')} im Urlaub</b> · ${left === 0 ? 'letzter Tag' : 'noch bis ' + esc(fmtShort(en))}</span></button>`); });
  if(!vNow.length) for(let i = 1; i <= 14; i++){ const ds = addDays(t, i), v = vacsOn(ds).find(e => occStart(e, ds) === ds);
    if(v){ out.push(`<button class="hint vac" data-vd="${ds}">${ICON.sun} <span><b>Urlaub</b> ${i === 1 ? 'beginnt morgen' : `in ${i} Tagen`} · ${esc(vacWho(v))}</span></button>`); break; } }
  dogItems().forEach(it => {
    const d = dogDue(it); if(!d) return; const n = Math.round((parse(d) - parse(t)) / 864e5);
    if(n <= 7) out.push(`<button class="hint ${n < 0 ? 'bad' : 'warn'}" data-go="dog">${ICON.paw} <span><b>${esc(it.name)}</b> ${n < 0 ? `ist seit ${-n} Tag${n === -1 ? '' : 'en'} fällig` : n === 0 ? 'ist heute fällig' : `in ${n} Tag${n === 1 ? '' : 'en'} fällig`}</span></button>`);
  });
  { const fr = wxTips().find(x => x[0] === '🥶'); if(fr && S.plants.some(p => p.place && p.place !== 'in')) out.unshift(`<button class="hint" data-go="wx">🥶 <span><b>${esc(fr[1])}</b> · ${esc(fr[2])}</span></button>`); }
  { const pd = plDueList(); if(pd.length) out.unshift(`<button class="hint" data-go="garden">🌱 <span><b>Pflanzen versorgen:</b> ${esc(pd.slice(0, 3).map(p => p.name).join(', '))}${pd.length > 3 ? ' und ' + (pd.length - 3) + ' weitere' : ''}</span></button>`); }
  medDue().forEach(x => out.unshift(`<button class="hint medhint" data-medk="${esc(x.k)}">💊 <span><b>${esc(x.m.name)}</b> · ${esc(x.tm)} Uhr${x.m.dose ? ' · ' + esc(x.m.dose) : ''} – <b>Genommen?</b> Tippen zum Bestätigen</span></button>`));
  if(APP_DEV && TESTLISTE.length){ const d = testDone(); if(d < TESTLISTE.length) out.unshift(`<button class="hint" data-go="testl">🧪 <span><b>Testliste</b> · ${d}/${TESTLISTE.length} neue Funktionen getestet</span></button>`); }
  if(!S.events.length) out.push(`<button class="hint" data-go="import">${ICON.imp} <span><b>Von FamilyWall umsteigen?</b> Termine mit einem Tipp übernehmen</span></button>`);
  $('#hints').innerHTML = out.join('');
  $('#hints').style.display = out.length ? '' : 'none';
  $$('#hints .hint').forEach(b => b.onclick = () => b.dataset.medk ? takeDose(b.dataset.medk) : b.dataset.vd ? select(b.dataset.vd) : b.dataset.go === 'import' ? openImport() : b.dataset.go === 'wx' ? showView('wx') : b.dataset.go === 'testl' ? openTestList() : openSub(b.dataset.go));
  const nm = dogItems().filter(it => { const d = dogDue(it); return d && d <= t; }).length;
  $('#b-more').textContent = (nm + medDue().length + (plDueList().length ? 1 : 0)) || '';
}

/* ================= Essensplan ================= */
S.meals = store('fm_meals') || {};
S.favs = store('fm_favmeals') || [];
S.favsDel = store('fm_favsdel') || {};
const favKey = n => String(n || '').trim().toLowerCase();
const saveMeals = () => { store('fm_meals', S.meals); store('fm_favmeals', S.favs); store('fm_favsdel', S.favsDel); autoBackup(); };
S.week = mondayOf(todayStr());
const MED_WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
function renderMeals(){
  const t = todayStr(), days = [...Array(7)].map((_, i) => addDays(S.week, i));
  const a = parse(days[0]), b = parse(days[6]);
  const range = `${a.getDate()}.${a.getMonth() !== b.getMonth() ? ' ' + MONTHS[a.getMonth()].slice(0, 3) + '.' : ''} – ${b.getDate()}. ${MONTHS[b.getMonth()]}`;
  const planned = days.filter(d => S.meals[d] && S.meals[d].name).length;
  $('#meals').innerHTML = `
    <div class="hero" style="margin-bottom:12px"><div style="flex:1;min-width:0"><h1>Essensplan</h1><div class="sub">${planned ? `${planned} von 7 Tagen geplant` : 'Was gibt es diese Woche?'}</div></div></div>
    <div class="wnav"><button class="iconbtn" id="w-prev" aria-label="Vorherige Woche"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg></button>
      <div class="t">${range}</div>
      <button class="iconbtn" id="w-next" aria-label="Nächste Woche"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg></button></div>
    ${days.map((d, i) => { const m = S.meals[d]; const dd = parse(d);
      return `<button class="meal${d === t ? ' today' : ''}" data-d="${d}"><span class="dd"><span>${MED_WD[i]}</span><b>${dd.getDate()}</b></span><span class="mn">${m && m.name ? `<b>${esc(m.name)}</b>${m.ing ? `<small>${esc(splitIng(m.ing).join(', '))}</small>` : ''}` : '<span class="plan">+ Gericht planen</span>'}</span></button>`; }).join('')}
    <div class="btns"><button class="btn pri" id="w-shop">🛒 Zutaten der Woche auf die Einkaufsliste</button></div>
    ${S.favs.length ? `<h3>⭐ Lieblingsgerichte (${S.favs.length})</h3><div class="chips">${S.favs.map((f, i) => `<button class="chip" data-fi="${i}">${esc(f.name)}</button>`).join('')}</div><p class="muted" style="font-size:12px">Antippen zum Bearbeiten oder Löschen.</p>` : ''}`;
  $('#w-prev').onclick = () => { S.week = addDays(S.week, -7); renderMeals(); };
  $('#w-next').onclick = () => { S.week = addDays(S.week, 7); renderMeals(); };
  $$('#meals .meal').forEach(b => b.onclick = () => editMeal(b.dataset.d));
  $$('#meals [data-fi]').forEach(b => b.onclick = () => editFav(+b.dataset.fi));
  $('#w-shop').onclick = () => {
    const ing = days.flatMap(d => S.meals[d] ? splitIng(S.meals[d].ing) : []);
    if(!ing.length){ toast('Für diese Woche sind keine Zutaten eingetragen'); return; }
    const n = addToShopping(ing); toast(n ? `🛒 ${n} Zutat${n === 1 ? '' : 'en'} auf die Einkaufsliste gesetzt` : 'Steht schon alles auf der Einkaufsliste');
  };
}
function editMeal(ds){
  const m = S.meals[ds] || {name:'', ing:''}; const d = parse(ds);
  const isFav = n => S.favs.some(f => f.name.toLowerCase() === String(n).trim().toLowerCase());
  let fav = m.name ? isFav(m.name) : false;
  openSheet(`
    <h2>${MED_WD[(d.getDay() + 6) % 7]}, ${d.getDate()}. ${MONTHS[d.getMonth()]}</h2>
    ${S.favs.length ? `<label class="f">Lieblingsgerichte</label><div class="chips" id="m-favs">${S.favs.map((f, i) => `<button class="chip" data-fi="${i}">${esc(f.name)}</button>`).join('')}</div>` : ''}
    <label class="f">Gericht</label><input type="text" id="m-name" maxlength="60" placeholder="z. B. Lasagne, Gemüsesuppe …" value="${esc(m.name)}">
    <label class="f">Zutaten (eine pro Zeile oder mit Komma)</label><textarea id="m-ing" placeholder="Hackfleisch&#10;Lasagneplatten&#10;Tomaten">${esc(m.ing || '')}</textarea>
    <div class="sw"><span>⭐ Als Lieblingsgericht merken</span><button class="tog${fav ? ' on' : ''}" id="m-fav"></button></div>
    <div class="btns"><button class="btn pri" id="m-save">Speichern</button><button class="btn" id="m-shop">🛒 Zutaten einkaufen</button></div>
    ${m.name ? '<div class="btns" style="margin-top:8px"><button class="btn del" id="m-del">Gericht entfernen</button></div>' : ''}`);
  $$('#m-favs .chip').forEach(b => b.onclick = () => { const f = S.favs[+b.dataset.fi]; $('#m-name').value = f.name; $('#m-ing').value = f.ing || ''; fav = true; $('#m-fav').classList.add('on'); });
  $('#m-fav').onclick = () => { fav = !fav; $('#m-fav').classList.toggle('on', fav); };
  const collect = () => ({name:$('#m-name').value.trim(), ing:$('#m-ing').value.trim()});
  const persist = () => {
    const v = collect(); if(!v.name){ toast('Bitte ein Gericht eingeben'); return false; }
    S.meals[ds] = {...v, changed:Date.now()};
    const i = S.favs.findIndex(f => f.name.toLowerCase() === v.name.toLowerCase());
    if(fav){ if(i >= 0) S.favs[i] = {...v, t:Date.now()}; else S.favs.push({...v, t:Date.now()}); S.favs.sort((a, b) => a.name.localeCompare(b.name)); }
    else if(i >= 0){ markDel(S.favsDel, favKey(S.favs[i].name)); S.favs.splice(i, 1); }
    saveMeals(); return true;
  };
  $('#m-save').onclick = () => { if(persist()){ closeSheet(); renderMeals(); } };
  $('#m-shop').onclick = () => { if(!persist()) return; const ing = splitIng(collect().ing); if(!ing.length){ toast('Keine Zutaten eingetragen'); return; }
    const n = addToShopping(ing); closeSheet(); renderMeals(); toast(n ? `🛒 ${n} Zutat${n === 1 ? '' : 'en'} auf die Einkaufsliste gesetzt` : 'Steht schon alles auf der Einkaufsliste'); };
  if($('#m-del')) $('#m-del').onclick = () => { S.meals[ds] = {name:'', ing:'', changed:Date.now()}; saveMeals(); closeSheet(); renderMeals(); };
}
function editFav(i){
  const f = S.favs[i];
  openSheet(`<h2>⭐ Lieblingsgericht</h2>
    <label class="f">Name</label><input type="text" id="f-name" maxlength="60" value="${esc(f.name)}">
    <label class="f">Zutaten</label><textarea id="f-ing">${esc(f.ing || '')}</textarea>
    <div class="btns"><button class="btn pri" id="f-save">Speichern</button><button class="btn" id="f-shop">🛒 Zutaten einkaufen</button></div>
    <div class="btns" style="margin-top:8px"><button class="btn del" id="f-del">Aus Lieblingsgerichten entfernen</button></div>`);
  $('#f-save').onclick = () => { const n = $('#f-name').value.trim(); if(!n) return; if(favKey(n) !== favKey(f.name)) markDel(S.favsDel, favKey(f.name)); S.favs[i] = {name:n, ing:$('#f-ing').value.trim(), t:Date.now()}; saveMeals(); closeSheet(); renderMeals(); };
  $('#f-shop').onclick = () => { const n = addToShopping(splitIng($('#f-ing').value)); closeSheet(); toast(n ? `🛒 ${n} Zutat${n === 1 ? '' : 'en'} auf die Einkaufsliste gesetzt` : 'Steht schon alles auf der Einkaufsliste'); };
  $('#f-del').onclick = () => { markDel(S.favsDel, favKey(f.name)); S.favs.splice(i, 1); saveMeals(); closeSheet(); renderMeals(); };
}

/* ================= Mehr ================= */
function renderMore(){
  const t = todayStr();
  const notes = (S.notes || []).filter(visible).length;
  let nextW = null; for(let i = 0; i < 60 && !nextW; i++){ const w = wasteOn(addDays(t, i)); if(w.length) nextW = {i, w}; }
  const due = dogItems().map(it => ({it, d:dogDue(it)})).filter(x => x.d).sort((a, b) => a.d.localeCompare(b.d))[0];
  const dueTxt = !due ? 'Pflege & Tierarzt' : due.d < t ? `⚠️ ${due.it.name} überfällig` : due.d === t ? `${due.it.name} heute fällig` : `${due.it.name}: ${fmtShort(due.d)}`;
  const tiles = [
    ['notes', ICON.pin, 'Pinnwand', notes ? `${notes} Notiz${notes === 1 ? '' : 'en'}` : 'WLAN, Nummern, Zählerstände …', '#ffd23f,#ff8a3d'],
    ['dog', ICON.paw, S.dog.name || 'Hunde-Ecke', dueTxt, '#ff7a8a,#d6336c'],
    ['garden', ICON.sprout, 'Garten & Pflanzen', (() => { const d = plDueList(); return d.length ? `💧 Heute: ${d.slice(0, 2).map(p => p.name).join(', ')}${d.length > 2 ? ' +' + (d.length - 2) : ''}` : S.plants.length ? `${S.plants.length} Pflanze${S.plants.length === 1 ? '' : 'n'} · alles versorgt` : 'Gießen, Gartenkalender, Lexikon'; })(), '#b6f36b,#2f9e44'],
    ['meds', ICON.pill, 'Medikamente', (() => { const d = medDue().length, n = medDosesOn(t).filter(x => !x.st && x.tm > nowHM())[0]; return d ? `⚠️ ${d} noch nicht bestätigt` : n ? `Nächste: ${n.tm} ${n.m.name}` : S.meds.length ? 'Heute alles erledigt ✓' : 'Erinnerung zum Einnehmen'; })(), '#7fe3ff,#3d7bff'],
    ['waste', ICON.trash, 'Müllabfuhr', nextW ? `${nextW.i === 0 ? 'Heute' : nextW.i === 1 ? 'Morgen' : fmtShort(addDays(t, nextW.i))}: ${nextW.w.map(x => x.name).join(', ')}` : 'Tonnen einrichten', '#7dffb5,#1fa37a'],
    ['settings', ICON.gear, 'Einstellungen', 'Personen, Sicherung, Updates', '#a78bff,#6b4cff'],
  ];
  $('#mtiles').innerHTML = tiles.map(([k, ic, n, sub, c]) => `<button class="tile" data-k="${k}"><span class="ti tisvg" style="background:${grad(c)}">${ic}</span><span class="tt">${esc(n)}</span><span class="ts">${esc(sub)}</span></button>`).join('');
  $$('#mtiles .tile').forEach(b => b.onclick = () => b.dataset.k === 'settings' ? openSettings() : openSub(b.dataset.k));
}
S.sub = null;
function openSub(k){ S.sub = k; showView('sub'); }
function renderSub(){ ({notes:renderNotes, dog:renderDog, meds:renderMeds, garden:renderGarden, waste:renderWaste}[S.sub] || (() => showView('more')))(); }
const subHead = (title, extra = '') => { const m = title.match(/^(\S+)\s+(.*)$/); const em = m && !/[A-Za-zÄÖÜäöü]/.test(m[1]) ? m[1] : ''; const tx = em ? m[2] : title;
  return `<div class="subhead"><button class="iconbtn" id="sub-back" aria-label="Zurück"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg></button>${em ? `<span class="subic">${EMO2ICON[em] ? ICON[EMO2ICON[em]] : em}</span>` : ''}<h1>${tx}</h1>${extra}</div>`; };
const bindBack = () => { $('#sub-back').onclick = () => showView('more'); };

/* ================= Pinnwand ================= */
S.notes = store('fm_notes') || [];
S.notesDel = store('fm_notesdel') || {};
const saveNotes = () => { store('fm_notes', S.notes); store('fm_notesdel', S.notesDel); autoBackup(); };
function renderNotes(){
  const list = S.notes.filter(visible).sort((a, b) => (b.changed || b.created || 0) - (a.changed || a.created || 0));
  $('#sub').innerHTML = subHead('📌 Pinnwand') + `
    <div class="btns" style="margin:0 0 14px"><button class="btn pri" id="n-new">+ Neue Notiz</button></div>
    ${list.length ? `<div class="notes">${list.map(n => `<button class="notec" data-id="${esc(n.id)}"><span style="position:absolute;left:0;top:0;right:0;height:4px;background:${grad(n.color || LIST_COLORS[0])}"></span>
      <b>${esc(n.title || 'Notiz')}</b><p>${esc(n.text)}</p>${n.vis && n.vis !== 'both' ? '<small>🔒 nur für dich</small>' : ''}</button>`).join('')}</div>`
    : '<div class="empty">Noch keine Notizen.<br>Gut für WLAN-Passwort, Telefonnummern, Zählerstände, Kleidergrößen …</div>'}`;
  $$('#sub .notec').forEach(b => { const n = S.notes.find(x => x.id === b.dataset.id); b.onclick = () => editNote(n); });
  bindBack(); $('#n-new').onclick = () => editNote(null);
}
function editNote(n){
  const meKey = S.cfg.me === 'b' ? 'b' : 'a';
  const f = n ? {...n} : {title:'', text:'', color:LIST_COLORS[(S.notes.length * 2 + 2) % LIST_COLORS.length], vis:'both'};
  openSheet(`<h2>${n ? 'Notiz bearbeiten' : 'Neue Notiz'}</h2>
    <label class="f">Überschrift</label><input type="text" id="o-title" maxlength="40" placeholder="z. B. WLAN, Tierarzt, Zählerstände" value="${esc(f.title)}">
    <label class="f">Text</label><textarea id="o-text" style="min-height:120px" placeholder="…">${esc(f.text)}</textarea>
    <label class="f">Farbe</label><div class="cols" id="o-cols">${LIST_COLORS.map(c => `<button data-c="${c}" class="${c === f.color ? 'on' : ''}" style="background:${grad(c)}"></button>`).join('')}</div>
    <label class="f">Wer sieht das?</label>
    <div class="seg" id="o-vis"><button data-k="both" class="${f.vis === 'both' ? 'on' : ''}">${ICON.users} Wir beide</button><button data-k="${meKey}" class="${f.vis !== 'both' ? 'on' : ''}">${ICON.lock} Nur für mich</button></div>
    <div class="btns"><button class="btn pri" id="o-save">Speichern</button>${n ? '<button class="btn" id="o-copy">Text kopieren</button>' : '<button class="btn" id="o-x">Abbrechen</button>'}</div>
    ${n ? '<div class="btns" style="margin-top:8px"><button class="btn del" id="o-del">Notiz löschen</button></div>' : ''}`);
  if(!n) setTimeout(() => $('#o-title').focus(), 260);
  $$('#o-cols button').forEach(b => b.onclick = () => { f.color = b.dataset.c; $$('#o-cols button').forEach(x => x.classList.toggle('on', x === b)); });
  $$('#o-vis button').forEach(b => b.onclick = () => { f.vis = b.dataset.k; $$('#o-vis button').forEach(x => x.classList.toggle('on', x === b)); });
  if($('#o-x')) $('#o-x').onclick = closeSheet;
  $('#o-save').onclick = () => {
    f.title = $('#o-title').value.trim(); f.text = $('#o-text').value.trim();
    if(!f.title && !f.text){ toast('Die Notiz ist leer'); return; }
    if(n){ if(isShared(n) && !isShared(f)) markDel(S.notesDel, n.id); Object.assign(n, f, {changed:Date.now() + 1}); } else S.notes.push({...f, id:uid(), created:Date.now()});
    saveNotes(); closeSheet(); renderNotes();
  };
  if(n) $('#o-copy').onclick = async () => { try{ await navigator.clipboard.writeText(n.text); toast('Kopiert'); }catch(e){ toast('Kopieren nicht möglich'); } };
  if(n) $('#o-del').onclick = () => { const b = $('#o-del'); if(!b.dataset.sure){ b.dataset.sure = '1'; b.textContent = 'Wirklich löschen?'; return; }
    markDel(S.notesDel, n.id); S.notes = S.notes.filter(x => x.id !== n.id); saveNotes(); closeSheet(); renderNotes(); };
}

/* ================= Hunde-Ecke ================= */
const DOG_DEFAULT = () => ({name:'', vet:'', food:'Hundefutter, Leckerlis, Kotbeutel', items:[
  {id:uid(), icon:'💉', name:'Impfung', n:1, unit:'y', last:''},
  {id:uid(), icon:'🩺', name:'Tierarzt-Check', n:1, unit:'y', last:''},
  {id:uid(), icon:'🪱', name:'Wurmkur', n:3, unit:'m', last:''},
  {id:uid(), icon:'🕷️', name:'Floh- & Zeckenschutz', n:1, unit:'m', last:''},
]});
S.dog = store('fm_dog') || DOG_DEFAULT();
const saveDog = () => { S.dog.changed = Date.now(); store('fm_dog', S.dog); scheduleReminders(); autoBackup(); };
const dogItems = () => (S.dog && S.dog.items) || [];
const UNIT = {w:['Woche', 'Wochen'], m:['Monat', 'Monate'], y:['Jahr', 'Jahre']};
const everyTxt = it => it.n === 1 ? ({w:'jede Woche', m:'jeden Monat', y:'jedes Jahr'}[it.unit]) : `alle ${it.n} ${UNIT[it.unit][1]}`;
function dogDue(it){
  if(!it.last) return null; const d = parse(it.last);
  if(it.unit === 'w') d.setDate(d.getDate() + 7 * it.n); else if(it.unit === 'm') d.setMonth(d.getMonth() + it.n); else d.setFullYear(d.getFullYear() + it.n);
  return ymd(d);
}
const dogDueOn = ds => dogItems().filter(it => dogDue(it) === ds);
function renderDog(){
  const t = todayStr();
  $('#sub').innerHTML = subHead('🐶 ' + esc(S.dog.name || 'Hunde-Ecke'), '<button class="iconbtn" id="d-edit" aria-label="Einstellungen"><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button>') + `
    ${!S.dog.name ? '<div class="hint" id="d-hint" style="margin-bottom:12px">✏️ <span>Tippe oben rechts auf <b>⋯</b>, um den Namen eures Hundes und den Tierarzt einzutragen.</span></div>' : ''}
    <div class="btns" style="margin:0 0 14px">${S.dog.vet ? `<a class="btn" href="tel:${esc(S.dog.vet.replace(/[^\d+]/g, ''))}">📞 Tierarzt</a>` : ''}<button class="btn pri" id="d-food">🛒 Futter &amp; Co. einkaufen</button></div>
    <h3 style="margin-top:0">Pflege &amp; Tierarzt</h3>
    ${dogItems().map(it => { const d = dogDue(it), n = d ? Math.round((parse(d) - parse(t)) / 864e5) : null;
      const st = !it.last ? '<span class="st">noch nicht eingetragen</span>' : n < 0 ? `<span class="st bad">seit ${-n} Tag${n === -1 ? '' : 'en'} fällig</span>` : n === 0 ? '<span class="st bad">heute fällig</span>' : n <= 14 ? `<span class="st warn">in ${n} Tag${n === 1 ? '' : 'en'} fällig</span>` : `<span class="st good">nächstes Mal: ${esc(fmtShort(d))}</span>`;
      return `<div class="care" data-id="${esc(it.id)}"><span class="ic">${it.icon}</span><button class="cm"><b>${esc(it.name)}</b><small>${everyTxt(it)}${it.last ? ' · zuletzt ' + esc(fmtDM(it.last)) + it.last.slice(0, 4) : ''}</small>${st}</button><button class="ok">✔ Heute<br>erledigt</button></div>`; }).join('')}
    <div class="btns"><button class="btn" id="d-add">+ Eigenen Punkt hinzufügen</button></div>
    <p class="muted" style="font-size:12px;margin-top:10px">Am Fälligkeitstag kommt um 9 Uhr eine Erinnerung. Im Kalender steht es auch.</p>`;
  bindBack();
  $('#d-edit').onclick = editDogMeta; if($('#d-hint')) $('#d-hint').onclick = editDogMeta;
  $('#d-food').onclick = () => { const n = addToShopping(splitIng(S.dog.food)); toast(n ? `🛒 ${n} Sachen auf die Einkaufsliste gesetzt` : 'Steht schon alles auf der Einkaufsliste'); };
  $('#d-add').onclick = () => editCare(null);
  $$('#sub .care').forEach(r => { const it = dogItems().find(x => x.id === r.dataset.id);
    r.querySelector('.cm').onclick = () => editCare(it);
    r.querySelector('.ok').onclick = () => { it.last = t; saveDog(); renderDog(); toast(`✔ ${it.name} erledigt – nächstes Mal: ${fmtShort(dogDue(it))}`); };
  });
}
function editDogMeta(){
  openSheet(`<h2>🐶 Hunde-Ecke</h2>
    <label class="f">Name eures Hundes</label><input type="text" id="g-name" maxlength="20" value="${esc(S.dog.name)}" placeholder="z. B. Bello">
    <label class="f">Telefon Tierarzt</label><input type="text" id="g-vet" inputmode="tel" maxlength="30" value="${esc(S.dog.vet)}" placeholder="z. B. 02421 123456">
    <label class="f">Was gehört auf die Einkaufsliste? (mit Komma trennen)</label><input type="text" id="g-food" maxlength="200" value="${esc(S.dog.food)}">
    <div class="btns"><button class="btn pri" id="g-save">Speichern</button><button class="btn" id="g-x">Abbrechen</button></div>`);
  $('#g-x').onclick = closeSheet;
  $('#g-save').onclick = () => { S.dog.name = $('#g-name').value.trim(); S.dog.vet = $('#g-vet').value.trim(); S.dog.food = $('#g-food').value.trim(); saveDog(); closeSheet(); renderDog(); };
}
function editCare(it){
  const f = it ? {...it} : {icon:'💊', name:'', n:1, unit:'m', last:''};
  const ICONS = ['💉', '🩺', '🪱', '🕷️', '💊', '✂️', '🛁', '🦷', '⚖️', '🐾', '📋', '⭐'];
  openSheet(`<h2>${it ? 'Bearbeiten' : 'Neuer Punkt'}</h2>
    <label class="f">Was?</label><input type="text" id="c-name" maxlength="30" value="${esc(f.name)}" placeholder="z. B. Krallen schneiden">
    <label class="f">Symbol</label><div class="icons" id="c-icons">${ICONS.map(i => `<button data-i="${i}" class="${i === f.icon ? 'on' : ''}">${i}</button>`).join('')}</div>
    <label class="f">Wie oft?</label>
    <div class="two"><div><input type="number" id="c-n" min="1" max="99" value="${f.n}" style="width:100%;background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:10px 11px;color-scheme:dark"></div>
      <div style="flex:2"><div class="seg" id="c-unit">${Object.entries(UNIT).map(([k, u]) => `<button data-k="${k}" class="${f.unit === k ? 'on' : ''}">${u[1]}</button>`).join('')}</div></div></div>
    <label class="f">Zuletzt gemacht am</label><input type="date" id="c-last" value="${esc(f.last)}">
    <div class="btns"><button class="btn pri" id="c-save">Speichern</button><button class="btn" id="c-x">Abbrechen</button></div>
    ${it ? '<div class="btns" style="margin-top:8px"><button class="btn del" id="c-del">Punkt löschen</button></div>' : ''}`);
  $$('#c-icons button').forEach(b => b.onclick = () => { f.icon = b.dataset.i; $$('#c-icons button').forEach(x => x.classList.toggle('on', x === b)); });
  $$('#c-unit button').forEach(b => b.onclick = () => { f.unit = b.dataset.k; $$('#c-unit button').forEach(x => x.classList.toggle('on', x === b)); });
  $('#c-x').onclick = closeSheet;
  $('#c-save').onclick = () => {
    f.name = $('#c-name').value.trim(); f.n = Math.max(1, parseInt($('#c-n').value, 10) || 1); f.last = $('#c-last').value;
    if(!f.name){ toast('Bitte einen Namen eingeben'); return; }
    if(it) Object.assign(it, f); else S.dog.items.push({...f, id:uid()});
    saveDog(); closeSheet(); renderDog();
  };
  if(it) $('#c-del').onclick = () => { S.dog.items = S.dog.items.filter(x => x.id !== it.id); saveDog(); closeSheet(); renderDog(); };
}


/* ================= Wetter (Open-Meteo, frei & ohne Schlüssel; Daten u. a. vom Deutschen Wetterdienst) ================= */
const WX_HOME = {n:'Nörvenich', lat:50.8086, lon:6.6386};
const WX_CODES = {0:['☀️', 'Klar'], 1:['🌤️', 'Überwiegend klar'], 2:['⛅', 'Teils bewölkt'], 3:['☁️', 'Bedeckt'], 45:['🌫️', 'Nebel'], 48:['🌫️', 'Reifnebel'],
  51:['🌦️', 'Leichter Niesel'], 53:['🌦️', 'Niesel'], 55:['🌧️', 'Starker Niesel'], 56:['🌧️', 'Gefrierender Niesel'], 57:['🌧️', 'Gefrierender Niesel'],
  61:['🌦️', 'Leichter Regen'], 63:['🌧️', 'Regen'], 65:['🌧️', 'Starker Regen'], 66:['🌧️', 'Gefrierender Regen'], 67:['🌧️', 'Gefrierender Regen'],
  71:['🌨️', 'Leichter Schnee'], 73:['🌨️', 'Schnee'], 75:['❄️', 'Starker Schnee'], 77:['🌨️', 'Schneegriesel'],
  80:['🌦️', 'Regenschauer'], 81:['🌧️', 'Kräftige Schauer'], 82:['⛈️', 'Heftige Schauer'], 85:['🌨️', 'Schneeschauer'], 86:['❄️', 'Starke Schneeschauer'],
  95:['⛈️', 'Gewitter'], 96:['⛈️', 'Gewitter mit Hagel'], 99:['⛈️', 'Schweres Gewitter mit Hagel']};
const wxC = (c, day = 1) => { const w = WX_CODES[c] || ['🌡️', '–']; return !day && c <= 2 ? [c === 0 ? '🌙' : '☁️', w[1]] : w; };
const wxPlaces = () => [WX_HOME, ...(S.cfg.wxPlaces || [])];
S.wxIdx = 0; S.wx = {};
const wxKey = p => 'fm_wx_' + p.lat.toFixed(2) + '_' + p.lon.toFixed(2);
async function getJSON(url){
  const H = NATIVE && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.CapacitorHttp;
  if(H){ const r = await H.request({url, method:'GET', responseType:'json'}); if(r.status >= 400) throw new Error('Fehler ' + r.status); return typeof r.data === 'string' ? JSON.parse(r.data) : r.data; }
  const r = await fetch(url, {cache:'no-store'}); if(!r.ok) throw new Error('Fehler ' + r.status); return await r.json();
}
async function loadWx(p, force){
  const k = wxKey(p), old = S.wx[k] || store(k);
  if(old) S.wx[k] = old;
  if(!force && old && Date.now() - old.t < 30 * 60000) return old;
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&timezone=Europe%2FBerlin&forecast_days=8`
    + '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m,relative_humidity_2m,precipitation,is_day'
    + '&hourly=temperature_2m,precipitation_probability,precipitation,weather_code,is_day'
    + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,sunrise,sunset,uv_index_max,wind_gusts_10m_max';
  const d = await getJSON(url);
  if(!d || !d.daily || !d.current) throw new Error('Unerwartete Antwort');
  const v = {t:Date.now(), d}; S.wx[k] = v; store(k, v); return v;
}
const wxHome = () => S.wx[wxKey(WX_HOME)] || store(wxKey(WX_HOME));
function wxDay(ds){ const w = wxHome(); if(!w) return null; const i = w.d.daily.time.indexOf(ds); if(i < 0) return null; const D = w.d.daily;
  return {code:D.weather_code[i], max:Math.round(D.temperature_2m_max[i]), min:Math.round(D.temperature_2m_min[i]), rain:D.precipitation_sum[i] || 0, pp:D.precipitation_probability_max[i] || 0, uv:D.uv_index_max[i] || 0, gust:D.wind_gusts_10m_max[i] || 0, rise:D.sunrise[i], set:D.sunset[i]}; }
// Hinweise passend zur App: Pflanzen, Garten, Hund, Kleidung
function wxTips(){
  const t = todayStr(), a = wxDay(t), b = wxDay(addDays(t, 1)), out = [];
  if(!a) return out;
  const outdoor = S.plants.filter(p => p.place && p.place !== 'in'), dog = (S.dog && S.dog.name) || 'den Hund';
  const frost = [a, b].filter(Boolean).some(x => x.min <= 0);
  if(frost) out.push(['🥶', `Frost bis ${Math.min(a.min, b ? b.min : 99)} °C${a.min > 0 ? ' (morgen)' : ''}`, outdoor.length ? `Pflanzen draußen schützen: ${outdoor.slice(0, 3).map(p => p.name).join(', ')}${outdoor.length > 3 ? ' …' : ''}. Autoscheiben freikratzen einplanen.` : 'Autoscheiben freikratzen einplanen, Kübelpflanzen reinholen.']);
  if(a.rain >= 3) out.push(['🌧️', `Heute ca. ${Math.round(a.rain)} mm Regen`, outdoor.length ? 'Draußen müsst ihr heute nicht gießen.' : 'Regenjacke nicht vergessen.']);
  else if(a.pp >= 60) out.push(['☂️', `Regen wahrscheinlich (${a.pp} %)`, 'Schirm oder Regenjacke mitnehmen.']);
  if(a.max >= 28) out.push(['🥵', `Heiß: bis ${a.max} °C`, `Mit ${dog} lieber früh morgens oder abends raus – Asphalt wird heiß. Viel trinken!`]);
  if(a.uv >= 6) out.push(['🧴', `Hoher UV-Index (${Math.round(a.uv)})`, 'Sonnencreme und Sonnenhut, besonders für die Kinder.']);
  if(a.gust >= 60) out.push(['💨', `Sturmböen bis ${Math.round(a.gust)} km/h`, 'Gartenmöbel und Trampolin sichern.']);
  if(a.code >= 71 && a.code <= 77 || a.code === 85 || a.code === 86) out.push(['⛄', 'Schnee', 'Schlitten raus? Gehweg räumen und streuen.']);
  return out;
}
async function renderWeather(force){
  const places = wxPlaces(); if(S.wxIdx >= places.length) S.wxIdx = 0;
  const p = places[S.wxIdx], k = wxKey(p);
  let err = '';
  if(!S.wx[k]) S.wx[k] = store(k);
  if(!S.wx[k] || force !== false){ drawWeather(p, S.wx[k], ''); try{ await loadWx(p, force === true); }catch(e){ err = navigator.onLine === false ? 'Kein Internet' : 'Wetter konnte nicht geladen werden'; } }
  if(S.view === 'wx') drawWeather(p, S.wx[k], err);
}
function drawWeather(p, w, err){
  const places = wxPlaces();
  const head = `<div class="hero" style="margin-bottom:12px"><div style="flex:1;min-width:0"><h1>Wetter</h1><div class="sub">${esc(p.n)}${w ? ' · Stand ' + new Date(w.t).toTimeString().slice(0, 5) + ' Uhr' : ''}</div></div><button class="iconbtn" id="wx-reload" aria-label="Neu laden">⟳</button></div>
    <div class="plchips" id="wx-places" style="margin-bottom:12px">${places.map((x, i) => `<button class="plchip${i === S.wxIdx ? ' mine' : ''}" data-i="${i}">${i ? '📍' : '🏠'} ${esc(x.n)}</button>`).join('')}<button class="plchip" id="wx-add">+ Ort</button></div>
    ${err ? `<div class="hint" style="margin-bottom:12px">⚠️ <span>${esc(err)}${w ? ' – zeige die letzten Daten.' : '.'}</span></div>` : ''}`;
  if(!w){ $('#wx').innerHTML = head + `<div class="empty" style="padding:20px">${err ? 'Noch keine Wetterdaten.' : 'Wetter wird geladen …'}</div>`; bindWx(); return; }
  const d = w.d, C = d.current, now = new Date(), H = d.hourly, D = d.daily;
  const [ic, txt] = wxC(C.weather_code, C.is_day);
  let start = H.time.findIndex(x => new Date(x) >= new Date(now.getTime() - 3600000)); if(start < 0) start = 0;
  const hours = H.time.slice(start, start + 24).map((x, j) => { const i = start + j; return `<div class="wxh"><small>${j ? x.slice(11, 13) + ' Uhr' : 'Jetzt'}</small><span>${wxC(H.weather_code[i], H.is_day[i])[0]}</span><b>${Math.round(H.temperature_2m[i])}°</b><small class="wxpp">${H.precipitation_probability[i] >= 10 ? '💧' + H.precipitation_probability[i] + '%' : '&nbsp;'}</small></div>`; }).join('');
  const lo = Math.min(...D.temperature_2m_min), hi = Math.max(...D.temperature_2m_max), span = Math.max(1, hi - lo);
  const days = D.time.map((ds, i) => { const mi = D.temperature_2m_min[i], ma = D.temperature_2m_max[i];
    return `<div class="wxd"><b class="wxdn">${i === 0 ? 'Heute' : i === 1 ? 'Morgen' : WD_SHORT[(parse(ds).getDay() + 6) % 7] + ' ' + ds.slice(8) + '.'}</b><span class="wxdi">${wxC(D.weather_code[i])[0]}</span><small class="wxpp">${D.precipitation_probability_max[i] >= 20 ? '💧' + D.precipitation_probability_max[i] + '%' : ''}</small><span class="wxlo">${Math.round(mi)}°</span><span class="wxbar"><i style="left:${(mi - lo) / span * 100}%;right:${100 - (ma - lo) / span * 100}%"></i></span><span class="wxhi">${Math.round(ma)}°</span></div>`; }).join('');
  const tips = S.wxIdx === 0 ? wxTips() : [];
  $('#wx').innerHTML = head + `
    <div class="card wxnow"><div class="wxbig">${ic}</div><div><div class="wxt">${Math.round(C.temperature_2m)}°</div><div>${esc(txt)}</div><small class="muted">Gefühlt ${Math.round(C.apparent_temperature)}° · ${Math.round(D.temperature_2m_min[0])}° / ${Math.round(D.temperature_2m_max[0])}°</small></div></div>
    <div class="wxfacts"><div><small>Wind</small>${Math.round(C.wind_speed_10m)} km/h${C.wind_gusts_10m >= 40 ? '<br><small>Böen ' + Math.round(C.wind_gusts_10m) + '</small>' : ''}</div><div><small>Regen heute</small>${(D.precipitation_sum[0] || 0).toFixed(1).replace('.', ',')} mm</div><div><small>Feuchte</small>${Math.round(C.relative_humidity_2m)} %</div><div><small>Sonne</small>${D.sunrise[0].slice(11)} – ${D.sunset[0].slice(11)}</div></div>
    ${tips.length ? `<h3>Für euch heute</h3>${tips.map(([i, t, s]) => `<div class="wxtip"><span>${i}</span><div><b>${esc(t)}</b><small>${esc(s)}</small></div></div>`).join('')}` : ''}
    <h3>Nächste 24 Stunden</h3><div class="wxhours">${hours}</div>
    <h3>8 Tage</h3><div class="card" style="padding:4px 14px">${days}</div>
    <p class="muted" style="font-size:11px;margin-top:10px">Wetterdaten: Open-Meteo.com (u. a. Deutscher Wetterdienst), CC BY 4.0</p>`;
  bindWx();
}
const WD_SHORT = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
function bindWx(){
  if($('#wx-reload')) $('#wx-reload').onclick = () => { haptic(); renderWeather(true); };
  $$('#wx-places [data-i]').forEach(b => { b.onclick = () => { S.wxIdx = +b.dataset.i; haptic(); renderWeather(); };
    if(+b.dataset.i > 0){ let tm; b.oncontextmenu = e => { e.preventDefault(); delWxPlace(+b.dataset.i); }; b.ontouchstart = () => { tm = setTimeout(() => delWxPlace(+b.dataset.i), 650); }; b.ontouchend = b.ontouchmove = () => clearTimeout(tm); } });
  if($('#wx-add')) $('#wx-add').onclick = addWxPlace;
}
function delWxPlace(i){
  const p = wxPlaces()[i]; if(!p) return;
  openSheet(`<h2>📍 ${esc(p.n)}</h2><div class="btns"><button class="btn del" id="wp-del">Ort entfernen</button><button class="btn" id="wp-x">Abbrechen</button></div>`);
  $('#wp-x').onclick = closeSheet;
  $('#wp-del').onclick = () => { S.cfg.wxPlaces = (S.cfg.wxPlaces || []).filter((_, j) => j !== i - 1); S.wxIdx = 0; saveCfg(); closeSheet(); renderWeather(false); };
}
function addWxPlace(){
  openSheet(`<h2>Ort hinzufügen</h2><p class="muted" style="font-size:13px;margin:0 0 8px">Zum Beispiel euer Urlaubsort oder die Großeltern. Zum Entfernen den Ort lange drücken.</p>
    <div class="two"><input type="search" id="wp-q" placeholder="Ort suchen …" style="flex:3"><button class="btn pri" id="wp-go" style="flex:1;min-width:0">Suchen</button></div><div id="wp-res" style="margin-top:10px"></div>`);
  const go = async () => { const q = $('#wp-q').value.trim(); if(q.length < 2) return; $('#wp-res').innerHTML = '<p class="muted">Suche …</p>';
    try{ const r = await getJSON(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=de&format=json`);
      const l = (r && r.results) || [];
      $('#wp-res').innerHTML = l.length ? l.map((x, i) => `<button class="set-row" data-i="${i}" style="width:100%;text-align:left;background:none;border:0;border-bottom:1px solid var(--line);color:inherit;padding:10px 0"><span><b>${esc(x.name)}</b><br><small class="muted">${esc([x.admin1, x.country].filter(Boolean).join(', '))}</small></span></button>`).join('') : '<p class="muted">Nichts gefunden.</p>';
      $$('#wp-res [data-i]').forEach(b => b.onclick = () => { const x = l[+b.dataset.i]; S.cfg.wxPlaces = [...(S.cfg.wxPlaces || []), {n:x.name, lat:+x.latitude.toFixed(4), lon:+x.longitude.toFixed(4)}].slice(-6); saveCfg(); S.wxIdx = S.cfg.wxPlaces.length; closeSheet(); renderWeather(); });
    }catch(e){ $('#wp-res').innerHTML = '<p class="muted">Suche klappt gerade nicht – Internet?</p>'; } };
  $('#wp-go').onclick = go; $('#wp-q').onkeydown = e => { if(e.key === 'Enter') go(); };
  setTimeout(() => $('#wp-q').focus(), 250);
}

/* ================= Garten & Pflanzen (wie Plantura: eigene Pflanzen, Gieß-/Dünge-Erinnerung, Gartenkalender, Lexikon) ================= */
// Lexikon: k, Name, Symbol, Gruppe, Licht, gießen alle x Tage (Sommer), düngen alle x Tage (0 = nicht nötig), Aussaat-, Pflanz-, Ernte/Blüte-Monate, Tipp
const PL_GROUPS = {gemuese:'Gemüse', kraeuter:'Kräuter', obst:'Obst', blumen:'Blumen & Garten', zimmer:'Zimmerpflanzen'};
const PLANTS = [
  ['tomate', 'Tomate', '🍅', 'gemuese', 'sonnig, regengeschützt', 2, 14, [2, 3, 4], [5], [7, 8, 9, 10], 'Ab Februar/März drinnen vorziehen, nach den Eisheiligen raus. Nur von unten gießen, Geiztriebe ausbrechen.'],
  ['gurke', 'Gurke', '🥒', 'gemuese', 'sonnig, warm', 2, 14, [4, 5], [5, 6], [7, 8, 9], 'Braucht viel Wasser – am besten lauwarm. Eine Rankhilfe spart Platz.'],
  ['zucchini', 'Zucchini', '🥒', 'gemuese', 'sonnig', 2, 14, [4, 5], [5, 6], [6, 7, 8, 9, 10], 'Früchte bei 15–20 cm ernten, dann kommen laufend neue. Viel Platz einplanen.'],
  ['paprika', 'Paprika & Chili', '🌶️', 'gemuese', 'sonnig, sehr warm', 2, 14, [2, 3], [5, 6], [7, 8, 9, 10], 'Früh vorziehen, braucht viel Wärme – sonnige Südwand oder Gewächshaus.'],
  ['salat', 'Pflücksalat', '🥬', 'gemuese', 'sonnig bis halbschattig', 2, 0, [3, 4, 5, 6, 7, 8], [4, 5, 6, 7, 8, 9], [5, 6, 7, 8, 9, 10], 'Lichtkeimer: Samen nur andrücken. Alle 2–3 Wochen nachsäen für Nachschub.'],
  ['radieschen', 'Radieschen', '🌱', 'gemuese', 'sonnig', 2, 0, [3, 4, 5, 6, 7, 8, 9], [], [4, 5, 6, 7, 8, 9, 10], 'Nach 4–6 Wochen erntereif. Gleichmäßig feucht halten, sonst werden sie scharf und holzig.'],
  ['moehre', 'Möhre', '🥕', 'gemuese', 'sonnig', 3, 0, [3, 4, 5, 6], [], [6, 7, 8, 9, 10], 'Direkt ins Beet säen und später ausdünnen. Zwiebeln daneben halten die Möhrenfliege fern.'],
  ['kartoffel', 'Kartoffel', '🥔', 'gemuese', 'sonnig', 4, 0, [], [4, 5], [6, 7, 8, 9], 'Anhäufeln, sobald das Kraut etwa 20 cm hoch ist. Ernten, wenn das Kraut welkt.'],
  ['bohne', 'Bohne', '🫘', 'gemuese', 'sonnig, warm', 3, 0, [5, 6, 7], [], [7, 8, 9], 'Erst nach den Eisheiligen säen. Buschbohnen brauchen keine Stange, Stangenbohnen schon.'],
  ['erbse', 'Erbse', '🫛', 'gemuese', 'sonnig', 3, 0, [3, 4, 5], [], [6, 7], 'Verträgt eine frühe Aussaat ab März. Rankhilfe geben.'],
  ['kohlrabi', 'Kohlrabi', '🥬', 'gemuese', 'sonnig bis halbschattig', 2, 21, [2, 3, 4, 5, 6], [4, 5, 6, 7], [5, 6, 7, 8, 9, 10], 'Gleichmäßig gießen, sonst platzen die Knollen. Jung ernten, dann bleibt er zart.'],
  ['spinat', 'Spinat', '🥬', 'gemuese', 'halbschattig', 3, 0, [3, 4, 8, 9], [], [4, 5, 6, 9, 10, 11], 'Am besten im Frühjahr und Herbst – im Hochsommer schießt er schnell.'],
  ['kuerbis', 'Kürbis', '🎃', 'gemuese', 'sonnig', 3, 14, [4, 5], [5, 6], [9, 10], 'Braucht viel Platz und Nährstoffe – gern direkt neben dem Kompost.'],
  ['zwiebel', 'Zwiebel', '🧅', 'gemuese', 'sonnig', 5, 0, [], [3, 4], [7, 8, 9], 'Steckzwiebeln flach setzen, die Spitze schaut heraus. Ernten, wenn das Laub umknickt.'],
  ['knoblauch', 'Knoblauch', '🧄', 'gemuese', 'sonnig', 7, 0, [], [3, 10, 11], [6, 7, 8], 'Im Herbst gesteckt gibt es im Sommer die dicksten Knollen.'],
  ['basilikum', 'Basilikum', '🌿', 'kraeuter', 'sonnig, warm', 2, 14, [3, 4, 5], [5, 6], [6, 7, 8, 9], 'Morgens gießen, nicht über die Blätter. Triebspitzen ernten statt einzelner Blätter.'],
  ['petersilie', 'Petersilie', '🌿', 'kraeuter', 'halbschattig', 3, 28, [3, 4, 5, 6, 7, 8], [], [5, 6, 7, 8, 9, 10], 'Keimt langsam (bis zu 4 Wochen). Nicht jedes Jahr an dieselbe Stelle säen.'],
  ['schnittlauch', 'Schnittlauch', '🌿', 'kraeuter', 'sonnig bis halbschattig', 3, 28, [3, 4], [4, 5], [3, 4, 5, 6, 7, 8, 9, 10], 'Regelmäßig schneiden, dann treibt er immer neu aus. Die Blüten sind essbar.'],
  ['minze', 'Minze', '🌿', 'kraeuter', 'halbschattig', 3, 28, [], [4, 5, 9], [5, 6, 7, 8, 9], 'Wuchert stark – am besten im Topf oder mit Wurzelsperre pflanzen.'],
  ['rosmarin', 'Rosmarin', '🌿', 'kraeuter', 'sonnig, trocken', 7, 42, [], [5], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 'Mag es eher trocken. Im Kübel hell und frostfrei überwintern, im Beet vor Kahlfrost schützen.'],
  ['thymian', 'Thymian', '🌿', 'kraeuter', 'sonnig, mager', 7, 0, [], [4, 5], [5, 6, 7, 8, 9, 10], 'Sonniger, eher magerer und trockener Standort. Kaum düngen.'],
  ['lavendel', 'Lavendel', '💜', 'kraeuter', 'sonnig, trocken', 7, 0, [], [4, 5], [6, 7, 8], 'Nach der Blüte um ein Drittel zurückschneiden – nie bis ins alte Holz.'],
  ['erdbeere', 'Erdbeere', '🍓', 'obst', 'sonnig', 2, 30, [], [3, 4, 7, 8], [5, 6, 7], 'Stroh unter die Früchte gegen Fäulnis. Ableger im Sommer abnehmen und neu pflanzen.'],
  ['himbeere', 'Himbeere', '🍓', 'obst', 'sonnig bis halbschattig', 4, 0, [], [3, 10, 11], [6, 7, 8, 9], 'Abgetragene Ruten nach der Ernte bodennah abschneiden.'],
  ['heidelbeere', 'Heidelbeere', '🫐', 'obst', 'sonnig bis halbschattig', 3, 30, [], [3, 4, 10], [7, 8], 'Braucht saure Erde (Moorbeet- oder Rhododendronerde) und am liebsten Regenwasser.'],
  ['johannisbeere', 'Johannisbeere', '🍇', 'obst', 'sonnig bis halbschattig', 5, 0, [], [3, 10, 11], [6, 7], 'Nach der Ernte alte Triebe auslichten.'],
  ['apfel', 'Apfelbaum', '🍎', 'obst', 'sonnig', 7, 0, [], [3, 10, 11], [8, 9, 10], 'Schnitt im Spätwinter. Junge Bäume in Trockenphasen kräftig wässern.'],
  ['rose', 'Rose', '🌹', 'blumen', 'sonnig, luftig', 4, 21, [], [3, 4, 10, 11], [6, 7, 8, 9], 'Rückschnitt, wenn die Forsythien blühen. Ab August nicht mehr düngen.'],
  ['hortensie', 'Hortensie', '💠', 'blumen', 'halbschattig', 2, 14, [], [3, 4, 9, 10], [6, 7, 8, 9], 'Viel Wasser, am liebsten Regenwasser. Bauernhortensien kaum schneiden – sie blühen am alten Holz.'],
  ['sonnenblume', 'Sonnenblume', '🌻', 'blumen', 'sonnig', 3, 14, [4, 5], [], [7, 8, 9], 'Direkt ins Beet säen. Große Sorten brauchen einen Stab.'],
  ['geranie', 'Geranie', '🌺', 'blumen', 'sonnig', 2, 7, [], [5], [5, 6, 7, 8, 9, 10], 'Verblühtes ausbrechen. Vor dem ersten Frost reinholen und hell, kühl überwintern.'],
  ['petunie', 'Petunie', '🌸', 'blumen', 'sonnig', 1, 7, [], [5], [5, 6, 7, 8, 9, 10], 'An heißen Tagen täglich gießen und wöchentlich düngen.'],
  ['tulpe', 'Tulpe & Narzisse', '🌷', 'blumen', 'sonnig', 0, 0, [], [9, 10, 11], [3, 4, 5], 'Zwiebeln im Herbst etwa doppelt so tief setzen, wie sie hoch sind. Laub nach der Blüte einziehen lassen.'],
  ['rasen', 'Rasen', '🟩', 'blumen', 'sonnig', 4, 60, [4, 5, 8, 9], [], [], 'Lieber selten und dafür durchdringend wässern. Im Frühjahr vertikutieren.'],
  ['buchs', 'Buchsbaum', '🌳', 'blumen', 'sonnig bis schattig', 7, 42, [], [3, 4, 9, 10], [], 'Von Mai bis September auf Buchsbaumzünsler (Raupen, Gespinste) kontrollieren.'],
  ['monstera', 'Monstera', '🪴', 'zimmer', 'hell, keine pralle Sonne', 7, 14, [], [], [], 'Gießen, wenn die oberen 2–3 cm Erde trocken sind. Blätter ab und zu abwischen.'],
  ['efeutute', 'Efeutute', '🪴', 'zimmer', 'hell bis halbschattig', 7, 14, [], [], [], 'Sehr pflegeleicht und verzeiht auch mal Trockenheit.'],
  ['ficus', 'Ficus (Birkenfeige)', '🌳', 'zimmer', 'hell', 7, 14, [], [], [], 'Mag keinen Standortwechsel – sonst wirft er Blätter ab.'],
  ['orchidee', 'Orchidee', '🌸', 'zimmer', 'hell, keine pralle Sonne', 7, 14, [], [], [], 'Einmal pro Woche etwa 10 Minuten tauchen und gut abtropfen lassen. Keine Staunässe.'],
  ['aloe', 'Aloe vera', '🌵', 'zimmer', 'sonnig', 14, 30, [], [], [], 'Sukkulente: selten gießen, im Winter fast trocken halten.'],
  ['kaktus', 'Kaktus', '🌵', 'zimmer', 'sonnig', 14, 30, [], [], [], 'Im Winter kühl und trocken halten – das fördert die Blüte.'],
  ['bogenhanf', 'Bogenhanf', '🪴', 'zimmer', 'hell bis schattig', 14, 30, [], [], [], 'Kommt mit wenig Licht und wenig Wasser aus.'],
  ['gruenlilie', 'Grünlilie', '🌱', 'zimmer', 'hell bis halbschattig', 5, 14, [], [], [], 'Ableger einfach in einem Glas Wasser bewurzeln lassen.'],
  ['zamioculcas', 'Glücksfeder', '🪴', 'zimmer', 'hell bis halbschattig', 14, 30, [], [], [], 'Verzeiht fast alles – nur keine Staunässe.'],
  ['einblatt', 'Einblatt', '🪴', 'zimmer', 'halbschattig', 5, 14, [], [], [], 'Lässt die Blätter hängen, wenn sie Durst hat, und erholt sich nach dem Gießen schnell.'],
  ['weihnachtsstern', 'Weihnachtsstern', '🌺', 'zimmer', 'hell, warm', 5, 14, [], [], [11, 12, 1], 'Zugluft und kalte Füße vermeiden, nur mäßig gießen.'],
].map(([k, n, i, g, l, w, f, s, p, h, tip]) => ({k, n, i, g, l, w, f, s, p, h, tip}));
const plInfo = k => PLANTS.find(p => p.k === k) || null;
const GARTEN_MONAT = [
  ['Vögel füttern', 'Obstbäume auf Schädlinge und Frostschäden prüfen', 'Saatgut fürs Frühjahr planen', 'Zimmerpflanzen sparsam gießen'],
  ['Paprika und Chili drinnen vorziehen', 'Obstbäume an frostfreien Tagen schneiden', 'Beete vorbereiten, sobald der Boden offen ist'],
  ['Tomaten vorziehen', 'Rosen schneiden, wenn die Forsythien blühen', 'Kompost auf den Beeten verteilen', 'Rasen ab Ende März vertikutieren'],
  ['Frühkartoffeln legen', 'Möhren, Radieschen und Salat direkt säen', 'Zimmerpflanzen umtopfen und wieder düngen'],
  ['Nach den Eisheiligen (Mitte Mai) Tomaten, Gurken und Zucchini auspflanzen', 'Balkonblumen pflanzen', 'Abends nach Schnecken schauen'],
  ['Morgens gießen statt mittags', 'Tomaten ausgeizen', 'Erdbeeren ernten', 'Rasen regelmäßig mähen'],
  ['Bewässerung für den Urlaub planen', 'Lavendel nach der Blüte schneiden', 'Wintergemüse säen'],
  ['Erdbeer-Ableger pflanzen', 'Hecken schneiden', 'Feldsalat und Spinat säen'],
  ['Blumenzwiebeln kaufen', 'Rasen nachsäen', 'Ernte einlagern'],
  ['Tulpen und Narzissen setzen', 'Laubhaufen für Igel liegen lassen', 'Kübelpflanzen vor dem Frost reinholen', 'Düngen einstellen'],
  ['Frostempfindliches schützen', 'Wasserleitungen draußen entleeren', 'Gartengeräte reinigen'],
  ['Zimmerpflanzen weniger gießen, aber auf trockene Heizungsluft achten', 'Weihnachtsstern zugluftfrei stellen', 'Gartenpläne fürs Frühjahr machen'],
];
const MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const PLACES = {in:'🏠 Drinnen', balkon:'🪟 Balkon/Terrasse', beet:'🌱 Beet', garten:'🌳 Garten'};
S.plants = store('fm_plants') || [];
S.plantsDel = store('fm_plantsdel') || {};
S.gTab = 'mine'; S.gMonth = new Date().getMonth();
const savePlants = () => { store('fm_plants', S.plants); store('fm_plantsdel', S.plantsDel); scheduleReminders(); autoBackup(); };
const isOutdoor = p => p.place && p.place !== 'in';
// Winter: draußen keine Gieß-Erinnerung (Nov–März), drinnen seltener; gedüngt wird nur von März bis September
function plWaterDays(p, ds){ const m = parse(ds).getMonth(); if(!p.water) return 0; if([10, 11, 0, 1, 2].includes(m)) return isOutdoor(p) ? 0 : Math.round(p.water * 1.5); return p.water; }
const plFeedOn = (p, ds) => p.feed && parse(ds).getMonth() >= 2 && parse(ds).getMonth() <= 8;
function plNext(p, kind, ds = todayStr()){
  const n = kind === 'w' ? plWaterDays(p, ds) : plFeedOn(p, ds) ? p.feed : 0; if(!n) return null;
  const last = kind === 'w' ? p.lastW : p.lastF; if(!last) return ds; return addDays(last, n);
}
const plDue = (p, kind, ds = todayStr()) => { const n = plNext(p, kind, ds); return n && n <= ds; };
const plDueList = (ds = todayStr()) => S.plants.filter(p => plDue(p, 'w', ds) || plDue(p, 'f', ds));
function plStatus(p, kind){
  const t = todayStr(), n = plNext(p, kind), last = kind === 'w' ? p.lastW : p.lastF, verb = kind === 'w' ? 'gießen' : 'düngen';
  if(!n) return kind === 'w' ? (p.water ? '<span class="st">💧 Winterpause</span>' : '') : '';
  const d = Math.round((parse(n) - parse(t)) / 864e5);
  if(!last) return `<span class="st warn">${kind === 'w' ? '💧' : '🧪'} noch nie ${verb}</span>`;
  if(d < 0) return `<span class="st bad">${kind === 'w' ? '💧' : '🧪'} seit ${-d} Tag${d === -1 ? '' : 'en'} ${verb}</span>`;
  if(d === 0) return `<span class="st bad">${kind === 'w' ? '💧' : '🧪'} heute ${verb}</span>`;
  return `<span class="st good">${kind === 'w' ? '💧' : '🧪'} ${d === 1 ? 'morgen' : 'in ' + d + ' Tagen'}</span>`;
}
function plDone(p, kind){ if(kind === 'w') p.lastW = todayStr(); else p.lastF = todayStr(); p.changed = Date.now(); }
function renderGarden(){
  const t = todayStr(), due = plDueList();
  const tab = (k, n) => `<button data-t="${k}" class="${S.gTab === k ? 'on' : ''}">${n}</button>`;
  let body = '';
  if(S.gTab === 'mine'){
    const wd = wxDay(t), rainy = wd && wd.rain >= 3 && S.plants.some(p => p.place && p.place !== 'in');
    body = (rainy ? `<div class="hint" style="margin:0 0 12px">🌧️ <span>Heute ca. ${Math.round(wd.rain)} mm Regen – draußen müsst ihr nicht gießen.</span></div>` : '') + (due.length ? `<div class="btns" style="margin:0 0 12px"><button class="btn pri" id="pl-all">💧 Alles Fällige erledigt (${due.length})</button></div>` : '') +
      (S.plants.length ? S.plants.slice().sort((a, b) => (plDue(b, 'w') || plDue(b, 'f')) - (plDue(a, 'w') || plDue(a, 'f')) || a.name.localeCompare(b.name)).map(p => `<div class="care" data-id="${esc(p.id)}"><span class="ic">${esc(p.icon || '🪴')}</span><button class="cm"><b>${esc(p.name)}</b><small>${esc(PLACES[p.place] || '')}${p.water ? ' · gießen alle ' + p.water + ' Tage' : ''}</small>${plStatus(p, 'w')} ${plStatus(p, 'f')}</button>${plDue(p, 'w') ? '<button class="ok" data-k="w">💧 Ge-<br>gossen</button>' : plDue(p, 'f') ? '<button class="ok" data-k="f">🧪 Ge-<br>düngt</button>' : '<button class="ok" data-k="w" style="opacity:.55">💧 Jetzt<br>gegossen</button>'}</div>`).join('')
        : `<div class="empty" style="padding:16px">Noch keine Pflanzen. Füge eure Pflanzen hinzu – dann erinnert euch die App ans Gießen und Düngen.</div>`) +
      `<div class="btns" style="margin-top:12px"><button class="btn pri" id="pl-add">+ Pflanze hinzufügen</button></div>
      <div class="sw" style="margin-top:12px"><span>Gieß-Erinnerung auf diesem Handy<br><small class="muted">jeden Tag um 9 Uhr, wenn etwas fällig ist</small></span><button class="tog${S.cfg.gardenRemind !== false ? ' on' : ''}" id="pl-rem"></button></div>
      <p class="muted" style="font-size:12px;margin-top:8px">🌱 Eure Pflanzen gelten für euch beide – wer gießt, hakt ab, und beim anderen ist es auch erledigt. Draußen pausiert die Gieß-Erinnerung von November bis März, gedüngt wird nur von März bis September.</p>`;
  } else if(S.gTab === 'cal'){
    const m = S.gMonth, mine = new Set(S.plants.map(p => p.kind).filter(Boolean));
    const sec = (title, key) => { const l = PLANTS.filter(p => p[key].includes(m + 1)).sort((a, b) => mine.has(b.k) - mine.has(a.k) || a.n.localeCompare(b.n));
      return l.length ? `<h3>${title}</h3><div class="plchips">${l.map(p => `<button class="plchip${mine.has(p.k) ? ' mine' : ''}" data-k="${p.k}">${p.i} ${esc(p.n)}${mine.has(p.k) ? ' ⭐' : ''}</button>`).join('')}</div>` : ''; };
    body = `<div class="monthnav"><button class="iconbtn" id="gm-prev" aria-label="Vorheriger Monat">‹</button><b>${MON[m]}</b><button class="iconbtn" id="gm-next" aria-label="Nächster Monat">›</button></div>
      <div class="card" style="padding:12px 14px;margin-bottom:6px"><b>Im Garten zu tun</b><ul class="gtodo">${GARTEN_MONAT[m].map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      ${sec('🌱 Aussäen / vorziehen', 's')}${sec('🪴 Auspflanzen / setzen', 'p')}${sec('🧺 Ernten / Blüte', 'h')}
      <p class="muted" style="font-size:12px;margin-top:10px">⭐ = habt ihr schon. Die Monate sind Richtwerte für Deutschland – je nach Wetter ein paar Wochen früher oder später.</p>`;
  } else {
    const q = (S.gq || '').toLowerCase();
    body = `<input type="search" id="gl-q" placeholder="Pflanze suchen …" value="${esc(S.gq || '')}" style="margin-bottom:6px">` +
      Object.entries(PL_GROUPS).map(([g, gn]) => { const l = PLANTS.filter(p => p.g === g && (!q || p.n.toLowerCase().includes(q))); return l.length ? `<h3>${gn}</h3><div class="plchips">${l.map(p => `<button class="plchip" data-k="${p.k}">${p.i} ${esc(p.n)}</button>`).join('')}</div>` : ''; }).join('');
  }
  $('#sub').innerHTML = subHead('🌱 Garten & Pflanzen') + `<div class="seg" id="g-tabs" style="margin-bottom:14px">${tab('mine', 'Pflanzen')}${tab('cal', 'Kalender')}${tab('lex', 'Lexikon')}</div>` + body;
  bindBack();
  $$('#g-tabs button').forEach(b => b.onclick = () => { S.gTab = b.dataset.t; haptic(); renderGarden(); });
  $$('#sub .plchip').forEach(b => b.onclick = () => plantInfo(b.dataset.k));
  if(S.gTab === 'mine'){
    $('#pl-add').onclick = pickPlant;
    $('#pl-rem').onclick = () => { S.cfg.gardenRemind = S.cfg.gardenRemind === false; $('#pl-rem').classList.toggle('on', S.cfg.gardenRemind); saveCfg(); scheduleReminders(); };
    if($('#pl-all')) $('#pl-all').onclick = () => { plDueList().forEach(p => { if(plDue(p, 'w')) plDone(p, 'w'); if(plDue(p, 'f')) plDone(p, 'f'); }); savePlants(); haptic('medium'); renderGarden(); renderBadges(); toast('🌱 Alles erledigt'); };
    $$('#sub .care').forEach(r => { const p = S.plants.find(x => x.id === r.dataset.id);
      r.querySelector('.cm').onclick = () => editPlant(p);
      r.querySelector('.ok').onclick = () => { const k = r.querySelector('.ok').dataset.k; plDone(p, k); savePlants(); haptic(); renderGarden(); renderBadges(); toast(k === 'w' ? `💧 ${p.name} gegossen` : `🧪 ${p.name} gedüngt`); };
    });
  } else if(S.gTab === 'cal'){
    $('#gm-prev').onclick = () => { S.gMonth = (S.gMonth + 11) % 12; renderGarden(); };
    $('#gm-next').onclick = () => { S.gMonth = (S.gMonth + 1) % 12; renderGarden(); };
  } else {
    $('#gl-q').oninput = e => { S.gq = e.target.value; const pos = e.target.selectionStart; renderGarden(); const i = $('#gl-q'); i.focus(); try{ i.setSelectionRange(pos, pos); }catch(_){} };
  }
}
const monthsTxt = a => !a.length ? '–' : a.map(m => MON[m - 1].slice(0, 3)).join(', ');
function plantInfo(k){
  const p = plInfo(k); if(!p) return;
  const have = S.plants.filter(x => x.kind === k).length;
  openSheet(`<h2>${p.i} ${esc(p.n)}</h2><p class="muted" style="margin:0 0 10px">${esc(PL_GROUPS[p.g])}</p>
    <div class="plfacts"><div><small>Licht</small>${esc(p.l)}</div><div><small>Gießen</small>${p.w ? 'etwa alle ' + p.w + ' Tag' + (p.w === 1 ? '' : 'e') : 'kaum nötig'}</div><div><small>Düngen</small>${p.f ? 'etwa alle ' + Math.round(p.f / 7) + ' Woche' + (Math.round(p.f / 7) === 1 ? '' : 'n') : 'kaum nötig'}</div>
    ${p.g !== 'zimmer' ? `<div><small>Aussaat</small>${monthsTxt(p.s)}</div><div><small>Pflanzen</small>${monthsTxt(p.p)}</div><div><small>${['blumen'].includes(p.g) ? 'Blüte' : 'Ernte'}</small>${monthsTxt(p.h)}</div>` : ''}</div>
    <p style="margin:12px 0">💡 ${esc(p.tip)}</p>
    <div class="btns"><button class="btn pri" id="pi-add">+ Zu unseren Pflanzen${have ? ` (${have} da)` : ''}</button><button class="btn" id="pi-x">Schließen</button></div>`);
  $('#pi-x').onclick = closeSheet;
  $('#pi-add').onclick = () => editPlant(null, k);
}
function pickPlant(){
  openSheet(`<h2>Pflanze hinzufügen</h2><input type="search" id="pp-q" placeholder="z. B. Tomate, Monstera, Basilikum …">
    <div id="pp-list" class="plchips" style="margin-top:10px;max-height:46vh;overflow:auto"></div>
    <div class="btns"><button class="btn" id="pp-own">Eigene Pflanze (nicht in der Liste)</button></div>`);
  const draw = () => { const q = $('#pp-q').value.trim().toLowerCase();
    $('#pp-list').innerHTML = PLANTS.filter(p => !q || p.n.toLowerCase().includes(q)).map(p => `<button class="plchip" data-k="${p.k}">${p.i} ${esc(p.n)}</button>`).join('') || '<p class="muted">Nichts gefunden – nimm „Eigene Pflanze“.</p>';
    $$('#pp-list .plchip').forEach(b => b.onclick = () => editPlant(null, b.dataset.k)); };
  $('#pp-q').oninput = draw; draw();
  $('#pp-own').onclick = () => editPlant(null, '', $('#pp-q').value.trim());
}
function editPlant(p, kind = '', name = ''){
  const info = plInfo(p ? p.kind : kind);
  const f = p ? {...p} : {kind:kind || '', name:info ? info.n : name, icon:info ? info.i : '🪴', place:info ? (info.g === 'zimmer' ? 'in' : info.g === 'gemuese' || info.g === 'kraeuter' ? 'beet' : 'garten') : 'in', water:info ? info.w : 7, feed:info ? info.f : 0, lastW:'', lastF:'', note:''};
  const ICONS = ['🪴', '🌱', '🌿', '🌵', '🌸', '🌺', '🌻', '🌹', '🌷', '💠', '🍅', '🥒', '🌶️', '🥕', '🥬', '🍓', '🫐', '🍎', '🌳', '💜'];
  openSheet(`<h2>${p ? 'Pflanze bearbeiten' : 'Neue Pflanze'}</h2>
    <label class="f">Name</label><input type="text" id="p-name" maxlength="30" value="${esc(f.name)}" placeholder="z. B. Monstera im Wohnzimmer">
    <label class="f">Symbol</label><div class="icons" id="p-icons">${ICONS.map(i => `<button data-i="${i}" class="${i === f.icon ? 'on' : ''}">${i}</button>`).join('')}</div>
    <label class="f">Wo steht sie?</label><div class="seg" id="p-place" style="flex-wrap:wrap">${Object.entries(PLACES).map(([k, n]) => `<button data-k="${k}" class="${f.place === k ? 'on' : ''}" style="flex:1 0 45%">${n}</button>`).join('')}</div>
    <div class="two"><div><label class="f">Gießen alle … Tage</label><input type="number" id="p-w" min="0" max="60" value="${f.water || 0}"></div><div><label class="f">Düngen alle … Wochen</label><input type="number" id="p-f" min="0" max="26" value="${f.feed ? Math.round(f.feed / 7) : 0}"></div></div>
    <p class="muted" style="font-size:12px;margin:4px 2px 0">0 = keine Erinnerung.${info ? ' Voreingestellt nach dem Lexikon – passt es bei euch anders, einfach ändern.' : ''}</p>
    <div class="two"><div><label class="f">Zuletzt gegossen</label><input type="date" id="p-lw" value="${esc(f.lastW || '')}"></div><div><label class="f">Zuletzt gedüngt</label><input type="date" id="p-lf" value="${esc(f.lastF || '')}"></div></div>
    <label class="f">Notiz (optional)</label><input type="text" id="p-note" maxlength="80" value="${esc(f.note || '')}" placeholder="z. B. von Oma, braucht Regenwasser">
    ${info ? `<p class="muted" style="font-size:13px;margin:10px 2px 0">💡 ${esc(info.tip)}</p>` : ''}
    <div class="btns"><button class="btn pri" id="p-save">Speichern</button><button class="btn" id="p-x">Abbrechen</button></div>
    ${p ? '<div class="btns" style="margin-top:8px"><button class="btn del" id="p-del">Pflanze entfernen</button></div>' : ''}`);
  $$('#p-icons button').forEach(b => b.onclick = () => { f.icon = b.dataset.i; $$('#p-icons button').forEach(x => x.classList.toggle('on', x === b)); });
  $$('#p-place button').forEach(b => b.onclick = () => { f.place = b.dataset.k; $$('#p-place button').forEach(x => x.classList.toggle('on', x === b)); });
  $('#p-x').onclick = () => { closeSheet(); };
  $('#p-save').onclick = () => {
    f.name = $('#p-name').value.trim(); f.water = Math.max(0, parseInt($('#p-w').value, 10) || 0); f.feed = Math.max(0, parseInt($('#p-f').value, 10) || 0) * 7;
    f.lastW = $('#p-lw').value; f.lastF = $('#p-lf').value; f.note = $('#p-note').value.trim();
    if(!f.name){ toast('Bitte einen Namen eingeben'); return; }
    if(p) Object.assign(p, f, {changed:Date.now()}); else S.plants.push({...f, id:uid(), created:Date.now(), changed:Date.now()});
    savePlants(); closeSheet(); S.gTab = 'mine'; if(S.view === 'sub' && S.sub === 'garden') renderGarden(); renderBadges(); toast(p ? 'Gespeichert' : `${f.icon} ${f.name} hinzugefügt`);
  };
  if(p) $('#p-del').onclick = () => { const b = $('#p-del'); if(!b.dataset.sure){ b.dataset.sure = '1'; b.textContent = 'Wirklich entfernen?'; return; }
    markDel(S.plantsDel, p.id); S.plants = S.plants.filter(x => x.id !== p.id); savePlants(); closeSheet(); renderGarden(); renderBadges(); };
}

/* ================= Medikamente (nur auf diesem Handy – nur wer sie anlegt, wird erinnert) ================= */
S.meds = store('fm_meds') || [];
S.medlog = store('fm_medlog') || {};
setInterval(() => { if(document.hidden) return; renderBadges(); if(S.view === 'cal') renderHints(); else if(S.view === 'sub' && S.sub === 'meds' && !$('#sheet').classList.contains('on')) renderMeds(); }, 60000);
const saveMeds = () => { store('fm_meds', S.meds); store('fm_medlog', S.medlog); scheduleReminders(); backupSoon(); };
const MED_REP = [[0, 'Nie'], [5, '5 Min'], [10, '10 Min'], [15, '15 Min'], [30, '30 Min'], [60, '1 Std']];
const medRepeats = m => m.rep ? Math.min(12, Math.floor(180 / m.rep)) : 0; // höchstens 3 Stunden lang nachhaken
const medKey = (m, ds, tm) => `${m.id}|${ds}|${tm}`;
const medOnDay = (m, ds) => (!m.start || ds >= m.start) && (!m.until || ds <= m.until) && (!(m.days || []).length || m.days.includes((parse(ds).getDay() + 6) % 7));
function medDosesOn(ds){
  const out = [];
  S.meds.forEach(m => { if(m.paused || !medOnDay(m, ds)) return; (m.times || []).forEach(tm => { const k = medKey(m, ds, tm); out.push({m, tm, ds, k, st:S.medlog[k]}); }); });
  return out.sort((a, b) => a.tm.localeCompare(b.tm));
}
const nowHM = () => { const d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); };
const medDue = () => medDosesOn(todayStr()).filter(x => !x.st && x.tm <= nowHM());
const medNotifIds = (m, k) => Array.from({length:medRepeats(m) + 1}, (_, i) => ({id:hashId('med|' + k + '|' + i)}));
async function medSetState(k, st){
  const [id] = k.split('|'), m = S.meds.find(x => x.id === id);
  if(st) S.medlog[k] = st; else delete S.medlog[k];
  const cut = addDays(todayStr(), -40); Object.keys(S.medlog).forEach(x => { if(x.split('|')[1] < cut) delete S.medlog[x]; });
  saveMeds(); renderBadges(); if(S.view === 'cal') renderHints(); if(S.view === 'sub' && S.sub === 'meds') renderMeds();
  const LN = NATIVE && plug('LocalNotifications');
  if(LN && m && st){ const ids = medNotifIds(m, k); try{ await LN.cancel({notifications:ids}); }catch(e){} try{ await LN.removeDeliveredNotifications({notifications:ids}); }catch(e){} }
}
function takeDose(k){ medSetState(k, Date.now()); haptic('medium'); const m = S.meds.find(x => x.id === k.split('|')[0]); toast(`✅ ${m ? m.name : 'Medikament'} genommen`); }
function medStatus(x){
  if(x.st > 0) return `<span class="st good">✅ genommen um ${new Date(x.st).toTimeString().slice(0, 5)}</span>`;
  if(x.st === -1) return '<span class="st">übersprungen</span>';
  if(x.ds < todayStr() || (x.ds === todayStr() && x.tm <= nowHM())) return '<span class="st bad">fällig – bitte bestätigen</span>';
  return '<span class="st">noch nicht fällig</span>';
}
function renderMeds(){
  const t = todayStr(), today = medDosesOn(t);
  const daysTxt = m => !(m.days || []).length ? 'täglich' : m.days.map(i => MED_WD[i]).join(', ');
  $('#sub').innerHTML = subHead('💊 Medikamente') + `
    <div id="md-exact"></div>
    <h3 style="margin-top:0">Heute</h3>
    ${today.length ? today.map(x => `<div class="care" data-k="${esc(x.k)}"><span class="ic">💊</span><button class="cm"><b>${esc(x.tm)} · ${esc(x.m.name)}</b><small>${esc(x.m.dose || '')}</small>${medStatus(x)}</button>${x.st ? `<button class="ok undo">Rück-<br>gängig</button>` : `<button class="ok">✔ Ge-<br>nommen</button>`}</div>`).join('')
      : '<div class="empty" style="padding:14px">Heute nichts einzunehmen.</div>'}
    <h3>Meine Medikamente</h3>
    ${S.meds.length ? S.meds.map(m => `<button class="set-row medrow" data-id="${esc(m.id)}" style="width:100%;text-align:left;background:none;border:0;border-bottom:1px solid var(--line);color:inherit;padding:10px 0"><span style="flex:1;min-width:0"><b>${esc(m.name)}</b>${m.dose ? ' · ' + esc(m.dose) : ''}<br><small class="muted">${esc((m.times || []).join(', '))} Uhr · ${esc(daysTxt(m))} · Wiederholung: ${m.rep ? 'alle ' + (MED_REP.find(r => r[0] === m.rep) || [0, m.rep + ' Min'])[1] : 'nie'}${m.paused ? ' · ⏸ pausiert' : ''}</small></span><span class="muted">›</span></button>`).join('') : '<div class="empty" style="padding:14px">Noch keine Medikamente eingetragen.</div>'}
    <div class="btns" style="margin-top:12px"><button class="btn pri" id="md-add">+ Medikament hinzufügen</button></div>
    <p class="muted" style="font-size:12px;margin-top:10px">🔒 Medikamente bleiben nur auf diesem Handy – nur du siehst sie und nur du wirst erinnert. Die Erinnerung kommt so lange wieder, bis du sie mit „Genommen“ bestätigst (höchstens 3 Stunden).</p>`;
  bindBack();
  $('#md-add').onclick = () => editMed(null);
  $$('#sub .medrow').forEach(b => b.onclick = () => editMed(S.meds.find(m => m.id === b.dataset.id)));
  $$('#sub .care').forEach(r => { const k = r.dataset.k;
    r.querySelector('.ok').onclick = () => r.querySelector('.ok').classList.contains('undo') ? medSetState(k, 0) : takeDose(k);
    r.querySelector('.cm').onclick = () => doseSheet(k); });
  medExactHint();
}
async function medExactHint(){
  const LN = NATIVE && plug('LocalNotifications'), box = $('#md-exact'); if(!LN || !box || !S.meds.length) return;
  try{
    const p = await LN.checkPermissions();
    if(p.display !== 'granted'){ box.innerHTML = '<button class="hint" id="md-perm" style="margin-bottom:12px">🔔 <span><b>Benachrichtigungen sind aus.</b> Tippen, um sie zu erlauben – sonst kommt keine Erinnerung.</span></button>'; $('#md-perm').onclick = async () => { await askNotify(true); scheduleReminders(); renderMeds(); }; return; }
    const ex = LN.checkExactNotificationSetting ? await LN.checkExactNotificationSetting() : null;
    if(ex && ex.exact_alarm && ex.exact_alarm !== 'granted'){ box.innerHTML = '<button class="hint" id="md-ex" style="margin-bottom:12px">⏰ <span><b>Pünktliche Erinnerungen erlauben</b> – sonst kann Android sie ein paar Minuten verzögern.</span></button>'; $('#md-ex').onclick = async () => { try{ await LN.changeExactNotificationSetting(); }catch(e){} }; }
  }catch(e){}
}
function doseSheet(k){
  const [id, ds, tm] = k.split('|'), m = S.meds.find(x => x.id === id); if(!m) return;
  const st = S.medlog[k];
  openSheet(`<h2>💊 ${esc(m.name)}</h2><p class="muted" style="margin:0 0 6px">${esc(fmtShort(ds))} · ${esc(tm)} Uhr${m.dose ? ' · ' + esc(m.dose) : ''}</p>${m.note ? `<p style="margin:0 0 6px">${esc(m.note)}</p>` : ''}
    <div class="btns"><button class="btn pri" id="ds-ok">✔ Genommen</button><button class="btn" id="ds-skip">Auslassen</button></div>
    ${st ? '<div class="btns" style="margin-top:8px"><button class="btn" id="ds-undo">Zurücksetzen</button></div>' : ''}`);
  $('#ds-ok').onclick = () => { closeSheet(); takeDose(k); };
  $('#ds-skip').onclick = () => { closeSheet(); medSetState(k, -1); toast('Übersprungen'); };
  if($('#ds-undo')) $('#ds-undo').onclick = () => { closeSheet(); medSetState(k, 0); };
}
function editMed(m){
  const f = m ? JSON.parse(JSON.stringify(m)) : {name:'', dose:'', times:['08:00'], days:[], rep:15, note:'', start:todayStr(), until:''};
  const timesHtml = () => f.times.map((tm, i) => `<div class="two" style="margin-bottom:6px;align-items:center"><input type="time" data-ti="${i}" value="${esc(tm)}" style="flex:3">${f.times.length > 1 ? `<button class="btn" data-tx="${i}" style="flex:1;min-width:0">✕</button>` : ''}</div>`).join('');
  openSheet(`<h2>${m ? 'Medikament bearbeiten' : 'Neues Medikament'}</h2>
    <label class="f">Name</label><input type="text" id="m-name" maxlength="40" value="${esc(f.name)}" placeholder="z. B. Ibuprofen">
    <label class="f">Dosis (optional)</label><input type="text" id="m-dose" maxlength="40" value="${esc(f.dose)}" placeholder="z. B. 1 Tablette, 400 mg">
    <label class="f">Uhrzeit(en)</label><div id="m-times">${timesHtml()}</div>
    <div class="btns" style="margin-top:0"><button class="btn" id="m-tadd">+ Weitere Uhrzeit</button></div>
    <label class="f">An welchen Tagen?</label>
    <div class="seg" id="m-days"><button data-d="all" class="${!f.days.length ? 'on' : ''}">Täglich</button>${MED_WD.map((w, i) => `<button data-d="${i}" class="${f.days.includes(i) ? 'on' : ''}">${w}</button>`).join('')}</div>
    <label class="f">Erinnerung wiederholen, bis bestätigt</label>
    <div class="seg" id="m-rep">${MED_REP.map(([v, n]) => `<button data-v="${v}" class="${f.rep === v ? 'on' : ''}">${n}</button>`).join('')}</div>
    <div class="two"><div><label class="f">Ab</label><input type="date" id="m-start" value="${esc(f.start || '')}"></div><div><label class="f">Bis (optional)</label><input type="date" id="m-until" value="${esc(f.until || '')}"></div></div>
    <label class="f">Notiz (optional)</label><input type="text" id="m-note" maxlength="80" value="${esc(f.note || '')}" placeholder="z. B. nach dem Essen">
    ${m ? `<div class="sw" style="margin-top:12px"><span>Pausieren<br><small class="muted">keine Erinnerungen, bleibt gespeichert</small></span><button class="tog${f.paused ? ' on' : ''}" id="m-pause"></button></div>` : ''}
    <div class="btns"><button class="btn pri" id="m-save">Speichern</button><button class="btn" id="m-x">Abbrechen</button></div>
    ${m ? '<div class="btns" style="margin-top:8px"><button class="btn del" id="m-del">Medikament löschen</button></div>' : ''}`);
  const readTimes = () => { $$('#m-times [data-ti]').forEach(i => { f.times[+i.dataset.ti] = i.value; }); };
  const bindTimes = () => $$('#m-times [data-tx]').forEach(b => b.onclick = () => { readTimes(); f.times.splice(+b.dataset.tx, 1); $('#m-times').innerHTML = timesHtml(); bindTimes(); });
  bindTimes();
  $('#m-tadd').onclick = () => { readTimes(); const last = f.times[f.times.length - 1] || '08:00'; const h = Math.min(23, +last.slice(0, 2) + 12); f.times.push(pad2(h) + last.slice(2)); $('#m-times').innerHTML = timesHtml(); bindTimes(); };
  $$('#m-days button').forEach(b => b.onclick = () => {
    if(b.dataset.d === 'all') f.days = []; else { const d = +b.dataset.d; f.days = f.days.includes(d) ? f.days.filter(x => x !== d) : [...f.days, d].sort(); if(f.days.length === 7) f.days = []; }
    $$('#m-days button').forEach(x => x.classList.toggle('on', x.dataset.d === 'all' ? !f.days.length : f.days.includes(+x.dataset.d)));
  });
  $$('#m-rep button').forEach(b => b.onclick = () => { f.rep = +b.dataset.v; $$('#m-rep button').forEach(x => x.classList.toggle('on', x === b)); });
  if($('#m-pause')) $('#m-pause').onclick = () => { f.paused = !f.paused; $('#m-pause').classList.toggle('on', !!f.paused); };
  $('#m-x').onclick = closeSheet;
  $('#m-save').onclick = () => {
    readTimes(); f.name = $('#m-name').value.trim(); f.dose = $('#m-dose').value.trim(); f.note = $('#m-note').value.trim(); f.start = $('#m-start').value; f.until = $('#m-until').value;
    f.times = [...new Set(f.times.filter(Boolean))].sort();
    if(!f.name){ toast('Bitte einen Namen eingeben'); return; }
    if(!f.times.length){ toast('Bitte eine Uhrzeit wählen'); return; }
    if(f.until && f.start && f.until < f.start){ toast('„Bis“ liegt vor „Ab“'); return; }
    if(m) Object.assign(m, f, {changed:Date.now()}); else S.meds.push({...f, id:uid(), owner:S.cfg.me === 'b' ? 'b' : 'a', created:Date.now()});
    if(!m) askNotify(true);
    saveMeds(); closeSheet(); renderMeds(); renderBadges(); toast(m ? 'Gespeichert' : '💊 Angelegt – du wirst erinnert');
  };
  if(m) $('#m-del').onclick = () => { const b = $('#m-del'); if(!b.dataset.sure){ b.dataset.sure = '1'; b.textContent = 'Wirklich löschen?'; return; }
    S.meds = S.meds.filter(x => x.id !== m.id); Object.keys(S.medlog).forEach(k => { if(k.startsWith(m.id + '|')) delete S.medlog[k]; }); saveMeds(); closeSheet(); renderMeds(); renderBadges(); };
}

/* ================= Müllabfuhr ================= */
const WASTE_KINDS = {rest:{n:'Restmüll', c:'#8d93a3', e:'⚫'}, bio:{n:'Biotonne', c:'#a0703f', e:'🟤'}, papier:{n:'Papier', c:'#3d7bff', e:'🔵'}, gelb:{n:'Gelbe Tonne', c:'#ffd23f', e:'🟡'}, other:{n:'Sonstiges', c:'#a78bff', e:'🟣'}};
S.waste = Object.assign({bins:[], dates:[], remind:true}, store('fm_waste') || {});
const saveWaste = () => { S.waste.changed = Date.now(); store('fm_waste', S.waste); scheduleReminders(); autoBackup(); };
/* Automatische Abfuhrtermine (RegioEntsorgung, wöchentlich von GitHub geholt) */
const MUELL_URL = 'https://git.mrdocmoris-multiversum.de/maurice/Familien-Multiversum/raw/branch/main/daten/muell-irresheim.json';
S.muellSrc = store('fm_muellsrc');
WASTE_KINDS.gelb.n = 'Gelber Sack';
function applyAuto(){
  const a = S.waste.auto, src = S.muellSrc; if(!a || !src || !src.strassen) return false;
  const list = src.strassen[a.street]; if(!list) return false;
  const seen = new Set();
  a.dates = list.map(d => ({date:d.date, kind:wasteKindOf(d.name)})).filter(d => { const k = d.date + d.kind; if(seen.has(k)) return false; seen.add(k); return true; });
  a.stand = src.stand; return true;
}
async function fetchMuell(manual){
  try{
    const r = await fetch(MUELL_URL + '?t=' + Date.now(), {cache:'no-store'});
    if(!r.ok) throw new Error(r.status);
    S.muellSrc = await r.json(); store('fm_muellsrc', S.muellSrc); store('fm_muellfetch', Date.now());
    if(applyAuto()) saveWaste();
    if(manual) toast(`🔄 Abfuhrtermine aktualisiert (Stand ${fmtDM(S.muellSrc.stand)}${S.muellSrc.stand.slice(0, 4)})`);
    if(S.view === 'sub' && S.sub === 'waste') renderWaste();
    if(S.view === 'cal') renderAll();
  }catch(e){ if(manual) toast('Abfuhrtermine konnten nicht geladen werden – Internet?'); }
}
function wasteOn(ds){
  if(!S.waste) return [];
  const out = [];
  S.waste.bins.forEach(b => { if(ds >= b.start && Math.round((parse(ds) - parse(b.start)) / 864e5) % (7 * b.every) === 0) out.push({kind:b.kind, name:b.name, c:WASTE_KINDS[b.kind].c}); });
  S.waste.dates.forEach(d => { if(d.date === ds && !out.some(o => o.name === d.name)) out.push({kind:d.kind, name:d.name, c:WASTE_KINDS[d.kind].c}); });
  if(S.waste.auto) (S.waste.auto.dates || []).forEach(d => { if(d.date === ds && !out.some(o => o.kind === d.kind)) out.push({kind:d.kind, name:WASTE_KINDS[d.kind].n, c:WASTE_KINDS[d.kind].c}); });
  return out;
}
function renderWaste(){
  const t = todayStr(), next = [];
  for(let i = 0; i < 70 && next.length < 6; i++){ const ds = addDays(t, i), w = wasteOn(ds); if(w.length) next.push([ds, w, i]); }
  const a = S.waste.auto, src = S.muellSrc, streets = src && src.strassen ? Object.keys(src.strassen).sort((x, y) => x.localeCompare(y)) : [];
  const last = a && a.dates && a.dates.length ? a.dates.map(d => d.date).sort().pop() : null;
  $('#sub').innerHTML = subHead('🗑️ Müllabfuhr') + `
    <div class="card" style="padding:12px 14px;margin-bottom:6px">
      <b>🔄 Automatisch: Nörvenich-Irresheim</b>
      <p class="muted" style="margin:4px 0 10px;font-size:12px">Termine kommen direkt von RegioEntsorgung und werden jede Woche aktualisiert – auch Verschiebungen durch Feiertage.</p>
      ${streets.length ? `<select id="w-street"><option value="">– Eure Straße wählen –</option>${streets.map(st => `<option ${a && a.street === st ? 'selected' : ''}>${esc(st)}</option>`).join('')}<option value="__off" ${!a ? '' : ''}>Automatik ausschalten</option></select>` : '<button class="btn pri" id="w-load" style="width:100%">Straßen laden</button>'}
      ${a ? `<p class="muted" style="margin:8px 0 0;font-size:12px">${a.dates && a.dates.length ? `${a.dates.length} Termine bis ${esc(fmtShort(last))} · Stand ${esc(fmtDM(a.stand || ''))}${(a.stand || '').slice(0, 4)}` : 'Noch keine Termine'} · <a href="#" id="w-refresh" style="color:var(--acc)">jetzt aktualisieren</a></p>` : ''}
    </div>
    <h3 style="margin-top:14px">Nächste Abholungen</h3>
    ${next.length ? next.map(([ds, w, i]) => `<div class="care"><span class="ic">🗑️</span><div class="cm"><b>${i === 0 ? 'Heute' : i === 1 ? 'Morgen' : esc(fmtLong(ds))}</b><small>${w.map(x => `<i class="bin" style="background:${x.c}"></i>${esc(x.name)}`).join(' &nbsp; ')}</small></div></div>`).join('')
      : '<div class="empty">Noch keine Tonnen eingerichtet.</div>'}
    <h3>Weitere Tonnen (von Hand)</h3>
    ${S.waste.bins.map(b => `<button class="care" data-id="${esc(b.id)}" style="width:100%"><span class="ic"><i class="bin" style="background:${WASTE_KINDS[b.kind].c};width:22px;height:22px;margin:0"></i></span><span class="cm"><b>${esc(b.name)}</b><small>${b.every === 1 ? 'jede Woche' : `alle ${b.every} Wochen`} · ab ${esc(fmtShort(b.start))}</small></span></button>`).join('')}
    <div class="btns" style="margin-top:6px"><button class="btn pri" id="w-add">+ Tonne hinzufügen</button><button class="btn" id="w-ics">📥 Kalender-Datei laden</button></div>
    ${S.waste.dates.length ? `<div class="set-row"><span>${S.waste.dates.length} Termine aus Datei<br><small class="muted">bis ${esc(fmtShort(S.waste.dates.map(d => d.date).sort().pop()))}</small></span><button class="btn del" id="w-clr" style="flex:none;min-width:0;padding:7px 12px">Löschen</button></div>` : ''}
    <div class="sw" style="padding:14px 0 4px"><span>🔔 Erinnerung am Vorabend (18 Uhr)</span><button class="tog${S.waste.remind ? ' on' : ''}" id="w-rem"></button></div>
    <p class="muted" style="font-size:12px;margin-top:10px">Für andere Orte (z. B. nach dem Umzug): Abfuhrkalender als <b>.ics-Datei</b> laden oder Tonnen mit Rhythmus eintragen.</p>`;
  bindBack();
  if($('#w-load')) $('#w-load').onclick = () => fetchMuell(true);
  if($('#w-refresh')) $('#w-refresh').onclick = e => { e.preventDefault(); fetchMuell(true); };
  if($('#w-street')) $('#w-street').onchange = () => {
    const v = $('#w-street').value; if(!v) return;
    if(v === '__off'){ S.waste.auto = null; saveWaste(); renderWaste(); renderAll(); toast('Automatik ausgeschaltet'); return; }
    S.waste.auto = {street:v, dates:[]}; applyAuto(); saveWaste(); renderWaste(); renderAll(); toast(`🗑️ ${S.waste.auto.dates.length} Abfuhrtermine für ${v} übernommen`);
  };
  $('#w-add').onclick = () => editBin(null);
  $('#w-ics').onclick = () => $('#ics-file').click();
  $('#w-rem').onclick = () => { S.waste.remind = !S.waste.remind; $('#w-rem').classList.toggle('on', S.waste.remind); saveWaste(); };
  if($('#w-clr')) $('#w-clr').onclick = () => { const b = $('#w-clr'); if(!b.dataset.sure){ b.dataset.sure = '1'; b.textContent = 'Sicher?'; return; } S.waste.dates = []; saveWaste(); renderWaste(); };
  $$('#sub button.care').forEach(b => b.onclick = () => editBin(S.waste.bins.find(x => x.id === b.dataset.id)));
}
function editBin(b){
  const f = b ? {...b} : {kind:'rest', name:WASTE_KINDS.rest.n, every:2, start:todayStr()};
  openSheet(`<h2>${b ? 'Tonne bearbeiten' : 'Tonne hinzufügen'}</h2>
    <label class="f">Art</label><div class="seg" id="b-kind">${Object.entries(WASTE_KINDS).map(([k, w]) => `<button data-k="${k}" class="${f.kind === k ? 'on' : ''}">${w.e}</button>`).join('')}</div>
    <label class="f">Name</label><input type="text" id="b-name" maxlength="30" value="${esc(f.name)}">
    <label class="f">Wie oft?</label><div class="seg" id="b-every">${[1, 2, 3, 4].map(n => `<button data-n="${n}" class="${f.every === n ? 'on' : ''}">${n === 1 ? 'Jede Woche' : `${n} Wochen`}</button>`).join('')}</div>
    <label class="f">Nächster (oder letzter) Abholtag</label><input type="date" id="b-start" value="${esc(f.start)}">
    <div class="btns"><button class="btn pri" id="b-save">Speichern</button><button class="btn" id="b-x">Abbrechen</button></div>
    ${b ? '<div class="btns" style="margin-top:8px"><button class="btn del" id="b-del">Tonne entfernen</button></div>' : ''}`);
  $$('#b-kind button').forEach(x => x.onclick = () => { const old = WASTE_KINDS[f.kind].n; f.kind = x.dataset.k; if(!$('#b-name').value.trim() || $('#b-name').value === old) $('#b-name').value = WASTE_KINDS[f.kind].n; $$('#b-kind button').forEach(y => y.classList.toggle('on', y === x)); });
  $$('#b-every button').forEach(x => x.onclick = () => { f.every = +x.dataset.n; $$('#b-every button').forEach(y => y.classList.toggle('on', y === x)); });
  $('#b-x').onclick = closeSheet;
  $('#b-save').onclick = () => {
    f.name = $('#b-name').value.trim() || WASTE_KINDS[f.kind].n; f.start = $('#b-start').value;
    if(!f.start){ toast('Bitte einen Abholtag wählen'); return; }
    if(b) Object.assign(b, f); else S.waste.bins.push({...f, id:uid()});
    saveWaste(); closeSheet(); renderWaste();
  };
  if(b) $('#b-del').onclick = () => { S.waste.bins = S.waste.bins.filter(x => x.id !== b.id); saveWaste(); closeSheet(); renderWaste(); };
}
function wasteKindOf(txt){
  const t = txt.toLowerCase();
  if(/rest|grau|schwarz/.test(t)) return 'rest';
  if(/bio|grün|braun/.test(t)) return 'bio';
  if(/papier|pappe|blau|ppk/.test(t)) return 'papier';
  if(/gelb|verpack|lvp|wertstoff/.test(t)) return 'gelb';
  return 'other';
}
function importICS(text){
  const lines = text.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '').split(/\r?\n/);
  const out = []; let cur = null;
  for(const ln of lines){
    if(ln.startsWith('BEGIN:VEVENT')) cur = {};
    else if(ln.startsWith('END:VEVENT')){ if(cur && cur.date && cur.sum) out.push(cur); cur = null; }
    else if(cur){
      const m = ln.match(/^DTSTART[^:]*:(\d{4})(\d{2})(\d{2})/); if(m) cur.date = `${m[1]}-${m[2]}-${m[3]}`;
      if(/^SUMMARY[;:]/.test(ln)) cur.sum = ln.slice(ln.indexOf(':') + 1).replace(/\\([,;\\])/g, '$1').replace(/\\n/gi, ' ').trim();
    }
  }
  if(!out.length){ toast('In der Datei wurden keine Termine gefunden'); return; }
  const seen = new Set(S.waste.dates.map(d => d.date + '|' + d.name)); let n = 0;
  out.forEach(e => { const name = e.sum.length > 30 ? e.sum.slice(0, 30) + '…' : e.sum, key = e.date + '|' + name;
    if(!seen.has(key)){ seen.add(key); S.waste.dates.push({date:e.date, name, kind:wasteKindOf(e.sum)}); n++; } });
  S.waste.dates.sort((a, b) => a.date.localeCompare(b.date));
  saveWaste(); renderWaste(); renderAll(); toast(`📥 ${n} Abfuhrtermine geladen`);
}
(() => { const inp = document.createElement('input'); inp.type = 'file'; inp.id = 'ics-file'; inp.style.display = 'none';
  inp.onchange = () => { const f = inp.files[0]; if(!f) return; const r = new FileReader(); r.onload = () => importICS(String(r.result)); r.readAsText(f); inp.value = ''; };
  document.body.appendChild(inp); })();

/* ================= Zusammenführen (Sicherung einfügen + Server-Abgleich) ================= */
// Fremde Daten in die eigenen einarbeiten. Neueres gewinnt, Gelöschtes bleibt gelöscht, private 🔒-Einträge bleiben unberührt.
function mergeData(d, manual){
  const stamp = x => x.changed || x.created || 0;
  // Wer gewinnt? Neuerer Zeitstempel – bei Gleichstand entscheidet der Inhalt, damit beide Handys dasselbe wählen
  const wins = (t, m, st, sm) => st > sm || (st === sm && (manual || stableStr(t) < stableStr(m)));
  const mergeDel = (mine, theirs) => { Object.entries(theirs || {}).forEach(([k, t]) => { if(!(mine[k] >= t)) mine[k] = t; }); return mine; };
  const mergeById = (mine, theirs, del) => { const m = new Map(mine.map(x => [x.id, x])); let n = 0;
    (theirs || []).forEach(x => { if(!x || !x.id) return; const o = m.get(x.id); if(!o || wins(x, o, stamp(x), stamp(o))){ if(!o) n++; m.set(x.id, x); } });
    // Gelöscht ist, was nach seiner letzten Änderung gelöscht wurde – private Einträge dieses Handys bleiben
    return [[...m.values()].filter(x => !isShared(x) && mine.includes(x) || !(del[x.id] >= stamp(x))), n]; };
  const me = S.cfg.me, notify = S.cfg.notify; let nE = 0, nL = 0;
  // Termine
  S.evDel = mergeDel(S.evDel || {}, d.evDel);
  [S.events, nE] = mergeById(S.events, d.events, S.evDel);
  // Listen Eintrag für Eintrag
  if(Array.isArray(d.lists)){
    const istamp = i => Math.max(i.changed || 0, i.doneAt || 0, i.created || 0);
    const delL = new Set([...(S.listsDel || []), ...(d.listsDel || [])]); S.listsDel = [...delL];
    const byId = new Map(S.lists.map(l => [l.id, l]));
    // Gleichnamige Listen, die auf beiden Handys getrennt angelegt wurden (z. B. „Einkaufsliste“), zu einer zusammenlegen.
    // Die kleinere ID gewinnt – so kommen beide Handys zum selben Ergebnis.
    const theirIds = new Set(d.lists.map(l => l && l.id)), lname = l => String(l.name || '').trim().toLowerCase();
    d.lists.forEach(tl => {
      if(!tl || byId.has(tl.id) || delL.has(tl.id)) return;
      const twin = [...byId.values()].find(ml => !theirIds.has(ml.id) && lname(ml) === lname(tl));
      if(!twin) return;
      if(tl.id < twin.id){ byId.delete(twin.id); delL.add(twin.id); if(S.listId === twin.id) S.listId = tl.id; twin.id = tl.id; byId.set(tl.id, twin); }
      else { const del = new Set(twin.del || []), have = new Set(twin.items.map(i => i.id));
        (tl.items || []).forEach(i => { if(!have.has(i.id) && !del.has(i.id)) twin.items.push({...i}); }); delL.add(tl.id); }
    });
    S.listsDel = [...delL];
    d.lists.forEach(tl => {
      if(!tl || delL.has(tl.id)) return; const ml = byId.get(tl.id);
      if(!ml){ byId.set(tl.id, JSON.parse(JSON.stringify(tl))); nL++; return; }
      const del = new Set([...(ml.del || []), ...(tl.del || [])]), items = new Map(ml.items.map(i => [i.id, i]));
      (tl.items || []).forEach(ti => { const mi = items.get(ti.id); if(!mi || wins(ti, mi, istamp(ti), istamp(mi))) items.set(ti.id, {...ti}); });
      ml.items = [...items.values()].filter(i => !del.has(i.id)).sort((a, b) => (b.created || 0) - (a.created || 0));
      ml.del = [...del].slice(-500);
      const meta = l => ({name:l.name, icon:l.icon, color:l.color, changed:l.changed || 0});
      if(wins(meta(tl), meta(ml), tl.changed || 0, ml.changed || 0)) Object.assign(ml, meta(tl));
    });
    S.lists = [...byId.values()].filter(l => !delL.has(l.id));
  }
  // Notizen
  S.notesDel = mergeDel(S.notesDel || {}, d.notesDel);
  if(Array.isArray(d.notes)) [S.notes] = mergeById(S.notes, d.notes, S.notesDel);
  // Pflanzen
  S.plantsDel = mergeDel(S.plantsDel || {}, d.plantsDel);
  if(Array.isArray(d.plants)) [S.plants] = mergeById(S.plants, d.plants, S.plantsDel);
  // Essensplan & Lieblingsgerichte
  if(d.meals) Object.entries(d.meals).forEach(([k, v]) => { if(v && (!S.meals[k] || wins(v, S.meals[k], v.changed || 0, S.meals[k].changed || 0))) S.meals[k] = {...v}; });
  S.favsDel = mergeDel(S.favsDel || {}, d.favsDel);
  if(Array.isArray(d.favs)){
    const fm = new Map(S.favs.map(f => [favKey(f.name), f]));
    d.favs.forEach(f => { if(!f || !f.name) return; const k = favKey(f.name), o = fm.get(k); if(!o || wins(f, o, f.t || 0, o.t || 0)) fm.set(k, {...f}); });
    S.favs = [...fm.values()].filter(f => !(S.favsDel[favKey(f.name)] >= (f.t || 0))).sort((a, b) => a.name.localeCompare(b.name));
  }
  // Hund & Müll: neuerer Stand gewinnt (alte Sicherungen ohne Zeitstempel wie bisher)
  const newer = (t, m) => (manual && !t.changed && !m.changed) || wins(t, m, t.changed || 0, m.changed || 0);
  if(d.dog && d.dog.items && newer(d.dog, S.dog)){ const mine = S.dog; S.dog = JSON.parse(JSON.stringify(d.dog)); let kept = false; S.dog.items.forEach(it => { const o = (mine.items || []).find(x => x.id === it.id); if(o && (o.last || '') > (it.last || '')){ it.last = o.last; kept = true; } }); if(kept) S.dog.changed = Date.now(); if(!S.dog.name) S.dog.name = mine.name; if(!S.dog.vet) S.dog.vet = mine.vet; }
  if(d.waste && ((d.waste.bins || []).length || (d.waste.dates || []).length || d.waste.auto || d.waste.changed) && newer(d.waste, S.waste)) S.waste = Object.assign({bins:[], dates:[], remind:true}, JSON.parse(JSON.stringify(d.waste)));
  // Medikamente: nur aus einer eigenen Sicherung (werden nie mit dem anderen Handy abgeglichen)
  if(manual && Array.isArray(d.meds)) d.meds.forEach(m => { if(m && m.id && !S.meds.some(x => x.id === m.id)) S.meds.push(m); });
  // Namen & Farben
  if(d.cfg){
    if(manual && !d.cfg.changed) S.cfg = Object.assign(S.cfg, d.cfg, {me, notify});
    else if(wins(d.cfg, {nameA:S.cfg.nameA, nameB:S.cfg.nameB, colorA:S.cfg.colorA, colorB:S.cfg.colorB, cats:S.cfg.cats, tcol:S.cfg.tcol, changed:S.cfg.changed || 0}, d.cfg.changed || 0, S.cfg.changed || 0)) ['nameA', 'nameB', 'colorA', 'colorB', 'cats', 'tcol', 'changed'].forEach(k => { if(d.cfg[k] !== undefined) S.cfg[k] = JSON.parse(JSON.stringify(d.cfg[k])); });
  }
  return {nE, nL};
}
// Alles speichern, ohne Zeitstempel zu verändern (sonst würden sich die Handys gegenseitig endlos aktualisieren)
function persistAll(){
  store('fm_events', S.events); store('fm_evdel', S.evDel); store('fm_lists', S.lists); store('fm_listsdel', S.listsDel);
  store('fm_notes', S.notes); store('fm_notesdel', S.notesDel); store('fm_meals', S.meals); store('fm_favmeals', S.favs); store('fm_favsdel', S.favsDel);
  store('fm_dog', S.dog); store('fm_waste', S.waste); store('fm_cfg', S.cfg); store('fm_meds', S.meds); store('fm_plants', S.plants); store('fm_plantsdel', S.plantsDel);
}
function refreshAfterMerge(){
  applyColors(); scheduleReminders(); backupSoon(); renderBadges();
  if(S.view === 'cal') renderAll(); else if(S.view === 'lists') renderLists(); else if(S.view === 'list'){ if(curList()) renderList(); else showView('lists'); }
  else if(S.view === 'meals') renderMeals(); else if(S.view === 'sub') renderSub();
}
function importBackup(text){
  let d; try{ d = JSON.parse(text); if(!Array.isArray(d.events)) throw 0; }catch(e){ toast('Das ist keine gültige Sicherung'); return; }
  const {nE, nL} = mergeData(d, true);
  saveEvents(); saveLists(); saveCfg(); persistAll(); closeSheet(); renderAll(); toast(`Eingefügt: ${nE} neue Termine${nL ? `, ${nL} neue Listen` : ''}`);
}
(() => { const inp = document.createElement('input'); inp.type = 'file'; inp.id = 'bk-file'; inp.style.display = 'none';
  inp.onchange = () => { const f = inp.files[0]; if(!f) return; const r = new FileReader(); r.onload = () => importBackup(String(r.result)); r.readAsText(f); inp.value = ''; };
  document.body.appendChild(inp); })();

/* ================= Automatische Sicherung (Dokumente/Familien-Multiversum) ================= */
const BK_DIR = 'Familien-Multiversum';
const backupJSON = () => JSON.stringify({app:'familien-multiversum', v:3, date:new Date().toISOString(), cfg:S.cfg, events:S.events, evDel:S.evDel, lists:S.lists || [], listsDel:S.listsDel || [], meals:S.meals, favs:S.favs, favsDel:S.favsDel, notes:S.notes, notesDel:S.notesDel, dog:S.dog, waste:S.waste, plants:S.plants, plantsDel:S.plantsDel, meds:S.meds});
let _bkT;
function backupSoon(){ if(!NATIVE) return; clearTimeout(_bkT); _bkT = setTimeout(() => writeBackup(false), 3000); }
function autoBackup(){ backupSoon(); syncSoon(); } // nach jeder eigenen Änderung: sichern + mit dem Server abgleichen
async function writeBackup(manual){
  const FS = plug('Filesystem');
  if(!FS){ // Browser: als Datei herunterladen
    if(manual){ const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([backupJSON()], {type:'application/json'})); a.download = `familien-multiversum-${todayStr()}.json`; a.click(); }
    return;
  }
  try{
    try{ const p = await FS.checkPermissions(); if(p.publicStorage !== 'granted') await FS.requestPermissions(); }catch(e){}
    await FS.writeFile({path:`${BK_DIR}/sicherung-${todayStr()}.json`, data:backupJSON(), directory:'DOCUMENTS', encoding:'utf8', recursive:true});
    store('fm_lastbk', Date.now()); renderBackupInfo();
    try{ // nur die letzten 7 Sicherungen behalten
      const r = await FS.readdir({path:BK_DIR, directory:'DOCUMENTS'});
      const files = (r.files || []).map(f => typeof f === 'string' ? f : f.name).filter(n => /^sicherung-\d{4}-\d{2}-\d{2}\.json$/.test(n)).sort();
      for(const n of files.slice(0, Math.max(0, files.length - 7))) await FS.deleteFile({path:`${BK_DIR}/${n}`, directory:'DOCUMENTS'}).catch(() => {});
    }catch(e){}
    if(manual) toast('💾 Gesichert in Dokumente/Familien-Multiversum');
  }catch(e){ if(manual) toast('Sicherung fehlgeschlagen: ' + (e.message || e)); }
}
function renderBackupInfo(){
  const el = $('#bk-info'); if(!el) return;
  const t = store('fm_lastbk');
  el.textContent = !NATIVE ? 'Im Browser: „Jetzt sichern“ lädt eine Datei herunter.' : t ? `Letzte Sicherung: ${new Date(t).toLocaleString('de-DE', {weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'})} Uhr` : 'Noch keine Sicherung';
}

/* ================= Erinnerungen (lokale Benachrichtigungen) ================= */
const REM_TIMED = [['none', 'Keine'], ['0', 'Beginn'], ['10', '10 Min'], ['30', '30 Min'], ['60', '1 Std'], ['1440', '1 Tag']];
const REM_DAY = [['none', 'Keine'], ['d0', 'Am Tag'], ['d1', 'Vortag'], ['d3', '3 Tage vorher']];
function normRemind(e){
  const day = e.allDay || YEARLY(e.type) || e.type === 'vac', r = e.remind;
  if(!r) return e.type === 'anniv' ? 'd3' : e.type === 'vac' ? 'd1' : day ? 'd0' : '30';
  if(r === 'none') return r;
  if(day && !r.startsWith('d')) return 'd0';
  if(!day && r.startsWith('d')) return '30';
  return r;
}
const hashId = str => { let h = 0; for(let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return Math.abs(h) % 2000000000 + 1; };
let _schedT;
function scheduleReminders(){ if(!NATIVE) return; clearTimeout(_schedT); _schedT = setTimeout(doSchedule, 800); }
async function doSchedule(){
  const LN = plug('LocalNotifications'); if(!LN) return;
  try{
    const pend = await LN.getPending();
    if(pend.notifications && pend.notifications.length) await LN.cancel({notifications:pend.notifications.map(n => ({id:n.id}))});
    const perm = await LN.checkPermissions(); if(perm.display !== 'granted') return;
    const now = Date.now(), t = todayStr(), list = [], meds = [];
    // Medikamente: kommen immer (auch wenn Termin-Erinnerungen aus sind) und wiederholen sich, bis bestätigt
    for(let i = 0; i <= 2; i++) medDosesOn(addDays(t, i)).forEach(x => { if(x.st) return;
      const [hh, mm] = x.tm.split(':').map(Number), base = parse(x.ds); base.setHours(hh, mm, 0, 0);
      for(let k = 0; k <= medRepeats(x.m); k++){ const at = new Date(base.getTime() + k * x.m.rep * 60000); if(at.getTime() <= now + 5000) continue;
        meds.push({id:hashId('med|' + x.k + '|' + k), title:(k ? '⏰ Noch nicht bestätigt: ' : '💊 ') + x.m.name, body:`${x.m.dose ? x.m.dose + ' · ' : ''}${x.tm} Uhr – bitte mit „Genommen“ bestätigen${x.m.note ? '\n' + x.m.note : ''}`,
          schedule:{at, allowWhileIdle:true}, channelId:'meds', actionTypeId:'MED', extra:{med:x.k}}); } });
    if(meds.length){ meds.sort((a, b) => a.schedule.at - b.schedule.at); await LN.schedule({notifications:meds.slice(0, 150)}); }
    if(!S.cfg.notify) return;
    for(let i = 0; i <= 45; i++){
      const ds = addDays(t, i);
      for(const e of S.events){
        if(!visible(e) || occStart(e, ds) !== ds) continue;
        const r = normRemind(e); if(r === 'none') continue;
        const at = parse(ds);
        if(r === 'd0') at.setHours(9, 0, 0, 0);
        else if(r === 'd1' || r === 'd3'){ at.setDate(at.getDate() - (r === 'd3' ? 3 : 1)); at.setHours(18, 0, 0, 0); }
        else { const [hh, mm] = (e.start || '09:00').split(':').map(Number); at.setHours(hh, mm, 0, 0); at.setTime(at.getTime() - Number(r) * 60000); }
        if(at.getTime() <= now + 5000) continue;
        let title, body;
        const whenDay = r === 'd3' ? 'in 3 Tagen' : r === 'd1' ? 'morgen' : 'heute';
        if(e.type === 'bday'){
          const age = ageOn(e, ds);
          title = `🎂 ${e.title}`;
          body = `hat ${whenDay} Geburtstag` + (age > 0 ? ` und wird ${age}` : '') + (r !== 'd0' ? ' – Geschenk? 🎁' : ' 🎉');
        } else if(e.type === 'vac'){
          title = `🌴 ${e.title === 'Urlaub' ? 'Urlaub' : 'Urlaub: ' + e.title}`;
          body = `${r === 'd1' ? 'Morgen geht’s los' : r === 'd3' ? 'In 3 Tagen geht’s los' : 'Heute geht’s los'} – ${vacWho(e)}` + (spanDays(e) ? ` · bis ${fmtShort(addDays(ds, spanDays(e)))}` : '');
        } else if(e.type === 'anniv'){
          const n = ageOn(e, ds);
          title = `💍 ${n > 0 ? n + '. ' : ''}${e.title}`;
          body = `ist ${whenDay}` + (r !== 'd0' ? ' – schon was geplant? 💐' : ' 🥂');
        } else {
          title = `📅 ${e.title}`;
          const when = e.allDay ? (r === 'd3' ? 'In 3 Tagen' : r === 'd1' ? 'Morgen' : 'Heute') + (spanDays(e) ? ` · bis ${fmtShort(addDays(ds, spanDays(e)))}` : ' · ganztägig')
            : ({'0':'Jetzt', '10':'In 10 Minuten', '30':'In 30 Minuten', '60':'In einer Stunde', '1440':'Morgen'}[r] || '') + ` · ${e.start} Uhr`;
          body = when + (e.note ? `\n${e.note}` : '');
        }
        list.push({id:hashId(e.id + ds), title, body, schedule:{at, allowWhileIdle:true}, extra:{date:ds}});
      }
    }
    // Müllabfuhr: Vorabend 18 Uhr
    if(S.waste.remind) for(let i = 0; i <= 45; i++){
      const ds = addDays(t, i), w = wasteOn(ds); if(!w.length) continue;
      const at = parse(ds); at.setDate(at.getDate() - 1); at.setHours(18, 0, 0, 0);
      if(at.getTime() > now + 5000) list.push({id:hashId('waste' + ds), title:'🗑️ Morgen ist Müllabfuhr', body:w.map(x => (WASTE_KINDS[x.kind] || WASTE_KINDS.other).e + ' ' + x.name).join(' · ') + ' – Tonnen rausstellen', schedule:{at, allowWhileIdle:true}, extra:{date:ds}});
    }
    // Hund: am Fälligkeitstag 9 Uhr
    dogItems().forEach(it => { const d = dogDue(it); if(!d) return; const at = parse(d); at.setHours(9, 0, 0, 0);
      if(at.getTime() > now + 5000 && at.getTime() < now + 60 * 864e5) list.push({id:hashId('dog' + it.id + d), title:`🐶 ${it.name} ist fällig`, body:`${S.dog.name || 'Euer Hund'} · ${everyTxt(it)} · zuletzt am ${fmtDM(it.last)}${it.last.slice(0, 4)}`, schedule:{at, allowWhileIdle:true}, extra:{date:d}}); });
    // Garten: um 9 Uhr, wenn an dem Tag etwas zu gießen/düngen ist (rechnet so, als ob bis dahin nichts erledigt wird)
    if(S.cfg.gardenRemind !== false && S.plants.length) for(let i = 0; i <= 14; i++){
      const ds = addDays(t, i), at = parse(ds); at.setHours(9, 0, 0, 0); if(at.getTime() <= now + 5000) continue;
      const w = S.plants.filter(p => plDue(p, 'w', ds)), f = S.plants.filter(p => plDue(p, 'f', ds) && !w.includes(p));
      if(!w.length && !f.length) continue;
      list.push({id:hashId('garden' + ds), title:'🌱 Pflanzen versorgen', body:[w.length ? '💧 Gießen: ' + w.map(p => p.name).join(', ') : '', f.length ? '🧪 Düngen: ' + f.map(p => p.name).join(', ') : ''].filter(Boolean).join(' · '), schedule:{at, allowWhileIdle:true}, extra:{date:ds}});
    }
    list.sort((a, b) => a.schedule.at - b.schedule.at);
    if(list.length) await LN.schedule({notifications:list.slice(0, 60)});
  }catch(e){ console.log('Erinnerungen:', e); }
}
async function askNotify(force){
  const LN = plug('LocalNotifications'); if(!LN) return;
  try{
    let p = await LN.checkPermissions();
    if(p.display !== 'granted' && (force || !store('fm_asked'))){ store('fm_asked', 1); p = await LN.requestPermissions(); }
  }catch(e){}
}
async function renderNotifyInfo(){
  const el = $('#s-notinfo'); if(!el) return;
  if(!NATIVE){ el.textContent = 'nur in der Android-App'; return; }
  try{ const p = await plug('LocalNotifications').checkPermissions();
    el.textContent = !S.cfg.notify ? 'aus' : p.display === 'granted' ? 'aktiv – für Termine & Geburtstage' : 'Bitte Benachrichtigungen erlauben (Android-Einstellungen)'; }catch(e){ el.textContent = ''; }
}
if(NATIVE){
  try{
    const LN = plug('LocalNotifications');
    LN.createChannel && LN.createChannel({id:'meds', name:'Medikamente', description:'Erinnerung zum Einnehmen – kommt wieder, bis bestätigt', importance:5, visibility:1, vibration:true, lights:true}).catch(() => {});
    LN.registerActionTypes && LN.registerActionTypes({types:[{id:'MED', actions:[{id:'taken', title:'✅ Genommen'}, {id:'open', title:'Öffnen'}]}]}).catch(() => {});
    LN.addListener('localNotificationActionPerformed', a => {
      const ex = (a && a.notification && a.notification.extra) || {};
      if(ex.med){ if(a.actionId === 'taken'){ if(!S.medlog[ex.med]) takeDose(ex.med); } else { closeSheet(); openSub('meds'); if(!S.medlog[ex.med]) doseSheet(ex.med); } return; }
      if(ex.date){ closeSheet(); showView('cal'); select(ex.date); }
    });
  }catch(e){}
}

/* ================= Gemeinsamer Speicher (eigener Server mit PocketBase) ================= */
const SYNC_URL_DEFAULT = 'https://multiversum.mrdocmoris-multiversum.de';
var SY = Object.assign({url:SYNC_URL_DEFAULT, token:'', email:'', name:'', recId:'', last:0, refreshed:0, err:''}, store('fm_sync') || {});
const saveSY = () => store('fm_sync', SY);
const SY_COLL = '/api/collections/familie_daten/records';
async function pbReq(path, opt = {}){
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 15000);
  try{
    const r = await fetch(SY.url.replace(/\/+$/, '') + path, {method:opt.method || 'GET', cache:'no-store', signal:ctl.signal,
      headers:Object.assign({'Content-Type':'application/json'}, SY.token && !opt.noAuth ? {Authorization:SY.token} : {}),
      body:opt.body ? JSON.stringify(opt.body) : undefined});
    let j = null; try{ j = await r.json(); }catch(e){}
    if(!r.ok){ const e = new Error((j && j.message) || 'HTTP ' + r.status); e.status = r.status; throw e; }
    return j;
  }finally{ clearTimeout(tm); }
}
// Gleiche Daten → gleicher Text (Reihenfolge von Schlüsseln/Einträgen egal)
const stableStr = o => JSON.stringify(o, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(x => [x, v[x]])) : v);
const byIdSort = (a, b) => String(a.id).localeCompare(String(b.id));
// Was auf den Server kommt: alles Gemeinsame – private 🔒-Einträge bleiben auf dem Handy
function syncDoc(){
  return {v:3,
    cfg:{nameA:S.cfg.nameA, nameB:S.cfg.nameB, colorA:S.cfg.colorA, colorB:S.cfg.colorB, cats:S.cfg.cats, tcol:S.cfg.tcol, changed:S.cfg.changed || 0},
    events:S.events.filter(isShared).slice().sort(byIdSort), evDel:S.evDel || {},
    lists:S.lists.map(l => ({...l, items:[...(l.items || [])].sort(byIdSort), del:[...(l.del || [])].sort()})).sort(byIdSort),
    listsDel:[...new Set(S.listsDel || [])].sort(),
    notes:S.notes.filter(isShared).slice().sort(byIdSort), notesDel:S.notesDel || {},
    meals:S.meals, favs:[...S.favs].sort((a, b) => favKey(a.name).localeCompare(favKey(b.name))), favsDel:S.favsDel || {},
    dog:S.dog, waste:S.waste,
    plants:S.plants.slice().sort(byIdSort), plantsDel:S.plantsDel || {}};
}
var _syT = null, _syBusy = false, _syAgain = false; // var: syncSoon darf schon beim Start aufgerufen werden
function syncSoon(ms = 2500){ if(!SY || !SY.token) return; clearTimeout(_syT); _syT = setTimeout(() => syncNow(false), ms); }
async function syncNow(manual){
  if(!SY.token){ if(manual) toast('Noch nicht mit dem Server verbunden'); return; }
  if(_syBusy){ _syAgain = true; return; }
  // Nicht mitten in eine offene Eingabe hinein aktualisieren
  if(!manual && $('#sheet').classList.contains('on')){ syncSoon(4000); return; }
  _syBusy = true; renderSyncBadge();
  try{
    let rec = null;
    if(SY.recId){ try{ rec = await pbReq(`${SY_COLL}/${SY.recId}`); }catch(e){ if(e.status !== 404) throw e; SY.recId = ''; } }
    if(!rec){ const l = await pbReq(`${SY_COLL}?perPage=1&filter=${encodeURIComponent("schluessel='haushalt'")}`); rec = (l.items || [])[0] || null; }
    const before = stableStr(syncDoc());
    if(rec && rec.daten && typeof rec.daten === 'object') mergeData(rec.daten, false);
    const doc = syncDoc(), after = stableStr(doc);
    if(after !== before){ persistAll(); refreshAfterMerge(); }
    const who = SY.name || SY.email;
    if(!rec){
      try{ rec = await pbReq(SY_COLL, {method:'POST', body:{schluessel:'haushalt', daten:doc, geaendert_von:who}}); }
      catch(e){
        if(e.status !== 400) throw e;
        // Eintrag existiert schon, wir sehen ihn aber nicht → entweder war das andere Handy schneller oder die Anmeldung ist ungültig
        try{ await pbReq('/api/collections/familie_mitglieder/auth-refresh', {method:'POST'}); }catch(e2){ if(e2.status === 401 || e2.status === 403 || e2.status === 404){ const x = new Error('auth'); x.status = 401; throw x; } }
        if(!manual && !syncNow._retry){ syncNow._retry = true; _syAgain = true; } rec = null;
      }
    } else if(stableStr(rec.daten) !== after){
      rec = await pbReq(`${SY_COLL}/${rec.id}`, {method:'PATCH', body:{daten:doc, geaendert_von:who}});
    }
    if(rec){ SY.recId = rec.id; syncNow._retry = false; }
    SY.last = Date.now(); SY.err = ''; saveSY(); renderSyncInfo();
    if(manual) toast('🔄 Abgeglichen');
  }catch(e){
    if(e.status === 401){ SY.token = ''; SY.err = 'Anmeldung abgelaufen – bitte neu verbinden'; }
    else if(e.status === 403) SY.err = 'Keine Berechtigung – ist das Konto in „familie_mitglieder“?';
    else if(e.status === 404) SY.err = 'Sammlung „familie_daten“ fehlt auf dem Server';
    else SY.err = e.status ? `Server-Fehler ${e.status}` : 'Server nicht erreichbar – offline?';
    saveSY(); renderSyncInfo(); if(manual) toast(SY.err);
  }finally{
    _syBusy = false; renderSyncBadge(); if(_syAgain){ _syAgain = false; syncSoon(800); }
  }
}
async function syncRefreshToken(){
  if(!SY.token || Date.now() - (SY.refreshed || 0) < 864e5) return;
  try{ const j = await pbReq('/api/collections/familie_mitglieder/auth-refresh', {method:'POST'}); SY.token = j.token; SY.refreshed = Date.now(); saveSY(); }
  catch(e){ if(e.status === 401){ SY.token = ''; SY.err = 'Anmeldung abgelaufen – bitte neu verbinden'; saveSY(); renderSyncInfo(); } }
}
async function syncLogin(url, email, pw){
  SY.url = (url || SYNC_URL_DEFAULT).trim().replace(/\/+$/, ''); if(!/^https?:\/\//.test(SY.url)) SY.url = 'https://' + SY.url;
  try{
    const j = await pbReq('/api/collections/familie_mitglieder/auth-with-password', {method:'POST', noAuth:true, body:{identity:email.trim(), password:pw}});
    Object.assign(SY, {token:j.token, email:email.trim(), name:(j.record && j.record.name) || '', recId:'', refreshed:Date.now(), err:''}); saveSY();
    return true;
  }catch(e){
    toast(e.status === 400 ? 'E-Mail oder Passwort falsch' : e.status === 404 ? 'Sammlung „familie_mitglieder“ fehlt – Server-Import gemacht?' : e.status ? `Server-Fehler ${e.status}` : 'Server nicht erreichbar – Adresse richtig?');
    return false;
  }
}
const agoTxt = t => { const m = Math.round((Date.now() - t) / 6e4); return !t ? 'noch nie' : m < 1 ? 'gerade eben' : m < 60 ? `vor ${m} Min.` : m < 1440 ? `vor ${Math.round(m / 60)} Std.` : new Date(t).toLocaleDateString('de-DE'); };
function renderSyncInfo(){
  renderSyncBadge(); if(typeof renderSettingsStatus === 'function') renderSettingsStatus();
  const el = $('#sync-box'); if(!el) return;
  const other = esc(S.cfg.me === 'b' ? S.cfg.nameA : S.cfg.nameB);
  if(SY.token){
    el.innerHTML = `<div class="set-row"><span>✅ Verbunden als <b>${esc(SY.name || SY.email)}</b><br><small class="muted">Zuletzt abgeglichen: ${agoTxt(SY.last)}</small>${SY.err ? `<br><small style="color:#ff7a8a">${esc(SY.err)}</small>` : ''}</span></div>
      <div class="btns" style="margin-top:6px"><button class="btn" id="sy-now">🔄 Jetzt abgleichen</button><button class="btn" id="sy-off">Trennen</button></div>`;
    $('#sy-now').onclick = () => syncNow(true);
    $('#sy-off').onclick = () => { const b = $('#sy-off'); if(!b.dataset.sure){ b.dataset.sure = '1'; b.textContent = 'Wirklich trennen?'; return; }
      Object.assign(SY, {token:'', recId:'', err:''}); saveSY(); renderSyncInfo(); toast('Getrennt – deine Daten bleiben auf dem Handy'); };
  } else {
    el.innerHTML = `<p class="muted" style="font-size:12px;margin:0 0 8px">Gleicht Termine, Listen, Essensplan, Notizen, Hund und Müll automatisch mit dem Handy von ${other} ab – über euren eigenen Server. 🔒-Einträge bleiben nur auf diesem Handy.</p>
      ${SY.err ? `<p style="color:#ff7a8a;font-size:12px;margin:0 0 8px">${esc(SY.err)}</p>` : ''}
      <label class="f">Server</label><input type="text" id="sy-url" inputmode="url" autocapitalize="off" spellcheck="false" value="${esc(SY.url)}">
      <label class="f">E-Mail</label><input type="text" id="sy-mail" inputmode="email" autocapitalize="off" spellcheck="false" value="${esc(SY.email)}">
      <label class="f">Passwort</label><input type="password" id="sy-pw" autocomplete="current-password" style="width:100%;background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:10px 11px;outline:none">
      <div class="btns"><button class="btn pri" id="sy-go">Verbinden</button></div>`;
    $('#sy-go').onclick = async () => {
      const b = $('#sy-go'), mail = $('#sy-mail').value, pw = $('#sy-pw').value;
      if(!mail.trim() || !pw){ toast('Bitte E-Mail und Passwort eingeben'); return; }
      b.disabled = true; b.textContent = 'Verbinde …';
      if(await syncLogin($('#sy-url').value, mail, pw)){ renderSyncInfo(); toast('✅ Verbunden – gleiche ab …'); await syncNow(true); }
      else { b.disabled = false; b.textContent = 'Verbinden'; }
    };
  }
}
document.addEventListener('visibilitychange', () => { if(!document.hidden && SY.token) syncRefreshToken().then(() => syncSoon(300)); });
setInterval(() => { if(!document.hidden && SY.token) syncNow(false); }, 30000);



/* ===== Import aus FamilyWall, Google & Co. (iCal-Link oder .ics-Datei) ===== */
function icsUnfold(text){ return String(text).replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '').split(/\r?\n/); }
function icsUnesc(v){ return String(v || '').replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1').trim(); }
// Ein ICS-Datum in lokale Zeit umrechnen → {date:'JJJJ-MM-TT', time:'HH:MM'|'' , allDay}
function icsTime(prop){
  if(!prop) return null;
  const v = prop.value, allDay = /VALUE=DATE(?!-)/i.test(prop.params) || /^\d{8}$/.test(v);
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?/.exec(v); if(!m) return null;
  if(allDay || !m[4]) return {date:`${m[1]}-${m[2]}-${m[3]}`, time:'', allDay:true};
  let d;
  if(m[7]) d = new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]));
  else d = new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]); // mit TZID oder „schwebend“: als Ortszeit (Deutschland) lesen
  return {date:ymd(d), time:`${pad2(d.getHours())}:${pad2(d.getMinutes())}`, allDay:false};
}
function parseICS(text){
  const out = []; let cur = null, depth = 0;
  for(const ln of icsUnfold(text)){
    if(/^BEGIN:VEVENT/i.test(ln)){ cur = {}; depth = 0; continue; }
    if(!cur) continue;
    if(/^BEGIN:/i.test(ln)){ depth++; continue; }          // z. B. VALARM überspringen
    if(/^END:VEVENT/i.test(ln)){ out.push(cur); cur = null; continue; }
    if(/^END:/i.test(ln)){ depth--; continue; }
    if(depth > 0) continue;
    const i = ln.indexOf(':'); if(i < 0) continue;
    const head = ln.slice(0, i), value = ln.slice(i + 1), name = head.split(';')[0].toUpperCase(), params = head.slice(name.length);
    if(name === 'EXDATE') (cur.EXDATE = cur.EXDATE || []).push(...value.split(',').map(v => ({value:v, params})));
    else cur[name] = {value, params};
  }
  return out;
}
const WD_ICS = {MO:1, TU:2, WE:3, TH:4, FR:5, SA:6, SU:0};
// ICS-Einträge in Termine der App umwandeln
function icsToEvents(text, src = 'import'){
  const raw = parseICS(text), res = [];
  for(const v of raw){
    if(v['RECURRENCE-ID']) continue; // einzeln verschobene Termine einer Serie
    if(v.STATUS && /CANCELLED/i.test(v.STATUS.value)) continue;
    const s = icsTime(v.DTSTART); if(!s) continue;
    let e = icsTime(v.DTEND);
    let title = icsUnesc(v.SUMMARY && v.SUMMARY.value) || 'Termin';
    const loc = icsUnesc(v.LOCATION && v.LOCATION.value), desc = icsUnesc(v.DESCRIPTION && v.DESCRIPTION.value);
    const ev = {type:'event', title:title.slice(0, 80), date:s.date, allDay:s.allDay, start:s.time, end:'', who:'both', repeat:'none', vis:'both',
      note:[loc && '📍 ' + loc, desc].filter(Boolean).join('\n').slice(0, 500), src};
    if(e){
      if(s.allDay){ const last = addDays(e.date, -1); if(last > s.date) ev.endDate = last; }
      else { ev.end = e.time; if(e.date > s.date) ev.endDate = e.date; }
    }
    // Wiederholung
    const rr = v.RRULE ? Object.fromEntries(v.RRULE.value.split(';').map(p => p.split('=')).map(([k, x]) => [k.toUpperCase(), x])) : null;
    let days = null;
    if(rr){
      const f = {WEEKLY:'weekly', MONTHLY:'monthly', YEARLY:'yearly', DAILY:'daily'}[rr.FREQ];
      if(f === 'daily'){ ev.repeat = 'weekly'; days = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU']; }
      else if(f) ev.repeat = f;
      const n = parseInt(rr.INTERVAL, 10); if(n > 1 && f !== 'daily') ev.every = n;
      if(rr.UNTIL){ const u = icsTime({value:rr.UNTIL, params:''}); if(u) ev.until = u.date; }
      else if(rr.COUNT && ev.repeat !== 'none'){
        const c = Math.max(1, parseInt(rr.COUNT, 10)) - 1, d = parse(ev.date), k = (ev.every || 1) * c;
        if(ev.repeat === 'weekly') d.setDate(d.getDate() + 7 * k); else if(ev.repeat === 'monthly') d.setMonth(d.getMonth() + k); else d.setFullYear(d.getFullYear() + k);
        ev.until = ymd(d);
      }
      if(f === 'weekly' && rr.BYDAY && rr.BYDAY.split(',').length > 1) days = rr.BYDAY.split(',').map(x => x.replace(/^[+-]?\d+/, ''));
      if(f === 'monthly' && rr.BYDAY) ev.repeat = 'none'; // „jeden 2. Dienstag“ kann die App (noch) nicht – nur den ersten Termin übernehmen
    }
    if(v.EXDATE) ev.ex = v.EXDATE.map(x => icsTime(x)).filter(Boolean).map(x => x.date);
    // Geburtstage erkennen
    const bm = /^(?:geburtstag(?:\s+von)?\s+|birthday(?:\s+of)?\s+)(.+)$/i.exec(title) || /^(.+?)(?:['’]s|s)?\s+(?:geburtstag|birthday)$/i.exec(title) || /^🎂\s*(.+)$/.exec(title);
    if(ev.allDay && ev.repeat === 'yearly' && (bm || /geburtstag|birthday/i.test(title))){ ev.type = 'bday'; if(bm) ev.title = bm[1].trim(); delete ev.endDate; }
    else if(ev.allDay && ev.repeat === 'yearly' && /hochzeitstag|jahrestag|anniversary/i.test(title)) ev.type = 'anniv';
    else if(ev.allDay && ev.repeat === 'none' && ev.endDate && /urlaub|vacation|holiday/i.test(title)) ev.type = 'vac';
    const uid = (v.UID && v.UID.value) || (title + '|' + s.date + '|' + s.time);
    if(days){
      // Wöchentlich an mehreren Tagen → je Wochentag eine eigene Serie
      days.forEach(dk => { const want = WD_ICS[dk]; if(want === undefined) return; const d = parse(ev.date); while(d.getDay() !== want) d.setDate(d.getDate() + 1);
        res.push({...ev, date:ymd(d), endDate:undefined, repeat:'weekly', uid:uid + '#' + dk, id:'imp-' + hashId(uid + '#' + dk)}); });
    } else res.push({...ev, uid, id:'imp-' + hashId(uid)});
  }
  return res.map(x => { Object.keys(x).forEach(k => x[k] === undefined && delete x[k]); return x; });
}
// Termine übernehmen: gleiche Termine (gleiche UID) werden aktualisiert statt doppelt angelegt
function applyImport(evs, skipPast){
  const t = todayStr(), cut = addDays(t, -30); let neu = 0, upd = 0, skip = 0;
  evs.forEach(ev => {
    if(skipPast && ev.repeat === 'none' && (ev.endDate || ev.date) < cut){ skip++; return; }
    if(skipPast && ev.until && ev.until < cut){ skip++; return; }
    const old = S.events.find(x => x.id === ev.id || (x.uid && x.uid === ev.uid));
    if(old){ Object.assign(old, ev, {id:old.id, who:old.who || ev.who, vis:old.vis || 'both', changed:Date.now()}); upd++; }
    else { S.events.push({...ev, created:Date.now()}); neu++; }
  });
  saveEvents(); renderAll();
  return {neu, upd, skip};
}
function showImportPreview(text, label){
  const evs = icsToEvents(text, label || 'import');
  if(!evs.length){ toast('In den Daten wurden keine Termine gefunden'); return; }
  const cut = addDays(todayStr(), -30);
  const past = evs.filter(e => (e.repeat === 'none' && (e.endDate || e.date) < cut) || (e.until && e.until < cut)).length;
  const bd = evs.filter(e => e.type === 'bday').length, rep = evs.filter(e => e.repeat !== 'none' && e.type === 'event').length;
  const known = evs.filter(e => S.events.some(x => x.id === e.id || (x.uid && x.uid === e.uid))).length;
  let skipPast = true;
  openSheet(`<h2>${ICON.calendar} Termine übernehmen</h2>
    <div class="set-row"><span>Gefunden</span><b>${evs.length} Termine</b></div>
    ${bd ? `<div class="set-row"><span>${ICON.cake} davon Geburtstage</span><b>${bd}</b></div>` : ''}
    ${rep ? `<div class="set-row"><span>↻ wiederkehrend</span><b>${rep}</b></div>` : ''}
    ${known ? `<div class="set-row"><span>schon vorhanden (werden aktualisiert)</span><b>${known}</b></div>` : ''}
    ${past ? `<div class="sw"><span>Alte Termine weglassen<br><small class="muted">${past} Termine liegen mehr als 30 Tage zurück</small></span><button class="tog on" id="im-past"></button></div>` : ''}
    <p class="muted" style="font-size:12px;margin-top:10px">Alle übernommenen Termine sind für euch beide sichtbar und werden über den gemeinsamen Speicher abgeglichen. Wenn ihr später nochmal importiert, entstehen keine doppelten Einträge.</p>
    <div class="btns"><button class="btn pri" id="im-go">Übernehmen</button><button class="btn" id="im-x">Abbrechen</button></div>`);
  if($('#im-past')) $('#im-past').onclick = () => { skipPast = !skipPast; $('#im-past').classList.toggle('on', skipPast); };
  $('#im-x').onclick = closeSheet;
  $('#im-go').onclick = () => { const r = applyImport(evs, skipPast); closeSheet(); haptic('success');
    toast(`✅ ${r.neu} neu${r.upd ? `, ${r.upd} aktualisiert` : ''}${r.skip ? `, ${r.skip} alte weggelassen` : ''}`); };
}
async function fetchICal(url){
  url = url.trim().replace(/^webcals?:\/\//i, 'https://');
  if(!/^https?:\/\//i.test(url)) throw new Error('Das ist kein Link (muss mit https:// oder webcal:// anfangen)');
  const H = NATIVE && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.CapacitorHttp;
  if(H){ const r = await H.request({url, method:'GET', responseType:'text', headers:{Accept:'text/calendar,*/*'}}); if(r.status >= 400) throw new Error('Server antwortet mit Fehler ' + r.status); return typeof r.data === 'string' ? r.data : String(r.data || ''); }
  const r = await fetch(url, {cache:'no-store'}); if(!r.ok) throw new Error('Fehler ' + r.status); return await r.text();
}
function openImport(){
  openSheet(`<h2>Daten übernehmen</h2>
    <h3 style="margin-top:4px">Aus FamilyWall</h3>
    <ol class="muted" style="font-size:13px;padding-left:18px;margin:4px 0 8px;line-height:1.5">
      <li>In FamilyWall den <b>Kalender</b> öffnen und oben rechts auf das <b>Einstellungs-Symbol</b> tippen</li>
      <li>Den <b>ersten Kalender</b> (mit dem Namen eurer Familie) antippen</li>
      <li><b>„iCal generieren“</b> antippen und den Link kopieren</li>
    </ol>
    <label class="f">iCal-Link einfügen</label><input type="text" id="im-url" inputmode="url" autocapitalize="off" spellcheck="false" placeholder="https://… oder webcal://…">
    <div class="btns" style="margin-top:8px"><button class="btn pri" id="im-load">Termine laden</button></div>
    <h3>Aus einer Datei</h3>
    <p class="muted" style="font-size:12px;margin:0 0 6px">Zum Beispiel ein Export aus Google Kalender (.ics).</p>
    <div class="btns" style="margin-top:0"><button class="btn" id="im-file">📂 .ics-Datei wählen</button></div>
    <h3>Listen</h3>
    <p class="muted" style="font-size:12px;margin:0">In FamilyWall die Liste teilen bzw. als Text kopieren. Dann hier in der passenden Liste über <b>⋯ → Einträge einfügen</b> einfügen – jede Zeile wird ein Eintrag.</p>
    <div class="btns"><button class="btn" id="im-x">Schließen</button></div>`);
  $('#im-x').onclick = closeSheet;
  $('#im-file').onclick = () => $('#imp-ics').click();
  $('#im-load').onclick = async () => {
    const b = $('#im-load'), url = $('#im-url').value; if(!url.trim()){ toast('Bitte zuerst den Link einfügen'); return; }
    b.disabled = true; b.textContent = 'Lade …';
    try{ const txt = await fetchICal(url); if(!/BEGIN:VCALENDAR/i.test(txt)) throw new Error('Unter dem Link liegt kein Kalender'); showImportPreview(txt, 'familywall'); }
    catch(e){ toast(/Failed to fetch|NetworkError|Load failed/i.test(e.message) ? 'Link nicht erreichbar – Internet? Im Browser klappt nur die Datei.' : e.message); b.disabled = false; b.textContent = 'Termine laden'; }
  };
}
(() => { const inp = document.createElement('input'); inp.type = 'file'; inp.id = 'imp-ics'; inp.style.display = 'none';
  inp.onchange = () => { const f = inp.files[0]; if(!f) return; const r = new FileReader(); r.onload = () => showImportPreview(String(r.result), 'datei'); r.readAsText(f); inp.value = ''; };
  document.body.appendChild(inp); })();
// Listen-Einträge aus Text (FamilyWall „Liste teilen“, WhatsApp, Notizen …)
function pasteItems(l){
  openSheet(`<h2>Einträge einfügen</h2><p class="muted">Jede Zeile wird ein Eintrag. Aufzählungszeichen und Häkchen werden erkannt.</p>
    <textarea id="pi-t" style="min-height:180px" placeholder="Milch&#10;Brot&#10;✓ Eier"></textarea>
    <div class="btns"><button class="btn pri" id="pi-go">Einfügen</button><button class="btn" id="pi-x">Abbrechen</button></div>`);
  $('#pi-x').onclick = closeSheet;
  $('#pi-go').onclick = () => {
    const lines = $('#pi-t').value.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    let n = 0; const now = Date.now();
    lines.forEach((ln, i) => {
      if(/^[^\wÄÖÜäöü]*$/.test(ln)) return;
      const done = /^(\[x\]|☑|✅|✓|✔)/i.test(ln);
      const text = ln.replace(/^(\[[ x]\]|☐|☑|✅|✓|✔|[-*•·▪◦]|\d+[.)])\s*/i, '').trim(); if(!text || text.length > 120) return;
      if(l.items.some(it => it.text.toLowerCase() === text.toLowerCase())) return;
      l.items.unshift({id:uid(), text, done, doneAt:done ? now : null, created:now - i}); n++;
    });
    saveLists(); closeSheet(); renderList(); toast(n ? `${n} Einträge eingefügt` : 'Nichts Neues gefunden');
  };
}

/* ===== Abgleich-Anzeige oben und „Nach unten ziehen zum Aktualisieren“ ===== */
function renderSyncBadge(){
  const b = $('#sybadge'); if(!b) return;
  if(!SY.token && !SY.err){ b.hidden = true; return; }
  b.hidden = false;
  const busy = _syBusy, bad = !!SY.err || !SY.token, fresh = SY.last && Date.now() - SY.last < 5 * 6e4;
  b.className = 'gearbtn sybtn' + (busy ? ' busy' : bad ? ' bad' : fresh ? ' ok' : '');
  b.innerHTML = busy ? ICON.sync : bad ? ICON.cloudoff : ICON.cloudok;
  b.title = busy ? 'Gleiche ab …' : bad ? (SY.err || 'Nicht verbunden') : 'Abgeglichen ' + agoTxt(SY.last);
}
$('#sybadge').onclick = () => { haptic(); if(SY.token) syncNow(true); else { openSettings(); store('fm_setgrp', 'sync'); } if(SY.err) toast(SY.err); };
setInterval(renderSyncBadge, 60000);
async function refreshEverything(){
  haptic('medium');
  const jobs = [];
  if(SY.token) jobs.push(syncNow(true));
  if(S.waste.auto) jobs.push(fetchMuell(false));
  jobs.push(checkUpdate(false));
  jobs.push(loadWx(S.view === 'wx' ? wxPlaces()[S.wxIdx] || WX_HOME : WX_HOME, true).catch(() => {}));
  await Promise.allSettled(jobs);
  renderAll(); if(S.view !== 'cal') showView(S.view);
  if(!SY.token) toast('Aktualisiert');
}
(() => {
  const ptr = $('#ptr'); let y0 = null, dy = 0, view = null;
  document.addEventListener('touchstart', e => {
    view = e.target.closest('.view'); if(!view || view.scrollTop > 0 || $('#sheet').classList.contains('on')){ y0 = null; return; }
    y0 = e.touches[0].clientY; dy = 0;
  }, {passive:true});
  document.addEventListener('touchmove', e => {
    if(y0 === null) return; dy = e.touches[0].clientY - y0;
    if(dy <= 0 || view.scrollTop > 0){ ptr.style.transform = ''; ptr.classList.remove('ready'); return; }
    const p = Math.min(dy, 120);
    ptr.style.transform = `translate(-50%, ${p * 0.8}px) rotate(${p * 3}deg)`; ptr.style.opacity = Math.min(1, p / 70);
    ptr.classList.toggle('ready', dy > 85);
  }, {passive:true});
  document.addEventListener('touchend', async () => {
    if(y0 === null) return; const go = dy > 85; y0 = null;
    if(go){ ptr.classList.add('spin'); ptr.style.transform = 'translate(-50%, 60px)'; await refreshEverything(); }
    ptr.classList.remove('spin', 'ready'); ptr.style.transform = ''; ptr.style.opacity = 0;
  });
})();


/* ===== DEV-Testliste: neue Funktionen abhaken (wie bei TCG Multiversum) ===== */
// [Schlüssel, Text, Build] – neue Punkte unten anhängen; der Schlüssel enthält die Build-Nummer
const TESTLISTE = [
  ['ser:1', '🔁 Serien-Termin antippen → „Nur diesen Termin löschen“: nur dieser Tag ist weg, die Serie bleibt'],
  ['ser:2', '✂️ „Ab diesem Termin alle löschen“ beendet die Serie, „Ganze Serie löschen“ löscht alles'],
  ['wx:1', '🌤️ Neuer Reiter „Wetter“ unten: jetzt, 24 Stunden, 8 Tage für Nörvenich'],
  ['wx:2', '📍 „+ Ort“: weiteren Ort suchen und hinzufügen, lange drücken zum Entfernen'],
  ['wx:3', '📅 Im Kalender steht beim gewählten Tag das Wetter (z. B. ☀️ 8°/2°)'],
  ['vis:1', '✂️ Termin: nur noch „Für wen?“ + ein Schalter (kein doppeltes „Wer sieht das?“ / „Für mich ausblenden“ mehr)'],
  ['vis:2', '🔒 Für wen = ich → „Nur ich sehe das“ · Für wen = Frau → „Nur sie sieht das“'],
  ['ota:1', '✨ Dieses Update kam von selbst: unten „Update ist da“ – ohne APK, ohne Installieren'],
  ['ota:2', '🔄 Tippen auf den Hinweis startet neu, alle Daten sind noch da'],
  ['g:add', '🌱 Mehr → Garten & Pflanzen: Pflanze aus der Liste hinzufügen (Gießen/Düngen ist voreingestellt)'],
  ['g:water', '💧 „Gegossen“ abhaken – nächster Termin rückt weiter, oben im Kalender steht, was fällig ist'],
  ['g:sync', '👫 Deine Frau sieht dieselben Pflanzen, wer gießt, hakt für beide ab'],
  ['g:cal', '📅 Kalender: was diesen Monat gesät, gepflanzt und geerntet wird + Gartenaufgaben'],
  ['g:lex', '📖 Lexikon: Pflanze suchen, Pflegetipps lesen, „Zu unseren Pflanzen“']
];
S.testl = store('fm_testliste') || {};
const testDone = () => TESTLISTE.filter(([k]) => S.testl[k] && S.testl[k].st).length;
function testReport(){
  const st = k => (S.testl[k] || {}).st;
  return `Familien-Multiversum DEV 1.${APP_BUILD} – Testliste (${testDone()}/${TESTLISTE.length})\n` + TESTLISTE.map(([k, t]) => `${st(k) === 'ok' ? '✓' : st(k) === 'bad' ? '✗' : '○'} ${t}${(S.testl[k] || {}).note ? '\n   → ' + S.testl[k].note : ''}`).join('\n');
}
function openTestList(){
  const done = testDone(), sc = $('#sheet').classList.contains('on') ? $('#sheet').scrollTop : 0;
  openSheet(`<h2 style="margin:0 0 4px">🧪 Testliste DEV 1.${APP_BUILD || '–'}</h2><p class="muted" style="font-size:13px;margin:0 0 8px">${done}/${TESTLISTE.length} getestet. ✓ = funktioniert, ✗ = Fehler (mit Notiz). Nochmal tippen nimmt das Häkchen weg.</p>
    ${TESTLISTE.map(([k, t]) => { const x = S.testl[k] || {}; return `<div class="tl-row ${x.st || ''}"><span>${esc(t)}${x.note ? `<small>${esc(x.note)}</small>` : ''}</span><span class="tl-b"><button data-ok="${k}" class="${x.st === 'ok' ? 'on' : ''}" aria-label="funktioniert">✓</button><button data-bad="${k}" class="${x.st === 'bad' ? 'on' : ''}" aria-label="Fehler">✗</button></span></div>`; }).join('')}
    <div class="btns" style="margin-top:12px"><button class="btn pri" id="tl-copy">Bericht kopieren</button><button class="btn" id="tl-close">Fertig</button></div>
    <p class="muted" style="font-size:12px;margin:6px 2px 0">Den kopierten Bericht einfach an Claude schicken.</p>`);
  $('#sheet').scrollTop = sc;
  const save = () => { store('fm_testliste', S.testl); renderHints(); };
  $$('#sheet [data-ok]').forEach(b => b.onclick = () => { const k = b.dataset.ok; if((S.testl[k] || {}).st === 'ok') delete S.testl[k]; else S.testl[k] = {st:'ok'}; haptic(); save(); openTestList(); });
  $$('#sheet [data-bad]').forEach(b => b.onclick = () => {
    const k = b.dataset.bad, t = (TESTLISTE.find(x => x[0] === k) || [])[1];
    openSheet(`<h2 style="margin:0 0 6px">✗ Fehler notieren</h2><p style="margin:0 0 6px"><b>${esc(t)}</b></p><textarea id="tl-note" rows="4" placeholder="Was ist passiert? Was hast du erwartet?">${esc((S.testl[k] || {}).note || '')}</textarea>
      <div class="btns" style="margin-top:8px"><button class="btn pri" id="tl-go">Speichern</button><button class="btn" id="tl-x">Zurück</button></div>
      ${(S.testl[k] || {}).st === 'bad' ? '<div class="btns" style="margin-top:8px"><button class="btn" id="tl-rm">Markierung entfernen</button></div>' : ''}`);
    $('#tl-x').onclick = openTestList;
    if($('#tl-rm')) $('#tl-rm').onclick = () => { delete S.testl[k]; save(); openTestList(); };
    $('#tl-go').onclick = () => { S.testl[k] = {st:'bad', note:$('#tl-note').value.trim()}; haptic(); save(); openTestList(); };
  });
  $('#tl-close').onclick = closeSheet;
  $('#tl-copy').onclick = async () => { const r = testReport(); try{ await navigator.clipboard.writeText(r); toast('Kopiert – jetzt an Claude schicken'); }catch(e){ try{ await navigator.share({text:r}); }catch(_){ toast('Kopieren nicht möglich'); } } };
}

/* ===== Test-App (dev-Zweig) ===== */
if(APP_DEV){
  document.documentElement.classList.add('devapp');
  const b = document.createElement('div'); b.id = 'devband'; b.textContent = 'DEV'; b.title = 'Test-App – Änderungen hier zuerst ausprobieren';
  document.body.appendChild(b);
  setInterval(() => { const el = $('#upd-info'); if(el && !/DEV/.test(el.innerHTML)) el.insertAdjacentHTML('beforeend', ' · <b style="color:#ff8a00">DEV</b>'); }, 1500);
}

/* ================= Start ================= */
$('#logo').src = 'icon.svg';
$('#logo').onerror = () => { $('#logo').style.display = 'none'; };
applyColors();
S.sel = todayStr(); { const d = new Date(); S.month = [d.getFullYear(), d.getMonth()]; }
renderAll(); renderBadges(); renderSyncBadge();
// Um Mitternacht / nach längerer Pause "Heute" aktualisieren
document.addEventListener('visibilitychange', () => { if(!document.hidden) renderStats(); });
setTimeout(() => checkUpdate(false), 2500);
// Wetter für Kalender & Hinweise im Hintergrund laden (höchstens alle 30 Minuten)
const wxBg = () => loadWx(WX_HOME).then(() => { if(S.view === 'cal') renderAll(); }).catch(() => {});
setTimeout(wxBg, 1500); document.addEventListener('visibilitychange', () => { if(!document.hidden) wxBg(); });
// App ist sauber gestartet → automatisches Update behalten (sonst springt die App von selbst auf die vorige Version zurück)
if(NATIVE && plug('CapacitorUpdater')) plug('CapacitorUpdater').notifyAppReady().catch(() => {});
// Beim Zurückkehren in die App (höchstens alle 30 Minuten) nach Updates schauen
{ let _lastUpd = Date.now(); document.addEventListener('visibilitychange', () => { if(!document.hidden && Date.now() - _lastUpd > 30 * 60000){ _lastUpd = Date.now(); checkUpdate(false); } }); }
setTimeout(async () => { if(SY.token){ await syncRefreshToken(); syncNow(false); } }, 1500);
setTimeout(() => { const t = store('fm_muellfetch'); if(S.waste.auto || !S.muellSrc) if(!t || Date.now() - t > 2 * 864e5) fetchMuell(false); }, 3500);
if(NATIVE){
  setTimeout(async () => { if(S.cfg.notify) await askNotify(false); scheduleReminders(); }, 1200);
  { const t = store('fm_lastbk'); if(!t || ymd(new Date(t)) !== todayStr()) setTimeout(() => writeBackup(false), 4000); }
}
