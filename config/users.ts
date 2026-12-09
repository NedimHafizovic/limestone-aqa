import path from 'node:path';
import { env } from './env';

export interface SauceUser {
  readonly username: string;
  readonly password: string;
  /** Browser storage state written by tests/setup/auth.setup.ts and loaded by UI tests. */
  readonly storageState: string;
}

const AUTH_DIR = path.resolve(__dirname, '..', '.auth');

function sauceUser(username: string): SauceUser {
  return {
    username,
    password: env.saucePassword,
    storageState: path.join(AUTH_DIR, `${username}.json`),
  };
}

export const sauceUsers = {
  standard: sauceUser(env.standardUser),
  problem: sauceUser(env.problemUser),
} as const satisfies Record<string, SauceUser>;
