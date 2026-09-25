"use client";

import { useEffect, useState } from "react";
import { getMyKyc, type KycStatus } from "@/services/kyc-service";

/** Founder status only; load failures must never look like a new application. */
export function useKyc() {
  const [kyc, setKyc] = useState<KycStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let active = true;
    getMyKyc()
      .then((data) => {
        if (active) {
          setKyc(data);
          setError(false);
        }
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [version]);
  const refresh = () => {
    setLoading(true);
    setVersion((v) => v + 1);
  };
  return { kyc, loading, error, refresh };
}
