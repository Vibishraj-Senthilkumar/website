-- Student Management System - MySQL Schema
CREATE DATABASE IF NOT EXISTS student_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE student_management;

CREATE TABLE IF NOT EXISTS students (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  student_number VARCHAR(30) NOT NULL,
  first_name VARCHAR(60) NOT NULL,
  last_name VARCHAR(60) NOT NULL,
  email VARCHAR(120) NOT NULL,
  phone VARCHAR(25) NULL,
  date_of_birth DATE NULL,
  gender ENUM('Male', 'Female', 'Other', 'Prefer not to say') NOT NULL DEFAULT 'Prefer not to say',
  department VARCHAR(80) NOT NULL,
  year_level TINYINT UNSIGNED NOT NULL DEFAULT 1,
  gpa DECIMAL(3, 2) NULL,
  status ENUM('Active', 'Inactive', 'Graduated', 'Suspended') NOT NULL DEFAULT 'Active',
  address VARCHAR(255) NULL,
  enrollment_date DATE NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY idx_student_number (student_number),
  UNIQUE KEY idx_email (email),
  KEY idx_student_name (last_name, first_name),
  KEY idx_status_department (status, department)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
