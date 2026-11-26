# Kelinciku

Interactive prototype of a school communication and student documentation app for **SNIK (Sekolah Nusantara Ibu Kelinci)**, a preschool in Indonesia. The interface is in Indonesian.

Kelinciku gives each group at the school its own screens:

| Role | What they do |
| --- | --- |
| Orang tua (parent) | See today's attendance, class activities, announcements and weekly reports. Switch between several children on one account. Set photo/video consent and notification preferences. Download reports as PDF, one week at a time or as a monthly or semester archive. |
| Guru (teacher) | Record attendance in one pass, publish class activities from templates, tag who appears in a photo (checked against consent), write quick observations, and prepare the weekly report, which fills itself from the week's records. |
| Kepala Sekolah (principal) | Review weekly reports, return them with comments, approve, and publish to parents. Approve the data policy drafted by the admin. |
| Admin | Manage students, classes, parent accounts, school fees and announcements. Correct parent–child links (with a required reason), record paper consent forms, and edit the data policy. |
| Manajemen (foundation) | School-level summaries, the access matrix, and the activity history. |

There is also a public Open House page and a public privacy page.

> **This is a prototype with fictional demo data.** Login, access restrictions, WhatsApp and email are simulated in the browser. Do not enter real student data. See [docs/PROTOTYPE-NOTES.md](docs/PROTOTYPE-NOTES.md) for what is demo-only.

## Try it

Open `dist/index.html` in a browser. It is one self-contained file (React, ReactDOM and jsPDF load from cdnjs, so an internet connection is needed).

Demo accounts (password for all: `kelinciku`). You can also switch accounts from the menu at the top right.

| Account | Email | Notes |
| --- | --- | --- |
| Bunda Anindya | anindya@keluarga.example | Two children in different classes: Kirana (photo consent given) and Bagas (photo consent declined) |
| Ayah Reza | reza@keluarga.example | Twins Arka and Alya. Consent not filled in yet, so the first-login guide appears |
| Ibu Ratna | ratna@snik.example | Teacher, Kelas Kancil (7 children) |
| Ibu Sekar | sekar@snik.example | Teacher, Kelas Merak |
| Pak Bayu | bayu@snik.example | Assistant teacher, Kelas Merak |
| Ibu Hartini | hartini@snik.example | Principal |
| Ibu Dewi | dewi@snik.example | School admin |
| Pak Pramono | pramono@snik.example | Foundation management |

Changes are saved in the browser's localStorage. Use **Atur ulang data demo** in the account menu to reset.

## Development

Requirements: Node.js 18 or newer.

```bash
npm install
npm run build    # writes dist/index.html
npm run watch    # rebuilds on every change in src/
```

### Project structure

```
src/
  index.html     HTML shell; the build inlines the CSS and the JavaScript bundle into it
  styles.css     All styles
  main.js        Entry point: mounts <App> into #root
  data.js        Demo data, date helpers, consent and notification definitions, roster sync
  store.js       State, actions, localStorage persistence, simulated WhatsApp/email gateway
  ui.js          Shared components: icons, pills, modal, report view, approval chain
  pdf.js         Weekly report and archive PDFs (jsPDF, generated in the browser)
  parent.js      Parent app: home, activities, reports and archive, messages, consent, onboarding, privacy commitment
  teacher.js     Teacher app: dashboard, attendance, activities with photo tagging, observations, weekly report, workload estimate
  principal.js   Principal app: review, approve, publish, policy approval
  admin.js       Admin and management apps: students, roster correction, payments, announcements, privacy and data
  privacy.js     Access matrix, data ownership table, activity history, public privacy page
  openhouse.js   Public Open House page
  login.js       Demo login page
  app.js         App shell: routing by URL hash, demo account switcher, device preview
scripts/build.mjs  esbuild bundle + inline into one HTML file
tests/             End-to-end tests (Playwright for Python)
```

The source files use `React.createElement` directly (no JSX), and React is loaded as a global from cdnjs. This keeps the output a single HTML file that works anywhere, including as a Claude artifact.

### Where to plug in real services

- **WhatsApp and email:** `Gateway.deliver()` in `src/store.js` is the single connection point. Today it only records messages for the "Riwayat kiriman (simulasi)" list. Message text is built by `outboundText()` in `src/data.js` and deliberately contains no child names, photos or absence reasons.
- **Data storage and access control:** everything lives in `useStore()` in `src/store.js` (localStorage). A real version needs a server that stores the data, authenticates users, and checks permissions on every request.
- **Data policy text:** `POLICY0` in `src/data.js` holds the default retention periods and contact; the admin can edit them in the app.

## Tests

```bash
npm install
python3 -m pip install -r requirements-dev.txt
python3 -m playwright install chromium
npm test
```

The tests build the app, open `dist/index.html` in Chromium and walk through the six school scenarios: parent downloads a report, twins on one account, declined photo consent, a teacher with seven children, the principal's review and publish flow, and an admin correcting a parent–child link. They also check consent withdrawal, the policy approval flow, and that WhatsApp/email texts carry no names. CDN libraries are served from `node_modules`, so tests run offline.

## Publish on GitHub Pages

1. Push this repository to GitHub.
2. In the repository, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Every push to `main` builds the app and publishes it (workflow: `.github/workflows/pages.yml`). The site URL appears in the workflow run.

The `ci.yml` workflow runs the test suite on every push and pull request, and checks that the committed `dist/index.html` matches the source.

## Privacy note

Kelinciku is designed with Indonesia's Personal Data Protection Law (UU No. 27 Tahun 2022) in mind, especially parental consent for children's data. The prototype has **not** been legally reviewed and is **not** production-secure. Consent texts, retention periods and data ownership are placeholders for SNIK to review and approve.

## License

No license has been chosen yet. Add a `LICENSE` file before sharing the code for reuse.
