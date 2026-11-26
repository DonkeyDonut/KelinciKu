/* global React */
import {
  ACCOUNTS,
  ATT,
  CLASSES,
  CONSENT_KINDS,
  DUE_DAY,
  FEES,
  POLICY0,
  STUDENTS,
  addDays,
  billStatus,
  childrenOf,
  classOf,
  consentAnswered,
  consentOf,
  fmtDate,
  fmtDay,
  fmtRel,
  fmtRp,
  fmtShort,
  fmtStamp,
  fmtWeek,
  isApproved,
  isWeekend,
  iso,
  localDay,
  periodName,
  periodsFor,
  photoOk,
  publicOk,
  schoolDayBack,
  studentOf,
  studentsIn,
  weekStart
} from "./data.js";
import {
  AccessMatrix,
  AuditList,
  Governance
} from "./privacy.js";
import {
  AnnView,
  AttPill,
  Avatar,
  BillPill,
  Chips,
  ConsentPill,
  EventRow,
  Field,
  Icon,
  Modal,
  NotifList,
  Pill,
  ReportPill,
  ReportView,
  useApp
} from "./ui.js";
import {
  ConsentChoice,
  yesNo
} from "./parent.js";
import {
  PageHead,
  Shell,
  Stat
} from "./teacher.js";
import {
  sel
} from "./store.js";

var { useState: useState5, useEffect: useEffect5 } = React;
var TEACHERS = Object.values(ACCOUNTS).filter((a) => a.role === "teacher");
var PARENTS = Object.values(ACCOUNTS).filter((a) => a.role === "parent");
function AdminApp({ me }) {
  const { db, today } = useApp();
  const [tab, setTab] = useState5("overview");
  const [panel, setPanel] = useState5(null);
  useEffect5(() => {
    try {
      window.scrollTo(0, 0);
    } catch (e) {
    }
  }, [tab]);
  const ws0 = weekStart(today);
  const pending = CLASSES.filter((c) => !db.reports.some((r) => r.classId === c.id && r.weekStart === ws0 && r.status === "published")).length;
  const lateKids = STUDENTS.filter((s) => periodsFor(today).some((p2) => billStatus(db.bills, p2, s.id, today).k === "late")).length;
  const items = [
    { id: "overview", name: "Ringkasan", icon: "grid" },
    { id: "students", name: "Siswa & Kelas", short: "Siswa", icon: "users" },
    { id: "att", name: "Kehadiran", icon: "clipboard" },
    { id: "reports", name: "Laporan", icon: "file", badge: pending },
    { id: "pay", name: "Pembayaran", short: "SPP", icon: "wallet", badge: lateKids },
    { id: "anns", name: "Pengumuman", short: "Info", icon: "megaphone" },
    { id: "privacy", name: "Privasi & data", short: "Privasi", icon: "shield" }
  ];
  const openLink = (l) => {
    setPanel(null);
    if (l.kind === "policy" || l.kind === "student") setTab(l.kind === "policy" ? "privacy" : "students");
    else if (l.kind === "report") {
      setTab("reports");
      const r = db.reports.find((x) => x.id === l.id);
      if (r) setPanel({ report: r });
    } else if (l.kind === "lead") setTab("overview");
    else if (l.kind === "ann") setTab("anns");
  };
  const p = { me, setTab, setPanel, onBell: () => setPanel({ notifs: true }) };
  return /* @__PURE__ */ React.createElement(Shell, { me, items, tab, onTab: setTab }, tab === "overview" && /* @__PURE__ */ React.createElement(Overview, { ...p }), tab === "students" && /* @__PURE__ */ React.createElement(Directory, { ...p }), tab === "att" && /* @__PURE__ */ React.createElement(AttendanceOverview, { ...p }), tab === "reports" && /* @__PURE__ */ React.createElement(ReportStatus, { ...p }), tab === "pay" && /* @__PURE__ */ React.createElement(Payments, { ...p }), tab === "anns" && /* @__PURE__ */ React.createElement(AnnManager, { ...p }), tab === "privacy" && React.createElement(PrivacyAdmin, { ...p }), panel && panel.notifs && /* @__PURE__ */ React.createElement(Modal, { title: "Notifikasi", onClose: () => setPanel(null) }, /* @__PURE__ */ React.createElement(NotifList, { who: me.id, onOpen: openLink })), panel && panel.report && /* @__PURE__ */ React.createElement(Modal, { wide: true, title: "Laporan Mingguan", onClose: () => setPanel(null) }, /* @__PURE__ */ React.createElement(ReportView, { r: panel.report, allNotes: true })), panel && panel.ann && /* @__PURE__ */ React.createElement(Modal, { title: "Pengumuman", onClose: () => setPanel(null) }, /* @__PURE__ */ React.createElement(AnnView, { a: panel.ann })));
}
// Koreksi data induk: kelas dan akun orang tua yang terhubung.
function RosterEdit({ me, sid, onClose }) {
  const { act, toast } = useApp();
  const h = React.createElement;
  const s = studentOf(sid);
  const [f, setF] = useState5({ classId: s.classId, parentId: s.parentId || "" });
  const [reason, setReason] = useState5("");
  const [err, setErr] = useState5("");
  const changed = f.classId !== s.classId || (f.parentId || null) !== s.parentId;
  const save2 = (e) => {
    e.preventDefault();
    if (!changed) return setErr("Belum ada yang diubah.");
    if (reason.trim().length < 8) return setErr("Tulis alasan koreksi, misalnya sumber data yang benar.");
    act.changeRoster(sid, { classId: f.classId, parentId: f.parentId || null }, reason.trim(), me.id);
    toast(`Data ${s.nick} dikoreksi dan tercatat di riwayat. Kepala Sekolah dan guru diberi tahu.`);
    onClose();
  };
  return h(Modal, { title: `Koreksi data ${s.name}`, onClose },
    h("form", { className: "stack", onSubmit: save2, noValidate: true },
      h("p", { className: "muted small" }, "Hanya admin (pemilik data induk) yang bisa mengubah ini. Setiap koreksi dicatat dengan alasan."),
      h(Field, { label: "Kelas", htmlFor: "re-cls" }, h("select", { id: "re-cls", className: "input", value: f.classId, onChange: (e) => setF({ ...f, classId: e.target.value }) }, CLASSES.map((c) => h("option", { key: c.id, value: c.id }, c.name, " · ", c.level)))),
      h(Field, { label: "Akun orang tua yang terhubung", htmlFor: "re-par", hint: "Orang tua hanya bisa melihat anak yang terhubung ke akunnya." }, h("select", { id: "re-par", className: "input", value: f.parentId, onChange: (e) => setF({ ...f, parentId: e.target.value }) }, h("option", { value: "" }, "Belum terhubung ke akun Kelinciku"), PARENTS.map((p2) => h("option", { key: p2.id, value: p2.id }, p2.name, " (", p2.email, ")")))),
      changed && h("p", { className: "callout warn" }, h(Icon, { name: "info", size: 16 }), h("span", null, f.parentId !== (s.parentId || "") ? f.parentId ? `Setelah disimpan, ${ACCOUNTS[f.parentId].call} bisa melihat data ${s.nick}.` : `Setelah disimpan, tidak ada akun orang tua yang bisa melihat data ${s.nick}.` : "", s.parentId && f.parentId !== s.parentId ? ` ${ACCOUNTS[s.parentId].call} tidak lagi bisa melihatnya.` : "", f.classId !== s.classId ? ` ${s.nick} pindah ke ${classOf(f.classId).name}.` : "")),
      h(Field, { label: "Alasan koreksi", htmlFor: "re-why" }, h("textarea", { id: "re-why", className: "input", rows: "2", value: reason, onChange: (e) => setReason(e.target.value), placeholder: "mis. Salah hubung saat pendaftaran, sesuai formulir pendaftaran." })),
      err && h("p", { className: "callout bad", role: "alert" }, h(Icon, { name: "info", size: 16 }), h("span", null, err)),
      h("div", { className: "form-actions" }, h("button", { type: "button", className: "btn btn-quiet", onClick: onClose }, "Batal"), h("button", { type: "submit", className: "btn btn-primary" }, "Simpan koreksi"))));
}
function PaperConsent({ me, sid, onClose }) {
  const { db, act, toast } = useApp();
  const h = React.createElement;
  const s = studentOf(sid);
  const c = consentOf(db, sid);
  const [f, setF] = useState5({ internal: c.internal, external: c.external });
  const ok = f.internal !== null && f.external !== null;
  return h(Modal, { title: `Formulir kertas: ${s.name}`, onClose }, h("div", { className: "stack" },
    h("p", { className: "muted small" }, "Untuk keluarga yang belum memakai Kelinciku. Salin pilihan dari formulir yang sudah ditandatangani orang tua."),
    CONSENT_KINDS.map((k) => h(ConsentChoice, { key: k.id, kind: k, name: s.nick, value: k.id === "external" && f.internal === false ? false : f[k.id], disabled: k.id === "external" && f.internal === false, onChange: (v) => setF({ ...f, [k.id]: v }) })),
    h("div", { className: "form-actions" }, h("button", { className: "btn btn-quiet", onClick: onClose }, "Batal"), h("button", { className: "btn btn-primary", disabled: !ok, onClick: () => {
      act.setConsent(sid, { internal: f.internal, external: f.internal === false ? false : f.external }, me.id, "Formulir kertas, dicatat admin");
      toast(`Persetujuan ${s.nick} dari formulir kertas tercatat.`);
      onClose();
    } }, "Simpan"))));
}
function PrivacyAdmin({ me, onBell }) {
  const { db, act, toast } = useApp();
  const h = React.createElement;
  const [seg, setSeg] = useState5("consent");
  const [paper, setPaper] = useState5(null);
  const [cf, setCf] = useState5("all");
  const policy = db.policy || POLICY0;
  const [f, setF] = useState5(policy);
  useEffect5(() => setF(db.policy || POLICY0), [policy.status, policy.version]);
  const kidsAll = STUDENTS.filter((s2) => cf === "all" || cf === "open" && !consentAnswered(db, s2.id) || cf === "no" && consentOf(db, s2.id).internal === false);
  const cnt = { yes: STUDENTS.filter((s2) => photoOk(db, s2.id)).length, pub: STUDENTS.filter((s2) => publicOk(db, s2.id)).length, open: STUDENTS.filter((s2) => !consentAnswered(db, s2.id)).length };
  const fields = [["version", "Versi kebijakan"], ["contact", "Kontak privasi untuk orang tua"], ["retentionPhoto", "Lama penyimpanan foto"], ["retentionReport", "Lama penyimpanan laporan"], ["retentionAccount", "Akun orang tua setelah lulus"], ["externalReview", "Aturan foto untuk publikasi"]];
  const dirty = fields.some(([k]) => f[k] !== policy[k]) || f.owner !== policy.owner;
  const savePolicy = (e) => {
    e.preventDefault();
    const patch = {};
    [...fields.map((x) => x[0]), "owner"].forEach((k) => {
      if (f[k] !== policy[k]) patch[k] = typeof f[k] === "string" ? f[k].trim() : f[k];
    });
    act.setPolicy(patch, me.id);
    toast("Kebijakan disimpan sebagai draf. Ajukan ke Kepala Sekolah untuk disetujui.");
  };
  const tab = (id, label) => h("button", { role: "tab", "aria-selected": seg === id, className: seg === id ? "on" : "", onClick: () => setSeg(id) }, label);
  return h("div", { className: "page" },
    h(PageHead, { title: "Privasi & data", sub: "Persetujuan dokumentasi, kebijakan data, dan riwayat aktivitas.", who: me.id, onBell }),
    h("div", { className: "seg", role: "tablist" }, tab("consent", "Persetujuan"), tab("policy", "Kebijakan"), tab("gov", "Wewenang"), tab("audit", "Riwayat")),
    seg === "consent" ? h(React.Fragment, null,
      h("div", { className: "stats" }, h(Stat, { label: "Boleh difoto (internal)", value: `${cnt.yes}/${STUDENTS.length}` }), h(Stat, { label: "Boleh dipublikasikan", value: `${cnt.pub}/${STUDENTS.length}` }), h(Stat, { label: "Belum dijawab", value: cnt.open, tone: cnt.open ? "warn" : "ok", note: "diperlakukan sebagai tanpa foto" })),
      h(Chips, { label: "Saring", value: cf, onChange: setCf, options: [{ id: "all", name: "Semua" }, { id: "open", name: "Belum dijawab" }, { id: "no", name: "Tanpa foto" }] }),
      h("section", { className: "card flush" }, h("div", { className: "table-wrap" }, h("table", { className: "table" },
        h("thead", null, h("tr", null, h("th", null, "Siswa"), h("th", null, "Internal"), h("th", null, "Publikasi"), h("th", null, "Terakhir diperbarui"), h("th", null, "Tindakan"))),
        h("tbody", null, kidsAll.map((s2) => {
          const c = consentOf(db, s2.id);
          return h("tr", { key: s2.id }, h("td", null, h("strong", null, s2.name), h("br", null), h("span", { className: "muted small" }, classOf(s2.classId).name)), h("td", null, yesNo(c.internal)), h("td", null, yesNo(c.external)), h("td", { className: "muted small" }, c.at ? `${fmtShort(localDay(c.at))} · ${c.source}` : "–"), h("td", null, s2.parentId ? h("span", { className: "muted small" }, "Diatur orang tua") : h("button", { className: "btn btn-ghost btn-sm", onClick: () => setPaper(s2.id) }, "Catat formulir")));
        })))), h("p", { className: "pad hint" }, "Admin tidak bisa mengubah pilihan orang tua yang memakai Kelinciku. Untuk keluarga tanpa akun, admin mencatat dari formulir kertas."))) : seg === "policy" ? h("form", { className: "card stack", onSubmit: savePolicy, noValidate: true },
      h("div", { className: "row-between" }, h("h2", { className: "card-title plain" }, "Kebijakan data untuk ditinjau SNIK"), h(Pill, { tone: policy.status === "disetujui" ? "ok" : policy.status === "menunggu" ? "info" : "warn" }, policy.status === "disetujui" ? `Disetujui ${ACCOUNTS[policy.reviewedBy].call} · ${fmtShort(localDay(policy.reviewedAt))}` : policy.status === "menunggu" ? "Menunggu Kepala Sekolah" : "Draf")),
      h("p", { className: "muted small" }, "Teks ini tampil di halaman persetujuan dan komitmen privasi orang tua. Angka di bawah adalah usulan awal, bukan keputusan sekolah. Setiap perubahan mengembalikan status ke draf."),
      h(Field, { label: "Pemilik data induk", htmlFor: "po-owner" }, h("select", { id: "po-owner", className: "input", value: f.owner, onChange: (e) => setF({ ...f, owner: e.target.value }) }, ["a1", "h1"].map((id) => h("option", { key: id, value: id }, ACCOUNTS[id].name, " · ", ACCOUNTS[id].title)))),
      fields.map(([k, label]) => h(Field, { key: k, label, htmlFor: `po-${k}` }, k === "version" ? h("input", { id: `po-${k}`, className: "input", value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) }) : h("textarea", { id: `po-${k}`, className: "input", rows: "2", value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) }))),
      h("div", { className: "form-actions" }, h("button", { type: "submit", className: "btn btn-ghost", disabled: !dirty }, "Simpan draf"), h("button", { type: "button", className: "btn btn-primary", disabled: dirty || policy.status !== "draf", onClick: () => {
        act.requestPolicyReview(me.id);
        toast("Kebijakan diajukan ke Kepala Sekolah.");
      } }, h(Icon, { name: "send", size: 18 }), " Ajukan ke Kepala Sekolah"))) : seg === "gov" ? h(Governance, null) : h(AuditList, null),
    paper && h(PaperConsent, { me, sid: paper, onClose: () => setPaper(null) }));
}
function AttBar({ sum }) {
  if (!sum.saved) return /* @__PURE__ */ React.createElement("div", { className: "att-bar empty" }, /* @__PURE__ */ React.createElement("span", null, "Belum diisi guru"));
  const seg = (k, n) => n ? /* @__PURE__ */ React.createElement("i", { key: k, className: `ab-${k}`, style: { flexGrow: n }, title: `${ATT[k] ? ATT[k].label : "Belum ditandai"}: ${n}` }) : null;
  return /* @__PURE__ */ React.createElement("div", { className: "att-bar", role: "img", "aria-label": `${sum.hadir} hadir, ${sum.terlambat} terlambat, ${sum.absen} tidak hadir` }, seg("hadir", sum.hadir), seg("terlambat", sum.terlambat), seg("absen", sum.absen), seg("kosong", sum.kosong));
}
function Overview({ me, setTab, setPanel, onBell }) {
  const { db, today, go } = useApp();
  const day = schoolDayBack(today, 0);
  const ws0 = weekStart(today);
  const sums = CLASSES.map((c) => sel.attSummary(db, c.id, day));
  const present = sums.reduce((n, s) => n + (s.saved ? s.hadir + s.terlambat : 0), 0);
  const counted = sums.reduce((n, s) => n + (s.saved ? s.total : 0), 0);
  const published = CLASSES.filter((c) => db.reports.some((r) => r.classId === c.id && r.weekStart === ws0 && r.status === "published")).length;
  const anns = [...db.announcements].sort((a, b) => b.at - a.at).slice(0, 3);
  const events = sel.upcoming(db, "*", today).slice(0, 3);
  const p0 = periodsFor(today)[1];
  const bill = sel.billSummary(db, p0, today);
  return /* @__PURE__ */ React.createElement("div", { className: "page" }, /* @__PURE__ */ React.createElement(PageHead, { title: "Ringkasan", sub: `SNIK \xB7 ${fmtDate(today)}`, who: me.id, onBell }), /* @__PURE__ */ React.createElement("div", { className: "stats" }, /* @__PURE__ */ React.createElement(Stat, { label: "Siswa", value: STUDENTS.length, note: `${CLASSES.length} kelas` }), /* @__PURE__ */ React.createElement(Stat, { label: "Guru", value: TEACHERS.length, note: "aktif di Kelinciku" }), /* @__PURE__ */ React.createElement(Stat, { label: isWeekend(today) ? `Hadir ${fmtDay(day)}` : "Hadir hari ini", value: counted ? `${present}/${counted}` : "\u2013", note: sums.some((s) => !s.saved) ? `${sums.filter((s) => !s.saved).length} kelas belum mengisi` : "Semua kelas sudah mengisi" }), /* @__PURE__ */ React.createElement(Stat, { label: "Laporan minggu ini", value: `${published}/${CLASSES.length}`, tone: published === CLASSES.length ? "ok" : "warn", note: fmtWeek(ws0) })), /* @__PURE__ */ React.createElement("section", { className: "stack-s" }, /* @__PURE__ */ React.createElement("h2", { className: "h3" }, "Kelas"), /* @__PURE__ */ React.createElement("div", { className: "cols" }, CLASSES.map((c, i) => {
    const r = db.reports.find((x) => x.classId === c.id && x.weekStart === ws0);
    const s = sums[i];
    return /* @__PURE__ */ React.createElement("article", { className: "card stack-s", key: c.id }, /* @__PURE__ */ React.createElement("div", { className: "row-between" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", { className: "h3" }, c.name), /* @__PURE__ */ React.createElement("span", { className: "muted" }, c.level)), /* @__PURE__ */ React.createElement("strong", { className: "big-n" }, s.total, /* @__PURE__ */ React.createElement("span", null, "siswa"))), /* @__PURE__ */ React.createElement("p", { className: "muted small" }, c.teacherIds.map((t) => `${ACCOUNTS[t].call} (${t === c.waliId ? "wali kelas" : "pendamping"})`).join(" \xB7 ")), /* @__PURE__ */ React.createElement("div", { className: "stack-xs" }, /* @__PURE__ */ React.createElement("div", { className: "row-between small" }, /* @__PURE__ */ React.createElement("span", null, "Kehadiran ", fmtRel(day).toLowerCase()), /* @__PURE__ */ React.createElement("span", { className: "muted" }, s.saved ? `${s.hadir} hadir \xB7 ${s.terlambat} terlambat \xB7 ${s.absen} tidak hadir` : "")), /* @__PURE__ */ React.createElement(AttBar, { sum: s })), /* @__PURE__ */ React.createElement("div", { className: "row-between small" }, /* @__PURE__ */ React.createElement("span", null, "Laporan minggu ini"), /* @__PURE__ */ React.createElement(ReportPill, { r })));
  }))), /* @__PURE__ */ React.createElement("section", { className: "card stack-s" }, /* @__PURE__ */ React.createElement("div", { className: "row-between" }, /* @__PURE__ */ React.createElement("h2", { className: "card-title plain" }, "Pembayaran SPP ", periodName(p0)), /* @__PURE__ */ React.createElement("button", { className: "link", onClick: () => setTab("pay") }, "Lihat semua")), /* @__PURE__ */ React.createElement("div", { className: "att-bar", role: "img", "aria-label": `${bill.paid} lunas, ${bill.due} jatuh tempo, ${bill.late} terlambat` }, bill.paid > 0 && /* @__PURE__ */ React.createElement("i", { className: "ab-hadir", style: { flexGrow: bill.paid } }), bill.due > 0 && /* @__PURE__ */ React.createElement("i", { className: "ab-terlambat", style: { flexGrow: bill.due } }), bill.late > 0 && /* @__PURE__ */ React.createElement("i", { className: "ab-absen", style: { flexGrow: bill.late } })), /* @__PURE__ */ React.createElement("div", { className: "legend-row" }, /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("i", { className: "ad ad-hadir" }), " Lunas ", bill.paid), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("i", { className: "ad ad-terlambat" }), " Jatuh tempo ", bill.due), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("i", { className: "ad ad-absen" }), " Terlambat ", bill.late), /* @__PURE__ */ React.createElement("span", { className: "muted" }, "Terkumpul ", fmtRp(bill.collected), " dari ", fmtRp(bill.expected)))), /* @__PURE__ */ React.createElement("div", { className: "cols" }, /* @__PURE__ */ React.createElement("section", { className: "card flush" }, /* @__PURE__ */ React.createElement("div", { className: "card-head" }, /* @__PURE__ */ React.createElement("h2", { className: "card-title plain" }, "Pengumuman terbaru"), /* @__PURE__ */ React.createElement("button", { className: "link", onClick: () => setTab("anns") }, "Kelola")), /* @__PURE__ */ React.createElement("ul", { className: "list" }, anns.map((a) => /* @__PURE__ */ React.createElement("li", { key: a.id }, /* @__PURE__ */ React.createElement("button", { className: "row row-btn", onClick: () => setPanel({ ann: a }) }, /* @__PURE__ */ React.createElement("span", { className: "row-ico" }, /* @__PURE__ */ React.createElement(Icon, { name: "megaphone", size: 18 })), /* @__PURE__ */ React.createElement("span", { className: "row-main" }, /* @__PURE__ */ React.createElement("strong", null, a.title), /* @__PURE__ */ React.createElement("span", { className: "muted" }, a.type, " \xB7 ", a.audience === "all" ? "Semua kelas" : classOf(a.audience).name, " \xB7 ", fmtRel(a.date))), /* @__PURE__ */ React.createElement(Icon, { name: "chevR", size: 18 })))))), /* @__PURE__ */ React.createElement("section", { className: "card flush" }, /* @__PURE__ */ React.createElement("h2", { className: "card-title" }, "Acara mendatang"), /* @__PURE__ */ React.createElement("ul", { className: "list" }, events.map((a) => /* @__PURE__ */ React.createElement("li", { key: a.id }, /* @__PURE__ */ React.createElement(EventRow, { a, onOpen: () => setPanel({ ann: a }) }))), !events.length && /* @__PURE__ */ React.createElement("li", { className: "row" }, /* @__PURE__ */ React.createElement("span", { className: "muted" }, "Tidak ada acara terjadwal."))))), /* @__PURE__ */ React.createElement("section", { className: "card flush" }, /* @__PURE__ */ React.createElement("div", { className: "card-head" }, /* @__PURE__ */ React.createElement("h2", { className: "card-title plain" }, "Pendaftar Open House (", db.leads.length, ")"), /* @__PURE__ */ React.createElement("button", { className: "link", onClick: () => go("open-house") }, "Buka halaman Open House")), /* @__PURE__ */ React.createElement("div", { className: "table-wrap" }, /* @__PURE__ */ React.createElement("table", { className: "table" }, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", null, "Nama orang tua"), /* @__PURE__ */ React.createElement("th", null, "Usia anak"), /* @__PURE__ */ React.createElement("th", null, "Kontak"), /* @__PURE__ */ React.createElement("th", null, "Catatan"), /* @__PURE__ */ React.createElement("th", null, "Masuk"))), /* @__PURE__ */ React.createElement("tbody", null, db.leads.map((l) => /* @__PURE__ */ React.createElement("tr", { key: l.id }, /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement("strong", null, l.name)), /* @__PURE__ */ React.createElement("td", null, l.childAge), /* @__PURE__ */ React.createElement("td", null, l.phone), /* @__PURE__ */ React.createElement("td", { className: "muted" }, l.note || "\u2013"), /* @__PURE__ */ React.createElement("td", { className: "muted" }, fmtStamp(l.at))))))), /* @__PURE__ */ React.createElement("p", { className: "pad hint" }, "Pendaftaran dari formulir di halaman Open House masuk ke sini. Pendaftaran siswa baru tetap melalui sistem pendaftaran sekolah yang sudah ada.")));
}
function Directory({ me, onBell }) {
  const { db, today } = useApp();
  const [edit, setEdit] = useState5(null);
  const [q, setQ] = useState5("");
  const [cls, setCls] = useState5("all");
  const [consent, setConsent] = useState5("all");
  const day = schoolDayBack(today, 0);
  const list = STUDENTS.filter((s) => (cls === "all" || s.classId === cls) && (consent === "all" || consent === "yes" === photoOk(db, s.id)) && (s.name + " " + s.parentName).toLowerCase().includes(q.trim().toLowerCase()));
  return /* @__PURE__ */ React.createElement("div", { className: "page" }, /* @__PURE__ */ React.createElement(PageHead, { title: "Siswa & Kelas", sub: "Data induk siswa dari sistem pendaftaran sekolah. Admin mengelola kontak orang tua dan akun Kelinciku.", who: me.id, onBell }), /* @__PURE__ */ React.createElement("div", { className: "toolbar" }, /* @__PURE__ */ React.createElement("div", { className: "search" }, /* @__PURE__ */ React.createElement(Icon, { name: "search", size: 18 }), /* @__PURE__ */ React.createElement("label", { className: "sr", htmlFor: "dir-q" }, "Cari siswa"), /* @__PURE__ */ React.createElement("input", { id: "dir-q", className: "input", value: q, onChange: (e) => setQ(e.target.value), placeholder: "Cari nama anak atau orang tua" })), /* @__PURE__ */ React.createElement(Chips, { label: "Saring kelas", value: cls, onChange: setCls, options: [{ id: "all", name: "Semua kelas", count: STUDENTS.length }, ...CLASSES.map((c) => ({ id: c.id, name: c.name, count: studentsIn(c.id).length }))] }), /* @__PURE__ */ React.createElement(Chips, { label: "Saring izin foto", value: consent, onChange: setConsent, options: [{ id: "all", name: "Semua izin" }, { id: "yes", name: "Izin foto diberikan" }, { id: "no", name: "Tanpa izin foto" }] })), /* @__PURE__ */ React.createElement("section", { className: "card flush" }, /* @__PURE__ */ React.createElement("div", { className: "table-wrap" }, /* @__PURE__ */ React.createElement("table", { className: "table" }, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", null, "Nama"), /* @__PURE__ */ React.createElement("th", null, "Kelas"), /* @__PURE__ */ React.createElement("th", null, "Usia"), /* @__PURE__ */ React.createElement("th", null, "Orang tua"), /* @__PURE__ */ React.createElement("th", null, "Izin foto"), /* @__PURE__ */ React.createElement("th", null, "Kehadiran ", fmtRel(day).toLowerCase()), React.createElement("th", null, "Data induk"))), /* @__PURE__ */ React.createElement("tbody", null, list.map((s) => /* @__PURE__ */ React.createElement("tr", { key: s.id }, /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement("span", { className: "cell-name" }, /* @__PURE__ */ React.createElement(Avatar, { name: s.name, size: 30 }), /* @__PURE__ */ React.createElement("strong", null, s.name))), /* @__PURE__ */ React.createElement("td", null, classOf(s.classId).name), /* @__PURE__ */ React.createElement("td", null, s.age), /* @__PURE__ */ React.createElement("td", null, s.parentName, s.parentId && /* @__PURE__ */ React.createElement("span", { className: "muted small" }, " \xB7 akun aktif")), /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement(ConsentPill, { c: consentOf(db, s.id) })), /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement(AttPill, { rec: (db.attendance[day] || {})[s.id] })), React.createElement("td", null, React.createElement("button", { className: "btn btn-ghost btn-sm", onClick: () => setEdit(s.id), "aria-label": `Koreksi data ${s.name}` }, React.createElement(Icon, { name: "edit", size: 15 }), " Koreksi")))), !list.length && /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("td", { colSpan: "7", className: "muted" }, "Tidak ada siswa yang cocok dengan pencarian atau saringan ini."))))), /* @__PURE__ */ React.createElement("p", { className: "pad hint" }, list.length, " dari ", STUDENTS.length, " siswa ditampilkan.")), /* @__PURE__ */ React.createElement(ParentAccounts, null), /* @__PURE__ */ React.createElement("section", { className: "stack-s" }, /* @__PURE__ */ React.createElement("h2", { className: "h3" }, "Guru dan kelas"), /* @__PURE__ */ React.createElement("div", { className: "card flush" }, /* @__PURE__ */ React.createElement("ul", { className: "list" }, TEACHERS.map((t) => /* @__PURE__ */ React.createElement("li", { className: "row", key: t.id }, /* @__PURE__ */ React.createElement(Avatar, { name: t.name, size: 36 }), /* @__PURE__ */ React.createElement("span", { className: "row-main" }, /* @__PURE__ */ React.createElement("strong", null, t.name), /* @__PURE__ */ React.createElement("span", { className: "muted" }, t.title, " \xB7 ", t.email)), /* @__PURE__ */ React.createElement("span", { className: "row-meta" }, classOf(t.classId).name, " \xB7 ", studentsIn(t.classId).length, " siswa"))))), /* @__PURE__ */ React.createElement("p", { className: "hint" }, "Guru hanya bisa membuka siswa di kelasnya. Pindah kelas atau guru baru diatur oleh admin.")), edit && React.createElement(RosterEdit, { me, sid: edit, onClose: () => setEdit(null) }));
}
function ParentAccounts() {
  const { db, act, toast } = useApp();
  const [edit, setEdit] = useState5(null);
  const [f, setF] = useState5({ phone: "", email: "" });
  const [err, setErr] = useState5("");
  const open = (p) => {
    const c = db.contacts[p.id] || {};
    setF({ phone: c.phone || "", email: c.email || "" });
    setErr("");
    setEdit(p.id);
  };
  const save2 = (e) => {
    e.preventDefault();
    if (f.phone.replace(/\D/g, "").length < 9) {
      setErr("Nomor WhatsApp minimal 9 angka.");
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) {
      setErr("Format email belum benar.");
      return;
    }
    act.setContact(edit, { phone: f.phone.trim(), email: f.email.trim() }, "a1");
    toast("Kontak orang tua tersimpan.");
    setEdit(null);
  };
  return /* @__PURE__ */ React.createElement("section", { className: "stack-s" }, /* @__PURE__ */ React.createElement("h2", { className: "h3" }, "Akun orang tua"), /* @__PURE__ */ React.createElement("section", { className: "card flush" }, /* @__PURE__ */ React.createElement("div", { className: "table-wrap" }, /* @__PURE__ */ React.createElement("table", { className: "table" }, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", null, "Orang tua"), /* @__PURE__ */ React.createElement("th", null, "Anak"), /* @__PURE__ */ React.createElement("th", null, "WhatsApp"), /* @__PURE__ */ React.createElement("th", null, "Email"), /* @__PURE__ */ React.createElement("th", null, "Notifikasi"), /* @__PURE__ */ React.createElement("th", null, "Tindakan"))), /* @__PURE__ */ React.createElement("tbody", null, PARENTS.map((p) => {
    const c = db.contacts[p.id] || {};
    const pr = db.notifPrefs[p.id] || {};
    return /* @__PURE__ */ React.createElement("tr", { key: p.id }, /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement("strong", null, p.name)), /* @__PURE__ */ React.createElement("td", null, childrenOf(p.id).map((k) => `${k.nick} (${classOf(k.classId).name})`).join(", ") || "Belum ada anak terhubung"), /* @__PURE__ */ React.createElement("td", null, c.phone), /* @__PURE__ */ React.createElement("td", null, c.email), /* @__PURE__ */ React.createElement("td", null, [pr.wa && "WhatsApp", pr.email && "Email"].filter(Boolean).join(", ") || "Aplikasi saja"), /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement("button", { className: "btn btn-ghost btn-sm", onClick: () => open(p) }, /* @__PURE__ */ React.createElement(Icon, { name: "edit", size: 16 }), " Ubah kontak")));
  })))), /* @__PURE__ */ React.createElement("p", { className: "pad hint" }, "Satu akun orang tua bisa terhubung ke beberapa anak (kakak-adik atau kembar). Hubungan akun dan anak diubah lewat tombol Koreksi di tabel siswa.")), edit && /* @__PURE__ */ React.createElement(Modal, { title: `Kontak ${ACCOUNTS[edit].name}`, onClose: () => setEdit(null) }, /* @__PURE__ */ React.createElement("form", { className: "stack", onSubmit: save2, noValidate: true }, /* @__PURE__ */ React.createElement(Field, { label: "Nomor WhatsApp", htmlFor: "pc-phone" }, /* @__PURE__ */ React.createElement("input", { id: "pc-phone", className: "input", inputMode: "tel", value: f.phone, onChange: (e) => setF({ ...f, phone: e.target.value }) })), /* @__PURE__ */ React.createElement(Field, { label: "Email", htmlFor: "pc-email" }, /* @__PURE__ */ React.createElement("input", { id: "pc-email", className: "input", type: "email", value: f.email, onChange: (e) => setF({ ...f, email: e.target.value }) })), err && /* @__PURE__ */ React.createElement("p", { className: "callout bad", role: "alert" }, /* @__PURE__ */ React.createElement(Icon, { name: "info", size: 16 }), /* @__PURE__ */ React.createElement("span", null, err)), /* @__PURE__ */ React.createElement("div", { className: "form-actions" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "btn btn-quiet", onClick: () => setEdit(null) }, "Batal"), /* @__PURE__ */ React.createElement("button", { className: "btn btn-primary", type: "submit" }, "Simpan")))));
}
function AttendanceOverview({ me, onBell }) {
  const { db, today } = useApp();
  const days = [4, 3, 2, 1, 0].map((n) => schoolDayBack(today, n));
  const [date, setDate] = useState5(days[4]);
  return /* @__PURE__ */ React.createElement("div", { className: "page" }, /* @__PURE__ */ React.createElement(PageHead, { title: "Kehadiran", sub: `Rekap seluruh kelas \xB7 ${fmtDate(date)}`, who: me.id, onBell }), /* @__PURE__ */ React.createElement(Chips, { label: "Pilih tanggal", value: date, onChange: setDate, options: [...days].reverse().map((d) => ({ id: d, name: d === today ? "Hari ini" : `${fmtDay(d)}, ${fmtShort(d)}` })) }), /* @__PURE__ */ React.createElement("div", { className: "cols" }, CLASSES.map((c) => {
    const s = sel.attSummary(db, c.id, date);
    return /* @__PURE__ */ React.createElement("article", { className: "card stack-s", key: c.id }, /* @__PURE__ */ React.createElement("div", { className: "row-between" }, /* @__PURE__ */ React.createElement("h2", { className: "h3" }, c.name), s.saved ? /* @__PURE__ */ React.createElement("span", { className: "muted small" }, "Diisi ", fmtStamp(s.saved.at), " oleh ", ACCOUNTS[s.saved.by].call) : /* @__PURE__ */ React.createElement(Pill, { tone: "warn" }, "Belum diisi")), /* @__PURE__ */ React.createElement(AttBar, { sum: s }), /* @__PURE__ */ React.createElement("div", { className: "legend-row" }, /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("i", { className: "ad ad-hadir" }), " Hadir ", s.hadir), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("i", { className: "ad ad-terlambat" }), " Terlambat ", s.terlambat), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("i", { className: "ad ad-absen" }), " Tidak hadir ", s.absen), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("i", { className: "ad ad-none" }), " Belum ditandai ", s.kosong)));
  })), /* @__PURE__ */ React.createElement("section", { className: "card flush" }, /* @__PURE__ */ React.createElement("h2", { className: "card-title" }, "Lima hari sekolah terakhir"), /* @__PURE__ */ React.createElement("div", { className: "table-wrap" }, /* @__PURE__ */ React.createElement("table", { className: "table matrix" }, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", null, "Siswa"), /* @__PURE__ */ React.createElement("th", null, "Kelas"), days.map((d) => /* @__PURE__ */ React.createElement("th", { key: d, className: d === date ? "col-on" : "" }, fmtDay(d).slice(0, 3), /* @__PURE__ */ React.createElement("br", null), /* @__PURE__ */ React.createElement("span", { className: "muted" }, fmtShort(d)))))), /* @__PURE__ */ React.createElement("tbody", null, STUDENTS.map((s) => /* @__PURE__ */ React.createElement("tr", { key: s.id }, /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement("strong", null, s.name)), /* @__PURE__ */ React.createElement("td", { className: "muted" }, classOf(s.classId).name), days.map((d) => {
    const r = (db.attendance[d] || {})[s.id];
    return /* @__PURE__ */ React.createElement("td", { key: d, className: d === date ? "col-on" : "" }, /* @__PURE__ */ React.createElement("i", { className: `ad ad-${r ? r.s : "none"}`, title: r ? ATT[r.s].label + (r.note ? ` \xB7 ${r.note}` : "") : "Belum dicatat" }), /* @__PURE__ */ React.createElement("span", { className: "sr" }, r ? ATT[r.s].label : "Belum dicatat"));
  }))))))));
}
function ReportStatus({ me, setPanel, onBell }) {
  const { db, act, today, toast } = useApp();
  const ws0 = weekStart(today);
  const weeks = [ws0, addDays(ws0, -7), addDays(ws0, -14)];
  const [ws, setWs] = useState5(ws0);
  const [sent, setSent] = useState5({});
  const rows = CLASSES.map((c) => ({ c, r: db.reports.find((x) => x.classId === c.id && x.weekStart === ws) }));
  const done = rows.filter((x) => x.r && x.r.status === "published").length;
  return /* @__PURE__ */ React.createElement("div", { className: "page" }, /* @__PURE__ */ React.createElement(PageHead, { title: "Laporan Mingguan", sub: "Kepala Sekolah menyetujui laporan. Admin memantau dan mengingatkan guru.", who: me.id, onBell }), /* @__PURE__ */ React.createElement(Chips, { label: "Pilih minggu", value: ws, onChange: setWs, options: weeks.map((w, i) => ({ id: w, name: `${["Minggu ini", "Minggu lalu", "2 minggu lalu"][i]} \xB7 ${fmtWeek(w)}` })) }), /* @__PURE__ */ React.createElement("section", { className: "card stack-s" }, /* @__PURE__ */ React.createElement("div", { className: "row-between" }, /* @__PURE__ */ React.createElement("strong", null, done, " dari ", rows.length, " kelas sudah terbit"), /* @__PURE__ */ React.createElement("span", { className: "muted small" }, fmtWeek(ws))), /* @__PURE__ */ React.createElement("div", { className: "progress", role: "img", "aria-label": `${done} dari ${rows.length} kelas` }, /* @__PURE__ */ React.createElement("i", { style: { width: `${done / rows.length * 100}%` } }))), /* @__PURE__ */ React.createElement("section", { className: "card flush" }, /* @__PURE__ */ React.createElement("div", { className: "table-wrap" }, /* @__PURE__ */ React.createElement("table", { className: "table" }, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", null, "Kelas"), /* @__PURE__ */ React.createElement("th", null, "Wali kelas"), /* @__PURE__ */ React.createElement("th", null, "Status"), /* @__PURE__ */ React.createElement("th", null, "Tema"), /* @__PURE__ */ React.createElement("th", null, "Catatan pribadi"), /* @__PURE__ */ React.createElement("th", null, "Tindakan"))), /* @__PURE__ */ React.createElement("tbody", null, rows.map(({ c, r }) => {
    const notes = r ? Object.values(r.studentNotes || {}).filter((v) => v && v.trim()).length : 0;
    const k = `${c.id}|${ws}`;
    return /* @__PURE__ */ React.createElement("tr", { key: c.id }, /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement("strong", null, c.name)), /* @__PURE__ */ React.createElement("td", null, ACCOUNTS[c.waliId].call), /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement(ReportPill, { r }), r && r.status === "published" && /* @__PURE__ */ React.createElement("span", { className: "muted small" }, " ", fmtStamp(r.publishedAt))), /* @__PURE__ */ React.createElement("td", null, r ? r.theme : /* @__PURE__ */ React.createElement("span", { className: "muted" }, "\u2013")), /* @__PURE__ */ React.createElement("td", null, r ? `${notes}/${studentsIn(c.id).length} anak` : /* @__PURE__ */ React.createElement("span", { className: "muted" }, "\u2013")), /* @__PURE__ */ React.createElement("td", null, r && r.status === "published" ? /* @__PURE__ */ React.createElement("button", { className: "btn btn-ghost btn-sm", onClick: () => setPanel({ report: r }) }, /* @__PURE__ */ React.createElement(Icon, { name: "eye", size: 16 }), " Baca") : r && (r.status === "submitted" || r.status === "approved") ? /* @__PURE__ */ React.createElement("span", { className: "muted small" }, r.status === "approved" ? "Disetujui, menunggu terbit" : "Di Kepala Sekolah") : /* @__PURE__ */ React.createElement("button", { className: "btn btn-ghost btn-sm", disabled: !!sent[k], onClick: () => {
      act.remindTeacher(c.id, ws, me.id);
      setSent({ ...sent, [k]: true });
      toast(`Pengingat terkirim ke ${ACCOUNTS[c.waliId].call}.`);
    } }, /* @__PURE__ */ React.createElement(Icon, { name: "bell", size: 16 }), " ", sent[k] ? "Pengingat terkirim" : "Ingatkan guru")));
  })))), /* @__PURE__ */ React.createElement("p", { className: "pad hint" }, "Hanya laporan yang disetujui dan diterbitkan Kepala Sekolah yang terlihat oleh orang tua.")));
}
function AnnManager({ me, setPanel, onBell }) {
  const { db, act, today, toast } = useApp();
  const blank = { title: "", body: "", type: "Pengumuman", audience: "all", eventDate: "", eventTime: "", place: "" };
  const [f, setF] = useState5(blank);
  const [err, setErr] = useState5("");
  const [confirm, setConfirm] = useState5(null);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    if (!f.title.trim() || !f.body.trim()) {
      setErr("Isi judul dan isi pengumuman.");
      return;
    }
    if (f.type === "Acara" && !f.eventDate) {
      setErr("Pilih tanggal acara.");
      return;
    }
    const a = { title: f.title.trim(), body: f.body.trim(), type: f.type, audience: f.audience, authorId: me.id };
    if (f.type === "Acara") Object.assign(a, { eventDate: f.eventDate, eventTime: f.eventTime.trim(), place: f.place.trim() });
    act.addAnnouncement(a);
    setF(blank);
    setErr("");
    toast(`Pengumuman terkirim ke ${f.audience === "all" ? "semua orang tua dan guru" : "orang tua dan guru " + classOf(f.audience).name}.`);
  };
  const list = [...db.announcements].sort((a, b) => b.at - a.at);
  return /* @__PURE__ */ React.createElement("div", { className: "page" }, /* @__PURE__ */ React.createElement(PageHead, { title: "Pengumuman", sub: "Satu pengumuman, langsung sampai ke semua orang tua yang dituju.", who: me.id, onBell }), /* @__PURE__ */ React.createElement("div", { className: "cols cols-form" }, /* @__PURE__ */ React.createElement("form", { className: "card stack", onSubmit: submit, noValidate: true }, /* @__PURE__ */ React.createElement("h2", { className: "card-title plain" }, "Pengumuman baru"), /* @__PURE__ */ React.createElement(Field, { label: "Judul", htmlFor: "an-title" }, /* @__PURE__ */ React.createElement("input", { id: "an-title", className: "input", value: f.title, onChange: set("title"), placeholder: "mis. Libur akhir semester" })), /* @__PURE__ */ React.createElement("div", { className: "grid-2" }, /* @__PURE__ */ React.createElement(Field, { label: "Jenis", htmlFor: "an-type" }, /* @__PURE__ */ React.createElement("select", { id: "an-type", className: "input", value: f.type, onChange: set("type") }, /* @__PURE__ */ React.createElement("option", null, "Pengumuman"), /* @__PURE__ */ React.createElement("option", null, "Acara"), /* @__PURE__ */ React.createElement("option", null, "Pengingat"))), /* @__PURE__ */ React.createElement(Field, { label: "Ditujukan kepada", htmlFor: "an-aud" }, /* @__PURE__ */ React.createElement("select", { id: "an-aud", className: "input", value: f.audience, onChange: set("audience") }, /* @__PURE__ */ React.createElement("option", { value: "all" }, "Semua kelas"), CLASSES.map((c) => /* @__PURE__ */ React.createElement("option", { key: c.id, value: c.id }, "Khusus ", c.name))))), f.type === "Acara" && /* @__PURE__ */ React.createElement("div", { className: "grid-3" }, /* @__PURE__ */ React.createElement(Field, { label: "Tanggal acara", htmlFor: "an-date" }, /* @__PURE__ */ React.createElement("input", { id: "an-date", className: "input", type: "date", min: today, value: f.eventDate, onChange: set("eventDate") })), /* @__PURE__ */ React.createElement(Field, { label: "Waktu", htmlFor: "an-time" }, /* @__PURE__ */ React.createElement("input", { id: "an-time", className: "input", value: f.eventTime, onChange: set("eventTime"), placeholder: "09.00\u201311.00" })), /* @__PURE__ */ React.createElement(Field, { label: "Tempat", htmlFor: "an-place" }, /* @__PURE__ */ React.createElement("input", { id: "an-place", className: "input", value: f.place, onChange: set("place"), placeholder: "Aula sekolah" }))), /* @__PURE__ */ React.createElement(Field, { label: "Isi pengumuman", htmlFor: "an-body" }, /* @__PURE__ */ React.createElement("textarea", { id: "an-body", className: "input", rows: "4", value: f.body, onChange: set("body") })), err && /* @__PURE__ */ React.createElement("p", { className: "callout bad", role: "alert" }, /* @__PURE__ */ React.createElement(Icon, { name: "info", size: 16 }), /* @__PURE__ */ React.createElement("span", null, err)), /* @__PURE__ */ React.createElement("button", { className: "btn btn-primary btn-block", type: "submit" }, /* @__PURE__ */ React.createElement(Icon, { name: "send", size: 18 }), " Kirim pengumuman")), /* @__PURE__ */ React.createElement("section", { className: "card flush" }, /* @__PURE__ */ React.createElement("h2", { className: "card-title" }, "Terkirim (", list.length, ")"), /* @__PURE__ */ React.createElement("ul", { className: "list" }, list.map((a) => /* @__PURE__ */ React.createElement("li", { className: "row", key: a.id }, /* @__PURE__ */ React.createElement("span", { className: "row-main" }, /* @__PURE__ */ React.createElement("span", { className: "meta-line" }, /* @__PURE__ */ React.createElement("span", null, a.type), /* @__PURE__ */ React.createElement("span", null, a.audience === "all" ? "Semua kelas" : classOf(a.audience).name), /* @__PURE__ */ React.createElement("span", null, fmtRel(a.date))), /* @__PURE__ */ React.createElement("strong", null, a.title), a.eventDate && /* @__PURE__ */ React.createElement("span", { className: "muted" }, fmtDate(a.eventDate), a.eventTime ? ` \xB7 ${a.eventTime}` : "")), confirm === a.id ? /* @__PURE__ */ React.createElement("span", { className: "row-actions" }, /* @__PURE__ */ React.createElement("button", { className: "btn btn-danger btn-sm", onClick: () => {
    act.removeAnnouncement(a.id, me.id);
    setConfirm(null);
    toast("Pengumuman ditarik dari semua akun.");
  } }, "Ya, tarik"), /* @__PURE__ */ React.createElement("button", { className: "btn btn-quiet btn-sm", onClick: () => setConfirm(null) }, "Batal")) : /* @__PURE__ */ React.createElement("span", { className: "row-actions" }, /* @__PURE__ */ React.createElement("button", { className: "btn btn-quiet btn-sm", onClick: () => setPanel({ ann: a }) }, "Baca"), /* @__PURE__ */ React.createElement("button", { className: "btn btn-quiet btn-sm", onClick: () => setConfirm(a.id) }, "Tarik")))), !list.length && /* @__PURE__ */ React.createElement("li", { className: "row" }, /* @__PURE__ */ React.createElement("span", { className: "muted" }, "Belum ada pengumuman."))))));
}
function Payments({ me, onBell }) {
  const { db, act, today, toast } = useApp();
  const periods = periodsFor(today);
  const p0 = periods[1];
  const [q, setQ] = useState5("");
  const [cls, setCls] = useState5("all");
  const [status, setStatus] = useState5("all");
  const [open, setOpen] = useState5(null);
  const rows = STUDENTS.map((s) => {
    const st = periods.map((p) => billStatus(db.bills, p, s.id, today));
    return { s, st, late: st.some((x) => x.k === "late"), due: st.some((x) => x.k === "due"), clear: st.every((x) => x.k === "paid") };
  });
  const sum = sel.billSummary(db, p0, today);
  const count = (k) => rows.reduce((n, r) => n + r.st.filter((x) => x.k === k).length, 0);
  const list = rows.filter((r) => (cls === "all" || r.s.classId === cls) && (status === "all" || r[status]) && (r.s.name + " " + r.s.parentName).toLowerCase().includes(q.trim().toLowerCase()));
  const opts = [{ id: "all", name: "Semua", count: rows.length }, { id: "late", name: "Ada yang terlambat", count: rows.filter((r) => r.late).length }, { id: "due", name: "Ada yang jatuh tempo", count: rows.filter((r) => r.due).length }, { id: "clear", name: "Lunas semua", count: rows.filter((r) => r.clear).length }];
  const remind = (p, s) => {
    act.remindBill(p, s.id);
    toast(`Pengingat SPP ${periodName(p)} terkirim ke orang tua ${s.nick}.`);
  };
  const cur = open ? rows.find((r) => r.s.id === open) : null;
  return /* @__PURE__ */ React.createElement("div", { className: "page" }, /* @__PURE__ */ React.createElement(PageHead, { title: "Pembayaran SPP", sub: `Status per siswa \xB7 jatuh tempo setiap tanggal ${DUE_DAY}`, who: me.id, onBell }), /* @__PURE__ */ React.createElement("div", { className: "stats" }, /* @__PURE__ */ React.createElement(Stat, { label: `Lunas ${periodName(p0)}`, value: `${sum.paid}/${sum.total}`, tone: "ok", note: `Terkumpul ${fmtRp(sum.collected)}` }), /* @__PURE__ */ React.createElement(Stat, { label: "Tagihan terlambat", value: count("late"), tone: count("late") ? "bad" : void 0, note: "lewat tanggal jatuh tempo" }), /* @__PURE__ */ React.createElement(Stat, { label: "Tagihan jatuh tempo", value: count("due"), tone: count("due") ? "warn" : void 0, note: "belum dibayar, belum terlambat" }), /* @__PURE__ */ React.createElement(Stat, { label: `Belum terkumpul ${periodName(p0).split(" ")[0]}`, value: fmtRp(sum.expected - sum.collected), note: `dari ${fmtRp(sum.expected)}` })), /* @__PURE__ */ React.createElement("div", { className: "toolbar" }, /* @__PURE__ */ React.createElement("div", { className: "search" }, /* @__PURE__ */ React.createElement(Icon, { name: "search", size: 18 }), /* @__PURE__ */ React.createElement("label", { className: "sr", htmlFor: "pay-q" }, "Cari siswa"), /* @__PURE__ */ React.createElement("input", { id: "pay-q", className: "input", value: q, onChange: (e) => setQ(e.target.value), placeholder: "Cari nama anak atau orang tua" })), /* @__PURE__ */ React.createElement(Chips, { label: "Saring status", value: status, onChange: setStatus, options: opts }), /* @__PURE__ */ React.createElement(Chips, { label: "Saring kelas", value: cls, onChange: setCls, options: [{ id: "all", name: "Semua kelas" }, ...CLASSES.map((c) => ({ id: c.id, name: c.name }))] })), /* @__PURE__ */ React.createElement("section", { className: "card flush" }, /* @__PURE__ */ React.createElement("div", { className: "table-wrap" }, /* @__PURE__ */ React.createElement("table", { className: "table" }, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", null, "Siswa"), periods.map((p) => /* @__PURE__ */ React.createElement("th", { key: p, className: p === p0 ? "col-on th-now" : "" }, periodName(p).split(" ")[0], p === p0 ? " \xB7 bulan ini" : "")), /* @__PURE__ */ React.createElement("th", null, "Tindakan"))), /* @__PURE__ */ React.createElement("tbody", null, list.map(({ s, st }) => {
    const firstLate = st.findIndex((x) => x.k === "late");
    return /* @__PURE__ */ React.createElement("tr", { key: s.id }, /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement("span", { className: "cell-name" }, /* @__PURE__ */ React.createElement(Avatar, { name: s.name, size: 30 }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, s.name), /* @__PURE__ */ React.createElement("br", null), /* @__PURE__ */ React.createElement("span", { className: "muted small" }, classOf(s.classId).name, " \xB7 ", fmtRp(FEES[s.classId]), "/bulan")))), st.map((x, i) => /* @__PURE__ */ React.createElement("td", { key: periods[i], className: periods[i] === p0 ? "col-on" : "" }, /* @__PURE__ */ React.createElement(BillPill, { st: x }))), /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement("span", { className: "row-actions" }, firstLate >= 0 && /* @__PURE__ */ React.createElement("button", { className: "btn btn-ghost btn-sm", onClick: () => remind(periods[firstLate], s) }, /* @__PURE__ */ React.createElement(Icon, { name: "bell", size: 16 }), " Ingatkan"), /* @__PURE__ */ React.createElement("button", { className: "btn btn-quiet btn-sm", onClick: () => setOpen(s.id) }, "Rincian"))));
  }), !list.length && /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("td", { colSpan: periods.length + 2, className: "muted" }, "Tidak ada siswa yang cocok dengan pencarian atau saringan ini."))))), /* @__PURE__ */ React.createElement("p", { className: "pad hint" }, "Nominal dan tanggal adalah data contoh. Kelinciku hanya mencatat status; pembayaran tetap melalui cara yang sudah dipakai sekolah. Guru tidak melihat data ini.")), cur && /* @__PURE__ */ React.createElement(Modal, { title: `SPP ${cur.s.name}`, onClose: () => setOpen(null) }, /* @__PURE__ */ React.createElement("div", { className: "stack" }, /* @__PURE__ */ React.createElement("div", { className: "contact" }, /* @__PURE__ */ React.createElement(Avatar, { name: cur.s.name, size: 44 }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, cur.s.name), /* @__PURE__ */ React.createElement("span", { className: "muted" }, classOf(cur.s.classId).name, " \xB7 orang tua: ", cur.s.parentName))), /* @__PURE__ */ React.createElement("ul", { className: "bill-list" }, cur.st.map((x, i) => {
    const p = periods[i];
    const rem = (db.billReminders || {})[`${p}|${cur.s.id}`];
    return /* @__PURE__ */ React.createElement("li", { className: "bill", key: p }, /* @__PURE__ */ React.createElement("div", { className: "row-between" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, periodName(p)), /* @__PURE__ */ React.createElement("div", { className: "muted small" }, fmtRp(FEES[cur.s.classId]), " \xB7 jatuh tempo ", fmtShort(x.due))), /* @__PURE__ */ React.createElement(BillPill, { st: x })), x.k === "paid" ? /* @__PURE__ */ React.createElement("div", { className: "bill-actions" }, /* @__PURE__ */ React.createElement("span", { className: "muted small" }, "Dibayar ", fmtShort(iso(new Date(x.rec.paidAt))), " \xB7 dicatat ", ACCOUNTS[x.rec.by].call), /* @__PURE__ */ React.createElement("button", { className: "btn btn-quiet btn-sm", onClick: () => {
      act.unmarkPaid(p, cur.s.id);
      toast("Tanda lunas dibatalkan.");
    } }, "Batalkan")) : /* @__PURE__ */ React.createElement("div", { className: "bill-actions" }, /* @__PURE__ */ React.createElement("button", { className: "btn btn-primary btn-sm", onClick: () => {
      act.markPaid(p, cur.s.id, me.id);
      toast(`SPP ${periodName(p)} ${cur.s.nick} ditandai lunas.`);
    } }, /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 16 }), " Tandai lunas"), /* @__PURE__ */ React.createElement("button", { className: "btn btn-ghost btn-sm", onClick: () => remind(p, cur.s) }, /* @__PURE__ */ React.createElement(Icon, { name: "bell", size: 16 }), " Kirim pengingat"), rem && /* @__PURE__ */ React.createElement("span", { className: "muted small" }, "Diingatkan ", fmtStamp(rem))));
  })), !cur.s.parentId && /* @__PURE__ */ React.createElement("p", { className: "hint" }, "Orang tua ", cur.s.nick, " belum punya akun demo, jadi pengingat hanya tercatat di sini."))));
}
function ManagementApp({ me }) {
  const [tab, setTab] = useState5("summary");
  const [panel, setPanel] = useState5(null);
  useEffect5(() => {
    try {
      window.scrollTo(0, 0);
    } catch (e) {
    }
  }, [tab]);
  const items = [{ id: "summary", name: "Ringkasan sekolah", short: "Ringkasan", icon: "grid" }, { id: "access", name: "Hak akses", icon: "shield" }, { id: "audit", name: "Riwayat aktivitas", short: "Riwayat", icon: "clock" }];
  return /* @__PURE__ */ React.createElement(Shell, { me, items, tab, onTab: setTab }, tab === "summary" ? /* @__PURE__ */ React.createElement(SchoolSummary, { me, onBell: () => setPanel(true) }) : tab === "access" ? /* @__PURE__ */ React.createElement("div", { className: "page" }, /* @__PURE__ */ React.createElement(PageHead, { title: "Hak akses dan wewenang", sub: "Siapa bisa melihat dan mengubah apa di Kelinciku.", who: me.id, onBell: () => setPanel(true) }), /* @__PURE__ */ React.createElement(AccessMatrix, null), React.createElement("h2", { className: "h3" }, "Siapa memegang data induk"), React.createElement(Governance, null)) : React.createElement("div", { className: "page" }, React.createElement(PageHead, { title: "Riwayat aktivitas", sub: "Tindakan penting: laporan, persetujuan foto, koreksi data, dan kebijakan.", who: me.id, onBell: () => setPanel(true) }), React.createElement(AuditList, null)), panel && /* @__PURE__ */ React.createElement(Modal, { title: "Notifikasi", onClose: () => setPanel(null) }, /* @__PURE__ */ React.createElement(NotifList, { who: me.id, onOpen: () => setPanel(null) })));
}
function SchoolSummary({ me, onBell }) {
  const { db, today } = useApp();
  const ws0 = weekStart(today);
  const days = [4, 3, 2, 1, 0].map((n) => schoolDayBack(today, n)).filter((d) => d >= ws0 || true);
  const rate = (classId) => {
    let pres = 0, tot = 0;
    days.forEach((d) => {
      const s = sel.attSummary(db, classId, d);
      if (s.saved) {
        pres += s.hadir + s.terlambat;
        tot += s.total;
      }
    });
    return tot ? Math.round(pres / tot * 100) : null;
  };
  const p0 = periodsFor(today)[1];
  const bill = sel.billSummary(db, p0, today);
  const weeks = [ws0, addDays(ws0, -7), addDays(ws0, -14)];
  const approvedOf = (cid) => weeks.filter((w) => db.reports.some((r) => r.classId === cid && r.weekStart === w && isApproved(r))).length;
  const consentCount = { yes: STUDENTS.filter((s) => photoOk(db, s.id)).length, open: STUDENTS.filter((s) => !consentAnswered(db, s.id)).length };
  const allRate = (() => {
    const r = CLASSES.map((c) => rate(c.id)).filter((x) => x != null);
    return r.length ? Math.round(r.reduce((a, b) => a + b, 0) / r.length) : null;
  })();
  return /* @__PURE__ */ React.createElement("div", { className: "page" }, /* @__PURE__ */ React.createElement(PageHead, { title: "Ringkasan sekolah", sub: `${me.title} \xB7 ${fmtDate(today)}`, who: me.id, onBell }), /* @__PURE__ */ React.createElement("div", { className: "stats" }, /* @__PURE__ */ React.createElement(Stat, { label: "Siswa aktif", value: STUDENTS.length, note: `${CLASSES.length} kelas \xB7 ${TEACHERS.length} guru` }), /* @__PURE__ */ React.createElement(Stat, { label: "Kehadiran 5 hari terakhir", value: allRate != null ? `${allRate}%` : "\u2013", note: "rata-rata semua kelas" }), /* @__PURE__ */ React.createElement(Stat, { label: "SPP terkumpul", value: `${Math.round(bill.collected / bill.expected * 100)}%`, note: `${periodName(p0)} \xB7 ${fmtRp(bill.collected)}` }), /* @__PURE__ */ React.createElement(Stat, { label: "Pendaftar Open House", value: db.leads.length, note: "dari halaman publik" }), React.createElement(Stat, { label: "Izin foto internal", value: `${consentCount.yes}/${STUDENTS.length}`, note: consentCount.open ? `${consentCount.open} belum dijawab` : "semua sudah dijawab" })), /* @__PURE__ */ React.createElement("section", { className: "card flush" }, /* @__PURE__ */ React.createElement("h2", { className: "card-title" }, "Per kelas"), /* @__PURE__ */ React.createElement("div", { className: "table-wrap" }, /* @__PURE__ */ React.createElement("table", { className: "table" }, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", null, "Kelas"), /* @__PURE__ */ React.createElement("th", null, "Siswa"), /* @__PURE__ */ React.createElement("th", null, "Kehadiran 5 hari"), /* @__PURE__ */ React.createElement("th", null, "Laporan disetujui (3 minggu)"), /* @__PURE__ */ React.createElement("th", null, "SPP ", periodName(p0).split(" ")[0], " lunas"))), /* @__PURE__ */ React.createElement("tbody", null, CLASSES.map((c) => {
    const kids = studentsIn(c.id);
    const paid = kids.filter((s) => billStatus(db.bills, p0, s.id, today).k === "paid").length;
    const r = rate(c.id);
    return /* @__PURE__ */ React.createElement("tr", { key: c.id }, /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement("strong", null, c.name), /* @__PURE__ */ React.createElement("br", null), /* @__PURE__ */ React.createElement("span", { className: "muted small" }, c.level)), /* @__PURE__ */ React.createElement("td", null, kids.length), /* @__PURE__ */ React.createElement("td", null, r != null ? `${r}%` : "\u2013"), /* @__PURE__ */ React.createElement("td", null, approvedOf(c.id), " dari 3"), /* @__PURE__ */ React.createElement("td", null, paid, "/", kids.length));
  }))))), /* @__PURE__ */ React.createElement("p", { className: "callout" }, /* @__PURE__ */ React.createElement(Icon, { name: "lock", size: 16 }), /* @__PURE__ */ React.createElement("span", null, "Manajemen melihat ringkasan tingkat sekolah. Catatan perkembangan per anak, foto, dan persetujuan laporan tetap di guru dan Kepala Sekolah.")));
}

export {
  AdminApp,
  ManagementApp
};
