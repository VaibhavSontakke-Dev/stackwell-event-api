import { Router } from 'express';
import { body } from 'express-validator';
import { login, logout } from '../controllers/authController.js';
import { handleValidation } from '../middleware/errorMiddleware.js';
import { USERNAME_SUFFIX } from '../models/StaticUser.js';

const loginRules = [
  body('username')
    .isString().withMessage('Username is required').bail()
    .customSanitizer((value) => value.replace(/\s/g, '')) // "User 1" also works
    .toLowerCase()
    .notEmpty().withMessage('Username is required').bail()
    // Typing just "user1" is enough
    .customSanitizer((value) => (value.includes('@') ? value : value + USERNAME_SUFFIX)),
  body('password')
    .isString().withMessage('Password is required').bail()
    .notEmpty().withMessage('Password is required'),
];

const router = Router();

router.post('/login', loginRules, handleValidation, login);
router.post('/logout', logout);

export default router;
