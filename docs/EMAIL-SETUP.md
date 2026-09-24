# 1Fund authentication email setup

Resend's Free plan was installed through Vercel Marketplace on 24 September
2026 after the owner accepted the provider terms. The resource is
`1fund-auth-email`, connected to Production and Preview. The sending domain is
`auth.1fund.uz`, hosted by Resend in Ireland (`eu-west-1`).

The application already sends email verification and password-reset messages
through Resend in `lib/auth/options.ts`. Both Vercel environments have
`RESEND_API_KEY` stored as Secret and
`EMAIL_FROM=1Fund <no-reply@auth.1fund.uz>`. Environment changes apply to future
deployments; this setup has not switched the live site to the new backend.

## Remaining DNS verification

The authoritative nameservers for `1fund.uz` are `ns1.eskiz.uz` and
`ns2.eskiz.uz`. Add these records to the **existing `1fund.uz` DNS zone at Eskiz**.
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

After saving the records, select **Verify DNS Records** on the
[Resend domain page](https://resend.com/domains/d6acc395-f491-4877-b2e6-c787738ae080).
Wait for all three records and the domain to show Verified. Then validate real
verification and password-reset delivery using the deployed replacement app;
follow each link and check it returns to the correct environment. Do not claim
email delivery works until those checks pass.

Current state: domain **Not Started**; Eskiz sign-in is pending. The Neon account
linking email is unrelated to 1Fund's user authentication emails and is now fixed.

Provider reference: [Resend verified domains](https://resend.com/docs/dashboard/domains/introduction).
