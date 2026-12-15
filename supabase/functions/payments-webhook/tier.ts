export type Tier = "free" | "starter" | "pro" | "enterprise";

// Estados de Stripe en los que la suscripción está pagada (o en periodo de
// reintento tras un pago previo). "incomplete", "incomplete_expired", "unpaid",
// "paused" y "canceled" nunca dan acceso de pago.
const PAID_STATUSES = new Set(["active", "trialing", "past_due"]);

export function tierFromPrice(priceKey?: string): Tier {
  if (!priceKey) return "free";
  if (priceKey.startsWith("starter")) return "starter";
  if (priceKey.startsWith("pro")) return "pro";
  if (priceKey.startsWith("enterprise")) return "enterprise";
  return "free";
}

/** Plan que se concede: el del precio solo si el pago está confirmado. */
export function grantedTier(priceKey: string | undefined, status: string | undefined): Tier {
  if (!status || !PAID_STATUSES.has(status)) return "free";
  return tierFromPrice(priceKey);
}
