# מערכת לניהול חופשות

פותח על ידי שרון מאירי.

המערכת מאפשרת לצפות בחופשות, לסנן אותן ולסמן לייקים. מנהל יכול להוסיף, לערוך ולמחוק חופשות ולהוריד דוח לייקים. משתמשים מחוברים יכולים לקבל המלצת טיול ולשאול שאלות על נתוני החופשות.

מאגר GitHub: [vacations-management](https://github.com/shameiri/vacations-management)

## הפעלה עם Docker

פתח את Docker Desktop. ממסוף PowerShell בתיקיית הפרויקט, העתק את קובצי הדוגמה:

```powershell
Copy-Item .env.example .env
Copy-Item Backend/.env.example Backend/.env
```

אם כבר קיימים אצלך קובצי `.env`, השתמש בהם ודלג על ההעתקה.

1. בקובץ `.env` שבשורש, הגדר `MYSQL_ROOT_PASSWORD`.
2. בקובץ `Backend/.env`, הגדר `DB_PASSWORD` לאותה סיסמה והגדר `JWT_SECRET` למחרוזת אקראית ארוכה.
3. כדי להפעיל את ההמלצות ואת דף השאלות, הגדר גם `GEMINI_API_KEY` ב־`Backend/.env`.
4. אם פורט `3306` תפוס במחשב, שנה את `MYSQL_PORT` בקובץ `.env` שבשורש ל־`3307`. השאר את `DB_PORT` על `3306`.

מתוך תיקיית הפרויקט הרץ:

```powershell
docker compose up -d --build
```

פתח את [האתר](http://localhost:8080/). בהפעלה הראשונה עם אחסון חדש נטענות 12 חופשות לדוגמה.

## הקמת חשבון מנהל

1. הירשם באתר עם חשבון שישמש אותך כמנהל.
2. מתוך תיקיית הפרויקט, פתח את מסוף MySQL:

   ```powershell
   docker compose exec mysql mysql -u root -p vacation_system
   ```

   כשתתבקש, הזן את הסיסמה שהגדרת ב־`MYSQL_ROOT_PASSWORD`.

3. החלף את כתובת הדוגמה באימייל שאיתו נרשמת והריץ:

   ```sql
   UPDATE users
   SET role = 'admin'
   WHERE email = 'your-email@example.com';

   SELECT email, role
   FROM users
   WHERE email = 'your-email@example.com';
   ```

4. אחרי שמופיע `admin`, התנתק מהאתר והתחבר שוב. בראש דף החופשות יופיע הכפתור **הוסף חופשה**.

## עצירת המערכת

```powershell
docker compose stop
```

הפקודה עוצרת את השירותים ושומרת את נתוני MySQL.