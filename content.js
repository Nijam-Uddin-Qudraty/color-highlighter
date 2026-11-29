// Color Highlighter - content script: highlight, save, restore, auto-select advanced words/phrases.
(() => {
  if (window.__hlxLoaded) return;
  window.__hlxLoaded = true;

  const HOST_ID = 'hlx-toolbar-host';
  const MARK_CLASS = 'hlx-mark';
  const AUTO_CLASS = 'hlx-auto';
  const SKIP_SELECTOR = 'script,style,noscript,textarea,template,select,option,code,pre,#' + HOST_ID;
  const LEVEL_ORDER = { B2: 1, C1: 2, C2: 3 };
  const MAX_AUTO_MARKS = 3000;
  const W = globalThis.HLX_WORDS;

  let settings = Object.assign({}, HLX.DEFAULT_SETTINGS);
  let pageKey = HLX.pageKey(location.href);
  let highlights = [];          // saved highlight records for this page
  const applied = new Set();    // ids currently rendered in the DOM
  let active = false;           // extension enabled on this site
  let observer = null;
  let restoreTimer = null, autoSaveTimer = null;
  const autoCtx = { word: new Map(), phrase: new Map() };  // head -> { text, lv, ctx }

  // ---------- text index ----------
  function buildIndex() {
    const nodes = [];
    let text = '';
    if (!document.body) return { nodes, text };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const p = n.parentElement;
        if (!p || p.closest(SKIP_SELECTOR)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let n;
    while ((n = walker.nextNode())) {
      const start = text.length;
      text += n.nodeValue;
      nodes.push({ node: n, start, end: text.length });
    }
    return { nodes, text };
  }

  function rangeToOffsets(idx, range) {
    let start = -1, end = -1;
    for (const e of idx.nodes) {
      if (!range.intersectsNode(e.node)) continue;
      if (start < 0) start = e.node === range.startContainer ? e.start + range.startOffset : e.start;
      end = e.node === range.endContainer ? e.start + range.endOffset : e.end;
    }
    if (start < 0 || end <= start) return null;
    while (start < end && /\s/.test(idx.text[start])) start++;
    while (end > start && /\s/.test(idx.text[end - 1])) end--;
    return end > start ? { start, end } : null;
  }

  function commonSuffix(a, b) {
    let i = 0;
    while (i < a.length && i < b.length && a[a.length - 1 - i] === b[b.length - 1 - i]) i++;
    return i;
  }
  function commonPrefix(a, b) {
    let i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) i++;
    return i;
  }

  function findPosition(idx, h) {
    const t = idx.text, len = h.text.length;
    let best = -1, bestScore = -Infinity, guard = 0;
    let i = t.indexOf(h.text);
    while (i !== -1 && guard++ < 5000) {
      const pre = t.slice(Math.max(0, i - (h.prefix || '').length), i);
      const suf = t.slice(i + len, i + len + (h.suffix || '').length);
      const score = commonSuffix(pre, h.prefix || '') + commonPrefix(suf, h.suffix || '') - Math.abs(i - (h.start || 0)) / 10000;
      if (score > bestScore) { bestScore = score; best = i; }
      i = t.indexOf(h.text, i + 1);
    }
    if (best >= 0) return { start: best, end: best + len };
    // Fallback: same words, different spacing / line breaks / non-breaking spaces.
    const words = h.text.trim().split(/\s+/).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!words.length || !words[0]) return null;
    const re = new RegExp(words.join('[\\s\\u00A0]+'), 'g');
    let m, bestM = null;
    guard = 0;
    while ((m = re.exec(t)) && guard++ < 5000) {
      const pre = t.slice(Math.max(0, m.index - (h.prefix || '').length), m.index);
      const score = commonSuffix(pre, h.prefix || '') - Math.abs(m.index - (h.start || 0)) / 10000;
      if (score > bestScore) { bestScore = score; bestM = { start: m.index, end: m.index + m[0].length }; }
    }
    return bestM;
  }

  // ---------- rendering ----------
  function imp(st, k, v) { st.setProperty(k, v, 'important'); }

  function styleMark(m, color) {
    const rgb = HLX.hexToRgb(color);
    const a = Number(settings.opacity) || 0.85;
    const fill = settings.style !== 'underline';
    const under = settings.style !== 'fill';
    const st = m.style;
    imp(st, 'background-color', fill ? `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})` : 'transparent');
    imp(st, 'color', fill && settings.textMode === 'auto' ? HLX.bestTextColor(HLX.blend(rgb, a, pageBg(m))) : 'inherit');
    if (under) {
      imp(st, 'text-decoration', `underline ${color}`);
      imp(st, 'text-decoration-thickness', '0.18em');
      imp(st, 'text-underline-offset', '0.15em');
    } else imp(st, 'text-decoration', 'none');
    imp(st, 'padding', '0');
    imp(st, 'margin', '0');
    imp(st, 'border-radius', '2px');
    imp(st, 'cursor', 'pointer');
    imp(st, 'box-decoration-break', 'clone');
    imp(st, '-webkit-box-decoration-break', 'clone');
  }

  function styleAuto(m, kind) {
    const st = m.style;
    const c = HLX.autoStyle(settings, kind);
    imp(st, 'padding', '0');
    imp(st, 'margin', '0');
    imp(st, 'cursor', 'pointer');
    imp(st, 'border-radius', '2px');
    if (kind === 'weak') {
      imp(st, 'background-color', 'transparent');
      imp(st, 'color', 'inherit');
      imp(st, 'text-decoration', `underline wavy ${c.line}`);
      imp(st, 'text-decoration-thickness', '1.5px');
      imp(st, 'text-underline-offset', '0.2em');
    } else {
      imp(st, 'background-color', c.color);
      imp(st, 'color', '#111111');
      imp(st, 'text-decoration', 'none');
      imp(st, 'border-bottom', `2px ${kind === 'word' ? 'dotted' : 'dashed'} ${c.line}`);
    }
  }

  function wrapRange(idx, start, end, h) {
    const pieces = [];
    for (const e of idx.nodes) {
      if (e.end <= start || e.start >= end) continue;
      pieces.push({ node: e.node, s: Math.max(start, e.start) - e.start, t: Math.min(end, e.end) - e.start });
    }
    for (const p of pieces) {
      let node = p.node;
      if (!/\S/.test(node.nodeValue.slice(p.s, p.t))) continue; // don't wrap pure whitespace
      if (p.t < node.nodeValue.length) node.splitText(p.t);
      if (p.s > 0) node = node.splitText(p.s);
      const mark = document.createElement('mark');
      mark.className = MARK_CLASS;
      mark.dataset.hlxId = h.id;
      node.parentNode.insertBefore(mark, node);
      mark.appendChild(node);
      styleMark(mark, h.color);
    }
    applied.add(h.id);
    if (observer) observer.takeRecords();
  }

  function marksFor(id) {
    return document.querySelectorAll(`mark.${MARK_CLASS}[data-hlx-id="${CSS.escape(id)}"]`);
  }

  function unwrapEl(m) {
    const parent = m.parentNode;
    if (!parent) return;
    while (m.firstChild) parent.insertBefore(m.firstChild, m);
    parent.removeChild(m);
    parent.normalize();
  }

  function unwrap(id) {
    marksFor(id).forEach(unwrapEl);
    applied.delete(id);
    if (observer) observer.takeRecords();
  }

  function restyleAll() {
    const byId = new Map(highlights.map(h => [h.id, h]));
    document.querySelectorAll('mark.' + MARK_CLASS).forEach(m => {
      const h = byId.get(m.dataset.hlxId);
      if (h) styleMark(m, h.color);
    });
  }

  function restorePending() {
    if (!active) return;
    for (const h of highlights.filter(x => !applied.has(x.id))) {
      const idx = buildIndex();
      const pos = findPosition(idx, h);
      if (pos) wrapRange(idx, pos.start, pos.end, h);
    }
  }

  // ---------- auto selection ----------
  function autoWanted() {
    return active && settings.autoEnabled && (settings.autoWords || settings.autoPhrases || settings.writerCheck);
  }

  function clearAuto() {
    document.querySelectorAll('mark.' + AUTO_CLASS).forEach(unwrapEl);
    if (observer) observer.takeRecords();
  }

  function runAuto() {
    if (!autoWanted() || !W) return;
    const idx = buildIndex();
    const ignored = new Set((settings.ignoredWords || []).map(w => w.toLowerCase()));
    const lvSet = new Set(Array.isArray(settings.levels) && settings.levels.length ? settings.levels : ['B2', 'C1', 'C2']);
    let budget = MAX_AUTO_MARKS - document.querySelectorAll('mark.' + AUTO_CLASS).length;
    const PRI = { phrase: 3, word: 2, weak: 1 };

    for (const e of idx.nodes) {
      if (budget <= 0) break;
      const node = e.node;
      const p = node.parentElement;
      if (!p || p.closest('mark.' + AUTO_CLASS + ',#' + HOST_ID) || p.isContentEditable) continue;
      const text = node.nodeValue;
      if (!/[A-Za-z]{3}/.test(text)) continue;
      const hits = [];
      let m;
      if (settings.autoPhrases) {
        const re = W.phraseRegex; re.lastIndex = 0;
        while ((m = re.exec(text))) hits.push({ s: m.index, e: m.index + m[0].length, kind: 'phrase', head: W.phraseHead(m[0]) });
      }
      if (settings.autoWords) {
        const re = /[A-Za-z][A-Za-z'’-]{3,}/g;
        while ((m = re.exec(text))) {
          const lk = W.lookup(m[0].replace(/['’]s$/, ''));
          if (lk && lvSet.has(lk.level) && !ignored.has(lk.head)) {
            hits.push({ s: m.index, e: m.index + m[0].length, kind: 'word', head: lk.head, level: lk.level });
          }
        }
      }
      if (settings.writerCheck) {
        const re = W.weakRegex; re.lastIndex = 0;
        while ((m = re.exec(text))) hits.push({ s: m.index, e: m.index + m[0].length, kind: 'weak', head: W.weakKey(m[0]) });
      }
      if (!hits.length) continue;
      // Resolve overlaps: phrases beat words beat writer-check.
      hits.sort((a, b) => PRI[b.kind] - PRI[a.kind] || a.s - b.s);
      const chosen = [];
      for (const h of hits) if (!chosen.some(c => h.s < c.e && h.e > c.s)) chosen.push(h);
      chosen.sort((a, b) => b.s - a.s); // wrap right-to-left so offsets stay valid
      for (const h of chosen) {
        if (budget-- <= 0) break;
        if (h.kind !== 'weak') {
          const map = autoCtx[h.kind];
          if (!map.has(h.head)) {
            map.set(h.head, { text: h.kind === 'word' ? h.head : text.slice(h.s, h.e).replace(/\s+/g, ' '), lv: h.level || '', ctx: HLX.sentenceAround(idx.text, e.start + h.s, e.start + h.e) });
          }
        }
        const mid = node.splitText(h.s);
        mid.splitText(h.e - h.s);
        const mark = document.createElement('mark');
        mark.className = AUTO_CLASS;
        mark.dataset.kind = h.kind;
        mark.dataset.head = h.head;
        if (h.level) mark.dataset.level = h.level;
        mark.title = h.kind === 'word' ? `${h.head} · ${h.level} — click for options`
          : h.kind === 'phrase' ? 'Advanced phrase — click for options'
          : (W.weakTips[h.head] || 'Consider a stronger or shorter alternative.');
        mid.parentNode.insertBefore(mark, mid);
        mark.appendChild(mid);
        styleAuto(mark, h.kind);
      }
    }
    if (observer) observer.takeRecords();
    scheduleAutoSave();
  }

  function autoStats() {
    const marks = document.querySelectorAll('mark.' + AUTO_CLASS);
    const words = new Map(), phrases = new Map();
    let weak = 0;
    const levels = { B2: 0, C1: 0, C2: 0 };
    marks.forEach(m => {
      const k = m.dataset.kind, h = m.dataset.head;
      if (k === 'weak') { weak++; return; }
      const map = k === 'word' ? words : phrases;
      if (!map.has(h)) { map.set(h, 0); if (k === 'word' && levels[m.dataset.level] !== undefined) levels[m.dataset.level]++; }
      map.set(h, map.get(h) + 1);
    });
    return { words, phrases, weak, levels };
  }

  function scheduleAutoSave() {
    clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(async () => {
      const st = autoStats();
      const key = 'auto:' + pageKey.slice(3);
      const pack = (map, kind) => [...map].map(([head, n]) => {
        const c = autoCtx[kind].get(head) || { text: head };
        return { t: c.text, lv: c.lv || '', n, ctx: c.ctx || '' };
      });
      if (!st.words.size && !st.phrases.size) return;
      await chrome.storage.local.set({ [key]: {
        url: location.href.split('#')[0], title: document.title || location.hostname, ts: Date.now(),
        words: pack(st.words, 'word'), phrases: pack(st.phrases, 'phrase')
      } });
    }, 1500);
  }

  // ---------- page colors ----------
  function pageBg(mark) {
    return bgFrom(mark.parentElement || document.body);
  }

  function bgFrom(e) {
    while (e) {
      const c = HLX.parseCssColor(getComputedStyle(e).backgroundColor);
      if (c && c[3] > 0.5) return c.slice(0, 3);
      e = e.parentElement;
    }
    return [255, 255, 255];
  }

  function pageColors() {
    const sel = getSelection();
    let el = document.body;
    if (sel && sel.rangeCount) {
      const n = sel.getRangeAt(0).commonAncestorContainer;
      el = n.nodeType === 1 ? n : n.parentElement;
    } else {
      const p = document.querySelector('main p, article p, p');
      if (p) el = p;
    }
    el = el || document.body;
    const fg = HLX.parseCssColor(getComputedStyle(el).color) || [17, 17, 17];
    return { fg: fg.slice(0, 3), bg: bgFrom(el) };
  }

  // ---------- storage ----------
  async function save() {
    if (highlights.length) await chrome.storage.local.set({ [pageKey]: highlights });
    else await chrome.storage.local.remove(pageKey);
  }

  async function load() {
    const r = await chrome.storage.local.get([pageKey, 'settings']);
    settings = Object.assign({}, HLX.DEFAULT_SETTINGS, r.settings || {});
    highlights = Array.isArray(r[pageKey]) ? r[pageKey] : [];
    active = HLX.siteEnabled(settings, location.hostname);
    restorePending();
    runAuto();
  }

  function setActive(next) {
    if (next === active) return;
    active = next;
    if (active) { restorePending(); runAuto(); }
    else {
      highlights.forEach(h => unwrap(h.id));
      clearAuto();
      hideToolbar();
    }
  }

  // ---------- actions ----------
  function highlightSelection(color) {
    if (!active) return { ok: false, error: 'Highlighting is turned off for this site.' };
    const sel = getSelection();
    if (!sel || !sel.rangeCount || sel.isCollapsed) return { ok: false, error: 'Select some text first.' };
    const range = sel.getRangeAt(0);
    const idx = buildIndex();
    const off = rangeToOffsets(idx, range);
    if (!off) return { ok: false, error: 'This selection cannot be highlighted.' };
    const h = {
      id: 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      text: idx.text.slice(off.start, off.end),
      color: color || settings.activeColor,
      start: off.start,
      prefix: idx.text.slice(Math.max(0, off.start - 40), off.start),
      suffix: idx.text.slice(off.end, off.end + 40),
      context: HLX.sentenceAround(idx.text, off.start, off.end),
      url: location.href.split('#')[0],
      title: document.title || location.hostname,
      created: Date.now()
    };
    const lk = W && W.lookup(h.text.trim());
    if (lk && !/\s/.test(h.text.trim())) h.level = lk.level;
    wrapRange(idx, off.start, off.end, h);
    highlights.push(h);
    save();
    sel.removeAllRanges();
    hideToolbar();
    return { ok: true, id: h.id, text: h.text, count: highlights.length };
  }

  function idsInSelection() {
    const sel = getSelection();
    if (!sel || !sel.rangeCount || sel.isCollapsed) return [];
    const r = sel.getRangeAt(0);
    const ids = new Set();
    document.querySelectorAll('mark.' + MARK_CLASS).forEach(m => { if (r.intersectsNode(m)) ids.add(m.dataset.hlxId); });
    return [...ids];
  }

  function eraseSelection() {
    const ids = idsInSelection();
    ids.forEach(id => { unwrap(id); });
    highlights = highlights.filter(h => !ids.includes(h.id));
    save();
    const sel = getSelection();
    if (sel) sel.removeAllRanges();
    hideToolbar();
    return { ok: true, removed: ids.length, count: highlights.length };
  }

  function recolor(id, color) {
    const h = highlights.find(x => x.id === id);
    if (!h) return;
    h.color = color;
    marksFor(id).forEach(m => styleMark(m, color));
    save();
  }

  function removeHighlight(id) {
    unwrap(id);
    highlights = highlights.filter(x => x.id !== id);
    save();
  }

  function clearPage() {
    highlights.forEach(h => unwrap(h.id));
    highlights = [];
    save();
  }

  // ---------- floating toolbar ----------
  let host = null, shadow = null, toolbarMode = null, toolbarTarget = null;

  function ensureToolbar() {
    if (host && document.documentElement.contains(host)) return;
    host = document.createElement('div');
    host.id = HOST_ID;
    host.style.cssText = 'all:initial;position:fixed;z-index:2147483647;top:0;left:0;display:none;';
    shadow = host.attachShadow({ mode: 'open' });
    document.documentElement.appendChild(host);
  }

  const escHtml = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function renderToolbar() {
    const swatches = settings.palette.map(p => `
      <button class="sw${p.color.toUpperCase() === String(settings.activeColor).toUpperCase() ? ' active' : ''}"
        data-color="${p.color}" title="${escHtml(p.name)}" style="background:${p.color}"></button>`).join('');
    let body = '';
    if (toolbarMode === 'selection') {
      body = `<button class="act clearsw" data-act="erase" title="No color — remove highlights in the selection"></button><span class="div"></span>` + swatches;
    } else if (toolbarMode === 'mark') {
      body = `<button class="act clearsw" data-act="delete" title="No color — remove this highlight"></button><span class="div"></span>` + swatches + `<span class="div"></span>
        <button class="act" data-act="speak" title="Pronounce">🔊</button>
        <button class="act" data-act="copy" title="Copy text">⧉</button>
        <button class="act" data-act="delete" title="Remove highlight">✕</button>`;
    } else if (toolbarMode === 'auto') {
      const m = toolbarTarget;
      const info = m.dataset.kind === 'word' ? `${escHtml(m.dataset.head)} <b>${m.dataset.level || ''}</b>`
        : m.dataset.kind === 'phrase' ? 'Phrase' : escHtml(m.title);
      body = `<span class="info">${info}</span><span class="div"></span>
        <button class="act" data-act="speak" title="Pronounce">🔊</button>
        ${m.dataset.kind !== 'weak' ? '<button class="act wide" data-act="save" title="Save to my words with the active color">+ Save</button>' : ''}
        ${m.dataset.kind === 'word' ? '<button class="act wide" data-act="ignore" title="Never auto-mark this word again">Ignore</button>' : ''}
        <button class="act" data-act="copy" title="Copy">⧉</button>`;
    }
    shadow.innerHTML = `
      <style>
        .bar{display:flex;align-items:center;gap:5px;padding:6px 8px;background:#1f2329;border-radius:10px;color:#e8eaed;
          box-shadow:0 6px 22px rgba(0,0,0,.28);font:13px/1 system-ui,sans-serif;max-width:92vw;flex-wrap:wrap}
        .sw{width:20px;height:20px;border-radius:50%;border:2px solid rgba(255,255,255,.25);cursor:pointer;padding:0;}
        .sw:hover{transform:scale(1.15)}
        .sw.active{border-color:#fff;box-shadow:0 0 0 2px #1f2329,0 0 0 3px #fff}
        .div{width:1px;height:18px;background:rgba(255,255,255,.2);margin:0 2px}
        .act{background:transparent;border:0;color:#e8eaed;cursor:pointer;font-size:14px;min-width:24px;height:24px;border-radius:6px;padding:0 4px}
        .act.wide{font-size:12px;font-weight:600;padding:0 7px;background:rgba(255,255,255,.08)}
        .act:hover{background:rgba(255,255,255,.16)}
        .act.clearsw{width:20px;height:20px;min-width:20px;border-radius:50%;padding:0;border:2px solid #fff;
          background:linear-gradient(135deg,#fff 0 42%,#e03131 42% 58%,#fff 58% 100%)}
        .act.clearsw:hover{transform:scale(1.15);background:linear-gradient(135deg,#fff 0 42%,#e03131 42% 58%,#fff 58% 100%)}
        .info{font-size:12px;padding:0 4px;max-width:260px;line-height:1.3}
        .info b{color:#99E9F2;margin-left:4px}
      </style>
      <div class="bar">${body}</div>`;
    shadow.querySelector('.bar').addEventListener('mousedown', e => e.preventDefault()); // keep selection
    shadow.querySelectorAll('.sw').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      const color = b.dataset.color;
      if (toolbarMode === 'mark') recolor(toolbarTarget, color);
      else highlightSelection(color);
      HLX.saveSettings({ activeColor: color });
      hideToolbar();
    }));
    shadow.querySelectorAll('.act').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      const act = b.dataset.act;
      const target = toolbarTarget;
      const textOf = () => toolbarMode === 'auto' ? target.textContent
        : ((highlights.find(x => x.id === target) || {}).text || '');
      if (act === 'erase') return eraseSelection();
      if (act === 'delete') removeHighlight(target);
      if (act === 'speak') { HLX.speak(textOf()); return; }
      if (act === 'copy') navigator.clipboard.writeText(textOf()).catch(() => {});
      if (act === 'save') {
        const r = document.createRange();
        r.selectNodeContents(target);
        const sel = getSelection();
        sel.removeAllRanges();
        sel.addRange(r);
        highlightSelection(settings.activeColor);
      }
      if (act === 'ignore') {
        const w = target.dataset.head;
        HLX.saveSettings({ ignoredWords: [...new Set([...(settings.ignoredWords || []), w])] });
      }
      hideToolbar();
    }));
  }

  function showToolbar(rect, mode, target) {
    ensureToolbar();
    toolbarMode = mode;
    toolbarTarget = target;
    renderToolbar();
    host.style.display = 'block';
    const w = host.offsetWidth || 240, hgt = host.offsetHeight || 34;
    let top = rect.top - hgt - 8;
    if (top < 4) top = rect.bottom + 8;
    let left = rect.left + rect.width / 2 - w / 2;
    left = Math.max(4, Math.min(left, window.innerWidth - w - 4));
    host.style.top = top + 'px';
    host.style.left = left + 'px';
  }

  function hideToolbar() {
    if (host) host.style.display = 'none';
    toolbarMode = toolbarTarget = null;
  }

  const inToolbar = e => host && e.composedPath().includes(host);

  document.addEventListener('mouseup', e => {
    if (inToolbar(e) || !active || !settings.showToolbar) return;
    setTimeout(() => {
      const sel = getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount || !sel.toString().trim()) return;
      const r = sel.getRangeAt(0);
      const anc = r.commonAncestorContainer;
      const el = anc.nodeType === 1 ? anc : anc.parentElement;
      if (el && el.closest('input,textarea,[contenteditable=""],[contenteditable="true"]')) return;
      const rect = r.getBoundingClientRect();
      if (rect.width || rect.height) showToolbar(rect, 'selection', null);
    }, 10);
  }, true);

  document.addEventListener('click', e => {
    if (inToolbar(e) || !active) return;
    const sel = getSelection();
    if (sel && !sel.isCollapsed) return;
    const t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    const m = t.closest('mark.' + MARK_CLASS);
    if (m) return showToolbar(m.getBoundingClientRect(), 'mark', m.dataset.hlxId);
    const a = t.closest('mark.' + AUTO_CLASS);
    if (a) showToolbar(a.getBoundingClientRect(), 'auto', a);
  }, true);

  document.addEventListener('mousedown', e => { if (!inToolbar(e)) hideToolbar(); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hideToolbar(); }, true);
  window.addEventListener('scroll', () => { if (toolbarMode === 'mark' || toolbarMode === 'auto') hideToolbar(); }, true);

  // ---------- messages & sync ----------
  chrome.runtime.onMessage.addListener((msg, sender, reply) => {
    switch (msg && msg.type) {
      case 'highlight': reply(highlightSelection(msg.color)); break;
      case 'eraseSelection': reply(eraseSelection()); break;
      case 'pageInfo': {
        const sel = getSelection();
        const st = autoStats();
        const totalWords = (document.body && document.body.innerText.match(/[A-Za-z]+/g) || []).length;
        reply(Object.assign({
          count: highlights.length,
          list: highlights.map(h => ({ id: h.id, text: h.text, color: h.color, ctx: h.context || '' })),
          hasSelection: !!(sel && !sel.isCollapsed && sel.toString().trim()),
          url: location.href,
          host: location.hostname,
          active,
          auto: {
            words: st.words.size, phrases: st.phrases.size, weak: st.weak, levels: st.levels, totalWords,
            wordList: [...st.words.keys()].map(k => ({ text: (autoCtx.word.get(k) || {}).text || k, lv: (autoCtx.word.get(k) || {}).lv || '', ctx: (autoCtx.word.get(k) || {}).ctx || '' })),
            phraseList: [...st.phrases.keys()].map(k => ({ text: (autoCtx.phrase.get(k) || {}).text || k, ctx: (autoCtx.phrase.get(k) || {}).ctx || '' }))
          }
        }, pageColors()));
        break;
      }
      case 'clearPage': clearPage(); reply({ ok: true }); break;
      case 'remove': removeHighlight(msg.id); reply({ ok: true, count: highlights.length }); break;
      case 'scrollTo': {
        const m = marksFor(msg.id)[0];
        if (m) m.scrollIntoView({ behavior: 'smooth', block: 'center' });
        reply({ ok: !!m });
        break;
      }
      default: reply(null);
    }
    return false;
  });

  const AUTO_KEYS = ['autoEnabled', 'autoWords', 'autoPhrases', 'writerCheck', 'levels', 'ignoredWords', 'autoColor'];
  const SITE_KEYS = ['enabled', 'siteMode', 'blockedSites', 'allowedSites'];
  const changed = (a, b, keys) => keys.some(k => JSON.stringify(a[k]) !== JSON.stringify(b[k]));

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (changes.settings) {
      const old = settings;
      settings = Object.assign({}, HLX.DEFAULT_SETTINGS, changes.settings.newValue || {});
      if (changed(old, settings, SITE_KEYS)) setActive(HLX.siteEnabled(settings, location.hostname));
      if (active && changed(old, settings, AUTO_KEYS)) { clearAuto(); runAuto(); }
      restyleAll();
      if (!settings.showToolbar || !active) hideToolbar();
    }
    if (changes[pageKey]) {
      // Changes from the dashboard (delete / recolor) or another tab.
      const next = Array.isArray(changes[pageKey].newValue) ? changes[pageKey].newValue : [];
      const nextIds = new Set(next.map(h => h.id));
      highlights.forEach(h => { if (!nextIds.has(h.id)) unwrap(h.id); });
      const prev = new Map(highlights.map(h => [h.id, h]));
      highlights = next;
      next.forEach(h => {
        const old = prev.get(h.id);
        if (old && old.color !== h.color) marksFor(h.id).forEach(m => styleMark(m, h.color));
      });
      restorePending();
    }
  });

  // Re-apply highlights on dynamic pages and handle SPA navigation.
  function scheduleRestore() {
    clearTimeout(restoreTimer);
    restoreTimer = setTimeout(() => {
      const key = HLX.pageKey(location.href);
      if (key !== pageKey) {
        highlights.forEach(h => unwrap(h.id));
        clearAuto();
        applied.clear();
        autoCtx.word.clear();
        autoCtx.phrase.clear();
        pageKey = key;
        load();
        return;
      }
      if (!active) return;
      highlights.forEach(h => { if (applied.has(h.id) && !marksFor(h.id).length) applied.delete(h.id); });
      if (highlights.some(h => !applied.has(h.id))) restorePending();
      runAuto();
    }, 900);
  }

  function start() {
    load();
    observer = new MutationObserver(scheduleRestore);
    observer.observe(document.body || document.documentElement, { childList: true, subtree: true, characterData: true });
    window.addEventListener('popstate', scheduleRestore);
    setInterval(() => { if (HLX.pageKey(location.href) !== pageKey) scheduleRestore(); }, 1500);
  }

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start);
})();
