import { getPasswordStrength, getStrengthBarColor, getStrengthColor, getStrengthWidth } from '../passwordUtils';
import clsx from 'clsx';

interface Props {
  password: string;
  className?: string;
}

export function PasswordStrengthBar({ password, className }: Props) {
  const strength = getPasswordStrength(password);
  const color = getStrengthColor(strength);
  const barColor = getStrengthBarColor(strength);
  const width = getStrengthWidth(strength);

  if (!password) return null;

  return (
    <div className={clsx('space-y-1', className)}>
      <div className="h-1 w-full bg-vault-border rounded-full overflow-hidden">
        <div className={clsx('h-full rounded-full transition-all duration-500', barColor, width)} />
      </div>
      <p className={clsx('text-xs font-medium capitalize', color)}>{strength}</p>
    </div>
  );
}
