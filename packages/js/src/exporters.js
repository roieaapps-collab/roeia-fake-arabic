// Roeia Fake Arabic — export helpers (JSON / CSV / SQL).

function cellText(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

/**
 * Serialize rows as pretty-printed JSON (2-space indent).
 */
export function toJSON(rows) {
  return JSON.stringify(rows ?? [], null, 2);
}

/**
 * Serialize rows as CSV. The header comes from the first row's keys.
 * Fields containing a comma, double quote or newline are quoted,
 * with embedded double quotes doubled.
 */
export function toCSV(rows) {
  if (!rows || rows.length === 0) return '';
  const keys = Object.keys(rows[0]);
  const escape = (value) => {
    const text = cellText(value);
    if (/[",\n\r]/.test(text)) return '"' + text.replace(/"/g, '""') + '"';
    return text;
  };
  const lines = [keys.map(escape).join(',')];
  for (const row of rows) {
    lines.push(keys.map((key) => escape(row[key])).join(','));
  }
  return lines.join('\n');
}

/**
 * Serialize rows as a single INSERT statement.
 * Strings are single-quoted with '' escaping, numbers are bare,
 * null becomes NULL. The table name must match
 * ^[A-Za-z_][A-Za-z0-9_]*$ or an error is thrown.
 */
export function toSQL(table, rows) {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(String(table ?? ''))) {
    throw new RangeError('toSQL: invalid table name "' + String(table) + '"');
  }
  if (!rows || rows.length === 0) return '';
  const keys = Object.keys(rows[0]);
  const literal = (value) => {
    if (value === null || value === undefined) return 'NULL';
    if (typeof value === 'number') return String(value);
    if (typeof value === 'boolean') return value ? '1' : '0';
    return "'" + cellText(value).replace(/'/g, "''") + "'";
  };
  const columns = keys.map((key) => '`' + key + '`').join(',');
  const tuples = rows.map(
    (row) => '(' + keys.map((key) => literal(row[key])).join(',') + ')'
  );
  return 'INSERT INTO `' + table + '` (' + columns + ') VALUES ' + tuples.join(',') + ';';
}
