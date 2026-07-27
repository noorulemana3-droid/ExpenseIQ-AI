/**
 * Force-download distribution artifacts from /public/downloads.
 * Browsers often open .txt inline; this always sends Content-Disposition: attachment.
 */

import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const FILES = {
  android: {
    file: "ExpenseIQ-AI-Android.zip",
    type: "application/zip",
    filename: "ExpenseIQ-AI-Android.zip",
  },
  desktop: {
    file: "ExpenseIQ-AI-Desktop.zip",
    type: "application/zip",
    filename: "ExpenseIQ-AI-Desktop.zip",
  },
  extension: {
    file: "ExpenseIQ-AI-Extension.zip",
    type: "application/zip",
    filename: "ExpenseIQ-AI-Extension.zip",
  },
} as const;

type Slug = keyof typeof FILES;

function isSlug(value: string): value is Slug {
  return value in FILES;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;

  if (!isSlug(slug)) {
    return NextResponse.json(
      { error: "Unknown download. Use android, desktop, or extension." },
      { status: 404 },
    );
  }

  const entry = FILES[slug];
  const absolute = path.join(process.cwd(), "public", "downloads", entry.file);

  try {
    const data = await readFile(absolute);
    return new NextResponse(new Uint8Array(data), {
      status: 200,
      headers: {
        "Content-Type": entry.type,
        "Content-Length": String(data.byteLength),
        "Content-Disposition": `attachment; filename="${entry.filename}"`,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json(
      {
        error: `File missing: ${entry.file}. Rebuild download packages under public/downloads/.`,
      },
      { status: 404 },
    );
  }
}
