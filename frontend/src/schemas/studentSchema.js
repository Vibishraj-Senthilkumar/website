import { z } from 'zod';

export const GENDERS = ['Male', 'Female', 'Other', 'Prefer not to say'];
export const STATUSES = ['Active', 'Inactive', 'Graduated', 'Suspended'];
export const COMMON_DEPARTMENTS = [
  'Computer Science',
  'Data Science',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Biomedical Engineering',
  'Cybersecurity',
  'Information Systems',
  'Business Administration',
  'Mathematics',
];

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const PHONE_REGEX = /^[+]?[\d\s\-()]{7,25}$/;
const STUDENT_NUMBER_REGEX = /^[A-Za-z0-9_-]{3,30}$/;

export const studentFormSchema = z.object({
  student_number: z
    .string()
    .trim()
    .min(3, 'Student number must be at least 3 characters')
    .max(30, 'Student number must be at most 30 characters')
    .regex(
      STUDENT_NUMBER_REGEX,
      'Use only letters, numbers, hyphens (-), or underscores (_)'
    ),
  first_name: z
    .string()
    .trim()
    .min(2, 'First name must be at least 2 characters')
    .max(60, 'First name must be at most 60 characters'),
  last_name: z
    .string()
    .trim()
    .min(2, 'Last name must be at least 2 characters')
    .max(60, 'Last name must be at most 60 characters'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address')
    .max(120, 'Email must be at most 120 characters'),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || PHONE_REGEX.test(val),
      'Enter a valid phone number (7-25 characters)'
    ),
  date_of_birth: z
    .string()
    .refine(
      (val) => val === '' || DATE_REGEX.test(val),
      'Date of birth must be YYYY-MM-DD'
    )
    .refine((val) => {
      if (val === '') return true;
      const parsed = new Date(`${val}T00:00:00Z`);
      return !Number.isNaN(parsed.getTime()) && parsed <= new Date();
    }, 'Date of birth cannot be in the future'),
  gender: z.enum(GENDERS),
  department: z
    .string()
    .trim()
    .min(2, 'Department is required (min 2 characters)')
    .max(80, 'Department must be at most 80 characters'),
  year_level: z.coerce
    .number({ invalid_type_error: 'Year level must be a number' })
    .int('Year level must be a whole number')
    .min(1, 'Year level must be between 1 and 6')
    .max(6, 'Year level must be between 1 and 6'),
  gpa: z
    .string()
    .trim()
    .refine((val) => {
      if (val === '') return true;
      const num = Number(val);
      return !Number.isNaN(num) && num >= 0 && num <= 4;
    }, 'GPA must be between 0.00 and 4.00'),
  status: z.enum(STATUSES),
  address: z
    .string()
    .trim()
    .max(255, 'Address must be at most 255 characters'),
  enrollment_date: z
    .string()
    .min(1, 'Enrollment date is required')
    .regex(DATE_REGEX, 'Enrollment date must be YYYY-MM-DD'),
});

export function toStudentPayload(values) {
  return {
    student_number: values.student_number.trim(),
    first_name: values.first_name.trim(),
    last_name: values.last_name.trim(),
    email: values.email.trim().toLowerCase(),
    phone: values.phone.trim() || null,
    date_of_birth: values.date_of_birth || null,
    gender: values.gender,
    department: values.department.trim(),
    year_level: Number(values.year_level),
    gpa: values.gpa.trim() === '' ? null : Number(values.gpa),
    status: values.status,
    address: values.address.trim() || null,
    enrollment_date: values.enrollment_date,
  };
}
