# Chibi Buddy — User Manual

**Version 1.0.0**  
**Manifest V3 Browser Extension** (Chrome, Brave, Edge, Opera)

---

## Table of Contents

1. [Overview](#1-overview)
2. [Installation](#2-installation)
3. [Getting Started](#3-getting-started)
4. [Interacting with Chibi Buddy](#4-interacting-with-chibi-buddy)
5. [The Menu](#5-the-menu)
6. [Drag & Roam](#6-drag--roam)
7. [Corner Mode](#7-corner-mode)
8. [Auto-Fill Forms](#8-auto-fill-forms)
9. [Web Search](#9-web-search)
10. [Popup Controls](#10-popup-controls)
11. [Settings](#11-settings)
12. [Privacy & Data](#12-privacy--data)
13. [Troubleshooting](#13-troubleshooting)
14. [FAQ](#14-faq)

---

## 1. Overview

Chibi Buddy is a cute pink chibi character that lives on your web pages. It roams around, reacts to you, auto-fills forms, and helps you search the web — all while looking adorable.

---

## 2. Installation

### Load as an Unpacked Extension (Developer Mode)

1. Open your browser's extension management page:
   - **Chrome/Brave/Edge:** `chrome://extensions`
   - **Opera:** `opera://extensions`
2. Enable **Developer mode** (toggle in the top-right corner).
3. Click **Load unpacked**.
4. Navigate to the `bud` folder and select it (the one containing `manifest.json`).
5. The extension is now installed. Pin it to your toolbar for easy access.

> **Note:** Chibi Buddy is not on the Chrome Web Store. You must load it via Developer mode.

---

## 3. Getting Started

After installation, Chibi Buddy automatically appears on every page you visit (except browser-internal pages like `chrome://`). You'll see a small pink chibi character with a gentle breathing animation. After a moment, it will say "Hi! Click me! ♥".

---

## 4. Interacting with Chibi Buddy

| Action | Result |
|--------|--------|
| **Click** | Opens the context menu with all available actions. |
| **Hover** | Shows a "Chibi Buddy ♥" tooltip. |
| **Drag** | Click and hold to drag the chibi to any position on the page. |

---

## 5. The Menu

Click the chibi to open its menu:

| Menu Item | Action |
|-----------|--------|
| **Pin to Corner / Free Roam** | Toggles between free-roaming mode and fixed corner position. |
| **Auto-fill Form** | Scans the current page for form fields and fills them with your profile data. |
| **Search...** | Opens an inline search bar. Type a query and press Enter to search. |
| **Settings** | Opens the full Settings page. |
| **Hide for Now** | Hides Chibi Buddy on the current page. Re-show it from the popup. |

---

## 6. Drag & Roam

- **Drag:** Click and hold anywhere on the chibi (except menu/speech bubble) to drag it around the page. Release to drop it in place.
- **Roam mode:** By default, the chibi moves to a random position every few seconds with a cute hopping animation. It may say random messages like "Boop! ♥" or "Need help?".
- **Corner mode:** The chibi stays fixed in the bottom-right corner of the page.

---

## 7. Corner Mode

Useful when you want the chibi nearby but out of the way. In corner mode:
- The chibi sits in the bottom-right corner
- Roaming stops
- Clicking it still opens the menu
- The menu label changes to "Free Roam" so you can switch back

**Toggle via:** Menu → "Pin to Corner" or Popup → "Pin to Corner" button.

---

## 8. Auto-Fill Forms

Chibi Buddy can automatically fill web forms with your saved profile data.

**How to use:**
1. Open a page with a form (sign-up, checkout, contact, etc.).
2. Click the chibi → **Auto-fill Form** (or use the popup → **Auto-fill** button).
3. Chibi Buddy scans the page, identifies fields by labels/names/IDs, and fills matching fields from your profile.
4. A toast notification shows how many fields were filled.

**What gets filled:**
- First / Last Name
- Email
- Phone
- Street Address, City, State, ZIP
- Company
- Username and Password

**Smart field matching:** The auto-filler uses advanced matching against field IDs, names, placeholders, labels, and ARIA attributes — so it works with most modern websites including those built with React, Vue, or Angular.

> **Note:** Profile data must be configured in Settings before auto-fill will work. See [Section 11](#11-settings).

---

## 9. Web Search

You can search the web directly from:
- **Chibi Buddy's menu** — Click the chibi → type in the search box → press Enter or click Go.
- **The popup** — Click the extension icon → type in the search box → press Enter or click Go.

Chibi Buddy opens a new tab with your search results. You can choose your preferred search engine in Settings:
- **Brave Search** (recommended — independent index, grounded results with source citations)
- **Google**
- **DuckDuckGo**

---

## 10. Popup Controls

Click the Chibi Buddy extension icon in your toolbar to open the popup:

**Status indicator** — Shows "Online" (green) or "Hidden" (red).

**Quick Actions:**
- **Pin to Corner / Free Roam** — Toggle the chibi's mode.
- **Auto-fill** — Fill forms on the current page.
- **Hide / Show** — Toggle Chibi Buddy visibility.

**Search the Web:**
- Type a query and select a search engine.
- Press Enter or click Go.

**Active Profile** — Shows the currently active profile and how many fields are filled.

**Settings button** (gear icon) — Opens the full Settings page.

---

## 11. Settings

Open Settings from:
- The popup gear icon ⚙️
- Menu → "Settings"
- Chrome extensions page → "Details" → "Extension options"

Settings are organized into four tabs:

### Profile Tab

Manage your auto-fill profiles. You can create multiple profiles (e.g., "Personal", "Work").

**Fields:**
- **Personal Info:** First Name, Last Name, Email, Phone, Company
- **Address:** Street Address, City, State/Province, ZIP/Postal Code
- **Account:** Username, Password

> ⚠️ Your data is stored locally in your browser's extension storage. It never leaves your device.

**Profile management:**
- **+ New** — Create a new blank profile.
- **🗑️** — Delete the current profile (you must have at least one).
- **Select dropdown** — Switch between profiles. The active profile is used for auto-fill.
- **💾 Save Profile** — Save changes to the current profile.

### Appearance Tab

| Setting | Options | Description |
|---------|---------|-------------|
| **Character Size** | 50% – 200% slider | Make the chibi bigger or smaller. |
| **Startup Mode** | Free Roaming / Bottom-Right Corner | Default position when pages load. |
| **Roam Speed** | Very Fast (3s) / Normal (5s) / Slow (8s) / Very Slow (12s) | How often the chibi moves to a new spot. |

### Search Tab

| Setting | Options | Description |
|---------|---------|-------------|
| **Default Search Engine** | Brave Search / Google / DuckDuckGo | Search engine used when searching through Chibi Buddy. |

### About Tab

Shows version info, a feature overview, and quick usage instructions.

---

## 12. Privacy & Data

- **Profile data is stored locally** in your browser's `chrome.storage.local` — it never leaves your device.
- No analytics, telemetry, or external network requests are made (except search queries, which open a new tab to your chosen search engine).
- Chibi Buddy only runs on standard web pages (`http://` and `https://`). It does not run on `chrome://`, `about:`, or extension pages.
- The extension uses a closed Shadow DOM to isolate its UI from the host page — it cannot see or modify the page's styles, and the page cannot see Chibi Buddy's internals.

---

## 13. Troubleshooting

| Problem | Solution |
|---------|----------|
| Chibi Buddy doesn't appear | Make sure you're not on a `chrome://`, `about:`, or extension page. Check that it's enabled in the popup (not hidden). |
| Auto-fill doesn't work | First, save your profile data in Settings → Profile tab. Some sites use non-standard form implementations; try clicking "Auto-fill" from the menu on the page. |
| Can't see the chibi in fullscreen | Chibi Buddy appears on top of everything (highest z-index). Try dragging it to a new spot. |
| Chibi Buddy disappeared after hiding it | Click the extension icon → click "Show" in the popup. |
| Form fields aren't filled | The auto-filler may not recognize every field name. Try again on a different site to confirm. |
| Character is too big / small | Adjust the scale slider in Settings → Appearance (50%–200%). |
| Extension not loading after browser restart | Chrome sometimes disables unpacked extensions after restart. Check `chrome://extensions` and re-enable if needed. |

---

## 14. FAQ

**Q: Does Chibi Buddy collect my data?**  
A: No. All data (profiles, settings) is stored locally in your browser's `chrome.storage.local`. Nothing is sent to any server.

**Q: Will Chibi Buddy slow down my browsing?**  
A: No. Chibi Buddy uses minimal resources. The roaming animation is CSS-based (GPU-accelerated), and the auto-filler only runs when you explicitly trigger it.

**Q: Can I use Chibi Buddy on all websites?**  
A: It runs on all standard `http://` and `https://` pages. It does not run on `chrome://`, `about:`, or browser extension pages.

**Q: Does Chibi Buddy work in dark mode?**  
A: Yes. The menu, speech bubble, and search input automatically adapt to dark mode based on your system preference.

**Q: How do I update Chibi Buddy?**  
A: Pull the latest source code, then go to `chrome://extensions` and click the refresh icon on the extension card.

**Q: Can I add more auto-fill fields?**  
A: The current fields are fixed to the profile form. You can create multiple profiles with different data.

---

*Chibi Buddy — making your browser cuter, one boop at a time.*
