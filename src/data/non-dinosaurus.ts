import type { DinoRaw } from "./types";

// Hewan prasejarah yang BUKAN dinosaurus. Ditampilkan terpisah dengan penjelasan perbedaannya.
export const nonDinos: DinoRaw[] = [
  {
    id: "pteranodon", nama: "Pteranodon", ilmiah: "Pteranodon longiceps", lafal: "teh-RAN-oh-don", arti: "“sayap tanpa gigi”",
    periode: "kapur", mya: [86, 84], wilayah: ["Amerika Utara"], lokasi: "Kansas, Amerika Serikat (Formasi Niobrara)",
    makan: "Karnivor", ukuran: "Rentang sayap ±5–6 m (perkiraan)", kelompok: "Pterosauria",
    ciri: "Reptil terbang bersayap kulit, paruh tanpa gigi, dan jambul di kepala.",
    hidup: "Terbang di atas laut dangkal dan memakan ikan.",
    fakta: "Pteranodon sering disangka dinosaurus. Sebenarnya ia pterosaurus: kerabat dinosaurus, bukan dinosaurus.",
    cerita: "Pteranodon sering disangka dinosaurus, padahal ia pterosaurus — kerabat dekat, bukan anggota kelompok yang sama. Rentang sayapnya lima sampai enam meter, paruhnya tanpa gigi, dan ada jambul di belakang kepalanya. Ia hidup di tepi laut Amerika Utara Kapur, melayang di atas ombak dan menyambar ikan. Suatu pagi angin laut kuat, dan ia hanya perlu membuka sayap untuk naik tinggi. Di bawahnya, air berkilau. Ia tidak mengepak sekali pun selama beberapa menit.",
  },
  {
    id: "mosasaurus", nama: "Mosasaurus", ilmiah: "Mosasaurus hoffmannii", lafal: "MOH-zuh-SOR-us", arti: "“kadal dari Sungai Meuse”",
    periode: "kapur", mya: [82, 66], wilayah: ["Eropa", "Amerika Utara"], lokasi: "Belanda dan Belgia; juga Amerika Utara (spesies sekerabat)",
    makan: "Karnivor", ukuran: "Panjang ±11–17 m (perkiraan)", kelompok: "Reptil laut",
    ciri: "Reptil laut besar dengan empat sirip dayung dan ekor kuat.",
    hidup: "Pemangsa di laut, memakan ikan, cumi-cumi, dan hewan laut lain.",
    fakta: "Mosasaurus bukan dinosaurus, melainkan reptil laut yang lebih dekat kekerabatannya dengan kadal dan ular masa kini.",
    cerita: "Mosasaurus bukan dinosaurus, melainkan reptil laut yang lebih dekat ke biawak dan ular. Tubuhnya panjang, empat sirip dayung, dan ekor kuat untuk berenang cepat. Di laut Eropa dan Amerika Utara Kapur, ia pemangsa puncak — memangsa ikan, penyu, dan hewan laut lain. Suatu malam ia naik ke permukaan untuk udara, dan bulan memantul di sisiknya. Sebelum fajar, ia kembali ke kedalaman. Laut punya raja sendiri, dan ia tidak berjalan di darat.",
  },
  {
    id: "plesiosaurus", nama: "Plesiosaurus", ilmiah: "Plesiosaurus dolichodeirus", lafal: "PLEE-see-oh-SOR-us", arti: "“mendekati kadal”",
    periode: "jura", mya: [200, 190], wilayah: ["Eropa"], lokasi: "Dorset, Inggris (Lyme Regis)",
    makan: "Karnivor", ukuran: "Panjang ±3,5 m (perkiraan)", kelompok: "Reptil laut",
    ciri: "Reptil laut dengan leher panjang, tubuh lebar, dan empat sirip besar.",
    hidup: "Memakan ikan dan hewan laut kecil.",
    fakta: "Plesiosaurus bukan dinosaurus; ia reptil laut. Fosil-fosil plesiosaur penting ditemukan oleh pemburu fosil Mary Anning.",
    cerita: "Plesiosaurus juga bukan dinosaurus: ia reptil laut dengan leher panjang, tubuh lebar, dan empat sirip besar. Ia berenang dengan cara mengepakkan sirip seperti burung terbang di dalam air. Di laut Eropa Jura, ia bergerak di antara ikan dan cumi-cumi, menangkap mangsa kecil dengan gerakan cepat. Suatu pagi ia muncul ke permukaan, leher panjangnya terangkat seperti tanda tanya, lalu menghilang lagi. Selama bertahun-tahun bentuk tubuhnya membingungkan ilmuwan — dan mungkin itu bagian paling jujurnya.",
  },
  {
    id: "dimetrodon", nama: "Dimetrodon", ilmiah: "Dimetrodon limbatus", lafal: "dy-MET-roh-don", arti: "“gigi dua ukuran”",
    periode: "perm", mya: [295, 272], wilayah: ["Amerika Utara", "Eropa"], lokasi: "Texas dan Oklahoma (AS); Jerman",
    makan: "Karnivor", ukuran: "Panjang ±1,7–4,6 m (perkiraan, tergantung spesies)", kelompok: "Synapsida",
    ciri: "Layar tinggi di punggung dan gigi yang berbeda bentuk.",
    hidup: "Pemangsa darat di zaman Perm.",
    fakta: "Dimetrodon hidup sekitar 40 juta tahun SEBELUM dinosaurus pertama. Ia bukan dinosaurus dan bukan reptil biasa: ia lebih dekat dengan nenek moyang mamalia.",
    ragu: "Fungsi layar punggungnya (mengatur suhu atau pamer) masih diperdebatkan.",
    cerita: "Dimetrodon hidup sekitar empat puluh juta tahun sebelum dinosaurus pertama, dan ia bukan dinosaurus: ia lebih dekat ke nenek moyang mamalia. Layar tinggi di punggungnya mungkin dipakai untuk mengatur suhu tubuh, meski itu masih diperdebatkan. Di Amerika Utara pada zaman Perm, ia pemakan daging dengan gigi berbentuk berbeda-beda. Suatu pagi ia berjemur di batu, membiarkan layarnya menangkap cahaya. Dunia saat itu belum punya dinosaurus sama sekali — hanya ada hewan yang menunggu zaman berganti.",
  },
  {
    id: "quetzalcoatlus", nama: "Quetzalcoatlus", ilmiah: "Quetzalcoatlus northropi", lafal: "ket-sahl-koh-AT-lus", arti: "dari dewa ular berbulu Quetzalcoatl dalam mitologi Aztek",
    periode: "kapur", mya: [68, 66], wilayah: ["Amerika Utara"], lokasi: "Texas, Amerika Serikat",
    makan: "Karnivor", ukuran: "Rentang sayap ±10–11 m (perkiraan)", kelompok: "Pterosauria",
    ciri: "Pterosaurus raksasa dengan leher panjang dan paruh tanpa gigi.",
    hidup: "Mungkin berburu hewan kecil di darat sambil berjalan.",
    fakta: "Salah satu hewan terbang terbesar yang diketahui, tetapi ia bukan dinosaurus.",
    ragu: "Ukuran dan cara hidupnya diperkirakan dari fosil yang tidak lengkap.",
    cerita: "Quetzalcoatlus adalah salah satu hewan terbang terbesar yang diketahui: rentang sayapnya sepuluh sampai sebelas meter. Ia pterosaurus, bukan dinosaurus, dengan leher panjang dan paruh tanpa gigi. Di Amerika Utara Kapur, ia mungkin berjalan di darat dengan empat tungkai seperti bangau raksasa, mencari hewan kecil atau bangkai. Suatu siang ia berdiri di dataran terbuka, tubuhnya setinggi jerapah muda. Ketika angin bertiup, ia membuka sayap dan mengangkat diri tanpa berlari jauh.",
  },
];
