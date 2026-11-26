/* global React */
import {
  ACCOUNTS,
  ACT_TEMPLATES,
  AREAS,
  ATT,
  CATS,
  OBS_TEMPLATES,
  SKILLS,
  addDays,
  areaOf,
  catOf,
  classOf,
  consentOf,
  fmtDate,
  fmtDay,
  fmtRel,
  fmtShort,
  fmtStamp,
  fmtWeek,
  isWeekend,
  photoOk,
  publicOk,
  reportStatus,
  schoolDayBack,
  studentOf,
  studentsIn,
  threadKey,
  weekStart
} from "./data.js";
import {
  ActivityDetail,
  AnnView,
  ApprovalChain,
  AttDots,
  AttPill,
  Avatar,
  BellButton,
  Chips,
  ConsentPill,
  Empty,
  Field,
  Icon,
  Modal,
  NotifList,
  PhotoInput,
  PhotoTile,
  Pill,
  ReportPill,
  ReportView,
  Thread,
  useApp
} from "./ui.js";
import {
  greeting,
  joinNames
} from "./parent.js";
import {
  sel
} from "./store.js";

var { useState: useState4, useEffect: useEffect4 } = React;
function Shell({ me, items, tab, onTab, children }) {
  const { go } = useApp();
  return /* @__PURE__ */ React.createElement("div", { className: "s-shell" }, /* @__PURE__ */ React.createElement("aside", { className: "s-side" }, /* @__PURE__ */ React.createElement("div", { className: "s-me" }, /* @__PURE__ */ React.createElement(Avatar, { name: me.name, size: 40 }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, me.call), /* @__PURE__ */ React.createElement("span", null, me.title))), /* @__PURE__ */ React.createElement("nav", { className: "s-nav", "aria-label": "Navigasi utama" }, items.map((t) => /* @__PURE__ */ React.createElement("button", { key: t.id, className: tab === t.id ? "on" : "", "aria-current": tab === t.id ? "page" : void 0, onClick: () => onTab(t.id) }, /* @__PURE__ */ React.createElement(Icon, { name: t.icon, size: 19 }), /* @__PURE__ */ React.createElement("span", null, t.name), t.badge > 0 && /* @__PURE__ */ React.createElement("span", { className: "badge inline" }, t.badge)))), /* @__PURE__ */ React.createElement("div", { className: "s-foot" }, /* @__PURE__ */ React.createElement("button", { className: "s-out", onClick: () => go("privasi") }, /* @__PURE__ */ React.createElement(Icon, { name: "shield", size: 19 }), /* @__PURE__ */ React.createElement("span", null, "Privasi dan hak akses")), /* @__PURE__ */ React.createElement("button", { className: "s-out", onClick: () => go("login") }, /* @__PURE__ */ React.createElement(Icon, { name: "door", size: 19 }), /* @__PURE__ */ React.createElement("span", null, "Keluar")))), /* @__PURE__ */ React.createElement("main", { className: "s-main" }, children), /* @__PURE__ */ React.createElement("nav", { className: "b-nav s-bnav", "aria-label": "Navigasi utama" }, items.map((t) => /* @__PURE__ */ React.createElement("button", { key: t.id, className: tab === t.id ? "on" : "", "aria-current": tab === t.id ? "page" : void 0, onClick: () => onTab(t.id) }, /* @__PURE__ */ React.createElement("span", { className: "b-ico" }, /* @__PURE__ */ React.createElement(Icon, { name: t.icon, size: 22 }), t.badge > 0 && /* @__PURE__ */ React.createElement("span", { className: "badge" }, t.badge)), /* @__PURE__ */ React.createElement("span", null, t.short || t.name)))));
}
var PageHead = ({ title, sub, who, onBell, children }) => /* @__PURE__ */ React.createElement("header", { className: "page-head" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h1", { className: "h1" }, title), sub && /* @__PURE__ */ React.createElement("p", { className: "muted" }, sub)), /* @__PURE__ */ React.createElement("div", { className: "page-actions" }, children, who && /* @__PURE__ */ React.createElement(BellButton, { who, onClick: onBell })));
var Stat = ({ label, value, note, tone }) => /* @__PURE__ */ React.createElement("div", { className: "stat" }, /* @__PURE__ */ React.createElement("span", { className: "stat-label" }, label), /* @__PURE__ */ React.createElement("strong", { className: `stat-value ${tone ? "tone-" + tone : ""}` }, value), note && /* @__PURE__ */ React.createElement("span", { className: "stat-note" }, note));
var lastReturn = (r) => r && r.status === "revision" ? (r.log || []).filter((l) => l.a === "return").pop() : null;
function TeacherApp({ me }) {
  const { db, today } = useApp();
  const cls = classOf(me.classId);
  const [tab, setTab] = useState4("dash");
  const [studentId, setStudentId] = useState4(null);
  const [panel, setPanel] = useState4(null);
  useEffect4(() => {
    try {
      window.scrollTo(0, 0);
    } catch (e) {
    }
  }, [tab, studentId]);
  const parents = [...new Set(studentsIn(cls.id).filter((s) => s.parentId).map((s) => s.parentId))];
  const unreadMsgs = parents.reduce((n, p2) => n + sel.threadUnread(db.threads[threadKey(p2, me.id)], "t"), 0);
  const revisions = db.reports.filter((r) => r.classId === cls.id && r.status === "revision").length;
  const items = [
    { id: "dash", name: "Beranda", icon: "home" },
    { id: "att", name: "Kehadiran", icon: "clipboard" },
    { id: "acts", name: "Kegiatan", icon: "image" },
    { id: "students", name: "Observasi", icon: "sprout" },
    { id: "reports", name: "Laporan", icon: "file", badge: revisions }
  ];
  const go = (t) => {
    setTab(t);
    setStudentId(null);
  };
  const openLink = (l) => {
    setPanel(null);
    if (l.kind === "thread") setPanel({ thread: l.id.split("_")[0] });
    else if (l.kind === "ann") setPanel({ ann: l.id });
    else if (l.kind === "student") {
      setTab("students");
      setStudentId(l.id);
    } else if (l.kind === "reportform" || l.kind === "report") go("reports");
  };
  const p = { me, cls, go, setPanel, setStudentId, unreadMsgs, parents, onBell: () => setPanel({ notifs: true }) };
  const ann = panel && panel.ann ? sel.announcementsFor(db, cls.id).find((a) => a.id === panel.ann) : null;
  return /* @__PURE__ */ React.createElement(Shell, { me, items, tab, onTab: go }, tab === "dash" && /* @__PURE__ */ React.createElement(Dashboard, { ...p }), tab === "att" && /* @__PURE__ */ React.createElement(Attendance, { ...p }), tab === "acts" && /* @__PURE__ */ React.createElement(Activities, { ...p }), tab === "reports" && /* @__PURE__ */ React.createElement(Reports2, { ...p }), tab === "students" && (studentId ? /* @__PURE__ */ React.createElement(StudentDetail, { ...p, sid: studentId }) : /* @__PURE__ */ React.createElement(Students, { ...p })), panel && panel.notifs && /* @__PURE__ */ React.createElement(Modal, { title: "Notifikasi", onClose: () => setPanel(null) }, /* @__PURE__ */ React.createElement(NotifList, { who: me.id, onOpen: openLink })), panel && panel.thread && /* @__PURE__ */ React.createElement(Modal, { title: `Pesan dengan ${ACCOUNTS[panel.thread].call}`, onClose: () => setPanel(null) }, /* @__PURE__ */ React.createElement(Thread, { parentId: panel.thread, teacherId: me.id, side: "t" })), panel && panel.ann && /* @__PURE__ */ React.createElement(Modal, { title: "Pengumuman", onClose: () => setPanel(null) }, ann ? /* @__PURE__ */ React.createElement(AnnView, { a: ann }) : /* @__PURE__ */ React.createElement(Empty, { title: "Pengumuman sudah ditarik" })), panel && panel.activity && /* @__PURE__ */ React.createElement(Modal, { title: "Kegiatan", onClose: () => setPanel(null) }, /* @__PURE__ */ React.createElement(ActivityDetail, { a: panel.activity, staff: true })), panel && panel.report && /* @__PURE__ */ React.createElement(Modal, { wide: true, title: "Pratinjau laporan", onClose: () => setPanel(null) }, /* @__PURE__ */ React.createElement(ReportView, { r: panel.report, allNotes: true })));
}
function Dashboard({ me, cls, go, setPanel, unreadMsgs, parents, onBell }) {
  const { db, today } = useApp();
  const h = React.createElement;
  const weekend = isWeekend(today);
  const sum = sel.attSummary(db, cls.id, today);
  const ws0 = weekStart(today);
  const report = db.reports.find((r) => r.classId === cls.id && r.weekStart === ws0);
  const rstat = report ? report.status : "none";
  const ret = db.reports.filter((r) => r.classId === cls.id && r.status === "revision").map((r) => ({ r, l: lastReturn(r) }))[0];
  const kids = studentsIn(cls.id);
  const withObs = kids.filter((s) => db.observations.some((o) => o.studentId === s.id && o.date >= ws0)).length;
  const todayActs = sel.classActivities(db, cls.id).filter((a) => a.date === today).length;
  const firstUnread = parents.find((x) => sel.threadUnread(db.threads[threadKey(x, me.id)], "t"));
  const tasks = [
    { id: "att", title: "Catat kehadiran", done: weekend || !!sum.saved, status: weekend ? "Libur, tidak perlu dicatat" : sum.saved ? `${sum.hadir + sum.terlambat} dari ${sum.total} anak hadir` : `${sum.total} anak \xB7 sekitar 1 menit`, run: () => go("att") },
    { id: "acts", title: "Tambah kegiatan hari ini", done: todayActs > 0, status: todayActs ? `${todayActs} kegiatan sudah dikirim ke orang tua` : "Pilih contoh kegiatan, tambah foto", run: () => go("acts") },
    { id: "obs", title: "Lengkapi observasi anak", done: withObs >= kids.length, status: `${withObs} dari ${kids.length} anak punya catatan minggu ini`, run: () => go("students") }
  ];
  const next = tasks.find((t) => !t.done);
  const doneN = tasks.filter((t) => t.done).length;
  const REP = { none: ["Belum dimulai", "Terisi otomatis dari kegiatan dan observasi minggu ini.", "Mulai"], draft: ["Draf tersimpan", "Lanjutkan, lalu kirim ke kepala sekolah.", "Lanjutkan"], submitted: ["Sedang diperiksa kepala sekolah", "Tidak perlu melakukan apa-apa.", "Lihat"], revision: ["Perlu diperbaiki", "Baca catatan kepala sekolah, lalu kirim ulang.", "Perbaiki"], approved: ["Disetujui, menunggu terbit", "Kepala Sekolah akan menerbitkannya ke orang tua.", "Lihat"], published: ["Sudah terkirim ke orang tua", "Selesai untuk minggu ini.", "Lihat"] }[rstat];
  return h("div", { className: "page" },
    h(PageHead, { title: `${greeting()}, ${me.call}`, sub: `${cls.name} \xB7 ${fmtDate(today)}`, who: me.id, onBell }),
    ret && h("div", { className: "callout warn big-callout", role: "status" }, h(Icon, { name: "undo", size: 18 }), h("span", null, h("strong", null, "Laporan ", fmtWeek(ret.r.weekStart), " perlu diperbaiki."), " ", ACCOUNTS[ret.l.by].call, ": “", ret.l.note, "”"), h("button", { className: "btn btn-primary btn-sm", onClick: () => go("reports") }, "Perbaiki")),
    h("section", { className: "card flush tasks" },
      h("div", { className: "tasks-head" }, h("h2", { className: "q" }, "Tugas hari ini"), h("span", { className: `pill ${doneN === 3 ? "pill-ok" : "pill-neutral"}` }, doneN, " dari 3 selesai")),
      h("ul", { className: "list" }, tasks.map((t) => h("li", { key: t.id }, h("button", { className: `task-row ${t.done ? "is-done" : ""} ${next && next.id === t.id ? "is-next" : ""}`, onClick: t.run },
        h("span", { className: "task-box", "aria-hidden": "true" }, t.done && h(Icon, { name: "check", size: 18 })),
        h("span", { className: "row-main" }, h("strong", null, t.title), h("span", { className: "muted" }, t.status)),
        t.done ? h("span", { className: "task-state" }, h(Icon, { name: "check", size: 14 }), " Selesai") : h("span", { className: `btn btn-sm ${next && next.id === t.id ? "btn-primary" : "btn-ghost"}` }, "Mulai"))))),
      !next && h("p", { className: "tasks-done" }, "Semua tugas hari ini sudah beres. Terima kasih, ", me.call, "!")),
    h("section", { className: "card flush" },
      h("button", { className: "row row-btn rep-row", onClick: () => go("reports") },
        h("span", { className: "row-ico" }, h(Icon, { name: "file", size: 18 })),
        h("span", { className: "row-main" }, h("strong", null, "Laporan mingguan \xB7 ", fmtWeek(ws0)), h("span", null, h("b", null, REP[0]), " — ", h("span", { className: "muted" }, REP[1]))),
        h("span", { className: "btn btn-ghost btn-sm" }, REP[2]))),
    unreadMsgs > 0 && h("button", { className: "card row row-btn", onClick: () => setPanel({ thread: firstUnread }) }, h("span", { className: "row-ico warn" }, h(Icon, { name: "message", size: 18 })), h("span", { className: "row-main" }, h("strong", null, unreadMsgs, " pesan orang tua belum dibaca"), h("span", { className: "muted" }, "Balas pada jam sekolah")), h(Icon, { name: "chevR", size: 18 })),
    h(Workload, { me, cls }));
}
// Perkiraan beban dokumentasi. Semua angka menit adalah asumsi prototipe yang bisa diubah guru, bukan hasil pengukuran.
var WL0 = { att: 2, actPerDay: 2, act: 4, obsPerKid: 2, obs: 1.5, repBase: 10, repKid: 1 };
function Workload({ me, cls }) {
  const { db, act, today } = useApp();
  const h = React.createElement;
  const a = { ...WL0, ...(db.workload || {})[me.id] || {} };
  const kids = studentsIn(cls.id).length;
  const rows = [
    ["Kehadiran", `5 hari × ${a.att} menit`, 5 * a.att],
    ["Kegiatan kelas", `${a.actPerDay} kegiatan/hari × 5 hari × ${a.act} menit`, a.actPerDay * 5 * a.act],
    ["Observasi per anak", `${kids} anak × ${a.obsPerKid} catatan/minggu × ${a.obs} menit`, kids * a.obsPerKid * a.obs],
    ["Laporan mingguan", `${a.repBase} menit + ${a.repKid} menit × ${kids} anak`, a.repBase + a.repKid * kids]
  ];
  const week = rows.reduce((n, r) => n + r[2], 0);
  const ws0 = weekStart(today);
  const done = { acts: db.activities.filter((x) => x.classId === cls.id && x.date >= ws0).length, obs: db.observations.filter((o) => o.date >= ws0 && studentOf(o.studentId) && studentOf(o.studentId).classId === cls.id).length };
  const num = (k, label) => h("label", { className: "wl-in" }, h("span", null, label), h("input", { className: "input input-sm", type: "number", min: "0", step: "0.5", value: a[k], onChange: (e) => act.setWorkload(me.id, { [k]: Math.max(0, Number(e.target.value) || 0) }) }));
  return h("details", { className: "card workload" },
    h("summary", { className: "month-head" }, h("span", null, h("strong", null, "Perkiraan waktu dokumentasi"), h("span", { className: "muted small" }, " · opsional")), h(Icon, { name: "chevD", size: 16 })),
    h("div", { className: "stack-s" },
      h("p", { className: "callout warn" }, h(Icon, { name: "info", size: 16 }), h("span", null, h("strong", null, "Ini perkiraan, bukan hasil pengukuran."), " Angka menit di bawah adalah asumsi prototipe. Ubah sesuai pengalaman Anda. Untuk angka sungguhan, catat waktu selama dua minggu uji coba.")),
      h("table", { className: "table wl-table" }, h("tbody", null, rows.map(([t, how, m]) => h("tr", { key: t }, h("td", null, h("strong", null, t), h("br", null), h("span", { className: "muted small" }, how)), h("td", { className: "num" }, Math.round(m), " menit"))), h("tr", null, h("td", null, h("strong", null, "Perkiraan per minggu, ", kids, " anak")), h("td", { className: "num" }, h("strong", null, "±", Math.round(week), " menit"))), h("tr", null, h("td", null, "Rata-rata per hari sekolah"), h("td", { className: "num" }, "±", Math.round(week / 5), " menit")))),
      h("p", { className: "hint" }, "Perkiraan awal dari sekolah: sekitar 2 jam untuk 7 anak (belum diukur). Fitur yang mengurangi kerja: tandai semua hadir, contoh kegiatan, kalimat observasi siap pakai, dan laporan yang terisi otomatis."),
      h("p", { className: "hint" }, "Tercatat di Kelinciku minggu ini: ", done.acts, " kegiatan dan ", done.obs, " observasi. Jumlah ini dihitung dari data, bukan dari stopwatch."),
      h("details", { className: "notes-box" }, h("summary", null, h("span", null, "Ubah asumsi menit"), h(Icon, { name: "chevD", size: 16 })),
        h("div", { className: "wl-grid" }, num("att", "Kehadiran per hari"), num("actPerDay", "Kegiatan per hari"), num("act", "Menit per kegiatan"), num("obsPerKid", "Catatan per anak per minggu"), num("obs", "Menit per catatan"), num("repBase", "Laporan: menit dasar"), num("repKid", "Laporan: menit per anak")),
        h("button", { className: "btn btn-quiet btn-sm", onClick: () => act.setWorkload(me.id, WL0) }, "Kembalikan asumsi awal"))));
}
function Attendance({ me, cls, onBell, go }) {
  const { db, act, today, toast } = useApp();
  const days = [0, 1, 2, 3, 4].map((n) => schoolDayBack(today, n));
  const [date, setDate] = useState4(days[0]);
  const kids = studentsIn(cls.id);
  const current = () => {
    const o = {};
    kids.forEach((s) => {
      const r = (db.attendance[date] || {})[s.id];
      if (r) o[s.id] = { s: r.s, note: r.note || "" };
    });
    return o;
  };
  const [draft, setDraft] = useState4(current);
  const [justSaved, setJustSaved] = useState4(false);
  const saved = db.attSaved[`${date}|${cls.id}`];
  useEffect4(() => {
    setDraft(current());
  }, [date, saved && saved.at]);
  const cur = current();
  const dirty = kids.some((s) => (draft[s.id] ? draft[s.id].s : "") !== (cur[s.id] ? cur[s.id].s : "") || (draft[s.id] ? draft[s.id].note : "") !== (cur[s.id] ? cur[s.id].note : ""));
  const count = { hadir: 0, terlambat: 0, absen: 0 };
  kids.forEach((s) => {
    if (draft[s.id]) count[draft[s.id].s]++;
  });
  const unmarked = kids.length - count.hadir - count.terlambat - count.absen;
  const set = (sid, patch) => setDraft((d) => ({ ...d, [sid]: { s: "hadir", note: "", ...d[sid] || {}, ...patch } }));
  const allPresent = () => setDraft((d) => {
    const o = { ...d };
    kids.forEach((s) => {
      if (!o[s.id]) o[s.id] = { s: "hadir", note: "" };
    });
    return o;
  });
  const save2 = () => {
    const rec = {};
    kids.forEach((s) => {
      const r = draft[s.id];
      if (r) rec[s.id] = r.s !== "hadir" && r.note.trim() ? { s: r.s, note: r.note.trim() } : { s: r.s };
    });
    act.saveAttendance(cls.id, date, rec, me.id);
    toast(`Kehadiran ${fmtRel(date).toLowerCase()} tersimpan. Orang tua langsung melihatnya.`);
    setJustSaved(true);
  };
  const h = React.createElement;
  const ICO = { hadir: "check", terlambat: "clock", absen: "x" };
  return h("div", { className: "page" },
    h(PageHead, { title: "Kehadiran", sub: `${cls.name} \xB7 ${fmtDate(date)}`, who: me.id, onBell }),
    justSaved && !dirty && h("div", { className: "callout ok big-callout", role: "status" }, h(Icon, { name: "check", size: 20 }), h("span", null, h("strong", null, "Kehadiran tersimpan."), " Orang tua sudah bisa melihatnya."), h("button", { className: "btn btn-primary btn-sm", onClick: () => go("dash") }, "Kembali ke Beranda")),
    h(Chips, { label: "Pilih tanggal", value: date, onChange: (d) => { setDate(d); setJustSaved(false); }, options: days.map((d) => ({ id: d, name: d === today ? "Hari ini" : `${fmtDay(d)}, ${fmtShort(d)}` })) }),
    h("section", { className: "card flush" },
      h("div", { className: "att-top" },
        h("p", { className: "att-sum", "aria-live": "polite" }, h("b", null, count.hadir), " hadir \xB7 ", h("b", null, count.terlambat), " terlambat \xB7 ", h("b", null, count.absen), " tidak hadir", unmarked > 0 && h(React.Fragment, null, " \xB7 ", h("b", null, unmarked), " belum")),
        h("button", { className: "btn btn-ghost btn-block att-all", onClick: allPresent, disabled: !unmarked }, h(Icon, { name: "check", size: 18 }), unmarked === kids.length ? " Tandai semua hadir" : unmarked ? ` Tandai ${unmarked} anak lainnya hadir` : " Semua anak sudah ditandai")),
      h("ul", { className: "list" }, kids.map((s) => {
        const r = draft[s.id];
        return h("li", { className: "row att-row", key: s.id },
          h("div", { className: "att-who" }, h(Avatar, { name: s.name, size: 36 }), h("strong", null, s.name), r && h("span", { className: "sr" }, ": ", ATT[r.s].label)),
          h("span", { className: "seg seg-att", role: "group", "aria-label": `Kehadiran ${s.nick}` }, Object.keys(ATT).map((k) => h("button", { key: k, className: `${r && r.s === k ? "on on-" + ATT[k].tone : ""}`, "aria-pressed": !!r && r.s === k, onClick: () => set(s.id, { s: k }) }, h(Icon, { name: ICO[k], size: 16 }), " ", ATT[k].label))),
          r && r.s !== "hadir" && h("div", { className: "att-note" },
            h("span", { className: "reason-chips", role: "group", "aria-label": `Alasan untuk ${s.nick}` }, (r.s === "absen" ? ["Sakit", "Izin", "Acara keluarga"] : ["Tiba 08.15", "Tiba 08.30", "Tiba 09.00"]).map((t) => h("button", { type: "button", key: t, className: `chip ${r.note === t ? "on" : ""}`, "aria-pressed": r.note === t, onClick: () => set(s.id, { note: t }) }, t))),
            h("label", { className: "sr", htmlFor: `note-${s.id}` }, "Keterangan lain untuk ", s.nick),
            h("input", { id: `note-${s.id}`, className: "input input-sm", value: r.note, onChange: (e) => set(s.id, { note: e.target.value }), placeholder: "Atau tulis keterangan lain (boleh kosong)" })));
      })),
      h("div", { className: "save-bar" },
        h("span", { className: "muted small" }, dirty ? (unmarked ? `${unmarked} anak belum ditandai.` : "Siap disimpan.") : saved ? `Tersimpan ${fmtStamp(saved.at)} oleh ${ACCOUNTS[saved.by].call}.` : "Belum ada catatan untuk tanggal ini."),
        h("button", { className: "btn btn-primary btn-lg", disabled: !dirty, onClick: save2 }, h(Icon, { name: "check", size: 18 }), " ", saved ? "Simpan perubahan" : "Simpan kehadiran"))));
}
function ConsentPanel({ cls }) {
  const { db } = useApp();
  const h = React.createElement;
  const kids = studentsIn(cls.id);
  const yes = kids.filter((k) => photoOk(db, k.id));
  const no = kids.filter((k) => consentOf(db, k.id).internal === false);
  const open = kids.filter((k) => consentOf(db, k.id).internal === null);
  const pub = kids.filter((k) => publicOk(db, k.id));
  return h("div", { className: "consent-panel" },
    h("div", null, h(Pill, { tone: "ok", icon: "camera" }, "Boleh difoto (", yes.length, ")"), h("span", null, yes.map((k) => k.nick).join(", ") || "–")),
    h("div", null, h(Pill, { tone: "bad", icon: "lock" }, "Jangan difoto (", no.length + open.length, ")"), h("span", null, [...no.map((k) => k.nick), ...open.map((k) => `${k.nick} (belum dijawab)`)].join(", ") || "–")),
    h("div", null, h(Pill, { tone: "info" }, "Boleh dipublikasikan (", pub.length, ")"), h("span", null, pub.map((k) => k.nick).join(", ") || "–")));
}
function Activities({ me, cls, setPanel, onBell }) {
  const { db, act, today, toast } = useApp();
  const h = React.createElement;
  const blank = { title: "", desc: "", detail: "", date: today, cat: "budaya", area: "kreatif", skills: [], comment: "", photo: null, faces: null, people: [] };
  const [f, setF] = useState4(blank);
  const [err, setErr] = useState4("");
  const [keep, setKeep] = useState4(false);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const toggle = (s2) => setF((x) => ({ ...x, skills: x.skills.includes(s2) ? x.skills.filter((y) => y !== s2) : [...x.skills, s2] }));
  const kids = studentsIn(cls.id);
  const mine = (db.myTemplates || {})[me.id] || [];
  const tpls = [...mine.map((t) => ({ ...t, own: true })), ...ACT_TEMPLATES];
  const blocked = f.photo && f.faces === "some" ? f.people.filter((sid) => !photoOk(db, sid)) : [];
  const pubBlocked = f.photo && f.faces === "some" ? f.people.filter((sid) => !publicOk(db, sid)) : [];
  const photoState = !f.photo ? null : !f.faces ? "ask" : f.faces === "some" && !f.people.length ? "pick" : blocked.length ? "blocked" : "ok";
  const useTpl = (t) => {
    setF((x) => ({ ...x, title: t.title, desc: t.desc, cat: t.cat, area: t.area, skills: t.skills, detail: t.detail || x.detail }));
    setErr("");
  };
  const publish = (e, withoutPhoto) => {
    if (e) e.preventDefault();
    if (!f.title.trim() || !f.desc.trim()) return setErr("Isi judul dan satu kalimat tentang yang dipelajari anak.");
    if (!f.skills.length) return setErr("Pilih minimal satu keterampilan.");
    if (!withoutPhoto && photoState === "ask") return setErr("Foto sudah dipilih. Tandai dulu: apakah ada wajah anak di foto?");
    if (!withoutPhoto && photoState === "pick") return setErr("Pilih anak yang tampak di foto.");
    if (!withoutPhoto && photoState === "blocked") return setErr(`Foto tidak bisa diterbitkan karena ${joinNames(blocked.map((x) => studentOf(x).nick))} tidak boleh difoto. Ganti foto, atau terbitkan tanpa foto.`);
    const a = { ...f, title: f.title.trim(), desc: f.desc.trim(), detail: f.detail.trim(), comment: f.comment.trim(), classId: cls.id, teacherId: me.id };
    if (withoutPhoto) Object.assign(a, { photo: null, faces: null, people: [] });
    if (!a.photo) Object.assign(a, { faces: null, people: [] });
    act.publishActivity(a);
    if (keep) act.saveTemplate(me.id, { name: a.title, title: a.title, desc: a.desc, cat: a.cat, area: a.area, skills: a.skills, detail: a.detail });
    setF(blank);
    setKeep(false);
    setErr("");
    toast(`Kegiatan terbit${withoutPhoto ? " tanpa foto" : ""}. Orang tua ${cls.name} sudah diberi tahu.`);
  };
  const reuse = (a) => {
    setF({ ...blank, title: a.title, desc: a.desc, detail: a.detail || "", cat: a.cat, area: a.area, skills: a.skills });
    setErr("");
    toast("Isian kegiatan disalin. Tambahkan foto baru bila ada, lalu terbitkan.");
    try {
      window.scrollTo(0, 0);
    } catch (x) {
    }
  };
  const acts = sel.classActivities(db, cls.id);
  return h("div", { className: "page" },
    h(PageHead, { title: "Kegiatan kelas", sub: `${cls.name} \xB7 sekitar 3–5 menit per kegiatan`, who: me.id, onBell }),
    h("div", { className: "cols cols-form" },
      h("form", { className: "card stack", onSubmit: publish, noValidate: true },
        h("h2", { className: "card-title plain" }, "Kegiatan baru"),
        h("div", { className: "field" }, h("span", { className: "label" }, "Pilih contoh kegiatan"),
          h("div", { className: "templates", role: "group", "aria-label": "Contoh kegiatan" }, tpls.map((t) => h("button", { type: "button", key: (t.own ? "m-" : "") + t.name, className: `tpl ${f.title === t.title ? "on" : ""} ${t.own ? "tpl-own" : ""}`, "aria-pressed": f.title === t.title, onClick: () => useTpl(t) }, t.own && h(Icon, { name: "star", size: 13 }), t.name))),
          h("span", { className: "hint" }, "Semua isian terisi otomatis. Bertanda bintang: templat buatan Anda.")),
        h(Field, { label: "Judul singkat", htmlFor: "act-title" }, h("input", { id: "act-title", className: "input", value: f.title, onChange: set("title"), placeholder: "mis. Menganyam daun pisang" })),
        h(Field, { label: "Yang dipelajari anak (1–2 kalimat)", htmlFor: "act-desc", hint: "Orang tua membaca kalimat ini di beranda." }, h("textarea", { id: "act-desc", className: "input", rows: "2", value: f.desc, onChange: set("desc"), placeholder: "mis. Anak berlatih berbagi dan kerja sama." })),
        h("div", { className: "field" }, h("span", { className: "label" }, "Kategori pembelajaran"), h("div", { className: "chips wrap", role: "group", "aria-label": "Kategori pembelajaran" }, CATS.map((c) => h("button", { type: "button", key: c.id, className: `chip ${f.cat === c.id ? "on" : ""}`, "aria-pressed": f.cat === c.id, onClick: () => setF((x) => ({ ...x, cat: c.id })) }, c.name)))),
        h(Field, { label: "Area perkembangan", htmlFor: "act-area" }, h("select", { id: "act-area", className: "input", value: f.area, onChange: set("area") }, AREAS.map((a) => h("option", { key: a.id, value: a.id }, a.name)))),
        h("div", { className: "field" }, h("span", { className: "label" }, "Capaian dan keterampilan yang dilatih"), h("div", { className: "chips wrap" }, SKILLS.map((s2) => h("button", { type: "button", key: s2, className: `chip ${f.skills.includes(s2) ? "on" : ""}`, "aria-pressed": f.skills.includes(s2), onClick: () => toggle(s2) }, s2)))),
        h("div", { className: "field" }, h("span", { className: "label" }, "Foto kegiatan (boleh dilewati)"),
          h(ConsentPanel, { cls }),
          h(PhotoInput, { id: "act-photo", value: f.photo, onChange: (v) => setF((x) => ({ ...x, photo: v, faces: v ? x.faces : null, people: v ? x.people : [] })), cat: f.cat, hint: "Tanpa foto, kegiatan tetap lengkap. Kartu memakai motif batik sesuai kategori." })),
        f.photo && h("fieldset", { className: "plain-set stack-s tag-box" },
          h("legend", { className: "label" }, "Siapa yang tampak di foto?"),
          h("div", { className: "seg consent-seg", role: "radiogroup", "aria-label": "Wajah anak di foto" },
            h("button", { type: "button", role: "radio", "aria-checked": f.faces === "none", className: f.faces === "none" ? "on on-yes" : "", onClick: () => setF((x) => ({ ...x, faces: "none", people: [] })) }, "Tidak ada wajah anak"),
            h("button", { type: "button", role: "radio", "aria-checked": f.faces === "some", className: f.faces === "some" ? "on on-yes" : "", onClick: () => setF((x) => ({ ...x, faces: "some" })) }, "Ada anak yang tampak")),
          f.faces === "none" && h("p", { className: "hint" }, "Misalnya hasil karya, tangan, atau suasana kelas dari belakang. Pastikan memang tidak ada wajah anak yang bisa dikenali."),
          f.faces === "some" && h("div", { className: "chips wrap", role: "group", "aria-label": "Anak di foto" }, kids.map((k) => {
            const on = f.people.includes(k.id);
            const ok2 = photoOk(db, k.id);
            return h("button", { type: "button", key: k.id, className: `chip ${on ? "on" : ""} ${ok2 ? "" : "chip-no"}`, "aria-pressed": on, onClick: () => setF((x) => ({ ...x, people: on ? x.people.filter((y) => y !== k.id) : [...x.people, k.id] })) }, h(Icon, { name: ok2 ? "camera" : "lock", size: 13 }), k.nick, !ok2 && h("span", { className: "sr" }, " (tidak boleh difoto)"));
          })),
          photoState === "blocked" && h("p", { className: "callout bad", role: "alert" }, h(Icon, { name: "lock", size: 16 }), h("span", null, h("strong", null, "Foto ditahan."), " ", joinNames(blocked.map((x) => studentOf(x).nick)), " tidak boleh tampil di foto. Satu izin anak tidak mencakup anak lain di foto yang sama. Ganti foto, atau terbitkan tanpa foto.")),
          photoState === "ok" && h("p", { className: "callout ok" }, h(Icon, { name: "check", size: 16 }), h("span", null, h("strong", null, "Boleh dibagikan di Kelinciku."), " ", f.faces === "none" ? "Foto tanpa wajah anak." : `Semua anak di foto sudah diizinkan.`, " Untuk publikasi di luar sekolah: ", f.faces === "none" ? "perlu persetujuan Kepala Sekolah." : pubBlocked.length ? `tidak boleh (${joinNames(pubBlocked.map((x) => studentOf(x).nick))} belum mengizinkan publikasi).` : "boleh, setelah diperiksa Kepala Sekolah."))),
        h("details", { className: "notes-box" }, h("summary", null, h("span", null, "Tambahan (opsional)"), h(Icon, { name: "chevD", size: 16 })), h("div", { className: "stack-s" },
          h(Field, { label: "Tanggal", htmlFor: "act-date" }, h("input", { id: "act-date", className: "input", type: "date", value: f.date, max: today, onChange: set("date") })),
          h(Field, { label: "Penjelasan kegiatan", htmlFor: "act-detail" }, h("textarea", { id: "act-detail", className: "input", rows: "2", value: f.detail, onChange: set("detail") })),
          h(Field, { label: "Pesan untuk orang tua", htmlFor: "act-comment" }, h("input", { id: "act-comment", className: "input", value: f.comment, onChange: set("comment"), placeholder: "mis. Hasil karya dibawa pulang Jumat." })))),
        h("label", { className: "check-line" }, h("input", { type: "checkbox", checked: keep, onChange: (e) => setKeep(e.target.checked) }), h("span", null, "Simpan sebagai templat saya, agar bisa dipakai lagi")),
        err && h("p", { className: "callout bad", role: "alert" }, h(Icon, { name: "info", size: 16 }), h("span", null, err)),
        h("button", { className: "btn btn-primary btn-block", type: "submit" }, h(Icon, { name: "send", size: 18 }), " Terbitkan ke orang tua ", cls.name),
        photoState === "blocked" && h("button", { type: "button", className: "btn btn-ghost btn-block", onClick: () => publish(null, true) }, "Terbitkan tanpa foto")),
      h("div", { className: "stack" },
        mine.length > 0 && h("section", { className: "card flush" }, h("h2", { className: "card-title" }, "Templat saya (", mine.length, ")"), h("ul", { className: "list" }, mine.map((t) => h("li", { className: "row", key: t.name }, h("span", { className: "row-main" }, h("strong", null, t.title), h("span", { className: "muted small" }, catOf(t.cat).name)), h("button", { className: "btn btn-quiet btn-sm", onClick: () => act.removeTemplate(me.id, t.name) }, "Hapus"))))),
        h("section", { className: "card flush" }, h("h2", { className: "card-title" }, "Sudah terbit (", acts.length, ")"), h("ul", { className: "list" }, acts.map((a) => h("li", { key: a.id, className: "row act-row" },
          h("button", { className: "row-main row-link act-row-main", onClick: () => setPanel({ activity: a }) }, h(PhotoTile, { src: a.photo, cat: a.cat, ratio: "1 / 1", tag: false, className: "thumb" }), h("span", { className: "row-main" }, h("strong", null, a.title), h("span", { className: "muted" }, fmtRel(a.date), " \xB7 ", ACCOUNTS[a.teacherId].call))),
          h("button", { className: "btn btn-quiet btn-sm", onClick: () => reuse(a), "aria-label": `Pakai lagi ${a.title}` }, h(Icon, { name: "refresh", size: 14 }), " Pakai lagi"))))))));
}
var lines = (s) => s.split("\n").map((x) => x.trim()).filter(Boolean);
function Reports2({ me, cls, setPanel, onBell }) {
  const { db, today } = useApp();
  const ws0 = weekStart(today);
  const ws1 = addDays(ws0, -7);
  const [seg, setSeg] = useState4("form");
  const [ws, setWs] = useState4(ws0);
  const existing = db.reports.find((r) => r.classId === cls.id && r.weekStart === ws);
  const all = sel.classReports(db, cls.id, false);
  const weekName = (w) => {
    const r = db.reports.find((x) => x.classId === cls.id && x.weekStart === w);
    return `${w === ws0 ? "Minggu ini" : "Minggu lalu"} \xB7 ${reportStatus(r).label}`;
  };
  return /* @__PURE__ */ React.createElement("div", { className: "page" }, /* @__PURE__ */ React.createElement(PageHead, { title: "Laporan Mingguan", sub: `${cls.name} \xB7 terisi otomatis, diperiksa Kepala Sekolah, lalu dikirim ke orang tua`, who: me.id, onBell }), /* @__PURE__ */ React.createElement("div", { className: "seg", role: "tablist" }, /* @__PURE__ */ React.createElement("button", { role: "tab", "aria-selected": seg === "form", className: seg === "form" ? "on" : "", onClick: () => setSeg("form") }, "Laporan minggu ini"), /* @__PURE__ */ React.createElement("button", { role: "tab", "aria-selected": seg === "history", className: seg === "history" ? "on" : "", onClick: () => setSeg("history") }, "Riwayat (", all.length, ")")), seg === "form" ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Chips, { label: "Pilih minggu", value: ws, onChange: setWs, options: [{ id: ws0, name: weekName(ws0) }, { id: ws1, name: weekName(ws1) }] }), /* @__PURE__ */ React.createElement(ApprovalChain, { status: existing ? existing.status : "none" }), /* @__PURE__ */ React.createElement(ReportForm, { key: `${ws}-${existing ? existing.status + (existing.savedAt || 0) : "new"}`, me, cls, ws, existing, setPanel })) : /* @__PURE__ */ React.createElement("section", { className: "card flush" }, /* @__PURE__ */ React.createElement("ul", { className: "list" }, all.map((r) => /* @__PURE__ */ React.createElement("li", { key: r.id }, /* @__PURE__ */ React.createElement("button", { className: "row row-btn", onClick: () => setPanel({ report: r }) }, /* @__PURE__ */ React.createElement("span", { className: "row-ico" }, /* @__PURE__ */ React.createElement(Icon, { name: "file", size: 18 })), /* @__PURE__ */ React.createElement("span", { className: "row-main" }, /* @__PURE__ */ React.createElement("strong", null, r.theme), /* @__PURE__ */ React.createElement("span", { className: "muted" }, fmtWeek(r.weekStart), " \xB7 ", ACCOUNTS[r.teacherId].call)), /* @__PURE__ */ React.createElement(ReportPill, { r }), /* @__PURE__ */ React.createElement(Icon, { name: "chevR", size: 18 })))), !all.length && /* @__PURE__ */ React.createElement("li", { className: "row" }, /* @__PURE__ */ React.createElement("span", { className: "muted" }, "Belum ada laporan.")))));
}
function ReportForm({ me, cls, ws, existing, setPanel }) {
  const { db, act, toast } = useApp();
  const h = React.createElement;
  const we = addDays(ws, 4);
  const weekActs = sel.classActivities(db, cls.id).filter((a) => weekStart(a.date) === ws).reverse();
  const kids = studentsIn(cls.id);
  const fromObs = (s) => sel.weekObservations(db, s.id, ws, we).map((o) => o.text).join(" ");
  const [f, setF] = useState4(() => existing ? {
    theme: existing.theme,
    highlights: existing.highlights,
    activities: existing.activities.join("\n"),
    skills: existing.skills.join(", "),
    observation: existing.observation,
    homeIdeas: (existing.homeIdeas || []).join("\n"),
    notes: { ...existing.studentNotes }
  } : {
    theme: "",
    highlights: weekActs.slice(0, 2).map((a) => a.desc).join(" "),
    activities: weekActs.map((a) => a.title).join("\n"),
    skills: [...new Set(weekActs.flatMap((a) => a.skills))].join(", "),
    observation: "",
    homeIdeas: "",
    notes: Object.fromEntries(kids.map((s) => [s.id, fromObs(s)]).filter((x) => x[1]))
  });
  const [err, setErr] = useState4("");
  const [editActs, setEditActs] = useState4(false);
  const [editSkills, setEditSkills] = useState4(false);
  const status = existing ? existing.status : "none";
  const locked = status === "submitted" || status === "approved" || status === "published";
  const ret = lastReturn(existing);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const build = () => ({
    classId: cls.id,
    weekStart: ws,
    teacherId: me.id,
    theme: f.theme.trim(),
    highlights: f.highlights.trim(),
    activities: lines(f.activities),
    skills: f.skills.split(",").map((x) => x.trim()).filter(Boolean),
    observation: f.observation.trim(),
    homeIdeas: lines(f.homeIdeas),
    studentNotes: f.notes,
    photos: weekActs.length ? weekActs.slice(0, 4).map((a) => ({ src: a.photo, cat: a.cat, caption: a.title, people: a.people || [], faces: a.faces || null })) : existing ? existing.photos : []
  });
  const fillAll = () => setF((x) => {
    const notes = { ...x.notes };
    kids.forEach((s) => {
      if (!(notes[s.id] || "").trim()) {
        const t = fromObs(s);
        if (t) notes[s.id] = t;
      }
    });
    return { ...x, notes };
  });
  const save2 = (submit) => {
    const r = build();
    if (!r.theme) {
      setErr("Isi tema minggu ini dulu.");
      return;
    }
    if (submit && (!r.highlights || !r.activities.length || !r.observation)) {
      setErr("Sebelum dikirim, lengkapi bagian yang bertanda “Perlu diisi”.");
      return;
    }
    setErr("");
    if (submit) {
      act.submitReport(r);
      toast("Laporan dikirim ke Kepala Sekolah untuk diperiksa.");
    } else {
      act.saveDraft(r);
      toast("Draf tersimpan. Orang tua belum bisa melihatnya.");
    }
  };
  const noted = kids.filter((s) => (f.notes[s.id] || "").trim()).length;
  const actList = lines(f.activities);
  const skillList = f.skills.split(",").map((x) => x.trim()).filter(Boolean);
  const checks = [
    { label: "Tema minggu ini", ok: !!f.theme.trim() },
    { label: `Kegiatan (${actList.length})`, ok: actList.length > 0, auto: true },
    { label: `Keterampilan (${skillList.length})`, ok: skillList.length > 0, auto: true },
    { label: `Catatan tiap anak (${noted} dari ${kids.length})`, ok: noted === kids.length, auto: true, soft: true },
    { label: "Ringkasan untuk orang tua", ok: !!f.highlights.trim() },
    { label: "Catatan guru untuk kelas", ok: !!f.observation.trim() }
  ];
  const todo = checks.filter((c) => !c.ok && !c.soft).length;
  const editToggle = (on, setOn) => !locked && h("button", { type: "button", className: "link", onClick: () => setOn(!on) }, on ? "Selesai" : "Ubah");
  return h("form", { className: "card stack", onSubmit: (e) => {
    e.preventDefault();
    if (!locked) save2(true);
  }, noValidate: true },
    h("div", { className: "row-between" }, h("h2", { className: "card-title plain" }, "Laporan ", fmtWeek(ws)), h(ReportPill, { r: existing })),
    ret && h("p", { className: "callout warn", role: "status" }, h(Icon, { name: "undo", size: 16 }), h("span", null, h("strong", null, "Catatan ", ACCOUNTS[ret.by].call, ":"), " “", ret.note, "” Perbaiki, lalu kirim ulang.")),
    status === "submitted" && h("p", { className: "callout" }, h(Icon, { name: "clock", size: 16 }), h("span", null, "Sedang diperiksa Kepala Sekolah. Laporan tidak bisa diubah sampai disetujui atau dikembalikan.")),
    status === "approved" && h("p", { className: "callout ok" }, h(Icon, { name: "check", size: 16 }), h("span", null, "Sudah disetujui Kepala Sekolah. Menunggu diterbitkan ke orang tua.")),
    status === "published" && h("p", { className: "callout ok" }, h(Icon, { name: "check", size: 16 }), h("span", null, "Sudah disetujui dan bisa dibaca orang tua.")),
    !locked && h("div", { className: "ready" },
      h("strong", null, todo ? `${todo} bagian perlu diisi` : "Laporan siap dikirim"),
      h("ul", { className: "ready-list" }, checks.map((c) => h("li", { key: c.label, className: c.ok ? "ok" : "todo" }, h("span", { className: "ready-ico", "aria-hidden": "true" }, h(Icon, { name: c.ok ? "check" : "edit", size: 14 })), h("span", null, c.label), h("em", null, c.ok ? c.auto ? "Terisi otomatis" : "Sudah diisi" : c.soft ? "Boleh dilengkapi" : "Perlu diisi"))))),
    h("fieldset", { className: "plain-set stack", disabled: locked },
      h(Field, { label: "1. Tema minggu ini", htmlFor: "rep-theme" }, h("input", { id: "rep-theme", className: "input", value: f.theme, onChange: set("theme"), placeholder: "mis. Batik dan Warna Alam" })),
      h("div", { className: "field" },
        h("div", { className: "row-between" }, h("label", { className: "label", htmlFor: "rep-acts" }, "2. Kegiatan minggu ini"), editToggle(editActs, setEditActs)),
        editActs ? h("textarea", { id: "rep-acts", className: "input", rows: "4", value: f.activities, onChange: set("activities") }) : actList.length ? h("ul", { className: "auto-list" }, actList.map((t, i) => h("li", { key: i }, h(Icon, { name: "check", size: 14 }), t))) : h("p", { className: "muted small" }, "Belum ada kegiatan minggu ini. Ketuk “Ubah” untuk menulis."),
        h("span", { className: "hint" }, weekActs.length ? `Diambil otomatis dari ${weekActs.length} kegiatan yang sudah dikirim.` : "Satu kegiatan per baris.")),
      h("div", { className: "field" },
        h("div", { className: "row-between" }, h("label", { className: "label", htmlFor: "rep-skills" }, "3. Keterampilan yang dilatih"), editToggle(editSkills, setEditSkills)),
        editSkills ? h("input", { id: "rep-skills", className: "input", value: f.skills, onChange: set("skills") }) : skillList.length ? h("div", { className: "tags" }, skillList.map((t) => h(Pill, { key: t, tone: "info" }, t))) : h("p", { className: "muted small" }, "Belum ada keterampilan."),
        h("span", { className: "hint" }, "Diambil otomatis dari kegiatan.")),
      h("div", { className: "field" },
        h("div", { className: "row-between" }, h("span", { className: "label" }, "4. Catatan tiap anak"), !locked && h("button", { type: "button", className: "btn btn-ghost btn-sm", onClick: fillAll }, "Isi dari observasi")),
        h("span", { className: "hint" }, "Terisi dari observasi minggu ini. Hanya dilihat orang tua anak itu."),
        h("div", { className: "stack-s kid-notes" }, kids.map((s) => {
          const has = !!(f.notes[s.id] || "").trim();
          if (locked) return h("div", { className: "kid-note-ro", key: s.id }, h("strong", null, s.nick), h("span", { className: has ? "" : "muted" }, has ? f.notes[s.id] : "Tidak ada catatan minggu ini"));
          return h("div", { className: "field", key: s.id }, h("label", { className: "label kid-note-label", htmlFor: `rn-${s.id}` }, s.name, " ", h(Pill, { tone: has ? "ok" : "warn", icon: has ? "check" : void 0 }, has ? "Terisi" : "Belum ada"), !photoOk(db, s.id) && h("span", { className: "muted small" }, " \xB7 tanpa foto")), h("textarea", { id: `rn-${s.id}`, className: "input", rows: "2", value: f.notes[s.id] || "", onChange: (e) => setF((x) => ({ ...x, notes: { ...x.notes, [s.id]: e.target.value } })), placeholder: "Belum ada observasi minggu ini. Tulis 1 kalimat." }));
        }))),
      h(Field, { label: "5. Ringkasan untuk orang tua (1–2 kalimat)", htmlFor: "rep-high", hint: weekActs.length && !existing ? "Usulan otomatis dari kegiatan. Silakan ubah." : "" }, h("textarea", { id: "rep-high", className: "input", rows: "2", value: f.highlights, onChange: set("highlights") })),
      h(Field, { label: "6. Catatan guru untuk kelas", htmlFor: "rep-obs" }, h("textarea", { id: "rep-obs", className: "input", rows: "2", value: f.observation, onChange: set("observation"), placeholder: "mis. Anak-anak makin sabar menunggu giliran." })),
      h("details", { className: "notes-box" }, h("summary", null, h("span", null, "Ide kegiatan di rumah (boleh dilewati)"), h(Icon, { name: "chevD", size: 16 })), h("textarea", { id: "rep-home", "aria-label": "Ide kegiatan di rumah", className: "input", rows: "3", value: f.homeIdeas, onChange: set("homeIdeas"), placeholder: "Satu ide per baris." }))),
    err && h("p", { className: "callout bad", role: "alert" }, h(Icon, { name: "info", size: 16 }), h("span", null, err)),
    h("div", { className: "form-actions" },
      h("button", { type: "button", className: "btn btn-quiet", onClick: () => setPanel({ report: { ...existing || { id: "preview", status: "draft" }, ...locked ? {} : build() } }) }, h(Icon, { name: "eye", size: 18 }), " Lihat hasil"),
      !locked && h("button", { type: "button", className: "btn btn-ghost", onClick: () => save2(false) }, "Simpan draf"),
      !locked && h("button", { type: "submit", className: "btn btn-primary" }, h(Icon, { name: "send", size: 18 }), " ", status === "revision" ? "Kirim ulang" : "Kirim ke Kepala Sekolah")));
}
function QuickObs({ me, cls }) {
  const { db, act, today, toast } = useApp();
  const h = React.createElement;
  const kids = studentsIn(cls.id);
  const ws0 = weekStart(today);
  const has = (k) => db.observations.some((o) => o.studentId === k.id && o.date >= ws0);
  const [sid, setSid] = useState4(() => (kids.find((k) => !has(k)) || kids[0]).id);
  const [area, setArea] = useState4("sosial");
  const [tpl, setTpl] = useState4("");
  const [note, setNote] = useState4("");
  const s = studentOf(sid);
  const text = [tpl, note.trim()].filter(Boolean).join(" ");
  const ok = text.length >= 8;
  const nextKid = kids.find((k) => k.id !== sid && !has(k));
  const done = kids.filter(has).length;
  const save2 = (e) => {
    e.preventDefault();
    if (!ok) return;
    act.addObservation({ studentId: sid, teacherId: me.id, area, text, date: today, milestone: "", photo: null });
    toast(nextKid ? `Catatan ${s.nick} tersimpan. Sekarang ${nextKid.nick}.` : `Catatan ${s.nick} tersimpan.`);
    if (nextKid) setSid(nextKid.id);
    setTpl("");
    setNote("");
  };
  return h("form", { className: "card stack obs-card", onSubmit: save2, noValidate: true },
    h("div", { className: "row-between" }, h("h2", { className: "card-title plain" }, "Catat observasi"), h(Pill, { tone: done >= kids.length ? "ok" : "neutral", icon: done >= kids.length ? "check" : void 0 }, done, " dari ", kids.length, " anak selesai")),
    h("div", { className: "step" }, h("span", { className: "step-label" }, "1. Pilih anak"), h("div", { className: "chips wrap", role: "group", "aria-label": "Pilih anak" }, kids.map((k) => h("button", { type: "button", key: k.id, className: `chip ${sid === k.id ? "on" : ""}`, "aria-pressed": sid === k.id, onClick: () => { setSid(k.id); setTpl(""); } }, has(k) && h(Icon, { name: "check", size: 14 }), k.nick, has(k) && h("span", { className: "sr" }, " (sudah ada catatan)"), !photoOk(db, k.id) && h(Icon, { name: "lock", size: 13 }))))),
    h("div", { className: "step" }, h("span", { className: "step-label" }, "2. Pilih area"), h("div", { className: "chips wrap", role: "group", "aria-label": "Pilih area" }, AREAS.map((a) => h("button", { type: "button", key: a.id, className: `chip chip-soft ${area === a.id ? "on" : ""}`, "aria-pressed": area === a.id, onClick: () => { setArea(a.id); setTpl(""); } }, a.short)))),
    h("div", { className: "step" }, h("span", { className: "step-label" }, "3. Pilih kalimat tentang ", s.nick), h("div", { className: "tpl-list", role: "group", "aria-label": "Pilih kalimat" }, OBS_TEMPLATES[area].map((t) => {
      const v = t.replace("{n}", s.nick);
      return h("button", { type: "button", key: t, className: `tpl-opt ${tpl === v ? "on" : ""}`, "aria-pressed": tpl === v, onClick: () => setTpl(tpl === v ? "" : v) }, h("span", { className: "tpl-radio", "aria-hidden": "true" }, tpl === v && h(Icon, { name: "check", size: 14 })), h("span", null, v));
    }))),
    h(Field, { label: "Tambahan singkat (boleh dikosongkan)", htmlFor: "qo-note" }, h("input", { id: "qo-note", className: "input", value: note, onChange: (e) => setNote(e.target.value), placeholder: tpl ? "mis. Ia tersenyum bangga." : `Atau tulis sendiri tentang ${s.nick}` })),
    h("button", { className: "btn btn-primary btn-block btn-lg", type: "submit", disabled: !ok }, h(Icon, { name: "check", size: 18 }), nextKid ? ` Simpan, lanjut ke ${nextKid.nick}` : " Simpan catatan"));
}
function Students({ me, cls, setStudentId, onBell }) {
  const { db, today } = useApp();
  const [q, setQ] = useState4("");
  const [filter, setFilter] = useState4("all");
  const ws0 = weekStart(today);
  const day = schoolDayBack(today, 0);
  const kids = studentsIn(cls.id);
  const hasObs = (s) => db.observations.some((o) => o.studentId === s.id && o.date >= ws0);
  const list = kids.filter((s) => (s.name + " " + s.parentName).toLowerCase().includes(q.trim().toLowerCase())).filter((s) => filter === "all" || filter === "noobs" && !hasObs(s) || filter === "noconsent" && !photoOk(db, s.id));
  const opts = [{ id: "all", name: "Semua", count: kids.length }, { id: "noobs", name: "Belum ada catatan minggu ini", count: kids.filter((s) => !hasObs(s)).length }, { id: "noconsent", name: "Tanpa foto", count: kids.filter((s) => !photoOk(db, s.id)).length }];
  return /* @__PURE__ */ React.createElement("div", { className: "page" }, /* @__PURE__ */ React.createElement(PageHead, { title: "Observasi", sub: `${cls.name} \xB7 catat perkembangan anak, sekitar 1 menit per anak`, who: me.id, onBell }), /* @__PURE__ */ React.createElement(QuickObs, { me, cls }), /* @__PURE__ */ React.createElement("div", { className: "stack-s" }, React.createElement("h2", { className: "q" }, "Semua anak"), React.createElement("p", { className: "muted small" }, "Ketuk nama anak untuk melihat profil dan semua catatannya."), React.createElement(Chips, { options: opts, value: filter, onChange: setFilter, label: "Saring anak" })), /* @__PURE__ */ React.createElement("section", { className: "card flush" }, /* @__PURE__ */ React.createElement("ul", { className: "list" }, list.map((s) => /* @__PURE__ */ React.createElement("li", { key: s.id }, /* @__PURE__ */ React.createElement("button", { className: "row row-btn", onClick: () => setStudentId(s.id) }, /* @__PURE__ */ React.createElement(Avatar, { name: s.name }), /* @__PURE__ */ React.createElement("span", { className: "row-main" }, /* @__PURE__ */ React.createElement("strong", null, s.name), /* @__PURE__ */ React.createElement("span", { className: "muted" }, s.age, " \xB7 orang tua: ", s.parentName)), /* @__PURE__ */ React.createElement("span", { className: "row-tags" }, /* @__PURE__ */ React.createElement(AttPill, { rec: (db.attendance[day] || {})[s.id] }), /* @__PURE__ */ React.createElement(ConsentPill, { c: consentOf(db, s.id) }), !hasObs(s) && /* @__PURE__ */ React.createElement(Pill, null, "Belum ada catatan")), /* @__PURE__ */ React.createElement(Icon, { name: "chevR", size: 18 })))), !list.length && /* @__PURE__ */ React.createElement("li", { className: "row" }, /* @__PURE__ */ React.createElement("span", { className: "muted" }, "Tidak ada siswa yang cocok dengan pencarian atau saringan ini.")))));
}
function StudentDetail({ me, cls, sid, setStudentId }) {
  const { db, act, today, toast } = useApp();
  const s = studentOf(sid);
  const blank = { area: "sosial", text: "", date: today, milestone: "", photo: null };
  const [f, setF] = useState4(blank);
  const [err, setErr] = useState4("");
  if (!s || s.classId !== cls.id) return /* @__PURE__ */ React.createElement("div", { className: "page" }, /* @__PURE__ */ React.createElement(Empty, { icon: "shield", title: "Siswa ini bukan dari kelas Anda" }, "Guru hanya dapat membuka data siswa di kelasnya."));
  const ok = photoOk(db, sid);
  const obs = sel.childObservations(db, sid);
  const days = [4, 3, 2, 1, 0].map((n) => schoolDayBack(today, n));
  const submit = (e) => {
    e.preventDefault();
    if (f.text.trim().length < 8) {
      setErr("Tulis satu kalimat pengamatan.");
      return;
    }
    act.addObservation({ studentId: sid, teacherId: me.id, area: f.area, text: f.text.trim(), date: f.date, milestone: f.milestone.trim(), photo: f.photo });
    setF(blank);
    setErr("");
    toast(s.parentId ? `Catatan tersimpan dan tampil di akun ${ACCOUNTS[s.parentId].call}.` : `Catatan untuk ${s.nick} tersimpan.`);
  };
  return /* @__PURE__ */ React.createElement("div", { className: "page" }, /* @__PURE__ */ React.createElement("header", { className: "page-head" }, /* @__PURE__ */ React.createElement("div", { className: "back-line" }, /* @__PURE__ */ React.createElement("button", { className: "btn btn-quiet btn-sm", onClick: () => setStudentId(null) }, /* @__PURE__ */ React.createElement(Icon, { name: "chevL", size: 16 }), " Semua siswa"))), /* @__PURE__ */ React.createElement("section", { className: "card contact wide" }, /* @__PURE__ */ React.createElement(Avatar, { name: s.name, size: 52 }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h1", { className: "h2" }, s.name), /* @__PURE__ */ React.createElement("span", { className: "muted" }, cls.name, " \xB7 ", s.age, " \xB7 orang tua: ", s.parentName), /* @__PURE__ */ React.createElement("div", { className: "tags" }, /* @__PURE__ */ React.createElement(ConsentPill, { c: consentOf(db, sid) }))), /* @__PURE__ */ React.createElement("div", { className: "att-5" }, /* @__PURE__ */ React.createElement("span", { className: "muted small" }, "Kehadiran 5 hari sekolah terakhir"), /* @__PURE__ */ React.createElement(AttDots, { db, sid, days }), /* @__PURE__ */ React.createElement("span", { className: "muted small legend" }, /* @__PURE__ */ React.createElement("i", { className: "ad ad-hadir" }), " hadir ", /* @__PURE__ */ React.createElement("i", { className: "ad ad-terlambat" }), " terlambat ", /* @__PURE__ */ React.createElement("i", { className: "ad ad-absen" }), " tidak hadir"))), !ok && /* @__PURE__ */ React.createElement("p", { className: "callout warn" }, /* @__PURE__ */ React.createElement(Icon, { name: "lock", size: 16 }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, consentOf(db, sid).internal === false ? `Orang tua tidak mengizinkan foto ${s.nick}.` : `Orang tua belum mengisi persetujuan foto ${s.nick}.`), " Jangan unggah foto yang menampilkan ", s.nick, ". Laporannya tetap lengkap lewat catatan tertulis dan tonggak perkembangan.")), /* @__PURE__ */ React.createElement("div", { className: "cols cols-form" }, /* @__PURE__ */ React.createElement("form", { className: "card stack", onSubmit: submit, noValidate: true }, /* @__PURE__ */ React.createElement("h2", { className: "card-title plain" }, "Tulis observasi untuk ", s.nick), /* @__PURE__ */ React.createElement("div", { className: "chips wrap", role: "group", "aria-label": "Area perkembangan" }, AREAS.map((a) => /* @__PURE__ */ React.createElement("button", { type: "button", key: a.id, className: `chip chip-soft ${f.area === a.id ? "on" : ""}`, "aria-pressed": f.area === a.id, onClick: () => setF({ ...f, area: a.id }) }, a.short))), /* @__PURE__ */ React.createElement("div", { className: "templates" }, OBS_TEMPLATES[f.area].map((t) => {
    const v = t.replace("{n}", s.nick);
    return /* @__PURE__ */ React.createElement("button", { type: "button", key: t, className: "tpl", onClick: () => setF({ ...f, text: v }) }, v);
  })), /* @__PURE__ */ React.createElement(Field, { label: "Pengamatan", htmlFor: "ob-text", hint: "Tulis yang terlihat, tanpa menilai atau membandingkan dengan anak lain." }, /* @__PURE__ */ React.createElement("textarea", { id: "ob-text", className: "input", rows: "3", value: f.text, onChange: (e) => setF({ ...f, text: e.target.value }) })), /* @__PURE__ */ React.createElement("div", { className: "grid-2" }, /* @__PURE__ */ React.createElement(Field, { label: "Tanggal", htmlFor: "ob-date" }, /* @__PURE__ */ React.createElement("input", { id: "ob-date", className: "input", type: "date", max: today, value: f.date, onChange: (e) => setF({ ...f, date: e.target.value }) })), /* @__PURE__ */ React.createElement(Field, { label: "Tonggak (opsional)", htmlFor: "ob-ms" }, /* @__PURE__ */ React.createElement("input", { id: "ob-ms", className: "input", value: f.milestone, onChange: (e) => setF({ ...f, milestone: e.target.value }), placeholder: "mis. Memakai sepatu sendiri" }))), /* @__PURE__ */ React.createElement("div", { className: "field" }, /* @__PURE__ */ React.createElement("span", { className: "label" }, ok ? "Foto pendukung (opsional)" : "Foto hasil karya, tanpa wajah anak (opsional)"), /* @__PURE__ */ React.createElement(PhotoInput, { id: "ob-photo", value: f.photo, onChange: (v) => setF({ ...f, photo: v }), cat: "seni", label: ok ? "Unggah foto" : "Unggah foto karya", hint: ok ? "Hanya terlihat oleh orang tua anak ini." : "Contoh: gambar, kain batik, atau susunan balok buatan anak." })), err && /* @__PURE__ */ React.createElement("p", { className: "callout bad", role: "alert" }, /* @__PURE__ */ React.createElement(Icon, { name: "info", size: 16 }), /* @__PURE__ */ React.createElement("span", null, err)), /* @__PURE__ */ React.createElement("button", { className: "btn btn-primary btn-block", type: "submit" }, /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 18 }), " Simpan observasi")), /* @__PURE__ */ React.createElement("div", { className: "stack" }, /* @__PURE__ */ React.createElement("section", { className: "card flush" }, /* @__PURE__ */ React.createElement("h2", { className: "card-title" }, "Riwayat observasi (", obs.length, ")"), /* @__PURE__ */ React.createElement("ul", { className: "list" }, obs.map((o) => /* @__PURE__ */ React.createElement("li", { className: "row", key: o.id }, /* @__PURE__ */ React.createElement("span", { className: "row-main" }, /* @__PURE__ */ React.createElement("span", { className: "tags" }, /* @__PURE__ */ React.createElement(Pill, { tone: "info" }, areaOf(o.area).short), o.milestone && /* @__PURE__ */ React.createElement(Pill, { tone: "sun", icon: "star" }, o.milestone)), /* @__PURE__ */ React.createElement("span", null, o.text), /* @__PURE__ */ React.createElement("span", { className: "muted small" }, fmtRel(o.date), " \xB7 ", ACCOUNTS[o.teacherId].call)))), !obs.length && /* @__PURE__ */ React.createElement("li", { className: "row" }, /* @__PURE__ */ React.createElement("span", { className: "muted" }, "Belum ada observasi untuk ", s.nick, ".")))), /* @__PURE__ */ React.createElement("section", { className: "card stack-s" }, /* @__PURE__ */ React.createElement("h2", { className: "card-title plain" }, "Pesan dengan orang tua"), s.parentId ? /* @__PURE__ */ React.createElement(Thread, { parentId: s.parentId, teacherId: me.id, side: "t" }) : /* @__PURE__ */ React.createElement("p", { className: "muted" }, "Orang tua ", s.nick, " belum memiliki akun demo. Pada prototipe ini hanya dua akun orang tua yang tersedia.")))));
}

export {
  PageHead,
  Shell,
  Stat,
  TeacherApp
};
