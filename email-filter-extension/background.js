/**
 * Smart Email Filter — Background Service Worker
 *
 * Handles installation, storage initialization, and
 * communication between content script and popup.
 */

const DEFAULT_SETTINGS = {
  enabled: true,
  filterMode: 'show_all',       // 'show_all' | 'important_only' | 'hide_junk'
  highlightImportant: true,     // show green border on important emails
  dimJunk: true,                // dim / reduce opacity on junk emails
  whitelist: [
    '@greenhouse.io', '@lever.co', '@workable.com',
    '@breezy.hr', '@indeed.com', '@ziprecruiter.com',
    '@linkedin.com', '@glassdoor.com', '@monster.com',
    '@dice.com', '@careerbuilder.com',
  ],
  userDomains: [],              // user-added domains
};

chrome.runtime.onInstalled.addListener(async (details) => {
  // Initialize default settings on first install
  const result = await chrome.storage.local.get('settings');
  if (!result.settings) {
    await chrome.storage.local.set({ settings: DEFAULT_SETTINGS });
  }

  if (details.reason === 'install') {
    // Open the welcome / options page
    chrome.runtime.openOptionsPage?.();
  }
});

// Listen for messages from popup or content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.type) {
    case 'getSettings':
      chrome.storage.local.get('settings').then((result) => {
        sendResponse(result.settings || DEFAULT_SETTINGS);
      });
      return true; // keep channel open for async

    case 'updateSettings':
      chrome.storage.local.set({ settings: message.settings }).then(() => {
        // Notify all tabs with content script to re-evaluate
        chrome.tabs.query({ url: [
          'https://mail.google.com/*',
          'https://outlook.live.com/*',
          'https://outlook.office.com/*',
          'https://outlook.office365.com/*',
        ]}, (tabs) => {
          for (const tab of tabs) {
            chrome.tabs.sendMessage(tab.id, { type: 'settingsUpdated' }).catch(() => {});
          }
        });
        sendResponse({ success: true });
      });
      return true;

    case 'resetSettings':
      chrome.storage.local.set({ settings: DEFAULT_SETTINGS }).then(() => {
        chrome.tabs.query({ url: [
          'https://mail.google.com/*',
          'https://outlook.live.com/*',
          'https://outlook.office.com/*',
          'https://outlook.office365.com/*',
        ]}, (tabs) => {
          for (const tab of tabs) {
            chrome.tabs.sendMessage(tab.id, { type: 'settingsUpdated' }).catch(() => {});
          }
        });
        sendResponse({ success: true });
      });
      return true;

    case 'getStats':
      // Return some stats if we track them
      chrome.storage.local.get('stats').then((result) => {
        sendResponse(result.stats || { important: 0, junk: 0, total: 0 });
      });
      return true;

    case 'updateStats':
      chrome.storage.local.set({ stats: message.stats });
      sendResponse({ success: true });
      return true;
  }
});
