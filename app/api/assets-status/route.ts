import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

export const dynamic = "force-dynamic";

/**
 * Memberitahu klien aset opsional mana yang sudah ada, supaya klien
 * tidak pernah meminta file yang belum ada (tanpa 404 di konsol).
 */
export async function GET() {
  const pub = path.join(process.cwd(), "public");
  let sequenceCount = 0;
  try {
    const files = fs
      .readdirSync(path.join(pub, "sequence"))
      .filter((f) => /^frame-\d+\.webp$/i.test(f))
      .sort();
    // hanya urutan berkelanjutan frame-001..N yang dihitung
    for (let i = 0; i < files.length; i++) {
      if (files[i] === `frame-${String(i + 1).padStart(3, "0")}.webp`) sequenceCount++;
      else break;
    }
  } catch {
    sequenceCount = 0;
  }
  const guideVideo = fs.existsSync(path.join(pub, "videos", "panduan-alkuttab.mp4"));
  return NextResponse.json({ sequenceCount, guideVideo });
}
