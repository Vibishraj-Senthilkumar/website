import { useEffect } from 'react';
import {
  X,
  Mail,
  Phone,
  MapPin,
  Calendar,
  BookOpen,
  Award,
  Pencil,
  Trash2,
} from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge.jsx';
import { formatDate, formatGpa, getInitials } from '../../utils/formatters.js';

function DetailItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="mt-0.5 break-words text-sm font-medium text-slate-900">
          {value || '—'}
        </p>
      </div>
    </div>
  );
}

export function StudentDetailDrawer({ student, onClose, onEdit, onDelete }) {
  useEffect(() => {
    if (!student) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [student, onClose]);

  if (!student) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-slate-900/40 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <aside
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">Student Profile</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile drawer"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-lg font-bold text-white shadow-xs">
              {getInitials(student.first_name, student.last_name)}
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-lg font-bold text-slate-900">
                {student.first_name} {student.last_name}
              </h3>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-xs font-semibold text-indigo-700">
                  {student.student_number}
                </span>
                <StatusBadge status={student.status} />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Academic Information
            </h4>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <DetailItem icon={BookOpen} label="Department" value={student.department} />
              <DetailItem
                icon={Award}
                label="Year & GPA"
                value={`Year ${student.year_level} · GPA ${formatGpa(student.gpa)}`}
              />
              <DetailItem
                icon={Calendar}
                label="Enrollment Date"
                value={formatDate(student.enrollment_date)}
              />
              <DetailItem
                icon={Calendar}
                label="Date of Birth"
                value={formatDate(student.date_of_birth)}
              />
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Contact Details
            </h4>
            <div className="space-y-2.5">
              <DetailItem icon={Mail} label="Email" value={student.email} />
              <DetailItem icon={Phone} label="Phone" value={student.phone} />
              <DetailItem icon={MapPin} label="Address" value={student.address} />
            </div>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-xs text-slate-500">
            <p>Gender: {student.gender}</p>
            <p className="mt-1">Last updated: {formatDate(student.updated_at)}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(student);
            }}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <Pencil className="h-4 w-4" />
            Edit Student
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onDelete(student);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </aside>
    </div>
  );
}
