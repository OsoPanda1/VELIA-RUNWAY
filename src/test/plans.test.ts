import { expect, test } from "vitest";
import { FREE_AGENCY_SLOTS, FREE_MODEL_SLOTS, PLANS } from "@/lib/models";
test("precios modelo", () => { expect(PLANS.model).toEqual({ normal: 50, premium: 149 }); });
test("precios agencia", () => { expect(PLANS.agency).toEqual({ normal: 200, premium: 499 }); });
test("promo primer mes", () => { expect([FREE_MODEL_SLOTS, FREE_AGENCY_SLOTS]).toEqual([200, 50]); });
