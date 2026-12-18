// A cover over the page. Drag (or move) across it to wipe it away.
(function () {
  const canvas = document.getElementById("cover");
  const button = document.getElementById("reveal");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const css = getComputedStyle(document.documentElement);
  const COVER = css.getPropertyValue("--cover").trim() || "#b9975b";
  const HINT = css.getPropertyValue("--hint").trim() || "#0f4a37";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Remember visitors who got through for this tab only: a reload skips the steps, closing the tab resets them.
  // Add ?again to the URL to see the whole entry sequence again.
  const KEY = "inanoglu-entered";
  const again = new URLSearchParams(location.search).has("again");
  function remember() { try { sessionStorage.setItem(KEY, "1"); } catch (e) {} }
  let entered = false;
  try {
    if (again) sessionStorage.removeItem(KEY);
    entered = sessionStorage.getItem(KEY) === "1";
  } catch (e) {}

  let dpr = 1, last = null, strokes = 0, done = false;

  function paint() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = COVER;
    ctx.fillRect(0, 0, innerWidth, innerHeight);
    ctx.fillStyle = HINT;
    ctx.globalAlpha = 0.7;
    ctx.font = "italic 20px 'Instrument Serif', Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("wipe to uncover", innerWidth / 2, innerHeight - 40);
    ctx.globalAlpha = 1;
  }

  function brush(x, y) {
    const r = Math.max(48, Math.min(innerWidth, innerHeight) * 0.09);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(0.6, "rgba(0,0,0,0.9)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function stroke(x, y) {
    if (last) {
      const dx = x - last.x, dy = y - last.y;
      const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 12));
      for (let i = 1; i <= steps; i++) brush(last.x + (dx * i) / steps, last.y + (dy * i) / steps);
    } else {
      brush(x, y);
    }
    last = { x, y };
    if (++strokes % 8 === 0) check();
  }

  // Share of the cover that has been wiped, sampled on a coarse grid.
  function cleared() {
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let clear = 0, total = 0;
    const step = 24 * dpr;
    for (let y = 0; y < canvas.height; y += step) {
      for (let x = 0; x < canvas.width; x += step) {
        total++;
        if (data[(Math.floor(y) * canvas.width + Math.floor(x)) * 4 + 3] < 128) clear++;
      }
    }
    return clear / total;
  }

  function check() { if (!done && cleared() > 0.3) finish(); }

  function finish() {
    if (done) return;
    done = true;
    canvas.classList.add("gone");
    button.classList.add("gone");
    document.body.classList.add("uncovered"); // small screens can scroll to reach the steps
    // Once the cover clears, the entry steps begin.
    setTimeout(startGate, reduced ? 0 : 700);
  }

  // Wrap each word of the intro so it can appear in turn.
  const intro = document.querySelector(".intro");
  if (intro) {
    const words = intro.textContent.trim().split(/\s+/);
    intro.textContent = "";
    words.forEach((word, i) => {
      const span = document.createElement("span");
      span.className = "w";
      span.textContent = word;
      span.style.transitionDelay = `${300 + i * 70}ms`;
      intro.appendChild(span);
      if (i < words.length - 1) intro.appendChild(document.createTextNode(" "));
    });
  }

  // ---------- Entry steps ----------
  const gate = document.getElementById("gate");
  const count = document.getElementById("count");
  const steps = gate.querySelectorAll(".step");
  let current = 0;

  function show(i) {
    current = i;
    steps.forEach((s, k) => { s.hidden = k !== i; });
    count.textContent = `Step ${i + 1} of ${steps.length}`;
    const focusable = steps[i].querySelector("input, button");
    if (focusable) focusable.focus({ preventScroll: true });
  }

  function next() {
    if (current + 1 < steps.length) {
      setTimeout(() => show(current + 1), 350);
    } else {
      // All done: the intro writes itself in word by word.
      remember();
      setTimeout(() => {
        gate.setAttribute("aria-hidden", "true");
        document.body.classList.add("open");
      }, 400);
    }
  }

  function startGate() {
    gate.hidden = false;
    show(0);
  }

  // Step 1: slide all the way across. Letting go early springs it back.
  const slider = document.getElementById("slider");
  let sliderDone = false;
  const slide = document.getElementById("slide");
  const slideText = document.getElementById("slide-text");
  function setFill() {
    slider.style.setProperty("--p", `${slider.value}%`);
    slideText.style.opacity = String(Math.max(0, 1 - slider.value / 45)); // words fade as you drag
  }
  slider.addEventListener("input", setFill);
  function release() {
    if (sliderDone) return;
    if (Number(slider.value) >= 97) {
      sliderDone = true;
      slider.value = 100; setFill();
      slide.classList.add("done");
      slideText.textContent = "verified";
      slider.disabled = true;
      next();
      return;
    }
    // Spring back to the start
    const start = Number(slider.value), t0 = performance.now();
    (function back(t) {
      const k = Math.min(1, (t - t0) / 250);
      slider.value = start * (1 - k); setFill();
      if (k < 1) requestAnimationFrame(back);
    })(t0);
  }
  slider.addEventListener("pointerup", release);
  slider.addEventListener("touchend", release);
  slider.addEventListener("change", () => { if (Number(slider.value) >= 97) release(); });
  slider.addEventListener("keyup", () => { if (Number(slider.value) >= 97) release(); });

  // Step 2: the founding year
  const note = document.getElementById("quiz-note");
  gate.querySelectorAll(".choices button").forEach((b) => {
    b.addEventListener("click", () => {
      if (b.dataset.year === "1693") {
        b.classList.add("right");
        note.textContent = "Correct.";
        gate.querySelectorAll(".choices button").forEach((o) => (o.disabled = true));
        setTimeout(next, 500);
      } else {
        b.classList.add("wrong");
        b.disabled = true;
        note.textContent = "Not quite. Try again.";
      }
    });
  });

  // Step 3: tap five targets before the timer runs out, or start over
  const arena = document.getElementById("arena");
  const goTargets = document.getElementById("targets-go");
  const timerBar = document.getElementById("timer-bar");
  const targetsNote = document.getElementById("targets-note");
  const TARGETS = 5, TIME_MS = 5000;
  let left = 0, tStart = 0, tRaf = null, running = false;

  let lastSpot = null;
  function spawnTarget() {
    const w = arena.clientWidth, hgt = arena.clientHeight, pad = 34;
    let x, y, tries = 0;
    do {
      x = pad + Math.random() * (w - 2 * pad);
      y = pad + Math.random() * (hgt - 2 * pad);
      tries++;
    } while (tries < 50 && lastSpot && Math.hypot(lastSpot.x - x, lastSpot.y - y) < 120);
    lastSpot = { x, y };
    const t = document.createElement("button");
    t.type = "button";
    t.className = "target";
    t.setAttribute("aria-label", `Target ${TARGETS - left + 1} of ${TARGETS}`);
    t.style.left = `${x}px`;
    t.style.top = `${y}px`;
    t.addEventListener("pointerdown", (e) => { e.preventDefault(); hitTarget(t); });
    t.addEventListener("click", () => hitTarget(t));
    arena.appendChild(t);
    t.focus({ preventScroll: true });
  }

  function hitTarget(t) {
    if (!running || t.classList.contains("hit")) return;
    t.classList.add("hit");
    setTimeout(() => t.remove(), 250);
    left--;
    if (left === 0) {
      running = false;
      cancelAnimationFrame(tRaf);
      targetsNote.textContent = "Nice.";
      setTimeout(next, 400);
    } else {
      spawnTarget(); // the next one appears somewhere else
    }
  }

  function runTimer(t) {
    const k = Math.min(1, (t - tStart) / TIME_MS);
    timerBar.style.transform = `scaleX(${1 - k})`;
    if (k >= 1) { failTargets(); return; }
    tRaf = requestAnimationFrame(runTimer);
  }

  function startTargets() {
    arena.querySelectorAll(".target").forEach((t) => t.remove());
    goTargets.hidden = true;
    targetsNote.textContent = "";
    left = TARGETS;
    running = true;
    lastSpot = null;
    spawnTarget();
    tStart = performance.now();
    tRaf = requestAnimationFrame(runTimer);
  }

  function failTargets() {
    running = false;
    arena.querySelectorAll(".target").forEach((t) => t.remove());
    timerBar.style.transform = "scaleX(1)";
    targetsNote.textContent = "Too slow. Try again.";
    goTargets.textContent = "Retry";
    goTargets.hidden = false;
    goTargets.focus({ preventScroll: true });
  }
  goTargets.addEventListener("click", startTargets);

  // Step 4: stop the clock at 4.38 seconds (within a tenth either way)
  const clock = document.getElementById("clock");
  const clockBtn = document.getElementById("clock-btn");
  const clockNote = document.getElementById("clock-note");
  const GOAL = 4.38, SLACK = 0.1;
  let cStart = 0, cRaf = null, ticking = false, clockDone = false;

  function tickClock(t) {
    clock.textContent = ((t - cStart) / 1000).toFixed(2);
    cRaf = requestAnimationFrame(tickClock);
  }
  clockBtn.addEventListener("click", () => {
    if (clockDone) return;
    if (!ticking) {
      ticking = true;
      clockNote.textContent = "";
      clockBtn.textContent = "Stop";
      cStart = performance.now();
      cRaf = requestAnimationFrame(tickClock);
      return;
    }
    ticking = false;
    cancelAnimationFrame(cRaf);
    const s = (performance.now() - cStart) / 1000;
    clock.textContent = s.toFixed(2);
    if (Math.abs(s - GOAL) <= SLACK) {
      clockDone = true;
      clockBtn.disabled = true;
      clockBtn.textContent = "Stopped";
      clockNote.textContent = "Close enough.";
      setTimeout(next, 600);
    } else {
      clockNote.textContent = s < GOAL ? "Too early. Try again." : "Too late. Try again.";
      clockBtn.textContent = "Start";
    }
  });

  // Step 5: press and hold until the button fills
  const hold = document.getElementById("hold");
  const ring = hold.querySelector(".ring");
  const RING = 2 * Math.PI * 54;
  const label = hold.querySelector(".label");
  const HOLD_MS = 1600;
  let holdStart = null, raf = null, held = false;
  function tick(t) {
    const k = Math.min(1, (t - holdStart) / HOLD_MS);
    ring.style.strokeDashoffset = String(RING * (1 - k));
    if (k >= 1) {
      held = true;
      hold.classList.add("full");
      hold.classList.remove("pressing");
      label.textContent = "Come in";
      hold.disabled = true;
      next();
      return;
    }
    raf = requestAnimationFrame(tick);
  }
  function press(e) {
    if (held || holdStart !== null) return;
    if (e) e.preventDefault();
    holdStart = performance.now();
    hold.classList.add("pressing");
    raf = requestAnimationFrame(tick);
  }
  function letGo() {
    if (held || holdStart === null) return;
    cancelAnimationFrame(raf);
    holdStart = null;
    hold.classList.remove("pressing");
    // let go early and the ring unwinds
    const from = parseFloat(ring.style.strokeDashoffset || RING), t0 = performance.now();
    (function unwind(t) {
      const k = Math.min(1, (t - t0) / 300);
      ring.style.strokeDashoffset = String(from + (RING - from) * k);
      if (k < 1 && holdStart === null) requestAnimationFrame(unwind);
    })(t0);
  }
  hold.addEventListener("pointerdown", press);
  hold.addEventListener("pointerup", letGo);
  hold.addEventListener("pointerleave", letGo);
  hold.addEventListener("pointercancel", letGo);
  hold.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) press(e); });
  hold.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") letGo(); });
  hold.addEventListener("contextmenu", (e) => e.preventDefault());

  canvas.addEventListener("pointermove", (e) => {
    // Mouse wipes on hover; touch and pen wipe while pressed.
    if (e.pointerType !== "mouse" && e.buttons === 0) return;
    stroke(e.clientX, e.clientY);
  });
  canvas.addEventListener("pointerdown", (e) => { last = null; stroke(e.clientX, e.clientY); });
  canvas.addEventListener("pointerleave", () => { last = null; });
  canvas.addEventListener("pointerup", () => { last = null; check(); });
  button.addEventListener("click", finish);
  window.addEventListener("resize", () => { if (!done) paint(); });

  if (entered) {
    // Skip the cover and the steps entirely
    done = true;
    canvas.classList.add("gone");
    button.classList.add("gone");
    gate.setAttribute("aria-hidden", "true");
    document.body.classList.add("open", "returning");
    return;
  }

  if (reduced) { finish(); return; }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (strokes === 0) paint(); });
  paint();
})();
