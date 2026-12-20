export interface PasswordValidationResult {
  valid: boolean;
  score: number; // 0 to 5
  checks: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
  error: string | null;
}

export const MIN_PASSWORD_LENGTH = 10;

/**
 * Shared client + server password policy validator.
 * Requires >= 10 chars, 1 uppercase, 1 lowercase, 1 digit, and 1 special character.
 */
export function validateStrongPassword(password: string): PasswordValidationResult {
  const value = typeof password === 'string' ? password : '';
  const checks = {
    minLength: value.length >= MIN_PASSWORD_LENGTH,
    hasUpper: /[A-Z]/.test(value),
    hasLower: /[a-z]/.test(value),
    hasNumber: /[0-9]/.test(value),
    hasSpecial: /[^A-Za-z0-9\s]/.test(value),
  };

  const score = Object.values(checks).filter(Boolean).length;
  const valid = score === 5 && value.length <= 128;

  let error: string | null = null;
  if (!checks.minLength) {
    error = `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`;
  } else if (!checks.hasUpper) {
    error = 'Password must include at least one uppercase letter.';
  } else if (!checks.hasLower) {
    error = 'Password must include at least one lowercase letter.';
  } else if (!checks.hasNumber) {
    error = 'Password must include at least one number.';
  } else if (!checks.hasSpecial) {
    error = 'Password must include at least one special character (e.g., !@#$%^&*).';
  } else if (value.length > 128) {
    error = 'Password must not exceed 128 characters.';
  }

  return { valid, score, checks, error };
}
