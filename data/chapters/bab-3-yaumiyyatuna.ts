import { ChapterData } from "./types";

export const bab3Yaumiyyatuna: ChapterData = {
  id: "bab-3-yaumiyyatuna",
  number: 3,
  slug: "yaumiyyatuna",
  titleLatin: "Yaumiyyatuna",
  titleArabic: "اليَوْمِيَّاتُ",
  meaning: "Keseharian Kita",
  description:
    "Mengenal kosakata aktivitas harian dari bangun tidur hingga tidur kembali lengkap dengan audio pelafalan serta 10 tingkat pola kalimat (At-Tarakib) untuk menceritakan rutinitas sehari-hari.",
  status: "active",
  accentColor: "#D8633C",
  mufrodat: [
    {
      id: "yaumiyyat-01",
      arabic: "أَسْتَيْقِظُ",
      transliteration: "Astaiqidzhu",
      meaning: "Aku bangun",
      emoji: "🌅",
      audioPath: "/audio/yaumiyyat_01.mp3",
    },
    {
      id: "yaumiyyat-02",
      arabic: "أَتَوَضَّأُ",
      transliteration: "Atawadhdha'u",
      meaning: "Aku berwudhu",
      emoji: "💧",
      audioPath: "/audio/yaumiyyat_02.mp3",
    },
    {
      id: "yaumiyyat-03",
      arabic: "أُصَلِّي",
      transliteration: "Ushalli",
      meaning: "Aku shalat",
      emoji: "🕌",
      audioPath: "/audio/yaumiyyat_03.mp3",
    },
    {
      id: "yaumiyyat-04",
      arabic: "أَسْتَحِمُّ",
      transliteration: "Astahimmu",
      meaning: "Aku mandi",
      emoji: "🚿",
      audioPath: "/audio/yaumiyyat_04.mp3",
    },
    {
      id: "yaumiyyat-05",
      arabic: "أَرْتَدِي",
      transliteration: "Artadi",
      meaning: "Aku memakai",
      emoji: "👕",
      audioPath: "/audio/yaumiyyat_05.mp3",
    },
    {
      id: "yaumiyyat-06",
      arabic: "أَتَنَاوَلُ",
      transliteration: "Atanawalu",
      meaning: "Aku menyantap",
      emoji: "🍽️",
      audioPath: "/audio/yaumiyyat_06.mp3",
    },
    {
      id: "yaumiyyat-07",
      arabic: "الْفُطُورُ",
      transliteration: "Al-Futhuru",
      meaning: "Sarapan",
      emoji: "🥐",
      audioPath: "/audio/yaumiyyat_07.mp3",
    },
    {
      id: "yaumiyyat-08",
      arabic: "الْغَدَاءُ",
      transliteration: "Al-Ghada'u",
      meaning: "Makan siang",
      emoji: "🍛",
      audioPath: "/audio/yaumiyyat_08.mp3",
    },
    {
      id: "yaumiyyat-09",
      arabic: "الْعَشَاءُ",
      transliteration: "Al-'Asya'u",
      meaning: "Makan malam",
      emoji: "🍲",
      audioPath: "/audio/yaumiyyat_09.mp3",
    },
    {
      id: "yaumiyyat-10",
      arabic: "الْحَافِلَةُ",
      transliteration: "Al-Hafilatu",
      meaning: "Bus",
      emoji: "🚌",
      audioPath: "/audio/yaumiyyat_10.mp3",
    },
    {
      id: "yaumiyyat-11",
      arabic: "الْفَصْلُ",
      transliteration: "Al-Fashlu",
      meaning: "Kelas",
      emoji: "🏫",
      audioPath: "/audio/yaumiyyat_11.mp3",
    },
    {
      id: "yaumiyyat-12",
      arabic: "أَرْجِعُ",
      transliteration: "Arji'u",
      meaning: "Aku pulang",
      emoji: "🏠",
      audioPath: "/audio/yaumiyyat_12.mp3",
    },
    {
      id: "yaumiyyat-13",
      arabic: "أَسْتَرِيحُ",
      transliteration: "Astarihu",
      meaning: "Aku beristirahat",
      emoji: "🛋️",
      audioPath: "/audio/yaumiyyat_13.mp3",
    },
    {
      id: "yaumiyyat-14",
      arabic: "أُذَاكِرُ",
      transliteration: "Udzakiru",
      meaning: "Aku mengulang pelajaran",
      emoji: "📖",
      audioPath: "/audio/yaumiyyat_14.mp3",
    },
    {
      id: "yaumiyyat-15",
      arabic: "الْوَاجِبُ",
      transliteration: "Al-Wajibu",
      meaning: "Tugas / PR",
      emoji: "📝",
      audioPath: "/audio/yaumiyyat_15.mp3",
    },
    {
      id: "yaumiyyat-16",
      arabic: "أَنَامُ",
      transliteration: "Anamu",
      meaning: "Aku tidur",
      emoji: "🛌",
      audioPath: "/audio/yaumiyyat_16.mp3",
    },
  ],
  patterns: [
    {
      id: "y-pat-01",
      level: 1,
      title: "Kata Tanya Aktivitas (مَاذَا)",
      sentenceArabic: "مَاذَا تَتَنَاوَلُ فِي الْفُطُورِ؟",
      sentenceMeaning: "Apa yang kamu santap saat sarapan?",
      tokens: [
        {
          arabic: "مَاذَا",
          role: "Kata Tanya",
          tone: "plum",
          explanation:
            "Kata tanya bermakna 'apa yang' yang lazim digunakan tepat di depan kata kerja untuk menanyakan sasaran suatu aktivitas.",
        },
        {
          arabic: "تَتَنَاوَلُ",
          role: "Fi'il + Pelaku",
          tone: "lapis",
          explanation:
            "Kata kerja bermakna 'kamu (lk) menyantap', dengan pelaku 'kamu' tersembunyi di dalamnya (ditandai awalan تَـ). Huruf akhirnya berharakat dhammah (ـُ).",
        },
        {
          arabic: "فِي",
          role: "Huruf Jar",
          tone: "plum",
          explanation:
            "Kata depan bermakna 'pada / saat' yang mengantar keterangan waktu makan dan membuat kata benda sesudahnya berharakat kasrah.",
        },
        {
          arabic: "الْفُطُورِ",
          role: "Isim Majrur",
          tone: "terracotta",
          explanation:
            "Kata benda bermakna 'sarapan'. Karena didahului huruf jar فِي, huruf akhirnya wajib berharakat kasrah (ـِ).",
        },
      ],
      usageContext:
        "Pola ini digunakan ketika kita ingin menanyakan menu makanan, kegiatan, atau sesuatu yang dikerjakan seseorang pada waktu tertentu.",
      examples: [
        {
          arabic: "مَاذَا تَتَنَاوَلُ فِي الْفُطُورِ؟",
          transliteration: "Madza tatanawalu fil-futhuri?",
          meaning: "Apa yang kamu santap saat sarapan?",
        },
      ],
    },
    {
      id: "y-pat-02",
      level: 2,
      title: "Kata Tanya Cara (كَيْفَ)",
      sentenceArabic: "كَيْفَ تَذْهَبُ إِلَى الْمَدْرَسَةِ؟",
      sentenceMeaning: "Bagaimana kamu pergi ke sekolah?",
      tokens: [
        {
          arabic: "كَيْفَ",
          role: "Kata Tanya Cara",
          tone: "plum",
          explanation:
            "Kata tanya bermakna 'bagaimana' untuk menanyakan cara, keadaan, atau sarana yang digunakan dalam suatu kegiatan.",
        },
        {
          arabic: "تَذْهَبُ",
          role: "Fi'il + Pelaku",
          tone: "lapis",
          explanation:
            "Kata kerja bermakna 'kamu (lk) pergi', dengan pelaku 'kamu' tersembunyi di dalamnya (awalan تَـ). Huruf akhirnya berharakat dhammah (ـُ).",
        },
        {
          arabic: "إِلَى",
          role: "Huruf Jar",
          tone: "plum",
          explanation:
            "Kata depan bermakna 'ke' yang menunjukkan arah tujuan perjalanan dan membuat kata benda sesudahnya berharakat kasrah.",
        },
        {
          arabic: "الْمَدْرَسَةِ",
          role: "Isim Majrur",
          tone: "terracotta",
          explanation:
            "Tempat tujuan yang dituju, yaitu sekolah. Karena berada tepat setelah إِلَى, huruf akhirnya berharakat kasrah (ـِ).",
        },
      ],
      usageContext:
        "Pola ini dipakai untuk menanyakan sarana transportasi atau cara seseorang berangkat menuju sekolah maupun tempat kegiatan lainnya.",
      examples: [
        {
          arabic: "كَيْفَ تَذْهَبُ إِلَى الْمَدْرَسَةِ؟",
          transliteration: "Kaifa tadzhabu ilal-madrasati?",
          meaning: "Bagaimana kamu pergi ke sekolah?",
        },
      ],
    },
    {
      id: "y-pat-03",
      level: 3,
      title: "Huruf Jar Sarana (بِـ)",
      sentenceArabic: "أَذْهَبُ إِلَى الْمَدْرَسَةِ بِالْحَافِلَةِ.",
      sentenceMeaning: "Aku pergi ke sekolah dengan bus.",
      tokens: [
        {
          arabic: "أَذْهَبُ",
          role: "Fi'il + Pelaku",
          tone: "lapis",
          explanation:
            "Kata kerja bermakna 'aku pergi', dengan pelaku 'aku' tersembunyi di dalamnya (ditandai awalan أَ). Huruf akhirnya dhammah (ـُ).",
        },
        {
          arabic: "إِلَى",
          role: "Huruf Jar",
          tone: "plum",
          explanation:
            "Kata depan bermakna 'ke' untuk menerangkan arah tujuan perjalanan.",
        },
        {
          arabic: "الْمَدْرَسَةِ",
          role: "Isim Majrur",
          tone: "terracotta",
          explanation:
            "Kata benda bermakna 'sekolah' yang menjadi tujuan. Karena didahului إِلَى, huruf akhirnya berharakat kasrah (ـِ).",
        },
        {
          arabic: "بِالْحَافِلَةِ",
          role: "Jar & Majrur (Sarana)",
          tone: "brass",
          explanation:
            "Gabungan huruf jar بِـ ('dengan / naik') yang ditulis menyambung dengan kata الْحَافِلَةِ ('bus'). Karena didahului huruf jar بِـ, huruf akhirnya berharakat kasrah (ـِ).",
        },
      ],
      usageContext:
        "Pola ini merupakan jawaban langsung untuk pertanyaan كَيْفَ saat kita ingin menyebutkan kendaraan atau alat yang dipakai dalam aktivitas harian.",
      examples: [
        {
          arabic: "أَذْهَبُ إِلَى الْمَدْرَسَةِ بِالْحَافِلَةِ.",
          transliteration: "Adzhabu ilal-madrasati bil-hafilati.",
          meaning: "Aku pergi ke sekolah dengan bus.",
        },
      ],
    },
    {
      id: "y-pat-04",
      level: 4,
      title: "Kata Tanya Tempat (أَيْنَ)",
      sentenceArabic: "أَيْنَ تَتَنَاوَلُ الْغَدَاءَ؟",
      sentenceMeaning: "Di mana kamu makan siang?",
      tokens: [
        {
          arabic: "أَيْنَ",
          role: "Kata Tanya Tempat",
          tone: "plum",
          explanation:
            "Kata tanya bermakna 'di mana' yang digunakan khusus untuk menanyakan lokasi terjadinya suatu aktivitas.",
        },
        {
          arabic: "تَتَنَاوَلُ",
          role: "Fi'il + Pelaku",
          tone: "lapis",
          explanation:
            "Kata kerja bermakna 'kamu (lk) menyantap', dengan pelaku 'kamu' tersembunyi di dalamnya. Huruf akhirnya berharakat dhammah (ـُ).",
        },
        {
          arabic: "الْغَدَاءَ",
          role: "Maf'ul Bih",
          tone: "terracotta",
          explanation:
            "Kata benda bermakna 'makan siang' yang menjadi sasaran pekerjaan menyantap. Sebagai Maf'ul Bih, huruf akhirnya berharakat fathah (ـَ).",
        },
      ],
      usageContext:
        "Pola ini digunakan ketika kita ingin menanyakan tempat berlangsungnya kegiatan sehari-hari, seperti tempat makan siang, belajar, atau beristirahat.",
      examples: [
        {
          arabic: "أَيْنَ تَتَنَاوَلُ الْغَدَاءَ؟",
          transliteration: "Aina tatanawalul-ghada'a?",
          meaning: "Di mana kamu makan siang?",
        },
      ],
    },
    {
      id: "y-pat-05",
      level: 5,
      title: "Huruf 'Athaf Berjeda (ثُمَّ)",
      sentenceArabic: "أَتَوَضَّأُ ثُمَّ أُصَلِّي الصُّبْحَ.",
      sentenceMeaning: "Aku berwudhu, kemudian shalat Subuh.",
      tokens: [
        {
          arabic: "أَتَوَضَّأُ",
          role: "Fi'il + Pelaku",
          tone: "lapis",
          explanation:
            "Kata kerja pertama bermakna 'aku berwudhu', dengan pelaku 'aku' tersembunyi di dalamnya (awalan أَ). Huruf akhirnya berharakat dhammah (ـُ).",
        },
        {
          arabic: "ثُمَّ",
          role: "Huruf 'Athaf (Kemudian)",
          tone: "plum",
          explanation:
            "Kata penghubung bermakna 'kemudian' yang menyatakan urutan pekerjaan secara bertahap dengan jeda waktu singkat di antara keduanya.",
        },
        {
          arabic: "أُصَلِّي",
          role: "Fi'il Ma'thuf + Pelaku",
          tone: "lapis",
          explanation:
            "Kata kerja kedua bermakna 'aku shalat', dengan pelaku 'aku' tersembunyi di dalamnya (awalan أُ). Karena berakhiran huruf Ya' (ي), tanda dhammahnya tersimpan halus agar mudah diucapkan.",
        },
        {
          arabic: "الصُّبْحَ",
          role: "Maf'ul Bih",
          tone: "terracotta",
          explanation:
            "Menyebutkan shalat yang dikerjakan, yaitu shalat Subuh. Sebagai sasaran kata kerja أُصَلِّي, huruf akhirnya berharakat fathah (ـَ).",
        },
      ],
      usageContext:
        "Pola ini sangat tepat untuk merangkai urutan rutinitas harian yang berlangsung berurutan dengan jeda waktu antara satu kegiatan dan kegiatan berikutnya.",
      examples: [
        {
          arabic: "أَتَوَضَّأُ ثُمَّ أُصَلِّي الصُّبْحَ.",
          transliteration: "Atawadhdha'u tsumma ushallish-shubha.",
          meaning: "Aku berwudhu, kemudian shalat Subuh.",
        },
      ],
    },
    {
      id: "y-pat-06",
      level: 6,
      title: "Huruf 'Athaf Langsung (فَـ)",
      sentenceArabic: "أَرْجِعُ إِلَى الْبَيْتِ فَأَسْتَرِيحُ.",
      sentenceMeaning: "Aku pulang ke rumah lalu langsung beristirahat.",
      tokens: [
        {
          arabic: "أَرْجِعُ",
          role: "Fi'il + Pelaku",
          tone: "lapis",
          explanation:
            "Kata kerja bermakna 'aku pulang / kembali', dengan pelaku 'aku' tersembunyi di dalamnya (awalan أَ). Huruf akhirnya dhammah (ـُ).",
        },
        {
          arabic: "إِلَى",
          role: "Huruf Jar",
          tone: "plum",
          explanation:
            "Kata depan bermakna 'ke' yang mengantar tempat tujuan pulang.",
        },
        {
          arabic: "الْبَيْتِ",
          role: "Isim Majrur",
          tone: "terracotta",
          explanation:
            "Kata benda bermakna 'rumah'. Karena berada setelah huruf jar إِلَى, huruf akhirnya berharakat kasrah (ـِ).",
        },
        {
          arabic: "فَأَسْتَرِيحُ",
          role: "Huruf 'Athaf فَـ + Fi'il",
          tone: "brass",
          explanation:
            "Gabungan huruf فَـ ('lalu langsung') dengan kata kerja أَسْتَرِيحُ ('aku beristirahat'). Berbeda dengan ثُمَّ yang berjeda, فَـ menunjukkan kegiatan kedua segera dilakukan tanpa menunggu lama.",
        },
      ],
      usageContext:
        "Pola ini digunakan ketika kita ingin menceritakan dua kegiatan berurutan yang berlangsung cepat dan langsung bersambung satu sama lain.",
      examples: [
        {
          arabic: "أَرْجِعُ إِلَى الْبَيْتِ فَأَسْتَرِيحُ.",
          transliteration: "Arji'u ilal-baiti fa-astarihu.",
          meaning: "Aku pulang ke rumah lalu langsung beristirahat.",
        },
      ],
    },
    {
      id: "y-pat-07",
      level: 7,
      title: "Huruf Nafi Kebiasaan (لَا)",
      sentenceArabic: "لَا أَنَامُ قَبْلَ الْعَشَاءِ.",
      sentenceMeaning: "Aku tidak tidur sebelum makan malam.",
      tokens: [
        {
          arabic: "لَا",
          role: "Huruf Nafi",
          tone: "plum",
          explanation:
            "Kata penyangkalan bermakna 'tidak' untuk meniadakan kebiasaan atau aktivitas sehari-hari. Huruf ini tidak mengubah harakat akhir kata kerja sesudahnya.",
        },
        {
          arabic: "أَنَامُ",
          role: "Fi'il + Pelaku",
          tone: "lapis",
          explanation:
            "Kata kerja bermakna 'aku tidur', dengan pelaku 'aku' tersembunyi di dalamnya. Karena لَا tidak mengubah harakat, huruf akhirnya tetap dhammah (ـُ).",
        },
        {
          arabic: "قَبْلَ",
          role: "Zharaf Zaman & Mudhaf",
          tone: "brass",
          explanation:
            "Keterangan waktu bermakna 'sebelum' yang selalu berharakat fathah (ـَ) dan disandarkan pada kata benda sesudahnya.",
        },
        {
          arabic: "الْعَشَاءِ",
          role: "Mudhaf Ilaih",
          tone: "terracotta",
          explanation:
            "Kata benda bermakna 'makan malam'. Karena menjadi pelengkap setelah قَبْلَ (Mudhaf Ilaih), huruf akhirnya wajib berharakat kasrah (ـِ).",
        },
      ],
      usageContext:
        "Pola ini digunakan untuk menjelaskan hal-hal yang tidak biasa kita lakukan dalam rutinitas harian, sekaligus melatih pemakaian keterangan waktu 'sebelum' (قَبْلَ).",
      examples: [
        {
          arabic: "لَا أَنَامُ قَبْلَ الْعَشَاءِ.",
          transliteration: "La anamu qablal-'asya'i.",
          meaning: "Aku tidak tidur sebelum makan malam.",
        },
      ],
    },
    {
      id: "y-pat-08",
      level: 8,
      title: "Huruf Nashab Penghubung (أَنْ)",
      sentenceArabic: "أُرِيدُ أَنْ أُذَاكِرَ الدَّرْسَ.",
      sentenceMeaning: "Aku ingin mengulang pelajaran.",
      tokens: [
        {
          arabic: "أُرِيدُ",
          role: "Fi'il + Pelaku",
          tone: "lapis",
          explanation:
            "Kata kerja bermakna 'aku ingin', dengan pelaku 'aku' tersembunyi di dalamnya (awalan أُ). Huruf akhirnya berharakat dhammah (ـُ).",
        },
        {
          arabic: "أَنْ",
          role: "Huruf Nashab",
          tone: "plum",
          explanation:
            "Kata penghubung yang menjembatani dua kata kerja dalam bahasa Arab. Setiap kali أَنْ hadir sebelum kata kerja, harakat akhir kata kerja tersebut berubah menjadi fathah.",
        },
        {
          arabic: "أُذَاكِرَ",
          role: "Fi'il Manshub + Pelaku",
          tone: "lapis",
          explanation:
            "Kata kerja bermakna 'aku mengulang pelajaran'. Perhatikan perubahannya: dari أُذَاكِرُ menjadi أُذَاكِرَ berharakat fathah (ـَ) karena didahului أَنْ.",
        },
        {
          arabic: "الدَّرْسَ",
          role: "Maf'ul Bih",
          tone: "terracotta",
          explanation:
            "Sasaran yang dipelajari kembali, yaitu pelajaran. Sebagai Maf'ul Bih, huruf akhirnya berharakat fathah (ـَ).",
        },
      ],
      usageContext:
        "Pola ini sangat penting ketika kita ingin mengungkapkan keinginan, rencana, atau niat melakukan suatu kegiatan harian menggunakan dua kata kerja sekaligus.",
      examples: [
        {
          arabic: "أُرِيدُ أَنْ أُذَاكِرَ الدَّرْسَ.",
          transliteration: "Uridu an udzakirad-darsa.",
          meaning: "Aku ingin mengulang pelajaran.",
        },
      ],
    },
    {
      id: "y-pat-09",
      level: 9,
      title: "Fi'il Naqish Lampau (كَانَ)",
      sentenceArabic: "كَانَ الْوَاجِبُ سَهْلًا.",
      sentenceMeaning: "Tugas itu tadi mudah.",
      tokens: [
        {
          arabic: "كَانَ",
          role: "Fi'il Naqish (Lampau)",
          tone: "plum",
          explanation:
            "Kata kerja bantu bermakna 'tadi / dahulu adalah' untuk membawa kalimat benda ke waktu lampau. كَانَ membiarkan pokok kalimatnya tetap dhammah, namun mengubah keterangannya menjadi fathah.",
        },
        {
          arabic: "الْوَاجِبُ",
          role: "Isim Kana",
          tone: "lapis",
          explanation:
            "Pokok pembicaraan bermakna 'tugas / PR'. Setelah كَانَ, bagian Isim Kana tetap mempertahankan harakat akhir dhammah (ـُ).",
        },
        {
          arabic: "سَهْلًا",
          role: "Khabar Kana",
          tone: "brass",
          explanation:
            "Kata sifat bermakna 'mudah' yang menerangkan keadaan tugas tadi. Karena menjadi Khabar Kana, harakat akhirnya berubah dari tanwin dhammah (سَهْلٌ) menjadi tanwin fathah (ـًا).",
        },
      ],
      usageContext:
        "Pola ini digunakan ketika kita ingin menceritakan kesan atau keadaan sesuatu yang baru saja terjadi, seperti pelajaran, tugas sekolah, atau suasana kelas hari ini.",
      examples: [
        {
          arabic: "كَانَ الْوَاجِبُ سَهْلًا.",
          transliteration: "Kanal-wajibu sahlan.",
          meaning: "Tugas itu tadi mudah.",
        },
      ],
    },
    {
      id: "y-pat-10",
      level: 10,
      title: "Syarat Kebiasaan (إِذَا)",
      sentenceArabic: "إِذَا انْتَهَى الدَّرْسُ رَجَعْتُ إِلَى الْبَيْتِ.",
      sentenceMeaning: "Apabila pelajaran selesai, aku pulang ke rumah.",
      tokens: [
        {
          arabic: "إِذَا",
          role: "Kata Syarat Waktu",
          tone: "plum",
          explanation:
            "Kata syarat bermakna 'apabila / setiap kali' yang menghubungkan suatu peristiwa yang pasti atau biasa terjadi dengan tindakan lanjutannya.",
        },
        {
          arabic: "انْتَهَى",
          role: "Fi'il Madhi (Syarat)",
          tone: "lapis",
          explanation:
            "Kata kerja bentuk lampau bermakna 'selesai'. Setelah إِذَا, bahasa Arab memakai bentuk Fi'il Madhi untuk menyatakan syarat kebiasaan yang teratur.",
        },
        {
          arabic: "الدَّرْسُ",
          role: "Fa'il",
          tone: "brass",
          explanation:
            "Pokok yang selesai, yaitu pelajaran. Sebagai Fa'il, huruf akhirnya berharakat dhammah (ـُ).",
        },
        {
          arabic: "رَجَعْتُ",
          role: "Jawab Syarat + Pelaku",
          tone: "lapis",
          explanation:
            "Kata kerja lampau bermakna 'aku pulang' sebagai tindakan lanjutan dari syarat tadi. Akhiran ـتُ menunjukkan pelakunya adalah 'aku'.",
        },
        {
          arabic: "إِلَى",
          role: "Huruf Jar",
          tone: "plum",
          explanation:
            "Kata depan bermakna 'ke' yang mengantar arah tujuan pulang.",
        },
        {
          arabic: "الْبَيْتِ",
          role: "Isim Majrur",
          tone: "terracotta",
          explanation:
            "Tempat tujuan pulang, yaitu rumah. Karena didahului huruf jar إِلَى, huruf akhirnya berharakat kasrah (ـِ).",
        },
      ],
      usageContext:
        "Pola ini digunakan untuk menceritakan kebiasaan yang selalu berulang begitu suatu kondisi terpenuhi, membuat cerita harian terdengar lebih matang dan terstruktur.",
      examples: [
        {
          arabic: "إِذَا انْتَهَى الدَّرْسُ رَجَعْتُ إِلَى الْبَيْتِ.",
          transliteration: "Idzantahad-darsu raja'tu ilal-baiti.",
          meaning: "Apabila pelajaran selesai, aku pulang ke rumah.",
        },
      ],
    },
  ],
  quiz: [
    // Indikator 1: Menyusun huruf menjadi kata (2 soal)
    {
      id: "y-q-01",
      indicator: 1,
      indicatorLabel: "Menyusun Huruf",
      prompt: "Susun huruf-huruf berikut menjadi kata yang berarti 'Sarapan':",
      fragments: ["رُ", "اَلْـ", "طُو", "فُ"],
      answer: "الْفُطُورُ",
      hint: "Diawali dengan الْـ lalu huruf Fa', Tha' diikuti Wawu, dan Ra'.",
      energyReward: 15,
    },
    {
      id: "y-q-02",
      indicator: 1,
      indicatorLabel: "Menyusun Huruf",
      prompt: "Susun huruf-huruf berikut menjadi kata yang berarti 'Tugas / PR':",
      fragments: ["بُ", "جِ", "اَلْـ", "وَا"],
      answer: "الْوَاجِبُ",
      hint: "Diawali dengan الْـ lalu huruf Wawu diikuti Alif, Jim, dan Ba'.",
      energyReward: 15,
    },
    // Indikator 2: Menyusun kata acak menjadi kalimat (2 soal)
    {
      id: "y-q-03",
      indicator: 2,
      indicatorLabel: "Menyusun Kalimat",
      prompt: "Susun kata-kata berikut menjadi kalimat 'Aku pergi ke sekolah dengan bus':",
      fragments: ["بِالْحَافِلَةِ", "الْمَدْرَسَةِ", "أَذْهَبُ", "إِلَى"],
      answer: "أَذْهَبُ إِلَى الْمَدْرَسَةِ بِالْحَافِلَةِ",
      hint: "Awali dengan kata kerja أَذْهَبُ lalu arah tujuan إِلَى الْمَدْرَسَةِ.",
      energyReward: 20,
    },
    {
      id: "y-q-04",
      indicator: 2,
      indicatorLabel: "Menyusun Kalimat",
      prompt: "Susun kata-kata berikut menjadi kalimat 'Aku berwudhu, kemudian shalat Subuh':",
      fragments: ["الصُّبْحَ", "ثُمَّ", "أَتَوَضَّأُ", "أُصَلِّي"],
      answer: "أَتَوَضَّأُ ثُمَّ أُصَلِّي الصُّبْحَ",
      hint: "Mulai dengan أَتَوَضَّأُ lalu hubungkan dengan ثُمَّ.",
      energyReward: 20,
    },
    // Indikator 3: Dikte audio (2 soal)
    {
      id: "y-q-05",
      indicator: 3,
      indicatorLabel: "Dikte Audio",
      prompt: "Dengarkan audio berikut, lalu ketik kata Arab yang kamu dengar:",
      audioPath: "/audio/yaumiyyat_01.mp3",
      answer: "أَسْتَيْقِظُ",
      hint: "Artinya: Aku bangun.",
      energyReward: 25,
    },
    {
      id: "y-q-06",
      indicator: 3,
      indicatorLabel: "Dikte Audio",
      prompt: "Dengarkan audio berikut, lalu ketik kata Arab yang kamu dengar:",
      audioPath: "/audio/yaumiyyat_10.mp3",
      answer: "الْحَافِلَةُ",
      hint: "Artinya: Bus.",
      energyReward: 25,
    },
    // Indikator 4: Menyalin / menulis sesuai contoh (2 soal)
    {
      id: "y-q-07",
      indicator: 4,
      indicatorLabel: "Menyalin Teks",
      prompt: "Salin kata Arab berikut dengan teliti menggunakan keyboard Arab:",
      arabicPrompt: "أُذَاكِرُ",
      answer: "أُذَاكِرُ",
      hint: "Perhatikan huruf Alif berhamzah, Dzal, Alif, Kaf, dan Ra'.",
      energyReward: 20,
    },
    {
      id: "y-q-08",
      indicator: 4,
      indicatorLabel: "Menyalin Teks",
      prompt: "Salin kalimat berikut dengan benar:",
      arabicPrompt: "أَرْجِعُ إِلَى الْبَيْتِ فَأَسْتَرِيحُ",
      answer: "أَرْجِعُ إِلَى الْبَيْتِ فَأَسْتَرِيحُ",
      hint: "Artinya: Aku pulang ke rumah lalu langsung beristirahat.",
      energyReward: 20,
    },
    // Indikator 5: Mengidentifikasi bentuk kata / pola kalimat (2 soal)
    {
      id: "y-q-09",
      indicator: 5,
      indicatorLabel: "Identifikasi Pola",
      prompt: "Perhatikan kalimat berikut. Kata manakah yang berfungsi sebagai huruf penghubung yang membuat kata kerja sesudahnya berharakat fathah?",
      arabicPrompt: "أُرِيدُ أَنْ أُذَاكِرَ الدَّرْسَ",
      options: ["أُرِيدُ", "أَنْ", "أُذَاكِرَ", "الدَّرْسَ"],
      answer: "أَنْ",
      hint: "Huruf nashab ini menjembatani dua kata kerja pada Level 8 Tarkib Bab 3.",
      energyReward: 20,
    },
    {
      id: "y-q-10",
      indicator: 5,
      indicatorLabel: "Identifikasi Pola",
      prompt: "Mengapa kata سَهْلًا pada kalimat berikut berakhiran tanwin fathah?",
      arabicPrompt: "كَانَ الْوَاجِبُ سَهْلًا",
      options: [
        "Karena menjadi Khabar Kana setelah كَانَ",
        "Karena menjadi pelaku (Fa'il) dalam kalimat",
        "Karena didahului huruf jar",
        "Karena menjadi kata tanya",
      ],
      answer: "Karena menjadi Khabar Kana setelah كَانَ",
      hint: "Ingat kaidah Fi'il Naqish كَانَ pada Level 9 Tarkib Bab 3.",
      energyReward: 20,
    },
  ],
};
