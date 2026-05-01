import { useState } from 'react';
import { Shield, Download, Eye, EyeOff, Check, AlertCircle, Lock, Clock, Trash2 } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import { clearVault } from '../store';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';

export function SettingsPage() {
  const { vaultData, updateSettings, changeMasterPassword, lock } = useVault();
  const navigate = useNavigate();
  const settings = vaultData?.settings;

  // Change master password
  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [pwStatus, setPwStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [pwError, setPwError] = useState('');
  const [changingPw, setChangingPw] = useState(false);

  const handleChangePw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPw.length < 8) { setPwError('New password must be at least 8 characters.'); setPwStatus('error'); return; }
    if (newPw !== confirmPw) { setPwError('Passwords do not match.'); setPwStatus('error'); return; }
    setChangingPw(true);
    const ok = await changeMasterPassword(oldPw, newPw);
    if (ok) {
      setPwStatus('success');
      setOldPw(''); setNewPw(''); setConfirmPw('');
      setTimeout(() => setPwStatus('idle'), 3000);
    } else {
      setPwError('Current password is incorrect.');
      setPwStatus('error');
    }
    setChangingPw(false);
  };

  // Export
  const handleExport = () => {
    if (!vaultData) return;
    const data = {
      exported_at: new Date().toISOString(),
      note: 'VaultGuard export — store this file securely.',
      credentials: vaultData.credentials.map((c) => ({
        name: c.name, url: c.url, username: c.username,
        password: c.password, notes: c.notes, tags: c.tags,
        createdAt: new Date(c.createdAt).toISOString(),
      })),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vaultguard-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Destroy vault
  const handleDestroy = () => {
    if (!confirm('This will permanently delete your vault and all credentials. This cannot be undone.\n\nAre you absolutely sure?')) return;
    if (!confirm('Last warning: all passwords will be lost forever. Proceed?')) return;
    clearVault();
    lock();
    navigate('/');
    setTimeout(() => window.location.reload(), 100);
  };

  return (
    <div className="max-w-xl mx-auto px-6 py-6 space-y-6 animate-fade-in">
      <div>
        <h1 className="text-lg font-bold text-vault-text">Settings</h1>
        <p className="text-xs text-vault-text-dim">Configure your vault preferences</p>
      </div>

      {/* Auto-lock */}
      <Section icon={<Clock size={16} />} title="Auto-Lock" description="Lock the vault after inactivity">
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs text-vault-text-dim mb-1.5">
              <span>Lock after</span>
              <span className="font-mono text-vault-accent font-semibold">
                {settings?.autoLockMinutes === 0 ? 'Never' : `${settings?.autoLockMinutes} min`}
              </span>
            </div>
            <input
              type="range" min={0} max={60} step={5}
              value={settings?.autoLockMinutes ?? 15}
              onChange={(e) => updateSettings({ autoLockMinutes: Number(e.target.value) })}
              className="w-full h-1.5 bg-vault-border rounded-full appearance-none cursor-pointer accent-vault-accent"
            />
            <div className="flex justify-between text-[10px] text-vault-muted mt-1">
              <span>Never</span><span>15m</span><span>30m</span><span>60m</span>
            </div>
          </div>
        </div>
      </Section>

      {/* Password rotation warning */}
      <Section icon={<Shield size={16} />} title="Rotation Reminders" description="Alert when passwords haven't been changed in a while">
        <div>
          <div className="flex justify-between text-xs text-vault-text-dim mb-1.5">
            <span>Warn after</span>
            <span className="font-mono text-vault-accent font-semibold">
              {settings?.rotationWarningDays === 0 ? 'Never' : `${settings?.rotationWarningDays} days`}
            </span>
          </div>
          <input
            type="range" min={0} max={365} step={30}
            value={settings?.rotationWarningDays ?? 90}
            onChange={(e) => updateSettings({ rotationWarningDays: Number(e.target.value) })}
            className="w-full h-1.5 bg-vault-border rounded-full appearance-none cursor-pointer accent-vault-accent"
          />
          <div className="flex justify-between text-[10px] text-vault-muted mt-1">
            <span>Never</span><span>90d</span><span>180d</span><span>365d</span>
          </div>
        </div>
      </Section>

      {/* Change master password */}
      <Section icon={<Lock size={16} />} title="Change Master Password" description="Update the password that protects your vault">
        <form onSubmit={handleChangePw} className="space-y-3">
          <PwField label="Current Password" value={oldPw} onChange={setOldPw} show={showOld} onToggle={() => setShowOld(!showOld)} />
          <PwField label="New Password" value={newPw} onChange={setNewPw} show={showNew} onToggle={() => setShowNew(!showNew)} />
          <PwField label="Confirm New Password" value={confirmPw} onChange={setConfirmPw} show={showNew} onToggle={() => setShowNew(!showNew)} />

          {pwStatus === 'error' && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20">
              <AlertCircle size={13} className="text-red-400" />
              <p className="text-xs text-red-400">{pwError}</p>
            </div>
          )}
          {pwStatus === 'success' && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <Check size={13} className="text-emerald-400" />
              <p className="text-xs text-emerald-400">Master password updated successfully.</p>
            </div>
          )}

          <button
            type="submit" disabled={changingPw || !oldPw || !newPw || !confirmPw}
            className="w-full py-2.5 rounded-xl bg-vault-accent text-white text-sm font-semibold hover:bg-vault-accent-dim disabled:opacity-40 transition-all"
          >
            {changingPw ? 'Updating...' : 'Update Master Password'}
          </button>
        </form>
      </Section>

      {/* Export */}
      <Section icon={<Download size={16} />} title="Export Vault" description="Download an unencrypted backup — store it safely">
        <div className="space-y-3">
          <div className="px-3 py-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <p className="text-xs text-amber-300">
              The export is a plaintext JSON file. Keep it encrypted or stored securely.
            </p>
          </div>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-vault-border bg-vault-hover text-sm font-medium text-vault-text hover:bg-vault-card hover:border-vault-accent/40 transition-all"
          >
            <Download size={14} />
            Export {vaultData?.credentials.length ?? 0} Credentials
          </button>
        </div>
      </Section>

      {/* Danger zone */}
      <Section icon={<Trash2 size={16} className="text-red-400" />} title="Danger Zone" description="Irreversible actions" danger>
        <button
          onClick={handleDestroy}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-500/30 bg-red-500/10 text-sm font-medium text-red-400 hover:bg-red-500/20 transition-all"
        >
          <Trash2 size={14} /> Destroy Vault Permanently
        </button>
      </Section>
    </div>
  );
}

function Section({ icon, title, description, children, danger }: {
  icon: React.ReactNode; title: string; description: string; children: React.ReactNode; danger?: boolean;
}) {
  return (
    <div className={clsx(
      'bg-vault-card border rounded-xl p-5 space-y-4',
      danger ? 'border-red-500/20' : 'border-vault-border'
    )}>
      <div className="flex items-start gap-3">
        <span className={clsx('mt-0.5', danger ? 'text-red-400' : 'text-vault-accent')}>{icon}</span>
        <div>
          <p className={clsx('text-sm font-semibold', danger ? 'text-red-400' : 'text-vault-text')}>{title}</p>
          <p className="text-xs text-vault-text-dim">{description}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function PwField({ label, value, onChange, show, onToggle }: {
  label: string; value: string; onChange: (v: string) => void; show: boolean; onToggle: () => void;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-vault-text-dim mb-1">{label}</label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)}
          className="w-full bg-vault-bg border border-vault-border rounded-lg px-3 py-2 pr-10 text-sm text-vault-text placeholder-vault-muted focus:outline-none focus:border-vault-accent/60 transition-colors font-mono"
        />
        <button type="button" onClick={onToggle}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-vault-muted hover:text-vault-text-dim transition-colors">
          {show ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>
      </div>
    </div>
  );
}
