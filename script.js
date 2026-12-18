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

  // Targets: eight in a row, each shrinking away. Let one vanish and you start over; missing costs time.
  const arena = document.getElementById("arena");
  const goTargets = document.getElementById("targets-go");
  const timerBar = document.getElementById("timer-bar");
  const targetsNote = document.getElementById("targets-note");
  const hits = document.getElementById("hits");
  const TARGETS = 8, TIME_MS = 7000, PENALTY_MS = 400;
  let left = 0, tStart = 0, tRaf = null, running = false, lastSpot = null;

  function fxAt(cls, x, y, text) {
    const el = document.createElement("span");
    el.className = cls;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    if (text) el.textContent = text;
    arena.appendChild(el);
    el.addEventListener("animationend", () => el.remove());
  }

  function spawnTarget() {
    const n = TARGETS - left;                 // how many are already hit
    const size = Math.round(54 - n * 2.6);    // each one a little smaller
    const life = Math.round(1350 - n * 60);   // and a little quicker to vanish
    const w = arena.clientWidth, hgt = arena.clientHeight, pad = size / 2 + 8;
    let x, y, tries = 0;
    do {
      x = pad + Math.random() * (w - 2 * pad);
      y = pad + 24 + Math.random() * (hgt - 2 * pad - 24);
      tries++;
    } while (tries < 50 && lastSpot && Math.hypot(lastSpot.x - x, lastSpot.y - y) < 130);
    lastSpot = { x, y };
    const t = document.createElement("button");
    t.type = "button";
    t.className = "target";
    t.setAttribute("aria-label", `Target ${n + 1} of ${TARGETS}`);
    t.style.left = `${x}px`;
    t.style.top = `${y}px`;
    t.style.setProperty("--size", `${size}px`);
    t.style.setProperty("--life", `${life}ms`);
    t.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); hitTarget(t, x, y); });
    t.addEventListener("click", () => hitTarget(t, x, y));
    t.addEventListener("animationend", (e) => {
      if (e.animationName === "shrink" && running && !t.classList.contains("hit")) failTargets("One got away. Try again.");
    });
    arena.appendChild(t);
    t.focus({ preventScroll: true });
  }

  function hitTarget(t, x, y) {
    if (!running || t.classList.contains("hit")) return;
    t.classList.add("hit");
    fxAt("burst", x, y);
    setTimeout(() => t.remove(), 200);
    left--;
    hits.textContent = `${TARGETS - left} / ${TARGETS}`;
    if (left === 0) {
      running = false;
      cancelAnimationFrame(tRaf);
      const secs = ((performance.now() - tStart) / 1000).toFixed(2);
      targetsNote.textContent = `All eight in ${secs} seconds.`;
      setTimeout(next, 700);
    } else {
      spawnTarget();
    }
  }

  // Tapping empty space costs time
  arena.addEventListener("pointerdown", (e) => {
    if (!running || e.target !== arena) return;
    const r = arena.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    fxAt("ripple", x, y);
    fxAt("penalty", x, y, "\u22120.4s");
    arena.classList.remove("flash"); void arena.offsetWidth; arena.classList.add("flash");
    tStart -= PENALTY_MS;
  });

  function runTimer(t) {
    const k = Math.min(1, (performance.now() - tStart) / TIME_MS);
    timerBar.style.transform = `scaleX(${1 - k})`;
    if (k >= 1) { failTargets("Out of time. Try again."); return; }
    tRaf = requestAnimationFrame(runTimer);
  }

  function startTargets() {
    arena.querySelectorAll(".target").forEach((t) => t.remove());
    goTargets.hidden = true;
    targetsNote.textContent = "";
    left = TARGETS;
    hits.textContent = `0 / ${TARGETS}`;
    running = true;
    lastSpot = null;
    spawnTarget();
    tStart = performance.now();
    tRaf = requestAnimationFrame(runTimer);
  }

  function failTargets(msg) {
    running = false;
    cancelAnimationFrame(tRaf);
    arena.querySelectorAll(".target").forEach((t) => t.remove());
    timerBar.style.transform = "scaleX(1)";
    hits.textContent = "";
    targetsNote.textContent = msg;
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
      clockNote.textContent = s.toFixed(2) === "4.38" ? "Exactly 4.38." : "Close enough.";
      setTimeout(next, 600);
    } else {
      clockNote.textContent = s < GOAL ? "Too early. Try again." : "Too late. Try again.";
      clockBtn.textContent = "Start";
    }
  });

  // Fermi question: estimate on a log slider, within a factor of 3 passes
  const FERMI = [
    ["How many times does a human heart beat in a lifetime?", 3e9, "about 3 billion"],
    ["How many seconds are in a year?", 3.15e7, "about 31.5 million"],
    ["How many breaths does a person take in a day?", 2e4, "about 20,000"],
    ["How many miles is it from the Earth to the Moon?", 2.39e5, "about 239,000 miles"],
    ["How many gallons of water fill an Olympic swimming pool?", 6.6e5, "about 660,000 gallons"],
    ["How many hairs are on a typical human head?", 1e5, "about 100,000"],
    ["How many McDonald's restaurants are there worldwide?", 4.3e4, "about 43,000"],
    ["How many words are in all seven Harry Potter books?", 1.08e6, "about 1.1 million"],
    ["How many pennies stacked up would reach the top of the Washington Monument?", 1.11e5, "about 110,000"],
    ["How many Earths could fit inside the Sun?", 1.3e6, "about 1.3 million"],
    ["How many people live in Virginia?", 8.8e6, "about 8.8 million"],
    ["How many minutes does a person sleep in a year?", 1.75e5, "about 175,000, at 8 hours a night"],
    ["How many bricks are in the Empire State Building?", 1e7, "about 10 million"],
    ["How many steps does it take to run a marathon?", 4e4, "roughly 40,000"],
    ["How many golf balls would fit inside a school bus?", 5e5, "roughly 500,000"],
    ["How many days old is someone on their 20th birthday?", 7305, "about 7,300"],
  ];
  const fermi = document.getElementById("fermi");
  const fermiQ = document.getElementById("fermi-q");
  const fermiGuess = document.getElementById("fermi-guess");
  const fermiGo = document.getElementById("fermi-go");
  const fermiNote = document.getElementById("fermi-note");
  let fq = null, fermiDone = false;
  function fmt(v) {
    if (v >= 1e9) return `${Number((v / 1e9).toPrecision(2))} billion`;
    if (v >= 1e6) return `${Number((v / 1e6).toPrecision(2))} million`;
    return Number(v.toPrecision(2)).toLocaleString("en-US");
  }
  const fermiValue = () => Math.pow(10, Number(fermi.value) / 100);
  function setFermi() {
    fermi.style.setProperty("--p", `${fermi.value / 10}%`);
    fermiGuess.textContent = fmt(fermiValue());
    fermi.setAttribute("aria-valuetext", fmt(fermiValue()));
  }
  function newFermi() {
    let q;
    do { q = FERMI[Math.floor(Math.random() * FERMI.length)]; } while (q === fq);
    fq = q;
    fermiQ.textContent = q[0];
    // Start somewhere at least 10x off the answer, so the starting spot never passes
    let v;
    do { v = 100 + Math.floor(Math.random() * 800); } while (Math.abs(v / 100 - Math.log10(q[1])) < 1);
    fermi.value = v; setFermi();
    fermiNote.textContent = "Within a factor of 3 counts.";
    fermiGo.disabled = false;
  }
  fermi.addEventListener("input", setFermi);
  fermiGo.addEventListener("click", () => {
    if (fermiDone) return;
    const off = Math.abs(Math.log10(fermiValue()) - Math.log10(fq[1]));
    if (off <= Math.log10(3)) {
      fermiDone = true;
      fermiGo.disabled = true; fermi.disabled = true;
      fermiNote.textContent = `Good estimate. It's ${fq[2]}.`;
      setTimeout(next, 1400);
    } else {
      fermiGo.disabled = true;
      fermiNote.textContent = `Off. It's ${fq[2]}. Here's another.`;
      setTimeout(newFermi, 2200);
    }
  });
  newFermi();

  // Odd tile out: one tile is a slightly different shade, and it gets subtler each round
  const tiles = document.getElementById("tiles");
  const tilesNote = document.getElementById("tiles-note");
  const ROUNDS = [{ n: 4, d: 12 }, { n: 5, d: 7 }, { n: 5, d: 4 }];
  let round = 0, tilesLocked = false;
  function buildTiles() {
    const { n, d } = ROUNDS[round];
    const odd = Math.floor(Math.random() * n * n);
    const sign = Math.random() < 0.5 ? 1 : -1;
    tiles.style.setProperty("--n", n);
    tiles.innerHTML = "";
    tilesNote.textContent = `Round ${round + 1} of ${ROUNDS.length}`;
    tilesLocked = false;
    for (let i = 0; i < n * n; i++) {
      const t = document.createElement("button");
      t.type = "button";
      t.className = "tile";
      t.setAttribute("aria-label", `Tile ${i + 1}`);
      t.style.background = `hsl(38 40% ${i === odd ? 54 + sign * d : 54}%)`;
      t.style.animationDelay = `${i * 12}ms`;
      t.addEventListener("click", () => pickTile(t, i === odd, tiles.children[odd]));
      tiles.appendChild(t);
    }
  }
  function pickTile(t, right, oddTile) {
    if (tilesLocked) return;
    tilesLocked = true;
    if (right) {
      t.classList.add("found");
      if (round + 1 < ROUNDS.length) {
        round++;
        setTimeout(() => { buildTiles(); tiles.firstChild.focus({ preventScroll: true }); }, 500);
      } else {
        tilesNote.textContent = "Sharp eyes.";
        setTimeout(next, 600);
      }
    } else {
      t.classList.add("miss");
      oddTile.classList.add("found");
      tilesNote.textContent = "Not that one. Back to round 1.";
      setTimeout(() => { round = 0; buildTiles(); }, 1400);
    }
  }
  buildTiles();

  // Step 5: watch a pattern on four pads, then repeat it
  const pads = Array.from(document.querySelectorAll(".pad"));
  const memoryGo = document.getElementById("memory-go");
  const memoryNote = document.getElementById("memory-note");
  const SEQ_LEN = 5;
  let seq = [], pos = 0, memoryDone = false;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  function flash(i, ms) {
    pads[i].classList.add("lit");
    return wait(ms).then(() => pads[i].classList.remove("lit"));
  }
  async function playSequence() {
    seq = [];
    for (let i = 0; i < SEQ_LEN; i++) {
      let n;
      do { n = Math.floor(Math.random() * 4); } while (i > 0 && n === seq[i - 1]);
      seq.push(n);
    }
    pos = 0;
    pads.forEach((p) => { p.disabled = true; p.classList.remove("miss"); });
    memoryGo.hidden = true;
    memoryNote.textContent = "Watch.";
    await wait(450);
    for (const i of seq) { await flash(i, 420); await wait(160); }
    memoryNote.textContent = "Your turn.";
    pads.forEach((p) => (p.disabled = false));
    pads[0].focus({ preventScroll: true });
  }
  pads.forEach((p) => {
    p.addEventListener("click", () => {
      if (memoryDone || p.disabled) return;
      const i = Number(p.dataset.i);
      flash(i, 180);
      if (i !== seq[pos]) {
        p.classList.add("miss");
        pads.forEach((q) => (q.disabled = true));
        memoryNote.textContent = "Wrong order. Watch again.";
        memoryGo.textContent = "Watch again";
        memoryGo.hidden = false;
        memoryGo.focus({ preventScroll: true });
        return;
      }
      pos++;
      memoryNote.textContent = `${pos} of ${SEQ_LEN}`;
      if (pos === SEQ_LEN) {
        memoryDone = true;
        pads.forEach((q) => (q.disabled = true));
        memoryNote.textContent = "Got it.";
        setTimeout(() => pads.forEach((q) => q.classList.add("lit")), 200);
        setTimeout(next, 700);
      }
    });
  });
  memoryGo.addEventListener("click", playSequence);

  // Reaction: three rounds, average under 380 ms. Pale flashes are fakes; tapping one restarts that round.
  const react = document.getElementById("react");
  const reactText = document.getElementById("react-text");
  const reactNote = document.getElementById("react-note");
  const splitEls = Array.from(document.querySelectorAll("#splits span"));
  const ROUNDS_R = 3, AVG_MS = 380, GUESS_MS = 100;
  let rState = "idle", rRound = 0, rTimes = [], rTimers = [], goAt = 0;
  const later = (fn, ms) => rTimers.push(setTimeout(fn, ms));
  function clearR() { rTimers.forEach(clearTimeout); rTimers = []; }
  function setBox(cls, text) { react.className = `react ${cls}`.trim(); reactText.textContent = text; }
  function markSplits() {
    splitEls.forEach((el, i) => {
      el.textContent = rTimes[i] ? `${rTimes[i]} ms` : "";
      el.classList.toggle("set", !!rTimes[i]);
      el.classList.toggle("on", i === rRound && rState !== "done");
    });
  }
  function startRound() {
    clearR();
    rState = "waiting";
    setBox("waiting", `Round ${rRound + 1}. Wait for gold`);
    reactNote.textContent = "";
    markSplits();
    let at = 900 + Math.random() * 1600;
    // Sometimes one or two pale fakes come first
    const fakes = Math.random() < 0.6 ? 1 + (Math.random() < 0.35 ? 1 : 0) : 0;
    for (let f = 0; f < fakes; f++) {
      later(() => { rState = "fake"; setBox("waiting fake", "Not yet"); }, at);
      later(() => { rState = "waiting"; setBox("waiting", `Round ${rRound + 1}. Wait for gold`); }, at + 380);
      at += 380 + 500 + Math.random() * 1100;
    }
    later(() => { rState = "now"; setBox("now", "Now!"); goAt = performance.now(); }, at);
  }
  function early(msg) {
    clearR();
    rState = "retry";
    setBox("early", `Tap to redo round ${rRound + 1}`);
    reactNote.textContent = msg;
  }
  function reactPress(e) {
    if (e) e.preventDefault();
    if (rState === "idle" || rState === "retry") { startRound(); return; }
    if (rState === "waiting") { early("Too soon. Wait for the gold."); return; }
    if (rState === "fake") { early("That was a fake."); return; }
    if (rState !== "now") return;
    const ms = Math.round(performance.now() - goAt);
    if (ms < GUESS_MS) { early("That was a guess. Wait for the gold."); return; }
    rTimes[rRound] = ms;
    rRound++;
    if (rRound < ROUNDS_R) {
      rState = "between";
      setBox("", `${ms} ms`);
      markSplits();
      later(startRound, 900);
      return;
    }
    const avg = Math.round(rTimes.reduce((x, y) => x + y, 0) / ROUNDS_R);
    rState = "done";
    markSplits();
    if (avg <= AVG_MS) {
      setBox("now", `${avg} ms`);
      react.disabled = true;
      reactNote.textContent = `Average ${avg} ms. Quick.`;
      setTimeout(next, 900);
    } else {
      setBox("", `${avg} ms`);
      reactNote.textContent = `Average ${avg} ms. Needs under ${AVG_MS}. Tap to go again.`;
      rRound = 0; rTimes = [];
      rState = "idle";
      setTimeout(markSplits, 1200);
    }
  }
  react.addEventListener("pointerdown", reactPress);
  react.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) reactPress(e); });
  react.addEventListener("click", (e) => e.preventDefault());

  // Step 7: draw a circle, scored by how even its radius is
  const draw = document.getElementById("draw");
  const dctx = draw.getContext("2d");
  const drawScore = document.getElementById("draw-score");
  const drawNote = document.getElementById("draw-note");
  const ROUND = 0.8;
  let pts = [], drawing = false, drawDone = false;
  function sizeDraw() {
    const r = draw.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    draw.width = Math.round(r.width * d); draw.height = Math.round(r.height * d);
    dctx.setTransform(d, 0, 0, d, 0, 0);
  }
  function drawPath(color, width) {
    dctx.strokeStyle = color; dctx.lineWidth = width; dctx.lineCap = "round"; dctx.lineJoin = "round";
    dctx.beginPath();
    pts.forEach((p, i) => (i ? dctx.lineTo(p.x, p.y) : dctx.moveTo(p.x, p.y)));
    dctx.stroke();
  }
  function localPoint(e) {
    const r = draw.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  function scoreCircle() {
    if (pts.length < 12) return { msg: "Draw a full circle." };
    let cx = 0, cy = 0;
    pts.forEach((p) => { cx += p.x; cy += p.y; });
    cx /= pts.length; cy /= pts.length;
    const radii = pts.map((p) => Math.hypot(p.x - cx, p.y - cy));
    const mean = radii.reduce((a, b) => a + b, 0) / radii.length;
    if (mean < 40) return { msg: "Bigger. Use the whole box." };
    // How far around the center the stroke goes
    let sweep = 0;
    for (let i = 1; i < pts.length; i++) {
      let d = Math.atan2(pts[i].y - cy, pts[i].x - cx) - Math.atan2(pts[i - 1].y - cy, pts[i - 1].x - cx);
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      sweep += d;
    }
    const gap = Math.hypot(pts[0].x - pts[pts.length - 1].x, pts[0].y - pts[pts.length - 1].y);
    if (Math.abs(sweep) < 2 * Math.PI * 0.9 || gap > mean * 0.6) return { msg: "Close the loop." };
    const sd = Math.sqrt(radii.reduce((a, r) => a + (r - mean) ** 2, 0) / radii.length);
    return { score: Math.max(0, 1 - (sd / mean) * 3), cx, cy, mean };
  }
  draw.addEventListener("pointerdown", (e) => {
    if (drawDone) return;
    e.preventDefault();
    draw.setPointerCapture(e.pointerId);
    sizeDraw();
    drawing = true;
    pts = [localPoint(e)];
    drawScore.className = "sketch-score";
    drawScore.textContent = "";
    drawNote.textContent = "";
  });
  draw.addEventListener("pointermove", (e) => {
    if (!drawing) return;
    const p = localPoint(e), q = pts[pts.length - 1];
    if (Math.hypot(p.x - q.x, p.y - q.y) < 2) return;
    pts.push(p);
    dctx.clearRect(0, 0, draw.width, draw.height);
    drawPath("#e9dcb8", 4);
  });
  function endDraw() {
    if (!drawing) return;
    drawing = false;
    const res = scoreCircle();
    if (res.msg) { drawNote.textContent = res.msg; return; }
    const pct = Math.round(res.score * 100);
    drawScore.className = "sketch-score big";
    drawScore.textContent = `${pct}%`;
    dctx.clearRect(0, 0, draw.width, draw.height);
    // Show the perfect circle it was trying to be
    dctx.strokeStyle = "rgba(185,151,91,0.5)"; dctx.lineWidth = 2; dctx.setLineDash([6, 8]);
    dctx.beginPath(); dctx.arc(res.cx, res.cy, res.mean, 0, Math.PI * 2); dctx.stroke();
    dctx.setLineDash([]);
    drawPath(res.score >= ROUND ? "#b9975b" : "#e9dcb8", 4);
    if (res.score >= ROUND) {
      drawDone = true;
      drawNote.textContent = "Round enough.";
      setTimeout(next, 900);
    } else {
      drawNote.textContent = `Needs ${Math.round(ROUND * 100)}%. Try again.`;
    }
  }
  draw.addEventListener("pointerup", endDraw);
  draw.addEventListener("pointercancel", endDraw);

  // Step 8: press and hold until the ring closes. The whole screen charges up while you hold.
  const hold = document.getElementById("hold");
  const ring = hold.querySelector(".ring");
  const RING = 2 * Math.PI * 54;
  const label = hold.querySelector(".label");
  const HOLD_MS = 1600;
  let holdStart = null, raf = null, held = false;
  const fx = document.getElementById("fx");
  const fctx = fx.getContext("2d");
  let sparks = [], waves = [], holdK = 0, fxRaf = null, flashA = 0;
  function holdCenter() {
    const r = hold.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  function fxLoop() {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    if (fx.width !== Math.round(innerWidth * d)) { fx.width = Math.round(innerWidth * d); fx.height = Math.round(innerHeight * d); }
    fctx.setTransform(d, 0, 0, d, 0, 0);
    fctx.clearRect(0, 0, innerWidth, innerHeight);
    const c = holdCenter(), far = Math.hypot(innerWidth, innerHeight);
    // A gold glow that grows out from the button
    if (holdK > 0) {
      const g = fctx.createRadialGradient(c.x, c.y, 40, c.x, c.y, 80 + far * 0.6 * holdK);
      g.addColorStop(0, `rgba(185,151,91,${0.38 * holdK})`);
      g.addColorStop(1, "rgba(185,151,91,0)");
      fctx.fillStyle = g;
      fctx.fillRect(0, 0, innerWidth, innerHeight);
    }
    // While holding, sparks stream in from the edges, faster as the ring fills
    if (holdStart !== null) {
      const n = 1 + Math.floor(holdK * 7);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, dist = far * (0.45 + Math.random() * 0.25);
        sparks.push({ x: c.x + Math.cos(a) * dist, y: c.y + Math.sin(a) * dist, a, v: 4 + holdK * 10, life: 1, out: false });
      }
    }
    fctx.lineCap = "round";
    sparks = sparks.filter((s) => {
      const dir = s.out ? 1 : -1;
      const vx = Math.cos(s.a) * s.v * dir, vy = Math.sin(s.a) * s.v * dir;
      s.x += vx; s.y += vy;
      if (!s.out) {
        if (Math.hypot(s.x - c.x, s.y - c.y) < 66) return false; // absorbed by the ring
        s.v *= 1.03;
      } else {
        s.v *= 0.95; s.life -= 0.022;
      }
      if (holdStart === null && !s.out && !held) s.life -= 0.06; // let go: the sparks die out
      if (s.life <= 0) return false;
      fctx.strokeStyle = `rgba(233,220,184,${0.75 * s.life})`;
      fctx.lineWidth = s.out ? 2.5 : 1.6;
      fctx.beginPath();
      fctx.moveTo(s.x, s.y);
      fctx.lineTo(s.x - vx * 3, s.y - vy * 3);
      fctx.stroke();
      return true;
    });
    // Shockwaves and a flash when it completes
    waves = waves.filter((w) => {
      w.r += (far - w.r) * 0.06 + 6;
      w.life -= 0.018;
      if (w.life <= 0) return false;
      fctx.strokeStyle = `rgba(185,151,91,${w.life})`;
      fctx.lineWidth = 2 + 10 * w.life;
      fctx.beginPath(); fctx.arc(c.x, c.y, w.r, 0, Math.PI * 2); fctx.stroke();
      return true;
    });
    if (flashA > 0) {
      fctx.fillStyle = `rgba(233,220,184,${flashA})`;
      fctx.fillRect(0, 0, innerWidth, innerHeight);
      flashA = Math.max(0, flashA - 0.03);
    }
    if (held && !sparks.length && !waves.length && flashA === 0) holdK = Math.max(0, holdK - 0.04);
    if (holdStart !== null || sparks.length || waves.length || flashA > 0 || holdK > 0) {
      fxRaf = requestAnimationFrame(fxLoop);
    } else {
      fxRaf = null;
      fctx.clearRect(0, 0, innerWidth, innerHeight);
    }
  }
  function runFx() { if (!reduced && fxRaf === null) fxRaf = requestAnimationFrame(fxLoop); }
  function burst() {
    const c = holdCenter();
    for (let i = 0; i < 90; i++) {
      const a = Math.random() * Math.PI * 2;
      sparks.push({ x: c.x + Math.cos(a) * 60, y: c.y + Math.sin(a) * 60, a, v: 8 + Math.random() * 16, life: 1, out: true });
    }
    waves.push({ r: 66, life: 1 }, { r: 30, life: 0.7 });
    flashA = 0.35;
    if (navigator.vibrate) { try { navigator.vibrate(30); } catch (e) {} }
    runFx();
  }
  function tick(t) {
    const k = Math.min(1, (t - holdStart) / HOLD_MS);
    ring.style.strokeDashoffset = String(RING * (1 - k));
    holdK = k;
    if (k >= 1) {
      held = true;
      holdStart = null;
      document.body.classList.remove("charging");
      burst();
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
    document.body.classList.add("charging");
    raf = requestAnimationFrame(tick);
    runFx();
  }
  function letGo() {
    if (held || holdStart === null) return;
    cancelAnimationFrame(raf);
    holdStart = null;
    hold.classList.remove("pressing");
    document.body.classList.remove("charging");
    // let go early and the ring unwinds
    const from = parseFloat(ring.style.strokeDashoffset || RING), t0 = performance.now();
    (function unwind(t) {
      const k = Math.min(1, (t - t0) / 300);
      ring.style.strokeDashoffset = String(from + (RING - from) * k);
      holdK = 1 - (from + (RING - from) * k) / RING;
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
