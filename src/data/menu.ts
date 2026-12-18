import beansFlying from '../assets/images/beans_flying.jpg';
import beansGroundSplit from '../assets/images/beans_ground_split.jpg';
import beansMacro from '../assets/images/beans_macro.jpg';
import cupCrema from '../assets/images/cup_crema.jpg';
import icedLatte from '../assets/images/iced_latte.jpg';
import roasterDrum from '../assets/images/roaster_drum.jpg';
import kopiBelumUsai from '../assets/images/kopi_belum_usai.jpg';
import kopiPalingJujur from '../assets/images/kopi_paling_jujur.jpg';
import kopiSebelumPergi from '../assets/images/kopi_sebelum_pergi.jpg';
import kopiSendiri from '../assets/images/kopi_sendiri.jpg';
import kopiSisaKenangan from '../assets/images/kopi_sisa_kenangan.jpg';
import kopiTanpaKabar from '../assets/images/kopi_tanpa_kabar.jpg';
import kopiTanpamu from '../assets/images/kopi_tanpamu.jpg';
import type {
  AddonOption,
  CoffeeLevelOption,
  GrindOption,
  MenuCategory,
  MenuItem,
  RoastOption,
} from '../types';

export const BRAND_IMAGES = {
  beansFlying,
  beansGroundSplit,
  beansMacro,
  cupCrema,
  icedLatte,
  roasterDrum,
};

export const MENU_CATEGORIES: { id: MenuCategory; label: string }[] = [
  { id: 'semua', label: 'Semua Menu' },
  { id: 'kopi', label: 'Kopi Level 0–8' },
  { id: 'biji', label: 'Biji & Kemasan' },
  { id: 'non-kopi', label: 'Non-Kopi' },
  { id: 'camilan', label: 'Camilan' },
];

/**
 * Gacoan-inspired intensity levels tailored for specialty coffee:
 * Combines espresso shot boldness + optional Priangan ginger/spice kick.
 */
export const COFFEE_LEVELS: CoffeeLevelOption[] = [
  {
    level: 0,
    label: 'Kalem',
    tagline: 'Halus & Creamy',
    detail: '1 shot ringan (single ristretto), karakter lembut cocok untuk pemula.',
    extraPrice: 0,
    strength: 1,
  },
  {
    level: 1,
    label: 'Santai',
    tagline: 'Seimbang',
    detail: '1 shot espresso arabika Pangalengan, rasa manis & pahit seimbang.',
    extraPrice: 0,
    strength: 2,
  },
  {
    level: 2,
    label: 'Pas',
    tagline: 'Favorit Harian',
    detail: '1,5 shot arabika medium-dark, aroma karamel dan sedikit hangat.',
    extraPrice: 2000,
    strength: 2,
  },
  {
    level: 3,
    label: 'Mantap',
    tagline: 'Berani',
    detail: 'Double shot (2x espresso), crema tebal dengan hint rempah kayu manis.',
    extraPrice: 3000,
    strength: 3,
  },
  {
    level: 4,
    label: 'Nendang',
    tagline: 'Pahit Tajam',
    detail: 'Double shot pekat + blend robusta Garut, sedikit sengatan jahe hangat.',
    extraPrice: 4000,
    strength: 4,
  },
  {
    level: 6,
    label: 'Gahar',
    tagline: 'Ekstra Pekat',
    detail: '2,5 shot ekstra kuat + infus jahe merah pedas khas Priangan.',
    extraPrice: 6000,
    strength: 4,
  },
  {
    level: 8,
    label: 'Begadang',
    tagline: 'Maksimal Lv. 8',
    detail: 'Triple shot bold + rempah jahe & lada hitam halus. Siap lembur semalaman!',
    extraPrice: 8000,
    strength: 5,
  },
];

export const ROAST_OPTIONS: RoastOption[] = [
  {
    id: 'light',
    label: 'Light Roast',
    detail: 'Asam buah cerah, floral & teh hitam',
    extraPrice: 0,
  },
  {
    id: 'medium',
    label: 'Medium Roast',
    detail: 'Seimbang, cokelat susu & gula aren',
    extraPrice: 0,
  },
  {
    id: 'medium-dark',
    label: 'Medium-Dark',
    detail: 'Body tebal, karamel panggang & kacang',
    extraPrice: 0,
  },
  {
    id: 'dark',
    label: 'Dark Roast',
    detail: 'Pahit mantap, dark chocolate & smoky',
    extraPrice: 5000,
  },
];

export const GRIND_OPTIONS: GrindOption[] = [
  { id: 'whole', label: 'Biji Utuh', detail: 'Paling segar untuk giling sendiri' },
  { id: 'coarse', label: 'Kasar', detail: 'Cocok untuk French Press / Cold Brew' },
  { id: 'medium', label: 'Sedang', detail: 'Cocok untuk V60 / Kalita / Drip Bag' },
  { id: 'fine', label: 'Halus', detail: 'Cocok untuk Kopi Tubruk / Espresso' },
];

export const DRINK_ADDONS: AddonOption[] = [
  { id: 'jahe-pedas', name: 'Sirup Jahe Merah Pedas', price: 3000 },
  { id: 'oat-milk', name: 'Ganti Susu Oat', price: 6000 },
  { id: 'gula-aren', name: 'Ekstra Gula Aren Priangan', price: 3000 },
  { id: 'jelly-kopi', name: 'Coffee Jelly', price: 4000 },
  { id: 'krim-keju', name: 'Foam Krim Gurih', price: 5000 },
];

export const BEAN_ADDONS: AddonOption[] = [
  { id: 'kartu-ucapan', name: 'Kartu Cerita Petani (Hadiah)', price: 0 },
  { id: 'drip-sample', name: 'Bonus 2 Sachet Drip Bag', price: 12000 },
  { id: 'kaleng-kedap', name: 'Toples Kaleng Kedap Udara', price: 25000 },
];

export const SNACK_ADDONS: AddonOption[] = [
  { id: 'sambal-jahe', name: 'Cocolan Saus Karamel Kopi', price: 4000 },
  { id: 'keju-parut', name: 'Ekstra Keju Parut', price: 5000 },
];

export const MENU_ITEMS: MenuItem[] = [
  // Kopi Seduh (Gacoan-style Level 0–8)
  {
    id: 'kopi-aren-priangan',
    name: 'Kopi Gula Aren Priangan',
    category: 'kopi',
    categoryLabel: 'Kopi Level 0–8',
    price: 18000,
    description: 'Es kopi susu ikonik dengan gula aren asli Garut dan racikan level kepekatan pilihanmu.',
    image: icedLatte,
    circularCrop: true,
    mode: 'drink-level',
    availableTemps: ['Es', 'Panas'],
    defaultTemp: 'Es',
    farmerName: 'Kang Dadan',
    harvestRegion: 'Garut, 1.350 mdpl',
    highlightLabel: 'Terlaris',
  },
  {
    id: 'americano-pangalengan',
    name: 'Americano Pangalengan',
    category: 'kopi',
    categoryLabel: 'Kopi Level 0–8',
    price: 15000,
    description: 'Single origin arabika Pangalengan bersih tanpa susu. Pilih dari Kalem sampai Begadang Lv. 8.',
    image: cupCrema,
    circularCrop: true,
    accentTone: 'forest',
    mode: 'drink-level',
    availableTemps: ['Es', 'Panas'],
    defaultTemp: 'Panas',
    farmerName: 'Teh Sari & Kelompok Tani',
    harvestRegion: 'Pangalengan, 1.500 mdpl',
    highlightLabel: 'Signature',
  },
  {
    id: 'kopi-rempah-ciwidey',
    name: 'Kopi Jahe Rempah Ciwidey',
    category: 'kopi',
    categoryLabel: 'Kopi Level 0–8',
    price: 20000,
    description: 'Perpaduan espresso sangrai segar dengan jahe merah hangat, kapulaga, dan kayu manis.',
    image: beansMacro,
    mode: 'drink-level',
    availableTemps: ['Panas', 'Es'],
    defaultTemp: 'Panas',
    farmerName: 'Mang Ujang',
    harvestRegion: 'Ciwidey, 1.420 mdpl',
    highlightLabel: 'Pedas Rempah',
  },
  {
    id: 'cappuccino-roaster',
    name: 'Cappuccino Crema Tebal',
    category: 'kopi',
    categoryLabel: 'Kopi Level 0–8',
    price: 22000,
    description: 'Espresso sangrai harian dengan susu mikrofoam lembut dan profil pahit yang dapat diatur.',
    image: cupCrema,
    circularCrop: true,
    mode: 'drink-level',
    availableTemps: ['Panas', 'Es'],
    defaultTemp: 'Panas',
    farmerName: 'Kang Dadan',
    harvestRegion: 'Garut, 1.350 mdpl',
  },
  {
    id: 'caramel-kopi-tubruk',
    name: 'Kopi Tubruk Sangrai Baru',
    category: 'kopi',
    categoryLabel: 'Kopi Level 0–8',
    price: 14000,
    description: 'Seduhan klasik gilingan halus yang aromatik. Semakin tinggi level, semakin tebal ampas & tendangan.',
    image: beansGroundSplit,
    mode: 'drink-level',
    availableTemps: ['Panas'],
    defaultTemp: 'Panas',
    farmerName: 'Mang Ujang',
    harvestRegion: 'Ciwidey, 1.420 mdpl',
  },
  {
    id: 'iced-latte-butterscotch',
    name: 'Es Kopi Susu Butterscotch',
    category: 'kopi',
    categoryLabel: 'Kopi Level 0–8',
    price: 23000,
    description: 'Rasa gurih karamel mentega bertemu shot arabika segar. Favorit mahasiswa & pekerja muda.',
    image: icedLatte,
    circularCrop: true,
    accentTone: 'forest',
    mode: 'drink-level',
    availableTemps: ['Es', 'Panas'],
    defaultTemp: 'Es',
    farmerName: 'Teh Sari & Kelompok Tani',
    harvestRegion: 'Pangalengan, 1.500 mdpl',
  },

  // Biji & Kemasan — 9 varian bernama (Tabel 2.3a makalah)
  {
    id: 'kopi-sisa-kenangan',
    name: 'Kopi Sisa Kenangan',
    category: 'biji',
    categoryLabel: 'Biji Single Origin · 200 g',
    price: 75000,
    description:
      'Manis yang lama tertinggal di akhir seruputan, seperti kenangan yang sulit dilupakan.',
    flavorProfile: 'Arabika Pangalengan, sangrai medium. Cokelat, karamel, dan rasa manis yang tertinggal di akhir seruputan.',
    suitableFor: 'Untuk kamu yang suka kopi manis-hangat dan lembut di lidah, teman santai sore hari.',
    image: kopiSisaKenangan,
    mode: 'beans-roast',
    defaultRoastId: 'medium',
    farmerName: 'Teh Sari & Kelompok Tani',
    harvestRegion: 'Pangalengan, 1.500 mdpl',
    highlightLabel: 'Manis Karamel',
  },
  {
    id: 'kopi-tanpamu',
    name: 'Kopi Tanpamu',
    category: 'biji',
    categoryLabel: 'Biji Single Origin · 200 g',
    price: 75000,
    description:
      'Pahit-manis yang terasa kurang tanpa teman ngobrol. Pekat, tebal, dan berani.',
    flavorProfile: 'Arabika Garut, sangrai medium-dark. Body tebal, cokelat pekat, kacang, dan asam rendah.',
    suitableFor: 'Untuk penyuka kopi pekat yang mencari body tebal dengan keasaman rendah.',
    image: kopiTanpamu,
    mode: 'beans-roast',
    defaultRoastId: 'medium-dark',
    farmerName: 'Kang Dadan',
    harvestRegion: 'Garut, 1.350 mdpl',
    highlightLabel: 'Pekat',
  },
  {
    id: 'kopi-paling-jujur',
    name: 'Kopi Paling Jujur',
    category: 'biji',
    categoryLabel: 'Biji Single Origin · 200 g',
    price: 75000,
    description:
      'Rasa apa adanya tanpa campuran. Segar, bersih, dan terbuka soal asal-usulnya.',
    flavorProfile: 'Arabika Ciwidey, sangrai light-medium. Floral, jeruk, asam segar dan bersih.',
    suitableFor: 'Selaras dengan QR traceability: pindai kemasannya dan lihat kebun, petani, serta tanggal sangrainya.',
    image: kopiPalingJujur,
    mode: 'beans-roast',
    defaultRoastId: 'light',
    farmerName: 'Mang Ujang',
    harvestRegion: 'Ciwidey, 1.420 mdpl',
    highlightLabel: 'QR Traceability',
  },
  {
    id: 'kopi-sebelum-pergi',
    name: 'Kopi Sebelum Pergi',
    category: 'biji',
    categoryLabel: 'Drip Bag Box · 10 sachet',
    price: 65000,
    description:
      'Seduhan cepat sebelum berangkat kuliah, kerja, atau bepergian. Seimbang dan mudah diterima.',
    flavorProfile: 'Racikan Arabika Priangan, sangrai medium. Seimbang dan mudah diterima.',
    suitableFor: 'Seduh praktis tanpa alat di kos, kantor, atau perjalanan. Dikemas segar maksimal 7 hari sangrai.',
    image: kopiSebelumPergi,
    mode: 'beans-roast',
    defaultRoastId: 'medium',
    noGrind: true,
    farmerName: 'Kang Dadan & Tim',
    harvestRegion: 'Priangan, Jawa Barat',
    highlightLabel: 'Praktis',
  },
  {
    id: 'kopi-belum-usai',
    name: 'Kopi Belum Usai',
    category: 'biji',
    categoryLabel: 'Langganan Bulanan · 2×200 g',
    price: 140000,
    description:
      'Kopi yang terus berlanjut: dua biji berbeda tiap bulan, dikirim terjadwal dari kebun Priangan.',
    flavorProfile: 'Dua biji single origin berbeda tiap bulan, edisi bergilir dari kebun Priangan.',
    suitableFor: 'Untuk pencinta kopi yang ingin pengiriman terjadwal setiap bulan, bebas jeda atau berhenti kapan saja.',
    image: kopiBelumUsai,
    mode: 'beans-roast',
    defaultRoastId: 'medium',
    farmerName: 'Petani Mitra Priangan',
    harvestRegion: 'Priangan, Jawa Barat',
    highlightLabel: 'Hemat Rp10.000',
  },
  {
    id: 'kopi-sendiri',
    name: 'Kopi Sendiri',
    category: 'biji',
    categoryLabel: 'Drip Bag Box · 10 sachet',
    price: 65000,
    description:
      'Ritual satu cangkir untuk waktu pribadi di rumah. Lembut, manis, dan hangat.',
    flavorProfile: 'Arabika Sumedang, sangrai medium. Lembut, manis, dan hangat.',
    suitableFor: 'Untuk menikmati waktu sendiri di rumah dengan satu cangkir yang menenangkan.',
    image: kopiSendiri,
    mode: 'beans-roast',
    defaultRoastId: 'medium',
    noGrind: true,
    farmerName: 'Kelompok Tani Sumedang',
    harvestRegion: 'Sumedang, Jawa Barat',
    highlightLabel: 'Lembut',
  },
  {
    id: 'kopi-dan-sunyi',
    name: 'Kopi & Sunyi',
    category: 'biji',
    categoryLabel: 'Paket B2B Kantor/Kafe · 1 kg',
    price: 260000,
    description:
      'Menemani kerja fokus dan suasana tenang di kantor atau kafe. Lembut dan stabil.',
    flavorProfile: 'House blend sangrai medium. Asam rendah, lembut, stabil untuk mesin espresso dan seduh manual.',
    suitableFor: 'Untuk kantor kecil, studio, atau kedai yang butuh rasa konsisten di setiap batch.',
    image: roasterDrum,
    mode: 'beans-roast',
    defaultRoastId: 'medium',
    farmerName: 'Koperasi Petani Bandung',
    harvestRegion: 'Bandung Selatan',
    highlightLabel: 'House Blend',
  },
  {
    id: 'kopi-untuk-yang-lelah',
    name: 'Kopi Untuk Yang Lelah',
    category: 'biji',
    categoryLabel: 'Drip Bag Box · 10 sachet',
    price: 65000,
    description:
      'Teman lembur dan begadang. Kuat, cokelat, dan karamel, penambah semangat.',
    flavorProfile: 'Racikan sangrai medium-dark. Kuat, cokelat, karamel, dan penambah semangat.',
    suitableFor: 'Teman lembur dan begadang; cocok juga untuk hampers dan hadiah.',
    image: beansFlying,
    accentTone: 'forest',
    mode: 'beans-roast',
    defaultRoastId: 'medium-dark',
    noGrind: true,
    farmerName: 'Kang Dadan & Tim',
    harvestRegion: 'Priangan, Jawa Barat',
    highlightLabel: 'Pilihan Hampers',
  },
  {
    id: 'kopi-tanpa-kabar',
    name: 'Kopi Tanpa Kabar',
    category: 'biji',
    categoryLabel: 'Edisi Kejutan Langganan · 2×200 g',
    price: 140000,
    description:
      'Kejutan yang datang tanpa pemberitahuan. Asal dan rasanya terungkap setelah QR dipindai.',
    flavorProfile: 'Biji pilihan tanpa label asal. Kebun, petani, dan rasanya terungkap setelah QR dipindai.',
    suitableFor: 'Untuk pelanggan yang suka mencoba hal baru dan penasaran dengan isi paketnya.',
    image: kopiTanpaKabar,
    mode: 'beans-roast',
    defaultRoastId: 'medium',
    farmerName: 'Petani Mitra Priangan',
    harvestRegion: 'Rahasia sampai QR dipindai',
    highlightLabel: 'Edisi Kejutan',
  },

  // Non-Kopi
  {
    id: 'matcha-priangan',
    name: 'Matcha Susu Hijau',
    category: 'non-kopi',
    categoryLabel: 'Non-Kopi',
    price: 21000,
    description: 'Bubuk matcha pekat beraroma umami lembut. Level mengatur tingkat kepekatan teh & jahe hangat.',
    image: icedLatte,
    circularCrop: true,
    mode: 'drink-level',
    availableTemps: ['Es', 'Panas'],
    defaultTemp: 'Es',
  },
  {
    id: 'cokelat-panggang',
    name: 'Cokelat Sangrai Garut',
    category: 'non-kopi',
    categoryLabel: 'Non-Kopi',
    price: 19000,
    description: 'Minuman kakao lokal pahit-manis tebal, nikmat dipadu level jahe merah pedas hangat.',
    image: cupCrema,
    circularCrop: true,
    mode: 'drink-level',
    availableTemps: ['Panas', 'Es'],
    defaultTemp: 'Panas',
  },

  // Camilan
  {
    id: 'roti-panggang-aren',
    name: 'Roti Panggang Gula Aren',
    category: 'camilan',
    categoryLabel: 'Camilan',
    price: 15000,
    description: 'Roti bakar mentega renyah disiram sirup gula aren kental dan remahan kopi halus.',
    image: beansGroundSplit,
    mode: 'snack',
  },
  {
    id: 'pisang-goreng-madu',
    name: 'Pisang Goreng Karamel',
    category: 'camilan',
    categoryLabel: 'Camilan',
    price: 16000,
    description: 'Pisang hangat balut karamel renyah, teman pas menemani kopi panas level mantap.',
    image: beansFlying,
    mode: 'snack',
  },
];

export const FARMER_STORIES = [
  {
    id: 'step-1',
    title: '01. Petani Mitra Priangan',
    region: 'Pangalengan, Garut & Ciwidey',
    summary: 'Biji dibeli langsung dari kelompok tani lokal dengan harga layak tanpa rantai perantara panjang.',
  },
  {
    id: 'step-2',
    title: '02. Sangrai Sesuai Pesanan',
    region: 'Batch 1 kg Terkontrol',
    summary: 'Disangrai segar di Bandung dan dikirim maksimal 7 hari setelah tanggal sangrai.',
  },
  {
    id: 'step-3',
    title: '03. QR Kisah di Setiap Struk',
    region: 'Transparansi Asal-Usul',
    summary: 'Setiap struk dan kemasan memuat kode pelacakan asal kebun, tanggal sangrai, dan tips seduh.',
  },
];
