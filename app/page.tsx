import fs from "node:fs";
import path from "node:path";
import AlkuttabLogo from "@/components/AlkuttabLogo";
import LandingCinematicStage from "@/components/LandingCinematicStage";
import StudentEntry from "@/components/StudentEntry";

function getSequenceCount(): number {
  try {
    const dir = path.join(process.cwd(), "public", "sequence");
    const files = fs
      .readdirSync(dir)
      .filter((f) => /^frame-\d+\.webp$/i.test(f))
      .sort();
    let count = 0;
    for (let i = 0; i < files.length; i++) {
      if (files[i] === `frame-${String(i + 1).padStart(3, "0")}.webp`) count++;
      else break;
    }
    return count;
  } catch {
    return 0;
  }
}

export default function LandingPage() {
  const sequenceCount = getSequenceCount();

  return (
    <main className="relative overflow-x-clip">
      <LandingCinematicStage sequenceCount={sequenceCount}>
        {/* Babak 3 — Pengenalan & Gerbang Masuk */}
        <section
          aria-label="Pengenalan dan gerbang masuk"
          className="relative flex min-h-svh items-center justify-center px-5 py-20 sm:px-8 sm:py-28"
        >
          <div
            aria-hidden
            className="ornament-lattice pointer-events-none absolute inset-0"
            style={{
              maskImage: "radial-gradient(ellipse 75% 65% at 50% 50%, #000 10%, transparent 82%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 75% 65% at 50% 50%, #000 10%, transparent 82%)",
            }}
          />

          <div className="relative mx-auto w-full max-w-xl">
            <div className="mx-auto mb-9 max-w-[44ch] text-center">
              <AlkuttabLogo size="md" href={null} className="mb-4 justify-center" />
              <p className="text-balance text-base leading-relaxed text-ink-soft sm:text-lg">
                Alkuttab adalah media pembelajaran interaktif bahasa Arab untuk melatih{" "}
                <em className="font-semibold not-italic text-lapis">Maharah Kitabah</em> secara
                bertahap dan menyenangkan.
              </p>
            </div>

            <div className="paper px-6 py-9 shadow-[var(--shadow-paper-lift)] sm:px-10 sm:py-11">
              <StudentEntry />
            </div>
          </div>
        </section>
      </LandingCinematicStage>
    </main>
  );
}
