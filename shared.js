// Shared constants and helpers used across content scripts and background

const CHIBI_STORAGE_KEY = 'chibi_buddy_config';

const DEFAULT_PROFILES = [
  {
    id: 'default',
    name: 'Default Profile',
    fields: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      zip: '',
      password: '',
      company: ''
    }
  }
];

const DEFAULT_CONFIG = {
  mode: 'roam',        // 'roam' | 'corner'
  visible: true,
  activeProfileId: 'default',
  profiles: DEFAULT_PROFILES,
  searchEngine: 'brave',  // 'brave' | 'google' | 'duckduckgo'
  chibiScale: 1.0,
  chibiVariant: 'cat',   // character variant
  roamSpeed: 5,          // seconds between roam moves
};

const SEARCH_URLS = {
  brave: 'https://search.brave.com/search?q=',
  google: 'https://www.google.com/search?q=',
  duckduckgo: 'https://duckduckgo.com/?q=',
};

// Initialize config in storage
async function initConfig() {
  const result = await chrome.storage.local.get(CHIBI_STORAGE_KEY);
  if (!result[CHIBI_STORAGE_KEY]) {
    await chrome.storage.local.set({ [CHIBI_STORAGE_KEY]: DEFAULT_CONFIG });
    return DEFAULT_CONFIG;
  }
  // Merge with defaults to handle new fields
  const config = { ...DEFAULT_CONFIG, ...result[CHIBI_STORAGE_KEY] };
  return config;
}

async function getConfig() {
  const result = await chrome.storage.local.get(CHIBI_STORAGE_KEY);
  if (result[CHIBI_STORAGE_KEY]) {
    return { ...DEFAULT_CONFIG, ...result[CHIBI_STORAGE_KEY] };
  }
  return DEFAULT_CONFIG;
}

async function setConfig(updates) {
  const config = await getConfig();
  const newConfig = { ...config, ...updates };
  await chrome.storage.local.set({ [CHIBI_STORAGE_KEY]: newConfig });
  return newConfig;
}

// Message types for communication
const MSG = {
  // Popup -> Background
  GET_CONFIG: 'get_config',
  SET_CONFIG: 'set_config',
  SEARCH_QUERY: 'search_query',
  
  // Content -> Background
  GET_PROFILES: 'get_profiles',
  AUTOFILL_PAGE: 'autofill_page',
  
  // Background -> Content
  CONFIG_UPDATED: 'config_updated',
  AUTOFILL_RESULT: 'autofill_result',
  
  // Content <-> Background
  TOGGLE_MODE: 'toggle_mode',
  TOGGLE_VISIBILITY: 'toggle_visibility',
  CHIBI_CLICK: 'chibi_click',
};
