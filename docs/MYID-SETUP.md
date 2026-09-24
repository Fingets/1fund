# MyID verification preparation

The owner confirms an existing MyID contract, but no technical or sandbox access
yet (24 September 2026). Keep `MYID_ENABLED=false`. The provider class is a
placeholder; setting credentials does not implement verification.

## Request from the existing MyID contact

- The product covered by the contract: web QR flow, redirect, or Web SDK;
  current integration guide and sandbox API base URL.
- Sandbox client access through a secure channel, synthetic test identities,
  and permission to register the exact staging callback URL. Agree production
  callbacks separately; do not use arbitrary return URLs.
- Required scopes and whether a verification outcome plus transaction reference
  can be returned without photos, passport numbers, PINFL, or a full profile.
- Where capture, processing, backups and retained identity evidence reside;
  retention/deletion terms, consent wording, audit access, and controller versus
  processor responsibilities under the contract.
- Included test quota, production verification charges, support contact, and
  activation procedure. No additional purchase is authorized.

Do not paste client secrets or identity records into chat, issues, logs, or Git.

## Proposed integration, subject to the contracted product

Prefer a MyID-hosted capture flow if the contract supports it: the founder starts
from an authenticated 1Fund session, completes identity capture with MyID, and
returns to 1Fund. Keep document/face images out of Vercel, Blob, Neon, analytics
and application logs. This may remove the need for our own identity-image store;
it is not a replacement for general storage or a blanket legal approval.

The documented redirect flow uses an authorization code and `state`, followed by
a server-side token exchange. Bind single-use state to the initiating session,
expire it, reject replay/mismatched callbacks, exchange codes only on the server,
and verify the contracted level of identity assurance. The MyID profile endpoint
can return extensive personal data; do not persist raw responses or provider
tokens. Request the minimum permitted scopes and explicitly allowlist retained
fields. A transaction identifier and verification status are still personal data
when linked to a founder, so their lawful processing also needs review.

Only a trusted server operation may update verification status and append an
audit event. A browser callback or client-provided success flag must never
self-verify a founder. Test cancellation, expiry, replay, duplicate callbacks,
provider downtime and mismatched identities before activation. Campaign approval
remains a separate review after identity verification.

If the contract requires 1Fund to collect or retain raw documents/selfies, a
verified Uzbekistan-hosted private store remains necessary. The existing manual
path fails closed without that configuration; do not add a foreign fallback.

## Sources checked on 24 September 2026

- [MyID products](https://myid.uz/en/produkty/): web QR authorization and Web SDK;
  Web SDK explicitly includes face capture and return of personal data.
- [Official integration documentation](https://docs.myid.uz/), including the
  [redirect flow](https://docs.myid.uz/#/ru/redirect). Confirm the contracted web
  method before implementing this mobile redirect example for a website.
- [Current legal sources and remaining review](VERCEL-BACKEND.md#uzbekistan-law-reviewed-23-september-2026).

The contract and credentials have not been reviewed. No MyID network integration,
identity processing, terms acceptance or paid activation has been performed.
