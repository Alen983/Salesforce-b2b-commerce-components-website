/* ============================================================
   Shared behaviour — used by every page
   scroll reveal · pointer spotlight · cursor ripple
   ============================================================ */

/* ---------- Scroll reveal ---------- */
const allCards = Array.from(document.querySelectorAll(".card"));

const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const idx = Array.from(el.parentElement.children).indexOf(el);
      el.style.setProperty("--d", `${(idx % 5) * 70}ms`);
      el.classList.add("in");
      io.unobserve(el);
    });
  },
  { threshold: 0.1 }
);
allCards.forEach((el) => io.observe(el));

/* ---------- Pointer spotlight on cards ---------- */
let px = -999;
let py = -999;
let queued = false;

function paintSpotlight() {
  queued = false;
  const vh = window.innerHeight;
  for (const card of allCards) {
    const r = card.getBoundingClientRect();
    if (r.bottom < -200 || r.top > vh + 200) continue;
    card.style.setProperty("--mx", `${px - r.left}px`);
    card.style.setProperty("--my", `${py - r.top}px`);
  }
}

function queuePaint() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(paintSpotlight);
  }
}

window.addEventListener(
  "pointermove",
  (e) => {
    px = e.clientX;
    py = e.clientY;
    queuePaint();
  },
  { passive: true }
);

window.addEventListener(
  "scroll",
  () => {
    if (px > -900) queuePaint();
  },
  { passive: true }
);

/* ---------- Cursor ripple — smooth follower + water rings ---------- */
(function ripple() {
  const canvas = document.getElementById("ripple");
  if (!canvas || window.matchMedia("(pointer: coarse)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = canvas.getContext("2d");
  const ORANGE = "255,111,15";
  let W = 0;
  let H = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  const rings = [];
  const mouse = { x: W / 2, y: H / 2, seen: false };
  const follow = { x: W / 2, y: H / 2, r: 11, targetR: 11 };
  let last = { x: -999, y: -999 };
  let lastT = performance.now();

  function spawn(x, y, max, a) {
    rings.push({ x, y, r: 2, max, a });
    if (rings.length > 40) rings.shift();
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      const now = performance.now();
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!mouse.seen) {
        mouse.seen = true;
        follow.x = e.clientX;
        follow.y = e.clientY;
      }
      const dist = Math.hypot(e.clientX - last.x, e.clientY - last.y);
      if (dist > 26) {
        const speed = dist / Math.max(now - lastT, 1);
        spawn(e.clientX, e.clientY, 70 + Math.min(speed * 38, 90), 0.6);
        last = { x: e.clientX, y: e.clientY };
        lastT = now;
      }
    },
    { passive: true }
  );

  window.addEventListener("pointerdown", (e) => {
    spawn(e.clientX, e.clientY, 190, 0.95);
    setTimeout(() => spawn(e.clientX, e.clientY, 130, 0.75), 90);
    setTimeout(() => spawn(e.clientX, e.clientY, 80, 0.55), 180);
  });

  document.addEventListener("pointerover", (e) => {
    const hot = e.target.closest && e.target.closest("[role='button'], a, button");
    follow.targetR = hot ? 28 : 11;
  });

  document.addEventListener("pointerleave", () => {
    mouse.seen = false;
  });

  function frame() {
    ctx.clearRect(0, 0, W, H);

    if (mouse.seen) {
      follow.x += (mouse.x - follow.x) * 0.2;
      follow.y += (mouse.y - follow.y) * 0.2;
      follow.r += (follow.targetR - follow.r) * 0.16;

      ctx.lineWidth = 1.6;
      ctx.strokeStyle = `rgba(${ORANGE},1)`;
      ctx.beginPath();
      ctx.arc(follow.x, follow.y, follow.r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = `rgba(${ORANGE},1)`;
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = rings.length - 1; i >= 0; i--) {
      const g = rings[i];
      g.r += (g.max - g.r) * 0.055 + 0.35;
      g.a *= 0.945;
      if (g.a < 0.012) {
        rings.splice(i, 1);
        continue;
      }
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = `rgba(${ORANGE},${g.a})`;
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${ORANGE},${g.a * 0.5})`;
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r * 0.62, 0, Math.PI * 2);
      ctx.stroke();
    }

    requestAnimationFrame(frame);
  }
  frame();
})();
