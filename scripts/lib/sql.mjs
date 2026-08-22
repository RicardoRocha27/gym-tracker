/** Quotes a value as a Postgres literal. Only used by the seed emitter, on data we ship. */
export function text(value) {
  if (value === null || value === undefined) return 'null'
  return `'${String(value).replaceAll("'", "''")}'`
}

export function textArray(values) {
  if (!values?.length) return `'{}'::text[]`
  return `array[${values.map(text).join(', ')}]::text[]`
}

export function bool(value) {
  return value ? 'true' : 'false'
}
