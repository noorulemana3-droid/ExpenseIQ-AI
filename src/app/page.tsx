import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

/** Landing route — send users to the dashboard or login. */
export default async function HomePage() {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    redirect(user ? "/dashboard" : "/login");
  } catch {
    redirect("/login");
  }
}
