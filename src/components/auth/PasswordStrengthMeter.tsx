import { Check, Circle } from 'lucide-react';
import { validateStrongPassword } from '../../../lib/security/passwordPolicy';

interface PasswordStrengthMeterProps {
  password: string;
}

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const result = validateStrongPassword(password);

  const barColor =
    result.score <= 2
      ? 'bg-rose-500'
      : result.score <= 4
        ? 'bg-amber-500'
        : 'bg-emerald-600';

  const label =
    !password
      ? 'Enter a strong password'
      : result.score <= 2
        ? 'Weak'
        : result.score <= 4
          ? 'Almost there'
          : 'Strong password';

  const rules = [
    { key: 'minLength', label: 'At least 10 characters', met: result.checks.minLength },
    { key: 'hasUpper', label: '1 uppercase letter (A-Z)', met: result.checks.hasUpper },
    { key: 'hasLower', label: '1 lowercase letter (a-z)', met: result.checks.hasLower },
    { key: 'hasNumber', label: '1 number (0-9)', met: result.checks.hasNumber },
    { key: 'hasSpecial', label: '1 special character (!@#$...)', met: result.checks.hasSpecial },
  ];

  return (
    <div className="mt-2 rounded-sm border border-[#E5E2DC] bg-white p-3">
      <div className="flex items-center justify-between text-[11px] font-semibold">
        <span className="text-[#3A3F4B]">Password Strength</span>
        <span
          className={
            result.score === 5
              ? 'text-emerald-700'
              : result.score >= 3
                ? 'text-amber-700'
                : 'text-[#3A3F4B]'
          }
        >
          {label}
        </span>
      </div>

      <div className="mt-1.5 grid grid-cols-5 gap-1">
        {[1, 2, 3, 4, 5].map((step) => (
          <div
            key={step}
            className={`h-1.5 rounded-full transition-colors duration-150 ${
              result.score >= step ? barColor : 'bg-[#E5E2DC]'
            }`}
          />
        ))}
      </div>

      <ul className="mt-2.5 grid grid-cols-1 gap-1 sm:grid-cols-2">
        {rules.map((r) => (
          <li
            key={r.key}
            className={`flex items-center gap-1.5 text-[11px] ${
              r.met ? 'font-medium text-emerald-700' : 'text-[#3A3F4B]'
            }`}
          >
            {r.met ? (
              <Check className="h-3 w-3 shrink-0 text-emerald-600" aria-hidden="true" />
            ) : (
              <Circle className="h-3 w-3 shrink-0 text-[#3A3F4B]/40" aria-hidden="true" />
            )}
            <span>{r.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
