/**
 * Build-time feature flags.
 *
 * PAYMENTS_ENABLED — master switch for every money-movement surface:
 * payment-method settings tabs (founder + supporter), the founder payout
 * tracker, the supporter refund pipeline and mock transaction-receipt detail
 * page, and the admin pledges/payouts/refunds pages (which host the
 * settlement, payout-advance, and refund actions).
 *
 * The production launch is a NO-PAYMENT launch: supporters reserve interest
 * (campaign_reservations) and no money is ever collected, held, or refunded.
 * These surfaces stay in the codebase but are hidden until real payment
 * rails land (E3).
 *
 * Build-time constant: `NEXT_PUBLIC_PAYMENTS_ENABLED` is inlined by the
 * bundler at build time, so with the flag unset (the default) gated UI is
 * dead code. Set NEXT_PUBLIC_PAYMENTS_ENABLED=true and rebuild to re-enable.
 */
export const PAYMENTS_ENABLED =
  process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === "true";
