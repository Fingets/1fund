"use client";
import { useEffect, useRef, useState } from "react";

type Fn<T> = () => Promise<T>;

/**
 * Minimal data-fetching hook. Runs `fn` once on mount and again only when
 * the caller explicitly supplies a new `key`. This avoids the infinite-loop
 * trap of putting an inline closure in the dependency array.
 *
 * Prefer TanStack Query for anything non-trivial; this is a placeholder
 * until that migration lands.
 */
export function useFetch<T>(fn: Fn<T>, key: ReadonlyArray<unknown> = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fnRef = useRef(fn);
  fnRef.current = fn;

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    fnRef
      .current()
      .then((d) => {
        if (mounted) setData(d);
      })
      .catch((e: unknown) => {
        if (!mounted) return;
        setError(e instanceof Error ? e.message : "Error");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, key);

  return { data, loading, error };
}
