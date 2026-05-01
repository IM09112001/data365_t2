import { useState } from 'react';
import { RefreshCw, Wand2 } from 'lucide-react';
import { generatePassword, getPasswordStrength, getStrengthBarColor, getStrengthWidth } from '../passwordUtils';
import { CopyButton } from './CopyButton';
import clsx from 'clsx';

interface Props {
  onUse?: (password: string) => void;
}

export function PasswordGenerator({ onUse }: Props) {
  const [opts, setOpts] = useState({ length: 16, uppercase: true, numbers: true, symbols: true });
  const [generated, setGenerated] = useState(() => generatePassword({ length: 16, uppercase: true, numbers: true, symbols: true }));

  const regenerate = () => setGenerated(generatePassword(opts));

  const toggle = (key: keyof typeof opts) => {
    setOpts((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      setGenerated(generatePassword(next));
      return next;
    });
  };

  const setLength = (length: number) => {
    setOpts((prev) => {
      const next = { ...prev, length };
      setGenerated(generatePassword(next));
      return next;
    });
  };

  const strength = getPasswordStrength(generated);
  const barColor = getStrengthBarColor(strength);
  const width = getStrengthWidth(strength);

  return (
    <div className="bg-vault-surface border border-vault-border rounded-xl p-4 space-y-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-vault-text">
        <Wand2 size={15} className="text-vault-accent" />
        Password Generator
      </div>

      {/* Generated password display */}
      <div className="flex items-center gap-2">
        <div className="flex-1 bg-vault-bg border border-vault-border rounded-lg px-3 py-2.5 font-mono text-sm text-vault-text truncate select-all">
          {generated}
        </div>
        <button
          onClick={regenerate}
          className="p-2 rounded-lg bg-vault-hover border border-vault-border text-vault-muted hover:text-vault-accent hover:border-vault-accent/40 transition-all"
          title="Regenerate"
        >
          <RefreshCw size={14} />
        </button>
        <CopyButton value={generated} label="Copy" />
      </div>

      {/* Strength bar */}
      <div className="space-y-1">
        <div className="h-1 bg-vault-border rounded-full overflow-hidden">
          <div className={clsx('h-full rounded-full transition-all duration-500', barColor, width)} />
        </div>
      </div>

      {/* Length slider */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs text-vault-text-dim">
          <span>Length</span>
          <span className="font-mono text-vault-accent font-semibold">{opts.length}</span>
        </div>
        <input
          type="range" min={8} max={64} value={opts.length}
          onChange={(e) => setLength(Number(e.target.value))}
          className="w-full h-1.5 bg-vault-border rounded-full appearance-none cursor-pointer accent-vault-accent"
        />
      </div>

      {/* Toggles */}
      <div className="flex flex-wrap gap-2">
        {(['uppercase', 'numbers', 'symbols'] as const).map((key) => (
          <button
            key={key}
            onClick={() => toggle(key)}
            className={clsx(
              'px-3 py-1 rounded-full text-xs font-medium border transition-all',
              opts[key]
                ? 'bg-vault-accent/15 border-vault-accent/40 text-vault-accent'
                : 'bg-vault-hover border-vault-border text-vault-muted hover:text-vault-text-dim'
            )}
          >
            {key.charAt(0).toUpperCase() + key.slice(1)}
          </button>
        ))}
      </div>

      {onUse && (
        <button
          onClick={() => onUse(generated)}
          className="w-full py-2 rounded-lg bg-vault-accent text-white text-sm font-semibold hover:bg-vault-accent-dim transition-colors"
        >
          Use This Password
        </button>
      )}
    </div>
  );
}
