/* global React */
var pad = (n) => String(n).padStart(2, "0");
var iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
var fromIso = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
var addDays = (s, n) => {
  const d = fromIso(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};
var todayIso = () => iso(/* @__PURE__ */ new Date());
var isWeekend = (s) => {
  const k = fromIso(s).getDay();
  return k === 0 || k === 6;
};
var weekStart = (s) => addDays(s, -((fromIso(s).getDay() + 6) % 7));
var schoolDayBack = (s, n) => {
  let d = s;
  while (isWeekend(d)) d = addDays(d, -1);
  for (let i = 0; i < n; i++) {
    d = addDays(d, -1);
    while (isWeekend(d)) d = addDays(d, -1);
  }
  return d;
};
var HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
var BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
var BLN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
var fmtDate = (s) => {
  const d = fromIso(s);
  return `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
};
var fmtShort = (s) => {
  const d = fromIso(s);
  return `${d.getDate()} ${BLN[d.getMonth()]}`;
};
var fmtDay = (s) => HARI[fromIso(s).getDay()];
var monthName = (s) => BULAN[fromIso(s).getMonth()];
var fmtRel = (s) => {
  const t = todayIso();
  if (s === t) return "Hari ini";
  if (s === addDays(t, -1)) return "Kemarin";
  if (s === addDays(t, 1)) return "Besok";
  return `${fmtDay(s)}, ${fmtShort(s)}`;
};
var fmtWeek = (ws) => {
  const a = fromIso(ws), b = fromIso(addDays(ws, 4));
  return a.getMonth() === b.getMonth() ? `${a.getDate()}\u2013${b.getDate()} ${BULAN[b.getMonth()]} ${b.getFullYear()}` : `${a.getDate()} ${BLN[a.getMonth()]} \u2013 ${b.getDate()} ${BLN[b.getMonth()]} ${b.getFullYear()}`;
};
var fmtTime = (ts) => {
  const d = new Date(ts);
  return `${pad(d.getHours())}.${pad(d.getMinutes())}`;
};
var fmtStamp = (ts) => {
  const s = iso(new Date(ts));
  const t = todayIso();
  if (s === t) return fmtTime(ts);
  if (s === addDays(t, -1)) return "Kemarin";
  return fmtShort(s);
};
var localDay = (ts) => iso(new Date(ts));
var tsOf = (s, hm) => {
  const [h, m] = hm.split(":").map(Number);
  const d = fromIso(s);
  d.setHours(h, m, 0, 0);
  return d.getTime();
};
var uid = () => "x" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
var AREAS = [
  { id: "sosial", name: "Sosial dan Emosional", short: "Sosial" },
  { id: "bahasa", name: "Bahasa", short: "Bahasa" },
  { id: "fisik", name: "Motorik", short: "Motorik" },
  { id: "kognitif", name: "Kognitif", short: "Kognitif" },
  { id: "mandiri", name: "Kemandirian", short: "Kemandirian" },
  { id: "kreatif", name: "Kreativitas", short: "Kreativitas" }
];
var areaOf = (id) => AREAS.find((a) => a.id === id) || AREAS[0];
var OBS_TEMPLATES = {
  sosial: ["{n} berbagi mainan dengan teman tanpa diminta.", "{n} menunggu giliran dengan tenang.", "{n} menghibur teman yang sedang sedih."],
  bahasa: ["{n} menceritakan kembali kegiatan hari ini dengan kalimat sendiri.", "{n} bertanya tentang hal baru yang ia lihat.", "{n} memakai kata baru hari ini."],
  fisik: ["{n} menggunting mengikuti garis.", "{n} melompat dengan satu kaki.", "{n} memegang pensil dengan benar."],
  kognitif: ["{n} mengelompokkan benda menurut warna atau ukuran.", "{n} mencoba cara lain saat tugasnya belum berhasil.", "{n} berhitung sampai sepuluh dengan benar."],
  mandiri: ["{n} merapikan mainannya sendiri setelah bermain.", "{n} memakai sepatu sendiri.", "{n} menghabiskan bekalnya tanpa dibantu."],
  kreatif: ["{n} memilih sendiri warna untuk karyanya.", "{n} membuat bentuk baru dari balok.", "{n} menciptakan gerakan sendiri saat menari."]
};
var CATS = [
  { id: "budaya", name: "Budaya Nusantara", motif: "kawung", tone: "forest" },
  { id: "seni", name: "Seni dan Kerajinan", motif: "ceplok", tone: "terra" },
  { id: "musik", name: "Musik Tradisional", motif: "parang", tone: "sage" },
  { id: "cerita", name: "Bahasa dan Cerita", motif: "truntum", tone: "forest" },
  { id: "kerjasama", name: "Kerja Sama", motif: "tumpal", tone: "sage" },
  { id: "praktik", name: "Kehidupan Sehari-hari", motif: "lereng", tone: "terra" }
];
var catOf = (id) => CATS.find((c) => c.id === id) || CATS[0];
var ACT_TEMPLATES = [
  { name: "Batik / kerajinan", title: "Mengenal motif batik", desc: "Anak mengenal motif batik dan mencoba membuat pola sendiri.", cat: "budaya", area: "kreatif", skills: ["Motorik halus", "Mengenal warna"] },
  { name: "Lagu daerah", title: "Bernyanyi lagu daerah", desc: "Anak menyanyikan lagu daerah bersama dan mengikuti ritme.", cat: "musik", area: "kreatif", skills: ["Ritme", "Menyimak"] },
  { name: "Dongeng", title: "Dongeng Nusantara", desc: "Anak menyimak dongeng dan menceritakan kembali bagian favoritnya.", cat: "cerita", area: "bahasa", skills: ["Menyimak", "Kosakata baru"] },
  { name: "Permainan tradisional", title: "Permainan tradisional", desc: "Anak bermain bersama dan belajar menunggu giliran.", cat: "kerjasama", area: "sosial", skills: ["Kerja sama", "Menunggu giliran"] },
  { name: "Bina diri", title: "Merapikan bekal sendiri", desc: "Anak berlatih mandiri menyiapkan dan merapikan peralatan makan.", cat: "praktik", area: "mandiri", skills: ["Kemandirian", "Konsentrasi"] }
];
var SKILLS = ["Motorik halus", "Konsentrasi", "Kerja sama", "Menyimak", "Kosakata baru", "Mengenal warna", "Ritme", "Percaya diri", "Menunggu giliran", "Kemandirian"];
var CLASSES = [
  { id: "kb", name: "Kelas Kancil", level: "Kelompok Bermain \xB7 3\u20134 tahun", waliId: "t1", teacherIds: ["t1"] },
  { id: "tk", name: "Kelas Merak", level: "TK A \xB7 4\u20135 tahun", waliId: "t2", teacherIds: ["t2", "t3"] }
];
var classOf = (id) => CLASSES.find((c) => c.id === id);
var PRINCIPAL = "h1";
var ACCOUNTS = {
  p1: { id: "p1", role: "parent", name: "Anindya Paramitha", call: "Bunda Anindya", short: "Bunda", childIds: ["s1", "s13"], email: "anindya@keluarga.example", phone: "0812-0000-1111" },
  p2: { id: "p2", role: "parent", name: "Reza Mahendra", call: "Ayah Reza", short: "Ayah", childIds: ["s7", "s14"], email: "reza@keluarga.example", phone: "0813-0000-2222" },
  t1: { id: "t1", role: "teacher", name: "Ratna Wulandari", call: "Ibu Ratna", title: "Wali Kelas Kancil", classId: "kb", email: "ratna@snik.example" },
  t2: { id: "t2", role: "teacher", name: "Sekar Ayuningtyas", call: "Ibu Sekar", title: "Wali Kelas Merak", classId: "tk", email: "sekar@snik.example" },
  t3: { id: "t3", role: "teacher", name: "Bayu Prasetyo", call: "Pak Bayu", title: "Guru Pendamping Kelas Merak", classId: "tk", email: "bayu@snik.example" },
  h1: { id: "h1", role: "principal", name: "Hartini Soedarmo", call: "Ibu Hartini", title: "Kepala Sekolah", email: "hartini@snik.example" },
  a1: { id: "a1", role: "admin", name: "Dewi Lestari", call: "Ibu Dewi", title: "Admin Sekolah", email: "dewi@snik.example" },
  m1: { id: "m1", role: "management", name: "Pramono Adi", call: "Pak Pramono", title: "Manajemen Yayasan", email: "pramono@snik.example" }
};
var DEMO_PASSWORD = "kelinciku";
var ROLE_LABEL = { parent: "Orang tua", teacher: "Guru", principal: "Kepala sekolah", admin: "Admin sekolah", management: "Manajemen" };
var S = (id, name, nick, classId, age, parentName, parentId) => ({ id, name, nick, classId, age, parentName, parentId });
var STUDENTS = [
  S("s1", "Kirana Paramitha", "Kirana", "kb", "3 tahun 8 bulan", "Anindya Paramitha", "p1"),
  S("s2", "Gilang Nugraha", "Gilang", "kb", "4 tahun 1 bulan", "Wulan Nugraha", null),
  S("s3", "Nadhira Azzahra", "Nadhira", "kb", "3 tahun 6 bulan", "Fitri Handayani", null),
  S("s4", "Bima Santoso", "Bima", "kb", "3 tahun 11 bulan", "Agus Santoso", null),
  S("s5", "Laras Kusumawardani", "Laras", "kb", "4 tahun", "Retno Kusumawardani", null),
  S("s6", "Tegar Hidayat", "Tegar", "kb", "3 tahun 9 bulan", "Nur Hidayat", null),
  S("s7", "Arka Mahendra", "Arka", "tk", "4 tahun 10 bulan", "Reza Mahendra", "p2"),
  S("s8", "Ayu Maharani", "Ayu", "tk", "5 tahun", "Dian Maharani", null),
  S("s9", "Danish Firmansyah", "Danish", "tk", "4 tahun 7 bulan", "Irfan Firmansyah", null),
  S("s10", "Keisha Anjani", "Keisha", "tk", "4 tahun 9 bulan", "Maya Anjani", null),
  S("s11", "Raka Wibisono", "Raka", "tk", "5 tahun 2 bulan", "Hendra Wibisono", null),
  S("s12", "Tiara Salsabila", "Tiara", "tk", "4 tahun 8 bulan", "Lina Marlina", null),
  S("s13", "Bagas Paramitha", "Bagas", "tk", "5 tahun 1 bulan", "Anindya Paramitha", "p1"),
  // Arka dan Alya kembar: satu akun orang tua, dua profil anak yang terpisah.
  S("s14", "Alya Mahendra", "Alya", "tk", "4 tahun 10 bulan", "Reza Mahendra", "p2"),
  S("s15", "Rafa Pratama", "Rafa", "kb", "3 tahun 10 bulan", "Yudi Pratama", null)
];
// Data induk (kelas dan pemetaan orang tua-anak) bisa dikoreksi admin. Nilai awal disalin di sini,
// lalu syncRoster() menerapkan koreksi yang tersimpan sebelum setiap tampilan dirender.
var ROSTER0 = Object.fromEntries(STUDENTS.map((s) => [s.id, { classId: s.classId, parentId: s.parentId, parentName: s.parentName }]));
var PARENT_NAME0 = Object.fromEntries(Object.values(ACCOUNTS).filter((a) => a.role === "parent").map((a) => [a.id, a.name]));
function syncRoster(db) {
  const ov = db && db.roster || {};
  STUDENTS.forEach((s) => {
    const r = { ...ROSTER0[s.id], ...ov[s.id] || {} };
    s.classId = r.classId;
    s.parentId = r.parentId || null;
    s.parentName = r.parentId ? PARENT_NAME0[r.parentId] : r.parentName;
  });
  Object.values(ACCOUNTS).filter((a) => a.role === "parent").forEach((a) => {
    a.childIds = STUDENTS.filter((s) => s.parentId === a.id).map((s) => s.id);
  });
}
var studentOf = (id) => STUDENTS.find((s) => s.id === id);
var studentsIn = (classId) => STUDENTS.filter((s) => s.classId === classId);
var parentsIn = (classId) => [...new Set(studentsIn(classId).filter((s) => s.parentId).map((s) => s.parentId))];
var childrenOf = (parentId) => ACCOUNTS[parentId] ? ACCOUNTS[parentId].childIds.map(studentOf).filter(Boolean) : [];
var teachersOfParent = (parentId) => [...new Set(childrenOf(parentId).flatMap((s) => classOf(s.classId).teacherIds))];
var threadKey = (parentId, teacherId) => `${parentId}_${teacherId}`;
var ATT = {
  hadir: { label: "Hadir", tone: "ok" },
  terlambat: { label: "Terlambat", tone: "warn" },
  absen: { label: "Tidak hadir", tone: "bad" }
};
var REPORT_STATUS = {
  none: { label: "Belum dibuat", tone: "neutral" },
  draft: { label: "Draf", tone: "neutral" },
  submitted: { label: "Menunggu diperiksa", tone: "info" },
  revision: { label: "Perlu revisi", tone: "warn" },
  approved: { label: "Disetujui, belum terbit", tone: "sun" },
  published: { label: "Terbit ke orang tua", tone: "ok" }
};
var isApproved = (r) => !!r && (r.status === "approved" || r.status === "published");
var reportStatus = (r) => REPORT_STATUS[r ? r.status : "none"];
var NOTIF_TOPICS = [
  { id: "kegiatan", name: "Kegiatan kelas baru", wa: true, email: true },
  { id: "pengumuman", name: "Pengumuman dan acara", wa: true, email: true },
  { id: "pengingat", name: "Pengingat penting sekolah", wa: true, email: true },
  { id: "laporan", name: "Laporan mingguan terbit", wa: false, email: true },
  { id: "catatan", name: "Catatan perkembangan dari guru", wa: false, email: false },
  { id: "pesan", name: "Pesan dari guru", wa: true, email: false },
  { id: "kehadiran", name: "Anak terlambat atau tidak hadir", wa: false, email: false },
  { id: "spp", name: "Tagihan SPP", wa: false, email: true }
];
var topicOf = (link) => ({ activity: "kegiatan", report: "laporan", obs: "catatan", ann: (link || {}).reminder ? "pengingat" : "pengumuman", thread: "pesan", att: "kehadiran", bill: "spp", consent: "pengingat" })[(link || {}).kind] || "pengumuman";
var defaultNotifPrefs = (wa, email) => ({
  wa,
  email,
  emailMode: "langsung",
  quiet: true,
  topics: Object.fromEntries(NOTIF_TOPICS.map((t) => [t.id, { wa: t.wa, email: t.email }]))
});
// Persetujuan dokumentasi: dua izin terpisah. null = belum dijawab, dan diperlakukan sebagai "tidak".
var CONSENT_KINDS = [
  { id: "internal", name: "Dokumentasi internal", short: "Internal", desc: "Foto atau video kegiatan kelas untuk dokumentasi pembelajaran, hanya dibagikan di dalam Kelinciku kepada orang tua dan guru di kelas anak." },
  { id: "external", name: "Publikasi di luar Kelinciku", short: "Publikasi", desc: "Foto atau video yang menampilkan anak dipakai untuk media sosial sekolah, brosur, situs web, atau publikasi lain yang bisa dilihat umum." }
];
var consentOf = (db, sid) => db && db.consent && db.consent[sid] || { internal: null, external: null, at: null, by: null };
var photoOk = (db, sid) => consentOf(db, sid).internal === true;
var publicOk = (db, sid) => consentOf(db, sid).external === true;
var consentAnswered = (db, sid) => {
  const c = consentOf(db, sid);
  return c.internal !== null && c.external !== null;
};
var NO_PHOTO_TEXT = "Dokumentasi visual tidak ditampilkan sesuai dengan preferensi privasi orang tua.";
var FEES = { kb: 125e4, tk: 14e5 };
var DUE_DAY = 10;
var fmtRp = (n) => "Rp " + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
var shiftPeriod = (p, n) => {
  const [y, m] = p.split("-").map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
};
var periodsFor = (today) => [-1, 0, 1].map((n) => shiftPeriod(today.slice(0, 7), n));
var dueDate = (p) => `${p}-${pad(DUE_DAY)}`;
var periodName = (p) => {
  const d = fromIso(p + "-01");
  return `${BULAN[d.getMonth()]} ${d.getFullYear()}`;
};
var daysBetween = (a, b) => Math.round((fromIso(b) - fromIso(a)) / 864e5);
var billStatus = (bills, p, sid, today) => {
  const rec = ((bills || {})[p] || {})[sid];
  const due = dueDate(p);
  if (rec) return { k: "paid", due, rec };
  return today <= due ? { k: "due", due, days: daysBetween(today, due) } : { k: "late", due, days: daysBetween(due, today) };
};
// Kebijakan yang perlu ditinjau dan disetujui SNIK. Admin bisa mengubahnya di menu "Privasi & data".
var POLICY0 = {
  status: "draf",
  version: "1.0",
  owner: "a1",
  contact: "Admin sekolah (tata usaha SNIK), lewat menu Pesan atau datang langsung",
  retentionPhoto: "Selama anak bersekolah di SNIK, lalu dihapus 1 tahun setelah anak lulus atau pindah",
  retentionReport: "Selama anak bersekolah di SNIK dan 2 tahun sesudahnya, agar orang tua masih bisa mengunduh",
  retentionAccount: "Akun orang tua dinonaktifkan 3 bulan setelah anak terakhir lulus atau pindah",
  externalReview: "Kepala Sekolah memeriksa setiap foto sebelum dipakai di luar Kelinciku",
  reviewedBy: null,
  reviewedAt: null
};
// Pesan WhatsApp/email sengaja dibuat umum: tanpa nama anak, tanpa foto, tanpa keterangan sakit atau izin.
// Detailnya hanya bisa dibaca setelah orang tua membuka tautan dan masuk ke Kelinciku.
var OUT_TEXT = {
  activity: "Ada kegiatan kelas baru di Kelinciku.",
  report: "Laporan mingguan baru sudah tersedia di Kelinciku.",
  obs: "Ada catatan perkembangan baru dari guru di Kelinciku.",
  thread: "Ada pesan baru dari guru di Kelinciku.",
  att: "Ada pembaruan kehadiran anak di Kelinciku.",
  bill: "Ada informasi tagihan sekolah di Kelinciku.",
  consent: "Mohon lengkapi persetujuan dokumentasi anak di Kelinciku."
};
var linkToken = () => Math.random().toString(36).slice(2, 8);
var outboundText = (link, annTitle) => {
  const k = (link || {}).kind;
  const body = k === "ann" ? `Pengumuman baru dari SNIK: ${annTitle || "lihat di Kelinciku"}.` : OUT_TEXT[k] || "Ada kabar baru dari SNIK di Kelinciku.";
  return `Kelinciku SNIK: ${body} Buka: https://kelinciku.example/b/${linkToken()}`;
};
function seed(today) {
  const d0 = schoolDayBack(today, 0), d1 = schoolDayBack(today, 1), d2 = schoolDayBack(today, 2), d3 = schoolDayBack(today, 3), d4 = schoolDayBack(today, 4);
  const ws0 = weekStart(today), ws1 = addDays(ws0, -7), ws2 = addDays(ws0, -14);
  const attendance = {}, attSaved = {};
  const odd = { [d1]: { s4: ["terlambat", "Tiba 08.20"], s10: ["absen", "Izin acara keluarga"] }, [d2]: { s6: ["absen", "Demam, istirahat di rumah"] }, [d3]: { s9: ["terlambat", "Tiba 08.10"] }, [d4]: { s3: ["absen", "Izin"], s12: ["terlambat", "Tiba 08.15"] } };
  [d1, d2, d3, d4].forEach((d) => {
    attendance[d] = {};
    STUDENTS.forEach((s) => {
      const o = (odd[d] || {})[s.id];
      attendance[d][s.id] = o ? { s: o[0], note: o[1] } : { s: "hadir" };
    });
    attSaved[`${d}|kb`] = { by: "t1", at: tsOf(d, "07:55") };
    attSaved[`${d}|tk`] = { by: "t2", at: tsOf(d, "07:50") };
  });
  attendance[d0] = {};
  studentsIn("tk").forEach((s) => {
    attendance[d0][s.id] = s.id === "s11" ? { s: "terlambat", note: "Tiba 08.05" } : { s: "hadir" };
  });
  attSaved[`${d0}|tk`] = { by: "t2", at: tsOf(d0, "07:48") };
  const activities = [
    {
      id: "a1",
      classId: "kb",
      teacherId: "t1",
      date: d1,
      at: tsOf(d1, "11:10"),
      cat: "budaya",
      area: "kreatif",
      photo: null,
      title: "Membatik dengan cap pelepah pisang",
      desc: "Anak berlatih membuat pola dan mengenal warna alam.",
      detail: "Potongan pelepah pisang dicelup ke pewarna alami lalu dicap di atas kain mori.",
      skills: ["Motorik halus", "Mengenal warna", "Konsentrasi"],
      comment: "Kain dibawa pulang hari Jumat."
    },
    {
      id: "a2",
      classId: "kb",
      teacherId: "t1",
      date: d2,
      at: tsOf(d2, "10:30"),
      cat: "musik",
      area: "sosial",
      photo: null,
      title: "Bermain angklung bersama",
      desc: "Anak berlatih menunggu giliran dan bermain bersama.",
      detail: "Setiap anak memegang satu angklung dan memainkannya saat warna kartunya diangkat.",
      skills: ["Ritme", "Menunggu giliran", "Kerja sama"],
      comment: ""
    },
    {
      id: "a3",
      classId: "kb",
      teacherId: "t1",
      date: d4,
      at: tsOf(d4, "09:40"),
      cat: "cerita",
      area: "bahasa",
      photo: null,
      title: "Dongeng Si Kancil dan Buaya",
      desc: "Anak berlatih menyimak dan bercerita kembali.",
      detail: "Guru mendongeng dengan boneka tangan, lalu anak menceritakan bagian yang paling diingat.",
      skills: ["Menyimak", "Kosakata baru", "Percaya diri"],
      comment: "Kata baru: cerdik, menyeberang, berbaris."
    },
    {
      id: "a4",
      classId: "tk",
      teacherId: "t2",
      date: d1,
      at: tsOf(d1, "10:50"),
      cat: "budaya",
      area: "kognitif",
      photo: null,
      title: "Mengenal rumah adat Nusantara",
      desc: "Anak mencocokkan rumah adat dengan pulau asalnya.",
      detail: "Anak mengamati gambar rumah gadang, joglo, dan honai, lalu menaruhnya di peta lantai.",
      skills: ["Konsentrasi", "Kosakata baru", "Kerja sama"],
      comment: ""
    },
    {
      id: "a5",
      classId: "tk",
      teacherId: "t3",
      date: d3,
      at: tsOf(d3, "08:45"),
      cat: "kerjasama",
      area: "sosial",
      photo: null,
      title: "Gotong royong di kebun kelas",
      desc: "Kegiatan kelompok. Anak berlatih berbagi tugas dan kerja sama.",
      detail: "Tiga kelompok: menyiram, mencabut rumput, dan mengumpulkan daun kering.",
      skills: ["Kerja sama", "Kemandirian", "Motorik halus"],
      comment: ""
    }
  ];
  const O = (id, studentId, teacherId, area, date, text, milestone) => ({ id, studentId, teacherId, area, date, at: tsOf(date, "13:30"), text, milestone: milestone || "", photo: null });
  const observations = [
    O("o1", "s1", "t1", "kreatif", d1, "Kirana memilih sendiri warna untuk capnya dan mengisi kain sampai penuh."),
    O("o2", "s1", "t1", "sosial", d2, "Kirana menawarkan angklungnya kepada teman yang belum mendapat giliran."),
    O("o3", "s1", "t1", "bahasa", d4, "Kirana menceritakan kembali dongeng Si Kancil secara runtut.", "Bercerita kembali secara berurutan"),
    O("o4", "s1", "t1", "fisik", addDays(ws1, 1), "Kirana menuang air dari teko ke gelas tanpa tumpah.", "Menuang air sendiri tanpa tumpah"),
    O("o5", "s1", "t1", "kognitif", addDays(ws1, 3), "Kirana mengelompokkan biji-bijian menurut ukurannya."),
    O("o6", "s1", "t1", "mandiri", addDays(ws2, 2), "Kirana merapikan alas kerjanya sendiri setelah selesai."),
    O("o7", "s7", "t2", "kognitif", d1, "Arka mencocokkan rumah gadang, joglo, dan honai dengan pulau asalnya tanpa bantuan.", "Mencocokkan gambar dengan letaknya di peta"),
    O("o8", "s7", "t3", "sosial", d3, "Arka mengajak kelompoknya membagi tugas di kebun."),
    O("o9", "s7", "t2", "bahasa", addDays(ws1, 2), 'Arka bertanya "kenapa atapnya runcing?" dan menyimak jawaban temannya.'),
    O("o10", "s7", "t3", "fisik", addDays(ws1, 4), "Arka melompat tali lima kali berturut-turut.", "Lompat tali lima kali berturut-turut"),
    O("o11", "s13", "t2", "bahasa", d1, "Bagas menyebutkan nama tiga rumah adat dan daerah asalnya."),
    O("o12", "s13", "t3", "mandiri", d3, "Bagas mengambil dan mengembalikan alat kebun sendiri."),
    O("o13", "s13", "t2", "kreatif", addDays(ws1, 3), "Bagas membuat wayang kertas dengan hiasan pilihannya sendiri.", "Membuat karya sendiri dari awal sampai selesai"),
    O("o14", "s2", "t1", "fisik", d2, "Gilang memegang angklung dengan dua tangan mengikuti ketukan."),
    O("o15", "s8", "t2", "bahasa", d1, "Ayu menyebutkan nama tiga rumah adat di depan kelas."),
    O("o16", "s14", "t2", "sosial", d3, "Alya membagikan sarung tangan kebun kepada teman kelompoknya."),
    O("o17", "s14", "t3", "kreatif", addDays(ws1, 3), "Alya mewarnai wayang kertasnya dengan pola titik-titik buatannya sendiri.", "Membuat pola sendiri"),
    O("o18", "s15", "t1", "mandiri", d2, "Rafa memakai sepatunya sendiri sebelum pulang.")
  ];
  const approved = (teacherId, ws, hm) => [
    { a: "submit", by: teacherId, at: tsOf(addDays(ws, 4), "13:30") },
    { a: "approve", by: PRINCIPAL, at: tsOf(addDays(ws, 4), hm) },
    { a: "publish", by: PRINCIPAL, at: tsOf(addDays(ws, 4), hm) }
  ];
  const reports = [
    {
      id: "r1",
      classId: "kb",
      teacherId: "t1",
      weekStart: ws1,
      status: "published",
      publishedAt: tsOf(addDays(ws1, 4), "14:10"),
      log: approved("t1", ws1, "14:10"),
      theme: "Permainan Tradisional",
      highlights: "Anak-anak mengenal permainan tradisional dan belajar bermain bergantian.",
      activities: ["Bermain congklak berpasangan", "Engklek di halaman", "Lagu dolanan sambil bertepuk", "Dongeng Si Kancil"],
      skills: ["Menunggu giliran", "Berhitung 1\u20137", "Motorik kasar", "Menyimak"],
      observation: "Sebagian besar anak sudah bisa menunggu giliran tanpa diingatkan.",
      homeIdeas: ["Main congklak berdua 10 menit, biarkan anak menghitung bijinya.", "Gambar petak engklek dengan kapur dan lompat bersama."],
      studentNotes: { s1: "Kirana sabar menunggu giliran dan mulai menghitung biji sampai tujuh.", s2: "Gilang sudah bisa melompat dengan satu kaki." },
      photos: [{ cat: "kerjasama", caption: "Congklak berpasangan" }, { cat: "cerita", caption: "Mendongeng dengan boneka tangan" }]
    },
    {
      id: "r2",
      classId: "kb",
      teacherId: "t1",
      weekStart: ws2,
      status: "published",
      publishedAt: tsOf(addDays(ws2, 4), "14:25"),
      log: approved("t1", ws2, "14:25"),
      theme: "Aku dan Keluargaku",
      highlights: "Anak-anak bercerita tentang keluarganya dan mengenal sapaan daerah.",
      activities: ["Bercerita dengan foto keluarga", "Menggambar rumahku", "Menyiapkan minum untuk teman"],
      skills: ["Bercerita", "Kemandirian", "Motorik halus"],
      observation: "Anak-anak bangga bisa menyiapkan minum untuk temannya.",
      homeIdeas: ["Ajak anak menuang minumnya sendiri saat makan."],
      studentNotes: { s1: "Kirana bercerita tentang eyangnya dengan kalimat yang jelas." },
      photos: [{ cat: "praktik", caption: "Menyiapkan minum untuk teman" }]
    },
    {
      id: "r3",
      classId: "tk",
      teacherId: "t2",
      weekStart: ws1,
      status: "published",
      publishedAt: tsOf(addDays(ws1, 4), "15:00"),
      log: approved("t2", ws1, "15:00"),
      theme: "Wayang dan Cerita Rakyat",
      highlights: "Anak-anak membuat wayang kertas dan memainkan satu adegan pendek.",
      activities: ["Mengenal tokoh Punakawan", "Membuat wayang kertas", "Bermain peran di balik layar"],
      skills: ["Bercerita", "Motorik halus", "Kerja sama", "Percaya diri"],
      observation: "Anak-anak berani tampil di depan kelas.",
      homeIdeas: ["Mainkan bayangan tangan di dinding dengan senter.", "Tanya anak tokoh wayang kesukaannya dan alasannya."],
      studentNotes: { s7: "Arka memainkan tokoh Petruk dan mengatur giliran bicara temannya.", s13: "Bagas menghias wayangnya sendiri dan berani tampil.", s14: "Alya mewarnai wayangnya dengan pola titik buatannya sendiri." },
      photos: [{ cat: "seni", caption: "Wayang kertas buatan anak" }, { cat: "cerita", caption: "Bermain peran di balik layar" }]
    },
    {
      id: "r4",
      classId: "tk",
      teacherId: "t2",
      weekStart: ws0,
      status: "submitted",
      publishedAt: null,
      savedAt: tsOf(d0, "12:00"),
      log: [{ a: "submit", by: "t2", at: tsOf(d0, "12:00") }],
      theme: "Rumah Adat Nusantara",
      highlights: "Anak-anak mengenal rumah adat dari beberapa daerah.",
      activities: ["Mengenal rumah adat Nusantara", "Gotong royong di kebun kelas"],
      skills: ["Konsentrasi", "Kosakata baru", "Kerja sama"],
      observation: "Anak-anak semangat mencocokkan gambar dengan peta.",
      homeIdeas: ["Cari gambar rumah adat di buku dan tebak daerahnya bersama."],
      studentNotes: { s7: "Arka paling cepat mencocokkan rumah adat dengan pulaunya.", s13: "Bagas rajin merawat alat kebun.", s14: "Alya membantu teman kelompoknya membagi tugas menyiram." },
      photos: [{ cat: "budaya", caption: "Mengenal rumah adat Nusantara" }, { cat: "kerjasama", caption: "Gotong royong di kebun kelas" }]
    }
  ];
  // Riwayat satu semester: laporan lama yang sudah terbit, agar arsip per bulan bisa dicoba.
  const THEMES = {
    kb: ["Mengenal Warna Alam", "Hewan di Sekitar Rumah", "Buah dan Sayur Nusantara", "Tubuhku", "Bunyi di Sekitarku", "Mainan Tradisional", "Pasar Tradisional", "Air dan Tanaman", "Kendaraan di Kotaku", "Teman Baruku", "Lagu Dolanan", "Merawat Diri"],
    tk: ["Pakaian Adat", "Alat Musik Daerah", "Makanan Khas Daerah", "Cerita Rakyat Jawa", "Pulau-pulau Indonesia", "Rumah dan Lingkungan", "Profesi di Sekitarku", "Tari Daerah", "Batik dan Motifnya", "Cuaca dan Musim", "Gotong Royong", "Bendera dan Lagu Kebangsaan"]
  };
  const NOTE_T = ["{n} makin berani bercerita di depan teman.", "{n} sabar menunggu giliran saat bermain bersama.", "{n} mencoba sendiri sebelum meminta bantuan.", "{n} merapikan alat setelah selesai berkegiatan.", "{n} menyimak cerita sampai selesai dan bertanya.", "{n} menunjukkan karyanya dengan bangga."];
  const AREA_SEQ = ["sosial", "bahasa", "fisik", "kognitif", "mandiri", "kreatif"];
  const older = [];
  CLASSES.forEach((c) => {
    THEMES[c.id].forEach((theme, i) => {
      const ws = addDays(ws0, -7 * (i + 3));
      const kids = studentsIn(c.id);
      kids.forEach((k, j) => {
        const area = AREA_SEQ[(i + j) % 6];
        observations.push(O(`oh-${c.id}-${i}-${k.id}`, k.id, c.waliId, area, addDays(ws, (i + j) % 5), OBS_TEMPLATES[area][(i + j) % 3].replace("{n}", k.nick)));
      });
      older.push({
        id: `rh-${c.id}-${i}`,
        classId: c.id,
        teacherId: c.waliId,
        weekStart: ws,
        status: "published",
        publishedAt: tsOf(addDays(ws, 4), "14:30"),
        log: approved(c.waliId, ws, "14:30"),
        theme,
        highlights: `Minggu ini anak-anak belajar tentang ${theme.toLowerCase()} lewat bermain, bercerita, dan berkarya.`,
        activities: [`Bercerita tentang ${theme.toLowerCase()}`, "Berkarya dengan bahan alam", "Bernyanyi dan bergerak bersama"],
        skills: [SKILLS[i % SKILLS.length], SKILLS[(i + 3) % SKILLS.length], SKILLS[(i + 6) % SKILLS.length]],
        observation: "Anak-anak semakin terbiasa dengan rutinitas kelas dan saling membantu.",
        homeIdeas: [`Ajak anak menceritakan satu hal tentang ${theme.toLowerCase()}.`],
        studentNotes: Object.fromEntries(kids.map((k, j) => [k.id, NOTE_T[(i + j) % NOTE_T.length].replace("{n}", k.nick)])),
        photos: [{ cat: CATS[i % 6].id, caption: theme }]
      });
    });
  });
  reports.push(...older);
  const announcements = [
    {
      id: "n1",
      type: "Acara",
      audience: "all",
      date: d1,
      at: tsOf(d1, "09:00"),
      authorId: "a1",
      title: "Pentas Seni Nusantara",
      body: "Setiap kelas menampilkan satu tarian atau lagu daerah. Anak memakai busana daerah. Orang tua dipersilakan hadir.",
      eventDate: addDays(today, 23),
      eventTime: "09.00\u201311.30",
      place: "Aula sekolah"
    },
    {
      id: "n2",
      type: "Pengingat",
      audience: "all",
      date: d2,
      at: tsOf(d2, "08:00"),
      authorId: "a1",
      title: "Kamis berbatik",
      reminder: true,
      body: "Setiap Kamis anak memakai batik atau kain bermotif daerah. Motif dan warna bebas."
    },
    {
      id: "n3",
      type: "Acara",
      audience: "kb",
      date: d1,
      at: tsOf(d1, "13:00"),
      authorId: "a1",
      title: "Kunjungan ke kebun sayur",
      body: "Mohon bawakan topi, botol minum, dan baju ganti.",
      eventDate: addDays(today, 8),
      eventTime: "08.00\u201310.30",
      place: "Kebun sayur dekat sekolah"
    },
    {
      id: "n4",
      type: "Pengumuman",
      audience: "all",
      date: ws1,
      at: tsOf(ws1, "10:00"),
      authorId: "a1",
      title: "Laporan mingguan kini ada di Kelinciku",
      body: "Laporan mingguan bisa dibaca dan diunduh sebagai PDF di menu Laporan."
    },
    {
      id: "n5",
      type: "Acara",
      audience: "all",
      date: d3,
      at: tsOf(d3, "09:30"),
      authorId: "a1",
      title: "Pertemuan orang tua dan guru",
      body: "Sesi 15 menit bersama wali kelas. Jadwal per keluarga dikirim lewat menu Pesan.",
      eventDate: addDays(today, 15),
      eventTime: "13.00\u201316.00",
      place: "Ruang kelas masing-masing"
    }
  ];
  const threads = {
    p1_t1: { seen: { p: tsOf(d1, "16:00"), t: tsOf(d1, "15:45") }, msgs: [
      { from: "p", at: tsOf(d1, "15:20"), text: "Selamat sore, Bu Ratna. Kain batik Kirana boleh dibawa pulang?" },
      { from: "t", at: tsOf(d1, "15:42"), text: "Sore, Bunda. Boleh, kami bawakan hari Jumat ya." },
      { from: "p", at: tsOf(d1, "15:44"), text: "Baik, terima kasih Bu." }
    ] },
    p2_t2: { seen: { p: tsOf(d2, "12:00"), t: tsOf(d2, "13:10") }, msgs: [
      { from: "t", at: tsOf(d2, "11:40"), text: "Selamat siang, Ayah Reza. Arka hari ini membantu temannya membereskan balok." },
      { from: "p", at: tsOf(d2, "13:05"), text: "Terima kasih kabarnya, Bu Sekar." }
    ] }
  };
  const N2 = (id, to, title, body, at, link, read) => ({ id, uid: to, title, body, at, link, read: !!read });
  const notifs = [
    N2("k1", "p1", "Catatan baru untuk Kirana", "Kreativitas \xB7 dari Ibu Ratna", tsOf(d1, "13:30"), { kind: "obs", id: "o1" }),
    N2("k2", "p1", "Acara: Kunjungan ke kebun sayur", "Mohon bawakan topi, botol minum, dan baju ganti.", tsOf(d1, "13:00"), { kind: "ann", id: "n3" }),
    N2("k3", "p1", "Laporan mingguan Kirana terbit", `Permainan Tradisional \xB7 ${fmtWeek(ws1)}`, tsOf(addDays(ws1, 4), "14:10"), { kind: "report", id: "r1" }, true),
    N2("k4", "p2", "Catatan baru untuk Arka", "Kognitif \xB7 dari Ibu Sekar", tsOf(d1, "13:30"), { kind: "obs", id: "o7" }),
    N2("k5", "p2", "Arka tercatat hadir", fmtDate(d0), tsOf(d0, "07:48"), { kind: "att" }),
    N2("k6", "p2", "Laporan mingguan Arka terbit", `Wayang dan Cerita Rakyat \xB7 ${fmtWeek(ws1)}`, tsOf(addDays(ws1, 4), "15:00"), { kind: "report", id: "r3" }, true),
    N2("k7", "h1", "Laporan Kelas Merak menunggu diperiksa", `Rumah Adat Nusantara \xB7 dari Ibu Sekar`, tsOf(d0, "12:00"), { kind: "review", id: "r4" }),
    N2("k8", "a1", "Pendaftar Open House baru", "Sari Wijayanti \xB7 anak usia 3 tahun", tsOf(d1, "19:20"), { kind: "lead" })
  ];
  const notifPrefs = { p1: defaultNotifPrefs(true, true), p2: defaultNotifPrefs(true, false) };
  const outbox = [
    { id: "w1", to: "p1", channel: "wa", topic: "pengumuman", text: outboundText({ kind: "ann" }, "Acara: Kunjungan ke kebun sayur"), at: tsOf(d1, "13:00"), status: "terkirim" },
    { id: "w2", to: "p1", channel: "email", topic: "kegiatan", text: outboundText({ kind: "activity" }), at: tsOf(d1, "11:10"), status: "terkirim" },
    { id: "w3", to: "p2", channel: "wa", topic: "kegiatan", text: outboundText({ kind: "activity" }), at: tsOf(d1, "10:50"), status: "terkirim" }
  ];
  const contacts = { p1: { phone: ACCOUNTS.p1.phone, email: ACCOUNTS.p1.email }, p2: { phone: ACCOUNTS.p2.phone, email: ACCOUNTS.p2.email } };
  const leads = [
    { id: "l1", name: "Sari Wijayanti", phone: "0812-0000-0101", childAge: "3 tahun", note: "Ingin melihat kelas Kelompok Bermain.", at: tsOf(d1, "19:20") },
    { id: "l2", name: "Dimas Aryaputra", phone: "0813-0000-0202", childAge: "4 tahun", note: "", at: tsOf(d3, "10:05") }
  ];
  const [pm, p0, pn] = periodsFor(today);
  const pay = (p, day) => {
    let d = `${p}-${pad(day)}`;
    if (d > today) d = today;
    return { paidAt: tsOf(d, "10:00"), by: "a1" };
  };
  const bills = { [pm]: {}, [p0]: {}, [pn]: {} };
  STUDENTS.forEach((s, i) => {
    if (s.id !== "s9") bills[pm][s.id] = pay(pm, 3 + i % 6);
  });
  ["s1", "s13", "s2", "s3", "s5", "s8", "s10", "s11", "s12"].forEach((id, i) => {
    bills[p0][id] = pay(p0, 2 + i % 7);
  });
  ["s1", "s8"].forEach((id) => {
    bills[pn][id] = pay(pn, 1);
  });
  // Persetujuan awal. Arka dan Alya belum dijawab: Ayah Reza akan melihat panduan awal saat masuk.
  const CONSENT0 = { s1: [true, true], s2: [true, false], s3: [false, false], s4: [true, true], s5: [true, false], s6: [true, true], s8: [true, false], s9: [true, true], s10: [false, false], s11: [true, false], s12: [true, true], s13: [false, false], s15: [true, false] };
  const consent = {}, consentLog = [];
  const stamp0 = tsOf(addDays(ws0, -60), "09:00");
  STUDENTS.forEach((s) => {
    const v = CONSENT0[s.id];
    if (!v) {
      consent[s.id] = { internal: null, external: null, at: null, by: null, source: null, version: null };
      return;
    }
    const by = s.parentId || "a1";
    const source = s.parentId ? "Kelinciku" : "Formulir kertas, dicatat admin";
    consent[s.id] = { internal: v[0], external: v[1], at: stamp0, by, source, version: "1.0" };
    consentLog.push({ id: "cl-" + s.id, sid: s.id, internal: v[0], external: v[1], at: stamp0, by, source });
  });
  const audit = [
    { id: "au1", at: tsOf(d0, "12:00"), by: "t2", kind: "laporan", text: "Mengajukan laporan Kelas Merak (Rumah Adat Nusantara)" },
    { id: "au2", at: tsOf(addDays(ws1, 4), "15:00"), by: "h1", kind: "laporan", text: "Menyetujui dan menerbitkan laporan Kelas Merak (Wayang dan Cerita Rakyat)" },
    { id: "au3", at: tsOf(addDays(ws1, 4), "14:10"), by: "h1", kind: "laporan", text: "Menyetujui dan menerbitkan laporan Kelas Kancil (Permainan Tradisional)" },
    { id: "au4", at: stamp0, by: "a1", kind: "izin", text: "Mencatat persetujuan dokumentasi dari formulir kertas untuk siswa tanpa akun" }
  ];
  return {
    v: 3, seedDay: today, dirty: false, attendance, attSaved, activities, observations, reports, announcements,
    annRead: { p1: ["n4", "n2"], p2: ["n4"] }, threads, notifs, outbox, notifPrefs, contacts, leads, consent, consentLog, bills, billReminders: {},
    onboarded: { p1: stamp0 }, roster: {}, audit, downloads: {}, myTemplates: {}, workload: {}, policy: { ...POLICY0 }
  };
}

export {
  ACCOUNTS,
  ACT_TEMPLATES,
  AREAS,
  ATT,
  CATS,
  CLASSES,
  CONSENT_KINDS,
  DEMO_PASSWORD,
  DUE_DAY,
  FEES,
  NOTIF_TOPICS,
  NO_PHOTO_TEXT,
  OBS_TEMPLATES,
  POLICY0,
  PRINCIPAL,
  ROLE_LABEL,
  SKILLS,
  STUDENTS,
  addDays,
  areaOf,
  billStatus,
  catOf,
  childrenOf,
  classOf,
  consentAnswered,
  consentOf,
  defaultNotifPrefs,
  dueDate,
  fmtDate,
  fmtDay,
  fmtRel,
  fmtRp,
  fmtShort,
  fmtStamp,
  fmtTime,
  fmtWeek,
  fromIso,
  isApproved,
  isWeekend,
  iso,
  localDay,
  monthName,
  outboundText,
  parentsIn,
  periodName,
  periodsFor,
  photoOk,
  publicOk,
  reportStatus,
  schoolDayBack,
  seed,
  studentOf,
  studentsIn,
  syncRoster,
  teachersOfParent,
  threadKey,
  todayIso,
  topicOf,
  uid,
  weekStart
};
