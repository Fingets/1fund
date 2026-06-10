/**
 * Payment Tab Content Component
 * Combines payment methods and payment history sections
 */

"use client";

import { motion } from "framer-motion";
import { PaymentMethodsSection } from "./payment-methods-section";
import { PaymentHistorySection } from "./payment-history-section";

interface PaymentTabContentProps {
  loading?: boolean;
}

export function PaymentTabContent({ loading }: PaymentTabContentProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <PaymentMethodsSection loading={loading} />
      <PaymentHistorySection loading={loading} />
    </motion.div>
  );
}

