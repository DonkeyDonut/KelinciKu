/* global React */
import {
  ACCOUNTS,
  CLASSES,
  POLICY0,
  STUDENTS,
  areaOf,
  classOf,
  consentOf,
  fmtDate,
  fmtRel,
  fmtStamp,
  fmtWeek,
  localDay,
  schoolDayBack,
  studentOf,
  studentsIn,
  weekStart
} from "./data.js";
import {
  ApprovalChain,
  AttDots,
  Avatar,
  Chips,
  ConsentPill,
  Empty,
  Icon,
  Modal,
  NotifList,
  Pill,
  ReportPill,
  ReportView,
  useApp
} from "./ui.js";
import {
  AuditList,
  Governance
} from "./privacy.js";
import {
  PageHead,
  Shell,
  Stat
} from "./teacher.js";
import {
  greeting
} from "./parent.js";
import {
  sel
} from "./store.js";

var { useState: useState6, useEffect: useEffect6 } = React;
function PrincipalApp({ me }) {
  const { db } = useApp();
  const [tab, setTab] = useState6("overview");
  const [openId, setOpenId] = useState6(null);
  const [panel, setPanel] = useState6(null);
  useEffect6(() => {
    try {
      window.scrollTo(0, 0);
    } catch (e) {
    }
  }, [tab, openId]);
  const queue = sel.reviewQueue(db);
  const ready = sel.publishQueue(db);
  const items = [
    { id: "overview", name: "Ringkasan", icon: "grid" },
    { id: "review", name: "Periksa laporan", short: "Periksa", icon: "file", badge: queue.length + ready.length },
    { id: "students", name: "Perkembangan siswa", short: "Siswa", icon: "sprout" },
    { id: "policy", name: "Kebijakan data", short: "Kebijakan", icon: "shield", badge: db.policy && db.policy.status === "menunggu" ? 1 : 0 }
  ];
  const go = (t) => {
    setTab(t);
    setOpenId(null);
  };
  const openReport = (id) => {
    setTab("review");
    setOpenId(id);
  };
  const openLink = (l) => {
    setPanel(null);
    if ((l.kind === "review" || l.kind === "report") && l.id) openReport(l.id);
    else if (l.kind === "policy") go("policy");
    else if (l.kind === "student") {
      setTab("students");
    }
  };
  const p = { me, go, openReport, onBell: () => setPanel({ notifs: true }) };
  return /* @__PURE__ */ React.createElement(Shell, { me, items, tab, onTab: go }, tab === "overview" && /* @__PURE__ */ React.createElement(Overview2, { ...p }), tab === "review" && (openId ? /* @__PURE__ */ React.createElement(ReviewReport, { ...p, id: openId, back: () => setOpenId(null) }) : /* @__PURE__ */ React.createElement(ReviewList, { ...p })), tab === "students" && /* @__PURE__ */ React.createElement(StudentsDev, { ...p }), tab === "policy" && React.createElement(PolicyReview, { ...p }), panel && panel.notifs && /* @__PURE__ */ React.createElement(Modal, { title: "Notifikasi", onClose: () => setPanel(null) }, /* @__PURE__ */ React.createElement(NotifList, { who: me.id, onOpen: openLink })));
}
function Overview2({ me, go, openReport, onBell }) {
  const { db, today } = useApp();
  const ws0 = weekStart(today);
  const day = schoolDayBack(today, 0);
  const queue = [...sel.reviewQueue(db), ...sel.publishQueue(db)];
  const published = CLASSES.filter((c) => db.reports.some((r) => r.classId === c.id && r.weekStart === ws0 && r.status === "published")).length;
  const sums = CLASSES.map((c) => sel.attSummary(db, c.id, day));
  const present = sums.reduce((n, s) => n + (s.saved ? s.hadir + s.terlambat : 0), 0);
  const obsWeek = db.observations.filter((o) => o.date >= ws0).length;
  return /* @__PURE__ */ React.createElement("div", { className: "page" }, /* @__PURE__ */ React.createElement(PageHead, { title: `${greeting()}, ${me.call}`, sub: `Kepala Sekolah \xB7 ${fmtDate(today)}`, who: me.id, onBell }), /* @__PURE__ */ React.createElement("section", { className: "card flush" }, /* @__PURE__ */ React.createElement("div", { className: "card-head" }, /* @__PURE__ */ React.createElement("h2", { className: "card-title plain" }, "Perlu diperiksa"), /* @__PURE__ */ React.createElement("button", { className: "link", onClick: () => go("review") }, "Semua laporan")), /* @__PURE__ */ React.createElement("ul", { className: "list" }, queue.map((r) => /* @__PURE__ */ React.createElement("li", { key: r.id }, /* @__PURE__ */ React.createElement("button", { className: "row row-btn", onClick: () => openReport(r.id) }, /* @__PURE__ */ React.createElement("span", { className: "row-ico warn" }, /* @__PURE__ */ React.createElement(Icon, { name: "file", size: 18 })), /* @__PURE__ */ React.createElement("span", { className: "row-main" }, /* @__PURE__ */ React.createElement("strong", null, classOf(r.classId).name, ": ", r.theme), /* @__PURE__ */ React.createElement("span", { className: "muted" }, fmtWeek(r.weekStart), " \xB7 diajukan ", ACCOUNTS[r.teacherId].call, " ", fmtStamp(r.savedAt))), /* @__PURE__ */ React.createElement("span", { className: "btn btn-primary btn-sm" }, r.status === "approved" ? "Terbitkan" : "Periksa")))), !queue.length && /* @__PURE__ */ React.createElement("li", { className: "row" }, /* @__PURE__ */ React.createElement("span", { className: "muted" }, /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 16 }), " Tidak ada laporan yang menunggu.")))), /* @__PURE__ */ React.createElement("div", { className: "stats" }, /* @__PURE__ */ React.createElement(Stat, { label: "Perlu tindakan", value: queue.length, tone: queue.length ? "warn" : "ok", note: "diperiksa atau diterbitkan" }), /* @__PURE__ */ React.createElement(Stat, { label: "Laporan terbit minggu ini", value: `${published}/${CLASSES.length}`, note: fmtWeek(ws0) }), /* @__PURE__ */ React.createElement(Stat, { label: "Hadir hari ini", value: `${present}/${STUDENTS.length}`, note: sums.every((s) => s.saved) ? "Semua kelas sudah mengisi" : "Ada kelas belum mengisi" }), /* @__PURE__ */ React.createElement(Stat, { label: "Observasi minggu ini", value: obsWeek, note: "dari semua guru" })), /* @__PURE__ */ React.createElement("section", { className: "stack-s" }, /* @__PURE__ */ React.createElement("h2", { className: "h3" }, "Kemajuan guru minggu ini"), /* @__PURE__ */ React.createElement("div", { className: "cols" }, CLASSES.map((c, i) => {
    const r = db.reports.find((x) => x.classId === c.id && x.weekStart === ws0);
    const kids = studentsIn(c.id);
    const withObs = kids.filter((s) => db.observations.some((o) => o.studentId === s.id && o.date >= ws0)).length;
    const acts = db.activities.filter((a) => a.classId === c.id && a.date >= ws0).length;
    return /* @__PURE__ */ React.createElement("article", { className: "card stack-s", key: c.id }, /* @__PURE__ */ React.createElement("div", { className: "row-between" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", { className: "h3" }, c.name), /* @__PURE__ */ React.createElement("span", { className: "muted small" }, c.teacherIds.map((t) => ACCOUNTS[t].call).join(", "))), /* @__PURE__ */ React.createElement(ReportPill, { r })), /* @__PURE__ */ React.createElement(ApprovalChain, { status: r ? r.status : "none" }), /* @__PURE__ */ React.createElement("ul", { className: "mini-stats" }, /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("strong", null, sums[i].saved ? "Sudah" : "Belum"), /* @__PURE__ */ React.createElement("span", null, "Kehadiran hari ini")), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("strong", null, acts), /* @__PURE__ */ React.createElement("span", null, "Kegiatan terbit")), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("strong", null, withObs, "/", kids.length), /* @__PURE__ */ React.createElement("span", null, "Anak ada catatan"))));
  }))));
}
function ReviewList({ me, openReport, onBell }) {
  const { db } = useApp();
  const [f, setF] = useState6("submitted");
  const all = [...db.reports].sort((a, b) => a.weekStart < b.weekStart ? 1 : -1);
  const groups = { submitted: all.filter((r) => r.status === "submitted"), approved: all.filter((r) => r.status === "approved"), revision: all.filter((r) => r.status === "revision"), published: all.filter((r) => r.status === "published") };
  const list = groups[f];
  return /* @__PURE__ */ React.createElement("div", { className: "page" }, /* @__PURE__ */ React.createElement(PageHead, { title: "Periksa laporan", sub: "Guru mengajukan, Kepala Sekolah menyetujui atau meminta revisi, lalu laporan terbit ke orang tua.", who: me.id, onBell }), /* @__PURE__ */ React.createElement(Chips, { label: "Saring status", value: f, onChange: setF, options: [{ id: "submitted", name: "Menunggu diperiksa", count: groups.submitted.length }, { id: "approved", name: "Siap diterbitkan", count: groups.approved.length }, { id: "revision", name: "Perlu revisi", count: groups.revision.length }, { id: "published", name: "Sudah terbit", count: groups.published.length }] }), /* @__PURE__ */ React.createElement("section", { className: "card flush" }, /* @__PURE__ */ React.createElement("ul", { className: "list" }, list.map((r) => /* @__PURE__ */ React.createElement("li", { key: r.id }, /* @__PURE__ */ React.createElement("button", { className: "row row-btn", onClick: () => openReport(r.id) }, /* @__PURE__ */ React.createElement("span", { className: "row-ico" }, /* @__PURE__ */ React.createElement(Icon, { name: "file", size: 18 })), /* @__PURE__ */ React.createElement("span", { className: "row-main" }, /* @__PURE__ */ React.createElement("strong", null, classOf(r.classId).name, ": ", r.theme), /* @__PURE__ */ React.createElement("span", { className: "muted" }, fmtWeek(r.weekStart), " \xB7 ", ACCOUNTS[r.teacherId].call)), /* @__PURE__ */ React.createElement(ReportPill, { r }), /* @__PURE__ */ React.createElement(Icon, { name: "chevR", size: 18 })))), !list.length && /* @__PURE__ */ React.createElement("li", { className: "row" }, /* @__PURE__ */ React.createElement("span", { className: "muted" }, "Tidak ada laporan dengan status ini.")))), /* @__PURE__ */ React.createElement("p", { className: "hint" }, "Draf yang belum diajukan guru tidak terlihat di sini."));
}
function ReviewReport({ me, id, back }) {
  const { db, act, toast } = useApp();
  const r = db.reports.find((x) => x.id === id);
  const [mode, setMode] = useState6(null);
  const [note, setNote] = useState6("");
  const [err, setErr] = useState6("");
  const [view, setView] = useState6("staff");
  if (!r || r.status === "draft") return /* @__PURE__ */ React.createElement("div", { className: "page" }, /* @__PURE__ */ React.createElement("button", { className: "btn btn-quiet btn-sm", onClick: back }, /* @__PURE__ */ React.createElement(Icon, { name: "chevL", size: 16 }), " Semua laporan"), /* @__PURE__ */ React.createElement(Empty, { title: "Laporan tidak tersedia" }));
  const kids = studentsIn(r.classId).filter((s) => s.parentId);
  const child = view === "staff" ? null : studentOf(view);
  const approve = (now) => {
    act.approveReport(r.id, me.id, now);
    toast(now ? `Disetujui dan diterbitkan. Laporan ${classOf(r.classId).name} kini terlihat oleh orang tua.` : "Disetujui. Orang tua belum melihatnya sampai Anda menerbitkan.");
  };
  const publish = () => {
    act.publishReport(r.id, me.id);
    toast(`Diterbitkan. Orang tua ${classOf(r.classId).name} sudah bisa membaca dan mengunduh laporan.`);
  };
  const sendBack = () => {
    if (note.trim().length < 5) {
      setErr("Tulis apa yang perlu diperbaiki.");
      return;
    }
    act.returnReport(r.id, note.trim(), me.id);
    setMode(null);
    setNote("");
    toast("Dikembalikan ke guru untuk revisi.");
  };
  const actions = r.status === "submitted" ? /* @__PURE__ */ React.createElement("div", { className: "review-bar" }, mode === "return" ? /* @__PURE__ */ React.createElement("div", { className: "stack-s" }, /* @__PURE__ */ React.createElement("label", { className: "label", htmlFor: "rv-note" }, "Apa yang perlu diperbaiki?"), /* @__PURE__ */ React.createElement("textarea", { id: "rv-note", className: "input", rows: "3", value: note, onChange: (e) => {
    setNote(e.target.value);
    setErr("");
  }, placeholder: "mis. Tambahkan catatan untuk Danish dan Tiara." }), err && /* @__PURE__ */ React.createElement("p", { className: "callout bad", role: "alert" }, /* @__PURE__ */ React.createElement(Icon, { name: "info", size: 16 }), /* @__PURE__ */ React.createElement("span", null, err)), /* @__PURE__ */ React.createElement("div", { className: "form-actions" }, /* @__PURE__ */ React.createElement("button", { className: "btn btn-quiet", onClick: () => setMode(null) }, "Batal"), /* @__PURE__ */ React.createElement("button", { className: "btn btn-danger", onClick: sendBack }, /* @__PURE__ */ React.createElement(Icon, { name: "undo", size: 18 }), " Kembalikan ke guru"))) : /* @__PURE__ */ React.createElement("div", { className: "form-actions" }, /* @__PURE__ */ React.createElement("button", { className: "btn btn-ghost", onClick: () => setMode("return") }, /* @__PURE__ */ React.createElement(Icon, { name: "undo", size: 18 }), " Minta revisi"), React.createElement("button", { className: "btn btn-ghost", onClick: () => approve(false) }, React.createElement(Icon, { name: "check", size: 18 }), " Setujui, terbitkan nanti"), /* @__PURE__ */ React.createElement("button", { className: "btn btn-primary", onClick: () => approve(true) }, /* @__PURE__ */ React.createElement(Icon, { name: "send", size: 18 }), " Setujui dan terbitkan"))) : r.status === "approved" ? React.createElement("div", { className: "review-bar" }, React.createElement("div", { className: "row-between" }, React.createElement("span", null, React.createElement("strong", null, "Sudah disetujui."), " Orang tua belum bisa melihat laporan ini."), React.createElement("button", { className: "btn btn-primary", onClick: publish }, React.createElement(Icon, { name: "send", size: 18 }), " Terbitkan ke orang tua"))) : null;
  return /* @__PURE__ */ React.createElement("div", { className: "page" }, /* @__PURE__ */ React.createElement("div", { className: "back-line" }, /* @__PURE__ */ React.createElement("button", { className: "btn btn-quiet btn-sm", onClick: back }, /* @__PURE__ */ React.createElement(Icon, { name: "chevL", size: 16 }), " Semua laporan")), /* @__PURE__ */ React.createElement("div", { className: "row-between" }, /* @__PURE__ */ React.createElement("h1", { className: "h1" }, "Periksa laporan"), /* @__PURE__ */ React.createElement(ReportPill, { r })), /* @__PURE__ */ React.createElement(ApprovalChain, { status: r.status }), actions, /* @__PURE__ */ React.createElement("section", { className: "card stack" }, /* @__PURE__ */ React.createElement("div", { className: "field" }, /* @__PURE__ */ React.createElement("span", { className: "label" }, "Lihat sebagai"), /* @__PURE__ */ React.createElement(Chips, { label: "Lihat sebagai", value: view, onChange: setView, options: [{ id: "staff", name: "Staf (semua catatan)" }, ...kids.map((k) => ({ id: k.id, name: `Orang tua ${k.nick}` }))] }), /* @__PURE__ */ React.createElement("p", { className: "hint" }, "Periksa versi orang tua: anak tanpa izin foto (atau yang izinnya belum dijawab) menerima laporan tanpa foto.")), /* @__PURE__ */ React.createElement(ReportView, { r, child, allNotes: !child })));
}
function StudentsDev({ me, onBell }) {
  const { db, today } = useApp();
  const [q, setQ] = useState6("");
  const [cls, setCls] = useState6("all");
  const [open, setOpen] = useState6(null);
  const ws0 = weekStart(today);
  const list = STUDENTS.filter((s2) => (cls === "all" || s2.classId === cls) && s2.name.toLowerCase().includes(q.trim().toLowerCase()));
  const s = open ? studentOf(open) : null;
  const days = [4, 3, 2, 1, 0].map((n) => schoolDayBack(today, n));
  return /* @__PURE__ */ React.createElement("div", { className: "page" }, /* @__PURE__ */ React.createElement(PageHead, { title: "Perkembangan siswa", sub: "Hanya baca. Catatan ditulis dan diubah oleh guru kelas.", who: me.id, onBell }), /* @__PURE__ */ React.createElement("div", { className: "toolbar" }, /* @__PURE__ */ React.createElement("div", { className: "search" }, /* @__PURE__ */ React.createElement(Icon, { name: "search", size: 18 }), /* @__PURE__ */ React.createElement("label", { className: "sr", htmlFor: "pd-q" }, "Cari siswa"), /* @__PURE__ */ React.createElement("input", { id: "pd-q", className: "input", value: q, onChange: (e) => setQ(e.target.value), placeholder: "Cari nama anak" })), /* @__PURE__ */ React.createElement(Chips, { label: "Saring kelas", value: cls, onChange: setCls, options: [{ id: "all", name: "Semua kelas" }, ...CLASSES.map((c) => ({ id: c.id, name: c.name }))] })), /* @__PURE__ */ React.createElement("section", { className: "card flush" }, /* @__PURE__ */ React.createElement("ul", { className: "list" }, list.map((k) => {
    const obs = sel.childObservations(db, k.id);
    const wk = obs.filter((o) => o.date >= ws0).length;
    return /* @__PURE__ */ React.createElement("li", { key: k.id }, /* @__PURE__ */ React.createElement("button", { className: "row row-btn", onClick: () => setOpen(k.id) }, /* @__PURE__ */ React.createElement(Avatar, { name: k.name }), /* @__PURE__ */ React.createElement("span", { className: "row-main" }, /* @__PURE__ */ React.createElement("strong", null, k.name), /* @__PURE__ */ React.createElement("span", { className: "muted" }, classOf(k.classId).name, " \xB7 ", obs.length, " catatan, ", wk, " minggu ini")), /* @__PURE__ */ React.createElement("span", { className: "row-tags" }, /* @__PURE__ */ React.createElement(ConsentPill, { c: consentOf(db, k.id) })), /* @__PURE__ */ React.createElement(Icon, { name: "chevR", size: 18 })));
  }))), s && /* @__PURE__ */ React.createElement(Modal, { wide: true, title: s.name, onClose: () => setOpen(null) }, /* @__PURE__ */ React.createElement("div", { className: "stack" }, /* @__PURE__ */ React.createElement("div", { className: "row-between" }, /* @__PURE__ */ React.createElement("span", { className: "muted" }, classOf(s.classId).name, " \xB7 ", s.age), /* @__PURE__ */ React.createElement(ConsentPill, { c: consentOf(db, s.id) })), /* @__PURE__ */ React.createElement("div", { className: "att-5" }, /* @__PURE__ */ React.createElement("span", { className: "muted small" }, "Kehadiran 5 hari sekolah terakhir"), /* @__PURE__ */ React.createElement(AttDots, { db, sid: s.id, days })), /* @__PURE__ */ React.createElement("ul", { className: "list" }, sel.childObservations(db, s.id).map((o) => /* @__PURE__ */ React.createElement("li", { className: "row", key: o.id }, /* @__PURE__ */ React.createElement("span", { className: "row-main" }, /* @__PURE__ */ React.createElement("span", { className: "tags" }, /* @__PURE__ */ React.createElement(Pill, { tone: "info" }, areaOf(o.area).short), o.milestone && /* @__PURE__ */ React.createElement(Pill, { tone: "sun", icon: "star" }, o.milestone)), /* @__PURE__ */ React.createElement("span", null, o.text), /* @__PURE__ */ React.createElement("span", { className: "muted small" }, fmtRel(o.date), " \xB7 ", ACCOUNTS[o.teacherId].call)))), !sel.childObservations(db, s.id).length && /* @__PURE__ */ React.createElement("li", { className: "row" }, /* @__PURE__ */ React.createElement("span", { className: "muted" }, "Belum ada catatan."))))));
}

function PolicyReview({ me, onBell }) {
  const { db, act, toast } = useApp();
  const h = React.createElement;
  const policy = db.policy || POLICY0;
  const rows = [["Pemilik data induk", ACCOUNTS[policy.owner] ? ACCOUNTS[policy.owner].name : policy.owner], ["Kontak privasi", policy.contact], ["Lama penyimpanan foto", policy.retentionPhoto], ["Lama penyimpanan laporan", policy.retentionReport], ["Akun setelah lulus", policy.retentionAccount], ["Foto untuk publikasi", policy.externalReview]];
  return h("div", { className: "page" },
    h(PageHead, { title: "Kebijakan data", sub: "Disusun admin, disetujui Kepala Sekolah. Teksnya tampil di halaman persetujuan orang tua.", who: me.id, onBell }),
    h("section", { className: "card stack-s" },
      h("div", { className: "row-between" }, h("h2", { className: "card-title plain" }, "Versi ", policy.version), h(Pill, { tone: policy.status === "disetujui" ? "ok" : policy.status === "menunggu" ? "info" : "warn" }, policy.status === "disetujui" ? "Disetujui" : policy.status === "menunggu" ? "Menunggu persetujuan Anda" : "Draf, belum diajukan admin")),
      h("dl", { className: "deflist" }, rows.map(([k, v]) => h("div", { key: k }, h("dt", null, k), h("dd", null, v)))),
      policy.status === "menunggu" ? h("div", { className: "form-actions" }, h("button", { className: "btn btn-primary", onClick: () => {
        act.approvePolicy(me.id);
        toast("Kebijakan data disetujui. Admin sudah diberi tahu.");
      } }, h(Icon, { name: "check", size: 18 }), " Setujui kebijakan ini")) : h("p", { className: "hint" }, policy.status === "disetujui" ? `Disetujui ${fmtDate(localDay(policy.reviewedAt))}. Perubahan oleh admin akan mengembalikannya ke draf.` : "Admin perlu mengajukan draf ini sebelum bisa disetujui."),
      h("p", { className: "hint" }, "Persetujuan di prototipe ini bukan pengesahan hukum. Kebijakan resmi tetap perlu ditinjau sesuai UU No. 27 Tahun 2022.")),
    h("h2", { className: "h3" }, "Siapa memegang data induk"), h(Governance, null),
    h("h2", { className: "h3" }, "Riwayat aktivitas"), h(AuditList, { limit: 25 }));
}

export {
  PrincipalApp
};
