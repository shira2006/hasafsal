-- נתוני דמו לסביבה מקומית בלבד (מורץ ב-`npm run db:reset`). אזור תל אביב, 50 מ' עד 1.8 ק"מ מ-32.0853,34.7818.
-- בלי תמונות, כדי שלא יהיה תלוי באתרים חיצוניים (תמונה אינה חובה). לבדיקת תמונה אפשר לפרסם פריט עם תמונה מהאפליקציה.
-- השורה הראשונה בתיאור היא שם קצר של הפריט, והשורות הבאות הן פרטים (E'...\n...' = ירידת שורה).
-- expires_at רחוק, כדי שנתוני הדמו לא ייעלמו אחרי 5 שעות כמו ספסלים אמיתיים.
insert into public.items (lat, lng, description, address, categories, is_update, on_way_count, created_at, expires_at)
select lat, lng, description, address, categories, is_update, on_way_count, now() - age, now() + interval '10 years'
from (values
  (32.0857, 34.7820, E'כיסא עץ\nבמצב טוב, רק צריך ניגוב. על הספסל מול הכניסה לבניין.', 'ארלוזורוב, תל אביב',
    array['furniture'], false, 2, interval '8 minutes'),
  (32.0861, 34.7800, E'ארגז ספרים\nרומנים ומותחנים בעברית, וגם כמה באנגלית.\nליד הספסל בכניסה לגינה.', 'שדרות בן ציון, תל אביב',
    array['books'], false, 0, interval '25 minutes'),
  (32.0830, 34.7835, E'מנורת שולחן\nעובדת, בלי נורה.', 'דיזנגוף, תל אביב',
    array['electric', 'home'], false, 1, interval '45 minutes'),
  (32.0885, 34.7830, E'צעצועים ומשחקי קופסה\nפאזלים, קוביות ומשחק זיכרון. מתאים לגילאי 3 עד 6.\nבשקית כחולה על הספסל.', 'בן יהודה, תל אביב',
    array['kids', 'books'], true, 3, interval '1 hour 10 minutes'),
  (32.0838, 34.7768, E'שני עציצים\nפוטוס וסנסיווריה, צריכים קצת מים.', 'גורדון, תל אביב',
    array['plants'], false, 0, interval '1 hour 35 minutes'),
  (32.0795, 34.7800, E'שקית בגדי נשים\nמידות S ו-M, נקיים ומקופלים.', 'שדרות חן, תל אביב',
    array['clothes'], false, 0, interval '2 hours'),
  (32.0920, 34.7790, E'סט צלחות וכוסות\nשש צלחות, ארבע כוסות וקערת סלט.\nעטוף בעיתון, על הספסל ליד תחנת האוטובוס.', 'ירמיהו, תל אביב',
    array['home'], false, 5, interval '2 hours 30 minutes'),
  (32.0870, 34.7925, E'שולחן קפה קטן\nעץ בהיר, שריטה אחת למעלה.', 'ויצמן, תל אביב',
    array['furniture', 'home'], false, 1, interval '3 hours'),
  (32.0740, 34.7850, E'מאוורר עמוד\nעובד בשתי מהירויות מתוך שלוש.', 'אבן גבירול, תל אביב',
    array['electric'], false, 0, interval '3 hours 25 minutes'),
  (32.0985, 34.7920, E'כל מיני דברים\nמסגרות לתמונות, סלסלת קש ומזוודה קטנה.\nליד הספסל בכניסה לפארק.', 'שדרות רוקח, תל אביב',
    array['other', 'home', 'furniture'], false, 0, interval '3 hours 50 minutes')
) as demo (lat, lng, description, address, categories, is_update, on_way_count, age);
