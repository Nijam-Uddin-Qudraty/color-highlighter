# Color Highlighter – Vocabulary Builder

A free Chrome extension for highlighting words and sentences on any web page in different colors. It can also find advanced English words and phrases for you automatically, and it turns your word lists into one-click **AI Dictionary** and **AI Translation (বাংলা)** requests.

It's built for IELTS candidates, English learners, writers and journalists. Everything stays in your own browser: no account, no server, no tracking.

> 📖 **New here? Read the [step-by-step guide](docs/GUIDE.md).**
>
> ⭐ **If this helps you, please [star the repo](https://github.com/Nijam-Uddin-Qudraty/color-highlighter)**. It helps other learners find it.

---

## Features

### Highlighting
- **Select text → pick a color** from the small floating bar. You can also right-click → *Highlight selection*, or press **Alt+Shift+H**.
- **Highlights stay put.** They're saved in the extension's storage and come back every time you open the page, including on pages that load content dynamically.
- **Removing highlights:**
  - Click a highlight → the **transparent (checkered) circle** or **✕** removes it.
  - Select across several highlights → the **transparent circle** removes all of them. The popup has the same **No color** option under *Suggested*.
  - The popup's *This page* tab has a list where you can remove items one by one, or clear the whole page.
- **Click a highlight** to change its color, hear it pronounced, or copy it.

### Color and contrast
- **Suggested colors:** the popup ranks colors by how readable text is on them against the page's own colors, using the WCAG contrast ratio, with AA/AAA badges.
- **Customization:**
  - highlight strength (opacity)
  - automatic black/white text color for the best contrast
  - fill, underline, or both
  - custom colors you can name (e.g. "New words", "Collocations")

### Auto-selection (reserved colors)
| Mode | Look | What it marks |
|---|---|---|
| **Advanced words** | cyan + dotted underline (changeable) | about 900 academic, newspaper and IELTS band 7–9 words, tagged **B2 / C1 / C2** |
| **Advanced phrases** | violet + dashed underline (changeable) | about 160 collocations and linking phrases (*shed light on, play a pivotal role…*) |
| **Writer check** | red wavy underline (changeable) | weak, wordy or overused words (*very, in order to, due to the fact that…*), with a tip for each |

- Auto-select is **off until you switch on "Turn on auto-select"** in the popup, so nothing is marked without your say-so.
- **Pick each mode's color** from a row of accessible presets in the popup. The chosen colors are **reserved**: you can't use them for normal highlights, so auto-selected text is never confused with your own.
- Click an auto-marked word to **pronounce** it, **+ Save** it to your own words, or **Ignore** it so it's never marked again.
- Once auto-select is on, all three modes are ticked by default. *Mark words from level* is set to **All levels**; pick B2, C1 and/or C2 to narrow it down.
- The popup shows the **page vocabulary level**: how many B2/C1/C2 words the page uses per 1,000 words.

### Site control
- Turn the extension **off for the current site** with one click, or switch to **"Only sites I choose"** so it runs only on the domains you list.
- **Paste any link** (e.g. `https://www.bbc.com/news`) into the popup and it saves just the domain (`bbc.com`). The popup shows the last two sites you added; the full list is in the dashboard.

### Word dashboard
- **Overview:** totals, highlights by color, auto words by level, the advanced words you meet most often, and your recent highlights.
- **Word boxes:** separate boxes for **My selections**, **Auto words** and **Auto phrases**, plus a **Merged** box that combines whichever lists you tick and removes duplicates.
  - Filter by color, CEFR level, page or search text.
  - Choose your own separator (default `; `; type `\n` for one item per line). Options to group by color and remove duplicates.
  - Every box has **Copy**, **📘 AI Dictionary**, **🇧🇩 AI Translation · বাংলা** and **Download**.
- **All words:** a list of every highlight and auto-found word, with the sentence it came from, pronunciation, single-word EN/BN prompts, recolor, ignore and delete.
- **Settings:** site lists, auto-select options, ignored words, editable prompt templates, and backup export/import.

### 📘 AI Dictionary and 🇧🇩 AI Translation (বাংলা)
One click copies a short dictionary request for your words. Paste it into ChatGPT, Claude or Gemini.

- **AI Dictionary:** word, pronunciation, word type (all types), short meaning, word family, synonyms, antonyms. Nothing extra.
- **AI Translation (বাংলা):** the same, plus a বাংলা অর্থ and Bangla synonyms, each with its plain English word in brackets, e.g. প্রচুর (plenty).

Both templates can be edited in Dashboard → Settings. How the word and phrase detectors work (spacing, word forms, limits) is explained in the [guide](docs/GUIDE.md#11-how-the-detectors-work).

---

## Install (from GitHub)

1. Download the latest **`color-highlighter.zip`** from **[Releases](https://github.com/Nijam-Uddin-Qudraty/color-highlighter/releases)**, or click **Code → Download ZIP**.
2. Unzip it to a folder you'll **keep** (e.g. `Documents\color-highlighter`). Chrome loads the extension from this folder, so don't delete it.
3. Open **`chrome://extensions`** and turn on **Developer mode** (top right).
4. Click **Load unpacked** and select the unzipped folder (the one that contains `manifest.json`).
5. Pin the extension (puzzle icon → 📌) and reload any tabs that were already open.

It also works in **Microsoft Edge** (`edge://extensions`), **Brave**, **Opera** and other Chromium browsers.

### Firefox
Use **`color-highlighter-firefox.zip`** from [Releases](https://github.com/Nijam-Uddin-Qudraty/color-highlighter/releases); the Chrome zip won't work in Firefox. Firefox 140 or newer is required.
- **Try it:** open `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on…** → choose the zip. It stays until Firefox restarts.
- **Install it permanently:** use the version published on addons.mozilla.org once it's available.

## Update to a new version

Your highlights and settings are stored in the browser, **not** in the folder, so updating keeps them.

1. Download the new `color-highlighter.zip` from [Releases](https://github.com/Nijam-Uddin-Qudraty/color-highlighter/releases).
2. Unzip it and **replace the files in the same folder** you installed from. Keep the same folder path.
3. Go to `chrome://extensions` and click the **↻ reload** icon on Color Highlighter.
4. Reload your open tabs.

If you cloned with git, run `git pull` in the folder, then click ↻ reload.

> ⚠️ Don't click **Remove** to update. Removing the extension deletes its saved data. If you must remove it, first export a backup in **Dashboard → Settings → Export backup**, then import it again afterwards.

*Help & updates* in the dashboard shows your installed version, so you can compare it with the latest release.

---

## Privacy

- Highlights, auto-found words and settings are stored **only on your device** (`chrome.storage.local`).
- No analytics, no network requests, no accounts. The AI prompts are copied to **your** clipboard, and you choose where to paste them.
- See [PRIVACY.md](PRIVACY.md).

## Project structure

```
manifest.json     Chrome MV3 manifest
background.js     context menu + keyboard shortcut
content.js        highlighting, restore, auto-selection, floating toolbar
shared.js         settings, colors/contrast, prompts, helpers
wordlists.js      built-in advanced words (CEFR), phrases, writer-check patterns
popup.*           toolbar popup (Highlight / Auto-select / This page)
options.*         Word dashboard
icons/            extension icons
store/            Chrome Web Store / Edge / Firefox listing text
scripts/build.js  builds the Chrome and Firefox zips
docs/GUIDE.md     step-by-step user guide
```

## Contributing

Issues and pull requests are welcome, especially:
- more advanced words and phrases for `wordlists.js` (with CEFR level)
- prompt templates for other languages (Hindi, Urdu, Arabic, Spanish…)
- bug reports with the page URL where something didn't work

To build the release zips (requires Node.js), run this from the repo folder:
```powershell
node scripts/build.js
```
It creates `dist/color-highlighter.zip` (Chrome, Edge, Opera, Brave) and `dist/color-highlighter-firefox.zip` (Firefox, with a Firefox-specific manifest). Don't zip the folder by hand with Windows' *Compress-Archive*: it writes `\` in file paths, and addons.mozilla.org rejects that.

## License

[MIT](LICENSE). Free to use, modify and share.

⭐ **[Star the project on GitHub](https://github.com/Nijam-Uddin-Qudraty/color-highlighter)** if it helped your English!
