import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Eye, EyeOff, AlertCircle, ArrowRight, KeyRound } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import { getRawVault } from '../store';
import clsx from 'clsx';

export function LockScreen() {
  const { isFirstTime, unlock, setupVault } = useVault();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [hint, setHint] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const [mounted, setMounted] = useState(false);

  const storedHint = !isFirstTime ? (getRawVault()?.hint ?? '') : '';

  useEffect(() => { setTimeout(() => setMounted(true), 50); }, []);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 400);
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setLoading(true);
    setError('');
    const ok = await unlock(password);
    if (ok) {
      navigate('/vault');
    } else {
      setError('Incorrect master password. Try again.');
      triggerShake();
      setPassword('');
    }
    setLoading(false);
  };

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError('Master password must be at least 8 characters.');
      triggerShake();
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      triggerShake();
      return;
    }
    setLoading(true);
    await setupVault(password, hint);
    navigate('/vault');
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-vault-bg flex items-center justify-center relative overflow-hidden">
      {/* Background glow orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-vault-accent/5 blur-[120px]" />
        <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] rounded-full bg-indigo-600/5 blur-[100px]" />
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(79,125,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(79,125,255,1) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      <div className={clsx(
        'w-full max-w-sm mx-4 transition-all duration-700',
        mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      )}>
        {/* Shield icon */}
        <div className={clsx('flex flex-col items-center mb-8', shake && 'animate-lock-shake')}>
          <div className="relative mb-4">
            <div className="w-16 h-16 rounded-2xl bg-vault-accent/10 border border-vault-accent/20 flex items-center justify-center animate-pulse-glow">
              <Shield size={32} className="text-vault-accent" />
            </div>
            <div className="absolute -inset-1 rounded-2xl bg-vault-accent/10 blur-md -z-10" />
          </div>
          <h1 className="text-2xl font-bold text-vault-text tracking-tight">VaultGuard</h1>
          <p className="text-sm text-vault-text-dim mt-1">
            {isFirstTime ? 'Create your secure vault' : 'Your vault is locked'}
          </p>
        </div>

        {/* Form card */}
        <div className="bg-vault-card border border-vault-border rounded-2xl p-6 shadow-card">
          {isFirstTime ? (
            <form onSubmit={handleSetup} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-vault-text-dim mb-1.5">Master Password</label>
                <PasswordField
                  value={password} onChange={setPassword}
                  show={showPw} onToggle={() => setShowPw(!showPw)}
                  placeholder="Create a strong master password"
                  autoFocus
                />
                {password && (
                  <div className="mt-2 space-y-1">
                    <div className="h-1 w-full bg-vault-border rounded-full overflow-hidden">
                      <div className={clsx(
                        'h-full rounded-full transition-all duration-500',
                        password.length < 8 ? 'w-1/3 bg-red-500' :
                        password.length < 12 ? 'w-2/3 bg-amber-500' : 'w-full bg-emerald-500'
                      )} />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-vault-text-dim mb-1.5">Confirm Password</label>
                <PasswordField
                  value={confirm} onChange={setConfirm}
                  show={showPw} onToggle={() => setShowPw(!showPw)}
                  placeholder="Repeat master password"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-vault-text-dim mb-1.5">
                  Password Hint <span className="text-vault-muted">(optional)</span>
                </label>
                <input
                  type="text" value={hint} onChange={(e) => setHint(e.target.value)}
                  placeholder="A hint to help you remember"
                  className="w-full bg-vault-bg border border-vault-border rounded-lg px-3 py-2.5 text-sm text-vault-text placeholder-vault-muted focus:outline-none focus:border-vault-accent/60 transition-colors"
                />
              </div>

              {error && <ErrorMessage message={error} />}

              <button
                type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-vault-accent text-white font-semibold text-sm hover:bg-vault-accent-dim disabled:opacity-50 transition-all mt-2"
              >
                {loading ? 'Creating vault...' : <>Create Vault <ArrowRight size={15} /></>}
              </button>

              <p className="text-xs text-vault-muted text-center">
                Your vault is encrypted with AES-256-GCM. We never see your password.
              </p>
            </form>
          ) : (
            <form onSubmit={handleUnlock} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-vault-text-dim mb-1.5">Master Password</label>
                <PasswordField
                  value={password} onChange={setPassword}
                  show={showPw} onToggle={() => setShowPw(!showPw)}
                  placeholder="Enter your master password"
                  autoFocus
                />
              </div>

              {storedHint && (
                <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-vault-hover border border-vault-border">
                  <KeyRound size={13} className="text-vault-gold mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-vault-text-dim"><span className="text-vault-gold">Hint:</span> {storedHint}</p>
                </div>
              )}

              {error && <ErrorMessage message={error} />}

              <button
                type="submit" disabled={loading || !password}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-vault-accent text-white font-semibold text-sm hover:bg-vault-accent-dim disabled:opacity-50 transition-all"
              >
                {loading ? 'Unlocking...' : <>Unlock Vault <Shield size={15} /></>}
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-xs text-vault-muted mt-6">
          All data is stored locally. Nothing leaves your device.
        </p>
      </div>
    </div>
  );
}

function PasswordField({
  value, onChange, show, onToggle, placeholder, autoFocus,
}: {
  value: string;
  onChange: (v: string) => void;
  show: boolean;
  onToggle: () => void;
  placeholder?: string;
  autoFocus?: boolean;
}) {
  return (
    <div className="relative">
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="w-full bg-vault-bg border border-vault-border rounded-lg px-3 py-2.5 pr-10 text-sm text-vault-text placeholder-vault-muted focus:outline-none focus:border-vault-accent/60 transition-colors font-mono"
      />
      <button
        type="button" onClick={onToggle}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-vault-muted hover:text-vault-text-dim transition-colors"
      >
        {show ? <EyeOff size={15} /> : <Eye size={15} />}
      </button>
    </div>
  );
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-red-500/10 border border-red-500/20">
      <AlertCircle size={14} className="text-red-400 flex-shrink-0" />
      <p className="text-xs text-red-400">{message}</p>
    </div>
  );
}
