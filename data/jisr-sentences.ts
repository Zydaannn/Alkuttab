export type JisrTier = 1 | 2 | 3;

export interface JisrSentence {
  id: string;
  words: string[];
  arabic: string;
  translation: string;
  tier: JisrTier;
  patternLabel: string;
}

export interface JisrPatternGuidance {
  instruction: string;
  tone: "lapis" | "brass" | "plum";
}

const QUESTION_STARTERS = new Set([
  "مَا",
  "كَمْ",
  "مَتَى",
  "أَيْنَ",
  "ما",
  "كم",
  "متى",
  "أين",
]);

/**
 * Menghasilkan petunjuk pola yang tegas agar siswa tidak bingung memilih
 * antara susunan Jumlah Fi'liyah, Jumlah Ismiyah, Kalimat Tanya, atau awalan Huruf Penegas/Syarat.
 */
export function getSentencePatternGuidance(sentence: JisrSentence): JisrPatternGuidance {
  const firstWord = sentence.words[0] ?? "";
  const label = sentence.patternLabel;

  if (
    QUESTION_STARTERS.has(firstWord) ||
    label.includes("Istifham") ||
    label.includes("Tanya")
  ) {
    return {
      instruction: `Susun sebagai Kalimat Tanya (Awali dengan Kata Tanya ${firstWord || "Istifham"})`,
      tone: "plum",
    };
  }
  if (firstWord === "إِنَّ" || label.includes("Taukid")) {
    return {
      instruction: "Awali dengan Huruf Penegas (إِنَّ)",
      tone: "plum",
    };
  }
  if (firstWord === "لَوْ" || firstWord === "إِذَا" || label.includes("Syarat")) {
    return {
      instruction: `Awali dengan Huruf Syarat (${firstWord || "لَوْ"})`,
      tone: "plum",
    };
  }
  if (label.includes("Mubtada'") || label.includes("Jumlah Ismiyah")) {
    return {
      instruction: "Susun sebagai Jumlah Ismiyah (Awali dengan Subjek / Kata Benda)",
      tone: "brass",
    };
  }
  return {
    instruction: "Susun sebagai Jumlah Fi'liyah (Awali dengan Kata Kerja)",
    tone: "lapis",
  };
}

const SEEN_STORAGE_KEY = "alkuttab_jisr_seen_ids";

/**
 * Bank 72 kalimat bahasa Arab berharakat lengkap lintas bab:
 * - Bab 1 (Al-Hiwayah / Hobi), Bab 2 (As-Sa'ah / Waktu), Bab 3 (Yaumiyyatuna / Keseharian).
 * - 24 kalimat Tingkat 1 (3 kata): Jumlah Ismiyah & Fi'liyah dasar.
 * - 24 kalimat Tingkat 2 (4 kata): Huruf Jar/Zharaf, Idhafah, dan Na'at–Man'ut.
 * - 24 kalimat Tingkat 3 (4–5 kata): Huruf 'Athaf (وَ / ثُمَّ), Taukid (إِنَّ), dan Tujuan (كَيْ / لِـ).
 * - Sukun Lam Qamariyah diseragamkan (الْـ), kaidah Nahwu & Sharf terverifikasi.
 */
export const JISR_SENTENCES: JisrSentence[] = [
  // ── TINGKAT 1 (24 kalimat · 3 kata · Jumlah Ismiyah & Fi'liyah Dasar) ──
  {
    id: "jisr-01",
    words: ["يَقْرَأُ", "الطَّالِبُ", "الْكِتَابَ"],
    arabic: "يَقْرَأُ الطَّالِبُ الْكِتَابَ",
    translation: "Siswa itu membaca buku.",
    tier: 1,
    patternLabel: "Fi'il + Fa'il + Maf'ul Bih",
  },
  {
    id: "jisr-02",
    words: ["تَكْتُبُ", "الطَّالِبَةُ", "الدَّرْسَ"],
    arabic: "تَكْتُبُ الطَّالِبَةُ الدَّرْسَ",
    translation: "Siswi itu menulis pelajaran.",
    tier: 1,
    patternLabel: "Fi'il + Fa'il + Maf'ul Bih",
  },
  {
    id: "jisr-03",
    words: ["يَرْسُمُ", "زَيْدٌ", "الْجَبَلَ"],
    arabic: "يَرْسُمُ زَيْدٌ الْجَبَلَ",
    translation: "Zaid menggambar gunung.",
    tier: 1,
    patternLabel: "Fi'il + Fa'il + Maf'ul Bih",
  },
  {
    id: "jisr-04",
    words: ["تَطْبُخُ", "الْأُمُّ", "الطَّعَامَ"],
    arabic: "تَطْبُخُ الْأُمُّ الطَّعَامَ",
    translation: "Ibu memasak makanan.",
    tier: 1,
    patternLabel: "Fi'il + Fa'il + Maf'ul Bih",
  },
  {
    id: "jisr-05",
    words: ["يَرْكَبُ", "أَحْمَدُ", "الدَّرَّاجَةَ"],
    arabic: "يَرْكَبُ أَحْمَدُ الدَّرَّاجَةَ",
    translation: "Ahmad mengendarai sepeda.",
    tier: 1,
    patternLabel: "Fi'il + Fa'il + Maf'ul Bih",
  },
  {
    id: "jisr-06",
    words: ["يُصَوِّرُ", "عَلِيٌّ", "الطَّبِيعَةَ"],
    arabic: "يُصَوِّرُ عَلِيٌّ الطَّبِيعَةَ",
    translation: "Ali memotret pemandangan alam.",
    tier: 1,
    patternLabel: "Fi'il + Fa'il + Maf'ul Bih",
  },
  {
    id: "jisr-07",
    words: ["يَصْطَادُ", "الْأَبُ", "السَّمَكَ"],
    arabic: "يَصْطَادُ الْأَبُ السَّمَكَ",
    translation: "Ayah memancing ikan.",
    tier: 1,
    patternLabel: "Fi'il + Fa'il + Maf'ul Bih",
  },
  {
    id: "jisr-08",
    words: ["تُحِبُّ", "فَاطِمَةُ", "الْقِرَاءَةَ"],
    arabic: "تُحِبُّ فَاطِمَةُ الْقِرَاءَةَ",
    translation: "Fatimah menyukai membaca.",
    tier: 1,
    patternLabel: "Fi'il + Fa'il + Maf'ul Bih",
  },
  {
    id: "jisr-09",
    words: ["يُحِبُّ", "خَالِدٌ", "السِّبَاحَةَ"],
    arabic: "يُحِبُّ خَالِدٌ السِّبَاحَةَ",
    translation: "Khalid menyukai berenang.",
    tier: 1,
    patternLabel: "Fi'il + Fa'il + Maf'ul Bih",
  },
  {
    id: "jisr-10",
    words: ["يَفْهَمُ", "الطَّالِبُ", "الشَّرْحَ"],
    arabic: "يَفْهَمُ الطَّالِبُ الشَّرْحَ",
    translation: "Siswa itu memahami penjelasan.",
    tier: 1,
    patternLabel: "Fi'il + Fa'il + Maf'ul Bih",
  },
  {
    id: "jisr-11",
    words: ["يُشَاهِدُ", "الْوَلَدُ", "السَّاعَةَ"],
    arabic: "يُشَاهِدُ الْوَلَدُ السَّاعَةَ",
    translation: "Anak laki-laki itu melihat jam.",
    tier: 1,
    patternLabel: "Fi'il + Fa'il + Maf'ul Bih",
  },
  {
    id: "jisr-12",
    words: ["تُرَاجِعُ", "سَلْمَى", "الدُّرُوسَ"],
    arabic: "تُرَاجِعُ سَلْمَى الدُّرُوسَ",
    translation: "Salma mengulang pelajaran-pelajaran.",
    tier: 1,
    patternLabel: "Fi'il + Fa'il + Maf'ul Bih",
  },
  {
    id: "jisr-13",
    words: ["يُصَلِّي", "الْمُسْلِمُ", "الْفَجْرَ"],
    arabic: "يُصَلِّي الْمُسْلِمُ الْفَجْرَ",
    translation: "Seorang muslim menunaikan salat Subuh.",
    tier: 1,
    patternLabel: "Fi'il + Fa'il + Maf'ul Bih",
  },
  {
    id: "jisr-14",
    words: ["يَتَنَاوَلُ", "زَيْدٌ", "الْفُطُورَ"],
    arabic: "يَتَنَاوَلُ زَيْدٌ الْفُطُورَ",
    translation: "Zaid menyantap sarapan.",
    tier: 1,
    patternLabel: "Fi'il + Fa'il + Maf'ul Bih",
  },
  {
    id: "jisr-15",
    words: ["تُسَاعِدُ", "الْبِنْتُ", "أُمَّهَا"],
    arabic: "تُسَاعِدُ الْبِنْتُ أُمَّهَا",
    translation: "Anak perempuan itu membantu ibunya.",
    tier: 1,
    patternLabel: "Fi'il + Fa'il + Maf'ul Bih",
  },
  {
    id: "jisr-16",
    words: ["يَفْتَحُ", "الْمُعَلِّمُ", "الْكِتَابَ"],
    arabic: "يَفْتَحُ الْمُعَلِّمُ الْكِتَابَ",
    translation: "Guru itu membuka buku.",
    tier: 1,
    patternLabel: "Fi'il + Fa'il + Maf'ul Bih",
  },
  {
    id: "jisr-17",
    words: ["هِوَايَتِي", "الْمُفَضَّلَةُ", "الْقِرَاءَةُ"],
    arabic: "هِوَايَتِي الْمُفَضَّلَةُ الْقِرَاءَةُ",
    translation: "Hobi favoritku adalah membaca.",
    tier: 1,
    patternLabel: "Mubtada' + Na'at + Khabar",
  },
  {
    id: "jisr-18",
    words: ["هِوَايَتِي", "كُرَةُ", "الْقَدَمِ"],
    arabic: "هِوَايَتِي كُرَةُ الْقَدَمِ",
    translation: "Hobiku adalah sepak bola.",
    tier: 1,
    patternLabel: "Mubtada' + Khabar Idhafah",
  },
  {
    id: "jisr-19",
    words: ["هِوَايَتِي", "رُكُوبُ", "الدَّرَّاجَةِ"],
    arabic: "هِوَايَتِي رُكُوبُ الدَّرَّاجَةِ",
    translation: "Hobiku adalah bersepeda.",
    tier: 1,
    patternLabel: "Mubtada' + Khabar Idhafah",
  },
  {
    id: "jisr-20",
    words: ["هِوَايَةُ", "الطَّالِبِ", "السِّبَاحَةُ"],
    arabic: "هِوَايَةُ الطَّالِبِ السِّبَاحَةُ",
    translation: "Hobi siswa itu adalah berenang.",
    tier: 1,
    patternLabel: "Mubtada' Idhafah + Khabar",
  },
  {
    id: "jisr-21",
    words: ["السَّاعَةُ", "السَّابِعَةُ", "صَبَاحًا"],
    arabic: "السَّاعَةُ السَّابِعَةُ صَبَاحًا",
    translation: "Pukul tujuh pagi.",
    tier: 1,
    patternLabel: "Jumlah Ismiyah + Waktu",
  },
  {
    id: "jisr-22",
    words: ["الطَّالِبُ", "نَشِيطٌ", "جِدًّا"],
    arabic: "الطَّالِبُ نَشِيطٌ جِدًّا",
    translation: "Siswa itu sangat rajin.",
    tier: 1,
    patternLabel: "Mubtada' + Khabar",
  },
  {
    id: "jisr-23",
    words: ["الْقِرَاءَةُ", "مُفِيدَةٌ", "لِلْعَقْلِ"],
    arabic: "الْقِرَاءَةُ مُفِيدَةٌ لِلْعَقْلِ",
    translation: "Membaca itu bermanfaat bagi akal.",
    tier: 1,
    patternLabel: "Mubtada' + Khabar + Jar Majrur",
  },
  {
    id: "jisr-24",
    words: ["الْمَكْتَبَةُ", "وَاسِعَةٌ", "وَنَظِيفَةٌ"],
    arabic: "الْمَكْتَبَةُ وَاسِعَةٌ وَنَظِيفَةٌ",
    translation: "Perpustakaan itu luas dan bersih.",
    tier: 1,
    patternLabel: "Mubtada' + Khabar + 'Athaf",
  },

  // ── TINGKAT 2 (24 kalimat · 4 kata · Huruf Jar/Zharaf, Idhafah, & Na'at–Man'ut) ──
  {
    id: "jisr-25",
    words: ["أُحِبُّ", "الْقِرَاءَةَ", "فِي", "الْمَكْتَبَةِ"],
    arabic: "أُحِبُّ الْقِرَاءَةَ فِي الْمَكْتَبَةِ",
    translation: "Aku suka membaca di perpustakaan.",
    tier: 2,
    patternLabel: "Huruf Jar + Majrur",
  },
  {
    id: "jisr-26",
    words: ["أَذْهَبُ", "إِلَى", "الْمَدْرَسَةِ", "صَبَاحًا"],
    arabic: "أَذْهَبُ إِلَى الْمَدْرَسَةِ صَبَاحًا",
    translation: "Aku pergi ke sekolah pada pagi hari.",
    tier: 2,
    patternLabel: "Huruf Jar + Keterangan Waktu",
  },
  {
    id: "jisr-27",
    words: ["يَلْعَبُ", "الطَّالِبُ", "فِي", "الْمَلْعَبِ"],
    arabic: "يَلْعَبُ الطَّالِبُ فِي الْمَلْعَبِ",
    translation: "Siswa itu bermain di lapangan.",
    tier: 2,
    patternLabel: "Huruf Jar + Majrur",
  },
  {
    id: "jisr-28",
    words: ["تَسْبَحُ", "سَلْمَى", "فِي", "الْمَسْبَحِ"],
    arabic: "تَسْبَحُ سَلْمَى فِي الْمَسْبَحِ",
    translation: "Salma berenang di kolam renang.",
    tier: 2,
    patternLabel: "Huruf Jar + Majrur",
  },
  {
    id: "jisr-29",
    words: ["يَجْلِسُ", "زَيْدٌ", "عَلَى", "الْكُرْسِيِّ"],
    arabic: "يَجْلِسُ زَيْدٌ عَلَى الْكُرْسِيِّ",
    translation: "Zaid duduk di atas kursi.",
    tier: 2,
    patternLabel: "Huruf Jar + Majrur",
  },
  {
    id: "jisr-30",
    words: ["أَضَعُ", "الْكِتَابَ", "عَلَى", "الْمَكْتَبِ"],
    arabic: "أَضَعُ الْكِتَابَ عَلَى الْمَكْتَبِ",
    translation: "Aku meletakkan buku di atas meja.",
    tier: 2,
    patternLabel: "Huruf Jar + Majrur",
  },
  {
    id: "jisr-31",
    words: ["أُسَافِرُ", "مَعَ", "أُسْرَتِي", "صَبَاحًا"],
    arabic: "أُسَافِرُ مَعَ أُسْرَتِي صَبَاحًا",
    translation: "Aku bepergian bersama keluargaku pada pagi hari.",
    tier: 2,
    patternLabel: "Zharaf مَعَ + Waktu",
  },
  {
    id: "jisr-32",
    words: ["يَدْرُسُ", "أَحْمَدُ", "مَعَ", "صَدِيقِهِ"],
    arabic: "يَدْرُسُ أَحْمَدُ مَعَ صَدِيقِهِ",
    translation: "Ahmad belajar bersama temannya.",
    tier: 2,
    patternLabel: "Zharaf مَعَ + Mudhaf Ilaih",
  },
  {
    id: "jisr-33",
    words: ["يَرْجِعُ", "الْأَبُ", "مِنَ", "الْعَمَلِ"],
    arabic: "يَرْجِعُ الْأَبُ مِنَ الْعَمَلِ",
    translation: "Ayah pulang dari tempat kerja.",
    tier: 2,
    patternLabel: "Huruf Jar + Majrur",
  },
  {
    id: "jisr-34",
    words: ["تَطْبُخُ", "الْأُمُّ", "فِي", "الْمَطْبَخِ"],
    arabic: "تَطْبُخُ الْأُمُّ فِي الْمَطْبَخِ",
    translation: "Ibu memasak di dapur.",
    tier: 2,
    patternLabel: "Huruf Jar + Majrur",
  },
  {
    id: "jisr-35",
    words: ["أَشْرَبُ", "الْمَاءَ", "عِنْدَ", "الْفُطُورِ"],
    arabic: "أَشْرَبُ الْمَاءَ عِنْدَ الْفُطُورِ",
    translation: "Aku minum air saat sarapan.",
    tier: 2,
    patternLabel: "Zharaf + Mudhaf Ilaih",
  },
  {
    id: "jisr-36",
    words: ["يَسْتَيْقِظُ", "الطَّالِبُ", "قَبْلَ", "الْفَجْرِ"],
    arabic: "يَسْتَيْقِظُ الطَّالِبُ قَبْلَ الْفَجْرِ",
    translation: "Siswa itu bangun sebelum Subuh.",
    tier: 2,
    patternLabel: "Zharaf Waktu + Mudhaf Ilaih",
  },
  {
    id: "jisr-37",
    words: ["أَقْرَأُ", "قِصَّةً", "جَمِيلَةً", "لَيْلًا"],
    arabic: "أَقْرَأُ قِصَّةً جَمِيلَةً لَيْلًا",
    translation: "Aku membaca cerita yang indah pada malam hari.",
    tier: 2,
    patternLabel: "Na'at + Man'ut",
  },
  {
    id: "jisr-38",
    words: ["يَكْتُبُ", "زَيْدٌ", "الْوَاجِبَ", "الْمَنْزِلِيَّ"],
    arabic: "يَكْتُبُ زَيْدٌ الْوَاجِبَ الْمَنْزِلِيَّ",
    translation: "Zaid menulis pekerjaan rumah.",
    tier: 2,
    patternLabel: "Na'at + Man'ut",
  },
  {
    id: "jisr-39",
    words: ["أَرْسُمُ", "مَنْظَرًا", "طَبِيعِيًّا", "جَمِيلًا"],
    arabic: "أَرْسُمُ مَنْظَرًا طَبِيعِيًّا جَمِيلًا",
    translation: "Aku menggambar pemandangan alam yang indah.",
    tier: 2,
    patternLabel: "Na'at + Man'ut",
  },
  {
    id: "jisr-40",
    words: ["تَقْرَأُ", "الطَّالِبَةُ", "الْمُجْتَهِدَةُ", "الْكِتَابَ"],
    arabic: "تَقْرَأُ الطَّالِبَةُ الْمُجْتَهِدَةُ الْكِتَابَ",
    translation: "Siswi yang rajin itu membaca buku.",
    tier: 2,
    patternLabel: "Fa'il + Na'at + Maf'ul",
  },
  {
    id: "jisr-41",
    words: ["يُصَوِّرُ", "الطَّالِبُ", "الْحَدِيقَةَ", "الْجَمِيلَةَ"],
    arabic: "يُصَوِّرُ الطَّالِبُ الْحَدِيقَةَ الْجَمِيلَةَ",
    translation: "Siswa itu memotret taman yang indah.",
    tier: 2,
    patternLabel: "Na'at + Man'ut",
  },
  {
    id: "jisr-42",
    words: ["أُحِبُّ", "الرَّسْمَ", "الْجَمِيلَ", "كَثِيرًا"],
    arabic: "أُحِبُّ الرَّسْمَ الْجَمِيلَ كَثِيرًا",
    translation: "Aku sangat menyukai lukisan yang indah.",
    tier: 2,
    patternLabel: "Na'at + Man'ut",
  },
  {
    id: "jisr-43",
    words: ["أَلْعَبُ", "كُرَةَ", "الْقَدَمِ", "عَصْرًا"],
    arabic: "أَلْعَبُ كُرَةَ الْقَدَمِ عَصْرًا",
    translation: "Aku bermain sepak bola pada sore hari.",
    tier: 2,
    patternLabel: "Idhafah + Keterangan Waktu",
  },
  {
    id: "jisr-44",
    words: ["أُحِبُّ", "رُكُوبَ", "الدَّرَّاجَةِ", "صَبَاحًا"],
    arabic: "أُحِبُّ رُكُوبَ الدَّرَّاجَةِ صَبَاحًا",
    translation: "Aku suka bersepeda pada pagi hari.",
    tier: 2,
    patternLabel: "Idhafah + Keterangan Waktu",
  },
  {
    id: "jisr-45",
    words: ["يَقْرَأُ", "الطَّالِبُ", "كِتَابَ", "التَّارِيخِ"],
    arabic: "يَقْرَأُ الطَّالِبُ كِتَابَ التَّارِيخِ",
    translation: "Siswa itu membaca buku sejarah.",
    tier: 2,
    patternLabel: "Idhafah (Mudhaf + Mudhaf Ilaih)",
  },
  {
    id: "jisr-46",
    words: ["أَكْتُبُ", "بِقَلَمِ", "الْخَطِّ", "الْجَدِيدِ"],
    arabic: "أَكْتُبُ بِقَلَمِ الْخَطِّ الْجَدِيدِ",
    translation: "Aku menulis dengan pena kaligrafi baru.",
    tier: 2,
    patternLabel: "Idhafah + Na'at Majrur",
  },
  {
    id: "jisr-47",
    words: ["أَقْرَأُ", "فِي", "وَقْتِ", "الْفَرَاغِ"],
    arabic: "أَقْرَأُ فِي وَقْتِ الْفَرَاغِ",
    translation: "Aku membaca pada waktu luang.",
    tier: 2,
    patternLabel: "Huruf Jar + Idhafah",
  },
  {
    id: "jisr-48",
    words: ["أَصْطَادُ", "السَّمَكَ", "يَوْمَ", "الْعُطْلَةِ"],
    arabic: "أَصْطَادُ السَّمَكَ يَوْمَ الْعُطْلَةِ",
    translation: "Aku memancing ikan pada hari libur.",
    tier: 2,
    patternLabel: "Zharaf + Idhafah",
  },

  // ── TINGKAT 3 (24 kalimat · 4–5 kata · 'Athaf وَ/ثُمَّ, Taukid إِنَّ, Tujuan كَيْ/لِـ) ──
  {
    id: "jisr-49",
    words: ["يُحِبُّ", "زَيْدٌ", "الْقِرَاءَةَ", "وَالْكِتَابَةَ"],
    arabic: "يُحِبُّ زَيْدٌ الْقِرَاءَةَ وَالْكِتَابَةَ",
    translation: "Zaid menyukai membaca dan menulis.",
    tier: 3,
    patternLabel: "Huruf 'Athaf وَ",
  },
  {
    id: "jisr-50",
    words: ["أُحِبُّ", "الرَّسْمَ", "وَالتَّصْوِيرَ", "كَثِيرًا"],
    arabic: "أُحِبُّ الرَّسْمَ وَالتَّصْوِيرَ كَثِيرًا",
    translation: "Aku sangat menyukai menggambar dan fotografi.",
    tier: 3,
    patternLabel: "Huruf 'Athaf وَ",
  },
  {
    id: "jisr-51",
    words: ["يَسْبَحُ", "خَالِدٌ", "وَيَلْعَبُ", "فِي", "الْعُطْلَةِ"],
    arabic: "يَسْبَحُ خَالِدٌ وَيَلْعَبُ فِي الْعُطْلَةِ",
    translation: "Khalid berenang dan bermain pada hari libur.",
    tier: 3,
    patternLabel: "Huruf 'Athaf وَ + Jar Majrur",
  },
  {
    id: "jisr-52",
    words: ["أَقْرَأُ", "الْكِتَابَ", "ثُمَّ", "أَكْتُبُ", "الْمُلَخَّصَ"],
    arabic: "أَقْرَأُ الْكِتَابَ ثُمَّ أَكْتُبُ الْمُلَخَّصَ",
    translation: "Aku membaca buku kemudian menulis ringkasan.",
    tier: 3,
    patternLabel: "Huruf 'Athaf ثُمَّ",
  },
  {
    id: "jisr-53",
    words: ["أَسْتَيْقِظُ", "مُبَكِّرًا", "ثُمَّ", "أُصَلِّي", "الْفَجْرَ"],
    arabic: "أَسْتَيْقِظُ مُبَكِّرًا ثُمَّ أُصَلِّي الْفَجْرَ",
    translation: "Aku bangun pagi kemudian menunaikan salat Subuh.",
    tier: 3,
    patternLabel: "Huruf 'Athaf ثُمَّ",
  },
  {
    id: "jisr-54",
    words: ["أَتَنَاوَلُ", "الْفُطُورَ", "ثُمَّ", "أَذْهَبُ", "لِلْمَدْرَسَةِ"],
    arabic: "أَتَنَاوَلُ الْفُطُورَ ثُمَّ أَذْهَبُ لِلْمَدْرَسَةِ",
    translation: "Aku menyantap sarapan kemudian pergi ke sekolah.",
    tier: 3,
    patternLabel: "Huruf 'Athaf ثُمَّ",
  },
  {
    id: "jisr-55",
    words: ["يَدْرُسُ", "الطَّالِبُ", "ثُمَّ", "يُرَاجِعُ", "الدَّرْسَ"],
    arabic: "يَدْرُسُ الطَّالِبُ ثُمَّ يُرَاجِعُ الدَّرْسَ",
    translation: "Siswa itu belajar kemudian mengulang pelajaran.",
    tier: 3,
    patternLabel: "Huruf 'Athaf ثُمَّ",
  },
  {
    id: "jisr-56",
    words: ["تَطْبُخُ", "الْأُمُّ", "الطَّعَامَ", "ثُمَّ", "تُقَدِّمُهُ"],
    arabic: "تَطْبُخُ الْأُمُّ الطَّعَامَ ثُمَّ تُقَدِّمُهُ",
    translation: "Ibu memasak makanan kemudian menyajikannya.",
    tier: 3,
    patternLabel: "Huruf 'Athaf ثُمَّ",
  },
  {
    id: "jisr-57",
    words: ["إِنَّ", "الْقِرَاءَةَ", "مُفِيدَةٌ", "لِلْعَقْلِ"],
    arabic: "إِنَّ الْقِرَاءَةَ مُفِيدَةٌ لِلْعَقْلِ",
    translation: "Sesungguhnya membaca itu bermanfaat bagi akal.",
    tier: 3,
    patternLabel: "Huruf Taukid إِنَّ",
  },
  {
    id: "jisr-58",
    words: ["إِنَّ", "السِّبَاحَةَ", "رِيَاضَةٌ", "مُمْتِعَةٌ"],
    arabic: "إِنَّ السِّبَاحَةَ رِيَاضَةٌ مُمْتِعَةٌ",
    translation: "Sesungguhnya berenang itu olahraga yang menyenangkan.",
    tier: 3,
    patternLabel: "Huruf Taukid إِنَّ",
  },
  {
    id: "jisr-59",
    words: ["إِنَّ", "الْكِتَابَةَ", "تُنَمِّي", "الذَّكَاءَ"],
    arabic: "إِنَّ الْكِتَابَةَ تُنَمِّي الذَّكَاءَ",
    translation: "Sesungguhnya menulis itu menumbuhkan kecerdasan.",
    tier: 3,
    patternLabel: "Huruf Taukid إِنَّ",
  },
  {
    id: "jisr-60",
    words: ["إِنَّ", "الْوَقْتَ", "ثَمِينٌ", "جِدًّا"],
    arabic: "إِنَّ الْوَقْتَ ثَمِينٌ جِدًّا",
    translation: "Sesungguhnya waktu itu sangat berharga.",
    tier: 3,
    patternLabel: "Huruf Taukid إِنَّ",
  },
  {
    id: "jisr-61",
    words: ["إِنَّ", "الطَّالِبَ", "الْمُجْتَهِدَ", "نَاجِحٌ"],
    arabic: "إِنَّ الطَّالِبَ الْمُجْتَهِدَ نَاجِحٌ",
    translation: "Sesungguhnya siswa yang rajin itu berhasil.",
    tier: 3,
    patternLabel: "Taukid إِنَّ + Na'at",
  },
  {
    id: "jisr-62",
    words: ["إِنَّ", "السَّفَرَ", "يَزِيدُ", "الْخِبْرَةَ", "دَائِمًا"],
    arabic: "إِنَّ السَّفَرَ يَزِيدُ الْخِبْرَةَ دَائِمًا",
    translation: "Sesungguhnya bepergian itu selalu menambah pengalaman.",
    tier: 3,
    patternLabel: "Huruf Taukid إِنَّ",
  },
  {
    id: "jisr-63",
    words: ["إِنَّ", "التَّصْوِيرَ", "فَنٌّ", "جَمِيلٌ", "جِدًّا"],
    arabic: "إِنَّ التَّصْوِيرَ فَنٌّ جَمِيلٌ جِدًّا",
    translation: "Sesungguhnya fotografi itu seni yang sangat indah.",
    tier: 3,
    patternLabel: "Taukid إِنَّ + Na'at",
  },
  {
    id: "jisr-64",
    words: ["إِنَّ", "الطَّبْخَ", "مَهَارَةٌ", "مُهِمَّةٌ", "لِلْحَيَاةِ"],
    arabic: "إِنَّ الطَّبْخَ مَهَارَةٌ مُهِمَّةٌ لِلْحَيَاةِ",
    translation: "Sesungguhnya memasak itu keterampilan penting bagi kehidupan.",
    tier: 3,
    patternLabel: "Taukid إِنَّ + Jar Majrur",
  },
  {
    id: "jisr-65",
    words: ["أَقْرَأُ", "الْكِتَابَ", "كَيْ", "أَفْهَمَ", "الدَّرْسَ"],
    arabic: "أَقْرَأُ الْكِتَابَ كَيْ أَفْهَمَ الدَّرْسَ",
    translation: "Aku membaca buku agar dapat memahami pelajaran.",
    tier: 3,
    patternLabel: "Huruf Nashab كَيْ",
  },
  {
    id: "jisr-66",
    words: ["أَزُورُ", "الْمَكْتَبَةَ", "كَيْ", "أَقْرَأَ", "الْقِصَصَ"],
    arabic: "أَزُورُ الْمَكْتَبَةَ كَيْ أَقْرَأَ الْقِصَصَ",
    translation: "Aku mengunjungi perpustakaan agar dapat membaca cerita-cerita.",
    tier: 3,
    patternLabel: "Huruf Nashab كَيْ",
  },
  {
    id: "jisr-67",
    words: ["أَتَدَرَّبُ", "كُلَّ", "يَوْمٍ", "كَيْ", "أَنْجَحَ"],
    arabic: "أَتَدَرَّبُ كُلَّ يَوْمٍ كَيْ أَنْجَحَ",
    translation: "Aku berlatih setiap hari agar dapat berhasil.",
    tier: 3,
    patternLabel: "Huruf Nashab كَيْ",
  },
  {
    id: "jisr-68",
    words: ["يَسْبَحُ", "أَحْمَدُ", "كَيْ", "يُقَوِّيَ", "جِسْمَهُ"],
    arabic: "يَسْبَحُ أَحْمَدُ كَيْ يُقَوِّيَ جِسْمَهُ",
    translation: "Ahmad berenang agar dapat menguatkan tubuhnya.",
    tier: 3,
    patternLabel: "Huruf Nashab كَيْ",
  },
  {
    id: "jisr-69",
    words: ["أَرْكَبُ", "الدَّرَّاجَةَ", "كَيْ", "أَصِلَ", "مُبَكِّرًا"],
    arabic: "أَرْكَبُ الدَّرَّاجَةَ كَيْ أَصِلَ مُبَكِّرًا",
    translation: "Aku mengendarai sepeda agar dapat tiba lebih awal.",
    tier: 3,
    patternLabel: "Huruf Nashab كَيْ",
  },
  {
    id: "jisr-70",
    words: ["أَذْهَبُ", "إِلَى", "الْمَدْرَسَةِ", "لِأَتَعَلَّمَ", "الْعَرَبِيَّةَ"],
    arabic: "أَذْهَبُ إِلَى الْمَدْرَسَةِ لِأَتَعَلَّمَ الْعَرَبِيَّةَ",
    translation: "Aku pergi ke sekolah untuk belajar bahasa Arab.",
    tier: 3,
    patternLabel: "Lam Ta'lil لِـ (Tujuan)",
  },
  {
    id: "jisr-71",
    words: ["أَفْتَحُ", "الْمُعْجَمَ", "لِأَبْحَثَ", "عَنِ", "الْمَعْنَى"],
    arabic: "أَفْتَحُ الْمُعْجَمَ لِأَبْحَثَ عَنِ الْمَعْنَى",
    translation: "Aku membuka kamus untuk mencari makna.",
    tier: 3,
    patternLabel: "Lam Ta'lil لِـ (Tujuan)",
  },
  {
    id: "jisr-72",
    words: ["أَجْلِسُ", "فِي", "الْغُرْفَةِ", "لِأُرَاجِعَ", "دُرُوسِي"],
    arabic: "أَجْلِسُ فِي الْغُرْفَةِ لِأُرَاجِعَ دُرُوسِي",
    translation: "Aku duduk di kamar untuk mengulang pelajaran-pelajaranku.",
    tier: 3,
    patternLabel: "Lam Ta'lil لِـ (Tujuan)",
  },
];

function shuffleArray<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function readSeenIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SEEN_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set(JISR_SENTENCES.map((s) => s.id));
    return parsed.filter((id): id is string => typeof id === "string" && validIds.has(id));
  } catch {
    return [];
  }
}

function writeSeenIds(ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Abaikan bila localStorage penuh atau tidak tersedia
  }
}

/**
 * Mengambil `count` kalimat dari tumpukan kartu anti-berulang (non-repeating deck).
 * Seluruh 72 kalimat dipastikan muncul sebelum tumpukan diacak ulang dari awal.
 */
export function drawNonRepeatingSentences(count: number): JisrSentence[] {
  const safeCount = Math.max(1, Math.min(count, JISR_SENTENCES.length));
  const seenSet = new Set(readSeenIds());
  const unseen = JISR_SENTENCES.filter((s) => !seenSet.has(s.id));

  if (unseen.length >= safeCount) {
    const picked = shuffleArray(unseen).slice(0, safeCount);
    const nextSeen = [...seenSet, ...picked.map((s) => s.id)];
    writeSeenIds(nextSeen.length >= JISR_SENTENCES.length ? [] : nextSeen);
    return picked;
  }

  // Ambil seluruh sisa kalimat yang belum pernah muncul terlebih dahulu, lalu acak ulang siklus baru
  const firstBatch = shuffleArray(unseen);
  const pickedIds = new Set(firstBatch.map((s) => s.id));
  const freshPool = shuffleArray(JISR_SENTENCES.filter((s) => !pickedIds.has(s.id)));
  const needed = safeCount - firstBatch.length;
  const secondBatch = freshPool.slice(0, needed);

  // Siklus baru menyimpan ID yang diambil pada putaran baru agar tidak langsung terulang
  writeSeenIds(secondBatch.map((s) => s.id));
  return [...firstBatch, ...secondBatch];
}

export function getSeenJisrCount(): number {
  return readSeenIds().length;
}
