import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import * as authService from '../services/authService';
import { loginSchema, registerSchema } from '../validation/authSchemas';

export const authRouter = Router();

authRouter.post('/register', async (req, res) => {
  const input = registerSchema.parse(req.body);
  res.status(201).json(await authService.register(input));
});

authRouter.post('/login', async (req, res) => {
  const input = loginSchema.parse(req.body);
  res.json(await authService.login(input));
});

/** Lets the frontend restore a session from a stored token. */
authRouter.get('/me', authenticate, (req, res) => {
  res.json({ user: req.user });
});
