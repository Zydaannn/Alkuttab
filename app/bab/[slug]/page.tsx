import { Suspense } from "react";
import { notFound } from "next/navigation";
import ChapterView from "@/components/chapter/ChapterView";
import { CHAPTERS, getChapterById } from "@/data/chapters";

export function generateStaticParams() {
  return CHAPTERS.map((chapter) => ({ slug: chapter.slug }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function ChapterPage({ params }: PageProps) {
  const { slug } = await params;
  const chapter = getChapterById(slug);

  if (!chapter) {
    notFound();
  }

  return (
    <Suspense fallback={<div className="min-h-svh" aria-busy="true" />}>
      <ChapterView chapter={chapter} />
    </Suspense>
  );
}
