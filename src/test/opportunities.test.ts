import { describe, expect, it } from "vitest";
import { canApply, CATEGORIES, isOpen, mexicoDate } from "@/lib/opportunities";
import type { ModelLevel } from "@/lib/models";

describe("opportunity policy helpers", () => {
  const today = "2026-12-09";
  const opportunity = {
    closed: false,
    deadline: "2026-12-12",
    target_levels: ["medio", "avanzado"] as ModelLevel[],
  };

  it("exposes the three supported opportunity categories", () => {
    expect(CATEGORIES.map((category) => category.id)).toEqual(["casting", "diseno", "desfile"]);
  });

  it("keeps an opportunity open until its Mexico City deadline", () => {
    expect(isOpen(opportunity, today)).toBe(true);
    expect(isOpen({ ...opportunity, deadline: today }, today)).toBe(true);
    expect(isOpen({ ...opportunity, deadline: "2026-12-08" }, today)).toBe(false);
    expect(isOpen({ ...opportunity, closed: true }, today)).toBe(false);
  });

  it("allows only model accounts with an eligible level to apply", () => {
    expect(canApply("model", "medio", opportunity, today)).toBe(true);
    expect(canApply("model", "principiante", opportunity, today)).toBe(false);
    expect(canApply("agency", "medio", opportunity, today)).toBe(false);
    expect(canApply("model", undefined, opportunity, today)).toBe(false);
  });

  it("uses the configured Mexico City date instead of the browser timezone", () => {
    expect(mexicoDate(new Date("2026-12-09T06:00:00.000Z"))).toBe("2026-12-09");
  });
});
