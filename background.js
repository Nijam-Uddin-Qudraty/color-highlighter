// Chrome loads this as a service worker (needs importScripts); Firefox loads shared.js first via manifest.
if (typeof importScripts === 'function') importScripts('shared.js');

async function buildMenus() {
  const s = await HLX.getSettings();
  await chrome.contextMenus.removeAll();
  chrome.contextMenus.create({ id: 'hlx-root', title: 'Highlight selection', contexts: ['selection'] });
  s.palette.forEach((p, i) => {
    chrome.contextMenus.create({ id: 'hlx-color-' + i, parentId: 'hlx-root', title: p.name, contexts: ['selection'] });
  });
  chrome.contextMenus.create({ id: 'hlx-sep', parentId: 'hlx-root', type: 'separator', contexts: ['selection'] });
  chrome.contextMenus.create({ id: 'hlx-erase', parentId: 'hlx-root', title: 'Remove highlights in selection', contexts: ['selection'] });
  chrome.contextMenus.create({ id: 'hlx-open', parentId: 'hlx-root', title: 'Open word dashboard', contexts: ['selection'] });
}

chrome.runtime.onInstalled.addListener(buildMenus);
chrome.runtime.onStartup.addListener(buildMenus);

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local' || !changes.settings) return;
  const a = JSON.stringify((changes.settings.oldValue || {}).palette);
  const b = JSON.stringify((changes.settings.newValue || {}).palette);
  if (a !== b) buildMenus();
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'hlx-open') return chrome.runtime.openOptionsPage();
  if (!tab) return;
  if (info.menuItemId === 'hlx-erase') {
    try { await HLX.sendToTab(tab.id, { type: 'eraseSelection' }); } catch (e) { /* restricted page */ }
    return;
  }
  const m = String(info.menuItemId).match(/^hlx-color-(\d+)$/);
  if (!m) return;
  const s = await HLX.getSettings();
  const p = s.palette[Number(m[1])];
  if (!p) return;
  await HLX.saveSettings({ activeColor: p.color });
  try { await HLX.sendToTab(tab.id, { type: 'highlight', color: p.color }); } catch (e) { /* restricted page */ }
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== 'highlight-selection') return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) return;
  const s = await HLX.getSettings();
  try { await HLX.sendToTab(tab.id, { type: 'highlight', color: s.activeColor }); } catch (e) { /* restricted page */ }
});
