"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Logo from "./Logo";
import TeacherLogin from "./TeacherLogin";
import { useStudent } from "@/lib/useStudent";

export default function LandingHeader() {
  const { student } = useStudent();
  return (
    <header className="fixed inset-x-0 top-0 z-30">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4 sm:px-8 sm:py-5">
        <Logo size="md" />
        <div className="flex items-center gap-2 sm:gap-3">
          {student && (
            <Link
              href="/belajar"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-lapis underline decoration-brass decoration-2 underline-offset-[6px] hover:text-terracotta-deep"
            >
              Lanjut Belajar
              <ArrowLeft className="h-4 w-4 rotate-180" strokeWidth={2.2} />
            </Link>
          )}
          <TeacherLogin />
        </div>
      </div>
    </header>
  );
}
