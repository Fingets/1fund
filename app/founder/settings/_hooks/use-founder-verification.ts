"use client";
import { useCallback, useEffect, useState } from "react";
import { getFounderVerification } from "@/services/founder-kyc-service";

export function useFounderVerification() {
  const [data, setData] = useState<Awaited<
    ReturnType<typeof getFounderVerification>
  > | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => {
    setLoading(true);
    setError(false);
    setVersion((v) => v + 1);
  }, []);
  useEffect(() => {
    let active = true;
    getFounderVerification()
      .then((result) => {
        if (active) setData(result);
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
  return { data, error, loading, refresh };
}
