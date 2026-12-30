import { describe, expect, it } from "vitest";
import { calculateShipping } from "../../lib/shipping";

describe("calculateShipping", () => {
  it("tar 49 kr i frakt för en tom varukorg", () => {
    expect(calculateShipping(0)).toBe(4900);
  });

  it("tar 49 kr i frakt för ett belopp under 350 kr", () => {
    expect(calculateShipping(10000)).toBe(4900);
  });

  it("tar 49 kr i frakt precis under gränsen", () => {
    expect(calculateShipping(34999)).toBe(4900);
  });

  it("ger fri frakt vid exakt 350 kr", () => {
    expect(calculateShipping(35000)).toBe(0);
  });

  it("ger fri frakt över 350 kr", () => {
    expect(calculateShipping(40000)).toBe(0);
  });
});
