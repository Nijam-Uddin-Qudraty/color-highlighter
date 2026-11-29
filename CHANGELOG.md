# Changelog

## 2.0.0 – 2026-11-30
- Firefox build (`color-highlighter-firefox.zip`): event-page background, add-on ID, "no data collected" declaration; zips now use forward-slash paths
- `node scripts/build.js` builds both Chrome and Firefox zips
- "Turn on auto-select" master switch: auto-select stays off until the user turns it on
- Choose the color of each auto-select mode (6 word colors, 6 phrase colors, 4 writer-check colors); chosen colors are reserved
- "No color" swatch moved to the front of the page color bar and made clearer
- Simple prompts renamed "AI Dictionary" and "AI Translation (বাংলা)": word, pronunciation, type, meaning, family, synonyms, antonyms
- Detection ignores extra spaces, line breaks, non-breaking spaces and curly apostrophes; highlights restore even if the page's spacing changes
- Transparent "No color" option in the color suggestions and the page color bar removes highlights
- "Only sites I choose": paste a link or domain to add it; the popup shows the last two added, the dashboard shows all
- Word levels: "All levels" by default, or pick any mix of B2 / C1 / C2
- All auto-select modes are on by default
- More compact "Your colors" row
- Tip linking to the dashboard and the new step-by-step guide (docs/GUIDE.md)
- Auto-selection of advanced words (about 900, tagged B2/C1/C2) and phrases (about 160) in reserved cyan and violet colors
- Writer check: marks weak, wordy and overused words, with tips
- Click an auto-found word to pronounce it, save it to your words, or ignore it
- Page vocabulary level meter
- Turn the extension on or off per site, or run it only on chosen domains
- Remove highlights by selecting across them (⌫), from the popup's page list, or from the right-click menu
- Saves the sentence each word came from, for context
- Word dashboard: overview charts, word boxes (mine / auto words / auto phrases / merged), full word list, settings, help
- AI learning prompts in English and Bangla (Cambridge-style, all parts of speech, Bangla synonyms with English in brackets), with editable templates
- Pronunciation using the browser's built-in voice
- Backup export and import

## 1.0.0
- Colored highlights saved and restored per page, contrast-based color suggestions, customization, collection page with color filter and separator
