import { randomBytes } from "crypto";

let generated: string | null = null;

/**
 * The shared password for sample accounts made by the seed scripts and the admin
 * "Add demo students" button: SEED_PASSWORD if you set it, otherwise a random one made once
 * per run and printed so you can sign in. No password is written in the code.
 */
export function seedPassword(): string {
  return process.env.SEED_PASSWORD || (generated ??= randomBytes(9).toString("base64url"));
}

/** A one-off random password, for accounts like the sample admin. */
export function randomPassword(): string {
  return randomBytes(12).toString("base64url");
}
