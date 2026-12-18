-- Student Management System - PostgreSQL Schema

CREATE TABLE IF NOT EXISTS students (
  id SERIAL PRIMARY KEY,
  student_number VARCHAR(30) NOT NULL,
  first_name VARCHAR(60) NOT NULL,
  last_name VARCHAR(60) NOT NULL,
  email VARCHAR(120) NOT NULL,
  phone VARCHAR(25) NULL,
  date_of_birth DATE NULL,
  gender VARCHAR(20) NOT NULL DEFAULT 'Prefer not to say'
    CHECK (gender IN ('Male', 'Female', 'Other', 'Prefer not to say')),
  department VARCHAR(80) NOT NULL,
  year_level SMALLINT NOT NULL DEFAULT 1
    CHECK (year_level BETWEEN 1 AND 6),
  gpa NUMERIC(3, 2) NULL
    CHECK (gpa IS NULL OR (gpa >= 0 AND gpa <= 4)),
  status VARCHAR(20) NOT NULL DEFAULT 'Active'
    CHECK (status IN ('Active', 'Inactive', 'Graduated', 'Suspended')),
  address VARCHAR(255) NULL,
  enrollment_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT idx_student_number UNIQUE (student_number),
  CONSTRAINT idx_email UNIQUE (email)
);

CREATE INDEX IF NOT EXISTS idx_student_name ON students (last_name, first_name);
CREATE INDEX IF NOT EXISTS idx_status_department ON students (status, department);

CREATE OR REPLACE FUNCTION set_students_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_students_updated_at ON students;
CREATE TRIGGER trg_students_updated_at
  BEFORE UPDATE ON students
  FOR EACH ROW
  EXECUTE FUNCTION set_students_updated_at();
