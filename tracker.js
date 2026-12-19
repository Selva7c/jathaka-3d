/* ==========================================================================
   Jathaka 3D PWA — User Login Location Tracking & Analytics (tracker.js)
   - Records every multi-user login with timestamp, device, browser, timezone
   - Automatically detects City / Region / Country / Lat / Lon via HTTPS Geo
     (with optional 1-click precise GPS lookup + graceful offline fallback)
   - Supports optional webhook URL for centralized cross-device logging
   - Exports tracking history as CSV or JSON + renders Analytics Dashboard
   ========================================================================== */
window.JTracker = (function () {
  'use strict';

  const LOG_KEY = 'jathaka3d_login_logs_v1';
  const WEBHOOK_KEY = 'jathaka3d_tracker_webhook_v1';
  const MAX_LOGS = 250;

  function getLogs() {
    try {
      const arr = JSON.parse(localStorage.getItem(LOG_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function saveLogs(logs) {
    try { localStorage.setItem(LOG_KEY, JSON.stringify(logs.slice(0, MAX_LOGS))); } catch (_) {}
  }

  function getWebhookUrl() {
    try { return localStorage.getItem(WEBHOOK_KEY) || ''; } catch (_) { return ''; }
  }

  function setWebhookUrl(url) {
    try {
      const clean = String(url || '').trim();
      if (clean) localStorage.setItem(WEBHOOK_KEY, clean);
      else localStorage.removeItem(WEBHOOK_KEY);
    } catch (_) {}
  }

  function detectDevice() {
    const ua = navigator.userAgent || '';
    const isTablet = /iPad|Tablet|PlayBook/i.test(ua) || (navigator.maxTouchPoints > 1 && Math.min(screen.width, screen.height) >= 600);
    const isMobile = /Mobi|Android|iPhone|iPod/i.test(ua) && !isTablet;
    const device = isMobile ? 'Mobile' : isTablet ? 'Tablet' : 'Desktop';
    const browser = /Edg\//i.test(ua) ? 'Edge'
      : /Chrome\//i.test(ua) && !/Edg\//i.test(ua) ? 'Chrome'
      : /Safari\//i.test(ua) && !/Chrome\//i.test(ua) ? 'Safari'
      : /Firefox\//i.test(ua) ? 'Firefox' : 'Browser';
    const os = /Mac OS X|Macintosh/i.test(ua) ? 'macOS'
      : /Windows/i.test(ua) ? 'Windows'
      : /Android/i.test(ua) ? 'Android'
      : /iPhone|iPad|iOS/i.test(ua) ? 'iOS'
      : /Linux/i.test(ua) ? 'Linux' : 'OS';
    return { device, browser, os, screen: `${window.innerWidth}×${window.innerHeight}` };
  }

  function nearestBuiltInCity(lat, lon) {
    const E = window.JEngine;
    if (!E || !Array.isArray(E.PL) || !E.PL.length) return '';
    let best = null, bestD = Infinity;
    for (let i = 0; i < E.PL.length; i++) {
      const p = E.PL[i];
      const d = Math.hypot(p.la - lat, p.lo - lon);
      if (d < bestD) { bestD = d; best = p; }
    }
    return best && bestD < 2.2 ? E.lab(best) : '';
  }

  async function fetchIpLocation() {
    const endpoints = [
      {
        url: 'https://ipwho.is/',
        parse: (d) => d && d.success !== false && d.city ? {
          city: d.city || '',
          region: d.region || '',
          country: d.country || '',
          lat: typeof d.latitude === 'number' ? Number(d.latitude.toFixed(4)) : null,
          lon: typeof d.longitude === 'number' ? Number(d.longitude.toFixed(4)) : null,
          ip: d.ip || '',
          isp: (d.connection && d.connection.isp) || '',
          source: 'IP-Geo'
        } : null
      },
      {
        url: 'https://ipapi.co/json/',
        parse: (d) => d && !d.error && d.city ? {
          city: d.city || '',
          region: d.region || '',
          country: d.country_name || '',
          lat: typeof d.latitude === 'number' ? Number(d.latitude.toFixed(4)) : null,
          lon: typeof d.longitude === 'number' ? Number(d.longitude.toFixed(4)) : null,
          ip: d.ip || '',
          isp: d.org || '',
          source: 'IP-Geo'
        } : null
      }
    ];

    for (const ep of endpoints) {
      try {
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = ctrl ? setTimeout(() => ctrl.abort(), 4000) : null;
        const res = await fetch(ep.url, ctrl ? { signal: ctrl.signal } : undefined);
        if (timer) clearTimeout(timer);
        if (!res.ok) continue;
        const json = await res.json();
        const parsed = ep.parse(json);
        if (parsed) return parsed;
      } catch (_) {}
    }
    return null;
  }

  async function postToWebhook(entry) {
    const url = getWebhookUrl();
    if (!url || !/^https:\/\//i.test(url)) return;
    try {
      await fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry)
      });
    } catch (_) {}
  }

  async function recordLogin(user, system = 'thirukanitha') {
    const tz = (() => {
      try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown TZ'; } catch (_) { return 'Unknown TZ'; }
    })();
    const dev = detectDevice();
    const id = 'log_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5);
    const now = new Date();

    const entry = {
      id,
      userId: user.id,
      name: user.name,
      username: user.username,
      isGuest: !!user.isGuest,
      timestamp: now.toISOString(),
      localTime: now.toLocaleString(),
      timezone: tz,
      city: tz.split('/').pop().replace(/_/g, ' '),
      region: '',
      country: '',
      lat: null,
      lon: null,
      ip: '',
      isp: '',
      source: 'Timezone',
      device: dev.device,
      browser: dev.browser,
      os: dev.os,
      screen: dev.screen,
      system
    };

    const logs = getLogs();
    logs.unshift(entry);
    saveLogs(logs);

    // Enrich asynchronously with IP-based city/country/coordinates
    try {
      const geo = await fetchIpLocation();
      if (geo) {
        const currentLogs = getLogs();
        const target = currentLogs.find((x) => x.id === id);
        if (target) {
          Object.assign(target, geo);
          saveLogs(currentLogs);
          postToWebhook(target);
          return target;
        }
      }
    } catch (_) {}

    postToWebhook(entry);
    return entry;
  }

  function capturePreciseGps() {
    return new Promise((resolve, reject) => {
      if (!('geolocation' in navigator)) {
        reject(new Error('Geolocation is not supported in this browser.'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = Number(pos.coords.latitude.toFixed(4));
          const lon = Number(pos.coords.longitude.toFixed(4));
          const near = nearestBuiltInCity(lat, lon);
          const logs = getLogs();
          if (logs.length) {
            logs[0].lat = lat;
            logs[0].lon = lon;
            if (near) logs[0].city = near;
            logs[0].source = 'GPS Exact';
            saveLogs(logs);
            postToWebhook(logs[0]);
          }
          resolve({ lat, lon, city: near || `${lat}, ${lon}` });
        },
        (err) => reject(new Error(err && err.message ? err.message : 'Location permission denied.')),
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
      );
    });
  }

  function getStats() {
    const logs = getLogs();
    const users = window.JAuth ? window.JAuth.getUsers() : [];
    const locMap = new Map();
    logs.forEach((l) => {
      const key = [l.city, l.region, l.country].filter(Boolean).join(', ') || l.timezone;
      locMap.set(key, (locMap.get(key) || 0) + 1);
    });
    const topLocations = [...locMap.entries()].sort((a, b) => b[1] - a[1]);
    return {
      totalUsers: users.length,
      totalLogins: logs.length,
      uniqueLocations: locMap.size,
      latest: logs[0] || null,
      topLocations,
      logs,
      users
    };
  }

  function downloadFile(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportCsv() {
    const logs = getLogs();
    const cols = ['timestamp', 'name', 'username', 'city', 'region', 'country', 'lat', 'lon', 'timezone', 'source', 'device', 'os', 'browser', 'screen', 'system'];
    const esc = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const csv = [cols.join(',')].concat(logs.map((r) => cols.map((c) => esc(r[c])).join(','))).join('\n');
    downloadFile(csv, 'Jathaka3D_User_Locations.csv', 'text/csv;charset=utf-8');
  }

  function exportJson() {
    const data = { exportedAt: new Date().toISOString(), stats: getStats() };
    downloadFile(JSON.stringify(data, null, 2), 'Jathaka3D_Analytics.json', 'application/json');
  }

  function clearLogs() {
    try { localStorage.removeItem(LOG_KEY); } catch (_) {}
  }

  function formatLocation(entry) {
    if (!entry) return '—';
    const parts = [entry.city, entry.region, entry.country].filter(Boolean);
    return parts.length ? parts.join(', ') : (entry.timezone || 'Unknown');
  }

  return {
    recordLogin,
    capturePreciseGps,
    getLogs,
    getStats,
    exportCsv,
    exportJson,
    clearLogs,
    getWebhookUrl,
    setWebhookUrl,
    formatLocation
  };
})();
