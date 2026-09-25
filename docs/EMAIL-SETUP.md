# 1Fund authentication email setup

Resend's Free plan was installed through Vercel Marketplace on 24 September
2026 after the owner accepted the provider terms. The resource is
`1fund-auth-email`, connected to Production and Preview. The sending domain is
`auth.1fund.uz`, hosted by Resend in Ireland (`eu-west-1`).

The application sends email verification and password-reset messages through
Resend (`lib/auth/email.ts`, wired in `lib/auth/options.ts`). Both Vercel
environments have `RESEND_API_KEY` stored as Secret and
`EMAIL_FROM=1Fund <no-reply@auth.1fund.uz>`. Environment changes apply to future
deployments.

## Message behaviour (25 September 2026)

- Auth mail is an HTML message with a plain-text alternative, in Uzbek,
  Russian and English (the recipient's UI language is only known to their
  browser). Links expire after one hour, as the copy states.
- Signing in with the correct password on an unconfirmed account mails a
  fresh confirmation link and tells the user so. Before this, a missed or
  expired signup email left the account permanently unconfirmable.
- A rejected confirmation link (for example `TOKEN_EXPIRED`) now shows the
  "invalid or expired" message on `/login`. It previously showed "Email
  confirmed", because Better Auth keeps the `?confirmed=1` callback and appends
  `&error=`.
- Operational mail (campaign moderation decisions; reservation confirmations
  while payments are off) uses `RESEND_FROM` when set, otherwise `EMAIL_FROM`.
  Production sets only `EMAIL_FROM`, so these messages were logged no-ops until
  this change. Production logs on 25 September showed
  `[email-service] no-op (RESEND_FROM is not configured)` for an approval.
- Provider failures are logged as `[auth-email] Resend responded <status>`,
  without the token link or the recipient address.

## DNS records

The authoritative nameservers for `1fund.uz` are `ns1.eskiz.uz` and
`ns2.eskiz.uz`. These records were added to the **existing `1fund.uz` DNS zone at
Eskiz** on 24 September 2026 and checked against both authoritative nameservers.
Names below are relative to that zone. If the DNS form expects full names,
append `.1fund.uz` once. Use the provider's default TTL (or 3600 seconds).

| Type | Name                     | Value                                   | Priority |
| ---- | ------------------------ | --------------------------------------- | -------- |
| TXT  | `resend._domainkey.auth` | The complete public DKIM value below    | —        |
| MX   | `send.auth`              | `feedback-smtp.eu-west-1.amazonses.com` | 10       |
| TXT  | `send.auth`              | `v=spf1 include:amazonses.com ~all`     | —        |

Public DKIM TXT value (one record; no inserted line breaks):

```text
p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDQMqtPrPTpk/sg8TfI45JHPbNBnduTO7xnMmEsHiegmMyrye1rKqdkCmuweTxEu5Fr9fUBI85tQ0DSd3tCsU99X048q0s/NwuRYFl+1sHcgNXMN9AH+6nYfVtsB+n6WaAo+cBkSUzbD0flI6CDDJN86GgGsca+9OM73q4zElHDjwIDAQAB
```

These records authorize email sending for the dedicated subdomain. Preserve
existing website and mailbox records. Receiving mail is disabled in Resend.

The [Resend domain page](https://resend.com/domains/d6acc395-f491-4877-b2e6-c787738ae080)
reported **Verified** at 08:08 UTC on 24 September 2026. Next, validate real
verification and password-reset delivery using the deployed replacement app;
follow each link and check it returns to the correct environment. Do not claim
email delivery works until those checks pass.

Current state: all three records match on both Eskiz nameservers and resolve
through Cloudflare and Google public DNS. Resend reports **Verified** and ready
to send. The owner approved one test message, sent at 08:15 UTC on 24 September
2026; Resend's email API confirmed `last_event=delivered` to the owner's Gmail
address. This proves transport delivery, not inbox placement or the deployed
verification/reset flows, which remain untested. The Neon account-linking email
is unrelated to 1Fund's user authentication emails and is now fixed.

Provider reference: [Resend verified domains](https://resend.com/docs/dashboard/domains/introduction).
