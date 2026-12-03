"use client";

import { useEffect, useMemo, useState } from "react";
import { getChapterById, type ChapterData } from "@/data/chapters";
import { DEFAULT_CLASS_CODE, resolveClassCode } from "./classes";
import {
  EMPTY_TEACHER_MATERIALS,
  mergeChapterMaterials,
  readCachedTeacherMaterials,
  teacherMaterialsCount,
  writeCachedTeacherMaterials,
  type TeacherMaterials,
} from "./classMaterials";
import { subscribeClassMaterials } from "./realtime";

interface Snapshot {
  key: string;
  materials: TeacherMaterials;
  synced: boolean;
  connected: boolean;
}

export interface ChapterMaterialsResult {
  /** Data statis bab (undefined bila slug tidak dikenal). */
  chapter: ChapterData | undefined;
  /** Hanya materi tambahan guru untuk kelas ini. */
  teacher: TeacherMaterials;
  /** Materi statis bawaan + materi guru (guru di belakang). */
  merged: TeacherMaterials;
  teacherCount: number;
  /** `true` setelah snapshot pertama dari Firebase diterima. */
  synced: boolean;
  /** Status koneksi Firebase saat ini. */
  connected: boolean;
}

/**
 * Berlangganan realtime ke `classes/{classCode}/materials/{chapterSlug}` dan menggabungkannya
 * di BELAKANG materi statis bab.
 *
 * - Selalu mengembalikan materi bawaan secara sinkron pada render pertama (tanpa loading).
 * - Offline / Firebase belum dikonfigurasi / kelas DEFAULT tanpa tambahan → hanya materi bawaan.
 * - Materi guru terakhir yang pernah diterima dicache di perangkat agar tetap tampil saat offline.
 */
export function useChapterMaterials(
  chapterSlug: string,
  classCode: string = DEFAULT_CLASS_CODE
): ChapterMaterialsResult {
  const code = resolveClassCode(classCode);
  const key = `${code}::${chapterSlug}`;
  const chapter = useMemo(() => getChapterById(chapterSlug), [chapterSlug]);

  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);

  useEffect(() => {
    const cached = readCachedTeacherMaterials(code, chapterSlug);
    if (cached) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSnapshot({ key, materials: cached, synced: false, connected: false });
    }

    const unsubscribe = subscribeClassMaterials(code, chapterSlug, (materials, connected) => {
      if (materials) {
        writeCachedTeacherMaterials(code, chapterSlug, materials);
        setSnapshot({ key, materials, synced: true, connected });
      } else {
        setSnapshot((prev) => (prev && prev.key === key ? { ...prev, connected } : prev));
      }
    });
    return unsubscribe;
  }, [code, chapterSlug, key]);

  // Snapshot milik kelas/bab lain tidak boleh bocor ke tampilan saat ini.
  const active = snapshot && snapshot.key === key ? snapshot : null;
  const teacher = active?.materials ?? EMPTY_TEACHER_MATERIALS;

  const merged = useMemo(() => mergeChapterMaterials(chapter, teacher), [chapter, teacher]);

  return {
    chapter,
    teacher,
    merged,
    teacherCount: teacherMaterialsCount(teacher),
    synced: active?.synced ?? false,
    connected: active?.connected ?? false,
  };
}
