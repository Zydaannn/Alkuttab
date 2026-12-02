import { ChapterData } from "./types";

export const bab1Hiwayati: ChapterData = {
  id: "bab-1-hiwayati",
  number: 1,
  slug: "hiwayati",
  titleLatin: "Hiwayati",
  titleArabic: "الهِوَايَةُ",
  meaning: "Hobiku",
  description:
    "Mengenal kosakata hobi lengkap dengan audio pelafalan serta 10 tingkat pola kalimat (At-Tarakib) dari dasar hingga kalimat pengandaian.",
  status: "active",
  accentColor: "#1B355C",
  mufrodat: [
    {
      id: "muf-01",
      arabic: "الْقِرَاءَةُ",
      transliteration: "Al-Qira'ah",
      meaning: "Membaca",
      emoji: "📖",
      audioPath: "/audio/muf-01.mp3",
    },
    {
      id: "muf-02",
      arabic: "الْكِتَابَةُ",
      transliteration: "Al-Kitabah",
      meaning: "Menulis",
      emoji: "✍️",
      audioPath: "/audio/muf-02.mp3",
    },
    {
      id: "muf-03",
      arabic: "الرَّسْمُ",
      transliteration: "Ar-Rasmu",
      meaning: "Menggambar / Melukis",
      emoji: "🎨",
      audioPath: "/audio/muf-03.mp3",
    },
    {
      id: "muf-04",
      arabic: "السِّبَاحَةُ",
      transliteration: "As-Sibahah",
      meaning: "Berenang",
      emoji: "🏊",
      audioPath: "/audio/muf-04.mp3",
    },
    {
      id: "muf-05",
      arabic: "كُرَةُ الْقَدَمِ",
      transliteration: "Kuratul-Qadam",
      meaning: "Sepak Bola",
      emoji: "⚽",
      audioPath: "/audio/muf-05.mp3",
    },
    {
      id: "muf-06",
      arabic: "الطَّبْخُ",
      transliteration: "Ath-Thabkhu",
      meaning: "Memasak",
      emoji: "🍳",
      audioPath: "/audio/muf-06.mp3",
    },
    {
      id: "muf-07",
      arabic: "التَّصْوِيرُ",
      transliteration: "At-Tashwir",
      meaning: "Fotografi",
      emoji: "📷",
      audioPath: "/audio/muf-07.mp3",
    },
    {
      id: "muf-08",
      arabic: "رُكُوبُ الدَّرَّاجَةِ",
      transliteration: "Rukubud-Darrajah",
      meaning: "Bersepeda",
      emoji: "🚲",
      audioPath: "/audio/muf-08.mp3",
    },
    {
      id: "muf-09",
      arabic: "الصَّيْدُ",
      transliteration: "Ash-Shaidu",
      meaning: "Memancing",
      emoji: "🎣",
      audioPath: "/audio/muf-09.mp3",
    },
    {
      id: "muf-10",
      arabic: "السَّفَرُ",
      transliteration: "As-Safaru",
      meaning: "Bepergian / Traveling",
      emoji: "🧳",
      audioPath: "/audio/muf-10.mp3",
    },
  ],
  patterns: [
    {
      id: "pat-01",
      level: 1,
      title: "Jumlah Ismiyah Dasar (Mubtada' & Khabar)",
      sentenceArabic: "الْقِرَاءَةُ مُفِيدَةٌ",
      sentenceMeaning: "Membaca itu bermanfaat.",
      tokens: [
        {
          arabic: "الْقِرَاءَةُ",
          role: "Mubtada'",
          tone: "lapis",
          explanation:
            "Kata ini menjadi pokok pembicaraan di awal kalimat. Awalan ال menandakan maknanya sudah jelas dan tertentu (ma'rifah), sedangkan huruf akhirnya berharakat dhammah (ـُ) sebagai tanda pokok kalimat benda.",
        },
        {
          arabic: "مُفِيدَةٌ",
          role: "Khabar",
          tone: "brass",
          explanation:
            "Kata ini memberikan keterangan tentang pokok kalimat tadi. Karena berperan menjelaskan, bentuknya bersifat umum (nakirah) yang ditandai tanwin dhammah (ـٌ), serta memakai ta' marbuthah (ة) agar serasi dengan الْقِرَاءَةُ yang berjenis muannats.",
        },
      ],
      usageContext:
        "Pola ini digunakan ketika kita ingin menjelaskan sifat, keadaan, atau manfaat dari suatu hobi maupun kegiatan secara ringkas dan jelas.",
      examples: [
        {
          arabic: "الْقِرَاءَةُ مُفِيدَةٌ.",
          transliteration: "Al-qira'atu mufidatun.",
          meaning: "Membaca itu bermanfaat.",
        },
      ],
    },
    {
      id: "pat-02",
      level: 2,
      title: "Jumlah Fi'liyah Dasar (Fi'il, Fa'il, Maf'ul Bih)",
      sentenceArabic: "يَقْرَأُ الطَّالِبُ الْكِتَابَ",
      sentenceMeaning: "Siswa itu membaca buku.",
      tokens: [
        {
          arabic: "يَقْرَأُ",
          role: "Fi'il",
          tone: "lapis",
          explanation:
            "Kata ini menunjukkan pekerjaan yang sedang atau biasa dilakukan, yaitu membaca. Karena tidak didahului huruf pengubah harakat, huruf akhirnya tetap berharakat dhammah (ـُ).",
        },
        {
          arabic: "الطَّالِبُ",
          role: "Fa'il",
          tone: "brass",
          explanation:
            "Kata ini menunjukkan siapa pelaku yang mengerjakan aktivitas membaca tersebut. Setiap pelaku dalam kalimat kerja ditandai dengan harakat akhir dhammah (ـُ).",
        },
        {
          arabic: "الْكِتَابَ",
          role: "Maf'ul Bih",
          tone: "terracotta",
          explanation:
            "Kata ini menunjukkan sasaran yang dibaca oleh pelaku. Karena kedudukannya dikenai pekerjaan secara langsung, huruf akhirnya berharakat fathah (ـَ).",
        },
      ],
      usageContext:
        "Pola ini digunakan untuk menceritakan suatu aktivitas secara runtut, dimulai dari pekerjaannya, pelakunya, lalu sasaran yang dikerjakan.",
      examples: [
        {
          arabic: "يَقْرَأُ الطَّالِبُ الْكِتَابَ.",
          transliteration: "Yaqra'u ath-thalibu al-kitaba.",
          meaning: "Siswa itu membaca buku.",
        },
      ],
    },
    {
      id: "pat-03",
      level: 3,
      title: "Gabungan Kepemilikan (Idhafah)",
      sentenceArabic: "هِوَايَةُ الطَّالِبِ السِّبَاحَةُ",
      sentenceMeaning: "Hobi siswa itu adalah berenang.",
      tokens: [
        {
          arabic: "هِوَايَةُ",
          role: "Mubtada' & Mudhaf",
          tone: "lapis",
          explanation:
            "Kata ini menjadi pokok kalimat sekaligus disandarkan pada pemiliknya. Karena digabungkan dengan kata sesudahnya, ia tidak memakai ال maupun tanwin, dan huruf akhirnya berharakat dhammah (ـُ) sebagai Mubtada'.",
        },
        {
          arabic: "الطَّالِبِ",
          role: "Mudhaf Ilaih",
          tone: "terracotta",
          explanation:
            "Kata ini menjelaskan siapa pemilik hobi tersebut. Dalam susunan kepemilikan (Idhafah), kata kedua yang menyatakan pemilik selalu berharakat akhir kasrah (ـِ).",
        },
        {
          arabic: "السِّبَاحَةُ",
          role: "Khabar",
          tone: "brass",
          explanation:
            "Kata ini menjadi keterangan yang menjawab apa hobi milik siswa tersebut. Sebagai Khabar, huruf akhirnya berharakat dhammah (ـُ).",
        },
      ],
      usageContext:
        "Pola ini digunakan saat kita ingin menyatukan dua kata benda untuk menyatakan kepemilikan atau hubungan khusus, seperti menyebutkan hobi milik seseorang.",
      examples: [
        {
          arabic: "هِوَايَةُ الطَّالِبِ السِّبَاحَةُ.",
          transliteration: "Hiwayatu ath-thalibi as-sibahatu.",
          meaning: "Hobi siswa itu adalah berenang.",
        },
      ],
    },
    {
      id: "pat-04",
      level: 4,
      title: "Pelaku Tersembunyi (Dhamir Mustatir)",
      sentenceArabic: "أُحِبُّ الرَّسْمَ",
      sentenceMeaning: "Aku menyukai menggambar.",
      tokens: [
        {
          arabic: "أُحِبُّ",
          role: "Fi'il + Pelaku",
          tone: "lapis",
          explanation:
            "Kata kerja ini bermakna 'aku menyukai'. Pelakunya ('aku') tersembunyi di dalam kata kerja ini—ditandai oleh awalan أُ—sehingga tidak perlu ditulis terpisah, dan huruf akhirnya berharakat dhammah (ـُ).",
        },
        {
          arabic: "الرَّسْمَ",
          role: "Maf'ul Bih",
          tone: "terracotta",
          explanation:
            "Kata ini menyebutkan kegiatan yang menjadi sasaran rasa suka. Karena dikenai pekerjaan dari kata kerja sebelumnya, huruf akhirnya berharakat fathah (ـَ).",
        },
      ],
      usageContext:
        "Pola ini digunakan ketika kita ingin mengungkapkan hobi atau kesukaan diri sendiri secara singkat dan alami tanpa perlu mengulang kata ganti 'aku'.",
      examples: [
        {
          arabic: "أُحِبُّ الرَّسْمَ.",
          transliteration: "Uhibbu ar-rasma.",
          meaning: "Aku menyukai menggambar.",
        },
      ],
    },
    {
      id: "pat-05",
      level: 5,
      title: "Keterangan Tempat/Waktu (Huruf Jar & Majrur)",
      sentenceArabic: "أُحِبُّ الْقِرَاءَةَ فِي الْمَكْتَبَةِ",
      sentenceMeaning: "Aku suka membaca di perpustakaan.",
      tokens: [
        {
          arabic: "أُحِبُّ",
          role: "Fi'il + Pelaku",
          tone: "lapis",
          explanation:
            "Kata kerja yang bermakna 'aku menyukai', dengan pelaku 'aku' tersembunyi di dalamnya (ditandai oleh awalan أُ). Huruf akhirnya berharakat dhammah (ـُ) karena tidak didahului huruf pengubah.",
        },
        {
          arabic: "الْقِرَاءَةَ",
          role: "Maf'ul Bih",
          tone: "terracotta",
          explanation:
            "Kata ini merupakan kegiatan yang disukai oleh pelaku, sehingga huruf akhirnya berharakat fathah (ـَ) sebagai tanda sasaran pekerjaan.",
        },
        {
          arabic: "فِي",
          role: "Huruf Jar",
          tone: "plum",
          explanation:
            "Kata depan bermakna 'di' atau 'di dalam' untuk menerangkan lokasi kegiatan. Setiap huruf jar selalu memengaruhi harakat akhir kata benda tepat sesudahnya.",
        },
        {
          arabic: "الْمَكْتَبَةِ",
          role: "Isim Majrur",
          tone: "terracotta",
          explanation:
            "Kata benda yang menerangkan tempat membaca, yaitu perpustakaan. Karena didahului huruf jar فِي, huruf akhirnya wajib berubah menjadi kasrah (ـِ).",
        },
      ],
      usageContext:
        "Pola ini digunakan ketika kita ingin menambahkan keterangan tempat atau waktu agar cerita tentang kegiatan hobi menjadi lebih jelas dan lengkap.",
      examples: [
        {
          arabic: "أُحِبُّ الْقِرَاءَةَ فِي الْمَكْتَبَةِ.",
          transliteration: "Uhibbu al-qira'ata fi al-maktabati.",
          meaning: "Aku suka membaca di perpustakaan.",
        },
      ],
    },
    {
      id: "pat-06",
      level: 6,
      title: "Menambah Kata Sifat (Na'at & Man'ut)",
      sentenceArabic: "أَكْتُبُ الْقِصَّةَ الْجَمِيلَةَ",
      sentenceMeaning: "Aku menulis cerita yang indah.",
      tokens: [
        {
          arabic: "أَكْتُبُ",
          role: "Fi'il + Pelaku",
          tone: "lapis",
          explanation:
            "Kata kerja bermakna 'aku menulis', dengan pelaku 'aku' tersembunyi di dalamnya (ditandai oleh awalan أَ). Huruf akhirnya berharakat dhammah (ـُ).",
        },
        {
          arabic: "الْقِصَّةَ",
          role: "Maf'ul Bih",
          tone: "terracotta",
          explanation:
            "Kata ini menunjukkan karya yang ditulis sekaligus kata yang diberi sifat (Man'ut). Karena dikenai pekerjaan menulis, huruf akhirnya berharakat fathah (ـَ).",
        },
        {
          arabic: "الْجَمِيلَةَ",
          role: "Na'at (Sifat)",
          tone: "terracotta",
          explanation:
            "Kata sifat yang menerangkan keindahan cerita tadi. Dalam bahasa Arab, kata sifat wajib mengikuti kata yang disifatinya—sama-sama memakai ال, sama-sama bertanda muannats (ة), dan sama-sama berharakat akhir fathah (ـَ).",
        },
      ],
      usageContext:
        "Pola ini digunakan ketika kita ingin memberikan gambaran sifat yang lebih hidup terhadap benda, karya, atau kegiatan yang sedang diceritakan.",
      examples: [
        {
          arabic: "أَكْتُبُ الْقِصَّةَ الْجَمِيلَةَ.",
          transliteration: "Aktubu al-qishshata al-jamilata.",
          meaning: "Aku menulis cerita yang indah.",
        },
      ],
    },
    {
      id: "pat-07",
      level: 7,
      title: "Menggabungkan Dua Hal (Huruf 'Athaf وَ)",
      sentenceArabic: "يُحِبُّ زَيْدٌ الْقِرَاءَةَ وَالْكِتَابَةَ",
      sentenceMeaning: "Zaid menyukai membaca dan menulis.",
      tokens: [
        {
          arabic: "يُحِبُّ",
          role: "Fi'il",
          tone: "lapis",
          explanation:
            "Kata kerja yang menyatakan rasa suka untuk pelaku laki-laki tunggal. Huruf akhirnya berharakat dhammah (ـُ).",
        },
        {
          arabic: "زَيْدٌ",
          role: "Fa'il",
          tone: "brass",
          explanation:
            "Nama orang yang menjadi pelaku dalam kalimat ini. Karena berperan sebagai Fa'il, huruf akhirnya berharakat tanwin dhammah (ـٌ).",
        },
        {
          arabic: "الْقِرَاءَةَ",
          role: "Maf'ul Bih",
          tone: "terracotta",
          explanation:
            "Hobi pertama yang disukai oleh Zaid. Sebagai sasaran pekerjaan, huruf akhirnya berharakat fathah (ـَ).",
        },
        {
          arabic: "وَ",
          role: "Huruf 'Athaf",
          tone: "plum",
          explanation:
            "Kata penghubung bermakna 'dan' yang menggabungkan dua hal setara dalam satu kalimat, sehingga kata sesudahnya mewarisi harakat kata sebelumnya.",
        },
        {
          arabic: "الْكِتَابَةَ",
          role: "Ma'thuf",
          tone: "terracotta",
          explanation:
            "Hobi kedua yang disatukan dengan huruf وَ. Karena kedudukannya setara dengan الْقِرَاءَةَ, huruf akhirnya ikut berharakat fathah (ـَ).",
        },
      ],
      usageContext:
        "Pola ini digunakan untuk menyebutkan dua kegiatan atau lebih dalam satu kalimat secara hemat tanpa perlu mengulang kata kerjanya.",
      examples: [
        {
          arabic: "يُحِبُّ زَيْدٌ الْقِرَاءَةَ وَالْكِتَابَةَ.",
          transliteration: "Yuhibbu Zaidun al-qira'ata wal-kitabata.",
          meaning: "Zaid menyukai membaca dan menulis.",
        },
      ],
    },
    {
      id: "pat-08",
      level: 8,
      title: "Menyatakan Tujuan (Huruf Nashab كَيْ)",
      sentenceArabic: "أَذْهَبُ إِلَى الْمَلْعَبِ كَيْ أَلْعَبَ كُرَةَ الْقَدَمِ",
      sentenceMeaning: "Aku pergi ke lapangan agar dapat bermain sepak bola.",
      tokens: [
        {
          arabic: "أَذْهَبُ",
          role: "Fi'il + Pelaku",
          tone: "lapis",
          explanation:
            "Kata kerja bermakna 'aku pergi', dengan pelaku 'aku' tersembunyi di dalamnya (ditandai oleh awalan أَ). Huruf akhirnya berharakat dhammah (ـُ).",
        },
        {
          arabic: "إِلَى",
          role: "Huruf Jar",
          tone: "plum",
          explanation:
            "Kata depan bermakna 'ke' yang menerangkan arah tempat tujuan serta membuat kata benda sesudahnya berharakat kasrah.",
        },
        {
          arabic: "الْمَلْعَبِ",
          role: "Isim Majrur",
          tone: "terracotta",
          explanation:
            "Kata benda yang menunjukkan tempat tujuan, yaitu lapangan. Karena didahului huruf jar إِلَى, huruf akhirnya berharakat kasrah (ـِ).",
        },
        {
          arabic: "كَيْ",
          role: "Huruf Nashab",
          tone: "plum",
          explanation:
            "Kata penghubung bermakna 'agar' atau 'supaya' untuk menyatakan maksud. Huruf ini mengubah harakat akhir kata kerja sesudahnya menjadi fathah.",
        },
        {
          arabic: "أَلْعَبَ",
          role: "Fi'il Manshub + Pelaku",
          tone: "lapis",
          explanation:
            "Kata kerja bermakna 'aku bermain', dengan pelaku 'aku' tersembunyi di dalamnya (ditandai oleh awalan أَ). Karena berada tepat setelah كَيْ, huruf akhirnya yang semula dhammah berubah menjadi fathah (ـَ).",
        },
        {
          arabic: "كُرَةَ",
          role: "Maf'ul & Mudhaf",
          tone: "terracotta",
          explanation:
            "Bagian pertama dari rangkaian 'sepak bola' yang menjadi sasaran kegiatan bermain. Huruf akhirnya berharakat fathah (ـَ) dan tanpa ال karena disandarkan pada kata berikutnya.",
        },
        {
          arabic: "الْقَدَمِ",
          role: "Mudhaf Ilaih",
          tone: "terracotta",
          explanation:
            "Kata pelengkap dalam susunan Idhafah bersama كُرَةَ sehingga membentuk makna 'sepak bola'. Sebagai Mudhaf Ilaih, huruf akhirnya selalu berharakat kasrah (ـِ).",
        },
      ],
      usageContext:
        "Pola ini digunakan ketika kita ingin menjelaskan alasan atau tujuan dari suatu kegiatan agar lawan bicara memahami maksud tindakan kita.",
      examples: [
        {
          arabic: "أَذْهَبُ إِلَى الْمَلْعَبِ كَيْ أَلْعَبَ كُرَةَ الْقَدَمِ.",
          transliteration: "Adzhabu ila al-mal'abi kay al'aba kurata al-qadami.",
          meaning: "Aku pergi ke lapangan agar dapat bermain sepak bola.",
        },
      ],
    },
    {
      id: "pat-09",
      level: 9,
      title: "Menegaskan Pernyataan (Huruf Taukid إِنَّ)",
      sentenceArabic: "إِنَّ الْقِرَاءَةَ مُفِيدَةٌ لِلْعَقْلِ",
      sentenceMeaning: "Sesungguhnya membaca itu bermanfaat bagi akal.",
      tokens: [
        {
          arabic: "إِنَّ",
          role: "Huruf Taukid",
          tone: "plum",
          explanation:
            "Kata penegas bermakna 'sesungguhnya' yang diletakkan di awal kalimat benda untuk menguatkan pesan. Huruf ini mengubah harakat pokok kalimat sesudahnya menjadi fathah.",
        },
        {
          arabic: "الْقِرَاءَةَ",
          role: "Isim Inna",
          tone: "lapis",
          explanation:
            "Coba bandingkan dengan Level 1 (الْقِرَاءَةُ)! Karena kini didahului إِنَّ, harakat akhir kata ini berubah dari dhammah menjadi fathah (ـَ).",
        },
        {
          arabic: "مُفِيدَةٌ",
          role: "Khabar Inna",
          tone: "brass",
          explanation:
            "Kata yang menjelaskan manfaat membaca. Setelah إِنَّ, bagian Khabar tetap mempertahankan harakat akhir tanwin dhammah (ـٌ).",
        },
        {
          arabic: "لِلْعَقْلِ",
          role: "Jar & Majrur",
          tone: "terracotta",
          explanation:
            "Gabungan huruf jar لِـ ('bagi/untuk') dengan kata الْعَقْلِ ('akal'). Karena didahului huruf jar لِـ, huruf akhir kata ini berharakat kasrah (ـِ).",
        },
      ],
      usageContext:
        "Pola ini digunakan ketika kita ingin meyakinkan pendengar atau menegaskan sebuah pernyataan penting agar kalimat terasa lebih mantap dan berwibawa.",
      examples: [
        {
          arabic: "إِنَّ الْقِرَاءَةَ مُفِيدَةٌ لِلْعَقْلِ.",
          transliteration: "Inna al-qira'ata mufidatun lil-'aqli.",
          meaning: "Sesungguhnya membaca itu bermanfaat bagi akal.",
        },
      ],
    },
    {
      id: "pat-10",
      level: 10,
      title: "Kalimat Pengandaian (Huruf Syarat لَوْ)",
      sentenceArabic: "لَوْ قَرَأَ الطَّالِبُ الْكِتَابَ لَفَهِمَ الدَّرْسَ",
      sentenceMeaning: "Seandainya siswa itu membaca buku, niscaya ia memahami pelajaran.",
      tokens: [
        {
          arabic: "لَوْ",
          role: "Huruf Syarat",
          tone: "plum",
          explanation:
            "Kata pengandaian bermakna 'seandainya' yang membuka suatu syarat atau kemungkinan beserta akibat yang menyertainya.",
        },
        {
          arabic: "قَرَأَ",
          role: "Fi'il Madhi",
          tone: "lapis",
          explanation:
            "Kata kerja bentuk lampau bermakna 'membaca' dengan harakat akhir fathah (ـَ), yang umum digunakan setelah لَوْ untuk menyusun kalimat pengandaian.",
        },
        {
          arabic: "الطَّالِبُ",
          role: "Fa'il",
          tone: "brass",
          explanation:
            "Pelaku yang membaca buku dalam pengandaian ini. Sebagaimana pelaku pada umumnya, huruf akhirnya berharakat dhammah (ـُ).",
        },
        {
          arabic: "الْكِتَابَ",
          role: "Maf'ul Bih",
          tone: "terracotta",
          explanation:
            "Sasaran yang dibaca oleh siswa dalam syarat tersebut, sehingga huruf akhirnya berharakat fathah (ـَ).",
        },
        {
          arabic: "لَفَهِمَ",
          role: "Jawab Syarat",
          tone: "lapis",
          explanation:
            "Gabungan huruf لَـ ('niscaya') sebagai penegas hasil dan kata kerja lampau فَهِمَ ('ia memahami') berharakat akhir fathah (ـَ). Pelakunya ('ia', merujuk kepada الطَّالِبُ) tersembunyi di dalam kata kerja ini untuk menyatakan akibat dari syarat tadi.",
        },
        {
          arabic: "الدَّرْسَ",
          role: "Maf'ul Bih",
          tone: "terracotta",
          explanation:
            "Sasaran yang dipahami oleh siswa sebagai hasil dari membaca, ditandai dengan harakat akhir fathah (ـَ).",
        },
      ],
      usageContext:
        "Pola ini digunakan untuk menyampaikan hubungan sebab-akibat yang bersifat pengandaian atau memberikan nasihat yang santun tentang manfaat ketekunan belajar.",
      examples: [
        {
          arabic: "لَوْ قَرَأَ الطَّالِبُ الْكِتَابَ لَفَهِمَ الدَّرْسَ.",
          transliteration: "Law qara'a ath-thalibu al-kitaba lafahima ad-darsa.",
          meaning: "Seandainya siswa itu membaca buku, niscaya ia memahami pelajaran.",
        },
      ],
    },
  ],
  quiz: [
    // Indikator 1: Menyusun huruf menjadi kata (2 soal)
    {
      id: "q-01",
      indicator: 1,
      indicatorLabel: "Menyusun Huruf",
      prompt: "Susun huruf-huruf berikut menjadi kata yang berarti 'Menggambar':",
      fragments: ["مُ", "اَلـ", "سْ", "رَّ"],
      answer: "الرَّسْمُ",
      hint: "Diawali dengan ال dan huruf Ra' bertasydid.",
      energyReward: 15,
    },
    {
      id: "q-02",
      indicator: 1,
      indicatorLabel: "Menyusun Huruf",
      prompt: "Susun huruf-huruf berikut menjadi kata yang berarti 'Memasak':",
      fragments: ["خُ", "بْ", "اَلـ", "طَّ"],
      answer: "الطَّبْخُ",
      hint: "Diawali huruf Tha' setelah ال.",
      energyReward: 15,
    },
    // Indikator 2: Menyusun kata acak menjadi kalimat (2 soal)
    {
      id: "q-03",
      indicator: 2,
      indicatorLabel: "Menyusun Kalimat",
      prompt: "Susun kata-kata berikut menjadi kalimat sempurna 'Hobiku adalah membaca':",
      fragments: ["الْقِرَاءَةُ", "هِوَايَتِي"],
      answer: "هِوَايَتِي الْقِرَاءَةُ",
      hint: "Gunakan pola Jumlah Ismiyah: هِوَايَتِي + Nama Hobi.",
      energyReward: 20,
    },
    {
      id: "q-04",
      indicator: 2,
      indicatorLabel: "Menyusun Kalimat",
      prompt: "Susun kata-kata berikut menjadi kalimat 'Saya suka berenang di waktu luang':",
      fragments: ["الْفَرَاغِ", "السِّبَاحَةَ", "أُحِبُّ", "فِي", "وَقْتِ"],
      answer: "أُحِبُّ السِّبَاحَةَ فِي وَقْتِ الْفَرَاغِ",
      hint: "Awali dengan kata kerja أُحِبُّ.",
      energyReward: 20,
    },
    // Indikator 3: Dikte audio (2 soal)
    {
      id: "q-05",
      indicator: 3,
      indicatorLabel: "Dikte Audio",
      prompt: "Dengarkan audio berikut, lalu ketik kata Arab yang kamu dengar:",
      audioPath: "/audio/dict-01.mp3",
      answer: "السِّبَاحَةُ",
      hint: "Artinya: Berenang.",
      energyReward: 25,
    },
    {
      id: "q-06",
      indicator: 3,
      indicatorLabel: "Dikte Audio",
      prompt: "Dengarkan audio berikut, lalu ketik kalimat pendek yang kamu dengar:",
      audioPath: "/audio/dict-02.mp3",
      answer: "هِوَايَتِي الْكِتَابَةُ",
      hint: "Artinya: Hobiku adalah menulis.",
      energyReward: 25,
    },
    // Indikator 4: Menyalin / menulis sesuai contoh (2 soal)
    {
      id: "q-07",
      indicator: 4,
      indicatorLabel: "Menyalin Teks",
      prompt: "Salin kata Arab berikut dengan teliti menggunakan keyboard Arab:",
      arabicPrompt: "التَّصْوِيرُ",
      answer: "التَّصْوِيرُ",
      hint: "Perhatikan huruf Shad, Wawu, Ya', dan Ra'.",
      energyReward: 20,
    },
    {
      id: "q-08",
      indicator: 4,
      indicatorLabel: "Menyalin Teks",
      prompt: "Salin kalimat berikut dengan benar:",
      arabicPrompt: "أُحِبُّ كُرَةَ الْقَدَمِ",
      answer: "أُحِبُّ كُرَةَ الْقَدَمِ",
      hint: "Artinya: Saya suka sepak bola.",
      energyReward: 20,
    },
    // Indikator 5: Mengidentifikasi bentuk kata / pola kalimat (2 soal)
    {
      id: "q-09",
      indicator: 5,
      indicatorLabel: "Identifikasi Pola",
      prompt: "Perhatikan kalimat berikut. Manakah yang merupakan kata kerja (Fi'il) dalam kalimat ini?",
      arabicPrompt: "أُحِبُّ السَّفَرَ مَعَ أُسْرَتِي",
      options: ["أُحِبُّ", "السَّفَرَ", "مَعَ", "أُسْرَتِي"],
      answer: "أُحِبُّ",
      hint: "Fi'il menunjukkan kata kerja (saya suka).",
      energyReward: 20,
    },
    {
      id: "q-10",
      indicator: 5,
      indicatorLabel: "Identifikasi Pola",
      prompt: "Termasuk pola kalimat apakah contoh di bawah ini?",
      arabicPrompt: "هِوَايَتِي رُكُوبُ الدَّرَّاجَةِ",
      options: [
        "Jumlah Ismiyah (diawali kata benda)",
        "Jumlah Fi'liyah (diawali kata kerja)",
        "Kalimat Tanya (Istifham)",
        "Kalimat Perintah (Amr)",
      ],
      answer: "Jumlah Ismiyah (diawali kata benda)",
      hint: "Kata هِوَايَتِي (hobiku) adalah kata benda (Isim).",
      energyReward: 20,
    },
  ],
};
