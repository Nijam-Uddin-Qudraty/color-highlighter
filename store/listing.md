# Store listing (Chrome Web Store / Microsoft Edge Add-ons)

Run `node scripts/build.js`, then upload **`dist/color-highlighter.zip`** to Chrome, Edge or Opera, and **`dist/color-highlighter-firefox.zip`** to Firefox. Copy the fields below into each developer dashboard.

**Name:** Color Highlighter – Vocabulary Builder

**Summary (132 chars max):**
Highlight words in colors, auto-find advanced IELTS & academic vocabulary, and turn it into AI learning prompts in English & Bangla.

**Category:** Education

**Language:** English

**Description:**
Highlight any word or sentence on any website in your own colors. Your highlights are saved and come back every time you return to the page.

Built for IELTS candidates, English learners, writers and journalists:

• Floating color bar on selection, right-click menu, and the Alt+Shift+H shortcut
• Color suggestions ranked by readability (WCAG contrast), plus custom named colors
• Auto-select: marks advanced words (B2/C1/C2), phrases and collocations in reserved colors
• Writer check: flags weak, wordy and overused words, with tips
• Page vocabulary level meter
• Pronounce any saved word
• Word dashboard: filter by color, level or page, and merge your words with the auto-found ones
• One-click AI prompts (English and বাংলা) for full dictionary-style explanations: every part of speech, examples, synonyms, Bangla meanings and Bangla synonyms with English in brackets
• Turn it off on chosen sites, or run it only on sites you pick
• 100% private: everything is stored on your device, with no account and no tracking

**Single purpose (Chrome asks for this):**
Highlight and collect words and phrases on web pages to help users learn vocabulary.

**Permission justifications:**
- Host permission (all sites): the user can highlight text on any page they visit, and saved highlights are drawn back on that page.
- storage / unlimitedStorage: highlights and settings are stored locally on the device.
- contextMenus: provides the "Highlight selection" right-click menu.
- scripting / activeTab / tabs: lets the popup communicate with the active tab, and injects the highlighter into tabs opened before installation.

**Data usage:** does not collect or transmit user data. Privacy policy: link to PRIVACY.md on GitHub.

**Screenshots needed:** 1280×800 PNGs, for example (1) a page with highlights and the color bar, (2) the auto-select popup tab, (3) Word boxes in the dashboard, (4) the overview charts.

## Where to publish
| Store | Cost | Link |
|---|---|---|
| Microsoft Edge Add-ons | Free | https://partner.microsoft.com/dashboard/microsoftedge |
| Chrome Web Store | One-time US$5 developer fee | https://chrome.google.com/webstore/devconsole |
| Opera Add-ons | Free | https://addons.opera.com/developer |
| Firefox Add-ons (AMO) | Free | https://addons.mozilla.org/developers/ |

### Firefox (AMO) notes
- Upload `color-highlighter-firefox.zip`, **not** the Chrome zip.
- Add-on ID: `color-highlighter@nijam-uddin-qudraty`. Keep it the same for every update.
- Data collection: the manifest declares **none**, matching PRIVACY.md.
- If AMO asks for source code: no build step or minification is used, so the zip *is* the source. Answer "No".
- Reviewers may see warnings about `innerHTML`. All page text inserted that way is escaped first, and these are warnings, not errors.

Chrome users can also install the Edge or Opera build manually, and every Chromium browser can use the GitHub release zip via "Load unpacked".
