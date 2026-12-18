// A cover over the page. Drag (or move) across it to wipe it away.
(function () {
  const canvas = document.getElementById("cover");
  const button = document.getElementById("reveal");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const COVER = getComputedStyle(document.documentElement).getPropertyValue("--cover").trim() || "#1d2b45";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let dpr = 1, last = null, strokes = 0, done = false;

  function paint() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = COVER;
    ctx.fillRect(0, 0, innerWidth, innerHeight);
    ctx.fillStyle = "rgba(201, 210, 227, 0.55)";
    ctx.font = "italic 20px 'Instrument Serif', Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("wipe to uncover", innerWidth / 2, innerHeight - 40);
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
    if (++strokes % 15 === 0) check();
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

  function check() { if (!done && cleared() > 0.4) finish(); }

  function finish() {
    if (done) return;
    done = true;
    canvas.classList.add("gone");
    button.classList.add("gone");
  }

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

  if (reduced) { finish(); return; }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (strokes === 0) paint(); });
  paint();
})();
