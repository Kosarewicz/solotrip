/**
 * Converts Date objects to ISO strings so Zod schemas generated from OpenAPI
 * (which expect `string` for date fields) can parse DB results correctly.
 */
export function serialize<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}
