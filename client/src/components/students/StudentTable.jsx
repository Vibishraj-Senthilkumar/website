import { ArrowUpDown, ArrowUp, ArrowDown, Eye, Pencil, Trash2 } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge.jsx';
import { formatDate, formatGpa, getInitials } from '../../utils/formatters.js';

function SortIcon({ field, sortBy, sortOrder }) {
  if (sortBy !== field) {
    return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
  }
  return sortOrder === 'asc' ? (
    <ArrowUp className="h-3.5 w-3.5 text-indigo-600" />
  ) : (
    <ArrowDown className="h-3.5 w-3.5 text-indigo-600" />
  );
}

export function StudentTable({
  students,
  sortBy,
  sortOrder,
  onSort,
  onView,
  onEdit,
  onDelete,
}) {
  const headers = [
    { key: 'student_number', label: 'Student #', sortable: true },
    { key: 'last_name', label: 'Student', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'year_level', label: 'Year', sortable: true },
    { key: 'gpa', label: 'GPA', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'enrollment_date', label: 'Enrolled', sortable: true },
    { key: 'actions', label: 'Actions', sortable: false },
  ];

  return (
    <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs md:block">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50/90 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              {headers.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`px-4 py-3.5 ${col.key === 'actions' ? 'text-right' : ''}`}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => onSort(col.key)}
                      className="inline-flex items-center gap-1.5 font-semibold text-slate-600 transition hover:text-slate-900"
                    >
                      <span>{col.label}</span>
                      <SortIcon field={col.key} sortBy={sortBy} sortOrder={sortOrder} />
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 bg-white">
            {students.map((student) => (
              <tr
                key={student.id}
                className="transition hover:bg-slate-50/80"
              >
                <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-indigo-700">
                  <button
                    type="button"
                    onClick={() => onView(student)}
                    className="rounded-md bg-indigo-50 px-2 py-1 transition hover:bg-indigo-100"
                  >
                    {student.student_number}
                  </button>
                </td>

                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">
                      {getInitials(student.first_name, student.last_name)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">
                        {student.first_name} {student.last_name}
                      </p>
                      <p className="truncate text-xs text-slate-500">{student.email}</p>
                    </div>
                  </div>
                </td>

                <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                  {student.department}
                </td>

                <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                  Year {student.year_level}
                </td>

                <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-700">
                  {formatGpa(student.gpa)}
                </td>

                <td className="whitespace-nowrap px-4 py-3.5">
                  <StatusBadge status={student.status} />
                </td>

                <td className="whitespace-nowrap px-4 py-3.5 text-slate-500">
                  {formatDate(student.enrollment_date)}
                </td>

                <td className="whitespace-nowrap px-4 py-3.5 text-right">
                  <div className="inline-flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onView(student)}
                      title="View student details"
                      aria-label={`View ${student.first_name} ${student.last_name}`}
                      className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-indigo-600"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(student)}
                      title="Edit student"
                      aria-label={`Edit ${student.first_name} ${student.last_name}`}
                      className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-amber-600"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(student)}
                      title="Delete student"
                      aria-label={`Delete ${student.first_name} ${student.last_name}`}
                      className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
