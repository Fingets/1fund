import { createClient } from "@/utils/supabase/client";
import type { Database } from "@/types/database.types";

type ProfilePatch = Database["public"]["Tables"]["profiles"]["Update"];

/**
 * Account profile reads/writes (E2.8).
 *
 * The editable account fields live on the profiles table (1:1 with auth.users);
 * email lives on auth.users itself and is read-only here. Writes are scoped to
 * the logged-in user by the profiles_update RLS policy (auth.uid() = id), so a
 * plain update is safe — no RPC.
 */

export interface ProfileData {
  name: string;
  email: string;
  phone: string;
  location: string;
  bio: string;
  avatarUrl: string | null;
  bannerUrl: string | null;
  website: string;
  username: string;
  facebook: string;
  twitter: string;
  linkedin: string;
}

export interface ProfileUpdate {
  name?: string;
  phone?: string;
  location?: string;
  bio?: string;
  avatarUrl?: string | null;
  bannerUrl?: string | null;
  website?: string;
  username?: string;
  facebook?: string;
  twitter?: string;
  linkedin?: string;
}

type SocialLinks = { facebook?: string; twitter?: string; linkedin?: string };

/** The logged-in user's profile, or null if not authenticated. */
export async function getMyProfile(): Promise<ProfileData | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  // A failed read must throw, not fall through to an empty profile: rendering
  // an empty form here invites the user to "save" blanks over their real data.
  const { data, error } = await supabase
    .from("profiles")
    .select(
      "name, phone, location, bio, avatar_url, banner_url, website, username, social_links",
    )
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw error;

  const p = (data ?? {}) as {
    name?: string;
    phone?: string | null;
    location?: string | null;
    bio?: string | null;
    avatar_url?: string | null;
    banner_url?: string | null;
    website?: string | null;
    username?: string | null;
    social_links?: SocialLinks | null;
  };
  const social = p.social_links ?? {};

  return {
    name: p.name ?? "",
    email: user.email ?? "",
    phone: p.phone ?? "",
    location: p.location ?? "",
    bio: p.bio ?? "",
    avatarUrl: p.avatar_url ?? null,
    bannerUrl: p.banner_url ?? null,
    website: p.website ?? "",
    username: p.username ?? "",
    facebook: social.facebook ?? "",
    twitter: social.twitter ?? "",
    linkedin: social.linkedin ?? "",
  };
}

/** Update the logged-in user's profile (only the provided fields). */
export async function updateMyProfile(u: ProfileUpdate): Promise<void> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const patch: ProfilePatch = {};
  if (u.name !== undefined) patch.name = u.name;
  if (u.phone !== undefined) patch.phone = u.phone || null;
  if (u.location !== undefined) patch.location = u.location || null;
  if (u.bio !== undefined) patch.bio = u.bio || null;
  if (u.avatarUrl !== undefined) patch.avatar_url = u.avatarUrl;
  if (u.bannerUrl !== undefined) patch.banner_url = u.bannerUrl;
  if (u.website !== undefined) patch.website = u.website || null;
  // citext-unique: an empty username must be NULL, not "" (else two users collide)
  if (u.username !== undefined) patch.username = u.username || null;

  // Merge social links so we never clobber keys the caller didn't touch.
  if (
    u.facebook !== undefined ||
    u.twitter !== undefined ||
    u.linkedin !== undefined
  ) {
    const { data: cur } = await supabase
      .from("profiles")
      .select("social_links")
      .eq("id", user.id)
      .maybeSingle();
    patch.social_links = {
      ...((cur?.social_links as SocialLinks | null) ?? {}),
      ...(u.facebook !== undefined ? { facebook: u.facebook } : {}),
      ...(u.twitter !== undefined ? { twitter: u.twitter } : {}),
      ...(u.linkedin !== undefined ? { linkedin: u.linkedin } : {}),
    };
  }

  const { error } = await supabase
    .from("profiles")
    .update(patch)
    .eq("id", user.id);
  if (error) throw error;
}

export interface Preferences {
  emailNotifications: boolean;
  loginAlerts: boolean;
}

/** The logged-in user's notification preferences, or null if unauthenticated. */
export async function getMyPreferences(): Promise<Preferences | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  // Throw on failure rather than answering with defaults — a later save would
  // quietly overwrite the user's stored preferences with those defaults.
  const { data, error } = await supabase
    .from("profiles")
    .select("email_notifications, login_alerts")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw error;

  return {
    emailNotifications: data?.email_notifications ?? true,
    loginAlerts: data?.login_alerts ?? true,
  };
}

/** Update the logged-in user's notification preferences (provided fields only). */
export async function updateMyPreferences(
  p: Partial<Preferences>,
): Promise<void> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const patch: ProfilePatch = {};
  if (p.emailNotifications !== undefined)
    patch.email_notifications = p.emailNotifications;
  if (p.loginAlerts !== undefined) patch.login_alerts = p.loginAlerts;

  const { error } = await supabase
    .from("profiles")
    .update(patch)
    .eq("id", user.id);
  if (error) throw error;
}
