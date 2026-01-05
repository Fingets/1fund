/**
 * Investor Profile-specific type definitions
 * These types are local to the investor profile feature
 */

export interface PersonalInfo {
  name: string;
  email: string;
  phone: string;
  location: string;
  bio: string;
  profilePicture: string | null;
}

export type KYCStatusType = "pending" | "verified" | "rejected";

export interface KYCStatus {
  status: KYCStatusType;
  verificationDate: string | null;
  documentsSubmitted: boolean;
  identityVerified: boolean;
  addressVerified: boolean;
  accreditedInvestor: boolean;
}
