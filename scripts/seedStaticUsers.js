// Creates the static_users collection, its unique username index and the three
// accounts below. Run from event-api with: npm run seed:users
//
// Passwords are generated here and shown once; only their hashes are stored. Accounts
// that already exist are left alone, so running this again is safe. To replace a lost
// password, delete that user's record and run this again.
import 'dotenv/config';
import { randomInt } from 'node:crypto';
import mongoose from 'mongoose';
import { connectDatabase } from '../src/config/database.js';
import StaticUser from '../src/models/StaticUser.js';
import { hashPassword } from '../src/utils/password.js';

const USERS = [
  { username: 'frontdesk1', name: 'Front Desk 1' },
  { username: 'frontdesk2', name: 'Front Desk 2' },
  { username: 'frontdesk3', name: 'Front Desk 3' },
];

// No characters that are easily confused when read aloud or copied by hand (0/O, 1/l/I).
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';

const generatePassword = () =>
  Array.from({ length: 14 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');

try {
  await connectDatabase();
  await StaticUser.init(); // the unique username index must exist before adding users

  for (const { username, name } of USERS) {
    if (await StaticUser.exists({ username })) {
      console.log(`${username}: already exists, not changed`);
      continue;
    }
    const password = generatePassword();
    await StaticUser.create({ username, name, password_hash: await hashPassword(password) });
    console.log(`${username}: created, password ${password}`);
  }
} catch (err) {
  console.error(`Could not add the users: ${err.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
