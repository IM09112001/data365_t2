import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Wand2, X, Plus, Globe, User, Key, FileText, Tag } from 'lucide-react';
import { useVault } from '../context/VaultContext';
import { PasswordStrengthBar } from '../components/PasswordStrengthBar';
import { PasswordGenerator } from '../components/PasswordGenerator';
import type { Credential } from '../types';
import clsx from 'clsx';

const SUGGESTED_TAGS = ['Engineering', 'Marketing', 'Finance', 'DevOps', 'Sales', 'HR', 'Design', 'Admin', 'Client', 'Internal'];

export function AddEditPage() {
  const { id } = useParams<{ id?: string }>();
  const { vaultData, addCredential, updateCredential } = useVault();
  const navigate = useNavigate();
  const isEdit = !!id;

  const existing = isEdit ? vaultData?.credentials.find((c) => c.id === id) : undefined;

  const [form, setForm] = useState({
    name: '',
    url: '',
    username: '',
    password: '',
    notes: '',
    tags: [] as string[],
    favorite: false,
  });
  const [showPw, setShowPw] = useState(false);
  const [showGenerator, setShowGenerator] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (existing) {
      setForm({
        name: existing.name,
        url: existing.url,
        username: existing.username,
        password: existing.password,
        notes: existing.notes,
        tags: existing.tags,
        favorite: existing.favorite,
      });
    }
  }, [existing]);

  const update = (key: keyof typeof form, value: string | boolean | string[]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const addTag = (tag: string) => {
    const t = tag.trim();
    if (!t || form.tags.includes(t)) return;
    update('tags', [...form.tags, t]);
    setTagInput('');
  };

  const removeTag = (tag: string) => update('tags', form.tags.filter((t) => t !== tag));

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'Service name is required';
    if (!form.username.trim()) errs.username = 'Username is required';
    if (!form.password) errs.password = 'Password is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    const payload: Omit<Credential, 'id' | 'createdAt' | 'updatedAt' | 'lastRotatedAt'> = { ...form };
    if (isEdit && id) {
      await updateCredential(id, payload);
    } else {
      await addCredential(payload);
    }
    navigate('/vault');
    setSaving(false);
  };

  return (
    <div className="max-w-xl mx-auto px-6 py-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg text-vault-muted hover:text-vault-text hover:bg-vault-hover transition-all"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-lg font-bold text-vault-text">{isEdit ? 'Edit Credential' : 'Add Credential'}</h1>
          <p className="text-xs text-vault-text-dim">{isEdit ? 'Update your saved credential' : 'Save a new credential to your vault'}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Service name */}
        <Field label="Service / Platform" icon={<Globe size={14} />} error={errors.name} required>
          <input
            type="text" value={form.name} onChange={(e) => update('name', e.target.value)}
            placeholder="e.g. AWS Console, Slack, GitHub"
            className={inputClass(!!errors.name)}
            autoFocus
          />
        </Field>

        {/* URL */}
        <Field label="URL" icon={<Globe size={14} />}>
          <input
            type="url" value={form.url} onChange={(e) => update('url', e.target.value)}
            placeholder="https://..."
            className={inputClass(false)}
          />
        </Field>

        {/* Username */}
        <Field label="Username / Email" icon={<User size={14} />} error={errors.username} required>
          <input
            type="text" value={form.username} onChange={(e) => update('username', e.target.value)}
            placeholder="email@company.com or username"
            className={inputClass(!!errors.username)}
          />
        </Field>

        {/* Password */}
        <Field label="Password" icon={<Key size={14} />} error={errors.password} required>
          <div className="space-y-2">
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => update('password', e.target.value)}
                placeholder="Enter or generate a password"
                className={clsx(inputClass(!!errors.password), 'pr-20 font-mono')}
              />
              <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="p-1.5 rounded text-vault-muted hover:text-vault-text-dim transition-colors">
                  {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
                <button type="button" onClick={() => setShowGenerator(!showGenerator)}
                  className={clsx(
                    'p-1.5 rounded transition-colors',
                    showGenerator ? 'text-vault-accent bg-vault-accent/10' : 'text-vault-muted hover:text-vault-accent'
                  )}>
                  <Wand2 size={14} />
                </button>
              </div>
            </div>

            {form.password && <PasswordStrengthBar password={form.password} />}

            {showGenerator && (
              <div className="animate-slide-down">
                <PasswordGenerator onUse={(pw) => { update('password', pw); setShowGenerator(false); }} />
              </div>
            )}
          </div>
        </Field>

        {/* Notes */}
        <Field label="Notes" icon={<FileText size={14} />}>
          <textarea
            value={form.notes} onChange={(e) => update('notes', e.target.value)}
            placeholder="Optional notes (2FA codes, security questions, etc.)"
            rows={3}
            className={clsx(inputClass(false), 'resize-none')}
          />
        </Field>

        {/* Tags */}
        <Field label="Tags / Department" icon={<Tag size={14} />}>
          <div className="space-y-2">
            {/* Existing tags */}
            {form.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {form.tags.map((tag) => (
                  <span key={tag} className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-vault-accent/15 border border-vault-accent/30 text-vault-accent">
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)} className="hover:text-red-400 transition-colors">
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Tag input */}
            <div className="flex gap-2">
              <input
                type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(tagInput); } }}
                placeholder="Add a tag and press Enter"
                className={clsx(inputClass(false), 'flex-1')}
              />
              <button
                type="button" onClick={() => addTag(tagInput)}
                className="px-3 py-2 rounded-lg bg-vault-hover border border-vault-border text-vault-muted hover:text-vault-text transition-all"
              >
                <Plus size={14} />
              </button>
            </div>

            {/* Suggested tags */}
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_TAGS.filter((t) => !form.tags.includes(t)).slice(0, 6).map((tag) => (
                <button
                  key={tag} type="button" onClick={() => addTag(tag)}
                  className="px-2.5 py-1 rounded-full text-[11px] bg-vault-hover border border-vault-border text-vault-muted hover:text-vault-text-dim hover:border-vault-border/80 transition-all"
                >
                  + {tag}
                </button>
              ))}
            </div>
          </div>
        </Field>

        {/* Favorite toggle */}
        <label className="flex items-center gap-3 cursor-pointer">
          <div
            onClick={() => update('favorite', !form.favorite)}
            className={clsx(
              'w-9 h-5 rounded-full transition-colors relative',
              form.favorite ? 'bg-vault-gold' : 'bg-vault-border'
            )}
          >
            <div className={clsx(
              'absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform',
              form.favorite ? 'translate-x-4' : 'translate-x-0.5'
            )} />
          </div>
          <span className="text-sm text-vault-text-dim">Mark as favorite</span>
        </label>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="button" onClick={() => navigate(-1)}
            className="flex-1 py-2.5 rounded-xl border border-vault-border text-sm font-medium text-vault-muted hover:text-vault-text hover:bg-vault-hover transition-all"
          >
            Cancel
          </button>
          <button
            type="submit" disabled={saving}
            className="flex-1 py-2.5 rounded-xl bg-vault-accent text-white text-sm font-semibold hover:bg-vault-accent-dim disabled:opacity-50 transition-all"
          >
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Credential'}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({
  label, icon, error, required, children,
}: {
  label: string; icon?: React.ReactNode; error?: string; required?: boolean; children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-1.5 text-xs font-medium text-vault-text-dim">
        {icon && <span className="text-vault-muted">{icon}</span>}
        {label}
        {required && <span className="text-red-400">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}

function inputClass(hasError: boolean) {
  return clsx(
    'w-full bg-vault-bg border rounded-lg px-3 py-2.5 text-sm text-vault-text placeholder-vault-muted focus:outline-none transition-colors',
    hasError ? 'border-red-500/50 focus:border-red-500/70' : 'border-vault-border focus:border-vault-accent/60'
  );
}
