import { HttpError } from '../middleware/errors.js';
import { readRole } from '../validation.js';

export function orderBy(query, columns, defaultSort = 'name') {
  const { sortBy = defaultSort, order = 'asc' } = query;
  if (typeof sortBy !== 'string' || !Object.hasOwn(columns, sortBy)) {
    throw new HttpError(400, `sortBy must be one of: ${Object.keys(columns).join(', ')}.`);
  }
  if (!['asc', 'desc'].includes(order)) {
    throw new HttpError(400, 'order must be asc or desc.');
  }
  return `${columns[sortBy]} ${order.toUpperCase()} NULLS LAST`;
}

export function filters(query, fields, searchColumns, values = []) {
  const conditions = [];
  for (const field of [...Object.keys(fields), 'search']) {
    const value = query[field];
    if (value === undefined || value === '') continue;
    if (typeof value !== 'string' || value.length > 400 || value.includes('\0')) {
      throw new HttpError(400, `Invalid ${field} filter.`);
    }
    if (!value.trim()) continue;

    if (field === 'role') {
      values.push(readRole(value.trim()));
      conditions.push(`${fields.role} = $${values.length}`);
      continue;
    }

    // Escape LIKE wildcards so user input is treated as literal text.
    values.push('%' + value.trim().replace(/[\\%_]/g, '\\$&') + '%');
    const columns = field === 'search' ? searchColumns : [fields[field]];
    const matches = columns.map((column) => `${column} ILIKE $${values.length}`);
    conditions.push(`(${matches.join(' OR ')})`);
  }

  return { where: conditions.length ? 'WHERE ' + conditions.join(' AND ') : '', values };
}
