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

  // Reserved colors for auto-selection. Users cannot pick these for normal highlights.
  // Both keep dark text above WCAG AAA contrast.
  const AUTO = {
    word: { color: '#99E9F2', line: '#0B7285', name: 'Auto · Advanced words' },
    phrase: { color: '#EEBEFA', line: '#862E9C', name: 'Auto · Phrases' },
    weak: { color: 'transparent', line: '#E03131', name: 'Writer check' }
  };
  const RESERVED = [AUTO.word.color, AUTO.phrase.color];

  const REPO_URL = 'https://github.com/Nijam-Uddin-Qudraty/color-highlighter';
  const GUIDE_URL = REPO_URL + '/blob/main/docs/GUIDE.md';

  const PROMPT_EN = `You are my English vocabulary tutor. For every word or phrase in the list below, use the Cambridge Dictionary as your main source (use Oxford Learner's or Merriam-Webster only if Cambridge does not list it) and give:

1. The word/phrase with pronunciation (UK and US IPA).
2. Every part of speech it is commonly used as (noun, verb, adjective, adverb...). If it is used as more than one part of speech, give each one separately.
3. For each part of speech: a clear learner-friendly definition, its CEFR level (A1–C2), and 2 natural example sentences — one academic / IELTS-style and one news or everyday style.
4. Word family (noun / verb / adjective / adverb forms) and common collocations.
5. Synonyms and antonyms, with a short note on differences in tone or formality.
6. If I give the sentence where I found the word, explain what it means in that exact context.

Keep it well formatted with a heading per word. Here is my list:

{{ITEMS}}`;

  const PROMPT_BN = `You are my English vocabulary tutor for a Bangla (Bengali) speaker. For every word or phrase in the list below, use the Cambridge Dictionary as your main source (use Oxford Learner's or Merriam-Webster only if Cambridge does not list it) and give:

1. The word/phrase with pronunciation (UK and US IPA) and a Bangla pronunciation guide.
2. Every part of speech it is commonly used as (noun, verb, adjective, adverb...). If it is used as more than one part of speech, give each one separately.
3. For each part of speech:
   • English definition and its CEFR level (A1–C2)
   • বাংলা অর্থ (Bangla meaning) and a short Bangla explanation (বাংলা ব্যাখ্যা) of how it is used
   • 2 example sentences in English, each followed by its Bangla translation
4. Closest Bangla synonyms (সমার্থক শব্দ), each followed by its common, simple English equivalent in brackets — for example: প্রচুর (plenty), বিশাল (huge).
5. English synonyms and antonyms, word family and common collocations.
6. If I give the sentence where I found the word, explain its meaning in that context in Bangla.

Keep it well formatted with a heading per word. Here is my list:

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
    autoWords: true,
    autoPhrases: true,
    writerCheck: true,
    levels: ['B2', 'C1', 'C2'], // CEFR levels marked by auto words (all by default)
    ignoredWords: [],
    includeContext: true,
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

  function isReserved(hex) {
    return RESERVED.includes(String(hex).toUpperCase());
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
    if (up === AUTO.word.color) return AUTO.word.name;
    if (up === AUTO.phrase.color) return AUTO.phrase.name;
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
    DEFAULT_PALETTE, CANDIDATES, DEFAULT_SETTINGS, AUTO, RESERVED, REPO_URL, GUIDE_URL, PROMPT_EN, PROMPT_BN, normalizeDomain,
    getSettings, saveSettings, pageKey, hostMatches, siteEnabled, isReserved,
    hexToRgb, rgbToHex, parseCssColor, luminance, contrast, blend, bestTextColor, rating, colorName,
    buildPrompt, speak, sentenceAround, sendToTab
  };
})();
