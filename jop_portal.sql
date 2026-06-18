-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: localhost    Database: job_portal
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
-- Table structure for table `applications`
--

DROP TABLE IF EXISTS `applications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `applications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `job_id` int NOT NULL,
  `candidate_id` int NOT NULL,
  `status` enum('applied','shortlisted','rejected','hired') DEFAULT 'applied',
  `applied_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_application` (`job_id`,`candidate_id`),
  KEY `idx_applications_status` (`status`),
  KEY `idx_applications_candidate` (`candidate_id`),
  KEY `idx_applications_job` (`job_id`),
  CONSTRAINT `fk_applications_candidate` FOREIGN KEY (`candidate_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_applications_job` FOREIGN KEY (`job_id`) REFERENCES `jobs` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `applications`
--

LOCK TABLES `applications` WRITE;
/*!40000 ALTER TABLE `applications` DISABLE KEYS */;
INSERT INTO `applications` VALUES (5,4,12,'shortlisted','2026-06-01 05:37:03');
/*!40000 ALTER TABLE `applications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `candidate_documents`
--

DROP TABLE IF EXISTS `candidate_documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `candidate_documents` (
  `id` int NOT NULL AUTO_INCREMENT,
  `candidate_id` int NOT NULL,
  `document_type` enum('resume','id_proof','certificate') NOT NULL,
  `document_url` varchar(255) DEFAULT NULL,
  `uploaded_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_candidate_doc_type` (`candidate_id`,`document_type`),
  CONSTRAINT `fk_candidate_documents` FOREIGN KEY (`candidate_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `candidate_documents`
--

LOCK TABLES `candidate_documents` WRITE;
/*!40000 ALTER TABLE `candidate_documents` DISABLE KEYS */;
INSERT INTO `candidate_documents` VALUES (1,3,'resume','rohan_resume.pdf','2026-01-23 10:54:47'),(2,3,'id_proof','rohan_aadhar.pdf','2026-01-23 10:54:47'),(3,3,'certificate','rohan_degree.pdf','2026-01-23 10:54:47'),(4,5,'resume','aman_resume.pdf','2026-01-23 10:54:47'),(5,5,'id_proof','aman_aadhar.pdf','2026-01-23 10:54:47'),(6,3,'id_proof','1769505861759-650275403.jpeg','2026-01-27 09:24:21'),(7,3,'certificate','1769505861766-516188047.jpeg','2026-01-27 09:24:21'),(8,3,'resume','1769505861772-976973396.png','2026-01-27 09:24:21'),(9,3,'resume','1780169523795-538042623.pdf','2026-05-30 19:32:03'),(10,3,'id_proof','1780169523798-628405911.pdf','2026-05-30 19:32:03'),(16,12,'resume','1780813245055-937930937.jpeg','2026-06-07 06:20:45');
/*!40000 ALTER TABLE `candidate_documents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `candidate_skills`
--

DROP TABLE IF EXISTS `candidate_skills`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `candidate_skills` (
  `candidate_id` int NOT NULL,
  `skill_id` int NOT NULL,
  `years_exp` tinyint unsigned DEFAULT '0',
  `proficiency` enum('beginner','intermediate','advanced','expert') DEFAULT 'intermediate',
  PRIMARY KEY (`candidate_id`,`skill_id`),
  KEY `idx_cand_skills_skill` (`skill_id`),
  CONSTRAINT `fk_cand_skills_skill` FOREIGN KEY (`skill_id`) REFERENCES `skills` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_cand_skills_user` FOREIGN KEY (`candidate_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `candidate_skills`
--

LOCK TABLES `candidate_skills` WRITE;
/*!40000 ALTER TABLE `candidate_skills` DISABLE KEYS */;
INSERT INTO `candidate_skills` VALUES (3,1,0,'intermediate'),(3,6,0,'intermediate'),(5,4,1,'beginner'),(5,6,1,'beginner'),(12,1,0,'intermediate'),(12,6,0,'intermediate');
/*!40000 ALTER TABLE `candidate_skills` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `company`
--

DROP TABLE IF EXISTS `company`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `company` (
  `id` int NOT NULL AUTO_INCREMENT,
  `recruiter_id` int NOT NULL,
  `company_name` varchar(150) NOT NULL,
  `website` varchar(150) DEFAULT NULL,
  `location` varchar(150) DEFAULT NULL,
  `industry` varchar(100) DEFAULT NULL,
  `size_range` enum('1-10','11-50','51-200','201-500','500+') DEFAULT NULL,
  `logo` varchar(500) DEFAULT NULL,
  `registered_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_company_location` (`location`),
  KEY `fk_company_recruiter` (`recruiter_id`),
  CONSTRAINT `fk_company_recruiter` FOREIGN KEY (`recruiter_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `company`
--

LOCK TABLES `company` WRITE;
/*!40000 ALTER TABLE `company` DISABLE KEYS */;
INSERT INTO `company` VALUES (1,4,'tcs','https://www.tcs.com','tcs',NULL,NULL,'1780150535324-189107639.jpeg','2026-01-23 10:54:47');
/*!40000 ALTER TABLE `company` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `company_verification`
--

DROP TABLE IF EXISTS `company_verification`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `company_verification` (
  `id` int NOT NULL AUTO_INCREMENT,
  `company_id` int NOT NULL,
  `document_url` varchar(255) DEFAULT NULL,
  `status` enum('pending','approved','rejected') DEFAULT 'pending',
  `verified_at` timestamp NULL DEFAULT NULL,
  `verified_by` int DEFAULT NULL,
  `profile_status` enum('incomplete','pending_review','rejected','complete') NOT NULL DEFAULT 'pending_review',
  `rejection_reason` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_company_verification` (`company_id`),
  KEY `idx_cv_status` (`status`),
  KEY `fk_company_verification_admin` (`verified_by`),
  CONSTRAINT `fk_company_verification` FOREIGN KEY (`company_id`) REFERENCES `company` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_company_verification_admin` FOREIGN KEY (`verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `company_documents`
--

DROP TABLE IF EXISTS `company_documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `company_documents` (
  `id` int NOT NULL AUTO_INCREMENT,
  `company_id` int NOT NULL,
  `document_type` enum('registration','tax','address_proof') NOT NULL,
  `document_url` varchar(500) NOT NULL,
  `uploaded_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_company_documents_company` (`company_id`),
  KEY `idx_company_documents_type` (`document_type`),
  CONSTRAINT `fk_company_documents_company` FOREIGN KEY (`company_id`) REFERENCES `company` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `company_document_verification`
--

DROP TABLE IF EXISTS `company_document_verification`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `company_document_verification` (
  `id` int NOT NULL AUTO_INCREMENT,
  `document_id` int NOT NULL,
  `status` enum('pending','approved','rejected') DEFAULT 'pending',
  `verified_at` timestamp NULL DEFAULT NULL,
  `verified_by` int DEFAULT NULL,
  `rejection_reason` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_company_document_verification` (`document_id`),
  KEY `idx_cdv_status` (`status`),
  KEY `fk_company_document_verification_admin` (`verified_by`),
  CONSTRAINT `fk_company_document_verification` FOREIGN KEY (`document_id`) REFERENCES `company_documents` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_company_document_verification_admin` FOREIGN KEY (`verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `company_verification`
--

LOCK TABLES `company_verification` WRITE;
/*!40000 ALTER TABLE `company_verification` DISABLE KEYS */;
INSERT INTO `company_verification` VALUES (1,1,'1780150535328-900760754.jpeg','approved','2026-05-30 17:28:04',1,'complete',NULL);
/*!40000 ALTER TABLE `company_verification` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `document_verification`
--

DROP TABLE IF EXISTS `document_verification`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `document_verification` (
  `id` int NOT NULL AUTO_INCREMENT,
  `document_id` int NOT NULL,
  `status` enum('pending','approved','rejected') DEFAULT 'pending',
  `verified_at` timestamp NULL DEFAULT NULL,
  `verified_by` int DEFAULT NULL,
  `rejection_reason` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_dv_status` (`status`),
  KEY `fk_document_verification` (`document_id`),
  KEY `fk_document_verification_admin` (`verified_by`),
  CONSTRAINT `fk_document_verification` FOREIGN KEY (`document_id`) REFERENCES `candidate_documents` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_document_verification_admin` FOREIGN KEY (`verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `document_verification`
--

LOCK TABLES `document_verification` WRITE;
/*!40000 ALTER TABLE `document_verification` DISABLE KEYS */;
INSERT INTO `document_verification` VALUES (16,16,'pending',NULL,NULL,NULL);
/*!40000 ALTER TABLE `document_verification` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `job_categories`
--

DROP TABLE IF EXISTS `job_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_job_categories_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `job_categories`
--

LOCK TABLES `job_categories` WRITE;
/*!40000 ALTER TABLE `job_categories` DISABLE KEYS */;
INSERT INTO `job_categories` VALUES (1,'Backend Developer','Server-side development','2026-01-23 10:54:47'),(2,'Frontend Developer','Client-side development','2026-01-23 10:54:47'),(3,'Full Stack Developer','Frontend + Backend','2026-01-23 10:54:47'),(4,'UI/UX Designer','User interface and experience design','2026-01-23 10:54:47'),(5,'DevOps Engineer','CI/CD and cloud infrastructure management','2026-01-23 10:54:47'),(6,'Mobile App Developer','Android and iOS application development','2026-01-23 10:54:47'),(7,'Database Administrator','Database management and optimization','2026-01-23 10:54:47'),(8,'Software Tester','Manual and automated software testing','2026-01-23 10:54:47'),(9,'Cloud Engineer','Cloud services and deployment management','2026-01-23 10:54:47'),(10,'Cyber Security Analyst','Application and network security monitoring','2026-01-23 10:54:47');
/*!40000 ALTER TABLE `job_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `job_skills`
--

DROP TABLE IF EXISTS `job_skills`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_skills` (
  `job_id` int NOT NULL,
  `skill_id` int NOT NULL,
  `is_required` tinyint(1) DEFAULT '1',
  `proficiency` enum('beginner','intermediate','advanced','expert') DEFAULT 'intermediate',
  PRIMARY KEY (`job_id`,`skill_id`),
  KEY `idx_job_skills_skill` (`skill_id`),
  CONSTRAINT `fk_job_skills_job` FOREIGN KEY (`job_id`) REFERENCES `jobs` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_job_skills_skill` FOREIGN KEY (`skill_id`) REFERENCES `skills` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `job_skills`
--

LOCK TABLES `job_skills` WRITE;
/*!40000 ALTER TABLE `job_skills` DISABLE KEYS */;
INSERT INTO `job_skills` VALUES (1,1,1,'advanced'),(1,2,1,'intermediate'),(1,9,1,'intermediate'),(1,15,0,'beginner'),(2,4,1,'intermediate'),(2,6,1,'advanced'),(2,8,0,'intermediate'),(2,9,1,'intermediate'),(4,3,0,'beginner'),(4,9,1,'intermediate'),(5,1,1,'intermediate'),(5,2,1,'intermediate'),(5,6,1,'intermediate'),(5,15,1,'intermediate');
/*!40000 ALTER TABLE `job_skills` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jobs`
--

DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `jobs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `recruiter_id` int NOT NULL,
  `company_id` int NOT NULL,
  `category_id` int DEFAULT NULL,
  `title` varchar(150) NOT NULL,
  `description` text,
  `location` varchar(100) DEFAULT NULL,
  `job_type` varchar(50) DEFAULT NULL,
  `remote_type` enum('onsite','hybrid','remote') DEFAULT NULL,
  `experience_level` enum('entry','mid','senior','lead') DEFAULT NULL,
  `status` enum('pending','approved','rejected','active','inactive') DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `approved_at` timestamp NULL DEFAULT NULL,
  `approved_by` int DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `salary_min` decimal(10,2) DEFAULT NULL,
  `salary_max` decimal(10,2) DEFAULT NULL,
  `application_deadline` date DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_jobs_recruiter` (`recruiter_id`),
  KEY `fk_jobs_company` (`company_id`),
  KEY `fk_jobs_approved_by` (`approved_by`),
  KEY `idx_jobs_title` (`title`),
  KEY `idx_jobs_status` (`status`),
  KEY `idx_jobs_category` (`category_id`),
  KEY `idx_jobs_location` (`location`),
  KEY `idx_jobs_remote_type` (`remote_type`),
  KEY `idx_jobs_exp_level` (`experience_level`),
  KEY `idx_jobs_deadline` (`application_deadline`),
  KEY `idx_jobs_salary` (`salary_min`,`salary_max`),
  KEY `idx_jobs_search` (`status`,`location`,`category_id`,`job_type`),
  FULLTEXT KEY `ft_jobs_title_desc` (`title`,`description`),
  CONSTRAINT `fk_jobs_approved_by` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_jobs_category` FOREIGN KEY (`category_id`) REFERENCES `job_categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_jobs_company` FOREIGN KEY (`company_id`) REFERENCES `company` (`id`),
  CONSTRAINT `fk_jobs_recruiter` FOREIGN KEY (`recruiter_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jobs`
--

LOCK TABLES `jobs` WRITE;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
INSERT INTO `jobs` VALUES (1,4,1,1,'Java Backend Developer','Spring Boot REST APIs','Pune','Full-time',NULL,NULL,'active','2026-01-23 10:54:47','2026-05-30 17:23:01',1,NULL,30000.00,60000.00,'2026-06-28'),(2,4,1,3,'Full Stack Developer','React + Node.js','Remote','Full-time',NULL,NULL,'active','2026-01-23 10:54:47','2026-05-30 17:23:03',1,NULL,35000.00,70000.00,'2026-07-10'),(4,4,1,1,'data','kdsjb','skd','Full-time',NULL,NULL,'active','2026-02-01 10:33:49','2026-05-30 17:22:58',1,NULL,22222.00,333333.00,'2026-07-12'),(5,4,1,1,'java','swing','kolhapur','Contract','hybrid','mid','approved','2026-05-30 17:30:43','2026-06-01 05:30:29',1,NULL,25000.00,30000.00,'2026-06-30');
/*!40000 ALTER TABLE `jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `recruiter_verification`
--

DROP TABLE IF EXISTS `recruiter_verification`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `recruiter_verification` (
  `id` int NOT NULL AUTO_INCREMENT,
  `recruiter_id` int NOT NULL,
  `document_url` varchar(255) DEFAULT NULL,
  `status` enum('pending','approved','rejected') DEFAULT 'pending',
  `verified_at` timestamp NULL DEFAULT NULL,
  `verified_by` int DEFAULT NULL,
  `rejection_reason` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_rv_status` (`status`),
  KEY `fk_recruiter_verification` (`recruiter_id`),
  KEY `fk_recruiter_verification_admin` (`verified_by`),
  CONSTRAINT `fk_recruiter_verification` FOREIGN KEY (`recruiter_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_recruiter_verification_admin` FOREIGN KEY (`verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `recruiter_verification`
--

LOCK TABLES `recruiter_verification` WRITE;
/*!40000 ALTER TABLE `recruiter_verification` DISABLE KEYS */;
INSERT INTO `recruiter_verification` VALUES (1,4,'1769505861766-516188047.jpeg','approved','2026-01-29 04:25:02',1,NULL);
/*!40000 ALTER TABLE `recruiter_verification` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `saved_jobs`
--

DROP TABLE IF EXISTS `saved_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `saved_jobs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `candidate_id` int NOT NULL,
  `job_id` int NOT NULL,
  `saved_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_saved_job` (`candidate_id`,`job_id`),
  KEY `idx_saved_jobs_candidate` (`candidate_id`),
  KEY `idx_saved_jobs_job` (`job_id`),
  CONSTRAINT `fk_saved_jobs_candidate` FOREIGN KEY (`candidate_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_saved_jobs_job` FOREIGN KEY (`job_id`) REFERENCES `jobs` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `saved_jobs`
--

LOCK TABLES `saved_jobs` WRITE;
/*!40000 ALTER TABLE `saved_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `saved_jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `search_logs`
--

DROP TABLE IF EXISTS `search_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `search_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `keyword` varchar(255) DEFAULT NULL,
  `location` varchar(100) DEFAULT NULL,
  `category_id` int DEFAULT NULL,
  `skill_ids` json DEFAULT NULL,
  `result_count` int DEFAULT '0',
  `searched_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_search_logs_keyword` (`keyword`),
  KEY `idx_search_logs_user` (`user_id`),
  KEY `idx_search_logs_time` (`searched_at`),
  KEY `fk_search_logs_cat` (`category_id`),
  CONSTRAINT `fk_search_logs_cat` FOREIGN KEY (`category_id`) REFERENCES `job_categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_search_logs_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `search_logs`
--

LOCK TABLES `search_logs` WRITE;
/*!40000 ALTER TABLE `search_logs` DISABLE KEYS */;
INSERT INTO `search_logs` VALUES (1,NULL,'angukar',NULL,NULL,'[]',0,'2026-05-30 19:57:25'),(2,NULL,'angular',NULL,NULL,'[]',0,'2026-05-30 19:57:31'),(3,NULL,'java',NULL,NULL,'[]',0,'2026-05-30 19:57:38'),(4,NULL,NULL,NULL,NULL,NULL,0,'2026-05-31 14:47:27'),(5,NULL,NULL,NULL,NULL,'[\"13\", \"4\"]',0,'2026-05-31 14:47:48'),(6,NULL,NULL,NULL,NULL,'[\"4\"]',0,'2026-05-31 14:47:51'),(7,NULL,'Java Developer','Pune',1,'[1, 2]',12,'2026-05-31 14:53:58'),(8,NULL,'React','Remote',2,'[6, 8]',8,'2026-05-31 14:53:58'),(9,NULL,'Full Stack',NULL,3,'[4, 6]',15,'2026-05-31 14:53:58'),(10,NULL,'Node.js','Mumbai',NULL,'[4]',6,'2026-05-31 14:53:58'),(11,NULL,'MySQL DBA',NULL,7,'[9, 10]',4,'2026-05-31 14:53:58'),(12,NULL,NULL,NULL,NULL,NULL,0,'2026-05-31 15:07:34'),(13,NULL,NULL,NULL,NULL,NULL,0,'2026-05-31 15:08:41'),(14,NULL,NULL,NULL,NULL,NULL,0,'2026-05-31 18:12:53'),(15,NULL,'Java Backend Developer',NULL,NULL,NULL,0,'2026-05-31 18:14:03'),(16,NULL,NULL,NULL,1,NULL,0,'2026-06-01 04:55:09');
/*!40000 ALTER TABLE `search_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `skills`
--

DROP TABLE IF EXISTS `skills`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `skills` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(80) NOT NULL,
  `slug` varchar(80) NOT NULL,
  `category` varchar(60) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_skill_name` (`name`),
  UNIQUE KEY `uq_skill_slug` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `skills`
--

LOCK TABLES `skills` WRITE;
/*!40000 ALTER TABLE `skills` DISABLE KEYS */;
INSERT INTO `skills` VALUES (1,'Java','java','Backend','2026-05-30 07:02:08'),(2,'Spring Boot','spring-boot','Backend','2026-05-30 07:02:08'),(3,'Python','python','Backend','2026-05-30 07:02:08'),(4,'Node.js','nodejs','Backend','2026-05-30 07:02:08'),(5,'Laravel','laravel','Backend','2026-05-30 07:02:08'),(6,'React','react','Frontend','2026-05-30 07:02:08'),(7,'Vue.js','vuejs','Frontend','2026-05-30 07:02:08'),(8,'TypeScript','typescript','Frontend','2026-05-30 07:02:08'),(9,'MySQL','mysql','Database','2026-05-30 07:02:08'),(10,'PostgreSQL','postgresql','Database','2026-05-30 07:02:08'),(11,'MongoDB','mongodb','Database','2026-05-30 07:02:08'),(12,'Docker','docker','DevOps','2026-05-30 07:02:08'),(13,'AWS','aws','DevOps','2026-05-30 07:02:08'),(14,'Git','git','Tools','2026-05-30 07:02:08'),(15,'REST API','rest-api','Backend','2026-05-30 07:02:08'),(20,'angular','angular','frontend','2026-05-30 12:41:37'),(21,'Search Engine Optimization','search-engine-optimization','Frontend','2026-05-30 14:24:51');
/*!40000 ALTER TABLE `skills` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_profile`
--

DROP TABLE IF EXISTS `user_profile`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_profile` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `full_name` varchar(100) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `skills` text,
  `experience` text,
  `education` text,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `profile_status` enum('incomplete','pending_review','rejected','complete') NOT NULL DEFAULT 'incomplete',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_profile_user` (`user_id`),
  CONSTRAINT `fk_user_profile` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_profile`
--

LOCK TABLES `user_profile` WRITE;
/*!40000 ALTER TABLE `user_profile` DISABLE KEYS */;
INSERT INTO `user_profile` VALUES (1,1,'big boss','',NULL,NULL,NULL,'2026-01-09 08:12:50','incomplete'),(4,4,'recruiter','1234567899',NULL,NULL,NULL,'2026-06-07 07:14:19','incomplete'),(6,3,'Smoke Candidate 1780169523785','9876500000',NULL,'3 years in testing profile save flow','B.Tech Computer Science','2026-05-30 19:32:03','rejected'),(7,5,'Aman Verma','9123456789','React, Node.js','1 Year','BCA','2026-05-30 11:09:56','pending_review'),(9,10,NULL,NULL,NULL,NULL,NULL,'2026-05-29 09:23:59','incomplete'),(10,11,NULL,NULL,NULL,NULL,NULL,'2026-05-29 09:25:00','incomplete'),(11,12,'rutuja','9876500000',NULL,'3 years in testing profile save flow','B.Tech Computer Science','2026-06-01 09:10:56','incomplete'),(12,13,NULL,NULL,NULL,NULL,NULL,'2026-05-29 09:26:26','incomplete'),(13,14,NULL,NULL,NULL,NULL,NULL,'2026-05-29 09:26:49','incomplete'),(14,15,NULL,NULL,NULL,NULL,NULL,'2026-05-29 09:27:21','incomplete'),(15,16,NULL,NULL,NULL,NULL,NULL,'2026-05-29 09:28:05','incomplete'),(16,17,NULL,NULL,NULL,NULL,NULL,'2026-05-30 07:06:16','incomplete');
/*!40000 ALTER TABLE `user_profile` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('admin','recruiter','candidate') NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `last_login` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `idx_users_role` (`role`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin@gmail.com','$2b$10$L7/TwNdnNt12ZSTX8AIJz.q4OjRARCq6EnsE5gi6EYhXid/QDjTXu','admin',1,NULL,'2026-01-07 10:04:53'),(3,'candidate@gmail.com','$2b$10$3DfrtvjnDsj6a1.YpkUAvuS.vh5ixEKMr9rhIBNLjBnlHIfDc9dqS','candidate',1,NULL,'2026-01-19 11:12:02'),(4,'recruiter@gmail.com','$2b$10$rf9k9fSW2pFWm26At21GT.ObrAAlJ6c.SCorVW0ryapfSS2gjslVO','recruiter',1,NULL,'2026-01-22 07:51:03'),(5,'c2@gmail.com','$2b$10$NsU/BeA.usXKb2iowSPiWuRUzkyWehFinZQdjEfXbl1OJxghV1Wwi','candidate',1,NULL,'2026-01-22 07:52:37'),(10,'sanika@gmail.com','$2b$10$GQHd8S5E1r/KRwcCd0aQDuCkH.XCkm7ZzODEPD9pVMKL9chy/2xTK','recruiter',1,NULL,'2026-05-29 09:23:59'),(11,'geeta@gmail.com','$2b$10$JL7uXgG2RZ6vFiz0QgS.T.XFN.6257Zjle0/BQPDZCfT0ClyVZqYG','recruiter',1,NULL,'2026-05-29 09:25:00'),(12,'rutuja@gmail.com','$2b$10$k3dTHB/NPJJZOeeeDOL9k.lIi5pD/n669n9bzrPiVsKa0hyc2R7qG','candidate',1,NULL,'2026-05-29 09:25:37'),(13,'vaishnavi@gmail.com','$2b$10$0JsBM9j708QHxUZ4Odr9xedtHeo3ABfWAvuo6mORthK5XlXRyx6bG','candidate',1,NULL,'2026-05-29 09:26:26'),(14,'sagarpatil@gmail.com','$2b$10$IfER95s69044xAg/QkBgDu3XhrDH6exEZkyFUQrSrLtWW5DLVLup.','candidate',1,NULL,'2026-05-29 09:26:49'),(15,'pradnya@gmail.com','$2b$10$zewLKzfojQG.NGrBXcb3FuztPEQmxiMjBf4MaGeqhW2q/4ghZYvlu','candidate',1,NULL,'2026-05-29 09:27:21'),(16,'amol@gmail.com','$2b$10$AWlJ7S4sjhIDSA2gF0ZRReSJU34aOxxpFnGa6PydEG4/Iv5kgp4Ku','candidate',1,NULL,'2026-05-29 09:28:05'),(17,'yash@gmail.com','$2b$10$AdJGeYddFOX20CwK3A2yH.AOELjR8sLTewFg9GLgDiWD1gGu.oX16','recruiter',1,NULL,'2026-05-30 07:06:16');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-06-07 13:07:29
