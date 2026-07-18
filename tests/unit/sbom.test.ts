import { describe, expect, it } from "vitest";
import { diffSboms, parseCycloneDxJson } from "../../src/core/sbom.js";

describe("SBOM parsing and diffing", () => {
  it("marks added, removed, and license-changed CycloneDX components", () => {
    const before = parseCycloneDxJson({
      components: [
        { name: "alpha", version: "1.0.0", licenses: [{ license: { id: "MIT" } }] },
        { name: "beta", version: "1.0.0", licenses: [{ license: { id: "Apache-2.0" } }] }
      ]
    });
    const after = parseCycloneDxJson({
      components: [
        { name: "alpha", version: "1.1.0", licenses: [{ license: { id: "BSD-3-Clause" } }] },
        { name: "gamma", version: "1.0.0", licenses: [{ expression: "MIT OR Apache-2.0" }] }
      ]
    });

    const diff = diffSboms(before, after);

    expect(diff.added.map((component) => component.name)).toEqual(["gamma"]);
    expect(diff.removed.map((component) => component.name)).toEqual(["beta"]);
    expect(diff.licenseChanged).toEqual([{ name: "alpha", before: ["MIT"], after: ["BSD-3-Clause"] }]);
  });
});
