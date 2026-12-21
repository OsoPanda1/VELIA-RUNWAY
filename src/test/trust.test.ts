import { describe, expect, it } from "vitest";
import { publicVerificationStatus } from "@/lib/trust";

describe("public verification trust state", () => {
  it("shows a verified badge only for an approved review", () => {
    expect(publicVerificationStatus("verified")).toBe("verified");
  });

  it.each(["pending", "rejected", null, undefined])("never promotes %s to verified", (status) => {
    expect(publicVerificationStatus(status)).toBe("unverified");
  });
});
