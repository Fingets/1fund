/**
 * Shared KYC state for the founder + supporter profile verification surfaces.
 *
 * Loads the signed-in user's real KYC status from Supabase and exposes a
 * submit() that calls the submit_kyc RPC (optimistically replaced by the
 * returned row) with role-neutral toasts. One hook serves both roles so the
 * "am I verified" story is identical on both profiles.
 */

"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  getMyKyc,
  submitMyKyc,
  NOT_STARTED,
  type KycStatus,
} from "@/services/kyc-service";

export function useKyc() {
  const t = useTranslations("shared.kyc");
  // Latest `t` for use inside the mount-only load effect without making it a
  // reactive dependency (next-intl's t is not guaranteed stable across renders).
  const tRef = useRef(t);
  tRef.current = t;
  const [kyc, setKyc] = useState<KycStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await getMyKyc();
        if (active) setKyc(data);
      } catch {
        // Don't strand the UI on the loader: fall back to not-started (which
        // exposes the submit path) and surface the failure.
        if (active) {
          setKyc({ ...NOT_STARTED });
          toast.error(tRef.current("toasts.loadFailed"));
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const submit = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      setKyc(await submitMyKyc());
      toast.success(t("toasts.submitted"));
    } catch {
      toast.error(t("toasts.submitFailed"));
    } finally {
      setSubmitting(false);
    }
  };

  return { kyc, loading, submitting, submit };
}
