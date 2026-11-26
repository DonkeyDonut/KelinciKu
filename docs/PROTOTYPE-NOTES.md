# Prototype notes

What the prototype does, what is simulated, and what a real version still needs.

## Features kept from the earlier prototype

- Five roles with their own screens: parent, teacher, principal, admin, management
- Public Open House page with a registration form that feeds the admin dashboard
- Demo login page and account switcher; URL hash routes (`#orang-tua`, `#guru`, `#kepala-sekolah`, `#admin`, `#manajemen`, `#privasi`, `#open-house`, `#masuk`)
- Attendance with "mark all present", late/absent reasons, one-click save
- Class activities from templates, categories, developmental areas and skills
- Quick observations with sentence templates and "save, next child"
- Weekly report pre-filled from the week's activities and observations
- Parent–teacher messaging, announcements and events, notification bell
- School fee (SPP) status, reminders and mark-as-paid
- Phone/desktop preview toggle, data reset, localStorage persistence

## New in this version

**Photo and video consent (Persetujuan Dokumentasi Anak)**
- Two separate permissions per child: internal documentation (inside Kelinciku) and external publication. Each needs an explicit "agree / don't agree". Unanswered counts as "no".
- Six plain-language explanations, current status, date and person of the last change, full history, and a button to message the school
- Children without consent get complete text-only reports in the app and the PDF, with the sentence "Dokumentasi visual tidak ditampilkan sesuai dengan preferensi privasi orang tua."
- Teachers must tag who appears in a photo. The photo is held back if any tagged child lacks consent ("publish without photo" is offered). The form also says whether the photo may be used publicly.
- Admin records paper consent forms for families without an account

**Parents**
- First-login guide: welcome, privacy, consent per child, notifications
- "Komitmen Privasi dan Perlindungan Data Anak" page in plain Indonesian, without claims about security that does not exist
- Twins on one account (Ayah Reza: Arka and Alya)
- Report archive grouped by month; PDFs per week, per month or per semester; compiled archives have a cover page and contents with page numbers; downloaded reports are marked
- Notification settings per topic and per channel (WhatsApp/email), duplicate merging within 30 minutes, WhatsApp quiet hours 20.00–06.00, daily email digest

**Reports and approval**
- "Approved" is separate from "published to parents". The principal can approve now and publish later, or both at once.
- Every step (submit, return, resubmit, approve, publish) is logged with a timestamp
- PDF: school logo, attendance for the week, skills and learning outcomes, approval block (prepared by, approved by, published on), document number, page numbers

**Governance**
- Admin can correct a child's class or linked parent account; a reason is required; principal and teachers are notified; the change is logged
- Data policy (retention, contact, data owner, publication rule) drafted by the admin, approved by the principal
- Table of who may create, change, correct and approve which data
- Activity history for admin, principal and management

**Teachers**
- Kelas Kancil now has 7 children, matching the school's example
- "Pakai lagi" to reuse a past activity; save your own templates
- Optional workload estimate (about 88 minutes a week for 7 children with default assumptions), clearly labelled as assumptions with editable numbers

## Demo only: needs a backend

- Login and role restrictions run only in the browser and can be bypassed
- WhatsApp and email are not sent; messages are only listed as "simulasi". Integration point: `Gateway.deliver()` in `src/store.js`
- All data, photos, consent history and the activity log are stored in one browser's localStorage
- Message links (`https://kelinciku.example/b/...`) are placeholders

## Known limitations

- Moving to data format v3 resets any changes saved in the browser by the earlier version
- Assigning teachers to classes is described in the governance table but cannot be changed in the app
- Archive file sizes shown before download are rough estimates
- Not legally reviewed against UU No. 27 Tahun 2022; consent and policy texts are drafts for SNIK
