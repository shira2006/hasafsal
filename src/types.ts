/** A point on the map: [latitude, longitude]. */
export type LatLng = [number, number];

/** What kind of thing it is: the values of `items.categories` in the database (labels and icons: lib/categories.ts). */
export type Category = "furniture" | "books" | "home" | "clothes" | "kids" | "electric" | "plants" | "other";

/** One bench post ("item" in the database): a photo and/or description at a location. */
export interface Bench {
  id: string;
  lat: number;
  lng: number;
  description: string | null;
  photo_url: string | null;
  photo_path: string | null;
  /** Legacy field: no longer written, shown after the description for old items. */
  location_note: string | null;
  /** Street address saved when the bench was posted (older items may not have it). */
  address: string | null;
  created_at: string;
  /** The anonymous user who posted it (older benches have none). The browser never needs it: the database uses it. */
  created_by: string | null;
  /** When the bench leaves the map (set by the database: 5 hours, with Saturday not counted). */
  expires_at: string;
  /** Up to 3. The first one gives the bench its color and icon. Empty for benches posted without one. */
  categories: Category[];
  /** This row replaced an earlier one: someone was there and changed what is on the bench */
  is_update: boolean;
  /** How many people said "I'm on my way" */
  on_way_count: number;
}

/** The rectangle of the map that is currently visible. */
export interface Bounds {
  south: number;
  west: number;
  north: number;
  east: number;
}

/** How the location in the add-bench flow was chosen ("none": there is no GPS and nothing was chosen yet). */
export type LocationSource = "current" | "map" | "search" | "none";

/** Photo + description the user entered in the add or update sheet. */
export interface BenchDraft {
  photo: Blob | null;
  description: string;
  categories: Category[];
}

/** A bench plus whether to keep its existing photo: what the update sheet submits. */
export type BenchUpdateDraft = BenchDraft & { keepExistingPhoto: boolean };

/** A button action in the bench sheet (took / added / missing). */
export type BenchAction = (bench: Bench) => void | Promise<void>;

/** Where the map is looking: its center and zoom level. */
export interface MapLook {
  center: LatLng;
  zoom: number;
}

