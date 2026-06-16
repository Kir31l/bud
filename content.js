// Chibi Buddy - Main Content Script
// Injects the chibi character overlay and auto-fill system into every page

(function() {
  'use strict';

  let chibi = null;
  let autofiller = null;
  let shadowRoot = null;

  /**
   * Initialize the chibi buddy overlay
   */
  async function init() {
    // Avoid injecting into chrome:// or extension pages
    if (isRestrictedPage()) return;

    // Don't inject twice
    if (document.querySelector('#chibi-buddy-host')) return;

    try {
      const config = await getConfig();
      
      // Create shadow DOM host for isolation
      const host = document.createElement('div');
      host.id = 'chibi-buddy-host';
      host.style.all = 'initial';
      
      // Use closed shadow DOM for maximum isolation
      shadowRoot = host.attachShadow({ mode: 'closed' });
      
      // Inject CSS
      const style = document.createElement('style');
      style.textContent = getChibiStyles();
      shadowRoot.appendChild(style);
      
      // Append host to body
      document.body.appendChild(host);

      // Initialize autofiller
      autofiller = new FormAutoFiller();

          // Initialize chibi character with autofiller reference
          chibi = new ChibiCharacter(shadowRoot, config, autofiller);

      // Handle messages from background/popup
      setupMessageHandlers();

      // Log that we're alive
      console.log('🌸 Chibi Buddy is here!');
      
      // Welcome message
      setTimeout(() => {
        if (chibi) chibi.showSpeech('Hi! Click me! ♥', 3000);
      }, 500);
      
    } catch (err) {
      console.warn('Chibi Buddy initialization error:', err);
    }
  }

  /**
   * Check if this is a restricted browser page
   */
  function isRestrictedPage() {
    const url = window.location.href;
    return url.startsWith('chrome://') || 
           url.startsWith('about:') || 
           url.startsWith('chrome-extension://') ||
           url.startsWith('brave://') ||
           url.startsWith('edge://');
  }

  /**
   * Get the chibi CSS content (injected via shadow DOM)
   */
  function getChibiStyles() {
    // The CSS is loaded separately as a file, but we also need it inline
    // for the shadow DOM. We'll fetch our own CSS file.
    // For now, get it from the injected <link> or inline it here
    return getComputedChibiCSS();
  }

  /**
   * Return full CSS for the chibi character (embedded for Shadow DOM isolation)
   */
  function getComputedChibiCSS() {
    return `
:host { all: initial; display: block; }
.chibi-buddy-root {
  --chibi-scale: 1;
  --chibi-size: 120px;
  --chibi-transition-speed: 0.8s;
  position: fixed;
  z-index: 2147483647;
  pointer-events: none;
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
  user-select: none;
}
.chibi-buddy-character {
  position: relative;
  width: calc(var(--chibi-size) * var(--chibi-scale));
  height: calc(var(--chibi-size) * 1.17 * var(--chibi-scale));
  pointer-events: auto;
  cursor: grab;
  transition: transform var(--chibi-transition-speed) cubic-bezier(0.34, 1.56, 0.64, 1), left var(--chibi-transition-speed) cubic-bezier(0.34, 1.56, 0.64, 1), top var(--chibi-transition-speed) cubic-bezier(0.34, 1.56, 0.64, 1);
  filter: drop-shadow(0 4px 8px rgba(0,0,0,0.2));
}
.chibi-buddy-character:active { cursor: grabbing; }
.chibi-buddy-character svg { width: 100%; height: 100%; display: block; }
.chibi-buddy-character.roaming { animation: chibi-breathe 3s ease-in-out infinite; }
.chibi-buddy-character.roaming.moving { animation: chibi-breathe 3s ease-in-out infinite, chibi-hopping 0.4s ease-out; }
.chibi-buddy-root.corner-mode .chibi-buddy-character {
  position: fixed; bottom: 16px; right: 16px; top: auto; left: auto;
  animation: chibi-breathe 3s ease-in-out infinite;
}
.chibi-buddy-speech {
  position: absolute; bottom: calc(100% + 8px); left: 50%;
  transform: translateX(-50%);
  background: white; border: 2px solid #FFB6C1; border-radius: 16px;
  padding: 8px 14px; font-size: 13px; color: #333;
  white-space: nowrap; pointer-events: auto;
  box-shadow: 0 2px 12px rgba(0,0,0,0.12);
  opacity: 0; transition: opacity 0.3s ease, transform 0.3s ease;
  transform: translateX(-50%) translateY(4px); font-weight: 500;
}
.chibi-buddy-speech::after {
  content: ''; position: absolute; top: 100%; left: 50%;
  margin-left: -6px; border: 6px solid transparent; border-top-color: white;
}
.chibi-buddy-speech.visible { opacity: 1; transform: translateX(-50%) translateY(0); }
.chibi-buddy-menu {
  position: absolute; bottom: calc(100% + 40px); left: 50%;
  transform: translateX(-50%);
  background: white; border: 2px solid #FFB6C1; border-radius: 16px;
  padding: 6px; min-width: 180px; pointer-events: auto;
  box-shadow: 0 4px 20px rgba(0,0,0,0.15);
  opacity: 0; transition: opacity 0.2s ease, transform 0.2s ease;
  transform: translateX(-50%) scale(0.95);
}
.chibi-buddy-menu.visible { opacity: 1; transform: translateX(-50%) scale(1); }
.chibi-buddy-menu-item {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 14px; border-radius: 10px;
  cursor: pointer; font-size: 13px; color: #444;
  transition: background 0.15s ease; font-weight: 500;
}
.chibi-buddy-menu-item:hover { background: #FFF0F5; }
.chibi-buddy-menu-item:active { background: #FFE4EC; }
.chibi-buddy-menu-item .icon { font-size: 16px; width: 24px; text-align: center; }
.chibi-buddy-menu-item .label { flex: 1; }
.chibi-buddy-menu-item .shortcut { font-size: 11px; color: #aaa; font-weight: 400; }
.chibi-buddy-tooltip {
  position: absolute; bottom: calc(100% + 4px); left: 50%;
  transform: translateX(-50%);
  background: rgba(0,0,0,0.8); color: white; padding: 4px 10px;
  border-radius: 8px; font-size: 11px; white-space: nowrap;
  opacity: 0; transition: opacity 0.2s ease; pointer-events: none;
}
.chibi-buddy-character:hover .chibi-buddy-tooltip { opacity: 1; }
.chibi-buddy-character.dragging {
  cursor: grabbing; transform: scale(1.08); transition: none;
}
.chibi-buddy-search-input {
  display: flex; align-items: center; gap: 6px;
  padding: 6px 10px; margin: 4px;
  background: #F8F9FA; border: 1.5px solid #FFB6C1; border-radius: 10px;
}
.chibi-buddy-search-input input {
  flex: 1; border: none; outline: none; background: transparent;
  font-size: 13px; font-family: inherit; color: #333;
  padding: 4px 0; min-width: 120px;
}
.chibi-buddy-search-input input::placeholder { color: #bbb; }
.chibi-buddy-search-btn {
  background: #FFB6C1; border: none; border-radius: 6px;
  padding: 4px 10px; font-size: 11px; font-weight: 600;
  color: white; cursor: pointer; transition: background 0.15s;
}
.chibi-buddy-search-btn:hover { background: #FF8FA3; }
.chibi-buddy-toast {
  position: fixed; bottom: 80px; right: 20px;
  background: #2ED573; color: white;
  padding: 10px 18px; border-radius: 12px; font-size: 13px;
  font-weight: 600; box-shadow: 0 4px 16px rgba(46, 213, 115, 0.3);
  z-index: 2147483647;
  opacity: 0; transform: translateY(10px);
  transition: all 0.3s ease; pointer-events: none;
  font-family: 'Segoe UI', system-ui, sans-serif;
}
.chibi-buddy-toast.error { background: #FF6B6B; box-shadow: 0 4px 16px rgba(255, 107, 107, 0.3); }
.chibi-buddy-toast.visible { opacity: 1; transform: translateY(0); }
@keyframes chibi-breathe {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-3px); }
}
@keyframes chibi-hopping {
  0% { transform: scale(1) translateY(0); }
  30% { transform: scale(0.95) translateY(-8px); }
  60% { transform: scale(1.02) translateY(-4px); }
  100% { transform: scale(1) translateY(0); }
}
@media (prefers-color-scheme: dark) {
  .chibi-buddy-menu { background: #2C2C2E; border-color: #FFB6C1; }
  .chibi-buddy-menu-item { color: #eee; }
  .chibi-buddy-menu-item:hover { background: #3A3A3C; }
  .chibi-buddy-speech { background: #2C2C2E; border-color: #FFB6C1; color: #eee; }
  .chibi-buddy-speech::after { border-top-color: #2C2C2E; }
  .chibi-buddy-search-input { background: #3A3A3C; }
  .chibi-buddy-search-input input { color: #eee; }
  .chibi-buddy-search-input input::placeholder { color: #777; }
}
`;
  }

  /**
   * Set up message listeners for background <-> content communication
   */
  function setupMessageHandlers() {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      switch (request.type) {
        case MSG.AUTOFILL_PAGE:
          handleAutofill(sendResponse);
          return true; // Keep channel open

        case MSG.CONFIG_UPDATED:
          if (chibi && request.config) {
            chibi.config = request.config;
            chibi.applyConfig();
          }
          break;

        case MSG.GET_CONFIG:
          getConfig().then(config => {
            sendResponse({ success: true, config });
          });
          return true;

        default:
          break;
      }
    });
  }

  /**
   * Handle auto-fill request from background/popup
   */
  async function handleAutofill(sendResponse) {
    try {
      if (!autofiller) {
        autofiller = new FormAutoFiller();
      }
      const result = await autofiller.fillPage();
      
      if (chibi) {
        if (result.count > 0) {
          chibi.showToast(`✨ Filled ${result.count} field${result.count !== 1 ? 's' : ''}!`);
        } else {
          chibi.showToast('No fillable fields found', true);
        }
      }
      
      sendResponse({ success: true, ...result });
    } catch (err) {
      console.warn('Auto-fill error:', err);
      if (chibi) chibi.showToast('Auto-fill failed', true);
      sendResponse({ success: false, error: err.message });
    }
  }

  /**
   * Get config from storage
   */
  async function getConfig() {
    try {
      const result = await chrome.storage.local.get(CHIBI_STORAGE_KEY);
      return result[CHIBI_STORAGE_KEY] || DEFAULT_CONFIG;
    } catch (e) {
      return DEFAULT_CONFIG;
    }
  }

  // Initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
