"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, CircleHelp, Gamepad2, Home, PenLine, type LucideIcon } from "lucide-react";
import Logo from "./Logo";
import type { ReactNode } from "react";

interface NavItem {
  label: string;
  href?: string;
  icon: LucideIcon;
  soon?: boolean;
}

const NAV: NavItem[] = [
  { label: "Beranda", href: "/", icon: Home },
  { label: "Belajar", href: "/belajar", icon: BookOpen },
  { label: "Latihan", icon: PenLine, soon: true },
  { label: "Game", icon: Gamepad2, soon: true },
];

interface Props {
  children: ReactNode;
  onOpenGuide?: () => void;
  topRight?: ReactNode;
  nav?: NavItem[];
}

export default function AppShell({ children, onOpenGuide, topRight, nav = NAV }: Props) {
  const pathname = usePathname();

  const renderItem = (item: NavItem, mobile: boolean) => {
    const Icon = item.icon;
    const active = item.href && (item.href === "/" ? pathname === "/" : pathname.startsWith(item.href));
    const cls = `group relative flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-[0.7rem] font-semibold transition-colors ${
      active ? "text-lapis" : item.soon ? "text-ink-soft/60" : "text-ink-soft hover:text-lapis"
    } ${mobile ? "flex-1" : "w-16"}`;
    const inner = (
      <>
        <span
          className={`grid h-8 w-12 place-items-center rounded-full transition-colors ${
            active ? "bg-brass/25" : "group-hover:bg-parchment-deep"
          }`}
        >
          <Icon className="h-5 w-5" strokeWidth={active ? 2.1 : 1.7} />
        </span>
        <span>{item.label}</span>
        {item.soon && <span className="sr-only"> (segera hadir)</span>}
      </>
    );
    return item.href && !item.soon ? (
      <Link key={item.label} href={item.href} className={cls} aria-current={active ? "page" : undefined}>
        {inner}
      </Link>
    ) : (
      <span key={item.label} className={`${cls} cursor-not-allowed`} aria-disabled="true">
        {inner}
      </span>
    );
  };

  return (
    <div className="relative min-h-svh md:pl-20">
      <div
        aria-hidden
        className="ornament-lattice pointer-events-none fixed inset-0"
        style={{
          maskImage: "linear-gradient(200deg, #000 0%, transparent 45%)",
          WebkitMaskImage: "linear-gradient(200deg, #000 0%, transparent 45%)",
        }}
      />

      {/* sisi tipis (desktop) */}
      <nav
        aria-label="Navigasi utama"
        className="fixed inset-y-0 left-0 z-30 hidden w-20 flex-col items-center gap-2 border-r border-rule bg-ivory/85 py-6 backdrop-blur-sm md:flex"
      >
        <Logo size="sm" className="mb-6" />
        {nav.map((i) => renderItem(i, false))}
      </nav>

      <header className="sticky top-0 z-20 border-b border-rule/70 bg-parchment/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3 sm:px-8">
          <div className="md:hidden">
            <Logo size="sm" />
          </div>
          <div className="ml-auto flex items-center gap-2">
            {topRight}
            {onOpenGuide && (
              <button
                type="button"
                onClick={onOpenGuide}
                aria-label="Buka panduan"
                className="grid h-11 w-11 place-items-center rounded-full border border-rule bg-ivory text-lapis shadow-sm hover:border-brass"
              >
                <CircleHelp className="h-5 w-5" strokeWidth={1.8} />
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="relative mx-auto max-w-5xl px-5 pb-32 pt-8 sm:px-8 md:pb-16 md:pt-12">
        {children}
      </div>

      {/* Bottom Nav (HP) */}
      <nav
        aria-label="Navigasi utama"
        className="fixed inset-x-0 bottom-0 z-30 flex items-stretch border-t border-rule bg-ivory/95 px-2 pb-[max(0.35rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-md md:hidden"
      >
        {nav.map((i) => renderItem(i, true))}
      </nav>
    </div>
  );
}

export type { NavItem };
