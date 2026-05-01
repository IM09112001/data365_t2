import type { PasswordStrength } from './types';

export interface GeneratorOptions {
  length: number;
  uppercase: boolean;
  numbers: boolean;
  symbols: boolean;
}

const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const NUMS = '0123456789';
const SYMS = '!@#$%^&*()_+-=[]{}|;:,.<>?';

export function generatePassword(opts: GeneratorOptions): string {
  let charset = LOWER;
  if (opts.uppercase) charset += UPPER;
  if (opts.numbers) charset += NUMS;
  if (opts.symbols) charset += SYMS;

  const arr = new Uint32Array(opts.length);
  crypto.getRandomValues(arr);

  let result = '';
  for (let i = 0; i < opts.length; i++) {
    result += charset[arr[i] % charset.length];
  }

  // Guarantee at least one of each required type
  const required: string[] = [];
  if (opts.uppercase) required.push(UPPER[Math.floor(Math.random() * UPPER.length)]);
  if (opts.numbers) required.push(NUMS[Math.floor(Math.random() * NUMS.length)]);
  if (opts.symbols) required.push(SYMS[Math.floor(Math.random() * SYMS.length)]);

  const chars = result.split('');
  required.forEach((c, i) => { chars[i] = c; });
  // Shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

export function getPasswordStrength(password: string): PasswordStrength {
  if (!password) return 'weak';
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (password.length >= 16) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (password.length >= 20) score++;

  if (score <= 2) return 'weak';
  if (score <= 4) return 'fair';
  return 'strong';
}

export function getStrengthColor(strength: PasswordStrength): string {
  return {
    weak: 'text-red-400',
    fair: 'text-amber-400',
    strong: 'text-emerald-400',
  }[strength];
}

export function getStrengthBarColor(strength: PasswordStrength): string {
  return {
    weak: 'bg-red-500',
    fair: 'bg-amber-500',
    strong: 'bg-emerald-500',
  }[strength];
}

export function getStrengthWidth(strength: PasswordStrength): string {
  return { weak: 'w-1/3', fair: 'w-2/3', strong: 'w-full' }[strength];
}

export function findReusedPasswords(credentials: { id: string; name: string; password: string }[]): Map<string, string[]> {
  const map = new Map<string, string[]>();
  for (const c of credentials) {
    if (!c.password) continue;
    const existing = map.get(c.password) ?? [];
    map.set(c.password, [...existing, c.id]);
  }
  const reused = new Map<string, string[]>();
  for (const [pw, ids] of map.entries()) {
    if (ids.length > 1) reused.set(pw, ids);
  }
  return reused;
}
