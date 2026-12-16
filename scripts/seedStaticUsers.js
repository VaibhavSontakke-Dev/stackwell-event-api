// Creates the static_users collection, its unique username index and the three
// accounts below, or changes their passwords if they exist. Run from event-api with:
//
//   npm run seed:users -- <password 1> <password 2> <password 3>
//
// Only hashes are stored. The passwords are not in this file because it is on GitHub.
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../src/config/database.js';
import { endUserSessions } from '../src/models/Session.js';
import StaticUser, { USERNAME_SUFFIX } from '../src/models/StaticUser.js';
import { hashPassword } from '../src/utils/password.js';

const USERS = [
  { username: `user1${USERNAME_SUFFIX}`, name: 'User 1' },
  { username: `user2${USERNAME_SUFFIX}`, name: 'User 2' },
  { username: `user3${USERNAME_SUFFIX}`, name: 'User 3' },
];

const passwords = process.argv.slice(2);

if (passwords.length !== USERS.length || passwords.some((password) => !password)) {
  console.error('Usage: npm run seed:users -- <password 1> <password 2> <password 3>');
  process.exit(1);
}

try {
  await connectDatabase();
  await StaticUser.init(); // the unique username index must exist before adding users

  for (const [index, { username, name }] of USERS.entries()) {
    const user = (await StaticUser.findOne({ username })) ?? new StaticUser({ username });
    const outcome = user.isNew ? 'created' : 'updated';
    user.set({ name, password_hash: await hashPassword(passwords[index]) });
    await user.save();
    await endUserSessions(user._id); // anyone using the old password must log in again
    console.log(`${username}: ${outcome}`);
  }
} catch (err) {
  console.error(`Could not save the users: ${err.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
