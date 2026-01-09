/**
 * Investment History-specific type definitions
 * These types are local to the investment history feature
 */

export type FundingType = "equity" | "crowdfunding" | "reward-based";
export type TransactionStatus = "Confirmed" | "Pending" | "Failed";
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
  transactionId: string;
  projectName: string;
  date: string;
  amount: number;
  fundingType: FundingType;
  equityPercent?: number; // Only for equity investments
  rewardTier?: string; // Only for crowdfunding and reward-based
  rewards?: string[]; // Only for reward-based investments
  status: TransactionStatus;
  payment: Payment;
  documents: Document[];
  contract: Contract;
}
