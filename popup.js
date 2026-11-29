const $ = id => document.getElementById(id);
let settings, tab, info = null;

const slug = r => ({ 'AAA': 'r-aaa', 'AA': 'r-aa', 'AA Large': 'r-large', 'Low': 'r-low' }[r]);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function toast(text) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = text;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 1700);
}

function undoToast(text, onUndo) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = '<span></span> <button class="undo">Undo</button>';
  t.firstChild.textContent = text;
  t.querySelector('.undo').addEventListener('click', () => { t.remove(); onUndo(); });
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 4000);
}

async function save(patch) {
  settings = await HLX.saveSettings(patch);
  render();
}

async function refreshInfo(delay = 0) {
  if (!tab || !/^(https?|file):/.test(tab.url || '')) return;
  if (delay) await new Promise(r => setTimeout(r, delay));
  try { info = await HLX.sendToTab(tab.id, { type: 'pageInfo' }); } catch (e) { info = null; }
  render();
}

// Contrast of text on top of a highlight color, using the current settings and page colors.
function evaluate(color) {
  const bg = (info && info.bg) || [255, 255, 255];
  const fg = (info && info.fg) || [17, 17, 17];
  const rgb = HLX.hexToRgb(color);
  const shown = settings.style === 'underline' ? bg : HLX.blend(rgb, settings.opacity, bg);
  const textHex = settings.textMode === 'auto' && settings.style !== 'underline' ? HLX.bestTextColor(shown) : HLX.rgbToHex(fg);
  const ratio = HLX.contrast(HLX.hexToRgb(textHex), shown);
  return { ratio, rating: HLX.rating(ratio), text: textHex, shown: HLX.rgbToHex(shown) };
}

async function setActive(color, name) {
  const patch = { activeColor: color };
  if (!settings.palette.some(p => p.color.toUpperCase() === color.toUpperCase())) {
    patch.palette = settings.palette.concat({ color, name: name || color });
  }
  await save(patch);
  if (info && info.hasSelection) await highlight();
}

async function highlight() {
  if (!tab) return;
  try {
    const r = await HLX.sendToTab(tab.id, { type: 'highlight', color: settings.activeColor });
    if (r && r.ok) { toast('Highlighted ✓'); await refreshInfo(); }
    else toast((r && r.error) || 'Select text on the page first.');
  } catch (e) { toast('Cannot highlight on this page.'); }
}

function copy(text, msg) {
  navigator.clipboard.writeText(text).then(() => toast(msg || 'Copied'), () => toast('Copy failed'));
}

// ---------- render ----------
function renderSite() {
  const bar = $('sitebar');
  if (!info) { bar.hidden = true; return; }
  bar.hidden = false;
  const host = info.host || 'this page';
  const on = HLX.siteEnabled(settings, info.host || '');
  $('siteDot').className = 'site-dot' + (on ? '' : ' off');
  $('siteText').textContent = (on ? 'On' : 'Off') + ' for ' + host;
  const btn = $('siteToggle');
  btn.hidden = !settings.enabled || !info.host;
  btn.textContent = on ? 'Turn off here' : 'Turn on here';
}

function renderSuggested() {
  const inPalette = new Set(settings.palette.map(p => p.color.toUpperCase()));
  const all = settings.palette.map(p => ({ ...p, own: true }))
    .concat(HLX.CANDIDATES.filter(c => !inPalette.has(c.color.toUpperCase())).map(c => ({ ...c, own: false })));
  const scored = all.map(p => ({ ...p, ev: evaluate(p.color) }))
    .sort((a, b) => (b.ev.ratio >= 4.5) - (a.ev.ratio >= 4.5) || (b.own - a.own) || b.ev.ratio - a.ev.ratio);
  const top = scored.slice(0, 4);
  const fresh = scored.find(p => !p.own && p.ev.ratio >= 4.5);
  if (fresh && !top.some(p => !p.own)) top[3] = fresh;
  const box = $('suggested');
  box.innerHTML = '';
  top.forEach(p => {
    const b = document.createElement('button');
    b.className = 'sug';
    b.title = `${p.name} — contrast ${p.ev.ratio.toFixed(1)}:1 (${p.ev.rating})${p.own ? '' : ' — click to add'}`;
    b.innerHTML = `<span class="chip" style="background:${p.ev.shown};color:${p.ev.text}">Aa</span>
      <span class="meta">${p.ev.ratio.toFixed(1)}:1 · ${p.ev.rating}</span>${p.own ? '' : '<span class="new">+ new</span>'}`;
    b.addEventListener('click', () => setActive(p.color, p.name));
    box.appendChild(b);
  });
}

function renderPalette() {
  const box = $('palette');
  box.innerHTML = '';
  settings.palette.forEach((p, i) => {
    const b = document.createElement('button');
    b.className = 'sw' + (p.color.toUpperCase() === settings.activeColor.toUpperCase() ? ' active' : '');
    b.style.background = p.color;
    b.dataset.name = p.name;
    b.title = p.name;
    b.addEventListener('click', () => setActive(p.color));
    b.addEventListener('dblclick', () => {
      $('optsDetails').open = true;
      $('newColor').value = p.color.toLowerCase();
      $('newName').value = p.name;
      $('addColor').textContent = 'Save';
      $('newName').focus();
    });
    b.addEventListener('contextmenu', async e => {
      e.preventDefault();
      if (settings.palette.length <= 1) return toast('Keep at least one color.');
      const before = settings.palette.slice(), beforeActive = settings.activeColor;
      const pal = settings.palette.filter((_, j) => j !== i);
      const patch = { palette: pal };
      if (p.color.toUpperCase() === settings.activeColor.toUpperCase()) patch.activeColor = pal[0].color;
      await save(patch);
      undoToast(`Removed "${p.name}"`, () => save({ palette: before, activeColor: beforeActive }));
    });
    box.appendChild(b);
  });
}

function renderPreview() {
  const m = $('previewMark');
  const bg = (info && info.bg) || [255, 255, 255];
  const fg = (info && info.fg) || [17, 17, 17];
  $('preview').style.background = HLX.rgbToHex(bg);
  $('preview').style.color = HLX.rgbToHex(fg);
  const ev = evaluate(settings.activeColor);
  const rgb = HLX.hexToRgb(settings.activeColor);
  m.style.background = settings.style === 'underline' ? 'transparent' : `rgba(${rgb.join(',')},${settings.opacity})`;
  m.style.color = ev.text;
  m.style.textDecoration = settings.style === 'fill' ? 'none' : `underline ${settings.activeColor}`;
  m.style.textDecorationThickness = '0.18em';
  m.style.textUnderlineOffset = '0.15em';
  $('ratioVal').textContent = `Contrast ${ev.ratio.toFixed(2)}:1 — ${HLX.colorName(settings, settings.activeColor)}`;
  $('ratioBadge').textContent = ev.rating;
  $('ratioBadge').className = 'badge ' + slug(ev.rating);
}

function renderOptions() {
  $('enabled').checked = settings.enabled;
  $('opacity').value = settings.opacity;
  $('opacityVal').textContent = Math.round(settings.opacity * 100) + '%';
  $('showToolbar').checked = settings.showToolbar;
  $('autoWords').checked = settings.autoWords;
  $('autoPhrases').checked = settings.autoPhrases;
  $('writerCheck').checked = settings.writerCheck;
  document.querySelectorAll('.seg').forEach(seg => {
    seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', settings[seg.dataset.key] === b.dataset.val));
  });
}

function renderAuto() {
  const a = info && info.auto;
  $('cWords').textContent = a ? a.words : 0;
  $('cPhrases').textContent = a ? a.phrases : 0;
  $('cWeak').textContent = a ? a.weak : 0;
  const box = $('levels');
  box.innerHTML = '';
  if (!a || !settings.autoWords) { $('levelNote').textContent = 'Turn on Advanced words to measure this page.'; return; }
  const max = Math.max(1, a.levels.B2, a.levels.C1, a.levels.C2);
  ['B2', 'C1', 'C2'].forEach(lv => {
    const n = a.levels[lv] || 0;
    box.insertAdjacentHTML('beforeend', `<div class="lvl"><b>${lv}</b><div class="track"><div class="fill" style="width:${n / max * 100}%;opacity:${lv === 'B2' ? .5 : lv === 'C1' ? .75 : 1}"></div></div><span>${n}</span></div>`);
  });
  const per = a.totalWords ? (a.words / a.totalWords * 1000).toFixed(1) : 0;
  const lvNote = settings.minLevel === 'B2' ? '' : ` (B2 words hidden — level set to ${settings.minLevel}+)`;
  $('levelNote').textContent = `${a.words} unique advanced words in ~${a.totalWords} words — ${per} per 1,000${lvNote}. Higher = harder text.`;
}

function renderPage() {
  const list = (info && info.list) || [];
  $('pageCount').textContent = list.length;
  $('pageEmpty').hidden = list.length > 0;
  const box = $('pageList');
  box.innerHTML = '';
  list.slice().reverse().forEach(h => {
    const row = document.createElement('div');
    row.className = 'pi';
    row.innerHTML = `<span class="bar" style="background:${h.color}"></span><span class="t" title="Scroll to it">${esc(h.text)}</span>
      <button class="icon" data-a="speak" title="Pronounce">🔊</button><button class="icon" data-a="del" title="Remove">✕</button>`;
    row.querySelector('.t').onclick = () => HLX.sendToTab(tab.id, { type: 'scrollTo', id: h.id });
    row.querySelector('[data-a=speak]').onclick = () => HLX.speak(h.text);
    row.querySelector('[data-a=del]').onclick = async () => { await HLX.sendToTab(tab.id, { type: 'remove', id: h.id }); refreshInfo(); };
    box.appendChild(row);
  });
  $('clearPage').disabled = !list.length;
  $('copyPage').disabled = !list.length;
}

function render() {
  renderSite();
  renderSuggested();
  renderPalette();
  renderPreview();
  renderOptions();
  renderAuto();
  renderPage();
  const hint = $('selHint');
  if (!info) hint.textContent = '';
  else if (info.hasSelection) { hint.textContent = 'Text selected — click a color'; hint.className = 'hint ok'; }
  else { hint.textContent = 'Select text on the page'; hint.className = 'hint'; }
  const usable = !!info && info.active;
  $('highlightBtn').disabled = !usable;
  $('eraseBtn').disabled = !usable;
}

// ---------- init ----------
async function init() {
  settings = await HLX.getSettings();
  [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  $('starLink').href = HLX.REPO_URL;
  await refreshInfo();
  if (!info) {
    $('notice').hidden = false;
    $('notice').textContent = 'Highlighting is not available on this page (browser pages, the Web Store, or file pages without access). Settings still apply everywhere else.';
    render();
  }

  document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b));
    document.querySelectorAll('.tab').forEach(t => { t.hidden = t.id !== 'tab-' + b.dataset.tab; });
    try { localStorage.setItem('hlxTab', b.dataset.tab); } catch (e) {}
  }));
  try { const t = localStorage.getItem('hlxTab'); if (t) document.querySelector(`.tabs button[data-tab="${t}"]`).click(); } catch (e) {}

  $('enabled').addEventListener('change', async e => { await save({ enabled: e.target.checked }); refreshInfo(300); });
  $('siteToggle').addEventListener('click', async () => {
    const host = info.host.replace(/^www\./, '');
    const on = HLX.siteEnabled(settings, info.host);
    if (settings.siteMode === 'only') {
      const list = (settings.allowedSites || []).filter(d => !HLX.hostMatches(info.host, d));
      await save({ allowedSites: on ? list : list.concat(host) });
    } else {
      const list = (settings.blockedSites || []).filter(d => !HLX.hostMatches(info.host, d));
      await save({ blockedSites: on ? list.concat(host) : list });
    }
    refreshInfo(300);
  });
  $('opacity').addEventListener('input', e => save({ opacity: Number(e.target.value) }));
  $('showToolbar').addEventListener('change', e => save({ showToolbar: e.target.checked }));
  ['autoWords', 'autoPhrases', 'writerCheck'].forEach(k =>
    $(k).addEventListener('change', async e => { await save({ [k]: e.target.checked }); refreshInfo(500); }));
  document.querySelectorAll('.seg').forEach(seg => seg.addEventListener('click', async e => {
    const b = e.target.closest('button');
    if (!b) return;
    await save({ [seg.dataset.key]: b.dataset.val });
    if (seg.dataset.key === 'minLevel' || seg.dataset.key === 'siteMode') refreshInfo(500);
  }));
  $('addColor').addEventListener('click', async () => {
    const color = $('newColor').value.toUpperCase();
    if (HLX.isReserved(color)) return toast('That color is reserved for auto-select.');
    const name = ($('newName').value.trim() || color).slice(0, 24);
    const i = settings.palette.findIndex(p => p.color.toUpperCase() === color);
    if (i >= 0) {
      const pal = settings.palette.slice();
      pal[i] = { color: pal[i].color, name };
      await save({ palette: pal, activeColor: pal[i].color });
      toast('Color renamed');
    } else {
      await save({ palette: settings.palette.concat({ color, name }), activeColor: color });
      toast('Color added');
    }
    $('newName').value = '';
    $('addColor').textContent = 'Add';
  });
  $('highlightBtn').addEventListener('click', highlight);
  $('eraseBtn').addEventListener('click', async () => {
    const r = await HLX.sendToTab(tab.id, { type: 'eraseSelection' });
    toast(r && r.removed ? `Removed ${r.removed} highlight${r.removed === 1 ? '' : 's'}` : 'Select text that contains highlights first.');
    refreshInfo();
  });

  document.querySelectorAll('[data-prompt]').forEach(b => b.addEventListener('click', () => {
    const [src, lang] = b.dataset.prompt.split('-');
    let items = [];
    if (src === 'auto') {
      const a = info && info.auto;
      items = a ? a.wordList.concat(a.phraseList) : [];
      if (!items.length) return toast('Turn on Advanced words or phrases first.');
    } else {
      items = ((info && info.list) || []).map(h => ({ text: h.text, ctx: h.ctx }));
      if (!items.length) return toast('No highlights on this page yet.');
    }
    copy(HLX.buildPrompt(lang, items, settings), `${lang === 'bn' ? 'Bangla' : 'English'} prompt copied — paste it into your AI chat`);
  }));
  $('copyPage').addEventListener('click', () => copy(((info && info.list) || []).map(h => h.text).join(settings.separator || '; ')));

  let clearArmed = false;
  $('clearPage').addEventListener('click', async () => {
    if (!clearArmed) {
      clearArmed = true;
      $('clearPage').textContent = 'Click again to confirm';
      setTimeout(() => { clearArmed = false; $('clearPage').textContent = 'Clear page'; }, 3000);
      return;
    }
    clearArmed = false;
    $('clearPage').textContent = 'Clear page';
    await HLX.sendToTab(tab.id, { type: 'clearPage' });
    refreshInfo();
  });
  $('openCollection').addEventListener('click', () => chrome.runtime.openOptionsPage());
}

init();
