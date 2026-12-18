/* ==========================================================================
   Jathaka 3D PWA — Interactive Three.js 3D Cosmic Background (cosmic-bg.js)
   Layered 3D starfield with mouse parallax + rotating metallic-gold PBR
   armillary sphere & zodiac rings, with graceful CSS nebula fallback.
   ========================================================================== */
(async function initCosmic3D() {
  'use strict';

  const root = document.documentElement;
  const canvas = document.getElementById('cosmicCanvas');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function enableFallback() {
    root.classList.add('cosmic-fallback');
    if (canvas) canvas.style.display = 'none';
  }

  if (!canvas || reducedMotion) {
    enableFallback();
    return;
  }

  try {
    const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');

    // WebGL Renderer with pixelRatio clamped to <= 2 for smooth 60fps
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.setClearColor(0x000000, 0);
    if ('toneMapping' in renderer) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 220);
    camera.position.set(0, 0, 22);

    // Helper: create soft radial-glow star texture via offscreen canvas
    function makeGlowSprite(innerColor, outerColor) {
      const sz = 64;
      const c = document.createElement('canvas');
      c.width = sz;
      c.height = sz;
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

    // 1. Deep 3D Celestial Starfield (THREE.Points — ivory, royal violet, soft indigo)
    function createStarLayer(count, spreadX, spreadY, spreadZ, size, palette, spriteTex) {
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
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      return new THREE.Points(geo, mat);
    }

    const starSprite = makeGlowSprite('rgba(255,255,255,1)', 'rgba(182,166,255,0.42)');
    const goldSprite = makeGlowSprite('rgba(255,244,210,1)', 'rgba(235,183,82,0.52)');

    const starGroup = new THREE.Group();
    const deepStars = createStarLayer(
      1350, 96, 64, 88, 0.52,
      [0xf7f4ff, 0xd9d2ff, 0x977dff, 0x7aa2ff, 0xf8e5ba],
      starSprite
    );
    const goldDust = createStarLayer(
      360, 74, 48, 56, 0.74,
      [0xebb752, 0xffd77a, 0xc99636, 0xb8a3ff],
      goldSprite
    );
    starGroup.add(deepStars, goldDust);
    scene.add(starGroup);

    // 2. 3D Golden Armillary Sphere & Zodiac Rings (Metallic Gold PBR + Soft Emissive)
    const armillary = new THREE.Group();

    const goldPBR = new THREE.MeshStandardMaterial({
      color: 0xf0c15e,
      metalness: 0.9,
      roughness: 0.24,
      emissive: 0x5c3b09,
      emissiveIntensity: 0.48
    });

    const champagnePBR = new THREE.MeshStandardMaterial({
      color: 0xffe29c,
      metalness: 0.86,
      roughness: 0.28,
      emissive: 0x4a310a,
      emissiveIntensity: 0.42
    });

    const violetGoldPBR = new THREE.MeshStandardMaterial({
      color: 0xb098ff,
      metalness: 0.78,
      roughness: 0.3,
      emissive: 0x3b267d,
      emissiveIntensity: 0.55
    });

    // Outer Ecliptic Ring + 12 Zodiac Sign Orbs & Degree Notches
    const eclipticGroup = new THREE.Group();
    const eclipticRing = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.08, 22, 128), goldPBR);
    const eclipticOuterHalo = new THREE.Mesh(new THREE.TorusGeometry(7.25, 0.025, 14, 128), champagnePBR);
    eclipticGroup.add(eclipticRing, eclipticOuterHalo);

    const markerGeo = new THREE.SphereGeometry(0.145, 14, 14);
    const notchGeo = new THREE.BoxGeometry(0.04, 0.46, 0.04);
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const orb = new THREE.Mesh(markerGeo, champagnePBR);
      orb.position.set(Math.cos(ang) * 6.8, Math.sin(ang) * 6.8, 0);
      eclipticGroup.add(orb);

      const notch = new THREE.Mesh(notchGeo, goldPBR);
      notch.position.set(Math.cos(ang) * 7.03, Math.sin(ang) * 7.03, 0);
      notch.rotation.z = ang + Math.PI / 2;
      eclipticGroup.add(notch);
    }
    armillary.add(eclipticGroup);

    // Celestial Equator Ring (tilted at Earth's 23.44 deg obliquity)
    const equatorRing = new THREE.Mesh(new THREE.TorusGeometry(5.65, 0.058, 20, 112), champagnePBR);
    equatorRing.rotation.x = THREE.MathUtils.degToRad(23.44);
    equatorRing.rotation.y = THREE.MathUtils.degToRad(18);
    armillary.add(equatorRing);

    // Meridian Ring (vertical cosmic arc)
    const meridianRing = new THREE.Mesh(new THREE.TorusGeometry(4.55, 0.048, 18, 96), goldPBR);
    meridianRing.rotation.y = Math.PI / 2;
    meridianRing.rotation.x = THREE.MathUtils.degToRad(34);
    armillary.add(meridianRing);

    // Inner Violet-Gold Horizon Ring (ties violet & gold accents together)
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(3.35, 0.038, 16, 84), violetGoldPBR);
    innerRing.rotation.x = Math.PI / 2.6;
    innerRing.rotation.y = THREE.MathUtils.degToRad(-28);
    armillary.add(innerRing);

    // Soft Glowing Celestial Core
    const coreWire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.15, 1),
      new THREE.MeshStandardMaterial({
        color: 0xebb752,
        emissive: 0x8f5b12,
        emissiveIntensity: 0.6,
        wireframe: true,
        transparent: true,
        opacity: 0.36
      })
    );
    const coreGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 20, 20),
      new THREE.MeshStandardMaterial({
        color: 0xffe4a0,
        emissive: 0xebb752,
        emissiveIntensity: 1.1,
        roughness: 0.2,
        metalness: 0.4
      })
    );
    armillary.add(coreWire, coreGlow);

    // Subtle positioning in background so it frames cards without competing with text
    function positionArmillary() {
      const isNarrow = window.innerWidth < 760;
      armillary.position.set(isNarrow ? 0 : 5.4, isNarrow ? 1.4 : 0.6, -11);
      const sc = isNarrow ? 0.72 : 1.0;
      armillary.scale.set(sc, sc, sc);
    }
    armillary.rotation.set(0.38, -0.45, 0.16);
    positionArmillary();
    scene.add(armillary);

    // 3. Celestial Lighting Rig (Warm Gold Key + Royal Violet Rim + Deep Indigo Fill)
    scene.add(new THREE.AmbientLight(0x2a2450, 1.35));

    const goldLight = new THREE.PointLight(0xffd27a, 140, 70, 1.6);
    goldLight.position.set(12, 10, 14);
    scene.add(goldLight);

    const violetLight = new THREE.PointLight(0x977dff, 115, 70, 1.6);
    violetLight.position.set(-14, -7, 10);
    scene.add(violetLight);

    const indigoLight = new THREE.PointLight(0x4c6fff, 70, 70, 1.6);
    indigoLight.position.set(0, 14, -12);
    scene.add(indigoLight);

    // 4. Mouse Parallax State & Resize / Context-Loss Handling
    let targetMX = 0;
    let targetMY = 0;
    let curMX = 0;
    let curMY = 0;

    window.addEventListener('pointermove', (e) => {
      targetMX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetMY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    window.addEventListener('resize', () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      positionArmillary();
    }, { passive: true });

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      enableFallback();
    }, false);

    // 5. Smooth 60fps Animation Loop (auto-pauses when tab is hidden)
    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      if (document.hidden) return;

      const t = clock.getElapsedTime();

      // Smooth damped pointer parallax
      curMX += (targetMX - curMX) * 0.04;
      curMY += (targetMY - curMY) * 0.04;

      camera.position.x = curMX * 1.45;
      camera.position.y = -curMY * 1.05;
      camera.lookAt(0, 0, -6);

      // Gentle celestial drift on starfields
      deepStars.rotation.y = t * 0.012 + curMX * 0.04;
      deepStars.rotation.x = Math.sin(t * 0.05) * 0.03 + curMY * 0.025;
      goldDust.rotation.y = -t * 0.018 - curMX * 0.06;
      goldDust.rotation.z = t * 0.008;

      // Majestic slow rotation of the 3D golden armillary sphere
      armillary.rotation.y = -0.45 + t * 0.075 + curMX * 0.14;
      armillary.rotation.x = 0.38 + Math.sin(t * 0.18) * 0.08 + curMY * 0.1;
      eclipticGroup.rotation.z = t * 0.05;
      equatorRing.rotation.z = -t * 0.065;
      meridianRing.rotation.z = t * 0.055;
      innerRing.rotation.z = -t * 0.09;
      coreWire.rotation.y = -t * 0.22;
      coreWire.rotation.x = t * 0.15;

      renderer.render(scene, camera);
    }

    root.classList.add('cosmic-webgl-ready');
    animate();
  } catch (_) {
    enableFallback();
  }
})();
