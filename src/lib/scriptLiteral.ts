/**
 * Serialises a value as a JavaScript literal that is safe inside an inline
 * <script>. JSON.stringify alone leaves "<" as is, so a value containing
 * "</script>" would close the element early.
 */
export function scriptLiteral(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
