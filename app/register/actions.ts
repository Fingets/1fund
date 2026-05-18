"use server";

import { createClient } from "@/lib/supabase/server";

export type RegisterResult =
  | { error: string }
  | { ok: true; redirectTo: string; needsVerification: boolean };

export async function registerAction(formData: {
  name: string;
  email: string;
  password: string;
  role: "founder" | "investor";
}): Promise<RegisterResult> {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email: formData.email,
    password: formData.password,
    options: {
      data: {
        // Picked up by the handle_new_user trigger to create the profile row.
        full_name: formData.name,
        role: formData.role,
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  // Supabase returns user=null when email confirmations are on and the user
  // hasn't clicked the link yet. We still consider this a success.
  const needsVerification = !data.session;
  const redirectTo =
    formData.role === "founder" ? "/founder/dashboard" : "/investor/dashboard";

  return { ok: true, redirectTo, needsVerification };
}
