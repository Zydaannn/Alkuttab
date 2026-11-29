import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { pin?: string };
    const submittedPin = typeof body?.pin === "string" ? body.pin.trim() : "";
    const expectedPin = process.env.TEACHER_PIN || "2026";

    if (!submittedPin) {
      return NextResponse.json(
        { ok: false, message: "PIN tidak boleh kosong." },
        { status: 400 }
      );
    }

    if (submittedPin !== expectedPin) {
      return NextResponse.json(
        { ok: false, message: "PIN Guru salah. Silakan coba lagi." },
        { status: 401 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Permintaan tidak valid." },
      { status: 400 }
    );
  }
}
