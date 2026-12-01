import { Suspense } from "react";
import LatihanView from "@/components/latihan/LatihanView";

export default function LatihanPage() {
  return (
    <Suspense fallback={<div className="min-h-svh" aria-busy="true" />}>
      <LatihanView />
    </Suspense>
  );
}
