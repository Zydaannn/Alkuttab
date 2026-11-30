"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import ChapterCard from "@/components/ChapterCard";
import EnergyBadge from "@/components/EnergyBadge";
import GuideModal from "@/components/GuideModal";
import { CHAPTERS } from "@/data/chapters";
import { getStudentProfile, hasSeenGuide, markGuideSeen, type StudentProfile } from "@/lib/student";

export default function BelajarPage() {
  const router = useRouter();
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    const s = getStudentProfile();
    if (!s) {
      router.replace("/");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStudent(s);
    if (!hasSeenGuide()) setGuideOpen(true);
  }, [router]);

  const closeGuide = () => {
    markGuideSeen();
    setGuideOpen(false);
  };

  if (!student) {
    return <div className="min-h-svh" aria-busy="true" />;
  }

  return (
    <AppShell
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
        Papan Khat, Kuis, dan Jisr Al-Kalam akan terbuka bersama materi bab. Energi yang kamu
        kumpulkan dari kuis dipakai untuk bermain.
      </p>

      <GuideModal open={guideOpen} onClose={closeGuide} />
    </AppShell>
  );
}
