/**
 * Admin view of one applicant's uploaded KYC documents.
 *
 * Reads kyc_documents for the selected profile with the browser client — the
 * kyc_documents_admin_read RLS policy opens the table to signed-in admins.
 * Results are keyed by profile id so switching applicants never shows a stale
 * list (derived staleness check instead of a synchronous reset-setState in
 * the effect, which trips react-hooks/set-state-in-effect).
 */

"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  listKycDocumentsForProfile,
  type KycDocument,
} from "@/services/kyc-document-service";

export function useKycDocuments(profileId: string | null) {
  const t = useTranslations("adminKyc");
  // Latest `t` for the fetch effect without making it a reactive dependency.
  const tRef = useRef(t);
  useEffect(() => {
    tRef.current = t;
  });

  const [loaded, setLoaded] = useState<{
    profileId: string;
    documents: KycDocument[];
  } | null>(null);

  useEffect(() => {
    if (!profileId) return;
    let active = true;
    (async () => {
      try {
        const documents = await listKycDocumentsForProfile(profileId);
        if (active) setLoaded({ profileId, documents });
      } catch {
        if (active) {
          setLoaded({ profileId, documents: [] });
          toast.error(tRef.current("toasts.documentsLoadFailed"));
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [profileId]);

  const documents =
    profileId && loaded?.profileId === profileId ? loaded.documents : null;

  return {
    documents,
    loading: profileId !== null && documents === null,
  };
}
