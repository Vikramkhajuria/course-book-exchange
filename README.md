<div align="center">

<img src="docs/hero.png" alt="Course Book Swap: buy, sell and give away course books between HKR students" width="100%">

# 📚 Course Book Swap

**The second-hand course book market for students at Högskolan Kristianstad (HKR).**
Find the book for your course, see who is selling it nearby, and book a 15-minute handover on campus, all in two taps.

[![Built with Lovable](https://img.shields.io/badge/Built%20with-Lovable-ff4f8b?style=for-the-badge)](https://lovable.dev)
[![Lovable hackathon](https://img.shields.io/badge/Lovable%20hackathon-built%20in%202%20hours-6dc71d?style=for-the-badge)](#-built-at-the-lovable-hackathon)
[![Data from hkr.se](https://img.shields.io/badge/Course%20data-hkr.se-148200?style=for-the-badge)](#-real-hkr-data-synced-every-saturday)

![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![TanStack Start](https://img.shields.io/badge/TanStack-Start-ff4154)
![Tailwind](https://img.shields.io/badge/Tailwind%204-shadcn%2Fui-38bdf8?logo=tailwindcss&logoColor=white)
![Tests](https://img.shields.io/badge/tests-67%20passing-6dc71d)
![Weekly sync](https://img.shields.io/badge/HKR%20sync-every%20Saturday-222222?logo=githubactions&logoColor=white)

</div>

---

## ⚡ Built at the Lovable hackathon

Course Book Swap went from an idea to a working, clickable marketplace in **2 hours** at the **Lovable hackathon** (November 2026).

| | |
|---|---|
| 📱 **15 screens** | Login, nickname setup, search, course, book, listing, sell flow, my listings, bookings, booking with chat, seller profile, settings, report, privacy and terms |
| 🎓 **268 real HKR courses** | **1,765 reading-list entries** pulled straight from hkr.se, no hand-typed data |
| 🤖 **Weekly auto-sync** | A GitHub Action refreshes the HKR course data every Saturday, and it has already run on its own |
| ✅ **67 unit tests** | Booking rules, listing rules, notifications, validation and the course catalogue |
| 🧪 **Zero backend** | The whole marketplace runs in the browser, so anyone can demo it with no setup and no accounts |

---

## 🎯 The problem

Every HKR course has a required book. New copies are expensive, and the students who finished the course last term have the exact same book sitting on a shelf. Facebook groups are messy: wrong editions, no-shows, and endless "is this still available?" messages.

**Course Book Swap** connects the two sides around the thing they share: **the course code**.

---

## 🎬 The whole flow in 15 seconds

<div align="center">
<img src="docs/demo-flow.gif" alt="Demo: Anna finds the Java book, books a slot, Sofia accepts, they chat, then confirm the handover" width="300">
</div>

Anna (Computer Science) needs *Java: Steg för steg* for **DA556C Programmering i Java**. She finds Sofia's copy for 250 kr, picks Friday 10:00 at the bus stop, and Sofia gets a notification and accepts. They agree on details in the chat, and after the meeting both confirm the handover.

---

## 📸 Screenshots

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/01-login.png" width="240"><br><b>Student login</b><br><sub>Only <code>@stud.hkr.se</code> addresses, plus one-tap demo accounts</sub></td>
    <td align="center"><img src="docs/screenshots/02-home.png" width="240"><br><b>Home</b><br><sub>Search by course code, title or ISBN</sub></td>
    <td align="center"><img src="docs/screenshots/03-book.png" width="240"><br><b>Book page</b><br><sub>Every copy for sale, with price, condition and seller</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/04-listing.png" width="240"><br><b>Listing</b><br><sub>Edition, notes and highlighting, all up front</sub></td>
    <td align="center"><img src="docs/screenshots/05-pick-slot.png" width="240"><br><b>Pick a time</b><br><sub>The seller's free 15/30-min slots on campus</sub></td>
    <td align="center"><img src="docs/screenshots/06-request-sent.png" width="240"><br><b>Request sent</b><br><sub>Clear status and a deadline for the seller</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/07-notification.png" width="240"><br><b>Notifications</b><br><sub>The seller is told right away</sub></td>
    <td align="center"><img src="docs/screenshots/08-accept.png" width="240"><br><b>Accept or decline</b><br><sub>One tap for the seller</sub></td>
    <td align="center"><img src="docs/screenshots/09-chat.png" width="240"><br><b>In-app chat</b><br><sub>Opens after acceptance, and blocks phone numbers and links</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/11-sell.png" width="240"><br><b>Sell in 4 steps</b><br><sub>Price or free, with a price hint from other listings</sub></td>
    <td align="center"><img src="docs/screenshots/13-handover.png" width="240"><br><b>Handover check</b><br><sub>Both sides confirm, and no-shows are flagged</sub></td>
    <td align="center"><img src="docs/screenshots/10-simulated-email.png" width="240"><br><b>Email preview</b><br><sub>What the real service would send</sub></td>
  </tr>
</table>

---

## ✨ Features

**For buyers**
- 🔎 Search by **course code, course name, book title or ISBN**
- 📖 Course and book pages built from **HKR's real reading lists**
- 🗓️ Pick one of the seller's **15 or 30-minute slots** at a campus spot (library entrance, student union, bus stop and so on)
- 📅 **Add to calendar** (`.ics` file) once the booking is accepted

**For sellers**
- 🏷️ List a book **for a price (1–2000 kr) or for free**, with optional "negotiable"
- 💡 **Price hint**: the average, lowest and highest price of other listings of the same book
- ⚠️ "**Different edition**" warning when your copy doesn't match the course edition
- ✏️ Edit, renew, mark as sold or delete, with listings expiring after 30 days

**Trust and safety**
- 🎓 Sign-in limited to **`@stud.hkr.se`** emails (no `+aliases`)
- 💬 Chat opens **only after the seller accepts**, and messages with emails, phone numbers or links are rejected
- 🚩 **Report** listings and users, and **block** users both ways (hides listings and cancels open bookings)
- 🤝 **Handover check** after every meeting: "Handover done", "I could not come" or "The other person did not show up"
- 🛡️ All user text is rendered as **plain text**, so no HTML injection
- 💸 **No payments in the app**: you pay in person with Swish or cash, and the app shows safety tips

---

## 📏 Rules that keep it fair

| Rule | Value |
|---|---|
| Open listings per student | max **10** |
| Listing lifetime | **30 days**, then renew |
| Time slots | **15 or 30 min**, up to **30 days** ahead |
| Request a slot | at least **3 hours** before it starts |
| Seller must answer | within **24 hours** (and at least 1 hour before the slot), or the request expires |
| Open bookings per buyer | max **3** |
| Cancel | up to **2 hours** before the meeting |
| Messages | max **500** characters, no emails, phone numbers or links |
| Times | stored in **UTC**, shown in **Stockholm time** |

All rules live in plain TypeScript (`src/lib/rules.ts`, `listings.ts`, `bookings.ts`) and are covered by unit tests.

---

## 🎓 Real HKR data, synced every Saturday

The courses and books in the app come from **Högskolan Kristianstad's public course catalogue on [hkr.se](https://www.hkr.se)**.

```
hkr.se/sitemapCourses.xml  ──►  293 course codes
        │
        ▼
hkr.se course API (Literature)  ──►  name, credits, level, reading list (title, authors, year, ISBN, edition)
        │
        ▼
src/data/hkr-courses.json  ──►  268 courses · 1,765 reading-list entries
        │
        ▼
src/data/catalog.ts  ──►  keeps real books (ISBN or edition), shows the top 150 active courses
```

- **`scripts/sync-hkr.mjs`** is plain Node with built-in `fetch` and no dependencies. It is polite: a 300 ms pause between requests, a clear User-Agent, a timeout and retries, and it only reads pages that hkr.se's `robots.txt` allows.
- **`.github/workflows/sync-hkr.yml`** runs **every Saturday at 06:00 UTC** and commits the JSON **only when HKR's data actually changed**.
- **Safe by design:** courses that disappear from hkr.se are kept and marked `ended`, never deleted, so old listings still make sense. If more than half the requests fail, the old file is kept.

```bash
npm run sync:hkr               # full sync (about 2–3 minutes)
npm run sync:hkr -- --limit 20 # quick test
```

> Course and literature data © Högskolan Kristianstad. This project only reads HKR's public pages and is **not an official HKR service**.

---

## 🕹️ Demo it in 60 seconds

1. Open the app and tap **Try demo as Anna**.
2. Open **DA556C Programmering i Java**, then *Java: Steg för steg*, then Sofia's copy.
3. Pick a time and tap **Request this time**.
4. Tap the **Demo** button (bottom right), then **Switch user → Sofia**. The bell shows the new request.
5. Open the booking and tap **Accept**, then send a message.
6. In the Demo panel, use **Fast-forward +1 day** twice to jump past the meeting, and answer **Handover done**.
7. Tap **Reset sample data** to start over.

The demo panel also has **Simulated emails**, which shows every email the real service would send.

---

## 🧱 Tech stack

| Layer | Tools |
|---|---|
| App | **React 19**, **TypeScript**, **TanStack Start / Router**, **Vite** |
| UI | **Tailwind CSS**, **shadcn/ui**, Radix, lucide icons, self-hosted Poppins + Open Sans |
| State | Browser-only store (`localStorage`) with an app clock for time-based rules |
| Data | `hkr-courses.json` from the HKR sync script |
| Automation | **GitHub Actions** (weekly HKR sync) |
| Tests | **Vitest** + Testing Library (67 tests) |
| Built with | **[Lovable](https://lovable.dev)** (screens, design and two-way GitHub sync) and Claude as an AI pair programmer in VS Code |

---

## 🚀 Run it locally

```bash
git clone https://github.com/Vikramkhajuria/course-book-exchange.git
cd course-book-exchange
npm install        # or: bun install
npm run dev        # http://localhost:8080
```

```bash
npm test           # run the 67 unit tests
npm run sync:hkr   # refresh course data from hkr.se
```

**Login:** use any `name@stud.hkr.se` address with the code **`123456`**, or one of the demo accounts (**Anna**, **Omar**, **Sofia**).

---

## 🗂️ Project structure

```
src/
├── routes/            # 15 screens (TanStack file routes)
├── components/app/    # App shell, listing card, notification bell, demo panel…
├── lib/
│   ├── store.ts       # localStorage store + app clock
│   ├── rules.ts       # time rules (expiry, reminders, handover)
│   ├── listings.ts    # listing rules + price hint
│   ├── bookings.ts    # booking state machine
│   ├── moderation.ts  # report / block
│   └── validation.ts  # student email + message checks
├── data/
│   ├── hkr-courses.json   # synced from hkr.se
│   ├── catalog.ts         # turns HKR data into courses + books
│   └── seed.ts            # demo listings on real books
└── test/              # 67 Vitest tests
scripts/sync-hkr.mjs   # HKR course + literature sync
.github/workflows/     # weekly sync
```

---

## 🛣️ What's next

- [ ] Real accounts with **email codes** to `@stud.hkr.se` (Lovable Cloud / Supabase Auth)
- [ ] A real database with row-level security, so listings are shared between devices
- [ ] Real email and push notifications
- [ ] Photos of the actual copy
- [ ] A moderation view for reports
- [ ] Wishlist: "tell me when someone lists the book for my course"

---

## ⚠️ Prototype notice

This is a **hackathon prototype**. Data lives in your browser, login is simulated, and **no real emails or payments** are sent. Demo users and listings are made up; course and book data is real and comes from hkr.se.

**Made by students. Not an official HKR service.**

---

## 👥 Contributors

<table>
  <tr>
    <td align="center"><a href="https://github.com/Vikramkhajuria"><img src="https://github.com/Vikramkhajuria.png" width="90" alt="Vikram Khajuria"><br><b>Vikram Khajuria</b></a><br><sub>Idea, product and build<br>Software Development @ HKR</sub></td>
    <td align="center"><a href="https://lovable.dev"><img src="https://img.shields.io/badge/♥-Lovable-ff4f8b?style=for-the-badge" alt="Lovable"><br><b>Lovable</b></a><br><sub>AI app builder: screens, design<br>and GitHub sync</sub></td>
  </tr>
</table>

### Credits

- **[Lovable](https://lovable.dev)**, the AI app builder this was made with at the hackathon. It generated the first version of every screen and keeps the project in sync with GitHub.
- **[Högskolan Kristianstad](https://www.hkr.se)**, the source of all course and literature data.

<div align="center">
<sub>Built with 💚 in Kristianstad, at the Lovable hackathon.</sub>
</div>
