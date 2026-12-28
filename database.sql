
SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS vacation_system;
USE vacation_system;

CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'user') NOT NULL DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE vacations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    destination VARCHAR(100) NOT NULL,
    continent VARCHAR(30) NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(10, 2) NOT NULL CHECK (price >= 0 AND price <= 10000),
    image_filename VARCHAR(255) NOT NULL,
    CHECK (end_date >= start_date),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE likes (
    user_id INT NOT NULL,
    vacation_id INT NOT NULL,
    PRIMARY KEY (user_id, vacation_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (vacation_id) REFERENCES vacations(id) ON DELETE CASCADE
);
INSERT INTO vacations
(destination, description, start_date, end_date, price, image_filename)
VALUES
('כרתים', 'להתהלך על טיילת שנמשכת לאורך הים, ליהנות מטברנות, מאוכל טוב וממזג אוויר נהדר.', '2027-06-15', '2027-06-22', 3499.90, 'crete.jpg');

INSERT INTO vacations
(destination, description, start_date, end_date, price, image_filename)
VALUES
('מדריד', 'לגלות את הרחובות התוססים של מדריד, לבקר במוזיאונים מרשימים וליהנות מטאפאס, משווקים ומחיי לילה עשירים.', '2027-07-10', '2027-07-17', 4299.90, 'madrid.jpg');

INSERT INTO vacations
(destination, description, start_date, end_date, price, image_filename)
VALUES
('רומא', 'לגלות את הקולוסיאום, לטייל בין כיכרות היסטוריות וליהנות מהמטבח האיטלקי.', '2027-08-05', '2027-08-11', 4590.00, 'rome.jpg'),
('פריז', 'לבקר במגדל אייפל, לשוט על נהר הסן וליהנות ממוזיאונים, בתי קפה ומאפים צרפתיים.', '2027-09-12', '2027-09-18', 5199.90, 'paris.jpg'),
('לונדון', 'לטייל לאורך התמזה, לבקר באתרים המלכותיים ולגלות שווקים, מוזיאונים ומופעים.', '2027-10-03', '2027-10-09', 5490.00, 'london.jpg'),
('פראג', 'לשוטט בעיר העתיקה, לחצות את גשר קארל וליהנות מהאדריכלות ומהאווירה הקסומה.', '2027-11-07', '2027-11-12', 3299.90, 'prague.jpg'),
('וינה', 'לבקר בארמונות מפוארים, ליהנות ממוזיקה קלאסית ולטעום עוגות בבתי קפה מסורתיים.', '2027-12-05', '2027-12-10', 3790.00, 'vienna.jpg'),
('ברצלונה', 'לגלות את יצירות גאודי, לטייל בשדרת הרמבלה וליהנות מחופים וממטבח קטלאני.', '2028-01-16', '2028-01-22', 4199.90, 'barcelona.jpg'),
('אמסטרדם', 'לשוט בתעלות, לבקר במוזיאונים ולגלות רחובות ציוריים ושווקים מקומיים.', '2028-03-10', '2028-03-16', 4490.00, 'amsterdam.jpg'),
('ליסבון', 'לטייל בסמטאות צבעוניות, לנסוע בחשמליות עתיקות וליהנות מתצפיות ומאכלים מקומיים.', '2028-04-14', '2028-04-20', 3899.90, 'lisbon.jpg'),
('בודפשט', 'לגלות את גדות הדנובה, לבקר במרחצאות חמים וליהנות ממבנים היסטוריים ומאוכל הונגרי.', '2028-05-12', '2028-05-18', 3490.00, 'budapest.jpg'),
('אתונה', 'לבקר באקרופוליס, לטייל בשכונות העתיקות וליהנות מטברנות ומהמטבח היווני.', '2028-06-09', '2028-06-15', 3699.90, 'athens.jpg');

UPDATE vacations
SET continent = 'europe'
WHERE continent IS NULL
  AND image_filename IN (
    'crete.jpg', 'madrid.jpg', 'rome.jpg', 'paris.jpg',
    'london.jpg', 'prague.jpg', 'vienna.jpg', 'barcelona.jpg',
    'amsterdam.jpg', 'lisbon.jpg', 'budapest.jpg', 'athens.jpg'
  );
