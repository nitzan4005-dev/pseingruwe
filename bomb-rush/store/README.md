# העלאת BOMB RUSH לחנויות

## לפני שמתחילים

1. **מזהה האפליקציה** הוא `com.bombrush.game`. אחרי הפרסום אי אפשר לשנות אותו. אם רוצים מזהה אחר, למשל על שם העסק, מחליפים אותו לפני ההעלאה הראשונה.
2. **השם BOMB RUSH**: לבדוק שהוא פנוי בשתי החנויות ושאינו סימן מסחר של מישהו אחר.
3. **זכויות**: לוודא שיש לכם רישיון למוזיקה (`www/assets/music.mp3`), לגופן ולציורי הדמויות. המקור שלהם לא מצוין בקובץ המשחק.
4. **מדיניות פרטיות**: להעלות את `www/privacy.html` לכתובת אינטרנט ציבורית. שתי החנויות מבקשות קישור.

## Google Play

1. פותחים חשבון מפתח ב-<https://play.google.com/console>.
2. פותחים את התיקייה `android` ב-Android Studio, אחרי `npm ci` ו-`npm run sync`.
3. בוחרים Build › Generate Signed App Bundle ויוצרים מפתח חתימה. שומרים את הקובץ והסיסמה בגיבוי, ולא בתוך הפרויקט.
4. יוצרים אפליקציה מסוג Game בקטגוריית Action ומעלים את קובץ ה-AAB.
5. בחשבון אישי שנפתח אחרי 13 בנובמבר 2023 חובה להריץ קודם בדיקה סגורה: לפחות 12 בודקים, 14 ימים רצופים. [הכללים של Google](https://support.google.com/googleplay/android-developer/answer/14151465)
6. בכל עדכון מעלים את `versionCode` ב-`android/app/build.gradle`.

## App Store

1. נרשמים ל-Apple Developer Program ב-<https://developer.apple.com/programs>.
2. במחשב Mac עם Xcode 26 ומעלה מריצים `npm ci`, `npm run sync` ו-`npx cap open ios`.
3. ב-Signing & Capabilities בוחרים את הצוות שלכם.
4. יוצרים אפליקציה ב-App Store Connect עם אותו מזהה.
5. בוחרים Product › Archive ואז Distribute App.
6. בודקים דרך TestFlight על אייפון ועל אייפד, ורק אז שולחים לבדיקה.
7. בכל עדכון מעלים את Build ב-Xcode.

## תשובות לטפסים

נכון לגרסה הזאת, שאין בה משחק ברשת, פרסומות או קניות:

| שאלה | תשובה |
|-|-|
| איסוף מידע | לא נאסף מידע (Data Not Collected) |
| פרסומות | אין |
| רכישות בתשלום | אין. המטבעות והיהלומים נצברים במשחק בלבד |
| פריטים אקראיים בתשלום | אין. תיבות הפרסים חינמיות |
| אלימות | מצוירת, בלי דם |
| תוכן משתמשים או צ'אט | אין |
| התחברות לבודקים | לא נדרשת |
| הצפנה (Apple) | כבר מסומן בפרויקט שאין הצפנה שדורשת אישור |

קהל יעד: בחירה בגיל מתחת ל-13 מחייבת לעמוד גם בכללי Google למשפחות.

## טקסט לחנות

**English**

- Name: `BOMB RUSH`
- Subtitle / short description: `Pass the bomb. Be the last one`
- Keywords (Apple): `bomb,arena,party,battle,hot potato,action,offline,bots,arcade,survival`

> Tick, tick… throw it! Twelve fighters, one bomb. Hit a rival before the timer hits zero, or you are out.
>
> • 8 fighters, each with a special power
> • 5 arenas with ice, portals, sand and a speeding train
> • 8 modes, including Duo, Trio, Team Rush, Bomb Rain and 1 VS 1
> • Walls that close in after every blast
> • Free prizes, upgrades and a 30-step Bomb Pass
> • Plays offline against bots, with no ads

**עברית**

- שם: `BOMB RUSH`
- תיאור קצר: `זרקו את הפצצה והישארו אחרונים`
- מילות מפתח (Apple): `פצצה,זירה,קרב,אקשן,בוטים,ארקייד,הישרדות,בלי אינטרנט`

> טיק, טיק... לזרוק! שנים־עשר לוחמים, פצצה אחת. פגעו ביריב לפני שהשעון מתאפס, או שאתם בחוץ.
>
> • 8 דמויות, לכל אחת כוח מיוחד
> • 5 זירות עם קרח, שערי שיגור, חול ורכבת מהירה
> • 8 מצבי משחק, כולל זוגות, שלשות, קרב קבוצות, גשם פצצות ואחד על אחד
> • קירות שנסגרים אחרי כל פיצוץ
> • פרסים חינם, שדרוגים ו-Bomb Pass של 30 שלבים
> • משחקים בלי אינטרנט מול בוטים, ובלי פרסומות

## תמונות

| שימוש | מיקום |
|-|-|
| צילומי מסך לאייפון 6.9 אינץ' | `screenshots/<שפה>/iphone-6.9` |
| צילומי מסך לאייפד 13 אינץ' | `screenshots/<שפה>/ipad-13` |
| צילומי מסך ל-Google Play | `screenshots/<שפה>/android` |
| תמונת נושא ל-Google Play | `feature-graphic.png` |
| אייקון ל-Google Play | `play-icon.png` |
