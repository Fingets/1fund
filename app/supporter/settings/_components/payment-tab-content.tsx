/**
 * Payment Tab Content Component
 * Combines payment methods and payment history sections
 */

"use client";

import type { FC } from "react";
import { motion } from "framer-motion";
import { PaymentMethodsSection } from "./payment-methods-section";
import { PaymentHistorySection } from "./payment-history-section";

interface PaymentTabContentProps {
  loading?: boolean;
}

// `loading` stays in the props type for the settings page that passes it, but
// this PAYMENTS_ENABLED-gated mock surface renders local data and ignores it.
export const PaymentTabContent: FC<PaymentTabContentProps> = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <PaymentMethodsSection />
      <PaymentHistorySection />
    </motion.div>
  );
};
