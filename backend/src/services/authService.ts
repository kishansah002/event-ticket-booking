import bcrypt from 'bcryptjs';
import { UserModel, toPublicUser, type PublicUser } from '../models/User';
import { AppError } from '../utils/AppError';
import { signToken } from '../utils/token';
import type { RegisterInput } from '../validation/authSchemas';

const BCRYPT_ROUNDS = 10;

export interface AuthResult {
  user: PublicUser;
  token: string;
}

/**
 * Creates a normal (non-admin) user account. Admins are only created by the
 * seed script, so the role is never taken from the request.
 */
export async function register(input: RegisterInput): Promise<AuthResult> {
  if (await UserModel.exists({ email: input.email })) {
    throw AppError.conflict('An account with this email already exists');
  }
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  const user = await UserModel.create({ name: input.name, email: input.email, passwordHash, role: 'user' });
  return { user: toPublicUser(user), token: signToken({ sub: user.id, role: 'user' }) };
}
