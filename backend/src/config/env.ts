import 'dotenv/config';

/** Reads a required environment variable or fails fast with a helpful message. */
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}. Copy backend/.env.example to backend/.env and fill it in.`);
  }
  return value;
}
