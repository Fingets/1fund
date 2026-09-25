import { redirect } from "next/navigation";

// Platform settings moved into the admin profile page; keep old links working.
export default function AdminSettingsRedirect() {
  redirect("/admin/profile");
}
