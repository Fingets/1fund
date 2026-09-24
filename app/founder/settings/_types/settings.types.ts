/**
 * Settings-specific type definitions
 * These types are local to the settings feature and not shared across the app
 */

export interface PreferencesSettings {
  language: "uz" | "ru" | "en";
  emailNotifications: boolean;
}

export type SettingsTab =
  | "security"
  | "verification"
  | "payment"
  | "preferences";
