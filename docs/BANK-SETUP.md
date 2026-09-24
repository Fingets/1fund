# Xazna bank setup for 1Fund

Prepared from the supplied eight-page e-commerce integration instruction.

1Fund uses one payment route: the supporter pays into **1Fund’s merchant bank
account through Xazna**. Refunds are arranged **manually with the bank**.
A supporter receives the project’s private Telegram invite only after a
bank-authenticated payment confirmation. Reservations grant no access.

## What to request from the bank

| Ask the bank for                                                             | Why we need it                                                                                                                                                                                                           |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Production merchant ID and the merchant/settlement account it belongs to     | Set `XAZNA_MERCHANT_ID`; verify funds arrive in 1Fund’s account.                                                                                                                                                         |
| HTTP Basic callback username and password; confirm who creates them          | Set `XAZNA_API_USERNAME` and `XAZNA_API_PASSWORD` securely in Vercel. Send secrets through the bank’s secure channel, not Telegram.                                                                                      |
| Sandbox merchant ID, checkout URL, test cards/accounts and test instructions | Exercise success, decline, cancellation, expiry and duplicate callbacks before a real bank charge.                                                                                                                       |
| Registration/allowlisting of our callback and browser-return URLs            | Bank calls `POST /api/payments/xazna`; the browser returns to `/supporter/payments/return?invoice=<reference>`.                                                                                                          |
| Written amount-unit confirmation                                             | For **1,000 UZS**, our defaults send checkout `amount=1000` and callback `amount=100000` (tiyin). Confirm `get.info` and `pay` both use tiyin.                                                                           |
| Exact callback examples and retry rules                                      | Confirm `pay` includes invoice, amount and xaznaTransactionId; repeated identical callbacks receive the original success. Ask about timeouts, retries, late confirmations, and a charge made just as an invoice expires. |
| Invoice and error rules                                                      | Our invoice is `INV` plus 32 random hex characters, normally valid for 60 minutes and never beyond the campaign deadline. Confirm allowed format, expiry and responses for mismatches/conflicts.                         |
| Settlement and reconciliation details                                        | Settlement frequency, fees, commission deductions, statement/report format and a way to reconcile invoice IDs with bank transaction IDs.                                                                                 |
| Manual refund procedure                                                      | Required merchant request form, transaction identifiers, documents, processing times and proof of completion. There is no automatic refund integration.                                                                  |
| Confirmation of the crowdfunding merchant arrangement and technical contact  | The bank must know that 1Fund collects supporter payments for founder campaigns and handles refund discussions in private project groups.                                                                                |
| Callback security requirements                                               | TLS, source IPs or request signatures, credential rotation and incident contact.                                                                                                                                         |

## URLs to give the bank

Planned production callback: `https://www.1fund.uz/api/payments/xazna`.
Planned production return: `https://www.1fund.uz/supporter/payments/return`.
These are the verified production-domain URLs, but the live-domain backend
cutover is still separate from this preview release. Do not tell the bank that
production acceptance testing has passed.

Current Neon test-release origin:
`https://1fund-git-codex-vercel-back-8b0f28-husniddins-projects-65fe3af3.vercel.app`.
For sandbox callbacks, append `/api/payments/xazna` to that origin and ask whether
Xazna accepts a Vercel preview domain. Its callback must be reachable without
Vercel deployment-login protection; HTTP Basic authentication remains required.

The documented production checkout is
`https://pay.xazna.uz/billing/universal`.
1Fund builds the complete URL only after persisting the invoice in Neon.
`returnURL` comes from the deployment’s canonical origin and is not user-controlled.

## Current application behavior

Checkout is enabled in the Neon preview. Missing bank credentials or a database
failure produces a visible error; the application never fabricates a paid state.
A bank-confirmed payment creates the financial records and an in-app notification,
and exposes the Telegram invite on the payment result and project pages.
Emails are not required for this access flow and no invitations were sent.

A refund request remains pending until an administrator records that the bank
has completed it. Creating the request does not initiate a bank transfer.

The remaining bank-owned setup is the merchant account/credentials, endpoint
registration, protocol confirmation and end-to-end bank acceptance testing.
