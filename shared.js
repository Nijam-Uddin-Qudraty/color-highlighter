// Shared helpers used by background, content script, popup and dashboard.
globalThis.HLX = globalThis.HLX || (() => {
  const DEFAULT_PALETTE = [
    { color: '#FFE066', name: 'Yellow' },
    { color: '#8CE99A', name: 'Green' },
    { color: '#74C0FC', name: 'Blue' },
    { color: '#F783AC', name: 'Pink' },
    { color: '#FFA94D', name: 'Orange' },
    { color: '#B197FC', name: 'Purple' },
    { color: '#FF8787', name: 'Red' },
    { color: '#63E6BE', name: 'Teal' }
  ];

  // Extra candidates used when suggesting colors for a page.
  const CANDIDATES = [
    { color: '#FFF3BF', name: 'Soft Yellow' },
    { color: '#D3F9D8', name: 'Mint' },
    { color: '#D0EBFF', name: 'Sky' },
    { color: '#FFDEEB', name: 'Blush' },
    { color: '#FFE8CC', name: 'Peach' },
    { color: '#E5DBFF', name: 'Lavender' },
    { color: '#FCC419', name: 'Gold' },
    { color: '#1C7ED6', name: 'Deep Blue' },
    { color: '#2F9E44', name: 'Forest' },
    { color: '#C2255C', name: 'Berry' },
    { color: '#5F3DC4', name: 'Indigo' }
  ];

  // Auto-selection colors. The user picks one preset per mode; the chosen fill colors are
  // reserved (cannot be used for normal highlights). Every fill keeps dark text at WCAG AAA.
  const AUTO_PRESETS = {
    word: [
      { color: '#99E9F2', line: '#0B7285', name: 'Cyan' },
      { color: '#D8F5A2', line: '#5C940D', name: 'Lime' },
      { color: '#D0EBFF', line: '#1864AB', name: 'Sky' },
      { color: '#FFD8A8', line: '#D9480F', name: 'Peach' },
      { color: '#C3FAE8', line: '#087F5B', name: 'Mint' },
      { color: '#E9ECEF', line: '#495057', name: 'Grey' }
    ],
    phrase: [
      { color: '#EEBEFA', line: '#862E9C', name: 'Violet' },
      { color: '#FCC2D7', line: '#A61E4D', name: 'Rose' },
      { color: '#D0BFFF', line: '#5F3DC4', name: 'Lavender' },
      { color: '#FFE8CC', line: '#E8590C', name: 'Apricot' },
      { color: '#E9FAC8', line: '#5C940D', name: 'Pale lime' },
      { color: '#F1F3F5', line: '#343A40', name: 'Light grey' }
    ],
    weak: [
      { color: 'transparent', line: '#E03131', name: 'Red' },
      { color: 'transparent', line: '#F76707', name: 'Orange' },
      { color: 'transparent', line: '#9C36B5', name: 'Purple' },
      { color: 'transparent', line: '#1971C2', name: 'Blue' }
    ]
  };
  const AUTO_NAMES = { word: 'Auto · Advanced words', phrase: 'Auto · Phrases', weak: 'Writer check' };

  // Current style for an auto mode: { color, line, name }
  function autoStyle(s, kind) {
    const list = AUTO_PRESETS[kind];
    const i = Number(((s && s.autoColor) || {})[kind]) || 0;
    return Object.assign({}, list[i] || list[0], { label: AUTO_NAMES[kind] });
  }
  // Back-compat object with the default styles.
  const AUTO = { word: autoStyle(null, 'word'), phrase: autoStyle(null, 'phrase'), weak: autoStyle(null, 'weak') };

  // Sets CSS variables used by the popup and dashboard to draw auto-select samples.
  function applyAutoCssVars(s, el) {
    const st = (el || document.documentElement).style;
    const w = autoStyle(s, 'word'), p = autoStyle(s, 'phrase'), k = autoStyle(s, 'weak');
    st.setProperty('--aw-bg', w.color); st.setProperty('--aw-line', w.line);
    st.setProperty('--ap-bg', p.color); st.setProperty('--ap-line', p.line);
    st.setProperty('--wk-line', k.line);
  }

  const REPO_URL = 'https://github.com/Nijam-Uddin-Qudraty/color-highlighter';
  const GUIDE_URL = REPO_URL + '/blob/main/docs/GUIDE.md';

  const PROMPT_EN = `Act as an English dictionary. For each word or phrase below, give ONLY these lines, with no extra explanation or examples:

Word:
Pronunciation: (UK and US IPA)
Word type: (noun / verb / adjective / adverb … — list every type it is used as)
Meaning: (one short line for each word type)
Word family:
Synonyms:
Antonyms:

Use the Cambridge Dictionary as the source. Keep each item short and use the same format for every word.

Words:
{{ITEMS}}`;

  const PROMPT_BN = `Act as an English to Bangla dictionary. For each word or phrase below, give ONLY these lines, with no extra explanation or examples:

Word:
Pronunciation: (IPA and Bangla spelling)
Word type: (noun / verb / adjective / adverb … — list every type it is used as)
বাংলা অর্থ: (short Bangla meaning for each word type)
Word family:
Synonyms: (English)
বাংলা সমার্থক শব্দ: (Bangla synonyms, each with its simple English word in brackets, e.g. প্রচুর (plenty))
Antonyms:

Use the Cambridge Dictionary as the source. Keep each item short and use the same format for every word.

Words:
{{ITEMS}}`;

  const DEFAULT_SETTINGS = {
    enabled: true,
    activeColor: '#FFE066',
    palette: DEFAULT_PALETTE,
    opacity: 0.85,
    textMode: 'auto',      // 'auto' = pick black/white for best contrast, 'keep' = page text color
    style: 'fill',         // 'fill' | 'underline' | 'both'
    showToolbar: true,
    separator: '; ',
    groupByColor: false,
    uniqueOnly: true,
    siteMode: 'all',       // 'all' = everywhere except blockedSites, 'only' = only allowedSites
    blockedSites: [],
    allowedSites: [],
    autoEnabled: false,    // master switch: nothing is auto-marked until the user turns this on
    autoWords: true,       // modes used once auto-select is on
    autoPhrases: true,
    writerCheck: true,
    autoColor: { word: 0, phrase: 0, weak: 0 }, // index into AUTO_PRESETS
    levels: ['B2', 'C1', 'C2'], // CEFR levels marked by auto words (all by default)
    ignoredWords: [],
    includeContext: false, // add the source sentence to AI prompts
    promptEn: '',          // empty = default template
    promptBn: ''
  };

  async function getSettings() {
    const r = await chrome.storage.local.get('settings');
    const s = Object.assign({}, DEFAULT_SETTINGS, r.settings || {});
    if (!Array.isArray(s.palette) || !s.palette.length) s.palette = DEFAULT_PALETTE.slice();
    return s;
  }

  async function saveSettings(patch) {
    const s = Object.assign(await getSettings(), patch);
    await chrome.storage.local.set({ settings: s });
    return s;
  }

  function pageKey(url) {
    try {
      const u = new URL(url);
      return 'hl:' + u.origin + u.pathname + u.search;
    } catch (e) {
      return 'hl:' + String(url).split('#')[0];
    }
  }

  function hostMatches(host, domain) {
    domain = String(domain).trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/^\*\./, '').replace(/^www\./, '');
    host = String(host).toLowerCase().replace(/^www\./, '');
    return !!domain && (host === domain || host.endsWith('.' + domain));
  }

  // Turns a pasted link or typed domain into a bare domain: 'https://www.bbc.com/news' -> 'bbc.com'
  function normalizeDomain(input) {
    let d = String(input || '').trim().toLowerCase();
    if (!d) return '';
    try { if (/^[a-z]+:\/\//.test(d)) d = new URL(d).hostname; } catch (e) { /* not a URL */ }
    d = d.replace(/^[a-z]+:\/\//, '').replace(/[\/?#:].*$/, '').replace(/^\*\./, '').replace(/^www\./, '');
    return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d) || d === 'localhost' ? d : '';
  }

  function siteEnabled(s, host) {
    if (!s.enabled) return false;
    if (s.siteMode === 'only') return (s.allowedSites || []).some(d => hostMatches(host, d));
    return !(s.blockedSites || []).some(d => hostMatches(host, d));
  }

  function isReserved(hex, s) {
    const up = String(hex).toUpperCase();
    return [autoStyle(s, 'word').color, autoStyle(s, 'phrase').color].includes(up);
  }

  function hexToRgb(hex) {
    let h = String(hex || '').replace('#', '').trim();
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h, 16);
    if (isNaN(n) || h.length !== 6) return [255, 230, 102];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function rgbToHex(rgb) {
    return '#' + rgb.map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  // Parses "rgb(1, 2, 3)" / "rgba(1, 2, 3, 0.5)" -> [r, g, b, a]
  function parseCssColor(str) {
    const m = String(str || '').match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
    return [p[0] || 0, p[1] || 0, p[2] || 0, p.length > 3 ? p[3] : 1];
  }

  function luminance(rgb) {
    const c = rgb.slice(0, 3).map(v => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }

  function contrast(a, b) {
    const l1 = luminance(a), l2 = luminance(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  // Color `fg` drawn with alpha over `bg`.
  function blend(fg, alpha, bg) {
    return [0, 1, 2].map(i => fg[i] * alpha + bg[i] * (1 - alpha));
  }

  function bestTextColor(bgRgb) {
    return contrast([0, 0, 0], bgRgb) >= contrast([255, 255, 255], bgRgb) ? '#111111' : '#FFFFFF';
  }

  function rating(ratio) {
    if (ratio >= 7) return 'AAA';
    if (ratio >= 4.5) return 'AA';
    if (ratio >= 3) return 'AA Large';
    return 'Low';
  }

  function colorName(settings, hex) {
    const up = String(hex).toUpperCase();
    if (up === autoStyle(settings, 'word').color) return AUTO_NAMES.word;
    if (up === autoStyle(settings, 'phrase').color) return AUTO_NAMES.phrase;
    const p = (settings.palette || []).concat(CANDIDATES).find(c => c.color.toUpperCase() === up);
    return p ? p.name : up;
  }

  // items: [{ text, ctx }]
  function buildPrompt(lang, items, s) {
    const tpl = lang === 'bn' ? (s.promptBn || PROMPT_BN) : (s.promptEn || PROMPT_EN);
    const seen = new Set();
    const lines = [];
    items.forEach(it => {
      const k = String(it.text).toLowerCase().trim();
      if (!k || seen.has(k)) return;
      seen.add(k);
      const ctx = s.includeContext && it.ctx ? ` — found in: "${it.ctx.replace(/\s+/g, ' ').trim().slice(0, 220)}"` : '';
      lines.push(`- ${String(it.text).trim()}${ctx}`);
    });
    return tpl.includes('{{ITEMS}}') ? tpl.replace('{{ITEMS}}', lines.join('\n')) : tpl + '\n\n' + lines.join('\n');
  }

  function speak(text) {
    try {
      speechSynthesis.cancel();
      const voices = speechSynthesis.getVoices();
      const v = voices.find(x => /en[-_]GB/i.test(x.lang)) || voices.find(x => /^en/i.test(x.lang));
      const u = new SpeechSynthesisUtterance(text);
      if (v) u.voice = v;
      u.lang = v ? v.lang : 'en-GB';
      u.rate = 0.9;
      speechSynthesis.speak(u);
    } catch (e) { /* speech not available */ }
  }

  // Sentence around [start, end) in a text string.
  function sentenceAround(text, start, end) {
    let a = start, b = end;
    while (a > 0 && start - a < 300 && !/[.!?\n]/.test(text[a - 1])) a--;
    while (b < text.length && b - end < 300 && !/[.!?\n]/.test(text[b])) b++;
    if (b < text.length && /[.!?]/.test(text[b])) b++;
    return text.slice(a, b).replace(/\s+/g, ' ').trim();
  }

  // Send a message to a tab's content script, injecting it first if needed.
  async function sendToTab(tabId, msg) {
    try {
      return await chrome.tabs.sendMessage(tabId, msg);
    } catch (e) {
      await chrome.scripting.executeScript({ target: { tabId }, files: ['shared.js', 'wordlists.js', 'content.js'] });
      return await chrome.tabs.sendMessage(tabId, msg);
    }
  }

  return {
    DEFAULT_PALETTE, CANDIDATES, DEFAULT_SETTINGS, AUTO, AUTO_PRESETS, AUTO_NAMES, autoStyle, applyAutoCssVars, REPO_URL, GUIDE_URL, PROMPT_EN, PROMPT_BN, normalizeDomain,
    getSettings, saveSettings, pageKey, hostMatches, siteEnabled, isReserved,
    hexToRgb, rgbToHex, parseCssColor, luminance, contrast, blend, bestTextColor, rating, colorName,
    buildPrompt, speak, sentenceAround, sendToTab
  };
})();
