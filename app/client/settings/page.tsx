"use client";

import { useState } from "react";
import PageHeader from "@/components/ui/page-header";
import ActionButton from "@/components/ui/action-button";
import { Input, Select } from "@/components/ui/form-controls";
import Icon from "@/components/ui/icon";
import Drawer from "@/components/ui/drawer";
import { toast } from "sonner";

// Mock user data - replace with actual API calls
const initialUserData = {
  name: "John Smith",
  email: "john.smith@techsolutions.com",
  phone: "+1 (555) 123-4567",
  companyName: "Tech Solutions Inc.",
  companySize: "51-200 employees",
  industry: "Technology",
  location: "San Francisco, CA",
};

const initialNotificationPrefs = {
  emailNotifications: true,
  proposalUpdates: true,
  newMessages: true,
  contractUpdates: true,
  jobPostings: true,
  freelancerApplications: true,
};

// Payment method types
type PaymentMethod =
  | {
      id: string;
      type: "credit_card";
      name: string;
      last4: string;
      brand: string;
      expiryMonth: string;
      expiryYear: string;
      isDefault: boolean;
    }
  | {
      id: string;
      type: "bank_account";
      name: string;
      last4: string;
      bankName: string;
      accountType: string;
      isDefault: boolean;
    }
  | {
      id: string;
      type: "paypal";
      name: string;
      email: string;
      isDefault: boolean;
    };

// Mock payment data - replace with actual API calls
const initialPaymentMethods: PaymentMethod[] = [
  {
    id: "1",
    type: "credit_card",
    name: "Visa ending in 4242",
    last4: "4242",
    brand: "Visa",
    expiryMonth: "12",
    expiryYear: "2025",
    isDefault: true,
  },
  {
    id: "2",
    type: "credit_card",
    name: "Mastercard ending in 8888",
    last4: "8888",
    brand: "Mastercard",
    expiryMonth: "06",
    expiryYear: "2026",
    isDefault: false,
  },
  {
    id: "3",
    type: "paypal",
    name: "PayPal Account",
    email: "john.smith@techsolutions.com",
    isDefault: false,
  },
];

const paymentHistory = [
  {
    id: "1",
    date: "2024-01-15",
    amount: "$15,000.00",
    description: "Payment for E-commerce Platform Redesign",
    status: "Completed",
    contractId: "contract-001",
    freelancerName: "Sarah Johnson",
    invoiceNumber: "INV-2024-001",
  },
  {
    id: "2",
    date: "2024-01-10",
    amount: "$25,000.00",
    description: "Payment for Mobile App Development",
    status: "Completed",
    contractId: "contract-002",
    freelancerName: "Mike Chen",
    invoiceNumber: "INV-2024-002",
  },
  {
    id: "3",
    date: "2023-12-20",
    amount: "$5,000.00",
    description: "Payment for Brand Identity Design",
    status: "Completed",
    contractId: "contract-003",
    freelancerName: "Emily Davis",
    invoiceNumber: "INV-2023-045",
  },
  {
    id: "4",
    date: "2024-01-20",
    amount: "$8,500.00",
    description: "Payment for Website Redesign Project",
    status: "Pending",
    contractId: "contract-004",
    freelancerName: "David Wilson",
    invoiceNumber: "INV-2024-003",
  },
];

function PaymentMethodsSection() {
  const [paymentMethods, setPaymentMethods] = useState(initialPaymentMethods);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [paymentType, setPaymentType] = useState<
    "credit_card" | "bank_account" | "paypal"
  >("credit_card");
  const [formData, setFormData] = useState({
    // Credit Card
    cardNumber: "",
    cardholderName: "",
    expiryMonth: "",
    expiryYear: "",
    cvv: "",
    // Bank Account
    bankName: "",
    accountType: "",
    accountNumber: "",
    routingNumber: "",
    accountHolderName: "",
    // PayPal
    paypalEmail: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => {
    setFormData({
      cardNumber: "",
      cardholderName: "",
      expiryMonth: "",
      expiryYear: "",
      cvv: "",
      bankName: "",
      accountType: "",
      accountNumber: "",
      routingNumber: "",
      accountHolderName: "",
      paypalEmail: "",
    });
    setErrors({});
    setPaymentType("credit_card");
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (paymentType === "credit_card") {
      if (
        !formData.cardNumber ||
        formData.cardNumber.replace(/\s/g, "").length < 13
      ) {
        newErrors.cardNumber = "Please enter a valid card number";
      }
      if (!formData.cardholderName) {
        newErrors.cardholderName = "Cardholder name is required";
      }
      if (!formData.expiryMonth || !formData.expiryYear) {
        newErrors.expiry = "Expiry date is required";
      }
      if (!formData.cvv || formData.cvv.length < 3) {
        newErrors.cvv = "CVV is required";
      }
    } else if (paymentType === "bank_account") {
      if (!formData.bankName) {
        newErrors.bankName = "Bank name is required";
      }
      if (!formData.accountType) {
        newErrors.accountType = "Account type is required";
      }
      if (!formData.accountNumber || formData.accountNumber.length < 4) {
        newErrors.accountNumber = "Account number is required";
      }
      if (!formData.routingNumber || formData.routingNumber.length !== 9) {
        newErrors.routingNumber = "Routing number must be 9 digits";
      }
      if (!formData.accountHolderName) {
        newErrors.accountHolderName = "Account holder name is required";
      }
    } else if (paymentType === "paypal") {
      if (!formData.paypalEmail || !formData.paypalEmail.includes("@")) {
        newErrors.paypalEmail = "Valid PayPal email is required";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddPaymentMethod = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      let newMethod: PaymentMethod;

      if (paymentType === "credit_card") {
        const cardNumber = formData.cardNumber.replace(/\s/g, "");
        const last4 = cardNumber.slice(-4);
        const brand = cardNumber.startsWith("4")
          ? "Visa"
          : cardNumber.startsWith("5")
            ? "Mastercard"
            : "Card";
        newMethod = {
          id: Date.now().toString(),
          type: "credit_card",
          name: `${brand} ending in ${last4}`,
          last4,
          brand,
          expiryMonth: formData.expiryMonth,
          expiryYear: formData.expiryYear,
          isDefault: paymentMethods.length === 0,
        };
      } else if (paymentType === "bank_account") {
        const last4 = formData.accountNumber.slice(-4);
        newMethod = {
          id: Date.now().toString(),
          type: "bank_account",
          name: formData.bankName,
          last4,
          bankName: formData.bankName,
          accountType: formData.accountType,
          isDefault: paymentMethods.length === 0,
        };
      } else {
        newMethod = {
          id: Date.now().toString(),
          type: "paypal",
          name: "PayPal Account",
          email: formData.paypalEmail,
          isDefault: paymentMethods.length === 0,
        };
      }

      setPaymentMethods([...paymentMethods, newMethod]);
      toast.success("Payment method added successfully");
      setIsAddModalOpen(false);
      resetForm();
    } catch (error) {
      toast.error("Failed to add payment method");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveMethod = (id: string) => {
    setPaymentMethods(paymentMethods.filter((m) => m.id !== id));
    toast.success("Payment method removed");
  };

  const handleSetDefault = (id: string) => {
    setPaymentMethods(
      paymentMethods.map((m) => ({
        ...m,
        isDefault: m.id === id,
      }))
    );
    toast.success("Default payment method updated");
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-medium">Payment Methods</h2>
          <ActionButton
            label="Add Method"
            variant="outline"
            icon="edit"
            onClick={() => setIsAddModalOpen(true)}
          />
        </div>
        <div className="space-y-4">
          {paymentMethods.map((method) => (
            <div
              key={method.id}
              className="rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-5 hover:border-[var(--accent)]/50 transition-all"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className="flex-shrink-0 mt-1">
                    <Icon
                      name="billing"
                      size={24}
                      className="text-[var(--accent)]"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-lg">{method.name}</h3>
                      {method.isDefault && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)]/20 px-2 py-0.5 text-xs font-medium text-[var(--accent)]">
                          Default
                        </span>
                      )}
                    </div>
                    {method.type === "credit_card" && (
                      <div className="space-y-1 text-sm text-[var(--foreground)]/70">
                        <p>
                          {method.brand} •••• {method.last4}
                        </p>
                        <p>
                          Expires {method.expiryMonth}/{method.expiryYear}
                        </p>
                      </div>
                    )}
                    {method.type === "paypal" && (
                      <p className="text-sm text-[var(--foreground)]/70">
                        {method.email}
                      </p>
                    )}
                    {method.type === "bank_account" && (
                      <div className="space-y-1 text-sm text-[var(--foreground)]/70">
                        <p>
                          {method.bankName} • {method.accountType}
                        </p>
                        <p>****{method.last4}</p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {!method.isDefault && (
                    <button
                      onClick={() => handleSetDefault(method.id)}
                      className="text-sm text-[var(--accent)] hover:underline"
                    >
                      Set as Default
                    </button>
                  )}
                  <button
                    onClick={() => handleRemoveMethod(method.id)}
                    className="p-2 hover:bg-[var(--background)] rounded-lg transition-colors"
                  >
                    <Icon
                      name="trash"
                      size={16}
                      className="text-[var(--foreground)]/60"
                    />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {paymentMethods.length === 0 && (
            <div className="text-center py-8 text-[var(--foreground)]/60">
              <Icon
                name="billing"
                size={48}
                className="mx-auto mb-2 opacity-30"
              />
              <p>No payment methods added yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Payment Method Modal */}
      <Drawer
        open={isAddModalOpen}
        onOpenChange={setIsAddModalOpen}
        title="Add Payment Method"
        subtitle="Add a new payment method for making payments"
        size="md"
        footer={
          <div className="flex items-center gap-3 w-full">
            <ActionButton
              label="Cancel"
              variant="outline"
              onClick={() => {
                setIsAddModalOpen(false);
                resetForm();
              }}
              disabled={isSubmitting}
              className="flex-1"
            />
            <ActionButton
              label={isSubmitting ? "Adding..." : "Add Method"}
              variant="primary"
              onClick={handleAddPaymentMethod}
              disabled={isSubmitting}
              className="flex-1"
            />
          </div>
        }
        onCloseComplete={resetForm}
      >
        <div className="space-y-6">
          <Select
            label="Payment Method Type"
            value={paymentType}
            onChange={(value) => {
              setPaymentType(
                value as "credit_card" | "bank_account" | "paypal"
              );
              setErrors({});
            }}
            options={[
              { label: "Credit Card", value: "credit_card" },
              { label: "Bank Account", value: "bank_account" },
              { label: "PayPal", value: "paypal" },
            ]}
            required
          />

          {paymentType === "credit_card" && (
            <div className="space-y-4">
              <Input
                label="Card Number"
                value={formData.cardNumber}
                onChange={(value) => {
                  const formatted = value
                    .replace(/\s/g, "")
                    .replace(/(.{4})/g, "$1 ")
                    .trim();
                  setFormData({ ...formData, cardNumber: formatted });
                  if (errors.cardNumber)
                    setErrors({ ...errors, cardNumber: "" });
                }}
                placeholder="1234 5678 9012 3456"
                required
                error={errors.cardNumber}
              />
              <Input
                label="Cardholder Name"
                value={formData.cardholderName}
                onChange={(value) => {
                  setFormData({ ...formData, cardholderName: value });
                  if (errors.cardholderName)
                    setErrors({ ...errors, cardholderName: "" });
                }}
                placeholder="John Doe"
                required
                error={errors.cardholderName}
              />
              <div className="grid grid-cols-3 gap-4">
                <Select
                  label="Month"
                  value={formData.expiryMonth}
                  onChange={(value) => {
                    setFormData({ ...formData, expiryMonth: value });
                    if (errors.expiry) setErrors({ ...errors, expiry: "" });
                  }}
                  options={Array.from({ length: 12 }, (_, i) => {
                    const month = String(i + 1).padStart(2, "0");
                    return { label: month, value: month };
                  })}
                  required
                  error={errors.expiry}
                />
                <Select
                  label="Year"
                  value={formData.expiryYear}
                  onChange={(value) => {
                    setFormData({ ...formData, expiryYear: value });
                    if (errors.expiry) setErrors({ ...errors, expiry: "" });
                  }}
                  options={Array.from({ length: 10 }, (_, i) => {
                    const year = String(new Date().getFullYear() + i);
                    return { label: year, value: year.slice(-2) };
                  })}
                  required
                />
                <Input
                  label="CVV"
                  value={formData.cvv}
                  onChange={(value) => {
                    const numeric = value.replace(/\D/g, "").slice(0, 4);
                    setFormData({ ...formData, cvv: numeric });
                    if (errors.cvv) setErrors({ ...errors, cvv: "" });
                  }}
                  placeholder="123"
                  type="password"
                  required
                  error={errors.cvv}
                />
              </div>
            </div>
          )}

          {paymentType === "bank_account" && (
            <div className="space-y-4">
              <Input
                label="Bank Name"
                value={formData.bankName}
                onChange={(value) => {
                  setFormData({ ...formData, bankName: value });
                  if (errors.bankName) setErrors({ ...errors, bankName: "" });
                }}
                placeholder="Chase Bank"
                required
                error={errors.bankName}
              />
              <Select
                label="Account Type"
                value={formData.accountType}
                onChange={(value) => {
                  setFormData({ ...formData, accountType: value });
                  if (errors.accountType)
                    setErrors({ ...errors, accountType: "" });
                }}
                options={[
                  { label: "Checking", value: "Checking" },
                  { label: "Savings", value: "Savings" },
                ]}
                required
                error={errors.accountType}
              />
              <Input
                label="Account Holder Name"
                value={formData.accountHolderName}
                onChange={(value) => {
                  setFormData({ ...formData, accountHolderName: value });
                  if (errors.accountHolderName)
                    setErrors({ ...errors, accountHolderName: "" });
                }}
                placeholder="John Doe"
                required
                error={errors.accountHolderName}
              />
              <Input
                label="Account Number"
                value={formData.accountNumber}
                onChange={(value) => {
                  const numeric = value.replace(/\D/g, "");
                  setFormData({ ...formData, accountNumber: numeric });
                  if (errors.accountNumber)
                    setErrors({ ...errors, accountNumber: "" });
                }}
                placeholder="1234567890"
                required
                error={errors.accountNumber}
                type="password"
              />
              <Input
                label="Routing Number"
                value={formData.routingNumber}
                onChange={(value) => {
                  const numeric = value.replace(/\D/g, "").slice(0, 9);
                  setFormData({ ...formData, routingNumber: numeric });
                  if (errors.routingNumber)
                    setErrors({ ...errors, routingNumber: "" });
                }}
                placeholder="123456789"
                required
                error={errors.routingNumber}
                helperText="9-digit routing number"
              />
            </div>
          )}

          {paymentType === "paypal" && (
            <div className="space-y-4">
              <Input
                label="PayPal Email"
                value={formData.paypalEmail}
                onChange={(value) => {
                  setFormData({ ...formData, paypalEmail: value });
                  if (errors.paypalEmail)
                    setErrors({ ...errors, paypalEmail: "" });
                }}
                placeholder="your.email@example.com"
                type="email"
                required
                error={errors.paypalEmail}
                helperText="The email address associated with your PayPal account"
              />
            </div>
          )}
        </div>
      </Drawer>
    </div>
  );
}

function PaymentHistorySection() {
  const statusColors = {
    Completed: "bg-green-500/20 text-green-600 dark:text-green-400",
    Pending: "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400",
    Failed: "bg-red-500/20 text-red-600 dark:text-red-400",
  };

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-medium">Payment History</h2>
        <ActionButton
          label="View All"
          variant="outline"
          onClick={() => {
            // Handle view all payments
            console.log("View all payments");
          }}
        />
      </div>
      <div className="space-y-4">
        {paymentHistory.map((payment) => (
          <div
            key={payment.id}
            className="rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-5 hover:border-[var(--accent)]/50 transition-all"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-semibold text-lg">{payment.amount}</h3>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                      statusColors[
                        payment.status as keyof typeof statusColors
                      ] || "bg-gray-500/20 text-gray-600"
                    }`}
                  >
                    {payment.status}
                  </span>
                </div>
                <p className="text-sm text-[var(--foreground)]/80 mb-1">
                  {payment.description}
                </p>
                <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--foreground)]/60 mt-2">
                  <div className="flex items-center gap-2">
                    <Icon name="calendar" size={14} />
                    <span>{payment.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Icon name="users" size={14} />
                    <span>{payment.freelancerName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Icon name="dashboard" size={14} />
                    <span>{payment.contractId}</span>
                  </div>
                  {payment.invoiceNumber && (
                    <div className="flex items-center gap-2">
                      <Icon name="billing" size={14} />
                      <span>{payment.invoiceNumber}</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    // Handle view invoice
                    console.log("View invoice", payment.id);
                  }}
                  className="p-2 hover:bg-[var(--background)] rounded-lg transition-colors"
                  title="View Invoice"
                >
                  <Icon
                    name="eye"
                    size={16}
                    className="text-[var(--foreground)]/60"
                  />
                </button>
              </div>
            </div>
          </div>
        ))}
        {paymentHistory.length === 0 && (
          <div className="text-center py-8 text-[var(--foreground)]/60">
            <Icon
              name="billing"
              size={48}
              className="mx-auto mb-2 opacity-30"
            />
            <p>No payment history available</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ClientSettingsPage() {
  const [activeTab, setActiveTab] = useState<
    "account" | "notifications" | "security" | "payment"
  >("account");
  const [userData, setUserData] = useState(initialUserData);
  const [notificationPrefs, setNotificationPrefs] = useState(
    initialNotificationPrefs
  );
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success("Account settings updated successfully");
    } catch (error) {
      toast.error("Failed to update account settings");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters long");
      return;
    }

    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success("Password changed successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      toast.error("Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = () => {
    if (
      confirm(
        "Are you sure you want to delete your account? This action cannot be undone."
      )
    ) {
      toast.error("Account deletion is not available in MVP");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Manage your account settings and preferences"
      />

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[var(--border)]">
        <button
          onClick={() => setActiveTab("account")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "account"
              ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
              : "text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
          }`}
        >
          Account
        </button>
        <button
          onClick={() => setActiveTab("notifications")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "notifications"
              ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
              : "text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
          }`}
        >
          Notifications
        </button>
        <button
          onClick={() => setActiveTab("security")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "security"
              ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
              : "text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
          }`}
        >
          Security
        </button>
        <button
          onClick={() => setActiveTab("payment")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "payment"
              ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
              : "text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
          }`}
        >
          Payment
        </button>
      </div>

      {/* Account Settings */}
      {activeTab === "account" && (
        <form onSubmit={handleSaveAccount} className="space-y-6">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <h2 className="text-lg font-medium mb-4">Account Information</h2>
            <div className="space-y-4">
              <Input
                label="Full Name"
                value={userData.name}
                onChange={(value) => setUserData({ ...userData, name: value })}
                required
              />
              <Input
                label="Email"
                type="email"
                value={userData.email}
                onChange={(value) => setUserData({ ...userData, email: value })}
                required
              />
              <Input
                label="Phone Number"
                value={userData.phone}
                onChange={(value) => setUserData({ ...userData, phone: value })}
                placeholder="+1 (555) 123-4567"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <h2 className="text-lg font-medium mb-4">Company Information</h2>
            <div className="space-y-4">
              <Input
                label="Company Name"
                value={userData.companyName}
                onChange={(value) =>
                  setUserData({ ...userData, companyName: value })
                }
                required
              />
              <Input
                label="Industry"
                value={userData.industry}
                onChange={(value) =>
                  setUserData({ ...userData, industry: value })
                }
              />
              <Input
                label="Company Size"
                value={userData.companySize}
                onChange={(value) =>
                  setUserData({ ...userData, companySize: value })
                }
              />
              <Input
                label="Location"
                value={userData.location}
                onChange={(value) =>
                  setUserData({ ...userData, location: value })
                }
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-4">
            <ActionButton
              label="Save Changes"
              variant="primary"
              disabled={loading}
            />
          </div>
        </form>
      )}

      {/* Notification Preferences */}
      {activeTab === "notifications" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <h2 className="text-lg font-medium mb-4">
              Notification Preferences
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl border border-[var(--border)] bg-[var(--background)]/60">
                <div>
                  <div className="font-medium text-sm">Email Notifications</div>
                  <div className="text-xs text-[var(--foreground)]/60 mt-1">
                    Receive notifications via email
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setNotificationPrefs({
                      ...notificationPrefs,
                      emailNotifications: !notificationPrefs.emailNotifications,
                    })
                  }
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    notificationPrefs.emailNotifications
                      ? "bg-[var(--accent)]"
                      : "bg-[var(--foreground)]/20"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                      notificationPrefs.emailNotifications
                        ? "translate-x-5"
                        : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl border border-[var(--border)] bg-[var(--background)]/60">
                <div>
                  <div className="font-medium text-sm">Proposal Updates</div>
                  <div className="text-xs text-[var(--foreground)]/60 mt-1">
                    Get notified when freelancers submit proposals
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setNotificationPrefs({
                      ...notificationPrefs,
                      proposalUpdates: !notificationPrefs.proposalUpdates,
                    })
                  }
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    notificationPrefs.proposalUpdates
                      ? "bg-[var(--accent)]"
                      : "bg-[var(--foreground)]/20"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                      notificationPrefs.proposalUpdates
                        ? "translate-x-5"
                        : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl border border-[var(--border)] bg-[var(--background)]/60">
                <div>
                  <div className="font-medium text-sm">New Messages</div>
                  <div className="text-xs text-[var(--foreground)]/60 mt-1">
                    Get notified when you receive new messages
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setNotificationPrefs({
                      ...notificationPrefs,
                      newMessages: !notificationPrefs.newMessages,
                    })
                  }
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    notificationPrefs.newMessages
                      ? "bg-[var(--accent)]"
                      : "bg-[var(--foreground)]/20"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                      notificationPrefs.newMessages
                        ? "translate-x-5"
                        : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl border border-[var(--border)] bg-[var(--background)]/60">
                <div>
                  <div className="font-medium text-sm">Contract Updates</div>
                  <div className="text-xs text-[var(--foreground)]/60 mt-1">
                    Get notified about contract status changes
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setNotificationPrefs({
                      ...notificationPrefs,
                      contractUpdates: !notificationPrefs.contractUpdates,
                    })
                  }
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    notificationPrefs.contractUpdates
                      ? "bg-[var(--accent)]"
                      : "bg-[var(--foreground)]/20"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                      notificationPrefs.contractUpdates
                        ? "translate-x-5"
                        : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl border border-[var(--border)] bg-[var(--background)]/60">
                <div>
                  <div className="font-medium text-sm">Job Postings</div>
                  <div className="text-xs text-[var(--foreground)]/60 mt-1">
                    Get notified about your job postings
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setNotificationPrefs({
                      ...notificationPrefs,
                      jobPostings: !notificationPrefs.jobPostings,
                    })
                  }
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    notificationPrefs.jobPostings
                      ? "bg-[var(--accent)]"
                      : "bg-[var(--foreground)]/20"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                      notificationPrefs.jobPostings
                        ? "translate-x-5"
                        : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl border border-[var(--border)] bg-[var(--background)]/60">
                <div>
                  <div className="font-medium text-sm">
                    Freelancer Applications
                  </div>
                  <div className="text-xs text-[var(--foreground)]/60 mt-1">
                    Get notified when freelancers apply to your jobs
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setNotificationPrefs({
                      ...notificationPrefs,
                      freelancerApplications:
                        !notificationPrefs.freelancerApplications,
                    })
                  }
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    notificationPrefs.freelancerApplications
                      ? "bg-[var(--accent)]"
                      : "bg-[var(--foreground)]/20"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                      notificationPrefs.freelancerApplications
                        ? "translate-x-5"
                        : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-4">
            <ActionButton
              label="Save Preferences"
              variant="primary"
              onClick={() => toast.success("Notification preferences saved")}
            />
          </div>
        </div>
      )}

      {/* Security Settings */}
      {activeTab === "security" && (
        <div className="space-y-6">
          <form onSubmit={handleChangePassword} className="space-y-6">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
              <h2 className="text-lg font-medium mb-4">Change Password</h2>
              <div className="space-y-4">
                <Input
                  label="Current Password"
                  type="password"
                  value={currentPassword}
                  onChange={setCurrentPassword}
                  required
                />
                <Input
                  label="New Password"
                  type="password"
                  value={newPassword}
                  onChange={setNewPassword}
                  required
                  helperText="Password must be at least 8 characters long"
                />
                <Input
                  label="Confirm New Password"
                  type="password"
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  required
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-4">
              <ActionButton
                label="Change Password"
                variant="primary"
                disabled={loading}
              />
            </div>
          </form>

          <div className="rounded-2xl border border-red-500/50 bg-red-500/5 p-5 shadow-sm">
            <h2 className="text-lg font-medium mb-2 text-red-600 dark:text-red-400">
              Danger Zone
            </h2>
            <p className="text-sm text-[var(--foreground)]/70 mb-4">
              Once you delete your account, there is no going back. Please be
              certain.
            </p>
            <ActionButton
              label="Delete Account"
              variant="outline"
              onClick={handleDeleteAccount}
              className="border-red-500/50 text-red-600 hover:bg-red-500/10 dark:text-red-400"
            />
          </div>
        </div>
      )}

      {/* Payment Settings */}
      {activeTab === "payment" && (
        <div className="space-y-6">
          <PaymentMethodsSection />
          <PaymentHistorySection />
        </div>
      )}
    </div>
  );
}
