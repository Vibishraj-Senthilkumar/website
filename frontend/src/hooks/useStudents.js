import { useCallback, useEffect, useState } from 'react';
import { studentApi } from '../api/studentApi.js';
import { useDebounce } from './useDebounce.js';

const INITIAL_STATS = {
  total: 0,
  active: 0,
  inactive: 0,
  graduated: 0,
  suspended: 0,
  totalDepartments: 0,
  departments: [],
};

export function useStudents() {
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState(INITIAL_STATS);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const debouncedSearch = useDebounce(search, 300);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await studentApi.getAll({
        search: debouncedSearch,
        status: statusFilter,
        department: departmentFilter,
        page,
        limit,
        sortBy,
        sortOrder,
      });
      setStudents(response.data);
      setPagination(response.pagination);
    } catch (err) {
      setError(err.message || 'Failed to load students');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, departmentFilter, page, limit, sortBy, sortOrder]);

  const fetchStats = useCallback(async () => {
    try {
      const data = await studentApi.getStats();
      setStats(data);
    } catch {
      // Main list error banner surfaces connectivity issues cleanly.
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const refreshAll = useCallback(async () => {
    await Promise.all([fetchStudents(), fetchStats()]);
  }, [fetchStudents, fetchStats]);

  const updateSearch = useCallback((value) => {
    setSearch(value);
    setPage(1);
  }, []);

  const updateStatusFilter = useCallback((value) => {
    setStatusFilter(value);
    setPage(1);
  }, []);

  const updateDepartmentFilter = useCallback((value) => {
    setDepartmentFilter(value);
    setPage(1);
  }, []);

  const updateLimit = useCallback((value) => {
    setLimit(Number(value));
    setPage(1);
  }, []);

  const toggleSort = useCallback(
    (field) => {
      if (sortBy === field) {
        setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortBy(field);
        setSortOrder('asc');
      }
      setPage(1);
    },
    [sortBy]
  );

  const resetFilters = useCallback(() => {
    setSearch('');
    setStatusFilter('');
    setDepartmentFilter('');
    setSortBy('created_at');
    setSortOrder('desc');
    setPage(1);
  }, []);

  return {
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
    page,
    limit,
    setPage,
    updateSearch,
    updateStatusFilter,
    updateDepartmentFilter,
    updateLimit,
    toggleSort,
    resetFilters,
    refreshAll,
  };
}
