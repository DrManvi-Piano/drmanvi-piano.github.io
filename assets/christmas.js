/* Subtle, performance-friendly Christmas snowfall controller.
   Runs only when the Christmas theme is active, honors prefers-reduced-motion,
   pauses in hidden tabs, and lets visitors toggle snow on/off. */
(() => {
  const snowStorageKey = "piano-beats-christmas-snow";
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const toggleButton = document.querySelector(".snow-toggle");
  const mainEl = document.querySelector("main");

  let canvas = null;
  let ctx = null;
  let flakes = [];
  let rafId = null;
  let isChristmasActive = mainEl ? mainEl.classList.contains("theme-christmas") : false;
  let userEnabled = !reducedMotionQuery.matches;

  try {
    const saved = window.localStorage.getItem(snowStorageKey);
    if (saved === "off") userEnabled = false;
    if (saved === "on" && !reducedMotionQuery.matches) userEnabled = true;
  } catch {
    // Ignore storage access errors.
  }

  function createCanvas() {
    if (canvas) return;
    canvas = document.createElement("canvas");
    canvas.className = "christmas-snow-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d");
    resize();
  }

  function resize() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = width < 680 ? 28 : 48;
    if (flakes.length === 0) {
      flakes = Array.from({ length: targetCount }, () => makeFlake(width, height, true));
    } else if (flakes.length < targetCount) {
      while (flakes.length < targetCount) {
        flakes.push(makeFlake(width, height, true));
      }
    } else if (flakes.length > targetCount) {
      flakes.length = targetCount;
    }
  }

  function makeFlake(width, height, randomY) {
    const warmGold = Math.random() < 0.22;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -10 - Math.random() * 40,
      radius: 1.3 + Math.random() * 2.4,
      speedY: 0.32 + Math.random() * 0.62,
      driftPhase: Math.random() * Math.PI * 2,
      driftSpeed: 0.008 + Math.random() * 0.012,
      driftAmp: 0.22 + Math.random() * 0.45,
      opacity: warmGold ? 0.28 + Math.random() * 0.28 : 0.34 + Math.random() * 0.4,
      color: warmGold ? "240, 215, 148" : "255, 253, 248",
    };
  }

  function drawFrame() {
    if (!ctx || !canvas) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.driftPhase += f.driftSpeed;
      f.y += f.speedY;
      f.x += Math.sin(f.driftPhase) * f.driftAmp;

      if (f.y > height + 12) {
        flakes[i] = makeFlake(width, height, false);
        continue;
      }
      if (f.x < -12) f.x = width + 10;
      if (f.x > width + 12) f.x = -10;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${f.color}, ${f.opacity})`;
      ctx.fill();
    }

    rafId = window.requestAnimationFrame(drawFrame);
  }

  function updateToggleUI() {
    if (!toggleButton) return;
    const active = userEnabled && !reducedMotionQuery.matches;
    toggleButton.setAttribute("aria-pressed", active ? "true" : "false");
    const label = toggleButton.querySelector(".snow-toggle-label");
    if (label) {
      label.textContent = active ? "Snow: On" : "Snow: Off";
    }
  }

  function syncSnowState() {
    const shouldRun =
      isChristmasActive &&
      userEnabled &&
      !reducedMotionQuery.matches &&
      !document.hidden;

    updateToggleUI();

    if (shouldRun) {
      createCanvas();
      canvas.classList.add("is-active");
      if (!rafId) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    } else {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (canvas) {
        canvas.classList.remove("is-active");
        if (ctx) {
          ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        }
      }
    }
  }

  if (toggleButton) {
    toggleButton.addEventListener("click", () => {
      userEnabled = !userEnabled;
      try {
        window.localStorage.setItem(snowStorageKey, userEnabled ? "on" : "off");
      } catch {
        // Ignore storage access errors.
      }
      syncSnowState();
    });
  }

  document.addEventListener("pianobeats:themechange", (event) => {
    isChristmasActive = event.detail && event.detail.theme === "christmas";
    syncSnowState();
  });

  document.addEventListener("visibilitychange", syncSnowState);
  window.addEventListener("resize", () => {
    if (canvas) resize();
  });

  if (typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", () => {
      if (reducedMotionQuery.matches) userEnabled = false;
      syncSnowState();
    });
  }

  syncSnowState();
})();
