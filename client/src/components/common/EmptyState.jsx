import { Users, Plus, RotateCcw } from 'lucide-react';

export function EmptyState({ hasActiveFilters, onResetFilters, onAddStudent }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
        <Users className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-900">
        {hasActiveFilters ? 'No matching students found' : 'No students enrolled yet'}
      </h3>
      <p className="mt-1.5 max-w-sm text-sm text-slate-500">
        {hasActiveFilters
          ? 'Try adjusting your search by name or student number, or clear active filters.'
          : 'Get started by adding your first student record to the directory.'}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Clear filters
          </button>
        ) : (
          <button
            type="button"
            onClick={onAddStudent}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Add First Student
          </button>
        )}
      </div>
    </div>
  );
}
