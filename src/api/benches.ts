import { PHOTO_BUCKET, supabase } from "./supabase";
import type { BenchDraft, Bounds, Bench } from "../types";
import { distanceMeters } from "../lib/geo";
import { ensureUser } from "./auth";

const MAX_BENCHES_PER_LOAD = 200;
/** Search radiuses for the nearest bench, growing until something is found. */
const NEAREST_SEARCH_RADIUSES_KM = [1, 5, 20, 100, 500];
const KM_PER_DEGREE_LAT = 111;

/** Loads only the benches inside the visible map area (newest first). */
export async function fetchBenchesInBounds(bounds: Bounds): Promise<Bench[]> {
  const { data, error } = await supabase
    .from("items")
    .select("*")
    .gte("lat", bounds.south).lte("lat", bounds.north)
    .gte("lng", bounds.west).lte("lng", bounds.east)
    .order("created_at", { ascending: false })
    .limit(MAX_BENCHES_PER_LOAD);
  if (error) throw error;
  return data as Bench[];
}

interface UploadedPhoto {
  path: string;
  url: string;
}

/**
 * Uploads a photo into the user's own folder of the bucket ("<user id>/<file>.jpg": the only place the database lets
 * them write to). The browser never deletes photo files: one whose bench failed to save, or is gone, is an orphan that
 * the cleanup job removes later.
 */
async function uploadPhoto(photo: Blob): Promise<UploadedPhoto> {
  const userId = await ensureUser();
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const upload = await supabase.storage.from(PHOTO_BUCKET).upload(path, photo, { contentType: "image/jpeg" });
  if (upload.error) throw upload.error;
  return { path, url: supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl };
}

interface NewBench extends BenchDraft {
  address: string | null;
  lat: number;
  lng: number;
}

/** Posts a new bench. The photo is optional, but a photo or a description is required (also enforced in the DB). */
export async function createBench(bench: NewBench): Promise<Bench> {
  await ensureUser(); // the database fills `created_by` from the session, and refuses a post without one
  const photo = bench.photo ? await uploadPhoto(bench.photo) : null;
  const { data, error } = await supabase
    .from("items")
    .insert({
      lat: bench.lat,
      lng: bench.lng,
      description: bench.description || null,
      address: bench.address || null,
      categories: bench.categories,
      photo_url: photo?.url ?? null,
      photo_path: photo?.path ?? null,
    })
    .select()
    .single();
  if (error) throw error;
  return data as Bench;
}

/**
 * The nearest bench to a point, even if it is far outside the visible map.
 * Searches growing boxes (1, 5, 20, 100, 500 km) and returns the closest one found. null if there are none.
 */
export async function fetchNearestBench(lat: number, lng: number): Promise<{ bench: Bench; meters: number } | null> {
  for (const radiusKm of NEAREST_SEARCH_RADIUSES_KM) {
    const deltaLat = radiusKm / KM_PER_DEGREE_LAT;
    const deltaLng = radiusKm / (KM_PER_DEGREE_LAT * Math.max(Math.cos((lat * Math.PI) / 180), 0.2));
    const benches = await fetchBenchesInBounds({ south: lat - deltaLat, north: lat + deltaLat, west: lng - deltaLng, east: lng + deltaLng });
    if (benches.length === 0) continue;

    let closest = benches[0];
    let closestMeters = distanceMeters([lat, lng], [closest.lat, closest.lng]);
    for (const bench of benches) {
      const meters = distanceMeters([lat, lng], [bench.lat, bench.lng]);
      if (meters < closestMeters) {
        closest = bench;
        closestMeters = meters;
      }
    }
    // The box is a square: a bench in its corner may be outside the radius, so accept only benches
    // inside the radius (or the closest one in the last round)
    const isLastRound = radiusKm === NEAREST_SEARCH_RADIUSES_KM[NEAREST_SEARCH_RADIUSES_KM.length - 1];
    if (closestMeters <= radiusKm * 1000 || isLastRound) return { bench: closest, meters: closestMeters };
  }
  return null;
}

/** Loads one bench by id (for a shared link). null if it no longer exists. */
export async function fetchBenchById(id: string): Promise<Bench | null> {
  const { data, error } = await supabase.from("items").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return (data as Bench | null) ?? null;
}

/**
 * Replaces a bench with a new one at the same place and address: a new description, and a new photo or the old one
 * (`keepExistingPhoto`). The database does it in ONE transaction (the `replace_bench` function), so there is never a
 * moment with both benches, or neither: if it fails, the old bench stays as it was.
 */
export async function replaceBench(oldBench: Bench, update: BenchDraft & { keepExistingPhoto: boolean }): Promise<Bench> {
  const uploaded = update.photo ? await uploadPhoto(update.photo) : null;
  const reuseOldPhoto = !uploaded && update.keepExistingPhoto && !!oldBench.photo_url;
  const photo_url = uploaded?.url ?? (reuseOldPhoto ? oldBench.photo_url : null);
  const photo_path = uploaded?.path ?? (reuseOldPhoto ? oldBench.photo_path : null);

  await ensureUser();
  const { data, error } = await supabase.rpc("replace_bench", {
    p_old_id: oldBench.id,
    p_description: update.description || null,
    p_photo_url: photo_url,
    p_photo_path: photo_path,
    p_categories: update.categories,
  });
  if (error) throw error;
  return data as Bench;
}

/** "I took it": removes the bench. Returns false if it was already gone (someone else took it first). */
export async function takeBench(bench: Bench): Promise<boolean> {
  await ensureUser();
  const { data, error } = await supabase.rpc("take_bench", { p_id: bench.id });
  if (error) throw error;
  return data as boolean;
}

/** "I'm on my way": counted once per person (it reserves nothing). Returns how many are on their way. */
export async function goToBench(bench: Bench): Promise<number> {
  await ensureUser();
  const { data, error } = await supabase.rpc("go_to_bench", { p_id: bench.id });
  if (error) throw error;
  return data as number;
}

/**
 * What happened to a report that a bench is not where it was said to be:
 * `removed` (its poster said so, or a second person did), `recorded` (one report is only a note), `gone` (already removed).
 */
export type ReportResult = "removed" | "recorded" | "gone";

/** "It is not here": a report. The bench stays until its poster, or a second person, says so too. */
export async function reportMissing(bench: Bench): Promise<ReportResult> {
  await ensureUser();
  const { data, error } = await supabase.rpc("report_missing", { p_id: bench.id });
  if (error) throw error;
  return data as ReportResult;
}

/** Listens in real time to benches added or removed by anyone. Returns an unsubscribe function. */
export function subscribeBenches(onInsert: (bench: Bench) => void, onDelete: (benchId: string) => void) {
  const channel = supabase
    .channel("items")
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "items" }, (payload) => onInsert(payload.new as Bench))
    .on("postgres_changes", { event: "DELETE", schema: "public", table: "items" }, (payload) => onDelete((payload.old as { id: string }).id))
    .subscribe();
  return () => {
    supabase.removeChannel(channel);
  };
}
