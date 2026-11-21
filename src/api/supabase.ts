import { createClient } from "@supabase/supabase-js";

// Public values from .env.local / .env.production. RLS in the database protects the data.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const publishableKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

/** Storage bucket for bench photos. */
export const PHOTO_BUCKET = "item-photos";
export const supabase = createClient(supabaseUrl, publishableKey);
