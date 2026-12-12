/** Shared test helpers: create users/events directly in the database. */
import { UserModel, type UserRole } from '../src/models/User';
import { EventModel, type EventDocument } from '../src/models/Event';
import { signToken } from '../src/utils/token';

let counter = 0;

/** Creates a user with the given role and returns it with a valid auth header. */
export async function createUser(role: UserRole = 'user') {
  counter += 1;
  const user = await UserModel.create({
    name: `${role} ${counter}`,
    email: `${role}${counter}@example.com`,
    passwordHash: 'not-used-in-these-tests',
    role,
  });
  const token = signToken({ sub: user.id, role });
  return { user, token, auth: { Authorization: `Bearer ${token}` } };
}

export const DAY_MS = 24 * 60 * 60 * 1000;
export const daysFromNow = (days: number) => new Date(Date.now() + days * DAY_MS);

/** A valid request body for creating an event. */
export function eventInput(overrides: Record<string, unknown> = {}) {
  counter += 1;
  return {
    code: `EVT-${counter}`,
    name: `Test Event ${counter}`,
    venue: 'City Arena',
    category: 'concert',
    dateTime: daysFromNow(30).toISOString(),
    price: 49.5,
    seatsAvailable: 100,
    ...overrides,
  };
}

/** Inserts an event directly, bypassing API validation (e.g. for past events). */
export async function insertEvent(overrides: Record<string, unknown> = {}): Promise<EventDocument> {
  const [event] = await EventModel.create([{ ...eventInput(), ...overrides }] as Record<string, unknown>[]);
  return event;
}
