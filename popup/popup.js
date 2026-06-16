// Chibi Buddy - Popup Script

document.addEventListener('DOMContentLoaded', async () => {
  // Load current config
  const config = await getConfig();
  
  // Update UI with config
  updateUI(config);

  // --- Event Handlers ---

  // Toggle mode (roam/corner)
  document.getElementById('toggleModeBtn').addEventListener('click', async () => {
    const config = await getConfig();
    const newMode = config.mode === 'corner' ? 'roam' : 'corner';
    
    await chrome.runtime.sendMessage({
      type: MSG.TOGGLE_MODE,
      mode: newMode,
    });

    const updated = await getConfig();
    updateUI(updated);
    window.close();
  });

  // Toggle visibility
  document.getElementById('toggleVisBtn').addEventListener('click', async () => {
    const result = await chrome.runtime.sendMessage({
      type: MSG.TOGGLE_VISIBILITY,
    });

    if (result && result.success) {
      const config = await getConfig();
      updateUI(config);
    }
    window.close();
  });

  // Auto-fill current page
  document.getElementById('autofillBtn').addEventListener('click', async () => {
    // Send to the current tab's content script
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    try {
      const result = await chrome.tabs.sendMessage(tab.id, { type: MSG.AUTOFILL_PAGE });
      if (result && result.success) {
        showTemporaryStatus(`✅ Filled ${result.count} fields`);
      } else {
        showTemporaryStatus('⚠️ No fillable fields found');
      }
    } catch (err) {
      showTemporaryStatus('⚠️ Reload page to use auto-fill');
    }
  });

  // Search
  const searchInput = document.getElementById('searchInput');
  const searchBtn = document.getElementById('searchBtn');
  const engineSelect = document.getElementById('engineSelect');

  // Set saved engine
  engineSelect.value = config.searchEngine || 'brave';

  async function doSearch() {
    const query = searchInput.value.trim();
    if (!query) return;

    await chrome.runtime.sendMessage({
      type: MSG.SEARCH_QUERY,
      query,
      engine: engineSelect.value,
    });

    // Save engine preference
    await chrome.runtime.sendMessage({
      type: MSG.SET_CONFIG,
      updates: { searchEngine: engineSelect.value },
    });

    window.close();
  }

  searchBtn.addEventListener('click', doSearch);
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') doSearch();
  });

  // Settings / Options
  document.getElementById('settingsBtn').addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });

  document.getElementById('openOptionsBtn').addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });
});

/**
 * Update popup UI with config data
 */
function updateUI(config) {
  // Mode label
  const modeLabel = document.getElementById('modeLabel');
  if (config.mode === 'corner') {
    modeLabel.textContent = 'Free Roam';
  } else {
    modeLabel.textContent = 'Pin to Corner';
  }

  // Visibility label
  const visLabel = document.getElementById('visLabel');
  const statusDot = document.getElementById('statusDot');
  if (config.visible === false) {
    visLabel.textContent = 'Show';
    statusDot.textContent = '● Hidden';
    statusDot.style.color = '#FF6B6B';
  } else {
    visLabel.textContent = 'Hide';
    statusDot.textContent = '● Online';
    statusDot.style.color = '#2ED573';
  }

  // Profile info
  const profileInfo = document.getElementById('profileInfo');
  if (config.profiles && config.profiles.length > 0) {
    const activeProfile = config.profiles.find(p => p.id === config.activeProfileId) || config.profiles[0];
    const filledCount = Object.values(activeProfile.fields).filter(v => v && v.trim()).length;
    profileInfo.innerHTML = `
      <span class="profile-name">${escapeHtml(activeProfile.name)}</span>
      <span class="profile-fields-count">${filledCount} fields set</span>
    `;
  } else {
    profileInfo.innerHTML = `<span class="profile-name">No profile configured</span>`;
  }
}

/**
 * Show a temporary status message in the popup
 */
function showTemporaryStatus(msg) {
  const existing = document.querySelector('.temp-status');
  if (existing) existing.remove();

  const div = document.createElement('div');
  div.className = 'temp-status';
  div.textContent = msg;
  div.style.cssText = `
    position: fixed; bottom: 8px; left: 50%; transform: translateX(-50%);
    background: #333; color: white; padding: 6px 16px;
    border-radius: 20px; font-size: 12px; font-weight: 600;
    z-index: 999; white-space: nowrap;
    animation: fadeInOut 2.5s ease forwards;
  `;

  // Add keyframes if not exist
  if (!document.getElementById('toast-keyframes')) {
    const style = document.createElement('style');
    style.id = 'toast-keyframes';
    style.textContent = `
      @keyframes fadeInOut {
        0% { opacity: 0; transform: translateX(-50%) translateY(8px); }
        15% { opacity: 1; transform: translateX(-50%) translateY(0); }
        75% { opacity: 1; transform: translateX(-50%) translateY(0); }
        100% { opacity: 0; transform: translateX(-50%) translateY(-8px); }
      }
    `;
    document.head.appendChild(style);
  }

  document.body.appendChild(div);
  setTimeout(() => div.remove(), 2600);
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

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
