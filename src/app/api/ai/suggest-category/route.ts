import { NextResponse } from "next/server";
import { z } from "zod";
import { suggestCategory } from "@/lib/ai/suggest-category";
import { createClient } from "@/lib/supabase/server";

const bodySchema = z.object({
  title: z.string().trim().min(1).max(120),
});

/**
 * POST /api/ai/suggest-category
 * Returns a suggested expense category for a given title.
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

  const category = await suggestCategory(parsed.data.title);
  return NextResponse.json({ category });
}
