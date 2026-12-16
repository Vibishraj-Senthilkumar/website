import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { Modal } from '../common/Modal.jsx';
import {
  COMMON_DEPARTMENTS,
  GENDERS,
  STATUSES,
  studentFormSchema,
  toStudentPayload,
} from '../../schemas/studentSchema.js';
import { getTodayInputDate, toInputDate } from '../../utils/formatters.js';

function getDefaultValues(student) {
  if (!student) {
    return {
      student_number: '',
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      date_of_birth: '',
      gender: 'Prefer not to say',
      department: '',
      year_level: 1,
      gpa: '',
      status: 'Active',
      address: '',
      enrollment_date: getTodayInputDate(),
    };
  }

  return {
    student_number: student.student_number || '',
    first_name: student.first_name || '',
    last_name: student.last_name || '',
    email: student.email || '',
    phone: student.phone || '',
    date_of_birth: toInputDate(student.date_of_birth),
    gender: student.gender || 'Prefer not to say',
    department: student.department || '',
    year_level: student.year_level || 1,
    gpa: student.gpa !== null && student.gpa !== undefined ? String(student.gpa) : '',
    status: student.status || 'Active',
    address: student.address || '',
    enrollment_date: toInputDate(student.enrollment_date) || getTodayInputDate(),
  };
}

function FieldError({ message }) {
  if (!message) return null;
  return <p className="mt-1 text-xs font-medium text-rose-600">{message}</p>;
}

const inputBaseClass =
  'mt-1 w-full rounded-xl border px-3.5 py-2 text-sm text-slate-900 transition focus:outline-none focus:ring-2';

function inputClass(hasError) {
  return hasError
    ? `${inputBaseClass} border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20`
    : `${inputBaseClass} border-slate-300 bg-white focus:border-indigo-500 focus:ring-indigo-500/20`;
}

export function StudentFormModal({ isOpen, student, onClose, onSubmit }) {
  const isEditing = Boolean(student);
  const [serverError, setServerError] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(studentFormSchema),
    mode: 'onTouched',
    defaultValues: getDefaultValues(student),
  });

  useEffect(() => {
    if (isOpen) {
      setServerError(null);
      reset(getDefaultValues(student));
    }
  }, [isOpen, student, reset]);

  const handleFormSubmit = async (values) => {
    setServerError(null);
    try {
      await onSubmit(toStudentPayload(values), student?.id);
    } catch (err) {
      if (err.errors && typeof err.errors === 'object') {
        Object.entries(err.errors).forEach(([field, message]) => {
          if (field === 'form') {
            setServerError(message);
          } else {
            setError(field, { type: 'server', message });
          }
        });
      } else {
        setServerError(err.message || 'Unable to save student record');
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Student Record' : 'Add New Student'}
      subtitle={
        isEditing
          ? `Updating profile for ${student.first_name} ${student.last_name}`
          : 'Fill out the student enrollment details below.'
      }
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-4">
        {serverError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {serverError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="student_number" className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Student Number <span className="text-rose-500">*</span>
            </label>
            <input
              id="student_number"
              type="text"
              placeholder="STU-2026-001"
              {...register('student_number')}
              className={inputClass(Boolean(errors.student_number))}
            />
            <FieldError message={errors.student_number?.message} />
          </div>

          <div>
            <label htmlFor="status" className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Enrollment Status <span className="text-rose-500">*</span>
            </label>
            <select
              id="status"
              {...register('status')}
              className={inputClass(Boolean(errors.status))}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <FieldError message={errors.status?.message} />
          </div>

          <div>
            <label htmlFor="first_name" className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              First Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="first_name"
              type="text"
              placeholder="Maya"
              {...register('first_name')}
              className={inputClass(Boolean(errors.first_name))}
            />
            <FieldError message={errors.first_name?.message} />
          </div>

          <div>
            <label htmlFor="last_name" className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Last Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="last_name"
              type="text"
              placeholder="Patel"
              {...register('last_name')}
              className={inputClass(Boolean(errors.last_name))}
            />
            <FieldError message={errors.last_name?.message} />
          </div>

          <div>
            <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Email Address <span className="text-rose-500">*</span>
            </label>
            <input
              id="email"
              type="email"
              placeholder="maya.patel@university.edu"
              {...register('email')}
              className={inputClass(Boolean(errors.email))}
            />
            <FieldError message={errors.email?.message} />
          </div>

          <div>
            <label htmlFor="phone" className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Phone Number
            </label>
            <input
              id="phone"
              type="tel"
              placeholder="+1-555-0102"
              {...register('phone')}
              className={inputClass(Boolean(errors.phone))}
            />
            <FieldError message={errors.phone?.message} />
          </div>

          <div>
            <label htmlFor="department" className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Department / Major <span className="text-rose-500">*</span>
            </label>
            <input
              id="department"
              type="text"
              list="department-suggestions"
              placeholder="Computer Science"
              {...register('department')}
              className={inputClass(Boolean(errors.department))}
            />
            <datalist id="department-suggestions">
              {COMMON_DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept} />
              ))}
            </datalist>
            <FieldError message={errors.department?.message} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="year_level" className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Year (1–6) <span className="text-rose-500">*</span>
              </label>
              <input
                id="year_level"
                type="number"
                min={1}
                max={6}
                {...register('year_level')}
                className={inputClass(Boolean(errors.year_level))}
              />
              <FieldError message={errors.year_level?.message} />
            </div>

            <div>
              <label htmlFor="gpa" className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                GPA (0–4.0)
              </label>
              <input
                id="gpa"
                type="number"
                step="0.01"
                min={0}
                max={4}
                placeholder="3.85"
                {...register('gpa')}
                className={inputClass(Boolean(errors.gpa))}
              />
              <FieldError message={errors.gpa?.message} />
            </div>
          </div>

          <div>
            <label htmlFor="date_of_birth" className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Date of Birth
            </label>
            <input
              id="date_of_birth"
              type="date"
              {...register('date_of_birth')}
              className={inputClass(Boolean(errors.date_of_birth))}
            />
            <FieldError message={errors.date_of_birth?.message} />
          </div>

          <div>
            <label htmlFor="enrollment_date" className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Enrollment Date <span className="text-rose-500">*</span>
            </label>
            <input
              id="enrollment_date"
              type="date"
              {...register('enrollment_date')}
              className={inputClass(Boolean(errors.enrollment_date))}
            />
            <FieldError message={errors.enrollment_date?.message} />
          </div>

          <div>
            <label htmlFor="gender" className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Gender
            </label>
            <select
              id="gender"
              {...register('gender')}
              className={inputClass(Boolean(errors.gender))}
            >
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <FieldError message={errors.gender?.message} />
          </div>

          <div>
            <label htmlFor="address" className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Address
            </label>
            <input
              id="address"
              type="text"
              placeholder="142 Oakridge Ave, Austin, TX"
              {...register('address')}
              className={inputClass(Boolean(errors.address))}
            />
            <FieldError message={errors.address?.message} />
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{isEditing ? 'Save Changes' : 'Create Student'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
