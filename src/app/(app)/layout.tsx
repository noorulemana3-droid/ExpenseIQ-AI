import { Navbar } from "@/components/layout/Navbar";
import { createClient } from "@/lib/supabase/server";

/** Shared shell for authenticated pages (Dashboard, Analytics, forms). */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen">
      <Navbar email={user?.email} />
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </div>
    </div>
  );
}
