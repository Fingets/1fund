/**
 * Admin testimonials — fetch-all + curation mutations.
 *
 * Testimonials are a small curated set, so the hook loads every row in one
 * query (no pagination — the table paginates client-side) ordered by
 * sort_order then name. Reads go through the typed browser client directly
 * (testimonials_admin_all lets admins see unpublished rows too); writes go
 * through services/admin-campaigns-service and are followed by a background
 * refetch, so `loading` only gates the initial load.
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import {
  createTestimonial,
  deleteTestimonial,
  updateTestimonial,
  type TestimonialInput,
} from "@/services/admin-campaigns-service";
import type { TestimonialRow } from "../_types/admin-testimonials.types";

export function useAdminTestimonialsData() {
  const t = useTranslations("adminTestimonials");
  // Latest `t` for effects/callbacks without making it a reactive dependency —
  // next-intl's t is not guaranteed stable across renders (see hooks/use-kyc.ts).
  const tRef = useRef(t);
  tRef.current = t;
  const [rows, setRows] = useState<TestimonialRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchIndex, setFetchIndex] = useState(0);

  const refresh = useCallback(() => setFetchIndex((i) => i + 1), []);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from("testimonials")
          .select("*")
          .order("sort_order")
          .order("name");
        if (error) throw error;
        if (!active) return;
        setRows(data ?? []);
      } catch {
        if (!active) return;
        setRows([]);
        toast.error(tRef.current("toasts.loadFailed"));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [fetchIndex]);

  /** Create (no id) or update (with id). Resolves true on success. */
  const save = useCallback(
    async (input: TestimonialInput, id?: string) => {
      try {
        if (id) {
          await updateTestimonial(id, input);
          toast.success(tRef.current("toasts.updated"));
        } else {
          await createTestimonial(input);
          toast.success(tRef.current("toasts.created"));
        }
        refresh();
        return true;
      } catch {
        toast.error(tRef.current("toasts.saveFailed"));
        return false;
      }
    },
    [refresh],
  );

  /** Set the row's published flag to `published` (the next value). */
  const togglePublished = useCallback(
    async (id: string, published: boolean) => {
      try {
        await updateTestimonial(id, { published });
        toast.success(
          tRef.current(published ? "toasts.published" : "toasts.unpublished"),
        );
        refresh();
      } catch {
        toast.error(tRef.current("toasts.saveFailed"));
      }
    },
    [refresh],
  );

  /** Permanently delete a testimonial. Resolves true on success. */
  const remove = useCallback(
    async (id: string) => {
      try {
        await deleteTestimonial(id);
        toast.success(tRef.current("toasts.deleted"));
        refresh();
        return true;
      } catch {
        toast.error(tRef.current("toasts.saveFailed"));
        return false;
      }
    },
    [refresh],
  );

  return { rows, loading, refresh, togglePublished, remove, save };
}
