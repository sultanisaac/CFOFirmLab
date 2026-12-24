import type { Language } from './i18n';

export interface ServiceDetailItem {
  id: 'tax-advisory' | 'transfer-pricing' | 'private-client' | 'tax-compliance';
  code: string;
  title: string;
  tagline: string;
  summary: string;
  idealFor: string;
  deliverables: string[];
  highlights: Array<{ label: string; value: string }>;
  ctaTier: 'core' | 'growth' | 'cfo';
}

export interface TimelineMilestone {
  year: string;
  title: string;
  description: string;
}

export interface CategorizedFaq {
  category: string;
  q: string;
  a: string;
}

export const NAV_COPY: Record<
  Language,
  {
    home: string;
    services: string;
    about: string;
    howItWorks: string;
    pricing: string;
    faq: string;
    clientPortal: string;
    bookCall: string;
    startRetainer: string;
    allServices: string;
    servicesMenu: Array<{
      id: string;
      href: string;
      title: string;
      desc: string;
    }>;
  }
> = {
  id: {
    home: 'Beranda',
    services: 'Layanan',
    about: 'Tentang Kami',
    howItWorks: 'Cara Kerja',
    pricing: 'Paket & Harga',
    faq: 'FAQ',
    clientPortal: 'Portal Klien',
    bookCall: 'Jadwalkan Konsultasi',
    startRetainer: 'Mulai Retainer Bulanan',
    allServices: 'Lihat Semua Layanan',
    servicesMenu: [
      {
        id: 'tax-advisory',
        href: '/services#tax-advisory',
        title: 'Layanan Konsultasi Pajak',
        desc: 'Perencanaan struktur pajak korporasi, PT PMA, M&A, dan strategi SP2DK.',
      },
      {
        id: 'transfer-pricing',
        href: '/services#transfer-pricing',
        title: 'Layanan Transfer Pricing',
        desc: 'TP Doc (Master File, Local File, CbCR) sesuai PMK 172/2023 & studi pembanding.',
      },
      {
        id: 'private-client',
        href: '/services#private-client',
        title: 'Layanan Klien Privat',
        desc: 'Perpajakan pendiri, eksekutif, family office, aset, dan ekspatriat KITAS.',
      },
      {
        id: 'tax-compliance',
        href: '/services#tax-compliance',
        title: 'Layanan Kepatuhan Pajak',
        desc: 'SPT Masa PPh & PPN bulanan, SPT Tahunan Badan, CoreTax & tutup buku Hari ke-5.',
      },
    ],
  },
  en: {
    home: 'Home',
    services: 'Services',
    about: 'About Us',
    howItWorks: 'How It Works',
    pricing: 'Pricing',
    faq: 'FAQ',
    clientPortal: 'Client Portal',
    bookCall: 'Book Discovery Call',
    startRetainer: 'Start Monthly Retainer',
    allServices: 'View All Services',
    servicesMenu: [
      {
        id: 'tax-advisory',
        href: '/services#tax-advisory',
        title: 'Tax Advisory Services',
        desc: 'Corporate tax structuring, PT PMA planning, M&A due diligence & SP2DK strategy.',
      },
      {
        id: 'transfer-pricing',
        href: '/services#transfer-pricing',
        title: 'Transfer Pricing Services',
        desc: 'Master File, Local File & CbCR (PMK 172/2023), benchmarking & APA/MAP support.',
      },
      {
        id: 'private-client',
        href: '/services#private-client',
        title: 'Private Client Services',
        desc: 'Founders, executives & family office tax compliance, wealth & KITAS advisory.',
      },
      {
        id: 'tax-compliance',
        href: '/services#tax-compliance',
        title: 'Tax Compliance Services',
        desc: 'Monthly SPT Masa PPh & PPN, annual Corporate SPT Badan, CoreTax & Day-5 close.',
      },
    ],
  },
};

export const SERVICES_PAGE_COPY: Record<
  Language,
  {
    eyebrow: string;
    headingPrefix: string;
    headingHighlight: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    deliverablesTitle: string;
    idealForLabel: string;
    bookServiceCta: string;
    startRetainerCta: string;
    crossBorderEyebrow: string;
    crossBorderTitle: string;
    crossBorderDesc: string;
    crossBorderBullets: string[];
    services: ServiceDetailItem[];
  }
> = {
  id: {
    eyebrow: 'PRAKTIK INTI CFOFIRMLAB INDONESIA',
    headingPrefix: 'Layanan Perpajakan & ',
    headingHighlight: 'Strategi Keuangan Terpadu',
    subtitle:
      'Dirancang untuk perusahaan Indonesia (PT, CV), entitas penanaman modal asing (PT PMA), grup multinasional, serta pendiri bisnis yang membutuhkan kepastian kepatuhan pajak dan strategi lintas negara.',
    primaryCta: 'Jadwalkan Konsultasi Gratis',
    secondaryCta: 'Lihat Paket Retainer IDR',
    deliverablesTitle: 'Ruang Lingkup & Deliverable Utama',
    idealForLabel: 'Ideal Untuk',
    bookServiceCta: 'Diskusikan Layanan Ini',
    startRetainerCta: 'Lihat Paket Terkait',
    crossBorderEyebrow: 'STANDAR LINTAS NEGARA & REGULASI DJP',
    crossBorderTitle: 'Satu Tim CPA & Konsultan Pajak untuk Klien Lokal dan Internasional',
    crossBorderDesc:
      'Baik Anda mengelola entitas PT lokal yang sedang ekspansi maupun anak perusahaan PT PMA dengan kantor pusat di Singapura, Eropa, atau Amerika Serikat, seluruh laporan kami disiapkan dalam format dwibahasa yang rapi dan siap audit.',
    crossBorderBullets: [
      'Laporan keuangan & memo pajak tersedia dalam Bahasa Indonesia dan Bahasa Inggris',
      'Kepatuhan penuh terhadap regulasi DJP terbaru termasuk CoreTax & PMK 172/2023',
      'Biaya tetap (fixed fee) transparan dalam IDR tanpa tagihan per jam yang mengejutkan',
      'Akses Portal Klien 24/7 untuk memantau progres SPT, arsip dokumen & komunikasi advisor',
    ],
    services: [
      {
        id: 'tax-advisory',
        code: '01 · TAX ADVISORY',
        title: 'Tax Advisory Services (Konsultasi & Strategi Pajak)',
        tagline: 'Perencanaan pajak proaktif untuk efisiensi hukum dan mitigasi risiko bisnis.',
        summary:
          'Kami membantu manajemen dan investor merancang struktur pajak yang efisien sebelum transaksi dieksekusi. Mulai dari penataan struktur entitas PT/PT PMA, pemanfaatan Perjanjian Penghindaran Pajak Berganda (P3B / Tax Treaty), uji tuntas pajak M&A, hingga pendampingan strategis saat menerima surat klarifikasi SP2DK atau pemeriksaan pajak.',
        idealFor: 'Perusahaan bertumbuh, PT PMA, grup usaha, dan bisnis yang merencanakan restrukturisasi atau pendanaan.',
        deliverables: [
          'Tax Health Check & Diagnostic Review atas histori pembukuan dan SPT',
          'Perencanaan struktur korporasi, dividen, pembiayaan & restrukturisasi M&A',
          'Analisis P3B (Tax Treaty), WHT lintas negara (PPh 26) & surat keterangan domisili (DGT Form)',
          'Pendampingan strategis tanggapan SP2DK, keberatan & mitigasi sengketa pajak',
          'Opini pajak tertulis (Tax Memorandum) dwibahasa untuk direksi dan investor',
        ],
        highlights: [
          { label: 'Fokus Utama', value: 'Efisiensi & Mitigasi Risiko' },
          { label: 'Format Laporan', value: 'Memo Pajak ID / EN' },
          { label: 'Model Biaya', value: 'Retainer / Proyek Tetap' },
        ],
        ctaTier: 'growth',
      },
      {
        id: 'transfer-pricing',
        code: '02 · TRANSFER PRICING',
        title: 'Transfer Pricing Services (Dokumentasi & Kebijakan TP)',
        tagline: 'Dokumentasi TP Doc defensif yang patuh PMK 172/2023 dan standar OECD.',
        summary:
          'Transaksi afiliasi lintas negara maupun domestik kini menjadi fokus utama pemeriksaan DJP. Tim spesialis Transfer Pricing kami menyusun Master File, Local File, dan Country-by-Country Report (CbCR) dengan studi pembanding (benchmarking) yang kokoh agar kewajaran harga transaksi afiliasi Anda terlindungi secara menyeluruh.',
        idealFor: 'Perusahaan PT PMA, anak usaha multinasional, dan grup perusahaan dengan transaksi pihak berelasi.',
        deliverables: [
          'Penyusunan TP Doc lengkap: Dokumen Induk (Master File) & Dokumen Lokal (Local File) sesuai PMK 172/2023',
          'Analisis fungsional (FAR) & studi pembanding database komersial (Benchmarking Study)',
          'Perancangan kebijakan harga transfer (TP Policy) & perjanjian antar-perusahaan (Intercompany Agreements)',
          'Review manajemen fee, royalti, pinjaman pemegang saham & pengujian eksistensi manfaat',
          'Pendampingan pemeriksaan TP, Advance Pricing Agreement (APA) & Mutual Agreement Procedure (MAP)',
        ],
        highlights: [
          { label: 'Regulasi', value: 'PMK 172/2023 & OECD' },
          { label: 'Cakupan', value: 'Master File, Local File, CbCR' },
          { label: 'Dukungan Audit', value: 'Siap Pembelaan Pemeriksaan' },
        ],
        ctaTier: 'cfo',
      },
      {
        id: 'private-client',
        code: '03 · PRIVATE CLIENT',
        title: 'Private Client Services (Layanan Klien Privat & Eksekutif)',
        tagline: 'Pendampingan pajak personal yang rahasia untuk pendiri, komisaris, family office & ekspatriat.',
        summary:
          'Kekayaan pribadi pendiri dan eksekutif memiliki dinamika pajak tersendiri, terutama ketika memiliki kepemilikan saham lintas entitas, aset luar negeri, atau status wajib pajak ekspatriat (KITAS/KITAP). Kami menangani pelaporan SPT Tahunan Orang Pribadi, penataan struktur aset & suksesi keluarga, serta kepatuhan pajak individu secara sangat rahasia.',
        idealFor: 'Pemilik bisnis (HNW founders), direksi/komisaris, family office, dan eksekutif ekspatriat di Indonesia.',
        deliverables: [
          'Pelaporan SPT Tahunan Orang Pribadi (1770 / 1770 S) termasuk rekonsiliasi daftar harta & kewajiban',
          'Perencanaan pajak dividen, capital gain saham, opsi saham (ESOP) & reinvestasi bebas pajak',
          'Konsultasi status subjek pajak luar/dalam negeri (SPDN/SPLN) & perpajakan ekspatriat KITAS',
          'Penataan struktur suksesi kekayaan keluarga (wealth & estate tax planning) dan entitas holding',
          'Ruang brankas dokumen (Document Vault) terenkripsi dan komunikasi khusus bersama Partner CPA',
        ],
        highlights: [
          { label: 'Kerahasiaan', value: 'Akses Vault Terisolasi' },
          { label: 'Klien Khas', value: 'Founder, Direksi & Ekspatriat' },
          { label: 'Pendamping', value: 'Langsung Partner Pajak' },
        ],
        ctaTier: 'cfo',
      },
      {
        id: 'tax-compliance',
        code: '04 · TAX COMPLIANCE',
        title: 'Tax Compliance Services (Kepatuhan Pajak Bulanan & Tahunan)',
        tagline: 'Pelaporan pajak tepat waktu setiap bulan yang terhubung langsung dengan tutup buku Hari ke-5.',
        summary:
          'Hindari denda keterlambatan, selisih ekualisasi PPN, dan kepanikan menjelang tenggat SPT Tahunan. Pod akuntan dan konsultan pajak khusus kami mengelola seluruh siklus kepatuhan pajak bulanan dan tahunan perusahaan Anda secara end-to-end, lengkap dengan kalender pajak live di Portal Klien.',
        idealFor: 'Seluruh perusahaan PT, PT PMA, dan CV yang menginginkan kepatuhan DJP rapi tanpa beban administratif internal.',
        deliverables: [
          'Perhitungan, pembuatan e-Billing & pelaporan SPT Masa PPh 21, PPh 23/26, PPh Final 4(2) & PPh 25',
          'Manajemen faktur pajak (e-Faktur), kredit pajak masukan & pelaporan SPT Masa PPN bulanan',
          'Penyusunan & pelaporan SPT Tahunan PPh Badan (1771) beserta koreksi fiskal terperinci',
          'Ekualisasi berkala antara laporan keuangan akrual (P&L) dengan objek PPN & PPh pemotongan',
          'Kesiapan migrasi & pelaporan penuh melalui sistem CoreTax DJP beserta arsip bukti lapor (BPE)',
        ],
        highlights: [
          { label: 'Tutup Buku', value: 'Terintegrasi SLA Hari ke-5' },
          { label: 'Cakupan SPT', value: 'PPh 21/23/26/4(2), PPN, Badan' },
          { label: 'Arsip BPE', value: 'Tersimpan Otomatis di Portal' },
        ],
        ctaTier: 'growth',
      },
    ],
  },
  en: {
    eyebrow: 'CFOFIRMLAB CORE PRACTICE AREAS',
    headingPrefix: 'Specialized Tax & ',
    headingHighlight: 'Financial Advisory Services',
    subtitle:
      'Engineered for Indonesian enterprises (PT, CV), foreign-owned subsidiaries (PT PMA), multinational groups, and founders who demand compliant execution and cross-border clarity.',
    primaryCta: 'Book Free Discovery Call',
    secondaryCta: 'View Fixed IDR Retainers',
    deliverablesTitle: 'Key Scope & Deliverables',
    idealForLabel: 'Ideal For',
    bookServiceCta: 'Discuss This Service',
    startRetainerCta: 'View Matching Tier',
    crossBorderEyebrow: 'CROSS-BORDER STANDARDS & INDONESIAN DGT COMPLIANCE',
    crossBorderTitle: 'One CPA & Tax Practice Built for Domestic & International Clients',
    crossBorderDesc:
      'Whether you operate a fast-scaling Indonesian PT or a foreign-owned PT PMA reporting to headquarters in Singapore, Europe, or the US, our bilingual advisory pods deliver audit-ready statements and clear tax memorandums in both English and Bahasa Indonesia.',
    crossBorderBullets: [
      'Bilingual financial statements & executive tax memos prepared in English and Indonesian',
      'Full alignment with current Indonesian DGT regulations including CoreTax & PMK 172/2023',
      'Transparent fixed-fee pricing in IDR with zero unpredictable hourly billing',
      '24/7 Client Portal access to track tax calendars, vault filings & direct partner messages',
    ],
    services: [
      {
        id: 'tax-advisory',
        code: '01 · TAX ADVISORY',
        title: 'Tax Advisory Services',
        tagline: 'Proactive corporate tax structuring, cross-border optimization, and audit risk defense.',
        summary:
          'We partner with founders, boards, and global finance teams to structure transactions before tax liabilities lock in. From PT and PT PMA holding structures, Double Tax Treaty (P3B) planning, and M&A tax due diligence to high-stakes SP2DK responses and dispute mitigation, every recommendation is backed by clear written analysis.',
        idealFor: 'Scaling Indonesian companies, PT PMA subsidiaries, holding groups, and businesses preparing for M&A or fundraising.',
        deliverables: [
          'Comprehensive Tax Health Check & historical filing diagnostic review',
          'Corporate structuring, dividend repatriation, financing & M&A tax due diligence',
          'Cross-border Double Tax Treaty (P3B), WHT (PPh 26) & DGT Form compliance advisory',
          'Strategic advisory for DGT clarification letters (SP2DK), tax audits & objection defense',
          'Bilingual written Tax Memorandums ready for boards, auditors, and global HQ',
        ],
        highlights: [
          { label: 'Primary Focus', value: 'Efficiency & Risk Defense' },
          { label: 'Deliverables', value: 'Bilingual EN / ID Memos' },
          { label: 'Fee Structure', value: 'Fixed Retainer or Scope' },
        ],
        ctaTier: 'growth',
      },
      {
        id: 'transfer-pricing',
        code: '02 · TRANSFER PRICING',
        title: 'Transfer Pricing Services',
        tagline: 'Audit-defensible TP Documentation aligned with Indonesian PMK 172/2023 and OECD guidelines.',
        summary:
          'Related-party transactions are among the highest-scrutiny areas during Indonesian tax audits. Our Transfer Pricing specialists prepare defensible Master Files, Local Files, and CbCR disclosures supported by rigorous commercial benchmarking studies so your intercompany pricing withstands DGT examination.',
        idealFor: 'Foreign-owned PT PMA entities, multinational subsidiaries, and domestic business groups with affiliated transactions.',
        deliverables: [
          'Full TP Documentation: Master File & Local File fully compliant with PMK 172/2023',
          'Functional (FAR) analysis and independent commercial database benchmarking studies',
          'Transfer pricing policy design and arm-length intercompany service/loan agreements',
          'Management fee, royalty, and shareholder loan benefit-test defense documentation',
          'TP audit defense support, Advance Pricing Agreements (APA) & MAP coordination',
        ],
        highlights: [
          { label: 'Framework', value: 'PMK 172/2023 & OECD' },
          { label: 'Documentation', value: 'Master File, Local File, CbCR' },
          { label: 'Audit Readiness', value: 'Benchmarked & Defensible' },
        ],
        ctaTier: 'cfo',
      },
      {
        id: 'private-client',
        code: '03 · PRIVATE CLIENT',
        title: 'Private Client Services',
        tagline: 'Discreet personal tax, wealth structuring, and expatriate advisory for founders & families.',
        summary:
          'High-net-worth founders, directors, family offices, and international executives face complex personal reporting rules spanning equity holdings, overseas assets, dividend reinvestment exemptions, and Indonesian residency rules. We provide discreet, partner-led private tax management inside an isolated encrypted vault.',
        idealFor: 'Business owners, C-suite directors, family offices, and foreign executives holding KITAS/KITAP in Indonesia.',
        deliverables: [
          'Annual Individual Tax Return (SPT Tahunan OP 1770 / 1770 S) & net-worth asset reconciliation',
          'Founder dividend exemption planning, capital gains, ESOP & cross-border investment tax',
          'Tax residency determination (SPDN vs. SPLN) and KITAS/expatriate global income advisory',
          'Family wealth, holding entity, and generational succession tax structuring',
          'Partner-led confidential advisory with private encrypted Document Vault storage',
        ],
        highlights: [
          { label: 'Confidentiality', value: 'Isolated Encrypted Vault' },
          { label: 'Client Profile', value: 'Founders, Family Offices & Expats' },
          { label: 'Lead Advisor', value: 'Direct Tax Partner Access' },
        ],
        ctaTier: 'cfo',
      },
      {
        id: 'tax-compliance',
        code: '04 · TAX COMPLIANCE',
        title: 'Tax Compliance Services',
        tagline: 'Accurate monthly and annual Indonesian tax filings synchronized with your Day-5 close.',
        summary:
          'Eliminate late penalties, VAT mismatches, and year-end filing chaos. Our dedicated CPA and tax compliance pod handles every monthly withholding return, VAT e-Faktur cycle, and annual corporate return end-to-end, synced directly to your accrual bookkeeping and live Client Portal tax calendar.',
        idealFor: 'PT, PT PMA, and CV businesses wanting spotless DGT compliance without building a large in-house tax department.',
        deliverables: [
          'Monthly calculation, e-Billing & filing of SPT Masa PPh 21, 23/26, Final 4(2) & PPh 25',
          'Input/output VAT (PPN) management, e-Faktur verification & monthly VAT return filings',
          'Annual Corporate Income Tax Return (SPT Tahunan Badan 1771) with fiscal reconciliation',
          'Ongoing equalization between accrual P&L ledgers, VAT turnover, and withholding objects',
          'Full CoreTax DGT workflow readiness with permanent filing receipt (BPE) archiving in Portal',
        ],
        highlights: [
          { label: 'Bookkeeping Sync', value: 'Aligned with Day-5 Close' },
          { label: 'Filings Covered', value: 'PPh 21/23/26/4(2), PPN, Corporate' },
          { label: 'Filing Receipts', value: 'Archived Live in Portal' },
        ],
        ctaTier: 'growth',
      },
    ],
  },
};

export const ABOUT_PAGE_COPY: Record<
  Language,
  {
    eyebrow: string;
    headingPrefix: string;
    headingHighlight: string;
    subtitle: string;
    profileEyebrow: string;
    profileTitle: string;
    profileParagraphs: string[];
    profileStats: Array<{ value: string; label: string }>;
    historyEyebrow: string;
    historyTitle: string;
    historySubtitle: string;
    milestones: TimelineMilestone[];
    visionEyebrow: string;
    visionTitle: string;
    visionBody: string;
    missionEyebrow: string;
    missionTitle: string;
    missionItems: string[];
    valuesTitle: string;
    values: Array<{ title: string; desc: string }>;
    teamEyebrow: string;
    teamTitle: string;
    teamSubtitle: string;
    ctaTitle: string;
    ctaDesc: string;
    ctaPrimary: string;
    ctaSecondary: string;
  }
> = {
  id: {
    eyebrow: 'TENTANG CFOFIRMLAB',
    headingPrefix: 'Partner Keuangan & Pajak Modern untuk ',
    headingHighlight: 'Bisnis Indonesia & Global',
    subtitle:
      'Kami menggabungkan ketelitian konsultan pajak berlisensi, disiplin pembukuan akrual, dan teknologi portal finansial real-time dalam satu firma berbiaya tetap yang transparan.',
    profileEyebrow: 'PROFIL PERUSAHAAN',
    profileTitle: 'Dibangun di Jakarta SCBD untuk Menjawab Standar Klien Lokal dan Internasional',
    profileParagraphs: [
      'CFOFirmLab adalah firma konsultan akuntansi, perpajakan, Transfer Pricing, dan Fractional CFO modern yang melayani perusahaan PT lokal, entitas penanaman modal asing (PT PMA), perusahaan rintisan teknologi, hingga klien privat lintas negara.',
      'Kami mendirikan CFOFirmLab karena melihat kesenjangan besar di pasar: banyak firma tradisional masih bekerja secara reaktif menjelang tenggat pajak, lambat menutup buku bulanan, dan menagih biaya per jam yang tidak terduga. Sebaliknya, tim pod dedikasi kami menggabungkan keahlian CPA, spesialis pajak Indonesia, dan Fractional CFO dengan Portal Klien digital yang terbuka 24/7.',
      'Dari kepatuhan SPT Masa bulanan dan dokumentasi TP Doc PMK 172/2023 hingga model proyeksi arus kas 13 minggu untuk rapat dewan investor, setiap klien mendapatkan visibilitas finansial penuh tanpa beban merekrut departemen keuangan internal yang mahal.',
    ],
    profileStats: [
      { value: '340+', label: 'Klien Aktif PT & PT PMA' },
      { value: 'Rp 28T+', label: 'Pendapatan Klien Dikelola' },
      { value: 'Hari ke-5', label: 'SLA Tutup Buku Bulanan' },
      { value: '98,6%', label: 'Tingkat Retensi Klien' },
    ],
    historyEyebrow: 'SEJARAH FIRMA',
    historyTitle: 'Perjalanan Pertumbuhan CFOFirmLab',
    historySubtitle: 'Evolusi dari praktik konsultasi pajak independen menjadi platform advisory keuangan terintegrasi.',
    milestones: [
      {
        year: '2019',
        title: 'Pendirian Praktik Konsultasi Pajak & Akuntansi',
        description:
          'Didirikan oleh mantan praktisi Big-4 dan auditor korporasi di Jakarta dengan fokus membantu founder teknologi dan UKM bertumbuh menata pembukuan akrual dan kepatuhan SPT secara rapi.',
      },
      {
        year: '2021',
        title: 'Ekspansi Layanan PT PMA & Transfer Pricing',
        description:
          'Meluncurkan divisi khusus Tax Advisory lintas negara dan Transfer Pricing untuk melayani gelombang investasi asing (PT PMA) dari Singapura, Eropa, Australia, dan Amerika Serikat.',
      },
      {
        year: '2023',
        title: 'Peluncuran Layanan Fractional CFO & Private Client',
        description:
          'Memperluas layanan ke pemodelan finansial 3 tahun, proyeksi kas 13 minggu, kesiapan data room pendanaan, serta layanan Private Client khusus bagi pemilik usaha dan eksekutif ekspatriat.',
      },
      {
        year: '2025 hingga Kini',
        title: 'Platform Digital Client Portal & Integrasi Xendit',
        description:
          'Menghadirkan Portal Dokumen & Laporan Klien real-time dengan penagihan retainer tetap IDR via Xendit, kesiapan penuh CoreTax DJP, dan jaminan SLA tutup buku Hari ke-5.',
      },
    ],
    visionEyebrow: 'VISI KAMI',
    visionTitle: 'Menjadi Mitra Keuangan & Perpajakan Paling Transparan di Asia Tenggara',
    visionBody:
      'Mewujudkan ekosistem bisnis di mana setiap pendiri perusahaan dan investor lintas negara di Indonesia dapat mengambil keputusan strategis berdasarkan angka keuangan yang akurat, patuh hukum, dan tersedia tepat waktu setiap bulan.',
    missionEyebrow: 'MISI KAMI',
    missionTitle: 'Bagaimana Kami Mewujudkannya Setiap Hari',
    missionItems: [
      'Menghadirkan pembukuan akrual siap audit dengan jaminan tutup buku tepat waktu paling lambat Hari Kerja ke-5.',
      'Memberikan perencanaan pajak proaktif, kepatuhan DJP tanpa celah, dan dokumentasi Transfer Pricing yang tahan uji audit.',
      'Menghilangkan ketidakpastian tagihan per jam melalui struktur biaya bulanan tetap dalam IDR yang jelas sejak Hari ke-1.',
      'Memadukan keahlian advisor manusia berlisensi dengan Portal Klien digital yang aman, dwibahasa (ID/EN), dan transparan.',
    ],
    valuesTitle: 'Nilai Inti & Standar Layanan Kami',
    values: [
      {
        title: 'Kejelasan Tanpa Biaya Tersembunyi',
        desc: 'Setiap layanan disepakati di awal dalam surat perikatan digital dengan biaya tetap IDR.',
      },
      {
        title: 'Proaktif Sebelum Tenggat',
        desc: 'Kami memantau proyeksi pajak dan arus kas sepanjang tahun, bukan hanya saat akhir tahun fiskal.',
      },
      {
        title: 'Standar Global, Keahlian Lokal',
        desc: 'Penguasaan mendalam regulasi DJP Indonesia dipadukan dengan standar pelaporan IFRS/US GAAP.',
      },
      {
        title: 'Kerahasiaan Tingkat Firma CPA',
        desc: 'Seluruh dokumen dan laporan tersimpan di ruang kerja klien terisolasi dengan kontrol akses ketat.',
      },
    ],
    teamEyebrow: 'TIM KEPEMIMPINAN',
    teamTitle: 'Didukung Pod Partner CPA, Pajak & CFO Berpengalaman',
    teamSubtitle: 'Setiap klien terhubung langsung dengan tim spesialis, bukan staf junior yang terus berganti.',
    ctaTitle: 'Siap Mengenal Tim Advisor Khusus untuk Perusahaan Anda?',
    ctaDesc: 'Jadwalkan sesi diagnostik 30 menit gratis untuk membahas kebutuhan pembukuan, pajak, atau Transfer Pricing Anda.',
    ctaPrimary: 'Jadwalkan Konsultasi Gratis',
    ctaSecondary: 'Jelajahi Semua Layanan',
  },
  en: {
    eyebrow: 'ABOUT CFOFIRMLAB',
    headingPrefix: 'A Modern Finance & Tax Partner for ',
    headingHighlight: 'Indonesian & Global Businesses',
    subtitle:
      'We combine licensed tax and CPA rigor, accrual bookkeeping discipline, and a live client financial portal inside one transparent fixed-fee advisory firm.',
    profileEyebrow: 'COMPANY PROFILE',
    profileTitle: 'Built in Jakarta SCBD to Serve Domestic Founders and International Groups',
    profileParagraphs: [
      'CFOFirmLab is a modern accounting, tax advisory, Transfer Pricing, and Fractional CFO firm serving Indonesian companies (PT, CV), foreign-owned subsidiaries (PT PMA), venture-backed startups, and international private clients.',
      'We founded CFOFirmLab to solve a persistent market gap: traditional accounting firms still operate reactively right before tax deadlines, close books weeks late, and bill unpredictable hourly fees. Our dedicated advisory pods pair licensed CPAs, Indonesian tax specialists, and Fractional CFOs with a live 24/7 digital Client Portal.',
      'From monthly SPT Masa compliance and PMK 172/2023 Transfer Pricing documentation to 13-week cash runway models and investor board decks, every client receives executive financial clarity without the overhead of building a full in-house finance team.',
    ],
    profileStats: [
      { value: '340+', label: 'Active PT & PT PMA Clients' },
      { value: 'Rp 28T+', label: 'Client Revenue Managed' },
      { value: 'Day 5', label: 'Monthly Close SLA' },
      { value: '98.6%', label: 'Annual Client Retention' },
    ],
    historyEyebrow: 'FIRM HISTORY',
    historyTitle: 'How CFOFirmLab Evolved',
    historySubtitle: 'From an independent Jakarta tax practice to an integrated bilingual finance and CFO platform.',
    milestones: [
      {
        year: '2019',
        title: 'Founding of the Tax & Accounting Practice',
        description:
          'Established in Jakarta by former Big-4 advisors and corporate controllers to help growing founders establish clean accrual books and disciplined monthly tax filings.',
      },
      {
        year: '2021',
        title: 'Expansion into PT PMA & Transfer Pricing',
        description:
          'Launched dedicated cross-border Tax Advisory and Transfer Pricing practices supporting foreign-owned Indonesian subsidiaries headquartered in Singapore, Europe, Australia, and the US.',
      },
      {
        year: '2023',
        title: 'Fractional CFO & Private Client Desk',
        description:
          'Expanded into 3-year driver-based financial modeling, 13-week cash forecasting, fundraising data rooms, and discreet Private Client tax structuring for founders and expatriates.',
      },
      {
        year: '2025 to Present',
        title: 'Live Digital Client Portal & Xendit Platform',
        description:
          'Introduced our real-time Client Document & Report Portal with fixed IDR retainers via Xendit, full Indonesian CoreTax readiness, and our guaranteed Day-5 monthly close SLA.',
      },
    ],
    visionEyebrow: 'OUR VISION',
    visionTitle: 'To Be Southeast Asia’s Most Transparent Finance & Tax Advisory Firm',
    visionBody:
      'To build a business landscape where every founder, board, and cross-border investor operating in Indonesia makes decisive moves backed by accurate, compliant, on-time monthly numbers.',
    missionEyebrow: 'OUR MISSION',
    missionTitle: 'How We Deliver Clarity Every Month',
    missionItems: [
      'Deliver audit-ready accrual financial statements guaranteed by Business Day 5 every month.',
      'Provide proactive year-round tax strategy, spotless Indonesian DGT compliance, and audit-defensible Transfer Pricing.',
      'Eliminate hourly billing surprises with transparent fixed monthly IDR pricing agreed upfront.',
      'Pair licensed human CPA and CFO partners with a secure, bilingual (ID/EN) Client Portal.',
    ],
    valuesTitle: 'Our Core Values & Client Guarantees',
    values: [
      {
        title: 'Radical Fee Transparency',
        desc: 'Every engagement is scoped upfront in a digital fixed-fee IDR agreement with zero surprise hours.',
      },
      {
        title: 'Proactive Year-Round Posture',
        desc: 'We monitor tax reserves, equalization, and cash runway every month rather than waiting for year-end.',
      },
      {
        title: 'Global Standards, Local Depth',
        desc: 'Deep mastery of Indonesian DGT tax rules combined with international IFRS and investor reporting clarity.',
      },
      {
        title: 'CPA-Grade Confidentiality',
        desc: 'All statements and corporate filings reside in isolated, access-controlled client vaults.',
      },
    ],
    teamEyebrow: 'LEADERSHIP POD',
    teamTitle: 'Led by Experienced CPAs, Tax Leads & Fractional CFOs',
    teamSubtitle: 'Every client works directly with senior dedicated specialists rather than rotating junior generalists.',
    ctaTitle: 'Ready to Meet Your Dedicated Advisory Pod?',
    ctaDesc: 'Book a free 30-minute diagnostic call to discuss your bookkeeping, tax compliance, or Transfer Pricing roadmap.',
    ctaPrimary: 'Book Free Discovery Call',
    ctaSecondary: 'Explore All Services',
  },
};

export const HOW_IT_WORKS_COPY: Record<
  Language,
  {
    eyebrow: string;
    headingPrefix: string;
    headingHighlight: string;
    subtitle: string;
    stagesEyebrow: string;
    stagesTitle: string;
    stages: Array<{
      num: string;
      badge: string;
      title: string;
      desc: string;
      bullets: string[];
      ctaLabel: string;
      ctaHref: string;
    }>;
    onboardingEyebrow: string;
    onboardingTitle: string;
    onboardingSubtitle: string;
    weeks: Array<{ week: string; title: string; items: string[] }>;
    closeEyebrow: string;
    closeTitle: string;
    closeSubtitle: string;
    closeDays: Array<{ day: string; title: string; owner: string; desc: string }>;
    switchEyebrow: string;
    switchTitle: string;
    switchDesc: string;
    switchSteps: string[];
    ctaTitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
  }
> = {
  id: {
    eyebrow: 'CARA KERJA CFOFIRMLAB',
    headingPrefix: 'Dari Konsultasi Awal Hingga ',
    headingHighlight: 'Tutup Buku Hari ke-5 Secara Otomatis',
    subtitle:
      'Kami merancang proses onboarding digital yang rapi tanpa email berantakan. Dalam 4 tahap jelas, perusahaan Anda memiliki tim CPA, konsultan pajak, dan Portal Klien yang aktif sepenuhnya.',
    stagesEyebrow: '4 TAHAP PERJALANAN KLIEN',
    stagesTitle: 'Alur Kerja Terstruktur dari Hari Pertama',
    stages: [
      {
        num: '01',
        badge: 'Tahap 1',
        title: 'Pilih Paket Tetap & Lingkup Layanan',
        desc: 'Bandingkan paket Bookkeeping Core, Growth + Tax, atau Fractional CFO dalam IDR, atau sesuaikan layanan khusus seperti Transfer Pricing dan Private Client.',
        bullets: [
          'Harga tetap bulanan atau kuartalan (hemat 10%)',
          'Lingkup deliverable tertulis jelas sejak awal',
          'Bisa menambahkan layanan catch-up atau studi pajak khusus',
        ],
        ctaLabel: 'Lihat Paket & Harga',
        ctaHref: '/#pricing',
      },
      {
        num: '02',
        badge: 'Tahap 2',
        title: 'Sesi Diagnostik Gratis 30 Menit',
        desc: 'Bertemu langsung dengan Partner CPA kami untuk mengevaluasi kondisi pembukuan, kepatuhan SPT, software akuntansi saat ini, serta potensi penghematan pajak.',
        bullets: [
          'Pilih jadwal live yang langsung terkonfirmasi via Zoom & file .ics',
          'Review cepat atas struktur entitas PT / PT PMA dan kesiapan CoreTax',
          'Tanpa komitmen dan tanpa biaya konsultasi awal',
        ],
        ctaLabel: 'Jadwalkan Konsultasi',
        ctaHref: '/book',
      },
      {
        num: '03',
        badge: 'Tahap 3',
        title: 'Aktivasi Retainer & Pembayaran Xendit',
        desc: 'Tanda tangani surat perikatan biaya tetap secara digital, buat akun Portal Klien, dan selesaikan pembayaran melalui Xendit Virtual Account, QRIS, E-Wallet, atau Kartu Korporasi.',
        bullets: [
          'Aktivasi ruang kerja Portal Klien seketika setelah pembayaran terverifikasi',
          'Surat perikatan PDF & checklist onboarding otomatis masuk ke Document Vault',
          'Tim pod dedikasi ditugaskan dalam waktu kurang dari 24 jam kerja',
        ],
        ctaLabel: 'Aktifkan Retainer Sekarang',
        ctaHref: '/retainer',
      },
      {
        num: '04',
        badge: 'Tahap 4',
        title: 'Operasional Bulanan & Portal Klien Live',
        desc: 'Pantau KPI keuangan, unduh laporan P&L/Neraca/Arus Kas dalam CSV/PDF, kelola permintaan dokumen CPA, cek kalender SPT, dan chat langsung dengan pod advisor Anda.',
        bullets: [
          'Tutup buku bulanan dijamin selesai paling lambat Hari Kerja ke-5',
          'Pelaporan SPT Masa bulanan & proyeksi pajak kuartalan tepat waktu',
          'Pesan tak terbatas bersama advisor tanpa biaya per jam',
        ],
        ctaLabel: 'Coba Demo Portal Klien',
        ctaHref: '/portal/login',
      },
    ],
    onboardingEyebrow: 'PETA JALAN 30 HARI PERTAMA',
    onboardingTitle: 'Apa yang Terjadi Setelah Anda Bergabung',
    onboardingSubtitle: 'Transisi mulus tanpa mengganggu operasional harian bisnis Anda.',
    weeks: [
      {
        week: 'Minggu 1',
        title: 'Koneksi Sistem & Serah Terima Data',
        items: [
          'Kickoff call bersama Fractional CFO & Tax Lead',
          'Koneksi akses read-only bank, Jurnal/Xero/QuickBooks & payroll',
          'Unggah SPT tahun sebelumnya & akta perusahaan ke Vault',
        ],
      },
      {
        week: 'Minggu 2',
        title: 'Diagnostik Saldo Awal & Kepatuhan Pajak',
        items: [
          'Pembersihan bagan akun (Chart of Accounts) standar manajemen',
          'Review histori pelaporan PPh & PPN serta cek risiko SP2DK',
          'Penetapan kalender tenggat pajak spesifik entitas Anda',
        ],
      },
      {
        week: 'Minggu 3',
        title: 'Otomatisasi Alur Tutup Buku & Payroll',
        items: [
          'Sinkronisasi aturan rekonsiliasi bank, Xendit/Stripe & kartu',
          'Integrasi jurnal gaji, BPJS, PPh 21 & jadwal depresiasi aset',
          'Penyiapan dasbor KPI & laporan kas di Portal Klien',
        ],
      },
      {
        week: 'Minggu 4',
        title: 'Tutup Buku Pertama & Rapat Strategi',
        items: [
          'Publikasi paket laporan keuangan akrual pertama di Portal',
          'Presentasi temuan margin, arus kas & estimasi cadangan pajak',
          'Masuk ke ritme tutup buku rutin Hari Kerja ke-5 setiap bulan',
        ],
      },
    ],
    closeEyebrow: 'RITME BULANAN KAMI',
    closeTitle: 'Di Balik Jaminan Tutup Buku Hari Kerja ke-5',
    closeSubtitle: 'Setiap langkah terlacak transparan di tab Close & Tax Tracker pada Portal Klien Anda.',
    closeDays: [
      {
        day: 'Hari 1',
        title: 'Sinkronisasi Bank & Mutasi',
        owner: 'Senior Bookkeeper',
        desc: 'Tarik seluruh mutasi rekening bank, payment gateway, dan kartu korporasi bulan berjalan.',
      },
      {
        day: 'Hari 2',
        title: 'Jurnal Payroll, BPJS & Akrual',
        owner: 'Senior Bookkeeper',
        desc: 'Pencatatan beban gaji, PPh 21, biaya dibayar di muka, penyusutan, dan pendapatan ditangguhkan.',
      },
      {
        day: 'Hari 3',
        title: 'Rekonsiliasi AP/AR & PPN',
        owner: 'Senior Bookkeeper',
        desc: 'Pencocokan aging piutang/utang usaha serta ekualisasi faktur pajak keluaran & masukan.',
      },
      {
        day: 'Hari 4',
        title: 'Review Controller CPA & Pajak',
        owner: 'Tax Strategy Lead',
        desc: 'Analisis fluktuasi margin, validasi koreksi fiskal, dan pembaruan estimasi cadangan pajak.',
      },
      {
        day: 'Hari 5',
        title: 'Publikasi Paket & Board Summary',
        owner: 'Managing CPA / CFO',
        desc: 'Laporan Laba Rugi, Neraca, Arus Kas & catatan eksekutif dipublikasikan live ke Portal Klien.',
      },
    ],
    switchEyebrow: 'BERALIH DARI AKUNTAN LAMA',
    switchTitle: 'Pindah ke CFOFirmLab Tanpa Repot? Kami Tangani Semuanya.',
    switchDesc:
      'Banyak klien datang di pertengahan tahun fiskal dengan pembukuan yang tertinggal. Kami berkomunikasi langsung dengan akuntan sebelumnya untuk serah terima kertas kerja dan memastikan transisi berjalan mulus.',
    switchSteps: [
      'Anda cukup memberikan surat kuasa serah terima data standar',
      'Tim kami mengambil trial balance, daftar aset tetap, dan arsip SPT terakhir',
      'Jika ada bulan tertinggal, kami selesaikan lewat paket Historical Catch-Up tetap',
      'Data pembukuan tetap 100% milik perusahaan Anda di QuickBooks, Xero, atau Jurnal',
    ],
    ctaTitle: 'Ingin Melihat Alur Kerja Ini Secara Langsung?',
    ctaPrimary: 'Jadwalkan Sesi Diagnostik Gratis',
    ctaSecondary: 'Jelajahi Demo Portal Klien',
  },
  en: {
    eyebrow: 'HOW CFOFIRMLAB WORKS',
    headingPrefix: 'From First Call to ',
    headingHighlight: 'Guaranteed Day-5 Monthly Closes',
    subtitle:
      'We replaced scattered email threads and delayed spreadsheets with a structured 4-stage onboarding system that gets your CPA pod, tax calendar, and live Client Portal running smoothly.',
    stagesEyebrow: 'THE 4-STAGE CLIENT JOURNEY',
    stagesTitle: 'A Clear, Frictionless Process From Day One',
    stages: [
      {
        num: '01',
        badge: 'Stage 1',
        title: 'Select Your Fixed Monthly Tier',
        desc: 'Compare Bookkeeping Core, Growth + Tax, or Fractional CFO Advisory in transparent IDR pricing, or scope specialized Tax Advisory, Transfer Pricing, and Private Client engagements.',
        bullets: [
          'Fixed monthly or quarterly billing (save 10% quarterly)',
          'Every deliverable and close SLA spelled out upfront',
          'Attach catch-up bookkeeping or tax studies at fixed add-on rates',
        ],
        ctaLabel: 'Compare Tiers & Pricing',
        ctaHref: '/#pricing',
      },
      {
        num: '02',
        badge: 'Stage 2',
        title: 'Free 30-Min Financial Diagnostic Call',
        desc: 'Meet directly with our Lead CPA to audit your current books, Indonesian tax compliance status, accounting stack, and immediate tax optimization opportunities.',
        bullets: [
          'Instant slot reservation with Zoom link & downloadable .ics invite',
          'Entity review (PT, PT PMA, CV) and CoreTax / TP Doc readiness check',
          'Zero obligation and zero consultation fee',
        ],
        ctaLabel: 'Book Discovery Call',
        ctaHref: '/book',
      },
      {
        num: '03',
        badge: 'Stage 3',
        title: 'Digital Retainer & Xendit Activation',
        desc: 'E-sign your fixed-fee engagement letter, create your Client Portal credentials, and settle via Xendit Virtual Account, QRIS, E-Wallet, or Corporate Card.',
        bullets: [
          'Client Portal workspace provisions automatically upon payment',
          'Signed engagement PDF & onboarding checklist saved straight to Vault',
          'Dedicated CPA and CFO pod assigned within 24 business hours',
        ],
        ctaLabel: 'Activate Retainer Now',
        ctaHref: '/retainer',
      },
      {
        num: '04',
        badge: 'Stage 4',
        title: 'Monthly Day-5 Close & Live Portal',
        desc: 'Monitor real-time KPIs, inspect accrual P&L/Balance Sheet/Cash Flow statements with CSV exports, fulfill CPA document requests, and message your pod anytime.',
        bullets: [
          'Guaranteed Business Day 5 monthly close delivery SLA',
          'On-time monthly SPT Masa filings & proactive quarterly tax forecasts',
          'Unlimited portal advisor messaging with zero hourly charges',
        ],
        ctaLabel: 'Explore Live Demo Portal',
        ctaHref: '/portal/login',
      },
    ],
    onboardingEyebrow: 'YOUR FIRST 30 DAYS',
    onboardingTitle: 'Week-by-Week Onboarding Roadmap',
    onboardingSubtitle: 'Engineered to get you live cleanly without disrupting your daily operations.',
    weeks: [
      {
        week: 'Week 1',
        title: 'System Connections & Vault Handoff',
        items: [
          'Kickoff call with your Fractional CFO & Tax Lead',
          'Read-only bank feeds, QuickBooks/Xero/Jurnal & payroll connections',
          'Upload prior-year tax returns & corporate docs to encrypted Vault',
        ],
      },
      {
        week: 'Week 2',
        title: 'Opening Balances & Tax Diagnostic',
        items: [
          'Standardize Chart of Accounts for clean executive reporting',
          'Review prior PPh/PPN filings, equalization & SP2DK risk items',
          'Publish your custom entity tax calendar inside the Portal',
        ],
      },
      {
        week: 'Week 3',
        title: 'Close Automation & Payroll Sync',
        items: [
          'Configure automated bank, Xendit/Stripe & corporate card rules',
          'Align payroll journals, BPJS, withholding taxes & depreciation',
          'Configure live KPI cards and monthly cash trend dashboard',
        ],
      },
      {
        week: 'Week 4',
        title: 'First Accrual Close & Strategy Review',
        items: [
          'Publish your first full monthly accrual financial package',
          'Executive walkthrough of margins, cash runway & tax reserves',
          'Enter our recurring Business Day 5 monthly close rhythm',
        ],
      },
    ],
    closeEyebrow: 'MONTHLY OPERATING RHYTHM',
    closeTitle: 'Inside Our Business Day-5 Monthly Close',
    closeSubtitle: 'Every milestone updates live inside your Portal Close & Tax Tracker.',
    closeDays: [
      {
        day: 'Day 1',
        title: 'Bank & Payment Feed Sync',
        owner: 'Senior Bookkeeper',
        desc: 'Ingest and verify every bank account, payment gateway, and corporate card transaction.',
      },
      {
        day: 'Day 2',
        title: 'Payroll, Accruals & Amortization',
        owner: 'Senior Bookkeeper',
        desc: 'Post payroll journals, withholding taxes, prepaids, depreciation, and deferred revenue.',
      },
      {
        day: 'Day 3',
        title: 'AP / AR & VAT Equalization',
        owner: 'Senior Bookkeeper',
        desc: 'Tie out vendor bills, customer aging, and input/output VAT (e-Faktur) alignment.',
      },
      {
        day: 'Day 4',
        title: 'CPA Controller & Tax Reserve Review',
        owner: 'Tax Strategy Lead',
        desc: 'Flux analysis across margins, fiscal reconciliation checks, and tax reserve updates.',
      },
      {
        day: 'Day 5',
        title: 'Publish Reports & Executive Summary',
        owner: 'Managing CPA / CFO',
        desc: 'Accrual P&L, Balance Sheet, Cash Flow & CFO notes go live in your Client Portal.',
      },
    ],
    switchEyebrow: 'SWITCHING ACCOUNTANTS',
    switchTitle: 'Switching Mid-Year? We Handle the Entire Transition.',
    switchDesc:
      'Most of our clients join mid-year when their prior bookkeeper falls behind or misses tax nuances. We coordinate the handoff professionally so nothing slips through the cracks.',
    switchSteps: [
      'You sign a simple handoff authorization letter',
      'Our team collects your trial balance, fixed asset schedule, and prior tax filings',
      'Any overdue months are brought current via a transparent fixed-fee Catch-Up add-on',
      'Your accounting ledger stays 100% owned by your company in QuickBooks, Xero, or Jurnal',
    ],
    ctaTitle: 'Want to Walk Through Your Onboarding Plan?',
    ctaPrimary: 'Book Free Discovery Call',
    ctaSecondary: 'Explore Demo Portal',
  },
};

export const FAQ_PAGE_COPY: Record<
  Language,
  {
    eyebrow: string;
    headingPrefix: string;
    headingHighlight: string;
    subtitle: string;
    searchPlaceholder: string;
    allCategory: string;
    noResults: string;
    stillHaveTitle: string;
    stillHaveDesc: string;
    bookCta: string;
    portalCta: string;
    faqs: CategorizedFaq[];
  }
> = {
  id: {
    eyebrow: 'PUSAT BANTUAN & PERTANYAAN UMUM',
    headingPrefix: 'Pertanyaan yang Sering ',
    headingHighlight: 'Diajukan Klien',
    subtitle:
      'Jawaban lengkap mengenai biaya tetap IDR, Tax Advisory, Transfer Pricing (PMK 172/2023), layanan Private Client, kepatuhan pajak bulanan, hingga keamanan Portal Klien.',
    searchPlaceholder: 'Cari pertanyaan (misal: TP Doc, PT PMA, Xendit, SPT, harga)...',
    allCategory: 'Semua Topik',
    noResults: 'Tidak ada pertanyaan yang cocok dengan kata kunci tersebut. Coba kata kunci lain atau jadwalkan konsultasi gratis.',
    stillHaveTitle: 'Masih Punya Pertanyaan Khusus untuk Entitas Anda?',
    stillHaveDesc: 'Diskusikan langsung situasi pembukuan, PT PMA, atau kebutuhan pajak Anda dalam panggilan diagnostik 30 menit gratis.',
    bookCta: 'Jadwalkan Konsultasi Gratis',
    portalCta: 'Coba Demo Portal',
    faqs: [
      {
        category: 'Harga & Retainer',
        q: 'Apakah biaya bulanan benar-benar tetap tanpa tagihan per jam?',
        a: 'Ya, 100% tetap. Seluruh paket CFOFirmLab disepakati sebagai retainer bulanan (atau kuartalan hemat 10%) dalam mata uang IDR. Pertanyaan rutin via Portal Klien dan sesi review berkala tidak pernah dikenakan biaya per jam tambahan.',
      },
      {
        category: 'Harga & Retainer',
        q: 'Apakah ada kontrak jangka panjang yang mengikat?',
        a: 'Tidak ada ikatan kontrak tahunan yang kaku. Anda dapat meningkatkan paket, menyesuaikan ruang lingkup, atau menghentikan retainer kapan saja dengan pemberitahuan 30 hari langsung dari Portal Klien.',
      },
      {
        category: 'Harga & Retainer',
        q: 'Metode pembayaran apa saja yang didukung melalui Xendit?',
        a: 'Kami mendukung Virtual Account (BCA, Mandiri, BNI, BRI), QRIS instan, E-Wallet (OVO, DANA, ShopeePay), serta Kartu Kredit/Korporasi (Visa, Mastercard, JCB) dengan bukti invoice pajak yang langsung tersimpan di Portal Klien.',
      },
      {
        category: 'Pajak & Transfer Pricing',
        q: 'Apakah CFOFirmLab menangani dokumentasi Transfer Pricing (TP Doc) sesuai PMK 172/2023?',
        a: 'Ya. Tim Transfer Pricing kami menyusun Dokumen Induk (Master File), Dokumen Lokal (Local File), dan dukungan CbCR lengkap dengan studi pembanding (benchmarking study) dari database komersial yang diakui dalam pemeriksaan DJP.',
      },
      {
        category: 'Pajak & Transfer Pricing',
        q: 'Bisakah CFOFirmLab membantu jika perusahaan kami menerima surat SP2DK dari KPP?',
        a: 'Tentu. Divisi Tax Advisory kami membantu menganalisis substansi data SP2DK, melakukan rekonsiliasi data keuangan dengan objek pajak, menyusun tanggapan tertulis yang solid, serta mendampingi manajemen selama proses klarifikasi.',
      },
      {
        category: 'Pajak & Transfer Pricing',
        q: 'Apakah Anda melayani perusahaan penanaman modal asing (PT PMA) dengan kantor pusat di luar negeri?',
        a: 'Ya, PT PMA adalah salah satu spesialisasi utama kami. Seluruh laporan keuangan akrual, memo pajak, dan dokumentasi Transfer Pricing dapat kami sajikan secara dwibahasa (Bahasa Indonesia dan Bahasa Inggris) sesuai kebutuhan pelaporan HQ global.',
      },
      {
        category: 'Pajak & Transfer Pricing',
        q: 'Apa saja yang termasuk dalam Layanan Klien Privat (Private Client Services)?',
        a: 'Layanan Klien Privat mencakup penyusunan SPT Tahunan Orang Pribadi (1770) pendiri/direksi, rekonsiliasi daftar harta, perencanaan pajak dividen dan reinvestasi, konsultasi status pajak ekspatriat (KITAS/KITAP), serta struktur suksesi aset keluarga secara sangat rahasia.',
      },
      {
        category: 'Pembukuan & Kepatuhan',
        q: 'Apa maksud jaminan Tutup Buku Hari Kerja ke-5 (Day-5 Close)?',
        a: 'Untuk klien paket Growth + Tax dan Fractional CFO, kami menjamin laporan keuangan akrual bulanan (Laba Rugi, Neraca, dan Arus Kas) sudah direkonsiliasi, direview CPA, dan dipublikasikan ke Portal Klien maksimal pada Hari Kerja ke-5 bulan berikutnya.',
      },
      {
        category: 'Pembukuan & Kepatuhan',
        q: 'Jenis SPT apa saja yang ditangani dalam Tax Compliance Services?',
        a: 'Kami mengelola perhitungan, e-Billing, dan pelaporan SPT Masa PPh 21, PPh 23/26, PPh Final 4(2), PPh 25, e-Faktur & SPT Masa PPN bulanan, hingga SPT Tahunan PPh Badan (1771) beserta ekualisasi fiskal dan kesiapan CoreTax DJP.',
      },
      {
        category: 'Pembukuan & Kepatuhan',
        q: 'Software akuntansi apa saja yang didukung tim CFOFirmLab?',
        a: 'Kami bekerja langsung di atas QuickBooks Online, Xero, Jurnal.id (Mekari), Accurate Online, serta NetSuite. Akun dan data pembukuan selalu 100% terdaftar atas nama dan milik perusahaan Anda.',
      },
      {
        category: 'Onboarding & Migrasi',
        q: 'Bagaimana jika pembukuan kami tertinggal beberapa bulan saat ingin bergabung?',
        a: 'Tidak masalah. Anda cukup memilih add-on Historical Catch-Up Bookkeeping Cleanup berbiaya tetap saat aktivasi retainer. Kami akan merapikan seluruh bulan tertinggal sekaligus menata sistem bulanan agar langsung siap audit.',
      },
      {
        category: 'Onboarding & Migrasi',
        q: 'Berapa lama proses onboarding sampai Portal Klien bisa digunakan?',
        a: 'Portal Klien aktif seketika saat pembayaran retainer terkonfirmasi. Tim pod dedikasi Anda langsung memulai kickoff dalam 24 jam kerja dan menghubungkan rekening serta alur dokumen pada Minggu ke-1.',
      },
      {
        category: 'Portal & Keamanan',
        q: 'Seberapa aman dokumen rahasia perusahaan yang diunggah ke Document Vault?',
        a: 'Setiap klien memiliki ruang kerja terisolasi dengan autentikasi sesi terenkripsi dan kontrol akses berbasis peran (hanya Anda dan tim pod CPA yang ditugaskan). Kami menerapkan standar kerahasiaan ketat setara firma CPA.',
      },
      {
        category: 'Portal & Keamanan',
        q: 'Bisakah saya mengekspor laporan keuangan dari Portal untuk investor atau bank?',
        a: 'Ya. Setiap laporan keuangan yang dipublikasikan di Portal Klien dilengkapi tampilan interaktif, tombol Cetak / Simpan PDF siap presentasi dewan, serta unduhan file CSV mentah dalam 1 klik.',
      },
    ],
  },
  en: {
    eyebrow: 'HELP CENTER & KNOWLEDGE BASE',
    headingPrefix: 'Frequently Asked ',
    headingHighlight: 'Questions',
    subtitle:
      'Clear answers about fixed IDR retainers, Indonesian Tax Advisory, Transfer Pricing (PMK 172/2023), Private Client services, monthly tax compliance, and Client Portal security.',
    searchPlaceholder: 'Search questions (e.g., TP Doc, PT PMA, Xendit, SPT, pricing)...',
    allCategory: 'All Topics',
    noResults: 'No questions match your search. Try another keyword or book a free discovery call.',
    stillHaveTitle: 'Still Have Entity-Specific Questions?',
    stillHaveDesc: 'Walk through your PT, PT PMA, bookkeeping, or tax compliance roadmap in a free 30-minute diagnostic call.',
    bookCta: 'Book Free Discovery Call',
    portalCta: 'Try Demo Portal',
    faqs: [
      {
        category: 'Pricing & Retainers',
        q: 'Are your monthly prices truly fixed with zero hourly billing?',
        a: 'Yes, 100% fixed. Every CFOFirmLab tier is scoped as a transparent monthly (or quarterly, save 10%) retainer in IDR. Routine advisor calls, emails, and portal questions never trigger surprise hourly invoices.',
      },
      {
        category: 'Pricing & Retainers',
        q: 'Is there an annual lock-in contract?',
        a: 'No annual lock-ins. You can upgrade, adjust scope, or cancel your retainer anytime with 30 days written notice directly inside your Client Portal.',
      },
      {
        category: 'Pricing & Retainers',
        q: 'Which payment methods are supported via Xendit?',
        a: 'We support Indonesian Virtual Accounts (BCA, Mandiri, BNI, BRI), instant QRIS, E-Wallets (OVO, DANA, ShopeePay), and Corporate Credit/Debit Cards (Visa, Mastercard, JCB) with automatic receipt archiving inside your Portal.',
      },
      {
        category: 'Tax & Transfer Pricing',
        q: 'Do you prepare Transfer Pricing Documentation (TP Doc) under PMK 172/2023?',
        a: 'Yes. Our Transfer Pricing specialists prepare full Master Files, Local Files, and CbCR support backed by commercial benchmarking studies designed to withstand Indonesian DGT audit scrutiny.',
      },
      {
        category: 'Tax & Transfer Pricing',
        q: 'Can CFOFirmLab help if our company receives an SP2DK clarification letter from the tax office?',
        a: 'Yes. Our Tax Advisory team reviews the DGT notice, reconciles ledger figures against reported tax objects, drafts a thorough technical response, and represents management throughout clarification meetings.',
      },
      {
        category: 'Tax & Transfer Pricing',
        q: 'Do you serve foreign-owned PT PMA companies reporting to overseas headquarters?',
        a: 'Yes, PT PMA subsidiaries are one of our core specialties. All accrual financial packages, tax memos, and Transfer Pricing files can be delivered bilingually in English and Bahasa Indonesia.',
      },
      {
        category: 'Tax & Transfer Pricing',
        q: 'What is included in Private Client Services?',
        a: 'Private Client Services cover annual Individual Tax Returns (SPT Tahunan OP 1770) for founders and directors, asset/wealth reconciliation, dividend reinvestment exemption planning, KITAS expatriate tax residency, and confidential family wealth structuring.',
      },
      {
        category: 'Bookkeeping & Compliance',
        q: 'What does your Business Day-5 Monthly Close guarantee mean?',
        a: 'For Growth + Tax and Fractional CFO clients, we guarantee your full monthly accrual package (P&L, Balance Sheet, and Statement of Cash Flows) is reconciled, CPA-reviewed, and live in your Client Portal by the 5th business day of the following month.',
      },
      {
        category: 'Bookkeeping & Compliance',
        q: 'Which Indonesian tax returns are covered under Tax Compliance Services?',
        a: 'We manage monthly SPT Masa PPh 21, PPh 23/26, Final Tax 4(2), PPh 25 installments, e-Faktur & monthly VAT (PPN), Annual Corporate Tax Returns (SPT Badan 1771), fiscal equalization, and full DGT CoreTax readiness.',
      },
      {
        category: 'Bookkeeping & Compliance',
        q: 'Which accounting platforms do you support?',
        a: 'We work natively inside QuickBooks Online, Xero, Jurnal.id (Mekari), Accurate Online, and NetSuite. Your accounting subscription and historical ledger always remain 100% owned by your company.',
      },
      {
        category: 'Onboarding & Switching',
        q: 'What if our books are several months behind when we start?',
        a: 'No problem. Simply select our fixed-fee Historical Catch-Up Bookkeeping Cleanup add-on during onboarding. We clean up prior months cleanly while launching your recurring monthly close rhythm.',
      },
      {
        category: 'Onboarding & Switching',
        q: 'How fast do we get access to the Client Portal after payment?',
        a: 'Your Client Portal workspace activates immediately upon payment confirmation. Your dedicated advisory pod schedules kickoff within 24 business hours and completes account connections in Week 1.',
      },
      {
        category: 'Portal & Security',
        q: 'How secure are confidential documents uploaded to the Document Vault?',
        a: 'Every client operates inside an isolated workspace with encrypted session tokens and strict role-based access (only you and your assigned CPA pod). We follow CPA-grade confidentiality controls across every file.',
      },
      {
        category: 'Portal & Security',
        q: 'Can we export Portal financial reports for investors or lenders?',
        a: 'Yes. Every published report inside your Client Portal includes an interactive statement viewer, board-ready Print / Save PDF mode, and 1-click raw CSV export.',
      },
    ],
  },
};

export const HOME_COPY: Record<
  Language,
  {
    hero: {
      eyebrow: string;
      headline: string;
      subcopy: string;
      primaryLabel: string;
      secondaryLabel: string;
      stat1Label: string;
      stat2Label: string;
      stat3Value: string;
      stat3Label: string;
      podTitle: string;
      podSub: string;
      previewPortal: string;
    };
    aboutBand: {
      eyebrow: string;
      prefix: string;
      highlight: string;
      suffix: string;
      subtitle: string;
      primaryCta: string;
      secondaryCta: string;
      card1Title: string;
      card1Desc: string;
      card1Link: string;
      card2Title: string;
      card2Desc: string;
      card2Link: string;
    };
    statsLabels: string[];
    painPoints: {
      eyebrow: string;
      prefix: string;
      highlight: string;
      suffix: string;
      subtitle: string;
      c1Badge: string;
      c1Title: string;
      c1Desc: string;
      c1Bullets: string[];
      c1Link: string;
      c2Badge: string;
      c2Title: string;
      c2Desc: string;
      c2Bullets: string[];
      c2Link: string;
    };
    servicesPreview: {
      eyebrow: string;
      prefix: string;
      highlight: string;
      subtitle: string;
      exploreAll: string;
      learnMore: string;
    };
    pricing: {
      eyebrow: string;
      prefix: string;
      highlight: string;
      subtitle: string;
      billingLabel: string;
      monthlyBtn: string;
      quarterlyBtn: string;
      saveBadge: string;
      revenueLabel: string;
      revUnder: string;
      revMid: string;
      revHigh: string;
      recommendedBadge: string;
      deliverablesHeading: string;
      bookCta: string;
      startCta: string;
      addonsPrefix: string;
      addonsHighlight: string;
      addonsSub: string;
      compareShow: string;
      compareHide: string;
      addRetainerLink: string;
      fixedNote: string;
      tierNames: Record<'core' | 'growth' | 'cfo', { name: string; idealFor: string; deliverables: string[] }>;
    };
    whyUs: {
      eyebrow: string;
      prefix: string;
      highlight: string;
      subtitle: string;
      cards: Array<{ title: string; body: string }>;
    };
    pillars: {
      tabs: [string, string, string];
      p1Eyebrow: string;
      p1Prefix: string;
      p1Highlight: string;
      p1Sub: string;
      p1Bullets: string[];
      p1Primary: string;
      p1Secondary: string;
      p2Eyebrow: string;
      p2Prefix: string;
      p2Highlight: string;
      p2Sub: string;
      p2Bullets: string[];
      p2Verticals: string;
      p2Primary: string;
      p2Secondary: string;
      p3Eyebrow: string;
      p3Prefix: string;
      p3Highlight: string;
      p3Sub: string;
      p3Bullets: string[];
      p3Primary: string;
      p3Secondary: string;
      previewFooter: string;
      launchPortal: string;
    };
    lower: {
      bannerBadge: string;
      bannerPrefix: string;
      bannerUnderline: string;
      bannerDesc: string;
      bannerPrimary: string;
      bannerSecondary: string;
      howEyebrow: string;
      howPrefix: string;
      howHighlight: string;
      howPrimary: string;
      howSecondary: string;
      howSteps: Array<{ num: string; title: string; body: string }>;
      stackTitle: string;
      stackHighlight: string;
      stackSub: string;
      reviewsEyebrow: string;
      reviewsPrefix: string;
      reviewsHighlight: string;
      reviewsSub: string;
      faqEyebrow: string;
      faqPrefix: string;
      faqHighlight: string;
      faqSub: string;
      faqCta: string;
      faqAllLink: string;
      bottomBadge: string;
      bottomTitle: string;
      bottomDesc: string;
      bottomPrimary: string;
      bottomSecondary: string;
    };
  }
> = {
  id: {
    hero: {
      eyebrow: 'AKUNTANSI BIAYA TETAP, PAJAK & FRACTIONAL CFO',
      headline: 'Pembukuan, Pajak & Fractional CFO. Dirancang untuk Kejelasan.',
      subcopy:
        'Paket bulanan transparan dalam IDR, jaminan tutup buku Hari ke-5, strategi pajak & Transfer Pricing proaktif, serta Portal Klien interaktif untuk perusahaan di Indonesia.',
      primaryLabel: 'Lihat Paket Bulanan',
      secondaryLabel: 'Jadwalkan Konsultasi Gratis',
      stat1Label: 'Klien PT & PT PMA',
      stat2Label: 'SLA Tutup Buku',
      stat3Value: 'Biaya Tetap',
      stat3Label: 'Tanpa Tarif Per Jam',
      podTitle: 'Pod Dedikasi CPA & Fractional CFO',
      podSub: 'Jakarta SCBD · Portal Klien Live & Pembayaran Xendit',
      previewPortal: 'Lihat Demo Portal →',
    },
    aboutBand: {
      eyebrow: 'TENTANG CFOFIRMLAB',
      prefix: 'Partner Keuangan & ',
      highlight: 'Konsultan Pajak Modern',
      suffix: ' untuk Bisnis Bertumbuh',
      subtitle:
        'Kami memadukan pod CPA dan konsultan pajak berlisensi dengan disiplin pembukuan akrual, kepatuhan DJP proaktif, serta dasbor CFO real-time dalam satu biaya tetap IDR.',
      primaryCta: 'Tentang Kami & Profil Firma',
      secondaryCta: 'Pelajari Cara Kerja',
      card1Title: 'Konsultasi Pajak, TP Doc & Kepatuhan',
      card1Desc:
        'Penanganan lengkap mulai dari Tax Advisory, Transfer Pricing PMK 172/2023, Private Client, hingga pelaporan SPT Masa & SPT Tahunan Badan.',
      card1Link: 'Jelajahi 4 Layanan Utama',
      card2Title: 'Fractional CFO & Portal Klien Live',
      card2Desc:
        'Model arus kas 13 minggu, board deck bulanan, dan akses Portal Klien real-time untuk KPI, ekspor CSV, kalender pajak & Document Vault.',
      card2Link: 'Buka Demo Portal Klien',
    },
    statsLabels: [
      'Klien Retainer Aktif',
      'Total Pendapatan Klien Dikelola',
      'Jaminan SLA Tutup Buku Bulanan',
      'Tingkat Retensi Tahunan Klien',
    ],
    painPoints: {
      eyebrow: 'DIRANCANG UNTUK KEPASTIAN FINANSIAL',
      prefix: 'Jangan Tunggu ',
      highlight: 'Musim SPT atau Krisis Kas',
      suffix: ' untuk Merapikan Pembukuan',
      subtitle:
        'Banyak bisnis baru menyadari kebocoran margin dan risiko denda pajak saat terlambat. Kami mengubah fungsi keuangan menjadi keunggulan kompetitif bulanan Anda.',
      c1Badge: 'CEGAH RISIKO & DENDA PAJAK',
      c1Title: 'Strategi Pajak Proaktif & Transfer Pricing',
      c1Desc:
        'Hilangkan kepanikan menjelang SPT Tahunan dan risiko SP2DK dengan perencanaan pajak kuartalan dan TP Doc yang terintegrasi langsung dengan tutup buku bulanan.',
      c1Bullets: [
        'Optimasi struktur entitas PT / PT PMA dan perjanjian pajak lintas negara (P3B)',
        'Proyeksi PPh Badan kuartalan & ekualisasi berkala antara P&L, PPh & PPN',
        'Dokumentasi Transfer Pricing (PMK 172/2023) dan Layanan Klien Privat',
      ],
      c1Link: 'Lihat Layanan Pajak & TP',
      c2Badge: 'KEPUTUSAN BERBASIS ANGKA AKURAT',
      c2Title: 'Pembukuan Akrual Rapi & Laporan Siap Investor',
      c2Desc:
        'Gantikan perkiraan berbasis kas dengan laporan keuangan akrual disiplin yang siap digunakan untuk perbankan, pemegang saham, dan uji tuntas investor.',
      c2Bullets: [
        'Laporan Laba Rugi, Neraca & Arus Kas akrual setiap Hari Kerja ke-5',
        'Visibilitas penuh atas gross margin, biaya operasional & runway kas',
        'Brankas Dokumen terpusat & grafik KPI live di Portal Klien',
      ],
      c2Link: 'Bandingkan Paket Bulanan',
    },
    servicesPreview: {
      eyebrow: 'EMPAT PILAR LAYANAN KAMI',
      prefix: 'Solusi Khusus untuk ',
      highlight: 'Kebutuhan Pajak & Keuangan Anda',
      subtitle:
        'Setiap divisi dipimpin langsung oleh praktisi berpengalaman untuk perusahaan lokal Indonesia maupun entitas multinasional.',
      exploreAll: 'Lihat Detail Semua Layanan',
      learnMore: 'Pelajari Detail',
    },
    pricing: {
      eyebrow: 'TAHAP 1 · PAKET LAYANAN BULANAN TETAP',
      prefix: 'Paket Bulanan ',
      highlight: 'Transparan dalam IDR',
      subtitle: 'Tanpa biaya per jam. Pod CPA & CFO dedikasi. Bebas naik paket atau penyesuaian dengan pemberitahuan 30 hari.',
      billingLabel: 'Siklus Tagihan:',
      monthlyBtn: 'Retainer Bulanan',
      quarterlyBtn: 'Kuartalan',
      saveBadge: 'Hemat',
      revenueLabel: 'Omzet Tahunan:',
      revUnder: 'Di bawah Rp 15M',
      revMid: 'Rp 15M hingga Rp 75M',
      revHigh: 'Di atas Rp 75M',
      recommendedBadge: 'Rekomendasi Tahap Anda',
      deliverablesHeading: 'Termasuk dalam Paket',
      bookCta: 'Jadwalkan Konsultasi',
      startCta: 'Mulai Retainer Sekarang',
      addonsPrefix: 'Layanan Tambahan ',
      addonsHighlight: 'Biaya Tetap Transparan',
      addonsSub: 'Tambahkan layanan cleanup atau studi pajak khusus saat aktivasi retainer tanpa biaya kejutan.',
      compareShow: 'Bandingkan 16 Deliverable',
      compareHide: 'Tutup Matriks Perbandingan',
      addRetainerLink: 'Tambahkan ke setup retainer',
      fixedNote: 'Retainer tetap bulanan · Tanpa tagihan per jam',
      tierNames: {
        core: {
          name: 'Bookkeeping Core',
          idealFor: 'Bisnis tahap awal dan ramping yang membutuhkan pembukuan bulanan bersih dan rapi',
          deliverables: [
            'Pembukuan akrual bulanan lengkap',
            'Rekonsiliasi bank & kartu di QuickBooks, Xero, atau Jurnal',
            'Laporan Laba Rugi, Neraca & Arus Kas selesai Hari ke-10',
            'Senior Bookkeeper dedikasi',
            'Akses Portal Dokumen & Laporan Klien terenkripsi',
          ],
        },
        growth: {
          name: 'Growth Bookkeeping + Tax',
          idealFor: 'Perusahaan bertumbuh (Rp 15M hingga Rp 75M) yang ingin pembukuan & kepatuhan pajak ditangani terpadu',
          deliverables: [
            'Seluruh fasilitas Bookkeeping Core',
            'Jaminan tutup buku bulanan Hari Kerja ke-5',
            'Review strategi pajak kuartalan & estimasi PPh Badan',
            'Pelaporan SPT Masa bulanan & SPT Tahunan Badan',
            'Jurnal payroll, BPJS & kontrol AP/AR',
            'Pod dedikasi CPA Pajak + Senior Bookkeeper',
            'Dasbor KPI Live & Tax Vault di Portal Klien',
          ],
        },
        cfo: {
          name: 'Fractional CFO Advisory',
          idealFor: 'Perusahaan ekspansi, PT PMA & startup berpendanaan yang membutuhkan kepemimpinan CFO',
          deliverables: [
            'Seluruh fasilitas Growth Bookkeeping + Tax',
            'Fractional CFO dedikasi',
            'Model proyeksi kas 13 minggu & proyeksi bisnis 3 tahun',
            'Board deck eksekutif bulanan & sesi strategi 60 menit',
            'Persiapan data room pendanaan, kredit bank & M&A',
            'Konsolidasi multi-entitas & strategi optimasi pajak/TP',
            'Pesan prioritas tak terbatas dengan seluruh tim pod',
          ],
        },
      },
    },
    whyUs: {
      eyebrow: 'MENGAPA CFOFIRMLAB',
      prefix: 'Operasional Keuangan Cerdas bersama ',
      highlight: 'CFOFirmLab',
      subtitle: 'Dirancang untuk menggantikan pencatatan terpisah, pelaporan pajak mendadak, dan spreadsheet yang tidak sinkron.',
      cards: [
        {
          title: '100% Biaya Bulanan Tetap',
          body: 'Harga bulanan atau kuartalan IDR yang jelas di depan. Tidak ada biaya per jam untuk email pajak atau konsultasi singkat.',
        },
        {
          title: 'Dipimpin Partner CPA & CFO',
          body: 'Setiap pod klien memadukan CPA berlisensi, spesialis pajak Indonesia, bookkeeper senior, dan Fractional CFO.',
        },
        {
          title: 'Keamanan Portal Tingkat Audit',
          body: 'Penyimpanan dokumen terenkripsi, ruang kerja terisolasi per entitas, dan jejak audit bersih untuk investor.',
        },
        {
          title: 'Ekosistem Cloud-Native',
          body: 'Integrasi mulus dengan QuickBooks Online, Xero, Jurnal.id, Accurate Online, Xendit, Stripe, dan payroll.',
        },
        {
          title: 'Jaminan Tutup Buku Hari ke-5',
          body: 'Klien Growth & Fractional CFO menerima paket laporan keuangan akrual lengkap paling lambat Hari Kerja ke-5.',
        },
        {
          title: 'Laporan Real-Time & Vault',
          body: 'Grafik KPI interaktif, ekspor CSV 1-klik, kalender kepatuhan SPT, dan chat advisor dalam satu portal.',
        },
      ],
    },
    pillars: {
      tabs: ['Pembukuan Akrual', 'Strategi Pajak', 'Fractional CFO'],
      p1Eyebrow: 'PILAR 01 · PEMBUKUAN & TUTUP BUKU BULANAN',
      p1Prefix: 'Pembukuan Akrual Siap Audit ',
      p1Highlight: 'Selesai Hari ke-5',
      p1Sub: 'Kami mengubah mutasi bank, payment gateway, payroll, dan kartu korporasi menjadi laporan keuangan akrual yang akurat untuk rapat direksi maupun pelaporan pajak.',
      p1Bullets: [
        'Pembukuan akrual penuh di QuickBooks Online, Xero, Jurnal, atau Accurate',
        'Pemantauan feed harian BCA, Mandiri, Xendit, Stripe & sistem payroll',
        'Review kualitas bertingkat oleh Controller CPA sebelum laporan dirilis',
        'Laba Rugi, Neraca & Arus Kas langsung hadir di Portal Klien Anda',
      ],
      p1Primary: 'Lihat Paket Pembukuan',
      p1Secondary: 'Jadwalkan Konsultasi',
      p2Eyebrow: 'PILAR 02 · STRATEGI PAJAK & TRANSFER PRICING',
      p2Prefix: 'Perencanaan Pajak Proaktif untuk ',
      p2Highlight: 'Industri Bertumbuh Cepat',
      p2Sub: 'Kami tidak menunggu akhir tahun untuk meninjau angka Anda. Tim pajak kami meninjau pembukuan setiap kuartal agar beban pajak efisien secara legal dan bebas kejutan.',
      p2Bullets: [
        'Optimasi struktur PT, PT PMA, CV & skema lintas negara (Tax Treaty)',
        'SPT Masa PPh/PPN, SPT Tahunan Badan & kesiapan CoreTax DJP',
        'Layanan spesialis Transfer Pricing (PMK 172/2023) & Private Client',
      ],
      p2Verticals: 'Playbook Industri Spesialis',
      p2Primary: 'Lihat Semua Layanan Pajak',
      p2Secondary: 'Jadwalkan Diagnostik Pajak',
      p3Eyebrow: 'PILAR 03 · FRACTIONAL CFO & PORTAL LIVE',
      p3Prefix: 'Visibilitas CFO Eksekutif di ',
      p3Highlight: 'Portal Keuangan Anda',
      p3Sub: 'Ubah data historis menjadi keputusan masa depan. Pantau cash runway, skenario rekrutmen, board deck, dan pesan advisor kapan saja di Portal CFOFirmLab.',
      p3Bullets: [
        'Proyeksi arus kas 13 minggu & model finansial 3 tahun diperbarui rutin',
        'Executive board deck bulanan & sesi review strategi 60 menit',
        'Portal Klien interaktif dengan ekspor CSV 1-klik & Document Vault',
        'Kesiapan data room untuk pendanaan investor, kredit bank & M&A',
      ],
      p3Primary: 'Jelajahi Demo Portal',
      p3Secondary: 'Jadwalkan Sesi CFO',
      previewFooter: 'Termasuk Penampil Laporan, Ekspor CSV & Document Vault',
      launchPortal: 'Buka Portal Live',
    },
    lower: {
      bannerBadge: 'TAHAP 2 · KONSULTASI CPA & PAJAK GRATIS',
      bannerPrefix: 'Jadwalkan ',
      bannerUnderline: 'Diagnostik Keuangan 30 Menit Gratis',
      bannerDesc: 'Tinjau pembukuan Anda, temukan celah penghematan pajak, dan dapatkan ruang lingkup biaya tetap yang transparan bersama Partner CPA kami tanpa kewajiban.',
      bannerPrimary: 'Jadwalkan Panggilan Sekarang',
      bannerSecondary: 'Langsung ke Retainer',
      howEyebrow: 'CARA KERJA',
      howPrefix: 'Empat Langkah Mudah Menuju ',
      howHighlight: 'Kejelasan Finansial',
      howPrimary: 'Pelajari Alur Lengkap 30 Hari',
      howSecondary: 'Jadwalkan Konsultasi',
      howSteps: [
        {
          num: '01',
          title: 'Pilih Paket Tetap Anda',
          body: 'Pilih Bookkeeping Core, Growth + Tax, atau Fractional CFO dengan tarif bulanan atau kuartalan IDR yang transparan.',
        },
        {
          num: '02',
          title: 'Panggilan Diagnostik 30 Menit',
          body: 'Diskusikan setup pembukuan, kepatuhan SPT, dan rencana bisnis Anda langsung bersama Partner CPA kami.',
        },
        {
          num: '03',
          title: 'Aktifkan Retainer via Xendit',
          body: 'Tanda tangani surat perikatan digital, bayar melalui Virtual Account/QRIS/Kartu Xendit, dan tim pod Anda langsung aktif.',
        },
        {
          num: '04',
          title: 'Akses Portal Klien Real-Time',
          body: 'Unggah dokumen dengan aman, pantau tutup buku Hari ke-5, unduh laporan CSV, dan hubungi advisor Anda kapan saja.',
        },
      ],
      stackTitle: 'Integrasi Natif dengan ',
      stackHighlight: 'Ekosistem Keuangan Modern Anda',
      stackSub: 'Rekonsiliasi bank dan sistem akuntansi real-time',
      reviewsEyebrow: 'ULASAN KLIEN',
      reviewsPrefix: 'Dipercaya oleh ',
      reviewsHighlight: '340+ Pendiri & Pemimpin Bisnis',
      reviewsSub: 'Pengalaman nyata dari pimpinan SaaS, agensi, e-commerce, dan entitas PT PMA yang beroperasi bersama pod CFOFirmLab.',
      faqEyebrow: 'PERTANYAAN UMUM',
      faqPrefix: 'Pertanyaan yang Sering ',
      faqHighlight: 'Diajukan',
      faqSub: 'Semua yang perlu Anda ketahui tentang biaya tetap IDR, perpindahan konsultan, cakupan pajak, dan keamanan portal.',
      faqCta: 'Jadwalkan Panggilan Singkat',
      faqAllLink: 'Lihat Semua FAQ Lengkap →',
      bottomBadge: 'SIAP DALAM 7 HARI KERJA · TANPA TARIF PER JAM',
      bottomTitle: 'Siap untuk Pembukuan Rapi, Pajak Optimal & Visibilitas CFO?',
      bottomDesc: 'Aktifkan tim pod CPA, konsultan pajak & Fractional CFO dengan biaya tetap bulanan, atau jelajahi Demo Portal Klien kami sekarang.',
      bottomPrimary: 'Jadwalkan Konsultasi Gratis',
      bottomSecondary: 'Coba Demo Portal',
    },
  },
  en: {
    hero: {
      eyebrow: 'FIXED-FEE ACCOUNTING, TAX & FRACTIONAL CFO',
      headline: 'Bookkeeping, Tax & Fractional CFO. Engineered for Clarity.',
      subcopy:
        'Transparent monthly tiers in IDR, guaranteed Day-5 closes, proactive Tax Advisory & Transfer Pricing, and a live financial portal built for growing Indonesian and international businesses.',
      primaryLabel: 'Explore Monthly Tiers',
      secondaryLabel: 'Book Free Discovery',
      stat1Label: 'PT & PT PMA Clients',
      stat2Label: 'Monthly Close SLA',
      stat3Value: 'Fixed IDR',
      stat3Label: 'Zero Hourly Surprises',
      podTitle: 'Dedicated CPA & Fractional CFO Pod',
      podSub: 'Jakarta SCBD · Live Client Portal & Xendit Billing',
      previewPortal: 'Preview Live Portal →',
    },
    aboutBand: {
      eyebrow: 'ABOUT CFOFIRMLAB',
      prefix: 'The Modern ',
      highlight: 'Financial & Tax Lab',
      suffix: ' for Growing Companies',
      subtitle:
        'We pair licensed CPA and tax advisory pods with accrual-grade discipline, proactive tax optimization, and real-time CFO dashboards at one predictable fixed IDR monthly fee.',
      primaryCta: 'About Us & Firm Profile',
      secondaryCta: 'See How It Works',
      card1Title: 'Tax Advisory, Transfer Pricing & Compliance',
      card1Desc:
        'Dedicated Indonesian and cross-border specialists covering Tax Advisory, PMK 172/2023 TP Docs, Private Client tax, and monthly SPT compliance.',
      card1Link: 'Explore All 4 Services',
      card2Title: 'Fractional CFO & Client Portal',
      card2Desc:
        'Executive 13-week cash runway models, board decks, and live interactive portal access to KPIs, downloadable CSV statements, and your document vault.',
      card2Link: 'Explore Live Demo Portal',
    },
    statsLabels: [
      'Active Retainer Clients',
      'Annual Client Revenue Managed',
      'Guaranteed Monthly Close SLA',
      'Annual Client Retention',
    ],
    painPoints: {
      eyebrow: 'BUILT FOR FINANCIAL CLARITY',
      prefix: "Don't Wait Until ",
      highlight: 'Tax Season or a Cash Crunch',
      suffix: ' to Fix Your Books',
      subtitle:
        'Most growing businesses discover margin leaks and surprise tax bills months too late. We turn finance into your monthly competitive edge.',
      c1Badge: 'STOP OVERPAYING & MITIGATE RISK',
      c1Title: 'Proactive Tax Strategy & Transfer Pricing',
      c1Desc:
        'Eliminate reactive year-end filings and unexpected SP2DK notices with year-round CPA tax engineering and defensible TP Docs synced to your monthly close.',
      c1Bullets: [
        'Entity structuring (PT, PT PMA, holding groups) & Double Tax Treaty optimization',
        'Quarterly tax forecasts & ongoing P&L, PPh, and VAT (PPN) equalization',
        'PMK 172/2023 Transfer Pricing Documentation & Private Client tax advisory',
      ],
      c1Link: 'Explore Tax & TP Services',
      c2Badge: 'DECIDE WITH REAL NUMBERS',
      c2Title: 'Clean Accrual Books & Investor-Ready Reporting',
      c2Desc:
        'Replace cash-basis guesswork and delayed reconciliations with disciplined accrual monthly statements ready for bank lenders, partners, and VC diligence.',
      c2Bullets: [
        'Monthly accrual P&L, Balance Sheet & Statement of Cash Flows by Day 5',
        'Clean gross margin, departmental spend & recurring cash visibility',
        'Centralized Document Vault & live KPI charts inside your Client Portal',
      ],
      c2Link: 'View Monthly Tiers',
    },
    servicesPreview: {
      eyebrow: 'OUR FOUR PRACTICE PILLARS',
      prefix: 'Specialized Expertise Across ',
      highlight: 'Tax & Corporate Finance',
      subtitle:
        'Every practice line is led by senior Indonesian and international specialists serving local enterprises and PT PMA groups.',
      exploreAll: 'Explore Full Services Page',
      learnMore: 'View Service Details',
    },
    pricing: {
      eyebrow: 'STAGE 1 · FIXED MONTHLY SERVICE TIERS',
      prefix: 'Transparent ',
      highlight: 'Fixed Monthly Service Tiers',
      subtitle: "Zero hourly billing. Dedicated CPA and CFO pod. Scale up or adjust with 30 days' notice.",
      billingLabel: 'Billing Cadence:',
      monthlyBtn: 'Monthly Retainer',
      quarterlyBtn: 'Quarterly',
      saveBadge: 'Save',
      revenueLabel: 'Annual Revenue:',
      revUnder: 'Under Rp 15B',
      revMid: 'Rp 15B to Rp 75B',
      revHigh: 'Rp 75B+',
      recommendedBadge: 'Recommended for your stage',
      deliverablesHeading: 'Included Deliverables',
      bookCta: 'Book Discovery Call',
      startCta: 'Start Retainer Now',
      addonsPrefix: 'Transparent Optional ',
      addonsHighlight: 'Fixed-Fee Add-Ons',
      addonsSub: 'Attach any specialty project directly during Retainer Onboarding with zero hourly surprises.',
      compareShow: 'Compare All 16 Deliverables',
      compareHide: 'Hide Full Comparison Matrix',
      addRetainerLink: 'Add to retainer setup',
      fixedNote: 'Fixed monthly retainer · Zero hourly fees',
      tierNames: {
        core: {
          name: 'Bookkeeping Core',
          idealFor: 'Early-stage and lean businesses needing clean monthly financials',
          deliverables: [
            'Monthly accrual bookkeeping',
            'QuickBooks Online, Xero, and Jurnal bank & card reconciliation',
            'Monthly P&L, Balance Sheet & Cash Flow by Day 10',
            'Dedicated Bookkeeper',
            'Secure Client Document & Report Portal',
          ],
        },
        growth: {
          name: 'Growth Bookkeeping + Tax',
          idealFor: 'Growing SMBs (Rp 15B to Rp 75B) wanting books and proactive tax handled together',
          deliverables: [
            'Everything in Bookkeeping Core',
            'Guaranteed Day 5 monthly close',
            'Quarterly tax strategy reviews & estimated tax vouchers',
            'Annual Corporate & Monthly Business Tax Filings',
            'Payroll journal entries & AP/AR oversight',
            'Dedicated CPA + Bookkeeper pod',
            'Live KPI & Tax Vault in Portal',
          ],
        },
        cfo: {
          name: 'Fractional CFO Advisory',
          idealFor: 'Scaling and venture-backed companies needing executive finance leadership',
          deliverables: [
            'Everything in Growth Bookkeeping + Tax',
            'Dedicated Fractional CFO',
            'Rolling 13-week cash runway & 3-year driver-based model',
            'Monthly executive board deck & 60-min strategy session',
            'Fundraising and lender data room prep',
            'Multi-entity consolidation & tax optimization strategy',
            'Priority Slack & unlimited advisor messaging',
          ],
        },
      },
    },
    whyUs: {
      eyebrow: 'WHY CFOFIRMLAB',
      prefix: 'Smart Financial Operations with ',
      highlight: 'CFOFirmLab',
      subtitle: 'Built from the ground up to replace fragmented bookkeepers, reactive tax filers, and disconnected spreadsheets.',
      cards: [
        {
          title: '100% Fixed Monthly Fees',
          body: 'Predictable monthly or quarterly pricing in IDR scoped upfront. Never pay hourly fees for a quick tax email or close question.',
        },
        {
          title: 'CPA & Fractional CFO Led',
          body: 'Every client pod pairs licensed CPAs, senior accrual bookkeepers, and strategic Fractional CFOs under one roof.',
        },
        {
          title: 'SOC-2 Style Portal Security',
          body: 'Bank-grade encrypted document storage, role-isolated workspaces, and clean audit trails for lenders and investors.',
        },
        {
          title: 'Cloud-Native Tech Stack',
          body: 'Seamless integrations across QuickBooks Online, Xero, Jurnal.id, Accurate Online, Xendit, Stripe, and payroll.',
        },
        {
          title: 'Guaranteed Day-5 Close',
          body: 'Growth & Fractional CFO clients receive closed accrual P&L, Balance Sheet, and Cash Flow statements by the 5th business day.',
        },
        {
          title: 'Real-Time Reports & Vault',
          body: 'Interactive KPI charts, downloadable CSV statements, tax compliance calendar, and advisor chat inside one portal.',
        },
      ],
    },
    pillars: {
      tabs: ['Bookkeeping', 'Tax Strategy', 'Fractional CFO'],
      p1Eyebrow: 'PILLAR 01 · BOOKKEEPING & MONTHLY CLOSE',
      p1Prefix: 'Audit-Ready Accrual Books ',
      p1Highlight: 'Closed by Day 5',
      p1Sub: 'We transform messy feeds across banks, payment gateways, payroll, and corporate cards into accrual financial statements you can trust for board meetings and tax filings.',
      p1Bullets: [
        'Full accrual bookkeeping in QuickBooks Online, Xero, or Jurnal with deferred revenue schedules',
        'Daily automated feed monitoring across BCA, Mandiri, Xendit, Stripe, and payroll providers',
        'Multi-step CPA quality control review and flux analysis before every monthly package publishes',
        'Clean P&L, Balance Sheet, and Statement of Cash Flows delivered right inside your portal',
      ],
      p1Primary: 'See Bookkeeping Tiers',
      p1Secondary: 'Book Discovery Call',
      p2Eyebrow: 'PILLAR 02 · PROACTIVE TAX STRATEGY',
      p2Prefix: 'Proactive Tax Planning Across ',
      p2Highlight: 'High-Growth Industries',
      p2Sub: 'We do not wait until year-end to review your numbers. Your Tax CPA reviews your live monthly books every quarter to reduce tax liability legally and eliminate cash-flow shocks.',
      p2Bullets: [
        'Entity optimization (PT, PT PMA, CV, and international holding structures) with quarterly tax projections',
        'Annual corporate tax returns, monthly withholding compliance, and VAT filings included in Growth and CFO tiers',
        'Specialized Transfer Pricing (PMK 172/2023) & Private Client advisory under one roof',
      ],
      p2Verticals: 'Specialized Vertical Playbooks',
      p2Primary: 'Explore Tax Services',
      p2Secondary: 'Book Tax Diagnostic',
      p3Eyebrow: 'PILLAR 03 · FRACTIONAL CFO & LIVE PORTAL',
      p3Prefix: 'Executive CFO Visibility in Your ',
      p3Highlight: 'Live Financial Portal',
      p3Sub: 'Turn historical accounting into forward-looking decisions. Review cash runway, hiring scenarios, board decks, and advisor messages anytime inside your dedicated CFOFirmLab portal.',
      p3Bullets: [
        'Rolling 13-week cash flow & 3-year driver-based operating models updated monthly',
        'Monthly executive board deck & 60-minute strategy session with your Fractional CFO',
        'Interactive Client Document & Report Portal with 1-click CSV exports & secure vault',
        'Fundraising, credit facility, and M&A data room readiness built in from Day 1',
      ],
      p3Primary: 'Explore Demo Portal',
      p3Secondary: 'Book CFO Scope Call',
      previewFooter: 'Includes Reports Viewer, CSV Export & Document Vault',
      launchPortal: 'Launch Live Portal',
    },
    lower: {
      bannerBadge: 'STAGE 2 · FREE CPA & CFO CONSULTATION',
      bannerPrefix: 'Book Your Free ',
      bannerUnderline: '30-Minute Financial Diagnostic',
      bannerDesc: 'Walk through your books, uncover hidden tax savings, and get a crystal-clear fixed monthly scope with a senior CFOFirmLab CPA with zero obligation.',
      bannerPrimary: 'Schedule Discovery Call',
      bannerSecondary: 'Jump to Retainer',
      howEyebrow: 'HOW IT WORKS',
      howPrefix: 'Four Frictionless Steps to ',
      howHighlight: 'Financial Clarity',
      howPrimary: 'See Full 30-Day Process',
      howSecondary: 'Book Discovery Call',
      howSteps: [
        {
          num: '01',
          title: 'Pick Your Fixed Tier',
          body: 'Choose Bookkeeping Core, Growth + Tax, or Fractional CFO Advisory with transparent monthly or quarterly pricing in IDR.',
        },
        {
          num: '02',
          title: '30-Min Discovery Call',
          body: 'Meet your Lead CPA to review your current QuickBooks, Xero, or Jurnal setup, uncover tax gaps, and confirm exact onboarding scope.',
        },
        {
          num: '03',
          title: 'Activate Monthly Retainer',
          body: 'E-sign your fixed-fee engagement letter, pay via Xendit Virtual Account, QRIS, or card, and unlock your pod immediately.',
        },
        {
          num: '04',
          title: 'Access Your Live Portal',
          body: 'Upload statements securely, track Day-5 closes, inspect interactive financial reports, export CSVs, and message your pod anytime.',
        },
      ],
      stackTitle: 'Native Integrations Across Your ',
      stackHighlight: 'Modern Finance Stack',
      stackSub: 'Real-time API & bank-feed reconciliation',
      reviewsEyebrow: 'CLIENT REVIEWS',
      reviewsPrefix: 'Trusted by ',
      reviewsHighlight: '340+ Scaling Founders & COOs',
      reviewsSub: 'Real feedback from SaaS, agency, e-commerce, and PT PMA leaders running on CFOFirmLab monthly pods.',
      faqEyebrow: 'COMMON QUESTIONS',
      faqPrefix: 'Frequently Asked ',
      faqHighlight: 'Questions',
      faqSub: 'Everything you want to know about fixed pricing, switching CPAs, tax coverage, and portal security.',
      faqCta: 'Book a Quick Call',
      faqAllLink: 'View Full FAQ Library →',
      bottomBadge: 'READY IN 7 BUSINESS DAYS · ZERO HOURLY BILLING',
      bottomTitle: 'Ready for Clean Books, Smarter Taxes & Real CFO Visibility?',
      bottomDesc: 'Lock in a dedicated CPA and Fractional CFO pod with fixed monthly pricing, or jump straight into our interactive Client Document & Report Portal demo.',
      bottomPrimary: 'Book Discovery Call',
      bottomSecondary: 'Explore Demo Portal',
    },
  },
};
