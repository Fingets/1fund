import { createClient } from "@/utils/backend/client";

/** Caller-scoped records from the bank-confirmed ledger, never from redirects. */
export async function getMyPayments() {
  const backend = createClient();
  const {
    data: { user },
  } = await backend.auth.getUser();
  if (!user) return [];
  const { data, error } = await backend
    .from("xazna_invoices")
    .select(
      "invoice, description, amount_minor, paid_at, xazna_transaction_id, campaigns(slug, status, category), pledges(id, txn_ref, status, reward_fulfillment_status, reward_tiers(name, estimated_delivery), refunds(status, completed_at, expected_at))",
    )
    .eq("supporter_id", user.id)
    .eq("status", "paid")
    .order("paid_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}
