// Chibi Buddy - Form Auto-fill Engine
// Detects form fields on the page and fills them with configured profile data

class FormAutoFiller {
  constructor() {
    this.fieldMatchers = [
      // First name
      { keys: ['firstName', 'firstname', 'first_name', 'fname', 'given-name'], fields: ['first', 'given'] },
      // Last name
      { keys: ['lastName', 'lastname', 'last_name', 'lname', 'family-name', 'surname'], fields: ['last', 'family', 'surname'] },
      // Full name
      { keys: ['name', 'fullName', 'fullname', 'your-name'], fields: ['name', 'full'] },
      // Email
      { keys: ['email', 'e-mail', 'mail', 'emailAddress', 'email_address'], fields: ['email', 'e-mail', 'mail'] },
      // Phone
      { keys: ['phone', 'telephone', 'tel', 'phoneNumber', 'phone_number', 'mobile', 'cell'], fields: ['phone', 'tel', 'mobile', 'cell'] },
      // Password
      { keys: ['password', 'pass', 'pwd'], fields: ['password', 'pass', 'pwd'] },
      // Address
      { keys: ['address', 'street', 'address1', 'address_line1'], fields: ['address', 'street', 'addr'] },
      // Address 2
      { keys: ['address2', 'address_2', 'address_line2', 'apt', 'suite', 'unit'], fields: ['address2', 'apt', 'suite', 'unit'] },
      // City
      { keys: ['city', 'town', 'locality'], fields: ['city', 'town'] },
      // State / Province
      { keys: ['state', 'province', 'region', 'prefecture'], fields: ['state', 'province', 'region'] },
      // ZIP / Postal code
      { keys: ['zip', 'zipCode', 'zip_code', 'postal', 'postalCode', 'postal_code', 'postcode'], fields: ['zip', 'postal', 'postcode'] },
      // Country
      { keys: ['country', 'countryCode', 'country_code'], fields: ['country'] },
      // Company
      { keys: ['company', 'organization', 'employer', 'org'], fields: ['company', 'organization', 'org'] },
      // Website / URL
      { keys: ['website', 'url', 'web', 'homepage'], fields: ['website', 'url', 'web'] },
    ];
  }

  /**
   * Scan the page for form fields and return a list of detected fields
   */
  scanPage() {
    const fields = [];
    const inputs = document.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="image"]):not([type="file"]), textarea, select');
    
    inputs.forEach((el, index) => {
      if (this.isFieldVisible(el)) {
        const field = this.analyzeField(el, index);
        if (field) fields.push(field);
      }
    });

    return fields;
  }

  /**
   * Analyze a single field to determine what profile data it maps to
   */
  analyzeField(el, index) {
    const id = (el.id || '').toLowerCase().trim();
    const name = (el.name || '').toLowerCase().trim();
    const placeholder = (el.placeholder || '').toLowerCase().trim();
    const ariaLabel = (el.getAttribute('aria-label') || '').toLowerCase().trim();
    const type = (el.type || 'text').toLowerCase();
    
    // Get associated label text
    let labelText = '';
    if (el.labels && el.labels.length > 0) {
      labelText = el.labels[0].textContent.toLowerCase().trim();
    } else {
      // Try to find via aria-labelledby or nearby text
      const labelledBy = el.getAttribute('aria-labelledby');
      if (labelledBy) {
        const labelEl = document.getElementById(labelledBy);
        if (labelEl) labelText = labelEl.textContent.toLowerCase().trim();
      }
      // Try parent label
      if (!labelText) {
        const parent = el.closest('label');
        if (parent) labelText = parent.textContent.toLowerCase().trim();
      }
    }

    // Combine all text sources to search
    const searchText = `${id} ${name} ${placeholder} ${ariaLabel} ${labelText}`;

    // Find best matching profile key
    for (const matcher of this.fieldMatchers) {
      if (this.textMatches(searchText, matcher.fields) || 
          matcher.keys.some(k => searchText.includes(k))) {
        return {
          element: el,
          index,
          profileKey: matcher.keys[0], // Use first key as canonical
          type,
          confidence: this.calculateConfidence(searchText, matcher),
        };
      }
    }

    // If no match but it's a form field, note it (low confidence)
    if (el.closest('form')) {
      return {
        element: el,
        index,
        profileKey: null,
        type,
        confidence: 0,
      };
    }

    return null;
  }

  /**
   * Check if search text contains any of the field pattern words
   */
  textMatches(searchText, patterns) {
    return patterns.some(pattern => {
      // Match word boundaries
      const regex = new RegExp(`\\b${pattern}\\b`, 'i');
      return regex.test(searchText);
    });
  }

  /**
   * Calculate confidence score (0-1) for a match
   */
  calculateConfidence(searchText, matcher) {
    let score = 0;
    for (const field of matcher.fields) {
      if (new RegExp(`\\b${field}\\b`, 'i').test(searchText)) score += 0.3;
    }
    for (const key of matcher.keys) {
      if (searchText.includes(key)) score += 0.2;
    }
    // Bonus if label has it
    if (matcher.fields.some(f => new RegExp(`\\b${f}\\b`, 'i').test(searchText))) {
      score += 0.2;
    }
    return Math.min(score, 1);
  }

  /**
   * Check if a field element is visible on the page
   */
  isFieldVisible(el) {
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return false;
    return true;
  }

  /**
   * Fill forms on the page with configured profile data
   * Returns { count: number, fields: Array }
   */
  async fillPage() {
    // Get profile data from extension storage
    const config = await this.getConfig();
    const activeProfile = config.profiles.find(p => p.id === config.activeProfileId) || config.profiles[0];
    if (!activeProfile) {
      return { count: 0, fields: [] };
    }

    const fields = this.scanPage();
    let filledCount = 0;
    const filledFields = [];

    for (const field of fields) {
      if (!field.profileKey) continue;
      
      const profileKey = field.profileKey;
      const value = activeProfile.fields[profileKey];
      
      if (value && value.trim()) {
        this.setFieldValue(field.element, value, field.type);
        filledCount++;
        filledFields.push({
          element: field.element,
          key: profileKey,
          value: value,
        });
      }
    }

    return { count: filledCount, fields: filledFields };
  }

  /**
   * Set a field's value, triggering proper DOM events
   */
  setFieldValue(element, value, fieldType) {
    const tagName = element.tagName.toLowerCase();
    
    if (tagName === 'select') {
      // Handle select/dropdown
      this.setSelectValue(element, value);
    } else if (tagName === 'textarea' || fieldType === 'textarea') {
      this.setInputValue(element, value);
    } else {
      // Handle based on input type
      switch (fieldType) {
        case 'checkbox':
          element.checked = value === 'true' || value === 'yes' || value === 'on';
          break;
        case 'radio':
          // For radio, try to find the option with matching value
          const radioGroup = document.querySelectorAll(`input[name="${element.name}"]`);
          radioGroup.forEach(radio => {
            if (radio.value.toLowerCase() === value.toLowerCase()) {
              radio.checked = true;
              this.dispatchEvents(radio);
            }
          });
          return;
        default:
          this.setInputValue(element, value);
      }
    }

    this.dispatchEvents(element);
    // Highlight the field briefly
    this.highlightField(element);
  }

  /**
   * Set value on input/textarea elements
   */
  setInputValue(element, value) {
    // Use native setter to work with React/Vue/etc frameworks
    const nativeSetter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype, 'value'
    ) || Object.getOwnPropertyDescriptor(
      window.HTMLTextAreaElement.prototype, 'value'
    );

    if (nativeSetter && nativeSetter.set) {
      nativeSetter.set.call(element, value);
    } else {
      element.value = value;
    }
  }

  /**
   * Set value on select elements
   */
  setSelectValue(element, value) {
    for (let i = 0; i < element.options.length; i++) {
      const opt = element.options[i];
      if (opt.value.toLowerCase() === value.toLowerCase() ||
          opt.text.toLowerCase() === value.toLowerCase()) {
        element.selectedIndex = i;
        break;
      }
    }
  }

  /**
   * Dispatch native and framework events to ensure proper change detection
   */
  dispatchEvents(element) {
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
    element.dispatchEvent(new Event('blur', { bubbles: true }));
  }

  /**
   * Briefly highlight a filled field to give visual feedback
   */
  highlightField(element) {
    const originalBg = element.style.backgroundColor;
    const originalTransition = element.style.transition;
    element.style.transition = 'background-color 0.3s ease';
    element.style.backgroundColor = '#E8FFE8';
    setTimeout(() => {
      element.style.backgroundColor = originalBg || '';
      setTimeout(() => {
        element.style.transition = originalTransition || '';
      }, 300);
    }, 1500);
  }

  /**
   * Get config from storage
   */
  async getConfig() {
    try {
      const result = await chrome.storage.local.get(CHIBI_STORAGE_KEY);
      return result[CHIBI_STORAGE_KEY] || DEFAULT_CONFIG;
    } catch (e) {
      return DEFAULT_CONFIG;
    }
  }
}
