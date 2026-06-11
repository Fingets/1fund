/**
 * Payment Methods Section Component
 * Manages payment methods (credit cards, bank accounts)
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
  type: "card" | "bank";
  name: string;
  last4: string;
  brand?: string; // For cards: visa, mastercard, etc.
  expiryMonth?: number;
  expiryYear?: number;
  bankName?: string;
  accountType?: string; // For bank accounts: checking, savings
  isDefault: boolean;
}

interface PaymentMethodsSectionProps {
  loading?: boolean;
}

const mockPaymentMethods: PaymentMethod[] = [
  {
    id: "1",
    type: "card",
    name: "Visa •••• 4242",
    last4: "4242",
    brand: "visa",
    expiryMonth: 12,
    expiryYear: 2025,
    isDefault: true,
  },
  {
    id: "2",
    type: "bank",
    name: "Chase Bank •••• 7890",
    last4: "7890",
    bankName: "Chase Bank",
    accountType: "checking",
    isDefault: false,
  },
];

/** Maps raw account-type data values to message keys (display only) */
const ACCOUNT_TYPE_KEYS: Record<string, string> = {
  checking: "checking",
  savings: "savings",
};

export function PaymentMethodsSection({
  loading: externalLoading,
}: PaymentMethodsSectionProps) {
  const t = useTranslations("supporterMisc.settings.payment.methods");
  const [paymentMethods, setPaymentMethods] =
    useState<PaymentMethod[]>(mockPaymentMethods);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    type: "card" as "card" | "bank",
    cardNumber: "",
    cardName: "",
    expiryMonth: "",
    expiryYear: "",
    cvv: "",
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
      if (formData.type === "card") {
        if (
          !formData.cardNumber ||
          !formData.cardName ||
          !formData.expiryMonth ||
          !formData.expiryYear ||
          !formData.cvv
        ) {
          toast.error(t("toasts.fillCardFields"));
          setLoading(false);
          return;
        }
      } else {
        if (
          !formData.bankName ||
          !formData.accountNumber ||
          !formData.routingNumber
        ) {
          toast.error(t("toasts.fillBankFields"));
          setLoading(false);
          return;
        }
      }

      await new Promise((resolve) => setTimeout(resolve, 1000));

      const newMethod: PaymentMethod = {
        id: Date.now().toString(),
        type: formData.type,
        name:
          formData.type === "card"
            ? `${formData.cardName} •••• ${formData.cardNumber.slice(-4)}`
            : `${formData.bankName} •••• ${formData.accountNumber.slice(-4)}`,
        last4:
          formData.type === "card"
            ? formData.cardNumber.slice(-4)
            : formData.accountNumber.slice(-4),
        brand: formData.type === "card" ? "visa" : undefined,
        expiryMonth:
          formData.type === "card" ? parseInt(formData.expiryMonth) : undefined,
        expiryYear:
          formData.type === "card" ? parseInt(formData.expiryYear) : undefined,
        bankName: formData.type === "bank" ? formData.bankName : undefined,
        accountType:
          formData.type === "bank" ? formData.accountType : undefined,
        isDefault: paymentMethods.length === 0,
      };

      setPaymentMethods([...paymentMethods, newMethod]);
      toast.success(t("toasts.added"));
      setShowAddForm(false);
      setFormData({
        type: "card",
        cardNumber: "",
        cardName: "",
        expiryMonth: "",
        expiryYear: "",
        cvv: "",
        bankName: "",
        accountNumber: "",
        routingNumber: "",
        accountType: "checking",
      });
    } catch (error) {
      toast.error(t("toasts.addFailed"));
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
      toast.error(t("toasts.defaultUpdateFailed"));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("confirmRemove"))) {
      return;
    }

    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      setPaymentMethods(paymentMethods.filter((method) => method.id !== id));
      toast.success(t("toasts.removed"));
    } catch (error) {
      toast.error(t("toasts.removeFailed"));
    } finally {
      setLoading(false);
    }
  };

  const getCardIcon = (brand?: string) => {
    switch (brand?.toLowerCase()) {
      case "visa":
        return "credit-card";
      case "mastercard":
        return "credit-card";
      default:
        return "credit-card";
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
            {t("addMethod")}
          </button>
        )}
      </div>

      {/* Add Payment Method Form */}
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
                  type: "card",
                  cardNumber: "",
                  cardName: "",
                  expiryMonth: "",
                  expiryYear: "",
                  cvv: "",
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
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t("form.paymentTypeLabel")}
              </label>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: "card" })}
                  className={`flex-1 px-4 py-2 rounded-lg border transition-colors ${
                    formData.type === "card"
                      ? "border-[var(--accent)] bg-[var(--accent)]/10 text-accent"
                      : "border-border bg-background text-foreground"
                  }`}
                >
                  {t("form.cardOption")}
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: "bank" })}
                  className={`flex-1 px-4 py-2 rounded-lg border transition-colors ${
                    formData.type === "bank"
                      ? "border-[var(--accent)] bg-[var(--accent)]/10 text-accent"
                      : "border-border bg-background text-foreground"
                  }`}
                >
                  {t("form.bankOption")}
                </button>
              </div>
            </div>

            {formData.type === "card" ? (
              <>
                <Input
                  label={t("form.cardNumberLabel")}
                  type="text"
                  value={formData.cardNumber}
                  onChange={(value) =>
                    setFormData({ ...formData, cardNumber: value })
                  }
                  placeholder={t("form.cardNumberPlaceholder")}
                  required
                />
                <Input
                  label={t("form.cardholderNameLabel")}
                  type="text"
                  value={formData.cardName}
                  onChange={(value) =>
                    setFormData({ ...formData, cardName: value })
                  }
                  placeholder={t("form.cardholderNamePlaceholder")}
                  required
                />
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      {t("form.expiryMonthLabel")}
                    </label>
                    <select
                      value={formData.expiryMonth}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          expiryMonth: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors"
                      required
                    >
                      <option value="">{t("form.monthPlaceholder")}</option>
                      {Array.from({ length: 12 }, (_, i) => (
                        <option
                          key={i + 1}
                          value={String(i + 1).padStart(2, "0")}
                        >
                          {String(i + 1).padStart(2, "0")}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      {t("form.expiryYearLabel")}
                    </label>
                    <select
                      value={formData.expiryYear}
                      onChange={(e) =>
                        setFormData({ ...formData, expiryYear: e.target.value })
                      }
                      className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors"
                      required
                    >
                      <option value="">{t("form.yearPlaceholder")}</option>
                      {Array.from({ length: 10 }, (_, i) => {
                        const year = new Date().getFullYear() + i;
                        return (
                          <option key={year} value={year}>
                            {year}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                  <Input
                    label={t("form.cvvLabel")}
                    type="text"
                    value={formData.cvv}
                    onChange={(value) =>
                      setFormData({ ...formData, cvv: value })
                    }
                    placeholder={t("form.cvvPlaceholder")}
                    maxLength={4}
                    required
                  />
                </div>
              </>
            ) : (
              <>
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
                      {t("form.accountTypes.checking")}
                    </option>
                    <option value="savings">
                      {t("form.accountTypes.savings")}
                    </option>
                  </select>
                </div>
              </>
            )}

            <div className="flex items-center justify-end gap-4 pt-4 border-t border-border">
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setFormData({
                    type: "card",
                    cardNumber: "",
                    cardName: "",
                    expiryMonth: "",
                    expiryYear: "",
                    cvv: "",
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
                label={t("addMethod")}
                variant="primary"
                disabled={loading}
              />
            </div>
          </form>
        </motion.div>
      )}

      {/* Payment Methods List */}
      <div className="space-y-4">
        {paymentMethods.map((method) => (
          <div
            key={method.id}
            className="p-5 rounded-xl border border-border bg-background hover:bg-[var(--surface)] transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4 flex-1">
                <div className="h-12 w-12 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                  <Icon
                    name={
                      method.type === "card"
                        ? getCardIcon(method.brand)
                        : "bank"
                    }
                    size={24}
                    className="text-blue-600"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-foreground">
                      {method.name}
                    </span>
                    {method.isDefault && (
                      <span className="px-2 py-0.5 text-xs font-medium rounded-full border border-[var(--accent)] bg-[var(--accent)]/10 text-accent">
                        {t("defaultBadge")}
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-muted space-y-1">
                    {method.type === "card" &&
                      method.expiryMonth &&
                      method.expiryYear && (
                        <div>
                          {t("expires", {
                            month: String(method.expiryMonth).padStart(2, "0"),
                            year: String(method.expiryYear),
                          })}
                        </div>
                      )}
                    {method.type === "bank" && method.accountType && (
                      <div className="capitalize">
                        {t("accountTypeDisplay", {
                          type: ACCOUNT_TYPE_KEYS[method.accountType]
                            ? t(
                                `form.accountTypes.${ACCOUNT_TYPE_KEYS[method.accountType]}`,
                              )
                            : method.accountType,
                        })}
                      </div>
                    )}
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
                    {t("setAsDefault")}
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
            <Icon
              name="credit-card"
              size={48}
              className="text-muted mx-auto mb-4"
            />
            <p className="text-muted mb-4">{t("empty")}</p>
            <button
              onClick={() => setShowAddForm(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-[var(--accent)] bg-[var(--accent)]/10 text-accent hover:bg-[var(--accent)]/20 transition-colors"
            >
              <Icon name="plus" size={16} />
              {t("addMethod")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
