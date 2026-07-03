/**
 * Admin testimonials curation — page-private types.
 *
 * Rows come straight off the `testimonials` table (admins read all rows —
 * including unpublished — via the testimonials_admin_all RLS policy), so the
 * row type aliases the generated Database type instead of re-declaring it.
 * `role` is DB enum data ("Supporter" | "Creator") — it stays raw in state and
 * is translated for display only via a key-map with raw fallback.
 */

import type { Database } from "@/types/database.types";

/** Raw `testimonial_role` enum value ("Supporter" | "Creator"). */
export type TestimonialRole = Database["public"]["Enums"]["testimonial_role"];

/** One `testimonials` row as returned by `.select("*")`. */
export type TestimonialRow =
  Database["public"]["Tables"]["testimonials"]["Row"];

/**
 * String-typed state for the create/edit form — number fields are kept as raw
 * input strings and parsed safely on save (empty → null).
 */
export interface TestimonialFormValues {
  name: string;
  role: TestimonialRole;
  location: string;
  projectSupported: string;
  feedback: string;
  pledgeAmount: string;
  rewardTier: string;
  fundsRaised: string;
  sortOrder: string;
  published: boolean;
}
