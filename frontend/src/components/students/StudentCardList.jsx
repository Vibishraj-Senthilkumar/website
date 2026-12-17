import { Eye, Pencil, Trash2, Mail, Building2 } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge.jsx';
import { formatDate, formatGpa, getInitials } from '../../utils/formatters.js';

export function StudentCardList({ students, onView, onEdit, onDelete }) {
  return (
    <div className="grid grid-cols-1 gap-3 md:hidden">
      {students.map((student) => (
        <article
          key={student.id}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">
                {getInitials(student.first_name, student.last_name)}
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold text-slate-900">
                  {student.first_name} {student.last_name}
                </h3>
                <p className="font-mono text-xs font-medium text-indigo-600">
                  {student.student_number}
                </p>
              </div>
            </div>
            <StatusBadge status={student.status} />
          </div>

          <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
            <p className="flex items-center gap-2 truncate">
              <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">{student.email}</span>
            </p>
            <p className="flex items-center gap-2">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>
                {student.department} · Year {student.year_level} · GPA {formatGpa(student.gpa)}
              </span>
            </p>
            <p className="text-slate-400">
              Enrolled {formatDate(student.enrollment_date)}
            </p>
          </div>

          <div className="mt-3 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => onView(student)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Eye className="h-3.5 w-3.5" />
              View
            </button>
            <button
              type="button"
              onClick={() => onEdit(student)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(student)}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50/60 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
