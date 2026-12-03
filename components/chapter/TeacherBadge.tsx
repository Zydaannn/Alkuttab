import { GraduationCap } from "lucide-react";

interface Props {
  className?: string;
}

/** Lencana kecil elegan untuk materi tambahan buatan guru (CMS Alkuttab v3). */
export default function TeacherBadge({ className = "" }: Props) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border border-brass/70 bg-brass/15 px-2.5 py-0.5 text-[0.68rem] font-bold tracking-wide text-lapis-deep ${className}`}
    >
      <GraduationCap className="h-3 w-3 text-brass-deep" strokeWidth={2.2} aria-hidden />
      Materi Guru
    </span>
  );
}
