"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import TeacherGate from "@/components/guru/TeacherGate";

export default function TeacherLogin() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  // Remount isi gerbang tiap dialog dibuka agar formulir selalu bersih.
  const [openCount, setOpenCount] = useState(0);

  const open = () => {
    setOpenCount((n) => n + 1);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button type="button" className="btn-paper" onClick={open}>
        Masuk Guru
      </button>

      <dialog
        ref={dialogRef}
        className="paper m-auto max-h-[92svh] w-[min(94vw,28rem)] overflow-y-auto p-0"
        aria-label="Masuk sebagai guru"
        onClick={(e) => e.target === dialogRef.current && close()}
      >
        <div className="relative p-6 sm:p-7">
          <button
            type="button"
            onClick={close}
            aria-label="Tutup"
            className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full text-ink-soft hover:bg-parchment-deep"
          >
            <X className="h-5 w-5" />
          </button>
          <TeacherGate
            key={openCount}
            onSuccess={() => {
              close();
              router.push("/guru");
            }}
          />
        </div>
      </dialog>
    </>
  );
}
