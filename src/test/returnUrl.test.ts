import { describe, expect, it } from "vitest";
import { isAllowedReturnUrl } from "../../supabase/functions/_shared/return-url";

describe("isAllowedReturnUrl", () => {
  it("accepts the app's own domains", () => {
    expect(isAllowedReturnUrl("https://getragify.com/checkout/return?session_id={CHECKOUT_SESSION_ID}")).toBe(true);
    expect(isAllowedReturnUrl("https://www.getragify.com/dashboard")).toBe(true);
    expect(isAllowedReturnUrl("https://llm-ragificar.lovable.app/dashboard")).toBe(true);
    expect(isAllowedReturnUrl("https://id-preview--45868064-11de-4379-aec5-5adb8dbd2175.lovable.app/x")).toBe(true);
  });

  it("rejects other sites and lookalikes", () => {
    expect(isAllowedReturnUrl("https://evil.example/checkout/return")).toBe(false);
    expect(isAllowedReturnUrl("https://getragify.com.evil.example/")).toBe(false);
    expect(isAllowedReturnUrl("https://getragify.com@evil.example/")).toBe(false);
    expect(isAllowedReturnUrl("https://id-preview--00000000-0000-0000-0000-000000000000.lovable.app/")).toBe(false);
    expect(isAllowedReturnUrl("http://getragify.com/")).toBe(false);
    expect(isAllowedReturnUrl("javascript:alert(1)")).toBe(false);
    expect(isAllowedReturnUrl(undefined)).toBe(false);
  });
});
