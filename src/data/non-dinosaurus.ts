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
    cerita: "Pteranodon meluncur rendah di atas laut, lalu menyambar ikan dari permukaan air.",
  },
  {
    id: "mosasaurus", nama: "Mosasaurus", ilmiah: "Mosasaurus hoffmannii", lafal: "MOH-zuh-SOR-us", arti: "“kadal dari Sungai Meuse”",
    periode: "kapur", mya: [82, 66], wilayah: ["Eropa", "Amerika Utara"], lokasi: "Belanda dan Belgia; juga Amerika Utara (spesies sekerabat)",
    makan: "Karnivor", ukuran: "Panjang ±11–17 m (perkiraan)", kelompok: "Reptil laut",
    ciri: "Reptil laut besar dengan empat sirip dayung dan ekor kuat.",
    hidup: "Pemangsa di laut, memakan ikan, cumi-cumi, dan hewan laut lain.",
    fakta: "Mosasaurus bukan dinosaurus, melainkan reptil laut yang lebih dekat kekerabatannya dengan kadal dan ular masa kini.",
    cerita: "Mosasaurus berenang di perairan dalam sambil menyapu ekornya yang kuat.",
  },
  {
    id: "plesiosaurus", nama: "Plesiosaurus", ilmiah: "Plesiosaurus dolichodeirus", lafal: "PLEE-see-oh-SOR-us", arti: "“mendekati kadal”",
    periode: "jura", mya: [200, 190], wilayah: ["Eropa"], lokasi: "Dorset, Inggris (Lyme Regis)",
    makan: "Karnivor", ukuran: "Panjang ±3,5 m (perkiraan)", kelompok: "Reptil laut",
    ciri: "Reptil laut dengan leher panjang, tubuh lebar, dan empat sirip besar.",
    hidup: "Memakan ikan dan hewan laut kecil.",
    fakta: "Plesiosaurus bukan dinosaurus; ia reptil laut. Fosil-fosil plesiosaur penting ditemukan oleh pemburu fosil Mary Anning.",
    cerita: "Plesiosaurus mengayuh siripnya pelan, lehernya yang panjang menyusup di antara ikan.",
  },
  {
    id: "dimetrodon", nama: "Dimetrodon", ilmiah: "Dimetrodon limbatus", lafal: "dy-MET-roh-don", arti: "“gigi dua ukuran”",
    periode: "perm", mya: [295, 272], wilayah: ["Amerika Utara", "Eropa"], lokasi: "Texas dan Oklahoma (AS); Jerman",
    makan: "Karnivor", ukuran: "Panjang ±1,7–4,6 m (perkiraan, tergantung spesies)", kelompok: "Synapsida",
    ciri: "Layar tinggi di punggung dan gigi yang berbeda bentuk.",
    hidup: "Pemangsa darat di zaman Perm.",
    fakta: "Dimetrodon hidup sekitar 40 juta tahun SEBELUM dinosaurus pertama. Ia bukan dinosaurus dan bukan reptil biasa: ia lebih dekat dengan nenek moyang mamalia.",
    ragu: "Fungsi layar punggungnya (mengatur suhu atau pamer) masih diperdebatkan.",
    cerita: "Dimetrodon berjemur dengan layarnya di bawah matahari pagi.",
  },
  {
    id: "quetzalcoatlus", nama: "Quetzalcoatlus", ilmiah: "Quetzalcoatlus northropi", lafal: "ket-sahl-koh-AT-lus", arti: "dari dewa ular berbulu Quetzalcoatl dalam mitologi Aztek",
    periode: "kapur", mya: [68, 66], wilayah: ["Amerika Utara"], lokasi: "Texas, Amerika Serikat",
    makan: "Karnivor", ukuran: "Rentang sayap ±10–11 m (perkiraan)", kelompok: "Pterosauria",
    ciri: "Pterosaurus raksasa dengan leher panjang dan paruh tanpa gigi.",
    hidup: "Mungkin berburu hewan kecil di darat sambil berjalan.",
    fakta: "Salah satu hewan terbang terbesar yang diketahui, tetapi ia bukan dinosaurus.",
    ragu: "Ukuran dan cara hidupnya diperkirakan dari fosil yang tidak lengkap.",
    cerita: "Quetzalcoatlus berjalan di dataran sambil memantau sekitar, lalu meluncur ke angkasa.",
  },
];
