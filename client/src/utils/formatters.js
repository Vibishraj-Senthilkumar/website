export function formatDate(dateString) {
  if (!dateString) return '—';
  const normalized = String(dateString).slice(0, 10);
  const parsed = new Date(`${normalized}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return normalized;
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(parsed);
}

export function toInputDate(dateString) {
  if (!dateString) return '';
  return String(dateString).slice(0, 10);
}

export function getInitials(firstName = '', lastName = '') {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || 'ST';
}

export function formatGpa(gpa) {
  if (gpa === null || gpa === undefined || gpa === '') return '—';
  const num = Number(gpa);
  return Number.isNaN(num) ? '—' : num.toFixed(2);
}

export function getTodayInputDate() {
  return new Date().toISOString().slice(0, 10);
}
