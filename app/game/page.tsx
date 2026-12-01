"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Gamepad2, Swords, Zap } from "lucide-react";
import AppShell from "@/components/AppShell";
import EnergyBadge from "@/components/EnergyBadge";
import GuideModal from "@/components/GuideModal";
import { markGuideSeen } from "@/lib/student";
import { useStudent } from "@/lib/useStudent";

const TEAMS = [
  { name: "Tim Lapis", color: "#1B355C" },
  { name: "Tim Terakota", color: "#D8633C" },
  { name: "Tim Emas", color: "#C9963B" },
  { name: "Tim Plum", color: "#6B2D4F" },
];

export default function GamePage() {
  const router = useRouter();
  const { student, loaded } = useStudent();
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    if (loaded && !student) {
      router.replace("/");
    }
  }, [loaded, student, router]);

  if (!loaded || !student) {
    return <div className="min-h-svh" aria-busy="true" />;
  }

  return (
    <AppShell
      activeSection="game"
      onOpenGuide={() => setGuideOpen(true)}
      topRight={<EnergyBadge value={student.energy} />}
    >
      <header className="rise">
        <h1
          lang="ar"
          dir="rtl"
          className="font-calligraphy text-4xl font-bold leading-loose text-lapis sm:text-5xl"
        >
          جِسْرُ الكَلَامِ
        </h1>
        <p className="mt-1 max-w-[58ch] text-sm leading-relaxed text-ink-soft sm:text-base">
          Duel Jembatan Kata — arena permainan tim sekelas untuk membangun jembatan menuju Oasis
          dengan bekal Energi dari latihan menulis.
        </p>
        <div aria-hidden className="mt-4 h-px w-24 bg-brass" />
      </header>

      <section className="rise paper mt-8 px-6 py-12 text-center sm:px-10 sm:py-16">
        <span
          className="mx-auto grid h-18 w-18 place-items-center rounded-full text-lapis"
          style={{
            background: "radial-gradient(circle at 35% 30%, #fffaf0, #f1e2c4)",
            boxShadow:
              "0 0 0 1px rgb(201 150 59 / 0.55), 0 0 0 5px #faf5eb, 0 0 0 6px rgb(201 150 59 / 0.28)",
          }}
        >
          <Swords className="h-8 w-8" strokeWidth={1.6} />
        </span>

        <h2 className="mt-6 text-2xl font-bold text-lapis">Arena Permainan Segera Dibuka</h2>
        <p className="mx-auto mt-2 max-w-[50ch] text-sm leading-relaxed text-ink-soft sm:text-base">
          Saat guru membuka Kode Room, kamu akan bergabung ke salah satu dari 4 tim dan berduel
          cepat membangun jembatan kata.
        </p>

        <ul
          aria-label="Empat tim Jisr Al-Kalam"
          className="mt-6 flex flex-wrap justify-center gap-2.5"
        >
          {TEAMS.map((team) => (
            <li
              key={team.name}
              className="inline-flex items-center gap-2 rounded-full border border-rule bg-parchment px-3.5 py-1.5 text-xs font-semibold text-ink sm:text-sm"
            >
              <span
                aria-hidden
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: team.color }}
              />
              {team.name}
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-brass bg-brass/15 px-4 text-sm font-bold text-lapis-deep">
            <Zap className="h-4 w-4 text-brass-deep" fill="currentColor" />
            Bekal Energimu: <span className="tabular-nums">{student.energy}</span>
          </span>

          <Link href="/latihan" className="btn-terracotta">
            <Gamepad2 className="h-4 w-4" strokeWidth={2} />
            Kumpulkan Energi di Latihan
            <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
          </Link>
        </div>

        <p className="mt-6 text-xs font-semibold text-brass-deep">
          Segera Hadir · Tahap 4 &amp; 5
        </p>
      </section>

      <GuideModal
        open={guideOpen}
        onClose={() => {
          markGuideSeen();
          setGuideOpen(false);
        }}
      />
    </AppShell>
  );
}
