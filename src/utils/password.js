import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;

/** Returns "scrypt$<salt>$<key>", with a new random salt every time. */
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, KEY_LENGTH);
  return ['scrypt', salt.toString('base64'), key.toString('base64')].join('$');
}

export async function verifyPassword(password, storedHash) {
  const [, salt, key] = storedHash.split('$');
  const actual = await scryptAsync(password, Buffer.from(salt, 'base64'), KEY_LENGTH);
  return timingSafeEqual(actual, Buffer.from(key, 'base64'));
}
