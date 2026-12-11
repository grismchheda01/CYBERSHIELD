import type { SampleEmail } from '../data/phishingSampleData';

export type ThreatClassification = 'SAFE' | 'SUSPICIOUS' | 'PHISHING';

export interface DetectedThreat {
  ruleName: string;
  severity: 'low' | 'medium' | 'high';
  description: string;
  matchedEvidence: string;
}

export interface EmailAnalysisResult {
  email: SampleEmail;
  riskScore: number;
  classification: ThreatClassification;
  detectedThreats: DetectedThreat[];
  suspiciousUrls: string[];
  recommendations: string[];
}

const TRUSTED_SENDER_DOMAINS = new Set([
  'northbridge.edu',
  'northstarbooks.com',
  'summitcreditunion.com',
  'cybershield-platform.org',
]);

const SHORTENED_HOSTS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd'];
const RISKY_TLDS = ['.xyz', '.top', '.win', '.biz', '.tk', '.ml', '.ga', '.cf'];
const RISKY_ATTACHMENTS = ['.xlsm', '.exe', '.scr', '.bat', '.docm', '.vbs', '.html', '.zip'];

function extractUrls(text: string, explicitUrls: string[] = []): string[] {
  const regex = /https?:\/\/[^\s"'<>]+/gi;
  const found = text.match(regex) ?? [];
  return Array.from(new Set([...explicitUrls, ...found]));
}

function getDomainFromEmail(email: string): string {
  const parts = email.trim().toLowerCase().split('@');
  return parts.length === 2 ? parts[1] : '';
}

function getHostFromUrl(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return url.toLowerCase();
  }
}

export function analyzeEmailWithRules(input: {
  id?: string;
  senderName?: string;
  senderEmail: string;
  subject: string;
  date?: string;
  content: string;
  urls?: string[];
  attachment?: string;
}): EmailAnalysisResult {
  const senderEmail = input.senderEmail.trim();
  const senderDomain = getDomainFromEmail(senderEmail);
  const subject = input.subject.trim();
  const content = input.content.trim();
  const fullText = `${subject}\n${content}`;
  const lowerText = fullText.toLowerCase();
  const allUrls = extractUrls(fullText, input.urls ?? []);

  let score = 0;
  const detectedThreats: DetectedThreat[] = [];
  const suspiciousUrls: string[] = [];

  // Rule 1: Urgent / High-pressure language
  const urgentMatches = [
    'urgent',
    'immediately',
    'within 24 hours',
    'within 12-hour',
    'within 2 hours',
    'act now',
    'final warning',
    'expires today',
    'failure to act',
    'immediate action',
  ].filter((phrase) => lowerText.includes(phrase));

  if (urgentMatches.length > 0) {
    const pts = Math.min(20, 12 + (urgentMatches.length - 1) * 4);
    score += pts;
    detectedThreats.push({
      ruleName: 'Urgent threatening language',
      severity: urgentMatches.length >= 2 ? 'high' : 'medium',
      description:
        'Uses high-pressure deadlines or urgent warnings to rush the recipient into acting without verifying.',
      matchedEvidence: urgentMatches.slice(0, 3).join(', '),
    });
  }

  // Rule 2: Account suspension / blocked warnings
  const suspensionMatches = [
    'account will be blocked',
    'account suspension',
    'will be suspended',
    'permanent suspension',
    'deactivated',
    'account lock',
    'will be locked',
    'avoid lockout',
    'delivery has failed',
  ].filter((phrase) => lowerText.includes(phrase));

  if (suspensionMatches.length > 0) {
    score += 20;
    detectedThreats.push({
      ruleName: 'Account suspension or delivery failure warning',
      severity: 'high',
      description:
        'Threatens account blockage, suspension, or failed delivery to create panic and coerce action.',
      matchedEvidence: suspensionMatches[0],
    });
  }

  // Rule 3: Requests for passwords, OTPs, or confidential financial details
  const credentialMatches = [
    'password',
    'otp',
    'one-time passcode',
    'pin',
    'credit card',
    'bank details',
    'enter your current password',
    'confirm card',
    'processing fee',
  ].filter((phrase) => lowerText.includes(phrase));

  // Avoid false positive when a legitimate bank reminds users it NEVER asks for PIN/password
  const isSecurityReminder =
    lowerText.includes('never asks for your pin') ||
    lowerText.includes('never ask for your password');

  if (credentialMatches.length > 0 && !isSecurityReminder) {
    score += 25;
    detectedThreats.push({
      ruleName: 'Request for confidential information or credentials',
      severity: 'high',
      description:
        'Explicitly asks the recipient to enter passwords, OTP codes, PINs, or payment card details.',
      matchedEvidence: credentialMatches.slice(0, 3).join(', '),
    });
  }

  // Rule 4: Fake prizes / lottery lures
  const prizeMatches = [
    'won a lottery',
    'congratulations',
    'sweepstakes',
    'grand winner',
    'prize payout',
    'claim your reward',
    '85% off',
    '85% clearance',
  ].filter((phrase) => lowerText.includes(phrase));

  if (prizeMatches.length > 0) {
    const isMajorScam =
      lowerText.includes('lottery') || lowerText.includes('sweepstakes');
    score += isMajorScam ? 28 : 16;
    detectedThreats.push({
      ruleName: isMajorScam ? 'Fake lottery or prize lure' : 'Unfamiliar promotional lure',
      severity: isMajorScam ? 'high' : 'medium',
      description:
        'Offers unrealistic financial windfalls or steep flash discounts to entice link clicks.',
      matchedEvidence: prizeMatches.slice(0, 2).join(', '),
    });
  }

  // Rule 5: Lookalike / typosquatted domains
  const hasLeetDigitInDomain =
    /[a-z][013][a-z]/.test(senderDomain) ||
    allUrls.some((u) => /[a-z][013][a-z]/.test(getHostFromUrl(u)));
  const hasHyphenBrandSpoof =
    (senderDomain.match(/-/g)?.length ?? 0) >= 2 &&
    (senderDomain.includes('verify') ||
      senderDomain.includes('secure') ||
      senderDomain.includes('bank') ||
      senderDomain.includes('reset') ||
      senderDomain.includes('portal') ||
      senderDomain.includes('notify') ||
      senderDomain.includes('redelivery'));

  if (hasLeetDigitInDomain || hasHyphenBrandSpoof) {
    score += 24;
    detectedThreats.push({
      ruleName: 'Lookalike or impersonated sender domain',
      severity: 'high',
      description:
        'Sender domain mimics a trusted institution using character substitutions or multi-word hyphenated spoofing.',
      matchedEvidence: senderDomain || 'Lookalike URL host',
    });
  }

  // Rule 6: Unknown / untrusted sender domain
  const isTrustedSender = senderDomain !== '' && TRUSTED_SENDER_DOMAINS.has(senderDomain);
  const hasRiskySenderTld = RISKY_TLDS.some((tld) => senderDomain.endsWith(tld));

  if (!isTrustedSender && senderDomain !== '') {
    if (hasRiskySenderTld) {
      score += 18;
      detectedThreats.push({
        ruleName: 'Suspicious sender address',
        severity: 'medium',
        description:
          'Sender originates from an unverified external domain using a high-risk top-level domain.',
        matchedEvidence: senderEmail,
      });
    } else if (!hasLeetDigitInDomain && !hasHyphenBrandSpoof) {
      score += 14;
      detectedThreats.push({
        ruleName: 'Unknown external sender',
        severity: 'low',
        description:
          'Sender domain is not on your verified organization or personal contacts allowlist.',
        matchedEvidence: senderEmail,
      });
    }
  }

  // Rule 7: Suspicious URLs (shorteners, HTTP, risky TLDs, login/verify paths)
  for (const url of allUrls) {
    const host = getHostFromUrl(url);
    const isTrustedUrl = Array.from(TRUSTED_SENDER_DOMAINS).some(
      (trusted) => host === trusted || host.endsWith(`.${trusted}`)
    );

    if (isTrustedUrl) continue;

    const isShortened = SHORTENED_HOSTS.some(
      (s) => host === s || host.endsWith(`.${s}`)
    );
    const isHttpInsecure = url.toLowerCase().startsWith('http://');
    const isRiskyUrlTld = RISKY_TLDS.some((tld) => host.endsWith(tld));
    const hasDeceptivePath =
      /login|verify|reverify|reset|claim|cancel-invoice|redeliver|confirm-access/i.test(
        url
      );

    if (isShortened || isHttpInsecure || isRiskyUrlTld || hasDeceptivePath) {
      suspiciousUrls.push(url);
    }
  }

  if (suspiciousUrls.length > 0) {
    const hasShortener = suspiciousUrls.some((u) =>
      SHORTENED_HOSTS.some((s) => getHostFromUrl(u).includes(s))
    );
    const hasHttp = suspiciousUrls.some((u) => u.startsWith('http://'));
    score += hasHttp || hasShortener ? 22 : 16;
    detectedThreats.push({
      ruleName: 'Suspicious or untrusted external URL',
      severity: hasHttp ? 'high' : 'medium',
      description: hasShortener
        ? 'Contains a shortened URL that conceals the true destination domain.'
        : 'Contains an unencrypted or untrusted external link requesting verification or account action.',
      matchedEvidence: suspiciousUrls[0],
    });
  }

  // Rule 8: Suspicious attachments or macro lures
  const attachmentName = input.attachment?.toLowerCase() ?? '';
  const hasRiskyAttachment =
    RISKY_ATTACHMENTS.some((ext) => attachmentName.endsWith(ext)) ||
    lowerText.includes('enable macro') ||
    lowerText.includes('.xlsm') ||
    lowerText.includes('.exe');

  if (hasRiskyAttachment) {
    score += 26;
    detectedThreats.push({
      ruleName: 'Suspicious attachment or macro prompt',
      severity: 'high',
      description:
        'References a macro-enabled or executable attachment commonly used to deliver malware.',
      matchedEvidence: input.attachment ?? 'Macro / executable reference',
    });
  }

  // Additional contextual rule for unexpected verification / unusual payment
  if (
    lowerText.includes('unexpected account verification') ||
    lowerText.includes('unusual payment')
  ) {
    score += 18;
    detectedThreats.push({
      ruleName: 'Unexpected verification or payment claim',
      severity: 'medium',
      description:
        'Introduces an unprompted billing or verification alert designed to trigger reactive clicks.',
      matchedEvidence: lowerText.includes('unusual payment')
        ? 'Unusual payment claim'
        : 'Unexpected verification notice',
    });
  }

  const clampedScore = Math.max(0, Math.min(100, score));

  let classification: ThreatClassification = 'SAFE';
  if (clampedScore >= 65) {
    classification = 'PHISHING';
  } else if (clampedScore >= 30) {
    classification = 'SUSPICIOUS';
  }

  const recommendations: string[] = [];
  if (classification === 'PHISHING') {
    recommendations.push(
      'Do not click any links, download attachments, or reply with personal information.'
    );
    recommendations.push(
      'Report this message as phishing and delete it from your inbox immediately.'
    );
    recommendations.push(
      'If you suspect an account issue, open a new browser tab and navigate directly to the official website.'
    );
  } else if (classification === 'SUSPICIOUS') {
    recommendations.push(
      'Verify the sender’s identity through an independent, trusted channel before taking action.'
    );
    recommendations.push(
      'Avoid opening unexpected attachments or shortened links without inspecting the destination.'
    );
  } else {
    recommendations.push(
      'No phishing indicators were detected. Continue practicing standard email verification hygiene.'
    );
  }

  return {
    email: {
      id: input.id ?? `manual-${Date.now()}`,
      senderName: input.senderName?.trim() || senderEmail.split('@')[0] || 'Unknown Sender',
      senderEmail: senderEmail || 'unknown@example.com',
      subject: subject || '(No Subject)',
      date: input.date ?? 'Scanned Just Now',
      preview: content.slice(0, 95) + (content.length > 95 ? '...' : ''),
      content,
      urls: allUrls,
      attachment: input.attachment,
    },
    riskScore: clampedScore,
    classification,
    detectedThreats,
    suspiciousUrls,
    recommendations,
  };
}
