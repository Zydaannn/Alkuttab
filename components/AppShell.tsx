"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpLeft,
  CircleHelp,
  Gamepad2,
  Home,
  MoreVertical,
  PenLine,
  type LucideIcon,
} from "lucide-react";
import AlkuttabLogo from "./AlkuttabLogo";

export interface NavItem {
  id?: "beranda" | "latihan" | "game" | "guru";
  label: string;
  href?: string;
  icon: LucideIcon;
  soon?: boolean;
}

const DEFAULT_NAV: NavItem[] = [
  { id: "beranda", label: "Beranda", href: "/belajar", icon: Home },
  { id: "latihan", label: "Latihan", href: "/latihan", icon: PenLine },
  { id: "game", label: "Game", href: "/game", icon: Gamepad2 },
];

interface Props {
  children: ReactNode;
  onOpenGuide?: () => void;
  topRight?: ReactNode;
  nav?: NavItem[];
  logoHref?: string;
  activeSection?: "beranda" | "latihan" | "game" | "guru";
}

export default function AppShell({
  children,
  onOpenGuide,
  topRight,
  nav = DEFAULT_NAV,
  logoHref = "/belajar",
  activeSection,
}: Props) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const showMobileBottomNav = nav.length > 1;

  const isActive = (item: NavItem) => {
    if (activeSection && item.id) {
      return item.id === activeSection;
    }
    if (!item.href) return false;
    const baseHref = item.href.split("?")[0];
    if (baseHref === "/belajar") {
      return (
        pathname === "/belajar" ||
        pathname.startsWith("/bab/") ||
        pathname.startsWith("/kamus")
      );
    }
    return pathname === baseHref || pathname.startsWith(`${baseHref}/`);
  };

  const renderDesktopItem = (item: NavItem) => {
    const Icon = item.icon;
    const active = isActive(item);
    const cls = `group flex min-h-11 w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
      active
        ? "bg-brass/20 text-lapis"
        : item.soon
          ? "cursor-not-allowed text-ink-soft/55"
          : "text-ink-soft hover:bg-parchment-deep/75 hover:text-lapis"
    }`;

    const inner = (
      <>
        <Icon className="h-5 w-5 shrink-0" strokeWidth={active ? 2.1 : 1.7} />
        <span className="truncate">{item.label}</span>
        {item.soon && (
          <span className="ml-auto rounded-full border border-rule bg-parchment px-2 py-0.5 text-[0.65rem] font-medium text-ink-soft">
            Segera
          </span>
        )}
      </>
    );

    if (item.href && !item.soon) {
      return (
        <Link
          key={item.label}
          href={item.href}
          className={cls}
          aria-current={active ? "page" : undefined}
        >
          {inner}
        </Link>
      );
    }

    return (
      <span key={item.label} className={cls} aria-disabled="true">
        {inner}
      </span>
    );
  };

  const renderMobileItem = (item: NavItem) => {
    const Icon = item.icon;
    const active = isActive(item);
    const cls = `group relative flex min-h-11 min-w-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-[0.7rem] font-semibold transition-colors ${
      active ? "text-lapis" : item.soon ? "text-ink-soft/60" : "text-ink-soft hover:text-lapis"
    }`;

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

    if (item.href && !item.soon) {
      return (
        <Link
          key={item.label}
          href={item.href}
          className={cls}
          aria-current={active ? "page" : undefined}
        >
          {inner}
        </Link>
      );
    }

    return (
      <span key={item.label} className={`${cls} cursor-not-allowed`} aria-disabled="true">
        {inner}
      </span>
    );
  };

  return (
    <div
      className={`relative min-h-svh transition-[padding-left] duration-300 ease-[var(--ease-out-expo)] ${
        sidebarOpen ? "md:pl-56" : "md:pl-0"
      }`}
    >
      <div
        aria-hidden
        className="ornament-lattice pointer-events-none fixed inset-0"
        style={{
          maskImage: "linear-gradient(200deg, #000 0%, transparent 45%)",
          WebkitMaskImage: "linear-gradient(200deg, #000 0%, transparent 45%)",
        }}
      />

      {/* Sidebar kiri (desktop) — bisa di-collapse secara halus */}
      <aside
        id="desktop-sidebar"
        aria-label="Navigasi utama"
        aria-hidden={!sidebarOpen}
        className={`fixed inset-y-0 left-0 z-30 hidden w-56 flex-col border-r border-rule bg-ivory/90 px-4 py-6 backdrop-blur-sm transition-transform duration-300 ease-[var(--ease-out-expo)] md:flex ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full pointer-events-none"
        }`}
      >
        <div className="mb-7 flex items-center px-2">
          <AlkuttabLogo size="sm" href={logoHref} />
        </div>

        <nav className="flex flex-col gap-1.5">{nav.map(renderDesktopItem)}</nav>

        <div className="mt-auto border-t border-rule/80 pt-4">
          <Link
            href="/"
            className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-xs font-medium text-ink-soft transition-colors hover:bg-parchment-deep/60 hover:text-lapis"
          >
            <ArrowUpLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
            Halaman Depan
          </Link>
        </div>
      </aside>

      <header className="sticky top-0 z-40 border-b border-rule bg-parchment/96 shadow-[0_4px_14px_-10px_rgb(27_53_92/0.25)] backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5 sm:px-8 sm:py-3">
          <div className="flex items-center gap-2.5">
            {/* Tombol ikon titik tiga / toggle sidebar di pojok kiri atas (desktop) */}
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-controls="desktop-sidebar"
              aria-expanded={sidebarOpen}
              aria-label={sidebarOpen ? "Sembunyikan menu samping" : "Tampilkan menu samping"}
              title={sidebarOpen ? "Sembunyikan menu" : "Tampilkan menu"}
              className="hidden h-11 w-11 place-items-center rounded-xl border border-rule bg-ivory text-lapis shadow-sm transition-colors hover:border-brass hover:bg-parchment-deep/40 md:grid"
            >
              <MoreVertical className="h-5 w-5" strokeWidth={1.9} />
            </button>

            <div className={sidebarOpen ? "md:hidden" : "block"}>
              <AlkuttabLogo size="sm" href={logoHref} />
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2">
            {topRight}
            {onOpenGuide && (
              <button
                type="button"
                onClick={onOpenGuide}
                aria-label="Buka panduan"
                className="grid h-11 w-11 place-items-center rounded-full border border-rule bg-ivory text-lapis shadow-sm transition-colors hover:border-brass"
              >
                <CircleHelp className="h-5 w-5" strokeWidth={1.8} />
              </button>
            )}
          </div>
        </div>
      </header>

      <main
        className={`relative z-0 mx-auto max-w-5xl px-4 pt-5 sm:px-8 md:pb-14 md:pt-7 ${
          showMobileBottomNav ? "pb-32" : "pb-12"
        }`}
      >
        {children}

        {/* Tautan kecil Halaman Depan di bagian paling bawah (layar HP) */}
        <div className="mt-12 border-t border-rule/70 pt-5 md:hidden">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-ink-soft hover:text-lapis"
          >
            <ArrowUpLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
            Halaman Depan
          </Link>
        </div>
      </main>

      {/* Bottom Navigation Bar (HP) — sembunyikan bila hanya ada 1 menu seperti Ruang Guru */}
      {showMobileBottomNav && (
        <nav
          aria-label="Navigasi utama"
          className="fixed inset-x-0 bottom-0 z-30 flex items-stretch border-t border-rule bg-ivory/95 px-2 pb-[max(0.35rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-md md:hidden"
        >
          {nav.map(renderMobileItem)}
        </nav>
      )}
    </div>
  );
}
