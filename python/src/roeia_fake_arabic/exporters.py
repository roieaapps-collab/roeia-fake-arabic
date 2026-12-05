"""Export helpers (JSON / CSV / SQL) for generated rows."""

import json
import re

_TABLE_RE = re.compile(r"^[A-Za-z_][A-Za-z0-9_]*$")


def _cell_text(value):
    if value is None:
        return ""
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, (dict, list)):
        return json.dumps(value, ensure_ascii=False, separators=(",", ":"))
    return str(value)


def to_json(rows):
    """Serialize rows as pretty-printed JSON (2-space indent, UTF-8 kept)."""
    return json.dumps(rows if rows is not None else [], ensure_ascii=False, indent=2)


def to_csv(rows):
    """Serialize rows as CSV with a header from the first row's keys.

    Fields containing a comma, double quote or newline are quoted, with
    embedded double quotes doubled.
    """
    if not rows:
        return ""
    keys = list(rows[0].keys())

    def escape(value):
        text = _cell_text(value)
        if any(ch in text for ch in ('"', ",", "\n", "\r")):
            return '"' + text.replace('"', '""') + '"'
        return text

    lines = [",".join(escape(key) for key in keys)]
    for row in rows:
        lines.append(",".join(escape(row.get(key)) for key in keys))
    return "\n".join(lines)


def to_sql(table, rows):
    """Serialize rows as a single INSERT statement.

    Strings are single-quoted with '' escaping, numbers are bare, None
    becomes NULL. Raises ValueError when the table name does not match
    ^[A-Za-z_][A-Za-z0-9_]*$.
    """
    if not _TABLE_RE.match(str(table)):
        raise ValueError('to_sql: invalid table name "%s"' % table)
    if not rows:
        return ""
    keys = list(rows[0].keys())

    def literal(value):
        if value is None:
            return "NULL"
        if isinstance(value, bool):
            return "1" if value else "0"
        if isinstance(value, (int, float)):
            return str(value)
        return "'" + _cell_text(value).replace("'", "''") + "'"

    columns = ",".join("`%s`" % key for key in keys)
    tuples = [
        "(" + ",".join(literal(row.get(key)) for key in keys) + ")" for row in rows
    ]
    return "INSERT INTO `%s` (%s) VALUES %s;" % (table, columns, ",".join(tuples))
