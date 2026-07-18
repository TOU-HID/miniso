// Escapes regex special characters so user-supplied search text can be safely embedded in
// a MongoDB $regex query — without this, characters like `.` `*` `(` `)` would be
// interpreted as regex syntax instead of literal text (regex injection / unexpected matches).
export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
