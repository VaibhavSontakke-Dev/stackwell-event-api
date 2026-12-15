import { Router } from 'express';
import { body } from 'express-validator';
import {
  deleteGuest,
  getGuestCount,
  listGuests,
  registerGuest,
  updateGuest,
} from '../controllers/guestController.js';
import { handleValidation } from '../middleware/errorMiddleware.js';
import { GUEST_CATEGORIES, MAX_PERSONS } from '../models/Guest.js';

const requiredText = (field, label, max = 100) =>
  body(field)
    .isString().withMessage(`${label} is required`).bail()
    .trim()
    .notEmpty().withMessage(`${label} is required`).bail()
    .isLength({ max }).withMessage(`${label} must be ${max} characters or fewer`);

const optionalText = (field, label, max = 150) =>
  body(field)
    .optional({ values: 'null' })
    .isString().withMessage(`${label} must be text`).bail()
    .trim()
    .isLength({ max }).withMessage(`${label} must be ${max} characters or fewer`);

const guestRules = [
  requiredText('fullName', 'Full name'),
  body('mobileNumber')
    .isString().withMessage('Mobile number is required').bail()
    .customSanitizer((value) => value.replace(/[\s()-]/g, ''))
    .notEmpty().withMessage('Mobile number is required').bail()
    .matches(/^\+?\d{10,15}$/).withMessage('Enter a valid mobile number (10 to 15 digits)'),
  requiredText('city', 'City / village'),
  optionalText('organization', 'Organization'),
  optionalText('designation', 'Designation'),
  body('guestCategory')
    .isString().withMessage('Guest category is required').bail()
    .isIn(GUEST_CATEGORIES).withMessage('Select a valid guest category'),
  body('numberOfPersons')
    .default(1)
    .isInt({ min: 1, max: MAX_PERSONS })
    .withMessage(`Number of persons must be between 1 and ${MAX_PERSONS}`)
    .toInt(),
];

const router = Router();

router.post('/', guestRules, handleValidation, registerGuest);
router.get('/', listGuests);
router.get('/count', getGuestCount);
router.put('/:guestId', guestRules, handleValidation, updateGuest);
router.delete('/:guestId', deleteGuest);

export default router;
