/**
 * Supporters-specific type definitions
 * These types are local to the supporters feature and not shared across the app
 */

export interface Supporter {
  id: string;
  projectId: string;
  projectName: string;
  supporterId: string;
  supporterName: string;
  supporterEmail: string;
  pledgeAmount: number;
  rewardTier: string;
  pledgeDate: string;
  status: string;
}
