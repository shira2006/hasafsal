// Login: none yet (everyone is anonymous). To add Google login:
// 1) Enable Google in Supabase -> Authentication -> Providers
// 2) Implement signIn with supabase.auth.signInWithOAuth({ provider: "google" })
// 3) Replace the RLS policies (in a new migration) with conditions on auth.uid()
import { supabase } from "./supabase";

export async function getUser() {
  const { data } = await supabase.auth.getUser();
  return data.user;
}
export async function signIn() { /* TODO: Google login */ }
export async function signOut() { /* TODO */ }
