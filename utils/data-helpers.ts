/**
 * Utility helpers for generating dynamic test data.
 * Use these for values that must be unique per test run
 * (usernames, emails, etc.) to avoid collisions.
 */

export function generateUniqueUsername(prefix = 'AutoUser'): string {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `${prefix}_${timestamp}_${random}`;
}

export function generateRandomEmail(prefix = 'testuser'): string {
  const timestamp = Date.now();
  return `${prefix}_${timestamp}@test.com`;
}
