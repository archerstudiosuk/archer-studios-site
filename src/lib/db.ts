import "server-only";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let client: NeonQueryFunction<false, false> | null = null;

/** Server-only Postgres (Neon) client. Null until DATABASE_URL is set. */
export function db() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  client ??= neon(url);
  return client;
}

/** Postgres error text, for matching the reserve functions' named exceptions. */
export const pgMessage = (e: unknown) => String((e as { message?: string })?.message ?? e);
