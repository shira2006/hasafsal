/**
 * Hebrew messages shown to the user (toasts and errors) in one place, so the copy is easy to review and keep consistent.
 * Labels that are part of a screen's layout (button texts, field titles) stay in their components.
 */
export const MESSAGES = {
  // Location
  noLocationAccess: "אין גישה למיקום. אשרו מיקום בדפדפן",
  lookingForLocation: "מחפשים מיקום...",
  currentLocationLabel: "המיקום הנוכחי",
  mapLocationLabel: "מיקום שנבחר במפה",
  addressSearchFailed: "החיפוש לא הצליח. נסו שוב",

  // Loading and finding benches
  loadBenchesFailed: "לא הצלחנו לטעון את הספסלים",
  noBenchesYet: "עוד לא פורסמו ספסלים באזור. אפשר להיות הראשונים!",
  findNearestFailed: "לא הצלחנו למצוא את הספסל הקרוב",
  nearestBenchAt: (distance: string) => `הספסל הקרוב ביותר נמצא במרחק ${distance}`,
  sharedBenchGone: "הספסל הזה כבר לא כאן, כנראה שמישהו כבר לקח אותו",
  openSharedBenchFailed: "לא הצלחנו לפתוח את הספסל",

  // Bench actions
  benchGone: "ממש מצטערים, כנראה שזה נפל לנו בין הכסאות",
  benchMissingRemoved: "ממש מצטערים שלא מצאתם. הסרנו אותו מהמפה",
  benchTaken: "תתחדש/י!",
  removeBenchFailed: "לא הצלחנו להסיר את הפריט. נסו שוב",
  updateThanksAfterTook: "תתחדש/י! תודה שהשארת משהו לאחרים",
  updateThanksAfterAdded: "תודה! הספסל עודכן",
  updateFailed: "לא הצלחנו לעדכן את הספסל. נסו שוב",
  publishThanks: "מלכ/ה כבר נדאג למצוא לפריט בית חדש",
  publishFailed: "לא הצלחנו לפרסם את הפריט. נסו שוב",
  photoLoadFailed: "לא הצלחנו לטעון את התמונה. נסו תמונה אחרת",

  // Connection
  offline: "אין חיבור לאינטרנט",
  backOnline: "החיבור חזר",

  // Sharing
  linkCopied: "הקישור הועתק",
  shareFailed: "לא הצלחנו לשתף. נסו שוב",
  shareTextBench: "מצאתי משהו למסירה בספסל:",
  shareTextNewBench: "יש ספסל חדש עם משהו למסירה! ככה אפשר למצוא אותו:",
  shareTextSite: "הספסל: מצאו או השאירו דברים לאחרים, ממש ליד הבית",

  // Suggestions form
  suggestionThanks: "תודה! ההצעה שלכם התקבלה",
  suggestionFailed: "לא הצלחנו לשלוח. נסו שוב בעוד רגע",
} as const;
