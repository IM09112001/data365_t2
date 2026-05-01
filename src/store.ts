import type { StoredVault, VaultData } from './types';
import { encryptVault, decryptVault, generateSalt } from './crypto';

const STORAGE_KEY = 'vaultguard_vault';

export function hasVault(): boolean {
  return !!localStorage.getItem(STORAGE_KEY);
}

export function getRawVault(): StoredVault | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw) as StoredVault; } catch { return null; }
}

export async function initVault(password: string, data: VaultData, hint?: string): Promise<void> {
  const salt = generateSalt();
  const json = JSON.stringify(data);
  const { iv, encrypted } = await encryptVault(json, password, salt);
  const stored: StoredVault = { salt, iv, encrypted, hint };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
}

export async function saveVault(password: string, data: VaultData): Promise<void> {
  const existing = getRawVault();
  const salt = existing?.salt ?? generateSalt();
  const json = JSON.stringify(data);
  const { iv, encrypted } = await encryptVault(json, password, salt);
  const stored: StoredVault = { salt, iv, encrypted, hint: existing?.hint };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
}

export async function loadVault(password: string): Promise<VaultData> {
  const stored = getRawVault();
  if (!stored) throw new Error('No vault found');
  const json = await decryptVault(stored.encrypted, stored.iv, password, stored.salt);
  return JSON.parse(json) as VaultData;
}

export function clearVault(): void {
  localStorage.removeItem(STORAGE_KEY);
}
