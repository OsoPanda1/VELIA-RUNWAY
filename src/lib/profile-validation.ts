export type ProfileNumericFields = {
  age: number | null;
  heightCm: number | null;
  rateFrom: number | null;
};

/**
 * Client-side feedback only. Database constraints and RLS remain authoritative.
 * null means the field was intentionally left blank.
 */
export function validateProfileNumbers(fields: ProfileNumericFields): string | null {
  const { age, heightCm, rateFrom } = fields;

  if (age !== null && (!Number.isInteger(age) || age < 16 || age > 100)) {
    return "La edad debe ser un número entero entre 16 y 100.";
  }
  if (heightCm !== null && (!Number.isFinite(heightCm) || heightCm < 100 || heightCm > 230)) {
    return "La estatura debe estar entre 100 y 230 cm.";
  }
  if (rateFrom !== null && (!Number.isFinite(rateFrom) || rateFrom < 0)) {
    return "La tarifa debe ser un importe válido igual o mayor que cero.";
  }

  return null;
}
