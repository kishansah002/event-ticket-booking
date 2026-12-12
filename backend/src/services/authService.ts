import bcrypt from 'bcryptjs';
import { UserModel, toPublicUser, type PublicUser, type UserRole } from '../models/User';
import { AppError } from '../utils/AppError';
import { signToken } from '../utils/token';
import type { LoginInput, RegisterInput } from '../validation/authSchemas';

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

/**
 * Checks credentials. The same error is used for an unknown email and a wrong
 * password so the API does not reveal which emails are registered.
 */
export async function login(input: LoginInput): Promise<AuthResult> {
  const user = await UserModel.findOne({ email: input.email });
  const passwordMatches = user ? await bcrypt.compare(input.password, user.passwordHash) : false;
  if (!user || !passwordMatches) {
    throw AppError.unauthorized('Invalid email or password');
  }
  return { user: toPublicUser(user), token: signToken({ sub: user.id, role: user.role as UserRole }) };
}
