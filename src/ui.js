/* global React */
import {
  ACCOUNTS,
  ATT,
  NO_PHOTO_TEXT,
  addDays,
  areaOf,
  catOf,
  classOf,
  fmtDate,
  fmtRel,
  fmtShort,
  fmtStamp,
  fmtTime,
  fmtWeek,
  fromIso,
  localDay,
  photoOk,
  reportStatus,
  studentOf,
  studentsIn,
  threadKey
} from "./data.js";
import {
  sel
} from "./store.js";

var { useState: useState2, useEffect: useEffect2, useRef, useContext, createContext } = React;
var Ctx = createContext(null);
var useApp = () => useContext(Ctx);
var P = (d) => /* @__PURE__ */ React.createElement("path", { d });
var ICONS = {
  home: P("M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"),
  image: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("rect", { x: "3", y: "4", width: "18", height: "16", rx: "2" }), /* @__PURE__ */ React.createElement("circle", { cx: "8.5", cy: "9.5", r: "1.5" }), P("M21 15.5l-5-5L6 20")),
  sprout: /* @__PURE__ */ React.createElement(React.Fragment, null, P("M12 21v-9"), P("M12 14c0-3.6-2.6-6-7.5-6 0 4 2.6 6 7.5 6z"), P("M12 11.5c0-3 2.2-5.5 7-5.5 0 3.6-2.4 5.5-7 5.5z")),
  message: P("M21 12a8 8 0 0 1-11.7 7.1L4 20.5l1.2-4.8A8 8 0 1 1 21 12z"),
  user: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "8", r: "4" }), P("M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5")),
  bell: /* @__PURE__ */ React.createElement(React.Fragment, null, P("M6 9.5a6 6 0 1 1 12 0c0 5.5 2.5 7 2.5 7h-17S6 15 6 9.5z"), P("M10 20a2 2 0 0 0 4 0")),
  calendar: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("rect", { x: "3", y: "5", width: "18", height: "16", rx: "2" }), P("M3 10h18M8 3v4M16 3v4")),
  check: P("M5 12.5l4.5 4.5L19 7.5"),
  clock: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "12", r: "9" }), P("M12 7.5V12l3 2")),
  x: P("M6 6l12 12M18 6L6 18"),
  chevR: P("M9 5l7 7-7 7"),
  chevL: P("M15 5l-7 7 7 7"),
  chevD: P("M5 9l7 7 7-7"),
  plus: P("M12 5v14M5 12h14"),
  search: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("circle", { cx: "11", cy: "11", r: "7" }), P("M20 20l-3.8-3.8")),
  users: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("circle", { cx: "9", cy: "8", r: "3.5" }), P("M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5"), P("M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2.2.7 3.5 2.4 3.5 5.2")),
  clipboard: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("rect", { x: "5", y: "4", width: "14", height: "17", rx: "2" }), P("M9 4V3h6v1"), P("M9 12.5l2 2 4-4.5")),
  megaphone: /* @__PURE__ */ React.createElement(React.Fragment, null, P("M4 10v4a1 1 0 0 0 1 1h2l8 4V5L7 9H5a1 1 0 0 0-1 1z"), P("M18.5 9.5a4 4 0 0 1 0 5")),
  file: /* @__PURE__ */ React.createElement(React.Fragment, null, P("M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"), P("M14 3v5h5M9 13h6M9 17h6")),
  grid: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("rect", { x: "3.5", y: "3.5", width: "7", height: "7", rx: "1.5" }), /* @__PURE__ */ React.createElement("rect", { x: "13.5", y: "3.5", width: "7", height: "7", rx: "1.5" }), /* @__PURE__ */ React.createElement("rect", { x: "3.5", y: "13.5", width: "7", height: "7", rx: "1.5" }), /* @__PURE__ */ React.createElement("rect", { x: "13.5", y: "13.5", width: "7", height: "7", rx: "1.5" })),
  camera: /* @__PURE__ */ React.createElement(React.Fragment, null, P("M4 8h3l1.5-2.5h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"), /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "13", r: "3.5" })),
  shield: /* @__PURE__ */ React.createElement(React.Fragment, null, P("M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z"), P("M9 12l2 2 4-4")),
  send: /* @__PURE__ */ React.createElement(React.Fragment, null, P("M21 3L10.5 13.5"), P("M21 3l-6.5 18-4-7.5L3 9.5z")),
  swap: /* @__PURE__ */ React.createElement(React.Fragment, null, P("M7 4L3 8l4 4M3 8h14"), P("M17 12l4 4-4 4M21 16H7")),
  edit: /* @__PURE__ */ React.createElement(React.Fragment, null, P("M4 20h4L19 9l-4-4L4 16z"), P("M13.5 6.5l4 4")),
  pin: /* @__PURE__ */ React.createElement(React.Fragment, null, P("M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"), /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "9.5", r: "2.5" })),
  star: P("M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z"),
  arrowR: P("M5 12h14M13 6l6 6-6 6"),
  refresh: /* @__PURE__ */ React.createElement(React.Fragment, null, P("M20 11a8 8 0 0 0-14.5-3.5L4 9M4 4v5h5"), P("M4 13a8 8 0 0 0 14.5 3.5L20 15M20 20v-5h-5")),
  eye: /* @__PURE__ */ React.createElement(React.Fragment, null, P("M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"), /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "12", r: "3" })),
  info: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "12", r: "9" }), P("M12 11v5.5M12 7.6v.4")),
  book: /* @__PURE__ */ React.createElement(React.Fragment, null, P("M5 4h13a1 1 0 0 1 1 1v15H7a2 2 0 0 1-2-2z"), P("M5 18a2 2 0 0 1 2-2h12")),
  phone: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("rect", { x: "7", y: "3", width: "10", height: "18", rx: "2" }), P("M11 17.5h2")),
  monitor: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("rect", { x: "3", y: "4", width: "18", height: "12", rx: "2" }), P("M8 20h8M12 16v4")),
  wallet: /* @__PURE__ */ React.createElement(React.Fragment, null, P("M5 7.5V6a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1.5"), /* @__PURE__ */ React.createElement("rect", { x: "3", y: "7.5", width: "18", height: "12", rx: "2" }), P("M16 13.5h1.5")),
  download: /* @__PURE__ */ React.createElement(React.Fragment, null, P("M12 4v11M7 10.5l5 5 5-5"), P("M5 19h14")),
  mail: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("rect", { x: "3", y: "5.5", width: "18", height: "13", rx: "2" }), P("M3.5 7l8.5 6 8.5-6")),
  chat: /* @__PURE__ */ React.createElement(React.Fragment, null, P("M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3.5 20l1.2-4.1A8.5 8.5 0 1 1 20.5 11.5z"), P("M9 10.5c.5 2 2.3 3.8 4.5 4.3l1.2-1.1 1.7.7")),
  lock: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("rect", { x: "5", y: "10.5", width: "14", height: "10", rx: "2" }), P("M8 10.5V8a4 4 0 0 1 8 0v2.5")),
  undo: /* @__PURE__ */ React.createElement(React.Fragment, null, P("M9 14L4 9l5-5"), P("M4 9h10.5a5.5 5.5 0 0 1 0 11H11")),
  door: /* @__PURE__ */ React.createElement(React.Fragment, null, P("M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M3 21h18"), P("M14.5 12v1"))
};
function Icon({ name, size = 20 }) {
  return /* @__PURE__ */ React.createElement("svg", { className: "ico", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.7", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, ICONS[name] || null);
}
function Logo({ size = 28 }) {
  return /* @__PURE__ */ React.createElement("svg", { className: "logo", width: size, height: size, viewBox: "0 0 32 32", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("rect", { width: "32", height: "32", rx: "8", fill: "var(--forest)" }), /* @__PURE__ */ React.createElement("ellipse", { cx: "12.4", cy: "10.5", rx: "2.6", ry: "6", fill: "var(--ivory)", transform: "rotate(-10 12.4 10.5)" }), /* @__PURE__ */ React.createElement("ellipse", { cx: "19.6", cy: "10.5", rx: "2.6", ry: "6", fill: "var(--ivory)", transform: "rotate(10 19.6 10.5)" }), /* @__PURE__ */ React.createElement("circle", { cx: "16", cy: "20", r: "7", fill: "var(--ivory)" }), /* @__PURE__ */ React.createElement("circle", { cx: "16", cy: "21.5", r: "1.3", fill: "var(--terra)" }));
}
function MotifDefs() {
  const st = { fill: "none", stroke: "#fff", strokeOpacity: 0.34, strokeWidth: 1.2 };
  return /* @__PURE__ */ React.createElement("svg", { width: "0", height: "0", style: { position: "absolute" }, "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement("pattern", { id: "m-kawung", width: "44", height: "44", patternUnits: "userSpaceOnUse" }, /* @__PURE__ */ React.createElement("g", { ...st }, /* @__PURE__ */ React.createElement("ellipse", { cx: "22", cy: "11", rx: "6.5", ry: "10" }), /* @__PURE__ */ React.createElement("ellipse", { cx: "22", cy: "33", rx: "6.5", ry: "10" }), /* @__PURE__ */ React.createElement("ellipse", { cx: "11", cy: "22", rx: "10", ry: "6.5" }), /* @__PURE__ */ React.createElement("ellipse", { cx: "33", cy: "22", rx: "10", ry: "6.5" }), /* @__PURE__ */ React.createElement("circle", { cx: "22", cy: "22", r: "1.6" }), /* @__PURE__ */ React.createElement("circle", { cx: "0", cy: "0", r: "2.5" }), /* @__PURE__ */ React.createElement("circle", { cx: "44", cy: "0", r: "2.5" }), /* @__PURE__ */ React.createElement("circle", { cx: "0", cy: "44", r: "2.5" }), /* @__PURE__ */ React.createElement("circle", { cx: "44", cy: "44", r: "2.5" }))), /* @__PURE__ */ React.createElement("pattern", { id: "m-parang", width: "40", height: "26", patternUnits: "userSpaceOnUse", patternTransform: "rotate(-38)" }, /* @__PURE__ */ React.createElement("g", { ...st }, /* @__PURE__ */ React.createElement("path", { d: "M0 13C10 0 10 26 20 13S30 26 40 13" }), /* @__PURE__ */ React.createElement("path", { d: "M0 0h40" }), /* @__PURE__ */ React.createElement("circle", { cx: "10", cy: "13", r: "1.5" }), /* @__PURE__ */ React.createElement("circle", { cx: "30", cy: "13", r: "1.5" }))), /* @__PURE__ */ React.createElement("pattern", { id: "m-truntum", width: "34", height: "34", patternUnits: "userSpaceOnUse" }, /* @__PURE__ */ React.createElement("g", { ...st }, /* @__PURE__ */ React.createElement("path", { d: "M17 9v16M9 17h16M11.5 11.5l11 11M22.5 11.5l-11 11" }), /* @__PURE__ */ React.createElement("circle", { cx: "0", cy: "0", r: "1.6" }), /* @__PURE__ */ React.createElement("circle", { cx: "34", cy: "0", r: "1.6" }), /* @__PURE__ */ React.createElement("circle", { cx: "0", cy: "34", r: "1.6" }), /* @__PURE__ */ React.createElement("circle", { cx: "34", cy: "34", r: "1.6" }))), /* @__PURE__ */ React.createElement("pattern", { id: "m-ceplok", width: "44", height: "44", patternUnits: "userSpaceOnUse" }, /* @__PURE__ */ React.createElement("g", { ...st }, /* @__PURE__ */ React.createElement("path", { d: "M22 3L41 22L22 41L3 22Z" }), /* @__PURE__ */ React.createElement("circle", { cx: "22", cy: "22", r: "7" }), /* @__PURE__ */ React.createElement("circle", { cx: "22", cy: "22", r: "2" }), /* @__PURE__ */ React.createElement("path", { d: "M0 0l5 5M44 0l-5 5M0 44l5-5M44 44l-5-5" }))), /* @__PURE__ */ React.createElement("pattern", { id: "m-tumpal", width: "30", height: "30", patternUnits: "userSpaceOnUse" }, /* @__PURE__ */ React.createElement("g", { ...st }, /* @__PURE__ */ React.createElement("path", { d: "M0 30L15 2L30 30Z" }), /* @__PURE__ */ React.createElement("path", { d: "M8 30L15 16L22 30" }), /* @__PURE__ */ React.createElement("circle", { cx: "15", cy: "24", r: "1.4" }))), /* @__PURE__ */ React.createElement("pattern", { id: "m-lereng", width: "22", height: "22", patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, /* @__PURE__ */ React.createElement("g", { ...st }, /* @__PURE__ */ React.createElement("path", { d: "M0 0h22M0 11h22", strokeDasharray: "1 5" }), /* @__PURE__ */ React.createElement("path", { d: "M0 5.5h22" }), /* @__PURE__ */ React.createElement("circle", { cx: "11", cy: "16.5", r: "2.2" })))));
}
function PhotoTile({ src, cat, ratio = "16 / 10", alt = "", tag = true, className = "" }) {
  const c = catOf(cat);
  return /* @__PURE__ */ React.createElement("div", { className: `tile tone-${c.tone} ${className}`, style: { aspectRatio: ratio } }, src ? /* @__PURE__ */ React.createElement("img", { src, alt }) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("svg", { className: "tile-motif", width: "100%", height: "100%", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("rect", { width: "100%", height: "100%", fill: `url(#m-${c.motif})` })), tag && /* @__PURE__ */ React.createElement("span", { className: "tile-tag" }, /* @__PURE__ */ React.createElement(Icon, { name: "camera", size: 12 }), " Foto contoh")));
}
function readPhoto(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onerror = rej;
    r.onload = () => {
      const img = new Image();
      img.onerror = rej;
      img.onload = () => {
        const k = Math.min(1, 900 / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        res(c.toDataURL("image/jpeg", 0.72));
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });
}
function PhotoInput({ id, value, onChange, cat, hint, label }) {
  const [err, setErr] = useState2("");
  const pick = async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setErr("Berkas harus berupa gambar (JPG atau PNG).");
      return;
    }
    try {
      onChange(await readPhoto(f));
      setErr("");
    } catch (x) {
      setErr("Foto tidak bisa dibaca. Coba berkas lain.");
    }
  };
  return /* @__PURE__ */ React.createElement("div", { className: "photo-input" }, /* @__PURE__ */ React.createElement(PhotoTile, { src: value, cat, ratio: "4 / 3", tag: false }), /* @__PURE__ */ React.createElement("div", { className: "photo-input-side" }, /* @__PURE__ */ React.createElement("label", { className: "btn btn-ghost btn-sm", htmlFor: id }, /* @__PURE__ */ React.createElement(Icon, { name: "camera", size: 16 }), " ", value ? "Ganti foto" : label || "Unggah foto"), /* @__PURE__ */ React.createElement("input", { id, className: "sr", type: "file", accept: "image/*", onChange: pick }), value && /* @__PURE__ */ React.createElement("button", { type: "button", className: "btn btn-quiet btn-sm", onClick: () => onChange(null) }, "Hapus foto"), /* @__PURE__ */ React.createElement("p", { className: "hint" }, err || hint || "Tanpa foto, kartu memakai motif batik sesuai kategori.")));
}
var Pill = ({ tone = "neutral", icon, children }) => /* @__PURE__ */ React.createElement("span", { className: `pill pill-${tone}` }, icon && /* @__PURE__ */ React.createElement(Icon, { name: icon, size: 13 }), children);
var AttPill = ({ rec }) => rec ? /* @__PURE__ */ React.createElement(Pill, { tone: ATT[rec.s].tone }, ATT[rec.s].label) : /* @__PURE__ */ React.createElement(Pill, null, "Belum dicatat");
var BillPill = ({ st }) => st.k === "paid" ? /* @__PURE__ */ React.createElement(Pill, { tone: "ok", icon: "check" }, "Lunas") : st.k === "due" ? /* @__PURE__ */ React.createElement(Pill, { tone: "warn" }, "Jatuh tempo ", fmtShort(st.due)) : /* @__PURE__ */ React.createElement(Pill, { tone: "bad" }, "Terlambat ", st.days, " hari");
var ConsentPill = ({ ok, c }) => {
  if (!c) return /* @__PURE__ */ React.createElement(Pill, { tone: ok ? "ok" : "warn", icon: ok ? "camera" : "lock" }, ok ? "Boleh difoto" : "Tanpa foto");
  if (c.internal === null || c.internal === void 0) return React.createElement(Pill, { tone: "warn", icon: "info" }, "Izin belum dijawab");
  if (!c.internal) return React.createElement(Pill, { tone: "bad", icon: "lock" }, "Tanpa foto");
  return React.createElement(Pill, { tone: "ok", icon: "camera" }, c.external ? "Foto: kelas + publikasi" : "Foto: kelas saja");
};
var ReportPill = ({ r }) => {
  const st = reportStatus(r);
  return /* @__PURE__ */ React.createElement(Pill, { tone: st.tone }, st.label);
};
var Avatar = ({ name, size = 40, tone = "sage" }) => {
  const ini = name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return /* @__PURE__ */ React.createElement("span", { className: `avatar av-${tone}`, style: { width: size, height: size, fontSize: Math.round(size * 0.38) }, "aria-hidden": "true" }, ini);
};
var Field = ({ label, htmlFor, hint, children }) => /* @__PURE__ */ React.createElement("div", { className: "field" }, /* @__PURE__ */ React.createElement("label", { className: "label", htmlFor }, label), children, hint && /* @__PURE__ */ React.createElement("p", { className: "hint" }, hint));
var Empty = ({ icon = "info", title, children }) => /* @__PURE__ */ React.createElement("div", { className: "empty" }, /* @__PURE__ */ React.createElement(Icon, { name: icon, size: 22 }), /* @__PURE__ */ React.createElement("strong", null, title), children && /* @__PURE__ */ React.createElement("p", null, children));
var Chips = ({ options, value, onChange, label }) => /* @__PURE__ */ React.createElement("div", { className: "chips", role: "group", "aria-label": label }, options.map((o) => /* @__PURE__ */ React.createElement("button", { type: "button", key: o.id, className: `chip ${value === o.id ? "on" : ""}`, "aria-pressed": value === o.id, onClick: () => onChange(o.id) }, o.name, o.count != null && /* @__PURE__ */ React.createElement("span", { className: "chip-n" }, o.count))));
function Modal({ title, onClose, children, wide }) {
  useEffect2(() => {
    const k = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return /* @__PURE__ */ React.createElement("div", { className: "modal-back", onMouseDown: (e) => {
    if (e.target === e.currentTarget) onClose();
  } }, /* @__PURE__ */ React.createElement("div", { className: `modal ${wide ? "modal-wide" : ""}`, role: "dialog", "aria-modal": "true", "aria-label": title }, /* @__PURE__ */ React.createElement("header", { className: "modal-head" }, /* @__PURE__ */ React.createElement("h2", { className: "h3" }, title), /* @__PURE__ */ React.createElement("button", { className: "icon-btn", onClick: onClose, "aria-label": "Tutup" }, /* @__PURE__ */ React.createElement(Icon, { name: "x" }))), /* @__PURE__ */ React.createElement("div", { className: "modal-body" }, children)));
}
function BellButton({ who, onClick }) {
  const { db } = useApp();
  const n = sel.unread(db, who);
  return /* @__PURE__ */ React.createElement("button", { className: "icon-btn bell has-label", onClick, "aria-label": `Notifikasi${n ? `, ${n} belum dibaca` : ""}` }, /* @__PURE__ */ React.createElement(Icon, { name: "bell", size: 18 }), /* @__PURE__ */ React.createElement("span", { className: "ib-label", "aria-hidden": "true" }, "Kabar"), n > 0 && /* @__PURE__ */ React.createElement("span", { className: "badge" }, n));
}
function NotifList({ who, onOpen }) {
  const { db, act } = useApp();
  const list = sel.notifs(db, who);
  if (!list.length) return /* @__PURE__ */ React.createElement(Empty, { icon: "bell", title: "Belum ada notifikasi" }, "Kabar baru dari sekolah akan muncul di sini.");
  return /* @__PURE__ */ React.createElement("div", { className: "stack-s" }, /* @__PURE__ */ React.createElement("div", { className: "row-between" }, /* @__PURE__ */ React.createElement("span", { className: "muted small" }, list.filter((n) => !n.read).length, " belum dibaca"), /* @__PURE__ */ React.createElement("button", { className: "btn btn-quiet btn-sm", onClick: () => act.readAllNotifs(who) }, "Tandai semua dibaca")), /* @__PURE__ */ React.createElement("ul", { className: "list" }, list.map((n) => /* @__PURE__ */ React.createElement("li", { key: n.id }, /* @__PURE__ */ React.createElement("button", { className: `row row-btn notif ${n.read ? "" : "unread"}`, onClick: () => {
    act.readNotif(n.id);
    onOpen(n.link || {});
  } }, /* @__PURE__ */ React.createElement("span", { className: "dot", "aria-hidden": "true" }), /* @__PURE__ */ React.createElement("span", { className: "row-main" }, /* @__PURE__ */ React.createElement("strong", null, n.title), /* @__PURE__ */ React.createElement("span", { className: "muted" }, n.body)), /* @__PURE__ */ React.createElement("span", { className: "row-meta" }, fmtStamp(n.at)))))));
}
function Thread({ parentId, teacherId, side, initial }) {
  const { db, act } = useApp();
  const k = threadKey(parentId, teacherId);
  const th = db.threads[k];
  const msgs = th ? th.msgs : [];
  const [text, setText] = useState2(initial || "");
  const box = useRef(null);
  useEffect2(() => {
    act.seeThread(k, side);
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [k, side, msgs.length]);
  const send = (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    act.sendMessage(parentId, teacherId, side, t);
    setText("");
  };
  let lastDay = "";
  return /* @__PURE__ */ React.createElement("div", { className: "thread" }, /* @__PURE__ */ React.createElement("div", { className: "thread-msgs", ref: box }, !msgs.length && /* @__PURE__ */ React.createElement("p", { className: "muted small center" }, "Belum ada pesan. Tulis pesan pertama di bawah."), msgs.map((m, i) => {
    const day = fmtRel(localDay(m.at));
    const showDay = day !== lastDay;
    lastDay = day;
    return /* @__PURE__ */ React.createElement(React.Fragment, { key: i }, showDay && /* @__PURE__ */ React.createElement("div", { className: "thread-day" }, day), /* @__PURE__ */ React.createElement("div", { className: `bubble ${m.from === side ? "mine" : "theirs"}` }, /* @__PURE__ */ React.createElement("p", null, m.text), /* @__PURE__ */ React.createElement("span", null, fmtTime(m.at))));
  })), /* @__PURE__ */ React.createElement("form", { className: "composer", onSubmit: send }, /* @__PURE__ */ React.createElement("label", { className: "sr", htmlFor: `msg-${k}-${side}` }, "Tulis pesan"), /* @__PURE__ */ React.createElement("input", { id: `msg-${k}-${side}`, className: "input", value: text, onChange: (e) => setText(e.target.value), placeholder: "Tulis pesan\u2026", autoComplete: "off" }), /* @__PURE__ */ React.createElement("button", { className: "btn btn-primary", type: "submit", disabled: !text.trim(), "aria-label": "Kirim pesan" }, /* @__PURE__ */ React.createElement(Icon, { name: "send", size: 18 }), /* @__PURE__ */ React.createElement("span", { className: "hide-s" }, "Kirim"))));
}
function ActivityCard({ a, onOpen }) {
  return /* @__PURE__ */ React.createElement("article", { className: "card act-card" }, /* @__PURE__ */ React.createElement("button", { className: "act-card-btn", onClick: () => onOpen(a) }, /* @__PURE__ */ React.createElement(PhotoTile, { src: a.photo, cat: a.cat, alt: a.title }), /* @__PURE__ */ React.createElement("div", { className: "act-card-body" }, /* @__PURE__ */ React.createElement("div", { className: "meta-line" }, /* @__PURE__ */ React.createElement("span", null, fmtRel(a.date)), /* @__PURE__ */ React.createElement("span", null, catOf(a.cat).name)), /* @__PURE__ */ React.createElement("h3", { className: "h3" }, a.title), /* @__PURE__ */ React.createElement("p", { className: "clamp-2" }, a.desc), /* @__PURE__ */ React.createElement("div", { className: "tags" }, a.skills.slice(0, 3).map((s) => /* @__PURE__ */ React.createElement("span", { className: "tag", key: s }, s))))));
}
function ActivityDetail({ a, photoNote, staff }) {
  const t = ACCOUNTS[a.teacherId];
  const tagged = staff && a.photo ? a.faces === "none" ? "Foto tanpa wajah anak." : `Anak di foto: ${(a.people || []).map((x) => studentOf(x).nick).join(", ")}.` : "";
  return /* @__PURE__ */ React.createElement("div", { className: "stack" }, /* @__PURE__ */ React.createElement(PhotoTile, { src: a.photo, cat: a.cat, alt: a.title }), photoNote && /* @__PURE__ */ React.createElement("p", { className: "hint" }, photoNote), tagged && React.createElement("p", { className: "hint" }, React.createElement(Icon, { name: "users", size: 14 }), " ", tagged, " Hanya terlihat oleh staf."), /* @__PURE__ */ React.createElement("div", { className: "stack-s" }, /* @__PURE__ */ React.createElement("div", { className: "meta-line" }, /* @__PURE__ */ React.createElement("span", null, fmtDate(a.date)), /* @__PURE__ */ React.createElement("span", null, catOf(a.cat).name)), /* @__PURE__ */ React.createElement("h2", { className: "h2" }, a.title), /* @__PURE__ */ React.createElement("p", { className: "lead-s" }, a.desc), a.detail && /* @__PURE__ */ React.createElement("p", { className: "muted" }, a.detail)), /* @__PURE__ */ React.createElement("dl", { className: "deflist" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("dt", null, "Area perkembangan"), /* @__PURE__ */ React.createElement("dd", null, areaOf(a.area).name)), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("dt", null, "Keterampilan"), /* @__PURE__ */ React.createElement("dd", null, /* @__PURE__ */ React.createElement("div", { className: "tags" }, a.skills.map((s) => /* @__PURE__ */ React.createElement("span", { className: "tag", key: s }, s)))))), a.comment && /* @__PURE__ */ React.createElement("blockquote", { className: "note" }, /* @__PURE__ */ React.createElement("p", null, a.comment), /* @__PURE__ */ React.createElement("footer", null, /* @__PURE__ */ React.createElement(Avatar, { name: t.name, size: 24 }), " ", t.call)));
}
function ReportView({ r, child, allNotes, actions }) {
  const { db } = useApp();
  const h = React.createElement;
  const t = ACCOUNTS[r.teacherId];
  const cls = classOf(r.classId);
  const notes = Object.entries(r.studentNotes || {}).filter(([, v]) => v && v.trim());
  const we = addDays(r.weekStart, 4);
  const obs = child ? sel.weekObservations(db, child.id, r.weekStart, we) : [];
  const att = child ? sel.weekAttendance(db, child.id, r.weekStart) : null;
  const approve = (r.log || []).filter((l) => l.a === "approve").pop();
  const showPhotos = !child || photoOk(db, child.id);
  const noPhotoKids = !child ? studentsIn(r.classId).filter((s) => !photoOk(db, s.id)) : [];
  const areas = [...new Set(obs.map((o) => o.area))];
  const sec = (title, ...kids) => h("section", null, h("h3", { className: "eyebrow" }, title), ...kids);
  return h("div", { className: "stack report" },
    h("header", { className: "stack-s" },
      h("div", { className: "meta-line" }, h("span", null, cls.name), h("span", null, fmtWeek(r.weekStart))),
      h("h2", { className: "h2" }, child ? `${child.nick}: ${r.theme}` : r.theme),
      h("p", { className: "muted small" }, r.status === "published" && approve ? `Disetujui ${ACCOUNTS[approve.by].call} \xB7 terbit ${fmtRel(localDay(r.publishedAt || approve.at))}` : r.status === "approved" && approve ? `Disetujui ${ACCOUNTS[approve.by].call}, belum terbit ke orang tua` : `Disusun ${t.call} \xB7 belum terlihat oleh orang tua`)),
    actions,
    sec("Ringkasan", h("p", null, r.highlights)),
    child && r.studentNotes && r.studentNotes[child.id] && h("section", { className: "note" }, h("h3", { className: "eyebrow" }, "Catatan untuk ", child.nick), h("p", null, r.studentNotes[child.id])),
    child && att && att.days > 0 && sec("Kehadiran minggu ini", h("p", null, `${att.hadir} hari hadir`, att.terlambat ? `, ${att.terlambat} hari datang terlambat` : "", att.absen ? `, ${att.absen} hari tidak hadir` : "", ` dari ${att.days} hari tercatat.`)),
    child && sec(`Perkembangan ${child.nick} minggu ini`, obs.length ? h("ul", { className: "obs-list" }, obs.map((o) => h("li", { key: o.id }, h(Pill, { tone: "info" }, areaOf(o.area).short), o.milestone && h(Pill, { tone: "sun", icon: "star" }, "Tonggak"), h("p", null, o.text)))) : h("p", { className: "muted" }, "Belum ada catatan individual minggu ini.")),
    sec("Kegiatan", h("ul", { className: "ticks" }, r.activities.map((x, i) => h("li", { key: i }, h(Icon, { name: "check", size: 16 }), x)))),
    sec("Keterampilan dan capaian belajar", h("div", { className: "tags" }, r.skills.map((x) => h("span", { className: "tag", key: x }, x)), areas.map((x) => h("span", { className: "tag", key: "a" + x }, "Area: ", areaOf(x).short)))),
    sec("Catatan guru", h("p", null, r.observation)),
    showPhotos && r.photos && r.photos.length > 0 && sec("Foto", h("div", { className: "photo-grid" }, r.photos.map((p, i) => h("figure", { key: i }, h(PhotoTile, { src: p.src, cat: p.cat, ratio: "4 / 3", alt: p.caption }), h("figcaption", null, p.caption))))),
    !showPhotos && h("p", { className: "callout privacy-note" }, h(Icon, { name: "lock", size: 16 }), h("span", null, h("strong", null, NO_PHOTO_TEXT), " Perkembangan ", child.nick, " tetap lengkap lewat catatan guru, kehadiran, dan capaian belajar di atas.")),
    !child && noPhotoKids.length > 0 && h("p", { className: "hint" }, "Versi untuk orang tua ", noPhotoKids.map((x) => x.nick).join(", "), " otomatis tanpa foto."),
    r.homeIdeas && r.homeIdeas.length > 0 && sec("Coba di rumah", h("ol", { className: "steps" }, r.homeIdeas.map((x, i) => h("li", { key: i }, x)))),
    allNotes && sec(`Catatan pribadi per anak (${notes.length})`, notes.length ? h("ul", { className: "list" }, notes.map(([sid, v]) => h("li", { className: "row", key: sid }, h("span", { className: "row-main" }, h("strong", null, studentOf(sid).name), h("span", { className: "muted" }, v))))) : h("p", { className: "muted" }, "Belum ada catatan pribadi."), h("p", { className: "hint" }, "Tiap catatan hanya terlihat oleh orang tua anak yang bersangkutan.")),
    allNotes && h(ReportLog, { r }));
}
var LOG_TEXT = { submit: "Dikirim untuk diperiksa", resubmit: "Revisi diajukan ulang", return: "Dikembalikan untuk revisi", approve: "Disetujui Kepala Sekolah", publish: "Diterbitkan ke orang tua" };
function ReportLog({ r }) {
  const log = r.log || [];
  if (!log.length) return null;
  return /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("h3", { className: "eyebrow" }, "Riwayat persetujuan"), /* @__PURE__ */ React.createElement("ol", { className: "log" }, log.map((l, i) => /* @__PURE__ */ React.createElement("li", { key: i, className: `log-${l.a}` }, /* @__PURE__ */ React.createElement("strong", null, LOG_TEXT[l.a]), /* @__PURE__ */ React.createElement("span", { className: "muted small" }, ACCOUNTS[l.by].call, " \xB7 ", fmtStamp(l.at)), l.note && /* @__PURE__ */ React.createElement("p", { className: "log-note" }, "\u201C", l.note, "\u201D")))));
}
function ApprovalChain({ status }) {
  const h = React.createElement;
  const st = status || "none";
  const step = { none: 0, draft: 0, revision: 0, submitted: 1, approved: 2, published: 4 }[st];
  const items = [["Guru", "menyusun dan mengajukan"], ["Kepala sekolah", "memeriksa dan menyetujui"], ["Terbit", "Kepala sekolah menerbitkan"], ["Orang tua", "membaca dan mengunduh"]];
  return h("ol", { className: "chain chain-4", "aria-label": "Alur laporan" }, items.map(([who, what], i) => h("li", { key: who, className: i < step ? "done" : i === step ? "now" : "" },
    h("b", null, i < step ? h(Icon, { name: "check", size: 14 }) : i + 1),
    h("span", null, h("strong", null, who), h("i", null, what, " \xB7 ", i < step ? "selesai" : i === step ? st === "revision" ? "perlu diperbaiki" : "sekarang" : "berikutnya")))));
}
function AnnView({ a }) {
  const cls = a.audience === "all" ? null : classOf(a.audience);
  return /* @__PURE__ */ React.createElement("div", { className: "stack" }, /* @__PURE__ */ React.createElement("div", { className: "stack-s" }, /* @__PURE__ */ React.createElement("div", { className: "tags" }, /* @__PURE__ */ React.createElement(Pill, { tone: a.type === "Acara" ? "info" : a.type === "Pengingat" ? "warn" : "neutral" }, a.type), /* @__PURE__ */ React.createElement(Pill, null, cls ? `Khusus ${cls.name}` : "Semua kelas")), /* @__PURE__ */ React.createElement("h2", { className: "h2" }, a.title), /* @__PURE__ */ React.createElement("p", { className: "muted small" }, "Diumumkan ", fmtRel(a.date), " oleh ", ACCOUNTS[a.authorId].call, ", ", ACCOUNTS[a.authorId].title)), a.eventDate && /* @__PURE__ */ React.createElement("dl", { className: "event-box" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("dt", null, /* @__PURE__ */ React.createElement(Icon, { name: "calendar", size: 16 }), " Tanggal"), /* @__PURE__ */ React.createElement("dd", null, fmtDate(a.eventDate))), a.eventTime && /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("dt", null, /* @__PURE__ */ React.createElement(Icon, { name: "clock", size: 16 }), " Waktu"), /* @__PURE__ */ React.createElement("dd", null, a.eventTime, " WIB")), a.place && /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("dt", null, /* @__PURE__ */ React.createElement(Icon, { name: "pin", size: 16 }), " Tempat"), /* @__PURE__ */ React.createElement("dd", null, a.place))), /* @__PURE__ */ React.createElement("p", null, a.body));
}
function EventRow({ a, onOpen }) {
  const d = fromIso(a.eventDate);
  return /* @__PURE__ */ React.createElement("button", { className: "row row-btn event-row", onClick: () => onOpen(a) }, /* @__PURE__ */ React.createElement("span", { className: "date-box", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("b", null, d.getDate()), /* @__PURE__ */ React.createElement("i", null, fmtShort(a.eventDate).split(" ")[1])), /* @__PURE__ */ React.createElement("span", { className: "row-main" }, /* @__PURE__ */ React.createElement("strong", null, a.title), /* @__PURE__ */ React.createElement("span", { className: "muted" }, fmtRel(a.eventDate), a.eventTime ? ` \xB7 ${a.eventTime}` : "", a.place ? ` \xB7 ${a.place}` : "")), /* @__PURE__ */ React.createElement(Icon, { name: "chevR", size: 18 }));
}
function AttDots({ db, sid, days }) {
  return /* @__PURE__ */ React.createElement("span", { className: "att-dots" }, days.map((d) => {
    const r = (db.attendance[d] || {})[sid];
    return /* @__PURE__ */ React.createElement("i", { key: d, className: `ad ad-${r ? r.s : "none"}`, title: `${fmtShort(d)}: ${r ? ATT[r.s].label : "belum dicatat"}` });
  }));
}

export {
  ActivityCard,
  ActivityDetail,
  AnnView,
  ApprovalChain,
  AttDots,
  AttPill,
  Avatar,
  BellButton,
  BillPill,
  Chips,
  ConsentPill,
  Ctx,
  Empty,
  EventRow,
  Field,
  Icon,
  Logo,
  Modal,
  MotifDefs,
  NotifList,
  PhotoInput,
  PhotoTile,
  Pill,
  ReportPill,
  ReportView,
  Thread,
  useApp
};
