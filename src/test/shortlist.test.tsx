import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useShortlist } from "@/lib/shortlist";

describe("browser-local shortlist", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it("preserves current-session selections when localStorage writes fail", () => {
    window.localStorage.clear();
    vi.spyOn(window.localStorage, "setItem").mockImplementation(() => {
      throw new DOMException("Storage is unavailable", "QuotaExceededError");
    });

    const { result } = renderHook(() => useShortlist());
    const model = {
      id: "model-1",
      stage_name: "Test Model",
      city: "Pachuca",
      level: "medio" as const,
      rate_from: 1000,
      specialties: ["Pasarela"],
    };

    act(() => result.current.toggle(model));

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0]?.id).toBe("model-1");
  });
});
