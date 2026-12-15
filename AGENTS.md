# Project architecture

- Landing motion uses GSAP/ScrollTrigger for scroll-driven scenes and Anime.js for local microinteractions; keep animation cleanup and reduced-motion support in the shared landing motion hook.
- Plan entitlements are read only through the database function `get_effective_tier` (used by the limit and usage functions); never read `user_subscriptions.tier` directly to grant capacity, because a stored tier does not prove a confirmed live payment.
- The payments webhook decides the stored tier with `grantedTier` in `supabase/functions/payments-webhook/tier.ts`, covered by `src/test/paymentsTier.test.ts`; keep that file free of Deno-only imports so Vitest can load it.
