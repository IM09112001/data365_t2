import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type { VaultData, Credential, VaultSettings } from '../types';
import { EMPTY_VAULT } from '../types';
import { hasVault, loadVault, saveVault, initVault } from '../store';

interface VaultContextType {
  isLocked: boolean;
  isFirstTime: boolean;
  vaultData: VaultData | null;
  masterPassword: string;
  unlock: (password: string) => Promise<boolean>;
  lock: () => void;
  setupVault: (password: string, hint?: string) => Promise<void>;
  addCredential: (cred: Omit<Credential, 'id' | 'createdAt' | 'updatedAt' | 'lastRotatedAt'>) => Promise<void>;
  updateCredential: (id: string, cred: Partial<Credential>) => Promise<void>;
  deleteCredential: (id: string) => Promise<void>;
  updateSettings: (settings: Partial<VaultSettings>) => Promise<void>;
  changeMasterPassword: (oldPw: string, newPw: string) => Promise<boolean>;
  resetTimer: () => void;
}

const VaultContext = createContext<VaultContextType | null>(null);

export function VaultProvider({ children }: { children: React.ReactNode }) {
  const [isLocked, setIsLocked] = useState(true);
  const [isFirstTime, setIsFirstTime] = useState(!hasVault());
  const [vaultData, setVaultData] = useState<VaultData | null>(null);
  const [masterPassword, setMasterPassword] = useState('');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const lock = useCallback(() => {
    setIsLocked(true);
    setVaultData(null);
    setMasterPassword('');
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    const data = vaultData;
    if (!data) return;
    const minutes = data.settings.autoLockMinutes;
    if (minutes <= 0) return;
    timerRef.current = setTimeout(() => lock(), minutes * 60 * 1000);
  }, [vaultData, lock]);

  useEffect(() => {
    if (!isLocked && vaultData) {
      resetTimer();
      const events = ['mousedown', 'keydown', 'touchstart', 'scroll'];
      events.forEach((e) => window.addEventListener(e, resetTimer, { passive: true }));
      return () => {
        events.forEach((e) => window.removeEventListener(e, resetTimer));
        if (timerRef.current) clearTimeout(timerRef.current);
      };
    }
  }, [isLocked, vaultData, resetTimer]);

  const unlock = useCallback(async (password: string): Promise<boolean> => {
    try {
      const data = await loadVault(password);
      setVaultData(data);
      setMasterPassword(password);
      setIsLocked(false);
      setIsFirstTime(false);
      return true;
    } catch {
      return false;
    }
  }, []);

  const setupVault = useCallback(async (password: string, hint?: string) => {
    await initVault(password, EMPTY_VAULT, hint);
    setVaultData(EMPTY_VAULT);
    setMasterPassword(password);
    setIsLocked(false);
    setIsFirstTime(false);
  }, []);

  const persist = useCallback(async (data: VaultData, pw: string) => {
    await saveVault(pw, data);
    setVaultData({ ...data });
  }, []);

  const addCredential = useCallback(async (cred: Omit<Credential, 'id' | 'createdAt' | 'updatedAt' | 'lastRotatedAt'>) => {
    if (!vaultData || !masterPassword) return;
    const now = Date.now();
    const newCred: Credential = {
      ...cred,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
      lastRotatedAt: now,
    };
    const updated = { ...vaultData, credentials: [...vaultData.credentials, newCred] };
    await persist(updated, masterPassword);
  }, [vaultData, masterPassword, persist]);

  const updateCredential = useCallback(async (id: string, changes: Partial<Credential>) => {
    if (!vaultData || !masterPassword) return;
    const now = Date.now();
    const passwordChanged = 'password' in changes;
    const updated = {
      ...vaultData,
      credentials: vaultData.credentials.map((c) =>
        c.id === id
          ? { ...c, ...changes, updatedAt: now, ...(passwordChanged ? { lastRotatedAt: now } : {}) }
          : c
      ),
    };
    await persist(updated, masterPassword);
  }, [vaultData, masterPassword, persist]);

  const deleteCredential = useCallback(async (id: string) => {
    if (!vaultData || !masterPassword) return;
    const updated = { ...vaultData, credentials: vaultData.credentials.filter((c) => c.id !== id) };
    await persist(updated, masterPassword);
  }, [vaultData, masterPassword, persist]);

  const updateSettings = useCallback(async (settings: Partial<VaultSettings>) => {
    if (!vaultData || !masterPassword) return;
    const updated = { ...vaultData, settings: { ...vaultData.settings, ...settings } };
    await persist(updated, masterPassword);
  }, [vaultData, masterPassword, persist]);

  const changeMasterPassword = useCallback(async (oldPw: string, newPw: string): Promise<boolean> => {
    if (oldPw !== masterPassword) return false;
    if (!vaultData) return false;
    await saveVault(newPw, vaultData);
    setMasterPassword(newPw);
    return true;
  }, [masterPassword, vaultData]);

  return (
    <VaultContext.Provider value={{
      isLocked, isFirstTime, vaultData, masterPassword,
      unlock, lock, setupVault,
      addCredential, updateCredential, deleteCredential,
      updateSettings, changeMasterPassword, resetTimer,
    }}>
      {children}
    </VaultContext.Provider>
  );
}

export function useVault(): VaultContextType {
  const ctx = useContext(VaultContext);
  if (!ctx) throw new Error('useVault must be used within VaultProvider');
  return ctx;
}
