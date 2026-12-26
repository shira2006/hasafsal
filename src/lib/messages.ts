/**
 * Hebrew messages shown to the user (toasts and errors) in one place, so the copy is easy to review and keep consistent.
 * Labels that are part of a screen's layout (button texts, field titles) stay in their components.
 */
export const MESSAGES = {
  // Location
  lookingForLocation: "מחפשים מיקום...",
  noLocationChosen: "איפה זה? הקלידו כתובת, או בחרו על המפה",
  currentLocationLabel: "המיקום הנוכחי",
  mapLocationLabel: "מיקום שנבחר במפה",
  addressNotFound: "לא מצאנו את הכתובת. אפשר לנסח אחרת",
  addressSearchFailed: "החיפוש לא הצליח. נסו שוב",

  // Loading and finding benches
  noBenchesYet: "כרגע אין אף מודעה, בשום מקום. אפשר להיות הראשונים!",
  findNearestFailed: "לא הצלחנו למצוא את המודעה הקרובה",
  nearestBenchAt: (distance: string) => `המודעה הקרובה ביותר נמצאת במרחק ${distance}`,
  sharedBenchGone: "המודעה הזו כבר ירדה, כנראה שמישהו לקח",
  openSharedBenchFailed: "לא הצלחנו לפתוח את המודעה",

  // Bench actions
  benchGone: "הקדימו אתכם: מישהו אחר כבר לקח",
  benchMissingRemoved: "מצטערים שלא מצאתם. הורדנו את המודעה",
  benchTaken: "איזה כיף, תתחדשו!",
  onWayFailed: "לא הצלחנו לרשום שאתם בדרך. נסו שוב",
  removeBenchFailed: "לא הצלחנו להסיר את הפריט. נסו שוב",
  reportRecorded: "תודה, הדיווח נרשם. נוריד את המודעה אם עוד מישהו ידווח",
  updateThanks: "תודה, המודעה עודכנה",
  updateFailed: "לא הצלחנו לעדכן את המודעה. נסו שוב",
  publishThanks: "המודעה על הלוח!",
  publishFailed: "לא הצלחנו לפרסם את הפריט. נסו שוב",
  photoLoadFailed: "לא הצלחנו לטעון את התמונה. נסו תמונה אחרת",

  // Connection
  offline: "אין חיבור לאינטרנט",
  backOnline: "החיבור חזר",

  // Sharing
  linkCopied: "הועתק: אפשר להדביק בקבוצה",
  shareFailed: "לא הצלחנו לשתף. נסו שוב",
  shareTextSite: "הספסל: מצאו או השאירו דברים לאחרים, ממש ליד הבית",

  // Suggestions form
  suggestionThanks: "תודה! ההצעה שלכם התקבלה",
  suggestionFailed: "לא הצלחנו לשלוח. נסו שוב בעוד רגע",
} as const;
