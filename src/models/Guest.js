import mongoose from 'mongoose';
import { nextSequence } from './Counter.js';

export const GUEST_CATEGORIES = [
  'Chief Guest',
  'VIP / Special Guest',
  'Business Associate',
  'Client / Customer',
  'Government Official',
  'Friend / Family',
  'Other',
  'Senwell Solution emp',
  'Stacwell emp',
  'Senwell export emp',
];

export const MAX_PERSONS = 100;

async function nextGuestId() {
  return `GUEST-${String(await nextSequence('guestId')).padStart(4, '0')}`;
}

const guestSchema = new mongoose.Schema(
  {
    guestId: { type: String, unique: true, immutable: true },
    fullName: { type: String, required: true, trim: true },
    mobileNumber: { type: String, trim: true, default: '' },
    organization: { type: String, trim: true, default: '' },
    guestCategory: { type: String, enum: [...GUEST_CATEGORIES, ''], default: '' },
    numberOfPersons: { type: Number, default: 1, min: 1, max: MAX_PERSONS },
    attendanceStatus: { type: String, default: 'Present' },
    // Username of the staff member who registered the guest. Empty for guests
    // registered before this was recorded.
    createdBy: { type: String, immutable: true, default: '' },
    checkInDate: Date,
    checkInTime: Date,
    // No longer collected. Guests registered earlier keep their values.
    city: { type: String, trim: true },
    designation: { type: String, trim: true },
    // Set when staff delete a guest. The record stays in the database but is left
    // out of the list, the totals and editing.
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

// Runs after validation, so rejected submissions do not use up guest numbers.
guestSchema.pre('save', async function assignServerFields() {
  if (!this.isNew) return;
  const now = new Date();
  this.checkInDate = now;
  this.checkInTime = now;
  this.guestId = await nextGuestId();
});

export default mongoose.model('Guest', guestSchema);
