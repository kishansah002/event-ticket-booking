import type { RequestHandler } from 'express';
import { UserModel, toPublicUser, type PublicUser, type UserRole } from '../models/User';
import { AppError } from '../utils/AppError';
import { verifyToken } from '../utils/token';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Set by `authenticate` for protected routes. */
      user?: PublicUser;
    }
  }
}

/**
 * Requires a valid `Authorization: Bearer <jwt>` header and loads the user.
 * The role is read from the database, not the token, so a demoted or deleted
 * user loses access immediately.
 */
export const authenticate: RequestHandler = async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    throw AppError.unauthorized();
  }
  const payload = verifyToken(header.slice('Bearer '.length).trim());
  if (!payload) {
    throw AppError.unauthorized('Invalid or expired token');
  }
  const user = await UserModel.findById(payload.sub);
  if (!user) {
    throw AppError.unauthorized('Invalid or expired token');
  }
  req.user = toPublicUser(user);
  next();
};

/** Allows the request through only if the authenticated user has one of the roles. */
export function requireRole(...roles: UserRole[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) throw AppError.unauthorized();
    if (!roles.includes(req.user.role)) throw AppError.forbidden('Admin access required');
    next();
  };
}
