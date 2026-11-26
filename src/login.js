/* global React */
import {
  ACCOUNTS,
  DEMO_PASSWORD
} from "./data.js";
import {
  Avatar,
  Field,
  Icon,
  Logo,
  useApp
} from "./ui.js";

var { useState: useState8 } = React;
var MAIN = ["p1", "t1", "h1"];
var OTHERS = ["p2", "t2", "t3", "a1", "m1"];
var roleLine = (a) => a.role === "parent" ? `Orang tua \xB7 ${a.id === "p1" ? "Kirana dan Bagas, beda kelas" : "Arka dan Alya, kembar"}` : a.title;
function Login() {
  const { go, toast } = useApp();
  const [email, setEmail] = useState8(ACCOUNTS.p1.email);
  const [pw, setPw] = useState8(DEMO_PASSWORD);
  const [show, setShow] = useState8(false);
  const [err, setErr] = useState8("");
  const [forgot, setForgot] = useState8(false);
  const fill = (id) => {
    setEmail(ACCOUNTS[id].email);
    setPw(DEMO_PASSWORD);
    setErr("");
  };
  const submit = (e) => {
    e.preventDefault();
    const em = email.trim().toLowerCase();
    if (!em || !pw) {
      setErr("Isi email dan kata sandi.");
      return;
    }
    const a = Object.values(ACCOUNTS).find((x) => x.email === em);
    if (!a || pw !== DEMO_PASSWORD) {
      setErr("Email atau kata sandi tidak cocok. Pilih salah satu akun demo di bawah untuk mengisinya otomatis.");
      return;
    }
    toast(`Selamat datang, ${a.call}.`);
    go(a.id);
  };
  const AcctRow = ({ id }) => {
    const a = ACCOUNTS[id];
    const on = email.trim().toLowerCase() === a.email;
    return /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement("button", { type: "button", className: `row row-btn ${on ? "sel" : ""}`, "aria-pressed": on, onClick: () => fill(id) }, /* @__PURE__ */ React.createElement(Avatar, { name: a.name, size: 36, tone: a.role === "parent" ? "terra" : "sage" }), /* @__PURE__ */ React.createElement("span", { className: "row-main" }, /* @__PURE__ */ React.createElement("strong", null, a.call), /* @__PURE__ */ React.createElement("span", { className: "muted small" }, roleLine(a))), on ? /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 18 }) : /* @__PURE__ */ React.createElement("span", { className: "link" }, "Pakai")));
  };
  return /* @__PURE__ */ React.createElement("div", { className: "login" }, /* @__PURE__ */ React.createElement("aside", { className: "login-brand" }, /* @__PURE__ */ React.createElement("svg", { className: "tile-motif", width: "100%", height: "100%", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("rect", { width: "100%", height: "100%", fill: "url(#m-kawung)" })), /* @__PURE__ */ React.createElement("div", { className: "login-brand-in" }, /* @__PURE__ */ React.createElement("span", { className: "oh-brand" }, /* @__PURE__ */ React.createElement(Logo, { size: 36 }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, "Kelinciku"), /* @__PURE__ */ React.createElement("i", null, "Sekolah Nusantara Ibu Kelinci"))), /* @__PURE__ */ React.createElement("div", { className: "stack" }, /* @__PURE__ */ React.createElement("h2", { className: "display" }, "Kabar dari kelas, sampai ke keluarga pada hari yang sama."), /* @__PURE__ */ React.createElement("ul", { className: "ticks" }, /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 16 }), "Kehadiran dan kegiatan harian si kecil"), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 16 }), "Laporan mingguan dan catatan perkembangan dari guru"), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 16 }), "Pengumuman dan jadwal acara sekolah di satu tempat"))), /* @__PURE__ */ React.createElement("p", { className: "small" }, "Setiap orang tua hanya melihat data anaknya sendiri."))), /* @__PURE__ */ React.createElement("main", { className: "login-main" }, /* @__PURE__ */ React.createElement("div", { className: "login-card" }, /* @__PURE__ */ React.createElement("header", { className: "stack-s" }, /* @__PURE__ */ React.createElement("h1", { className: "h1" }, "Masuk ke Kelinciku"), /* @__PURE__ */ React.createElement("p", { className: "muted" }, "Gunakan akun yang diberikan sekolah.")), /* @__PURE__ */ React.createElement("form", { className: "stack", onSubmit: submit, noValidate: true }, /* @__PURE__ */ React.createElement(Field, { label: "Email", htmlFor: "lg-email" }, /* @__PURE__ */ React.createElement("input", { id: "lg-email", className: "input", type: "email", inputMode: "email", autoComplete: "off", value: email, onChange: (e) => {
    setEmail(e.target.value);
    setErr("");
  }, placeholder: "nama@contoh.id" })), /* @__PURE__ */ React.createElement("div", { className: "field" }, /* @__PURE__ */ React.createElement("div", { className: "row-between" }, /* @__PURE__ */ React.createElement("label", { className: "label", htmlFor: "lg-pw" }, "Kata sandi"), /* @__PURE__ */ React.createElement("button", { type: "button", className: "link", onClick: () => setForgot(!forgot) }, "Lupa kata sandi?")), /* @__PURE__ */ React.createElement("div", { className: "pw" }, /* @__PURE__ */ React.createElement("input", { id: "lg-pw", className: "input", type: show ? "text" : "password", autoComplete: "off", value: pw, onChange: (e) => {
    setPw(e.target.value);
    setErr("");
  } }), /* @__PURE__ */ React.createElement("button", { type: "button", className: "pw-eye", onClick: () => setShow(!show), "aria-label": show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi", "aria-pressed": show }, /* @__PURE__ */ React.createElement(Icon, { name: "eye", size: 18 })))), forgot && /* @__PURE__ */ React.createElement("p", { className: "callout" }, /* @__PURE__ */ React.createElement(Icon, { name: "info", size: 16 }), /* @__PURE__ */ React.createElement("span", null, "Hubungi tata usaha sekolah untuk mengatur ulang kata sandi. Di prototipe ini, kata sandi semua akun demo adalah ", /* @__PURE__ */ React.createElement("strong", null, DEMO_PASSWORD), ".")), err && /* @__PURE__ */ React.createElement("p", { className: "callout bad", role: "alert" }, /* @__PURE__ */ React.createElement(Icon, { name: "info", size: 16 }), /* @__PURE__ */ React.createElement("span", null, err)), /* @__PURE__ */ React.createElement("button", { className: "btn btn-primary btn-block", type: "submit" }, "Masuk ", /* @__PURE__ */ React.createElement(Icon, { name: "arrowR", size: 18 }))), /* @__PURE__ */ React.createElement("section", { className: "stack-s", "aria-labelledby": "lg-demo" }, /* @__PURE__ */ React.createElement("div", { className: "or" }, /* @__PURE__ */ React.createElement("span", { id: "lg-demo" }, "Akun demo")), /* @__PURE__ */ React.createElement("div", { className: "card flush" }, /* @__PURE__ */ React.createElement("ul", { className: "list" }, MAIN.map((id) => /* @__PURE__ */ React.createElement(AcctRow, { key: id, id })))), /* @__PURE__ */ React.createElement("details", { className: "notes-box" }, /* @__PURE__ */ React.createElement("summary", null, /* @__PURE__ */ React.createElement("span", null, "Akun demo lain"), /* @__PURE__ */ React.createElement(Icon, { name: "chevD", size: 16 })), /* @__PURE__ */ React.createElement("div", { className: "card flush" }, /* @__PURE__ */ React.createElement("ul", { className: "list" }, OTHERS.map((id) => /* @__PURE__ */ React.createElement(AcctRow, { key: id, id }))))), /* @__PURE__ */ React.createElement("p", { className: "callout warn" }, /* @__PURE__ */ React.createElement(Icon, { name: "shield", size: 16 }), /* @__PURE__ */ React.createElement("span", null, "Ini contoh halaman masuk untuk prototipe, bukan login sungguhan. Jangan masukkan kata sandi asli."))), /* @__PURE__ */ React.createElement("p", { className: "center small muted" }, "Belum menjadi orang tua SNIK? ", /* @__PURE__ */ React.createElement("button", { type: "button", className: "link", onClick: () => go("open-house") }, "Lihat halaman Open House")), /* @__PURE__ */ React.createElement("p", { className: "center small muted" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "link", onClick: () => go("privasi") }, "Bagaimana data anak dilindungi?")))));
}

export {
  Login
};
