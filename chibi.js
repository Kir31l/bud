// Chibi Buddy - Character rendering, animation, and interaction logic

const CHIBI_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140" width="120" height="140">
  <ellipse cx="60" cy="132" rx="35" ry="6" fill="rgba(0,0,0,0.1)" class="shadow"/>
  <rect x="35" y="75" width="50" height="40" rx="15" fill="#FFB6C1" class="body"/>
  <rect x="38" y="72" width="44" height="5" rx="2" fill="#FF9BB0" class="collar"/>
  <path d="M35,85 Q20,90 18,100" stroke="#FFB6C1" stroke-width="10" stroke-linecap="round" fill="none" class="arm left-arm"/>
  <path d="M85,85 Q100,90 102,100" stroke="#FFB6C1" stroke-width="10" stroke-linecap="round" fill="none" class="arm right-arm"/>
  <path d="M45,112 Q42,125 38,128" stroke="#FFB6C1" stroke-width="9" stroke-linecap="round" fill="none" class="leg left-leg"/>
  <ellipse cx="37" cy="130" rx="7" ry="4" fill="#FFE4E1" class="foot left-foot"/>
  <path d="M75,112 Q78,125 82,128" stroke="#FFB6C1" stroke-width="9" stroke-linecap="round" fill="none" class="leg right-leg"/>
  <ellipse cx="83" cy="130" rx="7" ry="4" fill="#FFE4E1" class="foot right-foot"/>
  <circle cx="60" cy="38" r="33" fill="#FFE4E1" class="head"/>
  <path d="M27,30 Q30,8 60,5 Q90,8 93,30 Q88,18 60,15 Q32,18 27,30Z" fill="#FF8C94" class="hair-top"/>
  <path d="M27,30 Q25,40 27,48" stroke="#FF8C94" stroke-width="6" stroke-linecap="round" fill="none" class="hair-side"/>
  <path d="M93,30 Q95,40 93,48" stroke="#FF8C94" stroke-width="6" stroke-linecap="round" fill="none" class="hair-side"/>
  <polygon points="33,15 28,-5 45,8" fill="#FF8C94" stroke="#FFE4E1" stroke-width="1" class="ear left-ear"/>
  <polygon points="87,15 92,-5 75,8" fill="#FF8C94" stroke="#FFE4E1" stroke-width="1" class="ear right-ear"/>
  <polygon points="35,13 31,0 43,9" fill="#FFB6C1" class="inner-ear"/>
  <polygon points="85,13 89,0 77,9" fill="#FFB6C1" class="inner-ear"/>
  <ellipse cx="46" cy="35" rx="7" ry="8.5" fill="#2C2C2C" class="eye left-eye"/>
  <ellipse cx="74" cy="35" rx="7" ry="8.5" fill="#2C2C2C" class="eye right-eye"/>
  <ellipse cx="44" cy="32" rx="2.5" ry="2.5" fill="white" opacity="0.9" class="eye-shine"/>
  <ellipse cx="72" cy="32" rx="2.5" ry="2.5" fill="white" opacity="0.9" class="eye-shine"/>
  <circle cx="48" cy="38" r="1.2" fill="white" opacity="0.5" class="eye-sparkle"/>
  <circle cx="76" cy="38" r="1.2" fill="white" opacity="0.5" class="eye-sparkle"/>
  <ellipse cx="32" cy="45" rx="6" ry="3.5" fill="#FFB6C1" opacity="0.6" class="blush"/>
  <ellipse cx="88" cy="45" rx="6" ry="3.5" fill="#FFB6C1" opacity="0.6" class="blush"/>
  <path d="M52,44 Q60,50 68,44" fill="none" stroke="#FF7B9C" stroke-width="2.5" stroke-linecap="round" class="mouth"/>
  <path d="M52,82 Q48,78 42,80 Q48,82 52,82Z" fill="#FF69B4" class="bow-left"/>
  <path d="M68,82 Q72,78 78,80 Q72,82 68,82Z" fill="#FF69B4" class="bow-right"/>
  <circle cx="60" cy="81" r="3" fill="#FF1493" class="bow-center"/>
</svg>`;

class ChibiCharacter {
  constructor(container, config, autofiller) {
    this.container = container;
    this.config = config;
    this.autofiller = autofiller;
    this.element = null;
    this.menuElement = null;
    this.speechElement = null;
    this.tooltipElement = null;
    this.toastElement = null;

    this.isDragging = false;
    this.dragOffsetX = 0;
    this.dragOffsetY = 0;
    this.roamTimer = null;
    this.isMoving = false;
    this.menuOpen = false;
    this.speechTimer = null;
    this.messages = [
      'Hi there! ✨',
      'Need help?',
      'I can fill forms!',
      'Search something?',
      'Watcha doing?',
      'Boop! ♥',
      'I love this page!',
      'Click me!',
      'Wanna chat?',
      '*bored noises*',
    ];

    this.build();
    this.setupEventListeners();
    this.startRoaming();
  }

  build() {
    const root = document.createElement('div');
    root.className = 'chibi-buddy-root';
    
    // Character container
    const character = document.createElement('div');
    character.className = 'chibi-buddy-character roaming';
    character.innerHTML = CHIBI_SVG;

    // Tooltip
    const tooltip = document.createElement('div');
    tooltip.className = 'chibi-buddy-tooltip';
    tooltip.textContent = 'Chibi Buddy ♥';
    character.appendChild(tooltip);

    // Speech bubble
    const speech = document.createElement('div');
    speech.className = 'chibi-buddy-speech';
    character.appendChild(speech);

    // Menu
    const menu = this.buildMenu();
    character.appendChild(menu);

    // Toast notification
    const toast = document.createElement('div');
    toast.className = 'chibi-buddy-toast';
    root.appendChild(toast);

    root.appendChild(character);
    this.container.appendChild(root);

    this.element = character;
    this.menuElement = menu;
    this.speechElement = speech;
    this.tooltipElement = tooltip;
    this.toastElement = toast;
    this.rootElement = root;

    this.applyConfig();
  }

  buildMenu() {
    const menu = document.createElement('div');
    menu.className = 'chibi-buddy-menu';
    menu.innerHTML = `
      <div class="chibi-buddy-menu-item" data-action="toggle-mode">
        <span class="icon">📌</span>
        <span class="label">Pin to Corner</span>
        <span class="shortcut">Click</span>
      </div>
      <div class="chibi-buddy-menu-item" data-action="autofill">
        <span class="icon">✏️</span>
        <span class="label">Auto-fill Form</span>
      </div>
      <div class="chibi-buddy-menu-item" data-action="search">
        <span class="icon">🔍</span>
        <span class="label">Search...</span>
      </div>
      <div class="chibi-buddy-menu-item" data-action="settings">
        <span class="icon">⚙️</span>
        <span class="label">Settings</span>
      </div>
      <div class="chibi-buddy-menu-item" data-action="hide">
        <span class="icon">👋</span>
        <span class="label">Hide for Now</span>
      </div>
      <div class="chibi-buddy-search-input">
        <input type="text" placeholder="Ask me anything..." />
        <button class="chibi-buddy-search-btn">Go</button>
      </div>
    `;
    return menu;
  }

  setupEventListeners() {
    // Character click - toggle menu
    this.element.addEventListener('click', (e) => {
      if (this.isDragging) return;
      this.toggleMenu();
    });

    // Drag start
    this.element.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      if (e.target.closest('.chibi-buddy-menu') || e.target.closest('.chibi-buddy-speech')) return;
      this.startDrag(e);
    });

    // Menu item clicks (delegated)
    this.menuElement.addEventListener('click', (e) => {
      const item = e.target.closest('.chibi-buddy-menu-item');
      if (!item) return;
      const action = item.dataset.action;
      this.handleMenuAction(action);
    });

    // Search input in menu
    const searchInput = this.menuElement.querySelector('input');
    const searchBtn = this.menuElement.querySelector('.chibi-buddy-search-btn');
    
    searchBtn.addEventListener('click', () => this.executeSearch(searchInput.value));
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.executeSearch(searchInput.value);
      }
      // Close menu on Escape
      if (e.key === 'Escape') {
        this.closeMenu();
      }
    });

    // Close menu when clicking outside (use composedPath for Shadow DOM)
    document.addEventListener('click', (e) => {
      if (this.menuOpen && !e.composedPath().includes(this.element)) {
        this.closeMenu();
      }
    });

    // Drag events on document
    document.addEventListener('mousemove', (e) => this.onDrag(e));
    document.addEventListener('mouseup', () => this.stopDrag());

    // Handle config updates from storage
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes[CHIBI_STORAGE_KEY]) {
        const newConfig = changes[CHIBI_STORAGE_KEY].newValue;
        if (newConfig) {
          this.config = newConfig;
          this.applyConfig();
        }
      }
    });

    // Listen for messages from background
    chrome.runtime.onMessage.addListener((message) => {
      if (message.type === MSG.CONFIG_UPDATED) {
        this.config = message.config;
        this.applyConfig();
      }
    });
  }

  applyConfig() {
    if (!this.config) return;
    
    // Scale
    this.rootElement.style.setProperty('--chibi-scale', this.config.chibiScale || 1);
    
    // Visibility
    if (this.config.visible === false) {
      this.element.style.display = 'none';
    } else {
      this.element.style.display = 'block';
    }

    // Mode
    if (this.config.mode === 'corner') {
      this.rootElement.classList.add('corner-mode');
      this.element.classList.remove('roaming');
      this.element.style.position = '';
      this.element.style.left = '';
      this.element.style.top = '';
      this.stopRoaming();
      // Update menu label
      const modeItem = this.menuElement.querySelector('[data-action="toggle-mode"] .label');
      if (modeItem) modeItem.textContent = 'Free Roam';
    } else {
      this.rootElement.classList.remove('corner-mode');
      this.element.classList.add('roaming');
      this.element.style.position = 'absolute';
      this.element.style.left = (this.element._roamX || 20) + 'px';
      this.element.style.top = (this.element._roamY || 20) + 'px';
      this.startRoaming();
      const modeItem = this.menuElement.querySelector('[data-action="toggle-mode"] .label');
      if (modeItem) modeItem.textContent = 'Pin to Corner';
    }
  }

  startDrag(e) {
    this.isDragging = true;
    this.element.classList.add('dragging');
    const rect = this.element.getBoundingClientRect();
    this.dragOffsetX = e.clientX - rect.left;
    this.dragOffsetY = e.clientY - rect.top;
    this.element.style.cursor = 'grabbing';
    this.stopRoaming();
  }

  onDrag(e) {
    if (!this.isDragging) return;
    
    const x = e.clientX - this.dragOffsetX;
    const y = e.clientY - this.dragOffsetY;
    
    this.element.style.left = x + 'px';
    this.element.style.top = y + 'px';
    this.element.style.position = 'fixed';
    this.element.style.transition = 'none';
    
    // Store position
    this.element._roamX = x;
    this.element._roamY = y;
  }

  stopDrag() {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.element.classList.remove('dragging');
    this.element.style.transition = '';
    this.element.style.cursor = '';
    
    // Re-enable roaming if in roam mode
    if (this.config && this.config.mode !== 'corner') {
      this.startRoaming();
    }
  }

  startRoaming() {
    this.stopRoaming();
    if (this.config && this.config.mode === 'corner') return;
    
    this.roamTimer = setInterval(() => this.roam(), (this.config.roamSpeed || 5) * 1000);
  }

  stopRoaming() {
    if (this.roamTimer) {
      clearInterval(this.roamTimer);
      this.roamTimer = null;
    }
  }

  roam() {
    if (this.isDragging || this.menuOpen) return;
    
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const charW = this.element.offsetWidth || 120;
    const charH = this.element.offsetHeight || 164;
    
    // Pick a random position within viewport (with padding)
    const padding = 20;
    const newX = padding + Math.random() * (vw - charW - padding * 2);
    const newY = padding + Math.random() * (vh - charH - padding * 2);
    
    this.element._roamX = newX;
    this.element._roamY = newY;
    
    this.element.style.position = 'fixed';
    this.element.style.left = newX + 'px';
    this.element.style.top = newY + 'px';
    
    // Animate hop
    this.element.classList.add('moving');
    setTimeout(() => this.element.classList.remove('moving'), 500);
    
    // Random speech sometimes
    if (Math.random() < 0.3) {
      this.showSpeech(this.messages[Math.floor(Math.random() * this.messages.length)], 2500);
    }
  }

  toggleMenu() {
    if (this.menuOpen) {
      this.closeMenu();
    } else {
      this.openMenu();
    }
  }

  openMenu() {
    this.menuElement.classList.add('visible');
    this.menuOpen = true;
    // Focus search input
    const input = this.menuElement.querySelector('input');
    if (input) setTimeout(() => input.focus(), 100);
  }

  closeMenu() {
    this.menuElement.classList.remove('visible');
    this.menuOpen = false;
  }

  async handleMenuAction(action) {
    switch (action) {
      case 'toggle-mode':
        const newMode = this.config.mode === 'corner' ? 'roam' : 'corner';
        this.config.mode = newMode;
        this.applyConfig();
        await chrome.runtime.sendMessage({ type: MSG.TOGGLE_MODE, mode: newMode });
        this.showSpeech(newMode === 'corner' ? 'Pinned! 📌' : 'Free roaming! ✨', 1500);
        break;

      case 'autofill':
        this.closeMenu();
        this.showSpeech('Filling form... ✏️', 2000);
        try {
          if (!this.autofiller) {
            // Fallback: try via message routing
            const result = await chrome.runtime.sendMessage({ type: MSG.AUTOFILL_PAGE });
            if (result && result.success) {
              this.showToast(`Filled ${result.count} field${result.count !== 1 ? 's' : ''}! ✨`);
            } else {
              this.showToast('No form fields found', true);
            }
          } else {
            const result = await this.autofiller.fillPage();
            if (result.count > 0) {
              this.showToast(`Filled ${result.count} field${result.count !== 1 ? 's' : ''}! ✨`);
            } else {
              this.showToast('No form fields found', true);
            }
          }
        } catch (err) {
          this.showToast('Auto-fill error', true);
        }
        break;

      case 'settings':
        this.closeMenu();
        chrome.runtime.openOptionsPage();
        break;

      case 'hide':
        this.closeMenu();
        this.config.visible = false;
        this.applyConfig();
        await chrome.runtime.sendMessage({ type: MSG.TOGGLE_VISIBILITY });
        break;
    }
  }

  async executeSearch(query) {
    if (!query || !query.trim()) return;
    this.closeMenu();
    this.showSpeech(`Searching "${query}"... 🔍`, 2000);
    
    try {
      await chrome.runtime.sendMessage({
        type: MSG.SEARCH_QUERY,
        query: query.trim(),
      });
    } catch (err) {
      this.showToast('Search failed', true);
    }
  }

  showSpeech(text, duration = 2000) {
    if (this.speechTimer) clearTimeout(this.speechTimer);
    this.speechElement.textContent = text;
    this.speechElement.classList.add('visible');
    
    this.speechTimer = setTimeout(() => {
      this.speechElement.classList.remove('visible');
    }, duration);
  }

  showToast(text, isError = false) {
    this.toastElement.textContent = text;
    this.toastElement.className = 'chibi-buddy-toast' + (isError ? ' error' : '');
    this.toastElement.classList.add('visible');
    
    setTimeout(() => {
      this.toastElement.classList.remove('visible');
    }, 2500);
  }

  destroy() {
    this.stopRoaming();
    if (this.speechTimer) clearTimeout(this.speechTimer);
    if (this.rootElement && this.rootElement.parentNode) {
      this.rootElement.parentNode.removeChild(this.rootElement);
    }
  }
}
