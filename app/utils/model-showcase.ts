/** Постраничная разбивка списка: безопасно при пустом списке и выходе за границы. */
export function modelPage<T>(models: T[], page: number, size: number) {
  const pageSize = Math.max(1, Math.floor(size) || 1);
  const count = Math.ceil(models.length / pageSize);
  const index = Math.min(Math.max(0, Math.floor(page) || 0), Math.max(0, count - 1));
  return { count, index, models: models.slice(index * pageSize, (index + 1) * pageSize) };
}
