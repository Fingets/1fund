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
  bannerImage?: string | null;
  website?: string;
  facebook?: string;
  twitter?: string;
  linkedin?: string;
  username?: string;
  followers?: number;
  following?: number;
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

export interface ActivityItem {
  id: string;
  type: "investment" | "project" | "update" | "feedback" | "milestone";
  title: string;
  timestamp: string;
}

export interface ActivityOverview {
  totalInvestments?: number;
  activeProjects?: number;
  recentActivity?: number;
  totalPortfolio?: number;
}
