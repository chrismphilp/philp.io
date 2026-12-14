export function formatDate(value: string | Date) {
  const day = typeof value === 'string' ? value : value.toISOString().slice(0, 10);
  return day.replaceAll('-', '.');
}
