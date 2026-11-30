export function convertHindiDigits(str) {
  if (!str) return '';
  const hindiDigits = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  return String(str).replace(/[०-९]/g, (d) => hindiDigits.indexOf(d));
}

export function isValidName(name) {
  if (!name) return false;
  const trimmed = name.trim();
  if (trimmed.length < 2) return false;
  // Supports English letters, Hindi/Devanagari letters + matras (\p{M}), spaces, dots, hyphens
  return /^[\p{L}\p{M}][\p{L}\p{M}\s.'-]{1,79}$/u.test(trimmed);
}
