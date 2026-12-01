"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import ChapterCard from "@/components/ChapterCard";
import EnergyBadge from "@/components/EnergyBadge";
import GuideModal from "@/components/GuideModal";
import { CHAPTERS } from "@/data/chapters";
import { hasSeenGuide, markGuideSeen } from "@/lib/student";
import { useStudent } from "@/lib/useStudent";

export default function BelajarPage() {
  const router = useRouter();
  const { student, loaded } = useStudent();
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    if (!loaded) return;
    if (!student) {
      router.replace("/");
      return;
    }
    if (!hasSeenGuide()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setGuideOpen(true);
    }
  }, [loaded, student, router]);

  const closeGuide = () => {
    markGuideSeen();
    setGuideOpen(false);
  };

  if (!loaded || !student) {
    return <div className="min-h-svh" aria-busy="true" />;
  }

  return (
    <AppShell
      activeSection="beranda"
      onOpenGuide={() => setGuideOpen(true)}
      topRight={<EnergyBadge value={student.energy} />}
    >
      <div className="rise">
        <h1 className="text-balance text-3xl font-bold leading-tight text-lapis sm:text-4xl">
          Halo, {student.name}.
          <span className="block font-semibold text-ink-soft">Bab mana hari ini?</span>
        </h1>
        <div aria-hidden className="mt-5 h-px w-24 bg-brass" />
      </div>

      <ul
        className="rise mt-10 grid gap-4 md:grid-cols-[1.35fr_1fr_1fr] md:items-stretch md:gap-5"
        style={{ animationDelay: "120ms" }}
      >
        {CHAPTERS.map((c) => (
          <li key={c.id} className="flex">
            <div className="w-full">
              <ChapterCard chapter={c} variant="book" />
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-10 max-w-[60ch] text-sm leading-relaxed text-ink-soft">
        Pelajari mufrodat dan pola kalimat di bab aktif, lalu kumpulkan Energi lewat kuis untuk
        bekal bermain Jisr Al-Kalam bersama timmu.
      </p>

      <GuideModal open={guideOpen} onClose={closeGuide} />
    </AppShell>
  );
}
