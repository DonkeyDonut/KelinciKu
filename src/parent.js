/* global React */
import {
  ACCOUNTS,
  AREAS,
  CONSENT_KINDS,
  NOTIF_TOPICS,
  POLICY0,
  addDays,
  areaOf,
  billStatus,
  childrenOf,
  classOf,
  consentAnswered,
  consentOf,
  defaultNotifPrefs,
  fmtDate,
  fmtRel,
  fmtShort,
  fmtStamp,
  fmtTime,
  fmtWeek,
  isWeekend,
  localDay,
  monthName,
  periodName,
  periodsFor,
  photoOk,
  teachersOfParent,
  threadKey,
  weekStart
} from "./data.js";
import {
  ActivityCard,
  ActivityDetail,
  AnnView,
  Avatar,
  BellButton,
  BillPill,
  ConsentPill,
  Empty,
  EventRow,
  Field,
  Icon,
  NotifList,
  PhotoTile,
  Pill,
  ReportView,
  Thread,
  useApp
} from "./ui.js";
import {
  OUT_STATUS,
  sel
} from "./store.js";
import {
  PDF_MESSAGES,
  downloadArchivePdf,
  downloadReportPdf,
  fmtSize
} from "./pdf.js";

var { useState: useState3, useEffect: useEffect3 } = React;
var greeting = () => {
  const h = (/* @__PURE__ */ new Date()).getHours();
  return h < 11 ? "Selamat pagi" : h < 15 ? "Selamat siang" : h < 18 ? "Selamat sore" : "Selamat malam";
};
var TABS = [
  { id: "home", name: "Beranda", icon: "home" },
  { id: "feed", name: "Kegiatan", icon: "image" },
  { id: "reports", name: "Laporan", icon: "file" },
  { id: "msg", name: "Pesan", icon: "message" }
];
var childKey = (pid) => `kelinciku-anak-${pid}`;
var joinNames = (arr) => arr.length < 2 ? arr.join("") : `${arr.slice(0, -1).join(", ")} dan ${arr[arr.length - 1]}`;
function ParentApp({ me }) {
  const { db, go } = useApp();
  const kids = childrenOf(me.id);
  const [childId, setChildIdRaw] = useState3(() => {
    try {
      const v = localStorage.getItem(childKey(me.id));
      if (kids.some((k) => k.id === v)) return v;
    } catch (e) {
    }
    return kids[0] ? kids[0].id : null;
  });
  const setChildId = (id) => {
    setChildIdRaw(id);
    try {
      localStorage.setItem(childKey(me.id), id);
    } catch (e) {
    }
  };
  const [tab, setTab] = useState3("home");
  const [sub, setSub] = useState3(null);
  const [seg, setSeg] = useState3("weekly");
  const [guide, setGuide] = useState3(() => !(db.onboarded || {})[me.id]);
  useEffect3(() => {
    try {
      window.scrollTo(0, 0);
    } catch (e) {
    }
  }, [tab, sub && sub.type, sub && sub.id, guide]);
  // Akun tanpa anak terhubung (misalnya setelah admin mengoreksi data): tampilkan penjelasan, bukan data anak lain.
  if (!kids.length) return React.createElement("div", { className: "p-wrap" }, React.createElement("div", { className: "p-col" }, React.createElement("main", { className: "p-main" }, React.createElement("div", { className: "p-screen" },
    React.createElement("h1", { className: "h1" }, "Halo, ", me.call),
    React.createElement(Empty, { icon: "users", title: "Belum ada anak yang terhubung ke akun ini" }, "Hubungi admin sekolah agar akun Ayah/Bunda dihubungkan dengan data anak yang benar."),
    React.createElement("button", { className: "btn btn-ghost btn-block", onClick: () => go("login") }, "Keluar")))));
  const child = kids.find((k) => k.id === childId) || kids[0];
  const cls = classOf(child.classId);
  if (guide) return React.createElement(Onboarding, { me, kids, onDone: () => setGuide(false) });
  const nav = (t) => {
    setTab(t);
    setSub(null);
  };
  const childInClass = (classId) => kids.find((k) => k.classId === classId);
  const openLink = (l) => {
    if (l.sid && kids.some((k) => k.id === l.sid)) setChildId(l.sid);
    if (l.kind === "report") {
      const r = db.reports.find((x) => x.id === l.id);
      if (r && !l.sid) {
        const k = childInClass(r.classId);
        if (k) setChildId(k.id);
      }
      setTab("reports");
      setSeg("weekly");
      setSub({ type: "report", id: l.id });
    } else if (l.kind === "obs") {
      setTab("reports");
      setSeg("notes");
      setSub(null);
    } else if (l.kind === "activity") {
      const a = db.activities.find((x) => x.id === l.id);
      if (a) {
        const k = childInClass(a.classId);
        if (k) setChildId(k.id);
      }
      setTab("feed");
      setSub({ type: "activity", id: l.id });
    } else if (l.kind === "ann") setSub({ type: "ann", id: l.id });
    else if (l.kind === "thread") {
      setTab("msg");
      setSub({ type: "thread", id: l.id.split("_")[1] });
    } else if (l.kind === "bill") {
      setTab("me");
      setSub(null);
    } else if (l.kind === "consent") setSub({ type: "consent" });
    else {
      setTab("home");
      setSub(null);
    }
  };
  const msgUnread = teachersOfParent(me.id).reduce((n, t) => n + sel.threadUnread(db.threads[threadKey(me.id, t)], "p"), 0);
  const p = { me, kids, child, cls, setChildId, setSub, nav, openLink, seg, setSeg, replayGuide: () => setGuide(true) };
  let screen;
  if (sub) {
    if (sub.type === "notifs") screen = /* @__PURE__ */ React.createElement(SubScreen, { title: "Notifikasi", onBack: () => setSub(null) }, /* @__PURE__ */ React.createElement(NotifList, { who: me.id, onOpen: openLink }), /* @__PURE__ */ React.createElement("button", { className: "btn btn-ghost btn-block", onClick: () => setSub({ type: "notifset" }) }, /* @__PURE__ */ React.createElement(Icon, { name: "chat", size: 18 }), " Atur WhatsApp dan email"));
    else if (sub.type === "notifset") screen = /* @__PURE__ */ React.createElement(NotifSettings, { ...p });
    else if (sub.type === "privacy") screen = React.createElement(SubScreen, { title: "Komitmen privasi", onBack: () => setSub(null) }, React.createElement(PrivacyCommitment, { onConsent: () => setSub({ type: "consent" }) }));
    else if (sub.type === "consent") screen = React.createElement(ConsentScreen, { ...p });
    else if (sub.type === "anns") screen = /* @__PURE__ */ React.createElement(Announcements, { ...p });
    else if (sub.type === "ann") screen = /* @__PURE__ */ React.createElement(AnnDetail, { ...p, id: sub.id });
    else if (sub.type === "activity") {
      const a = db.activities.find((x) => x.id === sub.id && kids.some((k) => k.classId === x.classId));
      screen = /* @__PURE__ */ React.createElement(SubScreen, { title: "Kegiatan", onBack: () => setSub(null) }, a ? /* @__PURE__ */ React.createElement(ActivityDetail, { a, photoNote: photoOk(db, child.id) ? "" : `Foto kelas tidak menampilkan ${child.nick}, sesuai pilihan Ayah/Bunda.` }) : /* @__PURE__ */ React.createElement(Empty, { title: "Kegiatan tidak ditemukan" }));
    } else if (sub.type === "report") {
      // Hanya laporan yang sudah terbit, dari kelas anak yang sedang dipilih.
      const r = db.reports.find((x) => x.id === sub.id && x.classId === child.classId && x.status === "published");
      screen = /* @__PURE__ */ React.createElement(SubScreen, { title: "Laporan Mingguan", onBack: () => setSub(null) }, r ? /* @__PURE__ */ React.createElement(ReportView, { r, child, actions: /* @__PURE__ */ React.createElement(PdfButton, { me, r, child, block: true }) }) : /* @__PURE__ */ React.createElement(Empty, { title: "Laporan tidak ditemukan" }, "Laporan ini bukan untuk anak yang sedang dipilih, atau belum diterbitkan."));
    } else if (sub.type === "thread") screen = /* @__PURE__ */ React.createElement(ThreadScreen, { ...p, teacherId: sub.id, initial: sub.initial });
  } else if (tab === "home") screen = /* @__PURE__ */ React.createElement(Home, { ...p });
  else if (tab === "feed") screen = /* @__PURE__ */ React.createElement(Feed, { ...p });
  else if (tab === "reports") screen = /* @__PURE__ */ React.createElement(Reports, { ...p });
  else if (tab === "msg") screen = /* @__PURE__ */ React.createElement(Messages, { ...p });
  else screen = /* @__PURE__ */ React.createElement(Profile, { ...p });
  return /* @__PURE__ */ React.createElement("div", { className: "p-wrap" }, /* @__PURE__ */ React.createElement("div", { className: "p-col" }, /* @__PURE__ */ React.createElement("main", { className: "p-main" }, screen), /* @__PURE__ */ React.createElement("nav", { className: "b-nav", "aria-label": "Navigasi orang tua" }, TABS.map((t) => /* @__PURE__ */ React.createElement("button", { key: t.id, className: tab === t.id ? "on" : "", "aria-current": tab === t.id ? "page" : void 0, onClick: () => nav(t.id) }, /* @__PURE__ */ React.createElement("span", { className: "b-ico" }, /* @__PURE__ */ React.createElement(Icon, { name: t.icon, size: 22 }), t.id === "msg" && msgUnread > 0 && /* @__PURE__ */ React.createElement("span", { className: "badge" }, msgUnread)), /* @__PURE__ */ React.createElement("span", null, t.name))))));
}
var dlKey = (r, child) => `${r.id}|${child.id}`;
function PdfButton({ me, r, child, block, small }) {
  const { db, act, toast } = useApp();
  const [busy, setBusy] = useState3(false);
  const when = me && ((db.downloads || {})[me.id] || {})[dlKey(r, child)];
  const run = async (e) => {
    e.stopPropagation();
    if (busy) return;
    setBusy(true);
    const out = await downloadReportPdf({ r, child, db });
    setBusy(false);
    if (out.res === "saved" && me) act.markDownloaded(me.id, dlKey(r, child));
    toast((PDF_MESSAGES[out.res] || PDF_MESSAGES.error) + (out.size && out.res === "saved" ? ` Ukuran ${fmtSize(out.size)}.` : ""));
  };
  return /* @__PURE__ */ React.createElement("button", { className: `btn ${small ? "btn-ghost btn-sm" : "btn-primary"} ${block ? "btn-block" : ""}`, onClick: run, disabled: busy, "aria-label": `Unduh PDF laporan ${child.nick} ${fmtWeek(r.weekStart)}${when ? ", sudah pernah diunduh" : ""}` }, /* @__PURE__ */ React.createElement(Icon, { name: small && when ? "check" : "download", size: small ? 16 : 18 }), " ", busy ? "Menyiapkan PDF…" : small ? when ? "Unduh lagi" : "Unduh PDF" : "Unduh laporan (PDF)");
}
function ChildSwitch({ kids, child, setChildId }) {
  if (kids.length < 2) return null;
  return /* @__PURE__ */ React.createElement("div", { className: "kid-switch", role: "group", "aria-label": "Pilih anak" }, kids.map((k) => /* @__PURE__ */ React.createElement("button", { key: k.id, className: k.id === child.id ? "on" : "", "aria-pressed": k.id === child.id, onClick: () => setChildId(k.id) }, /* @__PURE__ */ React.createElement(Avatar, { name: k.name, size: 30, tone: k.id === child.id ? "terra" : "sage" }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, k.nick), /* @__PURE__ */ React.createElement("i", null, classOf(k.classId).name)))));
}
function SubScreen({ title, onBack, children }) {
  return /* @__PURE__ */ React.createElement("div", { className: "p-screen" }, /* @__PURE__ */ React.createElement("header", { className: "p-sub-head" }, /* @__PURE__ */ React.createElement("button", { className: "icon-btn", onClick: onBack, "aria-label": "Kembali" }, /* @__PURE__ */ React.createElement(Icon, { name: "chevL" })), /* @__PURE__ */ React.createElement("h1", { className: "h3" }, title), /* @__PURE__ */ React.createElement("span", { className: "p-sub-right" })), children);
}
function HeadActions({ me, setSub, nav }) {
  const h = React.createElement;
  return h("div", { className: "head-actions" }, h(BellButton, { who: me.id, onClick: () => setSub({ type: "notifs" }) }), nav && h("button", { className: "icon-btn has-label", onClick: () => nav("me") }, h(Icon, { name: "user", size: 18 }), h("span", { className: "ib-label" }, "Akun")));
}
var TabHead = ({ title, me, setSub, nav }) => /* @__PURE__ */ React.createElement("header", { className: "p-top" }, /* @__PURE__ */ React.createElement("h1", { className: "h1" }, title), /* @__PURE__ */ React.createElement(HeadActions, { me, setSub, nav }));
function Home({ me, kids, child, cls, setChildId, setSub, nav, setSeg }) {
  const { db, today } = useApp();
  const h = React.createElement;
  const rec = (db.attendance[today] || {})[child.id];
  const saved = db.attSaved[`${today}|${cls.id}`];
  const status = isWeekend(today) ? { tone: "neutral", icon: "calendar", title: "Hari ini libur", sub: "Tidak ada sekolah pada akhir pekan." } : !rec ? { tone: "neutral", icon: "clock", title: `${child.nick} belum diabsen`, sub: "Guru biasanya mencatat sebelum pukul 08.00." } : rec.s === "hadir" ? { tone: "ok", icon: "check", title: `${child.nick} sudah di sekolah`, sub: `Dicatat pukul ${saved ? fmtTime(saved.at) : ""} oleh ${ACCOUNTS[saved ? saved.by : cls.waliId].call}` } : rec.s === "terlambat" ? { tone: "warn", icon: "clock", title: `${child.nick} sudah di sekolah, datang terlambat`, sub: rec.note || "" } : { tone: "bad", icon: "x", title: `${child.nick} tidak masuk hari ini`, sub: rec.note ? `Keterangan: ${rec.note}` : "" };
  const latest = sel.classActivities(db, cls.id)[0];
  const classIds = kids.map((k) => k.classId);
  const read = db.annRead[me.id] || [];
  const news = sel.announcementsFor(db, classIds).filter((a) => !read.includes(a.id) && !a.eventDate);
  const events = sel.upcoming(db, classIds, today).filter((a) => a.eventDate <= addDays(today, 14));
  const important = news[0] || events[0];
  const report = sel.classReports(db, cls.id, true)[0];
  const unanswered = kids.filter((k) => !consentAnswered(db, k.id));
  return h("div", { className: "p-screen home" },
    h("header", { className: "p-top" }, h("div", null, h("p", { className: "muted" }, greeting()), h("h1", { className: "h1" }, "Halo, ", me.call, "!")), h(HeadActions, { me, setSub, nav })),
    kids.length > 1 ? h(ChildSwitch, { kids, child, setChildId }) : h("div", { className: "kid-solo" }, h(Avatar, { name: child.name, size: 40, tone: "terra" }), h("span", null, h("strong", null, child.name), h("i", null, cls.name, " \xB7 ", child.age))),
    unanswered.length > 0 && h("button", { className: "card row row-btn consent-nudge", onClick: () => setSub({ type: "consent" }) },
      h("span", { className: "row-ico warn" }, h(Icon, { name: "camera", size: 18 })),
      h("span", { className: "row-main" }, h("strong", null, "Mohon isi persetujuan foto untuk ", joinNames(unanswered.map((k) => k.nick))), h("span", { className: "muted" }, "Sampai diisi, guru tidak mengunggah foto yang menampilkan anak. Laporan tetap lengkap.")),
      h(Icon, { name: "chevR", size: 18 })),
    h("section", { className: "stack-s" },
      h("h2", { className: "q" }, "Kehadiran hari ini"),
      h("div", { className: `card att-hero att-${status.tone}`, role: "status" },
        h("span", { className: "att-hero-ico" }, h(Icon, { name: status.icon, size: 26 })),
        h("div", { className: "att-hero-main" }, h("strong", null, status.title), status.sub && h("span", null, status.sub), h("span", { className: "att-hero-date" }, fmtDate(today))))),
    h("section", { className: "stack-s" },
      h("h2", { className: "q" }, latest && latest.date === today ? "Kegiatan hari ini" : "Kegiatan terakhir di kelas"),
      latest ? h("button", { className: "card act-teaser", onClick: () => setSub({ type: "activity", id: latest.id }) },
        h(PhotoTile, { src: latest.photo, cat: latest.cat, ratio: "1 / 1", tag: false, className: "act-teaser-photo" }),
        h("span", { className: "act-teaser-body" },
          h("span", { className: "kicker" }, fmtRel(latest.date), " \xB7 ", cls.name),
          h("strong", null, latest.title),
          h("span", { className: "muted clamp-2" }, latest.desc),
          h("span", { className: "more" }, "Lihat detail kegiatan", h(Icon, { name: "chevR", size: 16 })))) : h(Empty, { icon: "image", title: "Belum ada kegiatan" }, "Kegiatan kelas akan muncul di sini.")),
    important ? h("section", { className: "stack-s" },
      h("div", { className: "sec-head" }, h("h2", { className: "q" }, "Perlu diketahui"), h("button", { className: "link", onClick: () => setSub({ type: "anns" }) }, "Semua pengumuman")),
      h("div", { className: "card flush" }, important.eventDate ? h(EventRow, { a: important, onOpen: () => setSub({ type: "ann", id: important.id }) }) : h("button", { className: "row row-btn", onClick: () => setSub({ type: "ann", id: important.id }) }, h("span", { className: "row-ico warn" }, h(Icon, { name: "megaphone", size: 18 })), h("span", { className: "row-main" }, h("strong", null, important.title), h("span", { className: "muted clamp-2" }, important.body)), h(Pill, { tone: "warn" }, "Baru")))) : h("p", { className: "quiet-line" }, h(Icon, { name: "check", size: 16 }), " Tidak ada pengumuman baru. ", h("button", { className: "link", onClick: () => setSub({ type: "anns" }) }, "Lihat semua")),
    report && h("button", { className: "card row row-btn", onClick: () => setSub({ type: "report", id: report.id }) },
      h("span", { className: "row-ico" }, h(Icon, { name: "file", size: 18 })),
      h("span", { className: "row-main" }, h("strong", null, "Laporan mingguan terbaru"), h("span", { className: "muted" }, report.theme, " \xB7 ", fmtWeek(report.weekStart))),
      h("span", { className: "btn btn-ghost btn-sm" }, "Buka")));
}
function Feed({ me, kids, child, cls, setChildId, setSub, nav }) {
  const { db } = useApp();
  const acts = sel.classActivities(db, cls.id);
  return /* @__PURE__ */ React.createElement("div", { className: "p-screen" }, /* @__PURE__ */ React.createElement(TabHead, { title: "Kegiatan", me, setSub, nav }), /* @__PURE__ */ React.createElement(ChildSwitch, { kids, child, setChildId }), /* @__PURE__ */ React.createElement("p", { className: "muted" }, "Kegiatan ", cls.name, ", terbaru di atas."), !photoOk(db, child.id) && /* @__PURE__ */ React.createElement("p", { className: "callout" }, /* @__PURE__ */ React.createElement(Icon, { name: "lock", size: 16 }), /* @__PURE__ */ React.createElement("span", null, "Foto kelas tidak menampilkan ", child.nick, ", sesuai pilihan Ayah/Bunda.")), /* @__PURE__ */ React.createElement("div", { className: "stack" }, acts.map((a) => /* @__PURE__ */ React.createElement(ActivityCard, { key: a.id, a, onOpen: (x) => setSub({ type: "activity", id: x.id }) })), !acts.length && /* @__PURE__ */ React.createElement(Empty, { icon: "image", title: "Belum ada kegiatan" })));
}
// Semester mengikuti tahun ajaran: Juli-Desember dan Januari-Juni.
var semesterOf = (ws) => {
  const y = Number(ws.slice(0, 4)), m = Number(ws.slice(5, 7));
  return m >= 7 ? { id: `${y}-1`, name: `Semester 1 \xB7 Juli–Desember ${y}`, year: `${y}/${y + 1}` } : { id: `${y - 1}-2`, name: `Semester 2 \xB7 Januari–Juni ${y}`, year: `${y - 1}/${y}` };
};
var EST_TEXT = 5e3, EST_PHOTO = 9e4, SPLIT_AT = 8 * 1048576;
var estSize = (db, reports, child) => reports.reduce((n, r) => n + EST_TEXT + (photoOk(db, child.id) ? (r.photos || []).filter((p) => p.src).length * EST_PHOTO : 0), 0);
function Reports({ me, kids, child, cls, setChildId, setSub, seg, setSeg, nav }) {
  const { db, today } = useApp();
  const h = React.createElement;
  const reports = sel.classReports(db, cls.id, true);
  const ws0 = weekStart(today);
  const [latest, ...older] = reports;
  const tab = (id, label) => h("button", { role: "tab", "aria-selected": seg === id, className: seg === id ? "on" : "", onClick: () => setSeg(id) }, label);
  return h("div", { className: "p-screen" },
    h(TabHead, { title: "Laporan", me, setSub, nav }),
    h(ChildSwitch, { kids, child, setChildId }),
    h("div", { className: "seg", role: "tablist" }, tab("weekly", "Terbaru"), tab("archive", "Arsip"), tab("notes", "Catatan guru")),
    seg === "weekly" ? h("div", { className: "stack" },
      latest ? h("section", { className: "card report-hero" },
        h("span", { className: "kicker" }, latest.weekStart === ws0 ? "Laporan minggu ini" : "Laporan terbaru"),
        h("h2", { className: "h2" }, latest.theme),
        h("p", { className: "muted" }, fmtWeek(latest.weekStart), " \xB7 ", child.nick, ", ", cls.name),
        h(PdfButton, { me, r: latest, child, block: true }),
        h("button", { className: "btn btn-ghost btn-block", onClick: () => setSub({ type: "report", id: latest.id }) }, h(Icon, { name: "eye", size: 18 }), " Baca di aplikasi"),
        h("p", { className: "hint" }, "File PDF tersimpan di HP dan bisa dikirim lewat WhatsApp atau dicetak.", photoOk(db, child.id) ? "" : ` Laporan ${child.nick} tanpa foto, sesuai pilihan Ayah/Bunda.`)) : h(Empty, { icon: "file", title: "Belum ada laporan" }, "Laporan dikirim setiap Jumat setelah diperiksa kepala sekolah."),
      older.length > 0 && h("section", { className: "stack-s" }, h("h2", { className: "h3" }, "Laporan sebelumnya"), h("div", { className: "card flush" }, h("ul", { className: "list" }, older.slice(0, 3).map((r) => h(ReportRow, { key: r.id, me, r, child, setSub })))), h("button", { className: "btn btn-ghost btn-block", onClick: () => setSeg("archive") }, h(Icon, { name: "calendar", size: 18 }), ` Lihat semua ${reports.length} laporan per bulan`)),
      h("p", { className: "hint" }, "Laporan baru dikirim setiap Jumat setelah diperiksa kepala sekolah.")) : seg === "archive" ? h(Archive, { me, child, reports, setSub }) : h(Notes, { child }));
}
function ReportRow({ me, r, child, setSub }) {
  const { db } = useApp();
  const when = ((db.downloads || {})[me.id] || {})[dlKey(r, child)];
  return React.createElement("li", { className: "row" },
    React.createElement("button", { className: "row-main row-link", onClick: () => setSub({ type: "report", id: r.id }) }, React.createElement("strong", null, r.theme), React.createElement("span", { className: "muted" }, fmtWeek(r.weekStart), when ? ` \xB7 diunduh ${fmtShort(localDay(when))}` : "")),
    React.createElement(PdfButton, { me, r, child, small: true }));
}
function ArchiveButton({ me, child, reports, file, label, children, primary }) {
  const { db, act, toast } = useApp();
  const [busy, setBusy] = useState3(false);
  const run = async () => {
    if (busy) return;
    setBusy(true);
    const out = await downloadArchivePdf({ reports, child, db, label, file });
    setBusy(false);
    if (out.res === "saved") reports.forEach((r) => act.markDownloaded(me.id, dlKey(r, child)));
    toast((PDF_MESSAGES[out.res] || PDF_MESSAGES.error) + (out.size && out.res === "saved" ? ` ${reports.length} laporan, ${fmtSize(out.size)}.` : ""));
  };
  return React.createElement("button", { className: `btn ${primary ? "btn-primary" : "btn-ghost"} btn-sm`, onClick: run, disabled: busy || !reports.length }, React.createElement(Icon, { name: "download", size: 16 }), " ", busy ? "Menyiapkan…" : children);
}
function Archive({ me, child, reports, setSub }) {
  const { db } = useApp();
  const h = React.createElement;
  if (!reports.length) return h(Empty, { icon: "file", title: "Arsip masih kosong" }, "Laporan yang sudah terbit akan tersusun per bulan di sini.");
  const months = [];
  reports.forEach((r) => {
    const key = r.weekStart.slice(0, 7);
    let m = months.find((x) => x.key === key);
    if (!m) months.push(m = { key, name: `${monthName(r.weekStart)} ${r.weekStart.slice(0, 4)}`, list: [] });
    m.list.push(r);
  });
  const sems = [];
  reports.forEach((r) => {
    const s = semesterOf(r.weekStart);
    let x = sems.find((y) => y.id === s.id);
    if (!x) sems.push(x = { ...s, list: [] });
    x.list.push(r);
  });
  const year = sems[0].year;
  const yearList = reports.filter((r) => semesterOf(r.weekStart).year === year);
  const yearSize = estSize(db, yearList, child);
  const dl = (db.downloads || {})[me.id] || {};
  const done = reports.filter((r) => dl[dlKey(r, child)]).length;
  return h("div", { className: "stack" },
    h("section", { className: "card stack-s" },
      h("div", { className: "row-between" }, h("h2", { className: "h3" }, "Arsip tahun ajaran ", year), h(Pill, { tone: done === reports.length ? "ok" : "neutral", icon: done ? "check" : void 0 }, done, " dari ", reports.length, " sudah diunduh")),
      h("p", { className: "muted small" }, "Untuk dokumen pendukung saat masuk SD, unduh per semester. File setahun dibagi per semester agar tidak terlalu besar untuk dikirim lewat WhatsApp atau email."),
      h("ul", { className: "list sem-list" }, sems.map((s) => h("li", { className: "row", key: s.id }, h("span", { className: "row-main" }, h("strong", null, s.name), h("span", { className: "muted" }, s.list.length, " laporan \xB7 perkiraan ", fmtSize(estSize(db, s.list, child)))), h(ArchiveButton, { me, child, reports: s.list, file: `Semester-${s.id}`, label: s.name, primary: true }, "Unduh semester")))),
      yearSize < SPLIT_AT && sems.length > 1 ? h(ArchiveButton, { me, child, reports: yearList, file: `Tahun-${year.replace("/", "-")}`, label: `Tahun ajaran ${year}` }, "Unduh setahun dalam satu file") : h("p", { className: "hint" }, sems.length > 1 ? "Arsip setahun terlalu besar untuk satu file, jadi dibagi per semester." : "Semester berikutnya akan muncul di sini setelah laporannya terbit.")),
    months.map((m, i) => h("details", { className: "card flush month", key: m.key, open: i === 0 },
      h("summary", { className: "month-head" }, h("span", null, h("strong", null, m.name), h("span", { className: "muted small" }, " \xB7 ", m.list.length, " laporan")), h(Icon, { name: "chevD", size: 16 })),
      h("ul", { className: "list" }, m.list.map((r) => h(ReportRow, { key: r.id, me, r, child, setSub }))),
      h("div", { className: "pad row-between" }, h("span", { className: "muted small" }, "Gabungkan ", m.list.length, " laporan ", m.name, " dalam satu PDF"), h(ArchiveButton, { me, child, reports: m.list, file: m.key, label: m.name }, "Unduh bulan ini")))),
    h("p", { className: "hint" }, "Tanda “diunduh” membantu Ayah/Bunda tahu laporan mana yang sudah tersimpan. Tanda ini hanya tersimpan di perangkat ini."));
}
function Notes({ child }) {
  const { db, today } = useApp();
  const [area, setArea] = useState3("all");
  const obs = sel.childObservations(db, child.id);
  const shown = obs.filter((o) => area === "all" || o.area === area);
  const month = obs.filter((o) => o.date.slice(0, 7) === today.slice(0, 7)).length;
  return /* @__PURE__ */ React.createElement("div", { className: "stack" }, /* @__PURE__ */ React.createElement("p", { className: "muted" }, month ? `${month} catatan tentang ${child.nick} bulan ${monthName(today)}.` : `Belum ada catatan bulan ${monthName(today)}.`, " Catatan ini bukan nilai dan bukan perbandingan dengan anak lain."), /* @__PURE__ */ React.createElement("div", { className: "chips", role: "group", "aria-label": "Pilih area" }, [{ id: "all", short: "Semua" }, ...AREAS].map((a) => /* @__PURE__ */ React.createElement("button", { key: a.id, className: `chip ${area === a.id ? "on" : ""}`, "aria-pressed": area === a.id, onClick: () => setArea(a.id) }, a.short))), shown.length ? /* @__PURE__ */ React.createElement("ol", { className: "timeline" }, shown.slice(0, 40).map((o) => /* @__PURE__ */ React.createElement("li", { key: o.id }, /* @__PURE__ */ React.createElement("div", { className: "tl-date" }, fmtRel(o.date)), /* @__PURE__ */ React.createElement("div", { className: "card tl-card" }, /* @__PURE__ */ React.createElement("div", { className: "tags" }, /* @__PURE__ */ React.createElement(Pill, { tone: "info" }, areaOf(o.area).short), o.milestone && /* @__PURE__ */ React.createElement(Pill, { tone: "sun", icon: "star" }, o.milestone)), /* @__PURE__ */ React.createElement("p", null, o.text), o.photo && /* @__PURE__ */ React.createElement(PhotoTile, { src: o.photo, cat: "seni", ratio: "4 / 3", alt: "Foto pendukung" }), /* @__PURE__ */ React.createElement("p", { className: "muted small" }, ACCOUNTS[o.teacherId].call))))) : /* @__PURE__ */ React.createElement(Empty, { icon: "sprout", title: "Belum ada catatan di area ini" }));
}
function Messages({ me, setSub, nav }) {
  const { db } = useApp();
  const kids = childrenOf(me.id);
  return /* @__PURE__ */ React.createElement("div", { className: "p-screen" }, /* @__PURE__ */ React.createElement(TabHead, { title: "Pesan", me, setSub, nav }), /* @__PURE__ */ React.createElement("div", { className: "card flush" }, /* @__PURE__ */ React.createElement("ul", { className: "list" }, teachersOfParent(me.id).map((tid) => {
    const t = ACCOUNTS[tid];
    const th = db.threads[threadKey(me.id, tid)];
    const last = th && th.msgs[th.msgs.length - 1];
    const n = sel.threadUnread(th, "p");
    const of = kids.filter((k) => classOf(k.classId).teacherIds.includes(tid)).map((k) => k.nick).join(", ");
    return /* @__PURE__ */ React.createElement("li", { key: tid }, /* @__PURE__ */ React.createElement("button", { className: "row row-btn", onClick: () => setSub({ type: "thread", id: tid }) }, /* @__PURE__ */ React.createElement(Avatar, { name: t.name }), /* @__PURE__ */ React.createElement("span", { className: "row-main" }, /* @__PURE__ */ React.createElement("strong", null, t.call), /* @__PURE__ */ React.createElement("span", { className: "muted small" }, "Guru ", of), /* @__PURE__ */ React.createElement("span", { className: `clamp-1 ${n ? "" : "muted"}` }, last ? `${last.from === "p" ? "Anda: " : ""}${last.text}` : "Mulai percakapan")), /* @__PURE__ */ React.createElement("span", { className: "row-meta" }, last && fmtStamp(last.at), n > 0 && /* @__PURE__ */ React.createElement("span", { className: "badge inline" }, n))));
  }))), /* @__PURE__ */ React.createElement("p", { className: "hint" }, "Guru membalas pada hari sekolah, 07.30–15.00."));
}
function ThreadScreen({ me, teacherId, setSub, initial }) {
  const t = ACCOUNTS[teacherId];
  return /* @__PURE__ */ React.createElement("div", { className: "p-screen thread-screen" }, /* @__PURE__ */ React.createElement("header", { className: "p-sub-head" }, /* @__PURE__ */ React.createElement("button", { className: "icon-btn", onClick: () => setSub(null), "aria-label": "Kembali" }, /* @__PURE__ */ React.createElement(Icon, { name: "chevL" })), /* @__PURE__ */ React.createElement("h1", { className: "h3" }, t.call), /* @__PURE__ */ React.createElement("span", { className: "p-sub-right" })), /* @__PURE__ */ React.createElement("div", { className: "card contact" }, /* @__PURE__ */ React.createElement(Avatar, { name: t.name, size: 44 }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, t.name), /* @__PURE__ */ React.createElement("span", { className: "muted" }, t.title))), /* @__PURE__ */ React.createElement(Thread, { parentId: me.id, teacherId, side: "p", initial }));
}
function Announcements({ me, kids, setSub }) {
  const { db, today } = useApp();
  const classIds = kids.map((k) => k.classId);
  const anns = sel.announcementsFor(db, classIds);
  const read = db.annRead[me.id] || [];
  const events = sel.upcoming(db, classIds, today);
  return /* @__PURE__ */ React.createElement(SubScreen, { title: "Pengumuman", onBack: () => setSub(null) }, events.length > 0 && /* @__PURE__ */ React.createElement("section", { className: "stack-s" }, /* @__PURE__ */ React.createElement("h2", { className: "h3" }, "Acara"), /* @__PURE__ */ React.createElement("div", { className: "card flush" }, /* @__PURE__ */ React.createElement("ul", { className: "list" }, events.map((a) => /* @__PURE__ */ React.createElement("li", { key: a.id }, /* @__PURE__ */ React.createElement(EventRow, { a, onOpen: () => setSub({ type: "ann", id: a.id }) })))))), /* @__PURE__ */ React.createElement("section", { className: "stack-s" }, /* @__PURE__ */ React.createElement("h2", { className: "h3" }, "Semua pengumuman"), /* @__PURE__ */ React.createElement("div", { className: "card flush" }, /* @__PURE__ */ React.createElement("ul", { className: "list" }, anns.map((a) => /* @__PURE__ */ React.createElement("li", { key: a.id }, /* @__PURE__ */ React.createElement("button", { className: `row row-btn notif ${read.includes(a.id) ? "" : "unread"}`, onClick: () => setSub({ type: "ann", id: a.id }) }, /* @__PURE__ */ React.createElement("span", { className: "dot", "aria-hidden": "true" }), /* @__PURE__ */ React.createElement("span", { className: "row-main" }, /* @__PURE__ */ React.createElement("strong", null, a.title), /* @__PURE__ */ React.createElement("span", { className: "muted clamp-1" }, a.body)), /* @__PURE__ */ React.createElement("span", { className: "row-meta" }, fmtShort(a.date)))))))));
}
function AnnDetail({ me, kids, id, setSub }) {
  const { db, act } = useApp();
  const a = sel.announcementsFor(db, kids.map((k) => k.classId)).find((x) => x.id === id);
  useEffect3(() => {
    if (a) act.readAnnouncement(me.id, a.id);
  }, [id]);
  return /* @__PURE__ */ React.createElement(SubScreen, { title: "Pengumuman", onBack: () => setSub({ type: "anns" }) }, a ? /* @__PURE__ */ React.createElement(AnnView, { a }) : /* @__PURE__ */ React.createElement(Empty, { title: "Pengumuman sudah ditarik" }));
}
function Toggle({ on, onClick, label, id }) {
  return /* @__PURE__ */ React.createElement("button", { id, className: `switch ${on ? "on" : ""}`, role: "switch", "aria-checked": on, "aria-label": label, onClick }, /* @__PURE__ */ React.createElement("i", null));
}
function NotifSettings({ me, setSub }) {
  const { db, act, toast } = useApp();
  const h = React.createElement;
  const pref = db.notifPrefs[me.id] || defaultNotifPrefs(false, false);
  const contact = db.contacts[me.id] || {};
  const mine = (db.outbox || []).filter((o) => o.to === me.id).slice(0, 10);
  const set = (patch, msg) => {
    act.setNotifPref(me.id, patch);
    if (msg) toast(msg);
  };
  const topicOn = (t, ch) => !!(pref.topics[t] || {})[ch];
  const STATUS_TONE = { terkirim: "ok", digabung: "neutral", ringkasan: "info", ditunda: "warn" };
  return h(SubScreen, { title: "Notifikasi", onBack: () => setSub(null) },
    h("p", { className: "muted" }, "Kabar baru selalu muncul di lonceng aplikasi. Pilih juga apakah Ayah/Bunda ingin diberi tahu lewat WhatsApp atau email."),
    h("div", { className: "card flush" }, h("ul", { className: "list" },
      h("li", { className: "row" }, h("span", { className: "row-ico ok" }, h(Icon, { name: "chat", size: 18 })), h("span", { className: "row-main" }, h("strong", { id: "lbl-wa" }, "WhatsApp"), h("span", { className: "muted" }, contact.phone || "Nomor belum diisi")), h(Toggle, { on: !!pref.wa, label: "Notifikasi WhatsApp", onClick: () => set({ wa: !pref.wa }, pref.wa ? "WhatsApp dimatikan." : "WhatsApp dinyalakan.") })),
      h("li", { className: "row" }, h("span", { className: "row-ico" }, h(Icon, { name: "mail", size: 18 })), h("span", { className: "row-main" }, h("strong", null, "Email"), h("span", { className: "muted" }, contact.email || "Email belum diisi")), h(Toggle, { on: !!pref.email, label: "Notifikasi email", onClick: () => set({ email: !pref.email }, pref.email ? "Email dimatikan." : "Email dinyalakan.") })))),
    h("p", { className: "hint" }, "Nomor atau email salah? Hubungi admin sekolah untuk mengubahnya."),
    (pref.wa || pref.email) && h("section", { className: "stack-s" },
      h("h2", { className: "h3" }, "Kabar apa saja"),
      h("div", { className: "card flush" }, h("div", { className: "table-wrap" }, h("table", { className: "table notif-matrix" },
        h("thead", null, h("tr", null, h("th", null, "Kabar"), h("th", null, "WhatsApp"), h("th", null, "Email"))),
        h("tbody", null, NOTIF_TOPICS.map((t) => h("tr", { key: t.id }, h("td", null, t.name),
          ["wa", "email"].map((ch) => h("td", { key: ch }, pref[ch] ? h(Toggle, { on: topicOn(t.id, ch), label: `${t.name} lewat ${ch === "wa" ? "WhatsApp" : "email"}`, onClick: () => set({ topics: { [t.id]: { [ch]: !topicOn(t.id, ch) } } }) }) : h("span", { className: "muted small" }, "mati"))))))))),
      h("p", { className: "hint" }, "Kabar yang sama dalam 30 menit digabung, jadi Ayah/Bunda tidak menerima pesan berulang.")),
    pref.email && h(Field, { label: "Cara menerima email", htmlFor: "nt-mode" }, h("select", { id: "nt-mode", className: "input", value: pref.emailMode || "langsung", onChange: (e) => set({ emailMode: e.target.value }, e.target.value === "harian" ? "Email dikumpulkan jadi satu ringkasan harian." : "Email dikirim setiap ada kabar.") }, h("option", { value: "langsung" }, "Setiap ada kabar"), h("option", { value: "harian" }, "Satu ringkasan per hari, pukul 17.00"))),
    pref.wa && h("div", { className: "card row" }, h("span", { className: "row-main" }, h("strong", null, "Jam tenang WhatsApp"), h("span", { className: "muted" }, "Tidak ada pesan pukul 20.00–06.00. Pesan dikirim pagi harinya.")), h(Toggle, { on: !!pref.quiet, label: "Jam tenang WhatsApp", onClick: () => set({ quiet: !pref.quiet }) })),
    h("section", { className: "stack-s" },
      h("h2", { className: "h3" }, "Contoh pesan"),
      h("div", { className: "wa-preview" }, h("div", { className: "wa-bubble" }, h("strong", null, "Kelinciku \xB7 SNIK"), h("p", null, "Laporan mingguan baru sudah tersedia di Kelinciku."), h("span", { className: "wa-link" }, "https://kelinciku.example/b/…"), h("i", null, fmtTime(Date.now())))),
      h("p", { className: "hint" }, "Pesan sengaja dibuat singkat dan umum: tanpa nama anak, foto, atau keterangan sakit dan izin. Isi lengkapnya hanya bisa dibaca setelah masuk ke Kelinciku."),
      h("p", { className: "callout warn" }, h(Icon, { name: "info", size: 16 }), h("span", null, h("strong", null, "Belum terhubung."), " Di prototipe ini WhatsApp dan email hanya disimulasikan. Tidak ada pesan yang benar-benar dikirim. Versi nyata membutuhkan server sekolah, WhatsApp Business API, dan layanan pengirim email."))),
    h("section", { className: "stack-s" },
      h("h2", { className: "h3" }, "Riwayat kiriman (simulasi)"),
      h("div", { className: "card flush" }, h("ul", { className: "list" }, mine.map((o) => h("li", { className: "row", key: o.id }, h("span", { className: "row-ico" }, h(Icon, { name: o.channel === "wa" ? "chat" : "mail", size: 18 })), h("span", { className: "row-main" }, h("strong", { className: "small" }, o.text), h("span", null, h(Pill, { tone: STATUS_TONE[o.status] || "neutral" }, o.channel === "wa" ? "WhatsApp" : "Email", " \xB7 ", OUT_STATUS[o.status] || o.status))), h("span", { className: "row-meta" }, fmtStamp(o.at)))), !mine.length && h("li", { className: "row" }, h("span", { className: "muted" }, "Belum ada kiriman."))))));
}
// ---------- Persetujuan Dokumentasi Anak ----------
var CONSENT_EXPLAIN = (policy) => [
  ["Mengapa sekolah mendokumentasikan kegiatan", "Foto dan catatan membantu guru melihat perkembangan anak dari waktu ke waktu, dan membantu Ayah/Bunda mengetahui apa yang dipelajari anak di sekolah. Dokumentasi ini juga menjadi bagian laporan mingguan."],
  ["Foto atau video seperti apa", "Foto anak saat berkegiatan di kelas (misalnya membatik, bermain angklung, berkebun), foto hasil karya, dan sesekali video pendek. Sekolah tidak memotret anak saat berganti pakaian, di kamar mandi, saat sakit, atau saat sedang sedih."],
  ["Siapa yang bisa melihat", "Dokumentasi internal hanya bisa dilihat di dalam Kelinciku oleh guru kelas, Kepala Sekolah, dan orang tua di kelas yang sama. Foto tidak tampil di halaman publik. Publikasi di luar Kelinciku hanya untuk anak yang orang tuanya memberi izin kedua."],
  ["Bagaimana disimpan dan dijaga", `Di prototipe ini, semua data contoh hanya tersimpan di browser perangkat ini. Cara penyimpanan dan pengamanan untuk versi resmi akan ditetapkan SNIK sebelum aplikasi dipakai. Rencana lama penyimpanan: foto ${policy.retentionPhoto.toLowerCase()}; laporan ${policy.retentionReport.toLowerCase()}.`],
  ["Publikasi di luar sekolah", `Media sosial, brosur, atau situs web sekolah hanya memakai foto anak yang mendapat izin publikasi. ${policy.externalReview}. Nama lengkap anak tidak dicantumkan di publikasi.`],
  ["Mengubah atau menarik persetujuan", `Ayah/Bunda bisa mengubah pilihan kapan saja di halaman ini, dan guru langsung diberi tahu. Perubahan berlaku untuk foto berikutnya. Untuk foto yang sudah terlanjur dipublikasikan, atau pertanyaan lain, hubungi: ${policy.contact}.`]
];
function ConsentChoice({ kind, value, onChange, disabled, name }) {
  const h = React.createElement;
  return h("fieldset", { className: "consent-choice", disabled },
    h("legend", null, h("strong", null, kind.name), h("span", { className: "muted small block" }, kind.desc)),
    h("div", { className: "seg consent-seg", role: "radiogroup", "aria-label": `${kind.name} untuk ${name}` },
      h("button", { type: "button", role: "radio", "aria-checked": value === true, className: value === true ? "on on-yes" : "", onClick: () => onChange(true) }, h(Icon, { name: "check", size: 16 }), " Saya setuju"),
      h("button", { type: "button", role: "radio", "aria-checked": value === false, className: value === false ? "on on-no" : "", onClick: () => onChange(false) }, h(Icon, { name: "x", size: 16 }), " Tidak setuju")));
}
// Formulir dua izin untuk satu anak. Dipakai di layar Persetujuan dan di panduan awal.
function ConsentForm({ me, child, onSaved, compact }) {
  const { db, act, toast } = useApp();
  const h = React.createElement;
  const cur = consentOf(db, child.id);
  const [f, setF] = useState3({ internal: cur.internal, external: cur.external });
  useEffect3(() => setF({ internal: cur.internal, external: cur.external }), [child.id, cur.at]);
  const extBlocked = f.internal === false;
  const val = { internal: f.internal, external: extBlocked ? false : f.external };
  const ready = val.internal !== null && val.external !== null;
  const changed = val.internal !== cur.internal || val.external !== cur.external;
  const save2 = () => {
    act.setConsent(child.id, val, me.id, "Kelinciku");
    toast(`Persetujuan untuk ${child.nick} tersimpan. Guru sudah diberi tahu.`);
    if (onSaved) onSaved();
  };
  return h("div", { className: "stack-s" },
    h(ConsentChoice, { kind: CONSENT_KINDS[0], value: f.internal, name: child.nick, onChange: (v) => setF({ ...f, internal: v }) }),
    h(ConsentChoice, { kind: CONSENT_KINDS[1], value: val.external, name: child.nick, disabled: extBlocked, onChange: (v) => setF({ ...f, external: v }) }),
    extBlocked && h("p", { className: "hint" }, "Karena dokumentasi internal tidak diizinkan, foto ", child.nick, " tidak diambil, sehingga juga tidak bisa dipublikasikan."),
    !compact && h("p", { className: "hint" }, "Pilihan ini bisa diubah kapan saja. Laporan mingguan ", child.nick, " tetap lengkap apa pun pilihannya."),
    h("button", { type: "button", className: "btn btn-primary btn-block", disabled: !ready || !changed && consentAnswered(db, child.id), onClick: save2 }, h(Icon, { name: "check", size: 18 }), consentAnswered(db, child.id) && !changed ? " Tersimpan" : ` Simpan pilihan untuk ${child.nick}`),
    !ready && h("p", { className: "hint center" }, "Pilih setuju atau tidak setuju untuk kedua izin."));
}
var consentLine = (c) => !c.at ? "Belum pernah diisi" : `Terakhir diperbarui ${fmtDate(localDay(c.at))}, ${fmtTime(c.at)} \xB7 ${ACCOUNTS[c.by] ? ACCOUNTS[c.by].call : c.by} \xB7 ${c.source}`;
var yesNo = (v) => v === true ? "Diizinkan" : v === false ? "Tidak diizinkan" : "Belum dijawab";
function ConsentScreen({ me, kids, child, cls, setChildId, setSub }) {
  const { db } = useApp();
  const h = React.createElement;
  const policy = db.policy || POLICY0;
  const c = consentOf(db, child.id);
  const hist = (db.consentLog || []).filter((x) => x.sid === child.id);
  return h(SubScreen, { title: "Persetujuan dokumentasi", onBack: () => setSub(null) },
    h("header", { className: "stack-s" }, h("p", { className: "eyebrow" }, "Persetujuan Dokumentasi Anak"), h("h2", { className: "h2" }, "Foto dan video kegiatan anak"), h("p", { className: "muted" }, "Ada dua izin yang terpisah. Ayah/Bunda boleh menyetujui satu dan menolak yang lain.")),
    h(ChildSwitch, { kids, child, setChildId }),
    h("section", { className: "card stack-s" },
      h("div", { className: "row-between" }, h("strong", null, "Status sekarang: ", child.nick), h(ConsentPill, { c })),
      h("dl", { className: "deflist" }, CONSENT_KINDS.map((k) => h("div", { key: k.id }, h("dt", null, k.name), h("dd", null, yesNo(c[k.id]))))),
      h("p", { className: "hint" }, consentLine(c))),
    h("details", { className: "card explain" }, h("summary", { className: "month-head" }, h("strong", null, "Baca penjelasan sebelum memilih"), h(Icon, { name: "chevD", size: 16 })),
      h("ol", { className: "steps explain-list" }, CONSENT_EXPLAIN(policy).map(([t, b]) => h("li", { key: t }, h("strong", null, t), h("p", { className: "muted" }, b))))),
    h("section", { className: "card stack-s" }, h("h2", { className: "h3" }, "Pilihan untuk ", child.nick), h(ConsentForm, { me, child })),
    h("section", { className: "card stack-s" },
      h("h2", { className: "h3" }, "Ingin bertanya atau menarik persetujuan?"),
      h("p", { className: "muted small" }, "Ayah/Bunda bisa langsung mengubah pilihan di atas. Untuk foto yang sudah dipublikasikan, permintaan penghapusan, atau pertanyaan lain, hubungi sekolah."),
      h("button", { className: "btn btn-ghost btn-block", onClick: () => setSub({ type: "thread", id: cls.waliId, initial: `Selamat pagi, ${ACCOUNTS[cls.waliId].call}. Saya ingin bertanya tentang persetujuan dokumentasi untuk ${child.nick}: ` }) }, h(Icon, { name: "message", size: 18 }), " Kirim pesan ke ", ACCOUNTS[cls.waliId].call),
      h("p", { className: "hint" }, "Kontak privasi sekolah: ", policy.contact, ".")),
    hist.length > 0 && h("section", { className: "stack-s" }, h("h2", { className: "h3" }, "Riwayat persetujuan ", child.nick), h("div", { className: "card flush" }, h("ul", { className: "list" }, hist.map((x) => h("li", { className: "row", key: x.id }, h("span", { className: "row-main" }, h("strong", null, "Internal: ", yesNo(x.internal).toLowerCase(), " \xB7 Publikasi: ", yesNo(x.external).toLowerCase()), h("span", { className: "muted small" }, fmtDate(localDay(x.at)), ", ", fmtTime(x.at), " \xB7 ", ACCOUNTS[x.by] ? ACCOUNTS[x.by].call : x.by, " \xB7 ", x.source))))))),
    h("p", { className: "hint" }, "Teks persetujuan versi ", policy.version, policy.status === "disetujui" ? " \xB7 disetujui SNIK" : " \xB7 draf, masih ditinjau SNIK", ". Prototipe ini bukan dokumen hukum dan belum diperiksa kesesuaiannya dengan UU No. 27 Tahun 2022."));
}
// ---------- Komitmen Privasi dan Perlindungan Data Anak ----------
function PrivacyCommitment({ onConsent, compact }) {
  const { db } = useApp();
  const h = React.createElement;
  const policy = db.policy || POLICY0;
  const items = [
    ["users", "Data apa yang dicatat", "Nama, kelas, dan usia anak; nama dan kontak orang tua; kehadiran; kegiatan kelas; catatan perkembangan dari guru; laporan mingguan; dan foto kegiatan bila Ayah/Bunda mengizinkan. Data tagihan SPP hanya dilihat admin dan orang tua."],
    ["sprout", "Mengapa dicatat", "Agar guru bisa mendampingi perkembangan anak, agar Ayah/Bunda tahu kabar anak setiap hari, dan agar ada laporan yang bisa disimpan, misalnya untuk pendaftaran SD."],
    ["eye", "Siapa yang bisa melihat", "Ayah/Bunda hanya melihat data anak sendiri. Guru hanya melihat anak di kelasnya. Kepala Sekolah memeriksa laporan. Admin mengelola data induk. Manajemen yayasan hanya melihat ringkasan angka, tanpa catatan pribadi anak."],
    ["camera", "Bagaimana foto diperlakukan", "Foto anak hanya diunggah bila izin dokumentasi internal diberikan. Guru menandai anak yang tampak di foto, dan foto ditahan bila ada anak yang belum diizinkan. Foto tidak pernah tampil di halaman publik tanpa izin publikasi."],
    ["file", "Bagaimana laporan dikirim", "Laporan mingguan disusun guru, diperiksa dan disetujui Kepala Sekolah, lalu diterbitkan di Kelinciku. WhatsApp dan email hanya berisi pemberitahuan singkat tanpa nama anak atau foto, dengan tautan untuk masuk."],
    ["shield", "Bagaimana data dijaga", "Prototipe ini memakai data contoh yang tersimpan di browser perangkat ini saja, dan pembatasan aksesnya hanya contoh tampilan. Pengamanan sungguhan (login, server, cadangan, catatan akses) akan ditetapkan dan dijelaskan SNIK sebelum aplikasi resmi dipakai."],
    ["edit", "Meminta perbaikan data", `Bila ada data yang salah, misalnya nama, kelas, atau anak yang terhubung ke akun, hubungi ${policy.contact}. Setiap perbaikan dicatat di riwayat aktivitas sekolah.`],
    ["undo", "Menarik izin dan lama penyimpanan", `Izin foto bisa diubah kapan saja di menu Persetujuan dokumentasi. Rencana lama penyimpanan: foto ${policy.retentionPhoto.toLowerCase()}; laporan ${policy.retentionReport.toLowerCase()}; ${policy.retentionAccount.toLowerCase()}.`]
  ];
  const shown = compact ? items.slice(0, 5) : items;
  return h("div", { className: "stack privacy-commit" },
    h("header", { className: "stack-s" }, h("p", { className: "eyebrow" }, "Komitmen Privasi dan Perlindungan Data Anak"), h("h2", { className: "h2" }, "Data anak dipakai untuk mendampingi anak, bukan untuk hal lain"), h("p", { className: "muted" }, "Penjelasan ini ditulis dengan bahasa sehari-hari. Bila ada yang belum jelas, tanyakan kepada sekolah.")),
    h("ul", { className: "commit-list" }, shown.map(([ic, t, b]) => h("li", { key: t, className: "card" }, h("span", { className: "row-ico" }, h(Icon, { name: ic, size: 18 })), h("div", null, h("strong", null, t), h("p", { className: "muted" }, b))))),
    onConsent && h("button", { className: "btn btn-primary btn-block", onClick: onConsent }, h(Icon, { name: "camera", size: 18 }), " Atur persetujuan foto dan video"),
    h("p", { className: "hint" }, "Versi kebijakan ", policy.version, " \xB7 ", policy.status === "disetujui" ? "sudah disetujui SNIK" : "draf, menunggu tinjauan dan persetujuan SNIK", ". Kelinciku dirancang dengan memperhatikan UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi, khususnya persetujuan orang tua untuk data anak. Prototipe ini belum diperiksa secara hukum dan belum siap dipakai untuk data sungguhan."));
}
// ---------- Panduan awal (onboarding) ----------
function Onboarding({ me, kids, onDone }) {
  const { db, act, toast } = useApp();
  const h = React.createElement;
  const [step, setStep] = useState3(0);
  const [ci, setCi] = useState3(0);
  const pref = db.notifPrefs[me.id] || defaultNotifPrefs(false, false);
  const steps = ["Selamat datang", "Privasi", "Foto dan video", "Pemberitahuan", "Selesai"];
  const finish = () => {
    act.completeOnboarding(me.id);
    toast("Panduan selesai. Semua pilihan bisa diubah di menu Akun.");
    onDone();
  };
  const pending = kids.filter((k) => !consentAnswered(db, k.id));
  const body = step === 0 ? h("div", { className: "stack" },
    h("h1", { className: "h1" }, "Selamat datang di Kelinciku, ", me.call),
    h("p", { className: "lead" }, "Di sini Ayah/Bunda bisa melihat kehadiran, kegiatan kelas, dan laporan mingguan anak."),
    h("div", { className: "card flush" }, h("ul", { className: "list" }, kids.map((k) => h("li", { className: "row", key: k.id }, h(Avatar, { name: k.name, size: 36, tone: "terra" }), h("span", { className: "row-main" }, h("strong", null, k.name), h("span", { className: "muted" }, classOf(k.classId).name, " \xB7 ", k.age)))))),
    h("p", { className: "hint" }, kids.length > 1 ? `Satu akun ini terhubung ke ${kids.length} anak. Ayah/Bunda bisa berpindah antaranak di bagian atas layar.` : "Akun ini terhubung ke satu anak.", " Bila ada data yang salah, hubungi admin sekolah.")) : step === 1 ? h(PrivacyCommitment, { compact: true }) : step === 2 ? h("div", { className: "stack" },
    h("h1", { className: "h2" }, "Persetujuan foto dan video"),
    h("p", { className: "muted" }, "Isi untuk setiap anak. Boleh juga diisi nanti: sampai diisi, guru tidak mengunggah foto yang menampilkan anak."),
    kids.length > 1 && h("div", { className: "kid-switch", role: "group", "aria-label": "Pilih anak" }, kids.map((k, i) => h("button", { key: k.id, className: i === ci ? "on" : "", "aria-pressed": i === ci, onClick: () => setCi(i) }, h(Avatar, { name: k.name, size: 30, tone: i === ci ? "terra" : "sage" }), h("span", null, h("strong", null, k.nick), h("i", null, consentAnswered(db, k.id) ? "Sudah diisi" : "Belum diisi"))))),
    h("details", { className: "card explain" }, h("summary", { className: "month-head" }, h("strong", null, "Baca penjelasan singkat"), h(Icon, { name: "chevD", size: 16 })), h("ol", { className: "steps explain-list" }, CONSENT_EXPLAIN(db.policy || POLICY0).map(([t, b]) => h("li", { key: t }, h("strong", null, t), h("p", { className: "muted" }, b))))),
    h("section", { className: "card stack-s" }, h("h2", { className: "h3" }, "Pilihan untuk ", kids[ci].nick), h(ConsentForm, { me, child: kids[ci], compact: true, onSaved: () => {
      const next = kids.findIndex((k, i) => i !== ci && !consentAnswered(db, k.id));
      if (next >= 0) setCi(next);
    } }))) : step === 3 ? h("div", { className: "stack" },
    h("h1", { className: "h2" }, "Mau diberi tahu lewat apa?"),
    h("p", { className: "muted" }, "Pemberitahuan singkat tanpa nama anak atau foto. Isi lengkapnya dibaca di Kelinciku."),
    h("div", { className: "card flush" }, h("ul", { className: "list" },
      h("li", { className: "row" }, h("span", { className: "row-ico ok" }, h(Icon, { name: "chat", size: 18 })), h("span", { className: "row-main" }, h("strong", null, "WhatsApp"), h("span", { className: "muted" }, "Kegiatan baru, pengumuman, pengingat penting")), h(Toggle, { on: !!pref.wa, label: "WhatsApp", onClick: () => act.setNotifPref(me.id, { wa: !pref.wa }) })),
      h("li", { className: "row" }, h("span", { className: "row-ico" }, h(Icon, { name: "mail", size: 18 })), h("span", { className: "row-main" }, h("strong", null, "Email"), h("span", { className: "muted" }, "Laporan mingguan terbit, pengumuman, informasi penting")), h(Toggle, { on: !!pref.email, label: "Email", onClick: () => act.setNotifPref(me.id, { email: !pref.email }) })))),
    h("p", { className: "hint" }, "Rincian kabar apa saja bisa diatur nanti di Akun → Notifikasi. WhatsApp dan email di prototipe ini hanya simulasi.")) : h("div", { className: "stack" },
    h("h1", { className: "h2" }, "Semua siap"),
    h("ul", { className: "ticks card big-ticks" },
      kids.map((k) => h("li", { key: k.id }, h(Icon, { name: consentAnswered(db, k.id) ? "check" : "info", size: 18 }), `Persetujuan foto ${k.nick}: `, consentAnswered(db, k.id) ? `${yesNo(consentOf(db, k.id).internal).toLowerCase()} untuk kelas, ${yesNo(consentOf(db, k.id).external).toLowerCase()} untuk publikasi` : "belum diisi (tanpa foto sampai diisi)")),
      h("li", null, h(Icon, { name: "check", size: 18 }), "Pemberitahuan: ", [pref.wa && "WhatsApp", pref.email && "email"].filter(Boolean).join(" dan ") || "hanya di aplikasi")),
    pending.length > 0 && h("p", { className: "callout warn" }, h(Icon, { name: "info", size: 16 }), h("span", null, "Persetujuan untuk ", joinNames(pending.map((k) => k.nick)), " bisa diisi nanti dari Beranda atau menu Akun.")));
  return h("div", { className: "p-wrap" }, h("div", { className: "p-col" }, h("main", { className: "p-main" }, h("div", { className: "p-screen onboard" },
    h("div", { className: "onboard-top" }, h("span", { className: "muted small" }, "Langkah ", step + 1, " dari ", steps.length, ": ", steps[step]), step < 4 && h("button", { className: "link", onClick: finish }, "Lewati panduan")),
    h("div", { className: "progress", role: "img", "aria-label": `Langkah ${step + 1} dari ${steps.length}` }, h("i", { style: { width: `${(step + 1) / steps.length * 100}%` } })),
    body,
    h("div", { className: "form-actions onboard-actions" },
      step > 0 && h("button", { className: "btn btn-quiet", onClick: () => setStep(step - 1) }, h(Icon, { name: "chevL", size: 18 }), " Kembali"),
      step < 4 ? h("button", { className: "btn btn-primary", onClick: () => setStep(step + 1) }, step === 2 && pending.length ? "Isi nanti, lanjut" : "Lanjut", " ", h(Icon, { name: "arrowR", size: 18 })) : h("button", { className: "btn btn-primary", onClick: finish }, "Mulai pakai Kelinciku"))))));
}
function Profile({ me, kids, setSub, nav, setChildId, replayGuide }) {
  const { db, go, today } = useApp();
  const h = React.createElement;
  const periods = periodsFor(today).slice(0, 2);
  const pref = db.notifPrefs[me.id] || {};
  const row = (icon, title, sub2, onClick, tone) => h("li", null, h("button", { className: "row row-btn", onClick }, h("span", { className: `row-ico ${tone || ""}` }, h(Icon, { name: icon, size: 18 })), h("span", { className: "row-main" }, h("strong", null, title), sub2 && h("span", { className: "muted" }, sub2)), h(Icon, { name: "chevR", size: 20 })));
  return h("div", { className: "p-screen" },
    h("header", { className: "p-sub-head" }, h("button", { className: "icon-btn has-label", onClick: () => nav("home") }, h(Icon, { name: "chevL", size: 18 }), h("span", { className: "ib-label" }, "Kembali")), h("h1", { className: "h3" }, "Akun saya"), h("span", { className: "p-sub-right" })),
    h("div", { className: "card contact" }, h(Avatar, { name: me.name, size: 48, tone: "terra" }), h("div", null, h("strong", null, me.name), h("span", { className: "muted" }, "Orang tua dari ", joinNames(kids.map((k) => k.nick))))),
    h("section", { className: "stack-s" }, h("h2", { className: "h3" }, "Anak"), kids.map((k) => h("div", { className: "card stack-s", key: k.id },
      h("div", { className: "child-line" }, h(Avatar, { name: k.name, size: 40, tone: "terra" }), h("div", null, h("strong", null, k.name), h("span", { className: "muted" }, classOf(k.classId).name, " \xB7 ", k.age))),
      h("div", { className: "row-between consent-row" }, h("span", null, h("strong", null, "Persetujuan foto"), h("span", { className: "muted small block" }, CONSENT_KINDS.map((x) => `${x.short}: ${yesNo(consentOf(db, k.id)[x.id]).toLowerCase()}`).join(" \xB7 "))), h("button", { className: "btn btn-ghost btn-sm", onClick: () => {
        setChildId(k.id);
        setSub({ type: "consent" });
      } }, "Atur")),
      h(ConsentPill, { c: consentOf(db, k.id) }),
      h("div", { className: "bill-mini" }, periods.map((p) => h("span", { key: p }, h("i", null, "SPP ", periodName(p).split(" ")[0]), h(BillPill, { st: billStatus(db.bills, p, k.id, today) })))))),
      h("p", { className: "hint" }, "Data anak dikelola admin sekolah. Hubungi admin bila ada yang perlu diperbaiki.")),
    h("div", { className: "card flush" }, h("ul", { className: "list" },
      row("bell", "Notifikasi", [pref.wa && "WhatsApp", pref.email && "Email"].filter(Boolean).join(" dan ") || "Hanya di aplikasi", () => setSub({ type: "notifset" })),
      row("camera", "Persetujuan dokumentasi", "Izin foto dan video per anak", () => setSub({ type: "consent" })),
      row("shield", "Komitmen privasi", "Data apa yang dicatat dan siapa yang bisa melihat", () => setSub({ type: "privacy" })),
      row("megaphone", "Pengumuman", null, () => setSub({ type: "anns" })),
      row("book", "Lihat panduan awal lagi", null, replayGuide),
      row("door", "Halaman Open House", null, () => go("open-house")),
      row("door", "Keluar", null, () => go("login"), "warn"))));
}

export {
  ConsentChoice,
  ParentApp,
  PrivacyCommitment,
  greeting,
  joinNames,
  yesNo
};
