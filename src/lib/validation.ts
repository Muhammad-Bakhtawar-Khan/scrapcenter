export function isContactNumber(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\+?[\d\s()-]{8,22}$/.test(value)) return false
  const digits = value.replace(/\D/g, '').length
  return digits >= 8 && digits <= 15
}
