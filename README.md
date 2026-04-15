# Shala Saathi (शाला साथी)

> A school companion app for rural Indian teachers — works offline, runs on any phone, needs zero infrastructure.

---

## Why EdTech?

We didn't pick EdTech because it's trendy. We picked it because **the problem is real and urgent**.

India has over 10 lakh government schools, and a huge number of them sit in rural areas where there's no stable electricity, no internet, and definitely no smartboards or projectors. Teachers in these schools are doing incredible work with almost nothing. They teach 5 classes at once, manage mid-day meals, track student health — all while following a curriculum designed for well-funded urban schools.

Most "EdTech" solutions assume a student has a phone, a WiFi connection, and 3 hours of free time. That doesn't apply here. What rural teachers actually need is something dead simple — something that works on a ₹5,000 phone with patchy 2G, helps them plan lessons using materials they already have (chalk, pebbles, sticks, leaves), and doesn't break when the internet drops.

That's what we built. Not another video lecture platform. A **tool for the teacher**, not the student.

---

## What It Does

**Shala Saathi** has four modules, each solving a real daily problem:

### 1. Attendance (QR-based)
Scan a QR code posted in the staff room → attendance gets timestamped and logged. If there's no internet, it caches locally and syncs later when connectivity returns.

### 2. Lesson Plan Generator
Enter a topic (say, "Gravity" or "Fractions"), pick a grade, and the app generates a full lesson plan using only materials available in a village — pebbles, leaves, rope, chalk. Powered by Grok AI, but falls back to built-in templates when offline.

### 3. Innovation Guide
Pre-made, no-tech teaching activities across Science, Math, Language, and Social Studies. Every single activity works without electricity. Teachers can also generate new ones on the fly.

### 4. Health & Meal Tracker
Quick health check — log how many students look tired or sick, and the app suggests energizer breaks (jumping jacks, breathing exercises, etc). Also tracks mid-day meal supplies.

Everything supports **English and Hindi**.

---

## Tech Stack

| What         | How                          |
|--------------|------------------------------|
| Backend      | Flask + SQLite               |
| Frontend     | Vanilla HTML/CSS/JS (PWA)    |
| AI           | Grok API (xAI) with offline fallback |
| Offline      | Service Worker + local cache |
| QR Scanning  | html5-qrcode                 |

No React. No Next.js. No npm install with 400 dependencies. Just a lightweight app that loads fast on slow networks.

---

## Setup

```bash
# clone the repo
git clone https://github.com/ChitranshSingh/EdTech.git
cd EdTech

# create a virtual environment
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # Mac/Linux

# install dependencies
pip install -r backend/requirements.txt
```

### (Optional) Add AI

If you want AI-generated lesson plans instead of the built-in templates:

```bash
set GROK_API_KEY=your_key_here       # Windows
# export GROK_API_KEY=your_key_here  # Mac/Linux
```

The app works fine without this — it just uses pre-written fallback templates.

### Run

```bash
python backend/app.py
```

Open [http://localhost:5000](http://localhost:5000). That's it.

---

## Install on Phone

1. Open `http://<your-ip>:5000` in Chrome on Android
2. Tap **"Add to Home Screen"**
3. It now works like a native app — even offline

---

## Project Structure

```
EdTech/
├── backend/
│   ├── app.py              # API routes and server
│   ├── models.py           # Database models (SQLite)
│   ├── ai_engine.py        # Grok API + offline fallbacks
│   ├── seed_data.py        # Pre-loaded tips and activities
│   └── requirements.txt
├── frontend/
│   ├── index.html          # Single-page PWA shell
│   ├── sw.js               # Service worker for offline
│   ├── manifest.json       # PWA config
│   ├── css/style.css       # All styles
│   └── js/app.js           # All frontend logic
└── README.md
```

---

## Design Choices

- **Big buttons (64px+)** — easy to tap on cheap phones with small screens
- **Dark UI with high contrast** — readable in bright sunlight under a tree
- **Bilingual (EN/HI)** — one tap to switch, no page reload
- **Offline-first** — the default state is "no internet", not the exception
- **No sign-up** — teachers shouldn't need an email to use a tool

---

## How Offline Works

The service worker caches all static assets on first load. API responses (tips, activities) are also cached. When the network drops:

- UI loads from cache instantly
- Attendance records save to the device
- Health suggestions work locally (rule-based, no API needed)
- Everything syncs back when internet returns

---

## Team

Built by students who believe technology should reach the last classroom, not just the first one.

---

## License

MIT — use it, modify it, deploy it wherever you want.
