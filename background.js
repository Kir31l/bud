// Chibi Buddy - Background Service Worker
// Handles: search, tab creation, message routing, config management

importScripts('shared.js');

// Initialize config on install
chrome.runtime.onInstalled.addListener(async (details) => {
  await initConfig();
  
  if (details.reason === 'install') {
    // Open options page on first install
    chrome.runtime.openOptionsPage();
  }
});

// Handle messages from popup and content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  const handler = messageHandlers[request.type];
  if (handler) {
    handler(request, sender, sendResponse);
    return true; // Keep channel open for async response
  }
});

const messageHandlers = {
  // Get full config
  [MSG.GET_CONFIG]: async (request, sender, sendResponse) => {
    const config = await getConfig();
    sendResponse({ success: true, config });
  },

  // Update config
  [MSG.SET_CONFIG]: async (request, sender, sendResponse) => {
    try {
      const newConfig = await setConfig(request.updates);
      // Broadcast config update to all tabs with chibi
      broadcastToContentScripts({ type: MSG.CONFIG_UPDATED, config: newConfig });
      sendResponse({ success: true, config: newConfig });
    } catch (err) {
      sendResponse({ success: false, error: err.message });
    }
  },

  // Search query - open new tab with grounded search results
  [MSG.SEARCH_QUERY]: async (request, sender, sendResponse) => {
    try {
      const config = await getConfig();
      const engine = request.engine || config.searchEngine || 'brave';
      const searchUrl = SEARCH_URLS[engine] || SEARCH_URLS.brave;
      const query = encodeURIComponent(request.query);
      
      await chrome.tabs.create({ url: `${searchUrl}${query}` });
      
      sendResponse({ success: true, url: `${searchUrl}${query}` });
    } catch (err) {
      sendResponse({ success: false, error: err.message });
    }
  },

  // Get profiles for auto-fill
  [MSG.GET_PROFILES]: async (request, sender, sendResponse) => {
    try {
      const config = await getConfig();
      const activeProfile = config.profiles.find(p => p.id === config.activeProfileId) || config.profiles[0];
      sendResponse({ success: true, profiles: config.profiles, activeProfile });
    } catch (err) {
      sendResponse({ success: false, error: err.message });
    }
  },

  // Auto-fill current page (from content script fallback)
  [MSG.AUTOFILL_PAGE]: async (request, sender, sendResponse) => {
    try {
      // Forward to active tab's content script
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tabs.length === 0) {
        sendResponse({ success: false, error: 'No active tab' });
        return;
      }
      const result = await chrome.tabs.sendMessage(tabs[0].id, { type: MSG.AUTOFILL_PAGE });
      sendResponse(result || { success: false, error: 'No response from content script' });
    } catch (err) {
      sendResponse({ success: false, error: err.message });
    }
  },

  // Toggle mode (roam / corner)
  [MSG.TOGGLE_MODE]: async (request, sender, sendResponse) => {
    try {
      const newMode = request.mode === 'corner' ? 'corner' : 'roam';
      const config = await setConfig({ mode: newMode });
      broadcastToContentScripts({ type: MSG.CONFIG_UPDATED, config });
      sendResponse({ success: true, mode: newMode });
    } catch (err) {
      sendResponse({ success: false, error: err.message });
    }
  },

  // Toggle visibility
  [MSG.TOGGLE_VISIBILITY]: async (request, sender, sendResponse) => {
    try {
      const config = await getConfig();
      const newVisible = !config.visible;
      await setConfig({ visible: newVisible });
      broadcastToContentScripts({ type: MSG.CONFIG_UPDATED, config: { ...config, visible: newVisible } });
      sendResponse({ success: true, visible: newVisible });
    } catch (err) {
      sendResponse({ success: false, error: err.message });
    }
  },
};

// Broadcast a message to all tabs with active content scripts
async function broadcastToContentScripts(message) {
  try {
    const tabs = await chrome.tabs.query({});
    for (const tab of tabs) {
      try {
        await chrome.tabs.sendMessage(tab.id, message);
      } catch (e) {
        // Tab may not have content script loaded, skip silently
      }
    }
  } catch (err) {
    // Silently fail - content scripts may not be loaded everywhere
  }
}
