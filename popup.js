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
  // Transparent "no color" option: removes highlights in the selection.
  const clear = document.createElement('button');
  clear.className = 'sug clear';
  clear.title = 'Transparent — remove highlights from the selected text';
  clear.innerHTML = '<span class="chip clear-chip">Aa</span><span class="meta">No color</span>';
  clear.addEventListener('click', erase);
  box.appendChild(clear);
}

async function erase() {
  if (!tab || !info) return toast('Not available on this page.');
  try {
    const r = await HLX.sendToTab(tab.id, { type: 'eraseSelection' });
    toast(r && r.removed ? `Removed ${r.removed} highlight${r.removed === 1 ? '' : 's'}` : 'Select highlighted text on the page first.');
    refreshInfo();
  } catch (e) { toast('Not available on this page.'); }
}

function activeSites() {
  return (settings.siteMode === 'only' ? settings.allowedSites : settings.blockedSites) || [];
}

function renderSites() {
  const only = settings.siteMode === 'only';
  $('siteListLabel').textContent = only ? 'Add a site where it should run' : 'Add a site where it should NOT run';
  const list = activeSites();
  const recent = list.slice(-2).reverse();
  const box = $('recentSites');
  box.innerHTML = recent.length
    ? `<div class="tiny">Last added (${list.length} total):</div>` + recent.map(d =>
      `<div class="site-chip"><span>${esc(d)}</span><button class="icon" data-d="${esc(d)}" title="Remove">✕</button></div>`).join('')
    : `<div class="tiny">${only ? 'No sites yet — the extension is off everywhere until you add one.' : 'No blocked sites.'}</div>`;
  box.querySelectorAll('[data-d]').forEach(b => b.onclick = async () => {
    const key = only ? 'allowedSites' : 'blockedSites';
    await save({ [key]: activeSites().filter(x => x !== b.dataset.d) });
    refreshInfo(300);
  });
  $('allSitesLink').hidden = list.length <= 2;
}

function renderLevels() {
  const lv = Array.isArray(settings.levels) && settings.levels.length ? settings.levels : ['B2', 'C1', 'C2'];
  const all = lv.length === 3;
  document.querySelectorAll('#levelPick button').forEach(b =>
    b.classList.toggle('on', b.dataset.lv === 'all' ? all : (!all && lv.includes(b.dataset.lv))));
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
  $('autoEnabled').checked = settings.autoEnabled;
  $('masterRow').classList.toggle('on', settings.autoEnabled);
  $('autoModes').classList.toggle('off', !settings.autoEnabled);
  $('masterHint').textContent = settings.autoEnabled
    ? 'On — marking the modes ticked below on every page you visit.'
    : 'Off — nothing is marked automatically. Turn on to mark advanced words, phrases and weak words.';
  HLX.applyAutoCssVars(settings);
  document.querySelectorAll('.cpick').forEach(box => {
    const kind = box.dataset.kind;
    const cur = Number((settings.autoColor || {})[kind]) || 0;
    box.innerHTML = HLX.AUTO_PRESETS[kind].map((p, i) => kind === 'weak'
      ? `<button class="weak${i === cur ? ' on' : ''}" data-i="${i}" title="${p.name}" style="--c:${p.line}"></button>`
      : `<button class="${i === cur ? 'on' : ''}" data-i="${i}" title="${p.name}" style="background:${p.color}"></button>`).join('');
  });
  $('autoWords').checked = settings.autoWords;
  $('autoPhrases').checked = settings.autoPhrases;
  $('writerCheck').checked = settings.writerCheck;
  document.querySelectorAll('.seg[data-key]').forEach(seg => {
    seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', settings[seg.dataset.key] === b.dataset.val));
  });
  renderLevels();
  renderSites();
}

function renderAuto() {
  const a = info && info.auto;
  $('cWords').textContent = a ? a.words : 0;
  $('cPhrases').textContent = a ? a.phrases : 0;
  $('cWeak').textContent = a ? a.weak : 0;
  const box = $('levels');
  box.innerHTML = '';
  if (!a || !settings.autoEnabled || !settings.autoWords) { $('levelNote').textContent = 'Turn on auto-select (with Advanced words) to measure this page.'; return; }
  const max = Math.max(1, a.levels.B2, a.levels.C1, a.levels.C2);
  ['B2', 'C1', 'C2'].forEach(lv => {
    const n = a.levels[lv] || 0;
    box.insertAdjacentHTML('beforeend', `<div class="lvl"><b>${lv}</b><div class="track"><div class="fill" style="width:${n / max * 100}%;opacity:${lv === 'B2' ? .5 : lv === 'C1' ? .75 : 1}"></div></div><span>${n}</span></div>`);
  });
  const per = a.totalWords ? (a.words / a.totalWords * 1000).toFixed(1) : 0;
  const lvs = Array.isArray(settings.levels) ? settings.levels : [];
  const lvNote = lvs.length && lvs.length < 3 ? ` (showing ${lvs.join(' + ')} only)` : '';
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
  document.querySelectorAll('.cpick').forEach(box => box.addEventListener('click', async e => {
    const b = e.target.closest('button');
    if (!b) return;
    const kind = box.dataset.kind;
    const pick = HLX.AUTO_PRESETS[kind][Number(b.dataset.i)];
    if (kind !== 'weak' && settings.palette.some(p => p.color.toUpperCase() === pick.color.toUpperCase())) {
      return toast(`${pick.name} is one of your highlight colors — remove it there first.`);
    }
    await save({ autoColor: Object.assign({}, settings.autoColor, { [kind]: Number(b.dataset.i) }) });
  }));
  ['autoEnabled', 'autoWords', 'autoPhrases', 'writerCheck'].forEach(k =>
    $(k).addEventListener('change', async e => { await save({ [k]: e.target.checked }); refreshInfo(500); }));
  document.querySelectorAll('.seg[data-key]').forEach(seg => seg.addEventListener('click', async e => {
    const b = e.target.closest('button');
    if (!b) return;
    await save({ [seg.dataset.key]: b.dataset.val });
    if (seg.dataset.key === 'siteMode') refreshInfo(500);
  }));
  // Levels: "All levels" or any combination of B2 / C1 / C2.
  $('levelPick').addEventListener('click', async e => {
    const b = e.target.closest('button');
    if (!b) return;
    const cur = Array.isArray(settings.levels) && settings.levels.length ? settings.levels : ['B2', 'C1', 'C2'];
    let next;
    if (b.dataset.lv === 'all') next = ['B2', 'C1', 'C2'];
    else if (cur.length === 3) next = [b.dataset.lv];           // from "all" -> only this level
    else next = cur.includes(b.dataset.lv) ? cur.filter(x => x !== b.dataset.lv) : cur.concat(b.dataset.lv);
    if (!next.length) next = ['B2', 'C1', 'C2'];
    await save({ levels: ['B2', 'C1', 'C2'].filter(x => next.includes(x)) });
    refreshInfo(500);
  });
  const addSite = async () => {
    const d = HLX.normalizeDomain($('siteInput').value);
    if (!d) return toast('Paste a link or a domain like bbc.com');
    const key = settings.siteMode === 'only' ? 'allowedSites' : 'blockedSites';
    const list = activeSites().filter(x => x !== d);
    await save({ [key]: list.concat(d) });
    $('siteInput').value = '';
    toast(`Added ${d}`);
    refreshInfo(300);
  };
  $('siteAdd').addEventListener('click', addSite);
  $('siteInput').addEventListener('keydown', e => { if (e.key === 'Enter') addSite(); });
  $('allSitesLink').addEventListener('click', () => chrome.runtime.openOptionsPage());
  $('tipDash').addEventListener('click', () => chrome.runtime.openOptionsPage());
  $('guideLink').href = HLX.GUIDE_URL;
  $('addColor').addEventListener('click', async () => {
    const color = $('newColor').value.toUpperCase();
    if (HLX.isReserved(color, settings)) return toast('That color is used by auto-select. Pick another, or change the auto-select color.');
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
  $('eraseBtn').addEventListener('click', erase);

  document.querySelectorAll('[data-prompt]').forEach(b => b.addEventListener('click', () => {
    const [src, lang] = b.dataset.prompt.split('-');
    let items = [];
    if (src === 'auto') {
      const a = info && info.auto;
      items = a ? a.wordList.concat(a.phraseList) : [];
      if (!items.length) return toast('Turn on auto-select first.');
    } else {
      items = ((info && info.list) || []).map(h => ({ text: h.text, ctx: h.ctx }));
      if (!items.length) return toast('No highlights on this page yet.');
    }
    copy(HLX.buildPrompt(lang, items, settings), `${lang === 'bn' ? 'AI Translation (Bangla)' : 'AI Dictionary'} copied — paste it into your AI chat`);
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
