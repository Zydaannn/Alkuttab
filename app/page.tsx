import LandingHeader from "@/components/LandingHeader";
import ManuscriptScrollHero from "@/components/ManuscriptScrollHero";
import StudentEntry from "@/components/StudentEntry";
import ChapterCard from "@/components/ChapterCard";
import { CHAPTERS } from "@/data/chapters";

export default function LandingPage() {
  return (
    <main className="relative">
      <LandingHeader />
      <ManuscriptScrollHero />

      <section
        aria-label="Masuk dan pilihan bab"
        className="relative -mt-[18svh] pb-20 sm:-mt-[14svh] sm:pb-28"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mx-auto max-w-xl rounded-[1.25rem] border border-rule bg-ivory/90 px-6 py-9 shadow-[var(--shadow-paper-lift)] sm:px-10 sm:py-11">
            <StudentEntry />
          </div>

          <ul className="mx-auto mt-14 grid max-w-5xl gap-4 sm:mt-20 sm:grid-cols-3 sm:gap-5">
            {CHAPTERS.map((c) => (
              <li key={c.id}>
                <ChapterCard chapter={c} variant="compact" />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
