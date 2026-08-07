import { NextResponse } from "next/server";
import { parseReceiptImage } from "@/lib/ai/ocr-receipt";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
]);

/**
 * POST /api/ai/ocr-receipt
 * multipart form: file (image/pdf), optional ocrText from client OCR
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "file is required" }, { status: 400 });
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "File too large (max 4MB)" },
      { status: 400 },
    );
  }

  const mimeType = file.type || "application/octet-stream";
  if (!ALLOWED.has(mimeType)) {
    return NextResponse.json(
      { error: "Use a JPG, PNG, WebP, GIF, or PDF receipt" },
      { status: 400 },
    );
  }

  const ocrText = String(form.get("ocrText") ?? "").trim();
  const buffer = Buffer.from(await file.arrayBuffer());
  const result = await parseReceiptImage({
    buffer,
    mimeType,
    fileName: file.name || "receipt",
    textHint: ocrText || undefined,
  });

  return NextResponse.json(result);
}
