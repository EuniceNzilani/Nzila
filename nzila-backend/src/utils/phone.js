// Basic normalization for Kenyan numbers; other international numbers retain country code.
export function normalizePhone(input) {
  if (typeof input !== 'string') return null;
  const cleaned = input.trim().replace(/[\s().-]/g, '');
  if (!/^\+?\d{7,15}$/.test(cleaned)) return null;
  if (/^0\d{9}$/.test(cleaned)) return '+254' + cleaned.slice(1);
  if (/^254\d{9}$/.test(cleaned)) return '+' + cleaned;
  if (/^\+\d{7,15}$/.test(cleaned)) return cleaned;
  return cleaned; // No country inferred for other local formats.
}
