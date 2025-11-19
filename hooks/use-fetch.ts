"use client";
import { useEffect, useState } from "react";

type Fn<T> = () => Promise<T>;

export function useFetch<T>(fn: Fn<T>) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fn()
      .then((d) => {
        if (mounted) setData(d);
      })
      .catch((e) => setError(e.message ?? "Error"))
      .finally(() => setLoading(false));
    return () => {
      mounted = false;
    };
  }, [fn]);

  return { data, loading, error };
}
