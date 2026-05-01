import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield, AlertTriangle, RefreshCw, Copy, ChevronRight,
  CheckCircle2, Key, Clock,
} from 'lucide-react';
import { useVault } from '../context/VaultContext';
import { findReusedPasswords, getPasswordStrength, getStrengthColor } from '../passwordUtils';
import { CopyButton } from '../components/CopyButton';
import clsx from 'clsx';

export function AuditPage() {
  const { vaultData } = useVault();
  const credentials = vaultData?.credentials ?? [];
  const rotationDays = vaultData?.settings.rotationWarningDays ?? 90;

  const reusedPasswords = useMemo(() => findReusedPasswords(credentials), [credentials]);
  const reusedIds = new Set<string>(Array.from(reusedPasswords.values()).flat());

  const weakCreds = useMemo(
    () => credentials.filter((c) => getPasswordStrength(c.password) === 'weak'),
    [credentials]
  );

  const staleThreshold = Date.now() - rotationDays * 24 * 60 * 60 * 1000;
  const staleCreds = useMemo(
    () =>
      rotationDays > 0
        ? credentials.filter((c) => c.lastRotatedAt < staleThreshold)
        : [],
    [credentials, rotationDays, staleThreshold]
  );

  const score = useMemo(() => {
    if (credentials.length === 0) return 100;
    let deductions = 0;
    deductions += (reusedIds.size / credentials.length) * 40;
    deductions += (weakCreds.length / credentials.length) * 35;
    deductions += (staleCreds.length / credentials.length) * 25;
    return Math.max(0, Math.round(100 - deductions));
  }, [credentials, reusedIds, weakCreds, staleCreds]);

  const scoreColor =
    score >= 80 ? 'text-emerald-400' : score >= 50 ? 'text-amber-400' : 'text-red-400';
  const scoreRingColor =
    score >= 80 ? 'stroke-emerald-400' : score >= 50 ? 'stroke-amber-400' : 'stroke-red-400';

  const circumference = 2 * Math.PI * 36;
  const dashOffset = circumference - (score / 100) * circumference;

  if (credentials.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-6 py-24 animate-fade-in">
        <div className="w-20 h-20 rounded-2xl bg-vault-accent/10 border border-vault-accent/20 flex items-center justify-center mb-6">
          <Shield size={40} className="text-vault-accent opacity-60" />
        </div>
        <h2 className="text-xl font-bold text-vault-text mb-2">No credentials to audit</h2>
        <p className="text-vault-text-dim text-sm max-w-xs mb-8">
          Add credentials to your vault to get a security health report.
        </p>
        <Link
          to="/vault/add"
          className="flex items-center gap-2 px-5 py-3 rounded-xl bg-vault-accent text-white font-semibold text-sm hover:bg-vault-accent-dim transition-colors"
        >
          Add First Credential
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-6 space-y-6 animate-fade-in">
      <div>
        <h1 className="text-lg font-bold text-vault-text">Security Audit</h1>
        <p className="text-xs text-vault-text-dim">{credentials.length} credentials analysed</p>
      </div>

      {/* Score card */}
      <div className="bg-vault-card border border-vault-border rounded-2xl p-6 flex items-center gap-6">
        <div className="relative w-24 h-24 flex-shrink-0">
          <svg className="w-24 h-24 -rotate-90" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="36" fill="none" stroke="#1e3058" strokeWidth="6" />
            <circle
              cx="40" cy="40" r="36" fill="none"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className={clsx('transition-all duration-700', scoreRingColor)}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={clsx('text-2xl font-bold', scoreColor)}>{score}</span>
            <span className="text-[10px] text-vault-muted">/ 100</span>
          </div>
        </div>
        <div>
          <p className={clsx('text-lg font-bold', scoreColor)}>
            {score >= 80 ? 'Great' : score >= 50 ? 'Needs Work' : 'At Risk'}
          </p>
          <p className="text-sm text-vault-text-dim mt-1">Security Health Score</p>
          <div className="flex gap-4 mt-3">
            <Stat label="Reused" value={reusedIds.size} bad={reusedIds.size > 0} />
            <Stat label="Weak" value={weakCreds.length} bad={weakCreds.length > 0} />
            {rotationDays > 0 && <Stat label="Stale" value={staleCreds.length} bad={staleCreds.length > 0} />}
          </div>
        </div>
      </div>

      {/* Reused passwords */}
      {reusedPasswords.size > 0 && (
        <Section
          icon={<Copy size={15} className="text-amber-400" />}
          title={`Reused Passwords (${reusedIds.size} affected)`}
          color="amber"
        >
          {Array.from(reusedPasswords.entries()).map(([, ids]) => {
            const affected = credentials.filter((c) => ids.includes(c.id));
            return affected.map((cred) => (
              <CredRow key={cred.id} cred={cred} badge="Reused" badgeColor="amber" />
            ));
          })}
        </Section>
      )}

      {/* Weak passwords */}
      {weakCreds.length > 0 && (
        <Section
          icon={<Key size={15} className="text-red-400" />}
          title={`Weak Passwords (${weakCreds.length})`}
          color="red"
        >
          {weakCreds.map((cred) => (
            <CredRow key={cred.id} cred={cred} badge="Weak" badgeColor="red" />
          ))}
        </Section>
      )}

      {/* Stale passwords */}
      {rotationDays > 0 && staleCreds.length > 0 && (
        <Section
          icon={<Clock size={15} className="text-blue-400" />}
          title={`Stale Passwords — not rotated in ${rotationDays}+ days (${staleCreds.length})`}
          color="blue"
        >
          {staleCreds.map((cred) => {
            const daysAgo = Math.floor((Date.now() - cred.lastRotatedAt) / (1000 * 60 * 60 * 24));
            return <CredRow key={cred.id} cred={cred} badge={`${daysAgo}d ago`} badgeColor="blue" />;
          })}
        </Section>
      )}

      {/* All clear */}
      {reusedPasswords.size === 0 && weakCreds.length === 0 && staleCreds.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4">
            <CheckCircle2 size={32} className="text-emerald-400" />
          </div>
          <p className="text-base font-semibold text-vault-text mb-1">All clear!</p>
          <p className="text-sm text-vault-text-dim">No security issues detected in your vault.</p>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, bad }: { label: string; value: number; bad: boolean }) {
  return (
    <div className="text-center">
      <p className={clsx('text-lg font-bold', bad && value > 0 ? 'text-red-400' : 'text-vault-text')}>{value}</p>
      <p className="text-[10px] text-vault-muted">{label}</p>
    </div>
  );
}

function Section({
  icon, title, color, children,
}: {
  icon: React.ReactNode;
  title: string;
  color: 'amber' | 'red' | 'blue';
  children: React.ReactNode;
}) {
  const border = { amber: 'border-amber-500/20', red: 'border-red-500/20', blue: 'border-blue-500/20' }[color];
  const heading = { amber: 'text-amber-400', red: 'text-red-400', blue: 'text-blue-400' }[color];
  return (
    <div className={clsx('bg-vault-card border rounded-xl overflow-hidden', border)}>
      <div className="flex items-center gap-2.5 px-5 py-3.5 border-b border-vault-border">
        {icon}
        <p className={clsx('text-sm font-semibold', heading)}>{title}</p>
      </div>
      <div className="divide-y divide-vault-border">{children}</div>
    </div>
  );
}

function CredRow({
  cred, badge, badgeColor,
}: {
  cred: { id: string; name: string; username: string };
  badge: string;
  badgeColor: 'amber' | 'red' | 'blue';
}) {
  const badgeCls = {
    amber: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
    red: 'bg-red-500/15 text-red-400 border-red-500/20',
    blue: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
  }[badgeColor];

  return (
    <div className="flex items-center gap-3 px-5 py-3">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-vault-text truncate">{cred.name}</p>
        <p className="text-xs text-vault-text-dim truncate">{cred.username}</p>
      </div>
      <span className={clsx('px-2 py-0.5 rounded text-[10px] font-medium border flex-shrink-0', badgeCls)}>
        {badge}
      </span>
      <Link
        to={`/vault/edit/${cred.id}`}
        className="flex items-center gap-1 text-xs text-vault-accent hover:underline flex-shrink-0"
      >
        Fix <ChevronRight size={11} />
      </Link>
    </div>
  );
}
