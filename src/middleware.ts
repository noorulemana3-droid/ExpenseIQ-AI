import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { updateSession } from "@/lib/supabase/middleware";

/**
 * Protects dashboard routes and keeps the Supabase auth session fresh.
 * Skips Supabase calls when env is not configured so pages still render.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAuthPage =
    pathname.startsWith("/login") ||
    pathname.startsWith("/signup") ||
    pathname.startsWith("/forgot-password");
  const isUpdatePassword = pathname.startsWith("/update-password");
  const isProtected =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/expenses") ||
    pathname.startsWith("/analytics") ||
    pathname.startsWith("/budgets");

  if (!isSupabaseConfigured()) {
    if (isProtected || isUpdatePassword) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  const { supabaseResponse, user } = await updateSession(request);

  if ((isProtected || isUpdatePassword) && !user) {
    const url = request.nextUrl.clone();
    url.pathname = isUpdatePassword ? "/forgot-password" : "/login";
    if (!isUpdatePassword) {
      url.searchParams.set("redirect", pathname);
    }
    return NextResponse.redirect(url);
  }

  if (isAuthPage && user) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/expenses/:path*",
    "/analytics/:path*",
    "/budgets/:path*",
    "/login",
    "/signup",
    "/forgot-password",
    "/update-password",
  ],
};
