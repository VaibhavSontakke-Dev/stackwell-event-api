import Guest from '../models/Guest.js';


// Pick fields explicitly: guestId, createdBy, status and timestamps are server-controlled.
const editableFields = ({
  fullName,
  mobileNumber,
  organization,
  guestCategory,
  numberOfPersons,
}) => ({
  fullName,
  mobileNumber,
  organization,
  guestCategory,
  numberOfPersons,
});

// Also matches guests saved before the deletedAt field existed.
const NOT_DELETED = { deletedAt: null };

const sendNotFound = (res) =>
  res.status(404).json({ success: false, message: 'This guest is no longer in the list.' });

export async function registerGuest(req, res) {
  const guest = await Guest.create({
    ...editableFields(req.body),
    createdBy: req.user.username,
  });

  const { _id, __v, deletedAt, ...data } = guest.toObject();

  res.status(201).json({
    success: true,
    message: 'Guest registered successfully',
    data,
  });
}

export async function listGuests(req, res) {
  const guests = await Guest.find(NOT_DELETED)
    .sort({ checkInTime: -1 })
    .select('-_id -__v -deletedAt')
    .lean();
  res.json({ success: true, data: guests });
}

export async function updateGuest(req, res) {
  const guest = await Guest.findOneAndUpdate(
    { guestId: req.params.guestId, ...NOT_DELETED },
    { $set: editableFields(req.body) },
    { returnDocument: 'after', runValidators: true, projection: '-_id -__v -deletedAt' },
  ).lean();

  if (!guest) return sendNotFound(res);
  res.json({ success: true, message: 'Guest updated successfully', data: guest });
}

export async function deleteGuest(req, res) {
  const { matchedCount } = await Guest.updateOne(
    { guestId: req.params.guestId, ...NOT_DELETED },
    { $set: { deletedAt: new Date() } },
  );

  if (!matchedCount) return sendNotFound(res);
  res.json({ success: true, message: 'Guest deleted successfully' });
}

export async function getGuestCount(req, res) {
  const [totals] = await Guest.aggregate([
    { $match: NOT_DELETED },
    {
      $group: {
        _id: null,
        totalGuests: { $sum: 1 },
        totalPersons: { $sum: '$numberOfPersons' },
      },
    },
  ]);

  res.json({
    success: true,
    data: {
      totalGuests: totals?.totalGuests ?? 0,
      totalPersons: totals?.totalPersons ?? 0,
    },
  });
}
