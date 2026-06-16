/**
 * Smart Email Filter — Content Script
 *
 * Injected into Gmail & Outlook web. Finds email rows,
 * classifies them, and applies data attributes + CSS styling.
 *
 * Works with MutationObserver for infinite-scroll / dynamic updates.
 */

// ——— Detect platform ———
const PLATFORM = (() => {
  const h = location.hostname;
  if (h.includes('mail.google.com'))        return 'gmail';
  if (h.includes('outlook.live.com'))       return 'outlook-live';
  if (h.includes('outlook.office'))         return 'outlook-365';
  if (h.includes('outlook.office365.com'))  return 'outlook-365';
  return 'unknown';
})();

if (PLATFORM === 'unknown') {
  console.warn('[Smart Email Filter] Unsupported email platform:', location.hostname);
}

// Mark the page so CSS can apply platform-specific rules
document.documentElement.classList.add('smart-email-' + PLATFORM.replace('-live', '').replace('-365', ''));

// ——— State ———
let settings = null;
let observer = null;
let classifyTimer = null;

// ——— Load settings ———
async function loadSettings() {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: 'getSettings' }, (response) => {
      settings = response;
      resolve(settings);
    });
  });
}

// ——— Apply body classes for filter mode ———
function applyFilterMode() {
  document.body.classList.remove('smart-email-hide-junk', 'smart-email-important-only', 'smart-email-sort-importance');
  if (!settings?.enabled) return;

  switch (settings.filterMode) {
    case 'hide_junk':
      document.body.classList.add('smart-email-hide-junk');
      break;
    case 'important_only':
      document.body.classList.add('smart-email-important-only');
      break;
    case 'sort_by_importance':
      document.body.classList.add('smart-email-sort-importance');
      break;
  }
}

// ——— Gmail row selector strategies ———
// Gmail changes their DOM often, so we try multiple selectors
function findGmailRows() {
  // Strategy 1: Role-based (modern Gmail)
  let rows = document.querySelectorAll('[role="list"] [role="listitem"]');
  if (rows.length > 3) return rows;

  // Strategy 2: The main table rows (legacy Gmail)
  rows = document.querySelectorAll('.Cp table tr.zA');
  if (rows.length > 3) return rows;

  // Strategy 3: Any table rows with email data
  rows = document.querySelectorAll('tr.zA');
  if (rows.length > 3) return rows;

  // Strategy 4: Broader fallback — any row-like element in main area
  const main = document.querySelector('[role="main"]');
  if (main) {
    rows = main.querySelectorAll('[role="listitem"], tr.zA, .zA');
  }

  return rows || [];
}

// ——— Outlook row selectors ———
function findOutlookRows() {
  // Outlook uses consistent role-based layout
  let rows = document.querySelectorAll('[role="list"] [role="listitem"]');
  if (rows.length > 3) return rows;

  rows = document.querySelectorAll('[role="listitem"]');
  if (rows.length > 3) return rows;

  // Fallback for older Outlook
  rows = document.querySelectorAll('.ms-List-cell');
  return rows || [];
}

// ——— Get email rows depending on platform ———
function getEmailRows() {
  if (PLATFORM === 'gmail') return findGmailRows();
  if (PLATFORM.startsWith('outlook')) return findOutlookRows();
  return [];
}

// ——— Extract email fields from a row element ———
function extractEmailFields(row) {
  if (PLATFORM === 'gmail') {
    return extractGmailFields(row);
  }
  if (PLATFORM.startsWith('outlook')) {
    return extractOutlookFields(row);
  }
  return { sender: '', subject: '', snippet: '' };
}

function extractGmailFields(row) {
  const text = row.textContent || '';

  // In Gmail rows, sender is usually in .yW or .zF
  // The "from" element
  const senderEl = row.querySelector('.yW, .zF, [email]');
  const sender = senderEl?.textContent?.trim() || '';

  // Subject is in .y6, .bA4, .bog, or similar
  const subjectEl = row.querySelector('.y6, .bA4, .bog, [role="link"]');
  const subject = subjectEl?.textContent?.trim() || '';

  // Snippet/preview is in .y2, .xY, or similar
  const snippetEl = row.querySelector('.y2, .xY');
  const snippet = snippetEl?.textContent?.trim() || '';

  // Fallback: try to extract from text content
  // Gmail rows often have text in the format: "Sender Subject - snippet"
  const parts = text.split(' - ');
  const finalSender = sender || parts[0]?.trim() || '';
  // Try harder to find subject
  const allLinks = row.querySelectorAll('a, [role="link"]');
  let finalSubject = subject;
  if (!finalSubject) {
    for (const link of allLinks) {
      const t = link.textContent?.trim();
      if (t && t.length > 3 && t !== sender) {
        finalSubject = t;
        break;
      }
    }
  }

  return {
    sender: finalSender || extractEmailAddress(text),
    subject: finalSubject || '',
    snippet: snippet || '',
  };
}

function extractOutlookFields(row) {
  const text = row.textContent || '';

  // Outlook rows: sender is usually the first column
  const senderEl = row.querySelector('[role="gridcell"]:first-child, [autoid*="sender"], .ms-List-cell > div > div:first-child');
  const sender = senderEl?.textContent?.trim() || '';

  // Subject is typically in a clickable element
  const subjectEl = row.querySelector('[role="link"], [autoid*="subject"], .ms-List-cell a');
  const subject = subjectEl?.textContent?.trim() || '';

  // Preview/snippet
  const snippetEl = row.querySelector('[autoid*="preview"], .ms-List-cell > div > div:nth-child(3)');
  const snippet = snippetEl?.textContent?.trim() || '';

  return {
    sender: sender || extractEmailAddress(text),
    subject: subject || '',
    snippet: snippet || '',
  };
}

// ——— Naive email-ish address extraction fallback ———
function extractEmailAddress(text) {
  const match = text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/);
  return match ? match[0] : '';
}

// ——— Classify a single row and apply data attribute ———
function classifyAndTag(row, whitelist) {
  if (row.hasAttribute('data-email-importance')) {
    return; // already classified in this pass
  }

  const { sender, subject, snippet } = extractEmailFields(row);
  const classification = Classifier.classify(sender, subject, snippet, whitelist);

  row.setAttribute('data-email-importance', classification);

  return classification;
}

// ——— Main classification pass ———
async function classifyAll() {
  if (!settings) await loadSettings();
  // Ensure we have settings
  if (!settings) {
    settings = {
      enabled: true,
      filterMode: 'show_all',
      highlightImportant: true,
      dimJunk: true,
      whitelist: Classifier.getDefaultWhitelist(),
      userDomains: [],
    };
  }

  if (!settings.enabled) return;

  const whitelist = [...(settings.whitelist || []), ...(settings.userDomains || [])];
  const rows = getEmailRows();

  if (rows.length === 0) {
    // No rows yet — schedule another attempt
    scheduleReclassify();
    return;
  }

  let counts = { important: 0, junk: 0, total: 0 };

  for (const row of rows) {
    const classification = classifyAndTag(row, whitelist);
    if (classification === 'important') counts.important++;
    else if (classification === 'junk') counts.junk++;
    counts.total++;
  }

  applyFilterMode();

  // In sort mode, reorder visible rows
  if (settings.filterMode === 'sort_by_importance') {
    reorderRows(whitelist);
  }

  // Update stats in storage (debounced)
  updateStats(counts);
}

// ——— Throttled stats update ———
let statsTimer = null;
function updateStats(counts) {
  clearTimeout(statsTimer);
  statsTimer = setTimeout(() => {
    chrome.storage.local.set({ stats: counts }).catch(() => {});
  }, 1000);
}

// ——— Reorder rows by importance (sort mode) ———
function reorderRows(whitelist) {
  if (!settings?.enabled || settings.filterMode !== 'sort_by_importance') return;

  const rows = getEmailRows();
  if (rows.length === 0) return;

  // Group rows by their parent container (in case of multiple lists)
  const groups = new Map();
  for (const row of rows) {
    const parent = row.parentNode;
    if (!parent) continue;
    if (!groups.has(parent)) groups.set(parent, []);
    groups.get(parent).push(row);
  }

  // Disconnect observer while we reorder to prevent feedback loop
  if (observer) observer.disconnect();

  for (const [parent, groupRows] of groups) {
    // Classify any unclassified rows in this group
    for (const row of groupRows) {
      if (!row.hasAttribute('data-email-importance')) {
        const { sender, subject, snippet } = extractEmailFields(row);
        const classification = Classifier.classify(sender, subject, snippet, whitelist);
        row.setAttribute('data-email-importance', classification);
      }
    }

    // Sort: important → normal → junk
    const order = { important: 0, normal: 1, junk: 2 };
    groupRows.sort((a, b) => {
      const ca = a.getAttribute('data-email-importance') || 'normal';
      const cb = b.getAttribute('data-email-importance') || 'normal';
      return (order[ca] ?? 1) - (order[cb] ?? 1);
    });

    // Re-append in sorted order (appendChild moves existing nodes)
    for (const row of groupRows) {
      parent.appendChild(row);
    }
  }

  // Reconnect observer
  if (observer) {
    observer.observe(document.body || document.documentElement, {
      childList: true,
      subtree: true,
    });
  }
}

// ——— Schedule reclassify (used when rows aren't ready yet) ———
function scheduleReclassify() {
  clearTimeout(classifyTimer);
  classifyTimer = setTimeout(classifyAll, 1500);
}

// ——— Handle DOM mutations ———
function startObserver() {
  if (observer) observer.disconnect();

  observer = new MutationObserver((mutations) => {
    // Only re-run if new nodes were added (dynamic loading)
    const hasNewNodes = mutations.some(m => m.addedNodes.length > 0);
    if (!hasNewNodes) return;

    // Debounce — don't reclassify on every tiny mutation
    clearTimeout(classifyTimer);
    classifyTimer = setTimeout(classifyAll, 600);
  });

  // Observe the entire document for changes
  observer.observe(document.body || document.documentElement, {
    childList: true,
    subtree: true,
  });
}

// ——— Listen for messages ———
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.type) {
    case 'settingsUpdated':
      loadSettings().then(() => {
        // Reset all data attributes to force re-classify
        document.querySelectorAll('[data-email-importance]').forEach(el => {
          el.removeAttribute('data-email-importance');
        });
        classifyAll();
      });
      break;

    case 'reclassify':
      document.querySelectorAll('[data-email-importance]').forEach(el => {
        el.removeAttribute('data-email-importance');
      });
      classifyAll();
      break;
  }
});

// ——— Initialize ———
async function init() {
  await loadSettings();

  if (!settings?.enabled) {
    // If disabled, still be ready for messages
    return;
  }

  // Wait a moment for the page to render, then classify
  setTimeout(classifyAll, 500);
  startObserver();
}

// Wait for page to be ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
