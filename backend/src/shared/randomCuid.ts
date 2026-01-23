/**
 * Random CUID Generator
 *
 * Generates collision-resistant unique identifiers similar to CUID.
 * Used for entity IDs in the domain layer.
 *
 * CUID format: [prefix][timestamp][random][counter]
 * Example: clk9x1234567890abcdefghijklmnop
 *
 * This implementation provides:
 * - Collision resistance (timestamp + random)
 * - Sortability by creation time (timestamp prefix)
 * - URL-safe characters (lowercase alphanumeric)
 * - Fixed length (25 characters)
 *
 * Note: For production, consider using the official 'cuid' library:
 * npm install cuid
 */

/**
 * Generate a random CUID-like identifier
 *
 * @returns Unique identifier string (25 characters)
 *
 * @example
 * ```ts
 * const id = randomCuid();
 * console.log(id); // e.g., "clk9x1234567890abcdefghijklmnop"
 * ```
 */
export function randomCuid(): string {
  // Timestamp component (8 characters base36)
  const timestamp = Date.now().toString(36);

  // Random component (12 characters)
  const random = generateRandomString(12);

  // Counter/fingerprint component (4 characters)
  const counter = generateRandomString(4);

  // CUID prefix (optional, using 'c' for custom)
  const prefix = 'c';

  return `${prefix}${timestamp}${random}${counter}`;
}

/**
 * Generate a random alphanumeric string
 *
 * @param length - Length of string to generate
 * @returns Random string of specified length
 */
function generateRandomString(length: number): string {
  const characters = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';

  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    result += characters[randomIndex];
  }

  return result;
}

/**
 * Check if a string is a valid CUID format
 *
 * @param id - String to validate
 * @returns true if string matches CUID format
 *
 * @example
 * ```ts
 * randomCuid.isValid('clk9x1234567890abcdefghijklmnop'); // true
 * randomCuid.isValid('invalid-id'); // false
 * ```
 */
export function isValidCuid(id: string): boolean {
  // CUID format: starts with 'c', followed by alphanumeric, length ~25
  const cuidPattern = /^c[a-z0-9]{24,}$/;
  return cuidPattern.test(id);
}
