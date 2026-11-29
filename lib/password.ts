import bcrypt from 'bcryptjs';

// bcrypt work factor. Every hash carries its own random salt, so two farmers
// with the same password get different hashes. 10 is the floor this app
// accepts — raising it slows guessing but also slows every login.
export const PASSWORD_SALT_ROUNDS = 10;
export const MIN_PASSWORD_LENGTH = 8;

export function passwordProblem(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`;
  }
  return null;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, PASSWORD_SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
