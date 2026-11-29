const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LV_COLORS = { B2: '#66D9E8', C1: '#1098AD', C2: '#0B7285' };

let settings, mine = [], autoPages = [], words = [], phrases = [];
const state = { colors: new Set(), levels: new Set(), site: '', q: '', listKind: 'mine', listQ: '' };

function toast(t) {
  const d = document.createElement('div');
  d.className = 'toast';
  d.textContent = t;
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 1800);
}
const copy = (text, msg) => navigator.clipboard.writeText(text).then(() => toast(msg || 'Copied'), () => toast('Copy failed'));
const pageId = key => key.replace(/^(hl|auto):/, '');
const hostOf = url => { try { return new URL(url).hostname; } catch (e) { return ''; } };

// ---------- data ----------
async function loadAll() {
  const data = await chrome.storage.local.get(null);
  settings = Object.assign({}, HLX.DEFAULT_SETTINGS, data.settings || {});
  mine = [];
  autoPages = [];
  for (const [key, val] of Object.entries(data)) {
    if (key.startsWith('hl:') && Array.isArray(val)) val.forEach(h => mine.push({ ...h, key }));
    if (key.startsWith('auto:') && val && typeof val === 'object') autoPages.push({ ...val, key });
  }
  mine.sort((a, b) => (a.created || 0) - (b.created || 0));
  autoPages.sort((a, b) => (a.ts || 0) - (b.ts || 0));
  aggregate();
}

function aggregate(site) {
  const ignored = new Set((settings.ignoredWords || []).map(w => w.toLowerCase()));
  const agg = (field) => {
    const map = new Map();
    autoPages.forEach(p => {
      if (site && pageId(p.key) !== site) return;
      (p[field] || []).forEach(w => {
        const k = String(w.t).toLowerCase();
        if (field === 'words' && ignored.has(k)) return;
        if (!map.has(k)) map.set(k, { text: w.t, lv: w.lv || '', n: 0, ctx: w.ctx || '', pages: new Set(), first: p });
        const e = map.get(k);
        e.n += w.n || 1;
        e.pages.add(p.key);
      });
    });
    return [...map.values()];
  };
  words = agg('words');
  phrases = agg('phrases');
}

// ---------- filters ----------
function filteredMine() {
  const q = state.q.toLowerCase();
  return mine.filter(h =>
    (!state.colors.size || state.colors.has(h.color.toUpperCase())) &&
    (!state.site || pageId(h.key) === state.site) &&
    (!q || h.text.toLowerCase().includes(q)));
}
function filteredAuto(list, isWords) {
  const q = state.q.toLowerCase();
  return list.filter(w =>
    (!isWords || !state.levels.size || state.levels.has(w.lv)) &&
    (!state.site || [...w.pages].some(k => pageId(k) === state.site)) &&
    (!q || w.text.toLowerCase().includes(q)));
}

function sep() { return (settings.separator || '; ').replace(/\\n/g, '\n').replace(/\\t/g, '\t'); }
function uniq(list) {
  if (!settings.uniqueOnly) return list;
  const seen = new Set();
  return list.filter(t => { const k = t.toLowerCase().trim(); if (seen.has(k)) return false; seen.add(k); return true; });
}

function boxData() {
  const m = filteredMine();
  const w = filteredAuto(words, true);
  const p = filteredAuto(phrases, false);
  const mineText = () => {
    if (!settings.groupByColor) return uniq(m.map(h => h.text)).join(sep());
    const groups = new Map();
    m.forEach(h => { const k = h.color.toUpperCase(); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(h.text); });
    return [...groups].map(([c, t]) => `${HLX.colorName(settings, c)}: ${uniq(t).join(sep())}`).join('\n\n');
  };
  const items = {
    mine: m.map(h => ({ text: h.text, ctx: h.context || '' })),
    words: w.map(x => ({ text: x.text, ctx: x.ctx })),
    phrases: p.map(x => ({ text: x.text, ctx: x.ctx }))
  };
  const mergeKeys = [...document.querySelectorAll('[data-merge]')].filter(c => c.checked).map(c => c.dataset.merge);
  const seen = new Set();
  items.merged = mergeKeys.flatMap(k => items[k]).filter(it => { const k = it.text.toLowerCase().trim(); if (seen.has(k)) return false; seen.add(k); return true; });
  return {
    items,
    text: {
      mine: mineText(),
      words: uniq(items.words.map(i => i.text)).join(sep()),
      phrases: uniq(items.phrases.map(i => i.text)).join(sep()),
      merged: items.merged.map(i => i.text).join(sep())
    }
  };
}

// ---------- render: overview ----------
function barRows(el, rows) {
  const max = Math.max(1, ...rows.map(r => r.v));
  el.innerHTML = rows.length ? rows.map(r => `<div class="brow"><span class="name" title="${esc(r.name)}">${esc(r.name)}</span>
    <div class="track"><div class="fill" style="width:${r.v / max * 100}%;background:${r.c}"></div></div><span class="v">${r.v}</span></div>`).join('')
    : '<p class="tiny">No data yet.</p>';
}

function renderOverview() {
  const pages = new Set(mine.map(h => pageId(h.key)).concat(autoPages.map(p => pageId(p.key))));
  $('stats').innerHTML = [
    { n: mine.length, l: 'My highlights', c: '#FFE066' },
    { n: words.length, l: 'Auto words found', c: 'var(--aw-bg)' },
    { n: phrases.length, l: 'Auto phrases found', c: 'var(--ap-bg)' },
    { n: pages.size, l: 'Pages', c: '#8CE99A' }
  ].map(s => `<div class="stat" style="--c:${s.c}"><div class="n">${s.n}</div><div class="l">${s.l}</div></div>`).join('');

  const counts = new Map();
  mine.forEach(h => counts.set(h.color.toUpperCase(), (counts.get(h.color.toUpperCase()) || 0) + 1));
  barRows($('chartColors'), [...counts].sort((a, b) => b[1] - a[1]).map(([c, v]) => ({ name: HLX.colorName(settings, c), v, c })));
  barRows($('chartLevels'), ['B2', 'C1', 'C2'].map(lv => ({ name: lv + (lv === 'B2' ? ' · upper-int.' : lv === 'C1' ? ' · advanced' : ' · proficient'), v: words.filter(w => w.lv === lv).length, c: LV_COLORS[lv] })));

  const top = words.slice().sort((a, b) => b.n - a.n).slice(0, 40);
  $('topWords').innerHTML = top.length ? top.map(w => `<span data-w="${esc(w.text)}" title="Seen ${w.n}× on ${w.pages.size} page(s) — click to hear">${esc(w.text)}<small>${w.lv}</small></span>`).join('')
    : '<p class="tiny">Turn on Auto-select → Advanced words in the popup, then browse news, research or blogs.</p>';
  $('topWords').querySelectorAll('span').forEach(s => s.onclick = () => HLX.speak(s.dataset.w));

  $('recent').innerHTML = mine.slice(-8).reverse().map(h => `<div class="r"><mark style="background:${h.color}">${esc(h.text.slice(0, 80))}</mark>
    <span class="src">${esc(h.title || hostOf(h.url))}</span></div>`).join('') || '<p class="tiny">No highlights yet.</p>';
}

// ---------- render: boxes ----------
function renderFilters() {
  const counts = new Map();
  mine.forEach(h => counts.set(h.color.toUpperCase(), (counts.get(h.color.toUpperCase()) || 0) + 1));
  const colors = settings.palette.map(p => p.color.toUpperCase());
  counts.forEach((_, c) => { if (!colors.includes(c)) colors.push(c); });
  const cf = $('colorFilters');
  cf.innerHTML = `<button class="chip plain${state.colors.size ? '' : ' on'}" data-c="">All <span class="n">${mine.length}</span></button>` +
    colors.map(c => `<button class="chip${state.colors.has(c) ? ' on' : ''}" data-c="${c}"><span class="d" style="background:${c}"></span>${esc(HLX.colorName(settings, c))} <span class="n">${counts.get(c) || 0}</span></button>`).join('');
  cf.querySelectorAll('.chip').forEach(b => b.onclick = () => {
    const c = b.dataset.c;
    if (!c) state.colors.clear(); else state.colors.has(c) ? state.colors.delete(c) : state.colors.add(c);
    render();
  });

  const lf = $('levelFilters');
  lf.innerHTML = `<button class="chip plain${state.levels.size ? '' : ' on'}" data-l="">All</button>` +
    ['B2', 'C1', 'C2'].map(l => `<button class="chip${state.levels.has(l) ? ' on' : ''}" data-l="${l}"><span class="d" style="background:${LV_COLORS[l]}"></span>${l} <span class="n">${words.filter(w => w.lv === l).length}</span></button>`).join('');
  lf.querySelectorAll('.chip').forEach(b => b.onclick = () => {
    const l = b.dataset.l;
    if (!l) state.levels.clear(); else state.levels.has(l) ? state.levels.delete(l) : state.levels.add(l);
    render();
  });

  const pages = new Map();
  mine.forEach(h => { const id = pageId(h.key); if (!pages.has(id)) pages.set(id, { title: h.title, url: h.url, n: 0 }); pages.get(id).n++; });
  autoPages.forEach(p => { const id = pageId(p.key); if (!pages.has(id)) pages.set(id, { title: p.title, url: p.url, n: 0 }); });
  const sel = $('siteFilter');
  sel.innerHTML = '<option value="">All pages</option>' + [...pages].map(([id, p]) =>
    `<option value="${esc(id)}">${esc((p.title || hostOf(p.url)).slice(0, 70))} — ${esc(hostOf(p.url))}</option>`).join('');
  if (!pages.has(state.site)) state.site = '';
  sel.value = state.site;
}

function renderBoxes() {
  const d = boxData();
  document.querySelectorAll('.box').forEach(box => {
    const k = box.dataset.box;
    box.querySelector('textarea').value = d.text[k];
    box.querySelector('textarea').placeholder = k === 'mine' ? 'Your highlighted words appear here.'
      : k === 'merged' ? 'Choose which lists to merge above.' : 'Turn on Auto-select in the popup and browse some pages.';
    box.querySelector('[data-count]').textContent = d.items[k].length;
    const acts = box.querySelector('.box-actions');
    acts.innerHTML = `<button class="ghost" data-a="copy">Copy</button>
      <button class="ghost" data-a="en">📘 AI Dictionary</button>
      <button class="ghost bn" data-a="bn">🇧🇩 AI Translation · বাংলা</button>
      <button class="ghost" data-a="dl">Download</button>`;
    acts.querySelector('[data-a=copy]').onclick = () => copy(d.text[k]);
    acts.querySelector('[data-a=dl]').onclick = () => download(`${k}-words.txt`, d.text[k], 'text/plain');
    ['en', 'bn'].forEach(lang => acts.querySelector(`[data-a=${lang}]`).onclick = () => {
      if (!d.items[k].length) return toast('This box is empty.');
      copy(HLX.buildPrompt(lang, d.items[k], settings), `${lang === 'bn' ? 'AI Translation (Bangla)' : 'AI Dictionary'} copied — paste into ChatGPT, Claude or Gemini`);
    });
  });
}

// ---------- render: list ----------
function renderList() {
  const list = $('list');
  list.innerHTML = '';
  const q = state.listQ.toLowerCase();
  let items;
  if (state.listKind === 'mine') items = mine.filter(h => !q || h.text.toLowerCase().includes(q)).slice().reverse();
  else items = (state.listKind === 'words' ? words : phrases).filter(w => !q || w.text.toLowerCase().includes(q)).sort((a, b) => b.n - a.n);
  $('empty').hidden = items.length > 0;
  $('bulkDelete').disabled = !items.length;
  state.shown = items;

  items.slice(0, 500).forEach(h => {
    const row = document.createElement('div');
    row.className = 'item';
    const promptBtns = `<button class="icon" data-a="speak" title="Pronounce">🔊</button>
      <button class="icon" data-a="en" title="AI Dictionary — copy a dictionary request for this word">📘</button>
      <button class="icon bn" data-a="bn" title="AI Translation (Bangla) — copy a Bangla dictionary request for this word">বা</button>`;
    if (state.listKind === 'mine') {
      const opts = settings.palette.map(p => `<option value="${p.color}" ${p.color.toUpperCase() === h.color.toUpperCase() ? 'selected' : ''}>${esc(p.name)}</option>`).join('');
      const custom = settings.palette.some(p => p.color.toUpperCase() === h.color.toUpperCase()) ? '' : `<option value="${h.color}" selected>${esc(h.color)}</option>`;
      row.innerHTML = `<span class="bar" style="background:${h.color}"></span>
        <div><div class="text"><mark style="background:${h.color}">${esc(h.text)}</mark>${h.level ? `<span class="lv">${h.level}</span>` : ''}</div>
        ${h.context && h.context !== h.text ? `<div class="ctx">“${esc(h.context.slice(0, 240))}”</div>` : ''}
        <div class="src"><a href="${esc(h.url)}" target="_blank" rel="noopener">${esc(h.title || hostOf(h.url))}</a> · ${new Date(h.created || 0).toLocaleDateString()}</div></div>
        <div class="acts"><select title="Change color">${custom}${opts}</select>${promptBtns}<button class="icon" data-a="del" title="Delete">✕</button></div>`;
      row.querySelector('select').onchange = e => updateHighlight(h, { color: e.target.value });
      row.querySelector('[data-a=del]').onclick = () => updateHighlight(h, null);
    } else {
      const isW = state.listKind === 'words';
      const st = isW ? 'background:var(--aw-bg);border-bottom:2px dotted var(--aw-line)' : 'background:var(--ap-bg);border-bottom:2px dashed var(--ap-line)';
      row.innerHTML = `<span class="bar" style="background:${isW ? 'var(--aw-bg)' : 'var(--ap-bg)'}"></span>
        <div><div class="text"><mark style="${st}">${esc(h.text)}</mark>${h.lv ? `<span class="lv">${h.lv}</span>` : ''}<span class="lv">${h.n}× · ${h.pages.size} page${h.pages.size === 1 ? '' : 's'}</span></div>
        ${h.ctx ? `<div class="ctx">“${esc(h.ctx.slice(0, 240))}”</div>` : ''}
        <div class="src"><a href="${esc(h.first.url)}" target="_blank" rel="noopener">${esc(h.first.title || hostOf(h.first.url))}</a></div></div>
        <div class="acts">${promptBtns}${isW ? '<button class="icon" data-a="ignore" title="Never auto-mark this word">Ignore</button>' : ''}<button class="icon" data-a="del" title="Remove from history">✕</button></div>`;
      row.querySelector('[data-a=del]').onclick = () => removeAuto([h]);
      const ig = row.querySelector('[data-a=ignore]');
      if (ig) ig.onclick = () => HLX.saveSettings({ ignoredWords: [...new Set([...(settings.ignoredWords || []), h.text.toLowerCase()])] }).then(() => toast(`"${h.text}" will no longer be marked`));
    }
    row.querySelector('[data-a=speak]').onclick = () => HLX.speak(h.text);
    ['en', 'bn'].forEach(lang => row.querySelector(`[data-a=${lang}]`).onclick = () =>
      copy(HLX.buildPrompt(lang, [{ text: h.text, ctx: h.context || h.ctx || '' }], settings), 'Prompt copied'));
    list.appendChild(row);
  });
}

async function updateHighlight(h, patch) {
  const r = await chrome.storage.local.get(h.key);
  let arr = Array.isArray(r[h.key]) ? r[h.key] : [];
  arr = patch === null ? arr.filter(x => x.id !== h.id) : arr.map(x => x.id === h.id ? { ...x, ...patch } : x);
  if (arr.length) await chrome.storage.local.set({ [h.key]: arr });
  else await chrome.storage.local.remove(h.key);
}

async function removeAuto(entries) {
  const kind = state.listKind === 'words' ? 'words' : 'phrases';
  const drop = new Set(entries.map(e => e.text.toLowerCase()));
  const updates = {};
  autoPages.forEach(p => {
    const before = (p[kind] || []).length;
    const next = (p[kind] || []).filter(w => !drop.has(String(w.t).toLowerCase()));
    if (next.length !== before) { const { key, ...rest } = p; updates[key] = { ...rest, [kind]: next }; }
  });
  await chrome.storage.local.set(updates);
}

// ---------- render: settings ----------
function renderSettings() {
  document.querySelectorAll('#tab-settings .seg').forEach(seg =>
    seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', settings[seg.dataset.key] === b.dataset.val)));
  document.querySelectorAll('[data-bool]').forEach(c => { c.checked = !!settings[c.dataset.bool]; });
  const lv = Array.isArray(settings.levels) && settings.levels.length ? settings.levels : ['B2', 'C1', 'C2'];
  document.querySelectorAll('[data-level]').forEach(c => { c.checked = lv.includes(c.dataset.level); });
  const only = settings.siteMode === 'only';
  $('sitesLabel').textContent = only ? 'Allowed sites — the extension runs only here (one per line)' : 'Blocked sites — the extension never runs here (one per line)';
  if (document.activeElement !== $('sites')) $('sites').value = (only ? settings.allowedSites : settings.blockedSites).join('\n');
  if (document.activeElement !== $('ignored')) $('ignored').value = (settings.ignoredWords || []).join('\n');
  if (document.activeElement !== $('promptEn')) $('promptEn').value = settings.promptEn || HLX.PROMPT_EN;
  if (document.activeElement !== $('promptBn')) $('promptBn').value = settings.promptBn || HLX.PROMPT_BN;
  $('listInfo').textContent = `Built-in lists: ${globalThis.HLX_WORDS ? HLX_WORDS.count : 0} advanced words, ${globalThis.HLX_WORDS ? HLX_WORDS.PHRASES.length : 0} phrases, ${globalThis.HLX_WORDS ? HLX_WORDS.WEAK.length : 0} writer-check patterns.`;
}

function render() {
  HLX.applyAutoCssVars(settings);
  aggregate();
  renderOverview();
  renderFilters();
  renderBoxes();
  renderList();
  renderSettings();
  $('summary').textContent = `${mine.length} highlights · ${words.length} auto words · ${phrases.length} phrases — saved only in this browser`;
}

// ---------- init ----------
async function init() {
  await loadAll();
  $('starBtn').href = HLX.REPO_URL;
  $('repoLink').href = HLX.REPO_URL;
  $('guideBtn').href = HLX.GUIDE_URL;
  $('versionInfo').textContent = `Installed version: ${chrome.runtime.getManifest().version}`;
  $('separator').value = settings.separator;
  $('groupByColor').checked = settings.groupByColor;
  $('uniqueOnly').checked = settings.uniqueOnly;
  $('includeContext').checked = settings.includeContext;
  render();

  document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b));
    document.querySelectorAll('.tab').forEach(t => { t.hidden = t.id !== 'tab-' + b.dataset.tab; });
    try { localStorage.setItem('hlxDashTab', b.dataset.tab); } catch (e) {}
  }));
  try { const t = localStorage.getItem('hlxDashTab'); if (t) document.querySelector(`.tabs button[data-tab="${t}"]`).click(); } catch (e) {}

  $('siteFilter').onchange = e => { state.site = e.target.value; render(); };
  $('search').oninput = e => { state.q = e.target.value; renderBoxes(); };
  $('separator').oninput = e => HLX.saveSettings({ separator: e.target.value });
  ['groupByColor', 'uniqueOnly', 'includeContext'].forEach(k => $(k).onchange = e => HLX.saveSettings({ [k]: e.target.checked }));
  document.querySelectorAll('[data-merge]').forEach(c => c.onchange = renderBoxes);

  document.querySelectorAll('#listKind button').forEach(b => b.onclick = () => {
    document.querySelectorAll('#listKind button').forEach(x => x.classList.toggle('on', x === b));
    state.listKind = b.dataset.kind;
    renderList();
  });
  $('listSearch').oninput = e => { state.listQ = e.target.value; renderList(); };
  armed($('bulkDelete'), 'Delete shown', async () => {
    const shown = state.shown || [];
    if (state.listKind === 'mine') {
      const byKey = new Map();
      shown.forEach(h => { if (!byKey.has(h.key)) byKey.set(h.key, new Set()); byKey.get(h.key).add(h.id); });
      const data = await chrome.storage.local.get([...byKey.keys()]);
      const set = {}, rm = [];
      byKey.forEach((ids, k) => { const next = (data[k] || []).filter(x => !ids.has(x.id)); next.length ? (set[k] = next) : rm.push(k); });
      await chrome.storage.local.set(set);
      if (rm.length) await chrome.storage.local.remove(rm);
    } else await removeAuto(shown);
    toast(`Deleted ${shown.length}`);
  });

  // settings
  document.querySelectorAll('#tab-settings .seg').forEach(seg => seg.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) HLX.saveSettings({ [seg.dataset.key]: b.dataset.val });
  }));
  document.querySelectorAll('[data-bool]').forEach(c => c.onchange = () => HLX.saveSettings({ [c.dataset.bool]: c.checked }));
  document.querySelectorAll('[data-level]').forEach(c => c.onchange = () => {
    let next = [...document.querySelectorAll('[data-level]')].filter(x => x.checked).map(x => x.dataset.level);
    if (!next.length) { next = ['B2', 'C1', 'C2']; toast('At least one level is needed — all levels selected'); }
    HLX.saveSettings({ levels: next });
  });
  const lines = v => [...new Set(v.split(/[\n,]+/).map(s => s.trim().toLowerCase()).filter(Boolean))];
  $('saveSites').onclick = async () => {
    const list = lines($('sites').value).map(s => s.replace(/^https?:\/\//, '').replace(/\/.*$/, ''));
    await HLX.saveSettings(settings.siteMode === 'only' ? { allowedSites: list } : { blockedSites: list });
    toast('Sites saved');
  };
  $('saveIgnored').onclick = async () => { await HLX.saveSettings({ ignoredWords: lines($('ignored').value) }); toast('Ignored words saved'); };
  $('savePrompts').onclick = async () => {
    const en = $('promptEn').value.trim(), bn = $('promptBn').value.trim();
    await HLX.saveSettings({ promptEn: en === HLX.PROMPT_EN.trim() ? '' : en, promptBn: bn === HLX.PROMPT_BN.trim() ? '' : bn });
    toast('Prompts saved');
  };
  $('resetPrompts').onclick = async () => {
    await HLX.saveSettings({ promptEn: '', promptBn: '' });
    $('promptEn').value = HLX.PROMPT_EN;
    $('promptBn').value = HLX.PROMPT_BN;
    toast('Prompts reset');
  };
  $('exportBtn').onclick = async () => {
    const data = await chrome.storage.local.get(null);
    download(`color-highlighter-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data, null, 2), 'application/json');
  };
  $('importFile').onchange = async e => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      const cur = await chrome.storage.local.get(null);
      const merged = {};
      for (const [k, v] of Object.entries(data)) {
        if (k === 'settings' && v && typeof v === 'object') merged.settings = Object.assign({}, cur.settings || {}, v);
        else if (k.startsWith('hl:') && Array.isArray(v)) {
          const existing = Array.isArray(cur[k]) ? cur[k] : [];
          const ids = new Set(existing.map(x => x.id));
          merged[k] = existing.concat(v.filter(x => x && x.id && x.text && !ids.has(x.id)));
        } else if (k.startsWith('auto:') && v && typeof v === 'object' && !cur[k]) merged[k] = v;
      }
      await chrome.storage.local.set(merged);
      toast('Backup imported');
    } catch (err) { toast('Could not read that file'); }
    e.target.value = '';
  };
  armed($('clearAuto'), 'Clear auto-found history', async () => {
    await chrome.storage.local.remove(autoPages.map(p => p.key));
    toast('Auto history cleared');
  });
  armed($('clearAll'), 'Delete all my highlights', async () => {
    await chrome.storage.local.remove([...new Set(mine.map(h => h.key))]);
    toast('All highlights deleted');
  });

  chrome.storage.onChanged.addListener(async (changes, area) => {
    if (area !== 'local') return;
    await loadAll();
    render();
  });
}

// Two-click confirm for destructive buttons.
function armed(btn, label, fn) {
  let on = false;
  btn.onclick = async () => {
    if (!on) {
      on = true;
      btn.textContent = 'Click again to confirm';
      setTimeout(() => { on = false; btn.textContent = label; }, 3000);
      return;
    }
    on = false;
    btn.textContent = label;
    await fn();
  };
}

function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

init();
