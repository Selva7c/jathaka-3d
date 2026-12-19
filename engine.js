/* ==========================================================================
   Jathaka 3D PWA — Core Vedic Astronomy & Jyotisha Engine (engine.js)
   - Exact Lahiri (Chitra Paksha) Ayanamsa aligned to Thirukanitha / Swiss Ephemeris
   - Real Sunrise Vara (weekday) calculation
   - Binary-search sign ingress & retrograde detector
   - Multi-chart stateless computeChart(profile) architecture
   ========================================================================== */
window.JEngine = (function () {
  'use strict';

  const R = Math.PI / 180;
  const rv = (x) => ((x % 360) + 360) % 360;
  const mod = rv;
  const sn = (x) => Math.sin(x * R);
  const cs = (x) => Math.cos(x * R);
  const sg = (l) => Math.floor(rv(l) / 30);
  const adiff = (a, b) => {
    const d = Math.abs(a - b) % 360;
    return d > 180 ? 360 - d : d;
  };
  const fmtDeg = (l) => {
    const d = rv(l) % 30;
    const deg = Math.floor(d);
    let min = Math.round((d - deg) * 60);
    if (min === 60) min = 59;
    return deg + '°' + String(min).padStart(2, '0') + '′';
  };
  const ord = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : n % 10 === 1 ? 'st' : n % 10 === 2 ? 'nd' : n % 10 === 3 ? 'rd' : 'th');
  const ordT = (n) => n + 'ஆம்';

  /* ---------- Julian Day & Ephemeris ---------- */
  function jd(y, m, d, h = 0) {
    if (m <= 2) { y--; m += 12; }
    const A = Math.floor(y / 100);
    const B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + h / 24 + B - 1524.5;
  }
  const jdToYear = (J) => 2000 + (J - 2451545) / 365.25;
  const yearToJd = (t) => 2451545 + (t - 2000) * 365.25;

  function kep(M, e) {
    let E = M + e * Math.sin(M) * (1 + e * Math.cos(M));
    for (let i = 0; i < 30; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    return E;
  }

  const MOONT = [
    [0,0,1,0,6288774],[2,0,-1,0,1274027],[2,0,0,0,658314],[0,0,2,0,213618],[0,1,0,0,-185116],
    [0,0,0,2,-114332],[2,0,-2,0,58793],[2,-1,-1,0,57066],[2,0,1,0,53322],[2,-1,0,0,45758],
    [0,1,-1,0,-40923],[1,0,0,0,-34720],[0,1,1,0,-30383],[2,0,0,-2,15327],[0,0,1,2,-12528],
    [0,0,1,-2,10980],[4,0,-1,0,10675],[0,0,3,0,10034],[4,0,-2,0,8548],[2,1,-1,0,-7888],
    [2,1,0,0,-6766],[1,0,-1,0,-5163],[1,1,0,0,4987],[2,-1,1,0,4036],[2,0,2,0,3994],
    [4,0,0,0,3861],[2,0,-3,0,3665],[0,1,-2,0,-2689],[2,0,-1,2,-2602],[2,-1,-2,0,2390],
    [1,0,1,0,-2348],[2,-2,0,0,2236],[0,1,2,0,-2120],[0,2,0,0,-2069],[2,-2,-1,0,2048],
    [2,0,1,-2,-1773],[2,0,0,2,-1595],[4,-1,-1,0,1215],[0,0,2,2,-1110],[3,0,-1,0,-892],
    [2,1,1,0,-810],[4,-1,-2,0,759],[0,2,-1,0,-713],[2,2,-1,0,-700],[2,1,-2,0,691],
    [2,-1,0,-2,596],[4,0,1,0,549],[0,0,4,0,537],[4,-1,0,0,520],[1,0,-2,0,-487]
  ];

  function moonTrop(T) {
    const T2 = T * T, T3 = T2 * T;
    const L = 218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841;
    const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868;
    const M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T2;
    const Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699;
    const F = 93.272095 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000;
    const E = 1 - 0.002516 * T - 0.0000074 * T2;
    let s = 0;
    for (const [d, m, mp, f, c] of MOONT) {
      s += c * (Math.abs(m) === 1 ? E : Math.abs(m) === 2 ? E * E : 1) * sn(d * D + m * M + mp * Mp + f * F);
    }
    return rv(L + (s + 3958 * sn(119.75 + 131.849 * T) + 1962 * sn(L - F) + 318 * sn(53.09 + 479264.29 * T)) / 1e6);
  }

  const EL = [
    [3, (d) => [48.3313 + 3.24587e-5 * d, 7.0047 + 5e-8 * d, 29.1241 + 1.01444e-5 * d, 0.387098, 0.205635 + 5.59e-10 * d, 168.6562 + 4.0923344368 * d]],
    [5, (d) => [76.6799 + 2.4659e-5 * d, 3.3946 + 2.75e-8 * d, 54.891 + 1.38374e-5 * d, 0.72333, 0.006773 - 1.302e-9 * d, 48.0052 + 1.6021302244 * d]],
    [2, (d) => [49.5574 + 2.11081e-5 * d, 1.8497 - 1.78e-8 * d, 286.5016 + 2.92961e-5 * d, 1.523688, 0.093405 + 2.516e-9 * d, 18.6021 + 0.5240207766 * d]],
    [4, (d) => [100.4542 + 2.76854e-5 * d, 1.303 - 1.557e-7 * d, 273.8777 + 1.64505e-5 * d, 5.20256, 0.048498 + 4.469e-9 * d, 19.895 + 0.0830853001 * d]],
    [6, (d) => [113.6634 + 2.3898e-5 * d, 2.4886 - 1.081e-7 * d, 339.3939 + 2.97661e-5 * d, 9.55475, 0.055546 - 9.499e-9 * d, 316.967 + 0.0334442282 * d]]
  ];

  /* ---------- Panchangam System State: Thirukanitha (Drik/Lahiri) vs. Vakkiyam ---------- */
  let calcSystem = 'thirukanitha';
  try {
    const savedSys = typeof localStorage !== 'undefined' && localStorage.getItem('jathaka3d_system');
    if (savedSys === 'vakkiyam' || savedSys === 'thirukanitha') calcSystem = savedSys;
  } catch (_) {}

  function setSystem(sys) {
    calcSystem = sys === 'vakkiyam' ? 'vakkiyam' : 'thirukanitha';
    try { if (typeof localStorage !== 'undefined') localStorage.setItem('jathaka3d_system', calcSystem); } catch (_) {}
    return calcSystem;
  }
  function getSystem() { return calcSystem; }

  // Approximate Delta-T (TT - UT) in seconds for 1900-2100 (Meeus / Espenak polynomial)
  function deltaTSec(year) {
    if (year >= 2005 && year <= 2050) {
      const t = year - 2000;
      return 62.92 + 0.32217 * t + 0.005589 * t * t;
    }
    if (year >= 1986 && year < 2005) {
      const t = year - 2000;
      return 63.86 + 0.3345 * t - 0.060374 * t * t + 0.0017275 * t * t * t + 0.000651814 * t * t * t * t;
    }
    if (year >= 1941 && year < 1986) {
      const t = year - 1950;
      return 29.07 + 0.407 * t - (t * t) / 233 + (t * t * t) / 2547;
    }
    const t = year - 2000;
    return Math.max(0, 64 + 0.4 * t);
  }

  // Chitra Paksha Lahiri (Thirukanitha) OR Traditional Tamil Vakya Siddhanta (Vakkiyam)
  function sky(J, sysOverride) {
    const sys = sysOverride || calcSystem;
    const yr = jdToYear(J);
    const Jtt = J + deltaTSec(yr) / 86400;
    const d = Jtt - 2451543.5;
    const T = (Jtt - 2451545) / 36525;
    const T2 = T * T;
    // Mean lunar node & Sun mean longitude for Nutation
    const Om = 125.0445479 - 1934.1362891 * T + 0.0020754 * T2 + (T2 * T) / 467441;
    const L0m = 280.46646 + 36000.76983 * T + 0.0003032 * T2;
    const dPsi = (-17.20 * sn(Om) - 1.32 * sn(2 * L0m) - 0.23 * sn(2 * (218.3165 + 481267.8813 * T)) + 0.21 * sn(2 * Om)) / 3600;
    const dEps = (9.20 * cs(Om) + 0.57 * cs(2 * L0m) + 0.10 * cs(2 * (218.3165 + 481267.8813 * T)) - 0.09 * cs(2 * Om)) / 3600;

    // Lahiri Ayanamsa (Thirukanitha) vs Traditional Tamil Vakya Ayanamsa (Surya Siddhanta 54"/yr)
    const ayaLahiri = 23.85709 + (50.2879695 / 3600) * T * 100 + dPsi;
    const ayaVakya = 22.72 + (54.0 / 3600) * (yr - 2000);
    const aya = sys === 'vakkiyam' ? ayaVakya : ayaLahiri;

    const M0 = 357.52911 + 35999.05029 * T - 0.0001537 * T2;
    const e0 = 0.016708634 - 0.000042037 * T;
    const C = (1.914602 - 0.004817 * T) * sn(M0) + (0.019993 - 0.000101 * T) * sn(2 * M0) + 0.000289 * sn(3 * M0);
    const lonS = rv(L0m + C + dPsi - 0.00569); // Apparent tropical Sun (aberration + nutation)
    const nu = M0 + C;
    const rS = 1.000001018 * (1 - e0 * e0) / (1 + e0 * cs(nu));
    const xs = rS * cs(lonS), ys = rS * sn(lonS);
    const L = Array(9).fill(0);
    L[0] = rv(lonS - aya);
    L[1] = rv(moonTrop(T) + dPsi - aya);
    const Mj = rv(19.895 + 0.0830853001 * d);
    const Ms = rv(316.967 + 0.0334442282 * d);
    EL.forEach(([k, f]) => {
      const [N0, inc, w0, a, e, Mm] = f(d);
      const N = rv(N0) * R, w = rv(w0) * R;
      const E = kep(rv(Mm) * R, e);
      const xv = a * (Math.cos(E) - e), yv = a * Math.sqrt(1 - e * e) * Math.sin(E);
      const v = Math.atan2(yv, xv), r = Math.hypot(xv, yv), ir = inc * R;
      let xh = r * (Math.cos(N) * Math.cos(v + w) - Math.sin(N) * Math.sin(v + w) * Math.cos(ir));
      let yh = r * (Math.sin(N) * Math.cos(v + w) + Math.cos(N) * Math.sin(v + w) * Math.cos(ir));
      const zh = r * Math.sin(v + w) * Math.sin(ir);
      if (k === 4 || k === 6) {
        let lo = Math.atan2(yh, xh) / R;
        const la = Math.atan2(zh, Math.hypot(xh, yh));
        const rr = Math.hypot(xh, yh, zh);
        if (k === 4) {
          lo += -0.332 * sn(2 * Mj - 5 * Ms - 67.6) - 0.056 * sn(2 * Mj - 2 * Ms + 21) + 0.042 * sn(3 * Mj - 5 * Ms + 21)
                - 0.036 * sn(Mj - 2 * Ms) + 0.022 * cs(Mj - Ms) + 0.023 * sn(2 * Mj - 3 * Ms + 52) - 0.016 * sn(Mj - 5 * Ms - 69);
        } else {
          lo += 0.812 * sn(2 * Mj - 5 * Ms - 67.6) - 0.229 * cs(2 * Mj - 4 * Ms - 2) + 0.119 * sn(Mj - 2 * Ms - 3)
                + 0.046 * sn(2 * Mj - 6 * Ms - 69) + 0.014 * sn(Mj - 3 * Ms + 32);
        }
        xh = rr * cs(lo) * Math.cos(la);
        yh = rr * sn(lo) * Math.cos(la);
      }
      L[k] = rv(Math.atan2(yh + ys, xh + xs) / R + dPsi - aya);
    });
    L[7] = rv(Om + dPsi - aya);
    L[8] = rv(L[7] + 180);

    // Traditional Tamil Vakya Siddhanta planetary corrections (calibrated to Srirangam/Thirunallar/Alangudi Vakya Panchangam)
    if (sys === 'vakkiyam') {
      const dy = yr - 2026;
      // Saturn: aligns to Thirunallar Vakya Sani Peyarchi (6 Mar 2026 Meena ingress)
      L[6] = rv(L[6] - (9.27 + 0.012 * dy));
      // Jupiter: aligns to Alangudi Vakya Guru Peyarchi (11 May 2025 Mithuna ingress)
      L[4] = rv(L[4] - (0.50 + 0.005 * dy));
      // Rahu & Ketu: aligns to Thirunageswaram Vakya Rahu-Ketu Peyarchi (26 Apr 2025 Kumbha/Simha ingress)
      L[7] = rv(L[7] - 2.34);
      L[8] = rv(L[7] + 180);
    }

    return { L, aya, dPsi, dEps, sys };
  }

  function posAtYear(t) {
    const L = sky(yearToJd(t)).L;
    return { sat: L[6], jup: L[4], rah: L[7], ket: L[8], L };
  }

  /* ---------- Exact Binary Search Sign Transits ---------- */
  function findSignTransits(ix, J0, J1, step = 4) {
    const iv = [];
    let cur = sg(sky(J0).L[ix]);
    let s0 = J0;
    for (let J = J0 + step; J <= J1; J += step) {
      const s = sg(sky(J).L[ix]);
      if (s !== cur) {
        let a = J - step, b = J;
        for (let i = 0; i < 16; i++) {
          const m = (a + b) / 2;
          if (sg(sky(m).L[ix]) === cur) a = m;
          else b = m;
        }
        iv.push({ s: cur, a: s0, b });
        s0 = b;
        cur = s;
      }
    }
    iv.push({ s: cur, a: s0, b: J1 });
    return iv;
  }

  /* ---------- Sunrise / Sunset & Time Formatting ---------- */
  function sunTimes(y, m0, d, lat, lon, tz) {
    const N = Math.floor((Date.UTC(y, m0, d) - Date.UTC(y, 0, 0)) / 864e5);
    const g = (2 * Math.PI / 365) * (N - 1);
    const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    const dc = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    const la = lat * R;
    const c = Math.cos(90.833 * R) / (Math.cos(la) * Math.cos(dc)) - Math.tan(la) * Math.tan(dc);
    if (c < -1 || c > 1) return null;
    const ha = Math.acos(c) / R;
    return {
      rise: 720 - 4 * (lon + ha) - eq + tz * 60,
      set: 720 - 4 * (lon - ha) - eq + tz * 60
    };
  }

  function fmtTimeMin(mn) {
    let nd = '';
    if (mn >= 1440) { mn -= 1440; nd = ' (+1)'; }
    else if (mn < 0) { mn += 1440; nd = ' (-1)'; }
    let h = Math.floor(mn / 60), mi = Math.round(mn % 60);
    if (mi === 60) { mi = 0; h++; }
    const hh = h % 24;
    return (hh % 12 || 12) + ':' + String(mi).padStart(2, '0') + (hh < 12 ? ' am' : ' pm') + nd;
  }

  function endOfElement(J, fn) {
    const v = fn(sky(J).L);
    let a = J, b = J;
    for (let i = 0; i < 60; i++) {
      b = a + 0.05;
      if (fn(sky(b).L) !== v) break;
      a = b;
    }
    if (fn(sky(b).L) === v) return null;
    for (let i = 0; i < 14; i++) {
      const m = (a + b) / 2;
      if (fn(sky(m).L) === v) a = m;
      else b = m;
    }
    return b;
  }

  /* ---------- Core Constants & Tables (EN + TA) ---------- */
  const S = ['Mesha','Rishaba','Mithuna','Kataka','Simha','Kanya','Tula','Vrischika','Dhanus','Makara','Kumbha','Meena'];
  const ST = ['மேஷம்','ரிஷபம்','மிதுனம்','கடகம்','சிம்மம்','கன்னி','துலாம்','விருச்சிகம்','தனுசு','மகரம்','கும்பம்','மீனம்'];
  const LOC = ['மேஷத்தில்','ரிஷபத்தில்','மிதுனத்தில்','கடகத்தில்','சிம்மத்தில்','கன்னியில்','துலாமில்','விருச்சிகத்தில்','தனுசில்','மகரத்தில்','கும்பத்தில்','மீனத்தில்'];
  const DAT = ['மேஷத்துக்கு','ரிஷபத்துக்கு','மிதுனத்துக்கு','கடகத்துக்கு','சிம்மத்துக்கு','கன்னிக்கு','துலாமுக்கு','விருச்சிகத்துக்கு','தனுசுக்கு','மகரத்துக்கு','கும்பத்துக்கு','மீனத்துக்கு'];
  const ZG = '♈♉♊♋♌♍♎♏♐♑♒♓'.split('').map((g) => g + '\uFE0E');

  const NK = ['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
  const NKT = ['அஸ்வினி','பரணி','கார்த்திகை','ரோகிணி','மிருகசீரிடம்','திருவாதிரை','புனர்பூசம்','பூசம்','ஆயில்யம்','மகம்','பூரம்','உத்திரம்','அஸ்தம்','சித்திரை','சுவாதி','விசாகம்','அனுஷம்','கேட்டை','மூலம்','பூராடம்','உத்திராடம்','திருவோணம்','அவிட்டம்','சதயம்','பூரட்டாதி','உத்திரட்டாதி','ரேவதி'];

  const NM = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
  const NMT = ['சூரியன்','சந்திரன்','செவ்வாய்','புதன்','குரு','சுக்கிரன்','சனி','ராகு','கேது'];
  const AB = ['Su','Mo','Ma','Me','Ju','Ve','Sa','Ra','Ke'];
  const ABT = ['சூ','சந்','செ','பு','கு','சு','ச','ரா','கே'];
  const PICO = ['☀️','🌙','🔥','💬','🪔','💎','⛓️','🌑','🌘'];
  const GC = ['oklch(.82 .17 85)','oklch(.9 .02 260)','oklch(.6 .2 30)','oklch(.7 .14 150)','oklch(.8 .14 90)','oklch(.88 .08 20)','oklch(.55 .06 250)','oklch(.4 .1 300)','oklch(.58 .15 40)'];
  const MALEF = [1, 0, 1, 0, 0, 0, 1, 1, 1];

  const OR = ['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'];
  const YS = [7, 20, 6, 10, 7, 18, 16, 19, 17];
  const RS = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4]; // Sign lords (0=Sun..6=Saturn)
  const EXA = [0, 1, 9, 5, 3, 11, 6]; // Exaltation signs
  const FRN = [[1,2,4],[0,3],[0,1,4],[0,5],[0,1,2],[3,6],[3,5]];
  const ENM = [[5,6],[],[3],[1],[3,5],[0,1],[0,1,2]];
  const DV = { ex: 1, own: 1, fr: 0.5, ne: 0, en: -0.5, de: -1 };
  const ASPN = { 0: [7], 1: [7], 2: [4, 7, 8], 3: [7], 4: [5, 7, 9], 5: [7], 6: [3, 7, 10] };

  const MO = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const MOT = ['ஜனவரி','பிப்ரவரி','மார்ச்','ஏப்ரல்','மே','ஜூன்','ஜூலை','ஆகஸ்ட்','செப்டம்பர்','அக்டோபர்','நவம்பர்','டிசம்பர்'];
  const WD3 = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const WDN = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const WDT = ['ஞாயிறு','திங்கள்','செவ்வாய்','புதன்','வியாழன்','வெள்ளி','சனி'];
  const VR = [
    ['Sunday','Ravivara','ஞாயிறு'],['Monday','Somavara','திங்கள்'],['Tuesday','Mangalavara','செவ்வாய்'],
    ['Wednesday','Budhavara','புதன்'],['Thursday','Guruvara','வியாழன்'],['Friday','Shukravara','வெள்ளி'],
    ['Saturday','Shanivara','சனி']
  ];
  const TN = ['Pratipada','Dwitiya','Tritiya','Chaturthi','Panchami','Shashthi','Saptami','Ashtami','Navami','Dashami','Ekadashi','Dwadashi','Trayodashi','Chaturdashi','Purnima'];
  const TNT = ['பிரதமை','துவிதியை','திருதியை','சதுர்த்தி','பஞ்சமி','சஷ்டி','சப்தமி','அஷ்டமி','நவமி','தசமி','ஏகாதசி','துவாதசி','திரயோதசி','சதுர்த்தசி','பௌர்ணமி'];
  const YN = ['Vishkambha','Priti','Ayushman','Saubhagya','Shobhana','Atiganda','Sukarma','Dhriti','Shula','Ganda','Vriddhi','Dhruva','Vyaghata','Harshana','Vajra','Siddhi','Vyatipata','Variyan','Parigha','Shiva','Siddha','Sadhya','Shubha','Shukla','Brahma','Indra','Vaidhriti'];
  const KR = ['Bava','Balava','Kaulava','Taitila','Gara','Vanija','Vishti'];

  const TH = ['self and body','family, speech, wealth','courage and effort','home, mother, peace','intellect, creativity','work, debts, rivals','marriage and partners','change and hidden things','luck and dharma','career and status','gains and network','expenses and moksha'];
  const THT = ['உடல், தன்னம்பிக்கை','குடும்பம், பேச்சு, செல்வம்','தைரியம், முயற்சி','வீடு, தாய், மன அமைதி','அறிவு, படைப்பாற்றல்','வேலை, கடன், எதிரிகள்','திருமணம், துணை','மாற்றம், மறைவானவை','அதிர்ஷ்டம், தர்மம்','தொழில், அந்தஸ்து','வருமானம், நட்பு','செலவு, மோட்சம்'];
  const PKA = ['authority, vitality, seniors','mind, mother, the public','energy, property, conflict','speech, trade, learning','wisdom, growth, teachers','love, money, comfort','discipline, delay, duty','ambition, foreign things, surprises','detachment, research, endings'];
  const PKP = ['Confidence and leadership','Mood, home and people matter','High energy: use it, avoid fights','Good for talking, study and deals','Growth and good advice arrive','Relationships and comfort feel easier','Slow, serious work that pays later','Cravings, shortcuts and surprises','Letting go and quiet focus'];
  const PKT = ['அதிகாரம், தன்னம்பிக்கை','மனம், தாய், மக்கள்','சக்தி, சொத்து, மோதல்','பேச்சு, வியாபாரம், கல்வி','ஞானம், வளர்ச்சி, ஆசிரியர்','அன்பு, பணம், வசதி','கட்டுப்பாடு, தாமதம், கடமை','ஆசை, வெளிநாடு, எதிர்பாராதவை','பற்றின்மை, ஆராய்ச்சி, முடிவுகள்'];

  const HEX = [
    ['1st house (Lagna)','1ஆம் வீடு (லக்னம்)','You: body, health, confidence and fresh starts.','நீங்கள்: உடல், ஆரோக்கியம், தன்னம்பிக்கை, புதிய தொடக்கம்.'],
    ['2nd house','2ஆம் வீடு','Money you earn and save, family of birth, speech and food.','சம்பாதிக்கும் பணம், சேமிப்பு, பிறந்த குடும்பம், பேச்சு, உணவு.'],
    ['3rd house','3ஆம் வீடு','Courage, effort, younger siblings, short trips and skills.','தைரியம், முயற்சி, இளைய சகோதரர், குறுகிய பயணம், திறமை.'],
    ['4th house','4ஆம் வீடு','Home, mother, comfort, vehicles, property and inner peace.','வீடு, தாய், வசதி, வாகனம், சொத்து, மன அமைதி.'],
    ['5th house','5ஆம் வீடு','Intelligence, creativity, children, romance and exams.','அறிவு, படைப்பாற்றல், குழந்தைகள், காதல், தேர்வு.'],
    ['6th house','6ஆம் வீடு','Daily work, competition, debts, illness and service.','அன்றாட வேலை, போட்டி, கடன், நோய், சேவை.'],
    ['7th house','7ஆம் வீடு','Spouse, business partners, contracts and public dealings.','வாழ்க்கைத் துணை, வணிக கூட்டாளி, ஒப்பந்தம், பொது தொடர்பு.'],
    ['8th house','8ஆம் வீடு','Sudden changes, hidden matters, inheritance, research and longevity.','திடீர் மாற்றம், மறைவானவை, வாரிசு சொத்து, ஆராய்ச்சி, நீண்ட ஆயுள்.'],
    ['9th house','9ஆம் வீடு','Luck, father, teachers, higher learning, long journeys and dharma.','அதிர்ஷ்டம், தந்தை, ஆசிரியர், உயர்கல்வி, நீண்ட பயணம், தர்மம்.'],
    ['10th house','10ஆம் வீடு','Career, status, profession and public reputation.','தொழில், அந்தஸ்து, பொது புகழ்.'],
    ['11th house','11ஆம் வீடு','Gains, income growth, friends, networks and wishes fulfilled.','லாபம், வருமான வளர்ச்சி, நண்பர்கள், ஆசை நிறைவேறுதல்.'],
    ['12th house','12ஆம் வீடு','Expenses, sleep, foreign lands, isolation and spiritual letting go.','செலவு, தூக்கம், வெளிநாடு, தனிமை, ஆன்மீக விட்டுவிடுதல்.']
  ];

  const PX = [
    { n:['The Sun stands for soul, confidence, vitality, father and authority.','சூரியன் ஆன்மா, தன்னம்பிக்கை, உயிர்ச்சக்தி, தந்தை, அதிகாரத்தை குறிக்கிறார்.'], mt:'Om Suryaya Namah · ஓம் சூர்யாய நம:', dy:['Sunday, Surya Narayana or Shiva','ஞாயிறு, சூர்ய நாராயணர் அல்லது சிவன்'], dn:['Wheat, jaggery or red cloth','கோதுமை, வெல்லம் அல்லது சிவப்பு துணி'], pr:['Wake early, offer water to rising Sun, respect father and elders','காலையில் எழுந்து சூரிய நமஸ்காரம், தந்தை மற்றும் பெரியோருக்கு மரியாதை'], pre:['Avoid ego clashes with seniors; care for eyes, heart and blood pressure.','மேலதிகாரியுடன் ஆணவ மோதல் வேண்டாம்; கண், இதயம், ரத்த அழுத்தம் கவனம்.'], tS:[['Suryanar Koil, Kumbakonam (TN)','சூரியனார் கோயில், கும்பகோணம்'],['Arasavalli Suryanarayana (AP)','அரசவல்லி சூர்யநாராயண கோயில்']], tN:[['Deo Sun Temple (Bihar)','தேவ் சூரியன் கோயில்'],['Konark Sun Temple (Odisha)','கொனார்க் சூரியன் கோயில்']] },
    { n:['The Moon rules mind, emotions, mother, sleep and public support.','சந்திரன் மனம், உணர்வு, தாய், தூக்கம், மக்கள் ஆதரவை குறிக்கிறார்.'], mt:'Om Chandraya Namah · ஓம் சந்திராய நம:', dy:['Monday, Shiva, Parvati or Amman','திங்கள், சிவன், பார்வதி அல்லது அம்மன்'], dn:['Rice, milk or white cloth','அரிசி, பால் அல்லது வெள்ளை துணி'], pr:['Protect sleep, hydrate well, care for mother and quiet reflection','நேரத்துக்கு தூக்கம், தண்ணீர், தாயை கவனித்தல், அமைதி நேரம்'], pre:['Avoid emotional decisions late at night; maintain steady sleep.','இரவில் உணர்ச்சி முடிவுகள் வேண்டாம்; தூக்கத்தை காப்பாற்றுங்கள்.'], tS:[['Thingalur Kailasanathar, Thanjavur (TN)','திங்களூர் கைலாசநாதர் கோயில்'],['Madurai Meenakshi Amman','மதுரை மீனாட்சி அம்மன்']], tN:[['Somnath Jyotirlinga (Gujarat)','சோமநாதர் ஜோதிர்லிங்கம்'],['Kashi Vishwanath (Varanasi)','காசி விஸ்வநாதர், வாரணாசி']] },
    { n:['Mars gives energy, courage, land, siblings and decisive action.','செவ்வாய் சக்தி, தைரியம், செயல், நிலம், சகோதரரை குறிக்கிறார்.'], mt:'Om Mangalaya Namah / Om Saravana Bhava · ஓம் மங்களாய நம:', dy:['Tuesday, Murugan or Hanuman','செவ்வாய், முருகன் அல்லது அனுமன்'], dn:['Red lentils (toor dal) or jaggery','துவரம் பருப்பு அல்லது வெல்லம்'], pr:['Regular exercise, healthy sports, patience before reacting','உடற்பயிற்சி, விளையாட்டு, கோபப்படும் முன் நிதானம்'], pre:['Control temper, drive safely, avoid rash arguments or hasty risks.','கோபத்தை கட்டுப்படுத்துங்கள்; கவனமாக ஓட்டுங்கள்; அவசர ஆபத்து வேண்டாம்.'], tS:[['Vaitheeswaran Koil, Mayiladuthurai (TN)','வைத்தீஸ்வரன் கோயில்'],['Palani / Thiruchendur Murugan','பழனி / திருச்செந்தூர் முருகன்']], tN:[['Mangalnath Temple, Ujjain (MP)','மங்கள்நாத் கோயில், உஜ்ஜைன்'],['Sankat Mochan Hanuman, Varanasi','சங்கட மோசன் அனுமன்']] },
    { n:['Mercury rules intellect, speech, learning, trade and communication.','புதன் அறிவு, பேச்சு, கல்வி, வணிகம், தொடர்பு திறனை குறிக்கிறார்.'], mt:'Om Budhaya Namah / Om Namo Narayanaya · ஓம் புதாய நம:', dy:['Wednesday, Vishnu (Perumal)','புதன், விஷ்ணு (பெருமாள்)'], dn:['Green gram (moong), books for students','பாசிப்பயறு, மாணவர்களுக்கு புத்தகம்'], pr:['Read, keep clean accounts, speak gently and truthfully','படியுங்கள், கணக்கை சீராக வையுங்கள், உண்மையை மென்மையாக பேசுங்கள்'], pre:['Read contracts carefully before signing; double-check numbers.','கையொப்பமிடும் முன் படியுங்கள்; எண்களை இருமுறை சரிபாருங்கள்.'], tS:[['Thiruvenkadu Swetharanyeswarar (TN)','திருவெண்காடு சுவேதாரண்யேஸ்வரர்'],['Srirangam Ranganathaswamy','ஸ்ரீரங்கம் ரங்கநாதர்']], tN:[['Vithoba Temple, Pandharpur','விட்டல் கோயில், பண்டரிபுரம்'],['Mathura / Vrindavan Krishna','மதுரா, பிருந்தாவன் கிருஷ்ணர்']] },
    { n:['Jupiter brings wisdom, growth, teachers, children, fortune and protection.','குரு ஞானம், வளர்ச்சி, ஆசிரியர், குழந்தைகள், அதிர்ஷ்டம், பாதுகாப்பை தருகிறார்.'], mt:'Om Gurave Namah · ஓம் குருவே நம:', dy:['Thursday, Dakshinamurthy or Guru','வியாழன், தட்சிணாமூர்த்தி அல்லது குரு'], dn:['Chana dal, bananas, yellow cloth, helping a student','கடலைப்பருப்பு, வாழைப்பழம், மஞ்சள் துணி, மாணவருக்கு கல்வி உதவி'], pr:['Respect teachers, keep learning, share knowledge generously','ஆசிரியர்களை மதியுங்கள், தொடர்ந்து கற்றுக்கொள்ளுங்கள், அறிவை பகிருங்கள்'], pre:['Avoid over-confidence, over-promising, or carelessness in finances.','அதிக நம்பிக்கை, அதிக வாக்குறுதி, நிதியில் அலட்சியம் வேண்டாம்.'], tS:[['Alangudi Apatsahayeswarar, Kumbakonam (TN)','ஆலங்குடி ஆபத்சகாயேஸ்வரர் கோயில்'],['Thiruchendur / Mantralayam','திருச்செந்தூர் / மந்த்ராலயம்']], tN:[['Shirdi Sai Baba (Maharashtra)','ஷீர்டி சாய்பாபா'],['Haridwar & Rishikesh (UK)','ஹரித்வார், ரிஷிகேஷ்']] },
    { n:['Venus governs love, marriage, comfort, finance, beauty and art.','சுக்கிரன் அன்பு, திருமணம், பணம், வசதி, அழகு, கலையை குறிக்கிறார்.'], mt:'Om Shukraya Namah · ஓம் சுக்ராய நம:', dy:['Friday, Mahalakshmi or Amman','வெள்ளி, மகாலட்சுமி அல்லது அம்மன்'], dn:['Rice, sugar, white flowers or clothes','அரிசி, சர்க்கரை, வெள்ளை பூ, துணி'], pr:['Keep home clean and harmonious, respect women, keep promises','வீட்டை சுத்தமாக வையுங்கள், பெண்களை மதியுங்கள், வாக்கை காப்பாற்றுங்கள்'], pre:['Avoid luxury debt, overspending, and relationship dishonesty.','ஆடம்பர கடன், அதிக செலவு, உறவில் நேர்மையின்மை வேண்டாம்.'], tS:[['Kanjanur Agneeswarar, Kumbakonam (TN)','கஞ்சனூர் அக்னீஸ்வரர் கோயில்'],['Ashtalakshmi Temple, Chennai','அஷ்டலட்சுமி கோயில், சென்னை']], tN:[['Mahalakshmi Temple, Kolhapur','மகாலட்சுமி கோயில், கோலாப்பூர்'],['Vaishno Devi (J&K)','வைஷ்ணோ தேவி']] },
    { n:['Saturn rules discipline, karma, patience, duty and long-term rewards.','சனி ஒழுக்கம், கர்மா, பொறுமை, கடமை, நிலையான உழைப்பை குறிக்கிறார்.'], mt:'Om Sham Shanaishcharaya Namah · ஓம் சனைச்சராய நம:', dy:['Saturday, Hanuman, Ayyappan or Shiva','சனி, அனுமன், ஐயப்பன் அல்லது சிவன்'], dn:['Sesame oil, black sesame, blankets or footwear to workers','நல்லெண்ணெய், எள், போர்வை, உழைப்பாளிகளுக்கு உதவி'], pr:['Be punctual, finish pending duties, serve elders and workers kindly','நேரம் தவறாமை, நிலுவை வேலை முடித்தல், பெரியோர் மற்றும் பணியாளர்களுக்கு சேவை'], pre:['Avoid shortcuts, cheating or rash exits; care for knees, bones and routine.','குறுக்கு வழி வேண்டாம்; எலும்பு, முழங்கால், அன்றாட ஒழுக்கம் கவனம்.'], tS:[['Thirunallar Dharbaranyeswarar, Karaikal','திருநள்ளாறு தர்பாரண்யேஸ்வரர் கோயில்'],['Sabarimala / Hanuman temples','சபரிமலை / அனுமன் கோயில்கள்']], tN:[['Shani Shingnapur (Maharashtra)','சனி சிங்கணாபூர்'],['Shani Dham, Delhi','சனி தாம், டெல்லி']] },
    { n:['Rahu represents ambition, foreign links, technology, cravings and sudden twists.','ராகு ஆசை, லட்சியம், வெளிநாடு, தொழில்நுட்பம், திடீர் மாற்றத்தை குறிக்கிறார்.'], mt:'Om Rahave Namah / Durga Mantra · ஓம் ராகவே நம:', dy:['Saturday evening or Tuesday Rahu Kalam, Durga','சனி மாலை அல்லது செவ்வாய் ராகு காலம், துர்க்கை'], dn:['Black gram (urad) or blankets to the needy','உளுந்து அல்லது போர்வை தேவைப்படுபவருக்கு'], pr:['Verify facts before trusting, cut addictions, keep sleep steady','நம்பும் முன் உண்மையை சரிபாருங்கள், அடிமைப் பழக்கம் குறையுங்கள், தூக்கம் சீராக்குங்கள்'], pre:['Avoid get-rich-quick schemes, gambling, and unverified online offers.','எளிதில் பணக்காரர் திட்டம், சூதாட்டம், சரிபார்க்காத ஆன்லைன் வாய்ப்பு வேண்டாம்.'], tS:[['Thirunageswaram Naganathaswamy, Kumbakonam (TN)','திருநாகேஸ்வரம் நாகநாதசுவாமி கோயில்'],['Srikalahasti Temple (AP)','ஸ்ரீகாளஹஸ்தி கோயில்']], tN:[['Mahakaleshwar / Kaal Bhairav, Ujjain','மகாகாலேஸ்வரர், காலபைரவர், உஜ்ஜைன்'],['Vaishno Devi / Durga temples','துர்க்கை கோயில்கள்']] },
    { n:['Ketu governs detachment, research, intuition, spirituality and letting go.','கேது பற்றின்மை, ஆராய்ச்சி, உள்ளுணர்வு, ஆன்மீகம், விட்டுவிடுதலை குறிக்கிறார்.'], mt:'Om Ketave Namah / Om Gam Ganapataye Namah · ஓம் கேதவே நம:', dy:['Tuesday or Thursday, Ganesha','செவ்வாய் அல்லது வியாழன், விநாயகர்'], dn:['Blanket, sesame, feeding street dogs','போர்வை, எள், தெருநாய்களுக்கு உணவு'], pr:['Quiet meditation, decluttering, balancing solitude with family','அமைதி தியானம், தேவையற்றதை அகற்றுதல், குடும்ப நேரம் சமநிலை'], pre:['Do not cut off relationships in impulse; watch minor infections and injuries.','அவசரமாக உறவுகளை துண்டிக்க வேண்டாம்; சிறு காயம், தொற்று கவனம்.'], tS:[['Keezhaperumpallam Naganathaswamy, Poompuhar (TN)','கீழப்பெரும்பள்ளம் நாகநாதசுவாமி கோயில்'],['Pillaiyarpatti / Kanipakam Vinayaka','பிள்ளையார்பட்டி / காணிப்பாக்கம் விநாயகர்']], tN:[['Siddhivinayak, Mumbai','சித்திவிநாயகர், மும்பை'],['Dagdusheth Ganapati, Pune','தகடுஷேத் கணபதி, புனே']] }
  ];

  const DISC = [
    'Traditional remedies are optional cultural practices, not guarantees, and never replace medical, legal or financial advice. Avoid paying large sums out of fear.',
    'பாரம்பரிய பரிகாரங்கள் விருப்பமானவை; உறுதி அல்ல; மருத்துவ, சட்ட, நிதி ஆலோசனைக்கு மாற்று அல்ல. பயத்தால் பெரிய தொகை செலவழிக்க வேண்டாம்.'
  ];

  const MT = ['Career','Money','Love','Family','Mind','Spirit'];
  const MTT = ['தொழில்','பணம்','காதல்','குடும்பம்','மனம்','ஆன்மீகம்'];
  const KEY = [[10,6],[2,11],[7,5],[4,2],[1,4],[9,12]];
  const AIC = ['💼','💰','❤️','🏡','🧠','🕉️'];

  const TARAE = ['Janma','Sampat','Vipat','Kshema','Pratyari','Sadhana','Naidhana','Mitra','Parama Mitra'];
  const TARAT = ['ஜன்மம்','சம்பத்து','விபத்து','க்ஷேமம்','பிரத்யரி','சாதனை','நைதனம்','மித்ரம்','பரம மித்ரம்'];
  const TARAM = [
    ['Birth star day: neutral, take care on big starts','ஜன்ம நட்சத்திரம்: நடுநிலை, பெரிய தொடக்கத்தில் கவனம்'],
    ['Wealth: favourable for money and gains','செல்வம்: பணம், லாபத்துக்கு நல்லது'],
    ['Danger: avoid new launches and risks','ஆபத்து: புதிய தொடக்கம், ஆபத்து வேண்டாம்'],
    ['Wellbeing: good for health and peace','நலம்: ஆரோக்கியம், அமைதிக்கு நல்லது'],
    ['Obstacle: delays possible, stay patient','தடை: தாமதம் சாத்தியம், பொறுமை'],
    ['Achievement: great for effort and success','சாதனை: முயற்சி, வெற்றிக்கு நல்லது'],
    ['Trouble: avoid risky moves and arguments','சிரமம்: ஆபத்தான வேலை, வாதம் வேண்டாம்'],
    ['Friend: good for teamwork and meetings','நட்பு: ஒத்துழைப்புக்கு நல்லது'],
    ['Best friend: highly supportive day','பரம நட்பு: மிகச் சிறந்த நாள்']
  ];
  const RK = [8,2,7,5,6,4,3], YG = [5,4,3,2,1,7,6], GK = [7,6,5,4,3,2,1], HO = [0,5,3,1,6,4,2], HST = [0,3,6,2,5,1,4], GOODH = [4,5,3,1];
  const HGO = {
    4:['learning, advice, finance and auspicious starts','கல்வி, ஆலோசனை, பணம், சுப தொடக்கம்'],
    5:['relationships, shopping, art and celebrations','உறவு, வாங்குதல், கலை, கொண்டாட்டம்'],
    3:['study, writing, business deals and talks','படிப்பு, எழுத்து, ஒப்பந்தம், பேச்சு'],
    1:['family, travel and caring tasks','குடும்பம், பயணம், குடும்ப பணி'],
    0:['leadership and meeting seniors','தலைமை, மூத்தவரை சந்தித்தல்'],
    2:['physical effort; avoid fights','உடல் உழைப்பு; சண்டை வேண்டாம்'],
    6:['routine duties; avoid new starts','வழக்கமான பணி; புதிய தொடக்கம் வேண்டாம்']
  };

  /* ---------- Gazetteer (Tamil Nadu, India & Global) ---------- */
  const GZ = {
    'Tamil Nadu': 'Chennai 13.08 80.27,Coimbatore 11 76.96,Madurai 9.92 78.12,Tiruppur 11.11 77.34,Salem 11.66 78.15,Tiruchirappalli 10.79 78.69,Erode 11.34 77.72,Sathyamangalam 11.5 77.24,Gobichettipalayam 11.45 77.44,Bhavani 11.45 77.68,Avinashi 11.19 77.27,Palladam 10.99 77.29,Dharapuram 10.74 77.53,Kangeyam 11.01 77.56,Udumalpet 10.59 77.25,Pollachi 10.66 77,Mettupalayam 11.3 76.94,Perundurai 11.28 77.58,Anthiyur 11.58 77.59,Tirunelveli 8.73 77.7,Vellore 12.92 79.13,Thanjavur 10.79 79.14,Kanyakumari 8.08 77.54,Nagercoil 8.18 77.43,Thoothukudi 8.76 78.13,Dindigul 10.36 77.98,Karur 10.96 78.08,Namakkal 11.22 78.17,Kumbakonam 10.96 79.38,Cuddalore 11.75 79.77,Kanchipuram 12.83 79.7,Hosur 12.74 77.83,Ooty 11.41 76.7,Tiruvannamalai 12.23 79.07,Sivakasi 9.45 77.8,Rajapalayam 9.45 77.55,Pudukkottai 10.38 78.82,Rameswaram 9.29 79.31,Virudhunagar 9.59 77.96,Theni 10.01 77.48,Krishnagiri 12.52 78.21,Dharmapuri 12.13 78.16,Villupuram 11.94 79.49,Chidambaram 11.4 79.69,Palani 10.45 77.52,Nagapattinam 10.77 79.84,Tiruvarur 10.77 79.64,Mayiladuthurai 11.1 79.65,Karaikudi 10.07 78.78,Tenkasi 8.96 77.31,Thiruchendur 8.5 78.12,Tiruchengode 11.38 77.9,Mettur 11.79 77.8,Kodaikanal 10.24 77.49,Coonoor 11.35 76.8,Srirangam 10.86 78.69,Ambur 12.79 78.72,Arakkonam 13.08 79.67,Arani 12.67 79.28,Attur 11.6 78.6,Chengalpattu 12.69 79.98,Gudiyatham 12.95 78.87,Kallakurichi 11.74 78.96,Kovilpatti 9.17 77.87,Mannargudi 10.67 79.45,Neyveli 11.54 79.48,Paramakudi 9.54 78.59,Pattukkottai 10.43 79.32,Perambalur 11.23 78.88,Ramanathapuram 9.37 78.83,Ranipet 12.93 79.33,Rasipuram 11.46 78.18,Sankarankovil 9.17 77.55,Sivaganga 9.85 78.48,Srivilliputhur 9.51 77.63,Tambaram 12.92 80.13,Tindivanam 12.23 79.65,Tirupattur 12.5 78.57,Tiruttani 13.18 79.61,Tiruvallur 13.14 79.91,Vaniyambadi 12.68 78.62,Vedaranyam 10.37 79.85,Virudhachalam 11.52 79.33',
    'Puducherry': 'Puducherry 11.93 79.83,Karaikal 10.92 79.84',
    'Karnataka': 'Bengaluru 12.97 77.59,Mysuru 12.3 76.64,Mangaluru 12.91 74.86,Hubballi 15.36 75.12,Belagavi 15.85 74.5,Kalaburagi 17.33 76.83,Ballari 15.14 76.92,Shivamogga 13.93 75.57,Davanagere 14.47 75.92,Tumakuru 13.34 77.1,Udupi 13.34 74.74,Hassan 13 76.1,Chamarajanagar 11.93 76.94,Kollegal 12.15 77.11,Madikeri 12.42 75.74',
    'Kerala': 'Kochi 9.93 76.27,Thiruvananthapuram 8.52 76.94,Kozhikode 11.26 75.78,Thrissur 10.53 76.21,Kollam 8.89 76.61,Kannur 11.87 75.37,Palakkad 10.78 76.65,Alappuzha 9.49 76.34,Kottayam 9.59 76.52,Guruvayur 10.6 76.04,Munnar 10.09 77.06',
    'Andhra & Telangana': 'Hyderabad 17.39 78.49,Visakhapatnam 17.69 83.22,Vijayawada 16.51 80.65,Guntur 16.31 80.44,Tirupati 13.63 79.42,Nellore 14.44 79.99,Kurnool 15.83 78.04,Warangal 17.97 79.6,Chittoor 13.22 79.1',
    'West & North India': 'Mumbai 19.08 72.88,Pune 18.52 73.86,Nagpur 21.15 79.09,Ahmedabad 23.02 72.57,Surat 21.17 72.83,Vadodara 22.31 73.18,Delhi 28.61 77.21,Noida 28.54 77.39,Gurugram 28.46 77.03,Jaipur 26.91 75.79,Lucknow 26.85 80.95,Varanasi 25.32 83,Prayagraj 25.44 81.85,Patna 25.59 85.14,Chandigarh 30.73 76.78,Amritsar 31.63 74.87,Ujjain 23.18 75.78,Indore 22.72 75.86,Bhopal 23.26 77.41,Kolkata 22.57 88.36,Bhubaneswar 20.3 85.82,Guwahati 26.14 91.74,Panaji 15.5 73.83',
    'Abroad': 'Colombo 6.93 79.85 5.5,Jaffna 9.67 80.01 5.5,Singapore 1.35 103.82 8,Kuala Lumpur 3.14 101.69 8,Penang 5.41 100.34 8,Dubai 25.2 55.27 4,Abu Dhabi 24.45 54.38 4,Doha 25.29 51.53 3,Muscat 23.59 58.41 4,Riyadh 24.71 46.68 3,London 51.51 -0.13 0,Paris 48.86 2.35 1,Berlin 52.52 13.4 1,New York 40.71 -74.01 -5,Clemson 34.68 -82.84 -5,Atlanta 33.75 -84.39 -5,Chicago 41.88 -87.63 -6,Dallas 32.78 -96.8 -6,San Francisco 37.77 -122.42 -8,Los Angeles 34.05 -118.24 -8,Seattle 47.61 -122.33 -8,Toronto 43.65 -79.38 -5,Sydney -33.87 151.21 10,Melbourne -37.81 144.96 10,Auckland -36.85 174.76 12,Tokyo 35.68 139.69 9'
  };
  const PL = [];
  for (const g in GZ) {
    GZ[g].split(',').forEach((x) => {
      const t = x.trim().split(' ');
      const ab = g === 'Abroad';
      const tz = ab ? +t.pop() : 5.5;
      const lo = +t.pop(), la = +t.pop();
      PL.push({ n: t.join(' '), g: ab ? '' : g, la, lo, tz, ab });
    });
  }
  const lab = (p) => p.n + (p.g ? ', ' + p.g : '');
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9, ]/g, ' ').replace(/\s+/g, ' ').trim();
  const AL = {
    tirupur:'tiruppur',thirupur:'tiruppur',bangalore:'bengaluru',bombay:'mumbai',madras:'chennai',
    calcutta:'kolkata',trichy:'tiruchirappalli',tiruchi:'tiruchirappalli',trivandrum:'thiruvananthapuram',
    cochin:'kochi',mysore:'mysuru',pondicherry:'puducherry',pondy:'puducherry',kovai:'coimbatore',
    vizag:'visakhapatnam',tuticorin:'thoothukudi',tanjore:'thanjavur',sathy:'sathyamangalam',
    gobi:'gobichettipalayam',benares:'varanasi',allahabad:'prayagraj',nyc:'new york',sf:'san francisco',kl:'kuala lumpur'
  };
  const keyOf = (q) => { const b = norm(q).split(',')[0].trim(); return AL[b] || b; };

  function parseCoord(q) {
    let m = q.match(/@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/) || q.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || q.match(/[?&](?:q|ll|query)=(-?\d{1,2}\.\d+)(?:,|%2C)\s*(-?\d{1,3}\.\d+)/i);
    if (m) return [+m[1], +m[2]];
    m = q.match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*°?\s*([NSns])?\s*[,;\s]\s*(-?\d{1,3}(?:\.\d+)?)\s*°?\s*([EWew])?\s*$/);
    if (m) {
      let a = +m[1], b = +m[3];
      if (/s/i.test(m[2] || '')) a = -Math.abs(a);
      if (/w/i.test(m[4] || '')) b = -Math.abs(b);
      return Math.abs(a) <= 90 && Math.abs(b) <= 180 ? [a, b] : null;
    }
    return null;
  }

  // Fixed timezone estimator for arbitrary pasted coordinates
  function estimateTzFromCoords(lat, lon) {
    if (lat > 6 && lat < 37 && lon > 68 && lon < 98) return 5.5; // IST
    return Math.round((lon / 15) * 2) / 2;
  }

  function findPlace(q) {
    const k = keyOf(q);
    if (!k) return null;
    let c = PL.filter((p) => norm(p.n) === k);
    if (c.length) return c[0];
    c = PL.filter((p) => norm(p.n).startsWith(k));
    if (c.length) return c[0];
    return PL.find((p) => norm(p.n + ' ' + p.g).includes(k)) || null;
  }

  /* ---------- Divisional Charts, Dignity, Houses ---------- */
  function vsig(v, l) {
    if (v === 2) return Math.floor(rv(l) / (30 / 9)) % 12; // Navamsa D9
    if (v === 3) return ((sg(l) % 2 === 0 ? sg(l) : sg(l) + 8) + Math.floor((rv(l) % 30) / 3)) % 12; // Dasamsa D10
    return sg(l); // Rasi D1
  }

  function dignityOf(p, lon) {
    if (p >= 7) return ['Shadow planet', 'நிழல் கிரகம்', 'ne'];
    const s = sg(lon);
    if (EXA[p] === s) return ['Exalted', 'உச்சம்', 'ex'];
    if ((EXA[p] + 6) % 12 === s) return ['Debilitated', 'நீசம்', 'de'];
    const lo = RS[s];
    if (lo === p) return ['Own sign', 'ஆட்சி', 'own'];
    if (FRN[p].includes(lo)) return ['Friend’s sign', 'நட்பு', 'fr'];
    if (ENM[p].includes(lo)) return ['Enemy’s sign', 'பகை', 'en'];
    return ['Neutral sign', 'சமம்', 'ne'];
  }

  /* ---------- Stateless Full Chart Computation ---------- */
  function computeChart(profile) {
    const d = profile.dob.split('-').map(Number);
    const tm = profile.tob.split(':').map(Number);
    const lat = Number(profile.lat), lon = Number(profile.lon), tz = Number(profile.tz);
    const J = jd(d[0], d[1], d[2], tm[0] + tm[1] / 60 - tz);
    const s = sky(J);
    const T = (J - 2451545) / 36525;
    const ep0 = 23.4392911 - 0.0130042 * T - 1.64e-7 * T * T + 5.04e-7 * T * T * T;
    const ep = (ep0 + (s.dEps || 0)) * R;
    const gm = 280.46061837 + 360.98564736629 * (J - 2451545) + 0.000387933 * T * T - (T * T * T) / 38710000;
    const gast = gm + (s.dPsi || 0) * Math.cos(ep);
    const ls = (gast + lon) * R;
    let lag = rv(Math.atan2(Math.cos(ls), -(Math.sin(ls) * Math.cos(ep) + Math.tan(lat * R) * Math.sin(ep))) / R - s.aya);
    const L = s.L.slice();
    const a = sky(J - 0.5).L, b = sky(J + 0.5).L;
    const rt = L.map((_, k) => (k >= 2 && k <= 6 ? ((b[k] - a[k] + 540) % 360 - 180) < 0 : false));

    // Safe manual overrides with explicit flag
    const overrides = [];
    const u = 360 / 27;
    let dashaApprox = false;
    const on = profile.overrideNak !== '' && profile.overrideNak != null ? Number(profile.overrideNak) : -1;
    const orr = profile.overrideRasi !== '' && profile.overrideRasi != null ? Number(profile.overrideRasi) : -1;
    const ol = profile.overrideLagna !== '' && profile.overrideLagna != null ? Number(profile.overrideLagna) : -1;
    if (on >= 0 || orr >= 0) {
      let loA = on >= 0 ? on * u : orr * 30;
      let hiB = on >= 0 ? (on + 1) * u : (orr + 1) * 30;
      if (on >= 0 && orr >= 0) {
        loA = Math.max(on * u, orr * 30);
        hiB = Math.min((on + 1) * u, (orr + 1) * 30);
      }
      L[1] = loA < hiB ? (loA + hiB) / 2 : orr * 30 + 15;
      dashaApprox = true;
      if (on >= 0) overrides.push('Nakshatra');
      if (orr >= 0) overrides.push('Rasi');
    }
    if (ol >= 0) {
      lag = ol * 30 + (sg(lag) === ol ? lag % 30 : 15);
      overrides.push('Lagna');
    }

    const comb = L.map((l, p) => (p >= 2 && p <= 6 ? adiff(l, L[0]) < [0, 0, 17, rt[3] ? 12 : 14, 11, rt[5] ? 8 : 10, 15][p] : false));
    const LS = sg(lag);
    const MS = sg(L[1]);
    const tb = jdToYear(J);
    const nakIdx = Math.floor(L[1] / u);
    const pada = Math.floor((L[1] - nakIdx * u) / (u / 4)) + 1;

    const hl = (signIdx) => (signIdx - LS + 12) % 12 + 1;
    const hm = (signIdx) => (signIdx - MS + 12) % 12 + 1;
    const hs = (p) => hl(sg(L[p]));
    const lordsOf = (p) => {
      const r = [];
      for (let h = 1; h <= 12; h++) if (RS[(LS + h - 1) % 12] === p) r.push(h);
      return r;
    };

    // Real Sunrise-based Birth Vara (FIXED BUG!)
    const birthMin = tm[0] * 60 + tm[1];
    const st = sunTimes(d[0], d[1] - 1, d[2], lat, lon, tz);
    const riseMin = st ? st.rise : 360;
    const wdGreg = new Date(Date.UTC(d[0], d[1] - 1, d[2])).getUTCDay();
    const beforeSunrise = birthMin < riseMin;
    const varaIdx = (beforeSunrise ? wdGreg + 6 : wdGreg) % 7;

    // Panchang
    const el = mod(L[1] - L[0]);
    const ti = Math.floor(el / 12);
    const tithiName = ti % 15 === 14 ? (ti === 14 ? 'Purnima' : 'Amavasya') : TN[ti % 15];
    const tithiTa = ti % 15 === 14 ? (ti === 14 ? 'பௌர்ணமி' : 'அமாவாசை') : TNT[ti % 15];
    const kr = Math.floor(el / 6);
    const karanaName = kr === 0 ? 'Kimstughna' : kr >= 57 ? ['Shakuni', 'Chatushpada', 'Naga'][kr - 57] : KR[(kr - 1) % 7];
    const yogaIdx = Math.floor(mod(L[0] + L[1]) / u);

    const chart = {
      id: profile.id || ('p_' + Date.now()),
      profile,
      system: s.sys,
      ayanamsa: s.aya,
      name: profile.name,
      gender: profile.gender || 'unspecified',
      J, tb, lag, LS, MS, L, rt, comb,
      nakIdx, pada, overrides, dashaApprox,
      hl, hm, hs, lordsOf,
      panchang: {
        varaIdx,
        beforeSunrise,
        sunriseText: st ? fmtTimeMin(st.rise) : '6:00 am',
        ti, pakshaEn: ti < 15 ? 'Shukla' : 'Krishna', pakshaTa: ti < 15 ? 'வளர்பிறை' : 'தேய்பிறை',
        tithiName, tithiTa, el,
        karanaName, yogaName: YN[yogaIdx],
        nakName: NK[nakIdx], nakTa: NKT[nakIdx], nakLord: OR[nakIdx % 9]
      }
    };
    chart.dashas = getAllMahadashas(chart);
    chart.yogas = computeYogas(chart);
    chart.ashtakavarga = computeAshtakavarga(chart);
    chart.essentials = computePersonalEssentials(chart);
    return chart;
  }

  /* ---------- Classical Parashara Ashtakavarga (BAV & SAV = 337 Bindus) ---------- */
  // Contributor order: 0=Sun, 1=Moon, 2=Mars, 3=Mercury, 4=Jupiter, 5=Venus, 6=Saturn, 7=Lagna
  const BAV_RULES = [
    // Sun (48)
    [[1,2,4,7,8,9,10,11],[3,6,10,11],[1,2,4,7,8,9,10,11],[3,5,6,9,10,11,12],[5,6,9,11],[6,7,12],[1,2,4,7,8,9,10,11],[3,4,6,10,11,12]],
    // Moon (49)
    [[3,6,7,8,10,11],[1,3,6,7,10,11],[2,3,5,6,9,10,11],[1,3,4,5,7,8,10,11],[1,4,7,8,10,11,12],[3,4,5,7,9,10,11],[3,5,6,11],[3,6,10,11]],
    // Mars (39)
    [[3,5,6,10,11],[3,6,11],[1,2,4,7,8,10,11],[3,5,6,11],[6,10,11,12],[6,8,11,12],[1,4,7,8,9,10,11],[1,3,6,10,11]],
    // Mercury (54)
    [[5,6,9,11,12],[2,4,6,8,10,11],[1,2,4,7,8,9,10,11],[1,3,5,6,9,10,11,12],[6,8,11,12],[1,2,3,4,5,8,9,11],[1,2,4,7,8,9,10,11],[1,2,4,6,8,10,11]],
    // Jupiter (56)
    [[1,2,3,4,7,8,9,10,11],[2,5,7,9,11],[1,2,4,7,8,10,11],[1,2,4,5,6,9,10,11],[1,2,3,4,7,8,10,11],[2,5,6,9,10,11],[3,5,6,12],[1,2,4,5,6,7,9,10,11]],
    // Venus (52)
    [[8,11,12],[1,2,3,4,5,8,9,11,12],[3,5,6,9,11,12],[3,5,6,9,11],[5,8,9,10,11],[1,2,3,4,5,8,9,10,11],[3,4,5,8,9,10,11],[1,2,3,4,5,8,9,11]],
    // Saturn (39)
    [[1,2,4,7,8,10,11],[3,6,11],[3,5,6,10,11,12],[6,8,9,10,11,12],[5,6,11,12],[6,11,12],[3,5,6,11],[1,3,4,6,10,11]]
  ];

  function computeAshtakavarga(chart) {
    const pos = [0,1,2,3,4,5,6].map((p) => sg(chart.L[p])).concat(chart.LS);
    const bav = BAV_RULES.map((planetRules) => {
      const counts = Array(12).fill(0);
      planetRules.forEach((houses, contribIdx) => {
        const base = pos[contribIdx];
        houses.forEach((h) => { counts[(base + h - 1) % 12]++; });
      });
      return counts;
    });
    const sav = Array(12).fill(0);
    for (let s = 0; s < 12; s++) {
      let sum = 0;
      for (let p = 0; p < 7; p++) sum += bav[p][s];
      sav[s] = sum;
    }
    const total = sav.reduce((a, b) => a + b, 0);
    return { bav, sav, total };
  }

  /* ---------- Lagna Functional Role, Jaimini Karakas & Personal Essentials ---------- */
  const PLANET_META = [
    { day: 'Sunday', dayTa: 'ஞாயிறு', col: 'Ruby Red / Copper Gold', colTa: 'சிவப்பு / தங்கம்', gem: 'Ruby (Manikkam)', gemTa: 'மாணிக்கம்', deity: 'Surya / Lord Shiva', deityTa: 'சூரியன் / சிவன்', num: '1' },
    { day: 'Monday', dayTa: 'திங்கள்', col: 'Pearl White / Cream', colTa: 'வெள்ளை / முத்து', gem: 'Natural Pearl (Muthu)', gemTa: 'முத்து', deity: 'Parvati / Amman', deityTa: 'பார்வதி / அம்மன்', num: '2' },
    { day: 'Tuesday', dayTa: 'செவ்வாய்', col: 'Coral Red / Terracotta', colTa: 'பவள சிவப்பு', gem: 'Red Coral (Pavazham)', gemTa: 'பவளம்', deity: 'Lord Murugan / Subramanya', deityTa: 'முருகப்பெருமான்', num: '9' },
    { day: 'Wednesday', dayTa: 'புதன்', col: 'Emerald Green', colTa: 'பச்சை', gem: 'Emerald (Maragatham)', gemTa: 'மரகதம்', deity: 'Lord Vishnu / Narayana', deityTa: 'மகாவிஷ்ணு', num: '5' },
    { day: 'Thursday', dayTa: 'வியாழன்', col: 'Saffron Yellow / Gold', colTa: 'மஞ்சள் / பொன்னிறம்', gem: 'Yellow Sapphire (Pushparagam)', gemTa: 'புஷ்பராகம்', deity: 'Dakshinamurthy / Brihaspati', deityTa: 'தட்சிணாமூர்த்தி', num: '3' },
    { day: 'Friday', dayTa: 'வெள்ளி', col: 'Diamond White / Pastel Pink', colTa: 'வெள்ளை / இளஞ்சிவப்பு', gem: 'Diamond / White Sapphire', gemTa: 'வைரம் / வெள்ளை கல்', deity: 'Goddess Mahalakshmi', deityTa: 'மகாலட்சுமி', num: '6' },
    { day: 'Saturday', dayTa: 'சனி', col: 'Royal Blue / Indigo', colTa: 'நீலம்', gem: 'Blue Sapphire (Neelam — test first)', gemTa: 'நீலக்கல் (சோதனைக்குப் பின்)', deity: 'Ayyappan / Hanuman / Shiva', deityTa: 'ஐயப்பன் / ஆஞ்சநேயர்', num: '8' }
  ];

  function lagnaRole(chart, planetIdx) {
    if (planetIdx >= 7) {
      return { code: 'node', en: 'Karmic Node (Amplifies house lord)', ta: 'கர்ம நிழல் கிரகம்', houses: [] };
    }
    const hs = chart.lordsOf(planetIdx);
    const hasKendra = hs.some((h) => [1, 4, 7, 10].includes(h));
    const hasTrikona = hs.some((h) => [1, 5, 9].includes(h));
    const hasDusthana = hs.some((h) => [6, 8, 12].includes(h));
    const hasMaraka = hs.some((h) => [2, 7].includes(h));
    if (hs.length >= 2 && hasKendra && hasTrikona && !hs.includes(1)) {
      return { code: 'yk', en: `Yogakaraka (Prime Fortune Lord — rules ${hs.map(ord).join(' & ')})`, ta: `யோககாரகர் (${hs.map(ordT).join(', ')} அதிபதி)`, houses: hs };
    }
    if (hasTrikona) {
      return { code: 'ben', en: `Functional Benefic (rules ${hs.map(ord).join(' & ')})`, ta: `சுப அதிபதி (${hs.map(ordT).join(', ')} வீடு)`, houses: hs };
    }
    if (hasDusthana) {
      return { code: 'dust', en: `Testing / Transformation Lord (rules ${hs.map(ord).join(' & ')})`, ta: `சவால்/மாற்ற அதிபதி (${hs.map(ordT).join(', ')} வீடு)`, houses: hs };
    }
    if (hasMaraka) {
      return { code: 'mar', en: `Wealth & Partnership Lord (rules ${hs.map(ord).join(' & ')})`, ta: `தன/உறவு அதிபதி (${hs.map(ordT).join(', ')} வீடு)`, houses: hs };
    }
    return { code: 'neu', en: `Effort & Gains Lord (rules ${hs.map(ord).join(' & ')})`, ta: `முயற்சி/லாப அதிபதி (${hs.map(ordT).join(', ')} வீடு)`, houses: hs };
  }

  function computePersonalEssentials(chart) {
    // 7-planet Jaimini Chara Karakas (sorted by degree within sign descending)
    const degs = [0,1,2,3,4,5,6].map((p) => ({ p, deg: rv(chart.L[p]) % 30 })).sort((a, b) => b.deg - a.deg);
    const ak = degs[0].p;   // Atmakaraka (Soul)
    const amk = degs[1].p;  // Amatyakaraka (Career)
    const dk = degs[6].p;   // Darakaraka (Spouse)

    const lagLord = RS[chart.LS];
    const fifthLord = RS[(chart.LS + 4) % 12];
    const ninthLord = RS[(chart.LS + 8) % 12];
    const yk = [0,1,2,3,4,5,6].find((p) => lagnaRole(chart, p).code === 'yk');
    const benefics = [...new Set([lagLord, fifthLord, ninthLord, ...(yk !== undefined ? [yk] : [])])];

    const strongSigns = chart.ashtakavarga.sav
      .map((pts, s) => ({ s, pts, h: chart.hl(s) }))
      .sort((a, b) => b.pts - a.pts);

    return {
      ak, amk, dk,
      lagLord, fifthLord, ninthLord, yk: yk !== undefined ? yk : -1,
      benefics,
      daysEn: benefics.map((p) => PLANET_META[p].day),
      daysTa: benefics.map((p) => PLANET_META[p].dayTa),
      coloursEn: [...new Set(benefics.slice(0, 2).map((p) => PLANET_META[p].col))],
      coloursTa: [...new Set(benefics.slice(0, 2).map((p) => PLANET_META[p].colTa))],
      gemEn: `${PLANET_META[lagLord].gem} (Lagna Lord)${ninthLord !== lagLord ? ' · ' + PLANET_META[ninthLord].gem + ' (9th Lord)' : ''}`,
      gemTa: `${PLANET_META[lagLord].gemTa} (லக்னாதிபதி)${ninthLord !== lagLord ? ' · ' + PLANET_META[ninthLord].gemTa + ' (பாக்கியாதிபதி)' : ''}`,
      deityEn: `${PLANET_META[ninthLord].deity} (9th Lord) · ${PLANET_META[ak].deity} (Atmakaraka)`,
      deityTa: `${PLANET_META[ninthLord].deityTa} · ${PLANET_META[ak].deityTa}`,
      luckyNums: [...new Set(benefics.map((p) => PLANET_META[p].num))],
      topSign: strongSigns[0],
      weakSign: strongSigns[strongSigns.length - 1]
    };
  }

  /* ---------- Vimshottari Dasha ---------- */
  const pi = (n) => NM.indexOf(OR[n]);

  function getDashaAt(chart, t) {
    const u = 360 / 27;
    const i = Math.floor(chart.L[1] / u);
    const fr = (chart.L[1] - i * u) / u;
    const l0 = i % 9;
    let c = chart.tb - YS[l0] * fr;
    for (let k = 0; k < 30; k++) {
      const m = (l0 + k) % 9, len = YS[m];
      if (t < c + len || k === 29) {
        let a = c;
        for (let j = 0; j < 9; j++) {
          const A = (m + j) % 9, w = len * YS[A] / 120;
          if (t < a + w || j === 8) {
            let p = a;
            for (let q = 0; q < 9; q++) {
              const P = (A + q) % 9, x = w * YS[P] / 120;
              if (t < p + x || q === 8) return [m, A, P, a, a + w, c, c + len];
              p += x;
            }
          }
          a += w;
        }
      }
      c += len;
    }
    return [0, 0, 0, t, t + 1, t, t + 7];
  }

  function getAllMahadashas(chart) {
    const u = 360 / 27;
    const i = Math.floor(chart.L[1] / u);
    const fr = (chart.L[1] - i * u) / u;
    const l0 = i % 9;
    const list = [];
    let c = chart.tb;
    for (let k = 0; k < 9; k++) {
      const m = (l0 + k) % 9;
      const full = YS[m];
      const len = k === 0 ? full * (1 - fr) : full;
      const start = c, end = c + len;
      const rawStart = k === 0 ? c - full * fr : c;
      const ads = [];
      let ac = rawStart;
      for (let j = 0; j < 9; j++) {
        const A = (m + j) % 9;
        const w = full * YS[A] / 120;
        if (ac + w > start) {
          ads.push({ a: A, s: Math.max(ac, start), e: ac + w });
        }
        ac += w;
      }
      list.push({ m, s: start, e: end, f: k === 0 ? full * fr : 0, ads });
      c += len;
    }
    return list;
  }

  /* ---------- Enhanced Yogas & Sevvaai/Mangal Dosham ---------- */
  const YT = {
    gaja: ['Gajakesari Yoga','கஜகேசரி யோகம்','Jupiter in a kendra (1,4,7,10) from Moon: wise judgment, respect and support.','குரு சந்திரனிலிருந்து கேந்திரத்தில்: நல்ல தீர்மானம், புகழ், ஆதரவு.'],
    bud: ['Budha-Aditya Yoga','புதாதித்ய யோகம்','Sun and Mercury share a sign: sharp intellect and communication.','சூரியன், புதன் ஒரே ராசியில்: கூர்மையான அறிவு, பேச்சுத்திறன்.'],
    chm: ['Chandra-Mangala Yoga','சந்திர மங்கள யோகம்','Moon with Mars: strong earning drive and entrepreneurial spirit.','சந்திரன் செவ்வாயுடன்: சம்பாதிக்கும் ஆர்வம், வணிக திறன்.'],
    gch: ['Guru-Chandala Yoga','குரு சண்டாள யோகம்','Jupiter with Rahu: unconventional mind; shines when grounded in ethics.','குரு ராகுவுடன்: வழக்கத்திற்கு மாறான சிந்தனை; நேர்மையில் சிறப்பு.'],
    ruc: ['Ruchaka Yoga (Mahapurusha)','ருசக யோகம்','Mars exalted/own sign in a kendra: courage and leadership.','செவ்வாய் உச்சம்/ஆட்சியில் கேந்திரத்தில்: தைரியம், தலைமை.'],
    bha: ['Bhadra Yoga (Mahapurusha)','பத்ர யோகம்','Mercury exalted/own sign in a kendra: intellect and trade skill.','புதன் உச்சம்/ஆட்சியில் கேந்திரத்தில்: அறிவு, வணிக திறன்.'],
    ham: ['Hamsa Yoga (Mahapurusha)','ஹம்ச யோகம்','Jupiter exalted/own sign in a kendra: wisdom and good name.','குரு உச்சம்/ஆட்சியில் கேந்திரத்தில்: ஞானம், நற்பெயர்.'],
    mal: ['Malavya Yoga (Mahapurusha)','மாளவ்ய யோகம்','Venus exalted/own sign in a kendra: comfort, charm and art.','சுக்கிரன் உச்சம்/ஆட்சியில் கேந்திரத்தில்: வசதி, கவர்ச்சி, கலை.'],
    sas: ['Sasa Yoga (Mahapurusha)','சச யோகம்','Saturn exalted/own sign in a kendra: lasting authority through discipline.','சனி உச்சம்/ஆட்சியில் கேந்திரத்தில்: ஒழுக்கத்தால் நிலைத்த அதிகாரம்.'],
    kem: ['Kemadruma Yoga','கேமத்ரும யோகம்','No planet flanking Moon: occasional inner solitude (many cancellations apply).','சந்திரனுக்கு இருபுறமும் கிரகம் இல்லை: சில நேரம் தனிமை உணர்வு.'],
    raja: ['Raja Yoga','ராஜ யோகம்','Kendra lord and Trikona lord connect (conjunction, mutual aspect or sign exchange): rise in status.','கேந்திர, திரிகோண அதிபதிகள் தொடர்பு: முயற்சியால் அந்தஸ்து உயர்வு.'],
    dhana: ['Dhana Yoga','தன யோகம்','2nd and 11th house lords link: strong wealth and savings potential.','2ஆம், 11ஆம் அதிபதிகள் தொடர்பு: வருமானம், சேமிப்பு பலம்.'],
    vip: ['Vipareeta Raja Yoga','விபரீத ராஜ யோகம்','Lord of 6th, 8th or 12th in another dusthana: gains emerging after challenges.','6, 8, 12 அதிபதி மற்றொரு கடின வீட்டில்: சவாலுக்குப் பின் உயர்வு.'],
    mang: ['Sevvaai / Mangal Dosham','செவ்வாய் தோஷம்','Mars in 2, 4, 7, 8 or 12 (checked from Lagna, Moon and Venus). Evaluated in marriage matching with cancellations.','லக்னம், சந்திரன் அல்லது சுக்கிரனிலிருந்து 2, 4, 7, 8, 12ல் செவ்வாய். திருமண பொருத்தத்தில் விதிவிலக்குகளுடன் பார்க்கப்படும்.'],
    kala: ['Kala Sarpa Pattern','காலசர்ப்ப அமைப்பு','All seven planets lie on one side of the Rahu–Ketu axis: focused karmic intensity.','ஏழு கிரகங்களும் ராகு-கேது அச்சின் ஒரு பக்கத்தில்: தீவிர வாழ்க்கை அனுபவம்.']
  };

  function checkSevvaiDosham(chart) {
    const mSign = sg(chart.L[2]);
    const fromLag = (mSign - chart.LS + 12) % 12 + 1;
    const fromMoon = (mSign - chart.MS + 12) % 12 + 1;
    const fromVen = (mSign - sg(chart.L[5]) + 12) % 12 + 1;
    const badHouses = [2, 4, 7, 8, 12]; // South Indian standard (some North include 1)
    const inLag = badHouses.includes(fromLag);
    const inMoon = badHouses.includes(fromMoon);
    const inVen = badHouses.includes(fromVen);
    const rawPresent = inLag || inMoon || inVen;
    // Standard classical cancellations
    const cancellations = [];
    if ([0, 7, 9].includes(mSign)) cancellations.push('Mars in own/exalted sign (Mesha/Vrischika/Makara)');
    if (sg(chart.L[4]) === mSign || [5, 7, 9].includes((mSign - sg(chart.L[4]) + 12) % 12 + 1)) {
      cancellations.push('Jupiter conjoins or aspects Mars');
    }
    if (fromLag === 2 && [2, 5].includes(mSign)) cancellations.push('Mars in 2nd in Mithuna/Kanya');
    if (fromLag === 4 && [0, 7].includes(mSign)) cancellations.push('Mars in 4th in Mesha/Vrischika');
    if (fromLag === 7 && [3, 9].includes(mSign)) cancellations.push('Mars in 7th in Kataka/Makara');
    if (fromLag === 8 && [8, 11].includes(mSign)) cancellations.push('Mars in 8th in Dhanus/Meena');
    if (fromLag === 12 && [1, 6].includes(mSign)) cancellations.push('Mars in 12th in Rishaba/Tula');

    let level = 'None';
    let levelTa = 'இல்லை';
    if (rawPresent) {
      if (cancellations.length > 0) {
        level = 'Mild / Cancelled';
        levelTa = 'தோஷ நிவர்த்தி / மிதம்';
      } else if (inLag && (inMoon || inVen)) {
        level = 'Strong';
        levelTa = 'வலுவானது';
      } else {
        level = 'Moderate';
        levelTa = 'மிதமானது';
      }
    }
    return { present: rawPresent && cancellations.length === 0, rawPresent, level, levelTa, fromLag, fromMoon, fromVen, inLag, inMoon, inVen, cancellations };
  }

  function computeYogas(chart) {
    const f = [];
    const s = (i) => sg(chart.L[i]);
    const kd = (h) => [1, 4, 7, 10].includes(h);
    const lo = (h) => RS[(chart.LS + h - 1) % 12];
    const hm2 = (i) => (s(i) - chart.MS + 12) % 12 + 1;

    if (kd(hm2(4))) f.push(['gaja', `Jupiter is ${ord(hm2(4))} from Moon`]);
    if (s(0) === s(3)) f.push(['bud', `Both in ${S[s(0)]}${chart.comb[3] ? ' (Mercury combust)' : ''}`]);
    if (s(1) === s(2)) f.push(['chm', `Both in ${S[s(1)]}`]);
    if (s(4) === s(7)) f.push(['gch', `Both in ${S[s(4)]}`]);

    [[2,[0,7,9],'ruc'],[3,[2,5],'bha'],[4,[8,11,3],'ham'],[5,[1,6,11],'mal'],[6,[9,10,6],'sas']].forEach(([p, sn2, k]) => {
      if (sn2.includes(s(p)) && kd(chart.hs(p))) f.push([k, `${NM[p]} in ${S[s(p)]}, house ${chart.hs(p)}`]);
    });

    if (![2, 3, 4, 5, 6].some((p) => { const d = (s(p) - chart.MS + 12) % 12; return d === 0 || d === 1 || d === 11; })) {
      f.push(['kem', 'No planets in 12th, 1st or 2nd from Moon']);
    }

    // Enhanced Raja Yoga: Conjunction, Mutual 7th Aspect, or Parivartana (Sign Exchange)
    const seen = new Set();
    [1, 4, 7, 10].forEach((a) => [1, 5, 9].forEach((b) => {
      const p = lo(a), q = lo(b);
      if (p === q) return;
      const key = [p, q].sort().join(',');
      if (seen.has(key)) return;
      const sp = s(p), sq = s(q);
      const conj = sp === sq;
      const opp = (sp - sq + 12) % 12 === 6;
      const exch = RS[sp] === q && RS[sq] === p;
      if (conj || opp || exch) {
        seen.add(key);
        const rel = conj ? `conjoined in ${S[sp]}` : exch ? `in sign exchange (Parivartana)` : `in mutual 7th aspect`;
        f.push(['raja', `${NM[p]} (${ord(a)} lord) & ${NM[q]} (${ord(b)} lord) ${rel}`]);
      }
    }));

    const l2 = lo(2), l11 = lo(11);
    if (l2 !== l11 && (s(l2) === s(l11) || (chart.hs(l2) === 11 && chart.hs(l11) === 2))) {
      f.push(['dhana', `${NM[l2]} (2nd lord) & ${NM[l11]} (11th lord)`]);
    }

    [6, 8, 12].forEach((h) => {
      const p = lo(h);
      if ([6, 8, 12].includes(chart.hs(p)) && p !== lo(1)) {
        f.push(['vip', `${NM[p]} (${ord(h)} lord) in ${ord(chart.hs(p))} house`]);
      }
    });

    const sev = checkSevvaiDosham(chart);
    if (sev.rawPresent) {
      f.push(['mang', `Mars in ${ord(sev.fromLag)} from Lagna, ${ord(sev.fromMoon)} from Moon, ${ord(sev.fromVen)} from Venus — ${sev.level}${sev.cancellations.length ? ' (' + sev.cancellations[0] + ')' : ''}`]);
    }

    const sd = [0, 1, 2, 3, 4, 5, 6].map((p) => mod(chart.L[p] - chart.L[7]) < 180);
    if (sd.every(Boolean) || sd.every((x) => !x)) {
      f.push(['kala', 'All 7 planets lie on one side of Rahu–Ketu axis']);
    }

    return f;
  }

  /* ---------- Life-Area Meters & Day Scores ---------- */
  function metersFor(chart, P, dd) {
    const h = chart.hl(sg(P.jup));
    const as = (k) => (h - 1 + k) % 12 + 1;
    const js = [h, as(4), as(6), as(8)];
    const sh = chart.hl(sg(P.sat));
    const ad = pi(dd[1]);
    const cn = ad < 7 ? chart.lordsOf(ad).concat(chart.hs(ad)) : [chart.hs(ad)];
    return KEY.map((k) => Math.max(1, Math.min(5, 3 + (k.some((x) => js.includes(x)) ? 1 : 0) - (k.includes(sh) ? 1 : 0) + (k.some((x) => cn.includes(x)) ? 1 : 0))));
  }

  function dayScoresFor(chart, y, m0, d, lat, lon, tz) {
    const J0 = jd(y, m0 + 1, d, -tz);
    const J = J0 + 0.5;
    const L = sky(J).L;
    const t = jdToYear(J);
    const P = { sat: L[6], jup: L[4], rah: L[7], ket: L[8], L };
    const dd = getDashaAt(chart, t);
    const ms = sg(L[1]);
    const h = chart.hm(ms);
    const el = mod(L[1] - L[0]);
    const nk = Math.floor(L[1] / (360 / 27));
    const tb = ((nk - chart.nakIdx + 27) % 27) % 9;
    const cb = [1, 3, 6, 7, 10, 11].includes(h) ? 1 : h === 8 ? -2 : -1;
    const tbv = [1, 3, 5, 7, 8].includes(tb) ? 1 : [2, 4, 6].includes(tb) ? -1 : 0;
    const sm = cb + tbv;
    const adj = sm >= 2 ? 1 : sm <= -2 ? -1 : 0;
    const mh = chart.hl(ms);
    const wax = el < 180;
    const mt = metersFor(chart, P, dd).map((v, j) => Math.max(1, Math.min(5, v + (KEY[j].includes(mh) && wax ? 1 : 0) + adj)));
    const tone = Math.max(1, Math.min(5, Math.round(mt.reduce((s, v) => s + v, 0) / 6)));
    return { mt, tone, ms, h, cb, tb, tbv, el, nk, P, dd, t, J, J0, L, mh, wax, adj };
  }

  const nowYear = () => { const n = new Date(); return n.getFullYear() + (n.getMonth() + n.getDate() / 30) / 12; };
  const dtxt = (J) => { const d = new Date((J - 2440587.5) * 864e5); return d.getUTCDate() + ' ' + MO[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); };
  const ym = (t) => MO[Math.min(11, Math.max(0, Math.floor((t % 1) * 12)))] + ' ' + Math.floor(t);

  return {
    R, rv, mod, sg, adiff, fmtDeg, ord, ordT, jd, jdToYear, yearToJd, sky, posAtYear,
    setSystem, getSystem,
    findSignTransits, sunTimes, fmtTimeMin, endOfElement,
    S, ST, LOC, DAT, ZG, NK, NKT, NM, NMT, AB, ABT, PICO, GC, MALEF,
    OR, YS, RS, EXA, FRN, ENM, DV, ASPN,
    MO, MOT, WD3, WDN, WDT, VR, TN, TNT, YN, KR,
    TH, THT, PKA, PKP, PKT, HEX, PX, DISC, MT, MTT, KEY, AIC,
    TARAE, TARAT, TARAM, RK, YG, GK, HO, HST, GOODH, HGO, YT,
    PL, lab, findPlace, parseCoord, estimateTzFromCoords,
    vsig, dignityOf, computeChart, computeAshtakavarga, lagnaRole, computePersonalEssentials, PLANET_META,
    pi, getDashaAt, getAllMahadashas,
    checkSevvaiDosham, computeYogas, metersFor, dayScoresFor,
    nowYear, dtxt, ym
  };
})();
