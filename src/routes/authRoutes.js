import { Router } from 'express';
import { body } from 'express-validator';
import { login } from '../controllers/authController.js';
import { handleValidation } from '../middleware/errorMiddleware.js';

const loginRules = [
  body('username')
    .isString().withMessage('Username is required').bail()
    .trim()
    .toLowerCase()
    .notEmpty().withMessage('Username is required'),
  body('password')
    .isString().withMessage('Password is required').bail()
    .notEmpty().withMessage('Password is required'),
];

const router = Router();

router.post('/login', loginRules, handleValidation, login);

export default router;
