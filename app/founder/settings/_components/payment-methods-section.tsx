/**
 * Payment Methods Section Component
 * Manages payment methods (bank accounts for withdrawals)
 */

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import { toast } from "sonner";
import ActionButton from "@/components/ui/action-button";
import { Input } from "@/components/ui/form-controls";

export interface PaymentMethod {
  id: string;
  type: "bank";
  name: string;
  last4: string;
  bankName: string;
  accountType: string; // checking, savings
  isDefault: boolean;
}

interface PaymentMethodsSectionProps {
  loading?: boolean;
}

const mockPaymentMethods: PaymentMethod[] = [
  {
    id: "1",
    type: "bank",
    name: "Chase Bank •••• 7890",
    last4: "7890",
    bankName: "Chase Bank",
    accountType: "checking",
    isDefault: true,
  },
  {
    id: "2",
    type: "bank",
    name: "Wells Fargo •••• 4567",
    last4: "4567",
    bankName: "Wells Fargo",
    accountType: "savings",
    isDefault: false,
  },
];

export function PaymentMethodsSection({
  loading: externalLoading,
}: PaymentMethodsSectionProps) {
  const t = useTranslations("founderSettings.paymentMethods");
  const [paymentMethods, setPaymentMethods] =
    useState<PaymentMethod[]>(mockPaymentMethods);
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    bankName: "",
    accountNumber: "",
    routingNumber: "",
    accountType: "checking",
  });

  const handleAddMethod = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validation
      if (
        !formData.bankName ||
        !formData.accountNumber ||
        !formData.routingNumber
      ) {
        toast.error(t("toasts.fillAllFields"));
        setLoading(false);
        return;
      }

      await new Promise((resolve) => setTimeout(resolve, 1000));

      const newMethod: PaymentMethod = {
        id: Date.now().toString(),
        type: "bank",
        name: `${formData.bankName} •••• ${formData.accountNumber.slice(-4)}`,
        last4: formData.accountNumber.slice(-4),
        bankName: formData.bankName,
        accountType: formData.accountType,
        isDefault: paymentMethods.length === 0,
      };

      setPaymentMethods([...paymentMethods, newMethod]);
      toast.success(t("toasts.addSuccess"));
      setShowAddForm(false);
      setFormData({
        bankName: "",
        accountNumber: "",
        routingNumber: "",
        accountType: "checking",
      });
    } catch (error) {
      toast.error(t("toasts.addError"));
    } finally {
      setLoading(false);
    }
  };

  const handleSetDefault = async (id: string) => {
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      setPaymentMethods(
        paymentMethods.map((method) => ({
          ...method,
          isDefault: method.id === id,
        })),
      );
      toast.success(t("toasts.defaultUpdated"));
    } catch (error) {
      toast.error(t("toasts.defaultUpdateError"));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("toasts.removeConfirm"))) {
      return;
    }

    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      setPaymentMethods(paymentMethods.filter((method) => method.id !== id));
      toast.success(t("toasts.removeSuccess"));
    } catch (error) {
      toast.error(t("toasts.removeError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-foreground mb-1">
            {t("title")}
          </h2>
          <p className="text-sm text-muted">{t("description")}</p>
        </div>
        {!showAddForm && (
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-[var(--accent)] bg-[var(--accent)]/10 text-accent hover:bg-[var(--accent)]/20 transition-colors"
          >
            <Icon name="plus" size={16} />
            {t("addButton")}
          </button>
        )}
      </div>

      {/* Add Bank Account Form */}
      {showAddForm && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="mb-6 p-5 rounded-xl border border-border bg-background"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground">
              {t("form.title")}
            </h3>
            <button
              onClick={() => {
                setShowAddForm(false);
                setFormData({
                  bankName: "",
                  accountNumber: "",
                  routingNumber: "",
                  accountType: "checking",
                });
              }}
              className="text-muted hover:text-foreground"
            >
              <Icon name="x" size={20} />
            </button>
          </div>

          <form onSubmit={handleAddMethod} className="space-y-4">
            <Input
              label={t("form.bankNameLabel")}
              type="text"
              value={formData.bankName}
              onChange={(value) =>
                setFormData({ ...formData, bankName: value })
              }
              placeholder={t("form.bankNamePlaceholder")}
              required
            />
            <Input
              label={t("form.accountNumberLabel")}
              type="text"
              value={formData.accountNumber}
              onChange={(value) =>
                setFormData({ ...formData, accountNumber: value })
              }
              placeholder={t("form.accountNumberPlaceholder")}
              required
            />
            <Input
              label={t("form.routingNumberLabel")}
              type="text"
              value={formData.routingNumber}
              onChange={(value) =>
                setFormData({ ...formData, routingNumber: value })
              }
              placeholder={t("form.routingNumberPlaceholder")}
              required
            />
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t("form.accountTypeLabel")}
              </label>
              <select
                value={formData.accountType}
                onChange={(e) =>
                  setFormData({ ...formData, accountType: e.target.value })
                }
                className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors"
              >
                <option value="checking">
                  {t("form.accountTypeOptions.checking")}
                </option>
                <option value="savings">
                  {t("form.accountTypeOptions.savings")}
                </option>
              </select>
            </div>

            <div className="flex items-center justify-end gap-4 pt-4 border-t border-border">
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setFormData({
                    bankName: "",
                    accountNumber: "",
                    routingNumber: "",
                    accountType: "checking",
                  });
                }}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-border bg-background hover:bg-[var(--surface)] transition-colors"
              >
                {t("form.cancel")}
              </button>
              <ActionButton
                label={t("form.submit")}
                variant="primary"
                disabled={loading}
              />
            </div>
          </form>
        </motion.div>
      )}

      {/* Bank Accounts List */}
      <div className="space-y-4">
        {paymentMethods.map((method) => (
          <div
            key={method.id}
            className="p-5 rounded-xl border border-border bg-background hover:bg-[var(--surface)] transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4 flex-1">
                <div className="h-12 w-12 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                  <Icon name="bank" size={24} className="text-blue-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-foreground">
                      {method.name}
                    </span>
                    {method.isDefault && (
                      <span className="px-2 py-0.5 text-xs font-medium rounded-full border border-[var(--accent)] bg-[var(--accent)]/10 text-accent">
                        {t("list.defaultBadge")}
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-muted space-y-1">
                    <div className="capitalize">
                      {t("list.accountType", { type: method.accountType })}
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 ml-4">
                {!method.isDefault && (
                  <button
                    onClick={() => handleSetDefault(method.id)}
                    disabled={loading}
                    className="px-3 py-1.5 text-sm font-medium rounded-lg border border-border bg-[var(--surface)] hover:bg-background transition-colors disabled:opacity-50"
                  >
                    {t("list.setAsDefault")}
                  </button>
                )}
                <button
                  onClick={() => handleDelete(method.id)}
                  disabled={loading}
                  className="p-1.5 text-muted hover:text-red-600 transition-colors disabled:opacity-50"
                >
                  <Icon name="trash-2" size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}

        {paymentMethods.length === 0 && !showAddForm && (
          <div className="text-center py-12">
            <Icon name="bank" size={48} className="text-muted mx-auto mb-4" />
            <p className="text-muted mb-4">{t("list.empty")}</p>
            <button
              onClick={() => setShowAddForm(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-[var(--accent)] bg-[var(--accent)]/10 text-accent hover:bg-[var(--accent)]/20 transition-colors"
            >
              <Icon name="plus" size={16} />
              {t("addButton")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
