-- MySQL dump 10.13  Distrib 8.4.13, for Linux (x86_64)
--
-- Host: localhost    Database: vacation_system
-- ------------------------------------------------------
-- Server version	8.4.13

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `vacation_system`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `vacation_system` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `vacation_system`;

--
-- Table structure for table `likes`
--

DROP TABLE IF EXISTS `likes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `likes` (
  `user_id` int NOT NULL,
  `vacation_id` int NOT NULL,
  PRIMARY KEY (`user_id`,`vacation_id`),
  KEY `vacation_id` (`vacation_id`),
  CONSTRAINT `likes_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `likes_ibfk_2` FOREIGN KEY (`vacation_id`) REFERENCES `vacations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('admin','user') NOT NULL DEFAULT 'user',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `vacations`
--

DROP TABLE IF EXISTS `vacations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vacations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `destination` varchar(100) NOT NULL,
  `continent` varchar(30) DEFAULT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `description` text NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `image_filename` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `vacations_chk_1` CHECK (((`price` >= 0) and (`price` <= 10000))),
  CONSTRAINT `vacations_chk_2` CHECK ((`end_date` >= `start_date`))
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-28 10:43:48
-- MySQL dump 10.13  Distrib 8.4.13, for Linux (x86_64)
--
-- Host: localhost    Database: vacation_system
-- ------------------------------------------------------
-- Server version	8.4.13

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Dumping data for table `vacations`
--

LOCK TABLES `vacations` WRITE;
/*!40000 ALTER TABLE `vacations` DISABLE KEYS */;
INSERT INTO `vacations` VALUES (1,'כרתים','europe','2027-06-15','2027-06-22','להתהלך על טיילת שנמשכת לאורך הים, ליהנות מטברנות, מאוכל טוב וממזג אוויר נהדר.',3499.90,'crete.jpg','2026-12-28 09:39:14','2026-12-28 09:39:14'),(2,'מדריד','europe','2027-07-10','2027-07-17','לגלות את הרחובות התוססים של מדריד, לבקר במוזיאונים מרשימים וליהנות מטאפאס, משווקים ומחיי לילה עשירים.',4299.90,'madrid.jpg','2026-12-28 09:39:14','2026-12-28 09:39:14'),(3,'רומא','europe','2027-08-05','2027-08-11','לגלות את הקולוסיאום, לטייל בין כיכרות היסטוריות וליהנות מהמטבח האיטלקי.',4590.00,'rome.jpg','2026-12-28 09:39:14','2026-12-28 09:39:14'),(4,'פריז','europe','2027-09-12','2027-09-18','לבקר במגדל אייפל, לשוט על נהר הסן וליהנות ממוזיאונים, בתי קפה ומאפים צרפתיים.',5199.90,'paris.jpg','2026-12-28 09:39:14','2026-12-28 09:39:14'),(5,'לונדון','europe','2027-10-03','2027-10-09','לטייל לאורך התמזה, לבקר באתרים המלכותיים ולגלות שווקים, מוזיאונים ומופעים.',5490.00,'london.jpg','2026-12-28 09:39:14','2026-12-28 09:39:14'),(6,'פראג','europe','2027-11-07','2027-11-12','לשוטט בעיר העתיקה, לחצות את גשר קארל וליהנות מהאדריכלות ומהאווירה הקסומה.',3299.90,'prague.jpg','2026-12-28 09:39:14','2026-12-28 09:39:14'),(7,'וינה','europe','2027-12-05','2027-12-10','לבקר בארמונות מפוארים, ליהנות ממוזיקה קלאסית ולטעום עוגות בבתי קפה מסורתיים.',3790.00,'vienna.jpg','2026-12-28 09:39:14','2026-12-28 09:39:14'),(8,'ברצלונה','europe','2028-01-16','2028-01-22','לגלות את יצירות גאודי, לטייל בשדרת הרמבלה וליהנות מחופים וממטבח קטלאני.',4199.90,'barcelona.jpg','2026-12-28 09:39:14','2026-12-28 09:39:14'),(9,'אמסטרדם','europe','2028-03-10','2028-03-16','לשוט בתעלות, לבקר במוזיאונים ולגלות רחובות ציוריים ושווקים מקומיים.',4490.00,'amsterdam.jpg','2026-12-28 09:39:14','2026-12-28 09:39:14'),(10,'ליסבון','europe','2028-04-14','2028-04-20','לטייל בסמטאות צבעוניות, לנסוע בחשמליות עתיקות וליהנות מתצפיות ומאכלים מקומיים.',3899.90,'lisbon.jpg','2026-12-28 09:39:14','2026-12-28 09:39:14'),(11,'בודפשט','europe','2028-05-12','2028-05-18','לגלות את גדות הדנובה, לבקר במרחצאות חמים וליהנות ממבנים היסטוריים ומאוכל הונגרי.',3490.00,'budapest.jpg','2026-12-28 09:39:14','2026-12-28 09:39:14'),(12,'אתונה','europe','2028-06-09','2028-06-15','לבקר באקרופוליס, לטייל בשכונות העתיקות וליהנות מטברנות ומהמטבח היווני.',3699.90,'athens.jpg','2026-12-28 09:39:14','2026-12-28 09:39:14');
/*!40000 ALTER TABLE `vacations` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-28 10:43:48
