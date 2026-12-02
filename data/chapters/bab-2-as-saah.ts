import { ChapterData } from "./types";

export const bab2AsSaah: ChapterData = {
  id: "bab-2-as-saah",
  number: 2,
  slug: "as-saah",
  titleLatin: "As-Sa'ah",
  titleArabic: "السَّاعَةُ",
  meaning: "Jam & Waktu",
  description:
    "Mengenal kosakata jam dan keterangan waktu lengkap dengan audio pelafalan serta 10 tingkat pola kalimat (At-Tarakib) untuk menanyakan dan menyebutkan waktu secara tepat.",
  status: "active",
  accentColor: "#C9963B",
  customWidget: "analog-clock",
  mufrodat: [
    {
      id: "as-saah-01",
      arabic: "السَّاعَةُ",
      transliteration: "As-Sa'atu",
      meaning: "Jam",
      emoji: "🕰️",
      audioPath: "/audio/as_saah_01.mp3",
    },
    {
      id: "as-saah-02",
      arabic: "الْوَقْتُ",
      transliteration: "Al-Waqtu",
      meaning: "Waktu",
      emoji: "⏳",
      audioPath: "/audio/as_saah_02.mp3",
    },
    {
      id: "as-saah-03",
      arabic: "الدَّقِيقَةُ",
      transliteration: "Ad-Daqiqatu",
      meaning: "Menit",
      emoji: "⏱️",
      audioPath: "/audio/as_saah_03.mp3",
    },
    {
      id: "as-saah-04",
      arabic: "النِّصْفُ",
      transliteration: "An-Nishfu",
      meaning: "Setengah / 30 menit",
      emoji: "🕧",
      audioPath: "/audio/as_saah_04.mp3",
    },
    {
      id: "as-saah-05",
      arabic: "الرُّبْعُ",
      transliteration: "Ar-Rub'u",
      meaning: "Seperempat / 15 menit",
      emoji: "🕒",
      audioPath: "/audio/as_saah_05.mp3",
    },
    {
      id: "as-saah-06",
      arabic: "تَمَامًا",
      transliteration: "Tamaman",
      meaning: "Tepat",
      emoji: "🎯",
      audioPath: "/audio/as_saah_06.mp3",
    },
    {
      id: "as-saah-07",
      arabic: "إِلَّا",
      transliteration: "Illa",
      meaning: "Kurang / kecuali",
      emoji: "➖",
      audioPath: "/audio/as_saah_07.mp3",
    },
    {
      id: "as-saah-08",
      arabic: "صَبَاحًا",
      transliteration: "Shabahan",
      meaning: "Pagi hari",
      emoji: "🌅",
      audioPath: "/audio/as_saah_08.mp3",
    },
    {
      id: "as-saah-09",
      arabic: "نَهَارًا",
      transliteration: "Naharan",
      meaning: "Siang hari",
      emoji: "☀️",
      audioPath: "/audio/as_saah_09.mp3",
    },
    {
      id: "as-saah-10",
      arabic: "مَسَاءً",
      transliteration: "Masa'an",
      meaning: "Sore hari",
      emoji: "🌇",
      audioPath: "/audio/as_saah_10.mp3",
    },
    {
      id: "as-saah-11",
      arabic: "لَيْلًا",
      transliteration: "Lailan",
      meaning: "Malam hari",
      emoji: "🌙",
      audioPath: "/audio/as_saah_11.mp3",
    },
    {
      id: "as-saah-12",
      arabic: "مُبَكِّرًا",
      transliteration: "Mubakkiran",
      meaning: "Lebih awal",
      emoji: "🐓",
      audioPath: "/audio/as_saah_12.mp3",
    },
    {
      id: "as-saah-13",
      arabic: "مُتَأَخِّرًا",
      transliteration: "Muta'akhkhiran",
      meaning: "Terlambat",
      emoji: "🏃",
      audioPath: "/audio/as_saah_13.mp3",
    },
    {
      id: "as-saah-14",
      arabic: "الْآنَ",
      transliteration: "Al-Ana",
      meaning: "Sekarang",
      emoji: "⚡",
      audioPath: "/audio/as_saah_14.mp3",
    },
    {
      id: "as-saah-15",
      arabic: "الْمُنَبِّهُ",
      transliteration: "Al-Munabbihu",
      meaning: "Jam weker / alarm",
      emoji: "⏰",
      audioPath: "/audio/as_saah_15.mp3",
    },
    {
      id: "as-saah-16",
      arabic: "الْجَدْوَلُ",
      transliteration: "Al-Jadwalu",
      meaning: "Jadwal",
      emoji: "📅",
      audioPath: "/audio/as_saah_16.mp3",
    },
  ],
  patterns: [
    {
      id: "s-pat-01",
      level: 1,
      title: "Kata Tanya Bilangan (كَمْ)",
      sentenceArabic: "كَمِ السَّاعَةُ الْآنَ؟",
      sentenceMeaning: "Jam berapa sekarang?",
      tokens: [
        {
          arabic: "كَمِ",
          role: "Kata Tanya",
          tone: "plum",
          explanation:
            "Asalnya كَمْ (berapa) untuk menanyakan jumlah atau bilangan jam. Karena bertemu huruf sukun pada السَّاعَةُ, harakat sukunnya dibaca kasrah (كَمِ) agar pelafalan mengalir lancar.",
        },
        {
          arabic: "السَّاعَةُ",
          role: "Mubtada'",
          tone: "lapis",
          explanation:
            "Kata benda yang ditanyakan jumlahnya, yaitu jam. Berawalan ال (ma'rifah) dan berharakat akhir dhammah (ـُ) sebagai pokok kalimat.",
        },
        {
          arabic: "الْآنَ",
          role: "Zharaf Zaman",
          tone: "terracotta",
          explanation:
            "Keterangan waktu bermakna 'sekarang'. Kata ini bentuknya tetap (mabni) dan selalu berharakat akhir fathah (ـَ) di posisi mana pun.",
        },
      ],
      usageContext:
        "Pola ini merupakan kalimat paling dasar dan paling sering digunakan dalam percakapan sehari-hari untuk menanyakan pukul berapa saat ini.",
      examples: [
        {
          arabic: "كَمِ السَّاعَةُ الْآنَ؟",
          transliteration: "Kamis-sa'atu al-ana?",
          meaning: "Jam berapa sekarang?",
        },
      ],
    },
    {
      id: "s-pat-02",
      level: 2,
      title: "Kata Tanya Benda (مَا)",
      sentenceArabic: "مَا جَدْوَلُ الْيَوْمِ؟",
      sentenceMeaning: "Apa jadwal hari ini?",
      tokens: [
        {
          arabic: "مَا",
          role: "Kata Tanya",
          tone: "plum",
          explanation:
            "Kata tanya bermakna 'apa' yang dipakai khusus untuk menanyakan benda, kegiatan, atau hal yang tidak berakal.",
        },
        {
          arabic: "جَدْوَلُ",
          role: "Mubtada' & Mudhaf",
          tone: "lapis",
          explanation:
            "Kata benda bermakna 'jadwal' yang disandarkan kepada kata sesudahnya (Idhafah). Karena menjadi Mudhaf, ia tidak memakai ال maupun tanwin, dan berharakat akhir dhammah (ـُ).",
        },
        {
          arabic: "الْيَوْمِ",
          role: "Mudhaf Ilaih",
          tone: "terracotta",
          explanation:
            "Pelengkap susunan kepemilikan yang menerangkan 'hari ini'. Sebagai Mudhaf Ilaih, huruf akhirnya selalu berharakat kasrah (ـِ).",
        },
      ],
      usageContext:
        "Pola ini digunakan ketika kita ingin menanyakan susunan pelajaran, rencana kegiatan, atau agenda yang berlaku pada hari tertentu.",
      examples: [
        {
          arabic: "مَا جَدْوَلُ الْيَوْمِ؟",
          transliteration: "Ma jadwalul-yaumi?",
          meaning: "Apa jadwal hari ini?",
        },
      ],
    },
    {
      id: "s-pat-03",
      level: 3,
      title: "Jam Tepat (تَمَامًا)",
      sentenceArabic: "الْآنَ السَّاعَةُ السَّابِعَةُ تَمَامًا.",
      sentenceMeaning: "Sekarang jam tujuh tepat.",
      tokens: [
        {
          arabic: "الْآنَ",
          role: "Zharaf Zaman",
          tone: "terracotta",
          explanation:
            "Keterangan waktu 'sekarang' yang mengawali pernyataan untuk menegaskan waktu saat ini, selalu berakhir fathah (ـَ).",
        },
        {
          arabic: "السَّاعَةُ",
          role: "Mubtada'",
          tone: "lapis",
          explanation:
            "Pokok pembicaraan bermakna 'jam'. Karena kata ini berjenis muannats (berakhiran ة), bilangan jam setelahnya ikut berbentuk muannats.",
        },
        {
          arabic: "السَّابِعَةُ",
          role: "Khabar / Bilangan",
          tone: "brass",
          explanation:
            "Bilangan bertingkat (ismul-'adad) bermakna 'ketujuh' untuk menyebut jam tujuh. Bentuknya selaras dengan السَّاعَةُ: sama-sama memakai ال, muannats (ة), dan berharakat akhir dhammah (ـُ).",
        },
        {
          arabic: "تَمَامًا",
          role: "Keterangan Tepat",
          tone: "terracotta",
          explanation:
            "Kata keterangan bermakna 'tepat' (pas tanpa lebih atau kurang menit). Berakhiran tanwin fathah (ـًا) sebagai keterangan keadaan waktu.",
        },
      ],
      usageContext:
        "Pola ini dipakai untuk menjawab pertanyaan jam saat jarum panjang tepat berada di angka 12 tanpa kelebihan maupun kekurangan menit.",
      examples: [
        {
          arabic: "الْآنَ السَّاعَةُ السَّابِعَةُ تَمَامًا.",
          transliteration: "Al-ana as-sa'atu as-sabi'atu tamaman.",
          meaning: "Sekarang jam tujuh tepat.",
        },
      ],
    },
    {
      id: "s-pat-04",
      level: 4,
      title: "Jam Lebih (وَ + النِّصْفُ)",
      sentenceArabic: "السَّاعَةُ الثَّامِنَةُ وَالنِّصْفُ صَبَاحًا.",
      sentenceMeaning: "Jam delapan lebih setengah pada pagi hari.",
      tokens: [
        {
          arabic: "السَّاعَةُ",
          role: "Mubtada'",
          tone: "lapis",
          explanation:
            "Pokok kalimat bermakna 'jam', berharakat akhir dhammah (ـُ).",
        },
        {
          arabic: "الثَّامِنَةُ",
          role: "Khabar / Bilangan",
          tone: "brass",
          explanation:
            "Bilangan jam 'kedelapan' (pukul delapan), selaras dengan السَّاعَةُ dalam bentuk muannats dan harakat akhir dhammah (ـُ).",
        },
        {
          arabic: "وَ",
          role: "Huruf 'Athaf (Lebih)",
          tone: "plum",
          explanation:
            "Dalam penyebutan jam berbahasa Arab, huruf penghubung وَ ('dan') bermakna 'lebih' untuk menambahkan menit pada jam pokok.",
        },
        {
          arabic: "النِّصْفُ",
          role: "Ma'thuf (30 Menit)",
          tone: "brass",
          explanation:
            "Bermakna 'setengah jam' (30 menit). Karena digabungkan dengan huruf وَ kepada الثَّامِنَةُ, huruf akhirnya ikut berharakat dhammah (ـُ).",
        },
        {
          arabic: "صَبَاحًا",
          role: "Zharaf Zaman",
          tone: "terracotta",
          explanation:
            "Keterangan waktu 'pada pagi hari' untuk memperjelas bagian harinya. Berakhiran tanwin fathah (ـًا) sebagaimana keterangan waktu umumnya.",
        },
      ],
      usageContext:
        "Pola ini digunakan untuk menyebutkan waktu yang menunjukkan kelebihan menit—seperti lebih setengah (النِّصْفُ) atau lebih seperempat (الرُّبْعُ)—lengkap dengan keterangan pagi, siang, sore, atau malam.",
      examples: [
        {
          arabic: "السَّاعَةُ الثَّامِنَةُ وَالنِّصْفُ صَبَاحًا.",
          transliteration: "As-sa'atu ats-tsaminatu wan-nishfu shabahan.",
          meaning: "Jam delapan lebih setengah pada pagi hari.",
        },
      ],
    },
    {
      id: "s-pat-05",
      level: 5,
      title: "Jam Kurang (إِلَّا + الرُّبْعَ)",
      sentenceArabic: "السَّاعَةُ الْخَامِسَةُ إِلَّا الرُّبْعَ.",
      sentenceMeaning: "Jam lima kurang seperempat.",
      tokens: [
        {
          arabic: "السَّاعَةُ",
          role: "Mubtada'",
          tone: "lapis",
          explanation:
            "Pokok kalimat bermakna 'jam' dengan harakat akhir dhammah (ـُ).",
        },
        {
          arabic: "الْخَامِسَةُ",
          role: "Khabar / Bilangan",
          tone: "brass",
          explanation:
            "Menyebutkan angka jam 'kelima' (pukul lima), berharakat akhir dhammah (ـُ) dan berbentuk muannats agar serasi dengan السَّاعَةُ.",
        },
        {
          arabic: "إِلَّا",
          role: "Huruf Istitsna' (Kurang)",
          tone: "plum",
          explanation:
            "Kata pengecualian yang dalam penyebutan jam berarti 'kurang'. Huruf ini membuat kata benda sesudahnya berharakat akhir fathah.",
        },
        {
          arabic: "الرُّبْعَ",
          role: "Mustatsna (15 Menit)",
          tone: "terracotta",
          explanation:
            "Bermakna 'seperempat jam' (15 menit). Perhatikan bedanya dengan Level 4: karena berada setelah إِلَّا, huruf akhirnya berubah menjadi fathah (ـَ).",
        },
      ],
      usageContext:
        "Pola ini digunakan ketika waktu hampir memasuki jam berikutnya, misalnya pukul 04.45 yang dalam bahasa Arab diucapkan sebagai jam lima kurang seperempat.",
      examples: [
        {
          arabic: "السَّاعَةُ الْخَامِسَةُ إِلَّا الرُّبْعَ.",
          transliteration: "As-sa'atu al-khamisatu illa ar-rub'a.",
          meaning: "Jam lima kurang seperempat.",
        },
      ],
    },
    {
      id: "s-pat-06",
      level: 6,
      title: "Kata Tanya Jam Spesifik (فِي أَيِّ)",
      sentenceArabic: "فِي أَيِّ سَاعَةٍ تَسْتَيْقِظُ؟",
      sentenceMeaning: "Pada jam berapa kamu bangun?",
      tokens: [
        {
          arabic: "فِي",
          role: "Huruf Jar",
          tone: "plum",
          explanation:
            "Kata depan bermakna 'pada' yang menerangkan titik waktu terjadinya aktivitas, sehingga kata sesudahnya wajib berharakat kasrah.",
        },
        {
          arabic: "أَيِّ",
          role: "Kata Tanya & Majrur",
          tone: "plum",
          explanation:
            "Kata tanya bermakna 'yang mana / berapa' yang selalu disandarkan pada kata benda sesudahnya. Karena didahului فِي, harakat akhirnya menjadi kasrah (ـِ).",
        },
        {
          arabic: "سَاعَةٍ",
          role: "Mudhaf Ilaih",
          tone: "terracotta",
          explanation:
            "Kata benda bermakna 'jam' tanpa ال. Karena disandarkan pada أَيِّ, ia menjadi Mudhaf Ilaih yang berharakat akhir tanwin kasrah (ـٍ).",
        },
        {
          arabic: "تَسْتَيْقِظُ",
          role: "Fi'il + Pelaku",
          tone: "lapis",
          explanation:
            "Kata kerja bermakna 'kamu (lk) bangun', dengan pelaku 'kamu' tersembunyi di dalamnya (ditandai awalan تَـ). Huruf akhirnya dhammah (ـُ).",
        },
      ],
      usageContext:
        "Pola ini digunakan saat kita ingin menanyakan pukul berapa tepatnya seseorang melaksanakan suatu kegiatan rutin.",
      examples: [
        {
          arabic: "فِي أَيِّ سَاعَةٍ تَسْتَيْقِظُ؟",
          transliteration: "Fi ayyi sa'atin tastaiqidzhu?",
          meaning: "Pada jam berapa kamu bangun?",
        },
      ],
    },
    {
      id: "s-pat-07",
      level: 7,
      title: "Kata Tanya Waktu (مَتَى)",
      sentenceArabic: "مَتَى تَنَامُ لَيْلًا؟",
      sentenceMeaning: "Kapan kamu tidur pada malam hari?",
      tokens: [
        {
          arabic: "مَتَى",
          role: "Kata Tanya Waktu",
          tone: "plum",
          explanation:
            "Kata tanya bermakna 'kapan' untuk menanyakan waktu terjadinya suatu pekerjaan secara lebih luas, bukan hanya angka jam.",
        },
        {
          arabic: "تَنَامُ",
          role: "Fi'il + Pelaku",
          tone: "lapis",
          explanation:
            "Kata kerja bermakna 'kamu (lk) tidur', dengan pelaku 'kamu' tersembunyi di dalamnya (awalan تَـ). Huruf akhirnya berharakat dhammah (ـُ).",
        },
        {
          arabic: "لَيْلًا",
          role: "Zharaf Zaman",
          tone: "terracotta",
          explanation:
            "Keterangan waktu bermakna 'pada malam hari' untuk membatasi konteks pertanyaan. Berakhiran tanwin fathah (ـًا).",
        },
      ],
      usageContext:
        "Pola ini digunakan ketika kita ingin menanyakan waktu pelaksanaan sebuah aktivitas secara umum, baik jawabannya berupa jam maupun bagian hari.",
      examples: [
        {
          arabic: "مَتَى تَنَامُ لَيْلًا؟",
          transliteration: "Mata tanamu lailan?",
          meaning: "Kapan kamu tidur pada malam hari?",
        },
      ],
    },
    {
      id: "s-pat-08",
      level: 8,
      title: "Rentang Waktu (مِنْ ... إِلَى)",
      sentenceArabic: "أَدْرُسُ مِنَ السَّابِعَةِ إِلَى الثَّانِيَةِ نَهَارًا.",
      sentenceMeaning: "Aku belajar dari jam tujuh sampai jam dua siang.",
      tokens: [
        {
          arabic: "أَدْرُسُ",
          role: "Fi'il + Pelaku",
          tone: "lapis",
          explanation:
            "Kata kerja bermakna 'aku belajar', dengan pelaku 'aku' tersembunyi di dalamnya (ditandai awalan أَ). Huruf akhirnya dhammah (ـُ).",
        },
        {
          arabic: "مِنَ",
          role: "Huruf Jar (Dari)",
          tone: "plum",
          explanation:
            "Asalnya مِنْ (dari) untuk menandai awal rentang waktu. Huruf nun sukunnya diberi fathah (مِنَ) agar mudah tersambung saat bertemu ال.",
        },
        {
          arabic: "السَّابِعَةِ",
          role: "Isim Majrur",
          tone: "terracotta",
          explanation:
            "Menunjukkan jam tujuh sebagai batas awal belajar. Karena berada setelah huruf jar مِنَ, huruf akhirnya wajib berharakat kasrah (ـِ).",
        },
        {
          arabic: "إِلَى",
          role: "Huruf Jar (Sampai)",
          tone: "plum",
          explanation:
            "Kata depan bermakna 'sampai / hingga' yang menandai batas akhir rentang waktu dan membuat kata benda sesudahnya berharakat kasrah.",
        },
        {
          arabic: "الثَّانِيَةِ",
          role: "Isim Majrur",
          tone: "terracotta",
          explanation:
            "Menunjukkan jam dua sebagai batas akhir belajar. Karena didahului huruf jar إِلَى, huruf akhirnya berharakat kasrah (ـِ).",
        },
        {
          arabic: "نَهَارًا",
          role: "Zharaf Zaman",
          tone: "terracotta",
          explanation:
            "Keterangan waktu 'pada siang hari' yang memperjelas bahwa jam dua yang dimaksud adalah siang, berakhiran tanwin fathah (ـًا).",
        },
      ],
      usageContext:
        "Pola ini sangat berguna untuk menjelaskan durasi atau jadwal kegiatan yang memiliki waktu mulai dan waktu selesai, seperti jam belajar di sekolah.",
      examples: [
        {
          arabic: "أَدْرُسُ مِنَ السَّابِعَةِ إِلَى الثَّانِيَةِ نَهَارًا.",
          transliteration: "Adrusu minas-sabi'ati ilats-tsaniyati naharan.",
          meaning: "Aku belajar dari jam tujuh sampai jam dua siang.",
        },
      ],
    },
    {
      id: "s-pat-09",
      level: 9,
      title: "Huruf Nashab Tujuan (لِـ / Lam Ta'lil)",
      sentenceArabic: "أَضْبِطُ الْمُنَبِّهَ لِأَسْتَيْقِظَ مُبَكِّرًا.",
      sentenceMeaning: "Aku menyetel alarm agar bangun lebih awal.",
      tokens: [
        {
          arabic: "أَضْبِطُ",
          role: "Fi'il + Pelaku",
          tone: "lapis",
          explanation:
            "Kata kerja bermakna 'aku menyetel / mengatur', dengan pelaku 'aku' tersembunyi di dalamnya (awalan أَ). Huruf akhirnya dhammah (ـُ).",
        },
        {
          arabic: "الْمُنَبِّهَ",
          role: "Maf'ul Bih",
          tone: "terracotta",
          explanation:
            "Benda yang disetel, yaitu jam weker atau alarm. Karena menjadi sasaran pekerjaan secara langsung, huruf akhirnya berharakat fathah (ـَ).",
        },
        {
          arabic: "لِأَسْتَيْقِظَ",
          role: "Lam Ta'lil + Fi'il Manshub",
          tone: "plum",
          explanation:
            "Gabungan huruf لِـ ('agar/supaya') dengan kata kerja أَسْتَيْقِظُ ('aku bangun'). Kehadiran Lam Ta'lil mengubah harakat akhir kata kerja dari dhammah menjadi fathah (ـَ).",
        },
        {
          arabic: "مُبَكِّرًا",
          role: "Keterangan Keadaan",
          tone: "brass",
          explanation:
            "Menjelaskan keadaan bangun yang 'lebih awal'. Berakhiran tanwin fathah (ـًا) sebagai keterangan cara atau waktu.",
        },
      ],
      usageContext:
        "Pola ini digunakan ketika kita ingin mengaitkan sebuah persiapan dengan tujuannya secara ringkas menggunakan imbuhan لِـ di depan kata kerja.",
      examples: [
        {
          arabic: "أَضْبِطُ الْمُنَبِّهَ لِأَسْتَيْقِظَ مُبَكِّرًا.",
          transliteration: "Adhbithul-munabbiha li-astaiqidzha mubakkiran.",
          meaning: "Aku menyetel alarm agar bangun lebih awal.",
        },
      ],
    },
    {
      id: "s-pat-10",
      level: 10,
      title: "Huruf Nafi Masa Depan (لَنْ)",
      sentenceArabic: "لَنْ أَصِلَ مُتَأَخِّرًا إِلَى الْمَدْرَسَةِ.",
      sentenceMeaning: "Aku tidak akan sampai terlambat ke sekolah.",
      tokens: [
        {
          arabic: "لَنْ",
          role: "Huruf Nafi & Nashab",
          tone: "plum",
          explanation:
            "Kata penyangkalan bermakna 'tidak akan' yang menegaskan tekad untuk masa depan. Huruf ini selalu mengubah harakat akhir kata kerja sesudahnya menjadi fathah.",
        },
        {
          arabic: "أَصِلَ",
          role: "Fi'il Manshub + Pelaku",
          tone: "lapis",
          explanation:
            "Kata kerja bermakna 'aku sampai / tiba', dengan pelaku 'aku' tersembunyi di dalamnya. Karena didahului لَنْ, huruf akhirnya berubah dari dhammah (أَصِلُ) menjadi fathah (ـَ).",
        },
        {
          arabic: "مُتَأَخِّرًا",
          role: "Hal (Keadaan)",
          tone: "brass",
          explanation:
            "Menerangkan keadaan saat tiba, yaitu 'dalam keadaan terlambat'. Sebagai Hal, kata ini berakhiran tanwin fathah (ـًا).",
        },
        {
          arabic: "إِلَى",
          role: "Huruf Jar",
          tone: "plum",
          explanation:
            "Kata depan bermakna 'ke' yang menunjukkan arah tujuan dan membuat kata benda sesudahnya berharakat kasrah.",
        },
        {
          arabic: "الْمَدْرَسَةِ",
          role: "Isim Majrur",
          tone: "terracotta",
          explanation:
            "Tempat tujuan yang dituju, yaitu sekolah. Karena berada setelah huruf jar إِلَى, huruf akhirnya berharakat kasrah (ـِ).",
        },
      ],
      usageContext:
        "Pola ini digunakan untuk menyampaikan tekad kuat atau janji diri agar tidak melakukan suatu hal pada waktu yang akan datang, seperti berdisiplin datang tepat waktu.",
      examples: [
        {
          arabic: "لَنْ أَصِلَ مُتَأَخِّرًا إِلَى الْمَدْرَسَةِ.",
          transliteration: "Lan ashila muta'akhkhiran ilal-madrasati.",
          meaning: "Aku tidak akan sampai terlambat ke sekolah.",
        },
      ],
    },
  ],
  quiz: [
    // Indikator 1: Menyusun huruf menjadi kata (2 soal)
    {
      id: "s-q-01",
      indicator: 1,
      indicatorLabel: "Menyusun Huruf",
      prompt: "Susun huruf-huruf berikut menjadi kata yang berarti 'Jam':",
      fragments: ["ةُ", "اَلـ", "عَ", "سَّا"],
      answer: "السَّاعَةُ",
      hint: "Diawali dengan ال lalu huruf Sin bertasydid diikuti Alif.",
      energyReward: 15,
    },
    {
      id: "s-q-02",
      indicator: 1,
      indicatorLabel: "Menyusun Huruf",
      prompt: "Susun huruf-huruf berikut menjadi kata yang berarti 'Jadwal':",
      fragments: ["لُ", "وَ", "اَلْـ", "دْ", "جَ"],
      answer: "الْجَدْوَلُ",
      hint: "Diawali dengan الْـ lalu huruf Jim, Dal sukun, Wawu, dan Lam.",
      energyReward: 15,
    },
    // Indikator 2: Menyusun kata acak menjadi kalimat (2 soal)
    {
      id: "s-q-03",
      indicator: 2,
      indicatorLabel: "Menyusun Kalimat",
      prompt: "Susun kata-kata berikut menjadi kalimat tanya 'Jam berapa sekarang?':",
      fragments: ["الْآنَ؟", "السَّاعَةُ", "كَمِ"],
      answer: "كَمِ السَّاعَةُ الْآنَ؟",
      hint: "Awali dengan kata tanya كَمِ.",
      energyReward: 20,
    },
    {
      id: "s-q-04",
      indicator: 2,
      indicatorLabel: "Menyusun Kalimat",
      prompt: "Susun kata-kata berikut menjadi kalimat 'Sekarang jam tujuh tepat':",
      fragments: ["تَمَامًا", "السَّاعَةُ", "الْآنَ", "السَّابِعَةُ"],
      answer: "الْآنَ السَّاعَةُ السَّابِعَةُ تَمَامًا",
      hint: "Mulai dengan الْآنَ lalu السَّاعَةُ diikuti bilangan jamnya.",
      energyReward: 20,
    },
    // Indikator 3: Dikte audio (2 soal)
    {
      id: "s-q-05",
      indicator: 3,
      indicatorLabel: "Dikte Audio",
      prompt: "Dengarkan audio berikut, lalu ketik kata Arab yang kamu dengar:",
      audioPath: "/audio/as_saah_15.mp3",
      answer: "الْمُنَبِّهُ",
      hint: "Artinya: Jam weker / alarm.",
      energyReward: 25,
    },
    {
      id: "s-q-06",
      indicator: 3,
      indicatorLabel: "Dikte Audio",
      prompt: "Dengarkan audio berikut, lalu ketik kata Arab yang kamu dengar:",
      audioPath: "/audio/as_saah_03.mp3",
      answer: "الدَّقِيقَةُ",
      hint: "Artinya: Menit.",
      energyReward: 25,
    },
    // Indikator 4: Menyalin / menulis sesuai contoh (2 soal)
    {
      id: "s-q-07",
      indicator: 4,
      indicatorLabel: "Menyalin Teks",
      prompt: "Salin kata Arab berikut dengan teliti menggunakan keyboard Arab:",
      arabicPrompt: "الْوَقْتُ",
      answer: "الْوَقْتُ",
      hint: "Perhatikan huruf Wawu, Qaf, dan Ta'.",
      energyReward: 20,
    },
    {
      id: "s-q-08",
      indicator: 4,
      indicatorLabel: "Menyalin Teks",
      prompt: "Salin kalimat berikut dengan benar:",
      arabicPrompt: "السَّاعَةُ الثَّامِنَةُ وَالنِّصْفُ صَبَاحًا",
      answer: "السَّاعَةُ الثَّامِنَةُ وَالنِّصْفُ صَبَاحًا",
      hint: "Artinya: Jam delapan lebih setengah pada pagi hari.",
      energyReward: 20,
    },
    // Indikator 5: Mengidentifikasi bentuk kata / pola kalimat (2 soal)
    {
      id: "s-q-09",
      indicator: 5,
      indicatorLabel: "Identifikasi Pola",
      prompt: "Perhatikan kalimat berikut. Kata manakah yang berfungsi menyatakan arti 'kurang' pada penyebutan jam?",
      arabicPrompt: "السَّاعَةُ الْخَامِسَةُ إِلَّا الرُّبْعَ",
      options: ["السَّاعَةُ", "الْخَامِسَةُ", "إِلَّا", "الرُّبْعَ"],
      answer: "إِلَّا",
      hint: "Kata pengecualian ini mengubah harakat akhir kata sesudahnya menjadi fathah.",
      energyReward: 20,
    },
    {
      id: "s-q-10",
      indicator: 5,
      indicatorLabel: "Identifikasi Pola",
      prompt: "Mengapa huruf akhir kata أَصِلَ pada kalimat berikut berharakat fathah?",
      arabicPrompt: "لَنْ أَصِلَ مُتَأَخِّرًا إِلَى الْمَدْرَسَةِ",
      options: [
        "Karena didahului huruf nafi dan nashab لَنْ",
        "Karena menjadi pelaku (Fa'il) dalam kalimat",
        "Karena didahului huruf jar إِلَى",
        "Karena berbentuk kata benda (Isim)",
      ],
      answer: "Karena didahului huruf nafi dan nashab لَنْ",
      hint: "Ingat fungsi لَنْ pada Level 10 Tarkib Bab 2.",
      energyReward: 20,
    },
  ],
};
