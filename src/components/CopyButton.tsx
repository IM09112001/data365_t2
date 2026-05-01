import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import clsx from 'clsx';

interface Props {
  value: string;
  label?: string;
  className?: string;
  iconOnly?: boolean;
}

export function CopyButton({ value, label, className, iconOnly = false }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (iconOnly) {
    return (
      <button
        onClick={handleCopy}
        title={copied ? 'Copied!' : `Copy ${label ?? ''}`}
        className={clsx(
          'p-1.5 rounded-md transition-all',
          copied
            ? 'text-emerald-400 bg-emerald-400/10'
            : 'text-vault-muted hover:text-vault-text hover:bg-vault-hover',
          className
        )}
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
      </button>
    );
  }

  return (
    <button
      onClick={handleCopy}
      className={clsx(
        'flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all',
        copied
          ? 'text-emerald-400 bg-emerald-400/10 border border-emerald-400/20'
          : 'text-vault-text-dim hover:text-vault-text bg-vault-hover border border-vault-border hover:border-vault-accent/40',
        className
      )}
    >
      {copied ? <Check size={12} /> : <Copy size={12} />}
      {copied ? 'Copied!' : (label ?? 'Copy')}
    </button>
  );
}
