/**
 * Smart Email Filter — Email Classifier
 *
 * Analyzes email sender, subject, and snippet text to classify
 * messages as "important", "junk", or "normal".
 */

const Classifier = {
  // ——— Important patterns (job / employer / reply related) ———
  _importantSubjectPatterns: [
    /\bre:\s*/i,                           // Replies
    /\bfw(d|wd?):\s*/i,                    // Forwarded
    /\binterview\b/i,
    /\bjob offer\b/i,
    /\bhiring\b/i,
    /\bapplication\b/i,
    /\bsalary\b/i,
    /\brecruiter\b/i,
    /\bposition\b/i,
    /\bopportunity\b/i,
    /\bemployment\b/i,
    /\bresume\b/i,
    /\bcandidate\b/i,
    /\bthank you for (your )?applying\b/i,
    /\bnext steps?\b/i,
    /\boffer letter\b/i,
    /\bstart date\b/i,
    /\b(zoom|google meet|teams|webex)\s*(meeting|interview|call)\b/i,
    /\b(phone|video)\s*screen(ing)?\b/i,
    /\btechnical (screen|test|assessment)\b/i,
    /\b(short[-\s]?)?listed\b/i,
    /\bcongratulations\b.*offer/i,
    /\bwelcome to (the )?(company|team)\b/i,
    /\bon[-\s]?boarding\b/i,
    /\bbackground check\b/i,
    /\breference check\b/i,
  ],

  _importantSenderPatterns: [
    /@(greenhouse\.io|lever\.co|workable\.com|breezy\.hr|ziprecruiter|indeed\.com|linkedin\.com)\b/i,
    /\b(hiring|recruiting|talent|careers?|hr)\b/i,
    /no[-]?reply.*(apply|job|hiring|candidate)/i,
  ],

  // ——— Junk patterns (marketing / newsletters / spam) ———
  _junkSubjectPatterns: [
    /\bunsubscribe\b/i,
    /\bnewsletter\b/i,
    /\bmarketing\b/i,
    /\bpromot(ion|e|ional)\b/i,
    /\byou might (also )?like\b/i,
    /\bsponsored\b/i,
    /\bdaily digest\b/i,
    /\bweekly digest\b/i,
    /\bmonthly update\b/i,
    /\byou received\b/i,
    /\b(free|exclusive|limited time) offer\b/i,
    /\bdiscount\b/i,
    /\bcoupon\b/i,
    /\bsale\b/i,
    /\bshop now\b/i,
    /\bact now\b/i,
    /\bdon'?t miss\b/i,
    /\bexclusive offer\b/i,
    /\blimited time\b/i,
    /\bregister now\b/i,
    /\bget started.*free\b/i,
    /\brefer a friend\b/i,
    /\bflash (sale|deal)\b/i,
    /\bclearance\b/i,
    /\bopen (rate|click)\b/i,
    /\bsavings?\b/i,
    /\b(up to )?\d+%\s*off\b/i,
    /\b(price )?drop\b/i,
    /\bjust (released|launched|arrived)\b/i,
    /\bnew (product|arrivals|collection)\b/i,
    /\bupgrade now\b/i,
    /\byour (daily|weekly|monthly) (digest|roundup|brief)\b/i,
    /\btop (stories|picks|trends)\b/i,
    /\brecommended for you\b/i,
    /\bbased on your (purchase|browsing|recent)\b/i,
    /\bcustom(er)?(s)??
    (survey|feedback)\b/i,
    /\bverify your (email|account)\b/i,
    /\bsecurity alert\b/i,
    /\bpassword reset\b/i,
    /\btwo[- ]?factor\b/i,
    /\baccount (notice|update|action)\b/i,
    /\baction required\b/i,
    /\bsuspicious (activity|login|sign.in)\b/i,
  ],

  _junkSenderPatterns: [
    /^no[-]?reply/i,
    /^noreply/i,
    /^donotreply/i,
    /^newsletter/i,
    /^marketing/i,
    /^updates?@/i,
    /@(mailchimp|constantcontact|campaignmonitor|sendgrid|hubspot|brevo|sendinblue|activecampaign|convertkit|getresponse|aweber|mailer|lite|klaviyo)\./i,
    /\b(spam|junk|bulk)\b/i,
  ],

  _junkSnippetPatterns: [
    /\bunsubscribe\b/i,
    /\b(If you )?no longer (wish|want) to\b/i,
    /\bto (stop|opt.out) (receiving|getting)\b/i,
    /\bview in browser\b/i,
    /\bprivacy policy\b/i,
    /\bterms of service\b/i,
    /\bmanage (your )?preferences\b/i,
    /\badvertisement\b/i,
  ],

  /**
   * Classify a single email.
   * @param {string} senderText
   * @param {string} subjectText
   * @param {string} snippetText
   * @param {string[]} whitelist  — sender addresses/domains always important
   * @returns {'important'|'junk'|'normal'}
   */
  classify(senderText, subjectText, snippetText, whitelist = []) {
    const sender = (senderText || '').trim();
    const subject = (subjectText || '').trim();
    const snippet = (snippetText || '').trim();
    const allText = [sender, subject, snippet].join(' ');

    // Whitelist check — these are always important
    if (whitelist.some(w => sender.toLowerCase().includes(w.toLowerCase()) || allText.toLowerCase().includes(w.toLowerCase()))) {
      return 'important';
    }

    // Check important patterns (more weight on subject + sender)
    for (const p of this._importantSubjectPatterns) {
      if (p.test(subject)) return 'important';
    }
    for (const p of this._importantSenderPatterns) {
      if (p.test(sender)) return 'important';
    }

    // Check junk patterns
    let junkScore = 0;
    for (const p of this._junkSubjectPatterns) {
      if (p.test(subject)) junkScore += 2;
    }
    for (const p of this._junkSenderPatterns) {
      if (p.test(sender)) junkScore += 2;
    }
    for (const p of this._junkSnippetPatterns) {
      if (p.test(snippet)) junkScore += 1;
    }

    if (junkScore >= 2) return 'junk';

    return 'normal';
  },

  /**
   * Get default whitelist domains/users.
   * Users can extend this via the popup.
   */
  getDefaultWhitelist() {
    return [
      // Common job platforms
      '@greenhouse.io',
      '@lever.co',
      '@workable.com',
      '@breezy.hr',
      '@indeed.com',
      '@ziprecruiter.com',
      '@linkedin.com',
      '@glassdoor.com',
      '@monster.com',
      '@dice.com',
      '@careerbuilder.com',
      '@upwork.com',
      '@freelancer.com',
      '@toptal.com',
      '@angel.co',
      '@wellfound.com',
      '@hired.com',
      '@vettery.com',
      '@authenticjobs.com',
    ];
  },
};

// Export for use in content script and popup
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Classifier;
}
