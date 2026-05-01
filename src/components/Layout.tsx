import { NavLink, useNavigate } from 'react-router-dom';
import { Shield, Grid3X3, Plus, Settings, Lock, BarChart2, Star } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import clsx from 'clsx';

interface Props { children: React.ReactNode }

export function Layout({ children }: Props) {
  const { lock, vaultData } = useVault();
  const navigate = useNavigate();

  const handleLock = () => {
    lock();
    navigate('/');
  };

  const navItems = [
    { to: '/vault', icon: Grid3X3, label: 'Vault' },
    { to: '/vault/add', icon: Plus, label: 'Add' },
    { to: '/audit', icon: BarChart2, label: 'Audit' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ];

  const favoriteCount = vaultData?.credentials.filter((c) => c.favorite).length ?? 0;
  const totalCount = vaultData?.credentials.length ?? 0;

  return (
    <div className="flex h-screen bg-vault-bg text-vault-text font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 flex flex-col border-r border-vault-border bg-vault-surface">
        {/* Logo */}
        <div className="px-5 py-5 border-b border-vault-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-vault-accent/20 border border-vault-accent/30 flex items-center justify-center">
              <Shield size={16} className="text-vault-accent" />
            </div>
            <div>
              <p className="text-sm font-bold text-vault-text tracking-tight">VaultGuard</p>
              <p className="text-xs text-vault-muted">{totalCount} credentials</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/vault'}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                  isActive
                    ? 'bg-vault-accent/15 text-vault-accent border border-vault-accent/20'
                    : 'text-vault-text-dim hover:bg-vault-hover hover:text-vault-text'
                )
              }
            >
              <Icon size={16} />
              {label}
              {label === 'Vault' && favoriteCount > 0 && (
                <span className="ml-auto flex items-center gap-1 text-xs text-vault-gold">
                  <Star size={10} fill="currentColor" />
                  {favoriteCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Lock button */}
        <div className="px-3 py-4 border-t border-vault-border">
          <button
            onClick={handleLock}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-vault-muted hover:bg-red-500/10 hover:text-red-400 transition-all"
          >
            <Lock size={16} />
            Lock Vault
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
