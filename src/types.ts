export type PasswordStrength = 'weak' | 'fair' | 'strong';

export interface Credential {
  id: string;
  name: string;
  url: string;
  username: string;
  password: string;
  notes: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
  lastRotatedAt: number;
  favorite: boolean;
}

export interface VaultSettings {
  autoLockMinutes: number;
  showPasswordDefault: boolean;
  rotationWarningDays: number;
}

export interface VaultData {
  version: number;
  credentials: Credential[];
  settings: VaultSettings;
}

export interface StoredVault {
  salt: string;
  iv: string;
  encrypted: string;
  hint?: string;
}

export const DEFAULT_SETTINGS: VaultSettings = {
  autoLockMinutes: 15,
  showPasswordDefault: false,
  rotationWarningDays: 90,
};

export const EMPTY_VAULT: VaultData = {
  version: 1,
  credentials: [],
  settings: DEFAULT_SETTINGS,
};
