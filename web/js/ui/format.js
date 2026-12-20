const decimal = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 });
const dateTime = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
});

export const WEEKS = Array.from({ length: 16 }, (_, index) => index + 1);

export function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${decimal.format(bytes / (1024 * 1024))} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

export function savingPercent(original, stored) {
  return original > 0 ? Math.max(0, Math.round((1 - stored / original) * 100)) : 0;
}

export function formatDate(sqliteDate) {
  return dateTime.format(new Date(`${sqliteDate.replace(' ', 'T')}Z`));
}

export function classroomLabel(classroom) {
  return classroom.className ? `${classroom.courseName} (${classroom.className})` : classroom.courseName;
}
