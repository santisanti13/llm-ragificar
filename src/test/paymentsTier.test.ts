import { describe, expect, it } from "vitest";
import { grantedTier } from "../../supabase/functions/payments-webhook/tier";

describe("plan concedido según el estado del pago", () => {
  it("concede el plan cuando la suscripción está pagada", () => {
    expect(grantedTier("pro_monthly", "active")).toBe("pro");
    expect(grantedTier("starter_yearly", "trialing")).toBe("starter");
  });

  it("no concede plan de pago si el primer cobro no se ha completado", () => {
    expect(grantedTier("pro_monthly", "incomplete")).toBe("free");
    expect(grantedTier("pro_monthly", "incomplete_expired")).toBe("free");
    expect(grantedTier("enterprise_monthly", "unpaid")).toBe("free");
    expect(grantedTier("pro_monthly", "canceled")).toBe("free");
    expect(grantedTier("pro_monthly", undefined)).toBe("free");
  });
});
