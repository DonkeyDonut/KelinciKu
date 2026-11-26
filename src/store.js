/* global React */
import {
  ACCOUNTS,
  ATT,
  CONSENT_KINDS,
  FEES,
  POLICY0,
  PRINCIPAL,
  STUDENTS,
  addDays,
  areaOf,
  billStatus,
  classOf,
  consentAnswered,
  consentOf,
  defaultNotifPrefs,
  dueDate,
  fmtDate,
  fmtRp,
  fmtShort,
  fmtWeek,
  outboundText,
  parentsIn,
  periodName,
  photoOk,
  seed,
  studentOf,
  studentsIn,
  syncRoster,
  threadKey,
  todayIso,
  topicOf,
  uid
} from "./data.js";

var { useState, useEffect, useMemo } = React;
// v3: persetujuan dua izin, status "disetujui" terpisah dari "terbit", data induk yang bisa dikoreksi.
// Data v2 lama tidak dimigrasi; prototipe kembali ke data contoh.
var KEY = "kelinciku-v3";
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (d && d.v === 3) return d;
  } catch (e) {
  }
  return null;
}
function save(db) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
    return;
  } catch (e) {
  }
  try {
    const strip = (x) => ({ ...x, photo: null });
    localStorage.setItem(KEY, JSON.stringify({ ...db, activities: db.activities.map(strip), observations: db.observations.map(strip) }));
  } catch (e) {
  }
}
var N = (to, title, body, link) => ({ id: uid(), uid: to, title, body, at: Date.now(), link, read: false });
var cut = (t, n) => t.length > n ? t.slice(0, n) + "…" : t;
var AUDIT_MAX = 200;
var logged = (d, by, kind, text) => [{ id: uid(), at: Date.now(), by, kind, text }, ...d.audit || []].slice(0, AUDIT_MAX);

// ---------- Notifikasi WhatsApp dan email ----------
// Gateway adalah satu-satunya titik sambung ke layanan luar. Di prototipe tidak ada pesan yang benar-benar dikirim:
// deliver() hanya mengembalikan catatan untuk "Riwayat kiriman (simulasi)". Versi nyata mengganti deliver()
// dengan panggilan ke server sekolah, yang meneruskan ke WhatsApp Business API dan layanan pengirim email.
var Gateway = {
  mode: "demo",
  deliver: (msg) => msg
};
var DEDUPE_MS = 30 * 60 * 1e3;
var quietNow = (ts) => {
  const h = new Date(ts).getHours();
  return h >= 20 || h < 6;
};
// Menentukan pesan luar untuk satu notifikasi aplikasi: kanal mana, teks umum apa, dan statusnya.
function planOutbound(outbox, n, pref) {
  const out = [];
  if (!pref) return out;
  const link = n.link || {};
  if (link.kind === "att" && link.s === "hadir") return out;
  const topic = topicOf(link);
  ["wa", "email"].forEach((ch) => {
    if (!pref[ch]) return;
    const t = pref.topics && pref.topics[topic];
    if (!t || !t[ch]) return;
    const recent = [...out, ...outbox].find((o) => o.to === n.uid && o.channel === ch && o.topic === topic && o.status !== "digabung" && n.at - o.at < DEDUPE_MS);
    let status = "terkirim";
    if (recent) status = "digabung";
    else if (ch === "email" && pref.emailMode === "harian") status = "ringkasan";
    else if (ch === "wa" && pref.quiet && quietNow(n.at)) status = "ditunda";
    out.push(Gateway.deliver({ id: uid(), to: n.uid, channel: ch, topic, text: outboundText(link, link.kind === "ann" ? n.title.replace(/^[^:]+:\s*/, "") : ""), at: n.at, status }));
  });
  return out;
}
var OUT_STATUS = {
  terkirim: "Terkirim (simulasi)",
  digabung: "Tidak dikirim ulang: digabung dengan pesan sebelumnya",
  ringkasan: "Masuk ringkasan email harian pukul 17.00",
  ditunda: "Ditunda sampai 06.00 (jam tenang)"
};
function withOutbox(prev, next) {
  if (next.notifs === prev.notifs) return next;
  const old = new Set(prev.notifs.map((n) => n.id));
  const added = next.notifs.filter((n) => !old.has(n.id) && ACCOUNTS[n.uid] && ACCOUNTS[n.uid].role === "parent");
  if (!added.length) return next;
  let outbox = next.outbox || [];
  added.slice().reverse().forEach((n) => {
    const msgs = planOutbound(outbox, n, (next.notifPrefs || {})[n.uid]);
    if (msgs.length) outbox = [...msgs, ...outbox];
  });
  return outbox === next.outbox ? next : { ...next, outbox: outbox.slice(0, 120) };
}

function useStore() {
  const [db, setDb] = useState(() => {
    const t = todayIso();
    const d = load();
    const out = d && (d.dirty || d.seedDay === t) ? d : seed(t);
    syncRoster(out);
    return out;
  });
  useEffect(() => {
    const id = setTimeout(() => save(db), 250);
    return () => clearTimeout(id);
  }, [db]);
  const act = useMemo(() => {
    const up = (fn) => setDb((d) => {
      const next = { ...withOutbox(d, fn(d)), dirty: true };
      syncRoster(next);
      return next;
    });
    const putReport = (d, r, status, logEntry) => {
      const existing = d.reports.find((x) => x.classId === r.classId && x.weekStart === r.weekStart);
      const item = { ...existing || { id: uid(), log: [] }, ...r, status, savedAt: Date.now() };
      if (logEntry) item.log = [...item.log || [], logEntry];
      const reports = existing ? d.reports.map((x) => x.id === existing.id ? item : x) : [item, ...d.reports];
      return { item, reports };
    };
    // Terbit ke orang tua: hanya dari laporan yang sudah disetujui Kepala Sekolah.
    const publishIn = (d, id, by) => {
      const r = d.reports.find((x) => x.id === id);
      if (!r || r.status !== "approved") return d;
      const now = Date.now();
      const item = { ...r, status: "published", publishedAt: now, log: [...r.log || [], { a: "publish", by, at: now }] };
      const cls = classOf(r.classId);
      const body = `${r.theme} \xB7 ${fmtWeek(r.weekStart)}`;
      const toParents = studentsIn(r.classId).filter((s) => s.parentId).map((s) => N(s.parentId, `Laporan mingguan ${s.nick} terbit`, body, { kind: "report", id, sid: s.id }));
      const toTeachers = cls.teacherIds.map((t) => N(t, `Laporan ${cls.name} terbit`, `${body} \xB7 sudah terlihat oleh orang tua`, { kind: "report", id }));
      return { ...d, reports: d.reports.map((x) => x.id === id ? item : x), notifs: [...toParents, ...toTeachers, ...d.notifs], audit: logged(d, by, "laporan", `Menerbitkan laporan ${cls.name} (${r.theme}) ke orang tua`) };
    };
    return {
      reset: () => setDb(() => {
        const d = seed(todayIso());
        syncRoster(d);
        return d;
      }),
      saveAttendance: (classId, date, records, by) => up((d) => {
        const prev = d.attendance[date] || {};
        const notifs = [...d.notifs];
        studentsIn(classId).forEach((s) => {
          const r = records[s.id];
          if (s.parentId && r && (!prev[s.id] || prev[s.id].s !== r.s)) {
            notifs.unshift(N(s.parentId, `${s.nick} tercatat ${ATT[r.s].label.toLowerCase()}`, `${fmtDate(date)}${r.note ? " \xB7 " + r.note : ""}`, { kind: "att", sid: s.id, s: r.s }));
          }
        });
        return { ...d, attendance: { ...d.attendance, [date]: { ...prev, ...records } }, attSaved: { ...d.attSaved, [`${date}|${classId}`]: { by, at: Date.now() } }, notifs, audit: logged(d, by, "kehadiran", `Menyimpan kehadiran ${classOf(classId).name} untuk ${fmtDate(date)}`) };
      }),
      publishActivity: (a) => up((d) => {
        // Pengaman terakhir: foto tidak ikut terbit bila ada anak di foto yang belum diizinkan.
        const people = a.people || [];
        const blocked = a.photo && a.faces === "some" && (!people.length || people.some((sid) => !photoOk(d, sid)));
        const item = { ...a, photo: blocked ? null : a.photo, id: uid(), at: Date.now() };
        const cls = classOf(a.classId);
        const notifs = [...parentsIn(a.classId).map((p) => N(p, `Kegiatan baru di ${cls.name}`, `${a.title}. ${a.desc}`, { kind: "activity", id: item.id })), ...d.notifs];
        return { ...d, activities: [item, ...d.activities], notifs, audit: logged(d, a.teacherId, "kegiatan", `Menerbitkan kegiatan "${a.title}" (${cls.name})${item.photo ? ` dengan foto, ${item.faces === "none" ? "tanpa wajah anak" : people.length + " anak ditandai"}` : ""}`) };
      }),
      addObservation: (o) => up((d) => {
        const item = { ...o, id: uid(), at: Date.now() };
        const s = studentOf(o.studentId);
        const t = ACCOUNTS[o.teacherId];
        const notifs = s.parentId ? [N(s.parentId, `Catatan baru untuk ${s.nick}`, `${areaOf(o.area).name} \xB7 dari ${t.call}`, { kind: "obs", id: item.id, sid: s.id }), ...d.notifs] : d.notifs;
        return { ...d, observations: [item, ...d.observations], notifs };
      }),
      // Laporan mingguan: draf -> diajukan -> (revisi) -> disetujui Kepala Sekolah -> terbit ke orang tua.
      saveDraft: (r) => up((d) => {
        const existing = d.reports.find((x) => x.classId === r.classId && x.weekStart === r.weekStart);
        const status = existing && existing.status === "revision" ? "revision" : "draft";
        return { ...d, reports: putReport(d, r, status).reports };
      }),
      submitReport: (r) => up((d) => {
        const existing = d.reports.find((x) => x.classId === r.classId && x.weekStart === r.weekStart);
        const again = existing && existing.status === "revision";
        const { item, reports } = putReport(d, r, "submitted", { a: again ? "resubmit" : "submit", by: r.teacherId, at: Date.now() });
        const cls = classOf(r.classId);
        return { ...d, reports, notifs: [N(PRINCIPAL, again ? `Perbaikan laporan ${cls.name} siap diperiksa` : `Laporan ${cls.name} menunggu diperiksa`, `${r.theme} \xB7 dari ${ACCOUNTS[r.teacherId].call}`, { kind: "review", id: item.id }), ...d.notifs], audit: logged(d, r.teacherId, "laporan", `${again ? "Mengajukan ulang" : "Mengajukan"} laporan ${cls.name} (${r.theme})`) };
      }),
      returnReport: (id, note, by) => up((d) => {
        const r = d.reports.find((x) => x.id === id);
        if (!r || r.status !== "submitted") return d;
        const item = { ...r, status: "revision", log: [...r.log || [], { a: "return", by, at: Date.now(), note }] };
        const cls = classOf(r.classId);
        return { ...d, reports: d.reports.map((x) => x.id === id ? item : x), notifs: [...cls.teacherIds.map((t) => N(t, `Laporan ${cls.name} perlu revisi`, cut(note, 80), { kind: "reportform", id })), ...d.notifs], audit: logged(d, by, "laporan", `Mengembalikan laporan ${cls.name} (${r.theme}) untuk revisi`) };
      }),
      approveReport: (id, by, publishNow) => up((d) => {
        const r = d.reports.find((x) => x.id === id);
        if (!r || r.status !== "submitted" || ACCOUNTS[by].role !== "principal") return d;
        const now = Date.now();
        const item = { ...r, status: "approved", approvedAt: now, log: [...r.log || [], { a: "approve", by, at: now }] };
        const cls = classOf(r.classId);
        let next = { ...d, reports: d.reports.map((x) => x.id === id ? item : x), audit: logged(d, by, "laporan", `Menyetujui laporan ${cls.name} (${r.theme})`) };
        if (publishNow) return publishIn(next, id, by);
        return { ...next, notifs: [...cls.teacherIds.map((t) => N(t, `Laporan ${cls.name} disetujui`, `${r.theme} \xB7 menunggu diterbitkan Kepala Sekolah`, { kind: "report", id })), ...next.notifs] };
      }),
      publishReport: (id, by) => up((d) => ACCOUNTS[by].role === "principal" ? publishIn(d, id, by) : d),
      sendMessage: (parentId, teacherId, from, text) => up((d) => {
        const k = threadKey(parentId, teacherId);
        const th = d.threads[k] || { seen: { p: 0, t: 0 }, msgs: [] };
        const now = Date.now();
        const next = { seen: { ...th.seen, [from]: now }, msgs: [...th.msgs, { from, at: now, text }] };
        const sender = from === "p" ? ACCOUNTS[parentId].call : ACCOUNTS[teacherId].call;
        const to = from === "p" ? teacherId : parentId;
        return { ...d, threads: { ...d.threads, [k]: next }, notifs: [N(to, `Pesan baru dari ${sender}`, cut(text, 70), { kind: "thread", id: k }), ...d.notifs] };
      }),
      seeThread: (k, side) => setDb((d) => {
        const th = d.threads[k];
        if (!th) return d;
        const last = th.msgs.length ? th.msgs[th.msgs.length - 1].at : 0;
        if (th.seen[side] >= last) return d;
        return { ...d, threads: { ...d.threads, [k]: { ...th, seen: { ...th.seen, [side]: Date.now() } } } };
      }),
      addAnnouncement: (a) => up((d) => {
        const item = { ...a, id: uid(), at: Date.now(), date: todayIso(), reminder: a.type === "Pengingat" };
        const parents = Object.values(ACCOUNTS).filter((x) => x.role === "parent" && x.childIds.length).map((x) => x.id);
        const to = a.audience === "all" ? [...parents, "t1", "t2", "t3", PRINCIPAL] : [...parentsIn(a.audience), ...classOf(a.audience).teacherIds];
        return { ...d, announcements: [item, ...d.announcements], notifs: [...to.map((p) => N(p, `${a.type}: ${a.title}`, cut(a.body, 80), { kind: "ann", id: item.id, reminder: item.reminder })), ...d.notifs], audit: logged(d, a.authorId, "pengumuman", `Mengirim ${a.type.toLowerCase()} "${a.title}"`) };
      }),
      removeAnnouncement: (id, by) => up((d) => {
        const a = d.announcements.find((x) => x.id === id);
        return { ...d, announcements: d.announcements.filter((x) => x.id !== id), notifs: d.notifs.filter((n) => !(n.link && n.link.kind === "ann" && n.link.id === id)), audit: a ? logged(d, by || "a1", "pengumuman", `Menarik pengumuman "${a.title}"`) : d.audit };
      }),
      readAnnouncement: (who, id) => setDb((d) => {
        const cur = d.annRead[who] || [];
        if (cur.includes(id)) return d;
        return { ...d, annRead: { ...d.annRead, [who]: [...cur, id] } };
      }),
      readNotif: (id) => setDb((d) => ({ ...d, notifs: d.notifs.map((n) => n.id === id ? { ...n, read: true } : n) })),
      readAllNotifs: (who) => setDb((d) => ({ ...d, notifs: d.notifs.map((n) => n.uid === who ? { ...n, read: true } : n) })),
      setNotifPref: (parentId, patch) => up((d) => {
        const cur = d.notifPrefs[parentId] || defaultNotifPrefs(false, false);
        const topics = { ...cur.topics };
        Object.entries(patch.topics || {}).forEach(([k, v]) => {
          topics[k] = { ...topics[k] || {}, ...v };
        });
        return { ...d, notifPrefs: { ...d.notifPrefs, [parentId]: { ...cur, ...patch, topics } } };
      }),
      setContact: (parentId, patch, by) => up((d) => ({ ...d, contacts: { ...d.contacts, [parentId]: { ...d.contacts[parentId] || {}, ...patch } }, audit: logged(d, by || "a1", "data induk", `Memperbarui kontak ${ACCOUNTS[parentId].name}`) })),
      // Persetujuan dokumentasi. patch berisi internal dan/atau external (true/false).
      setConsent: (sid, patch, by, source) => up((d) => {
        const s = studentOf(sid);
        const cur = consentOf(d, sid);
        const now = Date.now();
        const next = { ...cur, ...patch, at: now, by, source: source || "Kelinciku", version: (d.policy || POLICY0).version };
        const changes = [];
        CONSENT_KINDS.forEach((k) => {
          if (k.id in patch && patch[k.id] !== cur[k.id]) changes.push(`${k.short}: ${patch[k.id] ? "diizinkan" : "tidak diizinkan"}`);
        });
        if (!changes.length && consentAnswered(d, sid)) return d;
        const withdrew = cur.internal === true && next.internal === false;
        const staff = [...classOf(s.classId).teacherIds, PRINCIPAL, "a1"];
        const msg = withdrew ? `Izin dokumentasi internal ditarik. Jangan unggah foto yang menampilkan ${s.nick}.` : changes.join(" \xB7 ") || "Persetujuan dikonfirmasi tanpa perubahan.";
        return {
          ...d,
          consent: { ...d.consent, [sid]: next },
          consentLog: [{ id: uid(), sid, internal: next.internal, external: next.external, at: now, by, source: next.source }, ...d.consentLog || []],
          notifs: [...staff.map((t) => N(t, `Persetujuan dokumentasi ${s.nick} diperbarui`, msg, { kind: "student", id: sid })), ...d.notifs],
          audit: logged(d, by, "izin", `Persetujuan dokumentasi ${s.name}: ${changes.join(", ") || "dikonfirmasi"}`)
        };
      }),
      completeOnboarding: (pid) => up((d) => ({ ...d, onboarded: { ...d.onboarded || {}, [pid]: Date.now() } })),
      // Koreksi data induk oleh admin: kelas dan akun orang tua yang terhubung. Wajib ada alasan; tercatat di riwayat.
      changeRoster: (sid, patch, reason, by) => up((d) => {
        if (ACCOUNTS[by].role !== "admin") return d;
        const s = studentOf(sid);
        const before = { classId: s.classId, parentId: s.parentId };
        const after = { ...before, ...patch };
        const roster = { ...d.roster || {}, [sid]: { ...(d.roster || {})[sid] || {}, ...patch } };
        const parts = [];
        if (after.classId !== before.classId) parts.push(`kelas ${classOf(before.classId).name} → ${classOf(after.classId).name}`);
        if (after.parentId !== before.parentId) parts.push(`akun orang tua ${before.parentId ? ACCOUNTS[before.parentId].name : "(tidak ada)"} → ${after.parentId ? ACCOUNTS[after.parentId].name : "(tidak ada)"}`);
        if (!parts.length) return d;
        const text = `Mengoreksi data ${s.name}: ${parts.join("; ")}. Alasan: ${reason}`;
        const to = [PRINCIPAL, ...new Set([...classOf(before.classId).teacherIds, ...classOf(after.classId).teacherIds])];
        return { ...d, roster, notifs: [...to.map((t) => N(t, `Data ${s.nick} dikoreksi admin`, cut(parts.join("; "), 90), { kind: "student", id: sid })), ...d.notifs], audit: logged(d, by, "data induk", text) };
      }),
      setPolicy: (patch, by) => up((d) => ({ ...d, policy: { ...d.policy || POLICY0, ...patch, status: "draf", reviewedBy: null, reviewedAt: null }, audit: logged(d, by, "kebijakan", `Mengubah kebijakan data: ${Object.keys(patch).join(", ")}`) })),
      requestPolicyReview: (by) => up((d) => ({ ...d, policy: { ...d.policy, status: "menunggu" }, notifs: [N(PRINCIPAL, "Kebijakan data menunggu persetujuan", `Diajukan ${ACCOUNTS[by].call}`, { kind: "policy" }), ...d.notifs], audit: logged(d, by, "kebijakan", "Mengajukan kebijakan data untuk disetujui Kepala Sekolah") })),
      approvePolicy: (by) => up((d) => {
        if (ACCOUNTS[by].role !== "principal") return d;
        const v = d.policy.version;
        return { ...d, policy: { ...d.policy, status: "disetujui", reviewedBy: by, reviewedAt: Date.now() }, notifs: [N("a1", "Kebijakan data disetujui", `Versi ${v} \xB7 oleh ${ACCOUNTS[by].call}`, { kind: "policy" }), ...d.notifs], audit: logged(d, by, "kebijakan", `Menyetujui kebijakan data versi ${v}`) };
      }),
      markDownloaded: (pid, key) => setDb((d) => ({ ...d, downloads: { ...d.downloads || {}, [pid]: { ...(d.downloads || {})[pid] || {}, [key]: Date.now() } } })),
      saveTemplate: (tid, tpl) => up((d) => {
        const cur = (d.myTemplates || {})[tid] || [];
        return { ...d, myTemplates: { ...d.myTemplates || {}, [tid]: [tpl, ...cur.filter((x) => x.name !== tpl.name)].slice(0, 12) } };
      }),
      removeTemplate: (tid, name) => up((d) => ({ ...d, myTemplates: { ...d.myTemplates || {}, [tid]: ((d.myTemplates || {})[tid] || []).filter((x) => x.name !== name) } })),
      setWorkload: (tid, patch) => setDb((d) => ({ ...d, workload: { ...d.workload || {}, [tid]: { ...(d.workload || {})[tid] || {}, ...patch } } })),
      addLead: (l) => up((d) => ({ ...d, leads: [{ ...l, id: uid(), at: Date.now() }, ...d.leads], notifs: [N("a1", "Pendaftar Open House baru", `${l.name} \xB7 anak usia ${l.childAge}`, { kind: "lead" }), ...d.notifs] })),
      markPaid: (period, sid, by) => up((d) => {
        const s = studentOf(sid);
        const notifs = s.parentId ? [N(s.parentId, `SPP ${s.nick} ${periodName(period)} diterima`, `${fmtRp(FEES[s.classId])} \xB7 dicatat admin sekolah`, { kind: "bill", sid }), ...d.notifs] : d.notifs;
        return { ...d, bills: { ...d.bills, [period]: { ...d.bills[period] || {}, [sid]: { paidAt: Date.now(), by } } }, notifs };
      }),
      unmarkPaid: (period, sid) => up((d) => {
        const cur = { ...d.bills[period] || {} };
        delete cur[sid];
        return { ...d, bills: { ...d.bills, [period]: cur } };
      }),
      remindBill: (period, sid) => up((d) => {
        const s = studentOf(sid);
        const notifs = s.parentId ? [N(s.parentId, `Pengingat SPP ${s.nick} ${periodName(period)}`, `${fmtRp(FEES[s.classId])} \xB7 jatuh tempo ${fmtShort(dueDate(period))}`, { kind: "bill", sid }), ...d.notifs] : d.notifs;
        return { ...d, billReminders: { ...d.billReminders || {}, [`${period}|${sid}`]: Date.now() }, notifs };
      }),
      remindTeacher: (classId, weekStart2, by) => up((d) => {
        const cls = classOf(classId);
        return { ...d, notifs: [N(cls.waliId, "Pengingat laporan mingguan", `Laporan ${cls.name} untuk ${fmtWeek(weekStart2)} belum diajukan \xB7 dari ${ACCOUNTS[by].call}`, { kind: "reportform" }), ...d.notifs] };
      })
    };
  }, []);
  return [db, act];
}
var sel = {
  classActivities: (db, classId) => db.activities.filter((a) => a.classId === classId).sort((a, b) => b.date + b.at > a.date + a.at ? 1 : -1),
  childObservations: (db, sid) => db.observations.filter((o) => o.studentId === sid).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : b.at - a.at),
  weekObservations: (db, sid, ws, we) => db.observations.filter((o) => o.studentId === sid && o.date >= ws && o.date <= we).sort((a, b) => a.date > b.date ? 1 : -1),
  // Orang tua hanya menerima laporan yang sudah disetujui dan diterbitkan Kepala Sekolah.
  classReports: (db, classId, publishedOnly) => db.reports.filter((r) => r.classId === classId && (!publishedOnly || r.status === "published")).sort((a, b) => a.weekStart < b.weekStart ? 1 : -1),
  reviewQueue: (db) => db.reports.filter((r) => r.status === "submitted").sort((a, b) => (a.savedAt || 0) - (b.savedAt || 0)),
  publishQueue: (db) => db.reports.filter((r) => r.status === "approved").sort((a, b) => (a.approvedAt || 0) - (b.approvedAt || 0)),
  announcementsFor: (db, classIds) => db.announcements.filter((a) => a.audience === "all" || [].concat(classIds).includes(a.audience)).sort((a, b) => b.at - a.at),
  upcoming: (db, classIds, today) => db.announcements.filter((a) => a.eventDate && a.eventDate >= today && (classIds === "*" || a.audience === "all" || [].concat(classIds).includes(a.audience))).sort((a, b) => a.eventDate > b.eventDate ? 1 : -1),
  notifs: (db, who) => db.notifs.filter((n) => n.uid === who).sort((a, b) => b.at - a.at),
  unread: (db, who) => db.notifs.filter((n) => n.uid === who && !n.read).length,
  threadUnread: (th, side) => th ? th.msgs.filter((m) => m.from !== side && m.at > (th.seen[side] || 0)).length : 0,
  weekAttendance: (db, sid, ws) => {
    const out = { hadir: 0, terlambat: 0, absen: 0, days: 0 };
    [0, 1, 2, 3, 4].forEach((n) => {
      const r = (db.attendance[addDays(ws, n)] || {})[sid];
      if (r) {
        out[r.s]++;
        out.days++;
      }
    });
    return out;
  },
  billSummary: (db, period, today) => {
    const out = { paid: 0, due: 0, late: 0, total: STUDENTS.length, collected: 0, expected: 0 };
    STUDENTS.forEach((s) => {
      const st = billStatus(db.bills, period, s.id, today);
      out[st.k]++;
      out.expected += FEES[s.classId];
      if (st.k === "paid") out.collected += FEES[s.classId];
    });
    return out;
  },
  attSummary: (db, classId, date) => {
    const day = db.attendance[date] || {};
    const out = { hadir: 0, terlambat: 0, absen: 0, kosong: 0, total: 0, saved: db.attSaved[`${date}|${classId}`] || null };
    studentsIn(classId).forEach((s) => {
      out.total++;
      const r = day[s.id];
      if (r) out[r.s]++;
      else out.kosong++;
    });
    return out;
  }
};

export {
  OUT_STATUS,
  sel,
  useStore
};
