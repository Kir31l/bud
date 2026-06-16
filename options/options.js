// Chibi Buddy - Options/Settings Page Script

document.addEventListener('DOMContentLoaded', () => {
  loadConfigAndSetupUI();
  setupNavigation();
});

/**
 * Load config and set up all UI
 */
async function loadConfigAndSetupUI() {
  const config = await getConfig();
  
  setupProfileUI(config);
  setupAppearanceUI(config);
  setupSearchUI(config);
  
  // Save handlers
  setupSaveHandlers(config);
}

/**
 * Navigation between tabs
 */
function setupNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const tab = item.dataset.tab;
      
      // Update nav
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');
      
      // Update tab content
      document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
      const targetTab = document.getElementById(`tab-${tab}`);
      if (targetTab) targetTab.classList.add('active');
    });
  });
}

/**
 * Set up profile section UI
 */
function setupProfileUI(config) {
  const profileSelect = document.getElementById('profileSelect');
  const activeProfile = config.profiles.find(p => p.id === config.activeProfileId) || config.profiles[0];
  
  // Populate profile selector
  profileSelect.innerHTML = '';
  config.profiles.forEach(profile => {
    const option = document.createElement('option');
    option.value = profile.id;
    option.textContent = profile.name;
    if (profile.id === config.activeProfileId) option.selected = true;
    profileSelect.appendChild(option);
  });
  
  // Load active profile fields
  if (activeProfile) {
    loadProfileFields(activeProfile);
  }
  
  // Profile select change
  profileSelect.addEventListener('change', async () => {
    const config = await getConfig();
    const profile = config.profiles.find(p => p.id === profileSelect.value);
    if (profile) {
      loadProfileFields(profile);
      // Update active profile
      config.activeProfileId = profile.id;
      await setConfig({ activeProfileId: profile.id });
    }
  });
  
  // Add profile
  document.getElementById('addProfileBtn').addEventListener('click', async () => {
    const config = await getConfig();
    const newProfile = {
      id: `profile_${Date.now()}`,
      name: `Profile ${config.profiles.length + 1}`,
      fields: {
        firstName: '', lastName: '', email: '', phone: '',
        address: '', city: '', state: '', zip: '',
        password: '', company: '', username: ''
      }
    };
    config.profiles.push(newProfile);
    config.activeProfileId = newProfile.id;
    await setConfig({ profiles: config.profiles, activeProfileId: newProfile.id });
    
    // Add to selector
    const option = document.createElement('option');
    option.value = newProfile.id;
    option.textContent = newProfile.name;
    option.selected = true;
    document.getElementById('profileSelect').appendChild(option);
    
    loadProfileFields(newProfile);
    showSaveStatus('profileSaveStatus', 'New profile created ✅');
  });
  
  // Delete profile
  document.getElementById('deleteProfileBtn').addEventListener('click', async () => {
    const config = await getConfig();
    if (config.profiles.length <= 1) {
      showSaveStatus('profileSaveStatus', 'Cannot delete the last profile', true);
      return;
    }
    
    const profileId = document.getElementById('profileSelect').value;
    config.profiles = config.profiles.filter(p => p.id !== profileId);
    config.activeProfileId = config.profiles[0].id;
    await setConfig({ profiles: config.profiles, activeProfileId: config.activeProfileId });
    
    // Re-render
    setupProfileUI(config);
    showSaveStatus('profileSaveStatus', 'Profile deleted');
  });
}

/**
 * Load profile data into form fields
 */
function loadProfileFields(profile) {
  const fieldIds = ['firstName', 'lastName', 'email', 'phone', 'company', 
                    'address', 'city', 'state', 'zip', 'username', 'password'];
  
  fieldIds.forEach(id => {
    const input = document.getElementById(id);
    if (input && profile.fields[id] !== undefined) {
      input.value = profile.fields[id] || '';
    }
  });
}

/**
 * Set up appearance section UI
 */
function setupAppearanceUI(config) {
  document.getElementById('chibiScale').value = config.chibiScale || 1.0;
  document.getElementById('scaleLabel').textContent = `${Math.round((config.chibiScale || 1.0) * 100)}%`;
  
  document.getElementById('defaultMode').value = config.mode || 'roam';
  document.getElementById('roamSpeed').value = String(config.roamSpeed || 5);
  
  // Live scale preview
  document.getElementById('chibiScale').addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    document.getElementById('scaleLabel').textContent = `${Math.round(val * 100)}%`;
  });
}

/**
 * Set up search section UI
 */
function setupSearchUI(config) {
  document.getElementById('searchEngine').value = config.searchEngine || 'brave';
}

/**
 * Set up all save handlers
 */
function setupSaveHandlers(config) {
  // Save profile
  document.getElementById('saveProfileBtn').addEventListener('click', async () => {
    const config = await getConfig();
    const profileId = document.getElementById('profileSelect').value;
    const profile = config.profiles.find(p => p.id === profileId);
    
    if (!profile) {
      showSaveStatus('profileSaveStatus', 'Profile not found', true);
      return;
    }
    
    // Gather fields
    const fieldIds = ['firstName', 'lastName', 'email', 'phone', 'company',
                      'address', 'city', 'state', 'zip', 'username', 'password'];
    
    fieldIds.forEach(id => {
      const input = document.getElementById(id);
      if (input) profile.fields[id] = input.value;
    });
    
    // Update profile name
    const nameField = `${profile.fields.firstName || ''} ${profile.fields.lastName || ''}`.trim();
    if (nameField) profile.name = nameField;
    
    await setConfig({ profiles: config.profiles });
    showSaveStatus('profileSaveStatus', 'Profile saved! ✨');
  });
  
  // Save appearance
  document.getElementById('saveAppearanceBtn').addEventListener('click', async () => {
    const scale = parseFloat(document.getElementById('chibiScale').value);
    const mode = document.getElementById('defaultMode').value;
    const roamSpeed = parseInt(document.getElementById('roamSpeed').value);
    
    await setConfig({
      chibiScale: scale,
      mode: mode,
      roamSpeed: roamSpeed,
    });
    
    showSaveStatus('appearanceSaveStatus', 'Appearance saved! ✨');
  });
  
  // Save search
  document.getElementById('saveSearchBtn').addEventListener('click', async () => {
    const searchEngine = document.getElementById('searchEngine').value;
    await setConfig({ searchEngine });
    showSaveStatus('searchSaveStatus', 'Search settings saved! ✨');
  });
}

/**
 * Show save status message
 */
function showSaveStatus(elementId, message, isError = false) {
  const el = document.getElementById(elementId);
  if (!el) return;
  
  el.textContent = message;
  el.style.color = isError ? '#FF6B6B' : '#2ED573';
  
  clearTimeout(el._timeout);
  el._timeout = setTimeout(() => {
    el.textContent = '';
  }, 3000);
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
 * Update config in storage
 */
async function setConfig(updates) {
  const config = await getConfig();
  const newConfig = { ...config, ...updates };
  await chrome.storage.local.set({ [CHIBI_STORAGE_KEY]: newConfig });
  return newConfig;
}
