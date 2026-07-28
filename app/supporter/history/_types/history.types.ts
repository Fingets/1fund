/**
 * Support History-specific type definitions
 * These types are local to the support history feature
 */

export type FundingType = "reward";
/**
 * Display value derived from the reservation status ("active" | "cancelled").
 * The legacy pledge display values remain for the PAYMENTS_ENABLED-gated mock
 * detail page.
 */
export type TransactionStatus =
  | "Active"
  | "Cancelled"
  | "Confirmed"
  | "Pending"
  | "Failed"
  | "Refunded";
export type ContractStatus = "signed" | "pending" | "draft";
export type DocumentType = "contract" | "terms" | "reward" | "report";

export interface Payment {
  method: string;
  transactionRef: string | null;
  paidAt: string | null;
  receiptUrl: string | null;
}

export interface Document {
  name: string;
  type: DocumentType;
  url: string;
  uploadedAt: string;
}

export interface Contract {
  contractId: string;
  signedAt: string | null;
  status: ContractStatus;
  url: string | null;
}

export interface Transaction {
  /** Reservation row id (uuid) — needed for the cancel_reservation RPC. Empty for mock detail rows. */
  reservationId: string;
  /** Reservation reference (RSV-…) shown to the user. */
  transactionId: string;
  projectName: string;
  /** Campaign slug — the route token for project links. */
  projectSlug?: string;
  date: string;
  amount: number;
  fundingType: FundingType;
  rewardTier?: string; // Reward tier selected by the supporter
  rewards?: string[]; // Rewards included in the tier
  status: TransactionStatus;
  payment: Payment;
  documents: Document[];
  contract: Contract;
}
