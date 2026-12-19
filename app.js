/* ==========================================================================
   Jathaka 3D PWA — UI Controller, LocalStorage Profiles, 3D Views & PDF Booklet
   (app.js)
   ========================================================================== */
(function () {
  'use strict';

  const E = window.JEngine;
  const M = window.JMatching;
  const SV = window.JServices;
  const AU = window.JAuth;
  const TR = window.JTracker;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const getStorageKey = () => (AU ? AU.getProfileStorageKey() : 'jathaka3d_profiles_v1');
  const isPureTamil = () => document.body.dataset.l === 'ta';

  /* ---------- Bilingual / Style Helpers ---------- */
  const L2 = (e, t, tag = 'div') => `<${tag} class="lE">${e}</${tag}><${tag} class="lT">${t}</${tag}>`;
  const S2 = (e, t) => L2(e, t, 'span');
  const both = (a, p) => `<span class="ta">${a}</span><span class="tp">${p}</span>`;
  let toastTimer = null;
  function showToast(msg) {
    let el = $('#modeToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'modeToast';
      el.className = 'mode-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2100);
  }
  const badgeHtml = (st, en, ta) => {
    const cls = st === 'good' || st === 'yes' ? 'b-good' : st === 'mixed' || st === 'mid' ? 'b-mixed' : 'b-care';
    const dot = st === 'good' || st === 'yes' ? '🟢' : st === 'mixed' || st === 'mid' ? '🟡' : '🔴';
    return `<span class="badge ${cls}">${dot} ${S2(en, ta)}</span>`;
  };
  const plainStars = (v) => '★'.repeat(v) + '☆'.repeat(5 - v);
  const starStr = (v) => `<span class="stars" aria-label="${v} out of 5 stars"><span class="sf">${'★'.repeat(v)}</span><span class="se">${'☆'.repeat(5 - v)}</span></span>`;

  /* ---------- Application State ---------- */
  let profiles = [];
  let activeId = null;
  let activeChart = null;
  let activePeyarchi = null;
  let currentTab = 'home';
  let chartStyle = 0; // 0=South, 1=North
  let chartVar = 0;   // 0=D1, 1=Chandra, 2=D9, 3=D10
  let peyarchiSub = 'sani';
  let peyarchiScope = 'all'; // 'all' (100 yrs) | 'upcoming' (now to +100)
  let predMode = 0;   // 0=Year, 1=Month, 2=Day
  let selYear = new Date().getFullYear();
  let selMonth = new Date().getMonth();
  let selDay = new Date().getDate();
  let dayLoc = null;  // { label, lat, lon, tz }
  let selArea = 0;
  let cmpIds = [];
  let cmpPurpose = 'marriage';
  let cmpMatchSys = 'south'; // 'south' (South Indian primary) | 'north' | 'both'
  let cmpTimelineScope = 'all'; // 'all' | 'upcoming'
  let cmpActivePairIdx = 0;
  let cmpPairSwapped = false;
  let cmpComboFilter = 'all'; // 'all' | 'pairs' | 'trios' | 'quad'
  let lastCompareResult = null;
  let shareCancelToken = 0;
  let shareObjectUrl = null;
  let activeService = 'numerology';
  let numTestName = '';
  let luckyPurpose = 'career';
  let palmState = {
    mode: 'auto', // 'auto' (Offline Canvas) | 'ai' (Gemini Vision) | 'manual' (Guided)
    shape: 'air', life: 'deep', head: 'straight', heart: 'curved', fate: 'clear', mount: 'jupiter',
    photoUrl: '', creaseUrl: '', showCrease: true, metrics: null,
    aiLoading: false, aiErr: '', aiResult: null
  };
  const GEMINI_KEY_STORAGE = 'jathaka3d_gemini_key';
  let deliveryState = { start: '', days: 7 };
  let audioLang = 'en';
  const LEGACY_DEMO_IDS = new Set(['demo_1', 'demo_2', 'demo_3']);
  const dirtyTabs = new Set(['home', 'summary', 'chart', 'peyarchi', 'services', 'compare', '3d', 'admin']);
  let pdfModalMode = 'print'; // 'print' | 'share'
  let authMode = 'login';     // 'login' | 'register'

  function markTabsDirty(except = null) {
    ['home', 'summary', 'chart', 'peyarchi', 'services', 'compare', '3d', 'admin'].forEach((t) => {
      if (t !== except) dirtyTabs.add(t);
    });
  }

  function getFocusTime() {
    const now = new Date();
    if (predMode === 0) return selYear === now.getFullYear() ? E.nowYear() : selYear + 0.5;
    if (predMode === 1) return selYear + (selMonth + 0.5) / 12;
    return selYear + (selMonth + (selDay - 0.5) / 31) / 12;
  }

  function isViewingToday() {
    const now = new Date();
    if (selYear !== now.getFullYear()) return false;
    if (predMode >= 1 && selMonth !== now.getMonth()) return false;
    if (predMode === 2 && selDay !== now.getDate()) return false;
    return true;
  }

  function renderTabNow(tab) {
    if (!activeChart) return;
    dirtyTabs.delete(tab);
    if (tab === 'home') renderHome();
    else if (tab === 'summary') renderSummaryTab();
    else if (tab === 'chart') renderChartTab();
    else if (tab === 'peyarchi') renderPeyarchiTab();
    else if (tab === 'services') renderServicesTab();
    else if (tab === 'compare') renderCompareTab();
    else if (tab === '3d') render3DTab();
    else if (tab === 'admin') renderAdminPage();
  }

  function onPeriodChanged() {
    if (!activeChart) return;
    stopAudioBriefing();
    renderGlobalControls();
    markTabsDirty();
    renderTabNow(currentTab);
  }

  /* ---------- 14 Life Areas Data ---------- */
  const AREAS = [
    ['💍','Marriage','திருமணம்',[7,2,8,11],[5,4],'Committed partnership, spouse harmony and timing.','வாழ்க்கைத் துணை, உறவின் நிலைப்பு, திருமண நேரம்.','Be transparent about values and finances; avoid rushing promises.','குடும்பம், பணம், எதிர்பார்ப்பு பற்றி வெளிப்படையாகப் பேசுங்கள்.'],
    ['❤️','Relationships','உறவுகள்',[5,7,11],[5,1],'Romance, close friendships and emotional warmth.','காதல், நெருங்கிய நட்பு, மக்களுடன் இணக்கம்.','Give consistent time and listen calmly before reacting.','நேரம் கொடுங்கள்; வாக்குவாதத்தை விட செவிசாயுங்கள்.'],
    ['🏡','Family','குடும்பம்',[2,4],[1,4],'Home harmony, parents and shared family finances.','வீட்டு அமைதி, பெற்றோர் நலம், குடும்பப் பணம்.','Care for elders’ health and avoid harsh speech over money.','பெரியோரின் ஆரோக்கியம் கவனம்; பணம் பற்றி கடுமை வேண்டாம்.'],
    ['👶','Children','குழந்தைகள்',[5,9],[4],'Children’s growth, creativity and family joy.','குழந்தைகள் வளர்ச்சி, படைப்பாற்றல், மகிழ்ச்சி.','Stay patient, supportive and keep a peaceful home atmosphere.','பொறுமையுடன் வழிகாட்டுங்கள்; அமைதியான வீட்டுச் சூழல் வையுங்கள்.'],
    ['💼','Career','தொழில்',[10,6,2],[0,6,3],'Job growth, promotions, status and daily work.','வேலை, பதவி உயர்வு, அந்தஸ்து, அன்றாட பணி.','Keep skills current, document achievements and avoid angry exits.','திறமைகளை புதுப்பியுங்கள்; கோபத்தில் வேலையை விட வேண்டாம்.'],
    ['🏪','Business','வணிகம்',[7,10,11,3],[3,6],'Entrepreneurship, partners, contracts and profits.','தொழில் தொடக்கம், கூட்டாளி, ஒப்பந்தம், லாபம்.','Test small first, keep written agreements and separate cashflows.','சிறிதாக தொடங்கி எழுத்து ஒப்பந்தத்துடன் பணத்தை நிர்வகிக்கவும்.'],
    ['💰','Money','பணம்',[2,11,9],[4,5],'Income flow, savings, investments and gains.','வருமானம், சேமிப்பு, முதலீடு, லாபம்.','Maintain an emergency buffer and avoid get-rich-quick schemes.','அவசர நிதி வையுங்கள்; எளிதில் பணக்காரர் திட்டங்களைத் தவிர்க்கவும்.'],
    ['🩺','Health','ஆரோக்கியம்',[1,6,8],[0,1,2],'Vitality, sleep, recovery and preventive care.','உடல்நலம், சக்தி, தூக்கம், தடுப்புப் பராமரிப்பு.','Keep regular check-ups and daily walking; consult doctors for symptoms.','வழக்கமான மருத்துவ பரிசோதனை, நடைப்பயிற்சி, சரியான தூக்கம் அவசியம்.'],
    ['🎓','Education','கல்வி',[4,5,9],[3,4],'Studies, exams, certifications and higher learning.','படிப்பு, தேர்வு, சான்றிதழ், உயர்கல்வி.','Revise early with a steady timetable and avoid last-minute panic.','முன்கூட்டியே அட்டவணை போட்டு நிதானமாகப் படிக்கவும்.'],
    ['🏠','Property','வீடு, சொத்து',[4,11],[2,5],'Home purchase, land, vehicles and comfort.','வீடு, நிலம், வாகனம் வாங்குதல், வசதி.','Verify legal title documents thoroughly and compare loan terms.','ஆவணங்களை சட்டப்படி சரிபார்த்து கடன்களை ஒப்பிடவும்.'],
    ['✈️','Travel & Abroad','பயணம், வெளிநாடு',[3,9,12],[7],'Journeys, relocation, overseas study or work.','பயணம், வெளிநாட்டு படிப்பு, வேலை, இடமாற்றம்.','Double-check visas, insurance and travel backups well ahead.','ஆவணங்கள், காப்பீடு, பயண ஏற்பாடுகளை முன்கூட்டியே சரிபார்க்கவும்.'],
    ['🕉️','Spirituality','ஆன்மீகம்',[9,12,5],[4,8],'Prayer, meditation, inner peace and dharma.','பிரார்த்தனை, தியானம், உள் அமைதி, தர்மம்.','Keep a simple daily habit; avoid fear-based rituals.','எளிய தினசரி வழிபாடு போதும்; பயமுறுத்தும் சடங்குகளைத் தவிர்க்கவும்.'],
    ['🧠','Mind & Peace','மன அமைதி',[1,4,5],[1,3],'Emotional balance, sleep quality and clarity.','மனநிலை, மன அழுத்தம், தூக்கம், தெளிவு.','Protect sleep, reduce late-night screens and talk openly to loved ones.','தூக்கத்தைக் காப்பாற்றுங்கள்; மனதை நம்பிக்கையானவரிடம் பகிருங்கள்.'],
    ['🍀','Luck & Support','அதிர்ஷ்டம்',[9,5,11],[4],'Timely breaks, mentors and supportive people.','நல்ல வாய்ப்புகள், பெரியோர் ஆதரவு, ஆசி.','Preparation meets opportunity — stay consistent and grateful.','தயாராக உழைப்பவருக்கே அதிர்ஷ்டம் கைகொடுக்கும்.']
  ];

  /* ---------- Profile Persistence (Per-User LocalStorage) ---------- */
  function loadProfiles() {
    try {
      const raw = localStorage.getItem(getStorageKey());
      profiles = raw ? JSON.parse(raw) : [];
    } catch (_) { profiles = []; }
    if (!Array.isArray(profiles)) profiles = [];
    const cleaned = profiles.filter((p) => p && !LEGACY_DEMO_IDS.has(p.id));
    if (cleaned.length !== profiles.length) {
      profiles = cleaned;
      saveProfiles();
    }
  }

  function saveProfiles() {
    try { localStorage.setItem(getStorageKey(), JSON.stringify(profiles)); } catch (_) {}
  }

  /* ---------- SVG Birth Chart Generators (South & North — EN & Pure Tamil) ---------- */
  const NP = ['200,0 300,100 200,200 100,100','0,0 200,0 100,100','0,0 100,100 0,200','0,200 100,100 200,200 100,300','0,200 100,300 0,400','0,400 100,300 200,400','200,200 100,300 200,400 300,300','200,400 300,300 400,400','400,400 300,300 400,200','400,200 300,100 200,200 300,300','400,200 300,100 400,0','400,0 300,100 200,0'];
  const NC = [[200,95],[100,45],[45,100],[100,200],[45,300],[100,355],[200,305],[300,355],[355,300],[300,200],[355,100],[300,45]];
  const SP = [[1,0],[2,0],[3,0],[3,1],[3,2],[3,3],[2,3],[1,3],[0,3],[0,2],[0,1],[0,0]];
  const rowsOf = (it) => { const r = []; for (let i = 0; i < it.length; i += 2) r.push(it.slice(i, i + 2)); return r; };

  function buildChartSvg(chart, style = 0, variant = 0) {
    const taOnly = isPureTamil();
    const v = variant === 1 ? 0 : variant;
    const lag = variant === 1 ? chart.MS : E.vsig(v, chart.lag);
    const ms = E.vsig(v, chart.L[1]);
    const by = Array.from({ length: 12 }, () => []);
    if (variant !== 1) by[lag].push([taOnly ? 'லக்' : 'Asc', 'as']);
    chart.L.forEach((l, i) => by[E.vsig(v, l)].push([(taOnly ? E.ABT[i] : E.AB[i]) + (chart.rt[i] ? '*' : ''), i > 6 ? 'nd' : '']));
    const title = taOnly
      ? ['ராசி (D1)', 'சந்திரன்', 'நவாம்சம் (D9)', 'தசாம்சம் (D10)'][variant]
      : ['Rasi (D1)', 'Chandra', 'Navamsa (D9)', 'Dasamsa (D10)'][variant];
    const legendTxt = taOnly ? 'தங்கம்: லக்னம் · ஊதா: ராசி' : 'Gold: Lagna · Violet: Moon';

    if (style === 1) {
      const mh = (ms - lag + 12) % 12;
      let s = `<svg class="jchart" viewBox="-4 -4 408 408" role="img" aria-label="${title}"><polygon class="hl" points="${NP[0]}"/>${mh ? `<polygon class="hm" points="${NP[mh]}"/>` : ''}<rect class="ln" width="400" height="400"/><path class="ln" d="M200 0L400 200L200 400L0 200Z M0 0L400 400 M400 0L0 400"/>`;
      NC.forEach((c, h) => {
        const sn2 = (lag + h) % 12, ls = rowsOf(by[sn2]), y0 = c[1] - ls.length * 8;
        s += `<text class="sn" x="${c[0]}" y="${y0}" text-anchor="middle">${sn2 + 1}</text>`;
        ls.forEach((r, i) => {
          s += `<text class="pl" x="${c[0]}" y="${y0 + 17 * (i + 1)}" text-anchor="middle">` + r.map((q, k) => `<tspan class="${q[1]}" dx="${k ? 8 : 0}">${q[0]}</tspan>`).join('') + '</text>';
        });
      });
      return s + '</svg>';
    }
    let s = `<svg class="jchart" viewBox="-4 -4 408 408" role="img" aria-label="${title}">`;
    SP.forEach((p, i) => {
      const x = p[0] * 100, y = p[1] * 100, ls = rowsOf(by[i]);
      s += `<rect class="${i === lag ? 'hl' : i === ms ? 'hm' : 'ln'}" x="${x}" y="${y}" width="100" height="100"/><text class="sn" x="${x + 6}" y="${y + 15}">${taOnly ? E.ST[i] : E.S[i]}</text>`;
      ls.forEach((r, j) => {
        s += `<text class="pl" x="${x + 50}" y="${y + 56 - (ls.length - 1) * 11 + j * 22}" text-anchor="middle">` + r.map((q, k) => `<tspan class="${q[1]}" dx="${k ? 7 : 0}">${q[0]}</tspan>`).join('') + '</text>';
      });
    });
    return s + `<text x="200" y="192" text-anchor="middle" fill="var(--gold)" font-size="19" font-family="Fraunces,'Noto Sans Tamil',serif" font-weight="700">${title}</text><text x="200" y="214" text-anchor="middle" fill="var(--mut)" font-size="11.5">${chart.name.slice(0, 22)}</text><text x="200" y="232" text-anchor="middle" fill="var(--mut)" font-size="10">${legendTxt}</text></svg>`;
  }

  /* ---------- Profile Form, Ambiguity-Safe India Place Search & Review Box ---------- */
  let placeConfirmed = false;
  let lastPlaceCandidates = [];
  const GEO_CACHE_KEY = 'jathaka3d_geo_cache_v1';

  function initFormOptions() {
    const signOpts = '<option value="">Auto</option>' + E.S.map((n, i) => `<option value="${i}">${n} · ${E.ST[i]}</option>`).join('');
    $('#fOvL').innerHTML = signOpts;
    $('#fOvR').innerHTML = signOpts;
    $('#fOvN').innerHTML = '<option value="">Auto</option>' + E.NK.map((n, i) => `<option value="${i}">${n} · ${E.NKT[i]}</option>`).join('');
  }

  function fmtIndianDate(dobStr) {
    if (!dobStr) return '';
    const p = dobStr.split('-').map(Number);
    if (p.length !== 3 || !p[0] || !p[1] || !p[2]) return dobStr;
    return `${p[2]} ${E.MO[p[1] - 1] || p[1]} ${p[0]}`;
  }

  function fmt12HrTime(tobStr) {
    if (!tobStr || !tobStr.includes(':')) return '';
    const [hh, mm] = tobStr.split(':').map(Number);
    if (!Number.isFinite(hh) || !Number.isFinite(mm)) return '';
    const ap = hh >= 12 ? 'PM' : 'AM';
    const h12 = hh % 12 || 12;
    return `${h12}:${String(mm).padStart(2, '0')} ${ap} (${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')} hrs)`;
  }

  function updateBirthReviewBox() {
    const dob = $('#fDob').value;
    const tob = $('#fTob').value;
    const name = $('#fName').value.trim();
    const place = $('#fPlace').value.trim();
    const lat = parseFloat($('#fLat').value);
    const lon = parseFloat($('#fLon').value);
    const tzName = ($('#fTzName') && $('#fTzName').value) || (Number.isFinite(lat) && Number.isFinite(lon) ? E.estimateTzNameFromCoords(lat, lon) : '');
    const fallbackTz = parseFloat($('#fTz').value);

    if ($('#dobPreview')) $('#dobPreview').textContent = dob ? fmtIndianDate(dob) : '';
    if ($('#tobPreview')) $('#tobPreview').textContent = tob ? fmt12HrTime(tob) : '12-hr preview';
    if (tob && tob.includes(':')) {
      const hh = parseInt(tob.split(':')[0], 10);
      if ($('#tobAmBtn')) $('#tobAmBtn').classList.toggle('active', hh < 12);
      if ($('#tobPmBtn')) $('#tobPmBtn').classList.toggle('active', hh >= 12);
    }

    const box = $('#birthReviewBox');
    if (!box) return;
    if (!placeConfirmed || !Number.isFinite(lat) || !Number.isFinite(lon)) {
      box.classList.add('hid');
      return;
    }

    const tzInfo = E.resolveHistoricalTz(tzName, dob || '2000-01-01', tob || '12:00', Number.isFinite(fallbackTz) ? fallbackTz : 5.5);
    $('#fTz').value = tzInfo.offset;
    box.classList.remove('hid');
    $('#birthReviewGrid').innerHTML = `
      <div class="birth-review-item"><small>${S2('Name', 'பெயர்')}</small><strong>${name || '—'}</strong></div>
      <div class="birth-review-item"><small>${S2('Date of Birth', 'பிறந்த தேதி')}</small><strong>${dob ? fmtIndianDate(dob) : '—'}</strong></div>
      <div class="birth-review-item"><small>${S2('Time of Birth', 'பிறந்த நேரம்')}</small><strong>${tob ? fmt12HrTime(tob) : '—'}</strong></div>
      <div class="birth-review-item"><small>${S2('Confirmed Place', 'உறுதியான ஊர்')}</small><strong>${place}</strong></div>
      <div class="birth-review-item"><small>${S2('Resolved Timezone', 'நேர மண்டலம்')}</small><strong>${tzInfo.label}</strong></div>
    `;
    const histEl = $('#reviewHistTzNote');
    if (histEl) {
      if (tzInfo.isHistorical && tzInfo.note) {
        histEl.textContent = `Historical Timezone Applied: ${tzInfo.note}`;
        histEl.classList.remove('hid');
      } else {
        histEl.textContent = '';
        histEl.classList.add('hid');
      }
    }
  }

  function applyPlaceObj(p, note = '') {
    const tzName = p.tzName || E.estimateTzNameFromCoords(Number(p.la), Number(p.lo));
    const dob = $('#fDob').value || '2000-01-01';
    const tob = $('#fTob').value || '12:00';
    const tzInfo = E.resolveHistoricalTz(tzName, dob, tob, p.tz);
    $('#fLat').value = Number(p.la).toFixed(4);
    $('#fLon').value = Number(p.lo).toFixed(4);
    $('#fTz').value = tzInfo.offset;
    if ($('#fTzName')) $('#fTzName').value = tzInfo.tzName || tzName || '';
    placeConfirmed = true;
    $('#placeStatus').innerHTML = `<div class="place-confirmed-pill">✓ ${E.lab(p)} · ${tzInfo.label}${note}</div>`;
    $('#sgx').innerHTML = '';
    lastPlaceCandidates = [];
    updateBirthReviewBox();
  }

  function renderPlaceCandidates(cands, headingNote = '') {
    lastPlaceCandidates = cands;
    if (!cands.length) {
      $('#sgx').innerHTML = '';
      return;
    }
    const header = headingNote ? `<div class="mut" style="font-size:0.78rem;padding:2px 6px">${headingNote}</div>` : '';
    $('#sgx').innerHTML = `<div class="place-cand-list" role="listbox" aria-label="Matching places">${header}${cands.map((p, idx) => `
      <button type="button" class="place-cand-btn" data-cand="${idx}" role="option">
        <div>
          <div class="place-cand-main">${p.n}${p.g ? `, ${p.g}` : ''}</div>
          <div class="place-cand-sub">${p.country || (p.ab ? 'International' : 'India')} · ${p.tzName || 'UTC' + (p.tz >= 0 ? '+' : '') + p.tz}</div>
        </div>
        <span class="badge b-info">${Number(p.la).toFixed(2)}°, ${Number(p.lo).toFixed(2)}°</span>
      </button>`).join('')}</div>`;
  }

  function resolvePlaceInput(explicitSearch = false) {
    const q = $('#fPlace').value.trim();
    if (!q) return false;
    const c = E.parseCoord(q);
    if (c) {
      const tzName = E.estimateTzNameFromCoords(c[0], c[1]);
      const tz = E.estimateTzFromCoords(c[0], c[1]);
      applyPlaceObj({ n: 'Custom Coordinates', g: `${c[0].toFixed(2)}, ${c[1].toFixed(2)}`, country: tzName === 'Asia/Kolkata' ? 'India' : 'Custom', la: c[0], lo: c[1], tz, tzName }, ' (Coordinates confirmed)');
      return true;
    }
    const hits = E.searchPlaces(q, 10);
    if (hits.length === 1) {
      $('#fPlace').value = E.lab(hits[0]);
      applyPlaceObj(hits[0]);
      return true;
    }
    if (hits.length > 1) {
      // Check if multiple places share the same town/city name — NEVER silently pick the first!
      const topName = hits[0].n.toLowerCase();
      const sameNameCount = hits.filter((h) => h.n.toLowerCase() === topName).length;
      if (sameNameCount >= 2 || explicitSearch) {
        renderPlaceCandidates(hits, sameNameCount >= 2
          ? `Multiple places named "${hits[0].n}" found — please select the exact state / district:`
          : 'Select your exact birthplace from the matches below:');
        $('#placeStatus').innerHTML = `<div class="place-warn-pill">${S2('Please choose the exact town & state from the list above.', 'மேலே உள்ள பட்டியலில் சரியான ஊர் மற்றும் மாநிலத்தைத் தேர்ந்தெடுக்கவும்.')}</div>`;
        return false;
      }
      // Single exact name match when user explicitly pressed Find/Submit with state specified
      const fullNorm = q.toLowerCase();
      const exactFull = hits.find((h) => E.lab(h).toLowerCase() === fullNorm);
      if (exactFull) {
        $('#fPlace').value = E.lab(exactFull);
        applyPlaceObj(exactFull);
        return true;
      }
      renderPlaceCandidates(hits, 'Select your exact birthplace:');
      $('#placeStatus').innerHTML = `<div class="place-warn-pill">${S2('Please click your exact birthplace from the list above.', 'மேலே உள்ள பட்டியலில் உங்கள் பிறந்த ஊரைத் தட்டவும்.')}</div>`;
      return false;
    }
    $('#placeStatus').innerHTML = `<div class="place-warn-pill">${S2('Place not in offline South/All-India list — click Search to look up online, or pick your nearest taluk/district town.', 'ஆஃப்லைன் பட்டியலில் இல்லை — Search தட்டி இணையத்தில் தேடவும் அல்லது அருகிலுள்ள நகரத்தைத் தேர்ந்தெடுக்கவும்.')}</div>`;
    return false;
  }

  function openForm(prof = null) {
    $('#formPanel').classList.remove('hid');
    $('#cancelFormBtn').classList.toggle('hid', profiles.length === 0);
    $('#delProfBtn').classList.toggle('hid', !prof);
    $('#formErr').textContent = '';
    $('#sgx').innerHTML = '';
    $('#placeStatus').innerHTML = '';
    lastPlaceCandidates = [];
    if (prof) {
      $('#formTitle').innerHTML = S2('Edit Profile: ' + prof.name, 'திருத்து: ' + prof.name);
      $('#fId').value = prof.id;
      $('#fName').value = prof.name;
      $('#fGender').value = prof.gender || 'unspecified';
      $('#fDob').value = prof.dob;
      $('#fTob').value = prof.tob;
      $('#fPlace').value = prof.place;
      $('#fLat').value = prof.lat;
      $('#fLon').value = prof.lon;
      $('#fTz').value = prof.tz;
      if ($('#fTzName')) $('#fTzName').value = prof.tzName || E.estimateTzNameFromCoords(Number(prof.lat), Number(prof.lon)) || 'Asia/Kolkata';
      $('#fOvL').value = prof.overrideLagna ?? '';
      $('#fOvR').value = prof.overrideRasi ?? '';
      $('#fOvN').value = prof.overrideNak ?? '';
      placeConfirmed = Boolean(Number.isFinite(Number(prof.lat)) && Number.isFinite(Number(prof.lon)));
      if (placeConfirmed) {
        const tzInfo = E.resolveHistoricalTz($('#fTzName').value, prof.dob, prof.tob, prof.tz);
        $('#placeStatus').innerHTML = `<div class="place-confirmed-pill">✓ ${prof.place} · ${tzInfo.label}</div>`;
      }
      updateBirthReviewBox();
    } else {
      $('#formTitle').innerHTML = S2('Add Birth Details', 'புதிய ஜாதக விவரம்');
      $('#birthForm').reset();
      $('#fId').value = '';
      $('#fGender').value = 'unspecified';
      $('#fTz').value = '5.5';
      if ($('#fTzName')) $('#fTzName').value = 'Asia/Kolkata';
      placeConfirmed = false;
      updateBirthReviewBox();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderProfileStrip() {
    if (!profiles.length) {
      $('#profStrip').innerHTML = `<span class="mut" style="font-size:0.84rem">${S2('No profiles saved yet. Add birth details below to generate a chart.', 'இன்னும் ஜாதகம் சேமிக்கவில்லை. கீழே பிறப்பு விவரங்களை உள்ளிடவும்.')}</span>`;
      return;
    }
    $('#profStrip').innerHTML = profiles.map((p) => {
      const ch = E.computeChart(p);
      return `<div class="pchip-wrap${p.id === activeId ? ' on' : ''}">
        <button type="button" class="pchip" data-pid="${p.id}"><b>${p.name}</b><small>${S2(`${E.S[ch.MS]} · ${E.NK[ch.nakIdx]}`, `${E.ST[ch.MS]} · ${E.NKT[ch.nakIdx]}`)}</small></button>
        <button type="button" class="pchip-del" data-del-pid="${p.id}" title="Delete ${p.name}" aria-label="Delete ${p.name}">✕</button>
      </div>`;
    }).join('');
  }

  function deleteProfileById(id) {
    const p = profiles.find((x) => x.id === id);
    if (!p) return;
    if (!confirm(`Delete "${p.name}" from this device?`)) return;
    profiles = profiles.filter((x) => x.id !== id);
    cmpIds = cmpIds.filter((x) => x !== id);
    cmpActivePairIdx = 0;
    cmpPairSwapped = false;
    saveProfiles();
    if (activeId === id) {
      selectProfile(profiles[0] ? profiles[0].id : null);
    } else {
      renderProfileStrip();
      if (activeChart) renderCompareTab();
    }
    showToast(`🗑️ Deleted ${p.name}`);
  }

  async function clearAllCacheAndData() {
    if (!confirm('Clear all saved profiles, settings, and offline browser cache? This will reset all stored details on this device.')) return;
    try { localStorage.clear(); } catch (_) {}
    try { sessionStorage.clear(); } catch (_) {}
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
    } catch (_) {}
    profiles = [];
    cmpIds = [];
    activeId = null;
    activeChart = null;
    activePeyarchi = null;
    lastCompareResult = null;
    cmpActivePairIdx = 0;
    cmpPairSwapped = false;
    cmpComboFilter = 'all';
    document.documentElement.dataset.theme = 'dark';
    document.body.dataset.l = 'both';
    document.body.dataset.m = '2';
    $$('#langSeg button').forEach((x) => x.classList.toggle('on', x.dataset.l === 'both'));
    $$('#modeSeg button').forEach((x) => x.classList.toggle('on', x.dataset.m === '2'));
    $('#appViews').classList.add('hid');
    renderProfileStrip();
    openForm(null);
    showToast('🧹 All saved profiles & browser cache cleared!');
  }

  function selectProfile(id) {
    const p = profiles.find((x) => x.id === id) || profiles[0];
    if (!p) {
      activeId = null; activeChart = null;
      $('#appViews').classList.add('hid');
      openForm(null);
      renderProfileStrip();
      return;
    }
    activeId = p.id;
    activeChart = E.computeChart(p);
    const dobYear = parseInt(p.dob.slice(0, 4), 10) || Math.floor(activeChart.tb);
    activePeyarchi = M.computePeyarchiBundle(activeChart, dobYear, dobYear + 100);
    if (selYear < dobYear || selYear > dobYear + 100) {
      selYear = Math.min(dobYear + 100, Math.max(dobYear, new Date().getFullYear()));
    }
    dayLoc = { label: p.place, lat: Number(p.lat), lon: Number(p.lon), tz: Number(p.tz) };
    if (!cmpIds.includes(activeId)) {
      cmpIds = [activeId, ...cmpIds.filter((x) => profiles.some((pr) => pr.id === x))].slice(0, 4);
    }
    $('#formPanel').classList.add('hid');
    $('#appViews').classList.remove('hid');
    renderProfileStrip();
    renderActiveHeader();
    renderGlobalControls();
    renderAllViews();
  }

  function renderGlobalControls() {
    const c = activeChart;
    if (!c) return;
    const dobYear = parseInt(c.profile.dob.slice(0, 4), 10) || Math.floor(c.tb);
    const maxYear = dobYear + 100;
    if (selYear < dobYear || selYear > maxYear) {
      selYear = Math.min(maxYear, Math.max(dobYear, new Date().getFullYear()));
    }
    const taOnly = isPureTamil();
    const yearOpts = Array.from({ length: 101 }, (_, i) => dobYear + i)
      .map((y) => `<option value="${y}"${y === selYear ? ' selected' : ''}>${y} (${taOnly ? `வயது ${y - dobYear}` : `Age ${y - dobYear}`})</option>`).join('');
    const monthOpts = E.MO.map((m, i) => `<option value="${i}"${i === selMonth ? ' selected' : ''}>${taOnly ? E.MOT[i] : `${m} · ${E.MOT[i]}`}</option>`).join('');

    let ctrl = `<label class="dock-field"><span>${S2('Year', 'ஆண்டு')}</span><select id="pYearSel">${yearOpts}</select></label>`;
    if (predMode >= 1) {
      ctrl += `<label class="dock-field"><span>${S2('Month', 'மாதம்')}</span><select id="pMonthSel">${monthOpts}</select></label>`;
    }
    if (predMode === 2) {
      ctrl += `<label class="dock-field dock-loc"><span>${S2('Place', 'ஊர்')}</span><input id="dayLocIn" value="${dayLoc.label}" placeholder="Town or Lat, Lon"><button type="button" class="pill-btn active" id="setDayLocBtn" style="padding:4px 10px;font-size:0.78rem">${S2('Set', 'அமை')}</button></label>`;
    }
    $('#predControls').innerHTML = ctrl;
    if ($('#resetTodayBtn')) {
      $('#resetTodayBtn').classList.toggle('hid', isViewingToday());
    }

    $('#pYearSel').onchange = (e) => { selYear = +e.target.value; onPeriodChanged(); };
    if ($('#pMonthSel')) $('#pMonthSel').onchange = (e) => { selMonth = +e.target.value; selDay = 1; onPeriodChanged(); };
    if ($('#setDayLocBtn')) {
      $('#setDayLocBtn').onclick = () => {
        const q = $('#dayLocIn').value.trim();
        if (!q) { dayLoc = { label: c.profile.place, lat: +c.profile.lat, lon: +c.profile.lon, tz: +c.profile.tz }; onPeriodChanged(); return; }
        const co = E.parseCoord(q);
        if (co) {
          dayLoc = { label: q, lat: co[0], lon: co[1], tz: E.estimateTzFromCoords(co[0], co[1]) };
          onPeriodChanged();
          return;
        }
        const h = E.findPlace(q);
        if (h) { dayLoc = { label: E.lab(h), lat: h.la, lon: h.lo, tz: h.tz }; onPeriodChanged(); }
      };
    }
  }

  function renderActiveHeader() {
    const c = activeChart;
    const sysEn = c.system === 'vakkiyam' ? 'Vakkiyam' : 'Thirukanitha';
    const sysTa = c.system === 'vakkiyam' ? 'வாக்கியம்' : 'திருக்கணிதம்';
    $('#activeName').innerHTML = `${c.name} — ${S2(`${E.S[c.LS]} Lagna · ${E.S[c.MS]} Rasi`, `${E.ST[c.LS]} லக்னம் · ${E.ST[c.MS]} ராசி`)}`;
    $('#activeMeta').innerHTML = `${c.profile.dob} · ${c.profile.tob} · ${c.profile.place} · ${S2(`${E.NK[c.nakIdx]} Pada ${c.pada} · ${sysEn}`, `${E.NKT[c.nakIdx]} பாதம் ${c.pada} · ${sysTa}`)}`;
    if (c.overrides.length) {
      $('#overrideWarn').classList.remove('hid');
      $('#overrideWarn').innerHTML = `⚠️ ${S2(`Manual override active (${c.overrides.join(', ')})${c.dashaApprox ? ' — Moon set to midpoint, so Dasha dates are approximate.' : '.'}`, `கைமுறை திருத்தம் செயலில் உள்ளது (${c.overrides.join(', ')}).`)}`;
    } else {
      $('#overrideWarn').classList.add('hid');
    }
  }

  /* ========================================================================
     TAB 1B: COMPLETE SUMMARY TAB (Rich L/M Icons, Artwork & 360° Life Dossier)
     ======================================================================== */
  function renderSummaryTab() {
    if (!activeChart || !$('#summaryContent')) return;
    $('#summaryContent').innerHTML = SV.renderCompleteSummaryPage(
      activeChart, activePeyarchi, predMode, selYear, selMonth, selDay, dayLoc, buildChartSvg, chartStyle
    );
    $$('[data-sum-act]').forEach((btn) => {
      btn.onclick = () => {
        const act = btn.dataset.sumAct;
        if (act === 'share') openPdfModal('share');
        else if (act === 'print') openPdfModal('print');
        else if (act === 'audio') {
          $('#audioBar').classList.remove('hid');
          audioLang = isPureTamil() ? 'ta' : 'en';
          $$('#audioLangSeg button').forEach((x) => x.classList.toggle('on', x.dataset.al === audioLang));
          playAudioBriefing();
        }
      };
    });
  }

  /* ========================================================================
     TAB 1: HOME (Traffic-Light Dashboard + Year/Month/Day + 14 Life Areas)
     ======================================================================== */
  function renderHome() {
    const c = activeChart, py = activePeyarchi;
    const focusT = getFocusTime();
    const focusJ = E.yearToJd(focusT);
    const dd = E.getDashaAt(c, focusT);
    const findAt = (arr) => arr.find((x) => focusJ >= x.a && focusJ <= x.b) || arr.find((x) => x.status === 'now') || arr[arr.length - 1];
    const curSani = findAt(py.sani);
    const curGuru = findAt(py.guru);
    const curRK = findAt(py.rahuKetu);
    const viewingNow = isViewingToday();
    const ageNow = Math.max(0, Math.floor(focusT - c.tb));
    const focusLabelEn = viewingNow ? 'Right Now' : predMode === 0 ? `for ${selYear} (Age ${ageNow})` : predMode === 1 ? `for ${E.MO[selMonth]} ${selYear}` : `for ${selDay} ${E.MO[selMonth]} ${selYear}`;
    const focusLabelTa = viewingNow ? 'இன்றைய முக்கிய கிரக நிலை' : `${selYear} கிரக நிலை`;

    const summaryCard = (pIdx, titleEn, titleTa, item, extraEn, extraTa) => {
      const per = item.personal;
      return `
      <div class="subcard">
        <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px">
          <div class="row" style="gap:8px;align-items:center">
            ${SV.planetEmblemSvg(pIdx, 40)}
            <div>
              <strong style="display:block;line-height:1.15">${S2(titleEn, titleTa)}</strong>
              ${badgeHtml(per.st, per.st === 'good' ? 'Personal: Strong' : per.st === 'mixed' ? 'Personal: Balanced' : 'Personal: Care', per.st === 'good' ? 'தனிப்பட்ட: சாதகம்' : per.st === 'mixed' ? 'தனிப்பட்ட: சமநிலை' : 'தனிப்பட்ட: கவனம்')}
            </div>
          </div>
          ${SV.scoreGaugeSvg(per.score, 5, per.st)}
        </div>
        <div class="pey-tag ta-only" style="color:var(--acc)">🌐 ${S2(`General · ${E.S[c.MS]} Rasi`, `பொது · ${E.ST[c.MS]} ராசி`)}</div>
        <p style="font-weight:700;margin:0" class="ta-only">${S2(item.info.t, item.info.tt)}</p>
        <p class="mut ta-only" style="font-size:0.82rem">${S2(extraEn, extraTa)}</p>
        <div class="home-per-bar">
          <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:4px">
            <span class="pey-tag" style="color:var(--gold);margin:0">⭐ ${S2(`Personal · ${c.name}`, `தனிப்பட்ட · ${c.name}`)}</span>
            ${starStr(per.score)}
          </div>
          <div class="pey-pills ta-only" style="margin:2px 0">
            <span class="pey-pill">Lagna ${E.ord(per.hLag)}</span>
            <span class="pey-pill">${per.binduLabelEn}</span>
            ${per.moorthi ? `<span class="pey-pill">${per.moorthi.en.split(' (')[0]}</span>` : ''}
          </div>
          <p style="font-size:0.83rem;margin:3px 0 0">${both(per.summaryEn, `${per.verdictEn} — ${item.info.e}`)}</p>
          <p class="lT" style="font-size:0.82rem;margin:2px 0 0">${per.summaryTa}</p>
        </div>
      </div>`;
    };

    $('#homeSummary').innerHTML = `
      <div class="hero-banner hero-cosmos">
        <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:12px;align-items:center">
          <div>
            <span class="eyebrow">✦ PERSONAL CELESTIAL FORECAST ✦</span>
            <h2 style="margin:0">${S2(`Your Cosmic Weather ${focusLabelEn}`, focusLabelTa)}</h2>
            <p class="mut ta-only" style="font-size:0.86rem;margin:6px 0 0">${S2(`${E.OR[dd[0]]} Mahadasha (ends ${E.ym(dd[6])}) · ${E.OR[dd[1]]} Antardasha (${E.ym(dd[3])}–${E.ym(dd[4])})`, `${E.NMT[E.pi(dd[0])]} தசை (${E.ym(dd[6])} வரை) · ${E.NMT[E.pi(dd[1])]} புக்தி`)}</p>
          </div>
          <span class="badge b-gold ta-only" style="background:rgba(10,12,19,0.75);color:#f8dda0">⏳ ${E.OR[dd[0]]} – ${E.OR[dd[1]]} – ${E.OR[dd[2]]}</span>
        </div>
        <div style="margin-top:14px;padding:12px 16px;border-radius:14px;background:rgba(10,12,19,0.62);border:1px solid rgba(232,190,108,0.28);font-size:0.88rem;color:#f5f1e8">
          <div class="lE">${both(
            `${E.OR[dd[0]]} MD / ${E.OR[dd[1]]} AD activates your ${E.ord(c.hs(E.pi(dd[1])))} house (${E.TH[c.hs(E.pi(dd[1])) - 1]}) through ${E.ym(dd[4])}.`,
            `${E.PKP[E.pi(dd[1])]}. Main life focus right now: ${E.TH[c.hs(E.pi(dd[1])) - 1]}.`
          )}</div>
          <p class="lT" style="margin:4px 0 0;color:#f8dda0">உங்கள் <b>${c.hs(E.pi(dd[1]))}ஆம் வீடு</b> (${E.THT[c.hs(E.pi(dd[1])) - 1]}) தொடர்பான பலன்கள் முன்னணியில் இருக்கும்.</p>
        </div>
      </div>
      <div class="grid3">
        ${summaryCard(6, 'Sani / Sade Sati', 'சனி பெயர்ச்சி', curSani, `Saturn in ${E.S[curSani.sign]} (${E.ord(curSani.hMoon)} from Moon) until ${E.dtxt(curSani.b)}`, `சனி ${E.LOC[curSani.sign]} (${curSani.hMoon}ஆம் இடம்) · ${E.dtxt(curSani.b)} வரை`)}
        ${summaryCard(4, 'Guru Peyarchi', 'குரு பெயர்ச்சி', curGuru, `Jupiter in ${E.S[curGuru.sign]} (${E.ord(curGuru.hMoon)} from Moon) until ${E.dtxt(curGuru.b)}`, `குரு ${E.LOC[curGuru.sign]} (${curGuru.hMoon}ஆம் இடம்) · ${E.dtxt(curGuru.b)} வரை`)}
        ${summaryCard(7, 'Rahu–Ketu', 'ராகு–கேது பெயர்ச்சி', curRK, `Rahu in ${E.S[curRK.sign]} (${E.ord(curRK.hMoon)}) · Ketu in ${E.S[curRK.ketuSign]} (${E.ord(curRK.ketuHMoon)}) until ${E.dtxt(curRK.b)}`, `ராகு ${E.LOC[curRK.sign]} (${curRK.hMoon}) · கேது ${E.LOC[curRK.ketuSign]} (${curRK.ketuHMoon}) · ${E.dtxt(curRK.b)} வரை`)}
      </div>`;

    renderPredictions();
    if ($('#homeRemedies')) {
      $('#homeRemedies').innerHTML = SV.renderPeriodRemediesPanel(c, py, predMode, selYear, selMonth, selDay, dayLoc);
    }
    renderAreas();
  }

  function renderPredictions() {
    const c = activeChart;
    const dobYear = parseInt(c.profile.dob.slice(0, 4), 10) || Math.floor(c.tb);
    if ($('#predPeriodBadge')) {
      $('#predPeriodBadge').textContent = predMode === 0
        ? `📅 ${selYear} · Age ${selYear - dobYear}`
        : predMode === 1
        ? `🗓️ ${E.MO[selMonth]} ${selYear}`
        : `🌅 ${selDay} ${E.MO[selMonth]} ${selYear}`;
    }

    if (predMode === 0) renderYearPred();
    else if (predMode === 1) renderMonthPred();
    else renderDayPred();
  }

  function renderYearPred() {
    const c = activeChart, y = selYear;
    const Mscores = [];
    for (let m = 0; m < 12; m++) {
      const t = y + (m + 0.5) / 12;
      Mscores.push(E.metersFor(c, E.posAtYear(t), E.getDashaAt(c, t)));
    }
    const avg = E.MT.map((_, j) => Mscores.reduce((s, r) => s + r[j], 0) / 12);
    const tot = Mscores.map((r) => r.reduce((s, v) => s + v, 0));
    const srt = [...tot.keys()].sort((a, b) => tot[b] - tot[a]);
    const best = srt.slice(0, 2).sort((a, b) => a - b);
    const low = srt.slice(-2).sort((a, b) => a - b);
    const ov = tot.reduce((a, b) => a + b, 0) / 72;
    const ovSt = ov >= 3.5 ? 'good' : ov <= 2.7 ? 'care' : 'mixed';
    const age = Math.floor(y - c.tb);

    // Dasha segments in year
    const segs = [];
    const J0 = E.jd(y, 1, 1, 0), J1 = E.jd(y + 1, 1, 1, 0);
    for (let J = J0; J < J1; J += 6) {
      const t = E.jdToYear(J), d = E.getDashaAt(c, t), k = d.slice(0, 3).join(',');
      if (!segs.length || segs[segs.length - 1].k !== k) segs.push({ k, d, t });
    }

    // Major sign changes in year via binary search
    const evs = [];
    [[6, 'Saturn', 'சனி'], [4, 'Jupiter', 'குரு'], [7, 'Rahu', 'ராகு']].forEach(([ix, en, ta]) => {
      const tr = E.findSignTransits(ix, J0, J1, 3);
      tr.slice(1).forEach((v) => {
        evs.push([v.a, `${en} enters ${E.S[v.s]} (${E.ord(c.hm(v.s))} from Moon, ${E.ord(c.hl(v.s))} from Lagna)`, `${ta} ${E.DAT[v.s]} பெயர்ச்சி (ராசிக்கு ${c.hm(v.s)}ஆம் இடம்)`]);
      });
    });
    evs.sort((a, b) => a[0] - b[0]);

    $('#predBody').innerHTML = `
      <div class="row" style="justify-content:space-between;flex-wrap:wrap;margin-bottom:8px">
        <h3 style="margin:0">${y} ${age >= 0 ? `(Age ${age}–${age + 1})` : ''}</h3>
        ${badgeHtml(ovSt, ovSt === 'good' ? 'Supportive Year' : ovSt === 'mixed' ? 'Mixed Year' : 'Careful Year', ovSt === 'good' ? 'சாதகமான ஆண்டு' : ovSt === 'mixed' ? 'கலப்பு ஆண்டு' : 'கவனமான ஆண்டு')}
      </div>
      ${L2(
        `<p>Best months: <b>${best.map((m) => E.MO[m]).join(', ')}</b>. Take extra care in: <b>${low.map((m) => E.MO[m]).join(', ')}</b>.</p>`,
        `<p>சிறந்த மாதங்கள்: <b>${best.map((m) => E.MOT[m]).join(', ')}</b>. கவனம் தேவை: <b>${low.map((m) => E.MOT[m]).join(', ')}</b>.</p>`
      )}
      <div class="grid2" style="margin-top:10px">
        <div class="subcard">
          <strong>${S2('Life Areas Outlook', 'வாழ்க்கை துறை மதிப்பீடு')}</strong>
          <div class="mt">${avg.map((v, j) => `<span>${E.AIC[j]} ${E.MT[j]}</span><u style="--v:${v.toFixed(1)}"></u>`).join('')}</div>
        </div>
        <div class="subcard ta-only">
          <strong>${S2('Dasha Periods in ' + y, y + ' தசா புக்திகள்')}</strong>
          <ul class="tl-list">${segs.slice(0, 6).map((s) => `<li><b>${E.ym(s.t)}</b>: ${E.OR[s.d[0]]} – ${E.OR[s.d[1]]} – ${E.OR[s.d[2]]}</li>`).join('')}</ul>
        </div>
      </div>
      ${evs.length ? `<div class="subcard ta-only" style="margin-top:10px"><strong>${S2('Major Planetary Sign Changes in ' + y, y + ' முக்கிய பெயர்ச்சிகள்')}</strong><ul class="tl-list">${evs.map((e) => `<li><b>${E.dtxt(e[0])}</b>: ${S2(e[1], e[2])}</li>`).join('')}</ul></div>` : ''}`;
  }

  function renderMonthPred() {
    const c = activeChart, t = selYear + (selMonth + 0.5) / 12;
    const P = E.posAtYear(t), dd = E.getDashaAt(c, t);
    const mt = E.metersFor(c, P, dd);
    const sS = E.sg(P.sat), jS = E.sg(P.jup), rS = E.sg(P.rah), kS = E.sg(P.ket);
    const sInfo = M.SANI_INFO[c.hm(sS) - 1], gInfo = M.GURU_INFO[c.hm(jS) - 1], rkInfo = M.RK_INFO[c.hm(rS) - 1];

    // Find Chandrashtama days (Moon in 8th from Janma Rasi) in this month
    const daysInMonth = new Date(selYear, selMonth + 1, 0).getDate();
    const chandraDays = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = E.dayScoresFor(c, selYear, selMonth, d, dayLoc.lat, dayLoc.lon, dayLoc.tz);
      if (ds.h === 8) chandraDays.push(d);
    }

    $('#predBody').innerHTML = `
      <h3 style="margin-top:0">${E.MO[selMonth]} ${selYear} · ${E.MOT[selMonth]} ${selYear}</h3>
      <p class="mut">${E.OR[dd[0]]} Dasha · ${E.OR[dd[1]]} Antardasha · ${E.OR[dd[2]]} Pratyantar</p>
      ${chandraDays.length ? `<div class="subcard" style="margin-top:8px;border-left:3.5px solid var(--care);background:var(--care-bg)">
        <strong>⚠️ ${S2('Chandrashtama Days This Month', 'இந்த மாத சந்திராஷ்டம நாட்கள்')}</strong>:
        <b>${chandraDays.map((d) => `${d} ${E.MO[selMonth]}`).join(', ')}</b>
        <span class="mut" style="display:block;font-size:0.82rem">${S2('Moon transits the 8th sign from your Janma Rasi — keep routines calm and postpone major new launches or heated talks.', 'சந்திரன் உங்கள் ராசிக்கு 8ல் சஞ்சரிக்கும் நாட்கள் — முக்கிய புதிய தொடக்கங்கள் மற்றும் அவசர முடிவுகளைத் தவிர்க்கவும்.')}</span>
      </div>` : ''}
      <div class="grid2" style="margin-top:10px">
        <div class="subcard">
          <strong>${S2('Monthly Area Meters', 'மாதாந்திர மதிப்பீடு')}</strong>
          <div class="mt">${mt.map((v, j) => `<span>${E.AIC[j]} ${E.MT[j]}</span><u style="--v:${v}"></u>`).join('')}</div>
        </div>
        <div class="subcard">
          <strong>${S2('Transits from Moon Sign', 'ராசியிலிருந்து கோச்சாரம்')}</strong>
          <p>⛓️ <b>Saturn (${E.S[sS]}, ${E.ord(c.hm(sS))} Moon · ${E.ord(c.hl(sS))} Lagna):</b> ${S2(sInfo.t, sInfo.tt)}</p>
          <p>🪔 <b>Jupiter (${E.S[jS]}, ${E.ord(c.hm(jS))} Moon · ${E.ord(c.hl(jS))} Lagna):</b> ${S2(gInfo.t, gInfo.tt)}</p>
          <p>🌑 <b>Rahu/Ketu (${E.S[rS]}/${E.S[kS]}):</b> ${S2(rkInfo.t, rkInfo.tt)}</p>
        </div>
      </div>`;
  }

  function renderDayPred() {
    const c = activeChart, y = selYear, m = selMonth;
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    selDay = Math.max(1, Math.min(daysInMonth, selDay));
    const d = selDay;
    const wd = new Date(Date.UTC(y, m, d)).getUTCDay();
    const st = E.sunTimes(y, m, d, dayLoc.lat, dayLoc.lon, dayLoc.tz);
    const ds = E.dayScoresFor(c, y, m, d, dayLoc.lat, dayLoc.lon, dayLoc.tz);

    // Month mini calendar
    const firstWd = new Date(Date.UTC(y, m, 1)).getUTCDay();
    let calHtml = '<div class="cal7">' + E.WD3.map((x) => `<b>${x}</b>`).join('');
    for (let i = 0; i < firstWd; i++) calHtml += '<span></span>';
    for (let i = 1; i <= daysInMonth; i++) {
      const s = E.dayScoresFor(c, y, m, i, dayLoc.lat, dayLoc.lon, dayLoc.tz);
      const ti = Math.floor(s.el / 12);
      const mk = ti === 14 ? '🌕' : ti === 29 ? '🌑' : ti % 15 === 10 ? 'Ek' : '';
      const tc = s.tone >= 4 ? 't-good' : s.tone <= 2 ? 't-care' : '';
      const cellMark = s.h === 8 ? '⚠️' : (mk || `<span class="sf">★</span>${s.tone}`);
      calHtml += `<button type="button" data-day="${i}" class="${i === d ? 'on ' : ''}${tc}"><b>${i}</b><small>${cellMark}</small></button>`;
    }
    calHtml += '</div>';

    if (!st) {
      $('#predBody').innerHTML = calHtml + `<p class="mut">Sun does not rise/set normally at this latitude on this date.</p>`;
      return;
    }

    const rJ = ds.J0 + st.rise / 1440;
    const L = E.sky(rJ).L;
    const dl = st.set - st.rise;
    const nd = new Date(Date.UTC(y, m, d + 1));
    const s2 = E.sunTimes(nd.getUTCFullYear(), nd.getUTCMonth(), nd.getUTCDate(), dayLoc.lat, dayLoc.lon, dayLoc.tz);
    const nr = 1440 + (s2 ? s2.rise : st.rise);
    const rng = (a, b) => E.fmtTimeMin(a) + ' – ' + E.fmtTimeMin(b);
    const part = (p) => [st.rise + (p - 1) * dl / 8, st.rise + p * dl / 8];
    const rk = part(E.RK[wd]), yg = part(E.YG[wd]), gk = part(E.GK[wd]);
    const ab = [st.rise + 7 * dl / 15, st.rise + 8 * dl / 15], bm = [st.rise - 96, st.rise - 48];

    const ti = Math.floor(E.mod(L[1] - L[0]) / 12);
    const nk = Math.floor(L[1] / (360 / 27));
    const yo = Math.floor(E.mod(L[0] + L[1]) / (360 / 27));
    const kr = Math.floor(E.mod(L[1] - L[0]) / 6);
    const tiNm = ti % 15 === 14 ? (ti === 14 ? 'Purnima' : 'Amavasya') : E.TN[ti % 15];
    const tiTa = ti % 15 === 14 ? (ti === 14 ? 'பௌர்ணமி' : 'அமாவாசை') : E.TNT[ti % 15];
    const krNm = kr === 0 ? 'Kimstughna' : kr >= 57 ? ['Shakuni', 'Chatushpada', 'Naga'][kr - 57] : E.KR[(kr - 1) % 7];

    // 24 Horas
    const horas = [];
    for (let i = 0; i < 24; i++) {
      const dl2 = dl / 12, nl = (nr - st.set) / 12;
      const lord = E.HO[(E.HST[wd] + i) % 7];
      const s = i < 12 ? st.rise + i * dl2 : st.set + (i - 12) * nl;
      horas.push({ lord, s, e: s + (i < 12 ? dl2 : nl) });
    }
    const ov = (a, b, w) => Math.max(0, Math.min(b, w[1]) - Math.max(a, w[0])) / (b - a);
    const badH = (h) => [rk, yg, gk].some((w) => ov(h.s, h.e, w) > 0.5);
    const bestH = horas.filter((h) => E.GOODH.includes(h.lord) && !badH(h)).slice(0, 5);
    const pc = (x) => ((x - st.rise) / (nr - st.rise) * 100).toFixed(2);
    const seg = (a, b, col, ttl) => `<i style="left:${pc(a)}%;width:${((b - a) / (nr - st.rise) * 100).toFixed(2)}%;background:${col}" title="${ttl}"></i>`;

    const toneSt = ds.tone >= 4 ? 'good' : ds.tone <= 2 ? 'care' : 'mixed';

    $('#predBody').innerHTML = `
      <div class="row" style="justify-content:space-between;flex-wrap:wrap;margin-bottom:6px">
        <h3 style="margin:0">${E.WDN[wd]}, ${d} ${E.MO[m]} ${y} (${dayLoc.label}, UTC${dayLoc.tz >= 0 ? '+' : ''}${dayLoc.tz})</h3>
        ${badgeHtml(toneSt, starStr(ds.tone) + (toneSt === 'good' ? ' Good Day' : toneSt === 'mixed' ? ' Mixed Day' : ' Careful Day'), toneSt === 'good' ? 'நல்ல நாள்' : toneSt === 'mixed' ? 'கலப்பு நாள்' : 'கவன நாள்')}
      </div>
      <div class="grid2">
        <div class="subcard">
          <strong>${S2('Daily Panchang & Sunrise', 'தினசரி பஞ்சாங்கம்')}</strong>
          <p>🌅 <b>Sunrise:</b> ${E.fmtTimeMin(st.rise)} · 🌇 <b>Sunset:</b> ${E.fmtTimeMin(st.set)}</p>
          <p>🌙 <b>Tithi:</b> ${ti < 15 ? 'Shukla' : 'Krishna'} ${tiNm} (${tiTa})</p>
          <p>⭐ <b>Nakshatra:</b> ${E.NK[nk]} (${E.NKT[nk]}) · <b>Yoga:</b> ${E.YN[yo]} · <b>Karana:</b> ${krNm}</p>
          <p>🛡️ <b>Chandra Bala:</b> ${E.ord(ds.h)} from Moon (${ds.cb > 0 ? 'Favourable' : ds.h === 8 ? 'Chandrashtama — avoid new starts' : 'Routine'})</p>
          <p>✨ <b>Tara Bala:</b> ${E.TARAE[ds.tb]} (${E.TARAT[ds.tb]}) — ${S2(E.TARAM[ds.tb][0], E.TARAM[ds.tb][1])}</p>
        </div>
        <div class="subcard">
          <strong>${S2('Auspicious & Avoid Timings', 'நல்ல நேரம் & தவிர்க்க வேண்டியவை')}</strong>
          <p>🔴 <b>Rahu Kalam:</b> ${rng(rk[0], rk[1])}</p>
          <p>🟠 <b>Yamagandam:</b> ${rng(yg[0], yg[1])}</p>
          <p>🟣 <b>Gulika:</b> ${rng(gk[0], gk[1])}</p>
          <p>🟢 <b>Abhijit Muhurta:</b> ${rng(ab[0], ab[1])}${wd === 3 ? ' (avoid on Wed)' : ''}</p>
          <p>🌅 <b>Brahma Muhurta:</b> ${rng(bm[0], bm[1])}</p>
        </div>
      </div>
      <div class="subcard" style="margin-top:10px">
        <strong>${S2('24-Hour Planetary Hora Timeline & Best Windows', 'ஹோரை கால அட்டவணை & சிறந்த நேரங்கள்')}</strong>
        <div class="tl24">
          <div class="r1">${horas.map((h) => seg(h.s, h.e, E.GOODH.includes(h.lord) ? 'var(--good)' : h.lord === 0 ? 'var(--gold)' : 'var(--care)', E.NM[h.lord] + ' hora ' + rng(h.s, h.e))).join('')}</div>
          <div class="r2">${seg(rk[0], rk[1], '#c2333e', 'Rahu Kalam')}${seg(yg[0], yg[1], '#d98218', 'Yamagandam')}${seg(gk[0], gk[1], '#7b5cd6', 'Gulika')}${seg(ab[0], ab[1], '#16804b', 'Abhijit')}</div>
          <div class="r3"><span>${E.fmtTimeMin(st.rise)}</span><span>${E.fmtTimeMin(st.set)}</span><span>${E.fmtTimeMin(nr)}</span></div>
        </div>
        <ul class="tl-list">${bestH.map((h) => `<li class="st-good"><b>${rng(h.s, h.e)}</b> — ${E.NM[h.lord]} Hora: ${S2(E.HGO[h.lord][0], E.HGO[h.lord][1])}</li>`).join('')}</ul>
        <div class="row" style="margin-top:8px;flex-wrap:wrap">
          <button type="button" class="pill-btn" id="dlIcsMonth">📆 ${S2('Download This Month (.ics)', 'இந்த மாதம் (.ics)')}</button>
        </div>
      </div>
      <h4 style="margin:12px 0 4px">${S2('Tap Any Day in ' + E.MO[m] + ' ' + y, E.MOT[m] + ' ' + y + ' நாளைத் தேர்ந்தெடுக்கவும்')}</h4>
      ${calHtml}`;

    $$('#predBody button[data-day]').forEach((b) => {
      b.onclick = () => { selDay = +b.dataset.day; onPeriodChanged(); };
    });
    if ($('#dlIcsMonth')) $('#dlIcsMonth').onclick = () => downloadMonthIcs(y, m);
  }

  function downloadMonthIcs(y, m) {
    const c = activeChart, n = new Date(y, m + 1, 0).getDate();
    const p2 = (x) => String(x).padStart(2, '0');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Jathaka3D//PWA//EN', `X-WR-CALNAME:${c.name} Jathaka`];
    const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    for (let d = 1; d <= n; d++) {
      const s = E.dayScoresFor(c, y, m, d, dayLoc.lat, dayLoc.lon, dayLoc.tz);
      const nx = new Date(Date.UTC(y, m, d + 1));
      const a = `${y}${p2(m + 1)}${p2(d)}`, b = `${nx.getUTCFullYear()}${p2(nx.getUTCMonth() + 1)}${p2(nx.getUTCDate())}`;
      lines.push('BEGIN:VEVENT', `UID:j3d-${a}-${c.id}@local`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${a}`, `DTEND;VALUE=DATE:${b}`,
        `SUMMARY:${plainStars(s.tone)} Jathaka Day`,
        `DESCRIPTION:Moon in ${E.S[s.ms]} (${E.NK[s.nk]}). Chandra Bala house ${s.h}. Tara: ${E.TARAE[s.tb]}.`,
        'END:VEVENT');
    }
    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${c.name.replace(/[^a-z0-9]/gi, '_')}_${y}_${p2(m + 1)}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ---------- 14 Life Areas ---------- */
  function natalAreaScore(chart, houses, karakas) {
    let sum = 0, wt = 0;
    houses.forEach((h, i) => {
      const w = i === 0 ? 2 : 1;
      const L = E.RS[(chart.LS + h - 1) % 12];
      const lh = chart.hs(L), dg = E.dignityOf(L, chart.L[L]);
      const v = E.DV[dg[2]] + ([1, 4, 5, 7, 9, 10].includes(lh) ? 0.5 : ([6, 8, 12].includes(lh) && ![6, 8, 12].includes(h)) ? -0.5 : 0);
      sum += v * w; wt += w;
    });
    karakas.forEach((p) => {
      if (p < 7) {
        const dg = E.dignityOf(p, chart.L[p]);
        sum += (E.DV[dg[2]] - (chart.comb[p] ? 0.5 : 0)) * 1.5;
        wt += 1.5;
      }
    });
    return Math.max(1, Math.min(5, Math.round(3 + (sum / (wt || 1)) * 2)));
  }

  function renderAreas() {
    const c = activeChart;
    $('#areaCarousel').innerHTML = AREAS.map((a, i) => {
      const ns = natalAreaScore(c, a[3], a[4]);
      return `<button type="button" class="ac${i === selArea ? ' on' : ''}" data-ai="${i}"><i>${a[0]}</i><b>${a[1]}</b><span>${a[2]}</span><em>${starStr(ns)}</em></button>`;
    }).join('');
    $$('#areaCarousel .ac').forEach((b) => {
      b.onclick = () => { selArea = +b.dataset.ai; renderAreas(); };
    });
    renderAreaDetail();
  }

  function renderAreaDetail() {
    const c = activeChart, a = AREAS[selArea];
    const t = predMode === 0 ? selYear + 0.5 : selYear + (selMonth + 0.5) / 12;
    const P = E.posAtYear(t), dd = E.getDashaAt(c, t);
    const ns = natalAreaScore(c, a[3], a[4]);
    const hj = c.hl(E.sg(P.jup)), js = [hj, (hj + 3) % 12 + 1, (hj + 5) % 12 + 1, (hj + 7) % 12 + 1];
    const hsSat = c.hl(E.sg(P.sat));
    let ps = 3;
    if (a[3].some((h) => js.includes(h))) ps += 1;
    if (a[3].includes(hsSat)) ps -= 1;
    const adP = E.pi(dd[1]);
    if (a[3].includes(c.hs(adP)) || (adP < 7 && c.lordsOf(adP).some((h) => a[3].includes(h)))) ps += 1;
    ps = Math.max(1, Math.min(5, ps));
    const st = ps >= 4 ? 'good' : ps <= 2 ? 'care' : 'mixed';

    $('#areaDetail').innerHTML = `
      <div class="subcard">
        <div class="row" style="justify-content:space-between;flex-wrap:wrap">
          <h3 style="margin:0">${a[0]} ${S2(a[1], a[2])}</h3>
          ${badgeHtml(st, `Period ${starStr(ps)}`, `இந்த காலம் ${starStr(ps)}`)}
        </div>
        <div class="lE">${both(
          `Natal Rating ${starStr(ns)} · Key Houses: ${a[3].map(E.ord).join(', ')} · Karakas: ${a[4].map((p) => E.NM[p]).join(', ')}.`,
          `${a[5]} Practical advice: ${a[7]}`
        )}</div>
        ${L2('', `<p>${a[6]}</p><p><b>பிறப்பு பலம்:</b> ${starStr(ns)} <span class="ta-only">(முக்கிய வீடுகள்: ${a[3].map(E.ordT).join(', ')}; காரகர்: ${a[4].map((p) => E.NMT[p]).join(', ')})</span>.</p><p><b>நடைமுறை ஆலோசனை:</b> ${a[8]}</p>`)}
      </div>`;
  }

  /* ========================================================================
     TAB 2: CHART (SVG South/North, D1/Chandra/D9/D10, Panchang, Table, Yogas)
     ======================================================================== */
  function renderChartTab() {
    const c = activeChart;
    const vNames = ['Rasi (D1) — Birth Chart', 'Chandra Lagna — Moon Chart', 'Navamsa (D9) — Marriage & Dharma', 'Dasamsa (D10) — Career & Status'];
    const vGuides = [
      [
        '<b>What Rasi (D1) is for:</b> Your primary birth map — a snapshot of the exact sky when you were born. <b>Why it is useful:</b> Like the main blueprint of a home, every prediction starts here. <b>What you can understand:</b> Your core personality (Gold = Lagna), emotional nature (Moon), natural talents, and which life areas carry the strongest planetary focus.',
        '<b>ராசி (D1) கட்டம் எதற்கு:</b> நீங்கள் பிறந்த நேரத்தில் வானில் கிரகங்கள் இருந்த அடிப்படை வரைபடம். <b>பயன்:</b> ஒரு வீட்டின் முக்கிய வரைபடம் போல் அனைத்து பலன்களுக்கும் இதுவே அடிப்படை. <b>புரிந்துகொள்வது:</b> உங்கள் இயல்பு (லக்னம்), மனநிலை (சந்திரன்), வாழ்க்கை பலம் மற்றும் முக்கிய துறைகள்.'
      ],
      [
        '<b>What Chandra (Moon Chart) is for:</b> Your birth chart viewed from your Moon sign as the 1st house. <b>Why it is useful:</b> Shows how you <i>actually feel and experience</i> life inside, and is the chart used for yearly transits (Sani/Guru Peyarchi). <b>What you can understand:</b> Emotional peace, relationship comfort, and why certain transit years feel smooth or demanding.',
        '<b>சந்திரன் கட்டம் எதற்கு:</b> உங்கள் ராசியை 1ஆம் வீடாக வைத்துப் பார்க்கும் கட்டம். <b>பயன்:</b> உங்கள் மன உணர்வுகளையும், சனி / குரு பெயர்ச்சி பலன்களையும் புரிந்துகொள்ள உதவும். <b>புரிந்துகொள்வது:</b> மன அமைதி, உறவு இணக்கம் மற்றும் கோச்சார அனுபவம்.'
      ],
      [
        '<b>What Navamsa (D9) is for:</b> A zoomed-in 1/9th division of your birth chart — the second most important chart in South Indian astrology. <b>Why it is useful:</b> Reveals the <i>hidden inner strength</i> of each planet (like checking the fruit of a tree, not just its leaves). <b>What you can understand:</b> Marriage harmony, life partner qualities, inner dharma, and how reliably a planet delivers results over time.',
        '<b>நவாம்சம் (D9) கட்டம் எதற்கு:</b> ராசியை 9 பிரிவுகளாக ஆழமாகக் காட்டும் மிக முக்கிய பிரிவு கட்டம். <b>பயன்:</b> ஒரு கிரகத்தின் உண்மையான உள்பலத்தையும், திருமண வாழ்க்கையின் தன்மையையும் அறிய உதவும். <b>புரிந்துகொள்வது:</b> திருமண இணக்கம், வாழ்க்கைத் துணை இயல்பு மற்றும் நீண்டகால பலன்.'
      ],
      [
        '<b>What Dasamsa (D10) is for:</b> A specialized 1/10th chart focused purely on work, profession, and public standing. <b>Why it is useful:</b> Separates your career potential from general life themes. <b>What you can understand:</b> Suitable professions, job vs. business inclination, leadership rise, recognition, and career turning points.',
        '<b>தசாம்சம் (D10) கட்டம் எதற்கு:</b> வேலை, தொழில் மற்றும் சமுதாய அந்தஸ்துக்காக மட்டும் பார்க்கப்படும் சிறப்பு கட்டம். <b>பயன்:</b> உங்கள் தொழில் வளர்ச்சி மற்றும் முன்னேற்றத்தைத் தெளிவாக அறிய உதவும். <b>புரிந்துகொள்வது:</b> உகந்த துறை, பதவி உயர்வு, வணிக திறன் மற்றும் கௌரவம்.'
      ]
    ];
    if ($('#chartVarGuide')) {
      $('#chartVarGuide').innerHTML = S2(vGuides[chartVar][0], vGuides[chartVar][1]);
    }
    $('#chartHeading').textContent = (chartStyle ? 'North Indian · ' : 'South Indian · ') + vNames[chartVar];
    $('#chartSvgBox').innerHTML = buildChartSvg(c, chartStyle, chartVar);
    $('#chartLegend').textContent = '* = Retrograde (வக்ரம்) · Gold = Lagna · Violet = Moon Rasi';

    // Planet chips
    $('#planetChips').innerHTML = `<button type="button" class="cp on" data-pi="-1"><small>Lagna</small><b>${E.S[c.LS]} ${E.fmtDeg(c.lag)}</b></button>` +
      c.L.map((l, i) => `<button type="button" class="cp" data-pi="${i}"><small>${E.NM[i]} · ${E.NMT[i]}</small><b>${E.S[E.sg(l)]} ${E.fmtDeg(l)}${c.rt[i] ? '*' : ''}</b></button>`).join('');
    $$('#planetChips .cp').forEach((b) => {
      b.onclick = () => {
        $$('#planetChips .cp').forEach((x) => x.classList.toggle('on', x === b));
        renderPlanetExplain(+b.dataset.pi);
      };
    });
    renderPlanetExplain(-1);

    // Real-Sunrise Birth Panchang
    const p = c.panchang;
    $('#panchangChips').innerHTML = [
      ['Vara (Weekday)', `${E.VR[p.varaIdx][0]} · ${E.VR[p.varaIdx][2]}`, `${E.VR[p.varaIdx][1]} · Sunrise ${p.sunriseText}${p.beforeSunrise ? ' (born before sunrise → previous Vedic day)' : ''}`],
      ['Tithi', `${p.pakshaEn} ${p.tithiName}`, `${p.pakshaTa} ${p.tithiTa}`],
      ['Nakshatra', `${p.nakName} · ${p.nakTa}`, `Pada ${c.pada} · Lord ${p.nakLord}`],
      ['Yoga', p.yogaName, 'Sun + Moon longitude'],
      ['Karana', p.karanaName, 'Half Tithi']
    ].map(([k, v, s]) => `<div class="cp"><small>${k}</small><b>${v}</b><small>${s}</small></div>`).join('');

    // Planet table
    $('#planetTable').innerHTML = `<thead><tr><th>Graha</th><th>Sign &amp; House</th><th>Degree</th><th>Nakshatra, Pada</th><th>Dignity</th><th>Flags</th><th>Rules</th></tr></thead><tbody>` +
      c.L.map((l, i) => {
        const u = 360 / 27, nk = Math.floor(l / u), pd = Math.floor((l - nk * u) / (u / 4)) + 1;
        const dg = E.dignityOf(i, l), lr = i < 7 ? c.lordsOf(i) : [];
        const fl = [c.rt[i] ? 'Retrograde' : '', c.comb[i] ? 'Combust' : ''].filter(Boolean).join(', ') || '—';
        return `<tr><td><b>${E.PICO[i]} ${E.NM[i]}</b> · ${E.NMT[i]}</td><td>${E.S[E.sg(l)]}, House ${c.hs(i)}</td><td>${E.fmtDeg(l)}</td><td>${E.NK[nk]} (${pd})</td><td>${dg[0]} · ${dg[1]}</td><td>${fl}</td><td>${lr.length ? lr.map(E.ord).join(', ') : '—'}</td></tr>`;
      }).join('') + '</tbody>';

    // Yogas & Doshas
    $('#yogasGrid').innerHTML = c.yogas.length
      ? c.yogas.map(([k, why]) => `<div class="subcard"><h3 style="margin:0 0 4px">✨ ${S2(E.YT[k][0], E.YT[k][1])}</h3><div class="lE">${both(why, E.YT[k][2])}</div><p class="lT" style="margin:4px 0 0">${E.YT[k][3]}</p></div>`).join('')
      : `<div class="subcard"><p>No major classical Yogas matched the standard checklist; subtle planetary yogas may still exist.</p></div>`;

    // Personal Jyotish Essentials & Jaimini Chara Karakas
    const es = c.essentials;
    if ($('#essentialsGrid')) {
      $('#essentialsGrid').innerHTML = `
        <div class="subcard">
          <h3 style="margin:0 0 6px">🧭 ${S2('Jaimini Chara Karakas (Soul & Life Drivers)', 'ஜைமினி சர காரகர்கள்')}</h3>
          <p><b>Atmakaraka (Soul Planet):</b> ${E.PICO[es.ak]} ${E.NM[es.ak]} (${E.NMT[es.ak]}) — ${E.fmtDeg(c.L[es.ak])} in ${E.S[E.sg(c.L[es.ak])]}</p>
          <p><b>Amatyakaraka (Career Planet):</b> ${E.PICO[es.amk]} ${E.NM[es.amk]} (${E.NMT[es.amk]}) — ${E.fmtDeg(c.L[es.amk])} in ${E.S[E.sg(c.L[es.amk])]}</p>
          <p><b>Darakaraka (Spouse/Partner):</b> ${E.PICO[es.dk]} ${E.NM[es.dk]} (${E.NMT[es.dk]}) — ${E.fmtDeg(c.L[es.dk])} in ${E.S[E.sg(c.L[es.dk])]}</p>
          <p><b>Lagna Lord &amp; Yogakaraka:</b> ${E.NM[es.lagLord]} (${E.NMT[es.lagLord]})${es.yk >= 0 ? ` · <b>Yogakaraka:</b> ${E.NM[es.yk]} (${E.NMT[es.yk]})` : ''}</p>
        </div>
        <div class="subcard">
          <h3 style="margin:0 0 6px">💎 ${S2('Personal Lucky Profile (For Your Lagna)', 'உங்கள் லக்ன அதிர்ஷ்ட விவரங்கள்')}</h3>
          <p><b>Favourable Days:</b> ${S2(es.daysEn.join(', '), es.daysTa.join(', '))}</p>
          <p><b>Lucky Colours:</b> ${S2(es.coloursEn.join(' · '), es.coloursTa.join(' · '))}</p>
          <p><b>Lucky Numbers:</b> ${es.luckyNums.join(', ')}</p>
          <p><b>Guiding Deity:</b> ${S2(es.deityEn, es.deityTa)}</p>
          <p><b>Traditional Ratna (Gem):</b> ${S2(es.gemEn, es.gemTa)} <small class="mut">(Always verify with a Jyotishi before wearing)</small></p>
          <p><b>Strongest Sign (SAV):</b> ${E.S[es.topSign.s]} (${E.ord(es.topSign.h)} house · ${es.topSign.pts} bindus)</p>
        </div>`;
    }

    // Personal Ashtakavarga Strength (SAV 12-Sign Bars + BAV Table)
    const av = c.ashtakavarga;
    if ($('#ashtakavargaBox')) {
      const savCards = Array.from({ length: 12 }, (_, hi) => {
        const s = (c.LS + hi) % 12;
        const pts = av.sav[s];
        const cls = pts >= 30 ? 'sav-hi' : pts < 25 ? 'sav-lo' : '';
        const pct = Math.min(100, Math.round((pts / 44) * 100));
        return `<div class="sav-row ${cls}">
          <div class="row" style="justify-content:space-between">
            <b>H${hi + 1} · ${E.S[s]} (${E.ST[s]})</b>
            <span><b>${pts}</b> <small class="mut">${pts >= 30 ? 'Strong' : pts < 25 ? 'Care' : 'Avg'}</small></span>
          </div>
          <div class="sav-bar-bg"><div class="sav-bar-fill" style="width:${pct}%"></div></div>
        </div>`;
      }).join('');
      const bavTable = `<details class="drawer ta-only" style="margin-top:8px">
        <summary>📋 ${S2('View Full Bhinna Ashtakavarga (BAV) Table by Planet', 'கிரக வாரியான பின்ன அஷ்டகவர்க்க அட்டவணை')}</summary>
        <div class="tbl-wrap" style="margin-top:8px"><table class="jt">
          <thead><tr><th>Graha</th>${E.S.map((s) => `<th>${s.slice(0, 3)}</th>`).join('')}<th>Total</th></tr></thead>
          <tbody>
            ${av.bav.map((row, pIdx) => `<tr><td><b>${E.NM[pIdx]}</b></td>${row.map((v) => `<td${v >= 5 ? ' style="color:var(--good);font-weight:700"' : v <= 2 ? ' style="color:var(--care)"' : ''}>${v}</td>`).join('')}<td><b>${row.reduce((a, b) => a + b, 0)}</b></td></tr>`).join('')}
            <tr style="background:var(--gold-soft)"><td><b>SAV</b></td>${av.sav.map((v) => `<td><b>${v}</b></td>`).join('')}<td><b>${av.total}</b></td></tr>
          </tbody>
        </table></div>
      </details>`;
      $('#ashtakavargaBox').innerHTML = `<div class="sav-grid">${savCards}</div>${bavTable}`;
    }
  }

  function renderPlanetExplain(idx) {
    const c = activeChart;
    if (idx < 0) {
      const nk = Math.floor(c.lag / (360 / 27));
      $('#planetExplain').innerHTML = `
        <h3 style="margin:0 0 4px">🌅 Lagna: ${E.S[c.LS]} ${E.fmtDeg(c.lag)} (${E.ST[c.LS]})</h3>
        <p>${both(`Rising sign in ${E.NK[nk]} (Lord ${E.OR[nk % 9]}). Ruled by ${E.NM[E.RS[c.LS]]}. Sets House 1.`, `Your core personality, physical vitality and starting point of all 12 houses.`)}</p>
        ${L2('', `<p>லக்னம்: ${E.ST[c.LS]}, ${E.NKT[nk]} நட்சத்திரம், அதிபதி ${E.NMT[E.RS[c.LS]]}.</p>`)}`;
      return;
    }
    const l = c.L[idx], h = c.hs(idx), s = E.sg(l), u = 360 / 27;
    const nk = Math.floor(l / u), pd = Math.floor((l - nk * u) / (u / 4)) + 1;
    const dg = E.dignityOf(idx, l), lr = idx < 7 ? c.lordsOf(idx) : [];
    const px = E.PX[idx];
    $('#planetExplain').innerHTML = `
      <h3 style="margin:0 0 4px">${E.PICO[idx]} ${E.NM[idx]} (${E.NMT[idx]}) in ${E.S[s]} ${E.fmtDeg(l)}</h3>
      <p>${both(`House ${h} (${E.TH[h - 1]}). ${idx < 7 ? `Rules ${lr.map(E.ord).join(' & ')} house. Dignity: ${dg[0]}.` : 'Shadow node.'} Nakshatra ${E.NK[nk]} Pada ${pd}.`, `${E.PKP[idx]}. Active around ${E.TH[h - 1]}.`)}</p>
      ${L2(`<p class="mut"><b>Precaution:</b> ${px.pre[0]}</p>`, `<p>${E.NMT[idx]} ${E.LOC[s]}, ${h}ஆம் வீடு (${dg[1]}), ${E.NKT[nk]} பாதம் ${pd}. <b>கவனம்:</b> ${px.pre[1]}</p>`)}`;
  }

  /* ========================================================================
     TAB 3: PEYARCHI (Sade Sati/Sani, Guru, Rahu-Ketu — 100 Years from DOB)
     ======================================================================== */
  function renderRemedyDrawer(planetIdx, transit, isOpen = true) {
    const c = activeChart;
    const periodLabel = predMode === 0 ? `${selYear}` : predMode === 1 ? `${E.MO[selMonth]} ${selYear}` : `${selDay} ${E.MO[selMonth]} ${selYear}`;
    const periodLabelTa = predMode === 0 ? `${selYear}` : predMode === 1 ? `${E.MOT[selMonth]} ${selYear}` : `${selDay} ${E.MOT[selMonth]} ${selYear}`;
    const ctx = transit ? {
      priority: transit.personal.st === 'care' ? 'high' : transit.personal.st === 'mixed' ? 'medium' : 'good',
      subtitle: `${periodLabel} · ${E.S[transit.sign]} (${E.ord(transit.hMoon)} Moon · ${E.ord(transit.hLag)} Lagna) · ${transit.personal.binduLabelEn}`,
      subtitleTa: `${periodLabelTa} · ${E.ST[transit.sign]} (ராசிக்கு ${transit.hMoon}ஆம் · லக்னத்திற்கு ${transit.hLag}ஆம்) · ${transit.personal.binduLabelTa}`,
      reasonEn: `For your ${periodLabel} Focus Period, ${E.NM[planetIdx]} activates your ${E.ord(transit.hLag)} Lagna house (${E.TH[transit.hLag - 1]}) — ${transit.personal.verdictEn}.`,
      reasonTa: `${periodLabelTa} காலத்தில் ${E.NMT[planetIdx]} உங்கள் ${transit.hLag}ஆம் லக்ன வீட்டை (${E.THT[transit.hLag - 1]}) இயக்குகிறார் — ${transit.personal.verdictTa}.`,
      extraPreEn: `Stay attentive around ${E.TH[transit.hLag - 1]} during ${transit.personal.mdName}–${transit.personal.adName} Dasha.`,
      extraPreTa: `${transit.personal.mdTa}–${transit.personal.adTa} காலத்தில் ${E.THT[transit.hLag - 1]} விஷயங்களில் கவனம் தேவை.`
    } : {};
    return `<details class="drawer"${isOpen ? ' open' : ''} style="margin-top:16px">
      <summary>${SV.svgIcon('temple', 'm', 'ico-gold')} ${S2(`Personal Remedies & Sacred Temples — ${E.NM[planetIdx]} (${periodLabel})`, `${E.NMT[planetIdx]} தனிப்பட்ட பரிகாரம் & கோயில்கள் (${periodLabelTa})`)}</summary>
      <div class="hero-banner hero-temple" style="margin:14px 0;padding:16px 20px">
        <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;align-items:center">
          <div>
            <span class="eyebrow" style="margin-bottom:2px">${S2(`✦ PERIOD REMEDY · ${periodLabel} ✦`, `✦ கால பரிகாரம் · ${periodLabelTa} ✦`)}</span>
            <h3 style="margin:0;font-size:1.05rem">${S2(`${E.NM[planetIdx]} Guidance & Temples`, `${E.NMT[planetIdx]} பரிகாரம் & கோயில்கள்`)}</h3>
          </div>
          <span class="badge b-gold" style="background:rgba(10,12,19,0.72);color:#f8dda0">📍 ${S2('Tap temples for Maps', 'கோயில்களை வரைபடத்தில் காண்க')}</span>
        </div>
      </div>
      <div>${SV.buildPlanetRemedyCard(planetIdx, ctx)}</div>
    </details>`;
  }

  function renderPeyarchiTab() {
    const c = activeChart, py = activePeyarchi;
    const nowJ = E.yearToJd(E.nowYear());
    const ageTxt = (J) => {
      const a = E.jdToYear(J) - c.tb;
      if (a < 0) return 'before birth';
      const y = Math.floor(a), mo = Math.floor((a - y) * 12);
      return `${y}y ${mo}m`;
    };

    const renderDualPeyarchiBody = (v, extraGenEn = '', extraGenTa = '') => {
      const per = v.personal;
      return `
        <div class="pey-split">
          <div class="pey-box pey-gen">
            <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:4px">
              <span class="pey-tag">🌐 ${S2(`General · ${E.S[c.MS]} Rasi`, `பொது · ${E.ST[c.MS]} ராசி`)}</span>
              ${badgeHtml(v.info.st, v.info.t, v.info.tt)}
            </div>
            <div class="lE" style="margin-top:4px">${both(`${extraGenEn}${v.info.t}.`, v.info.e)}</div>
            <p class="lT" style="margin:4px 0 0">${extraGenTa}${v.info.ta}</p>
          </div>
          <div class="pey-box pey-per">
            <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:4px">
              <span class="pey-tag">⭐ ${S2(`Personal · ${c.name}`, `தனிப்பட்ட · ${c.name}`)}</span>
              <span>${starStr(per.score)} ${badgeHtml(per.st, per.verdictEn, per.verdictTa)}</span>
            </div>
            <div class="pey-pills ta-only">
              <span class="pey-pill">🏠 Lagna ${E.ord(per.hLag)} (${per.lagThemeEn.split(',')[0]})</span>
              <span class="pey-pill">📊 ${per.binduLabelEn}</span>
              ${per.moorthi ? `<span class="pey-pill">🏅 ${S2(per.moorthi.en, per.moorthi.ta)}</span>` : ''}
              <span class="pey-pill">⏳ ${per.mdName}–${per.adName}</span>
              ${per.natalHits.length ? `<span class="pey-pill">🎯 Over Natal ${per.natalHits.join(', ')}</span>` : ''}
            </div>
            <div class="lE" style="margin-top:4px">${both(per.summaryEn, `${per.verdictEn} — focus area for you: ${per.lagThemeEn}. ${per.binduStrong ? 'Your birth chart gives strong support and cushioning.' : per.binduLow ? 'Steady patience and planning serve you best here.' : 'Consistent effort brings balanced results.'}`)}</div>
            <p class="lT" style="margin:4px 0 0">${per.summaryTa}</p>
          </div>
        </div>`;
    };

    const scopeBar = `
      <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin:10px 0 8px">
        <span class="mut" style="font-size:0.82rem">${S2(`Showing ${peyarchiScope === 'all' ? `full 100-year span (${py.startYear}–${py.endYear})` : `current & upcoming transits (to ${py.endYear})`} · Tap any period to expand`, `${peyarchiScope === 'all' ? `முழு 100 ஆண்டுகள் (${py.startYear}–${py.endYear})` : `தற்போதைய & வரவிருக்கும் பெயர்ச்சிகள் (${py.endYear} வரை)`} · விரித்துப் பார்க்க தட்டவும்`)}</span>
        <div class="row" style="gap:6px;flex-wrap:wrap">
          <button type="button" class="pill-btn" id="peyExpandAll" style="padding:4px 10px;font-size:0.78rem">▾ Expand All</button>
          <button type="button" class="pill-btn" id="peyCollapseAll" style="padding:4px 10px;font-size:0.78rem">▸ Collapse All</button>
          <div class="seg" id="peyarchiScopeSeg">
            <button type="button" data-sc="all" class="${peyarchiScope === 'all' ? 'on' : ''}">All 100 Yrs (${py.startYear}–${py.endYear})</button>
            <button type="button" data-sc="upcoming" class="${peyarchiScope === 'upcoming' ? 'on' : ''}">Now → ${py.endYear}</button>
          </div>
        </div>
      </div>`;
    const filterList = (arr) => peyarchiScope === 'upcoming' ? arr.filter((v) => v.status !== 'past') : arr;

    const focusT = getFocusTime();
    const focusJ = E.yearToJd(focusT);
    const viewingNow = isViewingToday();
    const focusBadge = viewingNow ? 'NOW' : `SELECTED: ${selYear}`;
    const findAtFocus = (arr) => arr.find((x) => focusJ >= x.a && focusJ <= x.b) || arr.find((x) => x.status === 'now') || arr[arr.length - 1];

    const renderCollapsibleItem = (v, isCur, signLabel, houseBadge, extraGenEn = '', extraGenTa = '') => `
      <details class="pey-acc st-${v.personal.st}${isCur ? ' now' : ''}"${isCur ? ' open' : ''}>
        <summary class="pey-acc-sum">
          <span class="row" style="gap:8px;flex-wrap:wrap">
            <span class="pey-chev">▸</span>
            <b>${E.dtxt(v.a)} → ${E.dtxt(v.b)} <small class="mut">(${ageTxt(v.a)} – ${ageTxt(v.b)})</small> · ${signLabel}</b>
          </span>
          <span class="row" style="gap:6px;flex-wrap:wrap">
            ${starStr(v.personal.score)}
            ${isCur ? `<span class="badge b-gold">${focusBadge}</span>` : v.status === 'now' ? '<span class="badge b-gold">NOW</span>' : ''}
            ${v.retroDip ? '<span class="badge b-mixed">↩ Retro Dip</span>' : ''}
            <span class="badge b-info">${houseBadge}</span>
          </span>
        </summary>
        <div class="pey-acc-body">${renderDualPeyarchiBody(v, extraGenEn, extraGenTa)}</div>
      </details>`;

    if (peyarchiSub === 'sani') {
      const cur = findAtFocus(py.sani);
      const barSegs = py.sadeSati.map((cy) => cy.iv.map((x) => {
        const a = Math.max(0, E.jdToYear(x.a) - c.tb), b = E.jdToYear(x.b) - c.tb;
        return `<i class="ph${x.p}" style="left:${a}%;width:${Math.max(0.5, b - a)}%" title="Phase ${x.p}: ${E.dtxt(x.a)} – ${E.dtxt(x.b)}"></i>`;
      }).join('')).join('');
      const na = Math.max(0, Math.min(100, focusT - c.tb));

      const ssCards = py.sadeSati.map((cy, idx) => {
        const lbl = ['Cycle 1 · Mangu Sani (மங்கு சனி)', 'Cycle 2 · Pongu Sani (பொங்கு சனி)', 'Cycle 3 · Maranam Sani (மரண சனி)', 'Cycle 4'][Math.min(idx, 3)];
        const st = focusJ < cy.a ? 'Future' : focusJ > cy.b ? 'Past' : (viewingNow ? 'Running Now' : `Active in ${selYear}`);
        const isActive = focusJ >= cy.a && focusJ <= cy.b;
        return `<div class="subcard${isActive ? ' now' : ''}">
          <div class="row" style="justify-content:space-between"><strong>${lbl}</strong><span class="badge ${isActive ? 'b-care' : 'b-info'}">${st}</span></div>
          <p class="mut">${E.dtxt(cy.a)} (${ageTxt(cy.a)}) → ${E.dtxt(cy.b)} (${ageTxt(cy.b)})</p>
          <ul class="tl-list">${cy.phases.map((ph) => {
            const pNames = ['Phase 1: Viraya Sani (12th)', 'Phase 2: Janma Sani (1st)', 'Phase 3: Paadha Sani (2nd)'];
            const pSign = (c.MS + (ph.p === 1 ? 11 : ph.p === 2 ? 0 : 1)) % 12;
            const bPts = c.ashtakavarga.bav[6][pSign];
            const hasDip = ph.sa - ph.fa > 25;
            return `<li class="st-care"><b>${pNames[ph.p - 1]} — ${E.S[pSign]} (${E.ST[pSign]})</b> <span class="pey-pill">Sani BAV ${bPts}/8</span><br>${E.dtxt(ph.fa)} → ${E.dtxt(ph.eb)}${hasDip ? ` <span class="badge b-mixed">↩ Retrograde re-entry: ${E.dtxt(ph.sa)}</span>` : ''}</li>`;
          }).join('')}</ul>
        </div>`;
      }).join('');

      const saniRows = filterList(py.sani);
      $('#peyarchiContent').innerHTML = `
        <div class="subcard now" style="margin-bottom:16px">
          <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center">
            <div class="row" style="gap:12px;align-items:center">
              ${SV.planetEmblemSvg(6, 50)}
              <div>
                <h3 style="margin:0">${S2(`${viewingNow ? 'Current' : selYear} Sani Peyarchi: ${E.S[cur.sign]} until ${E.dtxt(cur.b)}`, `${viewingNow ? 'தற்போதைய' : selYear} சனி பெயர்ச்சி: ${E.ST[cur.sign]} (${E.dtxt(cur.b)} வரை)`)}</h3>
                <span class="badge b-gold" style="margin-top:5px">${focusBadge}</span>
              </div>
            </div>
            ${SV.scoreGaugeSvg(cur.personal.score, 5, cur.personal.st)}
          </div>
          ${renderDualPeyarchiBody(cur, `Saturn in <b>${E.S[cur.sign]}</b> (${E.ord(cur.hMoon)} from Moon ${E.S[c.MS]}). `, `சனி <b>${E.LOC[cur.sign]}</b> (${cur.hMoon}ஆம் இடம்). `)}
        </div>
        ${renderRemedyDrawer(6, cur, true)}
        <h3 style="margin-top:20px">${S2('Sade Sati (Ezharai Sani) Life Timeline (Age 0–100)', 'ஏழரை சனி வாழ்க்கை கால வரிசை (வயது 0–100)')}</h3>
        <div class="sb">${barSegs}<u style="left:${na}%"></u></div>
        <div class="sk"><span>0</span><span>20</span><span>40</span><span>60</span><span>80</span><span>100</span></div>
        <details class="master-acc" style="margin-top:12px">
          <summary class="master-acc-sum">
            <span class="row" style="gap:10px"><span class="master-chev">▸</span><span>⛓️ ${S2(`Sade Sati 3-Phase Cycle Details (${py.sadeSati.length} Life Cycles)`, `ஏழரை சனி சுழற்சி விவரங்கள் (${py.sadeSati.length} சுழற்சிகள்)`)}</span></span>
            <span class="badge b-info">Tap to Expand</span>
          </summary>
          <div class="master-acc-body"><div class="grid2">${ssCards}</div></div>
        </details>
        <details class="master-acc" id="masterPeyarchiAcc">
          <summary class="master-acc-sum">
            <span class="row" style="gap:10px"><span class="master-chev">▸</span><span>🗓️ ${S2(`Full 100-Year Sani Peyarchi Timeline (${py.startYear}–${py.endYear} · ${saniRows.length} Transits)`, `முழு 100 ஆண்டு சனி பெயர்ச்சி அட்டவணை (${py.startYear}–${py.endYear} · ${saniRows.length} பெயர்ச்சிகள்)`)}</span></span>
            <span class="badge b-gold">Tap to Browse All Years</span>
          </summary>
          <div class="master-acc-body">
            ${scopeBar}
            <div id="peyAccList">${saniRows.map((v) => renderCollapsibleItem(v, v === cur, `${E.S[v.sign]} (${E.ST[v.sign]})`, `${E.ord(v.hMoon)} Moon · ${E.ord(v.hLag)} Lagna`)).join('')}</div>
          </div>
        </details>`;
    } else if (peyarchiSub === 'guru') {
      const cur = findAtFocus(py.guru);
      const guruRows = filterList(py.guru);
      $('#peyarchiContent').innerHTML = `
        <div class="subcard now" style="margin-bottom:16px">
          <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center">
            <div class="row" style="gap:12px;align-items:center">
              ${SV.planetEmblemSvg(4, 50)}
              <div>
                <h3 style="margin:0">${S2(`${viewingNow ? 'Current' : selYear} Guru Peyarchi: ${E.S[cur.sign]} until ${E.dtxt(cur.b)}`, `${viewingNow ? 'தற்போதைய' : selYear} குரு பெயர்ச்சி: ${E.ST[cur.sign]} (${E.dtxt(cur.b)} வரை)`)}</h3>
                <span class="badge b-gold" style="margin-top:5px">${focusBadge}</span>
              </div>
            </div>
            ${SV.scoreGaugeSvg(cur.personal.score, 5, cur.personal.st)}
          </div>
          ${renderDualPeyarchiBody(cur, `Jupiter in <b>${E.S[cur.sign]}</b> (${E.ord(cur.hMoon)} from Moon; aspects ${cur.aspects.map(E.ord).join(', ')}). `, `குரு <b>${E.LOC[cur.sign]}</b> (${cur.hMoon}ஆம் இடம்; பார்வை ${cur.aspects.map(E.ordT).join(', ')}). `)}
        </div>
        ${renderRemedyDrawer(4, cur, true)}
        <details class="master-acc" id="masterPeyarchiAcc">
          <summary class="master-acc-sum">
            <span class="row" style="gap:10px"><span class="master-chev">▸</span><span>🗓️ ${S2(`Full 100-Year Guru Peyarchi Timeline (${py.startYear}–${py.endYear} · ${guruRows.length} Transits)`, `முழு 100 ஆண்டு குரு பெயர்ச்சி அட்டவணை (${py.startYear}–${py.endYear} · ${guruRows.length} பெயர்ச்சிகள்)`)}</span></span>
            <span class="badge b-gold">Tap to Browse All Years</span>
          </summary>
          <div class="master-acc-body">
            ${scopeBar}
            <div id="peyAccList">${guruRows.map((v) => renderCollapsibleItem(v, v === cur, `${E.S[v.sign]} (${E.ST[v.sign]})`, `${E.ord(v.hMoon)} Moon · ${E.ord(v.hLag)} Lagna`, `Aspects ${v.aspects.map(E.ord).join(', ')} from Moon. `, `பார்வை: ${v.aspects.map(E.ordT).join(', ')} வீடுகள். `)).join('')}</div>
          </div>
        </details>`;
    } else {
      const cur = findAtFocus(py.rahuKetu);
      const rkRows = filterList(py.rahuKetu);
      $('#peyarchiContent').innerHTML = `
        <div class="subcard now" style="margin-bottom:16px">
          <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center">
            <div class="row" style="gap:12px;align-items:center">
              ${SV.planetEmblemSvg(7, 50)}
              <div>
                <h3 style="margin:0">${S2(`${viewingNow ? 'Current' : selYear} Rahu–Ketu: ${E.S[cur.sign]} / ${E.S[cur.ketuSign]} until ${E.dtxt(cur.b)}`, `${viewingNow ? 'தற்போதைய' : selYear} ராகு–கேது: ${E.ST[cur.sign]} / ${E.ST[cur.ketuSign]} (${E.dtxt(cur.b)} வரை)`)}</h3>
                <span class="badge b-gold" style="margin-top:5px">${focusBadge}</span>
              </div>
            </div>
            ${SV.scoreGaugeSvg(cur.personal.score, 5, cur.personal.st)}
          </div>
          ${renderDualPeyarchiBody(cur, `Rahu in <b>${E.S[cur.sign]}</b> (${E.ord(cur.hMoon)}) · Ketu in <b>${E.S[cur.ketuSign]}</b> (${E.ord(cur.ketuHMoon)}). `, `ராகு <b>${E.LOC[cur.sign]}</b> (${cur.hMoon}) · கேது <b>${E.LOC[cur.ketuSign]}</b> (${cur.ketuHMoon}). `)}
        </div>
        ${renderRemedyDrawer(7, cur, true)}
        ${renderRemedyDrawer(8, cur, false)}
        <details class="master-acc" id="masterPeyarchiAcc">
          <summary class="master-acc-sum">
            <span class="row" style="gap:10px"><span class="master-chev">▸</span><span>🗓️ ${S2(`Full 100-Year Rahu–Ketu Timeline (${py.startYear}–${py.endYear} · ${rkRows.length} Transits)`, `முழு 100 ஆண்டு ராகு–கேது அட்டவணை (${py.startYear}–${py.endYear} · ${rkRows.length} பெயர்ச்சிகள்)`)}</span></span>
            <span class="badge b-gold">Tap to Browse All Years</span>
          </summary>
          <div class="master-acc-body">
            ${scopeBar}
            <div id="peyAccList">${rkRows.map((v) => renderCollapsibleItem(v, v === cur, `Rahu ${E.S[v.sign]} / Ketu ${E.S[v.ketuSign]}`, `Ra ${E.ord(v.hMoon)} Moon · ${E.ord(v.hLag)} Lagna`)).join('')}</div>
          </div>
        </details>`;
    }
    if ($('#peyarchiScopeSeg')) {
      $('#peyarchiScopeSeg').onclick = (e) => {
        const b = e.target.closest('button'); if (!b) return;
        e.preventDefault();
        e.stopPropagation();
        peyarchiScope = b.dataset.sc;
        renderPeyarchiTab();
        // Keep the 100-year timeline card open when toggling All 100 Yrs / Now → end
        const acc = $('#masterPeyarchiAcc');
        if (acc) acc.open = true;
      };
    }
    if ($('#peyExpandAll')) $('#peyExpandAll').onclick = () => $$('#peyAccList details.pey-acc').forEach((d) => { d.open = true; });
    if ($('#peyCollapseAll')) $('#peyCollapseAll').onclick = () => $$('#peyAccList details.pey-acc').forEach((d) => { d.open = false; });
  }

  /* ========================================================================
     TAB 4: LIFE HOROSCOPE SERVICES (Numerology, Lucky Dates, Varshaphala,
            Gemstones, Deep-Dives, Delivery Windows, Palm Reading)
     ======================================================================== */
  function renderServicesTab() {
    if (!activeChart || !$('#serviceContent')) return;
    const c = activeChart;
    const box = $('#serviceContent');

    if (activeService === 'numerology') {
      const nm = SV.computeNumerology(c, selYear, numTestName || c.name);
      const val = numTestName || c.name;
      box.innerHTML = `
        <section class="glass">
          <div class="srv-hero">
            <div class="srv-hero-ico">${SV.svgIcon('num', 'l', 'ico-gold')}</div>
            <div>
              <h2 style="margin:0">${S2('Numerology Studio — Name, Baby Name & Business', 'எண் கணித ஆய்வு — பெயர், குழந்தை & வணிகம்')}</h2>
              <p class="mut" style="font-size:0.84rem;margin:2px 0 0">${S2('Chaldean & Pythagorean vibration synced with your DOB, Nakshatra Pada & Selected Year ' + selYear, 'சால்டியன் & பிதாகரஸ் எண் கணிதம் — பிறப்பு எண், விதி எண் & நட்சத்திர எழுத்துகள்')}</p>
            </div>
          </div>
          <div class="num-orbs">
            <div class="num-orb"><b>${nm.birthNum}</b><strong>Birth / Psychic</strong><small>${nm.bInfo.planet} · ${nm.bInfo.ta}</small></div>
            <div class="num-orb"><b>${nm.destinyNum}</b><strong>Destiny / Life Path</strong><small>${nm.dInfo.planet} · ${nm.dInfo.ta}</small></div>
            <div class="num-orb"><b>${nm.personalYear}</b><strong>Personal Year (${selYear})</strong><small>${nm.pyInfo.planet} · ${nm.pyInfo.ta}</small></div>
            <div class="num-orb"><b>${nm.vib.chaldeanSingle || '—'}</b><strong>Chaldean Name (${nm.vib.chaldeanCompound})</strong><small>Pythagorean: ${nm.vib.pythagSingle || '—'} (${nm.vib.pythagCompound})</small></div>
          </div>
          <div class="grid2">
            <div class="subcard">
              <div class="rem-cell-h">${SV.svgIcon('spark', 'm', 'ico-gold')} <strong>${S2('Live Name / Baby Name / Business Checker', 'பெயர் / குழந்தை / வணிகப் பெயர் சோதனை')}</strong></div>
              <div class="row" style="gap:8px;margin-bottom:8px">
                <input id="numNameIn" value="${val.replace(/"/g, '&quot;')}" placeholder="Type any personal, baby, or business name...">
                <button type="button" class="pill-btn active" id="numCheckBtn">Check</button>
              </div>
              <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:6px">
                ${starStr(nm.compatScore)}
                ${badgeHtml(nm.compatSt, nm.compatEn, nm.compatTa)}
              </div>
              <p class="mut" style="font-size:0.84rem">${S2(`Best target single numbers for ${c.name}: <b>${nm.targetNums.join(', ')}</b> · Lucky Days: ${nm.bInfo.days} · Colours: ${nm.bInfo.colors}.`, `சிறந்த எண்கள்: <b>${nm.targetNums.join(', ')}</b> · நாட்கள்: ${nm.bInfo.days}.`)}</p>
            </div>
            <div class="subcard">
              <div class="rem-cell-h">${SV.svgIcon('baby', 'm', 'ico-acc')} <strong>${S2('Nakshatra Pada Baby Name Syllables', 'நட்சத்திர பாத குழந்தை பெயர் எழுத்துகள்')}</strong></div>
              <p style="margin:0 0 6px"><b>${E.NK[c.nakIdx]} (${E.NKT[c.nakIdx]}) · Pada ${c.pada}</b></p>
              <div class="rem-mantra" style="font-size:1.05rem">Pada ${c.pada} Ideal Start: <b>${nm.padaSylEn}</b> (${nm.padaSylTa})</div>
              <p class="mut" style="font-size:0.83rem;margin-top:6px">${S2(`All 4 Pada Syllables: ${nm.allSylEn}`, `4 பாத எழுத்துகள்: ${nm.allSylTa}`)}</p>
              <p style="font-size:0.84rem;margin-top:6px"><b>${selYear} Personal Year (${nm.personalYear}):</b> ${S2(nm.pyInfo.en, nm.pyInfo.tDesc)}</p>
            </div>
          </div>
        </section>`;
      const runCheck = () => { numTestName = $('#numNameIn').value.trim(); renderServicesTab(); };
      $('#numCheckBtn').onclick = runCheck;
      $('#numNameIn').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); runCheck(); } };
    } else if (activeService === 'lucky') {
      const lk = SV.computeLuckyDates(c, selYear, selMonth, dayLoc, luckyPurpose);
      box.innerHTML = `
        <section class="glass">
          <div class="srv-hero">
            <div class="srv-hero-ico">${SV.svgIcon('cal', 'l', 'ico-good')}</div>
            <div>
              <h2 style="margin:0">${S2(`Personalized Lucky Dates — ${E.MO[selMonth]} ${selYear}`, `தனிப்பட்ட சுப நாட்கள் — ${E.MOT[selMonth]} ${selYear}`)}</h2>
              <p class="mut" style="font-size:0.84rem;margin:2px 0 0">${S2('Evaluated via Chandra Bala, Tara Bala, Tithi, Vara, Nakshatra & Abhijit Muhurta (change Month/Year in the top Focus Period dock).', 'சந்திர பலம், தாரா பலம், திதி, நட்சத்திரம் & அபிஜித் முகூர்த்த அடிப்படையில் கணிக்கப்பட்டது.')}</p>
            </div>
          </div>
          <div class="seg" id="luckyPurpSeg" style="margin-bottom:12px">
            ${SV.LUCKY_PURPOSES.map((p) => `<button type="button" data-lp="${p.key}" class="${luckyPurpose === p.key ? 'on' : ''}">${p.en}</button>`).join('')}
          </div>
          <div class="grid2">
            ${lk.best.map((d) => `<div class="subcard">
              <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px">
                <strong>📅 ${E.WDN[d.wd]}, ${d.day} ${E.MO[selMonth]} ${selYear}</strong>
                ${starStr(d.stars)}
              </div>
              <div class="pey-pills">
                <span class="pey-pill">⭐ ${d.nak} (${d.nakTa})</span>
                <span class="pey-pill">🌙 ${d.tithi}</span>
                <span class="pey-pill">✨ ${d.tara}</span>
              </div>
              <p class="mut" style="font-size:0.82rem;margin:4px 0 0">🟢 <b>Best Window:</b> ${d.bestWin} · Chandra Bala H${d.chandraH}</p>
            </div>`).join('')}
          </div>
          ${lk.avoidDays.length ? `<div class="rem-period-callout rem-callout-care" style="margin-top:12px">
            <strong>⚠️ ${S2('Dates to Avoid (Chandrashtama)', 'தவிர்க்க வேண்டிய சந்திராஷ்டம நாட்கள்')}:</strong>
            ${lk.avoidDays.map((d) => `${d.day} ${E.MO[selMonth]}`).join(', ')}
          </div>` : ''}
        </section>`;
      $('#luckyPurpSeg').onclick = (e) => {
        const b = e.target.closest('button'); if (!b) return;
        luckyPurpose = b.dataset.lp;
        renderServicesTab();
      };
    } else if (activeService === 'varshaphala') {
      const vp = SV.computeVarshaphala(c, selYear);
      box.innerHTML = `
        <section class="glass">
          <div class="srv-hero">
            <div class="srv-hero-ico">${SV.svgIcon('sun', 'l', 'ico-gold')}</div>
            <div>
              <h2 style="margin:0">${S2(`Varshaphala — 10-Year Solar Return Forecast (${selYear}–${selYear + 9})`, `வருஷபலம் — 10 ஆண்டு சூரிய சுழற்சி பலன் (${selYear}–${selYear + 9})`)}</h2>
              <p class="mut" style="font-size:0.84rem;margin:2px 0 0">${S2('Tajika Solar Return Lagna, Muntha house & Year Lord (Varshesh) computed for each birthday year.', 'ஒவ்வொரு பிறந்தநாள் சூரிய சுழற்சி லக்னம், முன்தா வீடு & வருஷ அதிபதி கணிப்பு.')}</p>
            </div>
          </div>
          ${vp.map((v, i) => `<details class="pey-acc st-${v.st}${i === 0 ? ' now' : ''}"${i === 0 ? ' open' : ''}>
            <summary class="pey-acc-sum">
              <span class="row" style="gap:8px;flex-wrap:wrap">
                <span class="pey-chev">▸</span>
                <b>${v.year} (Age ${v.age}) · Solar Return: ${v.srDate}</b>
              </span>
              <span class="row" style="gap:6px;flex-wrap:wrap">
                ${starStr(v.stars)}
                <span class="badge b-info">Muntha H${v.munthaHouse} (${E.S[v.munthaSign]})</span>
              </span>
            </summary>
            <div class="pey-acc-body">
              <div class="pey-pills" style="margin-top:8px">
                <span class="pey-pill">🌅 Varsha Lagna: ${E.S[v.vLagSign]} (${E.ST[v.vLagSign]})</span>
                <span class="pey-pill">🧭 Muntha: ${E.ord(v.munthaHouse)} House (${E.S[v.munthaSign]})</span>
                <span class="pey-pill">👑 Varshesh (Year Lord): ${E.NM[v.varshesh]} (${v.vDig[0]})</span>
              </div>
              ${L2(`<p style="margin:6px 0 0">${v.mInfo.en}</p>`, `<p style="margin:4px 0 0">${v.mInfo.ta}</p>`)}
            </div>
          </details>`).join('')}
        </section>`;
    } else if (activeService === 'gemstone') {
      const gm = SV.computeGemstoneGuide(c);
      box.innerHTML = `
        <section class="glass">
          <div class="srv-hero">
            <div class="srv-hero-ico">${SV.svgIcon('gem', 'l', 'ico-acc')}</div>
            <div>
              <h2 style="margin:0">${S2('Personalized Gemstone (Ratna) & Safety Guide', 'தனிப்பட்ட ரத்தினம் (கல்) & பாதுகாப்பு வழிகாட்டி')}</h2>
              <p class="mut" style="font-size:0.84rem;margin:2px 0 0">${S2(`Tailored to ${c.name}'s ${E.S[c.LS]} Lagna — showing supportive Trikona/Yogakaraka stones and stones to avoid.`, `${E.ST[c.LS]} லக்னத்திற்கு ஏற்ற ரத்தினங்கள் மற்றும் தவிர்க்க வேண்டிய கற்கள்.`)}</p>
            </div>
          </div>
          <div class="grid2">
            ${gm.recs.map((r) => `<div class="rem-card rem-good">
              <div class="rem-head" style="margin-bottom:8px">
                ${SV.planetEmblemSvg(r.p, 46)}
                <div>
                  <span class="badge b-good">${S2(r.type, r.typeTa)}</span>
                  <h4 style="margin:4px 0 2px">${r.gem.name} · ${r.gem.ta}</h4>
                  <small class="mut">${r.note}</small>
                </div>
              </div>
              <ul class="rem-ul">
                <li><b>Metal:</b> ${r.gem.metal} · <b>Finger:</b> ${r.gem.finger}</li>
                <li><b>Weight:</b> ${r.gem.wt}</li>
                <li><b>Best Wearing Time:</b> ${r.gem.day}</li>
              </ul>
            </div>`).join('')}
          </div>
          ${gm.avoid.length ? `<div class="subcard gem-avoid" style="margin-top:12px">
            <div class="rem-cell-h">${SV.svgIcon('shield', 'm', 'ico-care')} <strong>${S2('Stones to Avoid / Use Only Under Expert Guidance', 'தவிர்க்க வேண்டிய கற்கள் (கடின வீடு அதிபதிகள்)')}</strong></div>
            <ul class="rem-ul">${gm.avoid.map((a) => `<li><b>${a.gem.name} (${E.NM[a.p]}):</b> ${a.reason}</li>`).join('')}</ul>
          </div>` : ''}
          <p class="mut" style="font-size:0.8rem;margin-top:10px">⚠️ Traditional caution: Always test any new gemstone (especially Blue Sapphire / Red Coral) for 3–7 days under a qualified Jyotishi's advice before permanent wear.</p>
        </section>`;
    } else if (activeService === 'deep') {
      const dd = SV.computeDeepDives(c);
      box.innerHTML = `
        <section class="glass">
          <div class="srv-hero">
            <div class="srv-hero-ico">${SV.svgIcon('star', 'l', 'ico-gold')}</div>
            <div>
              <h2 style="margin:0">${S2('Deep-Dive Life Reports — Education, Abroad, Property & Birth Star', 'சிறப்பு பலன்கள் — கல்வி, வெளிநாடு, சொத்து & நட்சத்திர சுயவிவரம்')}</h2>
              <p class="mut" style="font-size:0.84rem;margin:2px 0 0">${S2(`House-lord, Karaka & Ashtakavarga synthesis for ${c.name}`, `${c.name} ஜாதகத்தின் விரிவான சிறப்புத் துறை ஆய்வு`)}</p>
            </div>
          </div>
          <div class="grid2">
            <div class="rem-card rem-${dd.education.st === 'good' ? 'good' : 'medium'}">
              <div class="rem-cell-h">${SV.svgIcon('edu', 'm', 'ico-acc')} <strong>${S2('Education & Academic Streams', 'கல்வி & சிறந்த துறைகள்')}</strong> ${starStr(dd.education.stars)}</div>
              <p><b>Natural Streams:</b> ${dd.education.streams}</p>
              ${L2(`<p class="mut">${dd.education.detailEn}</p>`, `<p class="mut">${dd.education.detailTa}</p>`)}
            </div>
            <div class="rem-card rem-${dd.foreign.st === 'good' ? 'good' : 'medium'}">
              <div class="rem-cell-h">${SV.svgIcon('globe', 'm', 'ico-gold')} <strong>${S2('Foreign Travel & Abroad Opportunities', 'வெளிநாடு & விசா யோகம்')}</strong> ${starStr(dd.foreign.stars)}</div>
              ${L2(`<p>${dd.foreign.detailEn}</p>`, `<p>${dd.foreign.detailTa}</p>`)}
            </div>
            <div class="rem-card rem-${dd.property.st === 'good' ? 'good' : 'medium'}">
              <div class="rem-cell-h">${SV.svgIcon('home', 'm', 'ico-good')} <strong>${S2('Property, Home & Vehicle Promise', 'வீடு, நிலம் & வாகன யோகம்')}</strong> ${starStr(dd.property.stars)}</div>
              ${L2(`<p>${dd.property.detailEn}</p>`, `<p>${dd.property.detailTa}</p>`)}
            </div>
            <div class="rem-card rem-good">
              <div class="rem-cell-h">${SV.svgIcon('star', 'm', 'ico-gold')} <strong>${S2(`27-Star Profile: ${dd.star.name} Pada ${dd.star.pada}`, `நட்சத்திர பலன்: ${dd.star.nameTa} பாதம் ${dd.star.pada}`)}</strong></div>
              <ul class="rem-ul">
                <li><b>Star Lord:</b> ${dd.star.lord} · <b>Deity:</b> ${dd.star.deity}</li>
                <li><b>Yoni Animal:</b> ${dd.star.animal} · <b>Sacred Tree:</b> ${dd.star.tree}</li>
                <li><b>Core Nature:</b> ${dd.star.trait}</li>
                <li><b>Auspicious Syllables:</b> ${dd.star.syllablesEn} (${dd.star.syllablesTa})</li>
              </ul>
            </div>
          </div>
        </section>`;
    } else if (activeService === 'delivery') {
      const defStart = deliveryState.start || new Date().toISOString().slice(0, 10);
      const slots = SV.scanDeliveryWindows(defStart, deliveryState.days, dayLoc.lat, dayLoc.lon, dayLoc.tz);
      box.innerHTML = `
        <section class="glass">
          <div class="srv-hero">
            <div class="srv-hero-ico">${SV.svgIcon('baby', 'l', 'ico-acc')}</div>
            <div>
              <h2 style="margin:0">${S2('Auspicious Delivery Window Explorer (Muhurtham)', 'சுப பிரசவ நேர ஆய்வு (தகவல் வழிகாட்டி)')}</h2>
              <p class="mut" style="font-size:0.84rem;margin:2px 0 0">${S2('Scans daytime slots across a doctor-approved date range for favourable Lagna, Tithi, Yogas & low Dosha.', 'மருத்துவர் பரிந்துரைத்த தேதிகளில் சுப லக்னம், திதி & யோக நேரங்களைக் காண்க.')}</p>
            </div>
          </div>
          <div class="med-warn">
            🩺 <b>Medical Safety First:</b> This tool is strictly for traditional/cultural reference within a window already approved by your obstetrician. Never delay or alter medical delivery decisions based on astrology.
          </div>
          <div class="row" style="flex-wrap:wrap;gap:10px;margin-bottom:12px">
            <label class="dock-field"><span>Start Date</span><input id="delStartIn" type="date" value="${defStart}"></label>
            <label class="dock-field"><span>Days (1–14)</span><input id="delDaysIn" type="number" min="1" max="14" value="${deliveryState.days}" style="width:65px"></label>
            <button type="button" class="pill-btn primary" id="delScanBtn">🔍 Scan Windows</button>
          </div>
          <div class="tbl-wrap"><table class="jt">
            <thead><tr><th>Date &amp; Time</th><th>Rating</th><th>Lagna</th><th>Moon Rasi &amp; Star</th><th>Tithi &amp; Highlights</th></tr></thead>
            <tbody>${slots.map((s) => `<tr>
              <td><b>${s.dobStr}</b> · ${s.tobStr}</td>
              <td>${starStr(s.stars)}</td>
              <td>${s.lagna}</td>
              <td>${s.rasi}<br><small class="mut">${s.nak}</small></td>
              <td>${s.tithi} · ${s.yogas}${s.sevClear ? ' · Sevvaai Clear' : ''}</td>
            </tr>`).join('')}</tbody>
          </table></div>
        </section>`;
      $('#delScanBtn').onclick = () => {
        deliveryState.start = $('#delStartIn').value || defStart;
        deliveryState.days = Math.max(1, Math.min(14, Number($('#delDaysIn').value) || 7));
        renderServicesTab();
      };
    } else if (activeService === 'palm') {
      const pr = SV.evaluatePalmReading(c, palmState);
      let savedKey = '';
      try { savedKey = localStorage.getItem(GEMINI_KEY_STORAGE) || ''; } catch (_) {}
      const showImgSrc = palmState.showCrease && palmState.creaseUrl ? palmState.creaseUrl : palmState.photoUrl;

      box.innerHTML = `
        <section class="glass">
          <div class="hero-banner hero-palm">
            <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center">
              <div class="row" style="gap:12px;align-items:center">
                ${SV.svgIcon('palm', 'l', 'ico-gold')}
                <div>
                  <h2 style="margin:0">${S2('Hastha Samudrika — Smart Palm Reading + Jathaka Link', 'கை ரேகை ஆய்வு (ஹஸ்த சாமுத்ரிகா) + ஜாதக இணைப்பு')}</h2>
                  <p class="mut" style="font-size:0.84rem;margin:3px 0 0">${S2('Choose Offline Auto-Scan (Free), AI Vision (Gemini API), or Guided Visual Match — combined with your exact birth chart.', 'ஆஃப்லைன் தானியங்கி ஸ்கேன், AI பார்வை ஆய்வு அல்லது நேரடி வழிகாட்டி முறையைத் தேர்ந்தெடுக்கவும்.')}</p>
                </div>
              </div>
              <span class="badge b-gold" style="background:rgba(21,17,38,0.7);color:#ffd24c">✋ 3 Smart Modes</span>
            </div>
          </div>

          <!-- Clear How-to-Use Visual Strip -->
          <div class="how-steps">
            <div class="how-step">
              <span class="how-num">1</span>
              <div><strong>${S2('Capture Clear Palm', 'தெளிவான கைப் படம்')}</strong><br><span class="mut">${S2('Use bright, even light with fingers relaxed & palm flat (Right = active karma, Left = innate traits).', 'நல்ல வெளிச்சத்தில் உள்ளங்கையை நேராகப் படம் எடுக்கவும்.')}</span></div>
            </div>
            <div class="how-step">
              <span class="how-num">2</span>
              <div><strong>${S2('Pick Scan Mode', 'ஆய்வு முறையைத் தேர்க')}</strong><br><span class="mut">${S2('Offline Auto-Scan draws a golden crease map locally; AI Vision uses Gemini to inspect fine marks & forks.', 'ஆஃப்லைன் ஸ்கேன் அல்லது Gemini AI பார்வை ஆய்வைத் தேர்ந்தெடுக்கவும்.')}</span></div>
            </div>
            <div class="how-step">
              <span class="how-num">3</span>
              <div><strong>${S2('Read + Fine-Tune', 'பலன் & ஜாதக இணைப்பு')}</strong><br><span class="mut">${S2('Review detected lines & mounts linked to your natal planets; adjust any trait manually anytime.', 'கண்டறியப்பட்ட ரேகைகளை உங்கள் ஜாதகத்துடன் இணைத்துப் படியுங்கள்.')}</span></div>
            </div>
          </div>

          <!-- 3-Mode Selector -->
          <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px">
            <div class="seg" id="palmModeSeg">
              <button type="button" data-pm="auto" class="${palmState.mode === 'auto' ? 'on' : ''}">✨ Auto-Scan (Offline Free)</button>
              <button type="button" data-pm="ai" class="${palmState.mode === 'ai' ? 'on' : ''}">🤖 AI Vision (Gemini API)</button>
              <button type="button" data-pm="manual" class="${palmState.mode === 'manual' ? 'on' : ''}">🧭 Guided Match</button>
            </div>
            ${palmState.metrics ? `<span class="badge b-good">✓ Scanned · Ratio ${palmState.metrics.aspect} · Crease ${palmState.metrics.creaseStrength}</span>` : ''}
          </div>

          ${palmState.mode === 'ai' ? `
            <div class="palm-ai-box">
              <div class="rem-cell-h">${SV.svgIcon('spark', 'm', 'ico-acc')} <strong>${S2('Option B: Gemini AI Vision Deep Palm Scan', 'விருப்பம் B: Gemini AI பார்வை கை ரேகை ஆய்வு')}</strong></div>
              <p class="mut" style="font-size:0.82rem;margin:0 0 8px">
                ${S2('Get a free API key from <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" style="color:var(--acc);font-weight:700">Google AI Studio</a>. Your key stays strictly in your own browser storage and sends your palm photo directly to Google Gemini Vision.', 'Google AI Studio-வில் இலவச API விசையைப் பெற்று உள்ளிடவும். உங்கள் விசை உங்கள் உலாவியில் மட்டுமே பாதுகாப்பாகச் சேமிக்கப்படும்.')}
              </p>
              <div class="row" style="flex-wrap:wrap;gap:8px">
                <input id="palmApiKeyIn" type="password" value="${savedKey.replace(/"/g, '&quot;')}" placeholder="Paste Gemini API Key (AIza...)" style="flex:1;min-width:200px">
                <button type="button" class="pill-btn primary" id="runAiPalmBtn" ${palmState.aiLoading ? 'disabled' : ''}>${palmState.aiLoading ? '⏳ Analyzing Palm...' : '🤖 Analyze Photo with AI'}</button>
              </div>
              ${palmState.aiErr ? `<p class="err" style="margin-top:6px">${palmState.aiErr}</p>` : ''}
            </div>` : palmState.mode === 'auto' ? `
            <div class="rem-period-callout rem-callout-good">
              <strong>✨ ${S2('Option A: 100% Offline Free Auto-Scan Active', 'விருப்பம் A: 100% ஆஃப்லைன் தானியங்கி ஸ்கேன்')}</strong> —
              <span class="mut">${S2('Upload a palm photo below to automatically measure hand proportions (Earth/Air/Fire/Water), generate a golden crease-edge map, and pre-fill your lines & mounts privately on-device.', 'கீழே கைப் படத்தை பதிவேற்றியதும் தானாகவே ரேகை வரைபடம் உருவாக்கப்பட்டு பலன்கள் கணிக்கப்படும்.')}</span>
            </div>` : ''}

          <div class="palm-layout">
            <div class="palm-visual">
              ${showImgSrc ? `<img id="palmPreviewImg" src="${showImgSrc}" class="palm-photo" alt="Palm preview">` : ''}
              ${palmState.photoUrl && palmState.creaseUrl ? `
                <div class="seg" id="palmViewSeg">
                  <button type="button" data-pv="crease" class="${palmState.showCrease ? 'on' : ''}">✨ Golden Crease Map</button>
                  <button type="button" data-pv="orig" class="${!palmState.showCrease ? 'on' : ''}">📷 Original Photo</button>
                </div>` : ''}
              ${SV.palmGuideSvg()}
              <div class="row" style="flex-wrap:wrap;gap:6px;justify-content:center">
                <label class="pill-btn primary" style="cursor:pointer">
                  📷 ${S2(palmState.photoUrl ? 'Change Palm Photo' : 'Upload / Snap Palm Photo', 'கைப் படம் பதிவேற்று')}
                  <input type="file" id="palmPhotoIn" accept="image/*" style="display:none">
                </label>
                ${palmState.photoUrl ? `<button type="button" class="pill-btn" id="reScanOfflineBtn">✨ Re-Scan Offline</button>` : ''}
              </div>
              <small class="mut" style="text-align:center">${palmState.mode === 'ai' ? 'AI mode sends the photo only when you click "Analyze Photo with AI".' : '100% private — photo never leaves your device.'}</small>
            </div>

            <div class="subcard">
              <div class="fm" style="gap:9px">
                <label>Palm Shape<select id="plShape">
                  <option value="earth"${palmState.shape === 'earth' ? ' selected' : ''}>Earth (Square palm, short fingers)</option>
                  <option value="air"${palmState.shape === 'air' ? ' selected' : ''}>Air (Square palm, long fingers)</option>
                  <option value="fire"${palmState.shape === 'fire' ? ' selected' : ''}>Fire (Long palm, short fingers)</option>
                  <option value="water"${palmState.shape === 'water' ? ' selected' : ''}>Water (Long palm, long fingers)</option>
                </select></label>
                <label>Most Prominent Mount<select id="plMount">
                  <option value="jupiter"${palmState.mount === 'jupiter' ? ' selected' : ''}>Jupiter (Index finger base)</option>
                  <option value="saturn"${palmState.mount === 'saturn' ? ' selected' : ''}>Saturn (Middle finger base)</option>
                  <option value="sun"${palmState.mount === 'sun' ? ' selected' : ''}>Sun / Apollo (Ring finger base)</option>
                  <option value="mercury"${palmState.mount === 'mercury' ? ' selected' : ''}>Mercury (Little finger base)</option>
                  <option value="venus"${palmState.mount === 'venus' ? ' selected' : ''}>Venus (Thumb base pad)</option>
                  <option value="moon"${palmState.mount === 'moon' ? ' selected' : ''}>Moon (Outer lower edge)</option>
                </select></label>
                <label>Life Line (Green)<select id="plLife">
                  <option value="deep"${palmState.life === 'deep' ? ' selected' : ''}>Deep &amp; Clear</option>
                  <option value="forked"${palmState.life === 'forked' ? ' selected' : ''}>Forked / Double</option>
                  <option value="chained"${palmState.life === 'chained' ? ' selected' : ''}>Light / Chained</option>
                </select></label>
                <label>Head Line (Blue)<select id="plHead">
                  <option value="straight"${palmState.head === 'straight' ? ' selected' : ''}>Straight &amp; Clear</option>
                  <option value="curved"${palmState.head === 'curved' ? ' selected' : ''}>Curved / Sloping</option>
                  <option value="long"${palmState.head === 'long' ? ' selected' : ''}>Long &amp; Deep</option>
                </select></label>
                <label>Heart Line (Red)<select id="plHeart">
                  <option value="curved"${palmState.heart === 'curved' ? ' selected' : ''}>Curved Upward</option>
                  <option value="straight"${palmState.heart === 'straight' ? ' selected' : ''}>Straight &amp; Steady</option>
                  <option value="forked"${palmState.heart === 'forked' ? ' selected' : ''}>Forked End</option>
                </select></label>
                <label>Fate Line (Purple)<select id="plFate">
                  <option value="clear"${palmState.fate === 'clear' ? ' selected' : ''}>Clear Vertical</option>
                  <option value="rising"${palmState.fate === 'rising' ? ' selected' : ''}>Mid-Palm Rising</option>
                  <option value="faint"${palmState.fate === 'faint' ? ' selected' : ''}>Faint / Flexible</option>
                </select></label>
              </div>

              ${palmState.aiResult ? `
                <div class="palm-ai-res">
                  <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:6px">
                    <strong>🤖 ${S2('Gemini AI Vision Reading', 'Gemini AI பார்வை பலன்')}</strong>
                    <span class="badge b-gold">${palmState.aiResult.modelUsed}</span>
                  </div>
                  ${L2(`<p>${palmState.aiResult.aiSummaryEn}</p><p><b>Notable Lines &amp; Marks:</b> ${palmState.aiResult.specialMarksEn}</p><p><b>Combined Guidance:</b> ${palmState.aiResult.guidanceEn}</p>`,
                       `<p>${palmState.aiResult.aiSummaryTa}</p><p><b>சிறப்பு ரேகைகள்:</b> ${palmState.aiResult.specialMarksTa}</p><p><b>வழிகாட்டுதல்:</b> ${palmState.aiResult.guidanceTa}</p>`)}
                </div>` : ''}

              <div class="rem-why" style="margin-top:12px">
                <strong>🌟 ${S2('Birth Chart + Palm Synthesis', 'ஜாதகம் + கை ரேகை இணைப்பு')}</strong><br>
                <span class="lE">${pr.chartCrossEn}</span><span class="lT">${pr.chartCrossTa}</span>
              </div>
              <ul class="rem-ul" style="margin-top:10px">
                <li><b>${pr.shapeEn}</b> (${pr.shapeTa}): ${pr.shapeDesc}</li>
                <li>${pr.life}</li>
                <li>${pr.head}</li>
                <li>${pr.heart}</li>
                <li>${pr.fate}</li>
              </ul>
            </div>
          </div>
        </section>`;

      const runOfflineAutoScan = (imgUrl) => {
        const img = new Image();
        img.onload = () => {
          try {
            const res = SV.analyzePalmCanvas(img);
            palmState.shape = res.shape;
            palmState.mount = res.mount;
            palmState.life = res.life;
            palmState.head = res.head;
            palmState.heart = res.heart;
            palmState.fate = res.fate;
            palmState.creaseUrl = res.creaseDataUrl;
            palmState.showCrease = true;
            palmState.metrics = res.metrics;
            renderServicesTab();
          } catch (_) {}
        };
        img.src = imgUrl;
      };

      $('#palmModeSeg').onclick = (e) => {
        const b = e.target.closest('button'); if (!b) return;
        palmState.mode = b.dataset.pm;
        palmState.aiErr = '';
        renderServicesTab();
      };
      if ($('#palmViewSeg')) {
        $('#palmViewSeg').onclick = (e) => {
          const b = e.target.closest('button'); if (!b) return;
          palmState.showCrease = b.dataset.pv === 'crease';
          renderServicesTab();
        };
      }
      if ($('#reScanOfflineBtn')) {
        $('#reScanOfflineBtn').onclick = () => { if (palmState.photoUrl) runOfflineAutoScan(palmState.photoUrl); };
      }
      if ($('#runAiPalmBtn')) {
        $('#runAiPalmBtn').onclick = async () => {
          const key = ($('#palmApiKeyIn').value || '').trim();
          if (!key) { palmState.aiErr = 'Please paste your Gemini API Key first.'; renderServicesTab(); return; }
          if (!palmState.photoUrl) { palmState.aiErr = 'Please upload or snap a palm photo first.'; renderServicesTab(); return; }
          try { localStorage.setItem(GEMINI_KEY_STORAGE, key); } catch (_) {}
          palmState.aiLoading = true;
          palmState.aiErr = '';
          renderServicesTab();
          try {
            const img = await new Promise((resolve, reject) => {
              const im = new Image();
              im.onload = () => resolve(im);
              im.onerror = () => reject(new Error('Could not read uploaded photo.'));
              im.src = palmState.photoUrl;
            });
            const ai = await SV.analyzePalmWithGemini(img, key, c);
            ['shape', 'mount', 'life', 'head', 'heart', 'fate'].forEach((k) => { if (ai[k]) palmState[k] = ai[k]; });
            palmState.aiResult = ai;
          } catch (err) {
            palmState.aiErr = err && err.message ? err.message : 'AI Vision analysis failed.';
          } finally {
            palmState.aiLoading = false;
            renderServicesTab();
          }
        };
      }
      const bindP = (id, key) => { $(id).onchange = (e) => { palmState[key] = e.target.value; renderServicesTab(); }; };
      bindP('#plShape', 'shape'); bindP('#plMount', 'mount'); bindP('#plLife', 'life');
      bindP('#plHead', 'head'); bindP('#plHeart', 'heart'); bindP('#plFate', 'fate');
      $('#palmPhotoIn').onchange = (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        if (palmState.photoUrl) URL.revokeObjectURL(palmState.photoUrl);
        palmState.photoUrl = URL.createObjectURL(f);
        palmState.creaseUrl = '';
        palmState.metrics = null;
        palmState.aiResult = null;
        palmState.aiErr = '';
        if (palmState.mode === 'auto') runOfflineAutoScan(palmState.photoUrl);
        else renderServicesTab();
      };
    }
  }

  /* ========================================================================
     BILINGUAL AUDIO HOROSCOPE BRIEFING (WEB SPEECH API)
     ======================================================================== */
  function stopAudioBriefing() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if ($('#audioBar')) $('#audioBar').classList.remove('playing');
    if ($('#audioStatus')) $('#audioStatus').innerHTML = `🔊 ${S2('Audio Briefing Ready', 'ஒலி சுருக்கம் தயார்')}`;
  }

  function playAudioBriefing() {
    if (!activeChart) return;
    if (!('speechSynthesis' in window)) {
      $('#audioStatus').textContent = 'Browser text-to-speech is not supported on this device.';
      return;
    }
    window.speechSynthesis.cancel();
    const text = SV.buildAudioScript(activeChart, activePeyarchi, getFocusTime(), selYear, audioLang);
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = audioLang === 'ta' ? 'ta-IN' : 'en-IN';
    utt.rate = 0.96;
    const voices = window.speechSynthesis.getVoices();
    const match = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(audioLang === 'ta' ? 'ta' : 'en-in'))
      || voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(audioLang));
    if (match) utt.voice = match;
    utt.onstart = () => {
      $('#audioBar').classList.add('playing');
      $('#audioStatus').innerHTML = `🎙️ ${S2(`Playing ${selYear} Audio Briefing (${audioLang.toUpperCase()})...`, `${selYear} ஒலி சுருக்கம் ஒலிக்கிறது...`)}`;
    };
    utt.onend = utt.onerror = () => stopAudioBriefing();
    window.speechSynthesis.speak(utt);
  }

  /* ========================================================================
     TAB 4: COMPARE (2, 3 & 4 Charts — Full Pair, Trio & Quad Combinations)
     ======================================================================== */
  function renderCompareTab() {
    // Keep only valid IDs
    cmpIds = cmpIds.filter((id) => profiles.some((p) => p.id === id));
    if (cmpIds.length < 2 && profiles.length >= 2) {
      cmpIds = profiles.slice(0, 2).map((p) => p.id);
    }

    $('#cmpPicks').innerHTML = profiles.map((p) => {
      const idx = cmpIds.indexOf(p.id);
      const roleTag = cmpPurpose === 'marriage' && cmpIds.length === 2 && idx === 0
        ? ' (1st · Bride)'
        : cmpPurpose === 'marriage' && cmpIds.length === 2 && idx === 1
        ? ' (2nd · Groom)'
        : idx >= 0 ? ` (#${idx + 1})` : '';
      return `<div class="cmp-pick-wrap${idx >= 0 ? ' on' : ''}">
        <button type="button" class="cmp-pick" data-cid="${p.id}">${idx >= 0 ? '✓' : '+'} ${p.name}${roleTag}</button>
        <button type="button" class="cmp-del" data-del-cid="${p.id}" title="Delete ${p.name}" aria-label="Delete ${p.name}">✕</button>
      </div>`;
    }).join('');

    $$('#cmpPicks .cmp-pick').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.cid;
        if (cmpIds.includes(id)) {
          if (cmpIds.length > 1) cmpIds = cmpIds.filter((x) => x !== id);
        } else if (cmpIds.length < 4) {
          cmpIds.push(id);
        }
        cmpActivePairIdx = 0;
        cmpPairSwapped = false;
        cmpComboFilter = 'all';
        renderCompareTab();
      };
    });
    $$('#cmpPicks .cmp-del').forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        deleteProfileById(b.dataset.delCid);
      };
    });

    if (cmpIds.length < 2) {
      lastCompareResult = null;
      $('#cmpResults').innerHTML = `<section class="glass"><p>${S2('Please add and select at least 2 profiles to run Comparison.', 'ஒப்பீடு பார்க்க குறைந்தது 2 ஜாதகங்களைச் சேர்த்துத் தேர்ந்தெடுக்கவும்.')}</p></section>`;
      return;
    }

    const charts = cmpIds.map((id) => E.computeChart(profiles.find((p) => p.id === id)));
    const n = charts.length;
    const res = M.compareCharts(charts, cmpPurpose);
    lastCompareResult = res;

    // Element balance helper (Fire=0,4,8; Earth=1,5,9; Air=2,6,10; Water=3,7,11)
    const elemBalance = (groupCharts) => {
      const cnt = [0, 0, 0, 0];
      groupCharts.forEach((ch) => { cnt[ch.MS % 4]++; });
      const labels = ['🔥 Fire', '🌍 Earth', '💨 Air', '💧 Water'];
      return labels.map((l, i) => cnt[i] ? `${l} ${cnt[i]}` : '').filter(Boolean).join(' · ');
    };

    // Build ALL 2-person Marriage combinations C(n,2) when in Marriage mode
    const marriagePairs = [];
    if (cmpPurpose === 'marriage') {
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const mPair = M.matchMarriage(charts[i], charts[j]);
          const composite = mPair.southScore * 5 + Math.round((mPair.northTotal / 36) * 50) + (mPair.sevOk ? 5 : -5);
          marriagePairs.push({ i, j, c1: charts[i], c2: charts[j], m: mPair, composite });
        }
      }
    }
    if (cmpActivePairIdx >= marriagePairs.length) cmpActivePairIdx = 0;
    const topMarriageComposite = marriagePairs.length ? Math.max(...marriagePairs.map((x) => x.composite)) : 0;

    // Build ALL 3-person Trio combinations C(n,3) when n >= 3
    const trios = [];
    if (n >= 3) {
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          for (let k = j + 1; k < n; k++) {
            const subCharts = [charts[i], charts[j], charts[k]];
            const subRes = M.compareCharts(subCharts, cmpPurpose);
            const sortedP = [...subRes.pairs].sort((a, b) => b.score - a.score);
            const curY = new Date().getFullYear();
            const next15 = subRes.timeline.filter((r) => r.year >= curY && r.year <= curY + 15);
            const smoothYrs = next15.filter((r) => r.teamStatus === 'good').map((r) => r.year).slice(0, 4);
            const careYrs = next15.filter((r) => r.teamStatus === 'care').map((r) => r.year).slice(0, 4);
            const st = subRes.avgPairScore >= 72 ? 'good' : subRes.avgPairScore >= 52 ? 'mixed' : 'care';
            trios.push({
              charts: subCharts,
              names: subCharts.map((ch) => ch.name).join(' + '),
              avgScore: subRes.avgPairScore,
              st,
              strongest: sortedP[0],
              watch: sortedP[sortedP.length - 1],
              elements: elemBalance(subCharts),
              smoothYrs,
              careYrs
            });
          }
        }
      }
      trios.sort((a, b) => b.avgScore - a.avgScore);
    }

    // Build 4-person Quad summary when n === 4
    let quadSummary = null;
    if (n === 4) {
      const sortedAll = [...res.pairs].sort((a, b) => b.score - a.score);
      const curY = new Date().getFullYear();
      const next15 = res.timeline.filter((r) => r.year >= curY && r.year <= curY + 15);
      quadSummary = {
        names: charts.map((ch) => ch.name).join(' + '),
        avgScore: res.avgPairScore,
        st: res.avgPairScore >= 72 ? 'good' : res.avgPairScore >= 52 ? 'mixed' : 'care',
        strongest: sortedAll[0],
        watch: sortedAll[sortedAll.length - 1],
        elements: elemBalance(charts),
        smoothYrs: next15.filter((r) => r.teamStatus === 'good').map((r) => r.year).slice(0, 5),
        careYrs: next15.filter((r) => r.teamStatus === 'care').map((r) => r.year).slice(0, 5)
      };
    }

    if (cmpComboFilter === 'trios' && n < 3) cmpComboFilter = 'all';
    if (cmpComboFilter === 'quad' && n < 4) cmpComboFilter = 'all';

    let html = '';

    // 0. Combination Summary & Filter Bar (Adapts immediately to 2, 3, or 4 selected people!)
    const comboDescEn = n === 2
      ? '2 people selected → 1 Pair combination'
      : n === 3
      ? '3 people selected → 3 Pair combinations + 1 Trio (3-person) combination'
      : '4 people selected → 6 Pair combinations + 4 Trio (3-person) combinations + 1 Full 4-Person Group';
    const comboDescTa = n === 2
      ? '2 நபர்கள் → 1 இணை ஒப்பீடு'
      : n === 3
      ? '3 நபர்கள் → 3 இணைகள் + 1 மூவர் சேர்க்கை'
      : '4 நபர்கள் → 6 இணைகள் + 4 மூவர் சேர்க்கைகள் + 1 நால்வர் குழு';

    html += `
      <section class="glass">
        <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center">
          <div>
            <span class="eyebrow">✦ MULTI-CHART COMBINATION ENGINE · ${n} PEOPLE ✦</span>
            <h2 style="margin:0">${S2(`Comparing ${n} Selected Charts`, `${n} ஜாதக சேர்க்கை ஒப்பீடு`)}</h2>
            <p class="mut" style="margin:3px 0 0;font-size:0.86rem">${S2(comboDescEn, comboDescTa)}</p>
          </div>
          <div class="seg" id="cmpComboFilterSeg">
            <button type="button" data-cf="all" class="${cmpComboFilter === 'all' ? 'on' : ''}">All</button>
            <button type="button" data-cf="pairs" class="${cmpComboFilter === 'pairs' ? 'on' : ''}">2-Person Pairs (${res.pairs.length})</button>
            ${n >= 3 ? `<button type="button" data-cf="trios" class="${cmpComboFilter === 'trios' ? 'on' : ''}">3-Person Trios (${trios.length})</button>` : ''}
            ${n === 4 ? `<button type="button" data-cf="quad" class="${cmpComboFilter === 'quad' ? 'on' : ''}">4-Person Group (1)</button>` : ''}
          </div>
        </div>
      </section>`;

    // 1. ALL Selected Side-by-Side Birth Charts (D1) — Shows ALL 2, 3, or 4 people!
    html += `
      <section class="glass">
        <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px">
          <h2 style="margin:0">📜 ${S2(`All ${n} Side-by-Side Birth Charts (D1)`, `${n} பேரின் ராசி கட்டங்கள் (D1)`)}</h2>
          <span class="badge b-gold">${S2(`${n} Charts Shown`, `${n} கட்டங்கள்`)}</span>
        </div>
        <div class="charts-multi-grid">
          ${charts.map((ch, idx) => `
            <div class="chart-slot">
              <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px;padding:0 4px">
                <strong style="color:var(--gold)">#${idx + 1} · ${ch.name}</strong>
                <span class="badge b-info">${E.S[ch.LS]} Lagna · ${E.S[ch.MS]} Rasi</span>
              </div>
              <div class="chart-wrap">${buildChartSvg(ch, chartStyle, 0)}</div>
              <small class="mut" style="text-align:center">${ch.profile.dob} · ${E.NK[ch.nakIdx]} (${E.NKT[ch.nakIdx]}) Pada ${ch.pada}</small>
            </div>`).join('')}
        </div>
      </section>`;

    // 2. Marriage Detailed Section (ALL C(n,2) Pair Combinations + Active Pair Breakdown)
    if (cmpPurpose === 'marriage' && marriagePairs.length && (cmpComboFilter === 'all' || cmpComboFilter === 'pairs')) {
      const selEntry = marriagePairs[cmpActivePairIdx] || marriagePairs[0];
      const m = cmpPairSwapped ? M.matchMarriage(selEntry.c2, selEntry.c1) : selEntry.m;

      if (n >= 3) {
        html += `
          <section class="glass">
            <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px">
              <div>
                <h2 style="margin:0">💍 ${S2(`All ${marriagePairs.length} Marriage Pair Combinations`, `அனைத்து ${marriagePairs.length} திருமணப் பொருத்த சேர்க்கைகள்`)}</h2>
                <p class="mut" style="margin:2px 0 0;font-size:0.84rem">${S2('Tap any pair card below to inspect its full 10-Porutham, 36-Guna, Sevvaai & Dasha Sandhi report.', 'எந்த ஜோடியையும் தொட்டு முழு தச பொருத்தம் & 36 குண விவரத்தைப் பார்க்கவும்.')}</p>
              </div>
            </div>
            <div class="grid3">
              ${marriagePairs.map((item, idx) => {
                const isBest = item.composite === topMarriageComposite;
                return `<button type="button" class="combo-card${idx === cmpActivePairIdx ? ' on' : ''}" data-mpair="${idx}">
                  <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:6px">
                    <strong>${item.c1.name} × ${item.c2.name}</strong>
                    ${isBest ? '<span class="badge b-gold">👑 Best Match</span>' : ''}
                  </div>
                  <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:6px">
                    <span class="badge b-gold">South ${item.m.southScore}/10</span>
                    <span class="badge b-info">North ${item.m.northTotal}/36</span>
                    ${badgeHtml(item.m.badge, item.m.badge === 'good' ? 'Strong' : item.m.badge === 'mixed' ? 'Moderate' : 'Review', item.m.badge === 'good' ? 'சிறப்பு' : item.m.badge === 'mixed' ? 'நடுத்தரம்' : 'கவனம்')}
                  </div>
                  <small class="mut" style="display:block">${E.S[item.c1.MS]} (${E.NK[item.c1.nakIdx]}) × ${E.S[item.c2.MS]} (${E.NK[item.c2.nakIdx]})</small>
                  <small class="mut" style="display:block;margin-top:4px;color:var(--gold)">${idx === cmpActivePairIdx ? '✦ Viewing Full Details Below' : 'Tap to view full Porutham →'}</small>
                </button>`;
              }).join('')}
            </div>
          </section>`;
      }

      html += `
        <section class="glass">
          <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <div>
              <h2 style="margin:0">💍 ${m.bride.name} (Bride) &amp; ${m.groom.name} (Groom)</h2>
              <p class="mut">${E.S[m.bride.MS]} (${E.NK[m.bride.nakIdx]}) × ${E.S[m.groom.MS]} (${E.NK[m.groom.nakIdx]})</p>
            </div>
            <div class="row" style="gap:8px;flex-wrap:wrap">
              <button type="button" class="pill-btn" id="swapActivePairBtn">⇄ ${S2('Swap Bride & Groom', 'பெண் / ஆண் மாற்று')}</button>
              ${cmpMatchSys === 'north'
                ? badgeHtml(m.northBadge, m.northOverallEn, m.northOverallTa)
                : badgeHtml(m.southBadge, m.southOverallEn, m.southOverallTa)}
            </div>
          </div>

          <div class="sidereal-note" style="margin-top:0;margin-bottom:12px">
            <strong>${S2('Distinct Tradition Rules:', 'தனித்தனி மரபு விதிகள்:')}</strong>
            ${S2('South Indian Tamil 10-Porutham (primary) and North Indian 36-Guna Ashtakoota are evaluated independently below without mixing their scoring systems.', 'தென்னிந்திய தமிழ் தச பொருத்தம் (முதன்மை) மற்றும் வட இந்திய 36 குண பொருத்தம் இரண்டும் கலக்கப்படாமல் தனித்தனியாகக் கணிக்கப்படுகின்றன.')}
          </div>

          <div class="grid2" style="margin-bottom:12px">
            <div class="subcard" style="text-align:center">
              <strong>${S2('South Indian 10-Porutham (Primary)', 'தென்னிந்திய தச பொருத்தம் (முதன்மை)')}</strong>
              <div style="font:700 2rem Fraunces,serif;color:var(--gold)">${m.southScore} / 10</div>
              <div style="margin:6px 0">${badgeHtml(m.southBadge, m.southOverallEn, m.southOverallTa)}</div>
              <small class="mut">${S2('Rajju & Vedha checked strictly', 'ரஜ்ஜு மற்றும் வேதை முக்கியமாகப் பார்க்கப்படும்')}</small>
            </div>
            <div class="subcard" style="text-align:center">
              <strong>${S2('North Indian Ashtakoota (Separate)', 'வட இந்திய 36 குண பொருத்தம் (தனி முறை)')}</strong>
              <div style="font:700 2rem Fraunces,serif;color:var(--acc)">${m.northTotal} / 36</div>
              <div style="margin:6px 0">${badgeHtml(m.northBadge, m.northOverallEn, m.northOverallTa)}</div>
              <small class="mut">${m.nadiSame ? (m.nadiException ? 'Nadi Dosha exception noted' : 'Nadi Dosha flagged') : 'Nadi clear (8/8)'}</small>
            </div>
          </div>

          <div class="row" style="justify-content:space-between;flex-wrap:wrap;margin-bottom:8px">
            <strong>${S2('Select Tradition View', 'பொருத்த முறையைத் தேர்ந்தெடு')}</strong>
            <div class="seg" id="matchSysSeg">
              <button type="button" data-ms="south" class="${cmpMatchSys === 'south' ? 'on' : ''}">${S2('South 10-Porutham', 'தச பொருத்தம் (10)')}</button>
              <button type="button" data-ms="north" class="${cmpMatchSys === 'north' ? 'on' : ''}">${S2('North 36-Guna', '36 குணம்')}</button>
              <button type="button" data-ms="both" class="${cmpMatchSys === 'both' ? 'on' : ''}">${S2('Compare Both', 'இரண்டும்')}</button>
            </div>
          </div>

          ${cmpMatchSys !== 'north' ? `
            <h3>${S2('South Indian 10-Porutham (Dasa Porutham)', 'தச பொருத்தம் (10 பொருத்தங்கள்)')}</h3>
            <div class="tbl-wrap"><table class="jt">
              <thead><tr><th>Porutham</th><th>Status</th><th>Details</th></tr></thead>
              <tbody>${m.poruthams.map((p) => `<tr><td><b>${p.en}</b><br><small class="mut">${p.ta}</small></td><td>${badgeHtml(p.st, p.st === 'yes' ? 'Match' : p.st === 'mid' ? 'Moderate' : 'No Match', p.st === 'yes' ? 'உண்டு' : p.st === 'mid' ? 'மத்திமம்' : 'இல்லை')}</td><td>${S2(p.detailEn, p.detailTa)}</td></tr>`).join('')}</tbody>
            </table></div>` : ''}

          ${cmpMatchSys !== 'south' ? `
            <h3>${S2('North Indian Ashtakoota (36 Gunas)', 'அஷ்டகூட பொருத்தம் (36 குணங்கள்)')}</h3>
            <div class="tbl-wrap"><table class="jt">
              <thead><tr><th>Koota</th><th>Score</th><th>Notes</th></tr></thead>
              <tbody>${m.ashtakoota.map((k) => `<tr><td><b>${k.en}</b> (${k.ta})</td><td><b>${k.pts} / ${k.max}</b></td><td>${k.note}</td></tr>`).join('')}</tbody>
            </table></div>` : ''}

          <div class="grid2" style="margin-top:14px">
            <div class="subcard">
              <div class="row" style="justify-content:space-between"><strong>🔥 ${S2('Sevvaai / Mangal Dosham', 'செவ்வாய் தோஷ ஒப்பீடு')}</strong>${badgeHtml(m.sevOk ? 'good' : 'care', m.sevOk ? 'Balanced' : 'Check', m.sevOk ? 'சமநிலை' : 'கவனம்')}</div>
              <p><b>${m.bride.name}:</b> ${m.sevB.level} (${m.sevB.levelTa}) — Lag:${m.sevB.fromLag}, Mo:${m.sevB.fromMoon}, Ve:${m.sevB.fromVen}</p>
              <p><b>${m.groom.name}:</b> ${m.sevG.level} (${m.sevG.levelTa}) — Lag:${m.sevG.fromLag}, Mo:${m.sevG.fromMoon}, Ve:${m.sevG.fromVen}</p>
              ${L2(`<p class="mut">${m.sevVerdictEn}</p>`, `<p class="mut">${m.sevVerdictTa}</p>`)}
            </div>
            <div class="subcard">
              <div class="row" style="justify-content:space-between"><strong>⏳ ${S2('Dasha Sandhi Check (Up to Age 100)', 'தசா சந்தி ஆய்வு (100 வயது வரை)')}</strong>${badgeHtml(m.dashaSandhi.present ? 'mixed' : 'good', m.dashaSandhi.present ? 'Overlap Found' : 'Clear', m.dashaSandhi.present ? 'சந்தி உண்டு' : 'சந்தி இல்லை')}</div>
              ${m.dashaSandhi.present
                ? `<ul class="tl-list">${m.dashaSandhi.hits.map((h) => `<li class="st-mixed">${m.bride.name} (${h.p1} ends ${Math.floor(h.y1)}) &amp; ${m.groom.name} (${h.p2} ends ${Math.floor(h.y2)}) — ~${h.diffMonths} months apart</li>`).join('')}</ul>`
                : `<p class="mut">${S2('No close Mahadasha transitions within 12 months of each other over the 100-year span.', '100 ஆண்டு காலத்தில் இருவருக்கும் ஒரே நேரத்தில் மகா தசை மாற்றம் (தசா சந்தி) இல்லை.')}</p>`}
            </div>
          </div>
        </section>`;
    }

    // 3. 3-Person Trio Combinations (Shown whenever 3 or 4 people are selected!)
    if (trios.length && (cmpComboFilter === 'all' || cmpComboFilter === 'trios')) {
      html += `
        <section class="glass">
          <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <div>
              <h2 style="margin:0">🔺 ${S2(`3-Person Trio Combinations (${trios.length} ${trios.length === 1 ? 'Trio' : 'Trios'})`, `மூவர் சேர்க்கை ஒப்பீடு (${trios.length})`)}</h2>
              <p class="mut" style="margin:2px 0 0;font-size:0.84rem">${S2('Evaluates group synergy, element balance, strongest link, and shared years across every 3-person group.', 'ஒவ்வொரு மூவர் குழுவின் கூட்டு இணக்கம், பஞ்சபூத சமநிலை மற்றும் பொதுவான வளர்ச்சி ஆண்டுகள்.')}</p>
            </div>
          </div>
          <div class="grid2">
            ${trios.map((tr, idx) => `
              <div class="subcard${idx === 0 && trios.length > 1 ? ' now' : ''}">
                <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:6px">
                  <strong>${idx === 0 && trios.length > 1 ? '👑 ' : ''}${tr.names}</strong>
                  ${badgeHtml(tr.st, `Trio Synergy: ${tr.avgScore}%`, `இணக்கம்: ${tr.avgScore}%`)}
                </div>
                <div class="pey-pills">
                  <span class="pey-pill">${tr.elements}</span>
                  ${tr.strongest ? `<span class="pey-pill">✨ Best Link: ${tr.strongest.c1.name}↔${tr.strongest.c2.name} (${tr.strongest.score}%)</span>` : ''}
                  ${tr.watch ? `<span class="pey-pill">🧭 Watch: ${tr.watch.c1.name}↔${tr.watch.c2.name} (${tr.watch.score}%)</span>` : ''}
                </div>
                <p class="mut" style="font-size:0.83rem;margin:6px 0 0">
                  <b>${S2('Smooth Group Years', 'சாதக ஆண்டுகள்')}:</b> ${tr.smoothYrs.length ? tr.smoothYrs.join(', ') : 'Mixed / Steady'} ·
                  <b>${S2('Shared Caution', 'கவன ஆண்டுகள்')}:</b> ${tr.careYrs.length ? tr.careYrs.join(', ') : 'None in next 15 yrs'}
                </p>
              </div>`).join('')}
          </div>
        </section>`;
    }

    // 4. 4-Person Quad Group Analysis (Shown when 4 people are selected!)
    if (quadSummary && (cmpComboFilter === 'all' || cmpComboFilter === 'quad')) {
      html += `
        <section class="glass">
          <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <div>
              <h2 style="margin:0">💠 ${S2('Full 4-Person Group Combination', 'நால்வர் முழு குழு சேர்க்கை')}</h2>
              <p class="mut" style="margin:2px 0 0;font-size:0.86rem">${quadSummary.names}</p>
            </div>
            ${badgeHtml(quadSummary.st, `4-Person Synergy: ${quadSummary.avgScore}%`, `நால்வர் இணக்கம்: ${quadSummary.avgScore}%`)}
          </div>
          <div class="pey-pills">
            <span class="pey-pill">${quadSummary.elements}</span>
            <span class="pey-pill">✨ Strongest Pair: ${quadSummary.strongest.c1.name} ↔ ${quadSummary.strongest.c2.name} (${quadSummary.strongest.score}%)</span>
            <span class="pey-pill">🧭 Needs Most Care: ${quadSummary.watch.c1.name} ↔ ${quadSummary.watch.c2.name} (${quadSummary.watch.score}%)</span>
          </div>
          <p class="mut" style="margin-top:8px">
            <b>${S2('Best Shared Years (All 4)', 'நால்வருக்கும் சிறந்த ஆண்டுகள்')}:</b> ${quadSummary.smoothYrs.length ? quadSummary.smoothYrs.join(', ') : 'Balanced'} ·
            <b>${S2('Shared Sani-Caution Years', 'கூட்டு கவன ஆண்டுகள்')}:</b> ${quadSummary.careYrs.length ? quadSummary.careYrs.join(', ') : 'Clear in next 15 yrs'}
          </p>
        </section>`;
    }

    // 5. All 2-Person Pairwise Harmony Matrix (Works for 2, 3, or 4 charts)
    if (cmpComboFilter === 'all' || cmpComboFilter === 'pairs') {
      html += `
        <section class="glass">
          <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px">
            <h2>${S2(`All ${res.pairs.length} Pairwise ${cmpPurpose.toUpperCase()} Synergy Checks (${n} Charts)`, `${n} ஜாதக இணை இணக்க அட்டவணை (${res.pairs.length} இணைகள்)`)}</h2>
            <span class="badge b-gold">Heuristic Index Avg: ${res.avgPairScore}/100</span>
          </div>
          <p class="mut" style="font-size:0.82rem;margin:4px 0 8px">
            ${S2('Transparency note: The Pairwise Synergy Index (0–100) is an indicative heuristic combining Moon-sign geometry, sign-lord friendship, and Lagna links. It is not a statistical probability of marriage or business success.', 'குறிப்பு: இணை இணக்க மதிப்பெண் என்பது சந்திர ராசி மற்றும் லக்ன அடிப்படையிலான எளிய ஒப்பீட்டுக் குறியீடு மட்டுமே; இது வாழ்க்கை வெற்றியின் நிகழ்தகவு அல்ல.')}
          </p>
          <div class="grid2" style="margin-top:10px">
            ${res.pairs.map((pr) => `<div class="subcard">
              <div class="row" style="justify-content:space-between">
                <strong>${pr.c1.name} ↔ ${pr.c2.name}</strong>
                ${badgeHtml(pr.st, 'Index ' + pr.score + '/100', 'குறியீடு ' + pr.score + '/100')}
              </div>
              <p class="mut">${E.S[pr.c1.MS]} × ${E.S[pr.c2.MS]}</p>
              ${L2(`<ul style="padding-left:18px;margin:4px 0">${pr.notesEn.map((x) => `<li>${x}</li>`).join('')}</ul>`,
                   `<ul style="padding-left:18px;margin:4px 0">${pr.notesTa.map((x) => `<li>${x}</li>`).join('')}</ul>`)}
            </div>`).join('')}
          </div>
        </section>`;
    }

    // 6. Dasha Overlap & Shared Transit Stress Timeline (All N people columns!)
    const curYear = new Date().getFullYear();
    const cmpRows = cmpTimelineScope === 'upcoming' ? res.timeline.filter((row) => row.year >= curYear) : res.timeline;
    html += `
      <section class="glass">
        <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:6px">
          <h2 style="margin:0">📆 ${S2(`Shared Dasha & Transit Timeline — All ${n} People (${res.timelineStart}–${res.timelineEnd})`, `${n} பேரின் கூட்டு தசை & பெயர்ச்சி அட்டவணை (${res.timelineStart}–${res.timelineEnd})`)}</h2>
          <div class="seg" id="cmpScopeSeg">
            <button type="button" data-cs="all" class="${cmpTimelineScope === 'all' ? 'on' : ''}">All (${res.timelineStart}–${res.timelineEnd})</button>
            <button type="button" data-cs="upcoming" class="${cmpTimelineScope === 'upcoming' ? 'on' : ''}">${curYear} → ${res.timelineEnd}</button>
          </div>
        </div>
        <p class="mut">${S2('Spot smooth expansion years vs. years where multiple members face Sani pressure together (up to 100 years from DOB).', 'குடும்பம் அல்லது வணிக கூட்டாளிகள் அனைவருக்கும் சாதகமான மற்றும் கவனமான ஆண்டுகளை 100 ஆண்டுகள் வரை ஒரே பார்வையில் காண்க.')}</p>
        <div class="tbl-wrap"><table class="jt">
          <thead><tr><th>Year</th><th>Group Climate</th>${charts.map((ch) => `<th>${ch.name}</th>`).join('')}</tr></thead>
          <tbody>${cmpRows.map((row) => `<tr${row.year === selYear ? ' style="background:var(--gold-soft)"' : ''}>
            <td><b>${row.year}</b>${row.year === curYear ? ' <span class="badge b-gold">NOW</span>' : row.year === selYear ? ' <span class="badge b-info">SELECTED</span>' : ''}</td>
            <td>${badgeHtml(row.teamStatus, row.teamStatus === 'good' ? 'Smooth / Growth' : row.teamStatus === 'mixed' ? 'Balanced' : 'Shared Caution', row.teamStatus === 'good' ? 'வளர்ச்சி' : row.teamStatus === 'mixed' ? 'சமநிலை' : 'கவனம்')}</td>
            ${row.members.map((mb) => `<td><b>${mb.md}–${mb.ad}</b><br><small class="mut">${mb.saniTag}${mb.guruGood ? ' · Guru +' : ''}</small></td>`).join('')}
          </tr>`).join('')}</tbody>
        </table></div>
      </section>`;

    $('#cmpResults').innerHTML = html;
    if ($('#cmpComboFilterSeg')) {
      $('#cmpComboFilterSeg').onclick = (e) => {
        const b = e.target.closest('button'); if (!b) return;
        cmpComboFilter = b.dataset.cf;
        renderCompareTab();
      };
    }
    $$('[data-mpair]').forEach((btn) => {
      btn.onclick = () => {
        cmpActivePairIdx = +btn.dataset.mpair;
        cmpPairSwapped = false;
        renderCompareTab();
      };
    });
    if ($('#swapActivePairBtn')) {
      $('#swapActivePairBtn').onclick = () => {
        cmpPairSwapped = !cmpPairSwapped;
        renderCompareTab();
      };
    }
    if ($('#matchSysSeg')) {
      $('#matchSysSeg').onclick = (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        cmpMatchSys = b.dataset.ms;
        renderCompareTab();
      };
    }
    if ($('#cmpScopeSeg')) {
      $('#cmpScopeSeg').onclick = (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        cmpTimelineScope = b.dataset.cs;
        renderCompareTab();
      };
    }
  }

  /* ========================================================================
     TAB 5: ALL 4 INTERACTIVE 3D VIEWS + LEARN & TEMPLE GUIDE
     ======================================================================== */
  let ry = 20, rx = -58, drag = 0, lx = 0, ly = 0, wA = 0, wB = 0, dD = 0;
  let hD = () => 0, hD2 = () => 0, dDr = () => 0;
  let animStarted = false;
  const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (() => { let s = 7; return (a, b) => { s = (s * 16807) % 2147483647; return Math.round(a + (b - a) * (s / 2147483647)); }; })();
  const BODY = [['sat',125,'oklch(.5 .07 250)','Sa'],['jup',160,'oklch(.72 .15 85)','Ju'],['rah',92,'oklch(.4 .12 300)','Ra'],['ket',92,'oklch(.58 .15 40)','Ke']];

  let raf3D = 0;
  function apply3DTransforms() {
    if ($('#sc')) {
      $('#sc').style.setProperty('--rx', rx + 'deg');
      $('#sc').style.setProperty('--ry', ry + 'deg');
      $('#cy').style.setProperty('--w', wA + 'deg');
      $('#cy2').style.setProperty('--w', wB + 'deg');
      $('#dp').style.setProperty('--d', dD + 'deg');
    }
  }
  function loop3D() {
    raf3D = 0;
    if (currentTab !== '3d' || document.hidden) return;
    if (!rm) {
      if (!drag) ry += 0.12;
      if (hD && !hD()) wA += 0.12;
      if (hD2 && !hD2()) wB += 0.12;
      if (dDr && !dDr()) dD += 0.05;
    }
    apply3DTransforms();
    if (!rm || drag || (hD && hD()) || (hD2 && hD2()) || (dDr && dDr())) {
      raf3D = requestAnimationFrame(loop3D);
    }
  }
  function sync3DLoop() {
    if (currentTab === '3d' && !document.hidden && animStarted) {
      apply3DTransforms();
      if (!raf3D && !rm) raf3D = requestAnimationFrame(loop3D);
    } else if (raf3D) {
      cancelAnimationFrame(raf3D);
      raf3D = 0;
    }
  }

  function setup3DInteractions() {
    if (animStarted) { sync3DLoop(); return; }
    animStarted = true;
    const st = $('#st'), hw = $('#hw'), hw2 = $('#hw2'), dn = $('#dn');
    const ro = new ResizeObserver(() => {
      if (st.clientWidth) st.style.setProperty('--u', st.clientWidth / 520);
      if (dn.clientWidth) dn.style.setProperty('--u', dn.clientWidth / 520);
      if (hw.clientWidth) hw.style.setProperty('--u', hw.clientWidth / 380);
      if (hw2.clientWidth) hw2.style.setProperty('--u', hw2.clientWidth / 380);
    });
    [st, dn, hw, hw2].forEach((x) => ro.observe(x));

    st.onpointerdown = (e) => { drag = 1; lx = e.clientX; ly = e.clientY; st.setPointerCapture(e.pointerId); };
    st.onpointermove = (e) => { if (!drag) return; ry += (e.clientX - lx) * 0.5; rx = Math.min(-15, Math.max(-85, rx - (e.clientY - ly) * 0.3)); lx = e.clientX; ly = e.clientY; apply3DTransforms(); };
    st.onpointerup = st.onpointercancel = () => { drag = 0; };

    const spin = (el, sl, mvf, tap) => {
      let dr = 0, x0 = 0, mv = 0, t = null;
      el.addEventListener('pointerdown', (e) => { dr = 1; x0 = e.clientX; mv = 0; t = e.target.closest(sl); el.setPointerCapture(e.pointerId); });
      el.addEventListener('pointermove', (e) => { if (!dr) return; const d = e.clientX - x0; x0 = e.clientX; mv += Math.abs(d); mvf(d); apply3DTransforms(); });
      el.addEventListener('pointerup', () => { if (!dr) return; dr = 0; if (mv < 6 && t) tap(t); });
      el.addEventListener('pointercancel', () => { dr = 0; });
      return () => dr;
    };
    hD = spin(hw, '.hp', (d) => { wA += d * 0.4; }, (t) => selectHouse3D(+t.dataset.h));
    hD2 = spin(hw2, '.hp', (d) => { wB += d * 0.4; }, (t) => selectGraha3D(+t.dataset.h));
    dDr = spin(dn, '.dli', (d) => { dD += d * 0.4; }, (t) => selectDasha3D(+t.dataset.k));

    document.addEventListener('visibilitychange', sync3DLoop);
    sync3DLoop();
  }

  function render3DTab() {
    const c = activeChart;
    setup3DInteractions();

    // 1. 3D Sky Orrery (synced with global Focus Period)
    const focusT = getFocusTime();
    const P = E.posAtYear(focusT);
    const y0 = selYear;
    const ps = (a, r, cls, x = '') => `<i class="o ps ${cls}" style="--a:${-a}deg;--rr:${r}${x}"`;
    let h = '';
    for (let i = 0; i < 65; i++) h += `<i class="o sr" style="--x:${rnd(-320, 320)};--y:${rnd(-260, 260)};--z:${rnd(-320, 320)}"></i>`;
    h += `<i class="o sec" style="--f:${180 + 30 * c.LS}deg;--c:var(--gold)"></i><i class="o sec" style="--f:${180 + 30 * c.MS}deg;--c:var(--acc)"></i>`;
    for (let i = 0; i < 6; i++) h += `<i class="o sp" style="--a:${-30 * i}deg"></i>`;
    [200, 160, 125, 92, 56].forEach((r) => { h += `<i class="o rg" style="--rr:${r}"></i>`; });
    E.S.forEach((n, i) => { h += ps(i * 30 + 15, 224, 'lb' + (i === c.LS ? ' lg' : i === c.MS ? ' mn' : '')) + `>${E.ZG[i]} ${n}<small>H${c.hl(i)}</small></i>`; });
    c.L.forEach((l, i) => { h += ps(l, 38 + (i % 4) * 10, 'nt') + `>${E.AB[i]}</i>`; });
    h += ps(c.lag, 200, 'lb lg') + '>Lagna ▲</i>';
    BODY.slice(0, 3).forEach((b) => {
      for (let k = 0; k < 12; k++) {
        const yy = y0 + k;
        h += `<i class="o ps tr${k === 0 ? ' on' : ''}" style="--a:${-E.posAtYear(yy + 0.5)[b[0]]}deg;--rr:${b[1]};--c:${b[2]}">${String(yy).slice(2)}</i>`;
      }
    });
    BODY.forEach((b) => { h += ps(P[b[0]], b[1], 'pb' + (b[0] === 'sat' ? ' rg2' : ''), `;--c:${b[2]}`) + `>${b[3]}</i>`; });
    $('#sc').innerHTML = h + '<i class="o core"></i>';
    $('#ov').textContent = predMode === 0 ? `${y0}` : `${E.MO[selMonth]} ${y0}`;

    // 2. 3D 12 Houses Wheel
    const occ = (s) => c.L.map((l, i) => (E.sg(l) === s ? E.AB[i] : '')).filter(Boolean);
    $('#cy').innerHTML = Array.from({ length: 12 }, (_, hi) => {
      const s = (c.LS + hi) % 12;
      return `<div class="hp${s === c.LS ? ' lg' : ''}${s === c.MS ? ' mn' : ''}" style="--i:${hi}" data-h="${hi}"><b>${hi + 1}</b><strong>${E.S[s]}</strong><span>${E.ST[s]}</span><em>${E.TH[hi]}</em><u>${occ(s).join(' ') || '·'}</u></div>`;
    }).join('');
    selectHouse3D(0);

    // 3. 3D 9 Grahas Wheel
    $('#cy2').innerHTML = c.L.map((l, i) => {
      const dg = E.dignityOf(i, l);
      return `<div class="hp" style="--i:${i};--st:40deg;--c:${E.GC[i]}" data-h="${i}"><i class="ball${i === 6 ? ' r3' : ''}"></i><strong>${E.NM[i]}</strong><span>${E.NMT[i]}</span><em>${E.S[E.sg(l)]}, H${c.hs(i)}</em><u>${dg[0]}</u></div>`;
    }).join('');
    selectGraha3D(0);

    // 4. 3D Dasha Rings
    const md = c.dashas, TS = md[md.length - 1].e - c.tb;
    let g = '', acc = 0;
    md.forEach((d) => {
      const w = ((d.e - d.s) / TS) * 360;
      g += `hsl(${d.m * 42 + 200} 62% 54%) ${acc}deg ${acc + w}deg,`;
      acc += w;
    });
    $('#dp').style.setProperty('--g', `conic-gradient(${g.slice(0, -1)})`);
    const todayAng = Math.min(359, Math.max(0, ((focusT - c.tb) / TS) * 360));
    $('#dp').innerHTML = Array.from({ length: 7 }, (_, k) => `<i class="lay" style="--k:${k}"></i>`).join('') +
      md.map((d, k) => `<i class="dli" style="--ang:${(((d.s + d.e) / 2 - c.tb) / TS) * 360}deg" data-k="${k}"><b>${E.AB[E.pi(d.m)]}<br>${Math.round(d.e - d.s)}y</b></i>`).join('') +
      `<i class="mk" style="--c:var(--gold);--ang:${todayAng}deg"></i>`;
    const curK = Math.max(0, md.findIndex((d) => focusT >= d.s && focusT < d.e));
    selectDasha3D(curK);

    // Learn & Temple Directory
    $('#learnBox').innerHTML = E.PX.map((p, i) => `<details class="drawer">
      <summary>${E.PICO[i]} ${S2(`${E.NM[i]} — House ${c.hs(i)} (${E.S[E.sg(c.L[i])]})`, `${E.NMT[i]} — ${c.hs(i)}ஆம் வீடு (${E.ST[E.sg(c.L[i])]})`)}</summary>
      ${L2(`<p>${p.n[0]}</p><p><b>Precaution:</b> ${p.pre[0]}</p><p><b>South Temples:</b> ${p.tS.map((x) => x[0]).join('; ')} · <b>North:</b> ${p.tN.map((x) => x[0]).join('; ')}</p>`,
           `<p>${p.n[1]}</p><p><b>கவனம்:</b> ${p.pre[1]}</p><p><b>தென்னிந்தியா:</b> ${p.tS.map((x) => x[1]).join('; ')} · <b>வட இந்தியா:</b> ${p.tN.map((x) => x[1]).join('; ')}</p>`)}
    </details>`).join('');
  }

  function selectHouse3D(hi) {
    const c = activeChart, s = (c.LS + hi) % 12, ld = E.RS[s];
    const oc = c.L.map((l, i) => (E.sg(l) === s ? i : -1)).filter((i) => i >= 0);
    $$('#cy .hp').forEach((e, j) => e.classList.toggle('on', j === hi));
    $('#hx').innerHTML = `<h3 style="margin:0 0 4px">House ${hi + 1}: ${E.S[s]} (${E.ST[s]})</h3>` +
      L2(`<p>${E.HEX[hi][2]} Lord: <b>${E.NM[ld]}</b> in House ${c.hs(ld)}. ${oc.length ? 'Occupied by: ' + oc.map((i) => E.NM[i]).join(', ') + '.' : 'Empty house — lord carries results.'}</p>`,
         `<p>${E.HEX[hi][3]} அதிபதி <b>${E.NMT[ld]}</b> (${c.hs(ld)}ஆம் வீடு). ${oc.length ? 'உள்ள கிரகங்கள்: ' + oc.map((i) => E.NMT[i]).join(', ') : 'கிரகங்கள் இல்லை.'}</p>`);
  }

  function selectGraha3D(i) {
    const c = activeChart, dg = E.dignityOf(i, c.L[i]), px = E.PX[i];
    $$('#cy2 .hp').forEach((e, j) => e.classList.toggle('on', j === i));
    $('#gx').innerHTML = `<h3 style="margin:0 0 4px">${E.PICO[i]} ${E.NM[i]} (${E.NMT[i]}) — ${E.S[E.sg(c.L[i])]}, House ${c.hs(i)}</h3>` +
      L2(`<p><b>Dignity:</b> ${dg[0]}. ${px.n[0]}</p><p><b>Remedy:</b> ${px.dy[0]} · ${px.dn[0]}.</p>`,
         `<p><b>பலம்:</b> ${dg[1]}. ${px.n[1]}</p><p><b>பரிகாரம்:</b> ${px.dy[1]} · ${px.dn[1]}.</p>`);
  }

  function selectDasha3D(k) {
    const c = activeChart, d = c.dashas[k], p = E.pi(d.m);
    $$('#dp .dli').forEach((e, j) => e.classList.toggle('on', j === k));
    $('#dx').innerHTML = `<h3 style="margin:0 0 4px">${E.OR[d.m]} Mahadasha (${E.NMT[p]} தசை): ${E.ym(d.s)} – ${E.ym(d.e)}</h3>
      <p class="mut">Age ${Math.max(0, Math.round(d.s - c.tb))} to ${Math.round(d.e - c.tb)} · House ${c.hs(p)} (${E.TH[c.hs(p) - 1]})</p>
      <div class="chips" style="margin-top:6px">${d.ads.map((a) => `<span class="badge b-info">${E.OR[a.a]}: ${E.ym(a.s)}–${E.ym(a.e)}</span>`).join('')}</div>`;
  }

  /* ========================================================================
     CUSTOMIZABLE PRINT-TO-PDF JATHAKA BOOKLET GENERATOR (CHECKBOX SELECTOR)
     ======================================================================== */
  function getPdfSectionDefs() {
    const py = activePeyarchi;
    const span = py ? `${py.startYear}–${py.endYear}` : '100 Years';
    const hasCmp = Boolean(lastCompareResult && lastCompareResult.charts.length >= 2);
    const hasMarriage = Boolean(hasCmp && lastCompareResult.marriage);
    return [
      { key: 'onePage', icon: '⚡', en: 'One-Page Executive Horoscope Summary (Quick A4 Sheet)', ta: '1-பக்க சுருக்க ஜாதக அறிக்கை', hint: 'Compact single A4 page with D1 Chart, Dasha, Personal Peyarchi, Karakas & Remedies — ideal for quick WhatsApp/Gmail sharing', available: true, defaultOn: false },
      { key: 'cover', icon: '📄', en: 'Cover Page & Birth Panchang Summary', ta: 'முகப்புப் பக்கம் & பிறப்பு பஞ்சாங்க சுருக்கம்', hint: 'Name, DOB/TOB, Place, Sunrise Vara, Tithi, Current Dasha, Sevvaai Dosham', available: true },
      { key: 'charts', icon: '📜', en: 'Birth Charts (South & North D1, Navamsa D9, Dasamsa D10)', ta: 'ஜாதகக் கட்டங்கள் (ராசி, நவாம்சம், தசாம்சம்)', hint: 'Vector SVG charts in South & North Indian styles', available: true },
      { key: 'planets', icon: '🪐', en: 'Planetary Positions & Strengths Table', ta: 'கிரக நிலைகளும் பலமும்', hint: 'Sign, House, Degree, Nakshatra, Pada, Dignity, Flags & Lordship', available: true },
      { key: 'yogas', icon: '✨', en: 'Classical Yogas & Doshas', ta: 'யோகங்கள் மற்றும் தோஷங்கள்', hint: 'Identified Raja, Dhana, Mahapurusha Yogas & Doshas', available: true },
      { key: 'essentials', icon: '🌟', en: 'Personal Jyotish Essentials & Jaimini Karakas', ta: 'தனிப்பட்ட ஜோதிட சிறப்புகள் & காரகர்கள்', hint: 'Atmakaraka, Amatyakaraka, Darakaraka, Yogakaraka, Lucky Days/Colours/Ratna', available: true },
      { key: 'ashtakavarga', icon: '📊', en: 'Personal Ashtakavarga Strength (SAV & BAV)', ta: 'தனிப்பட்ட அஷ்டகவர்க்க அட்டவணை (337 பரல்கள்)', hint: '12-sign Sarvashtakavarga strength & 7-planet Bhinna Ashtakavarga table', available: true },
      { key: 'sadeSati', icon: '⛓️', en: 'Sade Sati (Ezharai Sani) Life Cycles (Age 0–100)', ta: 'ஏழரை சனி வாழ்க்கை சுழற்சிகள் (வயது 0–100)', hint: 'All lifetime 7.5-year Saturn cycles with 3-phase breakdown & Sani BAV', available: true },
      { key: 'sani', icon: '🗓️', en: `Sani Peyarchi — General & Personal (${span})`, ta: `சனி பெயர்ச்சி — பொது & தனிப்பட்ட பலன் (${span})`, hint: 'Full 100-year Saturn transits with General Rasi + Personal Lagna/BAV/Moorthi/Dasha', available: true },
      { key: 'guru', icon: '🪔', en: `Guru Peyarchi — General & Personal (${span})`, ta: `குரு பெயர்ச்சி — பொது & தனிப்பட்ட பலன் (${span})`, hint: 'Full 100-year Jupiter transits with General Rasi + Personal Lagna/BAV/Moorthi/Dasha', available: true },
      { key: 'rahuKetu', icon: '🌑', en: `Rahu–Ketu Peyarchi — General & Personal (${span})`, ta: `ராகு–கேது பெயர்ச்சி — பொது & தனிப்பட்ட பலன் (${span})`, hint: 'Full 100-year Rahu–Ketu transits with General Rasi + Personal Lagna/SAV/Dasha', available: true },
      { key: 'dashas', icon: '⏳', en: 'Vimshottari Mahadasha & Antardasha Tables', ta: 'விம்ஷோத்தரி தசா & புக்தி அட்டவணை', hint: 'Full 120-year Mahadasha & Antardasha date tables', available: true },
      { key: 'lifeAreas', icon: '🎯', en: '14 Life-Area Promise & Practical Guidance', ta: '14 வாழ்க்கை துறை பலன்கள்', hint: 'Natal star ratings & guidance across Marriage, Career, Money, Health & more', available: true },
      { key: 'remedies', icon: '🛕', en: `Personal Remedies & Temples (Focused on ${selYear})`, ta: `தனிப்பட்ட பரிகாரங்கள் & கோயில்கள் (${selYear})`, hint: 'Period-specific personal remedies, mantras, precautions & South/North temples', available: true },
      { key: 'services', icon: '🔢', en: `Numerology, Varshaphala (${selYear}–${selYear + 9}) & Gemstone Guide`, ta: `எண் கணிதம், வருஷபலம் & ரத்தின வழிகாட்டி`, hint: 'Birth/Destiny/Name numbers, Baby syllables, 10-year Solar Return & Ratna safety guide', available: true },
      { key: 'marriage', icon: '💍', en: 'Marriage Matching Report (10-Porutham & 36-Guna)', ta: 'திருமணப் பொருத்த அறிக்கை', hint: hasMarriage ? `${lastCompareResult.marriage.bride.name} & ${lastCompareResult.marriage.groom.name}` : 'Select 2+ profiles in Compare tab (Marriage mode) to enable', available: hasMarriage },
      { key: 'multiCmp', icon: '🤝', en: 'Multi-Chart Harmony & Shared 100-Year Transit Timeline', ta: 'பன்முக ஜாதக ஒப்பீடு & கூட்டு பெயர்ச்சி அட்டவணை', hint: hasCmp ? `${lastCompareResult.charts.map((x) => x.name).join(', ')}` : 'Select 2+ profiles in Compare tab to enable', available: hasCmp }
    ];
  }

  function updatePdfCount() {
    const checked = $$('#pdfCheckList input[type="checkbox"]:checked').length;
    $('#pdfCountBadge').innerHTML = S2(`${checked} selected`, `${checked} தேர்ந்தெடுக்கப்பட்டது`);
    $('#pdfModalErr').textContent = '';
  }

  function openPdfModal(mode = 'print') {
    if (!activeChart) { alert('Please create or select a chart first.'); return; }
    pdfModalMode = mode === 'share' ? 'share' : 'print';
    const isShare = pdfModalMode === 'share';
    if ($('#pdfModalTitle')) {
      $('#pdfModalTitle').innerHTML = isShare
        ? `📤 ${S2('Select Details to Share (PDF)', 'PDF பகிர வேண்டிய விவரங்கள்')}`
        : `🖨️ ${S2('Select Details to Print (PDF)', 'PDF அச்சிட வேண்டிய விவரங்கள்')}`;
    }
    if ($('#pdfShareSelectedBtn') && $('#pdfConfirmBtn')) {
      $('#pdfShareSelectedBtn').classList.toggle('primary', isShare);
      $('#pdfConfirmBtn').classList.toggle('primary', !isShare);
    }

    const syncPdfSys = () => {
      const curSys = E.getSystem();
      if ($('#pdfSysBadge')) {
        $('#pdfSysBadge').innerHTML = curSys === 'vakkiyam'
          ? S2('Vakkiyam (Traditional Tamil)', 'வாக்கிய பஞ்சாங்கம்')
          : S2('Thirukanitha (Lahiri Drik)', 'திருக்கணித பஞ்சாங்கம்');
      }
      $$('#pdfSysSeg button').forEach((x) => x.classList.toggle('on', x.dataset.sys === curSys));
    };
    syncPdfSys();
    if ($('#pdfSysSeg')) {
      $('#pdfSysSeg').onclick = (e) => {
        const b = e.target.closest('button[data-sys]'); if (!b) return;
        E.setSystem(b.dataset.sys);
        $$('#systemSeg button').forEach((x) => x.classList.toggle('on', x.dataset.sys === b.dataset.sys));
        if ($('#sysApproxBanner')) $('#sysApproxBanner').classList.toggle('hid', b.dataset.sys !== 'vakkiyam');
        if (activeId) selectProfile(activeId);
        syncPdfSys();
      };
    }

    const defs = getPdfSectionDefs();
    $('#pdfCheckList').innerHTML = defs.map((d, idx) => `
      <label class="pdf-chk${d.available ? '' : ' is-disabled'}">
        <span class="pdf-chk-num">${idx + 1}</span>
        <input type="checkbox" value="${d.key}"${d.available && d.defaultOn !== false ? ' checked' : ''}${d.available ? '' : ' disabled'}>
        <span class="pdf-chk-body">
          <strong>${idx + 1}. ${d.icon} ${S2(d.en, d.ta)}</strong>
          <small>${d.hint}</small>
        </span>
      </label>`).join('');
    $$('#pdfCheckList input[type="checkbox"]').forEach((cb) => {
      cb.onchange = updatePdfCount;
    });
    updatePdfCount();
    $('#pdfModal').classList.remove('hid');
  }

  function closePdfModal() {
    $('#pdfModal').classList.add('hid');
    $('#pdfModalErr').textContent = '';
  }

  function buildPrintBooklet(selected) {
    if (!activeChart) return;
    const sel = selected instanceof Set ? selected : new Set(getPdfSectionDefs().filter((d) => d.available && d.defaultOn !== false).map((d) => d.key));
    const c = activeChart, py = activePeyarchi, p = c.panchang;
    const focusT = getFocusTime();
    const focusJ = E.yearToJd(focusT);
    const ddNow = E.getDashaAt(c, focusT);
    const sev = E.checkSevvaiDosham(c);
    const span = `${py.startYear}–${py.endYear}`;
    const pages = [];
    let secNum = 1;

    // One-Page Executive Summary Sheet (if selected)
    const sysEnFull = c.system === 'vakkiyam' ? 'Vakkiyam Panchangam (Traditional Tamil)' : 'Thirukanitha (Chitra Paksha Lahiri)';
    const sysTaFull = c.system === 'vakkiyam' ? 'வாக்கிய பஞ்சாங்கம்' : 'திருக்கணித பஞ்சாங்கம்';
    if (sel.has('onePage')) {
      const es = c.essentials;
      const findAt = (arr) => arr.find((x) => focusJ >= x.a && focusJ <= x.b) || arr[arr.length - 1];
      const sT = findAt(py.sani), gT = findAt(py.guru), rkT = findAt(py.rahuKetu);
      const nm = SV.computeNumerology(c, selYear);
      pages.push(`<div class="pb-page pb-onepage">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #b8821c;padding-bottom:6px;margin-bottom:8px">
          <div>
            <h1>${c.name} — One-Page Vedic Jathaka Summary</h1>
            <small>${c.profile.dob} · ${c.profile.tob} · ${c.profile.place} · ${E.S[c.LS]} Lagna (${E.ST[c.LS]}) · ${E.S[c.MS]} Rasi (${E.ST[c.MS]}) · ${E.NK[c.nakIdx]} P${c.pada} · <b>${sysEnFull} / ${sysTaFull}</b></small>
          </div>
          <div style="text-align:right"><small><b>Focus Year:</b> ${selYear}<br><b>Dasha:</b> ${E.OR[ddNow[0]]}–${E.OR[ddNow[1]]}</small></div>
        </div>
        <div class="pb-grid2">
          <div class="pb-box pb-chart"><h4 style="text-align:center;margin:0 0 4px">South Indian Rasi (D1)</h4>${buildChartSvg(c, 0, 0)}</div>
          <div class="pb-box pb-chart"><h4 style="text-align:center;margin:0 0 4px">Navamsa (D9)</h4>${buildChartSvg(c, chartStyle, 2)}</div>
        </div>
        <div class="pb-grid2">
          <div class="pb-box">
            <b>Core Chart &amp; Numerology</b><br>
            Panchang: ${E.VR[p.varaIdx][0]} (${p.sunriseText}) · ${p.pakshaEn} ${p.tithiName}<br>
            Atmakaraka: ${E.NM[es.ak]} · Amatyakaraka: ${E.NM[es.amk]}${es.yk >= 0 ? ` · Yogakaraka: ${E.NM[es.yk]}` : ''}<br>
            Sevvaai Dosham: ${sev.level} · Strongest SAV: ${E.S[es.topSign.s]} (${es.topSign.pts})<br>
            Numerology: Birth ${nm.birthNum} · Destiny ${nm.destinyNum} · ${selYear} Personal Yr ${nm.personalYear}<br>
            Lucky Days: ${es.daysEn.join(', ')} · Ratna: ${es.gemEn}
          </div>
          <div class="pb-box">
            <b>Personal Transits for ${selYear}</b><br>
            <b>Sani (${E.S[sT.sign]}):</b> ${starStr(sT.personal.score)} ${sT.personal.verdictEn} (Lagna H${sT.hLag}, BAV ${sT.personal.bav}/8)<br>
            <b>Guru (${E.S[gT.sign]}):</b> ${starStr(gT.personal.score)} ${gT.personal.verdictEn} (Lagna H${gT.hLag}, BAV ${gT.personal.bav}/8)<br>
            <b>Rahu/Ketu (${E.S[rkT.sign]}/${E.S[rkT.ketuSign]}):</b> ${starStr(rkT.personal.score)} ${rkT.personal.verdictEn}<br>
            <b>Key Yogas:</b> ${c.yogas.slice(0, 4).map(([k]) => E.YT[k][0]).join(', ') || 'Balanced'}
          </div>
        </div>
        <div class="pb-box">
          <b>Focused Actionable Guidance (${selYear}):</b> ${sT.personal.summaryEn} ${gT.personal.summaryEn}
        </div>
        <div class="pb-foot">Generated offline by Jathaka 3D PWA · ${sysEnFull} (${sysTaFull}) · ${new Date().toLocaleDateString()}</div>
      </div>`);
    }

    // Cover Page & Birth Panchang Summary
    if (sel.has('cover')) {
      pages.push(`<div class="pb-page" id="pb-cover"><div class="pb-cover">
        <div>
          <p class="sub">॥ श्री गणेशाय नमः · ஓம் கணேசாய நம: ॥</p>
          <h1>${S2('Traditional Vedic Jathaka Booklet', 'பாரம்பரிய வேத ஜாதகப் புத்தகம்')}</h1>
          <h2 style="font-size:20pt;color:#221b38;margin-top:10px">${c.name}</h2>
          <p class="mut">${E.S[c.LS]} Lagna (${E.ST[c.LS]}) · ${E.S[c.MS]} Rasi (${E.ST[c.MS]}) · ${E.NK[c.nakIdx]} (${E.NKT[c.nakIdx]}) Pada ${c.pada}</p>
          <div class="pb-sys-banner">✦ ${S2(`Method: ${sysEnFull}`, `கணிப்பு முறை: ${sysTaFull}`)}</div>
        </div>
        <div class="pb-meta">
          <div><b>Date of Birth:</b> ${c.profile.dob}</div>
          <div><b>Time of Birth:</b> ${c.profile.tob}</div>
          <div><b>Birth Place:</b> ${c.profile.place}</div>
          <div><b>Coordinates / TZ:</b> ${c.profile.lat}°, ${c.profile.lon}° (UTC+${c.profile.tz})</div>
          <div><b>Calculation Method:</b> ${sysEnFull} (${sysTaFull})</div>
          <div><b>Vara (Real Sunrise):</b> ${E.VR[p.varaIdx][0]} · ${E.VR[p.varaIdx][2]} (${p.sunriseText})</div>
          <div><b>Tithi / Yoga / Karana:</b> ${p.pakshaEn} ${p.tithiName} / ${p.yogaName} / ${p.karanaName}</div>
          <div><b>Current Dasha:</b> ${E.OR[ddNow[0]]} – ${E.OR[ddNow[1]]} – ${E.OR[ddNow[2]]}</div>
          <div><b>Sevvaai Dosham:</b> ${sev.level} (${sev.levelTa})</div>
        </div>
        <div class="pb-foot">
          Generated offline by Jathaka 3D PWA · ${sysEnFull} (${sysTaFull}) · Printed on ${new Date().toLocaleDateString()}
        </div>
      </div></div>`);
    }

    // Birth Charts (South + North D1, Navamsa D9, Dasamsa D10)
    if (sel.has('charts')) {
      pages.push(`<div class="pb-page">
        <h2 class="pb-h">${secNum++}. ${S2('Birth Charts (D1 Rasi, D9 Navamsa & D10 Dasamsa)', 'ஜாதகக் கட்டங்கள் (ராசி, நவாம்சம், தசாம்சம்)')}</h2>
        <div class="pb-grid2">
          <div class="pb-box pb-chart"><h4 style="text-align:center;margin-bottom:6px">South Indian — Rasi (D1)</h4>${buildChartSvg(c, 0, 0)}</div>
          <div class="pb-box pb-chart"><h4 style="text-align:center;margin-bottom:6px">North Indian — Lagna Kundali (D1)</h4>${buildChartSvg(c, 1, 0)}</div>
          <div class="pb-box pb-chart"><h4 style="text-align:center;margin-bottom:6px">Navamsa (D9) — Marriage &amp; Dharma</h4>${buildChartSvg(c, chartStyle, 2)}</div>
          <div class="pb-box pb-chart"><h4 style="text-align:center;margin-bottom:6px">Dasamsa (D10) — Career &amp; Status</h4>${buildChartSvg(c, chartStyle, 3)}</div>
        </div>
      </div>`);
    }

    // Planetary Positions Table
    if (sel.has('planets')) {
      pages.push(`<div class="pb-page">
        <h2 class="pb-h">${secNum++}. ${S2('Planetary Positions & Strengths', 'கிரக நிலைகளும் பலமும்')}</h2>
        <table class="pb-tbl">
          <thead><tr><th>Graha</th><th>Sign &amp; House</th><th>Degree</th><th>Nakshatra (Pada)</th><th>Dignity</th><th>Flags</th><th>House Lord</th></tr></thead>
          <tbody>${c.L.map((l, i) => {
            const u = 360 / 27, nk = Math.floor(l / u), pd = Math.floor((l - nk * u) / (u / 4)) + 1;
            const dg = E.dignityOf(i, l), lr = i < 7 ? c.lordsOf(i) : [];
            return `<tr><td><b>${E.NM[i]}</b> · ${E.NMT[i]}</td><td>${E.S[E.sg(l)]}, H${c.hs(i)}</td><td>${E.fmtDeg(l)}</td><td>${E.NK[nk]} (${pd})</td><td>${dg[0]} · ${dg[1]}</td><td>${[c.rt[i] ? 'R' : '', c.comb[i] ? 'C' : ''].filter(Boolean).join(',') || '—'}</td><td>${lr.length ? lr.map(E.ord).join(', ') : '—'}</td></tr>`;
          }).join('')}</tbody>
        </table>
      </div>`);
    }

    // Classical Yogas & Doshas
    if (sel.has('yogas')) {
      pages.push(`<div class="pb-page">
        <h2 class="pb-h">${secNum++}. ${S2('Classical Yogas & Doshas Identified', 'ஜாதக யோகங்கள் மற்றும் தோஷங்கள்')}</h2>
        <div class="pb-grid2">${c.yogas.length ? c.yogas.map(([k, w]) => `<div class="pb-box"><b>${E.YT[k][0]} · ${E.YT[k][1]}</b><br><small>${w}</small><p style="font-size:8.8pt;margin:4px 0 0">${S2(E.YT[k][2], E.YT[k][3])}</p></div>`).join('') : '<div class="pb-box">No major classical Yogas matched the standard checklist.</div>'}</div>
      </div>`);
    }

    // Personal Jyotish Essentials & Jaimini Karakas
    if (sel.has('essentials')) {
      const es = c.essentials;
      pages.push(`<div class="pb-page">
        <h2 class="pb-h">${secNum++}. ${S2('Personal Jyotish Essentials & Jaimini Karakas', 'தனிப்பட்ட ஜோதிட சிறப்புகள் & காரகர்கள்')}</h2>
        <div class="pb-grid2">
          <div class="pb-box">
            <b>Jaimini Chara Karakas</b>
            <p><b>Atmakaraka (Soul):</b> ${E.NM[es.ak]} (${E.NMT[es.ak]}) · ${E.fmtDeg(c.L[es.ak])} in ${E.S[E.sg(c.L[es.ak])]}</p>
            <p><b>Amatyakaraka (Career):</b> ${E.NM[es.amk]} (${E.NMT[es.amk]}) · ${E.fmtDeg(c.L[es.amk])} in ${E.S[E.sg(c.L[es.amk])]}</p>
            <p><b>Darakaraka (Spouse):</b> ${E.NM[es.dk]} (${E.NMT[es.dk]}) · ${E.fmtDeg(c.L[es.dk])} in ${E.S[E.sg(c.L[es.dk])]}</p>
            <p><b>Lagna Lord:</b> ${E.NM[es.lagLord]} (${E.NMT[es.lagLord]})${es.yk >= 0 ? ` · <b>Yogakaraka:</b> ${E.NM[es.yk]}` : ''}</p>
          </div>
          <div class="pb-box">
            <b>Personal Lucky Profile (${E.S[c.LS]} Lagna)</b>
            <p><b>Favourable Days:</b> ${S2(es.daysEn.join(', '), es.daysTa.join(', '))}</p>
            <p><b>Lucky Colours:</b> ${S2(es.coloursEn.join(' · '), es.coloursTa.join(' · '))}</p>
            <p><b>Lucky Numbers:</b> ${es.luckyNums.join(', ')}</p>
            <p><b>Guiding Deity:</b> ${S2(es.deityEn, es.deityTa)}</p>
            <p><b>Traditional Ratna:</b> ${S2(es.gemEn, es.gemTa)} <small>(Verify with a Jyotishi before wearing)</small></p>
          </div>
        </div>
      </div>`);
    }

    // Personal Ashtakavarga Strength (SAV & BAV)
    if (sel.has('ashtakavarga')) {
      const av = c.ashtakavarga;
      pages.push(`<div class="pb-page">
        <h2 class="pb-h">${secNum++}. ${S2('Personal Ashtakavarga Strength (337 Bindus)', 'தனிப்பட்ட அஷ்டகவர்க்க அட்டவணை (337 பரல்கள்)')}</h2>
        <p style="font-size:8.8pt;margin-bottom:6px">SAV ≥ 30 = Strong transit powerhouse · 25–29 = Balanced · &lt; 25 = Needs extra care during heavy transits.</p>
        <table class="pb-tbl">
          <thead><tr><th>Graha</th>${E.S.map((s) => `<th>${s.slice(0, 3)}</th>`).join('')}<th>Total</th></tr></thead>
          <tbody>
            ${av.bav.map((row, pIdx) => `<tr><td><b>${E.NM[pIdx]}</b></td>${row.map((v) => `<td>${v}</td>`).join('')}<td><b>${row.reduce((a, b) => a + b, 0)}</b></td></tr>`).join('')}
            <tr style="background:#fdf4e0"><td><b>SAV</b></td>${av.sav.map((v) => `<td><b>${v}</b></td>`).join('')}<td><b>${av.total}</b></td></tr>
          </tbody>
        </table>
      </div>`);
    }

    // Sade Sati Life Cycles (Age 0-100)
    if (sel.has('sadeSati')) {
      pages.push(`<div class="pb-page">
        <h2 class="pb-h">${secNum++}. ${S2('Sade Sati (Ezharai Sani) Life Cycles (Age 0–100)', 'ஏழரை சனி வாழ்க்கை சுழற்சிகள் (வயது 0–100)')}</h2>
        <div class="pb-box"><b>Life Sade Sati Cycles (Moon Sign: ${E.S[c.MS]} / ${E.ST[c.MS]})</b>
          <table class="pb-tbl" style="margin-top:6px">
            <thead><tr><th>Cycle</th><th>Start → End</th><th>Phase Breakdown (12th, 1st, 2nd from Moon &amp; Personal Sani BAV)</th></tr></thead>
            <tbody>${py.sadeSati.map((cy, i) => `<tr><td><b>Cycle ${i + 1}</b></td><td>${E.dtxt(cy.a)} → ${E.dtxt(cy.b)}</td><td>${cy.phases.map((ph) => { const ps = (c.MS + (ph.p === 1 ? 11 : ph.p === 2 ? 0 : 1)) % 12; return `Ph${ph.p} (${E.S[ps]}, BAV ${c.ashtakavarga.bav[6][ps]}/8): ${E.dtxt(ph.fa)}–${E.dtxt(ph.eb)}`; }).join(' · ')}</td></tr>`).join('')}</tbody>
          </table>
        </div>
        <div class="pb-box"><b>Saturn Precautions &amp; Temples:</b> ${E.PX[6].pre[0]} · <b>South:</b> ${E.PX[6].tS.map((x) => x[0]).join('; ')} · <b>North:</b> ${E.PX[6].tN.map((x) => x[0]).join('; ')}</div>
      </div>`);
    }

    const chunkRows = (arr, size) => {
      const out = [];
      for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
      return out;
    };

    // Sani Peyarchi Timeline (100 Years — General & Personal, chunked cleanly for A4 & canvas safety)
    if (sel.has('sani')) {
      const n = secNum++;
      const chunks = chunkRows(py.sani, 22);
      chunks.forEach((chunk, ci) => {
        pages.push(`<div class="pb-page">
          <h2 class="pb-h">${n}. ${S2(`Sani Peyarchi — General & Personal (${span})${chunks.length > 1 ? ` · Part ${ci + 1}/${chunks.length}` : ''}`, `சனி பெயர்ச்சி — பொது & தனிப்பட்ட பலன் (${span})`)}</h2>
          <table class="pb-tbl">
            <thead><tr><th>Period &amp; Sign</th><th>General (${E.S[c.MS]} Rasi)</th><th>Personal (${c.name} · ${E.S[c.LS]} Lagna)</th></tr></thead>
            <tbody>${chunk.map((v) => { const per = v.personal; return `<tr><td><b>${E.dtxt(v.a)} – ${E.dtxt(v.b)}</b>${v.retroDip ? ' (↩R)' : ''}<br>${E.S[v.sign]} (${E.ST[v.sign]})<br><small>Moon ${E.ord(v.hMoon)} · Lagna ${E.ord(v.hLag)}</small></td><td><span class="pb-tag-g">GENERAL</span> <b>${S2(v.info.t, v.info.tt)}</b><br>${S2(v.info.e, v.info.ta)}</td><td><span class="pb-tag-p">PERSONAL</span> ${starStr(per.score)} <b>${S2(per.verdictEn, per.verdictTa)}</b><br><small>${per.binduLabelEn} · ${per.moorthi.en.split(' (')[0]} · Dasha: ${per.mdName}–${per.adName}${per.natalHits.length ? ' · Over Natal ' + per.natalHits.join(',') : ''}</small><br>${S2(per.summaryEn, per.summaryTa)}</td></tr>`; }).join('')}</tbody>
          </table>
        </div>`);
      });
    }

    // Guru Peyarchi Timeline (100 Years — General & Personal)
    if (sel.has('guru')) {
      const n = secNum++;
      const chunks = chunkRows(py.guru, 22);
      chunks.forEach((chunk, ci) => {
        pages.push(`<div class="pb-page">
          <h2 class="pb-h">${n}. ${S2(`Guru Peyarchi — General & Personal (${span})${chunks.length > 1 ? ` · Part ${ci + 1}/${chunks.length}` : ''}`, `குரு பெயர்ச்சி — பொது & தனிப்பட்ட பலன் (${span})`)}</h2>
          <table class="pb-tbl">
            <thead><tr><th>Period &amp; Sign</th><th>General (${E.S[c.MS]} Rasi)</th><th>Personal (${c.name} · ${E.S[c.LS]} Lagna)</th></tr></thead>
            <tbody>${chunk.map((v) => { const per = v.personal; return `<tr><td><b>${E.dtxt(v.a)} – ${E.dtxt(v.b)}</b>${v.retroDip ? ' (↩R)' : ''}<br>${E.S[v.sign]} (${E.ST[v.sign]})<br><small>Moon ${E.ord(v.hMoon)} · Lagna ${E.ord(v.hLag)}</small></td><td><span class="pb-tag-g">GENERAL</span> <b>${S2(v.info.t, v.info.tt)}</b> (Aspects ${v.aspects.join(',')})<br>${S2(v.info.e, v.info.ta)}</td><td><span class="pb-tag-p">PERSONAL</span> ${starStr(per.score)} <b>${S2(per.verdictEn, per.verdictTa)}</b><br><small>${per.binduLabelEn} · ${per.moorthi.en.split(' (')[0]} · Dasha: ${per.mdName}–${per.adName}${per.natalHits.length ? ' · Over Natal ' + per.natalHits.join(',') : ''}</small><br>${S2(per.summaryEn, per.summaryTa)}</td></tr>`; }).join('')}</tbody>
          </table>
        </div>`);
      });
    }

    // Rahu-Ketu Peyarchi Timeline (100 Years — General & Personal)
    if (sel.has('rahuKetu')) {
      const n = secNum++;
      const chunks = chunkRows(py.rahuKetu, 22);
      chunks.forEach((chunk, ci) => {
        pages.push(`<div class="pb-page">
          <h2 class="pb-h">${n}. ${S2(`Rahu–Ketu Peyarchi — General & Personal (${span})${chunks.length > 1 ? ` · Part ${ci + 1}/${chunks.length}` : ''}`, `ராகு–கேது பெயர்ச்சி — பொது & தனிப்பட்ட பலன் (${span})`)}</h2>
          <table class="pb-tbl">
            <thead><tr><th>Period &amp; Signs</th><th>General (${E.S[c.MS]} Rasi)</th><th>Personal (${c.name} · ${E.S[c.LS]} Lagna)</th></tr></thead>
            <tbody>${chunk.map((v) => { const per = v.personal; return `<tr><td><b>${E.dtxt(v.a)} – ${E.dtxt(v.b)}</b><br>Ra ${E.S[v.sign]} / Ke ${E.S[v.ketuSign]}<br><small>Ra Moon ${E.ord(v.hMoon)} · Lagna ${E.ord(v.hLag)}</small></td><td><span class="pb-tag-g">GENERAL</span> <b>${S2(v.info.t, v.info.tt)}</b><br>${S2(v.info.e, v.info.ta)}</td><td><span class="pb-tag-p">PERSONAL</span> ${starStr(per.score)} <b>${S2(per.verdictEn, per.verdictTa)}</b><br><small>${per.binduLabelEn} · Dasha: ${per.mdName}–${per.adName}${per.natalHits.length ? ' · Over Natal ' + per.natalHits.join(',') : ''}</small><br>${S2(per.summaryEn, per.summaryTa)}</td></tr>`; }).join('')}</tbody>
          </table>
        </div>`);
      });
    }

    // Vimshottari Mahadasha & Antardasha Booklet
    if (sel.has('dashas')) {
      const dashaNum = secNum++;
      const renderDashaSlice = (slice, title) => `<div class="pb-page">
        <h2 class="pb-h">${title}</h2>
        <div class="pb-grid2">${slice.map((d) => `<div class="pb-box">
          <b>${E.OR[d.m]} Mahadasha (${E.NMT[E.pi(d.m)]} தசை)</b><br>
          <small>${E.ym(d.s)} – ${E.ym(d.e)} (Age ${Math.max(0, Math.round(d.s - c.tb))}–${Math.round(d.e - c.tb)})</small>
          <table class="pb-tbl" style="margin:4px 0 0;font-size:8pt">
            <thead><tr><th>Antardasha</th><th>Period</th></tr></thead>
            <tbody>${d.ads.map((a) => `<tr><td>${E.OR[a.a]} (${E.NMT[E.pi(a.a)]})</td><td>${E.ym(a.s)} – ${E.ym(a.e)}</td></tr>`).join('')}</tbody>
          </table>
        </div>`).join('')}</div>
      </div>`;
      pages.push(renderDashaSlice(c.dashas.slice(0, 4), `${dashaNum}. Vimshottari Mahadasha & Antardasha (Part 1)`));
      pages.push(renderDashaSlice(c.dashas.slice(4), `${dashaNum}. Vimshottari Mahadasha & Antardasha (Part 2)`));
    }

    // 14 Life Areas
    if (sel.has('lifeAreas')) {
      pages.push(`<div class="pb-page">
        <h2 class="pb-h">${secNum++}. ${S2('14 Life-Area Promise & Practical Guidance', '14 வாழ்க்கை துறை பலன்கள்')}</h2>
        <table class="pb-tbl">
          <thead><tr><th>Life Area</th><th>Natal Rating</th><th>Practical Guidance</th></tr></thead>
          <tbody>${AREAS.map((a) => `<tr><td><b>${a[1]}</b> (${a[2]})</td><td>${starStr(natalAreaScore(c, a[3], a[4]))}</td><td>${S2(a[7], a[8])}</td></tr>`).join('')}</tbody>
        </table>
      </div>`);
    }

    // Navagraha Remedies & Temple Guide
    if (sel.has('remedies')) {
      pages.push(`<div class="pb-page">
        <h2 class="pb-h">${secNum++}. ${S2('Navagraha Remedies, Mantras & Temple Guide', 'நவகிரக பரிகாரங்கள் & கோயில் வழிகாட்டி')}</h2>
        <table class="pb-tbl">
          <thead><tr><th>Planet</th><th>Day / Mantra</th><th>South &amp; North India Temples</th></tr></thead>
          <tbody>${E.PX.map((px, i) => `<tr><td><b>${E.NM[i]}</b> (${E.NMT[i]})</td><td>${px.dy[0]}<br><small>${px.mt.split(' · ')[0]}</small></td><td>South: ${px.tS[0][0]} · North: ${px.tN[0][0]}</td></tr>`).join('')}</tbody>
        </table>
        <div class="pb-foot">${E.DISC[0]} ${E.DISC[1]}</div>
      </div>`);
    }

    // Numerology, Varshaphala & Gemstone Guide
    if (sel.has('services')) {
      const nm = SV.computeNumerology(c, selYear);
      const vp = SV.computeVarshaphala(c, selYear);
      const gm = SV.computeGemstoneGuide(c);
      pages.push(`<div class="pb-page">
        <h2 class="pb-h">${secNum++}. ${S2(`Numerology, Varshaphala (${selYear}–${selYear + 9}) & Gemstone Guide`, `எண் கணிதம், வருஷபலம் & ரத்தின வழிகாட்டி`)}</h2>
        <div class="pb-grid2">
          <div class="pb-box">
            <b>Numerology Profile</b><br>
            Birth Number: <b>${nm.birthNum}</b> (${nm.bInfo.planet}) · Destiny: <b>${nm.destinyNum}</b> (${nm.dInfo.planet})<br>
            Personal Year (${selYear}): <b>${nm.personalYear}</b> · Chaldean Name: <b>${nm.vib.chaldeanSingle}</b> (${nm.vib.chaldeanCompound})<br>
            Nakshatra Baby Syllables (${E.NK[c.nakIdx]} P${c.pada}): <b>${nm.padaSylEn}</b> (${nm.allSylEn})
          </div>
          <div class="pb-box">
            <b>Gemstone Safety Guide (${E.S[c.LS]} Lagna)</b><br>
            ${gm.recs.map((r) => `<b>${r.type}:</b> ${r.gem.name} (${r.gem.metal}, ${r.gem.finger})`).join('<br>')}
            ${gm.avoid.length ? `<br><small><b>Avoid:</b> ${gm.avoid.map((a) => a.gem.name).join(', ')}</small>` : ''}
          </div>
        </div>
        <table class="pb-tbl">
          <thead><tr><th>Year (Age)</th><th>Solar Return</th><th>Varsha Lagna</th><th>Muntha &amp; Varshesh</th><th>Annual Outlook</th></tr></thead>
          <tbody>${vp.map((v) => `<tr><td><b>${v.year}</b> (${v.age})</td><td>${v.srDate}</td><td>${E.S[v.vLagSign]}</td><td>H${v.munthaHouse} ${E.S[v.munthaSign]} · ${E.NM[v.varshesh]}</td><td>${starStr(v.stars)} ${v.mInfo.en}</td></tr>`).join('')}</tbody>
        </table>
      </div>`);
    }

    // Marriage Matching Report (if selected & available)
    if (sel.has('marriage') && lastCompareResult && lastCompareResult.marriage) {
      const m = lastCompareResult.marriage;
      pages.push(`<div class="pb-page">
        <h2 class="pb-h">${secNum++}. Marriage Matching Report — ${m.bride.name} &amp; ${m.groom.name}</h2>
        <div class="pb-box"><b>Verdict:</b> ${S2(m.overallEn, m.overallTa)} · <b>South 10-Porutham:</b> ${m.southScore}/10 · <b>North 36-Guna:</b> ${m.northTotal}/36<br><b>Sevvaai Dosham:</b> ${S2(m.sevVerdictEn, m.sevVerdictTa)}</div>
        <div class="pb-grid2">
          <div><h4>South Indian 10-Porutham</h4><table class="pb-tbl"><thead><tr><th>Porutham</th><th>Result</th></tr></thead><tbody>${m.poruthams.map((x) => `<tr><td>${x.en} (${x.ta})</td><td><b>${x.st.toUpperCase()}</b></td></tr>`).join('')}</tbody></table></div>
          <div><h4>North Indian 36-Guna Ashtakoota</h4><table class="pb-tbl"><thead><tr><th>Koota</th><th>Score</th></tr></thead><tbody>${m.ashtakoota.map((x) => `<tr><td>${x.en}</td><td>${x.pts}/${x.max}</td></tr>`).join('')}</tbody></table></div>
        </div>
        <div class="pb-grid2" style="margin-top:8px">
          <div class="pb-box pb-chart"><h4 style="text-align:center">${m.bride.name} (D1)</h4>${buildChartSvg(m.bride, chartStyle, 0)}</div>
          <div class="pb-box pb-chart"><h4 style="text-align:center">${m.groom.name} (D1)</h4>${buildChartSvg(m.groom, chartStyle, 0)}</div>
        </div>
      </div>`);
    }

    // Multi-Chart Comparison & Shared 100-Year Transit Timeline (if selected & available)
    if (sel.has('multiCmp') && lastCompareResult && lastCompareResult.charts.length >= 2) {
      const r = lastCompareResult;
      pages.push(`<div class="pb-page">
        <h2 class="pb-h">${secNum++}. Multi-Chart Comparison &amp; Shared Transit Timeline (${r.timelineStart}–${r.timelineEnd})</h2>
        <div class="pb-grid2">${r.pairs.map((pr) => `<div class="pb-box"><b>${pr.c1.name} ↔ ${pr.c2.name} (${pr.score}%)</b><br><small>${pr.notesEn.join(' ')}</small></div>`).join('')}</div>
        <table class="pb-tbl">
          <thead><tr><th>Year</th><th>Team Climate</th>${r.charts.map((ch) => `<th>${ch.name}</th>`).join('')}</tr></thead>
          <tbody>${r.timeline.map((row) => `<tr><td><b>${row.year}</b></td><td>${row.teamStatus.toUpperCase()}</td>${row.members.map((mb) => `<td>${mb.md}–${mb.ad} (${mb.saniTag})</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>`);
    }

    $('#printBooklet').innerHTML = pages.join('');

    // Build Hyperlinked Table of Contents (உள்ளடக்கம்) for multi-section PDF booklets
    const bookletEl = $('#printBooklet');
    const headings = [...bookletEl.querySelectorAll('.pb-page h2.pb-h')];
    if (headings.length >= 2) {
      const tocItems = [];
      const seenSec = new Set();
      headings.forEach((h, idx) => {
        const anchorId = `pb-sec-${idx + 1}`;
        h.id = anchorId;
        const txt = h.textContent.trim();
        const baseKey = txt.replace(/\s*·\s*Part\s+\d+\/\d+/i, '');
        if (!seenSec.has(baseKey)) {
          seenSec.add(baseKey);
          tocItems.push({ id: anchorId, label: baseKey, num: tocItems.length + 1 });
        }
      });
      const tocHtml = `<div class="pb-page" id="pb-toc-page">
        <h2 class="pb-h">${S2('Table of Contents', 'உள்ளடக்கம் (பொருளடக்கம்)')}</h2>
        <div class="pb-sys-banner" style="margin:0 0 10px">✦ ${c.name} · ${S2(sysEnFull, sysTaFull)}</div>
        <div class="pb-toc">
          <p style="font-size:9pt;color:#5d5478;margin:0 0 6px">${S2('Click any section title below to jump directly to that section in this PDF document:', 'கீழே உள்ள எந்தத் தலைப்பையும் சொடுக்கி அந்தப் பகுதிக்கு நேரடியாகச் செல்லவும்:')}</p>
          <ol class="pb-toc-list">
            ${tocItems.map((it) => `<li><a href="#${it.id}">${it.label}</a><a href="#${it.id}" style="font-size:8.5pt;color:#8c5c00">→ #${it.num}</a></li>`).join('')}
          </ol>
        </div>
        <div class="pb-foot">${S2(`Generated by Jathaka 3D PWA · ${sysEnFull}`, `ஜாதகம் 3D · ${sysTaFull}`)} · ${new Date().toLocaleDateString()}</div>
      </div>`;
      const coverEl = bookletEl.querySelector('#pb-cover');
      if (coverEl) coverEl.insertAdjacentHTML('afterend', tocHtml);
      else bookletEl.insertAdjacentHTML('afterbegin', tocHtml);
    }

    // Add consistent page numbers to every printable booklet page
    const allPages = [...bookletEl.querySelectorAll('.pb-page')];
    const totalP = allPages.length;
    allPages.forEach((pg, idx) => {
      if (pg.id === 'pb-cover') return;
      pg.insertAdjacentHTML('beforeend', `<div class="pb-page-foot"><span>Jathaka 3D · ${c.name} · ${sysEnFull}</span><span>Page ${idx + 1} of ${totalP}</span></div>`);
    });
  }

  /* ========================================================================
     LAZY LOADER FOR PDF LIBRARIES (Loaded ONLY when Share PDF is clicked!)
     ======================================================================== */
  let pdfLibsPromise = null;
  function loadExternalScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('Failed to load ' + src));
      document.head.appendChild(s);
    });
  }
  function ensurePdfLibs() {
    if (typeof window.html2canvas === 'function' && window.jspdf && window.jspdf.jsPDF) {
      return Promise.resolve();
    }
    if (!pdfLibsPromise) {
      pdfLibsPromise = Promise.all([
        typeof window.html2canvas === 'function'
          ? Promise.resolve()
          : loadExternalScript('https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js'),
        window.jspdf && window.jspdf.jsPDF
          ? Promise.resolve()
          : loadExternalScript('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js')
      ]).catch((err) => { pdfLibsPromise = null; throw err; });
    }
    return pdfLibsPromise;
  }

  /* ========================================================================
     SMART SHARE PDF (html2canvas + jsPDF — Mobile Web Share + Desktop WA/Gmail)
     ======================================================================== */
  function closeShareModal() {
    shareCancelToken++;
    $('#shareModal').classList.add('hid');
    $('#printBooklet').classList.remove('pb-capture');
    if (shareObjectUrl) {
      URL.revokeObjectURL(shareObjectUrl);
      shareObjectUrl = null;
    }
  }

  function triggerBlobDownload(blob, filename) {
    if (shareObjectUrl) URL.revokeObjectURL(shareObjectUrl);
    shareObjectUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = shareObjectUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function generateAndSharePdf(selectedSet = null) {
    if (!activeChart) { alert('Please create or select a chart first.'); return; }
    const token = ++shareCancelToken;
    const modal = $('#shareModal');
    const statusEl = $('#shareStatus');
    const progWrap = $('#shareProgressWrap');
    const progBar = $('#shareProgressBar');
    const actionsEl = $('#shareActions');
    const booklet = $('#printBooklet');

    modal.classList.remove('hid');
    actionsEl.classList.add('hid');
    actionsEl.innerHTML = '';
    progWrap.classList.remove('hid');
    progBar.style.width = '0%';

    if (typeof window.html2canvas !== 'function' || !window.jspdf || !window.jspdf.jsPDF) {
      statusEl.textContent = isPureTamil() ? 'PDF பகிர்வு கருவிகளை ஏற்றுகிறது...' : 'Loading PDF export libraries on demand...';
      try {
        await ensurePdfLibs();
      } catch (_) {
        progWrap.classList.add('hid');
        statusEl.innerHTML = S2(
          'PDF share libraries require an internet connection to load on demand. You can still use PDF Booklet → Save as PDF completely offline!',
          'PDF பகிர்வு நூலகம் இணைய இணைப்பு தேவைப்படுகிறது. ஆஃப்லைனில் PDF புத்தகம் → Save as PDF பயன்படுத்தவும்.'
        );
        return;
      }
      if (token !== shareCancelToken) return;
    }

    buildPrintBooklet(selectedSet);
    const pageEls = [...booklet.querySelectorAll('.pb-page')];
    if (!pageEls.length) {
      progWrap.classList.add('hid');
      statusEl.textContent = 'No sections selected to export.';
      return;
    }

    statusEl.textContent = `Preparing page 1 of ${pageEls.length}...`;
    booklet.classList.add('pb-capture');

    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
      const pdfW = 190; // 210mm - 2*10mm margins
      const pdfH = 277; // 297mm - 2*10mm margins
      let firstPage = true;

      for (let i = 0; i < pageEls.length; i++) {
        if (token !== shareCancelToken) return;
        statusEl.textContent = `Preparing page ${i + 1} of ${pageEls.length}...`;
        progBar.style.width = `${Math.round(((i + 0.5) / pageEls.length) * 100)}%`;
        await new Promise((r) => setTimeout(r, 15));
        if (token !== shareCancelToken) return;

        const canvas = await window.html2canvas(pageEls[i], {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff'
        });
        if (token !== shareCancelToken) return;

        const pxPerMm = canvas.width / pdfW;
        const pageSlicePx = Math.floor(pdfH * pxPerMm);

        if (canvas.height <= pageSlicePx * 1.04) {
          const ratio = Math.min(pdfW / canvas.width, pdfH / canvas.height);
          const w = canvas.width * ratio;
          const h = canvas.height * ratio;
          const x = (210 - w) / 2;
          if (!firstPage) doc.addPage();
          doc.addImage(canvas.toDataURL('image/jpeg', 0.9), 'JPEG', x, 10, w, h);
          firstPage = false;
        } else {
          for (let sy = 0; sy < canvas.height; sy += pageSlicePx) {
            const sh = Math.min(pageSlicePx, canvas.height - sy);
            const slice = document.createElement('canvas');
            slice.width = canvas.width;
            slice.height = sh;
            const ctx = slice.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, slice.width, slice.height);
            ctx.drawImage(canvas, 0, sy, canvas.width, sh, 0, 0, canvas.width, sh);
            if (!firstPage) doc.addPage();
            doc.addImage(slice.toDataURL('image/jpeg', 0.9), 'JPEG', 10, 10, pdfW, sh / pxPerMm);
            firstPage = false;
          }
        }
        progBar.style.width = `${Math.round(((i + 1) / pageEls.length) * 100)}%`;
      }

      if (token !== shareCancelToken) return;

      const c = activeChart;
      const safeName = (c.name || 'Chart').replace(/[^a-z0-9_-]/gi, '_');
      const filename = `Jathaka_${safeName}.pdf`;
      const pdfBlob = doc.output('blob');
      const pdfFile = new File([pdfBlob], filename, { type: 'application/pdf' });
      const shareTitle = `${c.name} — Vedic Jathaka Booklet`;
      const shareSummary = `Vedic Jathaka Booklet for ${c.name} (${E.S[c.LS]} Lagna · ${E.S[c.MS]} Rasi · ${E.NK[c.nakIdx]} Pada ${c.pada}). Generated with Jathaka 3D PWA.`;
      const canNativeShare = Boolean(navigator.canShare && navigator.canShare({ files: [pdfFile] }));

      progWrap.classList.add('hid');
      actionsEl.classList.remove('hid');

      if (canNativeShare) {
        statusEl.innerHTML = `✅ ${S2(`PDF ready (${filename})! Tap below to share directly.`, `PDF தயார் (${filename})! நேரடியாகப் பகிர கீழே அழுத்தவும்.`)}`;
        actionsEl.innerHTML = `
          <button type="button" class="pill-btn primary" id="nativeShareBtn">📲 ${S2('Tap to Share (WhatsApp / Mail)', 'பகிர் (WhatsApp / மின்னஞ்சல்)')}</button>
          <button type="button" class="pill-btn" id="downloadPdfBtn">⬇️ ${S2('Download PDF', 'PDF பதிவிறக்கு')}</button>`;
        $('#nativeShareBtn').onclick = async () => {
          try {
            await navigator.share({ files: [pdfFile], title: shareTitle, text: shareSummary });
          } catch (err) {
            if (err && err.name !== 'AbortError') {
              triggerBlobDownload(pdfBlob, filename);
            }
          }
        };
        $('#downloadPdfBtn').onclick = () => triggerBlobDownload(pdfBlob, filename);
      } else {
        triggerBlobDownload(pdfBlob, filename);
        const waUrl = `https://wa.me/?text=${encodeURIComponent(shareSummary)}`;
        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(shareSummary + '\n\n(Please attach the downloaded PDF: ' + filename + ')')}`;
        statusEl.innerHTML = `✅ ${S2(`Downloaded ${filename}! Choose how you'd like to share:`, `${filename} பதிவிறக்கப்பட்டது! பகிர கீழே தேர்ந்தெடுக்கவும்:`)}`;
        actionsEl.innerHTML = `
          <a class="pill-btn share-btn-wa" href="${waUrl}" target="_blank" rel="noopener noreferrer">💬 ${S2('Open WhatsApp Web', 'WhatsApp Web திற')}</a>
          <a class="pill-btn share-btn-gmail" href="${gmailUrl}" target="_blank" rel="noopener noreferrer">✉️ ${S2('Open Gmail', 'Gmail திற')}</a>
          <button type="button" class="pill-btn" id="downloadPdfAgainBtn">⬇️ ${S2('Download PDF Again', 'மீண்டும் பதிவிறக்கு')}</button>
          <div class="share-note">
            ${L2(`<b>Tip:</b> Drag and drop the downloaded <b>${filename}</b> file from your Downloads folder into the WhatsApp chat or Gmail compose window.`,
                 `<b>குறிப்பு:</b> உங்கள் Downloads கோப்புறையிலிருந்து <b>${filename}</b> கோப்பை இழுத்து WhatsApp அல்லது Gmail செய்தியில் இணைத்து அனுப்பவும்.`)}
          </div>`;
        $('#downloadPdfAgainBtn').onclick = () => triggerBlobDownload(pdfBlob, filename);
      }
    } catch (err) {
      if (token !== shareCancelToken) return;
      progWrap.classList.add('hid');
      statusEl.textContent = `Could not generate Share PDF (${err && err.message ? err.message : 'error'}). Please use 🖨️ PDF Booklet → Save as PDF instead.`;
    } finally {
      booklet.classList.remove('pb-capture');
    }
  }

  /* ---------- Navigation, Lazy Tab Rendering & Multi-User Auth/Tracker ---------- */
  function switchTab(tab) {
    currentTab = tab;
    $$('#bottomNav button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    $$('.tab-view').forEach((v) => v.classList.toggle('hid', v.id !== 'view-' + tab));
    if (activeChart && (dirtyTabs.has(tab) || tab === '3d')) {
      renderTabNow(tab);
    }
    sync3DLoop();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderAllViews() {
    if (!activeChart) return;
    markTabsDirty();
    renderTabNow(currentTab);
  }

  function refreshUserBadge() {
    const sess = AU ? AU.getSession() : null;
    const isAdm = Boolean(AU && AU.isAdmin());
    if ($('#userBadgeLbl')) {
      $('#userBadgeLbl').textContent = sess ? `${isAdm ? '🛡️' : '👤'} ${sess.name}` : '👤 Guest';
    }
    if ($('#adminNavBtn')) $('#adminNavBtn').classList.toggle('hid', !isAdm);
    if ($('#openAdminBtn')) $('#openAdminBtn').classList.toggle('hid', !isAdm);
    if ($('#openTrackerBtn')) $('#openTrackerBtn').classList.toggle('hid', !isAdm);
  }

  /* ========================================================================
     DEDICATED ADMIN PAGE (Tracking, User Accounts & Location Measurement)
     ======================================================================== */
  function renderAdminPage() {
    const box = $('#adminPageContent');
    if (!box || !TR || !AU) return;
    if (!AU.isAdmin()) {
      box.innerHTML = `<section class="glass"><h2>🛡️ ${S2('Admin Access Required', 'நிர்வாக அனுமதி தேவை')}</h2><p class="mut">${S2('Sign in with the Administrator account to view full user tracking & measurement analytics.', 'முழுமையான பயனர் இடப் பதிவு & அளவீட்டு அறிக்கையைக் காண நிர்வாகக் கணக்கில் உள்நுழையவும்.')}</p></section>`;
      return;
    }
    const st = TR.getStats();
    const webhook = TR.getWebhookUrl();
    const thiruCnt = st.logs.filter((l) => l.system !== 'vakkiyam').length;
    const vakCnt = st.logs.filter((l) => l.system === 'vakkiyam').length;

    box.innerHTML = `
      <section class="hero-banner hero-cosmos" style="margin-bottom:18px">
        <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:14px;align-items:center">
          <div class="row" style="gap:16px;align-items:center">
            <div class="sum-l-badge">${SV.svgIcon('shield', 'l', 'ico-gold')}</div>
            <div>
              <span class="eyebrow"><span class="lE">✦ ADMIN CONTROL &amp; MEASUREMENT SUITE ✦</span><span class="lT">✦ நிர்வாகம் &amp; பயனர் அளவீட்டு தளம் ✦</span></span>
              <h2 style="margin:0"><span class="lE">User Tracking, Location Analytics &amp; Account Control</span><span class="lT">பயனர் கண்காணிப்பு, இடப் பதிவு &amp; கணக்கு நிர்வாகம்</span></h2>
            </div>
          </div>
          <div class="row" style="gap:8px;flex-wrap:wrap">
            <button type="button" class="pill-btn primary" id="admGpsBtn">📍 <span class="lE">Capture Exact GPS</span><span class="lT">GPS இடம் பதிவு</span></button>
            <button type="button" class="pill-btn" id="admCsvBtn">⬇️ CSV</button>
            <button type="button" class="pill-btn" id="admJsonBtn">⬇️ JSON</button>
            <button type="button" class="pill-btn danger-btn" id="admClearLogsBtn">🗑️ <span class="lE">Clear Logs</span><span class="lT">பதிவு அழி</span></button>
          </div>
        </div>
      </section>

      <section class="glass">
        <div class="sum-kpi-grid">
          <div class="sum-kpi"><div class="sum-kpi-ico">${SV.svgIcon('star', 'm', 'ico-gold')}</div><small class="mut">${S2('Registered Users', 'பதிவு பயனர்கள்')}</small><strong>${st.totalUsers}</strong></div>
          <div class="sum-kpi"><div class="sum-kpi-ico">${SV.svgIcon('spark', 'm', 'ico-acc')}</div><small class="mut">${S2('Total Login Sessions', 'மொத்த உள்நுழைவுகள்')}</small><strong>${st.totalLogins}</strong></div>
          <div class="sum-kpi"><div class="sum-kpi-ico">${SV.svgIcon('globe', 'm', 'ico-good')}</div><small class="mut">${S2('Unique Locations', 'இடங்கள்')}</small><strong>${st.uniqueLocations}</strong></div>
          <div class="sum-kpi"><div class="sum-kpi-ico">${SV.svgIcon('pin', 'm', 'ico-gold')}</div><small class="mut">${S2('Latest Location', 'சமீபத்திய இடம்')}</small><strong>${TR.formatLocation(st.latest)}</strong></div>
          <div class="sum-kpi"><div class="sum-kpi-ico">${SV.svgIcon('sun', 'm', 'ico-acc')}</div><small class="mut">${S2('Thirukanitha Logins', 'திருக்கணித பயன்பாடு')}</small><strong>${thiruCnt}</strong></div>
          <div class="sum-kpi"><div class="sum-kpi-ico">${SV.svgIcon('temple', 'm', 'ico-gold')}</div><small class="mut">${S2('Vakkiyam Logins', 'வாக்கிய பயன்பாடு')}</small><strong>${vakCnt}</strong></div>
        </div>
        <p class="mut" id="admStatusMsg" style="margin-top:10px;font-size:0.84rem"></p>
      </section>

      <section class="glass">
        <div class="srv-hero">
          <div class="srv-hero-ico">${SV.svgIcon('globe', 'l', 'ico-good')}</div>
          <div>
            <h2 style="margin:0">${S2('Login Locations Breakdown & Live Activity Log', 'உள்நுழைவு இடங்கள் & நேரடி பதிவு அட்டவணை')}</h2>
            <p class="mut" style="margin:2px 0 0;font-size:0.84rem">${S2('Click any coordinate pair to view that login location on Google Maps.', 'எந்த ஆயத்தொலைவையும் தட்டி Google Maps-இல் காண்க.')}</p>
          </div>
        </div>
        ${st.topLocations.length ? `<div class="pey-pills" style="margin-bottom:14px">${st.topLocations.map(([loc, cnt]) => `<span class="pey-pill">📍 ${loc} (${cnt})</span>`).join('')}</div>` : ''}
        <div class="tbl-wrap">
          <table class="jt">
            <thead><tr><th>#</th><th>${S2('User', 'பயனர்')}</th><th>${S2('Location', 'இடம்')}</th><th>${S2('Coordinates (Maps)', 'ஆயம் (வரைபடம்)')}</th><th>${S2('Device & Browser', 'சாதனம்')}</th><th>${S2('Method', 'முறை')}</th><th>${S2('Login Time', 'நேரம்')}</th></tr></thead>
            <tbody>${st.logs.length ? st.logs.map((r, i) => {
              const mapLink = r.lat != null && r.lon != null
                ? `<a href="https://www.google.com/maps?q=${r.lat},${r.lon}" target="_blank" rel="noopener noreferrer" style="color:var(--gold);font-weight:700">📍 ${r.lat}, ${r.lon}</a>`
                : '—';
              return `<tr>
                <td><b>${i + 1}</b></td>
                <td><b>${r.name}</b><br><small class="mut">${r.username}</small></td>
                <td>${TR.formatLocation(r)}<br><small class="mut">${r.timezone || ''}</small></td>
                <td>${mapLink}<br><small class="mut">${r.source || ''}</small></td>
                <td>${r.device} · ${r.os}<br><small class="mut">${r.browser} (${r.screen})</small></td>
                <td><span class="badge b-info">${r.system === 'vakkiyam' ? 'வாக்கியம்' : 'திருக்கணிதம்'}</span></td>
                <td><small>${r.localTime || r.timestamp}</small></td>
              </tr>`;
            }).join('') : `<tr><td colspan="7" class="mut">${S2('No login events recorded yet.', 'இன்னும் பதிவு இல்லை.')}</td></tr>`}</tbody>
          </table>
        </div>
      </section>

      <section class="glass">
        <div class="srv-hero">
          <div class="srv-hero-ico">${SV.svgIcon('shield', 'l', 'ico-acc')}</div>
          <div>
            <h2 style="margin:0">${S2('Registered Multi-User Accounts (SHA-256 Protected)', 'பதிவு செய்யப்பட்ட பயனர் கணக்குகள்')}</h2>
            <p class="mut" style="margin:2px 0 0;font-size:0.84rem">${S2('Passwords are never stored in plaintext — only salted SHA-256 hashes are saved.', 'கடவுச்சொற்கள் SHA-256 குறியாக்கத்துடன் பாதுகாப்பாக சேமிக்கப்படுகின்றன.')}</p>
          </div>
        </div>
        <div class="tbl-wrap">
          <table class="jt">
            <thead><tr><th>#</th><th>${S2('Name', 'பெயர்')}</th><th>${S2('Username', 'பயனர் பெயர்')}</th><th>${S2('Role', 'பங்கு')}</th><th>${S2('Logins', 'உள்நுழைவு')}</th><th>${S2('Last Login', 'கடைசி நுழைவு')}</th><th>${S2('Action', 'செயல்')}</th></tr></thead>
            <tbody>${st.users.map((u, idx) => `<tr>
              <td>${idx + 1}</td>
              <td><b>${u.name}</b></td>
              <td><code>${u.username}</code></td>
              <td><span class="badge ${u.role === 'admin' ? 'b-gold' : 'b-info'}">${u.role === 'admin' ? '🛡️ Admin' : '👤 User'}</span></td>
              <td>${u.loginCount || 0}</td>
              <td><small>${u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : '—'}</small></td>
              <td>${u.id === 'u_admin_default' ? '<span class="mut">Protected</span>' : `<button type="button" class="pill-btn danger-btn" data-adm-delu="${u.id}" style="padding:4px 10px;font-size:0.76rem">✕ Delete</button>`}</td>
            </tr>`).join('')}</tbody>
          </table>
        </div>

        <details class="drawer" style="margin-top:16px">
          <summary>🌐 ${S2('Centralized Multi-Device Webhook (Google Sheets / API)', 'மைய தரவு Webhook இணைப்பு (Google Sheets)')}</summary>
          <p class="mut" style="font-size:0.83rem;margin:6px 0">${S2('Since GitHub Pages is static client-side hosting, each browser stores logs in localStorage by default. Paste an HTTPS Webhook URL (e.g. Google Apps Script Web App) below to push every login location automatically to your central sheet.', 'அனைத்து பயனர்களின் உள்நுழைவு இடங்களையும் ஒரே Google Sheet-இல் பெற HTTPS Webhook URL-ஐ உள்ளிடவும்.')}</p>
          <div class="row" style="gap:8px;margin-top:8px">
            <input id="admWebhookIn" type="url" value="${webhook.replace(/"/g, '&quot;')}" placeholder="https://script.google.com/macros/s/.../exec">
            <button type="button" class="pill-btn primary" id="admWebhookSaveBtn">${S2('Save Webhook', 'சேமி')}</button>
          </div>
        </details>
      </section>`;

    $('#admGpsBtn').onclick = async () => {
      $('#admStatusMsg').textContent = 'Requesting precise GPS location...';
      try {
        const res = await TR.capturePreciseGps();
        $('#admStatusMsg').textContent = `✓ Updated GPS: ${res.city} (${res.lat}, ${res.lon})`;
        renderAdminPage();
      } catch (err) {
        $('#admStatusMsg').textContent = err.message;
      }
    };
    $('#admCsvBtn').onclick = () => TR.exportCsv();
    $('#admJsonBtn').onclick = () => TR.exportJson();
    $('#admClearLogsBtn').onclick = () => {
      if (!confirm('Clear all recorded login location logs?')) return;
      TR.clearLogs();
      renderAdminPage();
    };
    $('#admWebhookSaveBtn').onclick = () => {
      TR.setWebhookUrl($('#admWebhookIn').value);
      $('#admStatusMsg').textContent = '✓ Centralized Webhook URL saved.';
    };
    $$('[data-adm-delu]').forEach((btn) => {
      btn.onclick = () => {
        if (!confirm('Delete this user account and their saved charts from this device?')) return;
        AU.deleteUser(btn.dataset.admDelu);
        renderAdminPage();
      };
    });
  }

  function showAuthGate() {
    const scr = $('#authScreen');
    if (!scr) return;
    scr.classList.remove('hid');
    $('#authErr').textContent = '';
    const users = AU ? AU.getUsers() : [];
    const qa = $('#authQuickAccounts');
    if (qa) {
      if (users.length) {
        qa.classList.remove('hid');
        qa.innerHTML = `<span class="mut" style="font-size:0.74rem;width:100%;text-align:center">${S2('Registered accounts on this device:', 'இந்த சாதனத்தில் உள்ள கணக்குகள்:')}</span>` +
          users.map((u) => `<button type="button" class="pill-btn" data-quick-u="${u.username}" style="padding:4px 10px;font-size:0.76rem">👤 ${u.name} (${u.username})</button>`).join('');
        qa.onclick = (e) => {
          const b = e.target.closest('button[data-quick-u]');
          if (!b) return;
          authMode = 'login';
          syncAuthModeUi();
          $('#authUserIn').value = b.dataset.quickU;
          $('#authPassIn').focus();
        };
      } else {
        qa.classList.add('hid');
      }
    }
    if (window.JCosmic && window.JCosmic.mountLoginWheel && $('#loginCanvas')) {
      window.JCosmic.mountLoginWheel($('#loginCanvas'));
    }
  }

  function hideAuthGate() {
    const scr = $('#authScreen');
    if (scr) scr.classList.add('hid');
    if (window.JCosmic && window.JCosmic.unmountLoginWheel) {
      window.JCosmic.unmountLoginWheel();
    }
  }

  function syncAuthModeUi() {
    $$('#authModeSeg button').forEach((x) => x.classList.toggle('on', x.dataset.am === authMode));
    if ($('#authNameWrap')) $('#authNameWrap').classList.toggle('hid', authMode !== 'register');
    if ($('#authNameIn')) $('#authNameIn').required = authMode === 'register';
    if ($('#authSubmitBtn')) {
      $('#authSubmitBtn').innerHTML = authMode === 'register'
        ? `✨ ${S2('Create Account & Enter', 'கணக்கு உருவாக்கி நுழை')}`
        : `✦ ${S2('Enter Celestial Portal', 'ஜாதக உலகில் நுழை')}`;
    }
    if ($('#authErr')) $('#authErr').textContent = '';
  }

  function onUserSignedIn(user) {
    hideAuthGate();
    refreshUserBadge();
    if (TR) TR.recordLogin(user, E.getSystem());
    loadProfiles();
    cmpIds = [];
    if (profiles.length) selectProfile(profiles[0].id);
    else {
      activeId = null; activeChart = null; activePeyarchi = null;
      $('#appViews').classList.add('hid');
      renderProfileStrip();
      openForm(null);
    }
    showToast(`✦ ${isPureTamil() ? `வரவேற்கிறோம், ${user.name}` : `Welcome, ${user.name}`}`);
  }

  function openTrackerModal() {
    if (!TR || !$('#trackerModal')) return;
    renderTrackerModalBody();
    $('#trackerModal').classList.remove('hid');
  }

  function renderTrackerModalBody() {
    const st = TR.getStats();
    const webhook = TR.getWebhookUrl();
    $('#trackerModalBody').innerHTML = `
      <div class="sum-kpi-grid" style="margin-bottom:14px">
        <div class="sum-kpi"><small class="mut">${S2('Registered Users', 'பதிவு பயனர்கள்')}</small><strong>${st.totalUsers}</strong></div>
        <div class="sum-kpi"><small class="mut">${S2('Total Logins', 'மொத்த உள்நுழைவு')}</small><strong>${st.totalLogins}</strong></div>
        <div class="sum-kpi"><small class="mut">${S2('Unique Locations', 'இடங்கள்')}</small><strong>${st.uniqueLocations}</strong></div>
        <div class="sum-kpi"><small class="mut">${S2('Latest Location', 'சமீபத்திய இடம்')}</small><strong>${TR.formatLocation(st.latest)}</strong></div>
      </div>
      <div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">
        <button type="button" class="pill-btn primary" id="trGpsBtn">📍 ${S2('Update Precise GPS Location', 'துல்லிய GPS இடம் பதிவு')}</button>
        <button type="button" class="pill-btn" id="trCsvBtn">⬇️ ${S2('Export CSV', 'CSV பதிவிறக்கு')}</button>
        <button type="button" class="pill-btn" id="trJsonBtn">⬇️ ${S2('Export JSON', 'JSON பதிவிறக்கு')}</button>
        <button type="button" class="pill-btn danger-btn" id="trClearBtn">🗑️ ${S2('Clear Logs', 'பதிவு அழி')}</button>
      </div>
      <p class="mut" id="trStatusMsg" style="font-size:0.82rem;min-height:1.1em"></p>
      ${st.topLocations.length ? `<div class="subcard" style="margin-bottom:12px">
        <strong>🗺️ ${S2('Locations Breakdown', 'இட வாரியான எண்ணிக்கை')}</strong>
        <div class="pey-pills" style="margin-top:8px">${st.topLocations.slice(0, 8).map(([loc, cnt]) => `<span class="pey-pill">📍 ${loc} (${cnt})</span>`).join('')}</div>
      </div>` : ''}
      <div class="tbl-wrap" style="max-height:260px;overflow-y:auto">
        <table class="jt">
          <thead><tr><th>#</th><th>${S2('User', 'பயனர்')}</th><th>${S2('Location', 'இடம்')}</th><th>${S2('Coords / Source', 'ஆயம் / மூலம்')}</th><th>${S2('Device', 'சாதனம்')}</th><th>${S2('Method', 'முறை')}</th><th>${S2('Time', 'நேரம்')}</th></tr></thead>
          <tbody>${st.logs.length ? st.logs.map((r, i) => `<tr>
            <td>${i + 1}</td>
            <td><b>${r.name}</b><br><small class="mut">${r.username}</small></td>
            <td>${TR.formatLocation(r)}<br><small class="mut">${r.timezone || ''}</small></td>
            <td>${r.lat != null && r.lon != null ? `${r.lat}, ${r.lon}` : '—'}<br><small class="mut">${r.source || ''}</small></td>
            <td>${r.device} · ${r.os}<br><small class="mut">${r.browser} (${r.screen})</small></td>
            <td>${r.system === 'vakkiyam' ? 'வாக்கியம்' : 'திருக்கணிதம்'}</td>
            <td><small>${r.localTime || r.timestamp}</small></td>
          </tr>`).join('') : `<tr><td colspan="7" class="mut">${S2('No login events recorded yet.', 'இன்னும் பதிவு இல்லை.')}</td></tr>`}</tbody>
        </table>
      </div>
      <details class="drawer" style="margin-top:12px">
        <summary>🌐 ${S2('Optional: Centralized Webhook URL (Google Sheets / Custom API)', 'விருப்பம்: மைய தரவு Webhook இணைப்பு')}</summary>
        <p class="mut" style="font-size:0.8rem;margin:6px 0">${S2('Because GitHub Pages has no backend database, logs are stored per-device by default. Paste an HTTPS Webhook URL (e.g. Google Apps Script) to automatically send all user login locations to your central sheet.', 'அனைத்து சாதன பயனர் இடங்களையும் ஒரே Google Sheet-இல் சேகரிக்க HTTPS Webhook இணைப்பை உள்ளிடவும்.')}</p>
        <div class="row" style="gap:8px">
          <input id="trWebhookIn" type="url" value="${webhook.replace(/"/g, '&quot;')}" placeholder="https://script.google.com/macros/s/.../exec">
          <button type="button" class="pill-btn active" id="trWebhookSaveBtn">${S2('Save', 'சேமி')}</button>
        </div>
      </details>`;

    $('#trGpsBtn').onclick = async () => {
      $('#trStatusMsg').textContent = 'Requesting GPS location...';
      try {
        const res = await TR.capturePreciseGps();
        $('#trStatusMsg').textContent = `✓ Updated exact GPS: ${res.city} (${res.lat}, ${res.lon})`;
        renderTrackerModalBody();
      } catch (err) {
        $('#trStatusMsg').textContent = err.message;
      }
    };
    $('#trCsvBtn').onclick = () => TR.exportCsv();
    $('#trJsonBtn').onclick = () => TR.exportJson();
    $('#trClearBtn').onclick = () => {
      if (!confirm('Clear all login location history?')) return;
      TR.clearLogs();
      renderTrackerModalBody();
    };
    $('#trWebhookSaveBtn').onclick = () => {
      TR.setWebhookUrl($('#trWebhookIn').value);
      $('#trStatusMsg').textContent = '✓ Webhook URL saved.';
    };
  }

  function bindEvents() {
    // Sync Panchangam System Switcher (Thirukanitha vs Vakkiyam) + Honest Approximation Notice
    const syncSysSeg = () => {
      const curSys = E.getSystem();
      $$('#systemSeg button').forEach((x) => x.classList.toggle('on', x.dataset.sys === curSys));
      if ($('#sysApproxBanner')) $('#sysApproxBanner').classList.toggle('hid', curSys !== 'vakkiyam');
    };
    syncSysSeg();
    if ($('#systemSeg')) {
      $('#systemSeg').onclick = (e) => {
        const b = e.target.closest('button[data-sys]'); if (!b) return;
        const next = E.setSystem(b.dataset.sys);
        syncSysSeg();
        if (activeId) selectProfile(activeId);
        showToast(next === 'vakkiyam'
          ? (isPureTamil() ? '📜 வாக்கிய பஞ்சாங்கம் செயலில் உள்ளது' : '📜 Switched to Vakkiyam (வாக்கியம்) method')
          : (isPureTamil() ? '✦ திருக்கணித பஞ்சாங்கம் செயலில் உள்ளது' : '✦ Switched to Thirukanitha (திருக்கணிதம்) method'));
      };
    }

    // 3D Login Screen & Analytics Modal wiring
    if ($('#authModeSeg')) {
      $('#authModeSeg').onclick = (e) => {
        const b = e.target.closest('button[data-am]'); if (!b) return;
        authMode = b.dataset.am;
        syncAuthModeUi();
      };
    }
    if ($('#authForm')) {
      $('#authForm').onsubmit = async (e) => {
        e.preventDefault();
        if (!AU) return;
        const res = authMode === 'register'
          ? await AU.register({ name: $('#authNameIn').value, username: $('#authUserIn').value, password: $('#authPassIn').value })
          : await AU.login({ username: $('#authUserIn').value, password: $('#authPassIn').value });
        if (!res.ok) {
          $('#authErr').textContent = res.err;
          return;
        }
        $('#authPassIn').value = '';
        onUserSignedIn(res.user);
      };
    }
    if ($('#authGuestBtn')) {
      $('#authGuestBtn').onclick = () => {
        if (!AU) return;
        const res = AU.loginAsGuest('Guest Explorer');
        onUserSignedIn(res.user);
      };
    }
    // Login Screen Language Toggle (synced with main topbar)
    const setLang = (lang) => {
      document.body.dataset.l = lang;
      $$('#langSeg button').forEach((x) => x.classList.toggle('on', x.dataset.l === lang));
      $$('#authLangSeg button').forEach((x) => x.classList.toggle('on', x.dataset.l === lang));
      try { localStorage.setItem('jathaka3d_lang', lang); } catch (_) {}
      if (activeChart) {
        renderProfileStrip();
        renderActiveHeader();
        renderGlobalControls();
        markTabsDirty();
        renderTabNow(currentTab);
      }
      showToast(lang === 'en' ? 'Language: English' : lang === 'ta' ? 'மொழி: தமிழ்' : 'Language: English + தமிழ்');
    };
    if ($('#authLangSeg')) {
      $('#authLangSeg').onclick = (e) => {
        const b = e.target.closest('button[data-l]');
        if (b) setLang(b.dataset.l);
      };
    }

    const doSignOut = () => {
      if (AU) AU.signOut();
      if (currentTab === 'admin') switchTab('home');
      refreshUserBadge();
      showAuthGate();
    };
    if ($('#signOutBtn')) $('#signOutBtn').onclick = doSignOut;
    if ($('#topSignOutBtn')) $('#topSignOutBtn').onclick = doSignOut;
    if ($('#openAdminBtn')) $('#openAdminBtn').onclick = () => switchTab('admin');
    if ($('#openTrackerBtn')) $('#openTrackerBtn').onclick = () => {
      if (AU && AU.isAdmin()) switchTab('admin');
      else openTrackerModal();
    };
    if ($('#closeTrackerModal')) $('#closeTrackerModal').onclick = () => $('#trackerModal').classList.add('hid');
    if ($('#trackerModal')) $('#trackerModal').onclick = (e) => { if (e.target === $('#trackerModal')) $('#trackerModal').classList.add('hid'); };

    // Top bar toggles (with localStorage persistence & tactile confirmation)
    const applyPrefs = () => {
      try {
        const l = localStorage.getItem('jathaka3d_lang');
        const m = localStorage.getItem('jathaka3d_mode');
        const th = localStorage.getItem('jathaka3d_theme_v2');
        if (l && ['en', 'ta', 'both'].includes(l)) {
          document.body.dataset.l = l;
          $$('#langSeg button').forEach((x) => x.classList.toggle('on', x.dataset.l === l));
          $$('#authLangSeg button').forEach((x) => x.classList.toggle('on', x.dataset.l === l));
        }
        if (m && ['0', '1', '2'].includes(m)) {
          document.body.dataset.m = m;
          $$('#modeSeg button').forEach((x) => x.classList.toggle('on', x.dataset.m === m));
        }
        if (th && ['light', 'dark'].includes(th)) {
          document.documentElement.dataset.theme = th;
        }
      } catch (_) {}
    };
    applyPrefs();

    $('#langSeg').onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      setLang(b.dataset.l);
    };
    $('#modeSeg').onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      document.body.dataset.m = b.dataset.m;
      $$('#modeSeg button').forEach((x) => x.classList.toggle('on', x === b));
      try { localStorage.setItem('jathaka3d_mode', b.dataset.m); } catch (_) {}
      const labels = {
        '1': 'Plain Mode — Everyday, jargon-free guidance',
        '0': 'Jyotish Mode — Classical Vedic terms, houses & bindus',
        '2': 'Both Mode — Jyotish + Plain side-by-side'
      };
      showToast(labels[b.dataset.m] || 'Display mode updated');
    };
    $('#themeBtn').onclick = () => {
      const root = document.documentElement;
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('jathaka3d_theme_v2', root.dataset.theme); } catch (_) {}
    };
    $('#sharePdfBtn').onclick = () => openPdfModal('share');
    $('#closeShareModal').onclick = closeShareModal;
    $('#shareModal').onclick = (e) => { if (e.target === $('#shareModal')) closeShareModal(); };
    $('#pdfBtn').onclick = () => openPdfModal('print');
    $('#pdfCloseBtn').onclick = closePdfModal;
    $('#pdfCancelBtn').onclick = closePdfModal;
    $('#pdfModal').onclick = (e) => { if (e.target === $('#pdfModal')) closePdfModal(); };
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!$('#pdfModal').classList.contains('hid')) closePdfModal();
        if (!$('#shareModal').classList.contains('hid')) closeShareModal();
        if ($('#trackerModal') && !$('#trackerModal').classList.contains('hid')) $('#trackerModal').classList.add('hid');
      }
    });
    $('#pdfSelectAllBtn').onclick = () => {
      $$('#pdfCheckList input[type="checkbox"]:not(:disabled)').forEach((cb) => { cb.checked = true; });
      updatePdfCount();
    };
    $('#pdfClearAllBtn').onclick = () => {
      $$('#pdfCheckList input[type="checkbox"]:not(:disabled)').forEach((cb) => { cb.checked = false; });
      updatePdfCount();
    };
    $('#pdfOnePageBtn').onclick = () => {
      $$('#pdfCheckList input[type="checkbox"]:not(:disabled)').forEach((cb) => { cb.checked = cb.value === 'onePage'; });
      updatePdfCount();
    };
    $('#pdfShareSelectedBtn').onclick = () => {
      const chosen = new Set($$('#pdfCheckList input[type="checkbox"]:checked').map((cb) => cb.value));
      if (!chosen.size) {
        $('#pdfModalErr').textContent = 'Please select at least one section to share.';
        return;
      }
      closePdfModal();
      generateAndSharePdf(chosen);
    };
    $('#pdfConfirmBtn').onclick = () => {
      const chosen = new Set($$('#pdfCheckList input[type="checkbox"]:checked').map((cb) => cb.value));
      if (!chosen.size) {
        $('#pdfModalErr').textContent = 'Please select at least one section to print.';
        return;
      }
      buildPrintBooklet(chosen);
      closePdfModal();
      setTimeout(() => window.print(), 120);
    };

    // Profile strip & actions (click to select, ✕ to delete inline, 🧹 Clear Cache)
    $('#profStrip').onclick = (e) => {
      const del = e.target.closest('button[data-del-pid]');
      if (del) { deleteProfileById(del.dataset.delPid); return; }
      const b = e.target.closest('button[data-pid]');
      if (b) selectProfile(b.dataset.pid);
    };
    $('#newProfBtn').onclick = () => openForm(null);
    if ($('#clearCacheBtn')) $('#clearCacheBtn').onclick = clearAllCacheAndData;
    $('#addForCmpBtn').onclick = () => openForm(null);
    $('#cancelFormBtn').onclick = () => $('#formPanel').classList.add('hid');
    $('#editActiveBtn').onclick = () => {
      const p = profiles.find((x) => x.id === activeId);
      if (p) openForm(p);
    };
    $('#quickCompareBtn').onclick = () => switchTab('compare');

    // Audio Briefing Player
    $('#audioBtn').onclick = () => {
      if (!activeChart) return;
      $('#audioBar').classList.toggle('hid');
      if ($('#audioBar').classList.contains('hid')) stopAudioBriefing();
    };
    $('#audioCloseBtn').onclick = () => { stopAudioBriefing(); $('#audioBar').classList.add('hid'); };
    $('#audioPlayBtn').onclick = playAudioBriefing;
    $('#audioStopBtn').onclick = stopAudioBriefing;
    $('#audioLangSeg').onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      audioLang = b.dataset.al;
      $$('#audioLangSeg button').forEach((x) => x.classList.toggle('on', x === b));
      stopAudioBriefing();
    };

    // Services sub-tabs
    $('#srvNavSeg').onclick = (e) => {
      const b = e.target.closest('button[data-sv]'); if (!b) return;
      activeService = b.dataset.sv;
      $$('#srvNavSeg button').forEach((x) => x.classList.toggle('on', x === b));
      renderServicesTab();
    };

    // Guided Birth Form: Ambiguity-Safe India Place Search, Online Nominatim Cache & Review Card
    function getGeoCache() {
      try { return JSON.parse(localStorage.getItem(GEO_CACHE_KEY) || '{}'); } catch (_) { return {}; }
    }
    function setGeoCache(qKey, arr) {
      try {
        const c = getGeoCache();
        c[qKey] = arr;
        const keys = Object.keys(c);
        if (keys.length > 40) delete c[keys[0]];
        localStorage.setItem(GEO_CACHE_KEY, JSON.stringify(c));
      } catch (_) {}
    }

    async function searchPlaceOnline(q) {
      const key = q.toLowerCase();
      const cached = getGeoCache()[key];
      if (Array.isArray(cached) && cached.length) return cached;
      // Prioritize India results while still allowing international cities
      const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${encodeURIComponent(q)}`;
      const res = await fetch(url);
      if (!res.ok) return [];
      const data = await res.json();
      if (!Array.isArray(data) || !data.length) return [];
      const mapped = data.map((item) => {
        const la = parseFloat(item.lat), lo = parseFloat(item.lon);
        const ad = item.address || {};
        const town = ad.city || ad.town || ad.village || ad.suburb || ad.county || (item.display_name || q).split(',')[0];
        const state = ad.state || ad.state_district || ad.region || '';
        const country = ad.country || '';
        const tzName = E.estimateTzNameFromCoords(la, lo);
        const tz = E.estimateTzFromCoords(la, lo);
        return { n: town, g: state, country, la, lo, tz, tzName, ab: country !== 'India' };
      });
      setGeoCache(key, mapped);
      return mapped;
    }

    async function resolvePlaceWithFallback(explicitSearch = false) {
      if (resolvePlaceInput(explicitSearch)) return true;
      const q = $('#fPlace').value.trim();
      if (!q || q.length < 2) return false;
      // If local candidates are already displayed for disambiguation, do NOT overwrite with silent auto-select
      if (lastPlaceCandidates.length > 1 && !explicitSearch) return false;
      try {
        $('#placeStatus').innerHTML = `<div class="place-warn-pill">${S2('Searching online map for matching towns & villages...', 'இணைய வரைபடத்தில் ஊரைத் தேடுகிறது...')}</div>`;
        const onlineHits = await searchPlaceOnline(q);
        if (onlineHits.length === 1 && !explicitSearch) {
          $('#fPlace').value = E.lab(onlineHits[0]);
          applyPlaceObj(onlineHits[0], ' (Online geocode)');
          return true;
        }
        if (onlineHits.length >= 1) {
          renderPlaceCandidates(onlineHits, 'Online matches — select your exact birthplace (town, district & state):');
          $('#placeStatus').innerHTML = `<div class="place-warn-pill">${S2('Please click your exact birthplace from the search results above.', 'மேலே உள்ள தேடல் முடிவுகளில் உங்கள் ஊரைத் தேர்ந்தெடுக்கவும்.')}</div>`;
          return false;
        }
      } catch (_) {}
      return false;
    }

    // Live DOB, TOB (AM/PM sync), and Name preview updates
    $('#fName').oninput = updateBirthReviewBox;
    $('#fDob').onchange = updateBirthReviewBox;
    $('#fTob').oninput = updateBirthReviewBox;
    $('#fTob').onchange = updateBirthReviewBox;
    if ($('#tobAmBtn')) {
      $('#tobAmBtn').onclick = () => {
        const v = $('#fTob').value || '09:00';
        let [h, m] = v.split(':').map(Number);
        if (h >= 12) h -= 12;
        $('#fTob').value = `${String(h).padStart(2, '0')}:${String(m || 0).padStart(2, '0')}`;
        updateBirthReviewBox();
      };
    }
    if ($('#tobPmBtn')) {
      $('#tobPmBtn').onclick = () => {
        const v = $('#fTob').value || '13:00';
        let [h, m] = v.split(':').map(Number);
        if (h < 12) h += 12;
        $('#fTob').value = `${String(h).padStart(2, '0')}:${String(m || 0).padStart(2, '0')}`;
        updateBirthReviewBox();
      };
    }

    // Ambiguity-safe Place Input: NEVER silently selects on blur!
    $('#fPlace').oninput = () => {
      placeConfirmed = false;
      $('#fLat').value = '';
      $('#fLon').value = '';
      $('#formErr').textContent = '';
      updateBirthReviewBox();
      const q = $('#fPlace').value.trim();
      if (!q) { $('#sgx').innerHTML = ''; $('#placeStatus').innerHTML = ''; lastPlaceCandidates = []; return; }
      const hits = E.searchPlaces(q, 8);
      if (hits.length) {
        const topName = hits[0].n.toLowerCase();
        const sameName = hits.filter((h) => h.n.toLowerCase() === topName).length;
        renderPlaceCandidates(hits, sameName >= 2
          ? `Multiple places named "${hits[0].n}" exist — pick the exact state:`
          : 'Matching places (South India prioritized) — tap to confirm:');
        $('#placeStatus').innerHTML = '';
      } else {
        $('#sgx').innerHTML = '';
        lastPlaceCandidates = [];
        $('#placeStatus').innerHTML = `<div class="place-warn-pill">${S2('No offline match yet — tap Search to look up any Indian village/town online.', 'ஆஃப்லைனில் இல்லை — Search தட்டி எந்த ஊரையும் இணையத்தில் தேடவும்.')}</div>`;
      }
    };
    $('#sgx').onclick = (e) => {
      const b = e.target.closest('button[data-cand]'); if (!b) return;
      const p = lastPlaceCandidates[+b.dataset.cand];
      if (!p) return;
      $('#fPlace').value = E.lab(p);
      applyPlaceObj(p);
    };
    $('#findPlaceBtn').onclick = () => { resolvePlaceWithFallback(true); };

    // Form submit & delete
    $('#birthForm').onsubmit = async (e) => {
      e.preventDefault();
      $('#formErr').textContent = '';
      if (!placeConfirmed || $('#fLat').value === '' || $('#fLon').value === '') {
        const ok = await resolvePlaceWithFallback(false);
        if (!ok || !placeConfirmed) {
          $('#formErr').textContent = isPureTamil()
            ? 'பட்டியலில் இருந்து உங்கள் சரியான பிறந்த ஊரைத் தேர்ந்தெடுக்கவும்.'
            : 'Please select and confirm your exact birthplace from the candidate list before calculating.';
          return;
        }
      }
      const id = $('#fId').value || ('p_' + Date.now());
      const tzName = ($('#fTzName') && $('#fTzName').value) || E.estimateTzNameFromCoords(parseFloat($('#fLat').value), parseFloat($('#fLon').value));
      const prof = {
        id,
        name: $('#fName').value.trim(),
        gender: $('#fGender').value || 'unspecified',
        dob: $('#fDob').value,
        tob: $('#fTob').value,
        place: $('#fPlace').value.trim(),
        lat: parseFloat($('#fLat').value),
        lon: parseFloat($('#fLon').value),
        tz: parseFloat($('#fTz').value),
        tzName,
        overrideLagna: $('#fOvL').value,
        overrideRasi: $('#fOvR').value,
        overrideNak: $('#fOvN').value
      };
      if (!prof.name || !prof.dob || !prof.tob || isNaN(prof.lat) || isNaN(prof.lon)) {
        $('#formErr').textContent = 'Please complete Name, Date of Birth, Time of Birth, and confirm a Place of Birth.';
        return;
      }
      const idx = profiles.findIndex((x) => x.id === id);
      if (idx >= 0) profiles[idx] = prof;
      else {
        profiles.push(prof);
        if (!cmpIds.includes(id) && cmpIds.length < 4) cmpIds.push(id);
      }
      saveProfiles();
      selectProfile(id);
    };

    $('#delProfBtn').onclick = () => {
      const id = $('#fId').value;
      if (id) deleteProfileById(id);
    };

    // Bottom nav
    $('#bottomNav').onclick = (e) => {
      const b = e.target.closest('button[data-tab]');
      if (b) switchTab(b.dataset.tab);
    };

    // Global Focus Period mode & Today reset
    $('#predModeSeg').onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      predMode = +b.dataset.p;
      $$('#predModeSeg button').forEach((x) => x.classList.toggle('on', x === b));
      onPeriodChanged();
    };
    $('#resetTodayBtn').onclick = () => {
      const now = new Date();
      selYear = now.getFullYear();
      selMonth = now.getMonth();
      selDay = now.getDate();
      onPeriodChanged();
    };

    // Chart toggles
    $('#chartStyleSeg').onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      chartStyle = +b.dataset.s;
      $$('#chartStyleSeg button').forEach((x) => x.classList.toggle('on', x === b));
      renderChartTab();
      if (currentTab === 'compare') renderCompareTab();
    };
    $('#chartVarSeg').onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      chartVar = +b.dataset.v;
      $$('#chartVarSeg button').forEach((x) => x.classList.toggle('on', x === b));
      renderChartTab();
    };

    // Peyarchi sub-tabs
    $('#peyarchiSubSeg').onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      peyarchiSub = b.dataset.k;
      $$('#peyarchiSubSeg button').forEach((x) => x.classList.toggle('on', x === b));
      renderPeyarchiTab();
    };

    // Compare purpose & swap
    $('#cmpPurposeSeg').onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      cmpPurpose = b.dataset.u;
      $$('#cmpPurposeSeg button').forEach((x) => x.classList.toggle('on', x === b));
      renderCompareTab();
    };
    $('#swapPairBtn').onclick = () => {
      if (cmpIds.length >= 2) {
        [cmpIds[0], cmpIds[1]] = [cmpIds[1], cmpIds[0]];
        renderCompareTab();
      }
    };
  }

  /* ---------- PWA Service Worker Registration ---------- */
  function registerSW() {
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  /* ---------- Boot ---------- */
  (async function bootApp() {
    initFormOptions();
    bindEvents();
    registerSW();
    if (AU && AU.ensureDefaults) await AU.ensureDefaults();
    const existingSession = AU ? AU.getSession() : null;
    if (existingSession) {
      refreshUserBadge();
      loadProfiles();
      if (profiles.length) selectProfile(profiles[0].id);
      else { renderProfileStrip(); openForm(null); }
    } else {
      refreshUserBadge();
      showAuthGate();
    }
  })();
})();
