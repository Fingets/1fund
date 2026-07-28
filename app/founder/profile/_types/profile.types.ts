/**
 * Profile-specific type definitions
 * These types are local to the profile feature and not shared across the app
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

export interface StartupInfo {
  companyName: string;
  website: string;
  industry: string;
  description: string;
}

export interface ActivityItem {
  id: string;
  type:
    | "download"
    | "wishlist"
    | "update"
    | "upload"
    | "feedback"
    | "testing"
    | "presentation";
  title: string;
  timestamp: string;
}

export interface ActivityOverview {
  totalDownloads?: number;
  wishlistItems?: number;
  recentActivity?: number;
  totalProjects?: number;
  totalInvestments?: number;
  totalSupporters?: number;
}
