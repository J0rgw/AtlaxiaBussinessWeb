import { describe, expect, it } from "vitest";
import { scriptLiteral } from "./scriptLiteral";

describe("scriptLiteral", () => {
  it("escapes < so a value cannot close the inline script", () => {
    const literal = scriptLiteral("/base</script><script>alert(1)</script>");
    expect(literal).not.toContain("<");
    expect(literal).not.toContain("</script>");
  });

  it("evaluates back to the original value", () => {
    const value = "/a<b>/en/";
    expect(new Function(`return ${scriptLiteral(value)};`)()).toBe(value);
  });

  it("leaves ordinary paths unchanged", () => {
    expect(scriptLiteral("/en/")).toBe('"/en/"');
  });
});
