// Room utility functions
import { v4 as uuidv4 } from 'uuid';

/**
 * Generate a random 6-character room code
 * Format: ABCDEF (uppercase letters only)
 */
export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // Exclude I, O to avoid confusion
  let code = '';

  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return code;
}

/**
 * Validate room code format
 * Must be exactly 6 uppercase letters
 */
export function validateRoomCode(code: string): boolean {
  return /^[A-Z]{6}$/.test(code);
}

/**
 * Generate a unique player ID
 */
export function generatePlayerId(): string {
  return uuidv4();
}

/**
 * Validate username
 * Must be 2-20 characters, alphanumeric + spaces
 */
export function validateUsername(username: string): boolean {
  const trimmed = username.trim();
  return trimmed.length >= 2 && trimmed.length <= 20 && /^[a-zA-Z0-9\s]+$/.test(trimmed);
}

/**
 * Format room code for display (add spacing)
 * Example: ABCDEF -> ABC DEF
 */
export function formatRoomCode(code: string): string {
  if (code.length !== 6) return code;
  return `${code.slice(0, 3)} ${code.slice(3)}`;
}
