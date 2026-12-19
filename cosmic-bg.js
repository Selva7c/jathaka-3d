/* ==========================================================================
   Jathaka 3D PWA — Interactive Three.js 3D Cosmic Background & Login Wheel
   - Scroll-optimized 3D starfield & metallic-gold PBR armillary sphere
   - High-rich 3D Golden Zodiac Mandala for the Login Gate (mountLoginWheel)
   - Graceful CSS nebula fallback when WebGL/CDN unavailable or reduced motion
   ========================================================================== */
(async function initCosmic3D() {
  'use strict';

  const root = document.documentElement;
  const canvas = document.getElementById('cosmicCanvas');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let THREE_MOD = null;
  let loginCleanup = null;

  function enableFallback() {
    root.classList.add('cosmic-fallback');
    if (canvas) canvas.style.display = 'none';
  }

  // Helper: create soft radial-glow star texture
  function makeGlowSprite(THREE, innerColor, outerColor) {
    const sz = 64;
    const c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(sz / 2, sz / 2, 0, sz / 2, sz / 2, sz / 2);
    g.addColorStop(0, innerColor);
    g.addColorStop(0.28, outerColor);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, sz, sz);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  // Helper: high-resolution golden Zodiac Mandala disc texture (inspired by sacred cosmic wheels)
  function makeZodiacMandalaTexture(THREE) {
    const sz = 1024;
    const c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    const ctx = c.getContext('2d');
    const cx = sz / 2, cy = sz / 2;

    // Warm cosmic golden radial aura
    const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, sz * 0.49);
    bg.addColorStop(0, 'rgba(255, 212, 118, 0.34)');
    bg.addColorStop(0.28, 'rgba(235, 183, 82, 0.16)');
    bg.addColorStop(0.62, 'rgba(116, 92, 232, 0.12)');
    bg.addColorStop(1, 'rgba(5, 6, 13, 0)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, sz, sz);

    // Concentric engraved golden rings
    const radii = [476, 444, 344, 294, 188, 138];
    radii.forEach((r, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = idx % 2 === 0 ? 'rgba(248, 214, 134, 0.78)' : 'rgba(235, 183, 82, 0.42)';
      ctx.lineWidth = idx === 0 || idx === 2 ? 3 : 1.5;
      ctx.stroke();
    });

    // 360 degree fine ticks + 12 Rasi dividers
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const major = i % 6 === 0;
      const r1 = major ? 294 : 444;
      const r2 = 476;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.strokeStyle = major ? 'rgba(248, 214, 134, 0.65)' : 'rgba(235, 183, 82, 0.28)';
      ctx.lineWidth = major ? 2.2 : 1;
      ctx.stroke();
    }

    // 12 Zodiac glyphs & sacred Sanskrit/Tamil Rasi ring
    const glyphs = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
    const rasis = ['மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி', 'துலாம்', 'விருச்சிகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்'];
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * 394, cy + Math.sin(a) * 394);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = '#ffe5a3';
      ctx.shadowColor = 'rgba(235, 183, 82, 0.9)';
      ctx.shadowBlur = 14;
      ctx.font = 'bold 46px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(glyphs[i], 0, 0);
      ctx.restore();

      ctx.save();
      ctx.translate(cx + Math.cos(a) * 319, cy + Math.sin(a) * 319);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = 'rgba(246, 232, 198, 0.85)';
      ctx.font = '600 18px "Noto Sans Tamil", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(rasis[i], 0, 0);
      ctx.restore();
    }

    // 12-pointed golden sacred star burst at core
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    for (let i = 0; i < 24; i++) {
      const r = i % 2 === 0 ? 182 : 76;
      const a = (i / 24) * Math.PI * 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.strokeStyle = 'rgba(255, 224, 154, 0.72)';
    ctx.fillStyle = 'rgba(235, 183, 82, 0.14)';
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createStarLayer(THREE, count, spreadX, spreadY, spreadZ, size, palette, spriteTex) {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const tmpColor = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * spreadX;
      positions[i3 + 1] = (Math.random() - 0.5) * spreadY;
      positions[i3 + 2] = -Math.random() * spreadZ + 4;

      tmpColor.setHex(palette[i % palette.length]);
      const dim = 0.68 + Math.random() * 0.32;
      colors[i3] = tmpColor.r * dim;
      colors[i3 + 1] = tmpColor.g * dim;
      colors[i3 + 2] = tmpColor.b * dim;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size,
      map: spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    return new THREE.Points(geo, mat);
  }

  // Expose High-Rich 3D Zodiac Wheel for the Login Gate
  function mountLoginWheel(loginCanvas) {
    if (loginCleanup) { loginCleanup(); loginCleanup = null; }
    if (!loginCanvas || !THREE_MOD || reducedMotion) return;
    const THREE = THREE_MOD;
    try {
      const renderer = new THREE.WebGLRenderer({ canvas: loginCanvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      const getRect = () => {
        const w = loginCanvas.clientWidth || window.innerWidth;
        const h = loginCanvas.clientHeight || window.innerHeight;
        return [w, h];
      };
      const [w0, h0] = getRect();
      renderer.setSize(w0, h0, false);
      renderer.setClearColor(0x000000, 0);
      if ('toneMapping' in renderer) {
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.24;
      }

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(44, w0 / h0, 0.1, 180);
      camera.position.set(0, 0, 20);

      const starTex = makeGlowSprite(THREE, 'rgba(255,255,255,1)', 'rgba(182,166,255,0.45)');
      const goldTex = makeGlowSprite(THREE, 'rgba(255,244,210,1)', 'rgba(235,183,82,0.58)');
      const stars = createStarLayer(THREE, 850, 72, 48, 60, 0.56, [0xffffff, 0xcab8ff, 0xebb752, 0x7ca2ff], starTex);
      const embers = createStarLayer(THREE, 240, 44, 30, 32, 0.72, [0xffd87a, 0xebb752, 0xa88eff], goldTex);
      scene.add(stars, embers);

      // Centerpiece 3D Golden Zodiac Mandala + Nested PBR Armillary Rings
      const mandalaGroup = new THREE.Group();
      const discTex = makeZodiacMandalaTexture(THREE);
      const discMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(13.2, 13.2),
        new THREE.MeshBasicMaterial({ map: discTex, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      mandalaGroup.add(discMesh);

      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xf4c762, metalness: 0.92, roughness: 0.2, emissive: 0x6b450b, emissiveIntensity: 0.55
      });
      const violetMat = new THREE.MeshStandardMaterial({
        color: 0xb198ff, metalness: 0.82, roughness: 0.26, emissive: 0x3b2482, emissiveIntensity: 0.62
      });

      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(6.15, 0.085, 22, 128), goldMat);
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(4.95, 0.055, 18, 108), violetMat);
      ring2.rotation.x = 0.52;
      const ring3 = new THREE.Mesh(new THREE.TorusGeometry(3.65, 0.048, 16, 96), goldMat);
      ring3.rotation.y = 0.65;

      // 9 Orbiting Navagraha Golden Spheres around the Mandala
      const planetOrbs = new THREE.Group();
      const orbColors = [0xffb732, 0xeef3ff, 0xff5e57, 0x52e098, 0xffd24c, 0xff9ec7, 0x7c8dff, 0x9b72ff, 0xf29f67];
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const rad = 2.6 + (i % 3) * 1.45;
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.2 + (i === 0 || i === 4 ? 0.08 : 0), 16, 16),
          new THREE.MeshStandardMaterial({ color: orbColors[i], emissive: orbColors[i], emissiveIntensity: 0.55, metalness: 0.5, roughness: 0.25 })
        );
        orb.position.set(Math.cos(a) * rad, Math.sin(a) * rad, Math.sin(a * 2) * 0.65);
        planetOrbs.add(orb);
      }

      const sunCore = new THREE.Mesh(
        new THREE.SphereGeometry(0.82, 24, 24),
        new THREE.MeshStandardMaterial({ color: 0xffe8a3, emissive: 0xebb752, emissiveIntensity: 1.35, roughness: 0.15, metalness: 0.3 })
      );
      const haloWire = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.55, 1),
        new THREE.MeshStandardMaterial({ color: 0xffd97d, emissive: 0x996012, emissiveIntensity: 0.7, wireframe: true, transparent: true, opacity: 0.45 })
      );

      mandalaGroup.add(ring1, ring2, ring3, planetOrbs, sunCore, haloWire);

      function layoutMandala() {
        const [w, h] = getRect();
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        const wide = w >= 920;
        // Position the glowing 3D Zodiac Mandala cleanly on the LEFT side (as requested)
        mandalaGroup.position.set(wide ? -5.6 : 0, wide ? 1.5 : 3.4, wide ? -2.8 : -5.2);
        const sc = wide ? 0.88 : 0.64;
        mandalaGroup.scale.set(sc, sc, sc);
      }
      layoutMandala();
      scene.add(mandalaGroup);

      scene.add(new THREE.AmbientLight(0x362d66, 1.5));
      const l1 = new THREE.PointLight(0xffd27a, 175, 70, 1.5); l1.position.set(10, 8, 14); scene.add(l1);
      const l2 = new THREE.PointLight(0x977dff, 130, 70, 1.5); l2.position.set(-10, -8, 12); scene.add(l2);

      let mx = 0, my = 0, cmx = 0, cmy = 0, rafId = 0, alive = true;
      const onMove = (e) => { mx = (e.clientX / window.innerWidth - 0.5) * 2; my = (e.clientY / window.innerHeight - 0.5) * 2; };
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('resize', layoutMandala, { passive: true });

      const clock = new THREE.Clock();
      function loop() {
        if (!alive) return;
        rafId = requestAnimationFrame(loop);
        if (document.hidden) return;
        const t = clock.getElapsedTime();
        cmx += (mx - cmx) * 0.05;
        cmy += (my - cmy) * 0.05;
        stars.rotation.y = t * 0.015 + cmx * 0.05;
        embers.rotation.y = -t * 0.025 - cmx * 0.08;
        discMesh.rotation.z = -t * 0.09;
        ring1.rotation.z = t * 0.14;
        ring1.rotation.x = 0.22 + cmy * 0.22;
        ring2.rotation.y = t * 0.22;
        ring2.rotation.x = 0.55 + Math.sin(t * 0.4) * 0.12;
        ring3.rotation.x = -t * 0.2;
        planetOrbs.rotation.z = t * 0.18;
        haloWire.rotation.y = -t * 0.35;
        haloWire.rotation.x = t * 0.2;
        mandalaGroup.rotation.y = cmx * 0.24;
        mandalaGroup.rotation.x = cmy * 0.18;
        renderer.render(scene, camera);
      }
      loop();

      loginCleanup = () => {
        alive = false;
        cancelAnimationFrame(rafId);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('resize', layoutMandala);
        renderer.dispose();
      };
    } catch (_) {}
  }

  function unmountLoginWheel() {
    if (loginCleanup) { loginCleanup(); loginCleanup = null; }
  }

  window.JCosmic = { mountLoginWheel, unmountLoginWheel };

  if (!canvas || reducedMotion) {
    enableFallback();
    return;
  }

  try {
    const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
    THREE_MOD = THREE;

    // If the login screen is currently visible when module finishes loading, auto-mount its 3D wheel!
    const authEl = document.getElementById('authScreen');
    const loginCv = document.getElementById('loginCanvas');
    if (authEl && !authEl.classList.contains('hid') && loginCv) {
      mountLoginWheel(loginCv);
    }

    // Main Ambient Background Renderer (clamped DPR <= 1.5 for silky 60fps scrolling)
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.setClearColor(0x000000, 0);
    if ('toneMapping' in renderer) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.16;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 220);
    camera.position.set(0, 0, 22);

    const starSprite = makeGlowSprite(THREE, 'rgba(255,255,255,1)', 'rgba(182,166,255,0.42)');
    const goldSprite = makeGlowSprite(THREE, 'rgba(255,244,210,1)', 'rgba(235,183,82,0.52)');

    const deepStars = createStarLayer(THREE, 980, 96, 64, 88, 0.54, [0xf7f4ff, 0xd9d2ff, 0x977dff, 0x7aa2ff, 0xf8e5ba], starSprite);
    const goldDust = createStarLayer(THREE, 260, 74, 48, 56, 0.74, [0xebb752, 0xffd77a, 0xc99636, 0xb8a3ff], goldSprite);
    scene.add(deepStars, goldDust);

    // 3D Golden Armillary Sphere & Zodiac Rings
    const armillary = new THREE.Group();
    const goldPBR = new THREE.MeshStandardMaterial({ color: 0xf0c15e, metalness: 0.9, roughness: 0.24, emissive: 0x5c3b09, emissiveIntensity: 0.48 });
    const champagnePBR = new THREE.MeshStandardMaterial({ color: 0xffe29c, metalness: 0.86, roughness: 0.28, emissive: 0x4a310a, emissiveIntensity: 0.42 });
    const violetGoldPBR = new THREE.MeshStandardMaterial({ color: 0xb098ff, metalness: 0.78, roughness: 0.3, emissive: 0x3b267d, emissiveIntensity: 0.55 });

    const eclipticGroup = new THREE.Group();
    eclipticGroup.add(
      new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.08, 18, 96), goldPBR),
      new THREE.Mesh(new THREE.TorusGeometry(7.25, 0.025, 12, 96), champagnePBR)
    );
    const markerGeo = new THREE.SphereGeometry(0.14, 10, 10);
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const orb = new THREE.Mesh(markerGeo, champagnePBR);
      orb.position.set(Math.cos(ang) * 6.8, Math.sin(ang) * 6.8, 0);
      eclipticGroup.add(orb);
    }
    armillary.add(eclipticGroup);

    const equatorRing = new THREE.Mesh(new THREE.TorusGeometry(5.65, 0.058, 16, 84), champagnePBR);
    equatorRing.rotation.set(THREE.MathUtils.degToRad(23.44), THREE.MathUtils.degToRad(18), 0);
    const meridianRing = new THREE.Mesh(new THREE.TorusGeometry(4.55, 0.048, 14, 72), goldPBR);
    meridianRing.rotation.set(THREE.MathUtils.degToRad(34), Math.PI / 2, 0);
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(3.35, 0.038, 12, 64), violetGoldPBR);
    innerRing.rotation.set(Math.PI / 2.6, THREE.MathUtils.degToRad(-28), 0);
    const coreWire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.15, 1),
      new THREE.MeshStandardMaterial({ color: 0xebb752, emissive: 0x8f5b12, emissiveIntensity: 0.6, wireframe: true, transparent: true, opacity: 0.36 })
    );
    const coreGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xffe4a0, emissive: 0xebb752, emissiveIntensity: 1.1, roughness: 0.2, metalness: 0.4 })
    );
    armillary.add(equatorRing, meridianRing, innerRing, coreWire, coreGlow);

    function positionArmillary() {
      const isNarrow = window.innerWidth < 760;
      armillary.position.set(isNarrow ? 0 : 5.4, isNarrow ? 1.4 : 0.6, -11);
      const sc = isNarrow ? 0.72 : 1.0;
      armillary.scale.set(sc, sc, sc);
    }
    armillary.rotation.set(0.38, -0.45, 0.16);
    positionArmillary();
    scene.add(armillary);

    scene.add(new THREE.AmbientLight(0x2a2450, 1.35));
    const goldLight = new THREE.PointLight(0xffd27a, 140, 70, 1.6); goldLight.position.set(12, 10, 14); scene.add(goldLight);
    const violetLight = new THREE.PointLight(0x977dff, 115, 70, 1.6); violetLight.position.set(-14, -7, 10); scene.add(violetLight);

    // Scroll-aware GPU throttling for silky smooth scrolling with zero jank!
    let isScrolling = false;
    let scrollTimer = null;
    window.addEventListener('scroll', () => {
      isScrolling = true;
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => { isScrolling = false; }, 110);
    }, { passive: true });

    let targetMX = 0, targetMY = 0, curMX = 0, curMY = 0;
    window.addEventListener('pointermove', (e) => {
      targetMX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetMY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    window.addEventListener('resize', () => {
      const w = window.innerWidth, h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(w, h, false);
      positionArmillary();
    }, { passive: true });

    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); enableFallback(); }, false);

    const clock = new THREE.Clock();
    let lastDraw = 0;
    let bgRafId = 0;

    function shouldAnimateBg() {
      if (document.hidden || isScrolling) return false;
      const authOpen = authEl && !authEl.classList.contains('hid');
      if (authOpen) return false;
      // Only run ambient 3D background in Dark Cosmic Navy mode (Warm Ivory light mode uses 0% GPU!)
      return root.getAttribute('data-theme') === 'dark';
    }

    function animate(now) {
      bgRafId = 0;
      if (!shouldAnimateBg()) return;
      bgRafId = requestAnimationFrame(animate);
      // Smooth 30fps cap for background ambiance = zero thermal/scroll jank
      if (now - lastDraw < 32) return;
      lastDraw = now;

      const t = clock.getElapsedTime();
      curMX += (targetMX - curMX) * 0.05;
      curMY += (targetMY - curMY) * 0.05;

      camera.position.x = curMX * 1.4;
      camera.position.y = -curMY * 1.0;
      camera.lookAt(0, 0, -6);

      deepStars.rotation.y = t * 0.012 + curMX * 0.04;
      goldDust.rotation.y = -t * 0.018 - curMX * 0.06;
      armillary.rotation.y = -0.45 + t * 0.075 + curMX * 0.14;
      armillary.rotation.x = 0.38 + Math.sin(t * 0.18) * 0.08 + curMY * 0.1;
      eclipticGroup.rotation.z = t * 0.05;
      equatorRing.rotation.z = -t * 0.065;
      meridianRing.rotation.z = t * 0.055;
      innerRing.rotation.z = -t * 0.09;
      coreWire.rotation.y = -t * 0.22;

      renderer.render(scene, camera);
    }

    function syncBgState() {
      if (shouldAnimateBg()) {
        if (!bgRafId) bgRafId = requestAnimationFrame(animate);
      } else if (bgRafId) {
        cancelAnimationFrame(bgRafId);
        bgRafId = 0;
      }
    }

    document.addEventListener('visibilitychange', syncBgState);
    new MutationObserver(syncBgState).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    if (authEl) new MutationObserver(syncBgState).observe(authEl, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('scroll', () => {
      isScrolling = true;
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => { isScrolling = false; syncBgState(); }, 120);
    }, { passive: true });
    window.JCosmic.syncBgState = syncBgState;

    root.classList.add('cosmic-webgl-ready');
    syncBgState();
  } catch (_) {
    enableFallback();
  }
})();
