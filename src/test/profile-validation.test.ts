import { describe, expect, it } from "vitest";
import { validateProfileNumbers } from "@/lib/profile-validation";

describe("profile numeric validation", () => {
  it("allows optional values to remain empty", () => {
    expect(validateProfileNumbers({ age: null, heightCm: null, rateFrom: null })).toBeNull();
  });

  it("accepts values at the documented boundaries", () => {
    expect(validateProfileNumbers({ age: 16, heightCm: 100, rateFrom: 0 })).toBeNull();
    expect(validateProfileNumbers({ age: 100, heightCm: 230, rateFrom: 12500 })).toBeNull();
  });

  it("rejects non-integer or out-of-range ages", () => {
    for (const age of [15, 101, 20.5, Number.NaN]) {
      expect(validateProfileNumbers({ age, heightCm: null, rateFrom: null })).toMatch(/edad/i);
    }
  });

  it("rejects heights outside the supported range and non-finite values", () => {
    for (const heightCm of [99, 231, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(validateProfileNumbers({ age: null, heightCm, rateFrom: null })).toMatch(/estatura/i);
    }
  });

  it("rejects negative or non-finite rates", () => {
    for (const rateFrom of [-1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(validateProfileNumbers({ age: null, heightCm: null, rateFrom })).toMatch(/tarifa/i);
    }
  });
});
