import mongoose from 'mongoose';

export const GUEST_CATEGORIES = [
  'Chief Guest',
  'VIP / Special Guest',
  'Business Associate',
  'Client / Customer',
  'Government Official',
  'Friend / Family',
  'Other',
];

export const MAX_PERSONS = 100;

// Holds the last issued guest number. $inc is atomic, so two desks submitting
// at the same moment can never receive the same ID.
const counterSchema = new mongoose.Schema({
  _id: String,
  seq: { type: Number, default: 0 },
});
const Counter = mongoose.model('Counter', counterSchema);

async function nextGuestId() {
  const counter = await Counter.findOneAndUpdate(
    { _id: 'guestId' },
    { $inc: { seq: 1 } },
    { returnDocument: 'after', upsert: true },
  );
  return `GUEST-${String(counter.seq).padStart(4, '0')}`;
}

const guestSchema = new mongoose.Schema(
  {
    guestId: { type: String, unique: true, immutable: true },
    fullName: { type: String, required: true, trim: true },
    mobileNumber: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    organization: { type: String, trim: true, default: '' },
    designation: { type: String, trim: true, default: '' },
    guestCategory: { type: String, required: true, enum: GUEST_CATEGORIES },
    numberOfPersons: { type: Number, default: 1, min: 1, max: MAX_PERSONS },
    attendanceStatus: { type: String, default: 'Present' },
    checkInDate: Date,
    checkInTime: Date,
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
