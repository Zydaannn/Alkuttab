import { bab1Hiwayati } from "./bab-1-hiwayati";
import { bab2AsSaah } from "./bab-2-as-saah";
import { bab3Yaumiyyatuna } from "./bab-3-yaumiyyatuna";
import { ChapterData } from "./types";

export const CHAPTERS: ChapterData[] = [
  bab1Hiwayati,
  bab2AsSaah,
  bab3Yaumiyyatuna,
];

export function getChapterById(id: string): ChapterData | undefined {
  return CHAPTERS.find((chapter) => chapter.id === id || chapter.slug === id);
}

export * from "./types";
