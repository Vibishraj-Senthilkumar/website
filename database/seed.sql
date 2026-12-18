-- Sample Seed Data for Student Management System (PostgreSQL)

INSERT INTO students (
  student_number, first_name, last_name, email, phone, date_of_birth,
  gender, department, year_level, gpa, status, address, enrollment_date
) VALUES
  ('STU-2026-001', 'Aarav', 'Sharma', 'aarav.sharma@university.edu', '+1-555-0101', '2004-03-15', 'Male', 'Computer Science', 3, 3.85, 'Active', '142 Oakridge Ave, Austin, TX', '2024-08-25'),
  ('STU-2026-002', 'Maya', 'Patel', 'maya.patel@university.edu', '+1-555-0102', '2005-07-22', 'Female', 'Data Science', 2, 3.92, 'Active', '88 Maple St, Seattle, WA', '2025-08-20'),
  ('STU-2026-003', 'Liam', 'OConnor', 'liam.oconnor@university.edu', '+1-555-0103', '2003-11-08', 'Male', 'Electrical Engineering', 4, 3.45, 'Active', '510 Pine Blvd, Boston, MA', '2023-08-28'),
  ('STU-2026-004', 'Sofia', 'Martinez', 'sofia.martinez@university.edu', '+1-555-0104', '2002-01-30', 'Female', 'Business Administration', 4, 3.78, 'Graduated', '234 Cedar Ln, Denver, CO', '2022-08-22'),
  ('STU-2026-005', 'Noah', 'Kim', 'noah.kim@university.edu', '+1-555-0105', '2006-05-12', 'Male', 'Computer Science', 1, 3.60, 'Active', '77 Birch Rd, San Jose, CA', '2026-08-24'),
  ('STU-2026-006', 'Elena', 'Rostova', 'elena.rostova@university.edu', '+1-555-0106', '2004-09-19', 'Female', 'Mechanical Engineering', 3, 2.95, 'Inactive', '905 Elm Ct, Chicago, IL', '2024-08-25'),
  ('STU-2026-007', 'Ethan', 'Brooks', 'ethan.brooks@university.edu', '+1-555-0107', '2005-02-14', 'Male', 'Cybersecurity', 2, 3.71, 'Active', '19 Walnut Way, Atlanta, GA', '2025-08-20'),
  ('STU-2026-008', 'Zara', 'Al-Mansoor', 'zara.almansoor@university.edu', '+1-555-0108', '2003-06-03', 'Female', 'Biomedical Engineering', 4, 3.96, 'Active', '401 Spruce St, San Diego, CA', '2023-08-28'),
  ('STU-2026-009', 'Lucas', 'Chen', 'lucas.chen@university.edu', '+1-555-0109', '2004-12-01', 'Male', 'Mathematics', 3, 3.15, 'Suspended', '63 Willow Dr, Portland, OR', '2024-08-25'),
  ('STU-2026-010', 'Hannah', 'Nguyen', 'hannah.nguyen@university.edu', '+1-555-0110', '2002-08-17', 'Female', 'Computer Science', 4, 3.88, 'Graduated', '312 Aspen Ave, Raleigh, NC', '2022-08-22'),
  ('STU-2026-011', 'Oliver', 'Wright', 'oliver.wright@university.edu', '+1-555-0111', '2006-04-09', 'Male', 'Data Science', 1, 3.52, 'Active', '150 Cypress St, Phoenix, AZ', '2026-08-24'),
  ('STU-2026-012', 'Chloe', 'Bennett', 'chloe.bennett@university.edu', '+1-555-0112', '2005-10-27', 'Female', 'Information Systems', 2, 3.67, 'Active', '820 Magnolia Blvd, Nashville, TN', '2025-08-20')
ON CONFLICT (student_number) DO UPDATE SET
  first_name = EXCLUDED.first_name,
  last_name = EXCLUDED.last_name;
