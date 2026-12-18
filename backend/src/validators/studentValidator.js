import { z } from 'zod';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const PHONE_REGEX = /^[+]?[\d\s\-()]{7,25}$/;
const STUDENT_NUMBER_REGEX = /^[A-Za-z0-9_-]{3,30}$/;

export const GENDERS = ['Male', 'Female', 'Other', 'Prefer not to say'];
export const STATUSES = ['Active', 'Inactive', 'Graduated', 'Suspended'];
export const SORTABLE_FIELDS = [
  'id',
  'student_number',
  'first_name',
  'last_name',
  'department',
  'year_level',
  'gpa',
  'status',
  'enrollment_date',
  'created_at',
];

const optionalNullableString = (maxLength, pattern, patternMessage) =>
  z.preprocess(
    (val) => (typeof val === 'string' && val.trim() === '' ? null : val),
    z
      .string()
      .trim()
      .max(maxLength, `Must be at most ${maxLength} characters`)
      .refine((val) => !pattern || pattern.test(val), {
        message: patternMessage || 'Invalid format',
      })
      .nullable()
      .optional()
  );

function parseUtcCalendarDate(dateString) {
  if (!DATE_REGEX.test(dateString)) return null;
  const [year, month, day] = dateString.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }
  return parsed;
}

const optionalNullableDate = z.preprocess(
  (val) => (typeof val === 'string' && val.trim() === '' ? null : val),
  z
    .string()
    .regex(DATE_REGEX, 'Date must be in YYYY-MM-DD format')
    .refine((val) => {
      const parsed = parseUtcCalendarDate(val);
      return parsed !== null && parsed <= new Date();
    }, 'Date cannot be in the future and must be a valid calendar date')
    .nullable()
    .optional()
);

const optionalNullableGpa = z.preprocess(
  (val) => (val === '' || val === undefined || val === null ? null : Number(val)),
  z
    .number({ invalid_type_error: 'GPA must be a valid number' })
    .min(0, 'GPA must be between 0.00 and 4.00')
    .max(4, 'GPA must be between 0.00 and 4.00')
    .nullable()
    .optional()
);

export const studentPayloadSchema = z.object({
  student_number: z
    .string({ required_error: 'Student number is required' })
    .trim()
    .min(3, 'Student number must be at least 3 characters')
    .max(30, 'Student number must be at most 30 characters')
    .regex(
      STUDENT_NUMBER_REGEX,
      'Student number may only contain letters, numbers, hyphens, and underscores'
    ),
  first_name: z
    .string({ required_error: 'First name is required' })
    .trim()
    .min(2, 'First name must be at least 2 characters')
    .max(60, 'First name must be at most 60 characters'),
  last_name: z
    .string({ required_error: 'Last name is required' })
    .trim()
    .min(2, 'Last name must be at least 2 characters')
    .max(60, 'Last name must be at most 60 characters'),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address')
    .max(120, 'Email must be at most 120 characters'),
  phone: optionalNullableString(
    25,
    PHONE_REGEX,
    'Please enter a valid phone number (7-25 digits)'
  ),
  date_of_birth: optionalNullableDate,
  gender: z.enum(GENDERS).default('Prefer not to say'),
  department: z
    .string({ required_error: 'Department is required' })
    .trim()
    .min(2, 'Department must be at least 2 characters')
    .max(80, 'Department must be at most 80 characters'),
  year_level: z.coerce
    .number({ invalid_type_error: 'Year level must be a number' })
    .int('Year level must be a whole number')
    .min(1, 'Year level must be between 1 and 6')
    .max(6, 'Year level must be between 1 and 6')
    .default(1),
  gpa: optionalNullableGpa,
  status: z.enum(STATUSES).default('Active'),
  address: optionalNullableString(255),
  enrollment_date: z
    .string({ required_error: 'Enrollment date is required' })
    .regex(DATE_REGEX, 'Enrollment date must be in YYYY-MM-DD format')
    .refine((val) => parseUtcCalendarDate(val) !== null, {
      message: 'Invalid enrollment date',
    }),
});

export const studentIdParamSchema = z.object({
  id: z.coerce
    .number({ invalid_type_error: 'Invalid student ID' })
    .int('Invalid student ID')
    .positive('Invalid student ID'),
});

export const listStudentsQuerySchema = z.object({
  search: z.string().trim().max(100).optional().default(''),
  status: z
    .enum(['', ...STATUSES])
    .optional()
    .default(''),
  department: z.string().trim().max(80).optional().default(''),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  sortBy: z.enum(SORTABLE_FIELDS).optional().default('created_at'),
  sortOrder: z
    .enum(['asc', 'desc', 'ASC', 'DESC'])
    .optional()
    .default('desc')
    .transform((v) => v.toLowerCase()),
});
