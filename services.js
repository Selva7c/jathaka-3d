/* ==========================================================================
   Jathaka 3D PWA — SVG Icon System (L/M/S), Period-Specific Remedies,
   Audio Briefing & Life Horoscope Services (services.js)
   - Numerology Studio (Chaldean & Pythagorean + Baby Name Nakshatra Syllables)
   - Personalized Lucky Dates Finder (Muhurtham Calendar)
   - Varshaphala (Tajika Solar Return 10-Year Forecast)
   - Gemstone (Ratna) Safety Guide
   - Deep-Dive Reports (Education, Foreign/Abroad, Property, 27-Star Profile)
   - Auspicious Delivery Window Explorer (Informational)
   - Interactive Offline Palm Reading (Hastha Samudrika + Chart Cross-Link)
   ========================================================================== */
window.JServices = (function () {
  'use strict';

  const E = window.JEngine;
  const M = window.JMatching;

  /* ========================================================================
     1. CUSTOM VECTOR SVG ICON & ILLUSTRATION LIBRARY (L=48px, M=24px, S=16px)
     ======================================================================== */
  const ICON_PATHS = {
    shield: '<path d="M12 2L4 5v6c0 5.25 3.4 10.15 8 11.5 4.6-1.35 8-6.25 8-11.5V5l-8-3z" fill="currentColor" opacity=".16"/><path d="M12 2L4 5v6c0 5.25 3.4 10.15 8 11.5 4.6-1.35 8-6.25 8-11.5V5l-8-3zm0 5v5m0 3.5h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    lotus: '<path d="M12 4c-2 3-3 6-3 8.5 0 2 1.3 3.5 3 3.5s3-1.5 3-3.5C15 10 14 7 12 4z" fill="currentColor" opacity=".22"/><path d="M12 4c-2 3-3 6-3 8.5 0 2 1.3 3.5 3 3.5s3-1.5 3-3.5C15 10 14 7 12 4zM9 12.5C6.5 11.8 4.5 9.8 3.5 8c-.3 3.2 1.2 6.8 4.8 8H12m3-3.5c2.5-.7 4.5-2.7 5.5-4.5.3 3.2-1.2 6.8-4.8 8H12M5 19h14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    charity: '<path d="M12 21c4-2.8 7-5.7 7-9.2A4.2 4.2 0 0 0 12 8.7a4.2 4.2 0 0 0-7 3.1C5 15.3 8 18.2 12 21z" fill="currentColor" opacity=".18" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9.5 12.5l1.7 1.7 3.3-3.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    temple: '<path d="M12 2l2 3h-4l2-3zm-4 3h8l1.2 3H6.8L8 5zm-2 3h12l1.5 4h-15L6 8zm-2 4h16v8H4v-8z" fill="currentColor" opacity=".14"/><path d="M12 2l2 3h-4l2-3zm-4 3h8l1.2 3H6.8L8 5zm-2 3h12l1.5 4h-15L6 8zm-1.5 4v8m15-8v8M2.5 20h19M10 20v-5a2 2 0 0 1 4 0v5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    pin: '<path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10z" fill="currentColor" opacity=".16" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="11" r="2.2" fill="currentColor"/>',
    audio: '<path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor" opacity=".2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" fill="none"/>',
    num: '<rect x="3" y="3" width="18" height="18" rx="4" fill="currentColor" opacity=".14" stroke="currentColor" stroke-width="1.7"/><path d="M8 9h8M8 15h8M10 6l-1.5 12M15.5 6L14 18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="3" fill="currentColor" opacity=".14" stroke="currentColor" stroke-width="1.7"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    sun: '<circle cx="12" cy="12" r="4.5" fill="currentColor" opacity=".25" stroke="currentColor" stroke-width="1.7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    gem: '<path d="M6 4h12l4 5-10 12L2 9l4-5z" fill="currentColor" opacity=".18" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M2 9h20M12 21L8.5 9 10 4M12 21l3.5-12L14 4" stroke="currentColor" stroke-width="1.4" fill="none"/>',
    edu: '<path d="M12 4L2 9l10 5 10-5-10-5z" fill="currentColor" opacity=".18" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M6 11.5V16c0 2 3 3.5 6 3.5s6-1.5 6-3.5v-4.5M22 9v6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" fill="none"/>',
    globe: '<circle cx="12" cy="12" r="9" fill="currentColor" opacity=".14" stroke="currentColor" stroke-width="1.7"/><ellipse cx="12" cy="12" rx="4" ry="9" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M3.5 9h17M3.5 15h17" stroke="currentColor" stroke-width="1.5"/>',
    home: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z" fill="currentColor" opacity=".16" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
    star: '<path d="M12 2l2.9 6.1 6.7.9-4.9 4.7 1.2 6.7L12 17.2 6.1 20.4l1.2-6.7L2.4 9l6.7-.9L12 2z" fill="currentColor" opacity=".24" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
    baby: '<circle cx="12" cy="12" r="8.5" fill="currentColor" opacity=".14" stroke="currentColor" stroke-width="1.7"/><circle cx="9.2" cy="11" r="1" fill="currentColor"/><circle cx="14.8" cy="11" r="1" fill="currentColor"/><path d="M9.5 14.5a3.2 3.2 0 0 0 5 0M12 3.5c-1.2 0-2 .8-2 1.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/>',
    palm: '<path d="M7 12V6.5a1.2 1.2 0 0 1 2.4 0V11m0-5.5a1.2 1.2 0 0 1 2.4 0V11m0-4.8a1.2 1.2 0 0 1 2.4 0V11m0-3.2a1.2 1.2 0 0 1 2.4 0V14c0 4-2.5 7-6.2 7-3.4 0-5.4-2.2-6.2-5.2l-1-3.3a1.3 1.3 0 0 1 2.3-1.1L7 13" fill="currentColor" opacity=".16" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
    spark: '<path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" fill="currentColor" opacity=".2" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>'
  };

  function svgIcon(name, size = 'm', cls = '') {
    const px = size === 'l' ? 44 : size === 's' ? 15 : 22;
    const body = ICON_PATHS[name] || ICON_PATHS.spark;
    return `<svg class="ico ico-${size} ${cls}" width="${px}" height="${px}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
  }

  // Large (L = 52px) stylized Planet Emblem SVG for Remedy headers & Services
  const PLANET_COLORS = [
    ['#f59e0b', '#fde68a'], // Sun
    ['#94a3b8', '#f1f5f9'], // Moon
    ['#dc2626', '#fca5a5'], // Mars
    ['#16a34a', '#86efac'], // Mercury
    ['#d97706', '#fef08a'], // Jupiter
    ['#ec4899', '#fbcfe8'], // Venus
    ['#4f46e5', '#a5b4fc'], // Saturn
    ['#6d28d9', '#c4b5fd'], // Rahu
    ['#b45309', '#fdba74']  // Ketu
  ];

  function planetEmblemSvg(pIdx, size = 52) {
    const [c1, c2] = PLANET_COLORS[pIdx] || PLANET_COLORS[4];
    const id = 'pg_' + pIdx + '_' + Math.floor(Math.random() * 9999);
    const hasRing = pIdx === 6;
    const isNode = pIdx >= 7;
    return `<svg class="emblem-l" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <radialGradient id="${id}" cx="35%" cy="30%" r="68%">
          <stop offset="0%" stop-color="${c2}"/>
          <stop offset="100%" stop-color="${c1}"/>
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="28" fill="${c1}" opacity=".14"/>
      ${hasRing ? `<ellipse cx="32" cy="33" rx="27" ry="9" fill="none" stroke="${c2}" stroke-width="3.2" transform="rotate(-18 32 33)" opacity=".9"/>` : ''}
      <circle cx="32" cy="32" r="${hasRing ? 15 : 18}" fill="url(#${id})"/>
      ${isNode ? `<circle cx="${pIdx === 7 ? 38 : 26}" cy="29" r="14" fill="#151126" opacity=".45"/>` : ''}
      ${pIdx === 0 ? `<g stroke="${c1}" stroke-width="2" stroke-linecap="round"><line x1="32" y1="5" x2="32" y2="10"/><line x1="32" y1="54" x2="32" y2="59"/><line x1="5" y1="32" x2="10" y2="32"/><line x1="54" y1="32" x2="59" y2="32"/></g>` : ''}
      <text x="32" y="37" text-anchor="middle" fill="#fff" font-family="Fraunces,serif" font-size="13" font-weight="700">${E.AB[pIdx]}</text>
    </svg>`;
  }

  function templeMapUrl(name) {
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(name + ' Temple India');
  }

  /* ========================================================================
     2. PERIOD-SPECIFIC PERSONAL REMEDIES ENGINE (YEAR / MONTH / DAY)
     ======================================================================== */
  function buildPlanetRemedyCard(pIdx, ctx = {}) {
    const px = E.PX[pIdx];
    const pri = ctx.priority || 'optional'; // 'high' | 'medium' | 'good'
    const priBadge = pri === 'high'
      ? `<span class="badge b-care">${svgIcon('shield', 's')} <span class="lE">Priority Remedy</span><span class="lT">முக்கிய பரிகாரம்</span></span>`
      : pri === 'medium'
      ? `<span class="badge b-mixed">${svgIcon('spark', 's')} <span class="lE">Balancing Practice</span><span class="lT">சமநிலை பரிகாரம்</span></span>`
      : `<span class="badge b-good">${svgIcon('star', 's')} <span class="lE">Strong Support (Gratitude)</span><span class="lT">நல்ல பலம்</span></span>`;

    const reasonHtml = ctx.reasonEn
      ? `<div class="rem-why"><b class="lE">Why for this period:</b><b class="lT">இந்த காலத்திற்கான காரணம்:</b> <span class="lE">${ctx.reasonEn}</span><span class="lT">${ctx.reasonTa || ctx.reasonEn}</span></div>`
      : '';

    const mantraEn = px.mt.split(' · ')[0];
    const mantraTa = px.mt.split(' · ')[1] || mantraEn;

    return `
      <div class="rem-card rem-${pri}">
        <div class="rem-head">
          ${planetEmblemSvg(pIdx, 50)}
          <div class="rem-head-txt">
            <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px">
              <h4 style="margin:0;font-size:1.05rem"><span class="lE">${E.NM[pIdx]}</span><span class="lT">${E.NMT[pIdx]}</span></h4>
              ${priBadge}
            </div>
            ${ctx.subtitle ? `<p class="mut ta-only" style="font-size:0.8rem;margin:2px 0 0"><span class="lE">${ctx.subtitle}</span><span class="lT">${ctx.subtitleTa || ctx.subtitle}</span></p>` : ''}
            ${reasonHtml}
          </div>
        </div>
        <div class="rem-grid">
          <div class="rem-cell">
            <div class="rem-cell-h">${svgIcon('shield', 'm', 'ico-care')} <strong><span class="lE">Practical Precautions</span><span class="lT">முன்னெச்சரிக்கை</span></strong></div>
            <ul class="rem-ul">
              <li class="lE"><span class="tp">${px.pre[0]}</span><span class="ta">${E.NM[pIdx]} transit care: ${px.pre[0]}</span></li>
              <li class="lT">${px.pre[1]}</li>
              ${ctx.extraPreEn ? `<li class="lE"><b>For this period:</b> ${ctx.extraPreEn}</li>` : ''}
              ${ctx.extraPreTa ? `<li class="lT"><b>இந்த காலத்திற்கு:</b> ${ctx.extraPreTa}</li>` : ''}
            </ul>
          </div>
          <div class="rem-cell">
            <div class="rem-cell-h">${svgIcon('lotus', 'm', 'ico-gold')} <strong><span class="lE">Mantra &amp; Deity Schedule</span><span class="lT">மந்திரம் &amp; வழிபாட்டு நாள்</span></strong></div>
            <div class="rem-mantra lE ta-only">${mantraEn}</div>
            <div class="rem-mantra lT ta-only" style="margin-top:4px">${mantraTa}</div>
            <p class="rem-indent"><span class="lE"><b>Day &amp; Deity:</b> ${px.dy[0]} <span class="tp">(Spend 5 quiet minutes in prayer or gratitude)</span><span class="ta">(Japa: 11 or 108 recitations on ${px.dy[0].split(',')[0]})</span></span><span class="lT"><b>நாள் / தெய்வம்:</b> ${px.dy[1]}</span></p>
          </div>
          <div class="rem-cell">
            <div class="rem-cell-h">${svgIcon('charity', 'm', 'ico-good')} <strong><span class="lE">Charity (Daanam) &amp; Habit</span><span class="lT">தானம் &amp; நற்பழக்கம்</span></strong></div>
            <ul class="rem-ul">
              <li class="lE"><b>Give:</b> ${px.dn[0]}</li>
              <li class="lE"><b>Practice:</b> ${px.pr[0]}</li>
              <li class="lT"><b>தானம்:</b> ${px.dn[1]}</li>
              <li class="lT"><b>பழக்கம்:</b> ${px.pr[1]}</li>
            </ul>
          </div>
          <div class="rem-cell">
            <div class="rem-cell-h">${svgIcon('temple', 'm', 'ico-acc')} <strong><span class="lE">Sacred Temples (Maps)</span><span class="lT">நவகிரக கோயில்கள்</span></strong></div>
            <div class="rem-temples">
              <div><small class="rem-sub-lbl"><span class="lE">South India</span><span class="lT">தென்னிந்தியா</span></small>
                <ul class="rem-ul">${px.tS.map((t) => `<li><a href="${templeMapUrl(t[0])}" target="_blank" rel="noopener noreferrer">${svgIcon('pin', 's')} <span class="lE">${t[0]}</span><span class="lT">${t[1]}</span></a></li>`).join('')}</ul>
              </div>
              <div><small class="rem-sub-lbl"><span class="lE">North India</span><span class="lT">வட இந்தியா</span></small>
                <ul class="rem-ul">${px.tN.map((t) => `<li><a href="${templeMapUrl(t[0])}" target="_blank" rel="noopener noreferrer">${svgIcon('pin', 's')} <span class="lE">${t[0]}</span><span class="lT">${t[1]}</span></a></li>`).join('')}</ul>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  function renderPeriodRemediesPanel(chart, py, predMode, selYear, selMonth, selDay, dayLoc) {
    const focusT = predMode === 0 ? selYear + 0.5 : predMode === 1 ? selYear + (selMonth + 0.5) / 12 : selYear + (selMonth + (selDay - 0.5) / 31) / 12;
    const focusJ = E.yearToJd(focusT);
    const dd = E.getDashaAt(chart, focusT);
    const mdIdx = E.pi(dd[0]), adIdx = E.pi(dd[1]), pdIdx = E.pi(dd[2]);
    const findAt = (arr) => arr.find((x) => focusJ >= x.a && focusJ <= x.b) || arr[arr.length - 1];
    const sT = findAt(py.sani), gT = findAt(py.guru), rkT = findAt(py.rahuKetu);

    const cards = [];
    const seen = new Set();

    // Daily specific remedy card when in Day & Timings mode
    let dailyBanner = '';
    if (predMode === 2 && dayLoc) {
      const wd = new Date(Date.UTC(selYear, selMonth, selDay)).getUTCDay();
      const wdPlanet = [0, 1, 2, 3, 4, 5, 6][wd]; // Sun=0..Sat=6
      const ds = E.dayScoresFor(chart, selYear, selMonth, selDay, dayLoc.lat, dayLoc.lon, dayLoc.tz);
      const isChandra = ds.h === 8;
      const toughTara = [2, 4, 6].includes(ds.tb);
      dailyBanner = `
        <div class="rem-period-callout ${isChandra || toughTara ? 'rem-callout-care' : 'rem-callout-good'}">
          <div class="rem-cell-h">${svgIcon('cal', 'm', isChandra ? 'ico-care' : 'ico-gold')}
            <strong><span class="lE">Actionable Daily Remedy — ${E.WDN[wd]}, ${selDay} ${E.MO[selMonth]} ${selYear}</span><span class="lT">இன்றைய சிறப்பு பரிகாரம் — ${E.WDT[wd]}, ${selDay} ${E.MOT[selMonth]} ${selYear}</span></strong>
          </div>
          <ul class="rem-ul">
            <li class="lE"><b>Today's Ruling Planet &amp; Deity:</b> ${E.NM[wdPlanet]} (${E.PX[wdPlanet].dy[0]}) — chant <i>${E.PX[wdPlanet].mt.split(' · ')[0]}</i> during a benefic Hora (Jupiter, Venus, Mercury, or Moon).</li>
            <li class="lT"><b>இன்றைய அதிபதி &amp; தெய்வம்:</b> ${E.NMT[wdPlanet]} (${E.PX[wdPlanet].dy[1]}) — சுப ஹோரையில் பிரார்த்தனை செய்க.</li>
            ${isChandra
              ? `<li class="lE"><b>⚠️ Chandrashtama Active Today:</b> Moon is 8th from your ${E.S[chart.MS]} Rasi. Offer cool water/milk to Lord Shiva or chant <i>Om Namah Shivaya</i> 11 times; postpone risky deals or arguments.</li>
                 <li class="lT"><b>⚠️ இன்று சந்திராஷ்டமம்:</b> சிவபெருமானை வழிபட்டு <i>ஓம் நமசிவாய</i> 11 முறை கூறவும்; புதிய முக்கிய முடிவுகளைத் தள்ளிவைக்கவும்.</li>`
              : toughTara
              ? `<li class="lE"><b>Sensitive Tara Bala (${E.TARAE[ds.tb]}):</b> Donate food or feed birds before starting important work; double-check travel &amp; documents.</li>
                 <li class="lT"><b>கவன தாரா பலம் (${E.TARAT[ds.tb]}):</b> முக்கிய செயலுக்கு முன் அன்னதானம் அல்லது பறவைகளுக்கு உணவு அளிக்கவும்.</li>`
              : `<li class="lE"><b>Supportive Daily Rhythm (${E.TARAE[ds.tb]} Tara):</b> Express gratitude and start key tasks during Abhijit Muhurta or a benefic Hora.</li>
                 <li class="lT"><b>சாதகமான தினசரி பலம் (${E.TARAT[ds.tb]}):</b> நல்ல ஹோரை அல்லது அபிஜித் முகூர்த்தத்தில் முக்கிய செயலைத் தொடங்கவும்.</li>`}
          </ul>
        </div>`;
      seen.add(wdPlanet);
      cards.push(buildPlanetRemedyCard(wdPlanet, {
        priority: isChandra || toughTara ? 'high' : 'good',
        subtitle: `Today's Weekday (Vara) Lord · ${E.WDN[wd]}`,
        subtitleTa: `இன்றைய வார அதிபதி · ${E.WDT[wd]}`,
        reasonEn: `Rules ${E.WDN[wd]} (${selDay} ${E.MO[selMonth]} ${selYear}) — aligns your daily routine with today's planetary energy.`,
        reasonTa: `${E.WDT[wd]} அதிபதி — இன்றைய தினசரி செயல்களுக்கு சாதகமான ஆற்றலைத் தரும்.`
      }));
    }

    // Monthly Chandrashtama & Pratyantar callout in Month mode
    let monthBanner = '';
    if (predMode === 1 && dayLoc) {
      const nDays = new Date(selYear, selMonth + 1, 0).getDate();
      const chDays = [];
      for (let d = 1; d <= nDays; d++) {
        if (E.dayScoresFor(chart, selYear, selMonth, d, dayLoc.lat, dayLoc.lon, dayLoc.tz).h === 8) chDays.push(d);
      }
      monthBanner = `
        <div class="rem-period-callout rem-callout-mix">
          <div class="rem-cell-h">${svgIcon('spark', 'm', 'ico-acc')}
            <strong><span class="lE">Monthly Focus — ${E.MO[selMonth]} ${selYear} (${E.OR[dd[0]]}–${E.OR[dd[1]]}–${E.OR[dd[2]]})</span><span class="lT">மாதாந்திர சிறப்பு பரிகாரம் — ${E.MOT[selMonth]} ${selYear}</span></strong>
          </div>
          <ul class="rem-ul">
            <li class="lE"><b>Active Sub-Sub Period (Pratyantar):</b> ${E.NM[pdIdx]} governs your ${E.ord(chart.hs(pdIdx))} house (${E.TH[chart.hs(pdIdx) - 1]}) this month.</li>
            <li class="lT"><b>நடக்கும் பிரத்யந்தர தசை:</b> ${E.NMT[pdIdx]} (${chart.hs(pdIdx)}ஆம் வீடு — ${E.THT[chart.hs(pdIdx) - 1]}).</li>
            ${chDays.length ? `<li class="lE"><b>Chandrashtama Protection Days:</b> ${chDays.map((d) => `${d} ${E.MO[selMonth]}`).join(', ')} — keep speech gentle and light a simple ghee/sesame lamp in the evening.</li>
            <li class="lT"><b>சந்திராஷ்டம கவன நாட்கள்:</b> ${chDays.map((d) => `${d} ${E.MOT[selMonth]}`).join(', ')} — மாலை தீபம் ஏற்றி அமைதியாகச் செயல்படவும்.</li>` : ''}
          </ul>
        </div>`;
    }

    // Prioritize transit & Dasha planets specifically for the selected period!
    const candidates = [
      {
        pIdx: 6,
        score: sT.personal.score,
        priority: sT.personal.st === 'care' ? 'high' : sT.personal.st === 'mixed' ? 'medium' : 'good',
        subtitle: `Sani in ${E.S[sT.sign]} · Lagna ${E.ord(sT.hLag)} · BAV ${sT.personal.bav}/8`,
        subtitleTa: `சனி ${E.LOC[sT.sign]} · லக்னம் ${sT.hLag}ஆம் வீடு · பரல் ${sT.personal.bav}/8`,
        reasonEn: `In ${selYear}, Saturn is in your ${E.ord(sT.hMoon)} from Moon & ${E.ord(sT.hLag)} from Lagna (${sT.personal.verdictEn}).`,
        reasonTa: `${selYear}-இல் சனி ராசிக்கு ${sT.hMoon}ஆம், லக்னத்திற்கு ${sT.hLag}ஆம் இடத்தில் (${sT.personal.verdictTa}).`,
        extraPreEn: `Focus patience around your ${E.ord(sT.hLag)} house themes (${E.TH[sT.hLag - 1]}).`,
        extraPreTa: `${sT.hLag}ஆம் வீடு (${E.THT[sT.hLag - 1]}) விஷயங்களில் நிதானம் காக்கவும்.`
      },
      {
        pIdx: adIdx,
        score: E.MALEF[adIdx] ? 2 : 4,
        priority: E.MALEF[adIdx] ? 'high' : 'medium',
        subtitle: `Running Antardasha Lord (${E.OR[dd[0]]}–${E.OR[dd[1]]}) · House ${chart.hs(adIdx)}`,
        subtitleTa: `நடக்கும் புக்தி அதிபதி (${E.NMT[E.pi(dd[0])]}–${E.NMT[adIdx]}) · ${chart.hs(adIdx)}ஆம் வீடு`,
        reasonEn: `${E.NM[adIdx]} Antardasha is directly steering your ${E.ord(chart.hs(adIdx))} house (${E.TH[chart.hs(adIdx) - 1]}) during ${selYear}.`,
        reasonTa: `${selYear}-இல் ${E.NMT[adIdx]} புக்தி உங்கள் ${chart.hs(adIdx)}ஆம் வீட்டை (${E.THT[chart.hs(adIdx) - 1]}) இயக்குகிறது.`
      },
      {
        pIdx: 4,
        score: gT.personal.score,
        priority: gT.personal.st === 'care' ? 'high' : gT.personal.st === 'mixed' ? 'medium' : 'good',
        subtitle: `Guru in ${E.S[gT.sign]} · Lagna ${E.ord(gT.hLag)} · BAV ${gT.personal.bav}/8`,
        subtitleTa: `குரு ${E.LOC[gT.sign]} · லக்னம் ${gT.hLag}ஆம் வீடு · பரல் ${gT.personal.bav}/8`,
        reasonEn: `In ${selYear}, Jupiter activates your ${E.ord(gT.hLag)} house (${E.TH[gT.hLag - 1]}) — ${gT.personal.verdictEn}.`,
        reasonTa: `${selYear}-இல் குரு உங்கள் ${gT.hLag}ஆம் வீட்டை (${E.THT[gT.hLag - 1]}) இயக்குகிறார்.`
      },
      {
        pIdx: 7,
        score: rkT.personal.score,
        priority: rkT.personal.st === 'care' ? 'high' : rkT.personal.st === 'mixed' ? 'medium' : 'good',
        subtitle: `Rahu in ${E.S[rkT.sign]} / Ketu in ${E.S[rkT.ketuSign]} · SAV ${rkT.personal.sav}`,
        subtitleTa: `ராகு ${E.LOC[rkT.sign]} / கேது ${E.LOC[rkT.ketuSign]} · SAV ${rkT.personal.sav}`,
        reasonEn: `Rahu–Ketu axis activates your ${E.ord(rkT.hLag)}/${E.ord(((rkT.hLag + 5) % 12) + 1)} Lagna axis in ${selYear}.`,
        reasonTa: `${selYear}-இல் ராகு–கேது அச்சு உங்கள் ${rkT.hLag}ஆம் வீட்டைச் செயல்படுத்துகிறது.`
      }
    ];
    if (predMode === 1 && !candidates.some((x) => x.pIdx === pdIdx)) {
      candidates.splice(1, 0, {
        pIdx: pdIdx,
        score: E.MALEF[pdIdx] ? 2 : 3,
        priority: E.MALEF[pdIdx] ? 'high' : 'medium',
        subtitle: `Active Month Pratyantar Lord (${E.MO[selMonth]} ${selYear})`,
        subtitleTa: `மாத பிரத்யந்தர அதிபதி (${E.MOT[selMonth]} ${selYear})`,
        reasonEn: `${E.NM[pdIdx]} governs short-term events in ${E.MO[selMonth]} ${selYear} (House ${chart.hs(pdIdx)}).`,
        reasonTa: `${E.MOT[selMonth]} ${selYear}-இல் ${E.NMT[pdIdx]} பிரத்யந்தரம் நடக்கிறது.`
      });
    }

    // Sort highest-need remedies first
    const ordPri = { high: 0, medium: 1, good: 2 };
    candidates.sort((a, b) => ordPri[a.priority] - ordPri[b.priority]);
    candidates.forEach((c) => {
      if (seen.has(c.pIdx)) return;
      seen.add(c.pIdx);
      cards.push(buildPlanetRemedyCard(c.pIdx, c));
    });

    const periodTitleEn = predMode === 0 ? `Year ${selYear}` : predMode === 1 ? `${E.MO[selMonth]} ${selYear}` : `${selDay} ${E.MO[selMonth]} ${selYear}`;
    const periodTitleTa = predMode === 0 ? `${selYear} ஆண்டு` : predMode === 1 ? `${E.MOT[selMonth]} ${selYear}` : `${selDay} ${E.MOT[selMonth]} ${selYear}`;
    return `
      <div class="rem-wrap">
        <div class="hero-banner hero-temple">
          <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:12px;align-items:center">
            <div class="row" style="gap:14px;align-items:center">
              ${svgIcon('temple', 'l', 'ico-gold')}
              <div>
                <span class="eyebrow" style="margin-bottom:3px"><span class="lE">✦ SACRED REMEDIES &amp; TEMPLES ✦</span><span class="lT">✦ புனித பரிகாரங்கள் &amp; கோயில்கள் ✦</span></span>
                <h2 style="margin:0"><span class="lE">Personal Remedies for ${periodTitleEn}</span><span class="lT">${periodTitleTa} தனிப்பட்ட பரிகாரங்கள்</span></h2>
                <p class="mut" style="font-size:0.84rem;margin:4px 0 0"><span class="lE">${chart.name} · ${E.S[chart.LS]} Lagna · ${E.OR[dd[0]]}–${E.OR[dd[1]]} Dasha</span><span class="lT">${chart.name} · ${E.ST[chart.LS]} லக்னம் · ${E.NMT[E.pi(dd[0])]}–${E.NMT[E.pi(dd[1])]} தசை</span></p>
              </div>
            </div>
            <span class="badge b-gold" style="background:rgba(10,12,19,0.72);color:#f8dda0">🛕 <span class="lE">${periodTitleEn}</span><span class="lT">${periodTitleTa}</span></span>
          </div>
        </div>
        ${dailyBanner}${monthBanner}
        <div class="rem-stack">${cards.join('')}</div>
      </div>`;
  }

  /* ========================================================================
     3. NUMEROLOGY STUDIO (Chaldean + Pythagorean + Baby Name Nakshatra Syllables)
     ======================================================================== */
  const CHALDEAN = { A:1,I:1,J:1,Q:1,Y:1, B:2,K:2,R:2, C:3,G:3,L:3,S:3, D:4,M:4,T:4, E:5,H:5,N:5,X:5, U:6,V:6,W:6, O:7,Z:7, F:8,P:8 };
  const PYTHAG = { A:1,J:1,S:1, B:2,K:2,T:2, C:3,L:3,U:3, D:4,M:4,V:4, E:5,N:5,W:5, F:6,O:6,X:6, G:7,P:7,Y:7, H:8,Q:8,Z:8, I:9,R:9 };

  // 27 Nakshatras x 4 Padas = 108 Classical Vedic Baby Name Starting Syllables (EN + Tamil)
  const NAK_SYLLABLES = [
    ['Chu, Che, Cho, La', 'சு, சே, சோ, ல'], ['Li, Lu, Le, Lo', 'லி, லு, லே, லோ'], ['A, I, U, E', 'அ, இ, உ, எ'],
    ['O, Va, Vi, Vu', 'ஓ, வ, வி, வு'], ['Ve, Vo, Ka, Ki', 'வே, வோ, க, கி'], ['Ku, Gha, Nga, Chha', 'கு, க, ங, ச'],
    ['Ke, Ko, Ha, Hi', 'கே, கோ, ஹ, ஹி'], ['Hu, He, Ho, Da', 'ஹு, ஹே, ஹோ, ட'], ['Di, Du, De, Do', 'டி, டு, டே, டோ'],
    ['Ma, Mi, Mu, Me', 'ம, மி, மு, மே'], ['Mo, Ta, Ti, Tu', 'மோ, ட, டி, டு'], ['Te, To, Pa, Pi', 'டே, டோ, ப, பி'],
    ['Pu, Sha, Na, Tha', 'பு, ஷ, ண, ட'], ['Pe, Po, Ra, Ri', 'பே, போ, ர, ரி'], ['Ru, Re, Ro, Ta', 'ரு, ரே, ரோ, த'],
    ['Ti, Tu, Te, To', 'தி, து, தே, தோ'], ['Na, Ni, Nu, Ne', 'ந, நி, நு, நே'], ['No, Ya, Yi, Yu', 'நோ, ய, யி, யு'],
    ['Ye, Yo, Bha, Bhi', 'யே, யோ, ப, பி'], ['Bhu, Dha, Pha, Dha', 'பு, த, ப, ட'], ['Bhe, Bho, Ja, Ji', 'பே, போ, ஜ, ஜி'],
    ['Khi, Khu, Khe, Kho', 'கி, கு, கே, கோ'], ['Ga, Gi, Gu, Ge', 'க, கி, கு, கே'], ['Go, Sa, Si, Su', 'கோ, ச, சி, சு'],
    ['Se, So, Da, Di', 'சே, சோ, த, தி'], ['Du, Tha, Jha, Da', 'து, த, ஜ, ட'], ['De, Do, Cha, Chi', 'தே, தோ, ச, சி']
  ];

  const NUM_TRAITS = {
    1: { planet: 'Sun', ta: 'சூரியன்', en: 'Leadership, independence, originality and pioneering ambition.', tDesc: 'தலைமைப்பண்பு, சுயமரியாதை, புதிய முயற்சி.', friendly: [1, 2, 3, 5, 9], avoid: [8], colors: 'Gold, Copper, Warm Orange', days: 'Sunday, Thursday' },
    2: { planet: 'Moon', ta: 'சந்திரன்', en: 'Empathy, diplomacy, imagination, partnerships and harmony.', tDesc: 'இரக்கம், கற்பனைத்திறன், இணக்கம்.', friendly: [1, 2, 3, 5], avoid: [8, 9], colors: 'Pearl White, Cream, Pale Green', days: 'Monday, Friday' },
    3: { planet: 'Jupiter', ta: 'குரு', en: 'Wisdom, teaching, optimism, expansion and creative expression.', tDesc: 'அறிவு, வளர்ச்சி, நல்வழி, புகழ்.', friendly: [1, 2, 3, 9], avoid: [5, 6], colors: 'Saffron Yellow, Gold, Purple', days: 'Thursday, Tuesday' },
    4: { planet: 'Rahu', ta: 'ராகு', en: 'Unconventional innovation, discipline, systems and breakthroughs.', tDesc: 'புதிய தொழில்நுட்பம், வித்தியாசமான சிந்தனை, உறுதி.', friendly: [1, 5, 6, 8], avoid: [2, 9], colors: 'Electric Blue, Grey, Khaki', days: 'Saturday, Wednesday' },
    5: { planet: 'Mercury', ta: 'புதன்', en: 'Business acumen, communication, adaptability, travel and trade.', tDesc: 'வணிக திறன், பேச்சுத்திறன், பயணம்.', friendly: [1, 4, 5, 6], avoid: [2], colors: 'Emerald Green, Light Grey, White', days: 'Wednesday, Friday' },
    6: { planet: 'Venus', ta: 'சுக்கிரன்', en: 'Charm, luxury, art, family harmony, hospitality and finance.', tDesc: 'கலை, வசதி, குடும்ப இணக்கம், செல்வம்.', friendly: [4, 5, 6, 8], avoid: [3], colors: 'White, Pastel Pink, Sky Blue', days: 'Friday, Wednesday' },
    7: { planet: 'Ketu', ta: 'கேது', en: 'Deep research, spirituality, intuition, analysis and inner wisdom.', tDesc: 'ஆராய்ச்சி, ஆன்மீகம், உள்ளுணர்வு.', friendly: [1, 2, 5, 6], avoid: [8], colors: 'Sea Green, Pale Yellow, White', days: 'Monday, Thursday' },
    8: { planet: 'Saturn', ta: 'சனி', en: 'Endurance, karma, justice, real estate, authority and lasting wealth.', tDesc: 'பொறுமை, நீதி, சொத்து, நீண்டகால வெற்றி.', friendly: [4, 5, 6, 8], avoid: [1, 2], colors: 'Royal Blue, Dark Violet, Charcoal', days: 'Saturday, Friday' },
    9: { planet: 'Mars', ta: 'செவ்வாய்', en: 'Courage, humanitarian drive, energy, victory and decisive action.', tDesc: 'தைரியம், ஆற்றல், வெற்றி, சேவை மனப்பான்மை.', friendly: [1, 2, 3, 9], avoid: [4, 5], colors: 'Coral Red, Crimson, Terracotta', days: 'Tuesday, Thursday' }
  };

  function reduceNum(n) {
    let x = Math.abs(Math.floor(n));
    while (x > 9) x = String(x).split('').reduce((a, b) => a + Number(b), 0);
    return x || 9;
  }

  function computeNameVibration(str) {
    const clean = (str || '').toUpperCase().replace(/[^A-Z]/g, '');
    let chSum = 0, pySum = 0;
    for (const ch of clean) {
      chSum += CHALDEAN[ch] || 0;
      pySum += PYTHAG[ch] || 0;
    }
    return {
      clean,
      chaldeanCompound: chSum,
      chaldeanSingle: chSum ? reduceNum(chSum) : 0,
      pythagCompound: pySum,
      pythagSingle: pySum ? reduceNum(pySum) : 0
    };
  }

  function computeNumerology(chart, selYear, testName) {
    const parts = (chart.profile.dob || '1990-01-01').split('-').map(Number);
    const [y, m, d] = parts;
    const birthNum = reduceNum(d);
    const destinyNum = reduceNum(String(y) + String(m) + String(d));
    const personalYear = reduceNum(d + m + selYear);
    const nameToCheck = testName !== undefined && testName !== null ? testName : chart.name;
    const vib = computeNameVibration(nameToCheck);

    // Evaluate name harmony against Birth Number & Destiny Number
    const bInfo = NUM_TRAITS[birthNum];
    const dInfo = NUM_TRAITS[destinyNum];
    let compatScore = 3, compatSt = 'mixed', compatEn = 'Balanced vibration', compatTa = 'சமநிலையான அதிர்வு';
    if (vib.chaldeanSingle) {
      const fB = bInfo.friendly.includes(vib.chaldeanSingle);
      const fD = dInfo.friendly.includes(vib.chaldeanSingle);
      const aB = bInfo.avoid.includes(vib.chaldeanSingle);
      const aD = dInfo.avoid.includes(vib.chaldeanSingle);
      if (fB && fD) { compatScore = 5; compatSt = 'good'; compatEn = 'Excellent Harmony with Birth & Destiny Numbers'; compatTa = 'பிறப்பு & விதி எண்ணுடன் மிகச் சிறந்த பொருத்தம்'; }
      else if (fB || fD) { compatScore = 4; compatSt = 'good'; compatEn = 'Supportive & Favourable Name Vibration'; compatTa = 'சாதகமான பெயர் அதிர்வு'; }
      else if (aB || aD) { compatScore = 2; compatSt = 'care'; compatEn = 'Friction Detected — Consider Slight Spelling Tweak'; compatTa = 'சிறு எதிர் அதிர்வு — எழுத்து மாற்றம் பரிசீலிக்கலாம்'; }
    }

    const syl = NAK_SYLLABLES[chart.nakIdx];
    const padaSylEn = syl[0].split(', ')[Math.min(3, Math.max(0, chart.pada - 1))];
    const padaSylTa = syl[1].split(', ')[Math.min(3, Math.max(0, chart.pada - 1))];
    const targetNums = [...new Set(bInfo.friendly.filter((n) => dInfo.friendly.includes(n)))];

    return {
      birthNum, destinyNum, personalYear,
      bInfo, dInfo, pyInfo: NUM_TRAITS[personalYear],
      vib, compatScore, compatSt, compatEn, compatTa,
      allSylEn: syl[0], allSylTa: syl[1], padaSylEn, padaSylTa,
      targetNums: targetNums.length ? targetNums : bInfo.friendly.slice(0, 3)
    };
  }

  /* ========================================================================
     4. PERSONALIZED LUCKY DATES FINDER (MUHURTHAM CALENDAR)
     ======================================================================== */
  const LUCKY_PURPOSES = [
    { key: 'career', en: 'Career & Job Change', ta: 'வேலை / தொழில் மாற்றம்', goodTithis: [2,3,5,7,10,11,13], goodWds: [0,1,3,4,5], goodNaks: [0,3,6,7,11,12,14,16,21,22,25,26] },
    { key: 'business', en: 'Business & Deals', ta: 'வணிகம் & ஒப்பந்தம்', goodTithis: [2,3,5,7,10,11,13], goodWds: [1,3,4,5], goodNaks: [0,3,6,7,12,13,14,16,21,26] },
    { key: 'property', en: 'Property & Vehicle', ta: 'வீடு / நிலம் / வாகனம்', goodTithis: [2,3,5,7,10,11,13], goodWds: [1,3,4,5], goodNaks: [3,4,6,7,11,12,16,20,21,22,25,26] },
    { key: 'travel', en: 'Travel & Abroad', ta: 'பயணம் & வெளிநாடு', goodTithis: [2,3,5,7,10,11,13], goodWds: [1,3,4,5], goodNaks: [0,4,6,7,12,14,16,21,22,26] },
    { key: 'marriage', en: 'Marriage & Family Event', ta: 'திருமண பேச்சு / சுபம்', goodTithis: [2,3,5,7,10,11,13], goodWds: [1,3,4,5], goodNaks: [3,4,10,11,12,14,16,20,25,26] },
    { key: 'general', en: 'General Auspicious', ta: 'பொது சுப நாட்கள்', goodTithis: [2,3,5,7,10,11,13], goodWds: [1,3,4,5], goodNaks: [0,3,6,7,11,12,14,16,21,25,26] }
  ];

  function computeLuckyDates(chart, year, month, dayLoc, purposeKey = 'general') {
    const purp = LUCKY_PURPOSES.find((p) => p.key === purposeKey) || LUCKY_PURPOSES[5];
    const nDays = new Date(year, month + 1, 0).getDate();
    const allDays = [];
    const avoidDays = [];

    for (let d = 1; d <= nDays; d++) {
      const ds = E.dayScoresFor(chart, year, month, d, dayLoc.lat, dayLoc.lon, dayLoc.tz);
      const wd = new Date(Date.UTC(year, month, d)).getUTCDay();
      const ti = Math.floor(ds.el / 12);
      const tiNum = (ti % 15) + 1; // 1..15
      const isRikta = [4, 9, 14].includes(tiNum) || ti === 29;
      const isChandra = ds.h === 8;

      let pts = ds.tone;
      if (purp.goodWds.includes(wd)) pts += 0.7;
      if (purp.goodTithis.includes(tiNum)) pts += 0.7;
      if (purp.goodNaks.includes(ds.nk)) pts += 0.8;
      if (ds.cb > 0) pts += 0.5;
      if ([1, 3, 5, 7, 8].includes(ds.tb)) pts += 0.5;
      if (isChandra) pts -= 3.0;
      if (isRikta) pts -= 1.5;

      const stars = Math.max(1, Math.min(5, Math.round(pts * 0.72)));
      const st = E.sunTimes(year, month, d, dayLoc.lat, dayLoc.lon, dayLoc.tz);
      let bestWin = 'Morning (9:00–11:00 am)';
      if (st) {
        const dl = st.set - st.rise;
        const abStart = st.rise + 7 * dl / 15, abEnd = st.rise + 8 * dl / 15;
        bestWin = `Abhijit ${E.fmtTimeMin(abStart)}–${E.fmtTimeMin(abEnd)}`;
      }
      const tiNm = ti % 15 === 14 ? (ti === 14 ? 'Purnima' : 'Amavasya') : E.TN[ti % 15];
      const item = {
        day: d, wd, stars, pts, isChandra, isRikta,
        nak: E.NK[ds.nk], nakTa: E.NKT[ds.nk],
        tithi: `${ti < 15 ? 'Shukla' : 'Krishna'} ${tiNm}`,
        tara: E.TARAE[ds.tb], chandraH: ds.h, bestWin
      };
      allDays.push(item);
      if (isChandra || isRikta) avoidDays.push(item);
    }

    const best = [...allDays].filter((x) => !x.isChandra && !x.isRikta).sort((a, b) => b.pts - a.pts).slice(0, 8);
    return { purpose: purp, best, avoidDays: avoidDays.filter((x) => x.isChandra), allDays };
  }

  /* ========================================================================
     5. VARSHAPHALA (TAJIKA SOLAR RETURN — 10-YEAR ANNUAL FORECAST)
     ======================================================================== */
  function findSolarReturnJd(natalSunSid, targetYear) {
    // Sun moves ~0.9856°/day; search around targetYear using binary search
    let J = E.jd(targetYear, 1, 1, 0);
    const diffSigned = (a, b) => {
      let d = ((a - b) % 360 + 540) % 360 - 180;
      return d;
    };
    // Coarse step to get within 10 days
    for (let step = 0; step < 370; step += 5) {
      const Jt = J + step;
      const d1 = diffSigned(E.sky(Jt).L[0], natalSunSid);
      const d2 = diffSigned(E.sky(Jt + 5).L[0], natalSunSid);
      if (d1 <= 0 && d2 >= 0) {
        let a = Jt, b = Jt + 5;
        for (let k = 0; k < 20; k++) {
          const m = (a + b) / 2;
          if (diffSigned(E.sky(m).L[0], natalSunSid) < 0) a = m;
          else b = m;
        }
        return (a + b) / 2;
      }
    }
    return E.jd(targetYear, 6, 15, 0);
  }

  const MUNTHA_INFO = [
    { st: 'good', en: 'New initiatives, confidence, personal growth & fresh starts', ta: 'புதிய தொடக்கம், தன்னம்பிக்கை, தனிப்பட்ட வளர்ச்சி' },
    { st: 'good', en: 'Income flow, savings, family joy & respected speech', ta: 'வருமானம், சேமிப்பு, குடும்ப மகிழ்ச்சி' },
    { st: 'good', en: 'Courage, skills, short trips & sibling/team support', ta: 'தைரியம், திறமை, முயற்சி வெற்றி' },
    { st: 'care', en: 'Home responsibilities, mother/property matters — keep calm', ta: 'வீடு, தாயார், சொத்து விஷயங்களில் நிதானம்' },
    { st: 'good', en: 'Creativity, children, education, recognition & wise ideas', ta: 'கல்வி, குழந்தைகள், படைப்பாற்றல், புகழ்' },
    { st: 'care', en: 'Workplace competition, health routine & debt management', ta: 'வேலைப் போட்டி, ஆரோக்கியம், கடன் கவனம்' },
    { st: 'mixed', en: 'Partnerships, marriage & contracts need diplomacy', ta: 'துணை, கூட்டாளி உறவில் நிதானம் அவசியம்' },
    { st: 'care', en: 'Sudden shifts & hidden expenses — avoid risky leaps', ta: 'திடீர் மாற்றம், செலவில் எச்சரிக்கை' },
    { st: 'good', en: 'Fortune, mentors, higher study, pilgrimage & breakthroughs', ta: 'அதிர்ஷ்டம், உயர்கல்வி, பெரியோர் ஆசி' },
    { st: 'good', en: 'Career elevation, promotions, leadership & public honours', ta: 'தொழில் உயர்வு, பதவி, சமூக மரியாதை' },
    { st: 'good', en: 'Financial gains, network expansion & fulfilled ambitions', ta: 'பண லாபம், நட்பு வட்டம், ஆசை நிறைவேறுதல்' },
    { st: 'care', en: 'Foreign travel/expenses & spiritual rest — budget wisely', ta: 'பயணம், செலவு கட்டுப்பாடு, ஆன்மீக அமைதி' }
  ];

  function computeVarshaphala(chart, startYear) {
    const dobY = parseInt(chart.profile.dob.slice(0, 4), 10) || Math.floor(chart.tb);
    const natalSun = chart.L[0];
    const lat = Number(chart.profile.lat), lon = Number(chart.profile.lon);
    const list = [];

    for (let i = 0; i < 10; i++) {
      const y = Math.max(dobY, startYear + i);
      const age = y - dobY;
      const srJ = findSolarReturnJd(natalSun, y);
      const sk = E.sky(srJ);
      // Approximate Varsha Lagna at Solar Return JD & birth coordinates
      const T = (srJ - 2451545) / 36525;
      const gmst = E.rv(280.46061837 + 360.98564736629 * (srJ - 2451545) + 0.000387933 * T * T);
      const lst = E.rv(gmst + lon);
      const eps = (23.439291 - 0.0130042 * T) * E.R;
      const ramc = lst * E.R;
      const ascTrop = E.rv(Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(lat * E.R) * Math.sin(eps))) / E.R);
      const vLagSign = E.sg(E.rv(ascTrop - sk.aya));
      const munthaSign = (chart.LS + age) % 12;
      const munthaHouse = (munthaSign - vLagSign + 12) % 12 + 1;
      const varshesh = E.RS[munthaSign];
      const vDig = E.dignityOf(varshesh, sk.L[varshesh]);
      const mInfo = MUNTHA_INFO[munthaHouse - 1];
      let sc = mInfo.st === 'good' ? 4 : mInfo.st === 'mixed' ? 3 : 2;
      if (vDig[2] === 'ex' || vDig[2] === 'own') sc = Math.min(5, sc + 1);
      else if (vDig[2] === 'de') sc = Math.max(1, sc - 1);

      list.push({
        year: y, age, srDate: E.dtxt(srJ),
        vLagSign, munthaSign, munthaHouse,
        varshesh, vDig, mInfo, stars: sc,
        st: sc >= 4 ? 'good' : sc <= 2 ? 'care' : 'mixed'
      });
    }
    return list;
  }

  /* ========================================================================
     6. GEMSTONE (RATNA) SAFETY GUIDE
     ======================================================================== */
  const GEM_DB = [
    { name: 'Natural Ruby (Manikkam)', ta: 'மாணிக்கம்', metal: 'Gold / Copper', finger: 'Ring finger (Right hand)', day: 'Sunday morning (Sun Hora)', wt: '3–5 carats' },
    { name: 'Natural Pearl (Muthu)', ta: 'முத்து', metal: 'Silver', finger: 'Little or Ring finger', day: 'Monday morning (Moon Hora)', wt: '4–6 carats' },
    { name: 'Red Coral (Pavazham)', ta: 'பவளம்', metal: 'Gold / Copper', finger: 'Ring finger', day: 'Tuesday morning (Mars Hora)', wt: '4–6 carats' },
    { name: 'Natural Emerald (Maragatham)', ta: 'மரகதம்', metal: 'Gold / Silver', finger: 'Little finger', day: 'Wednesday morning (Mercury Hora)', wt: '3–5 carats' },
    { name: 'Yellow Sapphire (Pushparagam)', ta: 'புஷ்பராகம்', metal: 'Gold', finger: 'Index finger', day: 'Thursday morning (Jupiter Hora)', wt: '3–5 carats' },
    { name: 'Diamond / White Sapphire', ta: 'வைரம் / வெள்ளை புஷ்பராகம்', metal: 'Gold / Platinum / Silver', finger: 'Middle or Ring finger', day: 'Friday morning (Venus Hora)', wt: '0.5–1 ct (Diamond) / 3–5 ct (White Sapphire)' },
    { name: 'Blue Sapphire (Neelam)', ta: 'நீலக்கல் (3-நாள் சோதனை அவசியம்)', metal: 'Silver / White Gold', finger: 'Middle finger', day: 'Saturday evening (Saturn Hora)', wt: '3–5 carats (Mandatory trial first!)' }
  ];

  function computeGemstoneGuide(chart) {
    const es = chart.essentials;
    const avoid = [];
    for (let p = 0; p < 7; p++) {
      const role = E.lagnaRole(chart, p);
      if (role.code === 'dust' && p !== es.lagLord && p !== es.fifthLord && p !== es.ninthLord && p !== es.yk) {
        avoid.push({ p, gem: GEM_DB[p], reason: role.en });
      }
    }
    const recs = [
      { type: 'Life Stone (Lagna Lord)', typeTa: 'உயிர் கல் (லக்னாதிபதி)', p: es.lagLord, gem: GEM_DB[es.lagLord], note: 'Supports health, confidence, and overall vitality.' },
      ...(es.ninthLord !== es.lagLord ? [{ type: 'Lucky / Fortune Stone (9th Lord)', typeTa: 'அதிர்ஷ்ட கல் (பாக்கியாதிபதி)', p: es.ninthLord, gem: GEM_DB[es.ninthLord], note: 'Boosts luck, mentors, dharma, and timely opportunities.' }] : []),
      ...(es.yk >= 0 && es.yk !== es.lagLord && es.yk !== es.ninthLord ? [{ type: 'Yogakaraka Power Stone', typeTa: 'யோககாரக கல்', p: es.yk, gem: GEM_DB[es.yk], note: 'Prime wealth and career catalyst for your Lagna.' }] : [])
    ];
    return { recs, avoid };
  }

  /* ========================================================================
     7. DEEP-DIVE LIFE REPORTS (EDUCATION, FOREIGN/ABROAD, PROPERTY, 27-STAR)
     ======================================================================== */
  const NAK_PROFILE = [
    ['Ashwini Kumaras', 'Horse', 'Strychnine Tree', 'Swift healer, pioneer, energetic starter'],
    ['Yama', 'Elephant', 'Amla (Gooseberry)', 'Transformative, disciplined, creative bearer'],
    ['Agni', 'Sheep', 'Fig Tree', 'Sharp intellect, purifying leadership, decisive'],
    ['Brahma', 'Serpent', 'Jamun Tree', 'Artistic, magnetic, prosperous, builder'],
    ['Soma (Moon)', 'Serpent', 'Khadira Tree', 'Curious researcher, traveller, gentle seeker'],
    ['Rudra', 'Dog', 'Long Pepper', 'Analytical thinker, resilient after storms'],
    ['Aditi', 'Cat', 'Bamboo', 'Hopeful renewer, wise teacher, hospitable'],
    ['Brihaspati', 'Sheep', 'Peepal Tree', 'Nurturing, dharmic, steady builder of trust'],
    ['Nagas', 'Cat', 'Naga Champa', 'Intuitive strategist, perceptive, protective'],
    ['Pitris', 'Rat', 'Banyan Tree', 'Royal dignity, ancestral pride, leadership'],
    ['Bhaga', 'Rat', 'Palasha Tree', 'Charismatic, artistic, joyful creator'],
    ['Aryaman', 'Cow', 'Ficus', 'Reliable organizer, generous, loyal partner'],
    ['Savitar', 'Buffalo', 'Hog Plum', 'Skilled hands, clever communicator, crafty'],
    ['Vishwakarma', 'Tiger', 'Bael Tree', 'Master architect, aesthetic eye, charismatic'],
    ['Vayu', 'Buffalo', 'Arjuna Tree', 'Independent, flexible diplomat, business-minded'],
    ['Indra-Agni', 'Tiger', 'Wood Apple', 'Goal-driven, focused achiever, ambitious'],
    ['Mitra', 'Hare', 'Bakula Tree', 'Devoted friend, bridge-builder, persistent'],
    ['Indra', 'Hare', 'Pine Tree', 'Protective senior, courageous, resourceful'],
    ['Nirriti', 'Dog', 'Sal Tree', 'Root-cause seeker, fearless truth-finder'],
    ['Apas', 'Monkey', 'Ashoka Tree', 'Invincible optimism, persuasive speaker'],
    ['Vishvedevas', 'Mongoose', 'Jackfruit Tree', 'Unstoppable ethics, lasting victory'],
    ['Vishnu', 'Monkey', 'Crown Flower', 'Attentive listener, scholar, respected guide'],
    ['Eight Vasus', 'Lion', 'Shami Tree', 'Rhythmic, resourceful, wealth & music affinity'],
    ['Varuna', 'Horse', 'Kadamba Tree', 'Independent visionary, healer, tech & research mind'],
    ['Aja Ekapada', 'Lion', 'Mango Tree', 'Deep philosopher, passionate reformer'],
    ['Ahir Budhnya', 'Cow', 'Neem Tree', 'Calm wisdom, spiritual depth, charitable'],
    ['Pushan', 'Elephant', 'Mahua Tree', 'Compassionate guide, safe traveller, creative']
  ];

  function computeDeepDives(chart) {
    const scoreHouses = (hs, karakas) => {
      let s = 3;
      hs.forEach((h) => {
        const l = E.RS[(chart.LS + h - 1) % 12];
        const dg = E.dignityOf(l, chart.L[l]);
        if (dg[2] === 'ex' || dg[2] === 'own') s += 0.6;
        else if (dg[2] === 'de') s -= 0.5;
        if (chart.ashtakavarga.sav[(chart.LS + h - 1) % 12] >= 30) s += 0.4;
      });
      karakas.forEach((k) => {
        const dg = E.dignityOf(k, chart.L[k]);
        if (dg[2] === 'ex' || dg[2] === 'own' || dg[2] === 'fr') s += 0.4;
      });
      return Math.max(1, Math.min(5, Math.round(s)));
    };

    const eduScore = scoreHouses([4, 5, 9], [3, 4]);
    const h5Sign = (chart.LS + 4) % 12;
    const h5Lord = E.RS[h5Sign];
    const streamMap = [
      'Leadership, Government, Medicine or Management', 'Psychology, Hospitality, Nursing or Design',
      'Engineering, Technology, Sports or Defence', 'Computer Science, Finance, Analytics or Communication',
      'Law, Teaching, Advisory, Economics or Philosophy', 'Arts, Architecture, Media, Luxury or Commerce',
      'Mechanical/Civil Engineering, Law, Operations or Research'
    ];

    const foreignScore = scoreHouses([9, 12, 3], [7]);
    const l12 = E.RS[(chart.LS + 11) % 12], l9 = E.RS[(chart.LS + 8) % 12];
    const rahuH = chart.hs(7);
    const abroadYoga = [3, 7, 9, 12].includes(rahuH) || [9, 12].includes(chart.hs(E.RS[chart.LS])) || chart.hs(l12) === 1 || chart.hs(l9) === 12;

    const propScore = scoreHouses([4, 11], [2, 5]);
    const h4Sav = chart.ashtakavarga.sav[(chart.LS + 3) % 12];

    const np = NAK_PROFILE[chart.nakIdx];
    const syl = NAK_SYLLABLES[chart.nakIdx];

    return {
      education: {
        stars: eduScore,
        st: eduScore >= 4 ? 'good' : eduScore <= 2 ? 'care' : 'mixed',
        streams: streamMap[h5Lord],
        detailEn: `5th lord ${E.NM[h5Lord]} sits in House ${chart.hs(h5Lord)} (${E.S[E.sg(chart.L[h5Lord])]}). Mercury (${E.dignityOf(3, chart.L[3])[0]}) & Jupiter (${E.dignityOf(4, chart.L[4])[0]}) shape analytical and higher-study strength.`,
        detailTa: `5ஆம் அதிபதி ${E.NMT[h5Lord]} (${chart.hs(h5Lord)}ஆம் வீடு). புதன் மற்றும் குருவின் பலம் உயர்கல்வி & திறமைக்கு வழிகாட்டும்.`
      },
      foreign: {
        stars: Math.min(5, foreignScore + (abroadYoga ? 1 : 0)),
        st: (foreignScore >= 4 || abroadYoga) ? 'good' : 'mixed',
        abroadYoga,
        detailEn: `${abroadYoga ? 'Strong Foreign / Overseas Yoga active! ' : ''}Rahu in House ${rahuH}, 9th lord ${E.NM[l9]} in House ${chart.hs(l9)}, 12th lord ${E.NM[l12]} in House ${chart.hs(l12)}. Best overseas/visa windows open during Rahu, 9th-lord, or 12th-lord Antardashas.`,
        detailTa: `${abroadYoga ? 'வலுவான வெளிநாட்டு யோகம் உள்ளது! ' : ''}ராகு ${rahuH}ஆம் வீட்டில், 9ஆம் அதிபதி ${E.NMT[l9]} (${chart.hs(l9)}), 12ஆம் அதிபதி ${E.NMT[l12]} (${chart.hs(l12)}). ராகு அல்லது 9/12 அதிபதி புக்தியில் வெளிநாட்டு வாய்ப்பு சிறக்கும்.`
      },
      property: {
        stars: propScore,
        st: propScore >= 4 ? 'good' : propScore <= 2 ? 'care' : 'mixed',
        h4Sav,
        detailEn: `4th house (${E.S[(chart.LS + 3) % 12]}) carries ${h4Sav} SAV bindus (${h4Sav >= 30 ? 'strong asset promise' : 'steady build-up'}). Mars (${E.dignityOf(2, chart.L[2])[0]}) governs land/real estate and Venus (${E.dignityOf(5, chart.L[5])[0]}) governs home comfort & vehicles.`,
        detailTa: `4ஆம் வீடு (${E.ST[(chart.LS + 3) % 12]}) ${h4Sav} சர்வாஷ்டகவர்க்க பரல்கள். செவ்வாய் (நிலம்/சொத்து) மற்றும் சுக்கிரன் (வீடு/வாகனம்) சொத்து யோகத்தை நிர்ணயிப்பர்.`
      },
      star: {
        name: E.NK[chart.nakIdx], nameTa: E.NKT[chart.nakIdx], pada: chart.pada,
        lord: E.OR[chart.nakIdx % 9], deity: np[0], animal: np[1], tree: np[2], trait: np[3],
        syllablesEn: syl[0], syllablesTa: syl[1]
      }
    };
  }

  /* ========================================================================
     8. AUSPICIOUS DELIVERY WINDOW EXPLORER (INFORMATIONAL ONLY)
     ======================================================================== */
  function scanDeliveryWindows(startDateStr, daysCount, lat, lon, tz) {
    const [sy, sm, sd] = startDateStr.split('-').map(Number);
    const days = Math.max(1, Math.min(14, Number(daysCount) || 7));
    const slots = [];
    for (let di = 0; di < days; di++) {
      const dt = new Date(Date.UTC(sy, sm - 1, sd + di));
      const y = dt.getUTCFullYear(), m = dt.getUTCMonth() + 1, d = dt.getUTCDate();
      const dobStr = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      // Scan daytime clinical windows: 07:00, 09:00, 11:00, 13:00, 15:00, 17:00
      for (const hr of [7, 9, 11, 13, 15, 17]) {
        const tobStr = `${String(hr).padStart(2, '0')}:30`;
        const ch = E.computeChart({ id: 'tmp', name: 'Window', dob: dobStr, tob: tobStr, place: 'Scan', lat, lon, tz });
        const ti = ch.panchang.ti;
        const tiNum = (ti % 15) + 1;
        const isRikta = [4, 9, 14].includes(tiNum) || ti === 29;
        const sev = E.checkSevvaiDosham(ch);
        let pts = 3;
        if (!isRikta) pts += 0.8;
        if ([0, 1, 2, 3, 4, 5, 6, 8, 9, 11].includes(ch.LS)) pts += 0.3;
        if (ch.yogas.some(([k]) => ['gaja', 'raja', 'dhana', 'bud', 'ham', 'mal'].includes(k))) pts += 1.0;
        if (!sev.present) pts += 0.6;
        if ([1, 4, 5, 7, 9, 10].includes(ch.hs(4))) pts += 0.5;
        const stars = Math.max(1, Math.min(5, Math.round(pts * 0.85)));
        slots.push({
          dobStr, tobStr, stars, pts,
          lagna: `${E.S[ch.LS]} (${E.ST[ch.LS]})`,
          rasi: `${E.S[ch.MS]} (${E.ST[ch.MS]})`,
          nak: `${E.NK[ch.nakIdx]} P${ch.pada}`,
          tithi: `${ch.panchang.pakshaEn} ${ch.panchang.tithiName}`,
          yogas: ch.yogas.slice(0, 2).map(([k]) => E.YT[k][0]).join(', ') || 'Balanced',
          sevClear: !sev.present
        });
      }
    }
    return slots.sort((a, b) => b.pts - a.pts).slice(0, 10);
  }

  /* ========================================================================
     9. INTERACTIVE OFFLINE PALM READING (HASTHA SAMUDRIKA + BIRTH CHART LINK)
     ======================================================================== */
  function palmGuideSvg() {
    return `<svg class="palm-svg" viewBox="0 0 260 300" role="img" aria-label="Hastha Samudrika Palm Lines and Mounts Guide">
      <defs>
        <linearGradient id="palmGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f5d9b5" stop-opacity=".35"/>
          <stop offset="100%" stop-color="#d4a373" stop-opacity=".2"/>
        </linearGradient>
      </defs>
      <!-- Stylized Hand Silhouette -->
      <path d="M88 282 C72 246 66 218 52 192 L30 162 C23 151 35 138 47 147 L72 170 L70 86 C70 72 90 72 90 86 L92 132 L100 54 C100 38 122 38 122 54 L122 128 L134 46 C134 30 156 30 156 46 L154 130 L168 68 C168 54 188 56 188 70 L184 148 C194 176 192 222 174 282 Z" fill="url(#palmGrad)" stroke="var(--gold)" stroke-width="2.2"/>
      <!-- Planetary Mounts -->
      <circle cx="84" cy="146" r="11" fill="#d97706" opacity=".25"/><text x="84" y="149" text-anchor="middle" font-size="8.5" fill="var(--ink)" font-weight="700">Ju</text>
      <circle cx="114" cy="138" r="11" fill="#4f46e5" opacity=".25"/><text x="114" y="141" text-anchor="middle" font-size="8.5" fill="var(--ink)" font-weight="700">Sa</text>
      <circle cx="144" cy="142" r="11" fill="#f59e0b" opacity=".25"/><text x="144" y="145" text-anchor="middle" font-size="8.5" fill="var(--ink)" font-weight="700">Su</text>
      <circle cx="172" cy="154" r="11" fill="#16a34a" opacity=".25"/><text x="172" y="157" text-anchor="middle" font-size="8.5" fill="var(--ink)" font-weight="700">Me</text>
      <circle cx="96" cy="226" r="16" fill="#ec4899" opacity=".22"/><text x="96" y="230" text-anchor="middle" font-size="9" fill="var(--ink)" font-weight="700">Ve</text>
      <circle cx="164" cy="226" r="15" fill="#94a3b8" opacity=".28"/><text x="164" y="230" text-anchor="middle" font-size="9" fill="var(--ink)" font-weight="700">Mo</text>
      <!-- Major Palm Lines -->
      <path d="M180 174 Q138 176 92 158" fill="none" stroke="#e11d48" stroke-width="2.6" stroke-linecap="round"/>
      <text x="184" y="176" font-size="9" fill="#e11d48" font-weight="700">Heart</text>
      <path d="M82 178 Q128 190 174 202" fill="none" stroke="#2563eb" stroke-width="2.6" stroke-linecap="round"/>
      <text x="178" y="205" font-size="9" fill="#2563eb" font-weight="700">Head</text>
      <path d="M84 180 Q122 214 114 270" fill="none" stroke="#16a34a" stroke-width="2.8" stroke-linecap="round"/>
      <text x="120" y="272" font-size="9" fill="#16a34a" font-weight="700">Life</text>
      <path d="M132 272 Q132 210 120 150" fill="none" stroke="#9333ea" stroke-width="2.2" stroke-dasharray="4 3" stroke-linecap="round"/>
      <text x="136" y="256" font-size="9" fill="#9333ea" font-weight="700">Fate</text>
      <path d="M148 214 L145 156" fill="none" stroke="#d97706" stroke-width="2.2" stroke-linecap="round"/>
      <text x="150" y="192" font-size="8.5" fill="#d97706" font-weight="700">Sun</text>
    </svg>`;
  }

  function evaluatePalmReading(chart, sel) {
    const shapes = {
      earth: ['Earth Hand (Square palm, short fingers)', 'பூமி கை — நடைமுறை அறிவு, நிலையான உழைப்பு', 'Grounded, practical, loyal, excels in tangible creation, engineering, or real estate.'],
      air: ['Air Hand (Square palm, long fingers)', 'வாயு கை — புத்திசாலித்தனம், பேச்சுத்திறன்', 'Intellectual, communicative, curious, shines in tech, writing, strategy and consulting.'],
      fire: ['Fire Hand (Long palm, short fingers)', 'நெருப்பு கை — தலைமை, துணிச்சல்', 'Bold, energetic, charismatic leader; thrives on action, entrepreneurship and initiative.'],
      water: ['Water Hand (Long palm, long fingers)', 'நீர் கை — கலை, உள்ளுணர்வு, கருணை', 'Intuitive, empathetic, creative; gifted in arts, healing, teaching and advisory roles.']
    };
    const lifeMap = {
      deep: 'Deep, sweeping Life Line (Ayur Rekha): strong vitality, steady stamina, and protective family roots.',
      chained: 'Chained or light Life Line: sensitive energy rhythm — prioritize consistent sleep, hydration and pacing.',
      forked: 'Forked / Double Life Line: travel/relocation potential and strong protective resilience during major shifts.'
    };
    const headMap = {
      straight: 'Straight Head Line (Buddhi Rekha): crisp logical reasoning, structured finance and clear decision-making.',
      curved: 'Curved / Sloping Head Line: rich imagination, creative storytelling, empathy and lateral problem-solving.',
      long: 'Long Deep Head Line: deep concentration, research mastery and methodical long-term planning.'
    };
    const heartMap = {
      curved: 'Curved Heart Line (Hridaya Rekha): warm, expressive affection and emotionally open partnerships.',
      straight: 'Straight Heart Line: loyal, steady, pragmatic devotion who shows love through dependable actions.',
      forked: 'Forked Heart Line (Writer/Empath fork): balances head and heart gracefully with deep compassion.'
    };
    const fateMap = {
      clear: 'Clear Fate Line (Bhagya Rekha): strong sense of career direction and steady milestones.',
      rising: 'Late-rising / Mid-palm Fate Line: self-made breakthrough emerging strongly after early experimentation.',
      faint: 'Faint / Flexible Fate Line: versatile multi-path career driven by personal free will and adaptability.'
    };

    const mountPlanet = { jupiter: 4, saturn: 6, sun: 0, mercury: 3, venus: 5, moon: 1 };
    const pIdx = mountPlanet[sel.mount] ?? 4;
    const dg = E.dignityOf(pIdx, chart.L[pIdx]);
    const h = chart.hs(pIdx);
    const sh = shapes[sel.shape] || shapes.air;

    return {
      shapeEn: sh[0], shapeTa: sh[1], shapeDesc: sh[2],
      life: lifeMap[sel.life] || lifeMap.deep,
      head: headMap[sel.head] || headMap.straight,
      heart: heartMap[sel.heart] || heartMap.curved,
      fate: fateMap[sel.fate] || fateMap.clear,
      mountPlanetName: E.NM[pIdx], mountPlanetTa: E.NMT[pIdx],
      chartCrossEn: `Your prominent ${E.NM[pIdx]} Mount connects directly to your natal ${E.NM[pIdx]} in House ${h} (${E.S[E.sg(chart.L[pIdx])]}, ${dg[0]}) — reinforcing ${E.TH[h - 1]} as a signature strength.`,
      chartCrossTa: `உங்கள் கையில் உயர்ந்த ${E.NMT[pIdx]} மேடு, ஜாதகத்தில் ${h}ஆம் வீட்டில் உள்ள ${E.NMT[pIdx]} (${dg[1]}) உடன் இணைந்து ${E.THT[h - 1]} துறையில் தனி பலம் தருகிறது.`
    };
  }

  function scoreGaugeSvg(score, max = 5, st = 'good') {
    const pct = Math.max(0, Math.min(1, score / max));
    const r = 21, circ = 2 * Math.PI * r;
    const dash = (pct * circ).toFixed(1);
    const col = st === 'good' ? '#16a34a' : st === 'care' ? '#e11d48' : '#e5a100';
    return `<svg class="gauge-svg" width="56" height="56" viewBox="0 0 56 56" aria-label="Score ${score} of ${max}">
      <circle cx="28" cy="28" r="${r}" fill="none" stroke="var(--line)" stroke-width="5"/>
      <circle cx="28" cy="28" r="${r}" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round"
        stroke-dasharray="${dash} ${circ.toFixed(1)}" transform="rotate(-90 28 28)"/>
      <text x="28" y="32" text-anchor="middle" font-family="Fraunces,serif" font-size="13.5" font-weight="700" fill="var(--ink)">${score}/${max}</text>
    </svg>`;
  }

  /* ========================================================================
     10. AUTOMATIC PALM PHOTO ANALYZERS (OFFLINE CANVAS + GEMINI VISION API)
     ======================================================================== */
  function analyzePalmCanvas(imgEl) {
    const W = 240, H = 300;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    // Center-crop cover fit
    const ir = imgEl.naturalWidth / (imgEl.naturalHeight || 1);
    const tr = W / H;
    let sx = 0, sy = 0, sw = imgEl.naturalWidth, sh = imgEl.naturalHeight;
    if (ir > tr) { sw = sh * tr; sx = (imgEl.naturalWidth - sw) / 2; }
    else { sh = sw / tr; sy = (imgEl.naturalHeight - sh) / 2; }
    ctx.drawImage(imgEl, sx, sy, sw, sh, 0, 0, W, H);

    const imgData = ctx.getImageData(0, 0, W, H);
    const d = imgData.data;
    const gray = new Float32Array(W * H);
    const skin = new Uint8Array(W * H);
    let minX = W, maxX = 0, minY = H, maxY = 0, skinCnt = 0;
    let upperSkin = 0, lowerSkin = 0;

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const idx = (y * W + x) * 4;
        const r = d[idx], g = d[idx + 1], b = d[idx + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        gray[y * W + x] = lum;
        // YCbCr inclusive skin-tone check across all complexions
        const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
        const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
        const isSkin = lum > 35 && cb >= 74 && cb <= 132 && cr >= 128 && cr <= 178;
        if (isSkin) {
          skin[y * W + x] = 1;
          skinCnt++;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (y < H * 0.42) upperSkin++;
          else lowerSkin++;
        }
      }
    }

    // Sobel edge magnitude for crease detection + glowing golden crease visualization
    const mag = new Float32Array(W * H);
    const out = ctx.createImageData(W, H);
    const od = out.data;
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const p = y * W + x;
        const gx = -gray[p - W - 1] + gray[p - W + 1] - 2 * gray[p - 1] + 2 * gray[p + 1] - gray[p + W - 1] + gray[p + W + 1];
        const gy = -gray[p - W - 1] - 2 * gray[p - W] - gray[p - W + 1] + gray[p + W - 1] + 2 * gray[p + W] + gray[p + W + 1];
        const m = Math.hypot(gx, gy);
        mag[p] = m;
        const oIdx = p * 4;
        const baseR = d[oIdx] * 0.48, baseG = d[oIdx + 1] * 0.46, baseB = d[oIdx + 2] * 0.54;
        if (skin[p] && m > 36) {
          const k = Math.min(1, (m - 36) / 95);
          od[oIdx] = Math.min(255, baseR + 245 * k);
          od[oIdx + 1] = Math.min(255, baseG + 185 * k);
          od[oIdx + 2] = Math.min(255, baseB + 35 * k);
          od[oIdx + 3] = 255;
        } else {
          od[oIdx] = baseR; od[oIdx + 1] = baseG; od[oIdx + 2] = baseB; od[oIdx + 3] = 255;
        }
      }
    }
    ctx.putImageData(out, 0, 0);
    const creaseDataUrl = cv.toDataURL('image/jpeg', 0.88);

    // Region averages (normalized inside detected hand bbox)
    const bw = Math.max(40, maxX - minX), bh = Math.max(40, maxY - minY);
    const sampleZone = (fx0, fy0, fx1, fy1) => {
      const x0 = Math.max(1, Math.floor(minX + bw * fx0)), x1 = Math.min(W - 2, Math.floor(minX + bw * fx1));
      const y0 = Math.max(1, Math.floor(minY + bh * fy0)), y1 = Math.min(H - 2, Math.floor(minY + bh * fy1));
      let eSum = 0, lSum = 0, cnt = 0;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const p = y * W + x;
          eSum += mag[p]; lSum += gray[p]; cnt++;
        }
      }
      return { edge: cnt ? eSum / cnt : 0, lum: cnt ? lSum / cnt : 0 };
    };

    const aspect = bh / bw;
    const uRatio = upperSkin / (lowerSkin || 1);
    const shape = aspect >= 1.38 && uRatio < 0.72 ? 'water'
      : aspect >= 1.30 ? 'fire'
      : uRatio < 0.75 ? 'air' : 'earth';

    const zHeart = sampleZone(0.22, 0.44, 0.82, 0.56);
    const zHead = sampleZone(0.20, 0.56, 0.78, 0.68);
    const zLife = sampleZone(0.22, 0.62, 0.52, 0.88);
    const zFate = sampleZone(0.44, 0.54, 0.60, 0.88);

    const life = zLife.edge > 42 ? 'deep' : zLife.edge > 26 ? 'forked' : 'chained';
    const head = zHead.edge > 44 ? 'long' : zHead.edge > 28 ? 'straight' : 'curved';
    const heart = zHeart.edge > 42 ? 'curved' : zHeart.edge > 28 ? 'forked' : 'straight';
    const fate = zFate.edge > 40 ? 'clear' : zFate.edge > 25 ? 'rising' : 'faint';

    const mounts = [
      ['jupiter', sampleZone(0.20, 0.38, 0.36, 0.48).lum],
      ['saturn', sampleZone(0.38, 0.36, 0.54, 0.46).lum],
      ['sun', sampleZone(0.55, 0.37, 0.70, 0.47).lum],
      ['mercury', sampleZone(0.71, 0.40, 0.86, 0.50).lum],
      ['venus', sampleZone(0.18, 0.68, 0.44, 0.88).lum],
      ['moon', sampleZone(0.62, 0.68, 0.86, 0.88).lum]
    ].sort((a, b) => b[1] - a[1]);

    return {
      shape, mount: mounts[0][0], life, head, heart, fate,
      creaseDataUrl,
      metrics: {
        aspect: aspect.toFixed(2),
        skinPct: Math.round((skinCnt / (W * H)) * 100),
        creaseStrength: Math.round((zHeart.edge + zHead.edge + zLife.edge) / 3)
      }
    };
  }

  async function analyzePalmWithGemini(imgEl, apiKey, chart) {
    // Resize image to <= 960px JPEG for fast, low-token Vision upload
    const maxDim = 960;
    const scale = Math.min(1, maxDim / Math.max(imgEl.naturalWidth || 1, imgEl.naturalHeight || 1));
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(imgEl.naturalWidth * scale));
    cv.height = Math.max(1, Math.round(imgEl.naturalHeight * scale));
    cv.getContext('2d').drawImage(imgEl, 0, 0, cv.width, cv.height);
    const b64 = cv.toDataURL('image/jpeg', 0.86).split(',')[1];

    const prompt = `You are a master Vedic Hastha Samudrika (Palmistry) & Jyotisha expert. Analyze the uploaded palm photo together with the person's birth chart (${E.S[chart.LS]} Lagna, ${E.S[chart.MS]} Rasi, ${E.NK[chart.nakIdx]} Nakshatra Pada ${chart.pada}).
Return ONLY valid JSON with these exact keys:
{
  "shape": "earth"|"air"|"fire"|"water",
  "mount": "jupiter"|"saturn"|"sun"|"mercury"|"venus"|"moon",
  "life": "deep"|"forked"|"chained",
  "head": "straight"|"curved"|"long",
  "heart": "curved"|"straight"|"forked",
  "fate": "clear"|"rising"|"faint",
  "aiSummaryEn": "3-4 crisp sentences summarizing the actual palm lines & mounts visible in this photo.",
  "aiSummaryTa": "Natural Tamil summary of the palm reading.",
  "specialMarksEn": "Mention visible Sun line, Marriage/affection lines, forks, triangles, stars, or clarity observed.",
  "specialMarksTa": "Tamil description of notable lines/marks observed.",
  "guidanceEn": "2 practical, empowering sentences combining this palm with their ${E.S[chart.LS]} Lagna & ${E.S[chart.MS]} Rasi.",
  "guidanceTa": "2 practical Tamil sentences combining palm & Jathaka."
}`;

    const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
    let lastErr = null;
    for (const model of models) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              { inline_data: { mime_type: 'image/jpeg', data: b64 } }
            ]
          }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.4 }
        })
      });
      if (!res.ok) {
        const errTxt = await res.text().catch(() => '');
        lastErr = new Error(`Gemini API (${model}) returned ${res.status}: ${errTxt.slice(0, 140)}`);
        continue;
      }
      const data = await res.json();
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
      const parsed = JSON.parse(cleaned);
      return { ...parsed, modelUsed: model };
    }
    throw lastErr || new Error('Unable to reach Gemini Vision API.');
  }

  /* ========================================================================
     11. BILINGUAL AUDIO HOROSCOPE BRIEFING (WEB SPEECH API — OFFLINE & FREE)
     ======================================================================== */
  function buildAudioScript(chart, py, focusT, selYear, lang = 'en') {
    const dd = E.getDashaAt(chart, focusT);
    const focusJ = E.yearToJd(focusT);
    const findAt = (arr) => arr.find((x) => focusJ >= x.a && focusJ <= x.b) || arr[arr.length - 1];
    const sT = findAt(py.sani), gT = findAt(py.guru), rkT = findAt(py.rahuKetu);
    const es = chart.essentials;

    if (lang === 'ta') {
      return `வணக்கம் ${chart.name}. உங்கள் ஜாதக சுருக்கத்தைப் பார்ப்போம். உங்கள் லக்னம் ${E.ST[chart.LS]}, ராசி ${E.ST[chart.MS]}, நட்சத்திரம் ${E.NKT[chart.nakIdx]} பாதம் ${chart.pada}. உங்கள் ஆத்மகாரகர் ${E.NMT[es.ak]}. ${selYear} ஆம் ஆண்டில் உங்களுக்கு ${E.NMT[E.pi(dd[0])]} மகா தசை மற்றும் ${E.NMT[E.pi(dd[1])]} புக்தி நடக்கிறது. சனி பெயர்ச்சி: ${sT.personal.verdictTa}. ${sT.personal.summaryTa} குரு பெயர்ச்சி: ${gT.personal.verdictTa}. ராகு கேது பெயர்ச்சி: ${rkT.personal.verdictTa}. உங்கள் அதிர்ஷ்ட நாட்கள் ${es.daysTa.join(', ')}. வாழ்க வளமுடன்.`;
    }
    return `Namaste ${chart.name}. Here is your personalized Jathaka 3D audio briefing for ${selYear}. You are born with ${E.S[chart.LS]} Lagna, ${E.S[chart.MS]} Moon sign, and ${E.NK[chart.nakIdx]} Nakshatra Pada ${chart.pada}. Your Atmakaraka soul planet is ${E.NM[es.ak]}. In ${selYear}, you are running ${E.OR[dd[0]]} Mahadasha and ${E.OR[dd[1]]} Antardasha. For Saturn transit: ${sT.personal.verdictEn}. ${sT.personal.summaryEn} For Jupiter transit: ${gT.personal.verdictEn}, activating your ${E.ord(gT.hLag)} house. For Rahu and Ketu: ${rkT.personal.verdictEn}. Your favourable days are ${es.daysEn.join(', ')}. Wishing you clarity, peace, and steady progress.`;
  }

  /* ========================================================================
     12. FLAGSHIP 11-SECTION SUMMARY PAGE (INDIA-FIRST COMMERCIAL REPORT)
     ======================================================================== */
  function fmtYearRem(remYears) {
    if (!Number.isFinite(remYears) || remYears <= 0) return { en: '< 1 month', ta: '< 1 மாதம்' };
    const yrs = Math.floor(remYears);
    const mos = Math.max(0, Math.round((remYears - yrs) * 12));
    const adjY = mos === 12 ? yrs + 1 : yrs;
    const adjM = mos === 12 ? 0 : mos;
    const en = (adjY ? `${adjY} yr${adjY > 1 ? 's' : ''} ` : '') + (adjM ? `${adjM} mo${adjM > 1 ? 's' : ''}` : (!adjY ? '< 1 mo' : ''));
    const ta = (adjY ? `${adjY} ஆண்டு ` : '') + (adjM ? `${adjM} மாதம்` : (!adjY ? '< 1 மாதம்' : ''));
    return { en: en.trim(), ta: ta.trim() };
  }

  function fmt12h(tob) {
    const parts = String(tob || '12:00').split(':').map(Number);
    const h = parts[0] || 0, m = parts[1] || 0;
    const ap = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${String(m).padStart(2, '0')} ${ap}`;
  }

  function explainDrawer(titleEn, titleTa, bodyHtml) {
    return `<details class="explain-drawer">
      <summary>
        <svg class="ico ico-s" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
        <span class="lE">Why am I seeing this result? — ${titleEn}</span>
        <span class="lT">இந்த பலன் எவ்வாறு கணிக்கப்பட்டது? — ${titleTa}</span>
      </summary>
      <div class="explain-body">${bodyHtml}</div>
    </details>`;
  }

  function renderCompleteSummaryPage(chart, py, predMode, selYear, selMonth, selDay, dayLoc, buildChartSvg, chartStyle) {
    const focusT = predMode === 0 ? selYear + 0.5 : predMode === 1 ? selYear + (selMonth + 0.5) / 12 : selYear + (selMonth + (selDay - 0.5) / 31) / 12;
    const focusJ = E.yearToJd(focusT);
    const dd = E.getDashaAt(chart, focusT);
    const mdIdx = E.pi(dd[0]), adIdx = E.pi(dd[1]);
    const findAt = (arr) => arr.find((x) => focusJ >= x.a && focusJ <= x.b) || arr[arr.length - 1];
    const sT = findAt(py.sani), gT = findAt(py.guru), rkT = findAt(py.rahuKetu);
    const nextTransit = (arr, cur) => {
      const idx = arr.indexOf(cur);
      return idx >= 0 && idx + 1 < arr.length ? arr[idx + 1] : null;
    };
    const nextSani = nextTransit(py.sani, sT);
    const nextGuru = nextTransit(py.guru, gT);
    const nextRk = nextTransit(py.rahuKetu, rkT);

    const es = chart.essentials;
    const num = computeNumerology(chart, selYear);
    const gem = computeGemstoneGuide(chart);
    const deep = computeDeepDives(chart);
    const sev = E.checkSevvaiDosham(chart);
    const sysMeta = chart.systemMeta || E.getSystemMeta(chart.system);
    const sunSignIdx = E.sg(chart.L[0]);

    // Active Dasha start, end, remaining period, and upcoming Antardashas
    const mdStart = dd[5], mdEnd = dd[6], adStart = dd[3], adEnd = dd[4];
    const mdPct = Math.max(2, Math.min(100, Math.round(((focusT - mdStart) / Math.max(0.01, mdEnd - mdStart)) * 100)));
    const mdRem = fmtYearRem(mdEnd - focusT);
    const adRem = fmtYearRem(adEnd - focusT);
    const upcomingAds = [];
    chart.dashas.forEach((mObj) => {
      mObj.ads.forEach((aObj) => {
        if (aObj.s > focusT && upcomingAds.length < 4) {
          upcomingAds.push({ md: mObj.m, ad: aObj.a, s: aObj.s, e: aObj.e });
        }
      });
    });

    // Monthly life-pillar scores
    const Mscores = [];
    for (let m = 0; m < 12; m++) {
      const t = selYear + (m + 0.5) / 12;
      Mscores.push(E.metersFor(chart, E.posAtYear(t), E.getDashaAt(chart, t)));
    }
    const avg = E.MT.map((_, j) => Mscores.reduce((s, r) => s + r[j], 0) / 12);
    const tot = Mscores.map((r) => r.reduce((s, v) => s + v, 0));
    const srt = [...tot.keys()].sort((a, b) => tot[b] - tot[a]);
    const bestM = srt.slice(0, 3).sort((a, b) => a - b);
    const overallScore = Math.max(1, Math.min(5, Math.round((sT.personal.score + gT.personal.score + rkT.personal.score) / 3)));
    const overallSt = overallScore >= 4 ? 'good' : overallScore <= 2 ? 'care' : 'mixed';
    const starRow = (v) => `<span class="stars" aria-label="${v} out of 5"><span class="sf">${'★'.repeat(v)}</span><span class="se">${'☆'.repeat(5 - v)}</span></span>`;

    // Planetary Positions Rows (Actual Engine Outputs)
    const planetRowsHtml = chart.L.map((lon, i) => {
      const signIdx = E.sg(lon);
      const nk = Math.floor(lon / (360 / 27));
      const pd = Math.floor((lon - nk * (360 / 27)) / (360 / 108)) + 1;
      const dig = E.dignityOf(i, lon);
      const motionEn = i <= 1 ? 'Direct' : i >= 7 ? 'Mean Retro' : chart.rt[i] ? 'Retrograde (R)' : 'Direct';
      const motionTa = i <= 1 ? 'நேர்' : i >= 7 ? 'வக்ரம்' : chart.rt[i] ? 'வக்ரம் (R)' : 'நேர்';
      const combTag = chart.comb[i] ? ' · <span style="color:var(--care);font-weight:700">Combust</span>' : '';
      return `<tr>
        <td><strong><span class="lE">${E.NM[i]}</span><span class="lT">${E.NMT[i]}</span></strong></td>
        <td><span class="lE">${E.S[signIdx]}</span><span class="lT">${E.ST[signIdx]}</span></td>
        <td>${E.fmtDeg(lon)}</td>
        <td><span class="lE">${E.NK[nk]} (P${pd})</span><span class="lT">${E.NKT[nk]} (பா${pd})</span></td>
        <td>${E.ord(chart.hs(i))}</td>
        <td><span class="lE">${motionEn}</span><span class="lT">${motionTa}</span>${combTag}</td>
        <td><span class="badge ${dig[2] === 'ex' || dig[2] === 'own' ? 'b-good' : dig[2] === 'de' ? 'b-care' : 'b-info'}"><span class="lE">${dig[0]}</span><span class="lT">${dig[1]}</span></span></td>
      </tr>`;
    }).join('');

    // Structured Yogas & Doshas (6.6)
    const ydList = chart.yogasDetailed || [];
    const yogaCards = ydList.filter((y) => y.category === 'yoga');
    const doshaCards = ydList.filter((y) => y.category === 'dosha');
    const renderYogaCard = (y) => {
      const cls = y.cancelled ? 'is-cancelled' : y.present ? (y.category === 'dosha' ? 'is-dosha' : 'is-present') : 'is-absent';
      const badgeCls = y.cancelled ? 'b-mixed' : y.present ? (y.category === 'dosha' ? 'b-care' : 'b-good') : 'b-info';
      const statusEn = y.cancelled ? 'Present · Cancelled / Moderated' : y.present ? 'Present in Chart' : 'Not Formed';
      const statusTa = y.cancelled ? 'தோஷ நிவர்த்தி / மிதம்' : y.present ? 'ஜாதகத்தில் உள்ளது' : 'அமையவில்லை';
      return `<div class="yoga-audit-card ${cls}">
        <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px">
          <strong style="font-size:0.94rem"><span class="lE">${y.nameEn}</span><span class="lT">${y.nameTa}</span></strong>
          <span class="badge ${badgeCls}"><span class="lE">${statusEn}</span><span class="lT">${statusTa}</span></span>
        </div>
        <div class="yoga-rule"><b><span class="lE">Chart Rule:</span><span class="lT">கணிப்பு விதி:</span></b> ${y.rule}</div>
        <p style="font-size:0.84rem;margin:2px 0"><span class="lE">${y.explanationEn}</span><span class="lT">${y.explanationTa}</span></p>
        ${y.cancellations && y.cancellations.length ? `<div style="font-size:0.8rem;color:var(--mixed)"><b><span class="lE">Exceptions / Notes:</span><span class="lT">விதிவிலக்குகள்:</span></b> ${y.cancellations.join(' · ')}</div>` : ''}
        <div class="yoga-trad">${y.traditionNote}</div>
      </div>`;
    };

    // Ashtakavarga SAV (337 Bindus) & 7-Planet BAV Matrix (6.9)
    const av = chart.ashtakavarga;
    const savTotal = av.sav.reduce((a, b) => a + b, 0);
    const savBarsHtml = av.sav.map((val, si) => {
      const cls = val >= 30 ? 'sav-hi' : val < 25 ? 'sav-lo' : '';
      const pct = Math.min(100, Math.round((val / 44) * 100));
      return `<div class="sav-row ${cls}">
        <div class="row" style="justify-content:space-between">
          <strong><span class="lE">${E.S[si]}</span><span class="lT">${E.ST[si]}</span></strong>
          <span><b>${val}</b> <small class="mut">(${E.ord(chart.hl(si))})</small></span>
        </div>
        <div class="sav-bar-bg"><div class="sav-bar-fill" style="width:${pct}%"></div></div>
      </div>`;
    }).join('');

    const bavTableHtml = `<div class="tbl-wrap" style="margin-top:10px"><table class="jt">
      <thead><tr><th><span class="lE">Planet</span><span class="lT">கிரகம்</span></th>${E.S.map((s, si) => `<th title="${s}">${s.slice(0, 3)}</th>`).join('')}<th>Total</th></tr></thead>
      <tbody>${av.bav.map((row, pi) => `<tr><td><strong>${E.NM[pi]}</strong></td>${row.map((v) => `<td>${v}</td>`).join('')}<td><b>${row.reduce((a, b) => a + b, 0)}</b></td></tr>`).join('')}
      <tr><td><strong>SAV</strong></td>${av.sav.map((v) => `<td><b>${v}</b></td>`).join('')}<td><b>${savTotal}</b></td></tr></tbody>
    </table></div>`;

    // Sade Sati current status (6.8)
    const inSadeSati = [12, 1, 2].includes(sT.hMoon);
    const ssPhaseEn = sT.hMoon === 12 ? 'Active — Rising Phase (12th from Moon)' : sT.hMoon === 1 ? 'Active — Peak Phase (Over Natal Moon)' : sT.hMoon === 2 ? 'Active — Setting Phase (2nd from Moon)' : 'Not Currently Active';
    const ssPhaseTa = sT.hMoon === 12 ? 'ஏழரை சனி — விரய சனி (12ஆம் வீடு)' : sT.hMoon === 1 ? 'ஏழரை சனி — ஜன்ம சனி (1ஆம் வீடு)' : sT.hMoon === 2 ? 'ஏழரை சனி — பாத சனி (2ஆம் வீடு)' : 'தற்போது ஏழரை சனி இல்லை';

    // Top priority traditional guidance planet (6.10)
    const priCandidates = [
      { pIdx: 6, sc: sT.personal.score },
      { pIdx: 4, sc: gT.personal.score },
      { pIdx: 7, sc: rkT.personal.score },
      { pIdx: adIdx, sc: E.MALEF[adIdx] ? 2 : 4 }
    ].sort((a, b) => a.sc - b.sc);
    const topRemP = priCandidates[0].pIdx;
    const topPx = E.PX[topRemP];

    const pillarIcons = ['briefcase', 'gem', 'lotus', 'home', 'sun', 'temple'];
    const birthNakFrac = ((chart.L[1] % (360 / 27)) / (360 / 27) * 100).toFixed(1);

    // Data helpers for Final Personal Life Story Reading Card
    const presentYogas = ydList.filter((y) => y.category === 'yoga' && y.present);
    const topSavIdx = av.sav.reduce((best, val, idx) => (val > av.sav[best] ? idx : best), 0);
    const bestPillarIdx = avg.reduce((best, val, idx) => (val > avg[best] ? idx : best), 0);
    const lagnaLordIdx = E.RS[chart.LS];
    const lagnaLordHouse = chart.hs(lagnaLordIdx);
    const storyOpenEn = `Born under ${E.S[chart.LS]} Lagna and ${E.S[chart.MS]} Rasi in ${E.NK[chart.nakIdx]} Nakshatra (Pada ${chart.pada}), ${chart.name} carries a distinct life rhythm guided by ${E.NM[lagnaLordIdx]} as Lagna Lord (placed in the ${E.ord(lagnaLordHouse)} house) and ${E.NM[es.ak]} as Atmakaraka (soul planet). Here is your complete horoscope story in clear chapters for ${selYear}.`;
    const storyOpenTa = `${E.ST[chart.LS]} லக்னம், ${E.ST[chart.MS]} ராசி மற்றும் ${E.NKT[chart.nakIdx]} நட்சத்திரம் (பாதம் ${chart.pada}) அமைப்பில் பிறந்த ${chart.name} அவர்களின் வாழ்க்கைப் பாதை, ${E.ordT(lagnaLordHouse)} வீட்டில் அமர்ந்த லக்னாதிபதி ${E.NMT[lagnaLordIdx]} மற்றும் ஆத்மகாரகர் ${E.NMT[es.ak]} ஆகியோரின் வழிகாட்டுதலுடன் பயணிக்கிறது. ${selYear} ஆம் ஆண்டிற்கான உங்கள் முழு ஜாதகக் கதை சுருக்கம் கீழே உள்ளது.`;

    return `
      <div class="sum-suite">
        <!-- Quick Jump Navigation Strip -->
        <nav class="sum-toc-strip" aria-label="Summary sections">
          <a class="sum-toc-pill" href="#sum-identity"><span class="lE">Identity</span><span class="lT">அடையாளம்</span></a>
          <a class="sum-toc-pill" href="#sum-planets"><span class="lE">Planets</span><span class="lT">கிரகங்கள்</span></a>
          <a class="sum-toc-pill" href="#sum-dasha"><span class="lE">Dasha &amp; Bhukti</span><span class="lT">தசை &amp; புக்தி</span></a>
          <a class="sum-toc-pill" href="#sum-charts"><span class="lE">D1 · D9 · D10</span><span class="lT">கட்டங்கள்</span></a>
          <a class="sum-toc-pill" href="#sum-yogas"><span class="lE">Yogas &amp; Doshas</span><span class="lT">யோகம் &amp; தோஷம்</span></a>
          <a class="sum-toc-pill" href="#sum-life"><span class="lE">Life Areas</span><span class="lT">வாழ்க்கை துறைகள்</span></a>
          <a class="sum-toc-pill" href="#sum-transits"><span class="lE">Transits</span><span class="lT">பெயர்ச்சி</span></a>
          <a class="sum-toc-pill" href="#sum-ashtaka"><span class="lE">Ashtakavarga</span><span class="lT">அஷ்டகவர்க்கம்</span></a>
          <a class="sum-toc-pill" href="#sum-remedies"><span class="lE">Traditional Guide</span><span class="lT">பாரம்பரிய வழிபாடு</span></a>
          <a class="sum-toc-pill" href="#sum-story" style="border-color:var(--gold);color:var(--gold);font-weight:700">📖 <span class="lE">Life Story</span><span class="lT">வாழ்க்கை கதை</span></a>
        </nav>

        <!-- 6.1 TOP IDENTITY CARD -->
        <section class="glass sum-hero" id="sum-identity">
          <div class="sum-hero-grid">
            <div style="flex:1;min-width:240px">
              <span class="eyebrow"><span class="lE">PERSONALIZED VEDIC HOROSCOPE REPORT · ${selYear}</span><span class="lT">தனிப்பட்ட வேத ஜாதக அறிக்கை · ${selYear}</span></span>
              <h1 class="sum-hero-name">${chart.name}</h1>
              <p class="mut" style="font-size:0.9rem;margin:4px 0 10px">
                ${chart.profile.dob} · ${fmt12h(chart.profile.tob)} (${chart.profile.tob}) · ${chart.profile.place}
                ${chart.tzInfo ? `<br><small>${chart.tzInfo.label}</small>` : ''}
              </p>
              <div class="sum-id-pills">
                <span class="badge b-gold"><span class="lE">Lagna: ${E.S[chart.LS]}</span><span class="lT">லக்னம்: ${E.ST[chart.LS]}</span></span>
                <span class="badge b-info"><span class="lE">Rasi (Moon): ${E.S[chart.MS]}</span><span class="lT">ராசி: ${E.ST[chart.MS]}</span></span>
                <span class="badge b-gold"><span class="lE">${E.NK[chart.nakIdx]} · Pada ${chart.pada}</span><span class="lT">${E.NKT[chart.nakIdx]} · பாதம் ${chart.pada}</span></span>
                <span class="badge b-good"><span class="lE">Dasha: ${E.OR[dd[0]]}–${E.OR[dd[1]]}</span><span class="lT">தசை: ${E.NMT[mdIdx]}–${E.NMT[adIdx]}</span></span>
                <span class="badge ${sysMeta.isApproximate ? 'b-mixed' : 'b-info'}"><span class="lE">${sysMeta.en}</span><span class="lT">${sysMeta.ta}</span></span>
              </div>
              <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:14px">
                <button type="button" class="pill-btn primary" data-sum-act="share"><span class="lE">Share PDF</span><span class="lT">PDF பகிர்</span></button>
                <button type="button" class="pill-btn" data-sum-act="print" style="background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.28)"><span class="lE">Print Booklet</span><span class="lT">PDF புத்தகம்</span></button>
                <button type="button" class="pill-btn" data-sum-act="audio" style="background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.28)"><span class="lE">Audio Briefing</span><span class="lT">ஒலி சுருக்கம்</span></button>
              </div>
            </div>
            <div class="sum-hero-gauge">
              ${scoreGaugeSvg(overallScore, 5, overallSt)}
              <div style="text-align:center;margin-top:6px">
                <strong style="color:#f7da92;font-size:0.84rem"><span class="lE">${selYear} Transit Balance</span><span class="lT">${selYear} கோச்சார பலம்</span></strong>
                <div style="font-size:0.78rem;color:rgba(246,243,236,0.85)">${starRow(overallScore)}</div>
              </div>
            </div>
          </div>
        </section>

        <!-- 6.2 KEY ASTROLOGICAL IDENTITY (WITH SIDEREAL VS TROPICAL CLARITY) -->
        <section class="glass">
          <h2><span class="lE">Key Astrological Identity</span><span class="lT">முக்கிய ஜாதக அடையாளம்</span></h2>
          <p class="mut" style="margin:0 0 12px;font-size:0.85rem">
            <span class="lE">Core sidereal placements computed from your exact birth moment and location.</span>
            <span class="lT">உங்கள் பிறந்த நேரம் மற்றும் இடத்திலிருந்து கணிக்கப்பட்ட முக்கிய ஜோதிட அடையாளங்கள்.</span>
          </p>
          <div class="sum-kpi-grid">
            <div class="sum-kpi">
              <small class="mut"><span class="lE">Ascendant (Lagna)</span><span class="lT">லக்னம்</span></small>
              <strong><span class="lE">${E.S[chart.LS]} (${E.fmtDeg(chart.lag)})</span><span class="lT">${E.ST[chart.LS]} (${E.fmtDeg(chart.lag)})</span></strong>
            </div>
            <div class="sum-kpi">
              <small class="mut"><span class="lE">Moon Sign (Janma Rasi)</span><span class="lT">ஜன்ம ராசி (சந்திரன்)</span></small>
              <strong><span class="lE">${E.S[chart.MS]} (${E.fmtDeg(chart.L[1])})</span><span class="lT">${E.ST[chart.MS]} (${E.fmtDeg(chart.L[1])})</span></strong>
            </div>
            <div class="sum-kpi">
              <small class="mut"><span class="lE">Vedic Sun Sign (Sidereal)</span><span class="lT">சூரிய ராசி (நிரயன)</span></small>
              <strong><span class="lE">${E.S[sunSignIdx]} (${E.fmtDeg(chart.L[0])})</span><span class="lT">${E.ST[sunSignIdx]} (${E.fmtDeg(chart.L[0])})</span></strong>
            </div>
            <div class="sum-kpi">
              <small class="mut"><span class="lE">Birth Nakshatra &amp; Pada</span><span class="lT">ஜன்ம நட்சத்திரம் &amp; பாதம்</span></small>
              <strong><span class="lE">${E.NK[chart.nakIdx]} · Pada ${chart.pada}</span><span class="lT">${E.NKT[chart.nakIdx]} · பாதம் ${chart.pada}</span></strong>
            </div>
            <div class="sum-kpi">
              <small class="mut"><span class="lE">Atmakaraka (Soul Planet)</span><span class="lT">ஆத்மகாரகர்</span></small>
              <strong><span class="lE">${E.NM[es.ak]}</span><span class="lT">${E.NMT[es.ak]}</span></strong>
            </div>
            <div class="sum-kpi">
              <small class="mut"><span class="lE">Amatyakaraka (Career)</span><span class="lT">அமாத்யகாரகர்</span></small>
              <strong><span class="lE">${E.NM[es.amk]}</span><span class="lT">${E.NMT[es.amk]}</span></strong>
            </div>
          </div>
          <div class="sidereal-note">
            <strong><span class="lE">Vedic Sidereal vs. Western Tropical Note:</span><span class="lT">வேத நிரயன &amp; மேற்கத்திய ராசி வேறுபாடு:</span></strong>
            <span class="lE">Indian Vedic astrology (Jyotisha) uses the <b>Sidereal zodiac</b> aligned to fixed stars (Ayanamsa = ${chart.ayanamsa.toFixed(2)}° for your birth date), so your Vedic Sun Sign (${E.S[sunSignIdx]}) and Moon Sign (${E.S[chart.MS]}) are shifted ~24° behind Western Tropical newspaper signs.</span>
            <span class="lT">இந்திய வேத ஜோதிடம் நிலையான நட்சத்திரங்களை அடிப்படையாகக் கொண்ட <b>நிரயன (Sidereal)</b> முறையைப் பயன்படுத்துகிறது (அயனாம்சம் ${chart.ayanamsa.toFixed(2)}°).</span>
          </div>
        </section>

        <!-- 6.3 PLANETARY POSITIONS TABLE -->
        <section class="glass" id="sum-planets">
          <h2><span class="lE">Planetary Positions (Navagraha Nirayana Table)</span><span class="lT">நவகிரக நிலைகள் (ஸ்புட அட்டவணை)</span></h2>
          <p class="mut" style="margin:0 0 10px;font-size:0.84rem">
            <span class="lE">Exact sidereal sign, degree, Nakshatra, Pada, house from Lagna, motion, and traditional dignity computed directly by the engine.</span>
            <span class="lT">ஒவ்வொரு கிரகத்தின் ராசி, பாகை, நட்சத்திரம், பாதம், வீடு, வக்ர நிலை மற்றும் பலம்.</span>
          </p>
          <div class="tbl-wrap">
            <table class="jt">
              <thead>
                <tr>
                  <th><span class="lE">Planet</span><span class="lT">கிரகம்</span></th>
                  <th><span class="lE">Rasi</span><span class="lT">ராசி</span></th>
                  <th><span class="lE">Degree</span><span class="lT">பாகை</span></th>
                  <th><span class="lE">Nakshatra</span><span class="lT">நட்சத்திரம்</span></th>
                  <th><span class="lE">House</span><span class="lT">வீடு</span></th>
                  <th><span class="lE">Motion</span><span class="lT">இயக்கம்</span></th>
                  <th><span class="lE">Dignity</span><span class="lT">நிலை</span></th>
                </tr>
              </thead>
              <tbody>${planetRowsHtml}</tbody>
            </table>
          </div>
        </section>

        <!-- 6.4 DASHA & BHUKTI (VIMSHOTTARI) -->
        <section class="glass" id="sum-dasha">
          <h2><span class="lE">Vimshottari Dasha &amp; Bhukti</span><span class="lT">விம்ஷோத்தரி தசை &amp; புக்தி</span></h2>
          <div class="grid2">
            <div class="subcard now">
              <span class="eyebrow"><span class="lE">ACTIVE MAHADASHA (${selYear})</span><span class="lT">நடக்கும் மகா தசை (${selYear})</span></span>
              <h3 style="margin:4px 0"><span class="lE">${E.OR[dd[0]]} Mahadasha</span><span class="lT">${E.NMT[mdIdx]} மகா தசை</span></h3>
              <p style="font-size:0.86rem;margin:4px 0">
                <b><span class="lE">Period:</span><span class="lT">காலம்:</span></b> ${E.ym(mdStart)} → ${E.ym(mdEnd)}<br>
                <b><span class="lE">Remaining:</span><span class="lT">மீதமுள்ள காலம்:</span></b> <span class="lE">${mdRem.en}</span><span class="lT">${mdRem.ta}</span>
              </p>
              <div class="dasha-prog-wrap">
                <div class="dasha-prog-track"><div class="dasha-prog-fill" style="width:${mdPct}%"></div></div>
                <small class="mut">${mdPct}% <span class="lE">elapsed</span><span class="lT">நிறைவு</span></small>
              </div>
            </div>
            <div class="subcard">
              <span class="eyebrow"><span class="lE">ACTIVE ANTARDASHA (BHUKTI)</span><span class="lT">நடக்கும் அந்தர் தசை (புக்தி)</span></span>
              <h3 style="margin:4px 0"><span class="lE">${E.OR[dd[0]]} – ${E.OR[dd[1]]}</span><span class="lT">${E.NMT[mdIdx]} – ${E.NMT[adIdx]}</span></h3>
              <p style="font-size:0.86rem;margin:4px 0">
                <b><span class="lE">Period:</span><span class="lT">காலம்:</span></b> ${E.ym(adStart)} → ${E.ym(adEnd)}<br>
                <b><span class="lE">Remaining:</span><span class="lT">மீதமுள்ள காலம்:</span></b> <span class="lE">${adRem.en}</span><span class="lT">${adRem.ta}</span>
              </p>
              ${upcomingAds.length ? `<div style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--line);font-size:0.82rem">
                <b><span class="lE">Upcoming Sub-Periods:</span><span class="lT">அடுத்த புக்திகள்:</span></b>
                <ul class="rem-ul" style="margin-top:4px">${upcomingAds.map((u) => `<li>${E.OR[u.md]}–${E.OR[u.ad]} (${E.ym(u.s)} → ${E.ym(u.e)})</li>`).join('')}</ul>
              </div>` : ''}
            </div>
          </div>
          <details class="drawer" style="margin-top:12px">
            <summary><span class="lE">View Complete 120-Year Mahadasha Timeline</span><span class="lT">முழு 120 ஆண்டு மகா தசை அட்டவணை</span></summary>
            <div class="tbl-wrap" style="margin-top:8px">
              <table class="jt">
                <thead><tr><th><span class="lE">Mahadasha</span><span class="lT">மகா தசை</span></th><th><span class="lE">Start</span><span class="lT">தொடக்கம்</span></th><th><span class="lE">End</span><span class="lT">முடிவு</span></th><th><span class="lE">Status</span><span class="lT">நிலை</span></th></tr></thead>
                <tbody>${chart.dashas.map((d) => {
                  const isNow = focusT >= d.s && focusT < d.e;
                  return `<tr style="${isNow ? 'background:var(--gold-soft);font-weight:700' : ''}">
                    <td><span class="lE">${E.OR[d.m]}</span><span class="lT">${E.NMT[E.pi(d.m)]}</span></td>
                    <td>${E.ym(d.s)}</td><td>${E.ym(d.e)}</td>
                    <td>${isNow ? '<span class="badge b-gold">Active</span>' : focusT > d.e ? '<span class="mut">Completed</span>' : '<span class="mut">Upcoming</span>'}</td>
                  </tr>`;
                }).join('')}</tbody>
              </table>
            </div>
          </details>
          ${explainDrawer(
            'Dasha Balance Calculation',
            'தசா இருப்பு கணிப்பு',
            `<span class="lE">Vimshottari Dasha starts from your Moon’s exact position in <b>${E.NK[chart.nakIdx]}</b> (${E.fmtDeg(chart.L[1])} in ${E.S[chart.MS]}), ruled by <b>${E.OR[chart.nakIdx % 9]}</b>. At birth, ${birthNakFrac}% of this Nakshatra had elapsed, leaving a starting balance of ${(chart.dashas[0].e - chart.dashas[0].s).toFixed(2)} years in ${E.OR[chart.dashas[0].m]} Mahadasha.${chart.dashaApprox ? ' <b>Note:</b> A manual Moon override is active, so Dasha dates are approximate.' : ''}</span>
             <span class="lT">உங்கள் சந்திரன் பிறந்த நேரத்தில் <b>${E.NKT[chart.nakIdx]}</b> நட்சத்திரத்தில் ${birthNakFrac}% கடந்திருந்ததால், ${E.NMT[E.pi(chart.dashas[0].m)]} தசை இருப்பு ${(chart.dashas[0].e - chart.dashas[0].s).toFixed(2)} ஆண்டுகளாகக் கணிக்கப்பட்டது.</span>`
          )}
        </section>

        <!-- 6.5 DIVISIONAL CHARTS (D1, D9 & D10 WITH EXPLANATIONS) -->
        <section class="glass" id="sum-charts">
          <h2><span class="lE">Divisional Charts (D1 Rasi · D9 Navamsa · D10 Dasamsa)</span><span class="lT">பிரிவு கட்டங்கள் (ராசி · நவாம்சம் · தசாம்சம்)</span></h2>
          <p class="mut" style="margin:0 0 12px;font-size:0.84rem">
            <span class="lE">South Indian layout is shown by default (toggle South/North in the Chart tab). Computed via ${sysMeta.en}.</span>
            <span class="lT">${sysMeta.ta} முறையில் கணிக்கப்பட்ட தென்னிந்திய ஜாதகக் கட்டங்கள்.</span>
          </p>
          <div class="grid3">
            <div class="chart-slot">
              <strong style="color:var(--gold);text-align:center"><span class="lE">Rasi (D1)</span><span class="lT">ராசி (D1)</span></strong>
              <small class="mut" style="text-align:center"><span class="lE">Core birth chart: physical self, overall life path &amp; events.</span><span class="lT">அடிப்படை பிறப்பு கட்டம் &amp; முழு வாழ்க்கை அமைப்பு.</span></small>
              <div class="chart-wrap">${buildChartSvg(chart, chartStyle, 0)}</div>
            </div>
            <div class="chart-slot">
              <strong style="color:var(--acc);text-align:center"><span class="lE">Navamsa (D9)</span><span class="lT">நவாம்சம் (D9)</span></strong>
              <small class="mut" style="text-align:center"><span class="lE">1/9th division: marriage harmony, inner planetary strength &amp; dharma.</span><span class="lT">திருமண வாழ்க்கை &amp; கிரகங்களின் உண்மையான உள்பலம்.</span></small>
              <div class="chart-wrap">${buildChartSvg(chart, chartStyle, 2)}</div>
            </div>
            <div class="chart-slot">
              <strong style="color:var(--ink);text-align:center"><span class="lE">Dasamsa (D10)</span><span class="lT">தசாம்சம் (D10)</span></strong>
              <small class="mut" style="text-align:center"><span class="lE">1/10th division: career trajectory, profession &amp; public achievements.</span><span class="lT">தொழில், வேலை மற்றும் சமுதாய அந்தஸ்து.</span></small>
              <div class="chart-wrap">${buildChartSvg(chart, chartStyle, 3)}</div>
            </div>
          </div>
        </section>

        <!-- 6.6 CLASSICAL YOGAS & DOSHAS (ALL 11 STRUCTURED CHECKS WITH CANCELLATIONS) -->
        <section class="glass" id="sum-yogas">
          <h2><span class="lE">Classical Yogas &amp; Doshas Audit</span><span class="lT">பாரம்பரிய யோகங்கள் &amp; தோஷ ஆய்வு</span></h2>
          <p class="mut" style="margin:0 0 12px;font-size:0.84rem">
            <span class="lE">Every yoga and dosha below displays the actual planetary rule checked, applicable cancellations, and tradition context — never fear-based labels.</span>
            <span class="lT">ஒவ்வொரு யோகம் மற்றும் தோஷத்திற்கும் கணிக்கப்பட்ட விதி மற்றும் தோஷ நிவர்த்தி விதிவிலக்குகள் தெளிவாகக் காட்டப்பட்டுள்ளன.</span>
          </p>
          <h3 style="margin-top:4px"><span class="lE">Benefic &amp; Structural Yogas</span><span class="lT">சுப மற்றும் சிறப்பு யோகங்கள்</span></h3>
          <div class="grid2">${yogaCards.map(renderYogaCard).join('')}</div>
          <h3 style="margin-top:16px"><span class="lE">Doshas &amp; Classical Exceptions</span><span class="lT">தோஷங்கள் &amp; தோஷ நிவர்த்தி விதிகள்</span></h3>
          <div class="grid2">${doshaCards.map(renderYogaCard).join('')}</div>
        </section>

        <!-- 6.7 LIFE-AREA INSIGHTS (NON-DETERMINISTIC, LINKED TO CHART FACTORS) -->
        <section class="glass" id="sum-life">
          <h2><span class="lE">Life-Area Traditional Indications (${selYear})</span><span class="lT">வாழ்க்கை துறை வாரியான பலன்கள் (${selYear})</span></h2>
          <p class="mut" style="margin:0 0 12px;font-size:0.84rem">
            <span class="lE">Traditional indications combining your natal house lords, active Dasha (${E.OR[dd[0]]}–${E.OR[dd[1]]}), and ${selYear} transits. Best months in ${selYear}: <b>${bestM.map((m) => E.MO[m]).join(', ')}</b>.</span>
            <span class="lT">பிறப்பு வீடுகள், நடக்கும் தசை மற்றும் ${selYear} கோச்சாரத்தின் அடிப்படையில் பாரம்பரிய குறிப்புகள். சிறந்த மாதங்கள்: <b>${bestM.map((m) => E.MOT[m]).join(', ')}</b>.</span>
          </p>
          <div class="grid3">
            ${avg.map((v, j) => {
              const sc = Math.max(1, Math.min(5, Math.round(v)));
              const st = sc >= 4 ? 'good' : sc <= 2 ? 'care' : 'mixed';
              return `<div class="subcard sum-pillar">
                <div class="row" style="justify-content:space-between;align-items:center">
                  <div class="row" style="gap:9px;align-items:center">
                    <span class="sum-pillar-ico">${svgIcon(pillarIcons[j] || 'star', 'm', st === 'good' ? 'ico-good' : st === 'care' ? 'ico-care' : 'ico-gold')}</span>
                    <strong><span class="lE">${E.MT[j]}</span><span class="lT">${E.MTT[j]}</span></strong>
                  </div>
                  ${scoreGaugeSvg(sc, 5, st)}
                </div>
                <div style="margin-top:6px">${starRow(sc)}</div>
              </div>`;
            }).join('')}
          </div>
          <div class="grid3" style="margin-top:14px">
            <div class="subcard">
              <div class="rem-cell-h">${svgIcon('edu', 'm', 'ico-acc')} <strong><span class="lE">Education &amp; Learning</span><span class="lT">கல்வி &amp; கற்றல்</span></strong></div>
              ${starRow(deep.education.stars)}
              <p class="mut" style="font-size:0.83rem;margin-top:4px"><span class="lE">Traditional indication: ${deep.education.streams}</span><span class="lT">${deep.education.detailTa}</span></p>
            </div>
            <div class="subcard">
              <div class="rem-cell-h">${svgIcon('globe', 'm', 'ico-gold')} <strong><span class="lE">Travel &amp; Overseas Potential</span><span class="lT">வெளிநாடு &amp; பயணம்</span></strong></div>
              ${starRow(deep.foreign.stars)}
              <p class="mut" style="font-size:0.83rem;margin-top:4px"><span class="lE">${deep.foreign.detailEn}</span><span class="lT">${deep.foreign.detailTa}</span></p>
            </div>
            <div class="subcard">
              <div class="rem-cell-h">${svgIcon('home', 'm', 'ico-good')} <strong><span class="lE">Property, Home &amp; Assets</span><span class="lT">வீடு &amp; சொத்து</span></strong></div>
              ${starRow(deep.property.stars)}
              <p class="mut" style="font-size:0.83rem;margin-top:4px"><span class="lE">${deep.property.detailEn}</span><span class="lT">${deep.property.detailTa}</span></p>
            </div>
          </div>
        </section>

        <!-- 6.8 TRANSITS & PEYARCHI (SEPARATED FROM NATAL PLACEMENTS + ENGINE INGRESS DATES) -->
        <section class="glass" id="sum-transits">
          <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <h2 style="margin:0"><span class="lE">Current Transits &amp; Peyarchi (${selYear})</span><span class="lT">தற்போதைய கோச்சாரம் &amp; பெயர்ச்சி (${selYear})</span></h2>
            <span class="badge ${inSadeSati ? 'b-mixed' : 'b-good'}"><span class="lE">Sade Sati: ${ssPhaseEn}</span><span class="lT">ஏழரை சனி: ${ssPhaseTa}</span></span>
          </div>
          <p class="mut" style="margin:0 0 12px;font-size:0.84rem">
            <span class="lE">Live sky transits (Gochar) evaluated relative to your natal Moon (${E.S[chart.MS]}) and Lagna (${E.S[chart.LS]}). All dates are computed dynamically by the ephemeris engine.</span>
            <span class="lT">தற்போதைய கோச்சார கிரக நிலைகள் உங்கள் பிறப்பு ராசி (${E.ST[chart.MS]}) மற்றும் லக்னத்திற்கு (${E.ST[chart.LS]}) ஏற்ப கணிக்கப்பட்டுள்ளன.</span>
          </p>
          <div class="grid3">
            ${[
              [6, 'Saturn Transit (Sani)', 'சனி பெயர்ச்சி', sT, nextSani],
              [4, 'Jupiter Transit (Guru)', 'குரு பெயர்ச்சி', gT, nextGuru],
              [7, 'Rahu–Ketu Transit', 'ராகு–கேது பெயர்ச்சி', rkT, nextRk]
            ].map(([pIdx, tEn, tTa, tr, nxt]) => `
              <div class="subcard">
                <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:8px">
                  <div class="row" style="gap:10px;align-items:center">
                    ${planetEmblemSvg(pIdx, 40)}
                    <div>
                      <strong><span class="lE">${tEn}</span><span class="lT">${tTa}</span></strong>
                      <div class="mut" style="font-size:0.78rem"><span class="lE">Transit: ${E.S[tr.sign]} (${E.ord(tr.hMoon)} Moon · ${E.ord(tr.hLag)} Lagna)</span><span class="lT">கோச்சாரம்: ${E.ST[tr.sign]} (ராசிக்கு ${tr.hMoon})</span></div>
                    </div>
                  </div>
                  ${scoreGaugeSvg(tr.personal.score, 5, tr.personal.st)}
                </div>
                <div style="font-size:0.78rem;color:var(--mut);margin-bottom:6px">
                  <span class="lE">Window: ${E.dtxt(tr.a)} → ${E.dtxt(tr.b)}</span>
                  <span class="lT">காலம்: ${E.dtxt(tr.a)} → ${E.dtxt(tr.b)}</span>
                  ${nxt ? `<br><span class="lE">Next shift: <b>${E.S[nxt.sign]}</b> on ${E.dtxt(nxt.a)}</span><span class="lT">அடுத்த மாற்றம்: <b>${E.ST[nxt.sign]}</b> (${E.dtxt(nxt.a)})</span>` : ''}
                </div>
                <div>${starRow(tr.personal.score)}</div>
                <p style="font-size:0.83rem;margin:6px 0 0"><span class="lE"><b>${tr.personal.verdictEn}:</b> ${tr.personal.summaryEn}</span><span class="lT"><b>${tr.personal.verdictTa}:</b> ${tr.personal.summaryTa}</span></p>
              </div>`).join('')}
          </div>
          ${explainDrawer(
            'How Transit Impact Is Personalized',
            'பெயர்ச்சி பலன் கணிப்பு முறை',
            `<span class="lE">Standard Gochar checks transit distance from your natal Moon (${E.S[chart.MS]}). Jathaka 3D personalizes this further using your <b>Lagna house activation</b>, <b>personal Ashtakavarga bindus</b> in the transited sign, <b>Moorthi Nirnaya</b>, and your running <b>${E.OR[dd[0]]}–${E.OR[dd[1]]} Dasha</b>.</span>
             <span class="lT">பொது சந்திர ராசி கோச்சாரத்துடன் உங்கள் லக்ன வீடு, அந்த ராசியின் தனிப்பட்ட அஷ்டகவர்க்க பரல்கள் மற்றும் நடக்கும் தசா-புக்தியை இணைத்து தனிப்பட்ட பலன் கணிக்கப்படுகிறது.</span>`
          )}
        </section>

        <!-- 6.9 ASHTAKAVARGA (337-BINDU SAV & EXPANDABLE BAV) -->
        <section class="glass" id="sum-ashtaka">
          <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <h2 style="margin:0"><span class="lE">Ashtakavarga Strength (${savTotal} Bindus)</span><span class="lT">அஷ்டகவர்க்க பலம் (${savTotal} பரல்கள்)</span></h2>
            <span class="badge b-good"><span class="lE">Validated 7-Planet SAV = ${savTotal}</span><span class="lT">சர்வாஷ்டகவர்க்கம் = ${savTotal}</span></span>
          </div>
          <p class="mut" style="margin:0 0 12px;font-size:0.84rem">
            <span class="lE">Sarvashtakavarga (SAV) distributes 337 classical Parashara points across all 12 signs: <b>30+ bindus</b> indicate strong support during transits, <b>25–29</b> balanced results, and <b>below 25</b> call for steadier planning.</span>
            <span class="lT">சர்வாஷ்டகவர்க்கம் 337 பரல்களை 12 ராசிகளில் பகிர்ந்து காட்டும்: <b>30+</b> மிக வலுவானது, <b>25–29</b> சமநிலை, <b>25-க்கு கீழ்</b> பொறுமை தேவை.</span>
          </p>
          <div class="sav-grid">${savBarsHtml}</div>
          <details class="drawer">
            <summary><span class="lE">View Detailed 7-Planet Bhinna Ashtakavarga (BAV) Table</span><span class="lT">7 கிரக பின்னாஷ்டகவர்க்க (BAV) அட்டவணை</span></summary>
            ${bavTableHtml}
          </details>
        </section>

        <!-- 6.10 TRADITIONAL RECOMMENDATIONS & CULTURAL GUIDANCE (NON-FEAR-BASED) -->
        <section class="glass sum-last-card" id="sum-remedies">
          <div class="sum-bullet-head" style="margin-bottom:14px">
            <div class="sum-l-badge">${svgIcon('temple', 'l', 'ico-gold')}</div>
            <div>
              <h2 style="margin:0"><span class="lE">Traditional Recommendations &amp; Personal Lucky Profile</span><span class="lT">பாரம்பரிய வழிபாட்டு குறிப்புகள் &amp; அதிர்ஷ்ட விவரம்</span></h2>
              <small class="mut"><span class="lE">Focus planet for ${selYear}: ${E.NM[topRemP]} (${topPx.dy[0]}) — offered as cultural and spiritual tradition, not a guaranteed remedy.</span><span class="lT">${selYear} முக்கிய கவனம்: ${E.NMT[topRemP]} (${topPx.dy[1]}) — பாரம்பரிய ஆன்மீக வழிகாட்டுதல்.</span></small>
            </div>
          </div>

          <div class="sidereal-note" style="margin-top:0;margin-bottom:16px">
            <strong><span class="lE">Responsible Guidance Note:</span><span class="lT">பொறுப்பு குறிப்பு:</span></strong>
            <span class="lE">Temple visits, prayers, charitable acts, and gemstones reflect centuries-old Indian cultural traditions for mental peace and reflection. They are not scientific guarantees, and you never need expensive rituals or urgent purchases.</span>
            <span class="lT">கோயில் வழிபாடு, தானம் மற்றும் ரத்தின குறிப்புகள் மன அமைதிக்கான பாரம்பரிய நம்பிக்கைகள் மட்டுமே; அவை அறிவியல் உத்தரவாதங்கள் அல்ல.</span>
          </div>

          <div class="grid2">
            <div class="subcard sum-bullet-card">
              <div class="sum-bullet-head">
                <div class="sum-l-badge">${svgIcon('lotus', 'l', 'ico-gold')}</div>
                <div>
                  <h3 style="margin:0"><span class="lE">Personal Lucky Profile</span><span class="lT">தனிப்பட்ட அதிர்ஷ்ட விவரம்</span></h3>
                  <small class="mut"><span class="lE">Derived from ${E.S[chart.LS]} Lagna &amp; Trikona lords</span><span class="lT">${E.ST[chart.LS]} லக்னம் &amp; திரிகோண அதிபதிகள்</span></small>
                </div>
              </div>
              <ul class="sum-bullets">
                <li class="lE"><b>Traditional Days:</b> ${es.daysEn.join(', ')}</li>
                <li class="lE"><b>Favourable Colours:</b> ${es.coloursEn.join(' · ')}</li>
                <li class="lE"><b>Numerology Numbers:</b> ${es.luckyNums.join(', ')} (Birth ${num.birthNum} · Destiny ${num.destinyNum})</li>
                <li class="lE"><b>Traditional Deity:</b> ${es.deityEn}</li>
                <li class="lE"><b>Traditional Stone Note:</b> ${gem.recs[0] ? `${gem.recs[0].gem.name} (${gem.recs[0].gem.metal}) — optional traditional choice` : es.gemEn}</li>
                <li class="lT"><b>சாதக நாட்கள்:</b> ${es.daysTa.join(', ')}</li>
                <li class="lT"><b>சாதக நிறங்கள்:</b> ${es.coloursTa.join(' · ')}</li>
                <li class="lT"><b>எண் கணிதம்:</b> ${es.luckyNums.join(', ')} (பிறப்பு ${num.birthNum} · விதி ${num.destinyNum})</li>
                <li class="lT"><b>வழிபாட்டு தெய்வம்:</b> ${es.deityTa}</li>
                <li class="lT"><b>ரத்தின குறிப்பு:</b> ${gem.recs[0] ? `${gem.recs[0].gem.ta} (${gem.recs[0].gem.metal})` : es.gemTa}</li>
              </ul>
            </div>

            <div class="subcard sum-bullet-card">
              <div class="sum-bullet-head">
                <div class="sum-l-badge">${svgIcon('charity', 'l', 'ico-good')}</div>
                <div>
                  <h3 style="margin:0"><span class="lE">Mindful Practices (${selYear})</span><span class="lT">${selYear} நற்பழக்க &amp; வழிபாட்டு குறிப்புகள்</span></h3>
                  <small class="mut"><span class="lE">Traditional focus: ${E.NM[topRemP]} · ${topPx.dy[0]}</span><span class="lT">${E.NMT[topRemP]} வழிபாடு · ${topPx.dy[1]}</span></small>
                </div>
              </div>
              <div class="rem-mantra lE" style="margin-bottom:10px">${topPx.mt.split(' · ')[0]}</div>
              <div class="rem-mantra lT" style="margin-bottom:10px">${topPx.mt.split(' · ')[1] || topPx.mt}</div>
              <ul class="sum-bullets">
                <li class="lE"><b>Practical Focus:</b> ${topPx.pre[0]}</li>
                <li class="lE"><b>Charity (Daanam):</b> ${topPx.dn[0]}</li>
                <li class="lE"><b>Daily Habit:</b> ${topPx.pr[0]}</li>
                <li class="lE"><b>Traditional Temples:</b> <a href="${templeMapUrl(topPx.tS[0][0])}" target="_blank" rel="noopener noreferrer">${topPx.tS[0][0]}</a> · <a href="${templeMapUrl(topPx.tN[0][0])}" target="_blank" rel="noopener noreferrer">${topPx.tN[0][0]}</a></li>
                <li class="lT"><b>நடைமுறை கவனம்:</b> ${topPx.pre[1]}</li>
                <li class="lT"><b>தானம்:</b> ${topPx.dn[1]}</li>
                <li class="lT"><b>நற்பழக்கம்:</b> ${topPx.pr[1]}</li>
                <li class="lT"><b>புனித கோயில்கள்:</b> <a href="${templeMapUrl(topPx.tS[0][0])}" target="_blank" rel="noopener noreferrer">${topPx.tS[0][1]}</a> · <a href="${templeMapUrl(topPx.tN[0][0])}" target="_blank" rel="noopener noreferrer">${topPx.tN[0][1]}</a></li>
              </ul>
            </div>
          </div>
        </section>

        <!-- 6.11 FINAL COMPLETE HOROSCOPE LIFE STORY (NARRATIVE + BULLET POINTS + COLOR ICONS + IMAGES) -->
        <section class="glass sum-story-card" id="sum-story">
          <div class="hero-banner hero-cosmos" style="margin-bottom:18px">
            <div class="row" style="gap:16px;align-items:center;flex-wrap:wrap">
              <div class="sum-l-badge" style="background:rgba(232,189,93,0.18);border-color:#e8bd5d;font-size:1.7rem">📖</div>
              <div style="flex:1;min-width:220px">
                <span class="eyebrow" style="color:#e8bd5d"><span class="lE">✦ FINAL SUMMARY STORY · EASY READING EDITION ✦</span><span class="lT">✦ இறுதி ஜாதக வாழ்க்கை கதை சுருக்கம் ✦</span></span>
                <h2 style="margin:2px 0 4px"><span class="lE">${chart.name}’s Personal Horoscope Story (${selYear})</span><span class="lT">${chart.name} அவர்களின் முழுமையான ஜாதகக் கதை (${selYear})</span></h2>
                <p class="mut" style="margin:0;font-size:0.88rem"><span class="lE">Everything in your chart woven into four simple chapters — easy to read at a glance.</span><span class="lT">உங்கள் முழு ஜாதகப் பலன்களும் எளிதாகப் படிக்கும் 4 அத்தியாயங்களாகத் தொகுக்கப்பட்டுள்ளன.</span></p>
              </div>
            </div>
          </div>

          <!-- Visual Story Artwork Strip -->
          <div class="sum-art-strip" style="margin-bottom:18px">
            <div class="sum-art-tile">
              <img src="./art-cosmos.jpg" alt="Birth sky alignment" loading="lazy">
              <div class="sum-art-cap">
                <span class="lE">✨ Birth Sky · ${E.S[chart.LS]} Lagna &amp; ${E.S[chart.MS]} Rasi</span>
                <span class="lT">✨ பிறப்பு வானம் · ${E.ST[chart.LS]} லக்னம் &amp; ${E.ST[chart.MS]} ராசி</span>
              </div>
            </div>
            <div class="sum-art-tile">
              <img src="./art-temple.jpg" alt="Sacred temple guidance" loading="lazy">
              <div class="sum-art-cap">
                <span class="lE">🛕 Guiding Temple · ${topPx.tS[0][0]}</span>
                <span class="lT">🛕 வழிகாட்டும் கோயில் · ${topPx.tS[0][1]}</span>
              </div>
            </div>
            <div class="sum-art-tile">
              <img src="./art-palm.jpg" alt="Personal destiny and life path" loading="lazy">
              <div class="sum-art-cap">
                <span class="lE">🌟 Current Chapter · ${E.OR[dd[0]]}–${E.OR[dd[1]]} Dasha</span>
                <span class="lT">🌟 நடக்கும் அத்தியாயம் · ${E.NMT[mdIdx]}–${E.NMT[adIdx]} தசை</span>
              </div>
            </div>
          </div>

          <!-- Warm Storytelling Opening -->
          <div class="story-lead">
            <p class="lE"><em>Imagine the sky over ${chart.profile.place} on ${chart.profile.dob} at ${fmt12h(chart.profile.tob)}.</em> The moment <b>${chart.name}</b> arrived, <b>${E.S[chart.LS]}</b> was rising on the eastern horizon (Lagna) while the Moon rested in <b>${E.S[chart.MS]}</b> under the star <b>${E.NK[chart.nakIdx]} (Pada ${chart.pada})</b>. That quiet cosmic snapshot became the opening page of your life story—guided by <b>${E.NM[lagnaLordIdx]}</b> as your Lagna Lord in the ${E.ord(lagnaLordHouse)} house and <b>${E.NM[es.ak]}</b> as your Atmakaraka soul compass.</p>
            <p class="lT"><em>${chart.profile.dob} அன்று ${fmt12h(chart.profile.tob)} மணிக்கு ${chart.profile.place} வானத்தை கற்பனை செய்து பாருங்கள்.</em> <b>${chart.name}</b> பிறந்த அந்த இனிய தருணத்தில், கிழக்கு வானில் <b>${E.ST[chart.LS]} லக்னம்</b> உதயமாக, சந்திரன் <b>${E.ST[chart.MS]}</b> ராசியில் <b>${E.NKT[chart.nakIdx]} (பாதம் ${chart.pada})</b> நட்சத்திரத்தில் அமர்ந்திருந்தார். ${E.ordT(lagnaLordHouse)} வீட்டு லக்னாதிபதி <b>${E.NMT[lagnaLordIdx]}</b> மற்றும் ஆத்மகாரகர் <b>${E.NMT[es.ak]}</b> இணைந்து உங்கள் வாழ்க்கைக் கதையின் முதல் பக்கத்தைத் தொடங்கி வைத்தனர்.</p>
          </div>

          <!-- 4 True Storytelling Chapters in a Balanced 2×2 Grid -->
          <div class="story-chapters-grid" style="margin-top:16px">
            <article class="story-chapter">
              <div class="story-ch-head">
                <span class="story-ico">🌅</span>
                <div>
                  <span class="eyebrow" style="margin:0"><span class="lE">CHAPTER 1</span><span class="lT">அத்தியாயம் 1</span></span>
                  <h3 style="margin:0"><span class="lE">The Day You Arrived — Who You Truly Are</span><span class="lT">நீங்கள் பிறந்த தருணம் — உங்கள் உண்மையான இயல்பு</span></h3>
                </div>
              </div>
              <p class="story-para lE">Every person walks into the world with a natural rhythm. With <b>${E.S[chart.LS]}</b> guiding your outward steps and <b>${E.S[chart.MS]}</b> shaping your inner heart, you tend to balance outer responsibility with deep private reflection. Deep beneath daily routines, <b>${E.NM[es.ak]}</b>—your soul planet—quietly nudges you toward growth that feels meaningful, not just impressive on the outside.</p>
              <p class="story-para lT">ஒவ்வொருவருக்கும் பிறக்கும்போதே ஒரு தனிப்பட்ட இயல்பு அமைகிறது. <b>${E.ST[chart.LS]} லக்னம்</b> உங்கள் வெளிப்புற அணுகுமுறையையும், <b>${E.ST[chart.MS]} ராசி</b> உங்கள் உள்ளுணர்வையும் வடிவமைக்கின்றன. தினசரி வாழ்க்கைக்குப் பின்னால், ஆத்மகாரகர் <b>${E.NMT[es.ak]}</b> உங்களை அர்த்தமுள்ள வளர்ச்சியை நோக்கி அமைதியாக வழிநடத்துகிறார்.</p>
              <ul class="story-bullets">
                <li class="lE"><i>⭐</i><span><b>Lagna &amp; Ruler:</b> ${E.S[chart.LS]} (${E.fmtDeg(chart.lag)}), guided by ${E.NM[lagnaLordIdx]} in the ${E.ord(lagnaLordHouse)} house.</span></li>
                <li class="lE"><i>🌙</i><span><b>Birth Star:</b> ${E.NK[chart.nakIdx]} Pada ${chart.pada} in ${E.S[chart.MS]} Rasi.</span></li>
                <li class="lE"><i>🔢</i><span><b>Life Numbers:</b> Birth ${num.birthNum} · Destiny ${num.destinyNum}.</span></li>
                <li class="lT"><i>⭐</i><span><b>லக்னம் &amp; அதிபதி:</b> ${E.ST[chart.LS]} (${E.fmtDeg(chart.lag)}), ${E.ordT(lagnaLordHouse)} வீட்டில் ${E.NMT[lagnaLordIdx]}.</span></li>
                <li class="lT"><i>🌙</i><span><b>ஜன்ம நட்சத்திரம்:</b> ${E.NKT[chart.nakIdx]} பாதம் ${chart.pada} (${E.ST[chart.MS]} ராசி).</span></li>
                <li class="lT"><i>🔢</i><span><b>எண் கணிதம்:</b> பிறப்பு எண் ${num.birthNum} · விதி எண் ${num.destinyNum}.</span></li>
              </ul>
            </article>

            <article class="story-chapter">
              <div class="story-ch-head">
                <span class="story-ico">🏆</span>
                <div>
                  <span class="eyebrow" style="margin:0"><span class="lE">CHAPTER 2</span><span class="lT">அத்தியாயம் 2</span></span>
                  <h3 style="margin:0"><span class="lE">The Hidden Gifts &amp; Strengths You Carry</span><span class="lT">உங்கள் ஜாதக பலமும் சிறப்பு யோகங்களும்</span></h3>
                </div>
              </div>
              <p class="story-para lE">As your story unfolds into work and achievement, your chart reveals steady pillars you can lean on. ${presentYogas.length ? `The presence of <b>${presentYogas.slice(0, 3).map((y) => y.nameEn).join(', ')}</b> acts like a quiet wind at your back whenever you commit patiently to a goal.` : 'Rather than relying on shortcuts, your planets reward steady craftsmanship and self-built trust.'} In work and recognition, <b>${E.NM[es.amk]}</b> steers your career compass, while <b>${E.S[topSavIdx]}</b> (${av.sav[topSavIdx]} Ashtakavarga points) stands as your chart’s strongest cushion.</p>
              <p class="story-para lT">வாழ்க்கையில் தொழில் மற்றும் சாதனைகளை நோக்கி நகரும்போது, உங்கள் ஜாதகம் உறுதியான பலங்களைக் காட்டுகிறது. ${presentYogas.length ? `<b>${presentYogas.slice(0, 3).map((y) => y.nameTa).join(', ')}</b> போன்ற யோகங்கள் உங்கள் விடாமுயற்சிக்குத் துணையாக நிற்கின்றன.` : 'குறுக்குவழிகளை விட நிலையான உழைப்பும் நேர்மையும் உங்களுக்குப் பெரிய வெற்றியைத் தரும்.'} தொழில் வழிகாட்டியாக <b>${E.NMT[es.amk]}</b> செயல்பட, <b>${E.ST[topSavIdx]}</b> (${av.sav[topSavIdx]} பரல்கள்) உங்கள் மிக வலுவான ஆதரவு ராசியாக உள்ளது.</p>
              <ul class="story-bullets">
                <li class="lE"><i>✨</i><span><b>Key Yogas:</b> ${presentYogas.length ? presentYogas.map((y) => y.nameEn).join(', ') : 'Balanced, self-made chart'}.</span></li>
                <li class="lE"><i>💼</i><span><b>Strongest ${selYear} Pillar:</b> ${E.MT[bestPillarIdx]} · Career driver: ${E.NM[es.amk]}.</span></li>
                <li class="lE"><i>📊</i><span><b>Top Support Sign:</b> ${E.S[topSavIdx]} (${av.sav[topSavIdx]} / ${savTotal} bindus) · Education ${deep.education.stars}/5 · Property ${deep.property.stars}/5.</span></li>
                <li class="lT"><i>✨</i><span><b>முக்கிய யோகங்கள்:</b> ${presentYogas.length ? presentYogas.map((y) => y.nameTa).join(', ') : 'சமநிலையான சுயமுயற்சி ஜாதகம்'}.</span></li>
                <li class="lT"><i>💼</i><span><b>${selYear} சிறந்த தூண்:</b> ${E.MTT[bestPillarIdx]} · தொழில் வழிகாட்டி: ${E.NMT[es.amk]}.</span></li>
                <li class="lT"><i>📊</i><span><b>வலுவான ராசி:</b> ${E.ST[topSavIdx]} (${av.sav[topSavIdx]} பரல்கள்) · கல்வி ${deep.education.stars}/5 · சொத்து ${deep.property.stars}/5.</span></li>
              </ul>
            </article>

            <article class="story-chapter">
              <div class="story-ch-head">
                <span class="story-ico">🪐</span>
                <div>
                  <span class="eyebrow" style="margin:0"><span class="lE">CHAPTER 3</span><span class="lT">அத்தியாயம் 3</span></span>
                  <h3 style="margin:0"><span class="lE">The Season You Are Walking Through (${selYear})</span><span class="lT">இப்போது நீங்கள் நடக்கும் ${selYear} அத்தியாயம்</span></h3>
                </div>
              </div>
              <p class="story-para lE">Right now in <b>${selYear}</b>, life is writing a chapter shaped by <b>${E.OR[dd[0]]} Mahadasha</b> (${mdRem.en} remaining) and <b>${E.OR[dd[1]]} Bhukti</b> (active until ${E.ym(adEnd)}). Overhead, Saturn moving through <b>${E.S[sT.sign]}</b> brings a theme of <em>${sT.personal.verdictEn.toLowerCase()}</em>, while Jupiter in <b>${E.S[gT.sign]}</b> and Rahu–Ketu across <b>${E.S[rkT.sign]}</b> open fresh windows—especially during <b>${bestM.map((m) => E.MO[m]).join(', ')}</b>.</p>
              <p class="story-para lT">தற்போது <b>${selYear}</b> ஆம் ஆண்டில், <b>${E.NMT[mdIdx]} மகா தசை</b> (மீதம் ${mdRem.ta}) மற்றும் <b>${E.NMT[adIdx]} புக்தி</b> (${E.ym(adEnd)} வரை) உங்கள் வாழ்க்கையின் முக்கிய அத்தியாயத்தை எழுதுகின்றன. கோச்சாரத்தில் சனி <b>${E.ST[sT.sign]}</b> ராசியிலும், குரு <b>${E.ST[gT.sign]}</b> ராசியிலும், ராகு–கேது <b>${E.ST[rkT.sign]}</b> அச்சிலும் பயணிப்பதால் <b>${bestM.map((m) => E.MOT[m]).join(', ')}</b> மாதங்கள் முக்கிய முடிவுகளுக்கு மிகவும் சிறப்பாக அமைகின்றன.</p>
              <ul class="story-bullets">
                <li class="lE"><i>⏳</i><span><b>Dasha Clock:</b> ${E.OR[dd[0]]}–${E.OR[dd[1]]} (${adRem.en} left in current Bhukti).</span></li>
                <li class="lE"><i>⛓️</i><span><b>Sani &amp; Sade Sati:</b> ${E.S[sT.sign]} (${sT.personal.verdictEn}) · ${ssPhaseEn}.</span></li>
                <li class="lE"><i>🪔</i><span><b>Guru &amp; Rahu–Ketu:</b> Guru (${gT.personal.verdictEn}) · Rahu–Ketu (${rkT.personal.verdictEn}).</span></li>
                <li class="lT"><i>⏳</i><span><b>தசா காலம்:</b> ${E.NMT[mdIdx]}–${E.NMT[adIdx]} (புக்தி மீதம்: ${adRem.ta}).</span></li>
                <li class="lT"><i>⛓️</i><span><b>சனி &amp; ஏழரை:</b> ${E.ST[sT.sign]} (${sT.personal.verdictTa}) · ${ssPhaseTa}.</span></li>
                <li class="lT"><i>🪔</i><span><b>குரு &amp; ராகு–கேது:</b> குரு (${gT.personal.verdictTa}) · ராகு–கேது (${rkT.personal.verdictTa}).</span></li>
              </ul>
            </article>

            <article class="story-chapter">
              <div class="story-ch-head">
                <span class="story-ico">🪷</span>
                <div>
                  <span class="eyebrow" style="margin:0"><span class="lE">CHAPTER 4</span><span class="lT">அத்தியாயம் 4</span></span>
                  <h3 style="margin:0"><span class="lE">Your Gentle Compass for the Road Ahead</span><span class="lT">எதிர்காலப் பயணத்திற்கான அமைதியான வழிகாட்டி</span></h3>
                </div>
              </div>
              <p class="story-para lE">Think of your horoscope not as a locked script, but as a weather forecast for a long journey. When you lean into your natural strengths, pace big decisions around supportive months (<b>${bestM.map((m) => E.MO[m]).join(', ')}</b>), and keep simple grounding habits aligned with <b>${E.NM[topRemP]}</b>, you turn planetary weather into steady progress and inner peace.</p>
              <p class="story-para lT">ஜாதகம் என்பது மாற்ற முடியாத விதி அல்ல; அது நீண்ட பயணத்திற்கான வானிலை வழிகாட்டி போன்றது. உங்கள் இயல்பான திறமைகளை நம்பி, சாதக மாதங்களில் (<b>${bestM.map((m) => E.MOT[m]).join(', ')}</b>) முக்கிய முடிவுகளைத் திட்டமிட்டு, <b>${E.NMT[topRemP]}</b> கிரகத்திற்குரிய எளிய நற்பழக்கங்களைக் கடைப்பிடித்தால் மன அமைதியும் தொடர் வளர்ச்சியும் நிச்சயம் கைகூடும்.</p>
              <ul class="story-bullets">
                <li class="lE"><i>🍀</i><span><b>Lucky Guide:</b> ${es.daysEn.join(', ')} · Colours: ${es.coloursEn.join(', ')} · Numbers: ${es.luckyNums.join(', ')}.</span></li>
                <li class="lE"><i>🧘</i><span><b>Daily Habit:</b> ${topPx.pr[0]} · <b>Charity:</b> ${topPx.dn[0]}</span></li>
                <li class="lE"><i>🛕</i><span><b>Peaceful Temple:</b> <a href="${templeMapUrl(topPx.tS[0][0])}" target="_blank" rel="noopener noreferrer">${topPx.tS[0][0]}</a> (optional cultural reflection).</span></li>
                <li class="lT"><i>🍀</i><span><b>அதிர்ஷ்ட வழிகாட்டி:</b> ${es.daysTa.join(', ')} · நிறங்கள்: ${es.coloursTa.join(', ')} · எண்கள்: ${es.luckyNums.join(', ')}.</span></li>
                <li class="lT"><i>🧘</i><span><b>நற்பழக்கம்:</b> ${topPx.pr[1]} · <b>தானம்:</b> ${topPx.dn[1]}</span></li>
                <li class="lT"><i>🛕</i><span><b>ஆலய தரிசனம்:</b> <a href="${templeMapUrl(topPx.tS[0][0])}" target="_blank" rel="noopener noreferrer">${topPx.tS[0][1]}</a> (மன அமைதிக்கான வழிபாடு).</span></li>
              </ul>
            </article>
          </div>
        </section>
      </div>`;
  }

  return {
    svgIcon, planetEmblemSvg, scoreGaugeSvg, templeMapUrl,
    buildPlanetRemedyCard, renderPeriodRemediesPanel,
    computeNumerology, computeNameVibration,
    LUCKY_PURPOSES, computeLuckyDates,
    computeVarshaphala, computeGemstoneGuide,
    computeDeepDives, scanDeliveryWindows,
    palmGuideSvg, evaluatePalmReading, analyzePalmCanvas, analyzePalmWithGemini,
    buildAudioScript, renderCompleteSummaryPage
  };
})();
