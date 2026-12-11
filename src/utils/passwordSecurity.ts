export type StrengthLevel =
  | 'VERY WEAK'
  | 'WEAK'
  | 'MODERATE'
  | 'STRONG'
  | 'VERY STRONG';

export interface ChecklistItem {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface PasswordAnalysis {
  length: number;
  score: number;
  level: StrengthLevel;
  checklist: ChecklistItem[];
  detectedIssues: string[];
  recommendations: string[];
  scoreBreakdown: {
    lengthPoints: number;
    varietyPoints: number;
    diversityBonus: number;
    penaltyPoints: number;
  };
}

export interface GeneratorOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  special: boolean;
}

const COMMON_PATTERNS = [
  'password',
  '123456',
  '12345678',
  '123456789',
  'qwerty',
  'admin',
  'welcome',
  'letmein',
  'iloveyou',
  'monkey',
  'dragon',
  'football',
  'baseball',
  'sunshine',
  'princess',
  'passw0rd',
  'cybershield',
  'abc123',
  '111111',
  '000000',
];

const KEYBOARD_SEQUENCES = [
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
  '1234567890',
  '0987654321',
];

function hasRepeatedCharacters(pwd: string): boolean {
  if (!pwd) return false;
  // 3 or more identical consecutive characters (e.g., aaa, 111)
  if (/(.)\1{2,}/.test(pwd)) return true;
  // Or more than half the characters are the exact same character when length >= 6
  if (pwd.length >= 6) {
    const counts = new Map<string, number>();
    for (const ch of pwd) {
      counts.set(ch, (counts.get(ch) ?? 0) + 1);
    }
    const maxCount = Math.max(...counts.values());
    if (maxCount / pwd.length > 0.5) return true;
  }
  return false;
}

function hasSequentialCharacters(pwd: string): boolean {
  if (pwd.length < 3) return false;
  const lower = pwd.toLowerCase();

  // Check ascending or descending ASCII runs of length >= 3 (letters or digits)
  for (let i = 0; i <= lower.length - 3; i++) {
    const a = lower.charCodeAt(i);
    const b = lower.charCodeAt(i + 1);
    const c = lower.charCodeAt(i + 2);
    const isAlphaNumRun =
      (/[a-z]/.test(lower[i]) && /[a-z]/.test(lower[i + 1]) && /[a-z]/.test(lower[i + 2])) ||
      (/[0-9]/.test(lower[i]) && /[0-9]/.test(lower[i + 1]) && /[0-9]/.test(lower[i + 2]));

    if (isAlphaNumRun && ((b === a + 1 && c === b + 1) || (b === a - 1 && c === b - 1))) {
      return true;
    }
  }

  // Check keyboard row runs of length >= 4 (e.g., qwer, asdf, zxcv)
  for (const row of KEYBOARD_SEQUENCES) {
    for (let i = 0; i <= row.length - 4; i++) {
      const slice = row.slice(i, i + 4);
      const rev = slice.split('').reverse().join('');
      if (lower.includes(slice) || lower.includes(rev)) {
        return true;
      }
    }
  }

  return false;
}

function hasCommonPattern(pwd: string): boolean {
  if (!pwd) return false;
  const lower = pwd.toLowerCase();
  return COMMON_PATTERNS.some((pattern) => lower.includes(pattern));
}

export function analyzePassword(password: string): PasswordAnalysis {
  const length = password.length;
  const hasMin8 = length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumbers = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9\s]/.test(password);
  const noRepeated = length > 0 ? !hasRepeatedCharacters(password) : false;
  const noSequential = length > 0 ? !hasSequentialCharacters(password) : false;
  const noCommon = length > 0 ? !hasCommonPattern(password) : false;

  const checklist: ChecklistItem[] = [
    {
      id: 'length',
      label: 'Minimum 8 Characters (12–16+ Recommended)',
      passed: hasMin8,
      detail: length === 0 ? '0 characters entered' : `${length} characters`,
    },
    {
      id: 'uppercase',
      label: 'Uppercase Letters (A–Z)',
      passed: hasUppercase,
      detail: hasUppercase ? 'Included' : 'Add at least one uppercase letter',
    },
    {
      id: 'lowercase',
      label: 'Lowercase Letters (a–z)',
      passed: hasLowercase,
      detail: hasLowercase ? 'Included' : 'Add at least one lowercase letter',
    },
    {
      id: 'numbers',
      label: 'Numbers (0–9)',
      passed: hasNumbers,
      detail: hasNumbers ? 'Included' : 'Add at least one digit',
    },
    {
      id: 'special',
      label: 'Special Characters (!@#$%^&*)',
      passed: hasSpecial,
      detail: hasSpecial ? 'Included' : 'Add symbols for stronger entropy',
    },
    {
      id: 'repeated',
      label: 'No Repeated Characters',
      passed: noRepeated,
      detail:
        length === 0
          ? 'Waiting for input'
          : noRepeated
            ? 'No excessive repetition'
            : 'Contains repeated characters (e.g., aaa or 111)',
    },
    {
      id: 'sequential',
      label: 'No Sequential Characters',
      passed: noSequential,
      detail:
        length === 0
          ? 'Waiting for input'
          : noSequential
            ? 'No predictable sequences'
            : 'Contains sequential characters (e.g., 123, abc, qwerty)',
    },
    {
      id: 'common',
      label: 'No Common Password Patterns',
      passed: noCommon,
      detail:
        length === 0
          ? 'Waiting for input'
          : noCommon
            ? 'No common dictionary words found'
            : 'Contains a widely guessed word or pattern',
    },
  ];

  if (length === 0) {
    return {
      length: 0,
      score: 0,
      level: 'VERY WEAK',
      checklist,
      detectedIssues: ['No password entered yet.'],
      recommendations: [
        'Use at least 12–16 characters combining letters, numbers, and symbols.',
        'Avoid personal names, dates, and predictable keyboard patterns.',
        'Use a unique password for every account with a password manager.',
      ],
      scoreBreakdown: {
        lengthPoints: 0,
        varietyPoints: 0,
        diversityBonus: 0,
        penaltyPoints: 0,
      },
    };
  }

  // Transparent scoring system (0–100)
  let lengthPoints = 0;
  if (length < 6) lengthPoints = 8;
  else if (length < 8) lengthPoints = 15;
  else if (length < 12) lengthPoints = 25;
  else if (length < 16) lengthPoints = 34;
  else lengthPoints = 40;

  let varietyPoints = 0;
  if (hasUppercase) varietyPoints += 10;
  if (hasLowercase) varietyPoints += 10;
  if (hasNumbers) varietyPoints += 10;
  if (hasSpecial) varietyPoints += 10;

  const uniqueChars = new Set(password).size;
  const uniqueRatio = uniqueChars / length;
  let diversityBonus = 0;
  if (length >= 12 && uniqueRatio >= 0.7) {
    diversityBonus = 20;
  } else if (length >= 8 && uniqueRatio >= 0.6) {
    diversityBonus = 12;
  } else if (uniqueChars >= 5) {
    diversityBonus = 5;
  }

  let penaltyPoints = 0;
  if (!noRepeated) penaltyPoints += 12;
  if (!noSequential) penaltyPoints += 15;
  if (!noCommon) penaltyPoints += 30;

  let rawScore = lengthPoints + varietyPoints + diversityBonus - penaltyPoints;

  // Exact match to ultra-common password stays Very Weak
  if (COMMON_PATTERNS.includes(password.toLowerCase())) {
    rawScore = Math.min(rawScore, 15);
  }

  const score = Math.max(0, Math.min(100, rawScore));

  let level: StrengthLevel = 'VERY WEAK';
  if (score >= 85) level = 'VERY STRONG';
  else if (score >= 65) level = 'STRONG';
  else if (score >= 40) level = 'MODERATE';
  else if (score >= 20) level = 'WEAK';

  const detectedIssues: string[] = [];
  const recommendations: string[] = [];

  if (length < 8) {
    detectedIssues.push('Password is too short (under 8 characters).');
    recommendations.push('Increase password length to at least 12–16 characters.');
  } else if (length < 12) {
    detectedIssues.push('Password length is under the recommended 12-character baseline.');
    recommendations.push('Extend to 12–16+ characters to significantly raise brute-force resistance.');
  }

  if (!hasUppercase) {
    detectedIssues.push('Missing uppercase letters.');
    recommendations.push('Include uppercase letters (A–Z).');
  }
  if (!hasLowercase) {
    detectedIssues.push('Missing lowercase letters.');
    recommendations.push('Include lowercase letters (a–z).');
  }
  if (!hasNumbers) {
    detectedIssues.push('Missing numeric digits.');
    recommendations.push('Add numbers (0–9) in unpredictable positions.');
  }
  if (!hasSpecial) {
    detectedIssues.push('No special characters detected.');
    recommendations.push('Include special characters such as !, @, #, $, %, or &.');
  }
  if (!noRepeated) {
    detectedIssues.push('Contains repeated characters that reduce effective entropy.');
    recommendations.push('Avoid repeating the same character multiple times in a row.');
  }
  if (!noSequential) {
    detectedIssues.push('Contains sequential character or keyboard pattern.');
    recommendations.push('Remove predictable sequences such as 123, abc, or qwerty.');
  }
  if (!noCommon) {
    detectedIssues.push('Contains a common password or easily guessed dictionary term.');
    recommendations.push('Avoid common dictionary words, names, or well-known passwords.');
  }

  // Always include foundational hygiene advice
  if (recommendations.length === 0) {
    recommendations.push('Use a unique password for every website and store it in a trusted password manager.');
    recommendations.push('Enable two-factor authentication (2FA) wherever available, as no password alone guarantees complete protection.');
  } else {
    recommendations.push('Never reuse this password across multiple websites and enable two-factor authentication (2FA).');
  }

  return {
    length,
    score,
    level,
    checklist,
    detectedIssues,
    recommendations,
    scoreBreakdown: {
      lengthPoints,
      varietyPoints,
      diversityBonus,
      penaltyPoints,
    },
  };
}

// Cryptographically secure random integer in [0, max) using Web Crypto API
function secureRandomInt(max: number): number {
  const array = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / max) * max;
  let value = 0;
  do {
    window.crypto.getRandomValues(array);
    value = array[0];
  } while (value >= limit);
  return value % max;
}

export function generateSecurePassword(options: GeneratorOptions): string {
  const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const LOWER = 'abcdefghijklmnopqrstuvwxyz';
  const NUMS = '0123456789';
  const SPECIAL = '!@#$%^&*()-_=+[]{};:,.?';

  const activePools: string[] = [];
  if (options.uppercase) activePools.push(UPPER);
  if (options.lowercase) activePools.push(LOWER);
  if (options.numbers) activePools.push(NUMS);
  if (options.special) activePools.push(SPECIAL);

  if (activePools.length === 0) {
    activePools.push(LOWER);
  }

  const targetLength = Math.max(6, Math.min(64, options.length));
  const combinedPool = activePools.join('');
  const chars: string[] = [];

  // Ensure at least one character from each enabled set when length permits
  for (let i = 0; i < activePools.length && chars.length < targetLength; i++) {
    const pool = activePools[i];
    chars.push(pool[secureRandomInt(pool.length)]);
  }

  while (chars.length < targetLength) {
    chars.push(combinedPool[secureRandomInt(combinedPool.length)]);
  }

  // Fisher-Yates shuffle using Web Crypto API
  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }

  return chars.join('');
}
