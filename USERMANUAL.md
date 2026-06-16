# Chibi Buddy + Smart Email Filter — User Manual

**Version 1.0.0**  
**Manifest V3 Browser Extensions** (Chrome, Brave, Edge, Opera)

---

## Table of Contents

1. [Overview](#1-overview)
2. [Installation](#2-installation)
3. [Chibi Buddy — Your Cute Browser Companion](#3-chibi-buddy--your-cute-browser-companion)
   - [3.1 What is Chibi Buddy?](#31-what-is-chibi-buddy)
   - [3.2 Getting Started](#32-getting-started)
   - [3.3 Interacting with Chibi Buddy](#33-interacting-with-chibi-buddy)
   - [3.4 The Menu](#34-the-menu)
   - [3.5 Drag & Roam](#35-drag--roam)
   - [3.6 Corner Mode](#36-corner-mode)
   - [3.7 Auto-Fill Forms](#37-auto-fill-forms)
   - [3.8 Web Search](#38-web-search)
   - [3.9 Popup Controls](#39-popup-controls)
   - [3.10 Settings](#310-settings)
   - [3.11 Privacy & Data](#311-privacy--data)
4. [Smart Email Filter — Classify & Organize Your Inbox](#4-smart-email-filter--classify--organize-your-inbox)
   - [4.1 What is Smart Email Filter?](#41-what-is-smart-email-filter)
   - [4.2 Supported Email Providers](#42-supported-email-providers)
   - [4.3 How Classification Works](#43-how-classification-works)
   - [4.4 Filter Modes](#44-filter-modes)
   - [4.5 Visual Indicators](#45-visual-indicators)
   - [4.6 Whitelist](#46-whitelist)
   - [4.7 Popup Controls](#47-popup-controls)
5. [Troubleshooting](#5-troubleshooting)
6. [FAQ](#6-faq)

---

## 1. Overview

The **bud** project contains two browser extensions that work independently but share a similar design philosophy — making your browsing experience more pleasant and productive.

| Extension | Description |
|-----------|-------------|
| **Chibi Buddy** | A cute chibi character that roams your web pages, auto-fills forms, and helps you search the web. |
| **Smart Email Filter** | Automatically classifies emails in Gmail and Outlook as important, junk, or normal — helping you focus on what matters. |

---

## 2. Installation

### Load as an Unpacked Extension (Developer Mode)

1. Open your browser's extension management page:
   - **Chrome/Brave/Edge:** `chrome://extensions`
   - **Opera:** `opera://extensions`
2. Enable **Developer mode** (toggle in the top-right corner).
3. Click **Load unpacked**.
4. Navigate to the `bud` folder and select:
   - For **Chibi Buddy**: select the root `bud/` folder (containing `manifest.json`)
   - For **Smart Email Filter**: select the `bud/email-filter-extension/` folder
5. The extension is now installed. Pin it to your toolbar for easy access.

> **Note:** These extensions are not on the Chrome Web Store. You must load them via Developer mode.

---

## 3. Chibi Buddy — Your Cute Browser Companion

### 3.1 What is Chibi Buddy?

Chibi Buddy is a cute pink chibi character that lives on your web pages. It can:

- Roam freely around any page with a gentle bouncing animation
- Be dragged anywhere you want
- Pin itself to the bottom-right corner
- Show speech bubbles and reactions
- Auto-fill forms with your stored profile data
- Search the web using your preferred search engine
- Adapt to dark mode automatically

### 3.2 Getting Started

After installation, Chibi Buddy automatically appears on every page you visit (except browser-internal pages like `chrome://`). You'll see a small pink chibi character with a gentle breathing animation. After a moment, it will say "Hi! Click me! ♥".

### 3.3 Interacting with Chibi Buddy

**Click** — Opens the context menu with all available actions.  
**Hover** — Shows a "Chibi Buddy ♥" tooltip.  
**Drag** — Click and hold to drag the chibi to any position on the page.

### 3.4 The Menu

Click the chibi to open its menu:

| Menu Item | Action |
|-----------|--------|
| **Pin to Corner / Free Roam** | Toggles between free-roaming mode and fixed corner position. |
| **Auto-fill Form** | Scans the current page for form fields and fills them with your profile data. |
| **Search...** | Opens an inline search bar. Type a query and press Enter to search. |
| **Settings** | Opens the full Settings page (same as clicking the gear icon in the popup). |
| **Hide for Now** | Hides Chibi Buddy on the current page. Re-show it from the popup. |

### 3.5 Drag & Roam

- **Drag:** Click and hold anywhere on the chibi (except menu/speech bubble) to drag it around the page. Release to drop it in place.
- **Roam mode:** By default, the chibi moves to a random position every few seconds, with a cute hopping animation. It may also say random messages like "Boop! ♥" or "Need help?".
- **Corner mode:** The chibi stays fixed in the bottom-right corner of the page.

### 3.6 Corner Mode

Useful when you want the chibi nearby but out of the way. In corner mode:
- The chibi sits in the bottom-right corner
- Roaming stops
- Clicking it still opens the menu
- The menu label changes to "Free Roam" so you can switch back

**Toggle via:** Menu → "Pin to Corner" or Popup → "Pin to Corner" button.

### 3.7 Auto-Fill Forms

Chibi Buddy can automatically fill web forms with your saved profile data.

**How to use:**
1. Open a page with a form (sign-up, checkout, contact, etc.).
2. Click the chibi → **Auto-fill Form** (or use the popup → **Auto-fill** button).
3. Chibi Buddy scans the page, identifies fields by labels/names/IDs, and fills matching fields from your profile.
4. A toast notification shows how many fields were filled.

**What gets filled:**
- First/Last Name
- Email
- Phone
- Street Address, City, State, ZIP
- Company
- Username and Password

**Smart field matching:** The auto-filler uses advanced matching against field IDs, names, placeholders, labels, and ARIA attributes — so it works with most modern websites, including those built with React, Vue, or Angular.

**Profile data must be configured in Settings before auto-fill will work.** See [Section 3.10](#310-settings).

### 3.8 Web Search

You can search the web directly from:
- **Chibi Buddy's menu** — Click the chibi → type in the search box → press Enter or click Go.
- **The popup** — Click the extension icon → type in the search box → press Enter or click Go.

Chibi Buddy opens a new tab with your search results. You can choose your preferred search engine in Settings:
- **Brave Search** (recommended — independent index, grounded results with source citations)
- **Google**
- **DuckDuckGo**

### 3.9 Popup Controls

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

### 3.10 Settings

Open Settings from:
- The popup gear icon ⚙️
- Menu → "Settings"
- Chrome extensions page → "Details" → "Extension options"

Settings are organized into four tabs:

#### Profile Tab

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

#### Appearance Tab

| Setting | Options | Description |
|---------|---------|-------------|
| **Character Size** | 50% – 200% slider | Make the chibi bigger or smaller. |
| **Startup Mode** | Free Roaming / Bottom-Right Corner | Default position when pages load. |
| **Roam Speed** | Very Fast (3s) / Normal (5s) / Slow (8s) / Very Slow (12s) | How often the chibi moves to a new spot. |

#### Search Tab

| Setting | Options | Description |
|---------|---------|-------------|
| **Default Search Engine** | Brave Search / Google / DuckDuckGo | Search engine used when searching through Chibi Buddy. |

#### About Tab

Shows version info, a feature overview, and quick usage instructions.

### 3.11 Privacy & Data

- **Profile data is stored locally** in your browser's `chrome.storage.local` — it never leaves your device.
- No analytics, telemetry, or external network requests are made (except search queries, which open a new tab to your chosen search engine).
- Chibi Buddy only runs on standard web pages. It does not run on `chrome://`, `about:`, or extension pages.
- The extension uses a closed Shadow DOM to isolate its UI from the host page — it cannot see or modify the page's styles, and the page cannot see Chibi Buddy's internals.

---

## 4. Smart Email Filter — Classify & Organize Your Inbox

### 4.1 What is Smart Email Filter?

Smart Email Filter automatically analyzes your emails and classifies them as **important**, **junk**, or **normal**. It can highlight important messages (job offers, replies, recruiter emails), dim or hide junk (marketing, newsletters, spam), and even sort your inbox by importance.

### 4.2 Supported Email Providers

| Platform | Works On |
|----------|----------|
| **Gmail** | `mail.google.com` |
| **Outlook (Live)** | `outlook.live.com` |
| **Outlook (Office 365)** | `outlook.office.com`, `outlook.office365.com` |

### 4.3 How Classification Works

The classifier analyzes three parts of each email:

1. **Sender** — The name and email address of the sender.
2. **Subject line** — The email's subject text.
3. **Snippet** — The preview text shown in your inbox.

It checks these against extensive pattern libraries:

**Important signals** (subject contains):
- Replies and forwards (Re:, Fwd:)
- Interview, job offer, hiring, application
- Recruiter, opportunity, position
- Thank you for applying, next steps, offer letter
- Meeting/call invites (Zoom, Google Meet, Teams)
- Shortlisted, congratulations, onboarding
- Background/reference checks

**Important senders:**
- Job platforms (@greenhouse.io, @lever.co, @indeed.com, @linkedin.com, etc.)
- Senders with "hiring", "recruiting", "talent", "careers" in their name
- No-reply addresses related to job applications

**Junk signals** (subject/snippet contains):
- Unsubscribe, newsletter, marketing
- Promotional offers, discounts, coupons, sales
- "Shop now", "Act now", "Limited time"
- Newsletters and daily/weekly digests
- Account notices, password resets, security alerts
- Recommendations based on purchases/browsing

**Junk senders:**
- no-reply, noreply, donotreply
- Marketing/newsletter addresses
- Known marketing platforms (Mailchimp, Constant Contact, SendGrid, HubSpot, etc.)

**Junk score system:**
- Subject patterns = 2 points each
- Sender patterns = 2 points each
- Snippet patterns = 1 point each
- Total ≥ 2 → classified as **junk**

### 4.4 Filter Modes

| Mode | What it does |
|------|-------------|
| **Show all emails** | Classifies emails but doesn't hide anything. Good for seeing how classification works. |
| **Hide junk emails** | Hides classified junk emails from your inbox view. |
| **Important only** | Hides everything except important emails. Only replies, job-related, and whitelisted senders remain visible. |
| **Sort by importance** | Reorders your inbox so important emails appear first, followed by normal, with junk at the bottom. |

### 4.5 Visual Indicators

The extension adds visual cues to your inbox:

- **Important emails:** Light green background, a green left border accent, and a star (★) indicator. Sender/subject text is bolded.
- **Junk emails:** Dimmed to 45% opacity (brightens to 85% on hover).
- In **Hide junk** mode, junk emails are completely hidden.
- In **Important only** mode, everything except important emails is hidden.
- In **Sort by importance** mode, emails are reordered in their container.

You can toggle visual options from the popup:
- **Highlight important emails** (green styling)
- **Dim junk emails** (reduced opacity)

### 4.6 Whitelist

The whitelist ensures certain senders are **always** treated as important, regardless of content.

**Default whitelist includes** common job platforms:
- @greenhouse.io, @lever.co, @workable.com, @breezy.hr
- @indeed.com, @ziprecruiter.com, @linkedin.com
- @glassdoor.com, @monster.com, @dice.com, @careerbuilder.com
- @upwork.com, @freelancer.com, @toptal.com, @wellfound.com

**To customize:**
1. Click the extension icon → open the popup.
2. Edit the **Always Important** text area — one domain or email address per line.
3. Click **Save & Apply**.

Examples:
```
@company.com          ← all emails from company.com
recruiter@agency.com  ← a specific sender
@my-uni.edu          ← all educational emails
```

### 4.7 Popup Controls

Click the Smart Email Filter extension icon to open its popup:

**Header:**
- Extension name with toggle switch (On/Off).
- Disable to stop classification on all email tabs.

**Today's Stats:**
- **Important** — number of classified important emails (green).
- **Junk** — number of classified junk emails (red).
- **Total** — emails processed (blue).

**Filter Mode:**
Select one of four modes (see [Section 4.4](#44-filter-modes)).

**Visual Options:**
- Highlight important emails (green border + star)
- Dim junk emails (reduce opacity)

**Whitelist:**
Text area for domains/addresses that are always important.

**Actions:**
- **Save & Apply** — Save all settings and re-classify the current inbox.
- **Re-classify now** — Re-run classification on the current page without saving.
- **Reset** — Reset all settings to factory defaults.

---

## 5. Troubleshooting

### Chibi Buddy

| Problem | Solution |
|---------|----------|
| Chibi Buddy doesn't appear | Make sure you're not on a `chrome://`, `about:`, or extension page. Check that it's enabled in the popup (not hidden). |
| Auto-fill doesn't work | First, save your profile data in Settings → Profile tab. Some sites use non-standard form implementations; try clicking "Auto-fill" from the menu on the page. |
| Can't see the chibi in fullscreen | Chibi Buddy should appear on top of everything (z-index: 2147483647). Try dragging it. |
| Chibi Buddy disappeared after hiding it | Click the extension icon → click "Show" in the popup. |
| Form fields aren't filled | The auto-filler may not recognize every field name. Try again on a different site to confirm it's working. |
| Character is too big/small | Adjust the scale slider in Settings → Appearance (50%–200%). |

### Smart Email Filter

| Problem | Solution |
|---------|----------|
| Nothing is classified | Make sure the extension is enabled (toggle On in popup). Ensure you're on a supported provider (Gmail or Outlook). Try clicking "Re-classify now". |
| Important emails are hidden | Switch to "Show all emails" or check your filter mode selection. |
| Junk emails still show | Ensure "Dim junk" is enabled or select "Hide junk" mode. |
| Email rows not reordering | "Sort by importance" mode must be selected. Try "Re-classify now". |
| Stats show 0 | Stats are tracked per session. Give the classifier time to process emails, especially on large inboxes. |
| Changes not applying | Always click **Save & Apply** after editing the whitelist or changing settings. |
| Gmail doesn't work | Gmail updates its DOM frequently. The extension uses multiple fallback strategies to find email rows. Try refreshing Gmail. |

### General

| Problem | Solution |
|---------|----------|
| Permissions errors on install | Both extensions require appropriate permissions. Chibi Buddy needs `<all_urls>` for content scripts. Smart Email Filter needs Gmail/Outlook URLs. |
| Extension doesn't load after browser restart | Chrome sometimes disables unpacked extensions after restart. Check `chrome://extensions` and re-enable if needed. |

---

## 6. FAQ

**Q: Do these extensions collect my data?**  
A: No. All data (profiles, settings, email classifications) is stored locally in your browser's `chrome.storage.local`. Nothing is sent to any server.

**Q: Can I use both extensions at the same time?**  
A: Yes! They are independent and can both be loaded. Chibi Buddy runs on all pages; Smart Email Filter runs only on Gmail/Outlook.

**Q: Will Chibi Buddy slow down my browsing?**  
A: No. Chibi Buddy uses minimal resources. The roaming animation uses CSS animations (GPU-accelerated), and the auto-filler only runs when you explicitly trigger it.

**Q: Does Smart Email Filter work with Gmail's new layout?**  
A: Yes. It uses multiple DOM selection strategies and a MutationObserver to adapt to Gmail's changing DOM structure.

**Q: Can I add custom classification patterns?**  
A: Not through the UI currently, but you can edit the pattern lists in `email-filter-extension/lib/classifier.js` (for advanced users).

**Q: How do I update these extensions?**  
A: Pull the latest source code, then go to `chrome://extensions` and click the refresh icon on each extension card.

**Q: Can I contribute or report issues?**  
A: This is a local project. Report issues to the project maintainer.

---

*Chibi Buddy and Smart Email Filter — making your browser cuter and your inbox smarter.*
