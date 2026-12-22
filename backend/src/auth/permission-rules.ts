export function hasRequiredPermission(assignedKeys: string[], requiredKeys: string[]): boolean {
  if (requiredKeys.length === 0) return true;
  return requiredKeys.some((key) => assignedKeys.includes(key));
}
