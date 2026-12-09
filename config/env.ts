import path from 'node:path';
import dotenv from 'dotenv';

// Values already set in the shell or CI win over .env (dotenv never overrides).
dotenv.config({ path: path.resolve(__dirname, '..', '.env'), quiet: true });

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `Missing required environment variable ${name}. ` +
        'Run "cp .env.example .env" or export it in your shell / CI job.',
    );
  }
  return value;
}

/** Typed, validated configuration. Read once at startup so a missing value fails the run immediately. */
export const env = {
  sauceBaseUrl: required('SAUCE_BASE_URL'),
  apiBaseUrl: required('API_BASE_URL'),
  standardUser: required('STANDARD_USER'),
  problemUser: required('PROBLEM_USER'),
  saucePassword: required('SAUCE_PASSWORD'),
} as const;
