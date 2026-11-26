/* global React */
import {
  ACCOUNTS,
  POLICY0,
  ROLE_LABEL,
  fmtDate,
  fmtTime,
  localDay
} from "./data.js";
import {
  ApprovalChain,
  Chips,
  Icon,
  Logo,
  Pill,
  useApp
} from "./ui.js";
import {
  PrivacyCommitment
} from "./parent.js";

var ROLES = ["Orang tua", "Guru", "Kepala Sekolah", "Admin", "Manajemen"];
var MATRIX = [
  ["Data anak (nama, kelas, usia)", ["Anak sendiri", "Kelas sendiri", "Semua siswa", "Semua, mengelola", "Jumlah saja"]],
  ["Hubungan akun orang tua–anak", ["Milik sendiri", "", "Melihat", "Mengoreksi, wajib alasan", ""]],
  ["Kehadiran", ["Anak sendiri", "Kelas sendiri, mengisi", "Semua siswa", "Semua siswa", "Ringkasan"]],
  ["Kegiatan dan foto kelas", ["Kelas anak", "Kelas sendiri, mengunggah", "Semua kelas", "", ""]],
  ["Catatan perkembangan", ["Anak sendiri", "Kelas sendiri, menulis", "Semua, membaca", "", ""]],
  ["Laporan mingguan", ["Anak sendiri, setelah terbit", "Menyusun dan mengajukan", "Menyetujui, minta revisi, menerbitkan", "Memantau status", "Jumlah terbit"]],
  ["Persetujuan dokumentasi", ["Mengatur anak sendiri", "Melihat kelas sendiri", "Melihat", "Melihat, mencatat formulir kertas", "Jumlah saja"]],
  ["Kontak dan akun orang tua", ["Milik sendiri", "", "", "Mengelola", ""]],
  ["Tagihan SPP", ["Anak sendiri", "", "", "Mengelola", "Ringkasan"]],
  ["Pengumuman", ["Membaca", "Membaca", "Membaca", "Menulis dan menarik", ""]],
  ["Kebijakan data dan retensi", ["Membaca", "Membaca", "Menyetujui", "Menyusun", "Membaca"]],
  ["Riwayat aktivitas", ["", "", "Melihat", "Melihat", "Melihat"]]
];
function AccessMatrix() {
  return /* @__PURE__ */ React.createElement("section", { className: "card flush" }, /* @__PURE__ */ React.createElement("div", { className: "table-wrap" }, /* @__PURE__ */ React.createElement("table", { className: "table access" }, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", null, "Data"), ROLES.map((r) => /* @__PURE__ */ React.createElement("th", { key: r }, r)))), /* @__PURE__ */ React.createElement("tbody", null, MATRIX.map(([what, cells]) => /* @__PURE__ */ React.createElement("tr", { key: what }, /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement("strong", null, what)), cells.map((c, i) => /* @__PURE__ */ React.createElement("td", { key: i, className: c ? "" : "no" }, c ? /* @__PURE__ */ React.createElement("span", { className: "acc-yes" }, /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 14 }), c) : /* @__PURE__ */ React.createElement("span", { className: "acc-no" }, /* @__PURE__ */ React.createElement(Icon, { name: "lock", size: 13 }), "Tidak")))))))), /* @__PURE__ */ React.createElement("p", { className: "pad hint" }, "Pembatasan di prototipe ini hanya contoh tampilan di browser. Versi nyata harus memeriksa hak akses di server untuk setiap permintaan data."));
}
// Siapa memegang data induk. Pemiliknya dipilih SNIK (lihat kebijakan data).
function Governance() {
  const { db } = useApp();
  const h = React.createElement;
  const policy = db.policy || POLICY0;
  const owner = ACCOUNTS[policy.owner] || ACCOUNTS.a1;
  const rows = [
    ["Membuat data siswa baru", `${owner.call} (pemilik data induk)`, "Dari sistem pendaftaran sekolah. Kepala Sekolah diberi tahu."],
    ["Mengubah data siswa", `${owner.call}`, "Guru dan orang tua melapor lewat pesan; tidak bisa mengubah sendiri."],
    ["Mengubah hubungan akun orang tua–anak", `${owner.call}`, "Wajib menulis alasan. Tercatat di riwayat aktivitas, Kepala Sekolah dan guru diberi tahu."],
    ["Memindahkan siswa ke kelas lain", `${owner.call}`, "Tercatat di riwayat aktivitas."],
    ["Menugaskan guru ke kelas", `${owner.call}, atas keputusan Kepala Sekolah`, "Belum bisa diubah di prototipe."],
    ["Mengoreksi data yang salah", `${owner.call}`, "Setiap koreksi tercatat: siapa, kapan, apa yang berubah, dan alasannya."],
    ["Mengubah persetujuan dokumentasi", "Orang tua", "Admin hanya mencatat dari formulir kertas untuk keluarga tanpa akun."],
    ["Persetujuan akhir laporan dan penerbitan", "Kepala Sekolah", "Guru tidak bisa menyetujui laporannya sendiri."],
    ["Kebijakan data dan lama penyimpanan", "Disusun admin, disetujui Kepala Sekolah", "Status sekarang: " + (policy.status === "disetujui" ? "disetujui" : policy.status === "menunggu" ? "menunggu persetujuan" : "draf")]
  ];
  return h("section", { className: "card flush" }, h("div", { className: "table-wrap" }, h("table", { className: "table" },
    h("thead", null, h("tr", null, h("th", null, "Tindakan"), h("th", null, "Siapa yang berwenang"), h("th", null, "Catatan"))),
    h("tbody", null, rows.map(([a, w, n]) => h("tr", { key: a }, h("td", null, h("strong", null, a)), h("td", null, w), h("td", { className: "muted" }, n)))))),
    h("p", { className: "pad hint" }, "Pemilik data induk bisa diganti SNIK di pengaturan kebijakan. Tidak ada peran yang bisa mengubah semua data sekaligus."));
}
var AUDIT_KINDS = { laporan: "Laporan", izin: "Persetujuan", "data induk": "Data induk", kebijakan: "Kebijakan", kegiatan: "Kegiatan", kehadiran: "Kehadiran", pengumuman: "Pengumuman" };
function AuditList({ limit = 40 }) {
  const { db } = useApp();
  const h = React.createElement;
  const [k, setK] = React.useState("all");
  const all = (db.audit || []).slice().sort((a, b) => b.at - a.at);
  const list = all.filter((x) => k === "all" || x.kind === k).slice(0, limit);
  const kinds = Object.keys(AUDIT_KINDS).filter((x) => all.some((y) => y.kind === x));
  return h("div", { className: "stack-s" },
    h(Chips, { label: "Saring riwayat", value: k, onChange: setK, options: [{ id: "all", name: "Semua", count: all.length }, ...kinds.map((x) => ({ id: x, name: AUDIT_KINDS[x], count: all.filter((y) => y.kind === x).length }))] }),
    h("section", { className: "card flush" }, h("ul", { className: "list" }, list.map((x) => h("li", { className: "row", key: x.id }, h("span", { className: "row-main" }, h("strong", null, x.text), h("span", { className: "muted small" }, ACCOUNTS[x.by] ? `${ACCOUNTS[x.by].call} (${ROLE_LABEL[ACCOUNTS[x.by].role]})` : x.by, " \xB7 ", fmtDate(localDay(x.at)), ", ", fmtTime(x.at))), h(Pill, null, AUDIT_KINDS[x.kind] || x.kind))), !list.length && h("li", { className: "row" }, h("span", { className: "muted" }, "Belum ada aktivitas.")))),
    h("p", { className: "hint" }, "Riwayat ini tersimpan di perangkat ini saja (prototipe). Versi nyata perlu menyimpan catatan akses di server agar tidak bisa diubah."));
}
function PrivacyPage() {
  const { go } = useApp();
  const h = React.createElement;
  return h("div", { className: "pv" },
    h("header", { className: "oh-nav" }, h("div", { className: "oh-in" }, h("span", { className: "oh-brand" }, h(Logo, { size: 30 }), h("span", null, h("strong", null, "Kelinciku"), h("i", null, "Sekolah Nusantara Ibu Kelinci"))), h("button", { className: "btn btn-ghost btn-sm", onClick: () => go("login") }, "Masuk"))),
    h("div", { className: "oh-in pv-body" },
      h(PrivacyCommitment, null),
      h("section", { className: "stack-s" }, h("h2", { className: "h2" }, "Siapa bisa melihat apa"), h(AccessMatrix, null)),
      h("section", { className: "stack-s" }, h("h2", { className: "h2" }, "Siapa memegang data induk"), h(Governance, null)),
      h("section", { className: "stack-s" }, h("h2", { className: "h2" }, "Alur persetujuan laporan"), h(ApprovalChain, { status: "submitted" }),
        h("ol", { className: "steps card" }, h("li", null, "Guru mencatat kehadiran, kegiatan, dan observasi setiap hari."), h("li", null, "Di akhir minggu, guru menyusun laporan (sebagian besar terisi otomatis) dan mengajukannya."), h("li", null, "Kepala Sekolah membaca laporan, termasuk versi yang akan dilihat tiap orang tua."), h("li", null, "Kepala Sekolah menyetujui, atau mengembalikan dengan catatan revisi."), h("li", null, "Guru memperbaiki dan mengajukan ulang."), h("li", null, "Kepala Sekolah menerbitkan laporan yang sudah disetujui. Baru saat itu orang tua bisa membaca dan mengunduh PDF."))),
      h("section", { className: "stack-s" }, h("h2", { className: "h2" }, "Prototipe dan versi nyata"), h("div", { className: "cols" },
        h("article", { className: "card stack-s" }, h("h3", { className: "h3" }, "Yang ditunjukkan prototipe"), h("ul", { className: "ticks" },
          h("li", null, h(Icon, { name: "check", size: 16 }), "Layar berbeda untuk orang tua, guru, Kepala Sekolah, admin, dan manajemen."),
          h("li", null, h(Icon, { name: "check", size: 16 }), "Dua izin dokumentasi terpisah per anak, lengkap dengan riwayat."),
          h("li", null, h(Icon, { name: "check", size: 16 }), "Foto ditahan bila ada anak di foto yang belum diizinkan."),
          h("li", null, h(Icon, { name: "check", size: 16 }), "Alur ajukan, revisi, setujui, lalu terbitkan laporan."),
          h("li", null, h(Icon, { name: "check", size: 16 }), "Contoh notifikasi WhatsApp dan email (disimulasikan).")), h("p", { className: "hint" }, "Data contoh tersimpan di browser perangkat ini saja. Login di prototipe hanya contoh.")),
        h("article", { className: "card stack-s" }, h("h3", { className: "h3" }, "Yang dibutuhkan versi nyata"), h("ul", { className: "ticks todo" },
          h("li", null, h(Icon, { name: "lock", size: 16 }), "Login aman untuk setiap pengguna, misalnya kata sandi dan kode OTP."),
          h("li", null, h(Icon, { name: "lock", size: 16 }), "Server yang memeriksa hak akses setiap permintaan data."),
          h("li", null, h(Icon, { name: "lock", size: 16 }), "Penyimpanan foto dan laporan yang aman, dengan cadangan rutin."),
          h("li", null, h(Icon, { name: "lock", size: 16 }), "Catatan akses yang tidak bisa diubah."),
          h("li", null, h(Icon, { name: "lock", size: 16 }), "Tinjauan hukum terhadap UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi."),
          h("li", null, h(Icon, { name: "lock", size: 16 }), "WhatsApp Business API dan layanan pengirim email untuk notifikasi."))))),
      h("div", { className: "quick" }, h("button", { className: "btn btn-primary", onClick: () => go("login") }, "Kembali ke halaman masuk"), h("button", { className: "btn btn-ghost", onClick: () => go("open-house") }, "Halaman Open House"))));
}

export {
  AccessMatrix,
  AuditList,
  Governance,
  PrivacyPage
};
