/**
 * PRU16 Operations Seed Data
 * SENARAI OPERASI PRU16 PAKATAN HARAPAN (SULIT)
 * All 32 operations across 4 divisions with original classifications
 */

const PRU16_SEED_DATA = {
  divisions: [
    { id: 1, name: 'OPERASI LAPANGAN', code: 'LAP' },
    { id: 2, name: 'OPERASI MEDIA', code: 'MED' },
    { id: 3, name: 'OPERASI DASAR AWAM', code: 'DAS' },
    { id: 4, name: 'OPERASI POLITIK & PENTADBIRAN', code: 'POL' }
  ],

  campaignTypes: [
    { id: 1, name: 'Kempen Harapan', code: 'HOPE' },
    { id: 2, name: 'Kempen Lawan', code: 'FEAR' },
    { id: 3, name: 'Kempen Balas Naratif', code: 'NARR' },
    { id: 4, name: 'Kempen Gelombang GenZ', code: 'GENZ' },
    { id: 5, name: 'Kempen Massa', code: 'MASS' },
    { id: 6, name: 'Kempen Partisipatori', code: 'PART' },
    { id: 7, name: 'Kempen Penjenamaan', code: 'BRND' }
  ],

  projectOwners: [
    { id: 1, name: 'Jabatan Perhubungan Awam PH', short: 'JPA PH' },
    { id: 2, name: 'Majlis Pimpinan Pusat PH', short: 'MPP PH' },
    { id: 3, name: 'Jawatankuasa Media PH', short: 'JK Media PH' },
    { id: 4, name: 'Jawatankuasa Dasar PH', short: 'JK Dasar PH' },
    { id: 5, name: 'Jawatankuasa Pilihan Raya PH', short: 'JKP PH' },
    { id: 6, name: 'Sekretariat PH', short: 'Setia PH' },
    { id: 7, name: 'Biro Penggerak Akar Umbi PH', short: 'BPAU PH' },
    { id: 8, name: 'Jawatankuasa Konvensyen PH', short: 'JK Konv PH' }
  ],

  operators: [
    { id: 1, name: 'Jentera PH Negeri', short: 'Jentera PH' },
    { id: 2, name: 'Pasukan Media PH', short: 'Media PH' },
    { id: 3, name: 'Jentera Penerangan PH', short: 'Penerangan PH' },
    { id: 4, name: 'Jawatankuasa Kerja PH', short: 'JK Kerja PH' },
    { id: 5, name: 'Pasukan Khas Media Sosial', short: 'MedSos PH' },
    { id: 6, name: 'Biro Wanita PH', short: 'Wanita PH' },
    { id: 7, name: 'Biro Belia PH', short: 'Belia PH' },
    { id: 8, name: 'Biro Undi 18 PH', short: 'Undi18 PH' },
    { id: 9, name: 'Jentera Khas SEA Games', short: 'SEA PH' },
    { id: 10, name: 'Koordinasi Negeri', short: 'Koordinasi' },
    { id: 11, name: 'Biro Partisipasi Masyarakat', short: 'Partisipasi' },
    { id: 12, name: 'Unit Perundingan Politik', short: 'Unit Politik' },
    { id: 13, name: 'Biro Manifesto PH', short: 'Manifesto PH' }
  ],

  operations: [
    // ===== DIVISION 1: OPERASI LAPANGAN =====
    {
      id: 1, division_id: 1, campaign_type_id: 1,
      name: 'Program Bantuan Rakyat',
      project_owner_id: 1, operator_id: 1,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Program bantuan rakyat bersasar merangkumi bantuan makanan, keperluan asas dan sokongan komuniti.',
      objectives: 'Menyampaikan bantuan kepada 500,000 isi rumah di kawasan sasaran PRU16.',
      status: 'not_started', progress: 0
    },
    {
      id: 2, division_id: 1, campaign_type_id: 5,
      name: 'Pasukan Media Lapangan',
      project_owner_id: 3, operator_id: 2,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Pasukan media di peringkat akar umbi untuk liputan dan penyebaran maklumat.',
      objectives: 'Meliputi 98 kerusi tumpuan dengan kandungan media tempatan.',
      status: 'not_started', progress: 0
    },
    {
      id: 3, division_id: 1, campaign_type_id: 1,
      name: 'Promosi & Kempen Calon',
      project_owner_id: 5, operator_id: 1,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Promosi calon PH di seluruh 222 kerusi Parlimen.',
      objectives: 'Memperkenalkan dan mempromosikan semua calon PH kepada pengundi.',
      status: 'not_started', progress: 0
    },
    {
      id: 4, division_id: 1, campaign_type_id: 3,
      name: 'Sebaran Komunikasi Bersasar',
      project_owner_id: 3, operator_id: 3,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Komunikasi bersasar kepada kumpulan demografi tertentu.',
      objectives: 'Menyampaikan mesej utama PH kepada 15 kumpulan demografi sasaran.',
      status: 'not_started', progress: 0
    },
    {
      id: 5, division_id: 1, campaign_type_id: 1,
      name: 'Siapsiaga Jentera & Sukarelawan',
      project_owner_id: 7, operator_id: 1,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Persediaan jentera pilihan raya dan sukarelawan di semua peringkat.',
      objectives: 'Mobilisasi 50,000 sukarelawan dan jentera di seluruh negara.',
      status: 'not_started', progress: 0
    },
    {
      id: 6, division_id: 1, campaign_type_id: 1,
      name: 'GOTV - kempen bersasar, kumpul data dan jaga, undi pos dll',
      project_owner_id: 5, operator_id: 1,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Operasi GOTV (Get Out The Vote) merangkumi kempen bersasar, pengumpulan data, penjagaan pengundi dan urusan undi pos.',
      objectives: 'Memastikan turnout 85% di 98 kerusi tumpuan.',
      status: 'not_started', progress: 0
    },

    // ===== DIVISION 2: OPERASI MEDIA =====
    {
      id: 7, division_id: 2, campaign_type_id: 1,
      name: 'PH untuk semua (Malaysia Harmoni)',
      project_owner_id: 2, operator_id: 4,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Kempen inklusiviti "PH untuk Semua" dengan tema Malaysia Harmoni.',
      objectives: 'Memperkukuhkan naratif PH sebagai gerakan inklusif untuk semua kaum.',
      status: 'not_started', progress: 0
    },
    {
      id: 8, division_id: 2, campaign_type_id: 1,
      name: 'PH Harapan Malaysia',
      project_owner_id: 2, operator_id: 4,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Kempen harapan PH untuk masa depan Malaysia yang lebih cerah.',
      objectives: 'Memperkenalkan visi dan agenda PH untuk penggal kedua.',
      status: 'not_started', progress: 0
    },
    {
      id: 9, division_id: 2, campaign_type_id: 2,
      name: 'UMNO Korup, UMNO Zahid, UMNO Najib',
      project_owner_id: 3, operator_id: 5,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Kempen menonjolkan isu korupsi dan kepimpinan UMNO.',
      objectives: 'Mendedahkan skandal dan kegagalan tadbir urus UMNO kepada pengundi.',
      status: 'not_started', progress: 0
    },
    {
      id: 10, division_id: 2, campaign_type_id: 2,
      name: 'PAS Ekstrem, PAS Mundur, PAS Hipokrit',
      project_owner_id: 3, operator_id: 5,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Kempen menonjolkan rekod dan pendirian PAS yang bercanggah.',
      objectives: 'Mendedahkan percanggahan dan kegagalan pentadbiran PAS kepada pengundi.',
      status: 'not_started', progress: 0
    },
    {
      id: 11, division_id: 2, campaign_type_id: 3,
      name: 'PH Islam dan Melayu',
      project_owner_id: 2, operator_id: 4,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Kempen balas naratif - memperkukuhkan kedudukan Islam dan Melayu dalam PH.',
      objectives: 'Menangani naratif PH anti-Melayu dan anti-Islam.',
      status: 'not_started', progress: 0
    },
    {
      id: 12, division_id: 2, campaign_type_id: 3,
      name: 'DAP Centris',
      project_owner_id: 2, operator_id: 4,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Kempen balas naratif - memperjelaskan kedudukan DAP dalam PH.',
      objectives: 'Menangani naratif negatif terhadap DAP dalam kalangan pengundi Melayu.',
      status: 'not_started', progress: 0
    },
    {
      id: 13, division_id: 2, campaign_type_id: 1,
      name: 'PH – Pilihan Hati',
      project_owner_id: 2, operator_id: 5,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Kempen emosi - PH sebagai pilihan hati rakyat Malaysia.',
      objectives: 'Membangkitkan sokongan emosi dan sentimen positif terhadap PH.',
      status: 'not_started', progress: 0
    },
    {
      id: 14, division_id: 2, campaign_type_id: 1,
      name: 'PMX Penggal Kedua',
      project_owner_id: 2, operator_id: 4,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Kempen menyokong PMX untuk penggal kedua.',
      objectives: 'Memperkukuhkan keyakinan rakyat terhadap kepimpinan PMX.',
      status: 'not_started', progress: 0
    },
    {
      id: 15, division_id: 2, campaign_type_id: 6,
      name: 'Temu Anwar',
      project_owner_id: 2, operator_id: 4,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Program interaktif bersama PMX - sesi libat urus dengan rakyat.',
      objectives: 'Mengadakan 30 sesi Temu Anwar di seluruh negara.',
      status: 'not_started', progress: 0
    },
    {
      id: 16, division_id: 2, campaign_type_id: 6,
      name: 'Dialog Negara',
      project_owner_id: 2, operator_id: 6,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Program dialog nasional membincangkan hala tuju negara.',
      objectives: 'Mengadakan siri dialog awam di 15 negeri dan wilayah.',
      status: 'not_started', progress: 0
    },
    {
      id: 17, division_id: 2, campaign_type_id: 5,
      name: 'Kakitangan Awam',
      project_owner_id: 3, operator_id: 4,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Kempen mensasarkan kakitangan awam dan keluarga.',
      objectives: 'Mendapatkan sokongan 60% kakitangan awam untuk PH.',
      status: 'not_started', progress: 0
    },
    {
      id: 18, division_id: 2, campaign_type_id: 4,
      name: 'Sukarelawan SEA Games',
      project_owner_id: 8, operator_id: 9,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Libat urus sukarelawan SEA Games sebagai duta PH.',
      objectives: 'Mobilisasi 10,000 sukarelawan SEA Games sebagai penyokong PH.',
      status: 'not_started', progress: 0
    },
    {
      id: 19, division_id: 2, campaign_type_id: 7,
      name: 'Merdeka @70',
      project_owner_id: 8, operator_id: 4,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Kempen sempena sambutan 70 tahun Merdeka.',
      objectives: 'Mengaitkan semangat Merdeka dengan aspirasi PH.',
      status: 'not_started', progress: 0
    },
    {
      id: 20, division_id: 2, campaign_type_id: 7,
      name: 'Pakatan Harapan',
      project_owner_id: 2, operator_id: 4,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Kempen penjenamaan dan identiti PH.',
      objectives: 'Memperkukuhkan identiti jenama PH dalam kalangan pengundi.',
      status: 'not_started', progress: 0
    },

    // ===== DIVISION 3: OPERASI DASAR AWAM =====
    {
      id: 21, division_id: 3, campaign_type_id: 5,
      name: 'Mesej perutusan PM 2027',
      project_owner_id: 4, operator_id: 10,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Perutusan tahunan PM untuk 2027 sebagai dokumen dasar utama.',
      objectives: 'Menyediakan dan menyebarkan Perutusan PM 2027 sebagai kontrak dengan rakyat.',
      status: 'not_started', progress: 0
    },
    {
      id: 22, division_id: 3, campaign_type_id: 5,
      name: 'Dasar Awam dan program menurut demografi sasaran',
      project_owner_id: 4, operator_id: 10,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Penyusunan dasar awam dan program mengikut demografi spesifik.',
      objectives: 'Menghasilkan 15 kertas dasar untuk 15 kumpulan demografi.',
      status: 'not_started', progress: 0
    },
    {
      id: 23, division_id: 3, campaign_type_id: 5,
      name: 'Dasar Awam dan program menurut kluster strategik (5 negeri dan wilayah)',
      project_owner_id: 4, operator_id: 10,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Dasar awam dan program untuk 5 negeri dan wilayah strategik.',
      objectives: 'Menyediakan pelan dasar khusus untuk negeri dan wilayah tumpuan.',
      status: 'not_started', progress: 0
    },
    {
      id: 24, division_id: 3, campaign_type_id: 6,
      name: 'Sinergi persekutuan dan negeri untuk jana kempen partisipatori',
      project_owner_id: 4, operator_id: 10,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Menggembleng sinergi kerajaan persekutuan dan negeri untuk kempen partisipatori.',
      objectives: 'Mengadakan 50 program partisipatori bersama di peringkat persekutuan dan negeri.',
      status: 'not_started', progress: 0
    },

    // ===== DIVISION 4: OPERASI POLITIK & PENTADBIRAN =====
    {
      id: 25, division_id: 4, campaign_type_id: 7,
      name: 'Pembahagian kerusi dan penetapan kerusi tumpuan (98 kerusi)',
      project_owner_id: 6, operator_id: 12,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Proses pembahagian kerusi dan penetapan 98 kerusi tumpuan PH.',
      objectives: 'Menyelesaikan pembahagian 222 kerusi Parlimen antara parti komponen PH.',
      status: 'not_started', progress: 0
    },
    {
      id: 26, division_id: 4, campaign_type_id: 7,
      name: 'Penetapan calon awal',
      project_owner_id: 6, operator_id: 12,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Proses penetapan awal calon PH untuk PRU16.',
      objectives: 'Menetapkan 80% calon PH selewat-lewatnya 3 bulan sebelum PRU16.',
      status: 'not_started', progress: 0
    },
    {
      id: 27, division_id: 4, campaign_type_id: 7,
      name: 'Keputusan penggunaan logo PH',
      project_owner_id: 6, operator_id: 12,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Keputusan strategik penggunaan logo PH atau parti komponen.',
      objectives: 'Memuktamadkan strategi logo untuk penampilan di kertas undi.',
      status: 'not_started', progress: 0
    },
    {
      id: 28, division_id: 4, campaign_type_id: 7,
      name: 'Menggerakkan struktur dan ahli akar umbi PH',
      project_owner_id: 7, operator_id: 1,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Penggerakan struktur parti dan ahli akar umbi di semua peringkat.',
      objectives: 'Mengaktifkan 100% struktur PH di peringkat bahagian, cawangan dan ranting.',
      status: 'not_started', progress: 0
    },
    {
      id: 29, division_id: 4, campaign_type_id: 7,
      name: 'Konvensyen PH',
      project_owner_id: 9, operator_id: 12,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Penganjuran Konvensyen PH sebagai platform pengumuman strategi PRU16.',
      objectives: 'Menganjurkan Konvensyen PH dengan kehadiran 5,000 perwakilan.',
      status: 'not_started', progress: 0
    },
    {
      id: 30, division_id: 4, campaign_type_id: 7,
      name: 'Manifesto dan dasar PH',
      project_owner_id: 9, operator_id: 13,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Penyediaan manifesto dan dokumen dasar PH untuk PRU16.',
      objectives: 'Menghasilkan manifesto PRU16 yang komprehensif dan realistik.',
      status: 'not_started', progress: 0
    },
    {
      id: 31, division_id: 4, campaign_type_id: 6,
      name: 'Libat urus bersama masyarakat sivil',
      project_owner_id: 8, operator_id: 11,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Program libat urus dengan pertubuhan masyarakat sivil (CSO).',
      objectives: 'Mengadakan libat urus dengan 200 pertubuhan masyarakat sivil.',
      status: 'not_started', progress: 0
    },
    {
      id: 32, division_id: 4, campaign_type_id: 7,
      name: 'Kerjasama GPS dan GRS, juga parti-parti lain',
      project_owner_id: 6, operator_id: 12,
      wakil_pkr: '', wakil_dap: '', wakil_amanah: '',
      taqwim: '', description: 'Jalinan kerjasama strategik dengan GPS, GRS dan parti-parti lain.',
      objectives: 'Memuktamadkan kerjasama pasca-PRU16 dengan GPS dan GRS.',
      status: 'not_started', progress: 0
    }
  ],

  users: [
    { id: 1, username: 'admin', password: 'admin123', name: 'Super Administrator', email: 'admin@ph.gov.my', role: 'super_admin', avatar: 'SA' },
    { id: 2, username: 'leadership', password: 'lead123', name: 'Pengerusi PH', email: 'pengerusi@ph.gov.my', role: 'leadership', avatar: 'PH' },
    { id: 3, username: 'owner', password: 'owner123', name: 'Pengarah Operasi', email: 'operasi@ph.gov.my', role: 'project_owner', avatar: 'PO' },
    { id: 4, username: 'operator', password: 'op123', name: 'Ketua Jentera', email: 'jentera@ph.gov.my', role: 'operator', avatar: 'KJ' },
    { id: 5, username: 'adminstaff', password: 'staff123', name: 'Pentadbir Sistem', email: 'admin@ph.gov.my', role: 'administrator', avatar: 'PS' }
  ]
};