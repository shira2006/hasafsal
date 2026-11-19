import { supabase } from "./supabase";

/** Sends an improvement suggestion. The table is insert-only, so the browser cannot read it back. */
export async function sendSuggestion(message: string) {
  const { error } = await supabase.from("suggestions").insert({ message: message.trim() });
  if (error) throw error;
}
