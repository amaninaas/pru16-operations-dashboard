-- ============================================================
-- PRU16 Operations Management Database
-- Supabase SQL Migration (IDEMPOTENT — safe to re-run)
-- Run this in Supabase SQL Editor (apyxdipsbfzmueabknzs)
-- ============================================================

-- 0. Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. PROFILES (extends Supabase Auth)
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  email TEXT,
  role TEXT NOT NULL DEFAULT 'operator' CHECK (role IN ('super_admin','leadership','project_owner','operator','administrator')),
  avatar TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 2. LOOKUP TABLES
-- ============================================================
CREATE TABLE IF NOT EXISTS divisions (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS campaign_types (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS project_owners (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  short TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS operators (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  short TEXT DEFAULT ''
);

-- ============================================================
-- 3. OPERATIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS operations (
  id SERIAL PRIMARY KEY,
  division_id INTEGER REFERENCES divisions(id),
  campaign_type_id INTEGER REFERENCES campaign_types(id),
  name TEXT NOT NULL,
  project_owner_id INTEGER REFERENCES project_owners(id),
  operator_id INTEGER REFERENCES operators(id),
  wakil_pkr TEXT DEFAULT '',
  wakil_dap TEXT DEFAULT '',
  wakil_amanah TEXT DEFAULT '',
  taqwim TEXT DEFAULT '',
  description TEXT DEFAULT '',
  objectives TEXT DEFAULT '',
  status TEXT DEFAULT 'not_started' CHECK (status IN ('not_started','in_progress','pending_approval','completed','delayed','on_hold')),
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 4. PROGRAMMES
-- ============================================================
CREATE TABLE IF NOT EXISTS programmes (
  id SERIAL PRIMARY KEY,
  operation_id INTEGER REFERENCES operations(id) ON DELETE SET NULL,
  division_id INTEGER REFERENCES divisions(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  date DATE,
  location TEXT DEFAULT '',
  pic TEXT DEFAULT '',
  project_owner TEXT DEFAULT '',
  planned_activities TEXT DEFAULT '',
  expected_deliverables TEXT DEFAULT '',
  actual_results TEXT DEFAULT '',
  budget TEXT DEFAULT '',
  status TEXT DEFAULT 'planned' CHECK (status IN ('planned','in_progress','completed','cancelled')),
  created_by TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 5. MILESTONES
-- ============================================================
CREATE TABLE IF NOT EXISTS milestones (
  id SERIAL PRIMARY KEY,
  operation_id INTEGER REFERENCES operations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  target_date DATE,
  actual_date DATE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','in_progress','completed','overdue')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 6. KPIs
-- ============================================================
CREATE TABLE IF NOT EXISTS kpis (
  id SERIAL PRIMARY KEY,
  operation_id INTEGER REFERENCES operations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  unit TEXT DEFAULT 'unit',
  target_value NUMERIC DEFAULT 0,
  actual_value NUMERIC DEFAULT 0,
  achievement_pct NUMERIC DEFAULT 0,
  frequency TEXT DEFAULT 'monthly' CHECK (frequency IN ('daily','weekly','monthly','quarterly')),
  responsible_person TEXT DEFAULT '',
  last_updated TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 7. KPI SUBMISSIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS kpi_submissions (
  id SERIAL PRIMARY KEY,
  kpi_id INTEGER REFERENCES kpis(id) ON DELETE CASCADE,
  actual_value NUMERIC DEFAULT 0,
  notes TEXT DEFAULT '',
  submitted_by TEXT DEFAULT '',
  submitted_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 8. FIELD REPORTS
-- ============================================================
CREATE TABLE IF NOT EXISTS field_reports (
  id SERIAL PRIMARY KEY,
  operation_id INTEGER REFERENCES operations(id) ON DELETE SET NULL,
  programme_id INTEGER REFERENCES programmes(id) ON DELETE SET NULL,
  reported_by TEXT NOT NULL,
  date DATE DEFAULT CURRENT_DATE,
  location TEXT DEFAULT '',
  activity_description TEXT DEFAULT '',
  progress_status TEXT DEFAULT 'in_progress' CHECK (progress_status IN ('in_progress','completed','delayed')),
  issues TEXT DEFAULT '',
  remarks TEXT DEFAULT '',
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 9. EVIDENCE ATTACHMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS evidence_attachments (
  id SERIAL PRIMARY KEY,
  operation_id INTEGER REFERENCES operations(id) ON DELETE CASCADE,
  file_name TEXT DEFAULT '',
  file_type TEXT DEFAULT '',
  file_url TEXT DEFAULT '',
  description TEXT DEFAULT '',
  uploaded_by TEXT DEFAULT '',
  submitted_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 10. SOCIAL MEDIA REPORTS
-- ============================================================
CREATE TABLE IF NOT EXISTS social_media_reports (
  id SERIAL PRIMARY KEY,
  operation_id INTEGER REFERENCES operations(id) ON DELETE SET NULL,
  platform TEXT NOT NULL,
  account_name TEXT DEFAULT '',
  post_url TEXT DEFAULT '',
  publish_date DATE,
  content_category TEXT DEFAULT '',
  reach INTEGER DEFAULT 0,
  impressions INTEGER DEFAULT 0,
  engagement INTEGER DEFAULT 0,
  reported_by TEXT DEFAULT '',
  submitted_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 11. NOTIFICATIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  type TEXT DEFAULT 'info' CHECK (type IN ('system','warning','status_change','field_report','info')),
  title TEXT NOT NULL,
  message TEXT DEFAULT '',
  severity TEXT DEFAULT 'info' CHECK (severity IN ('info','warning','success','critical')),
  related_id INTEGER,
  related_type TEXT DEFAULT 'operation',
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 12. AUDIT LOGS
-- ============================================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id SERIAL PRIMARY KEY,
  user_name TEXT DEFAULT '',
  action TEXT NOT NULL,
  details TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 13. STATUS HISTORY
-- ============================================================
CREATE TABLE IF NOT EXISTS status_history (
  id SERIAL PRIMARY KEY,
  operation_id INTEGER REFERENCES operations(id) ON DELETE CASCADE,
  old_status TEXT,
  new_status TEXT,
  changed_by TEXT DEFAULT 'system',
  changed_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- RLS POLICIES (drop & recreate to avoid duplicates)
-- ============================================================
DROP POLICY IF EXISTS "Authenticated users can read profiles" ON profiles;
DROP POLICY IF EXISTS "Authenticated users can update profiles" ON profiles;
DROP POLICY IF EXISTS "Authenticated users can insert profiles" ON profiles;
DROP POLICY IF EXISTS "Authenticated users can read divisions" ON divisions;
DROP POLICY IF EXISTS "Authenticated users can read campaign_types" ON campaign_types;
DROP POLICY IF EXISTS "Authenticated users can read project_owners" ON project_owners;
DROP POLICY IF EXISTS "Authenticated users can read operators" ON operators;
DROP POLICY IF EXISTS "Authenticated users can read operations" ON operations;
DROP POLICY IF EXISTS "Authenticated users can insert operations" ON operations;
DROP POLICY IF EXISTS "Authenticated users can update operations" ON operations;
DROP POLICY IF EXISTS "Authenticated full access programmes" ON programmes;
DROP POLICY IF EXISTS "Authenticated full access milestones" ON milestones;
DROP POLICY IF EXISTS "Authenticated full access kpis" ON kpis;
DROP POLICY IF EXISTS "Authenticated full access kpi_submissions" ON kpi_submissions;
DROP POLICY IF EXISTS "Authenticated full access field_reports" ON field_reports;
DROP POLICY IF EXISTS "Authenticated full access evidence" ON evidence_attachments;
DROP POLICY IF EXISTS "Authenticated full access social_media" ON social_media_reports;
DROP POLICY IF EXISTS "Authenticated full access notifications" ON notifications;
DROP POLICY IF EXISTS "Authenticated full access audit_logs" ON audit_logs;
DROP POLICY IF EXISTS "Authenticated full access status_history" ON status_history;

CREATE POLICY "Authenticated users can read profiles"
  ON profiles FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can update profiles"
  ON profiles FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated users can insert profiles"
  ON profiles FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can read divisions"
  ON divisions FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can read campaign_types"
  ON campaign_types FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can read project_owners"
  ON project_owners FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can read operators"
  ON operators FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can read operations"
  ON operations FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert operations"
  ON operations FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update operations"
  ON operations FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Authenticated full access programmes"
  ON programmes FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated full access milestones"
  ON milestones FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated full access kpis"
  ON kpis FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated full access kpi_submissions"
  ON kpi_submissions FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated full access field_reports"
  ON field_reports FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated full access evidence"
  ON evidence_attachments FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated full access social_media"
  ON social_media_reports FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated full access notifications"
  ON notifications FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated full access audit_logs"
  ON audit_logs FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated full access status_history"
  ON status_history FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============================================================
-- SEED DATA: Lookup Tables (ON CONFLICT DO NOTHING)
-- ============================================================

INSERT INTO divisions (id, name, code) VALUES
  (1, 'OPERASI LAPANGAN', 'LAP'),
  (2, 'OPERASI MEDIA', 'MED'),
  (3, 'OPERASI DASAR AWAM', 'DAS'),
  (4, 'OPERASI POLITIK & PENTADBIRAN', 'POL')
ON CONFLICT (id) DO NOTHING;

INSERT INTO campaign_types (id, name, code) VALUES
  (1, 'Kempen Harapan', 'HOPE'),
  (2, 'Kempen Lawan', 'FEAR'),
  (3, 'Kempen Balas Naratif', 'NARR'),
  (4, 'Kempen Gelombang GenZ', 'GENZ'),
  (5, 'Kempen Massa', 'MASS'),
  (6, 'Kempen Partisipatori', 'PART'),
  (7, 'Kempen Penjenamaan', 'BRND')
ON CONFLICT (id) DO NOTHING;

INSERT INTO project_owners (id, name, short) VALUES
  (1, 'Jabatan Perhubungan Awam PH', 'JPA PH'),
  (2, 'Majlis Pimpinan Pusat PH', 'MPP PH'),
  (3, 'Jawatankuasa Media PH', 'JK Media PH'),
  (4, 'Jawatankuasa Dasar PH', 'JK Dasar PH'),
  (5, 'Jawatankuasa Pilihan Raya PH', 'JKP PH'),
  (6, 'Sekretariat PH', 'Setia PH'),
  (7, 'Biro Penggerak Akar Umbi PH', 'BPAU PH'),
  (8, 'Jawatankuasa Konvensyen PH', 'JK Konv PH'),
  (9, 'Biro Manifesto PH', 'Manifesto PH')
ON CONFLICT (id) DO NOTHING;

INSERT INTO operators (id, name, short) VALUES
  (1, 'Jentera PH Negeri', 'Jentera PH'),
  (2, 'Pasukan Media PH', 'Media PH'),
  (3, 'Jentera Penerangan PH', 'Penerangan PH'),
  (4, 'Jawatankuasa Kerja PH', 'JK Kerja PH'),
  (5, 'Pasukan Khas Media Sosial', 'MedSos PH'),
  (6, 'Biro Wanita PH', 'Wanita PH'),
  (7, 'Biro Belia PH', 'Belia PH'),
  (8, 'Biro Undi 18 PH', 'Undi18 PH'),
  (9, 'Jentera Khas SEA Games', 'SEA PH'),
  (10, 'Koordinasi Negeri', 'Koordinasi'),
  (11, 'Biro Partisipasi Masyarakat', 'Partisipasi'),
  (12, 'Unit Perundingan Politik', 'Unit Politik'),
  (13, 'Biro Manifesto PH', 'Manifesto PH')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- SEED DATA: 32 Operations (ON CONFLICT DO NOTHING)
-- ============================================================

INSERT INTO operations (id, division_id, campaign_type_id, name, project_owner_id, operator_id, status, progress, description, objectives) VALUES
(1, 1, 1, 'Program Bantuan Rakyat', 1, 1, 'not_started', 0, 'Program bantuan rakyat bersasar merangkumi bantuan makanan, keperluan asas dan sokongan komuniti.', 'Menyampaikan bantuan kepada 500,000 isi rumah di kawasan sasaran PRU16.'),
(2, 1, 5, 'Pasukan Media Lapangan', 3, 2, 'not_started', 0, 'Pasukan media di peringkat akar umbi untuk liputan dan penyebaran maklumat.', 'Meliputi 98 kerusi tumpuan dengan kandungan media tempatan.'),
(3, 1, 1, 'Promosi & Kempen Calon', 5, 1, 'not_started', 0, 'Promosi calon PH di seluruh 222 kerusi Parlimen.', 'Memperkenalkan dan mempromosikan semua calon PH kepada pengundi.'),
(4, 1, 3, 'Sebaran Komunikasi Bersasar', 3, 3, 'not_started', 0, 'Komunikasi bersasar kepada kumpulan demografi tertentu.', 'Menyampaikan mesej utama PH kepada 15 kumpulan demografi sasaran.'),
(5, 1, 1, 'Siapsiaga Jentera & Sukarelawan', 7, 1, 'not_started', 0, 'Persediaan jentera pilihan raya dan sukarelawan di semua peringkat.', 'Mobilisasi 50,000 sukarelawan dan jentera di seluruh negara.'),
(6, 1, 1, 'GOTV - kempen bersasar, kumpul data dan jaga, undi pos dll', 5, 1, 'not_started', 0, 'Operasi GOTV merangkumi kempen bersasar, pengumpulan data, penjagaan pengundi dan urusan undi pos.', 'Memastikan turnout 85% di 98 kerusi tumpuan.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO operations (id, division_id, campaign_type_id, name, project_owner_id, operator_id, status, progress, description, objectives) VALUES
(7, 2, 1, 'PH untuk semua (Malaysia Harmoni)', 2, 4, 'not_started', 0, 'Kempen inklusiviti "PH untuk Semua" dengan tema Malaysia Harmoni.', 'Memperkukuhkan naratif PH sebagai gerakan inklusif untuk semua kaum.'),
(8, 2, 1, 'PH Harapan Malaysia', 2, 4, 'not_started', 0, 'Kempen harapan PH untuk masa depan Malaysia yang lebih cerah.', 'Memperkenalkan visi dan agenda PH untuk penggal kedua.'),
(9, 2, 2, 'UMNO Korup, UMNO Zahid, UMNO Najib', 3, 5, 'not_started', 0, 'Kempen menonjolkan isu korupsi dan kepimpinan UMNO.', 'Mendedahkan skandal dan kegagalan tadbir urus UMNO kepada pengundi.'),
(10, 2, 2, 'PAS Ekstrem, PAS Mundur, PAS Hipokrit', 3, 5, 'not_started', 0, 'Kempen menonjolkan rekod dan pendirian PAS yang bercanggah.', 'Mendedahkan percanggahan dan kegagalan pentadbiran PAS kepada pengundi.'),
(11, 2, 3, 'PH Islam dan Melayu', 2, 4, 'not_started', 0, 'Kempen balas naratif - memperkukuhkan kedudukan Islam dan Melayu dalam PH.', 'Menangani naratif PH anti-Melayu dan anti-Islam.'),
(12, 2, 3, 'DAP Centris', 2, 4, 'not_started', 0, 'Kempen balas naratif - memperjelaskan kedudukan DAP dalam PH.', 'Menangani naratif negatif terhadap DAP dalam kalangan pengundi Melayu.'),
(13, 2, 1, 'PH – Pilihan Hati', 2, 5, 'not_started', 0, 'Kempen emosi - PH sebagai pilihan hati rakyat Malaysia.', 'Membangkitkan sokongan emosi dan sentimen positif terhadap PH.'),
(14, 2, 1, 'PMX Penggal Kedua', 2, 4, 'not_started', 0, 'Kempen menyokong PMX untuk penggal kedua.', 'Memperkukuhkan keyakinan rakyat terhadap kepimpinan PMX.'),
(15, 2, 6, 'Temu Anwar', 2, 4, 'not_started', 0, 'Program interaktif bersama PMX - sesi libat urus dengan rakyat.', 'Mengadakan 30 sesi Temu Anwar di seluruh negara.'),
(16, 2, 6, 'Dialog Negara', 2, 6, 'not_started', 0, 'Program dialog nasional membincangkan hala tuju negara.', 'Mengadakan siri dialog awam di 15 negeri dan wilayah.'),
(17, 2, 5, 'Kakitangan Awam', 3, 4, 'not_started', 0, 'Kempen mensasarkan kakitangan awam dan keluarga.', 'Mendapatkan sokongan 60% kakitangan awam untuk PH.'),
(18, 2, 4, 'Sukarelawan SEA Games', 8, 9, 'not_started', 0, 'Libat urus sukarelawan SEA Games sebagai duta PH.', 'Mobilisasi 10,000 sukarelawan SEA Games sebagai penyokong PH.'),
(19, 2, 7, 'Merdeka @70', 8, 4, 'not_started', 0, 'Kempen sempena sambutan 70 tahun Merdeka.', 'Mengaitkan semangat Merdeka dengan aspirasi PH.'),
(20, 2, 7, 'Pakatan Harapan', 2, 4, 'not_started', 0, 'Kempen penjenamaan dan identiti PH.', 'Memperkukuhkan identiti jenama PH dalam kalangan pengundi.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO operations (id, division_id, campaign_type_id, name, project_owner_id, operator_id, status, progress, description, objectives) VALUES
(21, 3, 5, 'Mesej perutusan PM 2027', 4, 10, 'not_started', 0, 'Perutusan tahunan PM untuk 2027 sebagai dokumen dasar utama.', 'Menyediakan dan menyebarkan Perutusan PM 2027 sebagai kontrak dengan rakyat.'),
(22, 3, 5, 'Dasar Awam dan program menurut demografi sasaran', 4, 10, 'not_started', 0, 'Penyusunan dasar awam dan program mengikut demografi spesifik.', 'Menghasilkan 15 kertas dasar untuk 15 kumpulan demografi.'),
(23, 3, 5, 'Dasar Awam dan program menurut kluster strategik (5 negeri dan wilayah)', 4, 10, 'not_started', 0, 'Dasar awam dan program untuk 5 negeri dan wilayah strategik.', 'Menyediakan pelan dasar khusus untuk negeri dan wilayah tumpuan.'),
(24, 3, 6, 'Sinergi persekutuan dan negeri untuk jana kempen partisipatori', 4, 10, 'not_started', 0, 'Menggembleng sinergi kerajaan persekutuan dan negeri untuk kempen partisipatori.', 'Mengadakan 50 program partisipatori bersama di peringkat persekutuan dan negeri.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO operations (id, division_id, campaign_type_id, name, project_owner_id, operator_id, status, progress, description, objectives) VALUES
(25, 4, 7, 'Pembahagian kerusi dan penetapan kerusi tumpuan (98 kerusi)', 6, 12, 'not_started', 0, 'Proses pembahagian kerusi dan penetapan 98 kerusi tumpuan PH.', 'Menyelesaikan pembahagian 222 kerusi Parlimen antara parti komponen PH.'),
(26, 4, 7, 'Penetapan calon awal', 6, 12, 'not_started', 0, 'Proses penetapan awal calon PH untuk PRU16.', 'Menetapkan 80% calon PH selewat-lewatnya 3 bulan sebelum PRU16.'),
(27, 4, 7, 'Keputusan penggunaan logo PH', 6, 12, 'not_started', 0, 'Keputusan strategik penggunaan logo PH atau parti komponen.', 'Memuktamadkan strategi logo untuk penampilan di kertas undi.'),
(28, 4, 7, 'Menggerakkan struktur dan ahli akar umbi PH', 7, 1, 'not_started', 0, 'Penggerakan struktur parti dan ahli akar umbi di semua peringkat.', 'Mengaktifkan 100% struktur PH di peringkat bahagian, cawangan dan ranting.'),
(29, 4, 7, 'Konvensyen PH', 9, 12, 'not_started', 0, 'Penganjuran Konvensyen PH sebagai platform pengumuman strategi PRU16.', 'Menganjurkan Konvensyen PH dengan kehadiran 5,000 perwakilan.'),
(30, 4, 7, 'Manifesto dan dasar PH', 9, 13, 'not_started', 0, 'Penyediaan manifesto dan dokumen dasar PH untuk PRU16.', 'Menghasilkan manifesto PRU16 yang komprehensif dan realistik.'),
(31, 4, 6, 'Libat urus bersama masyarakat sivil', 8, 11, 'not_started', 0, 'Program libat urus dengan pertubuhan masyarakat sivil (CSO).', 'Mengadakan libat urus dengan 200 pertubuhan masyarakat sivil.'),
(32, 4, 7, 'Kerjasama GPS dan GRS, juga parti-parti lain', 6, 12, 'not_started', 0, 'Jalinan kerjasama strategik dengan GPS, GRS dan parti-parti lain.', 'Memuktamadkan kerjasama pasca-PRU16 dengan GPS dan GRS.')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- Reset sequences
-- ============================================================
SELECT setval('operations_id_seq', (SELECT MAX(id) FROM operations));
SELECT setval('divisions_id_seq', (SELECT MAX(id) FROM divisions));
SELECT setval('campaign_types_id_seq', (SELECT MAX(id) FROM campaign_types));
SELECT setval('project_owners_id_seq', (SELECT MAX(id) FROM project_owners));
SELECT setval('operators_id_seq', (SELECT MAX(id) FROM operators));

-- ============================================================
-- Create startup notifications
-- ============================================================
INSERT INTO notifications (type, title, message, severity) VALUES
('system', 'Sistem Operasi PRU16 telah diaktifkan', 'Semua 32 operasi telah dimuatkan ke dalam sistem. Sila lengkapkan maklumat operasi.', 'info'),
('warning', '25 operasi belum mempunyai wakil parti', 'Sila isikan wakil PKR, DAP dan AMANAH bagi operasi yang berkenaan.', 'warning'),
('info', 'Sistem bersedia untuk kemasukan data', 'Project owners dan operators boleh mula mengemaskini progress operasi.', 'info');

-- ============================================================
-- Indexes (IF NOT EXISTS to avoid duplicates)
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_operations_division ON operations(division_id);
CREATE INDEX IF NOT EXISTS idx_operations_status ON operations(status);
CREATE INDEX IF NOT EXISTS idx_operations_owner ON operations(project_owner_id);
CREATE INDEX IF NOT EXISTS idx_operations_operator ON operations(operator_id);
CREATE INDEX IF NOT EXISTS idx_programmes_operation ON programmes(operation_id);
CREATE INDEX IF NOT EXISTS idx_kpis_operation ON kpis(operation_id);
CREATE INDEX IF NOT EXISTS idx_field_reports_operation ON field_reports(operation_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);
CREATE INDEX IF NOT EXISTS idx_notifications_created ON notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);