/* global React */
import {
  ACCOUNTS,
  ROLE_LABEL,
  syncRoster,
  todayIso
} from "./data.js";
import {
  AdminApp,
  ManagementApp
} from "./admin.js";
import {
  Ctx,
  Icon,
  Logo,
  MotifDefs
} from "./ui.js";
import {
  Login
} from "./login.js";
import {
  OpenHouse
} from "./openhouse.js";
import {
  ParentApp
} from "./parent.js";
import {
  PrincipalApp
} from "./principal.js";
import {
  PrivacyPage
} from "./privacy.js";
import {
  TeacherApp
} from "./teacher.js";
import {
  useStore
} from "./store.js";

var { useState: useState9, useEffect: useEffect7, useRef: useRef2, useCallback } = React;
var ROLE_HASH = { parent: "orang-tua", teacher: "guru", principal: "kepala-sekolah", admin: "admin", management: "manajemen" };
var HASH_ACCT = { "orang-tua": "p1", guru: "t1", "kepala-sekolah": "h1", admin: "a1", manajemen: "m1" };
var PUBLIC = { "open-house": "open-house", privasi: "privasi", masuk: "login" };
var readHash = () => {
  try {
    return (window.location.hash || "").replace("#", "");
  } catch (e) {
    return "";
  }
};
var GROUPS = [["Orang tua", ["p1", "p2"]], ["Guru", ["t1", "t2", "t3"]], ["Sekolah", ["h1", "a1", "m1"]]];
function App() {
  const [db, act] = useStore();
  syncRoster(db);
  const [view, setView] = useState9(() => {
    const h = readHash();
    return PUBLIC[h] || HASH_ACCT[h] || "login";
  });
  const [menu, setMenu] = useState9(false);
  const [confirmReset, setConfirmReset] = useState9(false);
  const [toastMsg, setToastMsg] = useState9(null);
  const timer = useRef2(null);
  const today = todayIso();
  const [device, setDevice] = useState9(() => {
    try {
      return localStorage.getItem("kelinciku-device") === "phone" ? "phone" : "desktop";
    } catch (e) {
      return "desktop";
    }
  });
  const pickDevice = (d) => {
    setDevice(d);
    try {
      localStorage.setItem("kelinciku-device", d);
    } catch (e) {
    }
  };
  const toast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToastMsg(null), 4200);
  }, []);
  const go = useCallback((v) => {
    setView(v);
    setMenu(false);
    setConfirmReset(false);
    const h = v === "login" ? "masuk" : ACCOUNTS[v] ? ROLE_HASH[ACCOUNTS[v].role] : v;
    try {
      if (readHash() !== h) window.location.hash = h;
      window.scrollTo(0, 0);
    } catch (e) {
    }
  }, []);
  useEffect7(() => {
    const on = () => {
      const h = readHash();
      if (PUBLIC[h]) setView(PUBLIC[h]);
      else if (HASH_ACCT[h]) setView((cur) => ACCOUNTS[cur] && ACCOUNTS[cur].role === ACCOUNTS[HASH_ACCT[h]].role ? cur : HASH_ACCT[h]);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  const me = ACCOUNTS[view] || null;
  const canFrame = !me || me.role !== "parent";
  const framed = canFrame && device === "phone";
  return /* @__PURE__ */ React.createElement(Ctx.Provider, { value: { db, act, today, toast, go } }, /* @__PURE__ */ React.createElement(MotifDefs, null), /* @__PURE__ */ React.createElement("header", { className: "demo-bar" }, /* @__PURE__ */ React.createElement("div", { className: "demo-in" }, /* @__PURE__ */ React.createElement("span", { className: "brand" }, /* @__PURE__ */ React.createElement(Logo, { size: 26 }), /* @__PURE__ */ React.createElement("strong", null, "Kelinciku"), /* @__PURE__ */ React.createElement("span", { className: "demo-tag" }, "Prototipe")), /* @__PURE__ */ React.createElement("div", { className: "demo-right" }, canFrame && /* @__PURE__ */ React.createElement("span", { className: "dev-toggle", role: "group", "aria-label": "Pratinjau perangkat" }, /* @__PURE__ */ React.createElement("button", { className: device === "phone" ? "on" : "", "aria-pressed": device === "phone", onClick: () => pickDevice("phone") }, /* @__PURE__ */ React.createElement(Icon, { name: "phone", size: 16 }), /* @__PURE__ */ React.createElement("span", null, "Ponsel")), /* @__PURE__ */ React.createElement("button", { className: device === "desktop" ? "on" : "", "aria-pressed": device === "desktop", onClick: () => pickDevice("desktop") }, /* @__PURE__ */ React.createElement(Icon, { name: "monitor", size: 16 }), /* @__PURE__ */ React.createElement("span", null, "Desktop"))), /* @__PURE__ */ React.createElement("button", { className: "acct-btn", "aria-haspopup": "true", "aria-expanded": menu, onClick: () => {
    setMenu(!menu);
    setConfirmReset(false);
  } }, /* @__PURE__ */ React.createElement(Icon, { name: "swap", size: 16 }), /* @__PURE__ */ React.createElement("span", { className: "acct-name" }, me ? `${me.call} \xB7 ${ROLE_LABEL[me.role]}` : view === "login" ? "Belum masuk" : "Halaman publik"), /* @__PURE__ */ React.createElement(Icon, { name: "chevD", size: 14 })), menu && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "menu-back", onClick: () => setMenu(false) }), /* @__PURE__ */ React.createElement("div", { className: "acct-menu", role: "menu" }, /* @__PURE__ */ React.createElement("p", { className: "menu-note" }, /* @__PURE__ */ React.createElement(Icon, { name: "info", size: 14 }), " Ganti akun di sini hanya untuk demo, bukan login sungguhan."), GROUPS.map(([label, ids]) => /* @__PURE__ */ React.createElement("div", { key: label, className: "menu-group" }, /* @__PURE__ */ React.createElement("span", { className: "menu-label" }, label), ids.map((id) => /* @__PURE__ */ React.createElement("button", { key: id, role: "menuitem", className: view === id ? "on" : "", onClick: () => go(id) }, /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, ACCOUNTS[id].call), /* @__PURE__ */ React.createElement("i", null, ACCOUNTS[id].role === "parent" ? `Orang tua ${id === "p1" ? "Kirana dan Bagas" : "Arka dan Alya (kembar)"}` : ACCOUNTS[id].title)), view === id && /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 16 }))))), /* @__PURE__ */ React.createElement("div", { className: "menu-group" }, /* @__PURE__ */ React.createElement("span", { className: "menu-label" }, "Tanpa login"), /* @__PURE__ */ React.createElement("button", { role: "menuitem", className: view === "open-house" ? "on" : "", onClick: () => go("open-house") }, /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, "Halaman Open House"), /* @__PURE__ */ React.createElement("i", null, "Halaman publik untuk calon orang tua")), view === "open-house" && /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 16 })), /* @__PURE__ */ React.createElement("button", { role: "menuitem", className: view === "privasi" ? "on" : "", onClick: () => go("privasi") }, /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, "Privasi dan hak akses"), /* @__PURE__ */ React.createElement("i", null, "Siapa bisa melihat apa")), view === "privasi" && /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 16 }))), /* @__PURE__ */ React.createElement("div", { className: "menu-group" }, /* @__PURE__ */ React.createElement("button", { role: "menuitem", className: view === "login" ? "on" : "", onClick: () => go("login") }, /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, /* @__PURE__ */ React.createElement(Icon, { name: "door", size: 14 }), " ", me ? "Keluar" : "Halaman masuk"), /* @__PURE__ */ React.createElement("i", null, "Contoh halaman login")), view === "login" && /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 16 })), confirmReset ? /* @__PURE__ */ React.createElement("div", { className: "menu-confirm" }, /* @__PURE__ */ React.createElement("span", null, "Hapus semua perubahan dan kembali ke data contoh?"), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("button", { className: "btn btn-danger btn-sm", onClick: () => {
    act.reset();
    setMenu(false);
    setConfirmReset(false);
    toast("Data demo dikembalikan ke awal.");
  } }, "Ya, atur ulang"), " ", /* @__PURE__ */ React.createElement("button", { className: "btn btn-quiet btn-sm", onClick: () => setConfirmReset(false) }, "Batal"))) : /* @__PURE__ */ React.createElement("button", { role: "menuitem", onClick: () => setConfirmReset(true) }, /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, /* @__PURE__ */ React.createElement(Icon, { name: "refresh", size: 14 }), " Atur ulang data demo"), /* @__PURE__ */ React.createElement("i", null, "Perubahan tersimpan di perangkat ini"))))))))), /* @__PURE__ */ React.createElement("div", { className: framed ? "stage on" : "stage" }, /* @__PURE__ */ React.createElement("div", { className: framed ? "as-phone" : "as-full" }, view === "open-house" ? /* @__PURE__ */ React.createElement(OpenHouse, null) : view === "privasi" ? /* @__PURE__ */ React.createElement(PrivacyPage, null) : view === "login" ? /* @__PURE__ */ React.createElement(Login, null) : me.role === "parent" ? /* @__PURE__ */ React.createElement(ParentApp, { key: me.id, me }) : me.role === "teacher" ? /* @__PURE__ */ React.createElement(TeacherApp, { key: me.id, me }) : me.role === "principal" ? /* @__PURE__ */ React.createElement(PrincipalApp, { key: me.id, me }) : me.role === "management" ? /* @__PURE__ */ React.createElement(ManagementApp, { key: me.id, me }) : /* @__PURE__ */ React.createElement(AdminApp, { key: me.id, me }))), toastMsg && /* @__PURE__ */ React.createElement("div", { className: "toast", role: "status" }, /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 18 }), /* @__PURE__ */ React.createElement("span", null, toastMsg)));
}

export {
  App
};
