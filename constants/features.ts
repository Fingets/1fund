/** Real Xazna checkout is available by default. Explicit false is an emergency switch. */
export const PAYMENTS_ENABLED =
  process.env.NEXT_PUBLIC_PAYMENTS_ENABLED !== "false";

/** Owner-requested pause pending Uzbekistan storage and verification policy.
 * Keep aligned with database/0046; credentials must never enable this feature. */
export const IDENTITY_VERIFICATION_ENABLED = false;
