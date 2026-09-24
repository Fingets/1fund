import "server-only";
import { identityPool } from "@/lib/auth/options";
import type { Database } from "@/types/database.types";

// This server-only adapter exposes the dormant callback's single operation.
export function createAdminClient() {
  return {
    async getInvoice(
      column: "invoice" | "xazna_transaction_id",
      value: string,
    ) {
      const { rows } = await identityPool().query(
        `select invoice, amount_minor, currency, status, description, expires_at, xazna_transaction_id from public.xazna_invoices where ${column} = $1`,
        [value],
      );
      return { data: rows[0] ?? null };
    },
    async rpc(
      name: "xazna_apply_payment",
      args: Database["public"]["Functions"]["xazna_apply_payment"]["Args"],
    ) {
      const entries = Object.entries(args);
      const allowed = new Set([
        "p_invoice",
        "p_xazna_transaction_id",
        "p_amount_minor",
        "p_paid_at",
      ]);
      if (
        name !== "xazna_apply_payment" ||
        entries.some(([key]) => !allowed.has(key))
      )
        throw new Error("Unsupported operation");
      try {
        const { rows } = await identityPool().query(
          `select * from public.xazna_apply_payment(${entries.map(([key], i) => `${key} => $${i + 1}`).join(", ")})`,
          entries.map(([, value]) => value),
        );
        return { data: rows, error: null };
      } catch (error) {
        return { data: null, error };
      }
    },
  };
}
