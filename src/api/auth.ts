import { supabase } from "./supabase";

// Everyone is an ANONYMOUS user: no account and no login screen, but Supabase gives the browser a stable user id (kept
// in localStorage). That id is what lets the database tell who posted a bench, count actions per person, and decide
// who may upload where. (A real login, like Google, can later be linked to the same user.)
// Needs "Allow anonymous sign-ins" in the Supabase project (config.toml locally, the dashboard in the cloud).

let userId: Promise<string> | null = null;

/**
 * The id of the signed-in user. Signs in anonymously first when there is no session yet.
 * Everything that WRITES waits for this (see api/benches.ts); reading benches needs no session.
 * One shared promise: many callers at once cause ONE sign-in, and a failed sign-in is tried again next time.
 */
export function ensureUser(): Promise<string> {
  userId ??= signInIfNeeded().catch((error) => {
    userId = null;
    throw error;
  });
  return userId;
}

async function signInIfNeeded(): Promise<string> {
  const { data: current } = await supabase.auth.getSession();
  if (current.session) return current.session.user.id;

  const { data, error } = await supabase.auth.signInAnonymously();
  if (error || !data.user) throw error ?? new Error("sign-in failed");
  return data.user.id;
}
