/**
 * Investment History-specific type definitions
 * These types are local to the investment history feature
 */

export interface Transaction {
  transactionId: string;
  projectName: string;
  date: string;
  amount: number;
  equityPercent: number;
  status: string;
}
