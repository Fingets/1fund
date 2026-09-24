import { randomBytes, randomUUID } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { generateKeyPair, exportJWK } from "jose";
const { privateKey } = await generateKeyPair("ES256", { extractable: true });
const jwk = { ...(await exportJWK(privateKey)), kid: randomUUID() };
// Never print secrets or silently overwrite a previous signing key.
await writeFile(
  new URL("../.env.auth-secrets", import.meta.url),
  `BETTER_AUTH_SECRET=${randomBytes(48).toString("base64url")}\nDATA_API_PRIVATE_JWK='${JSON.stringify(jwk)}'\n`,
  { flag: "wx", mode: 0o600 },
);
console.log(
  "Created .env.auth-secrets (gitignored). Import it into the target environment; never commit it.",
);
