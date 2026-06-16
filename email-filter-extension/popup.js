/**
 * Smart Email Filter — Popup Script
 *
 * Manages the popup UI: settings, stats, and
 * communication with background & content scripts.
 */

// ——— DOM refs ———
const $ = (id) => document.getElementById(id);
const enabled        = $('enabled');
const modeShowAll    = $('modeShowAll');
const modeHideJunk   = $('modeHideJunk');
const modeImportantOnly = $('modeImportantOnly');
const modeSortImportance = $('modeSortImportance');
const highlightImp   = $('highlightImportant');
const dimJunk        = $('dimJunk');
const whitelistInput = $('whitelistInput');
const saveBtn        = $('saveBtn');
const classifyNowBtn = $('classifyNowBtn');
const resetBtn       = $('resetBtn');
const toastEl        = $('toast');
const statImportant  = $('statImportant');
const statJunk       = $('statJunk');
const statTotal      = $('statTotal');

let toastTimer = null;

function showToast(msg) {
  clearTimeout(toastTimer);
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2000);
}

// ——— Load settings from storage ———
async function loadSettings() {
  const result = await chrome.storage.local.get('settings');
  const s = result.settings || {};
  enabled.checked       = s.enabled !== false;
  modeShowAll.checked   = s.filterMode === 'show_all' || !s.filterMode;
  modeHideJunk.checked  = s.filterMode === 'hide_junk';
  modeImportantOnly.checked = s.filterMode === 'important_only';
  modeSortImportance.checked = s.filterMode === 'sort_by_importance';
  highlightImp.checked  = s.highlightImportant !== false;
  dimJunk.checked       = s.dimJunk !== false;
  const whitelist = [...(s.whitelist || []), ...(s.userDomains || [])];
  whitelistInput.value  = whitelist.join('\n');
}

// ——— Get current filter mode ———
function getFilterMode() {
  if (modeHideJunk.checked) return 'hide_junk';
  if (modeImportantOnly.checked) return 'important_only';
  if (modeSortImportance.checked) return 'sort_by_importance';
  return 'show_all';
}

// ——— Save settings ———
async function saveSettings() {
  const whitelistLines = whitelistInput.value
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 0);

  const settings = {
    enabled: enabled.checked,
    filterMode: getFilterMode(),
    highlightImportant: highlightImp.checked,
    dimJunk: dimJunk.checked,
    whitelist: whitelistLines,
    userDomains: [],
  };

  await chrome.storage.local.set({ settings });

  // Notify the active content script
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) {
    chrome.tabs.sendMessage(tab.id, { type: 'settingsUpdated' }).catch(() => {});
  }

  showToast('Settings saved ✓');
}

// ——— Trigger re-classify on active tab ———
async function reclassifyNow() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) {
    chrome.tabs.sendMessage(tab.id, { type: 'reclassify' }).catch(() => {
      showToast('No email page open');
    });
    showToast('Re-classifying...');
  } else {
    showToast('No email page open');
  }
}

// ——— Load stats ———
async function loadStats() {
  try {
    const result = await chrome.storage.local.get('stats');
    const stats = result.stats || { important: 0, junk: 0, total: 0 };
    statImportant.textContent = stats.important ?? 0;
    statJunk.textContent      = stats.junk ?? 0;
    statTotal.textContent     = stats.total ?? 0;
  } catch {
    // Stats not available yet
  }
}

// ——— Reset settings ———
async function resetSettings() {
  await chrome.storage.local.remove('settings');
  await chrome.storage.local.remove('stats');
  showToast('Reset to defaults');
  loadSettings();
  loadStats();
  reclassifyNow();
}

// ——— Event listeners ———
saveBtn.addEventListener('click', saveSettings);
classifyNowBtn.addEventListener('click', reclassifyNow);
resetBtn.addEventListener('click', resetSettings);

// Auto-save on toggle / radio change
enabled.addEventListener('change', saveSettings);
document.querySelectorAll('input[name="filterMode"]').forEach(r => {
  r.addEventListener('change', saveSettings);
});
highlightImp.addEventListener('change', saveSettings);
dimJunk.addEventListener('change', saveSettings);

// ——— Init ———
document.addEventListener('DOMContentLoaded', () => {
  loadSettings();
  loadStats();
});
