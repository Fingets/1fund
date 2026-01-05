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
}

export interface StartupInfo {
  companyName: string;
  website: string;
  industry: string;
  description: string;
}
