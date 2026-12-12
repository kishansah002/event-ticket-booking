import { Router } from 'express';
import * as authService from '../services/authService';
import { registerSchema } from '../validation/authSchemas';

export const authRouter = Router();

authRouter.post('/register', async (req, res) => {
  const input = registerSchema.parse(req.body);
  res.status(201).json(await authService.register(input));
});
