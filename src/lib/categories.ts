import type { Bench, Category } from "../types";

interface CategoryInfo {
  id: Category;
  /** Hebrew name, on the filter and the form */
  label: string;
  /** The line icon (24x24), drawn by <CategoryIcon> */
  icon: string;
  /** Words in a description that suggest this category (matched at the start of a word, also after ה, ו, ב, ל...) */
  words: string[];
}

/**
 * The kinds of things people leave. The ids are the values in the database (`items.categories`), and also the names of
 * the category colors in theme/palette.json. The order here is the order on the screen.
 */
export const CATEGORIES: readonly CategoryInfo[] = [
  {
    id: "furniture",
    label: "ריהוט",
    icon: "M6 11V8a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v3M4 12a2 2 0 0 1 4 0v2h8v-2a2 2 0 0 1 4 0v5H4zM6 17v2.500M18 17v2.500",
    words: ["ספה", "כורס", "כיסא", "כסא", "שולחן", "ארון", "מדף", "מדפים", "שידה", "שידת", "מיטה", "מיטת", "מזרן", "שרפרף", "כוננית", "ספסל", "רהיט", "ריהוט"],
  },
  {
    id: "books",
    label: "ספרים",
    icon: "M12 7c-2-1.600-4.600-2-8-2v13c3.400 0 6 .4 8 2 2-1.600 4.600-2 8-2V5c-3.400 0-6 .4-8 2zM12 7v13",
    words: ["ספר", "ספרים", "ספרי", "ספרון", "רומן", "אנציקלופדי", "מגזין", "חוברת", "חוברות", "קומיקס"],
  },
  {
    id: "home",
    label: "לבית",
    icon: "M9 4h6l3 8H6zM12 12v7.500M8.500 19.500h7",
    words: ["מנור", "אהיל", "צלחת", "צלחות", "כוס", "כוסות", "סיר", "סירים", "מחבת", "כלי", "כלים", "קרמיקה", "אגרטל", "תמונה", "מראה", "מראת", "שטיח", "וילון", "וילונות", "כרית", "כריות", "מגבת", "מגבות", "סלסל", "מטבח"],
  },
  {
    id: "clothes",
    label: "בגדים",
    icon: "M8.500 4 3.500 7l2 4 2-1v10h9V10l2 1 2-4-5-3c-.6 1.600-1.800 2.400-3.500 2.400S9.100 5.600 8.500 4z",
    words: ["בגד", "בגדים", "בגדי", "חולצ", "מכנס", "שמלה", "שמלות", "שמלת", "חצאי", "מעיל", "ז'קט", "סוודר", "נעל", "נעליים", "נעלי", "תיק", "תיקים", "צעיף", "כובע"],
  },
  {
    id: "kids",
    label: "ילדים",
    icon: "M4 13h7v7H4zM13 13h7v7h-7zM8.500 4h7v7h-7z",
    words: ["צעצוע", "משחק", "פאזל", "בובה", "בובות", "בובת", "ילדים", "תינוק", "עגלה", "עגלת", "לול", "לגו", "טרמפולינה"],
  },
  {
    id: "electric",
    label: "חשמל",
    icon: "M9 3v5M15 3v5M6.500 8h11v3a5.500 5.500 0 0 1-11 0zM12 16.500V21",
    words: ["מאוורר", "קומקום", "טוסטר", "מיקרוגל", "מיקסר", "בלנדר", "מסך", "טלוויזי", "מדפסת", "מקלדת", "רמקול", "רדיו", "תנור", "חשמלי", "מחשב", "כבל", "כבלים", "מגהץ"],
  },
  {
    id: "plants",
    label: "צמחים",
    icon: "M8 14h8l-1 6H9zM12 14V9.500M12 10.500c0-3.500 2-5.500 6-5.500 0 3.800-2 5.800-6 5.500zM12 11.500c0-2.700-1.800-4.200-5-4.200 0 3 1.800 4.500 5 4.200z",
    words: ["עציץ", "עציצ", "צמח", "צמחים", "אדנית", "אדניות", "שתיל", "קקטוס", "סוקולנט", "אדמה"],
  },
  {
    id: "other",
    label: "אחר",
    icon: "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8",
    words: [],
  },
];

/** The most categories one bench can have (also enforced in the database). */
export const MAX_CATEGORIES = 3;

const BY_ID = new Map(CATEGORIES.map((category) => [category.id, category]));

export const categoryInfo = (id: Category): CategoryInfo => BY_ID.get(id) as CategoryInfo;

/** The category that gives a bench its color and icon: the first one, or "other". */
export const mainCategory = (bench: Pick<Bench, "categories">): Category => bench.categories?.[0] ?? "other";

/** Letters that stick to the start of a Hebrew word: "והספה" is still a sofa. */
const PREFIX = "(?:^|[^א-ת])[והבלכמש]{0,2}";
const MATCHERS = CATEGORIES.filter(({ words }) => words.length > 0).map(({ id, words }) => ({
  id,
  // A word matches whole, or with a common ending (מנורה, מנורות, מנורת...)
  pattern: new RegExp(`${PREFIX}(?:${words.join("|")})(?:ה|ת|ות|ים|יים|י)?(?![א-ת])`, "g"),
}));

/** Guess the categories from what the user wrote, in the order they are mentioned. The user can always change them. */
export function suggestCategories(text: string): Category[] {
  return MATCHERS.map(({ id, pattern }) => ({ id, at: text.search(pattern) }))
    .filter(({ at }) => at >= 0)
    .sort((a, b) => a.at - b.at)
    .slice(0, MAX_CATEGORIES)
    .map(({ id }) => id);
}

/** The CSS color of a category (theme/palette.json). */
export const categoryColor = (category: Category) => `var(--mantine-color-${category}-6)`;
