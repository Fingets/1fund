import { notFound } from "next/navigation";
import { IDENTITY_VERIFICATION_ENABLED } from "@/constants/features";
import KycWorkspace from "./_components/kyc-workspace";

export default function AdminKycPage() {
  if (!IDENTITY_VERIFICATION_ENABLED) notFound();
  return <KycWorkspace />;
}
