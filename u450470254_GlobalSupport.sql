-- phpMyAdmin SQL Dump
-- version 5.2.2
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Oct 07, 2026 at 10:48 AM
-- Server version: 11.8.9-MariaDB-log
-- PHP Version: 7.2.34

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `u450470254_GlobalSupport`
--

-- --------------------------------------------------------

--
-- Table structure for table `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `cache`
--

INSERT INTO `cache` (`key`, `value`, `expiration`) VALUES
('laravel-cache-5c785c036466adea360111aa28563bfd556b5fba', 'i:1;', 1791290091),
('laravel-cache-5c785c036466adea360111aa28563bfd556b5fba:timer', 'i:1791290091;', 1791290091),
('laravel-cache-spatie.permission.cache', 'a:3:{s:5:\"alias\";a:4:{s:1:\"a\";s:2:\"id\";s:1:\"b\";s:4:\"name\";s:1:\"c\";s:10:\"guard_name\";s:1:\"r\";s:5:\"roles\";}s:11:\"permissions\";a:33:{i:0;a:4:{s:1:\"a\";i:1;s:1:\"b\";s:14:\"dashboard.view\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:6:{i:0;i:1;i:1;i:2;i:2;i:3;i:3;i:4;i:4;i:5;i:5;i:6;}}i:1;a:4:{s:1:\"a\";i:2;s:1:\"b\";s:10:\"users.view\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:1:{i:0;i:1;}}i:2;a:4:{s:1:\"a\";i:3;s:1:\"b\";s:12:\"users.create\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:1:{i:0;i:1;}}i:3;a:4:{s:1:\"a\";i:4;s:1:\"b\";s:10:\"users.edit\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:1:{i:0;i:1;}}i:4;a:4:{s:1:\"a\";i:5;s:1:\"b\";s:12:\"users.delete\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:1:{i:0;i:1;}}i:5;a:4:{s:1:\"a\";i:6;s:1:\"b\";s:10:\"roles.view\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:1:{i:0;i:1;}}i:6;a:4:{s:1:\"a\";i:7;s:1:\"b\";s:12:\"roles.create\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:1:{i:0;i:1;}}i:7;a:4:{s:1:\"a\";i:8;s:1:\"b\";s:10:\"roles.edit\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:1:{i:0;i:1;}}i:8;a:4:{s:1:\"a\";i:9;s:1:\"b\";s:12:\"roles.delete\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:1:{i:0;i:1;}}i:9;a:4:{s:1:\"a\";i:10;s:1:\"b\";s:17:\"participants.view\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:6:{i:0;i:1;i:1;i:2;i:2;i:3;i:3;i:4;i:4;i:5;i:5;i:6;}}i:10;a:4:{s:1:\"a\";i:11;s:1:\"b\";s:19:\"participants.create\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:3:{i:0;i:1;i:1;i:2;i:2;i:3;}}i:11;a:4:{s:1:\"a\";i:12;s:1:\"b\";s:17:\"participants.edit\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:2:{i:0;i:1;i:1;i:3;}}i:12;a:4:{s:1:\"a\";i:13;s:1:\"b\";s:19:\"participants.delete\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:1:{i:0;i:1;}}i:13;a:4:{s:1:\"a\";i:14;s:1:\"b\";s:18:\"organizations.view\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:3:{i:0;i:1;i:1;i:2;i:2;i:3;}}i:14;a:4:{s:1:\"a\";i:15;s:1:\"b\";s:20:\"organizations.create\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:2:{i:0;i:1;i:1;i:2;}}i:15;a:4:{s:1:\"a\";i:16;s:1:\"b\";s:18:\"organizations.edit\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:2:{i:0;i:1;i:1;i:2;}}i:16;a:4:{s:1:\"a\";i:17;s:1:\"b\";s:20:\"organizations.delete\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:1:{i:0;i:1;}}i:17;a:4:{s:1:\"a\";i:18;s:1:\"b\";s:14:\"companies.view\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:3:{i:0;i:1;i:1;i:2;i:2;i:3;}}i:18;a:4:{s:1:\"a\";i:19;s:1:\"b\";s:16:\"companies.create\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:2:{i:0;i:1;i:1;i:2;}}i:19;a:4:{s:1:\"a\";i:20;s:1:\"b\";s:14:\"companies.edit\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:2:{i:0;i:1;i:1;i:2;}}i:20;a:4:{s:1:\"a\";i:21;s:1:\"b\";s:16:\"companies.delete\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:1:{i:0;i:1;}}i:21;a:4:{s:1:\"a\";i:22;s:1:\"b\";s:14:\"documents.view\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:5:{i:0;i:1;i:1;i:2;i:2;i:3;i:3;i:5;i:4;i:6;}}i:22;a:4:{s:1:\"a\";i:23;s:1:\"b\";s:16:\"documents.create\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:3:{i:0;i:1;i:1;i:2;i:2;i:3;}}i:23;a:4:{s:1:\"a\";i:24;s:1:\"b\";s:14:\"documents.edit\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:3:{i:0;i:1;i:1;i:2;i:2;i:3;}}i:24;a:4:{s:1:\"a\";i:25;s:1:\"b\";s:16:\"documents.delete\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:2:{i:0;i:1;i:1;i:2;}}i:25;a:4:{s:1:\"a\";i:26;s:1:\"b\";s:13:\"settings.view\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:2:{i:0;i:1;i:1;i:2;}}i:26;a:4:{s:1:\"a\";i:27;s:1:\"b\";s:13:\"settings.edit\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:1:{i:0;i:1;}}i:27;a:4:{s:1:\"a\";i:28;s:1:\"b\";s:17:\"sidebar.dashboard\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:4:{i:0;i:1;i:1;i:2;i:2;i:3;i:3;i:5;}}i:28;a:4:{s:1:\"a\";i:29;s:1:\"b\";s:20:\"sidebar.participants\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:4:{i:0;i:1;i:1;i:2;i:2;i:3;i:3;i:5;}}i:29;a:4:{s:1:\"a\";i:30;s:1:\"b\";s:17:\"sidebar.documents\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:3:{i:0;i:1;i:1;i:2;i:2;i:3;}}i:30;a:4:{s:1:\"a\";i:31;s:1:\"b\";s:21:\"sidebar.organizations\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:3:{i:0;i:1;i:1;i:2;i:2;i:3;}}i:31;a:4:{s:1:\"a\";i:32;s:1:\"b\";s:13:\"sidebar.users\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:1:{i:0;i:1;}}i:32;a:4:{s:1:\"a\";i:33;s:1:\"b\";s:21:\"participants.view.all\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:2:{i:0;i:1;i:1;i:2;}}}s:5:\"roles\";a:6:{i:0;a:3:{s:1:\"a\";i:1;s:1:\"b\";s:11:\"Super Admin\";s:1:\"c\";s:3:\"web\";}i:1;a:3:{s:1:\"a\";i:2;s:1:\"b\";s:5:\"Admin\";s:1:\"c\";s:3:\"web\";}i:2;a:3:{s:1:\"a\";i:3;s:1:\"b\";s:7:\"Manager\";s:1:\"c\";s:3:\"web\";}i:3;a:3:{s:1:\"a\";i:4;s:1:\"b\";s:4:\"teem\";s:1:\"c\";s:3:\"web\";}i:4;a:3:{s:1:\"a\";i:5;s:1:\"b\";s:4:\"Team\";s:1:\"c\";s:3:\"web\";}i:5;a:3:{s:1:\"a\";i:6;s:1:\"b\";s:4:\"User\";s:1:\"c\";s:3:\"web\";}}}', 1791372930),
('vapi-industries-association-cache-5c785c036466adea360111aa28563bfd556b5fba', 'i:1;', 1791291356),
('vapi-industries-association-cache-5c785c036466adea360111aa28563bfd556b5fba:timer', 'i:1791291356;', 1791291356),
('vapi-industries-association-cache-spatie.permission.cache', 'a:3:{s:5:\"alias\";a:4:{s:1:\"a\";s:2:\"id\";s:1:\"b\";s:4:\"name\";s:1:\"c\";s:10:\"guard_name\";s:1:\"r\";s:5:\"roles\";}s:11:\"permissions\";a:33:{i:0;a:4:{s:1:\"a\";i:1;s:1:\"b\";s:14:\"dashboard.view\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:6:{i:0;i:1;i:1;i:2;i:2;i:3;i:3;i:4;i:4;i:5;i:5;i:6;}}i:1;a:4:{s:1:\"a\";i:2;s:1:\"b\";s:10:\"users.view\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:2:{i:0;i:1;i:1;i:2;}}i:2;a:4:{s:1:\"a\";i:3;s:1:\"b\";s:12:\"users.create\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:2:{i:0;i:1;i:1;i:2;}}i:3;a:4:{s:1:\"a\";i:4;s:1:\"b\";s:10:\"users.edit\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:2:{i:0;i:1;i:1;i:2;}}i:4;a:4:{s:1:\"a\";i:5;s:1:\"b\";s:12:\"users.delete\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:1:{i:0;i:1;}}i:5;a:4:{s:1:\"a\";i:6;s:1:\"b\";s:10:\"roles.view\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:1:{i:0;i:1;}}i:6;a:4:{s:1:\"a\";i:7;s:1:\"b\";s:12:\"roles.create\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:1:{i:0;i:1;}}i:7;a:4:{s:1:\"a\";i:8;s:1:\"b\";s:10:\"roles.edit\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:1:{i:0;i:1;}}i:8;a:4:{s:1:\"a\";i:9;s:1:\"b\";s:12:\"roles.delete\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:1:{i:0;i:1;}}i:9;a:4:{s:1:\"a\";i:10;s:1:\"b\";s:17:\"participants.view\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:6:{i:0;i:1;i:1;i:2;i:2;i:3;i:3;i:4;i:4;i:5;i:5;i:6;}}i:10;a:4:{s:1:\"a\";i:11;s:1:\"b\";s:19:\"participants.create\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:3:{i:0;i:1;i:1;i:2;i:2;i:3;}}i:11;a:4:{s:1:\"a\";i:12;s:1:\"b\";s:17:\"participants.edit\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:3:{i:0;i:1;i:1;i:2;i:2;i:3;}}i:12;a:4:{s:1:\"a\";i:13;s:1:\"b\";s:19:\"participants.delete\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:2:{i:0;i:1;i:1;i:2;}}i:13;a:4:{s:1:\"a\";i:14;s:1:\"b\";s:18:\"organizations.view\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:3:{i:0;i:1;i:1;i:2;i:2;i:3;}}i:14;a:4:{s:1:\"a\";i:15;s:1:\"b\";s:20:\"organizations.create\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:2:{i:0;i:1;i:1;i:2;}}i:15;a:4:{s:1:\"a\";i:16;s:1:\"b\";s:18:\"organizations.edit\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:2:{i:0;i:1;i:1;i:2;}}i:16;a:4:{s:1:\"a\";i:17;s:1:\"b\";s:20:\"organizations.delete\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:1:{i:0;i:1;}}i:17;a:4:{s:1:\"a\";i:18;s:1:\"b\";s:14:\"companies.view\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:3:{i:0;i:1;i:1;i:2;i:2;i:3;}}i:18;a:4:{s:1:\"a\";i:19;s:1:\"b\";s:16:\"companies.create\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:2:{i:0;i:1;i:1;i:2;}}i:19;a:4:{s:1:\"a\";i:20;s:1:\"b\";s:14:\"companies.edit\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:2:{i:0;i:1;i:1;i:2;}}i:20;a:4:{s:1:\"a\";i:21;s:1:\"b\";s:16:\"companies.delete\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:1:{i:0;i:1;}}i:21;a:4:{s:1:\"a\";i:22;s:1:\"b\";s:14:\"documents.view\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:5:{i:0;i:1;i:1;i:2;i:2;i:3;i:3;i:5;i:4;i:6;}}i:22;a:4:{s:1:\"a\";i:23;s:1:\"b\";s:16:\"documents.create\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:3:{i:0;i:1;i:1;i:2;i:2;i:3;}}i:23;a:4:{s:1:\"a\";i:24;s:1:\"b\";s:14:\"documents.edit\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:3:{i:0;i:1;i:1;i:2;i:2;i:3;}}i:24;a:4:{s:1:\"a\";i:25;s:1:\"b\";s:16:\"documents.delete\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:2:{i:0;i:1;i:1;i:2;}}i:25;a:4:{s:1:\"a\";i:26;s:1:\"b\";s:13:\"settings.view\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:2:{i:0;i:1;i:1;i:2;}}i:26;a:4:{s:1:\"a\";i:27;s:1:\"b\";s:13:\"settings.edit\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:1:{i:0;i:1;}}i:27;a:4:{s:1:\"a\";i:28;s:1:\"b\";s:17:\"sidebar.dashboard\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:4:{i:0;i:1;i:1;i:2;i:2;i:3;i:3;i:5;}}i:28;a:4:{s:1:\"a\";i:29;s:1:\"b\";s:20:\"sidebar.participants\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:4:{i:0;i:1;i:1;i:2;i:2;i:3;i:3;i:5;}}i:29;a:4:{s:1:\"a\";i:30;s:1:\"b\";s:17:\"sidebar.documents\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:3:{i:0;i:1;i:1;i:2;i:2;i:3;}}i:30;a:4:{s:1:\"a\";i:31;s:1:\"b\";s:21:\"sidebar.organizations\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:3:{i:0;i:1;i:1;i:2;i:2;i:3;}}i:31;a:4:{s:1:\"a\";i:32;s:1:\"b\";s:13:\"sidebar.users\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:2:{i:0;i:1;i:1;i:2;}}i:32;a:4:{s:1:\"a\";i:33;s:1:\"b\";s:21:\"participants.view.all\";s:1:\"c\";s:3:\"web\";s:1:\"r\";a:2:{i:0;i:1;i:1;i:2;}}}s:5:\"roles\";a:6:{i:0;a:3:{s:1:\"a\";i:1;s:1:\"b\";s:11:\"Super Admin\";s:1:\"c\";s:3:\"web\";}i:1;a:3:{s:1:\"a\";i:2;s:1:\"b\";s:5:\"Admin\";s:1:\"c\";s:3:\"web\";}i:2;a:3:{s:1:\"a\";i:3;s:1:\"b\";s:7:\"Manager\";s:1:\"c\";s:3:\"web\";}i:3;a:3:{s:1:\"a\";i:4;s:1:\"b\";s:4:\"teem\";s:1:\"c\";s:3:\"web\";}i:4;a:3:{s:1:\"a\";i:5;s:1:\"b\";s:4:\"Team\";s:1:\"c\";s:3:\"web\";}i:5;a:3:{s:1:\"a\";i:6;s:1:\"b\";s:4:\"User\";s:1:\"c\";s:3:\"web\";}}}', 1791378514);

-- --------------------------------------------------------

--
-- Table structure for table `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `companies`
--

CREATE TABLE `companies` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(200) NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `companies`
--

INSERT INTO `companies` (`id`, `name`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Solaris Techno', 1, '2026-09-09 05:41:13', '2026-09-09 05:41:13'),
(2, 'Global support', 1, '2026-09-09 16:18:04', '2026-09-09 16:18:04'),
(3, 'R3 Crop Care Private Limitef', 1, '2026-09-09 23:06:50', '2026-09-09 23:06:50'),
(4, 'Viaan Steel Works & Fabrication LLP', 1, '2026-09-09 23:08:05', '2026-09-09 23:08:05'),
(5, 'Asha Color Dispersions Pvt Ltd', 1, '2026-09-09 23:08:22', '2026-09-09 23:08:22'),
(6, 'S K Pharma machinery pvt Ltd', 1, '2026-09-09 23:10:05', '2026-09-09 23:10:05'),
(7, 'Panna International', 1, '2026-09-09 23:10:10', '2026-09-09 23:10:10'),
(8, 'PG ENTERPRISE', 1, '2026-09-09 23:11:46', '2026-09-09 23:11:46'),
(9, 'Mrida Greens & Development pvt. Ltd.', 1, '2026-09-09 23:13:08', '2026-09-09 23:13:08'),
(10, 'Aarti industries Ltd', 1, '2026-09-09 23:14:52', '2026-09-09 23:14:52'),
(11, 'Demosha Chemicals Pvt Ltd', 1, '2026-09-09 23:16:26', '2026-09-09 23:16:26'),
(12, 'Meril life sciences pvt ltd', 1, '2026-09-09 23:16:30', '2026-09-09 23:16:30'),
(13, 'MERIL LIFE SCIENCES PVT. LTD.', 1, '2026-09-09 23:16:35', '2026-09-09 23:16:35'),
(14, 'Asha Cellulose (I) Pvt. Ltd.', 1, '2026-09-09 23:17:04', '2026-09-09 23:17:04'),
(15, 'Cropnosys India private limited', 1, '2026-09-09 23:17:52', '2026-09-09 23:17:52'),
(16, 'Atul limited', 1, '2026-09-09 23:17:59', '2026-09-09 23:17:59'),
(17, 'Midmark India Pvt Ltd', 1, '2026-09-09 23:18:53', '2026-09-09 23:18:53'),
(18, 'Penta automation systems pvt ltd', 1, '2026-09-09 23:20:51', '2026-09-09 23:20:51'),
(19, 'R. D. Desai and Associates', 1, '2026-09-09 23:21:56', '2026-09-09 23:21:56'),
(20, 'Macleods Pharmaceuticals Limited', 1, '2026-09-09 23:23:43', '2026-09-09 23:23:43'),
(21, 'Ganesh Polychem Ltd, Vapi', 1, '2026-09-09 23:24:29', '2026-09-09 23:24:29'),
(22, 'Avion exim pvt.ltd', 1, '2026-09-09 23:25:22', '2026-09-09 23:25:22'),
(23, 'Senador Laboratories Private Limited Sarigam', 1, '2026-09-09 23:25:29', '2026-09-09 23:25:29'),
(24, 'Sarna chemical Pvt Ltd', 1, '2026-09-09 23:25:34', '2026-09-09 23:25:34'),
(25, 'NR Agarwal Industries Limited', 1, '2026-09-09 23:25:57', '2026-09-09 23:25:57'),
(26, 'Ganesh Polychem Limited', 1, '2026-09-09 23:26:14', '2026-09-09 23:26:14'),
(27, 'Sheela Foam Limited', 1, '2026-09-09 23:26:42', '2026-09-09 23:26:42'),
(28, 'Modison Limited', 1, '2026-09-09 23:28:42', '2026-09-09 23:28:42'),
(29, 'Sarna chemical private Limited', 1, '2026-09-09 23:29:20', '2026-09-09 23:29:20'),
(30, 'Welspun Living Ltd', 1, '2026-09-09 23:29:29', '2026-09-09 23:29:29'),
(31, 'Anarock property consultant Pvt Ltd.', 1, '2026-09-09 23:30:49', '2026-09-09 23:30:49'),
(32, 'HARISH TEXTILE ENGINEERS LIMITED', 1, '2026-09-09 23:31:53', '2026-09-09 23:31:53'),
(33, 'JK Maini Precision Technology Ltd', 1, '2026-09-09 23:31:57', '2026-09-09 23:31:57'),
(34, 'Bayer Vapi Pvt Ltd', 1, '2026-09-09 23:32:15', '2026-09-09 23:32:15'),
(35, 'Gayatri Distributors', 1, '2026-09-09 23:32:43', '2026-09-09 23:32:43'),
(36, 'Eagle chemical works', 1, '2026-09-09 23:32:59', '2026-09-09 23:32:59'),
(37, 'KRUPA CHATON MFG. CO. PVT. LTD.', 1, '2026-09-09 23:33:59', '2026-09-09 23:33:59'),
(38, 'Rudra Metals', 1, '2026-09-09 23:34:54', '2026-09-09 23:34:54'),
(39, 'Bayer Vapi Private Limited', 1, '2026-09-09 23:35:34', '2026-09-09 23:35:34'),
(40, 'Colortek (India) Pvt.Ltd', 1, '2026-09-09 23:36:08', '2026-09-09 23:36:08'),
(41, 'BAYER Vapi Pvt Ltd Vapi', 1, '2026-09-09 23:36:47', '2026-09-09 23:36:47'),
(42, 'Redkiwi Graphics', 1, '2026-09-09 23:39:24', '2026-09-09 23:39:24'),
(43, 'Daniel Fashions Processors', 1, '2026-09-09 23:42:54', '2026-09-09 23:42:54'),
(44, 'Jeekay enterprises', 1, '2026-09-09 23:44:33', '2026-09-09 23:44:33'),
(45, 'Archian Foods India Private Limited', 1, '2026-09-09 23:44:45', '2026-09-09 23:44:45'),
(46, 'Hemani intermediate pvt LTD', 1, '2026-09-09 23:44:56', '2026-09-09 23:44:56'),
(47, 'HEMANI chemiorganic pvt Ltd', 1, '2026-09-09 23:47:56', '2026-09-09 23:47:56'),
(48, 'Ideal dye chem industries', 1, '2026-09-09 23:50:20', '2026-09-09 23:50:20'),
(49, 'Krigler Fragrance Pvt Ltd', 1, '2026-09-09 23:52:22', '2026-09-09 23:52:22'),
(50, 'Ideal dyechem industries', 1, '2026-09-09 23:52:24', '2026-09-09 23:52:24'),
(51, 'INDUSTRIAL BOILERS LTD.', 1, '2026-09-09 23:52:34', '2026-09-09 23:52:34'),
(52, 'Hindustan pencils pvt ltd', 1, '2026-09-09 23:53:20', '2026-09-09 23:53:20'),
(53, 'Supreme Nonwoven Industries Private Limited', 1, '2026-09-09 23:53:28', '2026-09-09 23:53:28'),
(54, 'SALONI PAPER MACHINES PVT LTD', 1, '2026-09-09 23:54:20', '2026-09-09 23:54:20'),
(55, 'Grauer & Weil (India) Limited', 1, '2026-09-09 23:56:19', '2026-09-09 23:56:19'),
(56, 'Hemani chemicals pvt ltd', 1, '2026-09-09 23:56:48', '2026-09-09 23:56:48'),
(57, 'Welspun', 1, '2026-09-09 23:57:11', '2026-09-09 23:57:11'),
(58, 'Mrida Greens & Development Pvt Ltd', 1, '2026-09-09 23:58:05', '2026-09-09 23:58:05'),
(59, 'Supreme Treon Private Limited', 1, '2026-09-09 23:58:41', '2026-09-09 23:58:41'),
(60, 'Arsh Fashions Pvt Ltd', 1, '2026-09-10 00:00:09', '2026-09-10 00:00:09'),
(61, 'Grauer and Weil (I) Ltd', 1, '2026-09-10 00:01:11', '2026-09-10 00:01:11'),
(62, 'PATEL ENGINEERS', 1, '2026-09-10 00:02:01', '2026-09-10 00:02:01'),
(63, 'Rajrudram Automotive Private Limited', 1, '2026-09-10 00:03:50', '2026-09-10 00:03:50'),
(64, 'Seeba Industries Pvt. Ltd.', 1, '2026-09-10 00:04:07', '2026-09-10 00:04:07'),
(65, 'R&D Multiples (Metal Cast) Pvt Ltd', 1, '2026-09-10 00:05:48', '2026-09-10 00:05:48'),
(66, 'A K Rubber', 1, '2026-09-10 00:05:52', '2026-09-10 00:05:52'),
(67, 'Speciality products', 1, '2026-09-10 00:06:48', '2026-09-10 00:06:48'),
(68, 'Dashmesh Rubber Products', 1, '2026-09-10 00:06:58', '2026-09-10 00:06:58'),
(69, 'CS FINE INTERCHEM PVT LTD', 1, '2026-09-10 00:07:39', '2026-09-10 00:07:39'),
(70, 'Midmark India Pvt. Ltd.', 1, '2026-09-10 00:08:37', '2026-09-10 00:08:37'),
(71, 'Grauer and weil(I)', 1, '2026-09-10 00:08:56', '2026-09-10 00:08:56'),
(72, 'D.K.ENGINEERING WORKS', 1, '2026-09-10 00:10:28', '2026-09-10 00:10:28'),
(73, '3S Consultancy Services', 1, '2026-09-10 00:10:42', '2026-09-10 00:10:42'),
(74, 'Karbonsteel Engineering Ltd, Umbergaon', 1, '2026-09-10 00:10:44', '2026-09-10 00:10:44'),
(75, 'Polycab India Limited', 1, '2026-09-10 00:11:13', '2026-09-10 00:11:13'),
(76, 'Makwell Plasticizers Pvt Ltd. Vapi', 1, '2026-09-10 00:11:40', '2026-09-10 00:11:40'),
(77, 'ASIAN PLASTOWARES PVT LTD', 1, '2026-09-10 00:12:41', '2026-09-10 00:12:41'),
(78, 'Nelson Global product', 1, '2026-09-10 00:13:34', '2026-09-10 00:13:34'),
(79, 'D.J.Engineering Works', 1, '2026-09-10 00:13:41', '2026-09-10 00:13:41'),
(80, 'Kris Flexipacks Pvt Ltd', 1, '2026-09-10 00:14:00', '2026-09-10 00:14:00'),
(81, 'Navin Chemicals', 1, '2026-09-10 00:16:17', '2026-09-10 00:16:17'),
(82, 'Deepam Engineers', 1, '2026-09-10 00:16:46', '2026-09-10 00:16:46'),
(83, 'LS CHEMICALS & PHARMACEUTICALS', 1, '2026-09-10 00:18:45', '2026-09-10 00:18:45'),
(84, 'Polyblend', 1, '2026-09-10 00:19:06', '2026-09-10 00:19:06'),
(85, 'MANKI INDUSTRIES', 1, '2026-09-10 00:19:32', '2026-09-10 00:19:32'),
(86, 'NAVAMI INDUSTRIES PVT LTD', 1, '2026-09-10 00:19:56', '2026-09-10 00:19:56'),
(87, 'Aarti industries', 1, '2026-09-10 00:24:04', '2026-09-10 00:24:04'),
(88, 'Welspun Living Limited', 1, '2026-09-10 00:24:46', '2026-09-10 00:24:46'),
(89, 'NAVANI INDUSTRIES PVT LTD', 1, '2026-09-10 00:24:54', '2026-09-10 00:24:54'),
(90, 'Rashtriya Metal Industries Limited', 1, '2026-09-10 00:26:35', '2026-09-10 00:26:35'),
(91, 'Anawil Wire and engineering limited', 1, '2026-09-10 00:26:40', '2026-09-10 00:26:40'),
(92, 'Creave Clothing Company Pvt.Ltd.', 1, '2026-09-10 00:28:15', '2026-09-10 00:28:15'),
(93, 'Heranba organics pvt. Ltd.', 1, '2026-09-10 00:28:46', '2026-09-10 00:28:46'),
(94, 'KK Poonja Private limited', 1, '2026-09-10 00:30:31', '2026-09-10 00:30:31'),
(95, 'ADG FILTER SCIENCE PVT LTD', 1, '2026-09-10 00:31:36', '2026-09-10 00:31:36'),
(96, 'AVANTI FEEDS LIMITED', 1, '2026-09-10 00:31:40', '2026-09-10 00:31:40'),
(97, 'WHEEL FLEXIBLE PACKAGING PVT. LTD.', 1, '2026-09-10 00:32:09', '2026-09-10 00:32:09'),
(98, 'Yasho industries Ltd vapi', 1, '2026-09-10 00:37:36', '2026-09-10 00:37:36'),
(99, 'National Cooling Towers', 1, '2026-09-10 00:39:52', '2026-09-10 00:39:52'),
(100, 'Riyo Parapack Pvt Ltd', 1, '2026-09-10 00:40:05', '2026-09-10 00:40:05'),
(101, 'Yash', 1, '2026-09-10 00:40:21', '2026-09-10 00:40:21'),
(102, 'Rishika Industires Limited', 1, '2026-09-10 00:47:13', '2026-09-10 00:47:13'),
(103, 'Shanti intermediates pvt ltd.', 1, '2026-09-10 00:50:00', '2026-09-10 00:50:00'),
(104, 'SHAH PAPER MILLS LIMITED', 1, '2026-09-10 00:50:45', '2026-09-10 00:50:45'),
(105, 'Super Sulphates', 1, '2026-09-10 00:51:56', '2026-09-10 00:51:56'),
(106, 'Techno Colour Industries', 1, '2026-09-10 00:52:06', '2026-09-10 00:52:06'),
(107, 'Premier Medical Corporation Private Limited', 1, '2026-09-10 00:52:14', '2026-09-10 00:52:14'),
(108, 'Madelin Enterprises Private Limited', 1, '2026-09-10 00:56:27', '2026-09-10 00:56:27'),
(109, 'Avik pharmaceutical ltd', 1, '2026-09-10 00:57:19', '2026-09-10 00:57:19'),
(110, 'Heranba Industries limited', 1, '2026-09-10 00:58:13', '2026-09-10 00:58:13'),
(111, 'Patel Packaging', 1, '2026-09-10 01:00:55', '2026-09-10 01:00:55'),
(112, 'Dream Engineering', 1, '2026-09-10 01:01:56', '2026-09-10 01:01:56'),
(113, 'Vrijesh Natural Fibre and Fabrica', 1, '2026-09-10 01:07:29', '2026-09-10 01:07:29'),
(114, 'The Standard chemical co.pvt.ltd,Vapi', 1, '2026-09-10 01:11:21', '2026-09-10 01:11:21'),
(115, 'Nimit Kraftpack Industries', 1, '2026-09-10 01:11:43', '2026-09-10 01:11:43'),
(116, 'Sandhya Organic Chemicals Pvt. Ltd.', 1, '2026-09-10 01:12:11', '2026-09-10 01:12:11'),
(117, 'Foods and inns limited', 1, '2026-09-10 01:14:51', '2026-09-10 01:14:51'),
(118, 'Cropnosys India Pvt Ltd', 1, '2026-09-10 01:16:38', '2026-09-10 01:16:38'),
(119, 'PIL CHEMICALS LIMITED', 1, '2026-09-10 01:18:03', '2026-09-10 01:18:03'),
(120, 'MEGAFINE PHARMA (P) LTD VAPI', 1, '2026-09-10 01:27:22', '2026-09-10 01:27:22'),
(121, 'Mangalam drugs & Organics Ltd.', 1, '2026-09-10 01:32:31', '2026-09-10 01:32:31'),
(122, 'Mangalam drugs and organic limited unit-2', 1, '2026-09-10 01:35:09', '2026-09-10 01:35:09'),
(123, 'Western Refrigeration Pvt Ltd', 1, '2026-09-10 01:35:21', '2026-09-10 01:35:21'),
(124, 'Ganesh Polychem Ltd', 1, '2026-09-10 01:35:44', '2026-09-10 01:35:44'),
(125, 'Asian paints industrial coatings Ltd', 1, '2026-09-10 01:38:18', '2026-09-10 01:38:18'),
(126, 'Meril', 1, '2026-09-10 01:39:27', '2026-09-10 01:39:27'),
(127, 'span intermediates pvt ltd', 1, '2026-09-10 01:45:09', '2026-09-10 01:45:09'),
(128, 'Nath industries Ltd-Unit: Nath Chemicals', 1, '2026-09-10 01:48:02', '2026-09-10 01:48:02'),
(129, 'Bhageria Industries Ltd', 1, '2026-09-10 01:48:20', '2026-09-10 01:48:20'),
(130, 'Parmeshwar Dyeing and Printing Mills Pvt Ltd', 1, '2026-09-10 01:48:27', '2026-09-10 01:48:27'),
(131, 'P H Healthcare Pvt Ltd', 1, '2026-09-10 01:49:55', '2026-09-10 01:49:55'),
(132, 'Rajiv Plastics Industries', 1, '2026-09-10 01:50:01', '2026-09-10 01:50:01'),
(133, 'Hubergroup india pvt ltd,100%EOU unit,Vapi,plot no.808/E,phase II,GIDC Vapi,Sist.Valsad,, Gujarat.-396195', 1, '2026-09-10 01:50:35', '2026-09-10 01:50:35'),
(134, 'Markwest and Co', 1, '2026-09-10 01:52:34', '2026-09-10 01:52:34'),
(135, 'Apollo industries', 1, '2026-09-10 01:56:08', '2026-09-10 01:56:08'),
(136, 'Uniform Synthetic Private Limited', 1, '2026-09-10 01:58:07', '2026-09-10 01:58:07'),
(137, 'Goodluck Polytex LLP', 1, '2026-09-10 02:03:22', '2026-09-10 02:03:22'),
(138, 'Uniform Synthetics Private Limited', 1, '2026-09-10 02:03:22', '2026-09-10 02:03:22'),
(139, 'Evika Beverages & Food Limited', 1, '2026-09-10 02:03:40', '2026-09-10 02:03:40'),
(140, 'Toray Kusumgar Advanced Textile Pvt. Ltd.', 1, '2026-09-10 02:11:22', '2026-09-10 02:11:22'),
(141, 'Mangalam drugs and organic limited unit-1', 1, '2026-09-10 02:12:29', '2026-09-10 02:12:29'),
(142, 'Baumer Technologies India Pvt Ltd', 1, '2026-09-10 02:13:34', '2026-09-10 02:13:34'),
(143, 'Arochem ind p Ltd', 1, '2026-09-10 02:16:23', '2026-09-10 02:16:23'),
(144, 'Unimark Remedies Ltd', 1, '2026-09-10 02:16:32', '2026-09-10 02:16:32'),
(145, 'Toray Kusumgar Advanced Textile Pvt.Ltd.', 1, '2026-09-10 02:18:04', '2026-09-10 02:18:04'),
(146, 'Greif india plastics pvt ltd', 1, '2026-09-10 02:18:09', '2026-09-10 02:18:09'),
(147, 'Bhilosa Industries Pvt. Ltd.', 1, '2026-09-10 02:24:57', '2026-09-10 02:24:57'),
(148, 'Superform Chemistries Limited (UPL)', 1, '2026-09-10 02:37:20', '2026-09-10 02:37:20'),
(149, 'Tata Consumer Products', 1, '2026-09-10 02:46:37', '2026-09-10 02:46:37'),
(150, 'Toyota Chemical Industries Pvt Ltd', 1, '2026-09-10 02:47:04', '2026-09-10 02:47:04'),
(151, 'Superform Chemistries limited(UPL)', 1, '2026-09-10 02:49:36', '2026-09-10 02:49:36'),
(152, 'TN India Private Limited', 1, '2026-09-10 02:52:10', '2026-09-10 02:52:10'),
(153, 'Polyols and Polymers Pvt Ltd', 1, '2026-09-10 02:54:41', '2026-09-10 02:54:41'),
(154, 'Eurobond Panel Products Limited', 1, '2026-09-10 02:57:20', '2026-09-10 02:57:20'),
(155, 'Eurobond Panel Product Limited', 1, '2026-09-10 03:03:37', '2026-09-10 03:03:37'),
(156, 'S Kant Healthcare ltd', 1, '2026-09-10 03:06:11', '2026-09-10 03:06:11'),
(157, 'CS FINE INTERCHEM PVT.LTD', 1, '2026-09-10 03:06:42', '2026-09-10 03:06:42'),
(158, 'ASHA CELLUOSE (I) PVT. LTD.', 1, '2026-09-10 03:08:01', '2026-09-10 03:08:01'),
(159, 'Plastiblends India Limited', 1, '2026-09-10 03:08:29', '2026-09-10 03:08:29'),
(160, 'Dashmesh Rubber Industries Pvt Ltd', 1, '2026-09-10 03:10:16', '2026-09-10 03:10:16'),
(161, 'Vico Forge Private Limited', 1, '2026-09-10 03:16:52', '2026-09-10 03:16:52'),
(162, 'MECh engineers', 1, '2026-09-10 03:18:59', '2026-09-10 03:18:59'),
(163, 'Viva composite panel pvt Ltd', 1, '2026-09-10 03:19:52', '2026-09-10 03:19:52'),
(164, 'Keva Fragrances', 1, '2026-09-10 03:21:49', '2026-09-10 03:21:49'),
(165, 'Hem Rolling mills Pvt Ltd', 1, '2026-09-10 03:22:32', '2026-09-10 03:22:32'),
(166, 'Viva composite Panel Pvt.ltd', 1, '2026-09-10 03:24:05', '2026-09-10 03:24:05'),
(167, 'Chemiesynth(vapi)Ltd', 1, '2026-09-10 03:27:47', '2026-09-10 03:27:47'),
(168, 'Shah Fire Safety', 1, '2026-09-10 03:28:12', '2026-09-10 03:28:12'),
(169, 'Aarti Pharmalabs Ltd.', 1, '2026-09-10 03:28:48', '2026-09-10 03:28:48'),
(170, 'Bhalaria Metal Craft Pvt Ltd', 1, '2026-09-10 03:30:09', '2026-09-10 03:30:09'),
(171, 'Calimara Matters Pvt. Limited', 1, '2026-09-10 03:30:10', '2026-09-10 03:30:10'),
(172, 'Everest Holovisions ltd', 1, '2026-09-10 03:30:43', '2026-09-10 03:30:43'),
(173, 'Premco global ltd', 1, '2026-09-10 03:31:43', '2026-09-10 03:31:43'),
(174, 'R3 Crop Care Private Limited', 1, '2026-09-10 03:34:05', '2026-09-10 03:34:05'),
(175, 'Calibre Chemicals Pvt. Ltd.', 1, '2026-09-10 03:37:48', '2026-09-10 03:37:48'),
(176, 'Gujarat polysol chemical Limited Vapi', 1, '2026-09-10 03:47:29', '2026-09-10 03:47:29'),
(177, 'Coating Excellence Pvt Ltd', 1, '2026-09-10 03:47:51', '2026-09-10 03:47:51'),
(178, 'Creative Garments Pvt Ltd', 1, '2026-09-10 03:48:10', '2026-09-10 03:48:10'),
(179, 'Creative Textile Mills Pvt. Ltd.', 1, '2026-09-10 03:51:40', '2026-09-10 03:51:40'),
(180, 'India gelatine and chemical ltd', 1, '2026-09-10 03:52:05', '2026-09-10 03:52:05'),
(181, 'EPL Ltd', 1, '2026-09-10 03:52:07', '2026-09-10 03:52:07'),
(182, 'Waaree Energies Limited', 1, '2026-09-10 03:57:29', '2026-09-10 03:57:29'),
(183, 'Meril life science pvt ltd', 1, '2026-09-10 03:59:44', '2026-09-10 03:59:44'),
(184, 'Balbir Rolling Mills Private Limited', 1, '2026-09-10 04:00:23', '2026-09-10 04:00:23'),
(185, 'Meril Diagnostic pvt ltd', 1, '2026-09-10 04:00:49', '2026-09-10 04:00:49'),
(186, 'Sidmak laboratories india pvt Ltd', 1, '2026-09-10 04:02:06', '2026-09-10 04:02:06'),
(187, 'Bayer Vapi Pvt.Ltd.', 1, '2026-09-10 04:03:40', '2026-09-10 04:03:40'),
(188, 'Budhraja Packaging Pvt Ltd', 1, '2026-09-10 04:04:16', '2026-09-10 04:04:16'),
(189, 'Keva fragrance pvt Ltd,vapi', 1, '2026-09-10 04:04:38', '2026-09-10 04:04:38'),
(190, 'Ecoplast Limited', 1, '2026-09-10 04:05:19', '2026-09-10 04:05:19'),
(191, 'Kroma Industries', 1, '2026-09-10 04:05:36', '2026-09-10 04:05:36'),
(192, 'Nath industries limited', 1, '2026-09-10 04:06:36', '2026-09-10 04:06:36'),
(193, 'Yash raj Agency', 1, '2026-09-10 04:07:58', '2026-09-10 04:07:58'),
(194, 'Ananya Fashions Pvt Ltd', 1, '2026-09-10 04:14:13', '2026-09-10 04:14:13'),
(195, 'Sheela foam LTD', 1, '2026-09-10 04:19:50', '2026-09-10 04:19:50'),
(196, 'Kewal Kiran clothing Ltd', 1, '2026-09-10 04:20:10', '2026-09-10 04:20:10'),
(197, 'Shreeji Karbon', 1, '2026-09-10 04:21:43', '2026-09-10 04:21:43'),
(198, 'Satol chemicals limited', 1, '2026-09-10 04:23:16', '2026-09-10 04:23:16'),
(199, 'Excel Process Pvt Ltd', 1, '2026-09-10 04:23:53', '2026-09-10 04:23:53'),
(200, 'Setco Inks Private Limited', 1, '2026-09-10 04:38:13', '2026-09-10 04:38:13'),
(201, 'Royal Strips Pvt. Ltd.', 1, '2026-09-10 04:43:42', '2026-09-10 04:43:42'),
(202, 'TRANS ELECTRO', 1, '2026-09-10 04:45:28', '2026-09-10 04:45:28'),
(203, 'JSL INDUSTRIES LTD', 1, '2026-09-10 04:53:16', '2026-09-10 04:53:16'),
(204, 'Suman overseas', 1, '2026-09-10 04:53:30', '2026-09-10 04:53:30'),
(205, 'Aarti pharmalabs', 1, '2026-09-10 05:06:07', '2026-09-10 05:06:07'),
(206, 'Gujarat Themis Biosyn Limited', 1, '2026-09-10 05:10:08', '2026-09-10 05:10:08'),
(207, 'Survival Technologies Pvt. Ltd.', 1, '2026-09-10 05:14:00', '2026-09-10 05:14:00'),
(208, 'Pidilite Industries Ltd', 1, '2026-09-10 05:16:16', '2026-09-10 05:16:16'),
(209, 'Bhageria IND ltd API', 1, '2026-09-10 05:19:53', '2026-09-10 05:19:53'),
(210, 'J S Patel Consultant', 1, '2026-09-10 05:31:17', '2026-09-10 05:31:17'),
(211, 'APAR INDUSTRIES LIMITED', 1, '2026-09-10 05:48:43', '2026-09-10 05:48:43'),
(212, 'Prakash pumps', 1, '2026-09-10 05:52:58', '2026-09-10 05:52:58'),
(213, 'Vico forge pvt Ltd', 1, '2026-09-10 05:55:13', '2026-09-10 05:55:13'),
(214, 'Anup Industries Private limited', 1, '2026-09-10 05:59:25', '2026-09-10 05:59:25'),
(215, 'Atul Ltd', 1, '2026-09-10 06:04:40', '2026-09-10 06:04:40'),
(216, 'APURVA CHEMICALS PVT LTD', 1, '2026-09-10 06:06:06', '2026-09-10 06:06:06'),
(217, 'Lathia Rubber mfg. Co. Pvt. Ltd', 1, '2026-09-10 06:07:54', '2026-09-10 06:07:54'),
(218, 'HARIRAM INDUSTRIES', 1, '2026-09-10 06:10:10', '2026-09-10 06:10:10'),
(219, 'Aarti Drugs Limited', 1, '2026-09-10 06:10:24', '2026-09-10 06:10:24'),
(220, 'Vinesh Topiwala', 1, '2026-09-10 06:18:21', '2026-09-10 06:18:21'),
(221, 'PARISHRAM FAB PVT ltd', 1, '2026-09-10 06:23:18', '2026-09-10 06:23:18'),
(222, 'All Time Plastics Limited', 1, '2026-09-10 06:34:14', '2026-09-10 06:34:14'),
(223, 'A-One phthalo colour pvt Ltd', 1, '2026-09-10 06:38:48', '2026-09-10 06:38:48'),
(224, 'R&D Multiples (Metal Cast) Pvt. Ltd.', 1, '2026-09-10 06:48:11', '2026-09-10 06:48:11'),
(225, 'Faze Three Ltd', 1, '2026-09-10 06:58:03', '2026-09-10 06:58:03'),
(226, 'SIMS METACAST', 1, '2026-09-10 06:58:38', '2026-09-10 06:58:38'),
(227, 'Accra Pac India Pvt Ltd', 1, '2026-09-10 07:08:10', '2026-09-10 07:08:10'),
(228, 'Creative Textiles Mills Pvt Ltd', 1, '2026-09-10 07:09:30', '2026-09-10 07:09:30'),
(229, 'Richter Themis Medicare(I) Pvt. Ltd.', 1, '2026-09-10 07:11:07', '2026-09-10 07:11:07'),
(230, 'Balaji Extrusions & Cable Pvt. Ltd.', 1, '2026-09-10 07:14:45', '2026-09-10 07:14:45'),
(231, 'Tristar Intermediates pvt ltd', 1, '2026-09-10 07:39:59', '2026-09-10 07:39:59'),
(232, 'Gujarat Themis Bisyn Limited', 1, '2026-09-10 07:46:57', '2026-09-10 07:46:57'),
(233, 'METRIC ENGINEERS', 1, '2026-09-10 07:47:02', '2026-09-10 07:47:02'),
(234, 'Linc Limited', 1, '2026-09-10 07:48:29', '2026-09-10 07:48:29'),
(235, 'TRISTAR INTERMEDIATES PVT. LTD.', 1, '2026-09-10 07:48:56', '2026-09-10 07:48:56'),
(236, 'Victory Chemicals', 1, '2026-09-10 07:52:04', '2026-09-10 07:52:04'),
(237, 'Calimara Matters Private Limited', 1, '2026-09-10 08:10:06', '2026-09-10 08:10:06'),
(238, 'Hindustan Pencils Private limited', 1, '2026-09-10 08:42:22', '2026-09-10 08:42:22'),
(239, 'Linhardt Pvt. Ltd.', 1, '2026-09-10 09:15:23', '2026-09-10 09:15:23'),
(240, 'Lamifab Industries Pvt Ltd', 1, '2026-09-10 09:44:48', '2026-09-10 09:44:48'),
(241, 'United office pvt ltd', 1, '2026-09-10 09:45:42', '2026-09-10 09:45:42'),
(242, 'Vital laboratories Pvt Ltd', 1, '2026-09-10 09:55:27', '2026-09-10 09:55:27'),
(243, 'Sheela Foam ltd Nandigram', 1, '2026-09-10 09:56:41', '2026-09-10 09:56:41'),
(244, 'DOMS Industries Limited', 1, '2026-09-10 09:59:04', '2026-09-10 09:59:04'),
(245, 'Valiant Organics Limited', 1, '2026-09-10 10:01:31', '2026-09-10 10:01:31'),
(246, 'Dima Products', 1, '2026-09-10 10:13:43', '2026-09-10 10:13:43'),
(247, 'ASM INDUSTRIES INDIA PVT LTD', 1, '2026-09-10 10:56:17', '2026-09-10 10:56:17'),
(248, 'Kuloday plastomers pvt ltd', 1, '2026-09-10 11:48:43', '2026-09-10 11:48:43'),
(249, 'Exemed Pharmaceuticals', 1, '2026-09-10 12:06:15', '2026-09-10 12:06:15'),
(250, 'Strata Geosystems India Pvt Ltd', 1, '2026-09-10 13:24:27', '2026-09-10 13:24:27'),
(251, 'Greatwhite Global Pvt ltd', 1, '2026-09-10 20:30:51', '2026-09-10 20:30:51'),
(252, 'Avion exim', 1, '2026-09-10 22:22:23', '2026-09-10 22:22:23'),
(253, 'Vadilal industries Ltd', 1, '2026-09-10 22:26:20', '2026-09-10 22:26:20'),
(254, 'Baumer Technologies India Pvt Ltd Vapi', 1, '2026-09-10 22:28:53', '2026-09-10 22:28:53'),
(255, 'DR. Yajnik kemicolr ind Pvt ltd', 1, '2026-09-10 22:34:20', '2026-09-10 22:34:20'),
(256, 'Formpack', 1, '2026-09-10 22:35:49', '2026-09-10 22:35:49'),
(257, 'Nesstech Instruments Pvt. Ltd.', 1, '2026-09-10 22:36:30', '2026-09-10 22:36:30'),
(258, 'Aamdhara foods Agro export Pvt Ltd', 1, '2026-09-10 22:38:51', '2026-09-10 22:38:51'),
(259, 'Padmavati Chemicals', 1, '2026-09-10 22:43:57', '2026-09-10 22:43:57'),
(260, 'Sunrise Colours Ltd', 1, '2026-09-10 22:49:39', '2026-09-10 22:49:39'),
(261, 'ESPM ALLIED ENGINEERS PVT LTD', 1, '2026-09-10 22:52:07', '2026-09-10 22:52:07'),
(262, 'Creative Textile Mills Pvt Ltd', 1, '2026-09-10 22:58:49', '2026-09-10 22:58:49'),
(263, 'Paras Enterprises', 1, '2026-09-10 22:58:58', '2026-09-10 22:58:58'),
(264, 'BEST PAPER MILLS PVT LTD', 1, '2026-09-10 23:05:41', '2026-09-10 23:05:41'),
(265, 'Richter Themisedicare I Pvt Ltd', 1, '2026-09-10 23:07:40', '2026-09-10 23:07:40'),
(266, 'Techno Colour Corporation', 1, '2026-09-10 23:10:49', '2026-09-10 23:10:49'),
(267, 'Ideal Baking Corporation', 1, '2026-09-10 23:13:22', '2026-09-10 23:13:22'),
(268, 'Aniket Metals Pvt Ltd', 1, '2026-09-10 23:17:02', '2026-09-10 23:17:02'),
(269, 'Precitech Laboratories Pvt Ltd', 1, '2026-09-10 23:19:32', '2026-09-10 23:19:32'),
(270, 'Dhruv enterprises', 1, '2026-09-10 23:23:41', '2026-09-10 23:23:41'),
(271, 'Gujarat Polyaol Chemicals Limited', 1, '2026-09-10 23:29:47', '2026-09-10 23:29:47'),
(272, 'Tulsi Biosciences Pvt Ltd', 1, '2026-09-10 23:29:51', '2026-09-10 23:29:51'),
(273, 'Siyon Consumer Care LLP', 1, '2026-09-10 23:38:00', '2026-09-10 23:38:00'),
(274, 'SRiNi LiNK', 1, '2026-09-10 23:40:49', '2026-09-10 23:40:49'),
(275, 'Umedica laboratories pvt ltd', 1, '2026-09-10 23:44:36', '2026-09-10 23:44:36'),
(276, 'Yasho Industries', 1, '2026-09-10 23:45:02', '2026-09-10 23:45:02'),
(277, 'Citizen Umbrella Manufacturer Ltd', 1, '2026-09-10 23:46:13', '2026-09-10 23:46:13'),
(278, 'sheelafoam limited', 1, '2026-09-10 23:47:12', '2026-09-10 23:47:12'),
(279, 'ECCO PAPER PRODUCTS', 1, '2026-09-10 23:49:37', '2026-09-10 23:49:37'),
(280, 'Essel Mining and Ind Ltd Vapi', 1, '2026-09-10 23:50:18', '2026-09-10 23:50:18'),
(281, 'Essel Mining and industries Ltd Aditya Birla Group', 1, '2026-09-10 23:50:46', '2026-09-10 23:50:46'),
(282, 'UltraTech cement limited', 1, '2026-09-11 00:26:52', '2026-09-11 00:26:52'),
(283, 'Poweron techno craft', 1, '2026-09-11 00:56:10', '2026-09-11 00:56:10'),
(284, 'Danopharm Chemicals Pvt. Ltd.', 1, '2026-09-11 01:04:08', '2026-09-11 01:04:08'),
(285, 'Aarti Industry Ltd', 1, '2026-09-11 01:31:20', '2026-09-11 01:31:20'),
(286, 'FAZE THREE LIMITED', 1, '2026-09-12 02:36:12', '2026-09-12 02:36:12'),
(287, 'Yashraj Agency', 1, '2026-09-13 13:05:12', '2026-09-13 13:05:12'),
(288, 'Kaushal Agency', 1, '2026-09-13 13:07:22', '2026-09-13 13:07:22'),
(289, 'R M Enterprise', 1, '2026-09-13 13:08:55', '2026-09-13 13:08:55'),
(290, 'Lajja Agency', 1, '2026-09-13 13:11:48', '2026-09-13 13:11:48'),
(291, 'NIBCOP FITTINGS PRIVATE LIMITED', 1, '2026-09-17 06:27:31', '2026-09-17 06:27:31'),
(292, 'Fluconn Rotary Devices Pvt Ltd', 1, '2026-09-18 01:49:16', '2026-09-18 01:49:16'),
(293, 'Indus Bookkeeping Private Limited', 1, '2026-09-24 00:59:03', '2026-09-24 00:59:03');

-- --------------------------------------------------------

--
-- Table structure for table `documents`
--

CREATE TABLE `documents` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `category` varchar(255) NOT NULL DEFAULT 'General',
  `content_type` varchar(255) NOT NULL DEFAULT 'document',
  `description` text DEFAULT NULL,
  `document_date` date DEFAULT NULL,
  `file_path` varchar(255) DEFAULT NULL,
  `file_name` varchar(255) DEFAULT NULL,
  `file_size` varchar(255) DEFAULT NULL,
  `file_type` varchar(255) DEFAULT NULL,
  `video_path` varchar(255) DEFAULT NULL,
  `video_name` varchar(255) DEFAULT NULL,
  `video_size` varchar(255) DEFAULT NULL,
  `is_public` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '2026_09_09_151346_create_companies_table', 1),
(4, '2026_09_09_151348_create_participants_table', 1),
(5, '2026_09_09_151936_create_personal_access_tokens_table', 1),
(6, '2026_09_10_050108_modify_participants_table', 1),
(7, '2026_09_28_043931_create_permission_tables', 1),
(8, '2026_09_28_050729_create_organizations_table', 1),
(9, '2026_09_28_050730_create_organization_fields_table', 1),
(10, '2026_09_28_050731_create_organization_submissions_table', 1),
(11, '2026_09_28_052501_add_table_columns_to_organizations_table', 1),
(12, '2026_09_28_053317_create_organization_user_table', 1),
(13, '2026_09_28_054554_add_dashboard_config_to_organizations_table', 1),
(14, '2026_09_28_055617_add_layout_to_organizations_table', 1),
(15, '2026_09_28_112459_add_custom_domain_to_organizations_table', 1),
(16, '2026_10_05_060000_create_documents_table', 1),
(17, '2026_10_05_070000_add_video_and_content_type_to_documents_table', 1),
(18, '2026_10_06_074838_add_document_date_to_documents_table', 1);

-- --------------------------------------------------------

--
-- Table structure for table `model_has_permissions`
--

CREATE TABLE `model_has_permissions` (
  `permission_id` bigint(20) UNSIGNED NOT NULL,
  `model_type` varchar(255) NOT NULL,
  `model_id` bigint(20) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `model_has_roles`
--

CREATE TABLE `model_has_roles` (
  `role_id` bigint(20) UNSIGNED NOT NULL,
  `model_type` varchar(255) NOT NULL,
  `model_id` bigint(20) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `model_has_roles`
--

INSERT INTO `model_has_roles` (`role_id`, `model_type`, `model_id`) VALUES
(1, 'App\\Models\\User', 2),
(4, 'App\\Models\\User', 3),
(2, 'App\\Models\\User', 4);

-- --------------------------------------------------------

--
-- Table structure for table `organizations`
--

CREATE TABLE `organizations` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `custom_domain` varchar(255) DEFAULT NULL,
  `domain_verified_at` timestamp NULL DEFAULT NULL,
  `logo` varchar(255) DEFAULT NULL,
  `banner_badge` varchar(255) DEFAULT NULL,
  `banner_title` varchar(255) DEFAULT NULL,
  `banner_subtitle` varchar(255) DEFAULT NULL,
  `section_title` varchar(255) NOT NULL DEFAULT 'Participant Details',
  `submit_label` varchar(255) NOT NULL DEFAULT 'Register',
  `success_message` varchar(255) DEFAULT NULL,
  `theme_color` varchar(20) NOT NULL DEFAULT '#002B54',
  `layout` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`layout`)),
  `table_columns` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`table_columns`)),
  `dashboard_config` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`dashboard_config`)),
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `organizations`
--

INSERT INTO `organizations` (`id`, `name`, `slug`, `custom_domain`, `domain_verified_at`, `logo`, `banner_badge`, `banner_title`, `banner_subtitle`, `section_title`, `submit_label`, `success_message`, `theme_color`, `layout`, `table_columns`, `dashboard_config`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'VIA - 15-10-2026', 'via', NULL, NULL, NULL, 'Invitation', 'The New Labour Codes\r\nKey Provisions | Compliance Requirements | Practical Implementation', 'Date: 15th October 2026 (Thursday) | Time: 10:30 AM to 5:00 PM\r\nVenue: Vapi Industries Association (VIA) Vapi, Gujarat', 'Conducted by: Director of Labour, Government of Gujarat', 'Register Now', 'Thank you! You have successfully registered for the seminar.', '#1e3a8a', NULL, '[\"participant_type\",\"company_name\",\"person_name\",\"email\",\"mobile\",\"location\",\"designation\"]', NULL, 1, '2026-10-06 06:24:44', '2026-10-06 07:33:08');

-- --------------------------------------------------------

--
-- Table structure for table `organization_fields`
--

CREATE TABLE `organization_fields` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `organization_id` bigint(20) UNSIGNED NOT NULL,
  `label` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `type` varchar(30) NOT NULL DEFAULT 'text',
  `placeholder` varchar(255) DEFAULT NULL,
  `options` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`options`)),
  `is_required` tinyint(1) NOT NULL DEFAULT 0,
  `min_length` int(10) UNSIGNED DEFAULT NULL,
  `max_length` int(10) UNSIGNED DEFAULT NULL,
  `width` varchar(10) NOT NULL DEFAULT 'half',
  `show_if_field` varchar(255) DEFAULT NULL,
  `show_if_value` varchar(255) DEFAULT NULL,
  `sort_order` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `organization_fields`
--

INSERT INTO `organization_fields` (`id`, `organization_id`, `label`, `name`, `type`, `placeholder`, `options`, `is_required`, `min_length`, `max_length`, `width`, `show_if_field`, `show_if_value`, `sort_order`, `created_at`, `updated_at`) VALUES
(29, 1, 'Participant Type', 'participant_type', 'radio', NULL, '[\"Company\",\"Individual\"]', 1, NULL, NULL, 'full', NULL, NULL, 1, '2026-10-06 07:13:30', '2026-10-06 07:13:30'),
(30, 1, 'Company Name', 'company_name', 'text', 'Enter Company Name', NULL, 1, NULL, NULL, 'full', 'participant_type', 'Company', 2, '2026-10-06 07:13:30', '2026-10-06 07:13:30'),
(31, 1, 'Person Name', 'person_name', 'text', 'Enter full name', NULL, 1, NULL, NULL, 'full', NULL, NULL, 3, '2026-10-06 07:13:30', '2026-10-06 07:13:30'),
(32, 1, 'Email Address', 'email', 'email', 'Enter email address', NULL, 1, NULL, NULL, 'half', NULL, NULL, 4, '2026-10-06 07:13:30', '2026-10-06 07:13:30'),
(33, 1, 'Mobile Number', 'mobile', 'tel', 'Enter mobile number', NULL, 1, NULL, NULL, 'half', NULL, NULL, 5, '2026-10-06 07:13:30', '2026-10-06 07:13:30'),
(34, 1, 'Location (City/Taluka)', 'location', 'select', NULL, '[\"Valsad\",\"Vapi\",\"Pardi\",\"Umbergaon\",\"Dharampur\",\"Kaprada\",\"Other\"]', 1, NULL, NULL, 'half', NULL, NULL, 6, '2026-10-06 07:13:30', '2026-10-06 07:13:30'),
(35, 1, 'Designation', 'designation', 'text', 'Enter designation', NULL, 1, NULL, NULL, 'half', 'participant_type', 'Company', 7, '2026-10-06 07:13:30', '2026-10-06 07:13:30');

-- --------------------------------------------------------

--
-- Table structure for table `organization_submissions`
--

CREATE TABLE `organization_submissions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `organization_id` bigint(20) UNSIGNED NOT NULL,
  `data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`data`)),
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `organization_submissions`
--

INSERT INTO `organization_submissions` (`id`, `organization_id`, `data`, `created_at`, `updated_at`) VALUES
(1, 1, '{\"participant_type\":\"Individual\",\"person_name\":\"monu\",\"email\":\"adanivishal@gmail.com\",\"mobile\":\"9887767898\",\"location\":\"Vapi\",\"designation\":\"software\"}', '2026-10-06 06:55:40', '2026-10-06 06:55:40'),
(2, 1, '{\"participant_type\":\"Individual\",\"person_name\":\"hari\",\"email\":\"harinarayan195126@gmail.com\",\"mobile\":\"7867564534\",\"location\":\"Vapi\",\"designation\":\"software\"}', '2026-10-06 07:02:22', '2026-10-06 07:02:22'),
(3, 1, '{\"participant_type\":\"Individual\",\"person_name\":\"monu\",\"email\":\"harinarayan195126@gmail.com\",\"mobile\":\"7867564534\",\"location\":\"Valsad\",\"designation\":\"software\"}', '2026-10-06 07:03:51', '2026-10-06 07:03:51'),
(4, 1, '{\"participant_type\":\"Company\",\"company_name\":\"the lay out\",\"person_name\":\"k\",\"email\":\"harinarayan195126@gmail.com\",\"mobile\":\"9876543212\",\"location\":\"Valsad\",\"designation\":\"software\"}', '2026-10-06 07:24:56', '2026-10-06 07:24:56'),
(5, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Vvvv\",\"person_name\":\"Gsjsjsbsb\",\"email\":\"adanivishal@gmail.com\",\"mobile\":\"9879640077\",\"location\":\"Other\",\"designation\":\"Gjsvsjsj\"}', '2026-10-06 13:55:20', '2026-10-06 13:55:20'),
(6, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Global Support\",\"person_name\":\"NIMESH PATEL\",\"email\":\"globalvapin@gmail.com\",\"mobile\":\"9227113222\",\"location\":\"Vapi\",\"designation\":\"Manager\"}', '2026-10-06 14:28:02', '2026-10-06 14:28:02'),
(7, 1, '{\"participant_type\":\"Individual\",\"person_name\":\"Hello jo\",\"email\":\"adanivishal@gmail.com\",\"mobile\":\"9879640077\",\"location\":\"Valsad\"}', '2026-10-06 16:31:13', '2026-10-06 16:31:13'),
(8, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Global Hub\",\"person_name\":\"Viral patel\",\"email\":\"globalvapin@gmail.com\",\"mobile\":\"9228270221\",\"location\":\"Vapi\",\"designation\":\"Manager\"}', '2026-10-07 02:15:14', '2026-10-07 02:15:14'),
(9, 1, '{\"participant_type\":\"Individual\",\"person_name\":\"Chirag Patel\",\"email\":\"chiragpravinpatel@gmail.com\",\"mobile\":\"9898683383\",\"location\":\"Vapi\"}', '2026-10-07 08:17:07', '2026-10-07 08:17:07'),
(10, 1, '{\"participant_type\":\"Individual\",\"person_name\":\"HARDIK PATEL\",\"email\":\"hardikpatel1992h@gmail.com\",\"mobile\":\"9898364119\",\"location\":\"Vapi\"}', '2026-10-07 08:27:10', '2026-10-07 08:27:10'),
(11, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Hubergroup India Pvt Ltd\",\"person_name\":\"Gaurang Kalidas Raval\",\"email\":\"gaurangmedha23@gmail.com\",\"mobile\":\"9714044288\",\"location\":\"Vapi\",\"designation\":\"Sr.Manager-HR\"}', '2026-10-07 08:29:10', '2026-10-07 08:29:10'),
(12, 1, '{\"participant_type\":\"Company\",\"company_name\":\"GURU KRUPA CONSULTANCY SERVICES\",\"person_name\":\"TUSHAR KASHYAP JOSHI\",\"email\":\"tch.joshi@gmail.com\",\"mobile\":\"9898568008\",\"location\":\"Umbergaon\",\"designation\":\"Proprietor\"}', '2026-10-07 08:41:34', '2026-10-07 08:41:34'),
(13, 1, '{\"participant_type\":\"Individual\",\"person_name\":\"pramod ahir\",\"email\":\"ahir.pramod2@gmail.com\",\"mobile\":\"9624367375\",\"location\":\"Umbergaon\"}', '2026-10-07 08:42:56', '2026-10-07 08:42:56'),
(14, 1, '{\"participant_type\":\"Company\",\"company_name\":\"S kant healthcare Ltd\",\"person_name\":\"Latesh Nemade\",\"email\":\"latesh.nemade@skant.com\",\"mobile\":\"9275216824\",\"location\":\"Vapi\",\"designation\":\"Asst manager HR\"}', '2026-10-07 08:43:53', '2026-10-07 08:43:53'),
(15, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Arsh Fashions Pvt Ltd\",\"person_name\":\"Shashadhar Prusty\",\"email\":\"shashadhar@arshfashions.com\",\"mobile\":\"7817884163\",\"location\":\"Vapi\",\"designation\":\"Compliance Manager\"}', '2026-10-07 08:46:08', '2026-10-07 08:46:08'),
(16, 1, '{\"participant_type\":\"Company\",\"company_name\":\"S Kant Healthcare Ltd\",\"person_name\":\"Pankaj Javle\",\"email\":\"pankaj@skant.com\",\"mobile\":\"9586415629\",\"location\":\"Vapi\",\"designation\":\"Asst Manager\"}', '2026-10-07 08:46:18', '2026-10-07 08:46:18'),
(17, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Keva Fragrances Pvt Ltd\",\"person_name\":\"Krunal Shastri\",\"email\":\"krunal.shastri@keva.co.in\",\"mobile\":\"9033618108\",\"location\":\"Vapi\",\"designation\":\"Assistant Manager\"}', '2026-10-07 08:46:37', '2026-10-07 08:46:37'),
(18, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Ananya Fashion Pvt Ltd\",\"person_name\":\"Bhupendra Mishra\",\"email\":\"bhupendra@ananyafashions.com\",\"mobile\":\"8905904413\",\"location\":\"Vapi\",\"designation\":\"HR Executive\"}', '2026-10-07 08:48:26', '2026-10-07 08:48:26'),
(19, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Midmark India Pvt Ltd\",\"person_name\":\"Jaivik Patel\",\"email\":\"Jvpatel@midmark.com\",\"mobile\":\"9909907179\",\"location\":\"Umbergaon\",\"designation\":\"AM - HR & Admin\"}', '2026-10-07 08:49:21', '2026-10-07 08:49:21'),
(20, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Demosha Chemicals Pvt Ltd\",\"person_name\":\"Jayesh Nanubhai Patel\",\"email\":\"hrdemosha@gmail.com\",\"mobile\":\"7861869288\",\"location\":\"Valsad\",\"designation\":\"DGM - HR & Admin\"}', '2026-10-07 08:49:31', '2026-10-07 08:49:31'),
(21, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Demosha Chemicals Pvt Ltd\",\"person_name\":\"Sunil C. Naik\",\"email\":\"snsunilnaik21@gmail.com\",\"mobile\":\"8866636278\",\"location\":\"Valsad\",\"designation\":\"Assistant Manager - HR & Admin\"}', '2026-10-07 08:52:11', '2026-10-07 08:52:11'),
(22, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Strata Geosystems India Pvt Ltd\",\"person_name\":\"Jatin Patel\",\"email\":\"JATIN.PATEL@STRATAGLOBAL.COM\",\"mobile\":\"7228866017\",\"location\":\"Other\",\"designation\":\"Deputy Manager HR\"}', '2026-10-07 08:58:59', '2026-10-07 08:58:59'),
(23, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Greatwhite Global Pvt Ltd\",\"person_name\":\"Vinay bhatt\",\"email\":\"vinay.bhatt@great-white.in\",\"mobile\":\"9879805038\",\"location\":\"Valsad\",\"designation\":\"Manager\"}', '2026-10-07 08:59:11', '2026-10-07 08:59:11'),
(24, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Greatwhite Global Pvt Ltd\",\"person_name\":\"Mahesh Tandel\",\"email\":\"mahesh@great-white.in\",\"mobile\":\"9429275997\",\"location\":\"Valsad\",\"designation\":\"Manager -HR\"}', '2026-10-07 09:00:00', '2026-10-07 09:00:00'),
(25, 1, '{\"participant_type\":\"Individual\",\"person_name\":\"Ravi Prakash Pandey\",\"email\":\"raviprakashpandey827@gmail.com\",\"mobile\":\"9795961472\",\"location\":\"Vapi\"}', '2026-10-07 09:00:08', '2026-10-07 09:00:08'),
(26, 1, '{\"participant_type\":\"Company\",\"company_name\":\"SHAH PAPER MILLS LIMITED\",\"person_name\":\"Alpesh Patel\",\"email\":\"hr.pm1@shahpaper.com\",\"mobile\":\"7575003878\",\"location\":\"Vapi\",\"designation\":\"Sr.Manager\"}', '2026-10-07 09:00:28', '2026-10-07 09:00:28'),
(27, 1, '{\"participant_type\":\"Company\",\"company_name\":\"NR Agarwal Industries Limited\",\"person_name\":\"Sunil Kannur\",\"email\":\"sunil.kannur@nrail.com\",\"mobile\":\"9879540350\",\"location\":\"Umbergaon\",\"designation\":\"General Manager - Personnel & IR\"}', '2026-10-07 09:01:07', '2026-10-07 09:01:07'),
(28, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Strata Geosystems India Pvt Ltd\",\"person_name\":\"Sagar Gore\",\"email\":\"Sagar.Gore@strataglobal.com\",\"mobile\":\"8780007809\",\"location\":\"Other\",\"designation\":\"Sr. Executive HR\"}', '2026-10-07 09:02:17', '2026-10-07 09:02:17'),
(29, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Ananya Fashions Pvt Ltd\",\"person_name\":\"Bhupendra Mishra\",\"email\":\"bhupendra@ananyafashions.in\",\"mobile\":\"8905904413\",\"location\":\"Vapi\",\"designation\":\"HR and Compliance Executive\"}', '2026-10-07 09:02:48', '2026-10-07 09:02:48'),
(30, 1, '{\"participant_type\":\"Company\",\"company_name\":\"M M PLASTOWARE (INDIA) PRIVATE LIMITED\",\"person_name\":\"MUNTAZAR SHAIKH\",\"email\":\"hr@gooddaymm.com\",\"mobile\":\"9028870118\",\"location\":\"Umbergaon\",\"designation\":\"HR\"}', '2026-10-07 09:04:42', '2026-10-07 09:04:42'),
(31, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Gayatrishakti Paper and Boards Ltd unit ii sarigam\",\"person_name\":\"Paresh Dangodara\",\"email\":\"paresh.dangodara@gspbl.com\",\"mobile\":\"9228775630\",\"location\":\"Other\",\"designation\":\"Sr.officer\"}', '2026-10-07 09:05:19', '2026-10-07 09:05:19'),
(32, 1, '{\"participant_type\":\"Company\",\"company_name\":\"JK Maini Precision Technology Ltd\",\"person_name\":\"Samadhan B Patil\",\"email\":\"samadhan.patil@raymond.com\",\"mobile\":\"7359071710\",\"location\":\"Pardi\",\"designation\":\"EHS\"}', '2026-10-07 09:05:34', '2026-10-07 09:05:34'),
(33, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Meril life Sciences Pvt Ltd\",\"person_name\":\"Hitesh Patel\",\"email\":\"hiteshkumar.patel@merillife.com\",\"mobile\":\"9979873462\",\"location\":\"Vapi\",\"designation\":\"Sr officer\"}', '2026-10-07 09:05:59', '2026-10-07 09:05:59'),
(34, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Midmark India Pvt. Ltd.\",\"person_name\":\"Praful Varli\",\"email\":\"pvarli@midmark.com\",\"mobile\":\"7874364575\",\"location\":\"Umbergaon\",\"designation\":\"Executive\"}', '2026-10-07 09:06:24', '2026-10-07 09:06:24'),
(35, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Madura Technial Fabrics Limited\",\"person_name\":\"Pankaj Bhandari\",\"email\":\"hr.mtfl@maduratex.com\",\"mobile\":\"9512300424\",\"location\":\"Umbergaon\",\"designation\":\"Manager\"}', '2026-10-07 09:13:01', '2026-10-07 09:13:01'),
(36, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Lunarmech Machinenfabrik Ltd Vapi.\",\"person_name\":\"Ms Kinjal Patel\",\"email\":\"hr@lunarmec.com\",\"mobile\":\"8238045838\",\"location\":\"Vapi\",\"designation\":\"Hr Manager\"}', '2026-10-07 09:15:12', '2026-10-07 09:15:12'),
(37, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Krigler Fragrance Pvt Ltd\",\"person_name\":\"Ravindra Kanojiya\",\"email\":\"ravindra.kanojiya@oneguardian.in\",\"mobile\":\"8200893745\",\"location\":\"Pardi\",\"designation\":\"Dy. MANAGER - HR\"}', '2026-10-07 09:16:52', '2026-10-07 09:16:52'),
(38, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Parksons cartamundi Pvt Ltd\",\"person_name\":\"Hitesh Desai\",\"email\":\"hitesh@parksonscatamundi.com\",\"mobile\":\"9624087250\",\"location\":\"Pardi\",\"designation\":\"Sr.Executive\"}', '2026-10-07 09:17:06', '2026-10-07 09:17:06'),
(39, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Nath Industries Ltd-Unit Rama Paper\",\"person_name\":\"Akshay Sharma\",\"email\":\"akshay.sharma@nathgroup.com\",\"mobile\":\"9925169855\",\"location\":\"Vapi\",\"designation\":\"Sr Executive -HR\"}', '2026-10-07 09:17:38', '2026-10-07 09:17:38'),
(40, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Roman Industries LLP\",\"person_name\":\"Hiral Mapara\",\"email\":\"roman.ind.daman@gmail.com\",\"mobile\":\"9374251302\",\"location\":\"Vapi\",\"designation\":\"Account\"}', '2026-10-07 09:18:40', '2026-10-07 09:18:40'),
(41, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Sidmak laboratories india pvt Ltd\",\"person_name\":\"Sunil Patel\",\"email\":\"sunilpatel@sidmak.com\",\"mobile\":\"9925203365\",\"location\":\"Valsad\",\"designation\":\"AGM\"}', '2026-10-07 09:23:04', '2026-10-07 09:23:04'),
(42, 1, '{\"participant_type\":\"Company\",\"company_name\":\"TN India Pvt. Ltd.\",\"person_name\":\"ANIL PANDEY\",\"email\":\"Anil.Pandey@tsubaki-nakashima.com\",\"mobile\":\"7990880687\",\"location\":\"Umbergaon\",\"designation\":\"Asst.Manager\"}', '2026-10-07 09:23:51', '2026-10-07 09:23:51'),
(43, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Sidmak laboratories india pvt Ltd\",\"person_name\":\"Brijesh Desai\",\"email\":\"hrvalsad@sidmak.com\",\"mobile\":\"8511428091\",\"location\":\"Valsad\",\"designation\":\"Executive HR\"}', '2026-10-07 09:23:51', '2026-10-07 09:23:51'),
(44, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Sidmak laboratories india pvt Ltd\",\"person_name\":\"Vikash patel\",\"email\":\"hrvalsad@sidmak.com\",\"mobile\":\"9898055693\",\"location\":\"Valsad\",\"designation\":\"Supervisor contractor\"}', '2026-10-07 09:25:19', '2026-10-07 09:25:19'),
(45, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Coromandel international limited\",\"person_name\":\"Mithilesh Kumar\",\"email\":\"mithileshj@coromandel.murugappa.com\",\"mobile\":\"7226071838\",\"location\":\"Umbergaon\",\"designation\":\"Assistant General Manager- HR\"}', '2026-10-07 09:31:19', '2026-10-07 09:31:19'),
(46, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Goldstab Organics Pvt Ltd\",\"person_name\":\"Azaruddin Shekh\",\"email\":\"azar.shekh@goldstab.com\",\"mobile\":\"7574888482\",\"location\":\"Umbergaon\",\"designation\":\"Sr Manager HR & Admin\"}', '2026-10-07 09:34:57', '2026-10-07 09:34:57'),
(47, 1, '{\"participant_type\":\"Company\",\"company_name\":\"PARAS PUMP PVT LTD BAGWADA\",\"person_name\":\"Ramesh Aher\",\"email\":\"aherramesh2016@gmail.com\",\"mobile\":\"9510554030\",\"location\":\"Pardi\",\"designation\":\"HR MANAGER\"}', '2026-10-07 09:35:23', '2026-10-07 09:35:23'),
(48, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Goldstab Organics Pvt Ltd\",\"person_name\":\"Naitik Rathod\",\"email\":\"hr@goldstab.com\",\"mobile\":\"9979936129\",\"location\":\"Umbergaon\",\"designation\":\"Sr Officer HR & Admin\"}', '2026-10-07 09:36:30', '2026-10-07 09:36:30'),
(49, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Balaji extrusions and cables private limited\",\"person_name\":\"Ambuj sukla behalf of Chintan patel\",\"email\":\"chintan.accounts@balajiwires.in\",\"mobile\":\"6357441815\",\"location\":\"Pardi\",\"designation\":\"HR EXCUTIVE\"}', '2026-10-07 09:37:07', '2026-10-07 09:37:07'),
(50, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Walkaroo International Pvt Ltd\",\"person_name\":\"Nikky Nagaria\",\"email\":\"nikkynagaria@gmail.com\",\"mobile\":\"9537166466\",\"location\":\"Vapi\",\"designation\":\"Assistant Manager\"}', '2026-10-07 09:37:33', '2026-10-07 09:37:33'),
(51, 1, '{\"participant_type\":\"Company\",\"company_name\":\"KRUPA CHATON MFG CO PVT LTD\",\"person_name\":\"Dipam Desai\",\"email\":\"hr@artgroupindia.com\",\"mobile\":\"9374939330\",\"location\":\"Valsad\",\"designation\":\"MANAGER - HR & ADMIN\"}', '2026-10-07 09:37:49', '2026-10-07 09:37:49'),
(52, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Lumisense photoelectric pvt.ltd.\",\"person_name\":\"Daksha Makwana\",\"email\":\"hr@lumisenseopto.com\",\"mobile\":\"9328911739\",\"location\":\"Valsad\",\"designation\":\"Hr\"}', '2026-10-07 09:41:07', '2026-10-07 09:41:07'),
(53, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Euro Panel Product Limited\",\"person_name\":\"Twinkle Vanjara\",\"email\":\"twinkle@eurobondacp.com\",\"mobile\":\"8655409262\",\"location\":\"Umbergaon\",\"designation\":\"Asst Manager HR\"}', '2026-10-07 09:41:20', '2026-10-07 09:41:20'),
(54, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Creative Garments Private Limited\",\"person_name\":\"PAPPU PAL\",\"email\":\"pappu.pal@daman.creativegarments.com\",\"mobile\":\"7600846406\",\"location\":\"Vapi\",\"designation\":\"Manager- HR\"}', '2026-10-07 09:44:26', '2026-10-07 09:44:26'),
(55, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Creative Textile Mills Private Limited\",\"person_name\":\"Pankaj Kumar Jha\",\"email\":\"pankaj.blr@creativegarments.com\",\"mobile\":\"9996219921\",\"location\":\"Vapi\",\"designation\":\"Head- HR & Compliance\"}', '2026-10-07 09:50:57', '2026-10-07 09:50:57'),
(56, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Strata Geosystem india pvt ltd\",\"person_name\":\"Prakash Kumar Nath\",\"email\":\"prakashkumar.nath@strataglobal.com\",\"mobile\":\"9003895080\",\"location\":\"Umbergaon\",\"designation\":\"Asst manager safety\"}', '2026-10-07 09:51:35', '2026-10-07 09:51:35'),
(57, 1, '{\"participant_type\":\"Individual\",\"person_name\":\"A T KAPASI\",\"email\":\"kapasi79@gmail.com\",\"mobile\":\"9925245552\",\"location\":\"Vapi\"}', '2026-10-07 09:51:45', '2026-10-07 09:51:45'),
(58, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Creative Garments Private Limited\",\"person_name\":\"Pramod Kumar Kori\",\"email\":\"compliance@gidc.creativegarments.com\",\"mobile\":\"7600846406\",\"location\":\"Vapi\",\"designation\":\"Asst. Manager- Compliance\"}', '2026-10-07 09:52:40', '2026-10-07 09:52:40'),
(59, 1, '{\"participant_type\":\"Company\",\"company_name\":\"G POLY PLAST INDUSTRIES PRIVATE LIMITED\",\"person_name\":\"Mhd.Imaran\",\"email\":\"imaran@gpolyplast.com\",\"mobile\":\"7777943866\",\"location\":\"Valsad\",\"designation\":\"HR Generalist\"}', '2026-10-07 09:53:42', '2026-10-07 09:53:42'),
(60, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Meril Life Sciences Pvt Ltd\",\"person_name\":\"Shivang Surti\",\"email\":\"shivang.surti@merillife.com\",\"mobile\":\"9586435682\",\"location\":\"Vapi\",\"designation\":\"Officer\"}', '2026-10-07 09:56:11', '2026-10-07 09:56:11'),
(61, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Trent Business Support Services Limited\",\"person_name\":\"Jignesh Patel\",\"email\":\"patel.jigneshkumar@thplssl-tata.com\",\"mobile\":\"9875096669\",\"location\":\"Umbergaon\",\"designation\":\"Manager HR\"}', '2026-10-07 09:57:51', '2026-10-07 09:57:51'),
(62, 1, '{\"participant_type\":\"Individual\",\"person_name\":\"MAYUR KHATRI\",\"email\":\"application.mayur@gmail.com\",\"mobile\":\"8866323066\",\"location\":\"Valsad\"}', '2026-10-07 09:58:32', '2026-10-07 09:58:32'),
(63, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Vadilal industries Ltd\",\"person_name\":\"Mandipsinh Gohil\",\"email\":\"mandipsinhgohil@vadilalgroup.com\",\"mobile\":\"7046175777\",\"location\":\"Dharampur\",\"designation\":\"Ass. Manager HR\"}', '2026-10-07 09:59:06', '2026-10-07 09:59:06'),
(64, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Trent Business Support Services Limited\",\"person_name\":\"Jignesh Patel\",\"email\":\"jignesh.patel@thplssl-tata.com\",\"mobile\":\"9875096669\",\"location\":\"Umbergaon\",\"designation\":\"Manager HR\"}', '2026-10-07 10:00:06', '2026-10-07 10:00:06'),
(65, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Afflatus Gravures Pvt Ltd\",\"person_name\":\"Sachendra Sharma\",\"email\":\"hrdsarigam@afflatusgravure.com\",\"mobile\":\"8128214690\",\"location\":\"Vapi\",\"designation\":\"Asst\"}', '2026-10-07 10:00:09', '2026-10-07 10:00:09'),
(66, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Gujarat Themis Biosyn Limited\",\"person_name\":\"Falguni Desai\",\"email\":\"hrm@gtbl.in.net\",\"mobile\":\"9824109535\",\"location\":\"Vapi\",\"designation\":\"Asst. General Manager HR & Admin.\"}', '2026-10-07 10:02:21', '2026-10-07 10:02:21'),
(67, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Jakson Limited\",\"person_name\":\"Kishan Rana\",\"email\":\"kishan.rana@jakson.con\",\"mobile\":\"9157483929\",\"location\":\"Valsad\",\"designation\":\"Sr. Executive - Welfare Officer\"}', '2026-10-07 10:05:01', '2026-10-07 10:05:01'),
(68, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Amar Tea Pvt. Ltd.\",\"person_name\":\"Alock Mishra\",\"email\":\"alock.mishra@societytea.com\",\"mobile\":\"8000795422\",\"location\":\"Umbergaon\",\"designation\":\"Human Resource Manager\"}', '2026-10-07 10:05:05', '2026-10-07 10:05:05'),
(69, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Jakson Limited\",\"person_name\":\"Patel Neekeenkumar Ramanlal\",\"email\":\"neekeen.patel@jakson.com\",\"mobile\":\"9978848780\",\"location\":\"Vapi\",\"designation\":\"Assistant manager HR and Admin\"}', '2026-10-07 10:08:09', '2026-10-07 10:08:09'),
(70, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Viva composite panel pvt Ltd\",\"person_name\":\"Parmar Mikesh Manojbhai\",\"email\":\"mikeshparmar692@gmail.com\",\"mobile\":\"8758422646\",\"location\":\"Umbergaon\",\"designation\":\"HR executive\"}', '2026-10-07 10:08:20', '2026-10-07 10:08:20'),
(71, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Amar Tea Pvt Ltd, Sanjan\",\"person_name\":\"Rohit Kumar Keshri\",\"email\":\"Rohit.keshri@societytea.com\",\"mobile\":\"9546781237\",\"location\":\"Umbergaon\",\"designation\":\"Safety Officer\"}', '2026-10-07 10:10:51', '2026-10-07 10:10:51'),
(72, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Parksons Cartamundi Pvt Ltd\",\"person_name\":\"Ajay Jha\",\"email\":\"ajayjha@parksonscartamundi.com\",\"mobile\":\"9213008599\",\"location\":\"Pardi\",\"designation\":\"Senior Manager HR\"}', '2026-10-07 10:20:56', '2026-10-07 10:20:56'),
(73, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Parksons Cartamundi Pvt Ltd\",\"person_name\":\"Divyesh Damania\",\"email\":\"divyesh@parksonscartamundi.com\",\"mobile\":\"9909815200\",\"location\":\"Pardi\",\"designation\":\"Executive HR\"}', '2026-10-07 10:23:13', '2026-10-07 10:23:13'),
(74, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Satol chemicals limited\",\"person_name\":\"Pranay Parmar\",\"email\":\"pranayparmar9712@gmail.com\",\"mobile\":\"9099816478\",\"location\":\"Umbergaon\",\"designation\":\"HR executive\"}', '2026-10-07 10:23:32', '2026-10-07 10:23:32'),
(75, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Trans Electeo\",\"person_name\":\"Mansi Desai\",\"email\":\"hr@transelwcteo.in\",\"mobile\":\"8905222233\",\"location\":\"Valsad\",\"designation\":\"MANAGER - HR & ADMIN\"}', '2026-10-07 10:29:15', '2026-10-07 10:29:15'),
(76, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Umedica laboratories Pvt Ltd\",\"person_name\":\"Sudhan\",\"email\":\"sudhantillu.hr@umedicalabs.com\",\"mobile\":\"9726056461\",\"location\":\"Vapi\",\"designation\":\"Sr Manager HR\"}', '2026-10-07 10:29:45', '2026-10-07 10:29:45'),
(77, 1, '{\"participant_type\":\"Individual\",\"person_name\":\"Rahul Jain\",\"email\":\"rahul.jain@praveedh.com\",\"mobile\":\"9024719757\",\"location\":\"Vapi\"}', '2026-10-07 10:38:41', '2026-10-07 10:38:41'),
(78, 1, '{\"participant_type\":\"Individual\",\"person_name\":\"VENDE PRASANTKUMAR MURLIDHAR\",\"email\":\"prasantkumar.vende@pidilite.com\",\"mobile\":\"9638093535\",\"location\":\"Pardi\"}', '2026-10-07 10:39:15', '2026-10-07 10:39:15'),
(79, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Creative Textiles Mill Pvt Ltd\",\"person_name\":\"Ruchika Sunilrao Bhelonde\",\"email\":\"ruchika.bhelonde@creativetextiles.in\",\"mobile\":\"9755972158\",\"location\":\"Vapi\",\"designation\":\"Manager\"}', '2026-10-07 10:42:32', '2026-10-07 10:42:32'),
(80, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Creative Textile Mill Pvt Ltd\",\"person_name\":\"Arun Kumar Mishra\",\"email\":\"akmishra@creativetextiles.in\",\"mobile\":\"9099677432\",\"location\":\"Vapi\",\"designation\":\"Assistant Manager\"}', '2026-10-07 10:44:46', '2026-10-07 10:44:46'),
(81, 1, '{\"participant_type\":\"Company\",\"company_name\":\"Mech engineers\",\"person_name\":\"Vinod d gothi\",\"email\":\"mech.hra@mechengineers.net\",\"mobile\":\"9727707851\",\"location\":\"Valsad\",\"designation\":\"Sr.Executive HR Administration\"}', '2026-10-07 10:47:50', '2026-10-07 10:47:50');

-- --------------------------------------------------------

--
-- Table structure for table `organization_user`
--

CREATE TABLE `organization_user` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `organization_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `participants`
--

CREATE TABLE `participants` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `participant_type` enum('Company','Individual') NOT NULL DEFAULT 'Company',
  `full_name` varchar(150) NOT NULL,
  `company_id` bigint(20) UNSIGNED DEFAULT NULL,
  `designation` varchar(150) DEFAULT NULL,
  `address` text NOT NULL,
  `contact` varchar(15) NOT NULL,
  `email` varchar(150) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `participants`
--

INSERT INTO `participants` (`id`, `participant_type`, `full_name`, `company_id`, `designation`, `address`, `contact`, `email`, `created_at`, `updated_at`) VALUES
(1, 'Company', 'hari narayan', 1, NULL, 'vapi balitha mahalaxmi appt 402', '9898989897', 'harinarayan195126@gmail.com', '2026-09-09 05:41:13', '2026-09-09 05:41:13'),
(2, 'Company', 'harinarayan prajapati', NULL, NULL, 'balitha mahalaxmi A wing appt:402', '9664527870', 'harinarayan195126@gmail.com', '2026-09-09 14:11:07', '2026-09-09 14:11:07'),
(3, 'Company', 'hari narayan', 1, NULL, 'vapi balitha mahalaxmi appt 402', '9664527870', 'harinarayan195126@gmail.com', '2026-09-09 14:12:21', '2026-09-09 14:12:21'),
(4, 'Individual', 'Test', NULL, NULL, 'Test', '9879640077', 'adanivishal@gmail.com', '2026-09-09 14:14:00', '2026-09-09 14:14:00'),
(5, 'Individual', 'Hsvb', NULL, NULL, 'Test', '9662847336', 'physio.bhumi@gmail.com', '2026-09-09 14:18:13', '2026-09-09 14:18:13'),
(6, 'Company', 'Nimesh B patel', 2, NULL, 'Gidc vapi', '9227113222', 'globalvapis@gmail.com', '2026-09-09 16:18:04', '2026-09-09 16:18:04'),
(7, 'Individual', 'Xyz', NULL, NULL, 'Dhhdj', '8160609491', 'xhhh@djj.com', '2026-09-09 22:44:07', '2026-09-09 22:44:07'),
(8, 'Company', 'Kundan singh', 3, NULL, 'Plot no- 72 & 73, J-Type area\nPhase-1st, GIDC, Vapi-396195', '9662053864', 'kundan@r3cropcare.in', '2026-09-09 23:06:50', '2026-09-09 23:06:50'),
(9, 'Company', 'Mujaheddin Siddiqui', 4, NULL, 'Rohitwass Umargam town dist valsad Gujarat 396170', '7490884293', 'mujahiddin189@gmail.com', '2026-09-09 23:08:05', '2026-09-09 23:08:05'),
(10, 'Company', 'MANAN PARMAR', 5, NULL, 'Survey no. 300', '9099915868', 'manan@colordispersions.com', '2026-09-09 23:08:22', '2026-09-09 23:08:22'),
(11, 'Company', 'Priyesh', 6, NULL, 'PLOT NO 1806/13, PHASE III, GIDC, UMBERGAON VALSAD, Valsad, Gujarat, 39617', '8490006003', 'priyesh.v@skindus.com', '2026-09-09 23:10:05', '2026-09-09 23:10:05'),
(12, 'Company', 'Sushil Singh', 7, NULL, 'J-25,GIDC, Vapi, Gujrat-396195', '9924865639', 'daman@plastipackindia.com', '2026-09-09 23:10:10', '2026-09-09 23:10:10'),
(13, 'Company', 'Bharat bhai Mistry', 5, NULL, 'Survey no.300/301\nNear water works \nAbrama, Valsad 396001', '9825149499', 'bharat@colordispersions.com', '2026-09-09 23:10:20', '2026-09-09 23:10:20'),
(14, 'Company', 'Prashant Patel', 8, NULL, 'Plot No 2, OHM Industrial Infrastructure Park, Dehari Road, Umbergaon - 396170', '9638084446', 'pg.enterprise@hotmail.com', '2026-09-09 23:11:46', '2026-09-09 23:11:46'),
(15, 'Company', 'Deepak Parab', 9, NULL, '2623/10,3rd phase', '8469812479', 'deepak.s@mridagroup.com', '2026-09-09 23:13:08', '2026-09-09 23:13:08'),
(16, 'Company', 'Bhavin kothari', NULL, NULL, 'Plot no 812 new gidc\nGundlav', '9033902950', 'bhavin_kothari@yahoo.com', '2026-09-09 23:13:49', '2026-09-09 23:13:49'),
(17, 'Company', 'Vijay joshi', 10, NULL, 'Aarti industries ltd', '9727782233', 'vijay.joshi@aarti-industries.com', '2026-09-09 23:14:52', '2026-09-09 23:14:52'),
(18, 'Company', 'Jayesh Patel', 11, NULL, 'PLANT: 82,85/4,\nGIDC INDUSTRIAL AREA\nGUNDLAV', '7861869288', 'hrdemosha@gmail.com', '2026-09-09 23:16:26', '2026-09-09 23:16:26'),
(19, 'Company', 'Hitesh Patel', 12, NULL, 'Vapi', '9979873465', 'hiteshkumar.patel@merillife.com', '2026-09-09 23:16:30', '2026-09-09 23:16:30'),
(20, 'Company', 'Nishant Upadhyay', 13, NULL, 'Muktanand Marg, chala. Vapi - 396191 Gujarat', '9228277505', 'nishant.upadhyay@merillife.com', '2026-09-09 23:16:35', '2026-09-09 23:16:35'),
(21, 'Company', 'Nantu Das', 14, NULL, 'Nantu Das\nManager - HR \nAsha Cellulose (I) Pvt. Ltd.\nNr. Water Works, Abrama, Valsad - 396001, Gujarat', '9099915870', 'nantudas@ashagroup.net', '2026-09-09 23:17:04', '2026-09-09 23:17:04'),
(22, 'Company', 'Bimal mistry', 10, NULL, 'Aarti industries Ltd', '9727703780', 'bimal.mistry@aarti-industries.com', '2026-09-09 23:17:10', '2026-09-09 23:17:10'),
(23, 'Company', 'Kabindra Singh Kushawaha', 15, NULL, 'Plot no.5303,4th phase GIDC Vapi Valsad 396195', '9998405162', 'kabindra.kushwaha@jtcrop.com', '2026-09-09 23:17:52', '2026-09-09 23:17:52'),
(24, 'Company', 'Manuel christi', 16, NULL, 'Atul', '9904139403', 'manuel_christi@atul.co.in', '2026-09-09 23:17:59', '2026-09-09 23:17:59'),
(25, 'Company', 'Patel Jaivik', 17, NULL, '217/2 GIDC industrial estate Umbergaon, valsad 396170', '9909907179', 'Jvpatel@midmark.com', '2026-09-09 23:18:53', '2026-09-09 23:18:53'),
(26, 'Company', 'Keval Vadiwala', 11, NULL, '82,85/4,\nGIDC, Gundlav \nValsad', '9737537275', 'demoshaplant@gmail.com', '2026-09-09 23:19:06', '2026-09-09 23:19:06'),
(27, 'Company', 'Himanshu a desai', 18, NULL, 'Plot no.69, phases 1 ,gidc,umbargaon.gujrat-396171', '8980831834', 'accounts@pentaautomation.co.in', '2026-09-09 23:20:51', '2026-09-09 23:20:51'),
(28, 'Company', 'Hitesh Patel', 12, NULL, 'Vapi', '9979873462', 'hiteshkumar.patel@merillife.com', '2026-09-09 23:21:30', '2026-09-09 23:21:30'),
(29, 'Company', 'Mitesh Ahir', 19, NULL, 'J-18, Jay Tower, Imran Nagar, Silvassa, Road, Vapi-396195', '8140744414', 'rddesai.associates@gmail.com', '2026-09-09 23:21:56', '2026-09-09 23:21:56'),
(30, 'Individual', 'P.G.Katariya', NULL, NULL, '356, Govinda Complex,GIDC Char Rasta,Silvassa Road,Vapi', '9825112197', 'pg_katariya@yahoo.com', '2026-09-09 23:21:58', '2026-09-09 23:21:58'),
(31, 'Individual', 'Vikash Singh', NULL, NULL, 'Umbergaon -Valsad', '9795961472', 'raviprakashpandey827@gmail.com', '2026-09-09 23:22:26', '2026-09-09 23:22:26'),
(32, 'Company', 'BHATT VIJAYAKUMAR B', 20, NULL, 'Plot No. 2209, Unit V. GIDC Sarigam, Valsad', '7574880176', 'vijaykumar.bhatt@macleodspharma.com', '2026-09-09 23:23:43', '2026-09-09 23:23:43'),
(33, 'Company', 'Dr. Nilesh Karangiya', 10, NULL, 'Aarti Industries Amine division, gate no 3, Gidc phase 2, Vapi-396195', '7069731991', 'nilesh.karangiya@aarti-industries.com', '2026-09-09 23:23:51', '2026-09-09 23:23:51'),
(34, 'Company', 'Sumit Subhash Baviskar', 17, NULL, 'Umebergaon Gujarat -396171', '7574022065', 'sbaviskar@midmark.com', '2026-09-09 23:24:08', '2026-09-09 23:24:08'),
(35, 'Company', 'Shivang Surti', 12, NULL, 'Bilakhia house muktanand marg chala vapi, 396191', '9586435682', 'shivang.surti@merillife.com', '2026-09-09 23:24:27', '2026-09-09 23:24:27'),
(36, 'Company', 'Pithadia Ketankumar', 21, NULL, 'Plot No. 408 409, 2nd Phase, \nGIDC, Vapi, Gujarat 396195', '9099514119', 'ketan.pithadia@aartigroup.com', '2026-09-09 23:24:29', '2026-09-09 23:24:29'),
(37, 'Company', 'Rahul Jadhav', 22, NULL, 'Palgam fatak,umbergaon Dist:Valsad Tal:Talasari Pincode 396171', '7057991023', 'Hr.talasari@captosus.co.in', '2026-09-09 23:25:22', '2026-09-09 23:25:22'),
(38, 'Company', 'Ajay Mekhiya', 23, NULL, 'Plot No 1606 to 1609, GIDC, Sarigam 396155, Taluka Umbergaon Dist Valsad Gujarat', '8980011289', 'ajay.mekhiya@senadorlabs.com', '2026-09-09 23:25:29', '2026-09-09 23:25:29'),
(39, 'Company', 'Kalpesh Vaidya', 20, NULL, 'Plot No. 2209, Unit V, GIDC Sarigam, Valsad', '8511170642', 'kalpeshV@macleodspharma.com', '2026-09-09 23:25:32', '2026-09-09 23:25:32'),
(40, 'Company', 'Mr. Rajesh Nakum', 24, NULL, 'Plot no 805,2&3,3pjase GODC VAPI', '9904155206', 'hr1@sarnachemicals.com', '2026-09-09 23:25:34', '2026-09-09 23:25:34'),
(41, 'Company', 'Sunil Kannur', 25, NULL, 'Survey No. 361, At Post - Angam & Sarigam, Kalay Road, Tal. Umbergaon, Dist. Valsad - 396155', '9879540350', 'sunil.kannur@nrail.com', '2026-09-09 23:25:57', '2026-09-09 23:25:57'),
(42, 'Company', 'Yashwant Patel', 26, NULL, 'Plot No. 408 409, 2nd Phase, \nGIDC, Vapi, Gujarat 396195', '9727782183', 'yashwant.patel@aartigroup.com', '2026-09-09 23:26:14', '2026-09-09 23:26:14'),
(43, 'Company', 'Rajesh Nakum', NULL, NULL, 'Plot no 805, 2&3,3rd phase GIDC VAPI', '9904155206', 'hr1@sarnachemicals.com', '2026-09-09 23:26:40', '2026-09-09 23:26:40'),
(44, 'Company', 'Sunil Kumar Singh', 27, NULL, 'Bhilad', '9327369752', 'sunil.singh@sheelafoam.com', '2026-09-09 23:26:42', '2026-09-09 23:26:42'),
(45, 'Company', 'Dr Vinaydhar', 10, NULL, 'Aarti Industries Ltd,\nGIDC 3rd phase', '9909044264', 'vinaydhar.muraleedharan@aarti-industries.com', '2026-09-09 23:26:47', '2026-09-09 23:26:47'),
(46, 'Company', 'Kesaba Gouda', 25, NULL, 'Survey No. 361, At Post - Angam & Sarigam, Kalay Road, Tal. Umbergaon, Dist. Valsad - 396155', '9327542676', 'kesaba.gouda@nrail.com', '2026-09-09 23:27:15', '2026-09-09 23:27:15'),
(47, 'Company', 'Ajay Mekhiya', 23, NULL, 'Plot No 1606 to 1609, GIDC, Sarigam 396155, Taluka Umbergaon Dist Valsad Gujarat', '8980011289', 'ajay.mekhiya@senadorlabs.com', '2026-09-09 23:28:08', '2026-09-09 23:28:08'),
(48, 'Company', 'Umesh Kumar', 25, NULL, 'Survey No. 361, At Post - Angam & Sarigam, Kalay Road, Tal. Umbergaon, Dist. Valsad - 396155', '8000936227', 'umesh.kumar@nrail.com', '2026-09-09 23:28:17', '2026-09-09 23:28:17'),
(49, 'Company', 'Ravi Mandvawala', 28, NULL, 'Plot No 85/A&B, Phase 1, GIDC, Vapi', '9376740618', 'ravi.mandvawala@modison.com', '2026-09-09 23:28:42', '2026-09-09 23:28:42'),
(50, 'Company', 'Jaideep Mourya', 20, NULL, 'Plot No. 2209, Unit V, GIDC Sarigam, Valsad', '7574880176', 'jaydipm@macleodspharma.com', '2026-09-09 23:29:02', '2026-09-09 23:29:02'),
(51, 'Company', 'Rajesh Nakum', 29, NULL, 'Unit 1 , Plot No 805,3rd Phase G.I.D.C vapi, dist valsad', '9904155206', 'Hr1@sarnachemicals.com', '2026-09-09 23:29:20', '2026-09-09 23:29:20'),
(52, 'Company', 'Akash Veer', 30, NULL, 'Welspun Living Ltd village - Morai , Vapi - 396191', '9325643412', 'akash_veer@welspun.com', '2026-09-09 23:29:29', '2026-09-09 23:29:29'),
(53, 'Company', 'Bhavin Bhavsar', 25, NULL, 'Plot No. 169, Phase II, GIDC, Vapi - 396195', '9727719980', 'bhavin.bhavsar@nrail.com', '2026-09-09 23:29:33', '2026-09-09 23:29:33'),
(54, 'Company', 'Kamlesh Jungale', 25, NULL, 'Plot No. 169, Phase II, GIDC, Vapi - 396195', '9726269600', 'kamlesh.jungale@nrail.com', '2026-09-09 23:30:19', '2026-09-09 23:30:19'),
(55, 'Company', 'Roshan Kumar Behera', 31, NULL, 'Vishv Umiya Foundation project,Jaspur, Ahmedabad -382721', '7008802482', 'roshan.behera@anarock.com', '2026-09-09 23:30:49', '2026-09-09 23:30:49'),
(56, 'Company', 'Satish Sharma', 25, NULL, 'Plot No. 169, Phase II, GIDC, Vapi - 396195', '7278535340', 'satish.sharma@nrail.com', '2026-09-09 23:31:22', '2026-09-09 23:31:22'),
(57, 'Company', 'Pawan', 32, NULL, 'Harish company limited umbergao sanjan road\nAkra Maruti Cha rasta umbergao Town', '6355075429', 'pratiksingh129736@gmail.com', '2026-09-09 23:31:53', '2026-09-09 23:31:53'),
(58, 'Company', 'Samadhan B Patil', 33, NULL, 'Survey No.3112(455/2/A,) MM Techno Engineering, Khuntej Road , Desai Faliya, pariya Valsad-396145', '7359071710', 'samadhan.patil@raymond.in', '2026-09-09 23:31:57', '2026-09-09 23:31:57'),
(59, 'Company', 'Atul Sawant', 34, NULL, 'Phase II GIDC, Vapi', '9727745666', 'atul.sawant@bayer.com', '2026-09-09 23:32:15', '2026-09-09 23:32:15'),
(60, 'Company', 'Kush Amin', 35, NULL, 'Valsad', '9825115995', 'gayatridistributors57@gmail.com', '2026-09-09 23:32:43', '2026-09-09 23:32:43'),
(61, 'Individual', 'Santoshkumar Sadanandan', NULL, NULL, 'C-104, 14/3, Hitarth Coop Housing Society,\nBehind Rofel College, GIDC,', '9825117137', 'santosh1602@gmail.com', '2026-09-09 23:32:52', '2026-09-09 23:32:52'),
(62, 'Company', 'Dipti Bhavesh Patel', 36, NULL, 'Eagle chemical works \nPlot no 29 A First phase GIDC vapi', '7229032227', 'admin@eaglechem.in', '2026-09-09 23:32:59', '2026-09-09 23:32:59'),
(63, 'Individual', 'Vikash Singh', NULL, NULL, 'Umbergaon -Valsad', '9026308467', 'raviprakashpandey827@gmail.com', '2026-09-09 23:33:08', '2026-09-09 23:33:08'),
(64, 'Individual', 'Ravi Prakash Pandey', NULL, NULL, 'Umbergaon -Valsad', '9795961472', 'raviprakashpandey827@gmail.com', '2026-09-09 23:33:52', '2026-09-09 23:33:52'),
(65, 'Company', 'DIPAM DESAI', 37, NULL, 'PLOT NO. 305 TO 307, NEW GIDC, GUNDLAV, VALSAD', '9712044499', 'dipamdesai1981@gmail.com', '2026-09-09 23:33:59', '2026-09-09 23:33:59'),
(66, 'Company', 'KISHAN SHOBHNATH SINGH', 38, NULL, 'E-804 RAJRESIDENCY 2 CHHARWADA ROAD BAITHA VAPI, E 804', '7878733449', 'kishanssingh9@gmail.com', '2026-09-09 23:34:54', '2026-09-09 23:34:54'),
(67, 'Company', 'Bharatkumar Gulabbhai Patel', 39, NULL, 'Bayer Vapi Private Limited.\nPlot no. 306/3, Phase II, GIDC Vapi 396195. Valsad', '9925544838', 'bharat.patel1@bayer.com', '2026-09-09 23:35:34', '2026-09-09 23:35:34'),
(68, 'Company', 'Praful Patel', 40, NULL, 'Colortek(India) Pvt.Ltd Plot No. 239/1 (4494), waterworks road, Off N.H.No.:48, Abrama, Valsad Gujarat - 396001, India', '9638266386', 'finance@colortek-india.in', '2026-09-09 23:36:08', '2026-09-09 23:36:08'),
(69, 'Individual', 'Nilam mundhe', NULL, NULL, 'Vasai east', '9665378508', 'nil.mundhe@gmail.com', '2026-09-09 23:36:23', '2026-09-09 23:36:23'),
(70, 'Company', 'Panchdev Kumar', 41, NULL, 'Bayer Vapi Pvt Ltd GUDC VAPI PLOT NO 306/3, 2nd phase, 396195', '9724284909', 'panchdev.kumar@bayer.com', '2026-09-09 23:36:47', '2026-09-09 23:36:47'),
(71, 'Individual', 'Vasudev Dhaduk', NULL, NULL, 'Amikunj society, Thakkarbapa nagar, Ahmedabad', '9601056380', 'vasudhaduk95@gmail.com', '2026-09-09 23:37:46', '2026-09-09 23:37:46'),
(72, 'Company', 'Rashmikant Patel', 42, NULL, 'Gala No.115,Vapi 99,\nVapi Silvassa Road.\nGIDC Vapi \n396195', '9909021435', 'Rashmikantspatel59@gmail.com', '2026-09-09 23:39:24', '2026-09-09 23:39:24'),
(73, 'Individual', 'Ashish kumar shukla', NULL, NULL, 'Office 417,4th floor fortune land mark gidc char rasta vapi', '9624740837', 'aashienterprise2016@gmail.com', '2026-09-09 23:42:03', '2026-09-09 23:42:03'),
(74, 'Company', 'RATNESH MISHRA', 43, NULL, 'PLOT NO 63 1ST PHASE\nOPP BEST PAPER MILL\nGIDC', '8160449597', 'danielfashions123@gmail.com', '2026-09-09 23:42:54', '2026-09-09 23:42:54'),
(75, 'Company', 'Mandar chitins', 44, NULL, 'W290 , M.I.D.C Industrial area , Rabale , Nvai Mumbai', '7506203181', 'admin@jeekay.net', '2026-09-09 23:44:33', '2026-09-09 23:44:33'),
(76, 'Company', 'Deepkumar Rajeshkumar Rana', 45, NULL, 'UNIT NO. III, SURVEY NO. 224, N.H. NO. 8, VILLAGE NANDIGRAM, BHILAD, Valsad, Gujarat-396105', '9725600737', 'deepkumar@lahorizeera.com', '2026-09-09 23:44:45', '2026-09-09 23:44:45'),
(77, 'Company', 'Jitendra Tiwari', 46, NULL, 'Hemani intermediate pvt LTD \nPlot no 780/1,&2,\n40shade area, GIDC VAPI', '7778916757', 'hr.hemanigroup@gmail.com', '2026-09-09 23:44:56', '2026-09-09 23:44:56'),
(78, 'Company', 'kalpesh panchal', 44, NULL, 'Jeekay Enterprises , W290 , M.I.D.C Industrial area , Rabale , Nvai Mumbai', '9870447638', 'kalpesh.panchal@jeekay.net', '2026-09-09 23:45:44', '2026-09-09 23:45:44'),
(79, 'Company', 'Vijay Patel', 46, NULL, 'Hemani intermediate pvt LTD \nPlot no 780/1&2, 40 shade area GIDC VAPI', '9537091432', 'hr.hemanigroup@gmail.com', '2026-09-09 23:46:20', '2026-09-09 23:46:20'),
(80, 'Company', 'Mandar chitins', 44, NULL, 'W290 , M.I.D.C Industrial area , Rabale , Nvai Mumbai', '7506203181', 'admin@jeekay.net', '2026-09-09 23:47:29', '2026-09-09 23:47:29'),
(81, 'Individual', 'Mayur Patel', NULL, NULL, 'Vapi', '8401325476', 'mayur_7246@yahoo.com', '2026-09-09 23:47:56', '2026-09-09 23:47:56'),
(82, 'Company', 'Unnikrishnan M', 47, NULL, 'Hemani chemiorganic pvt ltd \nPlot no 155, 2nd phase, GIDC VAPI', '7486028512', 'unni.krishnan@hemanichemi.com', '2026-09-09 23:47:56', '2026-09-09 23:47:56'),
(83, 'Company', 'Jatin Joshi', NULL, NULL, 'Gidc vapi', '9714477005', 'jatin.j@adityabirla.com', '2026-09-09 23:48:53', '2026-09-09 23:48:53'),
(84, 'Company', 'Achhal Bhavsar', 48, NULL, 'Ideal dye chem industries \nPlot no 119, 2nd phase, GIDC VAPI', '7990962518', 'sales@idealdyechem.com', '2026-09-09 23:50:20', '2026-09-09 23:50:20'),
(85, 'Company', 'Deep patel', 40, NULL, 'Colortek (india) pvt.ltd Plot No.: 239/1 (4499), Waterworks road, off N.H.No.:48, Abrama, Valsad Gujarat- 396001, India', '7043139149', 'finance@colortek-india.in', '2026-09-09 23:51:28', '2026-09-09 23:51:28'),
(86, 'Company', 'Ankit Bulsara', 10, NULL, 'Plot 801,801/23,IIIrd,GIDC,Vapi-396195,Dist-Valsad,Gujarat', '9227016633', 'ankit.bulsara@aarti-industries.com', '2026-09-09 23:51:34', '2026-09-09 23:51:34'),
(87, 'Individual', 'hari', NULL, NULL, 'testing', '9876543212', 'harinarayan195126@gmail.com', '2026-09-09 23:52:10', '2026-09-09 23:52:10'),
(88, 'Company', 'Ravindra Kanojiya', 49, NULL, 'Block Survey No 3377, S No 500/4 A, NH 8, Killa Pardi- 396125, Valsad, Gujarat', '8200893745', 'ravindra.kanojiya@oneguardian.in', '2026-09-09 23:52:22', '2026-09-09 23:52:22'),
(89, 'Company', 'Praveen Bhanushali', 50, NULL, 'Ideal dye chem industries \nPlot no 156,2nd phase, GIDC VAPI', '9867632174', 'hr@idealdyechem.com', '2026-09-09 23:52:24', '2026-09-09 23:52:24'),
(90, 'Company', 'Paras Prajapati', 51, 'Manager - HR & Admn.', 'INDUSTRIAL BOILERS LTD\nPlot No. 225/1-B,226,227-228, 2nd Phase,\nVapi Industrial Township, \nGIDC,Vapi - 396195\nDist: Valsad', '8511143098', 'hr@indboilers.com', '2026-09-09 23:52:34', '2026-09-09 23:52:34'),
(91, 'Company', 'Sanjay Laxman Nikam', 52, 'Deputy EHS Manager', 'Room no-205, A2, Shivam Residency, Umergaon \nValsad, Gujarat', '9552222604', 'umgehs@hindustanpencils.com', '2026-09-09 23:53:20', '2026-09-09 23:53:20'),
(92, 'Company', 'Murtuza Rangwal', 53, NULL, 'Plot no 17,18,22-45,Survey No 46/2,NH No 48,Bhilad 396105 Dist Valsad Gujarat.', '9033676743', 'murtuza.rangwala@supremegroup.co.in', '2026-09-09 23:53:28', '2026-09-09 23:53:28'),
(93, 'Company', 'KANAIYALAL N BARIA', 54, 'DIRECTOR', 'Plot no. 3715/A-1, A-2 & A3 4th Phase, GIDC Vapi - 396 195', '8238098020', 'office@salonipmpl.com', '2026-09-09 23:54:20', '2026-09-09 23:54:20'),
(94, 'Company', 'Krunal Patel', 40, NULL, 'Colortek (india) Pvt.ltd Plot No.:239/1 (4494), waterworks road, off N.H.No.: 48, Abrama, Valsad Gujarat - 396001, India', '8469646222', 'admin@colortek-india.in', '2026-09-09 23:54:31', '2026-09-09 23:54:31'),
(95, 'Company', 'Shashiraj pravinsinh solanki', 55, 'Sr.Officer', 'Naroli, Silvassa', '9737644854', 'Shashis2828@gmail.com', '2026-09-09 23:56:19', '2026-09-09 23:56:19'),
(96, 'Company', 'Satish Kumar Tandel', 56, NULL, 'Hemani chemicals Pvt ltd\nPlot no A301, sarigam GIDC sarigam -396155', '7486028517', 'hcpl@hemanichemical.com', '2026-09-09 23:56:48', '2026-09-09 23:56:48'),
(97, 'Company', 'Nikita deokar', 57, 'Fire and safety officer', 'Vapi', '9890983704', 'nikita_deokar@welspun.com', '2026-09-09 23:57:11', '2026-09-09 23:57:11'),
(98, 'Company', 'Narendra singh Negi', 58, 'Deputy Manager- HR', 'Umbergaon, Gujarat', '9716325165', 'narendra@mridagroup.com', '2026-09-09 23:58:05', '2026-09-09 23:58:05'),
(99, 'Company', 'Pritesh Dhodi', 59, NULL, '92,93A,Kaidaiya Village,Next to dalwada substation,coastal Highway,Daman UT 396210', '8200385873', 'pritesh.dhodi@supremegroup.co.in', '2026-09-09 23:58:41', '2026-09-09 23:58:41'),
(100, 'Company', 'Tulsiram khane', 46, NULL, 'Hemani intermidates Pvt ltd\nPlot no 1245,46&47, chemicals zone ,sarigam, GIDC \nSarigam-396155', '9537378252', 'hipl.sarigam@hemaniglobal.com', '2026-09-09 23:59:48', '2026-09-09 23:59:48'),
(101, 'Company', 'shashadhar prusty', 60, 'Compliance Manager', 'Plot No 194, Phase 2 , GIDC, Vapi, Dist- Valsad , Gujarat', '7817884163', 'shashadhar7001@gmail.com', '2026-09-10 00:00:09', '2026-09-10 00:00:09'),
(102, 'Company', 'Suraj Chauhan', 61, 'Manager', 'Plot no 407 phase 2 GIDC vapi: 396195', '8140887058', 'suraj.chauhan@growel.com', '2026-09-10 00:01:11', '2026-09-10 00:01:11'),
(103, 'Company', 'Shashiraj pravinsinh solanki', 55, 'Sr.Officer', 'Naroli Silvassa', '9737644854', 'Shashis2828@gmail.com', '2026-09-10 00:01:29', '2026-09-10 00:01:29'),
(104, 'Company', 'Divyesh Kumar K patel', 62, 'Technical Director', 'Plot No .A-2/6016 4th phase Gide Vapi 396195', '9879240241', 'servicepatelengineers@gmail.com', '2026-09-10 00:02:01', '2026-09-10 00:02:01'),
(105, 'Company', 'Yadavendra Singh', 63, 'Director', 'Plot no 646 Rudra Industries \nOpposite KBS collage, Vapi GIDC \nNear Chanod Colony', '9825119831', 'md@rajrudram.com', '2026-09-10 00:03:50', '2026-09-10 00:03:50'),
(106, 'Company', 'Hiren Mahyavanshi', 64, 'Assistant Manager', 'Seeba industries pvt ltd, plot no.02, Survey no.2655,\nNear HP petrol pump, Sanjan Umbergaon road', '7710844916', 'hiren.m@seebagroup.com', '2026-09-10 00:04:07', '2026-09-10 00:04:07'),
(107, 'Company', 'Amit Narhar Limaye', 65, 'General Manager', 'Survey No 304, Village Balda,Pardi 396125, Dist. Valsad, Gujarat', '8320769343', 'amit@rdmultiples.com', '2026-09-10 00:05:48', '2026-09-10 00:05:48'),
(108, 'Company', 'Debangsu Jana', 66, 'CEO', 'Plot no: 07, Survey No: 527/3, Gulshan Industrial Estate, Village: Fansa, Sarigam 396155', '9624449993', 'akrubber@gmail.com', '2026-09-10 00:05:52', '2026-09-10 00:05:52'),
(109, 'Company', 'Sapan Thakar', 67, 'Partner', 'Plot no.2909,gidc,vapi', '9228434604', 'Speciality_sarigam@yahoo.com', '2026-09-10 00:06:48', '2026-09-10 00:06:48'),
(110, 'Company', 'Debangsu Jana', 68, 'CEO', 'Plot no: 1321, 1322, 1323, Opp Banner Pharmacab, GIDC, Sarigam', '9904449996', 'drproducts2018@gmail.com', '2026-09-10 00:06:58', '2026-09-10 00:06:58'),
(111, 'Individual', 'Kunj Dhonde', NULL, NULL, 'Vapi town', '6354070701', 'dhonde.kunj05@gmail.com', '2026-09-10 00:07:14', '2026-09-10 00:07:14'),
(112, 'Company', 'Keturaj Dineshbhai Patel', 69, 'Fire & safety officer', 'Plot No 6101/11,phase iv, GIDC,VAPI,GUJARATI.396195 INDIA.', '9978150072', 'keturaj.safety@chemiesynth.com', '2026-09-10 00:07:39', '2026-09-10 00:07:39'),
(113, 'Company', 'Praful Varli', 70, 'Executive', '217,GIDC Estate, Umbergaon -396171,\nValsad, Gujarat', '7069021317', 'pvarli@midmark.com', '2026-09-10 00:08:37', '2026-09-10 00:08:37'),
(114, 'Company', 'Mer Bhupat', 71, 'EHS officer', 'Plot no 407 II phase GIDC vapi 396195', '9904453096', 'merbhupat888@gmail.com', '2026-09-10 00:08:56', '2026-09-10 00:08:56'),
(115, 'Individual', 'Rameshchandra Nanubhai Prajapati', NULL, NULL, 'Plot No. 7, Sri Bhav-Bhaveswer, Jalaram Society,\nKachigam Road, Land Mark: Near Cycle Store Forum Apartment', '9904849686', 'bhaveshinvapi@hotmail.com', '2026-09-10 00:09:05', '2026-09-10 00:09:05'),
(116, 'Company', 'Jitendra Tiwari', 46, 'EHS officer', 'Hemani intermediate pvt Ltd plot no 780/1&2, 40shead area \nGIDC VAPI', '7778916757', 'hr.hemanigroup@gmail.com', '2026-09-10 00:10:11', '2026-09-10 00:10:11'),
(117, 'Company', 'MANGUBHAI RAMANBHAI PRAJAPATI', 72, 'Proprietor', 'PLOT. NO. C1/324/3, 40 SHED AREA, NEAR N.R. JASANI, G.I.D.C., VAPI, VALSAD, GUJARAT-396195.', '9824062206', 'dkenggvapi@gmail.com', '2026-09-10 00:10:28', '2026-09-10 00:10:28'),
(118, 'Company', 'shibaram malik', 73, 'Proprietor ship', '204, Heena Avenue,GIDC, Char Rasta.\nValsad, Gujarat, 396195.', '9510069937', '3sconsultancy119@gmail.com', '2026-09-10 00:10:42', '2026-09-10 00:10:42'),
(119, 'Company', 'Sonu Kumar Yadav', 74, 'EHS Officer', 'SURVEY NO. 37 / 1 / PAIKI 20 & 1945 / 91,OHM INDUSTRIAL PARK,Near Coastal Highway\nVILLAGE -DAHERI, TAL. : UMBERGAON, DIST: VALSAD.\nGUJARAT-396171', '7827500622', 'hr.umb@karbonsteel.com', '2026-09-10 00:10:44', '2026-09-10 00:10:44'),
(120, 'Company', 'Tapash Pramanick', 75, 'Manager', '74/8-9 Daman Industrial estate village Kadaiya Nani Daman 396210', '9601551988', 'tapash.pramanick@polycab.com', '2026-09-10 00:11:13', '2026-09-10 00:11:13'),
(121, 'Company', 'Prakash Prabhakar Gajre', 76, 'Safety officer', 'Plot no. 57,D/B,1st Phase,GIDC, VAPI', '9998383195', 'vapi@makwellgroup.com', '2026-09-10 00:11:40', '2026-09-10 00:11:40'),
(122, 'Company', 'Sunil Nayak', 11, 'Assistant Manager - HR & Admin', '82,85/4,\nGIDC Gundlav Valsad', '8866636278', 'snsunilnaik21@gmail.com', '2026-09-10 00:11:55', '2026-09-10 00:11:55'),
(123, 'Company', 'VIJAY KUMAR PATEL', 46, 'HR Executive', 'HEMANI INTERMEDIATES PVT LTD plot 780/1&2,40 shed area GIDC VAPI 396195', '9537091432', 'hr.hemanigroup@gmail.com', '2026-09-10 00:12:26', '2026-09-10 00:12:26'),
(124, 'Company', 'CHANDAN BISHWAKARMA', 77, 'MANAGER', 'MORAI INDUSTRIAL PARK, PLOT NO. M-17, MORAI VAPI-396191', '9662968350', 'applmoraihr@gmail.com', '2026-09-10 00:12:41', '2026-09-10 00:12:41'),
(125, 'Company', 'Jay Mehta', 75, 'Deputy General Manager', '74/8-9 Daman Industrial estate village Kadaiya Nani Daman 396210', '9033005585', 'jay.mehta@polycab.com', '2026-09-10 00:12:43', '2026-09-10 00:12:43'),
(126, 'Company', 'Jayesh Arvindbhai Ahir', 78, 'HR Manager', 'Nandigam opposite jain mandir bhilad nandigam396105', '9537328880', 'jayesh.ahir@nelsongp.com', '2026-09-10 00:13:34', '2026-09-10 00:13:34'),
(127, 'Company', 'PRAJAPATI ILESHKUMAR RAMJIBHAI', 79, 'Proprietor', 'Off Add:-Plot No.C1/324/ 3, 40 Shed GIDC Vapi Gujarat- 396195\nWorkshop Add:- Survey No 946/16, Milestone  Ind.Park Karvad,Vapi Gujarat  396195.', '9924116602', 'djenggvapi@gmail.com', '2026-09-10 00:13:41', '2026-09-10 00:13:41'),
(128, 'Company', 'Shashiraj pravinsinh solanki', 55, 'Sr.Officer', 'High school faliya,  Naroli, Silvassa', '9737644854', 'Shashis2828@gmail.com', '2026-09-10 00:13:55', '2026-09-10 00:13:55'),
(129, 'Company', 'Dinesh Surti', 80, 'Senior Manager - HR', 'Survey No. 2397, Kalgam Road, Opp. SRP Camp, Near Coastal Highway, Umbari, Valsad - Gujarat', '9726182007', 'dinesh.s@krisflexipacks.com', '2026-09-10 00:14:00', '2026-09-10 00:14:00'),
(130, 'Company', 'Jayesh Patel', 11, 'DGM - HR & Admin', '82,85/4,\nGIDC Gundlav Valsad', '7861869288', 'hrdemosha@gmail.com', '2026-09-10 00:14:23', '2026-09-10 00:14:23'),
(131, 'Company', 'Satish Kumar Tandel', 56, 'Admin Manager', 'HEMANI chemicals pvt ltd plot A301 Sarigama GIDC Sarigam -396155', '7486028517', 'hcpl@hemanichemical.com', '2026-09-10 00:15:26', '2026-09-10 00:15:26'),
(132, 'Company', 'Bharat Yadav Patil', 81, 'Manager', 'NAVIN CHEMICALS .\nPLOT NO 317/4&5. \n40 SHED AREA. \nGIDC VAPI-396195', '9227859201', 'navinchemical@gmail.com', '2026-09-10 00:16:17', '2026-09-10 00:16:17'),
(133, 'Company', 'Keval Vadiwala', 11, 'Safety Officer', '82,85/4,\nGIDC Gundlav Valsad', '9737537275', 'demoshaplant@gmail.com', '2026-09-10 00:16:28', '2026-09-10 00:16:28'),
(134, 'Company', 'PRAJAPATI DEEPAMKUMAR ILESHBHAI', 82, 'Proprietor', 'Plot No.C1/324/3,Shree Ganesh Industries,GIDC Vapi,GIDC Vapi,dist. Valsad, Pin. Code- 396195 Gujarat', '6355386217', 'deepamengineers24@gmail.com', '2026-09-10 00:16:46', '2026-09-10 00:16:46'),
(135, 'Company', 'TULSHIRAM KHANE', 46, 'HR Executive', 'HEMANI INTERMEDIATES PVT LTD plot, 1246,47,&48 sarigam GIDC sarigam 396155', '9537378252', 'hipl.sarigam@hemaniglobal.com', '2026-09-10 00:18:23', '2026-09-10 00:18:23'),
(136, 'Company', 'P S VIJAYARAGHAVAN', 83, 'GENERAL MANAGER', 'Plot No-798/2, 2nd phase, GIDC ,VAPI', '9898417335', 'psvijay@lschemicals.com', '2026-09-10 00:18:45', '2026-09-10 00:18:45'),
(137, 'Company', 'Dr Sandesh S Ramteke', 84, 'General Manager', 'Polyblend Masterbatch Industries \nNew GIDC Umargam \nDist Valsad', '9224151663', 'sandeshrmtk@gmail.com', '2026-09-10 00:19:06', '2026-09-10 00:19:06'),
(138, 'Company', 'DEVANG KAMLESHBHAI PATEL', 85, 'PARTNER', 'SURVEY NO.425/1/2/3/41,DAMANGANGA INDUSTRIAL PARK-2,DUNGRA,VAPI,VALSAD,GUJARAT-396195.INDIA', '9574078009', 'mankiindustries@gmail.com', '2026-09-10 00:19:32', '2026-09-10 00:19:32'),
(139, 'Company', 'Darshil Masrani', 86, 'HR EXECUTIVE', '215 New Gundlav GIDC Valsad', '9974646891', 'admin@navamiflavours.com', '2026-09-10 00:19:56', '2026-09-10 00:19:56'),
(140, 'Individual', 'Shantikumar Dahyabhai patel', NULL, NULL, 'Office no 327/328,3rd floor heena arcade gidc 4 rasta Vapi', '9825296051', 'shantilalpatel1957@gmail.com', '2026-09-10 00:20:24', '2026-09-10 00:20:24'),
(141, 'Company', 'Pravin Bhanushali', 48, 'HR assistant', 'Ideal dye chem industries, plot 155 2 nd phase GIDC VAPI 396195', '9867632174', 'ideal.123461@yahoo.co.in', '2026-09-10 00:21:03', '2026-09-10 00:21:03'),
(142, 'Company', 'Dr.Mayur D Patel', 87, 'FMO', '32, Kalapana park So, Abrama , Valasd 396002', '9904048811', 'dr.mayur08@yahoo.com', '2026-09-10 00:24:04', '2026-09-10 00:24:04'),
(143, 'Company', 'Dr.Ritisha Bhatt', 88, 'Factory Medical Officer', 'Welspun Living Limited \nVapi Morai Gujarat 396191', '6357331707', 'ritisha_bhatt@welspun.com', '2026-09-10 00:24:46', '2026-09-10 00:24:46'),
(144, 'Company', 'Jatin Champaneri', 89, 'Maintenance Manager', '215 New Gundlav GIDC Valsad', '8866232673', 'admin@navamiflavours.com', '2026-09-10 00:24:54', '2026-09-10 00:24:54'),
(145, 'Company', 'Unnikrishnan', 47, 'Factory Manager', 'Hemani chemiorganic pvt ltd plot 156,2nd phase GIDC VAPI 396195', '7486028512', 'unni.krishnan@hemanichemi.com', '2026-09-10 00:25:34', '2026-09-10 00:25:34'),
(146, 'Company', 'Manish Patel', 89, 'QC/QA Manager', '215 New Gundlav GIDC Valsad', '7600386543', 'admin@navamiflavours.com', '2026-09-10 00:26:29', '2026-09-10 00:26:29'),
(147, 'Company', 'Vikash Ranga', 90, 'AGM HR', 'GIDC,Plastic Zone, Sarigam', '8469429282', 'vikash.ranga@rashtriyametal.com', '2026-09-10 00:26:35', '2026-09-10 00:26:35'),
(148, 'Company', 'Hiral Ahir', 91, 'HR Executive', 'Vibrant Business Park, Office No.01, Plot No. 201, National Highway, Phase 1, Vapi, Gujarat 396195', '8469868486', 'hrvapi@anawilvapi.in', '2026-09-10 00:26:40', '2026-09-10 00:26:40'),
(149, 'Company', 'Sambod kumar', 92, 'HR Manager', 'S.No.315/2 plot No 2, Morai Industrial Park Tarluka Pardi,Valsad gujrat -396191', '8511179512', 'admin.vapi@statusquo.in', '2026-09-10 00:28:15', '2026-09-10 00:28:15'),
(150, 'Company', 'Dr Vinaydhar Muraleedharan', 10, 'Factory Medical Officer', 'Aarti Industries Ltd, Vapi', '9909044264', 'vinaydhar.muraleedharan@aarti-industries.com', '2026-09-10 00:28:22', '2026-09-10 00:28:22'),
(151, 'Company', 'KetanKumar sumanbhai Patel', 93, 'ETP Officer', 'Salvav Dadri faliya ta.vapi dist. Valsad Gujarat pin - 396191', '8799456005', 'ketanpatel047@gmail.com', '2026-09-10 00:28:46', '2026-09-10 00:28:46'),
(152, 'Company', 'Anchal Bhavsar', 48, 'Production Incharge', 'Ideal dye chem industries plot 119,2nd phase GIDC VAPI 396195', '7990962518', 'hr@hemaniplt.com', '2026-09-10 00:28:56', '2026-09-10 00:28:56'),
(153, 'Company', 'Akash Veer', 88, 'Factory Safety Officer', 'Welspun Living Limited\nMorai Vapi Gujarat 396191', '9325643412', 'akash_veer@welspun.com', '2026-09-10 00:29:04', '2026-09-10 00:29:04'),
(154, 'Individual', 'Dr Hiren Bhupendrabhai patel', NULL, NULL, '19 , Binanagar, abrama ,near overbridge ,valsad', '9737270403', 'hiren5mbbs@gmail.com', '2026-09-10 00:29:19', '2026-09-10 00:29:19'),
(155, 'Company', 'Akash Nama', 90, 'Sr Manager EHS', 'GIDC, Plastic Zone Sarigam', '9680670996', 'ehs.srgm@rashtriyametal.com', '2026-09-10 00:29:46', '2026-09-10 00:29:46'),
(156, 'Company', 'Shabbir Lokhandwala', 94, 'Unit Head', 'KK POONJA PRIVATE LIMITED \nPlot no 1422,\n3rd phase \nGIDC, vapi\n396195', '9377001528', 'shabbir@kkpoonka.com', '2026-09-10 00:30:31', '2026-09-10 00:30:31'),
(157, 'Company', 'SAMBHAV JAIN', 95, 'Head Of Operations', 'Plot 7 S No 338, Industrial Building\nTa-Pardi, Balda, Gujarat, 396125', '9766058701', 'adgfilterscience@gmail.com', '2026-09-10 00:31:36', '2026-09-10 00:31:36'),
(158, 'Company', 'PADMA RAJU', 96, 'MANAGER HR', 'PARDI, BALDA\nPARDI NASIK ROAD\nTA- PARDI\nDIST-VALSAD', '7069005603', 'padmaraju@avantifeeds.com', '2026-09-10 00:31:40', '2026-09-10 00:31:40'),
(159, 'Individual', 'Rameshchandra Nanubhai Prajapati', NULL, NULL, 'Plot No. 7, Sri Bhav-Bhaveswer, Jalaram Society,\nKachigam Road, Land Mark: Near Cycle Store Forum Apartment', '9904849686', 'bhaveshinvapi@hotmail.com', '2026-09-10 00:31:47', '2026-09-10 00:31:47'),
(160, 'Company', 'GOVINDBHAI VISHVAKARMA', 97, 'MANAGER', 'Survey No. 121, Nani Tambadi,\nVapi, Gujarat, India- 396193', '9327184862', 'hr.wfp@wheelpackaging.in', '2026-09-10 00:32:09', '2026-09-10 00:32:09'),
(161, 'Company', 'Akshay Patel', 94, 'Manager', 'KK POONJA PRIVATE LIMITED \nPlot no 1422\n3rd phase\nGidc\nVapi 396195', '7574884855', 'dispatch@kkpoonja.com', '2026-09-10 00:32:10', '2026-09-10 00:32:10'),
(162, 'Company', 'KIRANKUMAR HASMUKHLAL LAD', 96, 'SR. OFFICER HR', 'PARDI BALDA', '7567244888', 'hrguj@avantifeeds.com', '2026-09-10 00:34:30', '2026-09-10 00:34:30'),
(163, 'Company', 'Ashish Singh', 98, 'HR Executive', 'Yasho industries Ltd Plot no 1713 Phase 3 GIDC Vapi', '7567271110', 'singh05ashish@gmail.com', '2026-09-10 00:37:36', '2026-09-10 00:37:36'),
(164, 'Company', 'Hrushikesh K Dahivalkar', 99, 'Store Head', 'Umbergaon GIDC , Opp. GEB Power House\nDist- Valsad \nGujarat - 396171', '9662646606', 'store.nationalcoolingtowers@gmail.com', '2026-09-10 00:39:52', '2026-09-10 00:39:52'),
(165, 'Company', 'Sourabh Bansal', 100, 'Director', 'Motapondha, Kaprada', '9414433955', 'sb@riyoindia.com', '2026-09-10 00:40:05', '2026-09-10 00:40:05'),
(166, 'Company', 'Mukesh singh', 101, 'Assistant manager EHS', 'Yasho industries Ltd Unit 1 Plot no 2514-2515 Phase IV GIDC vapi', '7567271110', 'ehs@yashoindustries.com', '2026-09-10 00:40:21', '2026-09-10 00:40:21'),
(167, 'Company', 'Satish R Patel', 98, 'Factory Manager', 'Yasho industries Ltd Unit 1 Plot no 2514-2515 Phase IV GIDC. Vapi', '9824701863', 'satish@yashoindustries.com', '2026-09-10 00:42:30', '2026-09-10 00:42:30'),
(168, 'Company', 'Neel Prajapati', 102, 'Assistant Manager Hr', '1816/1817 Manda, Sarigam.', '9913549344', 'hr@rilindia.in', '2026-09-10 00:47:13', '2026-09-10 00:47:13'),
(169, 'Individual', 'Soubhagya Bhaskar Das', NULL, NULL, 'Chanod, vapi', '9737065832', 'info@shivshaktiacid.com', '2026-09-10 00:49:10', '2026-09-10 00:49:10'),
(170, 'Company', 'Patel pravinbhai Bhagubahi.', 103, 'Manager', 'Shanti intermediates pvt ltd.\nPlot no - 1001/9, third phase ,GIDC  vapi-396195. Dist - valsad.', '9727782189', 'pravin.patel@aartigroup.com', '2026-09-10 00:50:00', '2026-09-10 00:50:00'),
(171, 'Company', 'Alpesh Payel', 104, 'Sr.Manager', 'Plot 97 silvassa road Gidc vapi', '9909666167', 'hr.pm1@shahpaper.com', '2026-09-10 00:50:45', '2026-09-10 00:50:45'),
(172, 'Company', 'Ashish Yuvraj Patil', 105, 'Manager', '702/9, Vijay Pump Lane\n40 Shed Area, GIDC', '9575655709', 'sales@supersulphates.in', '2026-09-10 00:51:56', '2026-09-10 00:51:56'),
(173, 'Company', 'Neeraj Chhabra', 106, 'Incharge', 'Techno Colour Industries\nPlot No. 1201/3,\nPhase - 3, \nGIDC, Vapi - 396195', '9913549593', 'tci.neeraj@gmail.com', '2026-09-10 00:52:06', '2026-09-10 00:52:06'),
(174, 'Company', 'Bipinbhai Kantilal Varli', 107, 'HR-Manager', 'A1-302 Sarigam GIDC', '8128276209', 'bvarli@premiermedcorp.com', '2026-09-10 00:52:14', '2026-09-10 00:52:14'),
(175, 'Individual', 'Bhavin Parekh', NULL, NULL, 'NILKANTH SOCIETY\nBEHIND J P PARDIWALLA COLLEGE', '9328018094', 'bhavinparekh755@gmail.com', '2026-09-10 00:53:13', '2026-09-10 00:53:13'),
(176, 'Company', 'GAURAV TIWARI', 48, 'Maintenance Engineer', 'Ideal dye chem industries plot -119,2nd phase GIDC VAPI -396195', '8109189818', 'ideal.123461@yahoo.co.in', '2026-09-10 00:54:00', '2026-09-10 00:54:00'),
(177, 'Company', 'Hitesh Kulkarni', 9, 'HR.', '2623/10,3rd phase GIDC,umbergaon', '8530507632', 'deepak.s@mridagroup.com', '2026-09-10 00:54:25', '2026-09-10 00:54:25'),
(178, 'Company', 'Ronak Barot', 107, 'AGM-MR', 'A1-302 Sarigam GODC', '9099096496', 'rbarot@premiermedcorp.com', '2026-09-10 00:55:09', '2026-09-10 00:55:09'),
(179, 'Company', 'Deepak Parab', 9, 'Sr. HR Executive', '2623/10,3rd phase,GIDC,Umbergaon', '8469812479', 'deepak.s@mridagroup.com', '2026-09-10 00:55:40', '2026-09-10 00:55:40'),
(180, 'Company', 'Baraiya Ravindra Kumar Jamnadas', 108, 'Senior Manager Safety', 'Madelin Enterprises Private Limited\nSurvey No21/P, Plot No-11&215 to 231\nSarigam-396155', '9824874494', 'ravindra.baraiya@madelin.net', '2026-09-10 00:56:27', '2026-09-10 00:56:27'),
(181, 'Individual', 'Kiran kapdi', NULL, NULL, 'Sai sanghrila appt. Killa pardi', '9879375289', 'brjppems.killapardi@gmail.com', '2026-09-10 00:56:32', '2026-09-10 00:56:32'),
(182, 'Company', 'Ashish Singh', 98, 'HR Executive', 'Yasho industries Ltd unit 2 1713 Phase 3 GIDC vapi', '7567271110', 'hr.u2@yashoindustries.com', '2026-09-10 00:56:43', '2026-09-10 00:56:43'),
(183, 'Company', 'Yatinkumar Jayantilal Patel', 109, 'Sr.Executive- EHS', 'Vapi 1st phase', '9723298333', 'ehs@avikpharma.com', '2026-09-10 00:57:19', '2026-09-10 00:57:19'),
(184, 'Company', 'DILIP MAHALA', 48, 'Maintenance Engineer', 'IDEAL dye chem industries plot 156,2nd phase GIDC VAPI 396195', '7567015812', 'ideal.123461@yahoo.co.in', '2026-09-10 00:58:11', '2026-09-10 00:58:11'),
(185, 'Company', 'Ravi Patel', 110, 'Deputy Manager', 'Plot no 1504,1505,1506/1 \n3rd phase,\nGidc ,\nVapi.', '9727488331', 'ravi.patel@heranba.com', '2026-09-10 00:58:13', '2026-09-10 00:58:13'),
(186, 'Company', 'Kiran patel', 109, 'Ass.manager-HRA', '1st phase vapi', '9913684600', 'administration@avikpharma.com', '2026-09-10 00:59:27', '2026-09-10 00:59:27'),
(187, 'Company', 'Pritesh Ottamchand Karania', 111, 'Manager', 'Sr no 255,256/1, Near V.Gaurd village Morai Vapi 396195', '9376940054', 'patelpackagingdadra@gmail.com', '2026-09-10 01:00:55', '2026-09-10 01:00:55'),
(188, 'Company', 'Sanjay dubey', 110, 'Asst.Manager', 'Plot No 2214,2215\n3rd Phase,\nGidc,\nVapi', '9904180301', 'sanjaydubey@heranba.com', '2026-09-10 01:00:57', '2026-09-10 01:00:57'),
(189, 'Company', 'Kamlesh Lad', 112, 'Owner', 'Girnar Khushboo  Plaza , offuce no 31 , GIDC vapi', '9924344117', 'dreamengg23@gmail.com', '2026-09-10 01:01:56', '2026-09-10 01:01:56'),
(190, 'Company', 'Deepak Dubey', 100, 'HR', '1487, Motaponda, Tal-kaprada Dist-Valsad Gujarat', '7818990502', 'deepak.dby@gmail.com', '2026-09-10 01:04:19', '2026-09-10 01:04:19'),
(191, 'Company', 'Dr. Shilpa Mehta', 34, 'FMO', 'Plot No. 306/396195\n\nPhase 2, GIDC', '7874800405', 'shilpa.mehta@bayer.com', '2026-09-10 01:05:53', '2026-09-10 01:05:53'),
(192, 'Company', 'Kabindra Singh Kushawaha', 15, 'Dy Manager HR', 'Plot no 5303 4th phase GIDC Vapi Valsad 396195', '9998405162', 'kabindra.kushwaha@jtcrop.com', '2026-09-10 01:06:16', '2026-09-10 01:06:16'),
(193, 'Company', 'Yamini Patil', 113, 'HR Assistant', '786/1, 40 shed area, GIDC Vapi, Gujarat 396195', '9274006733', 'hr@vnffindiaa.com', '2026-09-10 01:07:29', '2026-09-10 01:07:29'),
(194, 'Company', 'Vikas Sitaram Patil', 114, 'Q.C.Chemist', 'The Standard chemical Co.Pvt.Ltd.,1302/2,III Phase GIDC Vapi,Dist Valsad Gujarat', '9969051414', 'vikasptl1414@gmail.com', '2026-09-10 01:11:21', '2026-09-10 01:11:21'),
(195, 'Company', 'Hitesh Parmar', 115, 'HR Executive', 'Killa pardi\nGidc balda pardi', '7623980678', 'parmarhitesh00@gmail.com', '2026-09-10 01:11:43', '2026-09-10 01:11:43'),
(196, 'Company', 'Patel Hiral Sureshbhai', 116, 'HR-Executive', 'Plot No.1103 & 1104, III PHASE,GIDC,VAPI,GUJARAT-396195\nSANDHYA ORGANOC CHEMICALS PRIVATE LIMITED', '9586624804', 'vapihr@sandhya-group.com', '2026-09-10 01:12:11', '2026-09-10 01:12:11'),
(197, 'Company', 'Rambirsingh Gulbirsingh Tomar', 117, 'Sr. GM (Operation)', 'Foods and inns limited \nNavi nagri, dulsad road ,\nVillage vankal , district valsad, pin 396007.\nM.no.9824110954', '9824110954', 'rstomar@foodsandinns.com', '2026-09-10 01:14:51', '2026-09-10 01:14:51'),
(198, 'Company', 'Hardik Parmar', 118, 'Lead', 'MOGRAWADI valsad', '7567391205', 'parmarhrdk@gmail.com', '2026-09-10 01:16:38', '2026-09-10 01:16:38'),
(199, 'Company', 'Amulbhai kikubhai Vatar', 119, 'Maintenance Engineer', 'Plot No. 1207,\nIll Phase, G.I.D.C., VAPI - 396 195.', '8758638274', 'amul.vatar@pilchemicals.com', '2026-09-10 01:18:03', '2026-09-10 01:18:03'),
(200, 'Company', 'ARUN RAJBHAR', 116, 'HR', 'Plot No.2808 to 2811, GIDC SARIGAM, GUJARAT-396155', '9152179810', 'hrsic@sandhya-group.com', '2026-09-10 01:18:23', '2026-09-10 01:18:23'),
(201, 'Individual', 'KetanKumarsumanbhai Patel', NULL, NULL, 'Salvav Dadri faliya ta. Vapi, district valsad, Gujarat , pin 396191', '8799456005', 'ketanpatel047@gmail.com', '2026-09-10 01:19:20', '2026-09-10 01:19:20'),
(202, 'Company', 'Bhavik Dineshbhai Bhatt', 116, 'EHS-EXECUTIVE', 'Plot No.1103 & 1104, III PHASE,GIDC,VAPI,GUJARAT-396195\nSANDHYA ORGANOC CHEMICALS PRIVATE LIMITED', '8530685656', 'environment@sandhya-group.com', '2026-09-10 01:23:36', '2026-09-10 01:23:36'),
(203, 'Company', 'PATEL NIKETANBHAI AMRATBHAI', 120, 'Executive', 'Plot no. 911,912, 3rd phase GIDC VAPI', '9662309420', 'admin.vapi@megafine.in', '2026-09-10 01:27:22', '2026-09-10 01:27:22'),
(204, 'Company', 'Krishnakant Pandey', 121, 'Executive HR & Admin', 'Plot no 187 2nd phase gidc vapi', '9725752508', 'kpandey@mangaladrugs.com', '2026-09-10 01:32:31', '2026-09-10 01:32:31'),
(205, 'Company', 'PATEL JASH JAYANTIBHAI', 120, 'Officer', 'Plot no 911,912 3rd phase GIDC', '9924002646', 'admin.vapi@megafine.in', '2026-09-10 01:32:36', '2026-09-10 01:32:36'),
(206, 'Company', 'Jaymal Bakulbhai patel', 122, 'Sr.officer', 'Mangalam drugs and organic limited unit-2, plot no.1203,3rd phase G.I.D.C vapi,valsad-396195', '8866751546', 'pateljaymal007@gmail.com', '2026-09-10 01:35:09', '2026-09-10 01:35:09'),
(207, 'Company', 'Prashant Singh', 123, 'AGM HR and Admin', 'Survey No 633/1 ,634,635,636,638,641,726,732,736,741,743,747,748,752 Village Tadgam Tal Umbergaon District Valsad 936135', '8141264777', 'prashant.singh@westernequipments.com', '2026-09-10 01:35:21', '2026-09-10 01:35:21'),
(208, 'Company', 'Pithadia Ketankumar', 124, 'HOD Safety', 'Plot No 408-409\nPhase 2nd\nGIDC Vapi', '9099514119', 'ketan.pithadia@aartigroup.com', '2026-09-10 01:35:44', '2026-09-10 01:35:44'),
(209, 'Company', 'Nitin Metaliya', 125, 'Manager HR', '1916, GIDC Sarigam.Valsad.', '8460287502', 'nitinmetaliya729@gmail.com', '2026-09-10 01:38:18', '2026-09-10 01:38:18'),
(210, 'Company', 'Yashwant Patel', 124, 'Factory Manager', 'Plot No 408-409\nPhase 2nd\nGIDC Vapi', '9727782183', 'yashwant.patel@aartigroup.com', '2026-09-10 01:38:25', '2026-09-10 01:38:25'),
(211, 'Company', 'Ketul Patel', 126, 'Sr. Executive', '229/1, Rola Mota Faliya at Post :- Dungari', '9724252207', 'ketulkumar.patel@merillife.com', '2026-09-10 01:39:27', '2026-09-10 01:39:27'),
(212, 'Individual', 'Pragnesh Gopaljj Tandel', NULL, NULL, '706, Adoni Palace, Daman\nTin Batti', '9638896738', 'pragneshtandel01@gmail.com', '2026-09-10 01:40:34', '2026-09-10 01:40:34'),
(213, 'Company', 'Sameer Ustad', 27, 'Manager HR', 'D 21, Gokul Vihar, Tokarkhada, Silvassa - 396230', '9714502751', 'sameer.ustad@sheelafoam.com', '2026-09-10 01:42:50', '2026-09-10 01:42:50'),
(214, 'Company', 'Rajesh Kumar M Mishra', 127, 'factory Manager', 'Plot no 1735\n3rd phase \nGIDC \nVAPI', '9662238920', 'OTS1090@pidilite.com', '2026-09-10 01:45:09', '2026-09-10 01:45:09'),
(215, 'Company', 'Vipulkumar Makwana', 128, 'Officer EHS', 'Nath Industries Ltd-Unit: Nath Chemicals, Plot No.294-296, 2nd Phase, GIDC, Vapi.', '8758801644', 'vipul7800123@gmail.com', '2026-09-10 01:48:02', '2026-09-10 01:48:02'),
(216, 'Company', 'Mehul bhagat', 129, 'HR', 'Plot No.6310, IVth Phase, G.I.D.C. Vapi, Gujarat 396195', '9537920154', 'mehul@bhageriagroup.com', '2026-09-10 01:48:20', '2026-09-10 01:48:20'),
(217, 'Company', 'Maganbhai G.Savalia', 130, 'Director', 'Plot.No.340,LIC Sector,GIDC Vapi', '9879530003', 'parmeshwar465@yahoo.com', '2026-09-10 01:48:27', '2026-09-10 01:48:27'),
(218, 'Company', 'Kanixa Ashok Padvaliya', 131, 'HR Executive', 'Survey No.109/2, Bhilad- Zaroli, Zaroli, Taluka: Umbergaon,Dist:Valsad, Gujarat,Pin code-396105, India', '8155050933', 'hr@phhealthcare.com', '2026-09-10 01:49:55', '2026-09-10 01:49:55'),
(219, 'Company', 'Sanjay Karali Prasad Kar', 132, 'Operation Manager', 'Plot No 199/1, 2839 GIDC , Umbergaon, Dist.Valsad , Gujarat - 396171', '9974668867', 'sanjaykar@rajivplastics.in', '2026-09-10 01:50:01', '2026-09-10 01:50:01'),
(220, 'Company', 'Ajaykumar Khalapbhai Patel', 133, 'Asst.Manager', 'Ajay K Patel,At:Chichwada,near school,post:Atul,dist/ta.:Valsad', '9722850473', 'ajay.patel@hubergroup.com', '2026-09-10 01:50:35', '2026-09-10 01:50:35'),
(221, 'Company', 'Sanket Patil', 134, 'Manager', 'C-1/B-518,New GIDC, Gundlav-396035, Valsad Gujarat India', '9981565055', 'info@markwestco.com', '2026-09-10 01:52:34', '2026-09-10 01:52:34'),
(222, 'Company', 'Lachlan B. Patel', 108, 'Manager safety', 'Madelin Enterprises Private Limited\nSarigam Gujarat', '6352786915', 'lb.patel@madelin.net', '2026-09-10 01:52:52', '2026-09-10 01:52:52'),
(223, 'Company', 'Anshu Pathak', 135, 'Hr Executive', 'Plot no 22,survey no 335 balda industrial estate village balda pardi district valsad Gujarat 396125', '6354288659', 'hr@apollo-industries.com', '2026-09-10 01:56:08', '2026-09-10 01:56:08'),
(224, 'Company', 'Mitesh Chauhan', 136, 'Director', 'Plot No.652 Near KBS college 100 shed Area , G.I.DC vapi -396195', '9377161898', 'mitesh@uniformsynthetics.co.in', '2026-09-10 01:58:07', '2026-09-10 01:58:07'),
(225, 'Company', 'Mahavir Prasad Garodia', 137, 'Partner', 'Plot no. 1, S. No.193 with 10825\nAmbach kherlav road \nAmbach, taluka- paradi\nDist Valsad Gujarat 396145', '9328169104', 'industriesgoodluck@gmail.com', '2026-09-10 02:03:22', '2026-09-10 02:03:22'),
(226, 'Company', 'Mitesh Chauhan', 138, 'Director', 'Plot no 652,Near KBS College 100 shed area GIDC vapi -396195', '9377161898', 'mitesh@uniformsynthetics.co.in', '2026-09-10 02:03:22', '2026-09-10 02:03:22'),
(227, 'Company', 'Shaily poshia', 139, 'Sr. HR', 'Survey No. 20/8, Plot No.192, Damanganga Industrial Park- 2, Karvad, Vapi, Gujarat 396195', '7984475954', 'evikafoods.hr@gmail.com', '2026-09-10 02:03:40', '2026-09-10 02:03:40'),
(228, 'Company', 'Vikas Sakoji', 140, 'Sr. Manager HR & Admin', 'Toray Kusumgar Advanced Textile Pvt. Ltd., Plot No 5001/A, GIDC Sarigam, Tal -Umargam, Dist - Valsad, Gujarat - 395155', '7573012404', 'vikas.sakoji.n8@mail.toray', '2026-09-10 02:11:22', '2026-09-10 02:11:22'),
(229, 'Company', 'Shivakant jha', 141, 'Sr.Executive', 'Mangalam drugs and organic limited unit-1, plot no.187, 2nd phase,G.I.D.C vapi-396195', '6205297677', 'ehs1@mangalamdrugs.com', '2026-09-10 02:12:29', '2026-09-10 02:12:29'),
(230, 'Company', 'Nilesh Bhandari', 142, 'HR', 'Baumer Technologies India Pvt Ltd', '9924198032', 'nbhandari@baumer.com', '2026-09-10 02:13:34', '2026-09-10 02:13:34'),
(231, 'Company', 'Kirit Shah', 143, 'E M', 'plor No.154\nGIDC Rd\nPhase 2, GIDC', '9375914719', 'kiritshah2050@gmail.com', '2026-09-10 02:16:23', '2026-09-10 02:16:23'),
(232, 'Company', 'Rahul Jha', 144, 'Sr. Executive', 'Plot no 41 1st phase GIDC vapi Gujarat', '8460142458', 'hrvapi@unimarkremedies.com', '2026-09-10 02:16:32', '2026-09-10 02:16:32'),
(233, 'Company', 'Pramod Tripathi', 145, 'Consultant - Safety & Engineering', 'Toray Kusumgar Advanced Textile Pvt.Ltd, Plot No - 5001/A, GIDC Sarigam, Tal -Umargam, Dist - Valsad, Gujarat - 395155.', '7573012040', 'pramod.tripathi.j6@mail.toray', '2026-09-10 02:18:04', '2026-09-10 02:18:04'),
(234, 'Company', 'Abhilash george', 146, 'Asst manager Hr', '362/2,3 & 4, shree ganesh industrial estate, kachigam, daman', '9725549701', 'abgeo1986@gmail.com', '2026-09-10 02:18:09', '2026-09-10 02:18:09'),
(235, 'Company', 'Chetan Patil', 143, 'Accountant', 'Shop No.154\nGIDC Rd\nPhase 2, GIDC', '7574855070', 'kiritshah2050@gmail.com', '2026-09-10 02:18:44', '2026-09-10 02:18:44'),
(236, 'Company', 'Dr. Shilpa Mehta', 34, 'FMO', 'Plot No. 306/396195\n\nPhase 2, GIDC', '7874800405', 'dr.shilpa265@gmail.com', '2026-09-10 02:19:58', '2026-09-10 02:19:58'),
(237, 'Company', 'Mr. Atul Sawant', 34, 'Head HSE', 'Bayer Vapi Pvt Ltd \nGIDC PLOT NO 306', '9727745666', 'atul.sawant@bayer.com', '2026-09-10 02:22:41', '2026-09-10 02:22:41'),
(238, 'Company', 'Rajeshwar Singh', 147, 'GM Energy', 'Survey No 833,Village-Naroli, Silvassa -396235', '9574007595', 'rajeshwarbsingh@gmail.com', '2026-09-10 02:24:57', '2026-09-10 02:24:57'),
(239, 'Company', 'Bharat Patel', 34, 'Manager Safety', 'Bayer Vapi Pvt Ltd \nGIDC PLOT 306', '9925544838', 'bharat.patel1@bayer.com', '2026-09-10 02:25:02', '2026-09-10 02:25:02'),
(240, 'Company', 'Kapildev Pandya', 148, 'Head-Safety', 'Plot-3-11, GIDC 1st Phase, Vapi-396195', '7874074301', 'kapildev.pandya@upl-ltd.com', '2026-09-10 02:37:20', '2026-09-10 02:37:20'),
(241, 'Individual', 'Sajan Anandrao Vichare', NULL, NULL, '115/118 Panchratna Building, Gidc char Rasta, Vapi', '9825140531', 'sajan_vichare@yahoo.com', '2026-09-10 02:38:49', '2026-09-10 02:38:49'),
(242, 'Company', 'Manan Parmar', 5, 'Manager', 'Survey no. 300/301\nNear water works\nAbrama\nValsad 396001', '9099915868', 'manan@colordispersions.com', '2026-09-10 02:43:50', '2026-09-10 02:43:50'),
(243, 'Company', 'Bharat Mistry', 5, 'GM Accounts', 'Survey no.300/301\nNear water works \nAbrama, Valsad 396001', '9825149499', 'bharat@colordisperson.com', '2026-09-10 02:45:44', '2026-09-10 02:45:44'),
(244, 'Company', 'Shahnawaz Shaikh', 149, 'Senior Manager HR & IR', 'Survey No 192,193,194, Village Nahuli, Tal Umbergaon, Dist Valsad', '9099033115', 'shahnawaz.shaikh@tataconsumer.com', '2026-09-10 02:46:37', '2026-09-10 02:46:37'),
(245, 'Company', 'S P Pandey', 150, 'Plant in Charge', 'Plot No 100, Vapi Selvassa Road, GIDC Vapi 396195', '9016522471', 'info@toyotachemicals.co.in', '2026-09-10 02:47:04', '2026-09-10 02:47:04'),
(246, 'Company', 'Mukesh H das', 151, 'Head -Employee Relations', '3-11 GIDC Vapi', '9909995000', 'dasmh@upl-ltd.com', '2026-09-10 02:49:36', '2026-09-10 02:49:36'),
(247, 'Company', 'Sanjay Babariya', 150, 'Supervisor', 'Plot No 100, Vapi Silvassa Road, GIDC Vapi 396195', '9825327176', 'info@toyotachemicals.co.in', '2026-09-10 02:50:16', '2026-09-10 02:50:16'),
(248, 'Company', 'Hardik Patel', 152, 'EHS&E / Sustainability Manager', 'Bhilad.', '9727739466', 'hardik.patel@tsubaki-nakashima.com', '2026-09-10 02:52:10', '2026-09-10 02:52:10'),
(249, 'Company', 'Shreedhar Pradeep Bulchandani', 153, 'Operations Manager', 'C-58/59, 100 shed area GIDC Vapi', '9909399809', 'prod@polyolsandpolymers.net', '2026-09-10 02:54:41', '2026-09-10 02:54:41'),
(250, 'Company', 'Twinkle Jigarbhai Vanjara', 154, 'Asst Manager HR', 'A: City Survey No NA 124/4/1 & City Survey No NA 780/2, \nManekpur , Khattalwada Road, Apar Industries, Umbergaon, \nSanjan, Valsad, Gujarat, 396120', '8655409262', 'twinkle@eurobondacp.com', '2026-09-10 02:57:20', '2026-09-10 02:57:20'),
(251, 'Company', 'Lachhabhai Bahadurbhai Patel', 108, 'Manager', 'Sarigam', '6352786915', 'lb.patel@madelin.net', '2026-09-10 02:58:14', '2026-09-10 02:58:14');
INSERT INTO `participants` (`id`, `participant_type`, `full_name`, `company_id`, `designation`, `address`, `contact`, `email`, `created_at`, `updated_at`) VALUES
(252, 'Company', 'Khushi Patel', 155, 'HR Asst Executive', 'A: City Survey No NA 124/4/1 & City Survey No NA 780/2, \nManekpur , Khattalwada Road, Apar Industries, Umbergaon, \nSanjan, Valsad, Gujarat, 396120', '8976820755', 'adminfactory@eurobondacp.com', '2026-09-10 03:03:37', '2026-09-10 03:03:37'),
(253, 'Company', 'Sonal Rinjad', 155, 'HR Executive', 'A: City Survey No NA 124/4/1 & City Survey No NA 780/2, \nManekpur , Khattalwada Road, Apar Industries, Umbergaon, \nSanjan, Valsad, Gujarat, 396120', '8976820755', 'hrfactory@eurobondacp.com', '2026-09-10 03:04:49', '2026-09-10 03:04:49'),
(254, 'Company', 'Sachin Patil', 156, 'EHS manager', 'Plot no. 1802-1805 phase 3 GIDC Vapi', '9925777757', 'sachin9925m@gmail.com', '2026-09-10 03:06:11', '2026-09-10 03:06:11'),
(255, 'Company', 'Jatin Kamli', 155, 'Manager Plant HR & Accounts', 'A: City Survey No NA 124/4/1 & City Survey No NA 780/2, \nManekpur , Khattalwada Road, Apar Industries, Umbergaon, \nSanjan, Valsad, Gujarat, 396120', '8828238385', 'jatin@eurobondacp.com', '2026-09-10 03:06:16', '2026-09-10 03:06:16'),
(256, 'Company', 'Suresh Patel', 157, 'HR Executive', 'Plot No.6101/11,4th.Phase.GIDC VAPI', '9638959699', 'csspl.hr@chemisynth.com', '2026-09-10 03:06:42', '2026-09-10 03:06:42'),
(257, 'Company', 'Vijay joshi', 10, 'Chief manager safety', 'Aarti industries Ltd vapi', '9727782233', 'vijay.joshi@aarti-industries.com', '2026-09-10 03:07:22', '2026-09-10 03:07:22'),
(258, 'Company', 'KALPESH C DESAI', 158, 'HOD ADMIN', 'NEAR WATER WORKS, ABRAMA, VALSASD-396001', '9106819704', 'kalpeshdesai@ashacel.com', '2026-09-10 03:08:01', '2026-09-10 03:08:01'),
(259, 'Company', 'Bimal Mistry', 10, 'Chief manager safety', 'Aarti industries Ltd', '9727703780', 'bimal.mistry@aarti-industries.com', '2026-09-10 03:08:07', '2026-09-10 03:08:07'),
(260, 'Company', 'Pankaj Javle', 156, 'HR manager', 'Plot no. 1802 1805 phase 3 GIDC Vapi', '9586415629', 'ehs@skant.com', '2026-09-10 03:08:29', '2026-09-10 03:08:29'),
(261, 'Company', 'Suhas Mehta', 159, 'Safety Manager', 'Plastiblends India Limited \nSurvey No 74, Kadaiya, Daman', '7574808002', 'suhas@kolsitegroup.com', '2026-09-10 03:08:29', '2026-09-10 03:08:29'),
(262, 'Company', 'Debangsu Jana', 160, 'CEO', 'Plot no: 734/1 & 734/2, 40 Shed Area, GIDC Vapi, 396195', '9904449996', 'dripl.sarigam@gmail.com', '2026-09-10 03:10:16', '2026-09-10 03:10:16'),
(263, 'Company', 'SAMIT D SHAH', 158, 'GM OPERATION', 'Near water work, Abrama, valsad-396001', '9825216726', 'samitshah@ashacel.com', '2026-09-10 03:10:34', '2026-09-10 03:10:34'),
(264, 'Company', 'Shailesh Patel', 161, 'Officer', 'Plot No.749, 40 shed area. GIDC, Vapi', '9714105103', 'sales@vicoforge.com', '2026-09-10 03:16:52', '2026-09-10 03:16:52'),
(265, 'Company', 'Vinod D Gothi', 162, 'HR Manager', 'Plot No. 803/1,2,3 & 1003, New GIDC, Gundlav, N.H. No-48, Valsad, Gujarat 396035', '9727707851', 'mech.hra@mechengineers.net', '2026-09-10 03:18:59', '2026-09-10 03:18:59'),
(266, 'Company', 'Mohanlal Rawal', 152, 'Deputy Manager', 'Survey No. NA-87/1, Zaroli Mission Road, Bhilad, Vasad, Gujarat - 396105', '9075098566', 'mohanlal.rawal@tsubaki-nakashima.com', '2026-09-10 03:19:40', '2026-09-10 03:19:40'),
(267, 'Company', 'Kirit Panchal', NULL, NULL, 'Plot No.749, 40 shed area. GIDC. Vapi-396 195', '9104597106', 'kirit.pachal@vicoforge.com', '2026-09-10 03:19:45', '2026-09-10 03:19:45'),
(268, 'Company', 'Parmar Mikesh manojbhai', 163, 'HR executive', 'B/h K.D.B high school sarigam mahyavanshi faliya\nNear Nirankari bhavan,396155', '8758422646', 'mikeshparmar692@gmail.com', '2026-09-10 03:19:52', '2026-09-10 03:19:52'),
(269, 'Company', 'Sushant suryavanshi', 164, 'Sr. MANAGER EHS', 'Phase II, Vapi', '9730281510', 'sushant.suryavanshi@keva.co.in', '2026-09-10 03:21:49', '2026-09-10 03:21:49'),
(270, 'Company', 'RITESH S PATEL', 162, 'HR Executive', 'Plot No. 803/1,2,3 & 1003, New GIDC, Gundlav, N.H. No-48, Valsad, Gujarat 396035', '6359700894', 'mech.hra@mechengineers.net', '2026-09-10 03:21:53', '2026-09-10 03:21:53'),
(271, 'Company', 'Ankurkumar R Patel', 152, 'Manager EHS', 'TN India private limited \nBhilad and Dadra Unit', '9909280369', 'ankur.patel@tsubaki-nakashima.com', '2026-09-10 03:22:13', '2026-09-10 03:22:13'),
(272, 'Company', 'Deepak Pasad', 165, 'Manager', 'Plot no 4407, plastic zone GIDC Sarigam', '9714094099', 'hemrolling@gmail.com', '2026-09-10 03:22:32', '2026-09-10 03:22:32'),
(273, 'Company', 'Prajapati Brijesh Chandradev', 166, 'Sr.Executive', 'Khatalwada sanjana Umbergaon valsad Gujarat 396120', '8104483849', 'hrd.factory@vivaacp.com', '2026-09-10 03:24:05', '2026-09-10 03:24:05'),
(274, 'Company', 'Divyeshbhai chhaniyabhai ganvit', 167, 'Sr. Clark(HR Department )', 'Plot no. 27,1 phase,GIDC, vapi-396195', '9586313486', 'hrchemiesynth@gmail.com', '2026-09-10 03:27:47', '2026-09-10 03:27:47'),
(275, 'Company', 'Niral K Shah', 168, 'Proprietor', 'Shop no 02 samrat complex opp VIA hall GIDC char rasta vapi', '9824506011', 'sfsniralshah@gmail.com', '2026-09-10 03:28:12', '2026-09-10 03:28:12'),
(276, 'Company', 'bhavin patel', 167, 'Sr.chemist', 'Plot No.27,1ST Phase, GIDC Estate Vapi-396 195', '8866309669', 'Csl@chemiesynth.com', '2026-09-10 03:28:30', '2026-09-10 03:28:30'),
(277, 'Company', 'Madhav Naik', 169, 'Manager', 'Plot No. 22-C1, 1st Phase, GIDC, Vapi', '9924455527', 'madhav.naik@aartipharmalabs.com', '2026-09-10 03:28:48', '2026-09-10 03:28:48'),
(278, 'Company', 'Hasmukh Bhandari', 170, 'Hr', 'Survey No.413,431,358,Vill-Tembhi,Sanjan-Umbergaon Road,Ta-Umbergaon,Dist-Valsad 396150', '9909996617', 'hasmukhb@bhalariametal.com', '2026-09-10 03:30:09', '2026-09-10 03:30:09'),
(279, 'Company', 'Manilal Kateshiya', 171, 'Asst. Manager EHS', 'Plotno.206.GIDC Sarigam Ta. Umargam Dist. Valsad', '9824792416', 'mkateshiya@calibrechem.com', '2026-09-10 03:30:10', '2026-09-10 03:30:10'),
(280, 'Company', 'Devang shah', 172, 'Asst manager Account', 'Survey no 336 Dadaripada Anklas', '9328288561', 'accounts.silvassa@everestholovisions.com', '2026-09-10 03:30:43', '2026-09-10 03:30:43'),
(281, 'Company', 'Satish Devram Shinde', 173, 'Manager Commercial', 'Premco global Ltd Plot No 75,76,77,92,93,& 94, Umbergoan Industria,52 Hector', '9168204899', 'satish@premcoglobal.com', '2026-09-10 03:31:43', '2026-09-10 03:31:43'),
(282, 'Company', 'Viral Bheda', 174, 'Head - Accounts & Finance', 'Plot No. 72,73 J type Area GIDC Vapi', '7878555956', 'viral@r3cropcare.com', '2026-09-10 03:34:05', '2026-09-10 03:34:05'),
(283, 'Company', 'Chirag Naik', 175, 'Manager EHS', 'Plot no.903.GIDC Sarigam.Ta. Umargam.Dist. Varsad', '9898084066', 'cnaik@calibrechem.com', '2026-09-10 03:37:48', '2026-09-10 03:37:48'),
(284, 'Company', 'Abha Sandeep. Surti', 173, 'Assistant Manager', 'Premco global ltd plot no 75, 76, 77, 92 & 94 Umbergoan Industrial,52 Hector', '9081903331', 'adminumg@premcoglobal.com', '2026-09-10 03:44:44', '2026-09-10 03:44:44'),
(285, 'Company', 'Anand Kumar Ashok bhai Nayaka', 176, 'Senior safety officer', 'Gujarat polysol chemical Limited Vapi plot No.1734 3rd phase Gidc vapi-396195 Dist.valsad Gujarat', '7405369910', 'safetyhealth@gpcpl.net', '2026-09-10 03:47:29', '2026-09-10 03:47:29'),
(286, 'Company', 'Richard Anthony Almeida', 177, 'Admin and Sec to Director', 'A1-2105, Third Phase, GIDC, Vapi- 396195.', '9712523520', 'director@paperpoly.in', '2026-09-10 03:47:51', '2026-09-10 03:47:51'),
(287, 'Company', 'PAPPU PAL', 178, 'Manager- HR & Compliance', 'Plot No 136/B&C, II- Phase, GIDC Vapi, Tal- Vapi, Dist- Valsad Gujarat - 396195\n\nSurvey No. 123, Vapi Daman Road Village- Chala, Tal- Vapi, Dist- Valsad Gujarat - 396191', '7600846406', 'pappu.pal@daman.creativegarments.com', '2026-09-10 03:48:10', '2026-09-10 03:48:10'),
(288, 'Individual', 'Udaykumay Bhandari', NULL, NULL, 'Udawada Town, Pardi, Valsad.', '7698555006', 'udaybhandari79@gmail.com', '2026-09-10 03:49:16', '2026-09-10 03:49:16'),
(289, 'Individual', 'Ashok shingala', NULL, NULL, '223, Panchratna Gidc char rasta, Vapi', '9825631699', 'ashokshingala.62@gmail.com', '2026-09-10 03:49:28', '2026-09-10 03:49:28'),
(290, 'Company', 'PANKAJ KUMAR JHA', 179, 'Head- HR & Compliance', 'Plot No. 157/158, GIDC, Phase -2, Ind. Areas, Vapi, Tal- Vapi, Dist-Valsad Gujarat \n\nSurvey No. 120&237C, Village- Balitha, Koliwad, Via- Chala, Tal-Vapi, Dist-Valsad Gujarat - 396191', '9996219921', 'pankaj.blr@creativegarments.com', '2026-09-10 03:51:40', '2026-09-10 03:51:40'),
(291, 'Company', 'HIREN B. PATEL', 180, 'Safety officer', 'Plot no. 1/A,GIDC industrial estate  national  highway,  vapi-369195', '9662156581', 'hirenpatel1633@gmail.com', '2026-09-10 03:52:05', '2026-09-10 03:52:05'),
(292, 'Company', 'Miraj Dilip Ahir', 181, 'Manager HR', 'EPL Ltd,\nDhanoli Bhilad', '9979994292', 'miraj.ahir09@gmail.com', '2026-09-10 03:52:07', '2026-09-10 03:52:07'),
(293, 'Company', 'Asit Samarendra Mitra', 177, 'Production Head', 'A1-2105, Third Phase, GIDC Vapi- 396195.', '9328461993', 'mitra.asit93@gmail.com', '2026-09-10 03:53:26', '2026-09-10 03:53:26'),
(294, 'Company', 'Manoj Ramanbhai Patel', 177, 'Maintenance Executive', 'A1-2105, Third Phase, GIDC Vapi- 396195', '8511110308', 'director@paperpoly.in', '2026-09-10 03:56:50', '2026-09-10 03:56:50'),
(295, 'Company', 'Nirmit Vyas', 182, 'DGM EHS', 'Valsad', '9825040816', 'nirmitvyas@waaree.com', '2026-09-10 03:57:29', '2026-09-10 03:57:29'),
(296, 'Company', 'Navin patel', 183, 'Sr. Officer', 'Chala, vapi', '9687757682', 'navinpatel10170@gmail.com', '2026-09-10 03:59:44', '2026-09-10 03:59:44'),
(297, 'Company', 'Narendra Himmatsingh Thakur', 184, 'General Administrators', 'Balbir Rolling Mills Pvt Ltd\nVillage Morai, Taluka Pardi, Vapi, District Valsad. Pin 396191', '9224240425', 'brml1@balbir.in', '2026-09-10 04:00:23', '2026-09-10 04:00:23'),
(298, 'Company', 'Soban mehri', 185, 'Officer', 'Chala,vapi', '7567072791', 'soban.mehri@merillife.com', '2026-09-10 04:00:49', '2026-09-10 04:00:49'),
(299, 'Company', 'Parmeshwar Ramkhelavan Maurya', 177, 'Store Helper', 'A1-2105, Third Phase, GIDC Vapi - 396195.', '9081950320', 'mitra.asit93@gmail.com', '2026-09-10 04:00:56', '2026-09-10 04:00:56'),
(300, 'Company', 'Sunil Rambhai Patel', 186, 'AGM', 'N h 48 abrama valsad pin 396001', '9925203365', 'sunilpatel@sidmak.com', '2026-09-10 04:02:06', '2026-09-10 04:02:06'),
(301, 'Company', 'Brijesh Desai', 186, 'Executive HR', 'N h 48 abrama valsad pin 396001', '8511428091', 'hrvalsad@sidmak.com', '2026-09-10 04:03:23', '2026-09-10 04:03:23'),
(302, 'Company', 'Ganesh Patil', 187, 'Manager', 'Bayer Vapi Pvt.Ltd. Vapi', '7405116258', 'ganesh.patil1@bayer.com', '2026-09-10 04:03:40', '2026-09-10 04:03:40'),
(303, 'Company', 'Shaktivel Nadar', 188, 'HR Admin Exec', 'Plot No 276/2, GIDC Phase-II, Umbergaon, Dist-Valsad, Gujarat-396171', '9867178959', 'hr@budhrajapackaging.com', '2026-09-10 04:04:16', '2026-09-10 04:04:16'),
(304, 'Company', 'Ankur Patel', 189, 'Sr.Executive', 'Plot no-170-175,2nd phase,GIDC,Vapi', '8511992662', 'ankur.patel@keva.co.in', '2026-09-10 04:04:38', '2026-09-10 04:04:38'),
(305, 'Company', 'Shvetal C.Vyas', 190, 'HR Officer', 'Ecoplast Ltd \nN.H.8, Water works cross Road,\nAbrama Valsad 396001', '9979436345', 'rvyas@ecoplastindia.com', '2026-09-10 04:05:19', '2026-09-10 04:05:19'),
(306, 'Company', 'Pratyaksha Patel', 191, 'Manager', 'Plot No, 1403, 1404, & 1405. 3rd phase, GIDC vapi,', '9737172477', 'Gm@kromaindustries.com', '2026-09-10 04:05:36', '2026-09-10 04:05:36'),
(307, 'Company', 'PATEL MAYANKKUMAR NAVINDRABHAI', 192, 'Asst fire safety officer', 'Valsad', '9727391421', 'mayupatel.4445@gmail.com', '2026-09-10 04:06:36', '2026-09-10 04:06:36'),
(308, 'Company', 'Sanjay M.Rathod', 193, 'Cleark', 'B.D.C.A.Shopping Center\nStadium Road Valsad 396001', '9106589259', 'rvyas@ecoplastindia.com', '2026-09-10 04:07:58', '2026-09-10 04:07:58'),
(309, 'Company', 'Bhupendra Mishra', 194, 'HR', 'Plot no 232 A1/15 Bhadkmora Vapi Dist Valasa Gujarat 396195', '8905904413', 'bhupendramishra.2009@rediffmail.com', '2026-09-10 04:14:13', '2026-09-10 04:14:13'),
(310, 'Company', 'Nimisha patel', 88, 'Assistant manager', 'Welspun Living limited Village - Morai Vapi - 396191', '9979032069', 'nimisha_patel@welspun.com', '2026-09-10 04:14:35', '2026-09-10 04:14:35'),
(311, 'Company', 'Vivek singh', 195, 'Manager', 'Sheela foam LTD \nTalwada near bhilad \nValsad Gujarat', '9574000751', 'vivek.singh@sheelafoam.com', '2026-09-10 04:19:50', '2026-09-10 04:19:50'),
(312, 'Company', 'Prince yadav', 196, 'HRD', 'Plot no 787/1\n40shed Area\n2nd phase GIDC\nVapi,valsad,Gujarat\nPin 396195', '9695990957', 'prince.yadav@kewalkiran.com', '2026-09-10 04:20:10', '2026-09-10 04:20:10'),
(313, 'Company', 'Himanshu Thakkar', 197, 'Incharge', 'Gala no 8, Diamond Industrial Estate,\nAntiyawad, Dabhel, Daman', '7016606672', 'hmtdaman@gmail.com', '2026-09-10 04:21:43', '2026-09-10 04:21:43'),
(314, 'Individual', 'Patel Tarunkumar Bachubhai', NULL, NULL, 'Atgam Wadi Faliya,\nTa-Dist:- Valsad\nGujarat-396045', '9879110578', 'pateltarun33@gmail.com', '2026-09-10 04:21:46', '2026-09-10 04:21:46'),
(315, 'Company', 'Pranay Parmar', 198, 'HR executive', 'B/h kdb High school sarigam mahyavanshi faliya near nirankari bhavan sarigam 396155', '9099816478', 'pranayparmar9712@gmail.com', '2026-09-10 04:23:16', '2026-09-10 04:23:16'),
(316, 'Company', 'DALPATSINH CHHOTUSINH THAKOR', 199, 'Admin', 'Killap Pardi, Damani Zampa\nValsad, Gujarat 396125', '9879110306', 'dctvdt6266@gmail.com', '2026-09-10 04:23:53', '2026-09-10 04:23:53'),
(317, 'Individual', 'Bhupendra Gandhi', NULL, NULL, 'Valsad,', '9909570056', 'infinityhrservices.vapi1@gmail.com', '2026-09-10 04:26:04', '2026-09-10 04:26:04'),
(318, 'Company', 'Prathamesh Mahadik', 10, 'Assistant Manager', 'Plot No-609/610, 100 Share Area, GIDC, Vapi-396195, District Valsad, Gujarat', '8007750146', 'prathamesh.mahadik@aarti-industries.com', '2026-09-10 04:30:06', '2026-09-10 04:30:06'),
(319, 'Company', 'Harit Kharbari', 196, 'Maintenance Manager', 'Plot No787/1\n40shed Area2nd phase\nGIDC,Vapi,Valsad,Gujarat pin-396195', '8866284858', 'harit.kharbari@kewalkiran.com', '2026-09-10 04:31:00', '2026-09-10 04:31:00'),
(320, 'Company', 'Gyanendra Kumar Nandlal Singh', 196, 'General Manager', 'Plot No 787/1,40Shed Area,2nd phase,GIDC,Vapi,\nValsad,Gujarat,Pin -396195', '9426861274', 'gksingh@kewalkiran.com', '2026-09-10 04:36:23', '2026-09-10 04:36:23'),
(321, 'Company', 'Umesh Prajapati', 34, 'HR head', 'Plot no 306/3 II phase,GIDC VAPI 396195', '9274861351', 'umesh.prajapati@bayer.com', '2026-09-10 04:37:03', '2026-09-10 04:37:03'),
(322, 'Company', 'Ketan kumar Patel', 200, 'HR Head', 'Plot No.290/1, Phase II, Near Sardar Chowk, GIDC, Vapi - 396195', '7227086116', 'hr@setcoinks.com', '2026-09-10 04:38:13', '2026-09-10 04:38:13'),
(323, 'Company', 'Prince Yadav', 196, 'HRD', 'Plot No787/1,40Shed Area,2nd Phase,\nGIDC,Vapi, Valsad,\nGujarat,Pin-396195', '9695990957', 'prince.yadav@kewalkiran.com', '2026-09-10 04:40:22', '2026-09-10 04:40:22'),
(324, 'Company', 'Manish Ramani', 200, 'Production Manager', 'Plot No.290/1, Phase II, Near Sardar Chowk, GIDC, Vapi - 396195.', '8347506101', 'ranjith.p@setcoinks.com', '2026-09-10 04:41:10', '2026-09-10 04:41:10'),
(325, 'Company', 'Hemang Haria', 201, 'Director', 'Survey No: 454/1/2, Road No: 19,\nFansa Chowk, Near Sarigam GIDC,\nNext to Asian Paints, Via: Bhilad, Tal: Umargam, Dist: Valsad\nGujarat - 396155', '9820166226', 'royalstrips@live.com', '2026-09-10 04:43:42', '2026-09-10 04:43:42'),
(326, 'Company', 'MANSI DIPAM DESAI', 202, 'CRM', 'C-1/707 NEW GIDC ESTATE GUNDLAV VALSAD 396035', '8905222233', 'hr@transelectro.in', '2026-09-10 04:45:29', '2026-09-10 04:45:29'),
(327, 'Company', 'Ananya Fashions Pvt Ltd', 194, 'HR', 'Plot no 232 A1/15 Bhadkmora GIDC Vapi Dist- Valsad  Gujarat 396195', '8905904413', 'admin@ananyafashions.in', '2026-09-10 04:46:28', '2026-09-10 04:46:28'),
(328, 'Company', 'DIPAM DESAI', 37, 'MANAGER - HR & ADMIN', 'PLOT NO. 305 TO 307, NW GIDC, GUNDLAV, VALSAD 396035', '9712044499', 'hr@artgroupindia.com', '2026-09-10 04:46:50', '2026-09-10 04:46:50'),
(329, 'Company', 'MITUL SHAH', 203, 'HR MANAGER', 'JSL INDUSTRIES LTD, N.H.NO.08, MOGAR, TAL- ANAND - 388340', '8128438554', 'hr@jslmogar.com', '2026-09-10 04:53:16', '2026-09-10 04:53:16'),
(330, 'Company', 'Gunguniya pintu suresh bhai', 204, 'Q.c', 'Dehali tokanpada bhilad valsad 396105', '9638855705', 'pintugunguniya06@gmail.com', '2026-09-10 04:53:30', '2026-09-10 04:53:30'),
(331, 'Company', 'Yogesh chhibu koli', 204, 'Packer', 'Maroli koli vad gamrao umbergaon -396130', '9687747610', 'pintugunguniya06@gmail.com', '2026-09-10 04:57:50', '2026-09-10 04:57:50'),
(332, 'Company', 'Prasad Pitre', 205, 'Manager EHS', 'D1-502,Sundaram resi.\nNear swapn srushti, Bhestsn', '7559238355', 'pppitre123@gmail.com', '2026-09-10 05:06:07', '2026-09-10 05:06:07'),
(333, 'Company', 'Falguni Jayantilal Desai', 206, 'Asst. General Manager', 'Plot No- 69/C, J Type, Phase - 1, GIDC, Vapi - 396195, Dist - Valsad', '9824109535', 'hrm@gtbl.in.net', '2026-09-10 05:10:08', '2026-09-10 05:10:08'),
(334, 'Company', 'Krunal Shastri', 164, 'AM-HR/IR', 'Plot. No. 170 to 175,\nG.I.D.C Industrial Estate,\nVapi – 396 195, Dist. Valsad,State - Gujarat', '9033618108', 'krunal.shastri@keva.co.in', '2026-09-10 05:13:19', '2026-09-10 05:13:19'),
(335, 'Company', 'Chandra Shekhar Kumar Gupta', 207, 'Manager', 'Sarigam, Nargol Road, GIDC', '9452233659', 'ehs.sarigam@survivaltechnologies.in', '2026-09-10 05:14:00', '2026-09-10 05:14:00'),
(336, 'Company', 'Brijesh Kumar Mishra', 207, 'Manager', 'Sarigam, Nargol Road, GIDC', '9558718282', 'admin.vapi@survivaltechnologies.in', '2026-09-10 05:15:46', '2026-09-10 05:15:46'),
(337, 'Company', 'Mitesh Nitin Mistry', 208, 'Executive Admin', 'Pidilite Industries Ltd.\nPlot No 23\nB Road, GIDC Vapi', '7046417444', 'mitesh.mistry@pidilite.com', '2026-09-10 05:16:16', '2026-09-10 05:16:16'),
(338, 'Company', 'Pritesh Naranbhai Ahir', 208, 'Assistant Admin', 'Pidilite Industries Ltd \nPlot No 23 \nB Road, GIDC, Vapi.', '9726981537', 'pritesh.ahir@pidilite.com', '2026-09-10 05:18:39', '2026-09-10 05:18:39'),
(339, 'Individual', 'KAUSHIL ASHOKBHAI PRAJAPATI', NULL, NULL, '40difence colony\nchankapuri new sama road', '9099366849', 'kaushilranpara@gmail.com', '2026-09-10 05:18:58', '2026-09-10 05:18:58'),
(340, 'Individual', 'Vinod Chavan', NULL, NULL, 'Vapi', '9724312988', 'vschavan103@redifmail.com', '2026-09-10 05:19:42', '2026-09-10 05:19:42'),
(341, 'Company', 'Snehal patel', 209, 'Engineering head', '4 phase gidc vapi', '9328932886', 'engg@bhageriagroup.com', '2026-09-10 05:19:53', '2026-09-10 05:19:53'),
(342, 'Company', 'Ms. Kiran Bhatia', 140, 'Sr. Executive', 'Toray Kusumgar Advanced Textile Pvt.Ltd, plot No - 5001/A, GIDC Sarigam, Tal -Umargam, Dist- Valsad, Gujarat - 395155', '7573012405', 'kiran.bhatia.r9@mail.toray', '2026-09-10 05:24:45', '2026-09-10 05:24:45'),
(343, 'Company', 'J S Patel', 210, 'Consultant', 'C 339, Fortune Landmark, Opp- Vishal Mall, VIA Road', '9824061425', 'pateljs6@gmail.com', '2026-09-10 05:31:17', '2026-09-10 05:31:17'),
(344, 'Company', 'Arvind Singh', 172, 'Dy manager HR', 'Survey No-336 Anklas', '9824729722', 'hr@everestholovisions.com', '2026-09-10 05:31:26', '2026-09-10 05:31:26'),
(345, 'Company', 'Amitkumar Ahir', 16, 'Senior executive', 'At po.Soldhara Ta. Chikhli \nDist. Navsari', '6352711584', 'amit_ahir@atul.co.in', '2026-09-10 05:37:47', '2026-09-10 05:37:47'),
(346, 'Individual', 'Pramod Sonar', NULL, NULL, 'B-401, Shantikunj residency\nHaria park, dungra, \nVapi, valsad', '9909876983', 'pramod.dsonar30@gmail.com', '2026-09-10 05:40:12', '2026-09-10 05:40:12'),
(347, 'Company', 'RAHUL BADGUJAR', 211, 'HR Manager', 'Khatalwada Plant', '8208004527', 'rahul.badgujar@apar.com', '2026-09-10 05:48:43', '2026-09-10 05:48:43'),
(348, 'Company', 'Ramesh Rohit', 212, 'Account', 'J 29 J Type GIDC vapi', '9825322775', 'account@figpump.com', '2026-09-10 05:52:58', '2026-09-10 05:52:58'),
(349, 'Company', 'Kajal maurya', 213, 'HR Executive', 'Vico forge pvt Ltd \nPlot no 708/2 & 709\nNear KKC garment industry phase 2nd \nGIDC Vapi Gujarat 396191', '7870608692', 'Hrvicoforge@gmail.com', '2026-09-10 05:55:13', '2026-09-10 05:55:13'),
(350, 'Company', 'Mukesh Patel', 214, 'Assistant H.R. Manager', 'Plot No.88,89 old GIDC\nGundlav, Valsad', '9824356388', 'mukesh2646@gmail.com', '2026-09-10 05:59:25', '2026-09-10 05:59:25'),
(351, 'Company', 'Shailesh C. Patel', 214, 'H.R. Manager', 'Shed No. C/13,14 old GIDC \nGundlav, Valsad', '8849399482', 'sp@anipind.com', '2026-09-10 06:03:12', '2026-09-10 06:03:12'),
(352, 'Company', 'Bhavesh Patel', 215, 'Assistant Manager', 'Atul, valsad', '8758925421', 'bhavesh_patel@atul.co.in', '2026-09-10 06:04:40', '2026-09-10 06:04:40'),
(353, 'Company', 'Deepakkumar patel', 216, 'HR Executive', 'ambach bavisa', '9979034832', 'deepak@apurvachem.in', '2026-09-10 06:06:06', '2026-09-10 06:06:06'),
(354, 'Company', 'Chintanbhai Patel', 217, 'HR Manager', 'Survey no 258/259, N.H.No-8, Opp. Raymonds Ltd, Village Khadki, Ta Pardi, Dist. Valsad.Gujarat. 396185.', '9426868315', 'lathiavapi.accounts@lathia.in', '2026-09-10 06:07:54', '2026-09-10 06:07:54'),
(355, 'Company', 'Khushi Narendra pratap Singh', 215, 'Assistant Manager', 'F 2/12 riverside colony 2 near Jain mandir, near atul first gate, atul \nGujarat 396020', '9586250738', 'khushi7321singh@gmail.com', '2026-09-10 06:08:03', '2026-09-10 06:08:03'),
(356, 'Company', 'Dixita Mehta', 215, 'Deputy Manager', '201, Skand Vinayak Appartment,B/H Convent High School,\n201, Skand Vinayak Appartment,B/H Convent High School,', '9998223370', 'vyas.dixita@gmail.com', '2026-09-10 06:08:13', '2026-09-10 06:08:13'),
(357, 'Company', 'NARENDRA TRIPATHI', 218, 'ACCOUNTANT', 'HARIRAM INDUSTRIES \nPLOT NO 318/4,40 SHED AREA,\nGIDC,VAPI-396195', '9998281613', 'info@hariind.in', '2026-09-10 06:10:10', '2026-09-10 06:10:10'),
(358, 'Company', 'Milind Kashinath Tandel', 219, 'Corporate EHS Head', 'Aarti Drugs Limited, S211, Sarigam Industrial Area, Sarigam, Bhilad, Valsad, Gujarat.', '9158163679', 'corporateehshod@aartidrugs.com', '2026-09-10 06:10:24', '2026-09-10 06:10:24'),
(359, 'Company', 'Varghees george', 211, 'HR Manager', '909,Royal lake,umbergoan', '8154804883', 'vargheesgeorge777@gmail.com', '2026-09-10 06:11:09', '2026-09-10 06:11:09'),
(360, 'Company', 'Dipali Tripathi', 195, 'HR & A Manager', 'Tragical Green, A, Kamali Faliya, Silvassa', '8347527762', 'dipali.tripathi@sheelafoam.com', '2026-09-10 06:12:09', '2026-09-10 06:12:09'),
(361, 'Company', 'Ashish naik', 220, 'Cleark', 'Saikrupa complex Gundlav valsad', '9687105505', 'vineshtopiwala7@gmail.com', '2026-09-10 06:18:21', '2026-09-10 06:18:21'),
(362, 'Company', 'Sanjay patel', 220, 'Cleark', 'Saikrupa complex Gundlav valsad', '9904442224', 'vineshtopiwala7@gmail.com', '2026-09-10 06:19:16', '2026-09-10 06:19:16'),
(363, 'Individual', 'Chandrabhanu Gupta', NULL, NULL, 'Chanod amar nagar vapi pardi valsad Gujarat', '8488864396', 'bhanugupta527@gmail.com', '2026-09-10 06:19:53', '2026-09-10 06:19:53'),
(364, 'Company', 'Kamlesh patel', 220, 'Cleark', 'Saikrupa complex Gundlav valsad', '9998825717', 'vineshtopiwala7@gmail.com', '2026-09-10 06:20:19', '2026-09-10 06:20:19'),
(365, 'Company', 'NALIN KUMAR GOGOI', 108, 'SENIOR MANAGER', '156/2, MADELIN ENTERPRISES PRIVATE LIMITED,VILL:- SAILY RAKHOLI ROAD , SILVASSA \nDNH & DD.', '7405361654', 'nalin.gogoi@madelin.net', '2026-09-10 06:20:47', '2026-09-10 06:20:47'),
(366, 'Company', 'Manoj patel', 220, 'Cleark', 'Saikrupa complex Gundlav valsad', '8264878764', 'vineshtopiwala7@gmail.com', '2026-09-10 06:21:30', '2026-09-10 06:21:30'),
(367, 'Company', 'Mayank Mangela', 219, 'Executive EHS', 'Aarti Drugs Limited, S211, Sarigam Industrial Area, Bhilad, Valsad, Gujarat.', '9687892783', 'corporateehshod@aartidrugs.com', '2026-09-10 06:22:30', '2026-09-10 06:22:30'),
(368, 'Company', 'Atul N Savaliya', 221, 'Director', 'PLOT NO 251,252, LIC SECTOR\nNR.DAMAN GANGA PAPER MILLS\nGIDC, VAPI396195', '9879548990', 'parishram1998@yahoo.com', '2026-09-10 06:23:18', '2026-09-10 06:23:18'),
(369, 'Company', 'SUNIL SHRIVASTAVA', 108, 'AGM', 'S.N.273/1 UMBARKUI ATHOLA SILVASSA - DNH &DD', '6351104660', 'sunil.shrivastava@madelin.net', '2026-09-10 06:26:38', '2026-09-10 06:26:38'),
(370, 'Company', 'SANTOSH RAMCHANDRA BANCHHADE', 219, 'MANAGER', 'AARTI DRUGS LIMITED\nPLOT NO.2902,2904,2601-2605,2509, GIDC SARIGAM TAL-UMARGAM, DIST-VALSAD, GUJARAT 396155', '9925346592', 'srbanchhade@aartidrugs.com', '2026-09-10 06:27:41', '2026-09-10 06:27:41'),
(371, 'Company', 'ANAND KUMAR SINGH', 219, 'ASST MANAGER', 'AARTI DRUGS LIMITED\nPLOT NO.2902,2904,2601-2605,2509, GIDC SARIGAM TAL-UMARGAM, DIST-VALSAD, GUJARAT 396155', '9824797612', 'safety2902@aartidrugs.com', '2026-09-10 06:29:09', '2026-09-10 06:29:09'),
(372, 'Company', 'Samir Bhupendra Shah', 222, 'Manager', 'Rajmoti Complex', '9377143071', 'samirsgopi@gmail.com', '2026-09-10 06:34:14', '2026-09-10 06:34:14'),
(373, 'Company', 'Rajeshbhai D. Desai', 19, 'Proprietor', 'J-18, Jay Tower, Imran Nagar, Silvassa Road, Vapi-396191.', '9377000554', 'rddesai.associates@gmail.com', '2026-09-10 06:36:33', '2026-09-10 06:36:33'),
(374, 'Company', 'Hiren Mahyavanshi', 64, 'Assistant Manager', 'Seeba industries pvt ltd, plot no.02, Survey no.2655,\nNear HP petrol pump, Sanjan Umbergaon road', '7710844916', 'hirenmahya@gmail.com', '2026-09-10 06:36:45', '2026-09-10 06:36:45'),
(375, 'Company', 'ATUL PATEL', 223, 'Admin Manager', 'Plot no.807/A/1&3,3rd, Phase,GIDC vapi', '9313924300', 'factory@aonephthalo.com', '2026-09-10 06:38:48', '2026-09-10 06:38:48'),
(376, 'Company', 'Mitesh Ramanbhai Ahir', 19, 'Assistant Manager', 'J-18, Jay Tower, Imran Nagar, Silvassa Road, Vapi-396191.', '8140744414', 'rddesai.associates@gmail.com', '2026-09-10 06:39:04', '2026-09-10 06:39:04'),
(377, 'Company', 'Mayank Vanjara', 211, NULL, 'Plot No 153, Survey No- 189 P/1, Umbegaon GIDC, Gujarat', '9725474337', 'mayank.vanjara@apar.com', '2026-09-10 06:47:34', '2026-09-10 06:47:34'),
(378, 'Company', 'Amit Narhar Limaye', 224, 'General Manager', 'Survey No 304, Village Balda, Pardi, Dist. Valsad, Gujrat. 396125', '8320769343', 'amit@rdmultiples.com', '2026-09-10 06:48:11', '2026-09-10 06:48:11'),
(379, 'Company', 'Vikesh Mehta', 200, 'Director', 'Plot no.290/1, Phase II, Near Sardar Chowk, GIDC, Vapi - 396195', '9824110958', 'vikesh.n@setcoinks.com', '2026-09-10 06:48:52', '2026-09-10 06:48:52'),
(380, 'Company', 'Manoj Sidva', 211, NULL, 'Khatalwada ,Tal-Umbergaon,Dist-Valsad, Gujarat', '8849549037', 'manoj.sidva@apar.com', '2026-09-10 06:50:07', '2026-09-10 06:50:07'),
(381, 'Company', 'Himesh Patel', 215, 'Executive', 'J 13 hillside colony number 3. Valsad 396020', '8469503131', 'hinesh.patel@atul.co.in', '2026-09-10 06:50:19', '2026-09-10 06:50:19'),
(382, 'Company', 'Himesh Patel', 215, 'Executive', 'J 13 hillside colony number 3, valsad 396020', '8469503131', 'himesh.patel@atul.co.in', '2026-09-10 06:51:57', '2026-09-10 06:51:57'),
(383, 'Individual', 'Sandipkumar Tandel', NULL, NULL, 'Kadaiya Industrial Estate Daman', '9978857500', 'sandip.tandel@kolsitegroup.com', '2026-09-10 06:52:52', '2026-09-10 06:52:52'),
(384, 'Company', 'MANUEL CHRISTI', 16, 'Joint Manager', 'Atul', '9904139403', 'manuel_christi@atul.co.in', '2026-09-10 06:53:34', '2026-09-10 06:53:34'),
(385, 'Company', 'Aman Sonpure', 225, 'Deputy Manager', 'Vapi', '9512617950', 'aman.sonpure@fazethree.com', '2026-09-10 06:58:03', '2026-09-10 06:58:03'),
(386, 'Company', 'Mithun Bhandari', 226, 'HR', 'Sims metacast\n19/1, Paiki Humran Village, \nUmbergaon, Dist. Valsad\nGujarat\n396150', '9974357974', 'updates2501@gmail.com', '2026-09-10 06:58:38', '2026-09-10 06:58:38'),
(387, 'Company', 'Somnath Das', 225, 'Manager - HRD', 'Vapi', '8160787912', 'somnath.das@fazethree.com', '2026-09-10 06:59:56', '2026-09-10 06:59:56'),
(388, 'Individual', 'Bhupesh Devdhekar', NULL, NULL, 'Umbergaon town', '9033739299', 'bhupesh.d@outlook.com', '2026-09-10 07:06:26', '2026-09-10 07:06:26'),
(389, 'Company', 'Mayur', 227, 'Safety Officer', 'Plot No. 1105,3rd phase, GIDC, Vapi', '7096727294', 'admin.api@accrapacindia.com', '2026-09-10 07:08:10', '2026-09-10 07:08:10'),
(390, 'Company', 'Ruchita', 228, 'Compliance Manager', '157/158 GIDC PHASE 2', '9764330587', 'ruchika.bhelonde@creativetextiles.in', '2026-09-10 07:09:30', '2026-09-10 07:09:30'),
(391, 'Company', 'Patel Juhi Vinodkumar', 229, 'Executive', 'Plot No 69/A-2,J-Type,GIDC,Vapi-396195', '9574507504', 'etp@rtml.in', '2026-09-10 07:11:07', '2026-09-10 07:11:07'),
(392, 'Company', 'KOMALI VEERRAJU', 75, 'GENERAL MANAGER -ADMINISTRATION', 'Polycab India Limited \nPlot no. 74/8,9 Daman Industrial Estate, Village -kadaiya,Nani Daman, Daman-396210.', '7096557799', 'kvraju@polycab.com', '2026-09-10 07:11:58', '2026-09-10 07:11:58'),
(393, 'Company', 'Ambuj shukla', 230, 'HR Manager', 'Survey No. 835/3, Old Suvery No. 313/2/P1, Village Palsana Gangaji Tempal Road, Palsana, Valsad, Gujarat 396185', '6357441815', 'shuklaambuj0060@gmail.com', '2026-09-10 07:14:45', '2026-09-10 07:14:45'),
(394, 'Company', 'SHAILENDRA SINGH', 231, 'Manager-EHS', 'Bhanu vihar,by pass road,sarigam-396155', '9327662882', 'ehs.tipl@rossari.com', '2026-09-10 07:39:59', '2026-09-10 07:39:59'),
(395, 'Company', 'Abhishek sen', 231, 'Executive-HR', 'Bhanu vihar,Bypass road,sarigam-396155', '9327662882', 'hr.tipl@rossari.com', '2026-09-10 07:41:40', '2026-09-10 07:41:40'),
(396, 'Individual', 'Kailas More', NULL, NULL, 'Office no 113, Jalaram Complex, Nr. DC Bank, Vapi Silvassa Road, Vapi', '9687618153', 'kailassmore@gmail.com', '2026-09-10 07:46:15', '2026-09-10 07:46:15'),
(397, 'Company', 'Yateen Vikas Wagh', 232, 'Sr. Executive', 'A1-306 pramukh Sarah, Chala, Vapi', '7387480015', 'yateenwaghraje@gmail.com', '2026-09-10 07:46:57', '2026-09-10 07:46:57'),
(398, 'Company', 'BHUMIN PATEL', 233, 'OWNER', 'CHICHWADA KAKARIYA FALIYA ATUL VALSAD 396020', '7698748203', 'metricengineers21@gmail.com', '2026-09-10 07:47:02', '2026-09-10 07:47:02'),
(399, 'Company', 'Sanat Kumar Singh', 234, 'Assistant Manager', 'Survey No..37/1 Plot 7,8,11,12 OHM Industrial Infrastructure Park Dehari, Umbergaon, Valsad Gujarat 396170.', '8889673174', 'hrumb@linclimited.com', '2026-09-10 07:48:29', '2026-09-10 07:48:29'),
(400, 'Company', 'SHAILENDRA SINGH', 235, 'MANAGER EHS', 'A3, 302, BHANU VIHAR, SARIGAM GIDC ROAD, SARIGAM, VALSAD, GUJARAT-396155', '9724716166', 'ehs.tipl@rossari.com', '2026-09-10 07:48:56', '2026-09-10 07:48:56'),
(401, 'Company', 'Vijay Anand G', 236, 'Production Manager', 'Plot No. 33, Phase-1, GIDC, Vapi', '9426862399', 'victorychemicalsvapi@gmail.com', '2026-09-10 07:52:04', '2026-09-10 07:52:04'),
(402, 'Company', 'Ankush Subhash Bawale', 237, 'Assistant Manager', 'House no 28, Green Exotica Lake City, Manibhadra Darshan, Valvada.396105', '8855890700', 'tejankushbawale@gmail.com', '2026-09-10 08:10:06', '2026-09-10 08:10:06'),
(403, 'Company', 'Atul Kumar', 238, 'HR Manager', 'Plot: Plot No. 217/1, GIDC Industrial Estate Location: Umbergaon, Valsad, GujaratPincode: 396171', '8320848635', 'atulus@hindustanpencils.com', '2026-09-10 08:42:22', '2026-09-10 08:42:22'),
(404, 'Company', 'Panchdev Kumar', 34, 'Head Safety', 'Plot#306/3, Vapi GIDC 2nd Phase, 396195', '9724284909', 'panchdev.kumar@bayer.com', '2026-09-10 09:14:05', '2026-09-10 09:14:05'),
(405, 'Company', 'Hiren Satishbhai Machhi', 239, 'Asst. Manager HR', 'Vankash, Tumb Khattalwada Road, Sanjan, Umbergaon, Valsad, Gujarat-396150.', '9727191556', 'hrd@linhardt.com', '2026-09-10 09:15:23', '2026-09-10 09:15:23'),
(406, 'Individual', 'Drashtikumari jayeshbhai solanki', NULL, NULL, 'At.po.kundi (rohitwas),\nTa.di.valsad - 396375', '8160365908', 'drashtijs02@gmail.com', '2026-09-10 09:36:33', '2026-09-10 09:36:33'),
(407, 'Company', 'Kuldeep Singh', 240, 'Manager', 'LAMIFAB INDUSTRIES PVT LTD. \nPLOT NO 4702/4703/4704/4705 &    4604-05.\nGIDC, PLASTIC ZONE, SARIGAM TAL-UMBERGAM, DIST - VALSAD. GUJARAT. 396155.', '9327936601', 'sarigam@lamifab.com', '2026-09-10 09:44:48', '2026-09-10 09:44:48'),
(408, 'Company', 'SANDEEP KUMAR', 241, 'Sr Mgr', 'Vankas, sanjan', '9157810576', 'kanodias25@gmail.com', '2026-09-10 09:45:42', '2026-09-10 09:45:42'),
(409, 'Company', 'Mehulbhai Uttambhai Nayaka', 242, 'Assistant Manager EHS', 'Plot No 1710 & A1-2208 3rd Phase GIDC Vapi', '9712741360', 'ehs@vitallab.com', '2026-09-10 09:55:27', '2026-09-10 09:55:27'),
(410, 'Company', 'Devanand Khadbade', 243, 'Associate Manager', '301, 3rd floor, Sadd complex Sarigam, Tq.Umargam,Dist. Valsad - Gujrat', '9579216592', 'devanand@sheelafoam.com', '2026-09-10 09:56:41', '2026-09-10 09:56:41'),
(411, 'Company', 'Nitin Bhandari', 244, 'GM HR', 'Plot. No. 117, 52 Hector Expansions Area, New GIDC, Umbergaon, Gujarat 396171', '9638272974', 'nitin.bhandari@domsindia.com', '2026-09-10 09:59:04', '2026-09-10 09:59:04'),
(412, 'Company', 'Shubham J Wankhede', 245, 'DM Safety', 'Plot no 2906, 749-755, GIDC Sarigam , Taluka Umbergaon, Dist Valsad 396155.', '9527661257', 'Shubham1wankhede@valiantorganics.com', '2026-09-10 10:01:31', '2026-09-10 10:01:31'),
(413, 'Company', 'Jignesh Oza', 244, 'Head Fire and Safety', 'Plot No. 117, 52 Hector Expansion Area, New GIDC, Umbergaon, Gujarat 396171', '9586050245', 'saftey@domsindia.com', '2026-09-10 10:02:55', '2026-09-10 10:02:55'),
(414, 'Individual', 'Ashvin Trivedi', NULL, NULL, 'Surat', '9737294805', 'trivedi.ashvin2008@gmail.com', '2026-09-10 10:12:25', '2026-09-10 10:12:25'),
(415, 'Company', 'Raghavan Adiyodi', 246, 'Sr Manager(Admn)', 'Dima Products\nA2/509-516 & C1B623, GIDC,\nSarigam, Dist-Valsad, Gujarat', '9374054355', 'raghavan@dima.in', '2026-09-10 10:13:43', '2026-09-10 10:13:43'),
(416, 'Individual', 'Cronus packaging expert llp', NULL, NULL, 'Milestone Karvad\nIndustrial park', '7069544777', 'Cronusllp@gmail.com', '2026-09-10 10:16:38', '2026-09-10 10:16:38'),
(417, 'Company', 'SANAD SURESHBHAI PATEL', 247, 'HR HEAD', 'ASM INDUSTRIES INDIA PVT LTD \nPLOT NO 276/1 2ND PHASE GIDC\nUMBERGAON DIST VALSAD GUJARAT\nPIN COD3 39671', '9537837473', 'weaving.vikash@asmindustries.co.in', '2026-09-10 10:56:17', '2026-09-10 10:56:17'),
(418, 'Individual', 'Jignesh chudasama', NULL, NULL, 'Silvassa', '8000590938', 'chudasamajignesh913@gmail.com', '2026-09-10 11:41:35', '2026-09-10 11:41:35'),
(419, 'Company', 'rajashree shetty', 248, 'Sr.executive HR', 'Morai industrial park', '9731442802', 'rajishetty7@gmail.com', '2026-09-10 11:48:43', '2026-09-10 11:48:43'),
(420, 'Company', 'Amitkumar Sumanbhai Patel', 249, 'Sr. Executive', '704, School falia\nMoti vankada , Nani Daman , Daman', '9275292329', 'aspatelsft@gmail.com', '2026-09-10 12:06:15', '2026-09-10 12:06:15'),
(421, 'Company', 'Jatin Laxman Patel', 250, 'Deputy Manager - HR', 'Daheli, Off Sanjan Bhilad rd,\nTal- Umbergaon', '7228866017', 'Jatin.patel@strataglobal.com', '2026-09-10 13:24:27', '2026-09-10 13:24:27'),
(422, 'Company', 'Prakash Kumar Nath', 250, 'Assistant Manager- OHS', 'Daheli, Off Sanjan bhilad rd,\nTal Umbergaon', '9003895080', 'prakashkumar.nath@strataglobal.com', '2026-09-10 13:28:28', '2026-09-10 13:28:28'),
(423, 'Company', 'Abizer Kapasi', 250, 'Manager - HR', 'Bhimpore, Daman', '7878095253', 'abizer.kapasi@strataglobal.com', '2026-09-10 13:32:02', '2026-09-10 13:32:02'),
(424, 'Company', 'VINAY BHATT', 251, 'Manager', 'NH48 Gundlav char rasta, valsad', '9879805038', 'vinay.bhatt@great-white.in', '2026-09-10 20:30:51', '2026-09-10 20:30:51'),
(425, 'Company', 'Vishang Naik', 251, 'Executive', 'Gundlav char rasta valsad', '7622884995', 'safety.valsad@great-white.in', '2026-09-10 20:33:19', '2026-09-10 20:33:19'),
(426, 'Company', 'Mahesh Tandel', 251, 'Manager', 'Gundlav char rasta valsad', '9429275997', 'mahesh@great-white.in', '2026-09-10 20:35:44', '2026-09-10 20:35:44'),
(427, 'Individual', 'Sandip Shirole', NULL, NULL, 'Vapi', '9428159405', 'sand22may@gmail.com', '2026-09-10 20:41:19', '2026-09-10 20:41:19'),
(428, 'Individual', 'Samarthya V dhimmar', NULL, NULL, '113, jalaram complex, Vapi', '9978356545', 'samdhimmar@gmail.com', '2026-09-10 22:13:33', '2026-09-10 22:13:33'),
(429, 'Company', 'Jagruti Madhuker', 51, 'Asst. Manager', 'INDUSTRIAL BOILERS LTD\nPlot No. 225/1-B,226,227-228, 2nd Phase,\nVapi Industrial Township, \nGIDC,Vapi - 396195\nDist: Valsad', '8128690012', 'hr@indboilers.com', '2026-09-10 22:16:53', '2026-09-10 22:16:53'),
(430, 'Company', 'Divyang Mahendra Dhabuwala', 252, 'HR-EXEXUTIVE', 'At-Palgam,mahyavanshi faliya,Ta-umbergaon.Dist-valsad,pin-396170', '9727762317', 'hrd@rite.co.in', '2026-09-10 22:22:23', '2026-09-10 22:22:23'),
(431, 'Company', 'Mayur Tandel', 253, 'Ass. Manager HR', 'Dharampur', '7046175777', 'mandipsinhgohil@vadilalgroup.com', '2026-09-10 22:26:20', '2026-09-10 22:26:20'),
(432, 'Company', 'Rakesh Rameshbhai Patel', 254, 'Sr HR Executive', 'Plot no 34 GIDC phase 1 vapi', '9898390158', 'rapatel@baumer.com', '2026-09-10 22:28:53', '2026-09-10 22:28:53'),
(433, 'Company', 'Gorakhnath yadav', 255, 'Operator', '322/1 40 shed area gidc vapi', '9601693581', 'vapivapi22@gmail.com', '2026-09-10 22:34:20', '2026-09-10 22:34:20'),
(434, 'Company', 'Ashish kishor Mahyavanshi', 256, 'HR', 'Formpack,\nSurvey No. 92/P1,193/P1,198 and 2104/P1, \nDeheri Road, Umbergaon, Dist.: Valsad, \nGujarat 396170\nMob No:- + 91 86557 18675', '7359055242', 'hr@formpack.in', '2026-09-10 22:35:49', '2026-09-10 22:35:49'),
(435, 'Company', 'Dhodi Priyanka Amratbhai', 257, 'HR', 'Survey No. 26/2, \"G\" TYpe, Global Ind.Park, Near NAhuli Railway Crossing, Village - Valvada, vapi -396105 Gujarat, Vapi', '7567659101', 'info@nesstech.co.in', '2026-09-10 22:36:30', '2026-09-10 22:36:30'),
(436, 'Company', 'Prakashbhai Chotharam mali', 258, 'Plant incharge', 'At Umarsadi Ta pardi di Valsad', '9099089215', 'aamdharafoods@gmail.com', '2026-09-10 22:38:51', '2026-09-10 22:38:51'),
(437, 'Company', 'Prafull Patel', 259, 'Partner', 'GIDC Vapi', '9824136618', 'padmavatichemical@gmail.com', '2026-09-10 22:43:57', '2026-09-10 22:43:57'),
(438, 'Company', 'Suresh Kumar Barwad', 260, 'Commercial manager', 'Plot.1201/2.3rd Phase GIDC Vapi -396195', '9328620020', 'suresh@sunrisecolours.com', '2026-09-10 22:49:39', '2026-09-10 22:49:39'),
(439, 'Company', 'Hasmukh J. Mewada', 261, 'Director', 'Ground Floor, Sub Div-1,\nPlot No 131/1/10, Nr. Inject Care,\nVapi - Silvassa Road, GIDC,\nVAPI - 396195', '8238031243', 'info@espmallied.com', '2026-09-10 22:52:07', '2026-09-10 22:52:07'),
(440, 'Company', 'Lad Ruchi Jayeshbhai', 229, 'ETP- Officer', 'Plot No.69/A-2,J-Type,GIDC,Vapi -396195', '9512139305', 'etp@rtml.in', '2026-09-10 22:52:26', '2026-09-10 22:52:26'),
(441, 'Company', 'Biren M Mistry', 261, 'Director', 'Ground Floor, Sub Div-1,\nPlot No 131/1/10, Nr. Inject Care,\nVapi - Silvassa Road, GIDC,\nVAPI - 396195', '9426821001', 'works@espmallied.com', '2026-09-10 22:53:21', '2026-09-10 22:53:21'),
(442, 'Company', 'Vijay janjar', 255, 'Operator', '322 1 40 shed area gidc vapi', '9586010098', 'vapivapi22@gmail.com', '2026-09-10 22:55:17', '2026-09-10 22:55:17'),
(443, 'Company', 'Ruchita Bhelpnde', 262, 'Manager- Compliance', 'Plot No. 157/158, GIDC Phase-2, Ind. Areas, Vapi, Tal- Vapi, Dist-Valsad Gujarat 396195', '9755972158', 'ruchika.bhelonde@creativetextiles.in', '2026-09-10 22:58:49', '2026-09-10 22:58:49'),
(444, 'Company', 'Prabhakar E Borole', 263, 'proprietor', 'Paras Enterprises\nshed no C-1-B 3\nPhase 1 , Gidc vapi', '9227859200', 'boroleprabhakar@gmail.com', '2026-09-10 22:58:58', '2026-09-10 22:58:58'),
(445, 'Company', 'Sanjay Verma', 255, 'Operator', '322.1 40 shed area gidc vapi', '9771744120', 'vapivapi22@gmail.com', '2026-09-10 23:02:34', '2026-09-10 23:02:34'),
(446, 'Company', 'MAHESH VYAS', 264, 'HR', 'VAPI', '9824724070', 'best_sumariagroup@yahoo.com', '2026-09-10 23:05:41', '2026-09-10 23:05:41'),
(447, 'Company', 'Gorakhnath yadav', 255, 'Operator', '322 1 40 shed area gidc vapi', '9601693581', 'vapivapi22@gmail.com', '2026-09-10 23:07:13', '2026-09-10 23:07:13'),
(448, 'Company', 'Rakesh Mathew', 265, 'Manager Hr', '303, Laxmi Ratna Apartment, chanod Colony, Nr  st. Mary\'s School', '7016907446', 'mathew.suzlon71@gmail.com', '2026-09-10 23:07:40', '2026-09-10 23:07:40'),
(449, 'Company', 'Ajay Gish', 265, 'Safety', 'Richter Themis Medicare I Pvt Ltd\nPlot no 69/A-2, J Type , GIDC Industrial Area, Vapi', '7016907446', 'hrmgr@rtml.in', '2026-09-10 23:09:41', '2026-09-10 23:09:41'),
(450, 'Company', 'Sanjay Verma', 255, 'Operator', '322 1 40 shed area gidc vapi', '9771744120', 'vapivapi22@gmail.com', '2026-09-10 23:10:21', '2026-09-10 23:10:21'),
(451, 'Company', 'KETANKUMAR MAHAJAN', 245, 'AM HR & Admin', 'Silvassa', '8980581771', 'ketan.mahajan@valiantorganics.com', '2026-09-10 23:10:37', '2026-09-10 23:10:37'),
(452, 'Company', 'Rajen Shah', 266, 'Partner', 'Techno Colour Corporation\nC1B-35, \nPhase 1,\nGIDC, \nVapi -396195\nGujarat', '9825146920', 'contact@technocolor.org', '2026-09-10 23:10:49', '2026-09-10 23:10:49'),
(453, 'Company', 'BHAVIN PATEL', 245, 'Officer HR', 'Pardi', '7567252931', 'hr.sarigam@valiantorganics.com', '2026-09-10 23:12:23', '2026-09-10 23:12:23'),
(454, 'Company', 'Amit Lotia', 267, 'Manager', 'Ideal Baking Corporation \nA2/2114, GIDC, Phase 3, \nVapi, Gujarat', '8291978731', 'amit@idealbakingcorporation.in', '2026-09-10 23:13:22', '2026-09-10 23:13:22'),
(455, 'Company', 'Amit kumar yadav', 268, 'Sr. Executive HR', 'Manda ,sarigam , valsad, Gujarat', '7984005575', 'amit@aniketmetals.com', '2026-09-10 23:17:02', '2026-09-10 23:17:02'),
(456, 'Company', 'Shashikant Pokale', 269, 'Advisor', 'Bhanujyot Complex GIDC  Charrasta Vapi', '7487004446', 's.pokale@precitechlab.com', '2026-09-10 23:19:32', '2026-09-10 23:19:32'),
(457, 'Company', 'Dipti Bhavesh Patel', 36, 'Hr&Admin Executive', 'Vapi', '9824783137', 'dipti301207@gmail.com', '2026-09-10 23:20:30', '2026-09-10 23:20:30'),
(458, 'Company', 'Patel Shubham kantibhai', 270, 'Chemist', 'Plot no.2608, dhruv enterprises,opp delta pump,near sun pharma,3rd phase GIDC vapi- 396195', '9227490111', 'dhruvent83@gmail.com', '2026-09-10 23:23:41', '2026-09-10 23:23:41'),
(459, 'Individual', 'Bhagyesh Ashok Sagar', NULL, NULL, 'Umbergaon Town Near Taluka Panchayat, Valsad,  Gujarat 396170', '8483053623', 'bhagyeshsagarpf10@gmail.com', '2026-09-10 23:25:19', '2026-09-10 23:25:19'),
(460, 'Company', 'Anil Wasu', 271, 'Sr Manager', 'Plot No 1734\nGIDC Vapi', '9867521242', 'hrmanager@gpcpl.net', '2026-09-10 23:29:47', '2026-09-10 23:29:47'),
(461, 'Company', 'Falgunkumar Raval', 272, 'Maintenance Executive', 'Plot No 57/I, 1st Phase, GIDC, Vapi', '9904222944', 'tulsibio@gmail.com', '2026-09-10 23:29:51', '2026-09-10 23:29:51'),
(462, 'Company', 'BINOY  PRASAD', 242, 'EHS Executive', 'Vital Laboratories Pvt limited, 3rd Phase GIDC, Plot No. 1416 - 1421, 1507.', '9163415808', 'binoyprasad619@gmail.com', '2026-09-10 23:36:08', '2026-09-10 23:36:08'),
(463, 'Company', 'Atul Kumar Jain', 273, 'Chief Operations officer', 'Siyon Consumer Care LLP, Plot no. 5622, 4th phase, GIDC, Vapi', '9824301963', 'operations@siyonconsumercare.com', '2026-09-10 23:38:00', '2026-09-10 23:38:00'),
(464, 'Company', 'Himanshu Shukla', 273, 'HR officer', 'C1B/319/1, 40 Shed Area, GIDC, Vapi', '9925345296', 'hr@siyonconsumercare.com', '2026-09-10 23:40:38', '2026-09-10 23:40:38'),
(465, 'Company', 'Naima khalifa', 274, 'HR officer', 'Umbergoan gidc', '9737044047', 'sl.hrd@srinilink.com', '2026-09-10 23:40:49', '2026-09-10 23:40:49'),
(466, 'Individual', 'Manoj', NULL, NULL, 'Vapi', '9925116720', 'mannent789@gmail.com', '2026-09-10 23:44:02', '2026-09-10 23:44:02'),
(467, 'Company', 'Sudhan Tillu', 275, 'Sr Manager-HR', 'Plot no 221, phase II, GIDC, Vapi', '9726056461', 'sudhantillu.hr@umedicalabs.com', '2026-09-10 23:44:36', '2026-09-10 23:44:36'),
(468, 'Company', 'Mukesh Singh', 276, 'EHS Asst Manager', 'Silvassa', '7016042639', 'singh.mukeshm@gmail.com', '2026-09-10 23:45:02', '2026-09-10 23:45:02'),
(469, 'Company', 'Sunil More', 277, 'HR ADMIN HEAD', 'Ghimsa Kakariya Village Sanjan Umbergaon 396 150', '9727541074', 'hr@citizenbags.in', '2026-09-10 23:46:13', '2026-09-10 23:46:13'),
(470, 'Company', 'Akshay joshi', 278, 'Associate manager - Hr & Admin', 'Bhilad - talwada', '7041852542', 'a.joshi@sheelafoam.com', '2026-09-10 23:47:12', '2026-09-10 23:47:12'),
(471, 'Company', 'Abhinav Singh', 279, 'Manager', 'Plot no 18B Daman ganga industrial park karwad vapi valsad', '6306238742', 'ecco.ppc@gmail.com', '2026-09-10 23:49:37', '2026-09-10 23:49:37'),
(472, 'Company', 'Yogesh Shardul', 280, 'Manager Environment & safety', 'Essel Mining and Ind Ltd Vapi Gujarat \nPlot no 165/1662nd Phase Vapi.', '9723431911', 'yogesh.shardul@adityabirla.com', '2026-09-10 23:50:18', '2026-09-10 23:50:18'),
(473, 'Company', 'Devashish Khairwar', 281, 'Sr. Engineer', 'Essel Mining and industries Ltd Unit Noble Ferro alloys \nPlot no. 165 near vishal mart', '8839039781', 'devashish.khairwar@adityabirla.com', '2026-09-10 23:50:46', '2026-09-10 23:50:46'),
(474, 'Company', 'HIMANSHU SHUKLA', 273, 'H.R OFFICER', 'Plot No. C1B/319/2, C1B/319/1, 40 Shed Area, &, GIDC, Vapi, Gujarat 396195', '9925345296', 'hr@siyonconsumercare.com', '2026-09-10 23:51:53', '2026-09-10 23:51:53'),
(475, 'Company', 'ATUL KUMAR JAIN', 273, 'COO', 'Plot No. C1B/319/2, C1B/319/1, 40 Shed Area, &, GIDC, Vapi, Gujarat 396195', '9824301963', 'operations@siyonconsumercare.com', '2026-09-10 23:53:26', '2026-09-10 23:53:26'),
(476, 'Company', 'Viraf Dhallu', 51, 'Officer', 'Vapi', '9898456497', 'hr@indboilers.con', '2026-09-10 23:53:33', '2026-09-10 23:53:33'),
(477, 'Individual', 'Nimesh B patel', NULL, NULL, 'Gold', '9227113222', 'globalvapis@gmail.com', '2026-09-10 23:53:51', '2026-09-10 23:53:51'),
(478, 'Company', 'Pithatsinh', 51, 'Officer', 'Vapi', '9510812289', 'hr@indboilers.con', '2026-09-10 23:54:36', '2026-09-10 23:54:36'),
(479, 'Company', 'Anant Mahavir Duble', 282, 'Plant head', 'Ultratech cement limited \nPlot no 219 near moraji circle GIDC vapi', '9503340074', 'anant.duble@adityabirla.com', '2026-09-11 00:26:52', '2026-09-11 00:26:52'),
(480, 'Company', 'Omanakuttan R Pillai', 283, 'Partner', 'POWERON TECHNO CRAFT \nPlot No:A2/2115, 3rd Phase near Bank of Baroda, GIDC, Vapi', '9925040268', '1omanakuttan1@gmail.com', '2026-09-11 00:56:10', '2026-09-11 00:56:10'),
(481, 'Company', 'Jayanta B. Das', 284, 'Director', 'Plot No.C-1/7130, 7131,7132,7133 & 7102, GIDC, Ankleshwar,Dist. Bharuch -393002', '9824152311', 'jayanta.das@danopharm.com', '2026-09-11 01:04:08', '2026-09-11 01:04:08'),
(482, 'Company', 'Dhruvil J Patel', 285, 'Jr. Manager', 'Odhavdham Suncity, sarigam', '7600291687', 'pdhruvil729@gmail.com', '2026-09-11 01:31:20', '2026-09-11 01:31:20'),
(483, 'Individual', 'Sushant Tiwari', NULL, NULL, '207, Marvel Park Near Jog Hospital, Dunetha Daman 396210', '7359881883', 'sushant.contriver@gmail.com', '2026-09-11 01:32:06', '2026-09-11 01:32:06'),
(484, 'Individual', 'Darshit Desai', NULL, NULL, 'Killa pardi , Dist- Valsad', '9979365557', 'ddesai748@yahoo.co.in', '2026-09-11 02:21:50', '2026-09-11 02:21:50'),
(485, 'Company', 'Khushvantsinh Malabhai Gohil', 10, 'Safety Assistant Manager', 'Hitarth Co opp society, GIDC,vapi, valsad', '9725846247', 'khushvantgohil1428@gmail.com', '2026-09-11 03:11:17', '2026-09-11 03:11:17'),
(486, 'Company', 'SANKET PARMAR', 286, 'AVP', 'Plot No.71 Phase 1 J-Type Industrial Area GIDC Vapi', '9512070419', 'sanket.parmar@fazethree.com', '2026-09-12 02:36:12', '2026-09-12 02:36:12'),
(487, 'Company', 'HITESH PANDORIA', 286, 'SR.EXECUTIVE', 'PLOT.NO 71 PHASE 1 J-TYPE INDUSTRIAL AREA GIDC VAPI', '9081555235', 'hitesh.pandoria@fazethree.com', '2026-09-12 02:38:29', '2026-09-12 02:38:29'),
(488, 'Company', 'Nipul Subhash Mistry', 287, 'Proprietor', 'A30,First Floor New BDCA Shopping Centre no 05\nMorarji Desai Marg\nopp:Valsad Nagar Palika\nValsad 396001\nGujarat', '9426809663', 'contract_labour@yahoo.com', '2026-09-13 13:05:12', '2026-09-13 13:05:12'),
(489, 'Company', 'Himanshu Subhash Mistry', 288, 'Proprietor', 'A30,First Floor New BDCA Shopping Centre no 05\nMorarji Desai Marg\nopp:Valsad Nagar Palika\nValsad 396001\nGujarat', '9426801117', 'nipul.mistry@yahoo.com', '2026-09-13 13:07:22', '2026-09-13 13:07:22'),
(490, 'Company', 'Minal Himanshu Mistry', 289, 'Proprietor', 'A30,First Floor New BDCA Shopping Centre no 05\nMorarji Desai Marg\nopp:Valsad Nagar Palika\nValsad 396001\nGujarat', '9429984000', 'nipul.mistry@gmail.com', '2026-09-13 13:08:55', '2026-09-13 13:08:55'),
(491, 'Company', 'Bhavin Ranjitrai Desai', 290, 'Proorietor', 'A30,First Floor New BDCA Shopping Centre no 05\nMorarji Desai Marg\nopp:Valsad Nagar Palika\nValsad 396001\nGujarat', '9824140011', 'lajjaagencyvalsad@gmail.com', '2026-09-13 13:11:48', '2026-09-13 13:11:48'),
(492, 'Company', 'Hitendra c shah', 291, 'General manager', '8/1, gidc ind.area, opp.VHM ind.ltd. umbergaon', '9824377661', 'Nibcopfittings@yahoo.com', '2026-09-17 06:27:31', '2026-09-17 06:27:31'),
(493, 'Company', 'Maqbool chaudhary', 292, 'Office staff', 'Plot.no.320/5,40 Shed Area GIDC VAPI 396195 Gujarat India', '8306889792', 'office@fluconn.com', '2026-09-18 01:49:16', '2026-09-18 01:49:16'),
(494, 'Company', 'Bachubhai Lallubhai Patel', 293, 'Director', '1 Mazenine Floor, Rudrax Complex, Opp Avabai Ground, Valsad, Gujarat, India 396001', '7990195661', 'blpatel630@gmail.com', '2026-09-24 00:59:03', '2026-09-24 00:59:03');

-- --------------------------------------------------------

--
-- Table structure for table `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `permissions`
--

CREATE TABLE `permissions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `guard_name` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `permissions`
--

INSERT INTO `permissions` (`id`, `name`, `guard_name`, `created_at`, `updated_at`) VALUES
(1, 'dashboard.view', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(2, 'users.view', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(3, 'users.create', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(4, 'users.edit', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(5, 'users.delete', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(6, 'roles.view', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(7, 'roles.create', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(8, 'roles.edit', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(9, 'roles.delete', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(10, 'participants.view', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(11, 'participants.create', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(12, 'participants.edit', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(13, 'participants.delete', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(14, 'organizations.view', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(15, 'organizations.create', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(16, 'organizations.edit', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(17, 'organizations.delete', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(18, 'companies.view', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(19, 'companies.create', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(20, 'companies.edit', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(21, 'companies.delete', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(22, 'documents.view', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(23, 'documents.create', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(24, 'documents.edit', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(25, 'documents.delete', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(26, 'settings.view', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(27, 'settings.edit', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(28, 'sidebar.dashboard', 'web', '2026-10-06 06:03:07', '2026-10-06 06:03:07'),
(29, 'sidebar.participants', 'web', '2026-10-06 06:03:07', '2026-10-06 06:03:07'),
(30, 'sidebar.documents', 'web', '2026-10-06 06:03:07', '2026-10-06 06:03:07'),
(31, 'sidebar.organizations', 'web', '2026-10-06 06:03:07', '2026-10-06 06:03:07'),
(32, 'sidebar.users', 'web', '2026-10-06 06:03:07', '2026-10-06 06:03:07'),
(33, 'participants.view.all', 'web', '2026-10-06 06:03:07', '2026-10-06 06:03:07');

-- --------------------------------------------------------

--
-- Table structure for table `personal_access_tokens`
--

CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) UNSIGNED NOT NULL,
  `name` text NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `personal_access_tokens`
--

INSERT INTO `personal_access_tokens` (`id`, `tokenable_type`, `tokenable_id`, `name`, `token`, `abilities`, `last_used_at`, `expires_at`, `created_at`, `updated_at`) VALUES
(2, 'App\\Models\\User', 3, 'admin-token', '4c2a6c574c3e73888e4d7e4c2226a68e123bacb40629297d494d58a2551991d9', '[\"*\"]', '2026-10-06 07:41:36', NULL, '2026-10-06 05:55:10', '2026-10-06 07:41:36'),
(10, 'App\\Models\\User', 4, 'admin-token', 'bfc89ac200e8f351fb496bada499d7e2369cdb7e45eeec017d86c4f2b556569a', '[\"*\"]', '2026-10-06 07:41:08', NULL, '2026-10-06 07:37:19', '2026-10-06 07:41:08'),
(11, 'App\\Models\\User', 2, 'admin-token', 'cbf3bd001b21ce13c636a3d170a1621458a55feb3d27d7df945d3e0c78c6d66c', '[\"*\"]', '2026-10-07 08:56:46', NULL, '2026-10-06 13:33:41', '2026-10-07 08:56:46'),
(12, 'App\\Models\\User', 2, 'admin-token', 'b1e2ce532bf64cf904b2200ab9c747f90073993d761f621663f65b0fc4d8c9da', '[\"*\"]', '2026-10-06 16:37:42', NULL, '2026-10-06 13:57:48', '2026-10-06 16:37:42'),
(14, 'App\\Models\\User', 2, 'admin-token', '1f57356fdfc0344b79fa2a4f691a4dda5e610c6feef1522fb7b546689650355b', '[\"*\"]', '2026-10-07 03:59:00', NULL, '2026-10-07 03:56:59', '2026-10-07 03:59:00'),
(15, 'App\\Models\\User', 2, 'admin-token', '285410b4d0a12fc8ca4db0cb2391a3f2f607201a2fb9435a6192e10c2b1749de', '[\"*\"]', '2026-10-07 10:48:52', NULL, '2026-10-07 09:46:18', '2026-10-07 10:48:52');

-- --------------------------------------------------------

--
-- Table structure for table `roles`
--

CREATE TABLE `roles` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `guard_name` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `roles`
--

INSERT INTO `roles` (`id`, `name`, `guard_name`, `created_at`, `updated_at`) VALUES
(1, 'Super Admin', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(2, 'Admin', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(3, 'Manager', 'web', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(4, 'teem', 'web', '2026-10-06 05:52:03', '2026-10-06 05:53:35'),
(5, 'Team', 'web', '2026-10-06 06:03:07', '2026-10-06 06:03:07'),
(6, 'User', 'web', '2026-10-06 06:03:07', '2026-10-06 06:03:07');

-- --------------------------------------------------------

--
-- Table structure for table `role_has_permissions`
--

CREATE TABLE `role_has_permissions` (
  `permission_id` bigint(20) UNSIGNED NOT NULL,
  `role_id` bigint(20) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `role_has_permissions`
--

INSERT INTO `role_has_permissions` (`permission_id`, `role_id`) VALUES
(1, 1),
(2, 1),
(3, 1),
(4, 1),
(5, 1),
(6, 1),
(7, 1),
(8, 1),
(9, 1),
(10, 1),
(11, 1),
(12, 1),
(13, 1),
(14, 1),
(15, 1),
(16, 1),
(17, 1),
(18, 1),
(19, 1),
(20, 1),
(21, 1),
(22, 1),
(23, 1),
(24, 1),
(25, 1),
(26, 1),
(27, 1),
(28, 1),
(29, 1),
(30, 1),
(31, 1),
(32, 1),
(33, 1),
(1, 2),
(2, 2),
(3, 2),
(4, 2),
(10, 2),
(11, 2),
(12, 2),
(13, 2),
(14, 2),
(15, 2),
(16, 2),
(18, 2),
(19, 2),
(20, 2),
(22, 2),
(23, 2),
(24, 2),
(25, 2),
(26, 2),
(28, 2),
(29, 2),
(30, 2),
(31, 2),
(32, 2),
(33, 2),
(1, 3),
(10, 3),
(11, 3),
(12, 3),
(14, 3),
(18, 3),
(22, 3),
(23, 3),
(24, 3),
(28, 3),
(29, 3),
(30, 3),
(31, 3),
(1, 4),
(10, 4),
(1, 5),
(10, 5),
(22, 5),
(28, 5),
(29, 5),
(1, 6),
(10, 6),
(22, 6);

-- --------------------------------------------------------

--
-- Table structure for table `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sessions`
--

INSERT INTO `sessions` (`id`, `user_id`, `ip_address`, `user_agent`, `payload`, `last_activity`) VALUES
('47l1VLUiOOjzEaqa5kiJMnzHNAo1dACBWhtH2OyT', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJmNGxiZ3Y0dVVJQnd0TFRsemNBWWViMm5MTDUwSENoS2VBdVZpTlBhIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwXC9mYXZpY29uLnBuZyIsInJvdXRlIjoiZ2VuZXJhdGVkOjpaQWVBMldjNnlzWnBmZ1ROIn0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1791292251),
('K5OZi3d1XcuIoZbynP6rVEYSFQaZxqsh59MrhYJZ', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJVclozNGEwYlZqYVl1OG93M1pjdmxYNW9GQ0ZJaU04Y0RXSUVRNFI1IiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwXC9mYXZpY29uLnBuZyIsInJvdXRlIjoiZ2VuZXJhdGVkOjpaQWVBMldjNnlzWnBmZ1ROIn0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1791286550),
('KFbphrWOMbVzy7jJXToQoaB6NMn6dBI8TmcT2nbr', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJSeDdKa20yNG5RRHFMYVl5amdRd1VSQUQyT3ZXc2hLRms2RURuUEN1IiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwXC9mYXZpY29uLnBuZyIsInJvdXRlIjoiZ2VuZXJhdGVkOjpaQWVBMldjNnlzWnBmZ1ROIn0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1791287612),
('SZnM0OfdqhvXk9WE7aJR7U4MZvw4VRe7PQHdtqiR', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJZNUhLd0RNdnJjMVhENjBBd2hSUk1hNndNUFY3VVVqdUlUdUw2RlRjIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwXC8ud2VsbC1rbm93blwvYXBwc3BlY2lmaWNcL2NvbS5jaHJvbWUuZGV2dG9vbHMuanNvbiIsInJvdXRlIjoiZ2VuZXJhdGVkOjpaQWVBMldjNnlzWnBmZ1ROIn0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1791290039),
('vUXV8gc8G9YIOhU8JKv8Y78ZO7qStQDZZZWILEKb', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJ1aFBkTnF5SkdLbXgwNjFrWDhHd2xXbVNqejh5VjVPY0JNRlFwd2RvIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwXC9mYXZpY29uLnBuZyIsInJvdXRlIjoiZ2VuZXJhdGVkOjpaQWVBMldjNnlzWnBmZ1ROIn0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1791292281);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 'Test User', 'test@example.com', '2026-10-06 05:52:03', '$2y$12$scwVjOVwP1xd91QzVwWlXeGMejaIWNnxpGfI75xqz8.d/C8Gyi8Du', 'wgwrpaLbJY', '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(2, 'Admin', 'admin12@gmail.com', NULL, '$2y$12$wefcaNEBCstL0Q/2LslUSeyDntj9GQm9KjiEN9Uyfcuff2IBSPXuy', NULL, '2026-10-06 05:52:03', '2026-10-06 05:52:03'),
(3, 'teem', 'teem1@gmail.com', NULL, '$2y$12$5Nxk9nXqu8jjApS/9SeyOeEso3rAG36sFY/MjAdvO0xWf/h0U4VmO', NULL, '2026-10-06 05:54:57', '2026-10-06 05:54:57'),
(4, 'admin', 'admin@gmail.com', NULL, '$2y$12$HP1SHLZbrF5Zvk0RXFRGhuuPZprSUg2KdABQHBTdWrKAlGsG/11VO', NULL, '2026-10-06 06:00:40', '2026-10-06 06:00:40');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_expiration_index` (`expiration`);

--
-- Indexes for table `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_locks_expiration_index` (`expiration`);

--
-- Indexes for table `companies`
--
ALTER TABLE `companies`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `documents`
--
ALTER TABLE `documents`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `model_has_permissions`
--
ALTER TABLE `model_has_permissions`
  ADD PRIMARY KEY (`permission_id`,`model_id`,`model_type`),
  ADD KEY `model_has_permissions_model_id_model_type_index` (`model_id`,`model_type`);

--
-- Indexes for table `model_has_roles`
--
ALTER TABLE `model_has_roles`
  ADD PRIMARY KEY (`role_id`,`model_id`,`model_type`),
  ADD KEY `model_has_roles_model_id_model_type_index` (`model_id`,`model_type`);

--
-- Indexes for table `organizations`
--
ALTER TABLE `organizations`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `organizations_slug_unique` (`slug`),
  ADD UNIQUE KEY `organizations_custom_domain_unique` (`custom_domain`);

--
-- Indexes for table `organization_fields`
--
ALTER TABLE `organization_fields`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `organization_fields_organization_id_name_unique` (`organization_id`,`name`);

--
-- Indexes for table `organization_submissions`
--
ALTER TABLE `organization_submissions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `organization_submissions_organization_id_foreign` (`organization_id`);

--
-- Indexes for table `organization_user`
--
ALTER TABLE `organization_user`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `organization_user_organization_id_user_id_unique` (`organization_id`,`user_id`),
  ADD KEY `organization_user_user_id_foreign` (`user_id`);

--
-- Indexes for table `participants`
--
ALTER TABLE `participants`
  ADD PRIMARY KEY (`id`),
  ADD KEY `participants_company_id_foreign` (`company_id`);

--
-- Indexes for table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Indexes for table `permissions`
--
ALTER TABLE `permissions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `permissions_name_guard_name_unique` (`name`,`guard_name`);

--
-- Indexes for table `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  ADD KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  ADD KEY `personal_access_tokens_expires_at_index` (`expires_at`);

--
-- Indexes for table `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `roles_name_guard_name_unique` (`name`,`guard_name`);

--
-- Indexes for table `role_has_permissions`
--
ALTER TABLE `role_has_permissions`
  ADD PRIMARY KEY (`permission_id`,`role_id`),
  ADD KEY `role_has_permissions_role_id_foreign` (`role_id`);

--
-- Indexes for table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `companies`
--
ALTER TABLE `companies`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=294;

--
-- AUTO_INCREMENT for table `documents`
--
ALTER TABLE `documents`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT for table `organizations`
--
ALTER TABLE `organizations`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `organization_fields`
--
ALTER TABLE `organization_fields`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=36;

--
-- AUTO_INCREMENT for table `organization_submissions`
--
ALTER TABLE `organization_submissions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=82;

--
-- AUTO_INCREMENT for table `organization_user`
--
ALTER TABLE `organization_user`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `participants`
--
ALTER TABLE `participants`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=495;

--
-- AUTO_INCREMENT for table `permissions`
--
ALTER TABLE `permissions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=34;

--
-- AUTO_INCREMENT for table `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `roles`
--
ALTER TABLE `roles`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `model_has_permissions`
--
ALTER TABLE `model_has_permissions`
  ADD CONSTRAINT `model_has_permissions_permission_id_foreign` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `model_has_roles`
--
ALTER TABLE `model_has_roles`
  ADD CONSTRAINT `model_has_roles_role_id_foreign` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `organization_fields`
--
ALTER TABLE `organization_fields`
  ADD CONSTRAINT `organization_fields_organization_id_foreign` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `organization_submissions`
--
ALTER TABLE `organization_submissions`
  ADD CONSTRAINT `organization_submissions_organization_id_foreign` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `organization_user`
--
ALTER TABLE `organization_user`
  ADD CONSTRAINT `organization_user_organization_id_foreign` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `organization_user_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `participants`
--
ALTER TABLE `participants`
  ADD CONSTRAINT `participants_company_id_foreign` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `role_has_permissions`
--
ALTER TABLE `role_has_permissions`
  ADD CONSTRAINT `role_has_permissions_permission_id_foreign` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `role_has_permissions_role_id_foreign` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
