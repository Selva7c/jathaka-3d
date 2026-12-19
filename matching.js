/* ==========================================================================
   Jathaka 3D PWA — Peyarchi, 10-Porutham, 36-Guna & Multi-Chart Engine
   (matching.js)
   ========================================================================== */
window.JMatching = (function () {
  'use strict';

  const E = window.JEngine;

  /* ========================================================================
     1. PEYARCHI ENGINE (Sade Sati / Sani, Guru, Rahu-Ketu — 100 Years from DOB)
     ======================================================================== */

  // Saturn house from Moon (1..12)
  const SANI_INFO = [
    { st: 'care', t: 'Janma Sani (Sade Sati Peak)', tt: 'ஜன்ம சனி (ஏழரை சனி உச்சம்)', e: 'Maximum focus on personal discipline, health and patience. Steady work pays off long-term.', ta: 'உடல்நலம், பொறுமை, ஒழுக்கத்தில் அதிக கவனம் தேவை. நேர்மையான உழைப்பு நீண்டகால பலன் தரும்.' },
    { st: 'care', t: 'Paadha Sani (Sade Sati Final)', tt: 'பாத சனி (ஏழரை சனி இறுதி)', e: 'Pressure eases slowly. Watch speech, savings and family harmony.', ta: 'அழுத்தம் மெல்ல குறையும். பேச்சு, சேமிப்பு, குடும்ப அமைதியில் கவனம் தேவை.' },
    { st: 'good', t: '3rd from Moon — Highly Favourable', tt: 'ராசிக்கு 3ல் — மிக சாதகம்', e: 'Courage, new initiatives, skills and career efforts bring solid rewards.', ta: 'தைரியம், புதிய முயற்சி, திறமை, தொழில் முன்னேற்றம் சிறப்பாக அமையும்.' },
    { st: 'care', t: 'Ardhashtama Sani (4th from Moon)', tt: 'அர்த்தாஷ்டம சனி (4ஆம் இடம்)', e: 'Home peace, mother’s health, property and work-life balance need steady care.', ta: 'வீட்டு அமைதி, தாயார் நலம், வாகனம், சொத்து விஷயங்களில் கவனம் தேவை.' },
    { st: 'mixed', t: '5th from Moon — Mixed', tt: 'ராசிக்கு 5ல் — கலப்பு பலன்', e: 'Good for serious study and structured plans; avoid speculative gambles.', ta: 'தீவிர கல்வி, திட்டமிட்ட செயலுக்கு நல்லது; சூதாட்டம், அவசர முதலீடு வேண்டாம்.' },
    { st: 'good', t: '6th from Moon — Very Favourable', tt: 'ராசிக்கு 6ல் — மிகவும் சாதகம்', e: 'Victory over competition, debts and obstacles; strong daily productivity.', ta: 'போட்டி, கடன், எதிரி, நோய் தொல்லைகள் குறையும்; வேலையில் உயர்வு.' },
    { st: 'care', t: 'Kantaka Sani (7th from Moon)', tt: 'கண்டக சனி (7ஆம் இடம்)', e: 'Marriage, business partnerships and travel need patience and transparency.', ta: 'திருமண உறவு, தொழில் கூட்டாளி, பயணங்களில் பொறுமையும் வெளிப்படைத்தன்மையும் அவசியம்.' },
    { st: 'care', t: 'Ashtama Sani (8th from Moon)', tt: 'அஷ்டம சனி (8ஆம் இடம்)', e: 'Testing period for health, unexpected expenses and sudden shifts. Avoid major risks.', ta: 'ஆரோக்கியம், எதிர்பாராத செலவு, திடீர் மாற்றங்களில் எச்சரிக்கை; பெரிய ஆபத்து வேண்டாம்.' },
    { st: 'mixed', t: '9th from Moon — Mixed', tt: 'ராசிக்கு 9ல் — கலப்பு பலன்', e: 'Progress is steady but slower; father’s health and long plans need patience.', ta: 'முன்னேற்றம் மெதுவாக ஆனால் நிலையாக இருக்கும்; தந்தை நலம் கவனம்.' },
    { st: 'mixed', t: '10th from Moon — Heavy Work, Real Gains', tt: 'ராசிக்கு 10ல் — கடின உழைப்பு, பலன்', e: 'Higher workload and career responsibility; disciplined effort builds lasting status.', ta: 'வேலைப் பொறுப்பு கூடும்; நேர்மையான கடின உழைப்பு நிலையான அந்தஸ்து தரும்.' },
    { st: 'good', t: '11th from Moon — Highly Favourable', tt: 'ராசிக்கு 11ல் — மிக சாதகம்', e: 'Income growth, promotions, supportive networks and long-awaited gains.', ta: 'வருமான உயர்வு, பதவி உயர்வு, நல்ல நண்பர்கள், நீண்டநாள் ஆசை நிறைவேறுதல்.' },
    { st: 'care', t: 'Viraya Sani (Sade Sati Begins)', tt: 'விரய சனி (ஏழரை சனி தொடக்கம்)', e: 'Expenses, travel and duties rise. Budget carefully and protect sleep.', ta: 'செலவு, பயணம், பொறுப்பு கூடும். பட்ஜெட் போட்டு தூக்கத்தை காப்பாற்றுங்கள்.' }
  ];

  // Jupiter house from Moon (1..12)
  const GURU_INFO = [
    { st: 'mixed', t: 'Janma Guru (1st from Moon)', tt: 'ஜன்ம குரு (1ஆம் இடம்)', e: 'Extra responsibilities and mental restlessness, yet Guru’s 5th, 7th & 9th aspects bless children, marriage and luck.', ta: 'பொறுப்பு கூடும், மன அலைச்சல் வரலாம்; ஆனால் குருவின் 5, 7, 9 பார்வைகள் நல்ல ஆதரவு தரும்.' },
    { st: 'good', t: '2nd from Moon — Favourable', tt: 'ராசிக்கு 2ல் — சாதகம் (தன குரு)', e: 'Income, savings, family celebrations and respectful speech improve.', ta: 'வருமானம், சேமிப்பு, குடும்ப சுபநிகழ்ச்சி, பேச்சுக்கு மதிப்பு கூடும்.' },
    { st: 'care', t: '3rd from Moon — Needs Care', tt: 'ராசிக்கு 3ல் — கவனம் தேவை', e: 'Work changes or extra effort needed; avoid ego clashes and stay consistent.', ta: 'வேலையில் மாற்றம் அல்லது கூடுதல் உழைப்பு தேவை; நிதானமாக செயல்படுங்கள்.' },
    { st: 'mixed', t: '4th from Moon — Mixed', tt: 'ராசிக்கு 4ல் — கலப்பு பலன்', e: 'Home, vehicle or relocation expenses; Guru’s aspect still protects career (10th).', ta: 'வீடு, வாகனம், இடமாற்ற செலவு வரலாம்; குரு பார்வை தொழிலை காக்கும்.' },
    { st: 'good', t: '5th from Moon — Very Favourable', tt: 'ராசிக்கு 5ல் — மிகச் சிறப்பு', e: 'Wisdom, children, education, creative success, romance and good guidance shine.', ta: 'அறிவு, குழந்தைகள், கல்வி, காதல், படைப்பாற்றல், நல்ல வழிகாட்டுதல் சிறப்பு.' },
    { st: 'care', t: '6th from Moon — Needs Care', tt: 'ராசிக்கு 6ல் — கவனம் தேவை', e: 'Watch small health issues, borrowing and workplace competition; keep routine clean.', ta: 'சிறு ஆரோக்கியம், கடன், வேலைப் போட்டியில் கவனம்; ஒழுக்கம் காக்கவும்.' },
    { st: 'good', t: '7th from Moon — Very Favourable', tt: 'ராசிக்கு 7ல் — மிகச் சிறப்பு', e: 'Marriage prospects, spouse harmony, business partnerships and public recognition flourish.', ta: 'திருமண யோகம், துணை இணக்கம், வணிக கூட்டாளி, பொது புகழ் வளரும்.' },
    { st: 'care', t: 'Ashtama Guru (8th from Moon)', tt: 'அஷ்டம குரு (8ஆம் இடம்)', e: 'Unexpected delays or expenses; avoid risky loans. Good for deep study and spiritual practice.', ta: 'எதிர்பாராத தாமதம், செலவு வரலாம்; கடன் தவிர்க்கவும். ஆன்மீக, ஆராய்ச்சிக்கு நல்லது.' },
    { st: 'good', t: '9th from Moon — Very Favourable', tt: 'ராசிக்கு 9ல் — மிகச் சிறப்பு (பாக்கிய குரு)', e: 'Fortune, mentors, higher learning, pilgrimage, father’s support and new doors open.', ta: 'அதிர்ஷ்டம், குரு ஆசி, உயர்கல்வி, புனித பயணம், புதிய வாய்ப்புகள் திறக்கும்.' },
    { st: 'mixed', t: '10th from Moon — Mixed', tt: 'ராசிக்கு 10ல் — கலப்பு பலன்', e: 'Career changes or heavy accountability; avoid shortcuts and build steady credentials.', ta: 'தொழில் மாற்றம் அல்லது கூடுதல் பொறுப்பு; குறுக்கு வழி இன்றி உழைத்தால் உயர்வு.' },
    { st: 'good', t: '11th from Moon — Very Favourable', tt: 'ராசிக்கு 11ல் — மிகச் சிறப்பு (லாப குரு)', e: 'Financial gains, promotions, social honour and wishes fulfilled.', ta: 'பண லாபம், பதவி உயர்வு, சமூக கௌரவம், ஆசைகள் நிறைவேறும்.' },
    { st: 'care', t: '12th from Moon — Needs Care', tt: 'ராசிக்கு 12ல் — கவனம் தேவை (விரய குரு)', e: 'Higher spending on family, travel or property; channel expenses into savings or good causes.', ta: 'குடும்பம், பயணம், சொத்து செலவு கூடும்; சுப செலவு, சேமிப்பில் திட்டமிடுங்கள்.' }
  ];

  // Rahu-Ketu axis (Rahu house from Moon 1..12; Ketu is automatically opposite)
  const RK_INFO = [
    { st: 'care', t: 'Rahu in 1st · Ketu in 7th', tt: 'ஜன்ம ராகு (1) · கேது (7)', e: 'Personal ambition rises while partnerships need clear communication and patience.', ta: 'தனிப்பட்ட ஆசை, மாற்றம் கூடும்; திருமண, வணிக உறவில் பொறுமை, தெளிவு அவசியம்.' },
    { st: 'care', t: 'Rahu in 2nd · Ketu in 8th', tt: 'ராகு (2) · அஷ்டம கேது (8)', e: 'Watch speech, family finances and sudden expenses; avoid impulsive lending.', ta: 'பேச்சு, குடும்ப பணம், திடீர் செலவில் கவனம்; அவசர கடன் வேண்டாம்.' },
    { st: 'good', t: 'Rahu in 3rd · Ketu in 9th — Highly Favourable', tt: 'ராகு (3) · கேது (9) — மிகச் சிறப்பு', e: 'Strong courage, bold new projects, foreign/tech gains and decisive breakthroughs.', ta: 'தைரியம், புதிய முயற்சி வெற்றி, வெளிநாடு/தொழில்நுட்ப லாபம் சிறக்கும்.' },
    { st: 'mixed', t: 'Rahu in 4th · Ketu in 10th', tt: 'ராகு (4) · கேது (10) — கலப்பு', e: 'Home/relocation changes and career re-evaluation; verify property papers carefully.', ta: 'வீடு/இடமாற்றம், தொழில் மறுபரிசீலனை; சொத்து ஆவணங்களை கவனமாக சரிபாருங்கள்.' },
    { st: 'good', t: 'Rahu in 5th · Ketu in 11th — Favourable', tt: 'ராகு (5) · கேது (11) — நன்மை', e: 'Creative leaps and steady gains through Ketu in 11th; avoid speculative bets.', ta: 'படைப்பாற்றல், 11ல் கேதுவால் நிலையான லாபம்; ஊக முதலீடு தவிர்க்கவும்.' },
    { st: 'good', t: 'Rahu in 6th · Ketu in 12th — Very Favourable', tt: 'ராகு (6) · கேது (12) — மிகச் சிறப்பு', e: 'Classic triumph over rivals, debts and legal hurdles; good for spiritual rest.', ta: 'எதிரி, கடன், தடைகளை வெல்லும் சிறப்பான காலம்; ஆன்மீக அமைதி.' },
    { st: 'care', t: 'Rahu in 7th · Ketu in 1st', tt: 'ராகு (7) · ஜன்ம கேது (1)', e: 'Partnerships and public deals bring intense lessons; keep ego low and agreements written.', ta: 'உறவு, கூட்டாளி விஷயத்தில் கவனம்; எழுத்து ஒப்பந்தமும் நிதானமும் அவசியம்.' },
    { st: 'care', t: 'Rahu in 8th · Ketu in 2nd (Ashtama Rahu)', tt: 'அஷ்டம ராகு (8) · கேது (2)', e: 'Protect health, drive carefully, avoid risky loans and speak gently at home.', ta: 'ஆரோக்கியம், பயணம், பேச்சில் நிதானம் அவசியம்; ஜாமீன்/கடன் தவிர்க்கவும்.' },
    { st: 'good', t: 'Rahu in 9th · Ketu in 3rd — Favourable', tt: 'ராகு (9) · கேது (3) — நன்மை', e: 'Ketu in 3rd boosts courage and finishes pending efforts; foreign/higher study chances open.', ta: '3ல் கேதுவால் தைரியமும் முயற்சி வெற்றியும்; வெளிநாடு, உயர்கல்வி வாய்ப்பு.' },
    { st: 'mixed', t: 'Rahu in 10th · Ketu in 4th — Mixed', tt: 'ராகு (10) · கேது (4) — கலப்பு', e: 'Ambitious career growth and tech/foreign work; care for mother’s health and home peace.', ta: 'தொழிலில் உயர்வு, புதிய வாய்ப்பு; வீட்டு அமைதி, தாயார் நலனில் கவனம்.' },
    { st: 'good', t: 'Rahu in 11th · Ketu in 5th — Very Favourable', tt: 'ராகு (11) · கேது (5) — மிகச் சிறப்பு', e: 'Major income expansion, influential networks and big goals realised.', ta: 'வருமானப் பெருக்கம், புதிய நட்பு வட்டம், பெரிய இலக்குகள் நிறைவேறும்.' },
    { st: 'good', t: 'Rahu in 12th · Ketu in 6th — Favourable', tt: 'ராகு (12) · கேது (6) — நன்மை', e: 'Foreign travel or relocation opportunities; Ketu in 6th weakens rivals and health issues.', ta: 'வெளிநாட்டு வாய்ப்பு; 6ல் கேது எதிரி, நோய் தொல்லைகளை குறைப்பார்.' }
  ];

  function computeSadeSatiCycles(chart) {
    const Jb = chart.J;
    const J0 = Jb - 3300;
    const J1 = Jb + 36525; // up to age 100
    const ph = (J) => {
      const h = chart.hm(E.sg(E.sky(J).L[6]));
      return h === 12 ? 1 : h === 1 ? 2 : h === 2 ? 3 : 0;
    };
    const iv = [];
    let cur = ph(J0), s0 = J0;
    for (let J = J0 + 10; J <= J1; J += 10) {
      const p = ph(J);
      if (p !== cur) {
        let a = J - 10, b = J;
        for (let i = 0; i < 12; i++) {
          const m = (a + b) / 2;
          if (ph(m) === cur) a = m;
          else b = m;
        }
        iv.push({ p: cur, a: s0, b });
        s0 = b;
        cur = p;
      }
    }
    iv.push({ p: cur, a: s0, b: J1 });
    const cyc = [];
    let last = -1e9;
    iv.filter((x) => x.p > 0).forEach((x) => {
      if (x.a - last > 1000 || !cyc.length) cyc.push([]);
      cyc[cyc.length - 1].push(x);
      last = x.b;
    });
    return cyc.map((c, i) => ({
      n: i + 1,
      a: c[0].a,
      b: c[c.length - 1].b,
      iv: c,
      before: c[0].a < Jb,
      cut: c[c.length - 1].b >= J1 - 1,
      phases: [1, 2, 3].map((p) => {
        const xs = c.filter((x) => x.p === p);
        return xs.length ? { p, fa: xs[0].a, sa: xs[xs.length - 1].a, eb: xs[xs.length - 1].b } : null;
      }).filter(Boolean)
    }));
  }

  function computeMoorthi(chart, ingressJd) {
    const mSign = E.sg(E.sky(ingressJd).L[1]);
    const h = chart.hm(mSign);
    if ([1, 6, 11].includes(h)) return { key: 'gold', en: 'Gold Moorthi (Swarna)', ta: 'தங்க மூர்த்தி', mod: 0.5 };
    if ([2, 5, 9].includes(h)) return { key: 'silver', en: 'Silver Moorthi (Rajata)', ta: 'வெள்ளி மூர்த்தி', mod: 0.25 };
    if ([3, 7, 10].includes(h)) return { key: 'copper', en: 'Copper Moorthi (Tamra)', ta: 'செம்பு மூர்த்தி', mod: 0 };
    return { key: 'iron', en: 'Iron Moorthi (Loha)', ta: 'இரும்பு மூர்த்தி', mod: -0.45 };
  }

  function buildPersonalTransit(chart, ix, sign, ketuSign, a, b, hMoon, hLag, info, isRahu) {
    const midY = E.jdToYear((a + b) / 2);
    const dd = E.getDashaAt(chart, midY);
    const mdIdx = E.pi(dd[0]), adIdx = E.pi(dd[1]);
    const mdName = E.OR[dd[0]], adName = E.OR[dd[1]];
    const mdTa = E.NMT[mdIdx], adTa = E.NMT[adIdx];

    const role = E.lagnaRole(chart, ix);
    const natDig = ix < 7 ? E.dignityOf(ix, chart.L[ix]) : ['Shadow Node', 'சாயா கிரகம்', 'ne'];

    // Ashtakavarga personal bindu strength in transiting sign
    const av = chart.ashtakavarga;
    const bav = ix < 7 ? av.bav[ix][sign] : null;
    const sav = av.sav[sign];
    const savKetu = isRahu ? av.sav[ketuSign] : null;
    const binduStrong = isRahu ? sav >= 30 : bav >= 5;
    const binduLow = isRahu ? sav < 25 : bav <= 3;
    const binduLabelEn = isRahu
      ? `SAV ${sav} (Rahu) / ${savKetu} (Ketu)`
      : `Ashtakavarga ${bav}/8 (SAV ${sav})`;
    const binduLabelTa = isRahu
      ? `சர்வாஷ்டகவர்க்கம் ${sav} / ${savKetu}`
      : `அஷ்டகவர்க்கம் ${bav}/8 (SAV ${sav})`;

    // Natal planets & Lagna situated inside the transiting sign
    const natalHits = [];
    const natalHitsTa = [];
    if (chart.LS === sign) { natalHits.push('Lagna'); natalHitsTa.push('லக்னம்'); }
    chart.L.forEach((l, p) => {
      if (E.sg(l) === sign) { natalHits.push(E.NM[p]); natalHitsTa.push(E.NMT[p]); }
    });
    const ketuHits = [];
    const ketuHitsTa = [];
    if (isRahu) {
      if (chart.LS === ketuSign) { ketuHits.push('Lagna'); ketuHitsTa.push('லக்னம்'); }
      chart.L.forEach((l, p) => {
        if (E.sg(l) === ketuSign) { ketuHits.push(E.NM[p]); ketuHitsTa.push(E.NMT[p]); }
      });
    }

    // Moorthi Nirnaya for Sani & Guru
    const moorthi = !isRahu ? computeMoorthi(chart, a) : null;

    // Dasha synergy with transiting planet
    const directDasha = mdIdx === ix || adIdx === ix;
    let dashaTone = 'neutral';
    if (ix < 7 && mdIdx < 7) {
      if (E.FRN[ix].includes(mdIdx) || mdIdx === ix || !E.MALEF[mdIdx]) dashaTone = 'supportive';
      else if (E.ENM[ix].includes(mdIdx)) dashaTone = 'testing';
    } else if (!E.MALEF[mdIdx]) {
      dashaTone = 'supportive';
    }

    // Net Personal Score (1..5 golden stars)
    let raw = info.st === 'good' ? 3.8 : info.st === 'mixed' ? 3.0 : 2.1;
    if (binduStrong) raw += 0.85;
    else if (binduLow) raw -= 0.7;
    if (role.code === 'yk') raw += 0.6;
    else if (role.code === 'ben') raw += 0.35;
    else if (role.code === 'dust') raw -= 0.3;
    if (natDig[2] === 'ex' || natDig[2] === 'own') raw += 0.35;
    else if (natDig[2] === 'de') raw -= 0.3;
    if (moorthi) raw += moorthi.mod;
    if (dashaTone === 'supportive') raw += 0.35;
    else if (dashaTone === 'testing') raw -= 0.35;

    const score = Math.max(1, Math.min(5, Math.round(raw)));
    const st = score >= 4 ? 'good' : score <= 2 ? 'care' : 'mixed';
    const verdictEn = st === 'good'
      ? (info.st === 'care' ? 'Softened & Protected for You' : 'Strongly Boosted for You')
      : st === 'mixed'
      ? (info.st === 'care' ? 'Cushioned / Manageable for You' : 'Moderate for Your Chart')
      : 'Extra Personal Care Advised';
    const verdictTa = st === 'good'
      ? (info.st === 'care' ? 'உங்கள் ஜாதக பலத்தால் பாதிப்பு குறையும்' : 'உங்களுக்கு மிகச் சிறப்பான பலன்')
      : st === 'mixed'
      ? (info.st === 'care' ? 'உங்களுக்கு சமாளிக்கக்கூடிய காலம்' : 'உங்களுக்கு நடுத்தர பலன்')
      : 'உங்களுக்கு கூடுதல் கவனம் அவசியம்';

    // Build clear plain-language personal synthesis
    const lagThemeEn = E.TH[hLag - 1];
    const lagThemeTa = E.THT[hLag - 1];
    const partsEn = [];
    const partsTa = [];

    partsEn.push(`For your ${E.S[chart.LS]} Lagna, this activates your ${E.ord(hLag)} house (${lagThemeEn})${role.code !== 'node' ? ` as your ${role.en.split(' (')[0]}` : ''}.`);
    partsTa.push(`உங்கள் ${E.ST[chart.LS]} லக்னத்திற்கு இது ${hLag}ஆம் வீட்டை (${lagThemeTa}) செயல்படுத்துகிறது.`);

    if (binduStrong) {
      partsEn.push(`Your high personal ${binduLabelEn} gives strong cushioning and productive results.`);
      partsTa.push(`உங்கள் உயர்ந்த ${binduLabelTa} நல்ல பாதுகாப்பும் பலனும் தரும்.`);
    } else if (binduLow) {
      partsEn.push(`Your lower personal ${binduLabelEn} means steady patience and planning work best here.`);
      partsTa.push(`உங்கள் ${binduLabelTa} குறைவாக உள்ளதால் நிதானமும் திட்டமிடலும் அவசியம்.`);
    } else {
      partsEn.push(`Your personal ${binduLabelEn} gives balanced, effort-based outcomes.`);
      partsTa.push(`உங்கள் ${binduLabelTa} முயற்சிக்கு ஏற்ற சமநிலையான பலனைத் தரும்.`);
    }

    if (natalHits.length) {
      partsEn.push(`Transits directly over your natal ${natalHits.join(', ')} — making personal events in this area noticeably active.`);
      partsTa.push(`உங்கள் பிறப்பு ${natalHitsTa.join(', ')} மீது நகர்வதால் இந்தத் துறையில் நேரடி மாற்றங்கள் தெரியும்.`);
    }
    if (isRahu && ketuHits.length) {
      partsEn.push(`Ketu also crosses your natal ${ketuHits.join(', ')}.`);
      partsTa.push(`கேது உங்கள் பிறப்பு ${ketuHitsTa.join(', ')} மீது நகர்கிறார்.`);
    }

    partsEn.push(`Runs during your ${mdName}–${adName} Dasha${directDasha ? ' (direct Dasha trigger!)' : dashaTone === 'supportive' ? ' (supportive backdrop)' : dashaTone === 'testing' ? ' (stay measured)' : ''}.`);
    partsTa.push(`இது உங்கள் ${mdTa} தசை – ${adTa} புக்தி காலத்தில் வருகிறது.`);

    return {
      score, st, verdictEn, verdictTa,
      hLag, lagThemeEn, lagThemeTa,
      role, natDig,
      bav, sav, savKetu, binduStrong, binduLow, binduLabelEn, binduLabelTa,
      natalHits, natalHitsTa, ketuHits, ketuHitsTa,
      moorthi,
      mdName, adName, mdTa, adTa, dashaTone, directDasha,
      summaryEn: partsEn.join(' '),
      summaryTa: partsTa.join(' ')
    };
  }

  function computePeyarchiBundle(chart, startYear, endYear) {
    const dobYear = parseInt(chart.profile.dob.slice(0, 4), 10) || Math.floor(chart.tb);
    const sYear = Number.isFinite(startYear) ? startYear : dobYear;
    const eYear = Number.isFinite(endYear) ? endYear : dobYear + 100;
    const J0 = E.jd(sYear, 1, 1, 0);
    const J1 = E.jd(eYear, 12, 31, 0);
    const nowJ = E.yearToJd(E.nowYear());

    const buildTimeline = (ix, infoTable, isRahu = false) => {
      const step = ix === 4 ? 5 : ix === 6 ? 8 : 15;
      const raw = E.findSignTransits(ix, J0, J1, step);
      return raw.map((v, i) => {
        const hMoon = chart.hm(v.s);
        const hLag = chart.hl(v.s);
        const ketuSign = isRahu ? (v.s + 6) % 12 : -1;
        const info = infoTable[hMoon - 1];
        const retroDip = !isRahu && i > 0 && v.s === (raw[i - 1].s - 1 + 12) % 12;
        const status = nowJ < v.a ? 'future' : nowJ > v.b ? 'past' : 'now';
        const aspects = ix === 4
          ? [((hMoon - 1 + 4) % 12) + 1, ((hMoon - 1 + 6) % 12) + 1, ((hMoon - 1 + 8) % 12) + 1]
          : ix === 6
          ? [((hMoon - 1 + 2) % 12) + 1, ((hMoon - 1 + 6) % 12) + 1, ((hMoon - 1 + 9) % 12) + 1]
          : [];
        const personal = buildPersonalTransit(chart, ix, v.s, ketuSign, v.a, v.b, hMoon, hLag, info, isRahu);
        return {
          sign: v.s,
          ketuSign,
          a: v.a,
          b: v.b,
          hMoon,
          hLag,
          ketuHMoon: isRahu ? chart.hm(ketuSign) : -1,
          retroDip,
          status,
          aspects,
          info,
          personal
        };
      });
    };

    return {
      startYear: sYear,
      endYear: eYear,
      sadeSati: computeSadeSatiCycles(chart),
      sani: buildTimeline(6, SANI_INFO, false),
      guru: buildTimeline(4, GURU_INFO, false),
      rahuKetu: buildTimeline(7, RK_INFO, true)
    };
  }

  /* ========================================================================
     2. MARRIAGE MATCHING: 10-PORUTHAM (SOUTH) + 36-GUNA ASHTAKOOTA (NORTH)
     ======================================================================== */

  // 0=Deva, 1=Manushya, 2=Rakshasa (indexed by Nakshatra 0..26)
  const GANA = [0,1,2,1,0,1,0,0,2,2,1,1,0,2,0,2,0,2,2,1,1,0,2,2,1,1,0];
  const GANA_EN = ['Deva','Manushya','Rakshasa'];
  const GANA_TA = ['தேவ கணம்','மனுஷ கணம்','ராட்சச கணம்'];

  // Yoni animal 0..13 (Horse, Elephant, Sheep, Serpent, Dog, Cat, Rat, Cow, Buffalo, Tiger, Hare, Monkey, Mongoose, Lion)
  const YONI = [0,1,2,3,3,4,5,2,5,6,6,7,8,9,8,9,10,10,4,11,12,11,13,0,13,7,1];
  const YONI_EN = ['Horse','Elephant','Sheep','Serpent','Dog','Cat','Rat','Cow','Buffalo','Tiger','Hare','Monkey','Mongoose','Lion'];
  const YONI_TA = ['குதிரை','யானை','ஆடு','பாம்பு','நாய்','பூனை','எலி','பசு','எருமை','புலி','மான்','குரங்கு','கீரி','சிங்கம்'];
  // Classical Yoni sworn enemies
  const YONI_ENEMIES = [[0,8],[1,13],[2,11],[3,12],[4,10],[5,6],[7,9]];
  // 0..4 Yoni compatibility matrix (compact symmetric rule: same=4, enemy=0, else friendly/neutral 2-3)
  function yoniScore4(y1, y2) {
    if (y1 === y2) return 4;
    if (YONI_ENEMIES.some(([a, b]) => (a === y1 && b === y2) || (a === y2 && b === y1))) return 0;
    const friendly = [[0,1],[0,2],[0,7],[1,7],[2,7],[4,7],[5,11],[6,10],[10,11],[12,13]];
    if (friendly.some(([a, b]) => (a === y1 && b === y2) || (a === y2 && b === y1))) return 3;
    return 2;
  }

  // Rajju: 0=Pada(Foot), 1=Kati(Hip), 2=Nabhi(Navel), 3=Kantha(Neck), 4=Siro(Head)
  const RAJJU = [0,1,2,3,4,3,2,1,0, 0,1,2,3,4,3,2,1,0, 0,1,2,3,4,3,2,1,0];
  const RAJJU_DIR = [1,1,1,1,0,-1,-1,-1,-1, 1,1,1,1,0,-1,-1,-1,-1, 1,1,1,1,0,-1,-1,-1,-1]; // 1=Aarohana, -1=Avarohana, 0=Siro
  const RAJJU_EN = ['Pada (Foot)','Kati (Waist)','Nabhi (Navel)','Kantha (Neck)','Siro (Head)'];
  const RAJJU_TA = ['பாத ரஜ்ஜு','கடி ரஜ்ஜு','நாபி ரஜ்ஜு','கண்ட ரஜ்ஜு','சிரோ ரஜ்ஜு'];

  // Vedha obstructive pairs (0-indexed Nakshatras)
  const VEDHA_PAIRS = [[0,17],[1,16],[2,15],[3,14],[4,22],[5,21],[6,20],[7,19],[8,18],[9,26],[10,25],[11,24],[12,23],[13,22],[4,13]];

  // Vasya Rasi table (South Indian classical)
  const VASYA_MAP = {
    0:[4,7], 1:[3,6], 2:[5], 3:[7,8], 4:[6], 5:[2,11],
    6:[9,5], 7:[3], 8:[11], 9:[0,10], 10:[0], 11:[9]
  };

  // North Indian Varna by Moon sign: 0=Shudra, 1=Vaishya, 2=Kshatriya, 3=Brahmin
  const VARNA_SIGN = [2,1,0,3,2,1,0,3,2,1,0,3];
  const VARNA_EN = ['Shudra','Vaishya','Kshatriya','Brahmin'];

  // North Indian Vashya group: 0=Quadruped, 1=Human, 2=Water, 3=Wild, 4=Insect
  const VASHYA_SIGN = [0,0,1,2,3,1,1,4,0,2,1,2];
  const VASHYA_MAT = [
    [2,0.5,1,0,0.5],
    [0.5,2,1,0,1],
    [1,1,2,1,1],
    [0,0,1,2,0],
    [0.5,1,1,0,2]
  ];

  // Nadi: 0=Aadi (Vata), 1=Madhya (Pitta), 2=Antya (Kapha)
  const NADI = [0,1,2,2,1,0,0,1,2, 0,1,2,2,1,0,0,1,2, 0,1,2,2,1,0,0,1,2];
  const NADI_EN = ['Aadi (Vata)','Madhya (Pitta)','Antya (Kapha)'];
  const NADI_TA = ['ஆதி நாடி','மத்திய நாடி','அந்திய நாடி'];

  function planetRelScore(p1, p2) {
    if (p1 === p2) return 5;
    const f1 = E.FRN[p1].includes(p2), e1 = E.ENM[p1].includes(p2);
    const f2 = E.FRN[p2].includes(p1), e2 = E.ENM[p2].includes(p1);
    if (f1 && f2) return 5;
    if ((f1 && !e2) || (f2 && !e1)) return 4;
    if (!f1 && !e1 && !f2 && !e2) return 3;
    if ((f1 && e2) || (f2 && e1)) return 1;
    if ((!f1 && !e1 && e2) || (!f2 && !e2 && e1)) return 0.5;
    return 0;
  }

  function checkDashaSandhi(c1, c2) {
    const start = Math.max(c1.tb, c2.tb);
    const horizon = Math.min(c1.tb, c2.tb) + 100;
    const t1 = c1.dashas.map((d) => ({ y: d.e, p: E.OR[d.m] })).filter((x) => x.y >= start && x.y <= horizon);
    const t2 = c2.dashas.map((d) => ({ y: d.e, p: E.OR[d.m] })).filter((x) => x.y >= start && x.y <= horizon);
    const hits = [];
    t1.forEach((a) => {
      t2.forEach((b) => {
        const diff = Math.abs(a.y - b.y);
        if (diff <= 1.0) {
          hits.push({ y1: a.y, p1: a.p, y2: b.y, p2: b.p, diffMonths: Math.round(diff * 12) });
        }
      });
    });
    return { present: hits.length > 0, hits };
  }

  function matchMarriage(bride, groom) {
    const bn = bride.nakIdx, gn = groom.nakIdx;
    const br = bride.MS, gr = groom.MS;
    const countBG = (gn - bn + 27) % 27 + 1; // 1..27 from bride star to groom star
    const countGB = (bn - gn + 27) % 27 + 1;
    const rasiDist = (gr - br + 12) % 12 + 1; // 1..12 from bride rasi to groom rasi

    /* --- SOUTH INDIAN 10-PORUTHAM --- */
    const rem9 = countBG % 9;
    const dinaOk = [2, 4, 6, 8, 0].includes(rem9) || (countBG === 27 && br === gr);
    const gB = GANA[bn], gG = GANA[gn];
    let ganaStatus = 'no';
    if (gB === gG) ganaStatus = 'yes';
    else if ((gB === 0 && gG === 1) || (gB === 1 && gG === 0)) ganaStatus = 'yes';
    else if (gB === 0 && gG === 2) ganaStatus = 'mid';
    else if (gB === 2 && gG === 0) ganaStatus = 'mid';

    const mahendraOk = [4, 7, 10, 13, 16, 19, 22, 25].includes(countBG);
    const streeStatus = countBG > 13 ? 'yes' : countBG >= 9 ? 'mid' : 'no';
    const yoniS = yoniScore4(YONI[bn], YONI[gn]);
    const yoniStatus = yoniS >= 3 ? 'yes' : yoniS === 2 ? 'mid' : 'no';

    let rasiStatus = 'no';
    if (rasiDist === 1 || rasiDist === 7 || rasiDist === 9 || rasiDist === 10 || rasiDist === 11 || rasiDist === 12) rasiStatus = 'yes';
    else if ([3, 4, 5].includes(rasiDist)) rasiStatus = 'mid';
    // Classical exception: same Rasi lord saves 6/8 or 2/12
    const lB = E.RS[br], lG = E.RS[gr];
    const maitri = planetRelScore(lB, lG);
    if (rasiStatus === 'no' && maitri >= 4) rasiStatus = 'mid';
    const rasyadhipatiStatus = maitri >= 4 ? 'yes' : maitri >= 3 ? 'mid' : 'no';

    const vasyaOk = (VASYA_MAP[br] || []).includes(gr) || (VASYA_MAP[gr] || []).includes(br);
    const sameRajju = RAJJU[bn] === RAJJU[gn];
    const rajjuAroAva = sameRajju && RAJJU[bn] !== 4 && RAJJU_DIR[bn] !== RAJJU_DIR[gn];
    const rajjuStatus = !sameRajju ? 'yes' : rajjuAroAva ? 'mid' : 'no';
    const vedhaHit = VEDHA_PAIRS.some(([a, b]) => (a === bn && b === gn) || (a === gn && b === bn));

    const poruthams = [
      { key: 'dina', en: 'Dina Porutham', ta: 'தின பொருத்தம்', st: dinaOk ? 'yes' : 'no', essential: true,
        detailEn: `Count ${countBG} (mod 9 = ${rem9 || 9}). Governs daily health & wellbeing.`,
        detailTa: `எண்ணிக்கை ${countBG}. தினசரி ஆரோக்கியம், ஆயுள் நலம்.` },
      { key: 'gana', en: 'Gana Porutham', ta: 'கண பொருத்தம்', st: ganaStatus, essential: true,
        detailEn: `${GANA_EN[gB]} × ${GANA_EN[gG]}. Temperament & lifestyle harmony.`,
        detailTa: `${GANA_TA[gB]} × ${GANA_TA[gG]}. குணம் மற்றும் வாழ்க்கை இணக்கம்.` },
      { key: 'mahendra', en: 'Mahendra Porutham', ta: 'மகேந்திர பொருத்தம்', st: mahendraOk ? 'yes' : 'no', essential: false,
        detailEn: `Star count ${countBG}. Progeny & long-term prosperity.`,
        detailTa: `நட்சத்திர எண்ணிக்கை ${countBG}. வம்ச விருத்தி, வளம்.` },
      { key: 'stree', en: 'Stree Deergha', ta: 'ஸ்திரீ தீர்க்கம்', st: streeStatus, essential: false,
        detailEn: `Star distance ${countBG} (${countBG > 13 ? '> 13 ideal' : countBG >= 9 ? '9–13 moderate' : '< 9 short'}).`,
        detailTa: `நட்சத்திர தூரம் ${countBG}. குடும்ப சுபீட்சம்.` },
      { key: 'yoni', en: 'Yoni Porutham', ta: 'யோனி பொருத்தம்', st: yoniStatus, essential: true,
        detailEn: `${YONI_EN[YONI[bn]]} × ${YONI_EN[YONI[gn]]}. Intimacy & mutual comfort.`,
        detailTa: `${YONI_TA[YONI[bn]]} × ${YONI_TA[YONI[gn]]}. தாம்பத்திய இணக்கம்.` },
      { key: 'rasi', en: 'Rasi Porutham', ta: 'ராசி பொருத்தம்', st: rasiStatus, essential: true,
        detailEn: `${E.S[br]} to ${E.S[gr]} (${E.ord(rasiDist)} sign). Emotional & family unity.`,
        detailTa: `${E.ST[br]} → ${E.ST[gr]} (${rasiDist}ஆம் ராசி). மன ஒற்றுமை.` },
      { key: 'rasyadhipati', en: 'Rasyadhipati', ta: 'ராசியாதிபதி', st: rasyadhipatiStatus, essential: true,
        detailEn: `${E.NM[lB]} & ${E.NM[lG]} friendship (${maitri}/5).`,
        detailTa: `${E.NMT[lB]} & ${E.NMT[lG]} நட்பு (${maitri}/5).` },
      { key: 'vasya', en: 'Vasya Porutham', ta: 'வசிய பொருத்தம்', st: vasyaOk ? 'yes' : 'no', essential: false,
        detailEn: vasyaOk ? 'Mutual attraction between Moon signs.' : 'Neutral (not essential when Rasi & Yoni match).',
        detailTa: vasyaOk ? 'இரு ராசிகளுக்கும் இயல்பான ஈர்ப்பு உண்டு.' : 'சாதாரணம் (மற்ற பொருத்தங்கள் இருந்தால் போதுமானது).' },
      { key: 'rajju', en: 'Rajju Porutham (Essential)', ta: 'ரஜ்ஜு பொருத்தம் (முக்கியம்)', st: rajjuStatus, essential: true,
        detailEn: `${RAJJU_EN[RAJJU[bn]]} × ${RAJJU_EN[RAJJU[gn]]}${rajjuAroAva ? ' (Opposite Aarohana/Avarohana — partial relief)' : ''}.`,
        detailTa: `${RAJJU_TA[RAJJU[bn]]} × ${RAJJU_TA[RAJJU[gn]]}${rajjuAroAva ? ' (ஆரோகண/அவரோகண விலக்கு)' : ''}.` },
      { key: 'vedha', en: 'Vedha Porutham (Essential)', ta: 'வேதை பொருத்தம் (முக்கியம்)', st: vedhaHit ? 'no' : 'yes', essential: true,
        detailEn: vedhaHit ? 'Obstructive star pair (Vedha Dosha present).' : 'No Vedha obstruction between stars.',
        detailTa: vedhaHit ? 'வேதை தோஷம் உள்ள நட்சத்திர இணை.' : 'வேதை தோஷம் இல்லை — சிறந்தது.' }
    ];

    const southScore = poruthams.reduce((acc, p) => acc + (p.st === 'yes' ? 1 : p.st === 'mid' ? 0.5 : 0), 0);

    /* --- NORTH INDIAN ASHTAKOOTA (36 GUNAS) --- */
    const varnaPts = VARNA_SIGN[gr] >= VARNA_SIGN[br] ? 1 : 0;
    const vashyaPts = VASHYA_MAT[VASHYA_SIGN[br]][VASHYA_SIGN[gr]];
    const tara1 = [1, 2, 4, 6, 8, 0].includes(countBG % 9);
    const tara2 = [1, 2, 4, 6, 8, 0].includes(countGB % 9);
    const taraPts = tara1 && tara2 ? 3 : (tara1 || tara2) ? 1.5 : 0;
    const yoniPts = yoniS;
    const maitriPts = maitri;
    let ganaPts = 0;
    if (gB === gG) ganaPts = 6;
    else if ((gB === 0 && gG === 1) || (gB === 1 && gG === 0)) ganaPts = 5;
    else if (gB === 0 && gG === 2) ganaPts = 1;
    else if (gB === 2 && gG === 0) ganaPts = 1;
    else ganaPts = 0;

    // Bhakoot (7 pts): 2/12, 5/9, 6/8 lose points; note classical lord-friendship exception
    const badBhakoot = [2, 5, 6, 8, 9, 12].includes(rasiDist);
    const bhakootException = badBhakoot && (lB === lG || maitri >= 4);
    const bhakootPts = badBhakoot ? 0 : 7;
    const nadiSame = NADI[bn] === NADI[gn];
    const nadiException = nadiSame && ((br === gr && bn !== gn) || (bn === gn && br !== gr) || (bn === gn && bride.pada !== groom.pada));
    const nadiPts = nadiSame ? 0 : 8;
    const northTotal = varnaPts + vashyaPts + taraPts + yoniPts + maitriPts + ganaPts + bhakootPts + nadiPts;

    const ashtakoota = [
      { en: 'Varna', ta: 'வர்ணம்', pts: varnaPts, max: 1, note: `${VARNA_EN[VARNA_SIGN[br]]} × ${VARNA_EN[VARNA_SIGN[gr]]}` },
      { en: 'Vashya', ta: 'வசியம்', pts: vashyaPts, max: 2, note: 'Mutual influence & comfort' },
      { en: 'Tara', ta: 'தாரா', pts: taraPts, max: 3, note: `B→G ${countBG}, G→B ${countGB}` },
      { en: 'Yoni', ta: 'யோனி', pts: yoniPts, max: 4, note: `${YONI_EN[YONI[bn]]} × ${YONI_EN[YONI[gn]]}` },
      { en: 'Graha Maitri', ta: 'கிரக மைத்ரி', pts: maitriPts, max: 5, note: `${E.NM[lB]} × ${E.NM[lG]}` },
      { en: 'Gana', ta: 'கணம்', pts: ganaPts, max: 6, note: `${GANA_EN[gB]} × ${GANA_EN[gG]}` },
      { en: 'Bhakoot', ta: 'பகூடம்', pts: bhakootPts, max: 7, note: `${E.ord(rasiDist)} Moon sign distance${bhakootException ? ' — classical exception: Rasi lords are identical/friends' : ''}` },
      { en: 'Nadi', ta: 'நாடி', pts: nadiPts, max: 8, note: `${NADI_EN[NADI[bn]]} × ${NADI_EN[NADI[gn]]}${nadiSame ? (nadiException ? ' — Nadi Dosha (classical Rasi/Star/Pada exception applies)' : ' — Nadi Dosha') : ''}` }
    ];

    /* --- SEVVAII DOSHAM & DASHA SANDHI --- */
    const sevB = E.checkSevvaiDosham(bride);
    const sevG = E.checkSevvaiDosham(groom);
    let sevVerdictEn, sevVerdictTa, sevOk;
    if (!sevB.present && !sevG.present) {
      sevOk = true;
      sevVerdictEn = 'Both charts are clear (or cancelled) for Sevvaai / Mangal Dosham.';
      sevVerdictTa = 'இரு ஜாதகத்திலும் செவ்வாய் தோஷம் இல்லை (அல்லது நிவர்த்தி).';
    } else if (sevB.present && sevG.present) {
      sevOk = true;
      sevVerdictEn = 'Both charts carry Sevvaai / Mangal Dosham — traditionally considered mutually balanced.';
      sevVerdictTa = 'இரு ஜாதகத்திலும் செவ்வாய் தோஷம் உள்ளதால் சமமான பொருத்தம்.';
    } else {
      sevOk = false;
      sevVerdictEn = `Only ${sevB.present ? bride.name : groom.name} shows uncancelled Sevvaai Dosham — review with a Jyotishi.`;
      sevVerdictTa = `${sevB.present ? bride.name : groom.name} ஜாதகத்தில் மட்டும் செவ்வாய் தோஷம் உள்ளது — ஜோதிடர் ஆலோசனை நலம்.`;
    }

    const dashaSandhi = checkDashaSandhi(bride, groom);

    // Separate, Unmixed Verdicts for South Indian 10-Porutham vs North Indian 36-Guna Ashtakoota
    let southBadge, southOverallEn, southOverallTa;
    if (rajjuStatus === 'no' || vedhaHit) {
      southBadge = 'care';
      southOverallEn = 'South 10-Porutham: Essential Check Flagged (Rajju/Vedha) — Review with Astrologer';
      southOverallTa = 'தச பொருத்தம்: முக்கிய பொருத்தம் (ரஜ்ஜு/வேதை) கவனம் தேவை';
    } else if (southScore >= 6.5 && sevOk) {
      southBadge = 'good';
      southOverallEn = 'South 10-Porutham: Strong Traditional Match';
      southOverallTa = 'தச பொருத்தம்: சிறந்த பாரம்பரிய பொருத்தம்';
    } else if (southScore >= 5) {
      southBadge = 'mixed';
      southOverallEn = 'South 10-Porutham: Moderate / Workable Match';
      southOverallTa = 'தச பொருத்தம்: நடுத்தர / ஏற்கத்தக்க பொருத்தம்';
    } else {
      southBadge = 'care';
      southOverallEn = 'South 10-Porutham: Low Score — Review Carefully';
      southOverallTa = 'தச பொருத்தம்: குறைவான பொருத்தம் — ஆழமாகப் பரிசீலிக்கவும்';
    }

    let northBadge, northOverallEn, northOverallTa;
    if (northTotal >= 24 && (!nadiSame || nadiException)) {
      northBadge = 'good';
      northOverallEn = 'North 36-Guna: Very Good Ashtakoota Score (24+)';
      northOverallTa = '36 குண பொருத்தம்: மிகச் சிறப்பான மதிப்பெண் (24+)';
    } else if (northTotal >= 18) {
      northBadge = 'mixed';
      northOverallEn = nadiSame && !nadiException
        ? 'North 36-Guna: Acceptable Score (18+), Nadi Dosha Flagged'
        : 'North 36-Guna: Acceptable Traditional Score (18+)';
      northOverallTa = '36 குண பொருத்தம்: ஏற்கத்தக்க மதிப்பெண் (18+)';
    } else {
      northBadge = 'care';
      northOverallEn = 'North 36-Guna: Below 18 Gunas — Traditional Review Advised';
      northOverallTa = '36 குண பொருத்தம்: 18-க்கு குறைவு — ஆலோசனை நலம்';
    }

    // Default overall summary aligns with South Indian primary tradition (unmixed)
    const badge = southBadge, overallEn = southOverallEn, overallTa = southOverallTa;

    return {
      bride, groom,
      poruthams, southScore, southBadge, southOverallEn, southOverallTa,
      ashtakoota, northTotal, northBadge, northOverallEn, northOverallTa,
      nadiSame, nadiException, bhakootException,
      sevB, sevG, sevOk, sevVerdictEn, sevVerdictTa,
      dashaSandhi,
      badge, overallEn, overallTa
    };
  }

  /* ========================================================================
     3. MULTI-CHART COMPARISON (2 TO 4 CHARTS: MARRIAGE, BUSINESS, FAMILY)
     ======================================================================== */
  function pairSynergy(c1, c2, purpose) {
    const rDist = (c2.MS - c1.MS + 12) % 12 + 1;
    const l1 = E.RS[c1.MS], l2 = E.RS[c2.MS];
    const mLord = planetRelScore(l1, l2); // 0..5
    const lLag = planetRelScore(E.RS[c1.LS], E.RS[c2.LS]); // 0..5
    const nDist = (c2.nakIdx - c1.nakIdx + 27) % 27 + 1;
    const taraGood = [2, 4, 6, 8, 0].includes(nDist % 9);

    let score = 50;
    const notesEn = [], notesTa = [];

    if ([1, 3, 5, 7, 9, 11].includes(rDist)) {
      score += 15;
      notesEn.push(`Moon signs (${E.S[c1.MS]} & ${E.S[c2.MS]}) sit in supportive ${E.ord(rDist)} relationship.`);
      notesTa.push(`சந்திர ராசிகள் (${E.ST[c1.MS]}, ${E.ST[c2.MS]}) சாதகமான ${rDist}ஆம் அமைப்பில் உள்ளன.`);
    } else if (rDist === 6 || rDist === 8) {
      score -= 12;
      notesEn.push(`Moon signs are 6/8 apart — different working styles; clear communication helps.`);
      notesTa.push(`ராசிகள் சஷ்டாஷ்டக (6/8) அமைப்பில் — அணுகுமுறை வேறுபடும்; வெளிப்படையான பேச்சு அவசியம்.`);
    }
    score += (mLord - 2.5) * 6;
    score += (lLag - 2.5) * 4;
    if (taraGood) {
      score += 8;
      notesEn.push('Nakshatra Tara rhythm is supportive.');
      notesTa.push('நட்சத்திர தாரா பொருத்தம் சாதகமாக உள்ளது.');
    }

    if (purpose === 'business') {
      // Check 7th (partnership), 10th (execution), 11th (gains) & Mercury/Jupiter strength
      const m1 = E.dignityOf(3, c1.L[3])[2], m2 = E.dignityOf(3, c2.L[3])[2];
      const j1 = E.dignityOf(4, c1.L[4])[2], j2 = E.dignityOf(4, c2.L[4])[2];
      const bizBonus = ([m1, m2, j1, j2].filter((x) => x === 'ex' || x === 'own' || x === 'fr').length) * 3;
      score += bizBonus;
      notesEn.push(`Business planets (Mercury/Jupiter) show ${bizBonus >= 9 ? 'strong' : 'steady'} decision & finance backing.`);
      notesTa.push(`வணிக கிரகங்கள் (புதன்/குரு) ${bizBonus >= 9 ? 'வலுவான' : 'நிலையான'} நிதி & முடிவு பலம் தருகின்றன.`);
    } else if (purpose === 'family') {
      // Check 2nd & 4th lord friendship
      const f4 = planetRelScore(E.RS[(c1.LS + 3) % 12], E.RS[(c2.LS + 3) % 12]);
      score += (f4 - 2.5) * 4;
      notesEn.push(`Home harmony (4th lords) is ${f4 >= 4 ? 'warm and supportive' : f4 >= 2.5 ? 'balanced' : 'needs mutual patience'}.`);
      notesTa.push(`வீட்டு இணக்கம் (4ஆம் அதிபதிகள்) ${f4 >= 4 ? 'மிக இனிமை' : f4 >= 2.5 ? 'சமநிலை' : 'பரஸ்பர பொறுமை தேவை'}.`);
    }

    // Dasha complementarity (check next 10 years: are both in malefic/testing dasha at same time?)
    const nowY = Math.floor(E.nowYear());
    let overlapGood = 0;
    for (let y = nowY; y < nowY + 10; y++) {
      const d1 = E.pi(E.getDashaAt(c1, y + 0.5)[0]);
      const d2 = E.pi(E.getDashaAt(c2, y + 0.5)[0]);
      if (!(E.MALEF[d1] && E.MALEF[d2])) overlapGood++;
    }
    if (overlapGood >= 7) {
      score += 6;
      notesEn.push('Dasha cycles complement each other well over the next decade.');
      notesTa.push('அடுத்த 10 ஆண்டு தசை சுழற்சிகள் ஒன்றுக்கொன்று ஆதரவாக உள்ளன.');
    }

    score = Math.max(25, Math.min(98, Math.round(score)));
    const st = score >= 75 ? 'good' : score >= 55 ? 'mixed' : 'care';
    return {
      c1, c2, score, st, notesEn, notesTa,
      isHeuristic: true,
      heuristicNoteEn: 'Indicative heuristic harmony index (not a statistical probability of relationship or business success).',
      heuristicNoteTa: 'இது ஒரு வழிகாட்டி இணக்கக் குறியீடு மட்டுமே — உறுதியான வெற்றி நிகழ்தகவு அல்ல.'
    };
  }

  function compareCharts(charts, purpose = 'marriage') {
    const pairs = [];
    for (let i = 0; i < charts.length; i++) {
      for (let j = i + 1; j < charts.length; j++) {
        pairs.push(pairSynergy(charts[i], charts[j], purpose));
      }
    }
    const marriage = purpose === 'marriage' && charts.length >= 2 ? matchMarriage(charts[0], charts[1]) : null;

    // Shared Transit Stress & Dasha Overlap Timeline (Up to 100 Years from DOB)
    const dobYears = charts.map((ch) => parseInt(ch.profile.dob.slice(0, 4), 10) || Math.floor(ch.tb));
    const startY = Math.max(...dobYears);
    const endY = Math.max(...dobYears) + 100;
    const timeline = [];
    for (let y = startY; y <= endY; y++) {
      const P = E.posAtYear(y + 0.5);
      const sSign = E.sg(P.sat), jSign = E.sg(P.jup), rSign = E.sg(P.rah);
      let stressCount = 0;
      let boostCount = 0;
      const members = charts.map((ch) => {
        const dd = E.getDashaAt(ch, y + 0.5);
        const sH = ch.hm(sSign), jH = ch.hm(jSign), rH = ch.hm(rSign);
        const saniHeavy = [12, 1, 2, 4, 8].includes(sH);
        const guruGood = [2, 5, 7, 9, 11].includes(jH);
        const rkGood = [3, 6, 11].includes(rH);
        if (saniHeavy) stressCount++;
        if (guruGood || rkGood) boostCount++;
        return {
          name: ch.name,
          md: E.OR[dd[0]],
          ad: E.OR[dd[1]],
          saniTag: [12, 1, 2].includes(sH) ? 'Sade Sati' : sH === 8 ? 'Ashtama' : sH === 4 ? 'Ardhashtama' : [3, 6, 11].includes(sH) ? 'Good Sani' : 'Neutral',
          guruGood,
          saniHeavy
        };
      });
      const teamStatus = stressCount >= Math.ceil(charts.length * 0.6) && boostCount < charts.length / 2
        ? 'care'
        : boostCount >= Math.ceil(charts.length * 0.6) && stressCount === 0
        ? 'good'
        : 'mixed';
      timeline.push({ year: y, members, stressCount, boostCount, teamStatus });
    }

    const avgPairScore = pairs.length ? Math.round(pairs.reduce((a, b) => a + b.score, 0) / pairs.length) : 0;
    return { purpose, charts, pairs, marriage, timeline, timelineStart: startY, timelineEnd: endY, avgPairScore };
  }

  return {
    SANI_INFO, GURU_INFO, RK_INFO,
    computeSadeSatiCycles, computePeyarchiBundle,
    matchMarriage, compareCharts
  };
})();
