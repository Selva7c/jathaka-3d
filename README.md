# Jathaka 3D — Offline Vedic Astrology PWA

[![Live App](https://img.shields.io/badge/Live%20PWA-Selva7c.github.io%2Fjathaka--3d-6b4ce6?style=for-the-badge&logo=githubpages&logoColor=white)](https://Selva7c.github.io/jathaka-3d/)
[![Offline Ready](https://img.shields.io/badge/PWA-100%25%20Offline%20%7C%20Zero%20Server-16a34a?style=for-the-badge)](https://Selva7c.github.io/jathaka-3d/)
[![Languages](https://img.shields.io/badge/Languages-English%20%7C%20%E0%AE%A4%E0%AE%AE%E0%AE%BF%E0%AE%B4%E0%AF%8D%20%7C%20Bilingual-d97706?style=for-the-badge)](https://github.com/Selva7c/jathaka-3d)

**Live App:** [https://Selva7c.github.io/jathaka-3d/](https://Selva7c.github.io/jathaka-3d/)  
**Repository:** [https://github.com/Selva7c/jathaka-3d](https://github.com/Selva7c/jathaka-3d)

A 100% client-side, zero-server Progressive Web App (PWA) for **Vedic Astrology (Jathaka)**, **100-Year Peyarchi Timelines (Birth to Age 100)**, **Marriage / Business / Family Multi-Chart Comparison (2–4 Charts)**, **Interactive 3D Visualizations**, and **Customizable Print-to-PDF Booklets** in **English, Tamil (தமிழ்), and Bilingual** modes — with both **Plain** and **Jyotish** explanation styles.

> [!NOTE]
> All calculations run locally inside your browser. Saved family profiles are stored privately in your device's `localStorage` (`jathaka3d_profiles_v1`) with zero cloud tracking or backend calls.

---

## Table of Contents

- [Key Features](#key-features)
- [System Architecture](#system-architecture)
- [Astronomical & Jyotisha Calculation Pipeline](#astronomical--jyotisha-calculation-pipeline)
- [Offline PWA & Privacy Flow](#offline-pwa--privacy-flow)
- [Marriage Matching Breakdown (10-Porutham & 36-Guna)](#marriage-matching-breakdown-10-porutham--36-guna)
- [Peyarchi Transit Favorability Matrix (From Moon Sign)](#peyarchi-transit-favorability-matrix-from-moon-sign)
- [Interactive 3D Views & 14 Life Areas](#interactive-3d-views--14-life-areas)
- [How to Use & Install](#how-to-use--install)
- [Repository Structure (10 Root Files)](#repository-structure-10-root-files)
- [Astronomical Accuracy & Disclaimer](#astronomical-accuracy--disclaimer)

---

## Key Features

| Module | What It Includes |
| :--- | :--- |
| **🏠 Home & Predictions** | Traffic-light life summary (with **General vs. Personal** transit outlook & golden stars), **Year / Month / Day & Timings** predictions spanning **100 years from DOB**, **Monthly Chandrashtama alerts**, and **14 Life Area** cards. |
| **📜 Birth Charts & Panchang** | Crisp vector SVG charts in **South Indian (தென்னிந்திய)** and **North Indian (வட இந்திய)** styles across **Rasi (D1), Chandra, Navamsa (D9), and Dasamsa (D10)**; real-sunrise Birth Panchang, planetary dignity table, classical Yogas/Doshas, **Jaimini Chara Karakas & Personal Lucky Profile**, and **337-Bindu Parashara Ashtakavarga (SAV & BAV)**. |
| **🪐 Peyarchi Timelines (100 Years)** | Collapsible accordion cards (`Expand All / Collapse All`, selected year auto-expanded) clearly splitting **🌐 General (Moon Rasi Gochar)** vs. **⭐ Personal (Your Birth Chart)** across **100 years from DOB**, plus period-specific **4-Card Remedies & Temples** with L/M/S SVG icons & Google Maps links. |
| **✨ Life Horoscope Services** | **🔢 Numerology Studio** (Chaldean & Pythagorean + Baby Name Nakshatra Pada Syllables + Business Name checker), **📅 Personalized Lucky Dates Finder**, **📆 Tajika Varshaphala (10-Year Solar Return)**, **💎 Gemstone Safety Guide**, **🎓 Deep-Dive Reports** (Education, Foreign/Abroad, Property, 27-Star Profile), **👶 Delivery Window Explorer**, **✋ Offline Palm Reading (Hastha Samudrika + Chart Link)**, and **🔊 Bilingual Audio Horoscope Briefing**. |
| **🤝 Compare (2 to 4 Charts)** | **Marriage** (South Indian 10-Porutham + North Indian 36-Guna Ashtakoota + Sevvaai Dosham with cancellations + Dasha Sandhi up to Age 100), **Business**, and **Family** modes with pairwise harmony matrix and **100-year shared transit stress calendar**. |
| **🌌 3D Explore & Learn** | 4 interactive touch/drag 3D views (**3D Sky Orrery**, **3D 12 Houses Wheel**, **3D 9 Grahas Carousel**, **3D Dasha Rings**) plus a Simple Astrology & Temple Guide. |
| **🖨️ Customizable & Smart Share PDF** | Tap **🖨️ PDF Booklet** to select exact sections via 15 checkboxes (vector Print/Save PDF + Share Selected PDF), or tap **📤 Share PDF** to build an A4 PDF (`html2canvas` + `jsPDF`) with one-tap Mobile Web Share (WhatsApp / Mail) and Desktop auto-download + WhatsApp Web / Gmail shortcuts. |

---

## System Architecture

Jathaka 3D requires **no build step, no bundler, and no backend**. All 10 files live at the repository root and work together as a self-contained static PWA:

```mermaid
flowchart TB
    subgraph Browser["Browser Runtime (100% Client-Side)"]
        UI["index.html + styles.css — Mobile-First Glass UI, Themes, Print CSS"]
        CTRL["app.js — State, SVG Charts, 3D Views, PDF Booklet"]
        ENG["engine.js (JEngine) — Lahiri Ephemeris, ELP-2000 Moon, Sunrise, Dashas"]
        MAT["matching.js (JMatching) — 100-Yr Peyarchi, 10-Porutham, 36-Guna"]
        LS[("localStorage: jathaka3d_profiles_v1")]
    end

    subgraph PWA["Offline PWA Layer"]
        MAN["manifest.webmanifest — Standalone App Metadata"]
        ICONS["icon-192.png & icon-512.png — Maskable Icons"]
        SW["sw.js (jathaka-3d-pwa-v6) — Stale-While-Revalidate Cache"]
    end

    UI <--> CTRL
    CTRL --> ENG
    CTRL --> MAT
    MAT --> ENG
    CTRL <--> LS
    UI -. registers .-> SW
    UI -. links .-> MAN
    MAN -. references .-> ICONS
    SW -. caches all 9 runtime assets .-> Browser
```

---

## Astronomical & Jyotisha Calculation Pipeline

Every chart is computed statelessly via `computeChart(profile)` in `engine.js` and extended by `matching.js`:

```mermaid
flowchart LR
    A["Birth Input (Date, Time, Place / Lat-Lon)"] --> B["Julian Day & UTC Offset Resolver"]
    B --> C["Sidereal Ephemeris (Lahiri + ELP-2000 Moon)"]
    C --> D["Real Sunrise Solver (Vedic Vara & Panchang)"]
    C --> E["Divisional Charts (D1, Chandra, D9, D10)"]
    C --> F["Vimshottari Dasha (Mahadasha & Antardasha)"]
    C --> G["Binary-Search Transits (16-Step Bisection, 100 Yrs from DOB)"]
    G --> H["Peyarchi & Sade Sati (Sani, Guru, Rahu-Ketu)"]
    E --> I["Multi-Chart Engine (10-Porutham, 36-Guna, Sevvaai, Dasha Sandhi)"]
    F --> I
```

### Core Ephemeris Highlights
- **Upgraded Lahiri (Chitra Paksha) Ayanamsa:** `23° 51′ 25.5″` at J2000 with precession rate `50.28797″/yr`, aligned to Thirukanitha / Swiss Ephemeris sign-change dates within hours (verified against Dec 5, 2026 Rahu–Ketu Peyarchi, June 2027 Sani Peyarchi, and 2026–2027 Guru Peyarchi).
- **ELP-2000 Lunar Longitude:** 50-term lunar perturbation series for accurate Janma Rasi, Nakshatra, Pada, and Vimshottari Dasha balance.
- **Exact Binary-Search Ingresses:** Uses 16-iteration bisection (`findSignTransits`) instead of coarse multi-day steps, accurately capturing brief retrograde dips across sign boundaries.
- **Real Sunrise Birth Vara:** Computes true sunrise for the birth date and geographic coordinates rather than using a hardcoded 6:00 AM cutoff.

---

## Offline PWA & Privacy Flow

```mermaid
sequenceDiagram
    actor User
    participant App as Jathaka 3D UI (app.js)
    participant SW as Service Worker (sw.js)
    participant Cache as Cache Storage (jathaka-3d-pwa-v6)
    participant Local as Device localStorage

    User->>App: Open https://Selva7c.github.io/jathaka-3d/
    App->>SW: Register ./sw.js
    SW->>Cache: Pre-cache all 9 core app assets
    User->>App: Save family birth profiles
    App->>Local: Store privately on device (no server upload)
    Note over User,Cache: Later, with Airplane Mode / No Internet
    User->>App: Launch from Home Screen
    App->>SW: Request index.html, JS, CSS, icons
    SW->>Cache: Serve immediately from cache
    Cache-->>App: Full app loads offline
    App->>Local: Restore saved profiles & compute charts locally
```

---

## Marriage Matching Breakdown (10-Porutham & 36-Guna)

Jathaka 3D evaluates **both** South Indian and North Indian traditions side-by-side, along with **Sevvaai (Mangal) Dosham** (checked from Lagna, Moon, and Venus with classical cancellations) and **Dasha Sandhi** (checking if Mahadasha transitions fall within ±12 months across the 100-year life span).

### North Indian Ashtakoota — 36 Guna Weight Distribution

```mermaid
pie showData
    title Ashtakoota 36-Guna Points Breakdown
    "Nadi (Health & Genetics)" : 8
    "Bhakoot (Family & Prosperity)" : 7
    "Gana (Temperament)" : 6
    "Graha Maitri (Mental Harmony)" : 5
    "Yoni (Intimacy & Comfort)" : 4
    "Tara (Destiny & Longevity)" : 3
    "Vashya (Mutual Influence)" : 2
    "Varna (Ego & Work Ethic)" : 1
```

### South Indian 10-Porutham (தச பொருத்தம்) Rules

| # | Porutham | Tamil | Essential | What It Evaluates |
| :---: | :--- | :--- | :---: | :--- |
| 1 | **Dina** | தின பொருத்தம் | Yes | Daily health, vitality, and longevity (`star count mod 9 ∈ {2, 4, 6, 8, 0}`) |
| 2 | **Gana** | கண பொருத்தம் | Yes | Temperament & lifestyle harmony (Deva, Manushya, Rakshasa) |
| 3 | **Mahendra** | மகேந்திர பொருத்தம் | No | Progeny and long-term prosperity (`count ∈ {4, 7, 10, 13, 16, 19, 22, 25}`) |
| 4 | **Stree Deergha** | ஸ்திரீ தீர்க்கம் | No | Family prosperity (`> 13` ideal, `9–13` moderate, `< 9` short) |
| 5 | **Yoni** | யோனி பொருத்தம் | Yes | Intimacy & mutual comfort across 14 classical Yoni animals |
| 6 | **Rasi** | ராசி பொருத்தம் | Yes | Emotional & family unity from Bride to Groom Moon sign (with friendly-lord relief) |
| 7 | **Rasyadhipati** | ராசியாதிபதி | Yes | Planetary friendship between the two Moon-sign lords (`0–5` scale) |
| 8 | **Vasya** | வசிய பொருத்தம் | No | Natural mutual attraction between Moon signs |
| 9 | **Rajju** | ரஜ்ஜு பொருத்தம் | **Critical** | Marital longevity (Pada, Kati, Nabhi, Kantha, Siro; checks Aarohana/Avarohana relief) |
| 10 | **Vedha** | வேதை பொருத்தம் | **Critical** | Checks for classical obstructive star pairs (Vedha Dosha) |

### Overall Match Verdict Thresholds

| Badge | Criteria |
| :--- | :--- |
| **🟢 Strong Compatibility Match** | No Rajju/Vedha block, South score `≥ 6.5 / 10`, North score `≥ 20 / 36`, and Sevvaai Dosham balanced/clear |
| **🟡 Moderate / Workable Match** | No Rajju/Vedha block, South score `≥ 5.0 / 10`, and North score `≥ 16 / 36` |
| **🔴 Review / Consult a Jyotishi** | Rajju or Vedha flagged, or compatibility score below moderate thresholds |

---

## Peyarchi Transit Favorability Matrix (From Moon Sign)

All transits in the **🪐 Peyarchi** tab are evaluated from your **Janma Rasi (Moon Sign)** using the exact lookup rules in `matching.js`:

| House from Moon | ⛓️ Sani (Saturn) | 🪔 Guru (Jupiter) | 🌑 Rahu–Ketu (Rahu House) |
| :---: | :--- | :--- | :--- |
| **1st** | 🔴 Janma Sani *(Sade Sati Peak)* | 🟡 Janma Guru *(5/7/9 aspects help)* | 🔴 Rahu 1 · Ketu 7 |
| **2nd** | 🔴 Paadha Sani *(Sade Sati Final)* | 🟢 Dhana Guru — Favourable | 🔴 Rahu 2 · Ashtama Ketu 8 |
| **3rd** | 🟢 Highly Favourable | 🔴 Needs Care | 🟢 Rahu 3 · Ketu 9 — Highly Favourable |
| **4th** | 🔴 Ardhashtama Sani | 🟡 Mixed *(aspects 10th)* | 🟡 Rahu 4 · Ketu 10 — Mixed |
| **5th** | 🟡 Mixed | 🟢 Very Favourable | 🟢 Rahu 5 · Ketu 11 — Favourable |
| **6th** | 🟢 Very Favourable | 🔴 Needs Care | 🟢 Rahu 6 · Ketu 12 — Very Favourable |
| **7th** | 🔴 Kantaka Sani | 🟢 Very Favourable | 🔴 Rahu 7 · Janma Ketu 1 |
| **8th** | 🔴 Ashtama Sani | 🔴 Ashtama Guru | 🔴 Ashtama Rahu 8 · Ketu 2 |
| **9th** | 🟡 Mixed | 🟢 Bhagya Guru — Very Favourable | 🟢 Rahu 9 · Ketu 3 — Favourable |
| **10th** | 🟡 Heavy Work, Real Gains | 🟡 Mixed | 🟡 Rahu 10 · Ketu 4 — Mixed |
| **11th** | 🟢 Highly Favourable | 🟢 Labha Guru — Very Favourable | 🟢 Rahu 11 · Ketu 5 — Very Favourable |
| **12th** | 🔴 Viraya Sani *(Sade Sati Begins)* | 🔴 Viraya Guru — Needs Care | 🟢 Rahu 12 · Ketu 6 — Favourable |

---

## Interactive 3D Views & 14 Life Areas

### 4 Interactive 3D Views (`🌌 3D & Learn` Tab)
1. **🌌 3D Sky Orrery:** Live sidereal positions of Saturn, Jupiter, Rahu, and Ketu over your natal wheel with 12-year trails — drag to rotate and tilt.
2. **🏠 3D 12 Houses Wheel:** Spinnable 3D cylinder of all 12 Bhavas (Gold = Lagna, Violet = Moon Rasi); tap any house card to inspect it.
3. **🪐 3D 9 Grahas Carousel:** Interactive 3D Navagraha orbit; tap any planet sphere for strengths, dignity, and plain-language remedies.
4. **⏳ 3D Dasha Rings:** Lifetime Vimshottari Mahadasha rings from birth with a Gold "Today" marker; tap any ring to explore Antardashas.

### 14 Life Areas Covered on `🏠 Home`
`💍 Marriage` · `❤️ Relationships` · `🏡 Family` · `👶 Children` · `💼 Career` · `🏪 Business` · `💰 Money` · `🩺 Health` · `🎓 Education` · `🏠 Property` · `✈️ Travel & Abroad` · `🕉️ Spirituality` · `🧠 Mind & Peace` · `🍀 Luck & Support`

---

## How to Use & Install

### 1. Open Live on GitHub Pages (Instant)
Visit **[https://Selva7c.github.io/jathaka-3d/](https://Selva7c.github.io/jathaka-3d/)** in any modern browser (Chrome, Edge, Safari, Firefox).

### 2. Install as an Offline Mobile App (PWA)
- **Android (Chrome / Edge):**
  1. Open `https://Selva7c.github.io/jathaka-3d/`.
  2. Tap the **Install App** banner or open the browser menu (`⋮`) → **Add to Home screen** → **Install**.
- **iPhone / iPad (Safari):**
  1. Open `https://Selva7c.github.io/jathaka-3d/` in Safari.
  2. Tap the **Share** button (`↑`) → **Add to Home Screen** → **Add**.

Once installed, the Service Worker caches all app files so it launches fullscreen and works **100% offline**.

### 3. Quick-Start Walkthrough
1. **Add Birth Details:** Enter Name, Date/Time of Birth, and search a town — or paste `Latitude, Longitude` or a Google Maps link (UTC offset is auto-estimated). Only the profiles you enter are saved on your device.
2. **Customize Language & Style:** Use the top bar to switch **EN / தமிழ் / Both**, **Plain / Jyotish / Both**, and **🌓 Light / Dark** mode.
3. **Explore 100 Years from DOB:** Switch years in **🏠 Home**, inspect full 100-year Sani/Guru/Rahu–Ketu timelines in **🪐 Peyarchi**, and view 100-year shared timelines in **🤝 Compare**.
4. **Compare 2–4 Charts:** Go to **🤝 Compare**, choose **Marriage**, **Business**, or **Family**, and select 2 to 4 saved profiles (for Marriage, 1st = Bride, 2nd = Groom — tap **⇄ Swap** anytime).
5. **Print Custom PDF Booklet:** Tap **🖨️ PDF Booklet** in the top bar → check only the sections you want included → click **Print / Save Selected PDF** → choose **Save as PDF** in the print dialog.

### 4. Run Locally on Your Computer
```bash
# Clone the repository
git clone https://github.com/Selva7c/jathaka-3d.git
cd jathaka-3d

# Option A: Quickest preview (open directly in browser)
open index.html        # macOS
# or double-click index.html on Windows/Linux

# Option B: Full local PWA mode (enables Service Worker & desktop install)
python3 -m http.server 8000
# Then visit http://localhost:8000
```

### 5. Host Your Own Copy on GitHub Pages
1. Fork [Selva7c/jathaka-3d](https://github.com/Selva7c/jathaka-3d) (or upload all 10 files to the root of a public repo).
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose branch **`main`** and folder **`/ (root)`**, then click **Save**.
4. Your PWA will go live within ~1–2 minutes at `https://<your-username>.github.io/jathaka-3d/`.

---

## Repository Structure (10 Root Files)

```text
jathaka-3d/
├── index.html            # Single-page PWA shell, 5 bottom-nav views, bilingual markup
├── styles.css            # Responsive glassmorphism UI, light/dark themes, 3D & print CSS
├── engine.js             # Vedic astronomy engine (Lahiri, ELP-2000 Moon, Sunrise, Dashas, D1-D10)
├── matching.js           # 100-Yr Peyarchi, Sade Sati, 10-Porutham, 36-Guna, Multi-Chart engine
├── services.js           # L/M/S SVG icons, period remedies, Numerology, Lucky Dates, Varshaphala, Gemstones, Palm Reading & Audio
├── app.js                # UI controller, localStorage profiles, SVG charts, 3D views & custom/1-page/Share PDF
├── manifest.webmanifest  # PWA manifest (standalone mode, theme colors, maskable icons)
├── sw.js                 # Offline Service Worker (stale-while-revalidate cache: jathaka-3d-pwa-v6)
├── icon-192.png          # 192x192 PWA & Apple Touch icon
├── icon-512.png          # 512x512 maskable PWA splash icon
└── README.md             # Project documentation, architecture diagrams & usage guide
```

---

## Astronomical Accuracy & Disclaimer

- Computed offline in your browser using **Chitra Paksha Lahiri Ayanamsa** (aligned to Thirukanitha / Swiss Ephemeris sign changes for Sani, Guru, and Rahu–Ketu within hours, and ELP-2000 Moon).
- Inner planets (Sun, Mercury, Venus, Mars) can vary by up to `~0.5°–1°` near sign borders; traditional **Vakya** temple almanacs may differ from Thirukanitha dates by days or weeks.
- *Astrology is a traditional cultural guide — your personal judgment, efforts, and qualified medical, legal, or financial advice always come first.*
