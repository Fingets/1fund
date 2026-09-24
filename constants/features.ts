/** Real Xazna checkout is available by default. Explicit false is an emergency switch. */
export const PAYMENTS_ENABLED =
  process.env.NEXT_PUBLIC_PAYMENTS_ENABLED !== "false";
