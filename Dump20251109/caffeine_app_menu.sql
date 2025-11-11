-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: caffeine_app
-- ------------------------------------------------------
-- Server version	8.0.43

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `menu`
--

DROP TABLE IF EXISTS `menu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menu` (
  `menu_id` int NOT NULL AUTO_INCREMENT,
  `brand_id` int NOT NULL,
  `menu_name` varchar(100) NOT NULL,
  `category` enum('coffee','decaf') NOT NULL,
  `size` enum('small','regular','large') NOT NULL,
  `caffeine_mg` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`menu_id`),
  KEY `idx_brand_id` (`brand_id`),
  CONSTRAINT `fk_menu_brand` FOREIGN KEY (`brand_id`) REFERENCES `brand` (`brand_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=32 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menu`
--

LOCK TABLES `menu` WRITE;
/*!40000 ALTER TABLE `menu` DISABLE KEYS */;
INSERT INTO `menu` VALUES (1,1,'아메리카노','coffee','regular',200),(2,1,'아메리카노','coffee','large',291),(3,1,'카페라떼','coffee','regular',199),(4,1,'카페라떼','coffee','large',347),(5,1,'에스프레소','coffee','regular',105),(6,1,'아메리카노','decaf','regular',11),(7,1,'아메리카노','decaf','large',13),(8,1,'카페라떼','decaf','regular',10),(9,1,'카페라떼','decaf','large',17),(10,2,'아메리카노','coffee','small',150),(11,2,'아메리카노','coffee','regular',225),(12,2,'아메리카노','coffee','large',300),(13,2,'카페라떼','coffee','small',73),(14,2,'카페라떼','coffee','regular',150),(15,2,'카페라떼','coffee','large',160),(16,2,'에스프레소','coffee','small',75),(17,2,'아메리카노','decaf','small',10),(18,2,'아메리카노','decaf','regular',15),(19,2,'아메리카노','decaf','large',20),(20,2,'카페라떼','decaf','small',5),(21,2,'카페라떼','decaf','regular',9),(22,2,'카페라떼','decaf','large',14),(23,3,'아메리카노','coffee','regular',152),(24,3,'아메리카노','coffee','large',312),(25,3,'카페라떼','coffee','regular',153),(26,3,'콜드브루','coffee','regular',85),(27,3,'에스프레소','coffee','regular',156),(28,3,'아메리카노','decaf','regular',9),(29,3,'아메리카노','decaf','large',18),(30,3,'카페라떼','decaf','regular',8),(31,3,'콜드브루','decaf','regular',5);
/*!40000 ALTER TABLE `menu` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-11-11 14:41:54
