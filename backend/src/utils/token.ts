import jwt, { type SignOptions } from 'jsonwebtoken';
import { requireEnv } from '../config/env';
import type { UserRole } from '../models/User';

/** What we put inside a JWT: just enough to authorise a request. */
export interface TokenPayload {
  sub: string;
  role: UserRole;
}

export function signToken(payload: TokenPayload): string {
  const expiresIn = (process.env.JWT_EXPIRES_IN ?? '1d') as SignOptions['expiresIn'];
  return jwt.sign(payload, requireEnv('JWT_SECRET'), { expiresIn });
}
