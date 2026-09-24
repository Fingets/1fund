import { authClient } from "@/lib/auth/client";

// Matches the unconditional database boundary in database/0038.
export type AssuranceLevel = "aal1" | "aal2";
export type TotpEnrollment = {
  factorId: string;
  qrCode: string;
  secret: string;
  backupCodes: string[];
};
export async function getAssuranceLevel(): Promise<{
  currentLevel: AssuranceLevel | null;
  nextLevel: AssuranceLevel | null;
}> {
  const { data, error } = await authClient.getSession();
  if (error) throw new Error(error.message);
  return {
    currentLevel: data ? (data.session.mfaVerified ? "aal2" : "aal1") : null,
    nextLevel: data ? (data.user.twoFactorEnabled ? "aal2" : "aal1") : null,
  };
}
export async function listTotpFactors() {
  const { data, error } = await authClient.getSession();
  if (error) throw new Error(error.message);
  return data?.user.twoFactorEnabled
    ? [{ id: data.user.id, friendlyName: "1Fund" }]
    : [];
}
export async function enrollTotp(password: string): Promise<TotpEnrollment> {
  const { default: QRCode } = await import("qrcode");
  const { data, error } = await authClient.twoFactor.enable({ password });
  if (error || !data || data.method !== "totp")
    throw new Error(error?.message || "Unable to enroll authenticator");
  return {
    factorId: "totp",
    qrCode: await QRCode.toDataURL(data.totpURI),
    secret: new URL(data.totpURI).searchParams.get("secret") || "",
    backupCodes: data.backupCodes,
  };
}
export async function challengeAndVerify(_factorId: string, code: string) {
  const { error } = await authClient.twoFactor.verifyTotp({
    code,
    trustDevice: false,
  });
  if (error) throw new Error(error.message);
}
