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

/** Returns the payload of a valid token, or null if it is invalid or expired. */
export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, requireEnv('JWT_SECRET'));
    if (typeof decoded === 'string' || typeof decoded.sub !== 'string') return null;
    return { sub: decoded.sub, role: decoded.role };
  } catch {
    return null;
  }
}
