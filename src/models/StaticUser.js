import mongoose from 'mongoose';
import { nextSequence } from './Counter.js';

// Accounts for the optional login. They are added with `npm run seed:users`;
// the API only ever reads them.
const staticUserSchema = new mongoose.Schema(
  {
    _id: Number, // 1, 2, 3… assigned below
    username: { type: String, required: true, unique: true, trim: true, lowercase: true },
    // Left out of every query unless asked for, so it cannot reach a response by accident.
    password_hash: { type: String, required: true, select: false },
    name: { type: String, required: true, trim: true },
  },
  {
    collection: 'static_users',
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  },
);

// Before validation, because Mongoose refuses to save a document without an _id.
staticUserSchema.pre('validate', async function assignId() {
  if (this.isNew && this._id == null) this._id = await nextSequence('staticUserId');
});

export default mongoose.model('StaticUser', staticUserSchema);
