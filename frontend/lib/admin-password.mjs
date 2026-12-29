import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);
const options = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 ** 2 };
const keyBytes = 64;

/** @param {string} password */
export async function hashAdminPassword(password) {
  const salt = randomBytes(16);
  const key = await derive(password, salt, keyBytes, options);
  return `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
}

/** @param {string} password @param {string | undefined} storedHash */
export async function verifyAdminPassword(password, storedHash) {
  const stored = /^scrypt\$([a-f0-9]{32})\$([a-f0-9]{128})$/.exec(storedHash ?? "");
  const salt = stored ? Buffer.from(stored[1], "hex") : Buffer.alloc(16);
  const key = await derive(password, salt, keyBytes, options);
  return stored !== null && timingSafeEqual(key, Buffer.from(stored[2], "hex"));
}
