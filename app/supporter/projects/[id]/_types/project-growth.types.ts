/**
 * Lean content types for the supporter project detail page.
 * (The equity-era growth types — Market, Plan, Financials, Metrics, etc. — were
 * removed with the investment sections in the reward-based redesign.)
 */

export interface Milestone {
  date: string;
  title: string;
  status: "completed" | "in-progress" | "pending";
}

export interface TeamMember {
  name: string;
  role: string;
  joined: string;
  experience: string;
  image?: string;
  description?: string;
  twitter?: string;
  linkedin?: string;
}
