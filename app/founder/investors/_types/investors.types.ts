/**
 * Investors-specific type definitions
 * These types are local to the investors feature and not shared across the app
 */

export interface Investor {
  id: string;
  projectId: string;
  projectName: string;
  investorId: string;
  investorName: string;
  investorEmail: string;
  amountInvested: number;
  equityOwned: number;
  investmentDate: string;
  status: string;
}
