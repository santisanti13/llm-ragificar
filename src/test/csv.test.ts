import { describe, expect, it } from "vitest";
import { csvCell } from "@/lib/csv";

describe("csvCell", () => {
  it("neutralises cells that a spreadsheet would run as a formula", () => {
    expect(csvCell("=HYPERLINK(\"http://x\")")).toBe("\"'=HYPERLINK(\"\"http://x\"\")\"");
    expect(csvCell("+1+1")).toBe("\"'+1+1\"");
    expect(csvCell("-2+3")).toBe("\"'-2+3\"");
    expect(csvCell("@SUM(A1)")).toBe("\"'@SUM(A1)\"");
    expect(csvCell("  =1+1")).toBe("\"'  =1+1\"");
  });

  it("leaves normal text alone", () => {
    expect(csvCell("¿Cuánto cuesta?")).toBe("\"¿Cuánto cuesta?\"");
    expect(csvCell(null)).toBe("\"\"");
  });
});
