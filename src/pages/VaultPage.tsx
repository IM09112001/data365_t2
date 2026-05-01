import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, Plus, Globe, User, Key, FileText, Tag, Star, Trash2,
  Eye, EyeOff, AlertTriangle, ExternalLink, ChevronRight, Shield,
} from 'lucide-react';
import { useVault } from '../context/VaultContext';
import { CopyButton } from '../components/CopyButton';
import { PasswordStrengthBar } from '../components/PasswordStrengthBar';
import { findReusedPasswords } from '../passwordUtils';
import type { Credential } from '../types';
import clsx from 'clsx';

export function VaultPage() {
  const { vaultData, deleteCredential, updateCredential } = useVault();
  const credentials = vaultData?.credentials ?? [];

  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [showFavOnly, setShowFavOnly] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [revealedPws, setRevealedPws] = useState<Set<string>>(new Set());

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    credentials.forEach((c) => c.tags.forEach((t) => tags.add(t)));
    return Array.from(tags).sort();
  }, [credentials]);

  const reusedPasswords = useMemo(() => findReusedPasswords(credentials), [credentials]);
  const reusedIds = new Set<string>(Array.from(reusedPasswords.values()).flat());

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return credentials.filter((c) => {
      if (showFavOnly && !c.favorite) return false;
      if (selectedTag && !c.tags.includes(selectedTag)) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.username.toLowerCase().includes(q) ||
        c.url.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [credentials, search, selectedTag, showFavOnly]);

  const toggleReveal = (id: string) => {
    setRevealedPws((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleFavorite = (c: Credential) => updateCredential(c.id, { favorite: !c.favorite });

  const handleDelete = async (id: string) => {
    if (confirm('Delete this credential? This cannot be undone.')) {
      await deleteCredential(id);
      if (expanded === id) setExpanded(null);
    }
  };

  if (credentials.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-6 py-24 animate-fade-in">
        <div className="w-20 h-20 rounded-2xl bg-vault-accent/10 border border-vault-accent/20 flex items-center justify-center mb-6">
          <Shield size={40} className="text-vault-accent opacity-60" />
        </div>
        <h2 className="text-xl font-bold text-vault-text mb-2">Your vault is empty</h2>
        <p className="text-vault-text-dim text-sm max-w-xs mb-8">
          Add your first credential to start securing your team's passwords with military-grade encryption.
        </p>
        <Link
          to="/vault/add"
          className="flex items-center gap-2 px-5 py-3 rounded-xl bg-vault-accent text-white font-semibold text-sm hover:bg-vault-accent-dim transition-colors"
        >
          <Plus size={16} /> Add First Credential
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full animate-fade-in">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 border-b border-vault-border bg-vault-surface/50">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-lg font-bold text-vault-text">Vault</h1>
            <p className="text-xs text-vault-text-dim">{filtered.length} of {credentials.length} credentials</p>
          </div>
          <Link
            to="/vault/add"
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-vault-accent text-white text-sm font-medium hover:bg-vault-accent-dim transition-colors"
          >
            <Plus size={14} /> Add
          </Link>
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-vault-muted" />
          <input
            type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search credentials..."
            className="w-full bg-vault-bg border border-vault-border rounded-lg pl-9 pr-3 py-2.5 text-sm text-vault-text placeholder-vault-muted focus:outline-none focus:border-vault-accent/50 transition-colors"
          />
        </div>

        {/* Filters */}
        {(allTags.length > 0 || credentials.some((c) => c.favorite)) && (
          <div className="flex items-center gap-2 mt-3 overflow-x-auto pb-1 scrollbar-hide">
            <button
              onClick={() => { setSelectedTag(null); setShowFavOnly(false); }}
              className={clsx(
                'flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium border transition-all',
                !selectedTag && !showFavOnly
                  ? 'bg-vault-accent/15 border-vault-accent/40 text-vault-accent'
                  : 'bg-vault-hover border-vault-border text-vault-muted hover:text-vault-text-dim'
              )}
            >All</button>

            <button
              onClick={() => { setShowFavOnly(!showFavOnly); setSelectedTag(null); }}
              className={clsx(
                'flex-shrink-0 flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border transition-all',
                showFavOnly
                  ? 'bg-vault-gold/15 border-vault-gold/40 text-vault-gold'
                  : 'bg-vault-hover border-vault-border text-vault-muted hover:text-vault-text-dim'
              )}
            >
              <Star size={10} fill={showFavOnly ? 'currentColor' : 'none'} /> Favorites
            </button>

            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => { setSelectedTag(selectedTag === tag ? null : tag); setShowFavOnly(false); }}
                className={clsx(
                  'flex-shrink-0 flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border transition-all',
                  selectedTag === tag
                    ? 'bg-vault-accent/15 border-vault-accent/40 text-vault-accent'
                    : 'bg-vault-hover border-vault-border text-vault-muted hover:text-vault-text-dim'
                )}
              >
                <Tag size={9} /> {tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Reuse warning banner */}
      {reusedPasswords.size > 0 && (
        <div className="mx-6 mt-4 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/25">
          <AlertTriangle size={15} className="text-amber-400 flex-shrink-0" />
          <p className="text-xs text-amber-300">
            <strong>{reusedPasswords.size} password{reusedPasswords.size > 1 ? 's are' : ' is'} reused</strong> across multiple entries. Update them to improve security.
          </p>
          <Link to="/audit" className="ml-auto text-xs text-amber-400 hover:text-amber-300 whitespace-nowrap flex items-center gap-1">
            View <ChevronRight size={12} />
          </Link>
        </div>
      )}

      {/* Credential list */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-2">
        {filtered.length === 0 && (
          <div className="text-center py-16 text-vault-text-dim text-sm">
            No credentials match your search.
          </div>
        )}

        {filtered.map((cred) => {
          const isExpanded = expanded === cred.id;
          const isReused = reusedIds.has(cred.id);
          const isRevealed = revealedPws.has(cred.id);

          return (
            <div
              key={cred.id}
              className={clsx(
                'bg-vault-card border rounded-xl overflow-hidden transition-all duration-200',
                isExpanded ? 'border-vault-accent/30' : 'border-vault-border hover:border-vault-border/80',
              )}
            >
              {/* Row header */}
              <button
                onClick={() => setExpanded(isExpanded ? null : cred.id)}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-vault-hover/50 transition-colors"
              >
                {/* Service icon */}
                <div className="w-9 h-9 rounded-lg bg-vault-bg border border-vault-border flex items-center justify-center flex-shrink-0">
                  {cred.url ? (
                    <img
                      src={`https://www.google.com/s2/favicons?domain=${cred.url}&sz=32`}
                      alt=""
                      className="w-5 h-5"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  ) : (
                    <Key size={14} className="text-vault-muted" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-vault-text truncate">{cred.name}</p>
                    {cred.favorite && <Star size={11} className="text-vault-gold flex-shrink-0" fill="currentColor" />}
                    {isReused && (
                      <span className="flex-shrink-0 px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-500/15 text-amber-400 border border-amber-500/20">
                        Reused
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-vault-text-dim truncate">{cred.username}</p>
                </div>

                {/* Tags */}
                <div className="hidden sm:flex items-center gap-1 flex-shrink-0">
                  {cred.tags.slice(0, 2).map((tag) => (
                    <span key={tag} className="px-2 py-0.5 rounded-full text-[10px] bg-vault-hover border border-vault-border text-vault-muted">
                      {tag}
                    </span>
                  ))}
                </div>

                <ChevronRight
                  size={14}
                  className={clsx('text-vault-muted transition-transform flex-shrink-0', isExpanded && 'rotate-90')}
                />
              </button>

              {/* Expanded detail */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-1 space-y-3 border-t border-vault-border animate-slide-down">
                  {/* URL */}
                  {cred.url && (
                    <DetailRow icon={<Globe size={13} />} label="URL">
                      <a href={cred.url} target="_blank" rel="noopener noreferrer"
                        className="text-vault-accent hover:underline text-xs flex items-center gap-1 truncate"
                        onClick={(e) => e.stopPropagation()}>
                        {cred.url} <ExternalLink size={10} />
                      </a>
                    </DetailRow>
                  )}

                  {/* Username */}
                  <DetailRow icon={<User size={13} />} label="Username">
                    <span className="text-xs text-vault-text font-mono truncate">{cred.username}</span>
                    <CopyButton value={cred.username} label="Username" iconOnly />
                  </DetailRow>

                  {/* Password */}
                  <DetailRow icon={<Key size={13} />} label="Password">
                    <span className="text-xs font-mono text-vault-text truncate">
                      {isRevealed ? cred.password : '••••••••••••'}
                    </span>
                    <button
                      onClick={() => toggleReveal(cred.id)}
                      className="p-1.5 rounded-md text-vault-muted hover:text-vault-text-dim transition-colors"
                    >
                      {isRevealed ? <EyeOff size={13} /> : <Eye size={13} />}
                    </button>
                    <CopyButton value={cred.password} label="Password" iconOnly />
                  </DetailRow>

                  {/* Strength */}
                  <div className="pl-5">
                    <PasswordStrengthBar password={cred.password} />
                  </div>

                  {/* Notes */}
                  {cred.notes && (
                    <DetailRow icon={<FileText size={13} />} label="Notes">
                      <span className="text-xs text-vault-text-dim line-clamp-2">{cred.notes}</span>
                    </DetailRow>
                  )}

                  {/* Tags */}
                  {cred.tags.length > 0 && (
                    <DetailRow icon={<Tag size={13} />} label="Tags">
                      <div className="flex flex-wrap gap-1">
                        {cred.tags.map((tag) => (
                          <span key={tag} className="px-2 py-0.5 rounded-full text-[10px] bg-vault-hover border border-vault-border text-vault-muted">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </DetailRow>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-1">
                    <Link
                      to={`/vault/edit/${cred.id}`}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-vault-hover border border-vault-border text-xs font-medium text-vault-text-dim hover:text-vault-text hover:border-vault-accent/40 transition-all"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => toggleFavorite(cred)}
                      className={clsx(
                        'flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all',
                        cred.favorite
                          ? 'bg-vault-gold/10 border-vault-gold/30 text-vault-gold'
                          : 'bg-vault-hover border-vault-border text-vault-muted hover:text-vault-gold hover:border-vault-gold/30'
                      )}
                    >
                      <Star size={11} fill={cred.favorite ? 'currentColor' : 'none'} />
                      {cred.favorite ? 'Starred' : 'Star'}
                    </button>
                    <button
                      onClick={() => handleDelete(cred.id)}
                      className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/5 border border-red-500/20 text-xs font-medium text-red-400 hover:bg-red-500/10 transition-all"
                    >
                      <Trash2 size={11} /> Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DetailRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="text-vault-muted flex-shrink-0">{icon}</span>
      <span className="text-xs text-vault-muted w-16 flex-shrink-0">{label}</span>
      <div className="flex items-center gap-1.5 flex-1 min-w-0">{children}</div>
    </div>
  );
}
