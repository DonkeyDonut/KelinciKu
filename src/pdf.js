/* global React */
import {
  ACCOUNTS,
  NO_PHOTO_TEXT,
  addDays,
  areaOf,
  catOf,
  classOf,
  fmtDate,
  fmtShort,
  fmtWeek,
  localDay,
  photoOk
} from "./data.js";
import {
  sel
} from "./store.js";

// PDF dibuat di perangkat pengguna dengan jsPDF. Satu fungsi renderReport() dipakai untuk laporan mingguan
// dan untuk arsip gabungan (per bulan atau per semester).
var JSPDF_URL = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
var loading = null;
function loadJsPdf() {
  if (window.jspdf && window.jspdf.jsPDF) return Promise.resolve(window.jspdf.jsPDF);
  if (!loading) {
    loading = new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = JSPDF_URL;
      s.async = true;
      s.onload = () => window.jspdf && window.jspdf.jsPDF ? res(window.jspdf.jsPDF) : rej(new Error("jsPDF tidak tersedia"));
      s.onerror = () => {
        loading = null;
        rej(new Error("jsPDF gagal dimuat"));
      };
      document.head.appendChild(s);
    });
  }
  return loading;
}
var clean = (t) => String(t || "").replace(/[–—]/g, "-").replace(/…/g, "...").replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/·/g, "-").replace(/±/g, "+/-").replace(/→/g, "->");
var C = { forest: [52, 74, 56], sage: [132, 148, 119], terra: [199, 123, 92], ink: [41, 45, 41], muted: [99, 108, 97], line: [228, 224, 211], ivory: [248, 246, 240], sageSoft: [232, 236, 226], sunSoft: [250, 241, 216] };
var PW = 210, PH = 297, PM = 18, PCW = PW - PM * 2;
var docId = (r, child) => `KLC-${r.classId.toUpperCase()}-${r.weekStart.replace(/-/g, "")}-${child.id.toUpperCase()}`;
function pdfLogo(doc, x, y, s) {
  doc.setFillColor(...C.ivory);
  doc.roundedRect(x, y, s, s, s * 0.22, s * 0.22, "F");
  doc.setFillColor(...C.forest);
  doc.ellipse(x + s * 0.39, y + s * 0.33, s * 0.08, s * 0.19, "F");
  doc.ellipse(x + s * 0.61, y + s * 0.33, s * 0.08, s * 0.19, "F");
  doc.circle(x + s * 0.5, y + s * 0.63, s * 0.22, "F");
  doc.setFillColor(...C.terra);
  doc.circle(x + s * 0.5, y + s * 0.67, s * 0.04, "F");
}
function pdfKit(doc) {
  const k = { y: PM };
  k.ensure = (hh) => {
    if (k.y + hh > PH - 20) {
      doc.addPage();
      k.y = PM;
    }
  };
  k.text = (str, size = 10.5, color = C.ink, style = "normal", gap = 1.6, indent = 0) => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lh = size * 0.42 + gap * 0.4;
    doc.splitTextToSize(clean(str), PCW - indent).forEach((ln) => {
      k.ensure(lh);
      doc.text(ln, PM + indent, k.y + size * 0.35);
      k.y += lh;
    });
  };
  k.heading = (str) => {
    k.y += 4;
    k.ensure(14);
    doc.setDrawColor(...C.line);
    doc.line(PM, k.y, PW - PM, k.y);
    k.y += 5;
    k.text(str.toUpperCase(), 9, C.forest, "bold");
    k.y += 1.5;
  };
  k.bullets = (items) => items.forEach((it) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.splitTextToSize(clean(it), PCW - 6).forEach((ln, i) => {
      k.ensure(5.4);
      if (i === 0) {
        doc.setTextColor(...C.sage);
        doc.text("-", PM, k.y + 3.7);
      }
      doc.setTextColor(...C.ink);
      doc.text(ln, PM + 5, k.y + 3.7);
      k.y += 5.4;
    });
  });
  k.box = (rows, fill) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    const all = rows.flatMap(([str, b]) => doc.splitTextToSize(clean(str), PCW - 10).map((ln) => [ln, b]));
    const hh = all.length * 5.4 + 8;
    k.ensure(hh);
    doc.setFillColor(...fill);
    doc.roundedRect(PM, k.y, PCW, hh, 2.5, 2.5, "F");
    let yy = k.y + 7.5;
    all.forEach(([ln, b]) => {
      doc.setFont("helvetica", b ? "bold" : "normal");
      doc.setTextColor(...C.ink);
      doc.text(ln, PM + 5, yy);
      yy += 5.4;
    });
    k.y += hh + 2;
  };
  return k;
}
function pdfBand(doc, title, right) {
  doc.setFillColor(...C.forest);
  doc.rect(0, 0, PW, 30, "F");
  pdfLogo(doc, PM, 7, 16);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text(clean(title), PM + 21, 14);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text("SNIK - Sekolah Nusantara Ibu Kelinci", PM + 21, 20.5);
  if (right) doc.text(clean(right), PW - PM, 14, { align: "right" });
}
// Satu laporan mingguan untuk satu anak, dimulai di halaman baru.
function renderReport(doc, { r, child, db }, newPage) {
  if (newPage) doc.addPage();
  const k = pdfKit(doc);
  const cls = classOf(r.classId);
  const t = ACCOUNTS[r.teacherId];
  const we = addDays(r.weekStart, 4);
  const obs = sel.weekObservations(db, child.id, r.weekStart, we);
  const note = (r.studentNotes || {})[child.id];
  const att = sel.weekAttendance(db, child.id, r.weekStart);
  const submit = (r.log || []).filter((l) => l.a === "submit" || l.a === "resubmit").pop();
  const approve = (r.log || []).filter((l) => l.a === "approve").pop();
  const publish = (r.log || []).filter((l) => l.a === "publish").pop();
  const photos = photoOk(db, child.id);
  pdfBand(doc, "Laporan Mingguan", fmtWeek(r.weekStart));
  k.y = 40;
  k.text(child.name, 18, C.ink, "bold");
  k.y += 1;
  k.text(`${cls.name} - ${cls.level} - Wali kelas: ${ACCOUNTS[cls.waliId].name}`, 10, C.muted);
  k.text(`Periode: ${fmtDate(r.weekStart)} sampai ${fmtDate(we)}`, 10, C.muted);
  k.y += 3;
  k.text(`Tema minggu ini: ${r.theme}`, 13, C.forest, "bold");
  k.heading("Ringkasan");
  k.text(r.highlights);
  if (note) {
    k.y += 2;
    k.box([[`Catatan untuk ${child.nick}`, true], [note, false]], C.sunSoft);
  }
  if (att.days) {
    k.heading("Kehadiran minggu ini");
    k.text(`${att.hadir} hari hadir${att.terlambat ? `, ${att.terlambat} hari datang terlambat` : ""}${att.absen ? `, ${att.absen} hari tidak hadir` : ""} dari ${att.days} hari tercatat.`);
  }
  k.heading(`Perkembangan ${child.nick} minggu ini`);
  if (obs.length) obs.forEach((o) => {
    k.ensure(12);
    k.text(`${fmtShort(o.date)} - ${areaOf(o.area).name}${o.milestone ? " - Tonggak: " + o.milestone : ""}`, 9, C.muted, "bold", 0.6);
    k.text(o.text);
    k.y += 1.5;
  });
  else k.text(`Belum ada catatan individual untuk ${child.nick} pada minggu ini.`, 10.5, C.muted);
  k.heading("Kegiatan yang dilakukan");
  k.bullets(r.activities);
  k.heading("Keterampilan dan capaian belajar");
  k.text(r.skills.join(", "));
  const areas = [...new Set(obs.map((o) => areaOf(o.area).name))];
  if (areas.length) k.text(`Area perkembangan yang teramati: ${areas.join(", ")}.`, 10, C.muted);
  k.heading("Catatan guru");
  k.text(r.observation);
  k.heading("Dokumentasi foto");
  if (photos) {
    const ph0 = (r.photos || []).slice(0, 4);
    if (!ph0.length) k.text("Tidak ada foto minggu ini.", 10.5, C.muted);
    const pw = (PCW - 6) / 2, phh = pw * 0.66;
    for (let i = 0; i < ph0.length; i += 2) {
      k.ensure(phh + 9);
      ph0.slice(i, i + 2).forEach((p, j) => {
        const x = PM + j * (pw + 6);
        if (p.src) {
          try {
            doc.addImage(p.src, "JPEG", x, k.y, pw, phh);
          } catch (e) {
            doc.setFillColor(...C.sage);
            doc.rect(x, k.y, pw, phh, "F");
          }
        } else {
          const tone = { forest: C.forest, terra: C.terra, sage: C.sage }[catOf(p.cat).tone];
          doc.setFillColor(...tone);
          doc.roundedRect(x, k.y, pw, phh, 2, 2, "F");
          doc.setTextColor(255, 255, 255);
          doc.setFontSize(9);
          doc.text("Foto contoh", x + pw / 2, k.y + phh / 2, { align: "center" });
        }
        doc.setTextColor(...C.muted);
        doc.setFontSize(8.5);
        doc.text(doc.splitTextToSize(clean(p.caption || ""), pw)[0] || "", x, k.y + phh + 4.5);
      });
      k.y += phh + 9;
    }
  } else {
    k.box([[NO_PHOTO_TEXT, true], [`Perkembangan ${child.nick} didokumentasikan lewat catatan guru, kehadiran, dan capaian belajar di laporan ini.`, false]], C.sageSoft);
  }
  if (r.homeIdeas && r.homeIdeas.length) {
    k.heading("Coba di rumah");
    k.bullets(r.homeIdeas);
  }
  k.heading("Persetujuan dan penerbitan");
  k.text(`Disusun oleh: ${t.name}, ${t.title}${submit ? ` - diajukan ${fmtDate(localDay(submit.at))}` : ""}`);
  if (approve) k.text(`Diperiksa dan disetujui: ${ACCOUNTS[approve.by].name}, ${ACCOUNTS[approve.by].title} - ${fmtDate(localDay(approve.at))}`);
  if (publish) k.text(`Diterbitkan ke orang tua: ${fmtDate(localDay(publish.at))}`);
  k.text(`Nomor dokumen: ${docId(r, child)}`, 9, C.muted);
}
function pdfFooters(doc, child) {
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(...C.muted);
    doc.setFont("helvetica", "normal");
    doc.text(clean(`Dokumen pribadi untuk orang tua ${child.name}. Dibuat dari Kelinciku (prototipe, data contoh).`), PM, PH - 10);
    doc.text(`Halaman ${i} dari ${n}`, PW - PM, PH - 10, { align: "right" });
  }
}
function buildReportPdf(JsPDF, args) {
  const doc = new JsPDF({ unit: "mm", format: "a4", compress: true });
  renderReport(doc, args, false);
  pdfFooters(doc, args.child);
  return doc;
}
// Arsip: sampul + daftar isi dengan nomor halaman, lalu laporan-laporan mingguan berurutan.
function buildArchivePdf(JsPDF, { reports, child, db, label }) {
  const doc = new JsPDF({ unit: "mm", format: "a4", compress: true });
  const list = [...reports].sort((a, b) => a.weekStart > b.weekStart ? 1 : -1);
  // Halaman 1 disiapkan untuk sampul; setiap laporan mulai di halaman baru.
  const firstPages = list.map((r) => {
    const start = doc.getNumberOfPages() + 1;
    renderReport(doc, { r, child, db }, true);
    return start;
  });
  doc.setPage(1);
  const k = pdfKit(doc);
  pdfBand(doc, "Arsip Laporan Mingguan", label);
  k.y = 44;
  k.text(child.name, 20, C.ink, "bold");
  k.y += 1;
  const classes = [...new Set(list.map((r) => classOf(r.classId).name))].join(", ");
  k.text(`${classes} - ${list.length} laporan mingguan`, 10.5, C.muted);
  if (list.length) k.text(`Periode: ${fmtDate(list[0].weekStart)} sampai ${fmtDate(addDays(list[list.length - 1].weekStart, 4))}`, 10.5, C.muted);
  k.y += 2;
  k.box([["Untuk apa dokumen ini", true], ["Kumpulan laporan mingguan yang sudah diperiksa dan disetujui Kepala Sekolah SNIK. Dokumen ini bisa dipakai sebagai dokumentasi pendukung, misalnya saat anak melanjutkan ke sekolah dasar.", false]], C.sageSoft);
  if (!photoOk(db, child.id)) k.box([[NO_PHOTO_TEXT, false]], C.sunSoft);
  k.heading("Daftar isi");
  list.forEach((r, i) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(...C.ink);
    doc.text(clean(`${fmtWeek(r.weekStart)} - ${r.theme}`), PM, k.y + 3.7);
    doc.setTextColor(...C.muted);
    doc.text(`hal. ${firstPages[i]}`, PW - PM, k.y + 3.7, { align: "right" });
    k.y += 5.8;
  });
  pdfFooters(doc, child);
  return doc;
}
async function offer(blob, filename) {
  const c = window.claude;
  if (c && typeof c.use === "function") {
    let dl = null;
    try {
      dl = await c.use("downloads");
    } catch (e) {
      dl = null;
    }
    if (dl) {
      try {
        await dl.save({ filename, data: blob });
        return "saved";
      } catch (e) {
        if (e && e.code === "declined") return "declined";
        if (e && e.code === "rate_limited") return "busy";
        if (e && !["unavailable", "not_granted", "capability_disabled", "capability_removed"].includes(e.code)) return "error";
      }
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4e3);
  return "saved";
}
var pdfName = (r, child) => `Laporan-Mingguan-${child.nick}-${r.weekStart}.pdf`;
var fmtSize = (b) => b > 1048576 ? `${(b / 1048576).toFixed(1).replace(".", ",")} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;
async function downloadReportPdf(args) {
  let JsPDF;
  try {
    JsPDF = await loadJsPdf();
  } catch (e) {
    return { res: "offline" };
  }
  const blob = buildReportPdf(JsPDF, args).output("blob");
  return { res: await offer(blob, pdfName(args.r, args.child)), size: blob.size };
}
async function downloadArchivePdf(args) {
  let JsPDF;
  try {
    JsPDF = await loadJsPdf();
  } catch (e) {
    return { res: "offline" };
  }
  const blob = buildArchivePdf(JsPDF, args).output("blob");
  return { res: await offer(blob, `Arsip-Laporan-${args.child.nick}-${args.file}.pdf`), size: blob.size };
}
var PDF_MESSAGES = {
  saved: "PDF siap. Simpan, cetak, atau kirim ke sekolah tujuan.",
  declined: "Unduhan dibatalkan.",
  busy: "Tunggu sebentar, unduhan sebelumnya masih terbuka.",
  offline: "PDF belum bisa dibuat. Periksa koneksi internet, lalu coba lagi.",
  error: "PDF belum bisa diunduh di tampilan ini. Coba buka halaman di browser."
};

export {
  PDF_MESSAGES,
  downloadArchivePdf,
  downloadReportPdf,
  fmtSize
};
