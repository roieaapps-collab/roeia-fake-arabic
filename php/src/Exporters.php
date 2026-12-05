<?php

declare(strict_types=1);

namespace Roeia\FakeArabic;

/** Export helpers (JSON / CSV / SQL) for generated rows. */
final class Exporters
{
    private static function cellText(mixed $value): string
    {
        if ($value === null) {
            return '';
        }
        if (is_array($value) || is_object($value)) {
            return (string) json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        }
        if (is_bool($value)) {
            return $value ? 'true' : 'false';
        }
        return (string) $value;
    }

    /** Serialize rows as pretty-printed JSON (2-space indent, UTF-8 kept). */
    public static function toJSON(array $rows): string
    {
        $json = json_encode($rows, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        return $json === false ? '[]' : $json;
    }

    /**
     * Serialize rows as CSV. The header comes from the first row's keys.
     * Fields containing a comma, double quote or newline are quoted,
     * with embedded double quotes doubled.
     */
    public static function toCSV(array $rows): string
    {
        if ($rows === []) {
            return '';
        }
        $keys = array_keys($rows[array_key_first($rows)]);
        $escape = static function (mixed $value): string {
            $text = self::cellText($value);
            if (preg_match('/[",\n\r]/', $text) === 1) {
                return '"' . str_replace('"', '""', $text) . '"';
            }
            return $text;
        };
        $lines = [implode(',', array_map($escape, $keys))];
        foreach ($rows as $row) {
            $cells = [];
            foreach ($keys as $key) {
                $cells[] = $escape($row[$key] ?? null);
            }
            $lines[] = implode(',', $cells);
        }
        return implode("\n", $lines);
    }

    /**
     * Serialize rows as a single INSERT statement. Strings are
     * single-quoted with '' escaping, numbers are bare, null becomes NULL.
     * Throws when the table name does not match ^[A-Za-z_][A-Za-z0-9_]*$.
     */
    public static function toSQL(string $table, array $rows): string
    {
        if (preg_match('/^[A-Za-z_][A-Za-z0-9_]*$/', $table) !== 1) {
            throw new \InvalidArgumentException('toSQL: invalid table name "' . $table . '"');
        }
        if ($rows === []) {
            return '';
        }
        $keys = array_keys($rows[array_key_first($rows)]);
        $literal = static function (mixed $value): string {
            if ($value === null) {
                return 'NULL';
            }
            if (is_int($value) || is_float($value)) {
                return (string) $value;
            }
            if (is_bool($value)) {
                return $value ? '1' : '0';
            }
            return "'" . str_replace("'", "''", self::cellText($value)) . "'";
        };
        $columns = implode(',', array_map(static fn ($key) => '`' . $key . '`', $keys));
        $tuples = [];
        foreach ($rows as $row) {
            $cells = [];
            foreach ($keys as $key) {
                $cells[] = $literal($row[$key] ?? null);
            }
            $tuples[] = '(' . implode(',', $cells) . ')';
        }
        return 'INSERT INTO `' . $table . '` (' . $columns . ') VALUES ' . implode(',', $tuples) . ';';
    }
}
