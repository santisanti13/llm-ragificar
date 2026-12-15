# Project architecture

- Landing motion uses GSAP/ScrollTrigger for scroll-driven scenes and Anime.js for local microinteractions; keep animation cleanup and reduced-motion support in the shared landing motion hook.
- Plan entitlements are read only through the database function `get_effective_tier` (used by the limit and usage functions); never read `user_subscriptions.tier` directly to grant capacity, because a stored tier does not prove a confirmed live payment.
- The payments webhook decides the stored tier with `grantedTier` in `supabase/functions/payments-webhook/tier.ts`, covered by `src/test/paymentsTier.test.ts`; keep that file free of Deno-only imports so Vitest can load it.
- Checkout resolves the Stripe customer only by `metadata.userId` (`supabase/functions/create-checkout/customer.ts`, tested in `src/test/checkoutCustomer.test.ts`); never look up or adopt a customer by email, because the account email is not proof of owning that billing account.
- Edge functions triggered only by a schedule (e.g. `generate-blog-post`) start with `authenticateCronRequest` from `_shared/cron-auth.ts` and are scheduled with the managed HTTP schedule tools, never hand-written `net.http_post` cron SQL, so only the platform scheduler can call them.
- The per-plan project limit is enforced by the `enforce_project_limit` BEFORE INSERT trigger on `projects` (errors carry hint `project_limit_reached`); keep it a volatile trigger, not an RLS check, because a policy check does not see rows added earlier in the same statement.
