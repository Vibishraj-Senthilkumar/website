import { useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell.jsx';
import { StatsCards } from '../components/students/StatsCards.jsx';
import { SearchFilterBar } from '../components/students/SearchFilterBar.jsx';
import { StudentTable } from '../components/students/StudentTable.jsx';
import { StudentCardList } from '../components/students/StudentCardList.jsx';
import { PaginationBar } from '../components/students/PaginationBar.jsx';
import { StudentFormModal } from '../components/students/StudentFormModal.jsx';
import { StudentDetailDrawer } from '../components/students/StudentDetailDrawer.jsx';
import { DeleteConfirmModal } from '../components/students/DeleteConfirmModal.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { Toast } from '../components/common/Toast.jsx';
import { useStudents } from '../hooks/useStudents.js';
import { studentApi } from '../api/studentApi.js';

export function DashboardPage() {
  const {
    students,
    stats,
    pagination,
    loading,
    error,
    search,
    statusFilter,
    departmentFilter,
    sortBy,
    sortOrder,
    limit,
    setPage,
    updateSearch,
    updateStatusFilter,
    updateDepartmentFilter,
    updateLimit,
    toggleSort,
    resetFilters,
    refreshAll,
  } = useStudents();

  const [formModal, setFormModal] = useState({ open: false, student: null });
  const [viewingStudent, setViewingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);
  const [toast, setToast] = useState(null);

  const hasActiveFilters = Boolean(search || statusFilter || departmentFilter);

  const handleOpenCreate = () => setFormModal({ open: true, student: null });
  const handleOpenEdit = (student) => setFormModal({ open: true, student });
  const handleCloseForm = () => setFormModal({ open: false, student: null });

  const handleFormSubmit = async (payload, studentId) => {
    if (studentId) {
      await studentApi.update(studentId, payload);
      setToast({ type: 'success', message: 'Student record updated successfully.' });
    } else {
      await studentApi.create(payload);
      setToast({ type: 'success', message: 'New student added successfully.' });
    }
    handleCloseForm();
    await refreshAll();
  };

  const handleDeleteConfirm = async (student) => {
    try {
      await studentApi.remove(student.id);
      setDeletingStudent(null);
      setToast({
        type: 'success',
        message: `${student.first_name} ${student.last_name} was deleted.`,
      });
      await refreshAll();
    } catch (err) {
      setToast({
        type: 'error',
        message: err.message || 'Failed to delete student.',
      });
    }
  };

  return (
    <AppShell onAddStudent={handleOpenCreate}>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Student Directory
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Monitor enrollment metrics, search records, and manage student profiles.
            </p>
          </div>
        </div>

        <StatsCards stats={stats} />

        <SearchFilterBar
          search={search}
          statusFilter={statusFilter}
          departmentFilter={departmentFilter}
          departments={stats.departments || []}
          onSearchChange={updateSearch}
          onStatusChange={updateStatusFilter}
          onDepartmentChange={updateDepartmentFilter}
          onResetFilters={resetFilters}
        />

        {error && (
          <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={refreshAll}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            {[...Array(5)].map((_, idx) => (
              <div
                key={idx}
                className="h-12 w-full animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : students.length === 0 ? (
          <EmptyState
            hasActiveFilters={hasActiveFilters}
            onResetFilters={resetFilters}
            onAddStudent={handleOpenCreate}
          />
        ) : (
          <div className="space-y-4">
            <StudentTable
              students={students}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={toggleSort}
              onView={setViewingStudent}
              onEdit={handleOpenEdit}
              onDelete={setDeletingStudent}
            />

            <StudentCardList
              students={students}
              onView={setViewingStudent}
              onEdit={handleOpenEdit}
              onDelete={setDeletingStudent}
            />

            <PaginationBar
              pagination={pagination}
              limit={limit}
              onPageChange={setPage}
              onLimitChange={updateLimit}
            />
          </div>
        )}
      </div>

      <StudentFormModal
        isOpen={formModal.open}
        student={formModal.student}
        onClose={handleCloseForm}
        onSubmit={handleFormSubmit}
      />

      <StudentDetailDrawer
        student={viewingStudent}
        onClose={() => setViewingStudent(null)}
        onEdit={handleOpenEdit}
        onDelete={setDeletingStudent}
      />

      <DeleteConfirmModal
        student={deletingStudent}
        onClose={() => setDeletingStudent(null)}
        onConfirm={handleDeleteConfirm}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </AppShell>
  );
}
