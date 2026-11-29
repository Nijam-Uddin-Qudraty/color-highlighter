# 📖 Color Highlighter: step-by-step guide

This guide walks you through installing the extension and using every feature. It takes about 5 minutes.

**Contents**
1. [Install](#1-install)
2. [Highlight words](#2-highlight-words)
3. [Remove highlights](#3-remove-highlights)
4. [Pick good colors (contrast)](#4-pick-good-colors-contrast)
5. [Auto-select advanced words and phrases](#5-auto-select-advanced-words-and-phrases)
6. [Choose which websites it runs on](#6-choose-which-websites-it-runs-on)
7. [The Word dashboard](#7-the-word-dashboard)
8. [Learn words with AI (English and বাংলা)](#8-learn-words-with-ai-english-and-বাংলা)
9. [Back up and update](#9-back-up-and-update)
10. [Tips for IELTS learners, writers and journalists](#10-tips-for-ielts-learners-writers-and-journalists)
11. [Troubleshooting](#11-troubleshooting)

---

## 1. Install
1. Download **`color-highlighter.zip`** from the [latest release](https://github.com/Nijam-Uddin-Qudraty/color-highlighter/releases/latest).
2. Unzip it to a folder you will keep, for example `C:\color-highlighter`.
3. In Chrome, open `chrome://extensions` and switch on **Developer mode** (top right).
4. Click **Load unpacked** and select the folder that contains `manifest.json`.
5. Click the puzzle icon 🧩 and pin **Color Highlighter**.
6. Reload any tabs that were already open.

> It works the same way in Edge (`edge://extensions`), Brave and Opera.

## 2. Highlight words
- **Select** a word or sentence. A small color bar appears above it, and you click a color.
- Or **right-click** the selection → *Highlight selection* → pick a color.
- Or press **Alt + Shift + H** to use your current color.
- Or open the popup and click a color under **Suggested for this page** or **Your colors**.

Your highlights are **saved automatically** and come back whenever you revisit the page.

**Custom colors:** in the popup, open *Customization → Add a custom color* and give it a meaning, e.g. "New words", "Collocations" or "Grammar". Double-click a color to rename it, or right-click it to remove it.

## 3. Remove highlights
| Goal | How |
|---|---|
| Remove one highlight | Click it on the page → click the **transparent (checkered) circle** or ✕ |
| Remove several at once | Select text across them → click the **transparent circle** in the color bar |
| Remove from the popup | Select the text → popup → **No color** under *Suggested*, or the **⌫** button |
| Remove from a list | Popup → **This page** tab → ✕ next to the item |
| Clear a whole page | Popup → **This page** → *Clear page* (click twice to confirm) |

## 4. Pick good colors (contrast)
The popup's **Suggested for this page** row checks each color against the page's own text and background colors and shows a **contrast score**:
- **AAA** (7:1 or more): very easy to read
- **AA** (4.5:1 or more): good
- **Low**: hard to read, so avoid it

*Customization* also has:
- **Highlight strength**: how strong the color is
- **Text color: Auto contrast**: switches the text to black or white, whichever reads better
- **Style**: fill, underline, or both

## 5. Auto-select advanced words and phrases
Open the popup → **Auto-select**. All three modes are **on by default**:

| Mode | Looks like | Marks |
|---|---|---|
| Advanced words | <span>cyan with a dotted underline</span> | academic, newspaper and IELTS band 7–9 vocabulary (B2 / C1 / C2) |
| Advanced phrases | violet with a dashed underline | collocations and linking phrases, e.g. *shed light on* |
| Writer check | red wavy underline | weak or wordy words such as *very* or *in order to*. Hover for a tip. |

- **Mark words from level:** *All levels* is selected by default. To narrow it down, click one or more of **B2**, **C1** or **C2**; click *All levels* to go back.
- **Click an auto-marked word** to hear it 🔊, **+ Save** it to your own highlights, or **Ignore** it so it is never marked again.
- **Page vocabulary level** shows how many advanced words the page uses per 1,000 words. A higher number means a harder text.
- Cyan and violet are **reserved** for auto-select, so you can't use them for your own highlights.

## 6. Choose which websites it runs on
- **Turn off for one site:** popup → *Turn off here* at the top.
- **Run only on chosen sites:**
  1. Popup → *Customization* → **Run the extension on** → **Only sites I choose**.
  2. **Paste a link** into the box and click **Add**. For example, `https://www.bbc.com/news/world` is saved as `bbc.com`. You can also type a domain such as `nature.com`.
  3. The popup shows the **last two sites** you added. To see or edit all of them, use **Dashboard → Settings**.
- Subdomains are included automatically: `bbc.com` also covers `www.bbc.com` and `news.bbc.com`.

## 7. The Word dashboard
Open it with the popup's **Open dashboard →** button, or right-click the extension icon → *Options*.

- **Overview:** totals, highlights by color, auto words by level, the words you meet most often, and recent highlights.
- **Word boxes:**
  - **My selections**, **Auto words** and **Auto phrases** each have their own box.
  - **Merged** combines whichever boxes you tick and removes duplicates.
  - Filter by color, level, website or search text.
  - **Separator:** the default is `; `. Type `\n` to put each word on its own line.
  - Each box has **Copy**, **AI prompt · English**, **AI prompt · বাংলা** and **Download**.
- **All words:** every word, with the sentence it came from. Each one has 🔊, an EN or বা prompt, a recolor option, Ignore and Delete.
- **Settings:** site lists, auto-select options, ignored words, prompt templates and backups.

## 8. Learn words with AI (English and বাংলা)
1. Click **AI prompt · English** or **AI prompt · বাংলা** on any box, word, or the popup.
2. The prompt is copied. Paste it into **ChatGPT, Claude or Gemini**.
3. The AI explains each word using the **Cambridge Dictionary**:
   - pronunciation
   - every part of speech, each with its definition, CEFR level and examples
   - word family, collocations, synonyms and antonyms
   - what it means in the sentence where you found it
4. The **Bangla prompt** adds:
   - বাংলা অর্থ (the Bangla meaning) and a Bangla explanation
   - Bangla translations of the examples
   - the closest Bangla synonyms, each with its simple English word in brackets, e.g. প্রচুর (plenty)

You can edit both prompts in **Dashboard → Settings → AI prompt templates**.

## 9. Back up and update
- **Back up:** Dashboard → Settings → **Export backup (.json)**. Restore it with **Import backup**.
- **Update to a new version:**
  1. Download the new zip from [Releases](https://github.com/Nijam-Uddin-Qudraty/color-highlighter/releases).
  2. Unzip it **over the same folder** you installed from.
  3. In `chrome://extensions`, click **↻ reload** on Color Highlighter.
- Your highlights stay, because they are stored in the browser, not in the folder.
- ⚠️ Don't click **Remove**, which deletes your data. Also, **loading from a different folder** creates a separate copy of the extension with empty data, so export a backup first and import it afterwards.

## 10. Tips for IELTS learners, writers and journalists
- **IELTS:** read Guardian, BBC or Economist articles with *Advanced words* on. Save 5 new C1/C2 words a day, then send the Bangla or English prompt to an AI and write one sentence with each word.
- **Use color meanings:** for example, yellow = new word, green = collocation, blue = useful phrase for essays, pink = grammar pattern. Then filter the Word boxes by color.
- **Writers:** turn on *Writer check* while reading your own published drafts to find weak or wordy words.
- **Journalists:** use *Advanced phrases* to collect strong headline verbs and collocations from quality papers.

## 11. Troubleshooting
| Problem | Fix |
|---|---|
| The color bar doesn't appear | Reload the tab. Check that *Show color bar when I select text* is on and the site isn't turned off. |
| It doesn't work on a page | Chrome blocks extensions on `chrome://` pages and the Chrome Web Store. PDFs opened in Chrome are not supported. |
| A highlight didn't come back | The page's text changed since you highlighted it. Highlight it again. |
| Too many auto marks | Pick a single level (e.g. **C2**), turn off a mode, or *Ignore* common words. |
| No pronunciation | Your system needs an English voice: in Windows, go to Settings → Time & language → Speech. |

Found a bug or have an idea? [Open an issue](https://github.com/Nijam-Uddin-Qudraty/color-highlighter/issues).
⭐ If this helps you, please [star the repo](https://github.com/Nijam-Uddin-Qudraty/color-highlighter).
