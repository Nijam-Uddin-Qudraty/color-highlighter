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
8. [AI Dictionary and AI Translation (বাংলা)](#8-ai-dictionary-and-ai-translation-বাংলা)
9. [Back up and update](#9-back-up-and-update)
10. [Tips for IELTS learners, writers and journalists](#10-tips-for-ielts-learners-writers-and-journalists)
11. [How the detectors work](#11-how-the-detectors-work)
12. [Troubleshooting](#12-troubleshooting)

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
Open the popup → **Auto-select** → switch on **Turn on auto-select**. Auto-select is **off until you turn it on**, so nothing is marked on its own. Once it is on, the three modes below (all ticked by default) mark text on every page you visit:

| Mode | Looks like | Marks |
|---|---|---|
| Advanced words | cyan with a dotted underline (default) | academic, newspaper and IELTS band 7–9 vocabulary (B2 / C1 / C2) |
| Advanced phrases | violet with a dashed underline (default) | collocations and linking phrases, e.g. *shed light on* |
| Writer check | red wavy underline (default) | weak or wordy words such as *very* or *in order to*. Hover for a tip. |

- **Mark words from level:** *All levels* is selected by default. To narrow it down, click one or more of **B2**, **C1** or **C2**; click *All levels* to go back.
- **Click an auto-marked word** to hear it 🔊, **+ Save** it to your own highlights, or **Ignore** it so it is never marked again.
- **Page vocabulary level** shows how many advanced words the page uses per 1,000 words. A higher number means a harder text.
- **Change the colors:** under each mode there is a row of small color dots. Click one to change that mode's color, and the page updates straight away. Words can be cyan, lime, sky, peach, mint or grey; phrases can be violet, rose, lavender, apricot, pale lime or light grey; writer check can be red, orange, purple or blue.
- The colors you choose for auto-select are **reserved**, so they can't be added as your own highlight colors, and auto marks never look like your own highlights. Every option keeps dark text easy to read.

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
  - Each box has **Copy**, **📘 AI Dictionary**, **🇧🇩 AI Translation · বাংলা** and **Download**.
- **All words:** every word, with the sentence it came from. Each one has 🔊, an EN or বা prompt, a recolor option, Ignore and Delete.
- **Settings:** site lists, auto-select options, ignored words, prompt templates and backups.

## 8. AI Dictionary and AI Translation (বাংলা)
These buttons copy a short **dictionary request** for your words. Paste it into ChatGPT, Claude or Gemini.

**📘 AI Dictionary** asks for exactly these lines per word, with nothing extra:
```
Word:
Pronunciation:   (UK and US IPA)
Word type:       (every type it is used as)
Meaning:         (one short line per word type)
Word family:
Synonyms:
Antonyms:
```

**🇧🇩 AI Translation (বাংলা)** asks for the same lines, plus:
- **বাংলা অর্থ:** a short Bangla meaning for each word type
- **বাংলা সমার্থক শব্দ:** Bangla synonyms, each with its simple English word in brackets, e.g. প্রচুর (plenty)

Where to find the buttons:
- **Popup:** the *Auto-select* tab (this page's auto-found words) and the *This page* tab (your highlights)
- **Dashboard:** every word box (*My selections*, *Auto words*, *Auto phrases*, *Merged*) and every word in *All words*

**Options:**
- To also send the sentence where you found each word, tick *Add the source sentence to AI requests* in Word boxes. It's off by default to keep the request short.
- To change the wording, go to Dashboard → Settings → *AI Dictionary & AI Translation templates*. Keep `{{ITEMS}}` where the word list should go.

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

## 11. How the detectors work
Everything runs **inside your browser** with built-in lists. Nothing is sent online.

**Advanced words (cyan)**
- Every word on the page with **4 or more letters** is checked against a list of about 900 words tagged B2, C1 or C2.
- Word endings are understood: *mitigated, mitigates, mitigating* → **mitigate**; *scrutinized* → **scrutinise**; *studies* → *study*; *committed* → *commit*.
- British and American spellings both match (*-ise / -ize*, *-our / -or*, *-yse / -yze*).
- Capital letters don't matter, and a trailing *'s* is ignored.

**Advanced phrases (violet)**
- The page text is matched against about 160 phrases, ignoring capital letters.
- **Spacing doesn't matter:** extra spaces, line breaks and non-breaking spaces between words still match. For example, `shed   light on` and `shed` + new line + `light on` both work.
- Hyphens are optional: *cutting-edge* = *cutting edge*.
- The first verb can change form: *play / plays / played / playing a pivotal role*.
- Some phrases accept alternatives: *play a (key / crucial / vital / pivotal…) role*, *a sharp (rise / decline) in*.

**Writer check (red wavy)**
- Works like the phrase detector, so spacing doesn't matter, and both straight ' and curly ’ apostrophes match (*today's* = *today’s*).

**Your own highlights**
- Spaces at the start or end of a selection are trimmed automatically.
- To bring a highlight back, the extension looks for the exact text plus a few words around it. If the page later changes only its **spacing or line breaks**, it still finds the text.

**Known limits**
- A phrase is detected only when all its words sit in the same piece of text. If a website puts **part of a phrase inside a link or in bold**, e.g. "shed **light** on", that phrase is skipped.
- Auto-select doesn't run inside text boxes, code blocks or editable areas.
- To keep pages fast, at most 3,000 auto marks are added per page.
- The word lists are curated, not a full dictionary, and the CEFR levels are approximate.

## 12. Troubleshooting
| Problem | Fix |
|---|---|
| The color bar doesn't appear | Reload the tab. Check that *Show color bar when I select text* is on and the site isn't turned off. |
| It doesn't work on a page | Chrome blocks extensions on `chrome://` pages and the Chrome Web Store. PDFs opened in Chrome are not supported. |
| A highlight didn't come back | The page's text changed since you highlighted it. Highlight it again. |
| Too many auto marks | Pick a single level (e.g. **C2**), turn off a mode, or *Ignore* common words. |
| No pronunciation | Your system needs an English voice: in Windows, go to Settings → Time & language → Speech. |

Found a bug or have an idea? [Open an issue](https://github.com/Nijam-Uddin-Qudraty/color-highlighter/issues).
⭐ If this helps you, please [star the repo](https://github.com/Nijam-Uddin-Qudraty/color-highlighter).
