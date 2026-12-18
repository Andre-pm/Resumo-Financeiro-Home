(function (App) {
  const { clamp, lerp, easeOutCubic, prefersReducedMotion } = App;
  const RIVE_DURATION_FRAMES = 75;
  const TEASER_FRAME = 25;
  const TEASER_PROGRESS = TEASER_FRAME / RIVE_DURATION_FRAMES;
  const INTRO_DURATION_MS = 950;
  const BOB_AMPLITUDE = 0.9 / RIVE_DURATION_FRAMES;
  const COLUMN_HITS = [
    { key: 'blue', frame: 27, vibrateMs: 12 },
    { key: 'dark', frame: 45, vibrateMs: 14 },
    { key: 'red', frame: 59, vibrateMs: 16 },
  ];
  const HIT_COOLDOWN_MS = 220;
  const IMPACT_DURATION_MS = 220;
  const IMPACT_DIP_PX = 4.6;

  const RIVE_TRACKS = {
    blueShapeY: [{ f: 64, v: 1.833 }, { f: 65, v: 1.833 }, { f: 74, v: 16.5 }],
    bluePathY: [{ f: 0, v: 11.3895 }, { f: 14, v: 0.0 }],
    darkShapeY: [{ f: 10, v: 15.5 }, { f: 25, v: -9.8625 }, { f: 63, v: -9.8625 }, { f: 74, v: 16.0 }],
    circleShapeY: [{ f: 5, v: 12.0 }, { f: 24, v: -29.5 }, { f: 27, v: -27.5 }, { f: 63, v: -27.5 }, { f: 74, v: 24.0 }],
    circlePathX: [{ f: 28, v: 0.0 }, { f: 30, v: 0.0 }, { f: 42, v: 16.0 }, { f: 48, v: 16.0 }, { f: 55, v: 42.0 }],
    circlePathY: [{ f: 28, v: 0.0 }, { f: 30, v: -1.5 }, { f: 42, v: -18.5 }, { f: 45, v: -13.0 }, { f: 48, v: -15.0 }, { f: 55, v: -26.0 }, { f: 59, v: -14.5 }],
    redRectShapeY: [{ f: 26, v: 11.4458 }, { f: 36, v: -21.4505 }, { f: 63, v: -21.4505 }, { f: 74, v: 19.9308 }],
    redRectScaleY: [{ f: 26, v: 0.7867 }, { f: 36, v: 1.0 }, { f: 68, v: 1.0 }, { f: 74, v: 0.4703 }],
  };

  let heroStage = null;
  let heroProgressBar = null;
  let heroScrollCue = null;
  let riveRedRectShape = null;
  let riveRedCircleShape = null;
  let riveRedCirclePath = null;
  let riveDarkBarShape = null;
  let riveBlueBlockShape = null;
  let riveBlueBlockPath = null;
  let logoShadow = null;

  let logoProgress = prefersReducedMotion ? 60 / RIVE_DURATION_FRAMES : 0;
  let introPlaying = false;
  let introStartTime = 0;
  let idleStartTime = 0;
  let lastFrame = prefersReducedMotion ? 60 : 0;
  const lastHitTime = { blue: 0, dark: 0, red: 0 };
  const impactStart = { blue: -1, dark: -1, red: -1 };
  const isIOS =
    typeof navigator !== 'undefined' &&
    (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
  let iosHapticLabel = null;
  let lastTouchFrame = null;

  function initIOSHapticSwitch() {
    if (prefersReducedMotion || !isIOS || iosHapticLabel || !document.body) return;
    const label = document.createElement('label');
    label.htmlFor = 'hero-ios-haptic-switch';
    label.setAttribute('aria-hidden', 'true');
    label.style.cssText =
      'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0.001;pointer-events:none;overflow:hidden;z-index:-1;';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.id = 'hero-ios-haptic-switch';
    input.setAttribute('switch', '');
    input.tabIndex = -1;
    input.setAttribute('aria-hidden', 'true');
    label.appendChild(input);
    document.body.appendChild(label);
    iosHapticLabel = label;
  }

  function triggerHaptic(pattern) {
    if (prefersReducedMotion || typeof navigator === 'undefined') return;
    if (typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch (_) {}
      return;
    }
    if (isIOS && iosHapticLabel) {
      try {
        iosHapticLabel.click();
      } catch (_) {}
    }
  }

  function detectColumnHits(prevFrame, currFrame, now) {
    const triggered = [];
    for (const hit of COLUMN_HITS) {
      const crossedDown = prevFrame < hit.frame && currFrame >= hit.frame;
      const crossedUp = prevFrame > hit.frame && currFrame <= hit.frame;
      if ((crossedDown || crossedUp) && now - lastHitTime[hit.key] >= HIT_COOLDOWN_MS) {
        lastHitTime[hit.key] = now;
        impactStart[hit.key] = now;
        triggered.push(hit.vibrateMs);
      }
    }
    if (triggered.length === 1) {
      triggerHaptic(triggered[0]);
    } else if (triggered.length > 1) {
      const pattern = [];
      triggered.forEach((ms, idx) => {
        if (idx > 0) pattern.push(28);
        pattern.push(ms);
      });
      triggerHaptic(pattern);
    }
  }

  function getImpactDip(key, now) {
    if (prefersReducedMotion) return 0;
    const start = impactStart[key];
    if (start < 0) return 0;
    const elapsed = now - start;
    if (elapsed < 0 || elapsed >= IMPACT_DURATION_MS) {
      impactStart[key] = -1;
      return 0;
    }
    const u = elapsed / IMPACT_DURATION_MS;
    return Math.sin(u * Math.PI) * Math.pow(1 - u, 1.4) * IMPACT_DIP_PX;
  }

  // Exact Rive CubicInterpolator (0.42, 0.0, 0.58, 1.0)
  function cubicBezierEase(x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const x1 = 0.42, y1 = 0.0, x2 = 0.58, y2 = 1.0;
    const cx = 3 * x1;
    const bx = 3 * (x2 - x1) - cx;
    const ax = 1 - cx - bx;
    const cy = 3 * y1;
    const by = 3 * (y2 - y1) - cy;
    const ay = 1 - cy - by;

    const sampleX = (t) => ((ax * t + bx) * t + cx) * t;
    const sampleDX = (t) => (3 * ax * t + 2 * bx) * t + cx;
    const sampleY = (t) => ((ay * t + by) * t + cy) * t;

    let t = x;
    for (let i = 0; i < 8; i++) {
      const err = sampleX(t) - x;
      if (Math.abs(err) < 1e-5) return sampleY(t);
      const dx = sampleDX(t);
      if (Math.abs(dx) < 1e-6) break;
      t -= err / dx;
    }
    let lo = 0;
    let hi = 1;
    t = x;
    for (let i = 0; i < 14; i++) {
      const sx = sampleX(t);
      if (Math.abs(sx - x) < 1e-5) break;
      if (sx < x) lo = t;
      else hi = t;
      t = 0.5 * (lo + hi);
    }
    return sampleY(t);
  }

  function evalTrack(kfs, frame) {
    if (frame <= kfs[0].f) return kfs[0].v;
    const last = kfs[kfs.length - 1];
    if (frame >= last.f) return last.v;
    for (let i = 0; i < kfs.length - 1; i++) {
      const a = kfs[i];
      const b = kfs[i + 1];
      if (frame >= a.f && frame <= b.f) {
        if (b.f === a.f) return b.v;
        const u = (frame - a.f) / (b.f - a.f);
        return lerp(a.v, b.v, cubicBezierEase(u));
      }
    }
    return last.v;
  }

  function getRawScroll(vh) {
    if (!heroStage) return 0;
    const rect = heroStage.getBoundingClientRect();
    const maxRunway = Math.max(1, heroStage.offsetHeight - vh);
    return clamp(-rect.top / maxRunway, 0, 1);
  }

  function getRawTargetFrame(vh) {
    const raw = getRawScroll(vh);
    return raw > 0.005
      ? lerp(TEASER_PROGRESS, 1, raw) * RIVE_DURATION_FRAMES
      : TEASER_PROGRESS * RIVE_DURATION_FRAMES;
  }

  function onTouchStartSync() {
    if (prefersReducedMotion || !heroStage) return;
    lastTouchFrame = getRawTargetFrame(window.innerHeight);
  }

  function onTouchMoveSync() {
    if (prefersReducedMotion || !heroStage || introPlaying) return;
    const currTouchFrame = getRawTargetFrame(window.innerHeight);
    if (lastTouchFrame === null) {
      lastTouchFrame = currTouchFrame;
      return;
    }
    detectColumnHits(lastTouchFrame, currTouchFrame, performance.now());
    lastTouchFrame = currTouchFrame;
  }

  function applyLogoFrame(t, now = performance.now()) {
    const p = clamp(t, 0, 1);
    const frame = p * RIVE_DURATION_FRAMES;

    const blueSY = evalTrack(RIVE_TRACKS.blueShapeY, frame);
    const bluePY = evalTrack(RIVE_TRACKS.bluePathY, frame);
    const darkSY = evalTrack(RIVE_TRACKS.darkShapeY, frame);
    const circleSY = evalTrack(RIVE_TRACKS.circleShapeY, frame);
    const circlePX = evalTrack(RIVE_TRACKS.circlePathX, frame);
    const circlePY = evalTrack(RIVE_TRACKS.circlePathY, frame);
    const redRectSY = evalTrack(RIVE_TRACKS.redRectShapeY, frame);
    const redRectScY = evalTrack(RIVE_TRACKS.redRectScaleY, frame);

    const blueDip = getImpactDip('blue', now);
    const darkDip = getImpactDip('dark', now);
    const redDip = getImpactDip('red', now);
    const maxDip = Math.max(blueDip, darkDip, redDip);

    riveBlueBlockShape?.setAttribute('transform', `translate(-20.929, ${(blueSY + blueDip).toFixed(4)})`);
    riveBlueBlockPath?.setAttribute('transform', `translate(0, ${bluePY.toFixed(4)}) scale(1, 0.8644)`);
    riveDarkBarShape?.setAttribute('transform', `translate(-2.569, ${(darkSY + darkDip).toFixed(4)})`);
    riveRedCircleShape?.setAttribute('transform', `translate(-21, ${circleSY.toFixed(4)})`);
    if (maxDip > 0.001) {
      const circleImpactY = circlePY + maxDip * 0.55;
      const squash = maxDip * 0.032;
      riveRedCirclePath?.setAttribute(
        'transform',
        `translate(${circlePX.toFixed(4)}, ${circleImpactY.toFixed(4)}) scale(${(1 + squash).toFixed(4)}, ${(1 - squash).toFixed(4)})`
      );
    } else {
      riveRedCirclePath?.setAttribute('transform', `translate(${circlePX.toFixed(4)}, ${circlePY.toFixed(4)})`);
    }
    riveRedRectShape?.setAttribute('transform', `translate(20.9515, ${(redRectSY + redDip).toFixed(4)}) scale(1, ${redRectScY.toFixed(4)})`);

    // Soft shadow breathes gently with elevation cycle
    const shadowLift = Math.sin(p * Math.PI);
    logoShadow?.setAttribute('rx', lerp(104, 118, shadowLift).toFixed(1));

    if (heroProgressBar) {
      heroProgressBar.style.width = `${(p * 100).toFixed(1)}%`;
    }
  }

  function updateOnScroll(vh) {
    if (prefersReducedMotion || !heroStage) return;

    const raw = getRawScroll(vh);
    if (heroScrollCue) {
      heroScrollCue.classList.toggle('is-hidden', raw > 0.08);
    }

    const now = performance.now();
    const prevFrame = lastFrame;
    if (raw > 0.005) {
      introPlaying = false;
      idleStartTime = 0;
      const target = lerp(TEASER_PROGRESS, 1, raw);
      logoProgress =
        Math.abs(target - logoProgress) < 0.001
          ? target
          : lerp(logoProgress, target, 0.25);
      const currFrame = clamp(logoProgress, 0, 1) * RIVE_DURATION_FRAMES;
      detectColumnHits(prevFrame, currFrame, now);
      lastFrame = currFrame;
      applyLogoFrame(logoProgress, now);
      return;
    }

    if (introPlaying) {
      const u = clamp((now - introStartTime) / INTRO_DURATION_MS, 0, 1);
      logoProgress = TEASER_PROGRESS * easeOutCubic(u);
      if (u >= 1) {
        introPlaying = false;
        idleStartTime = now;
      }
      lastFrame = clamp(logoProgress, 0, 1) * RIVE_DURATION_FRAMES;
      applyLogoFrame(logoProgress, now);
      return;
    }

    if (!idleStartTime) {
      idleStartTime = now;
    }
    const target =
      TEASER_PROGRESS - Math.sin((now - idleStartTime) * 0.0032) * BOB_AMPLITUDE;
    logoProgress = lerp(logoProgress, target, 0.2);
    const currFrame = clamp(logoProgress, 0, 1) * RIVE_DURATION_FRAMES;
    detectColumnHits(prevFrame, currFrame, now);
    lastFrame = currFrame;
    applyLogoFrame(logoProgress, now);
  }

  function init() {
    heroStage = document.getElementById('hero-scroll-stage');
    heroProgressBar = document.getElementById('hero-logo-progress-bar');
    heroScrollCue = document.getElementById('hero-scroll-cue');
    riveRedRectShape = document.getElementById('rive-red-rect-shape');
    riveRedCircleShape = document.getElementById('rive-red-circle-shape');
    riveRedCirclePath = document.getElementById('rive-red-circle-path');
    riveDarkBarShape = document.getElementById('rive-dark-bar-shape');
    riveBlueBlockShape = document.getElementById('rive-blue-block-shape');
    riveBlueBlockPath = document.getElementById('rive-blue-block-path');
    logoShadow = document.getElementById('logo-shadow');

    if (!prefersReducedMotion) {
      const raw = getRawScroll(window.innerHeight);
      if (raw <= 0.005) {
        introPlaying = true;
        introStartTime = performance.now();
        logoProgress = 0;
      } else {
        logoProgress = lerp(TEASER_PROGRESS, 1, raw);
      }
      if (heroScrollCue) {
        heroScrollCue.classList.toggle('is-hidden', raw > 0.08);
      }
    }

    initIOSHapticSwitch();
    if (!prefersReducedMotion && isIOS) {
      window.addEventListener('touchstart', onTouchStartSync, { passive: true });
      window.addEventListener('touchmove', onTouchMoveSync, { passive: true });
    }

    lastFrame = clamp(logoProgress, 0, 1) * RIVE_DURATION_FRAMES;
    applyLogoFrame(logoProgress);
  }

  App.heroLogo = {
    init,
    updateOnScroll,
  };
})(window.ResumoApp);
