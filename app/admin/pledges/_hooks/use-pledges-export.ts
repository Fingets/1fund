/**
 * Hook for CSV export of the pledges explorer.
 * Exports the CURRENT filter set (not just the visible page) by looping
 * `.range()` chunks of 1000 under the same query the list hook uses, with a
 * hard cap of 10 chunks (10k rows) as an accidental-full-dump guard.
 */

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { exportToCSV } from "@/utils/csv";
import { formatCurrency, formatDate } from "@/utils/format";
import { createClient } from "@/utils/supabase/client";
import {
  FULFILLMENT_LABEL_KEYS,
  STATUS_LABEL_KEYS,
  type AdminPledgesFilters,
} from "../_types/admin-pledges.types";

const EXPORT_CHUNK_SIZE = 1000;
const EXPORT_MAX_CHUNKS = 10;

interface PledgeExportRow {
  txnRef: string;
  backer: string;
  campaign: string;
  tier: string;
  amountUZS: string;
  status: string;
  fulfillment: string;
  pledgedAt: string;
}

/**
 * Hook to export the filtered pledge set to CSV (translated headers/labels,
 * canonical UZS amounts).
 */
export function usePledgesExport(filters: AdminPledgesFilters) {
  const t = useTranslations("adminPledges");
  const [exporting, setExporting] = useState(false);

  const exportPledges = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const supabase = createClient();
      const exportRows: PledgeExportRow[] = [];
      for (let chunk = 0; chunk < EXPORT_MAX_CHUNKS; chunk++) {
        let query = supabase
          .from("pledges")
          .select(
            "id, txn_ref, amount, status, reward_fulfillment_status, pledged_at, backer:profiles!pledges_backer_id_fkey(name), campaign:campaigns!pledges_campaign_id_fkey(name, slug), tier:reward_tiers(name)",
          );
        // Same filter semantics as use-admin-pledges-data (txn_ref only).
        const q = filters.search.trim().replace(/[%,()]/g, "");
        if (q) {
          query = query.ilike("txn_ref", `%${q}%`);
        }
        if (filters.statusFilter !== "all") {
          query = query.eq("status", filters.statusFilter);
        }
        if (filters.fulfillmentFilter !== "all") {
          query = query.eq(
            "reward_fulfillment_status",
            filters.fulfillmentFilter,
          );
        }
        const from = chunk * EXPORT_CHUNK_SIZE;
        const { data, error } = await query
          .order("pledged_at", { ascending: false })
          .range(from, from + EXPORT_CHUNK_SIZE - 1);
        if (error) throw error;

        const batch = data ?? [];
        for (const p of batch) {
          exportRows.push({
            txnRef: p.txn_ref,
            backer: p.backer?.name ?? "—",
            campaign: p.campaign?.name ?? "—",
            tier: p.tier?.name ?? "—",
            amountUZS: formatCurrency(p.amount),
            status: STATUS_LABEL_KEYS[p.status]
              ? t(`statusLabels.${STATUS_LABEL_KEYS[p.status]}`)
              : p.status,
            fulfillment: FULFILLMENT_LABEL_KEYS[p.reward_fulfillment_status]
              ? t(
                  `fulfillmentLabels.${FULFILLMENT_LABEL_KEYS[p.reward_fulfillment_status]}`,
                )
              : p.reward_fulfillment_status,
            pledgedAt: formatDate(p.pledged_at),
          });
        }
        if (batch.length < EXPORT_CHUNK_SIZE) break;
      }

      const headers = [
        t("table.headers.txnRef"),
        t("table.headers.backer"),
        t("table.headers.campaign"),
        t("table.headers.tier"),
        t("table.headers.amount"),
        t("table.headers.status"),
        t("table.headers.fulfillment"),
        t("table.headers.pledged"),
      ];

      const getRowData = (row: PledgeExportRow): string[] => [
        row.txnRef,
        row.backer,
        row.campaign,
        row.tier,
        row.amountUZS,
        row.status,
        row.fulfillment,
        row.pledgedAt,
      ];

      exportToCSV(exportRows, headers, getRowData, "pledges");
      toast.success(t("toasts.exported"));
    } catch {
      toast.error(t("toasts.exportFailed"));
    } finally {
      setExporting(false);
    }
  };

  return { exportPledges, exporting };
}
