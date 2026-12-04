/* ============================================================
   Helpers
   ============================================================ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;
const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const scrollState = { y: 0, vh: innerHeight };
const scrollHooks = [];
let scrollQueued = false;

function onScroll() {
  if (scrollQueued) return;
  scrollQueued = true;
  requestAnimationFrame(() => {
    scrollQueued = false;
    scrollState.y = scrollY;
    scrollState.vh = innerHeight;
    scrollHooks.forEach((fn) => fn(scrollState));
  });
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);

/* ============================================================
   Progress bar
   ============================================================ */
const bar = $("#progress");
if (bar) {
  scrollHooks.push(({ y, vh }) => {
    const max = document.documentElement.scrollHeight - vh;
    bar.style.transform = `scaleX(${max > 0 ? clamp(y / max, 0, 1) : 0})`;
  });
}

/* ============================================================
   Scroll reveal
   ============================================================ */
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  },
  { threshold: 0.12 }
);
function observeReveals(root = document) {
  $$(".rv", root).forEach((el) => io.observe(el));
}

/* ============================================================
   Modal
   ============================================================ */
const modal = $("#modal");
let lastFocus = null;

function openModal(c, section, trigger) {
  if (!modal) return;
  lastFocus = trigger || null;
  const all = SECTIONS.flatMap((s) => s.items);
  const no = all.findIndex((x) => x.id === c.id) + 1;
  const si = SECTIONS.indexOf(section) + 1;
  $("#m-no").textContent = `#${String(no).padStart(3, "0")}`;
  $("#m-date").textContent = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  $("#m-kicker").textContent = `Chapter 0${si} · ${section.title.replace(/\.$/, "")}`;
  $("#m-title").textContent = c.name;
  $("#m-id").textContent = c.id;
  $("#m-body").textContent = c.detail;
  $("#m-drop").textContent = c.drop;
  $("#m-backed").textContent = c.backed;
  $("#m-search").textContent = `“${c.name}”`;
  modal.hidden = false;
  document.body.classList.add("modal-open");
  $(".sheet-close", modal).focus();
}

function closeModal() {
  modal.hidden = true;
  document.body.classList.remove("modal-open");
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
}

if (modal) {
  $$("[data-close]", modal).forEach((el) => el.addEventListener("click", closeModal));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });
}

/* ============================================================
   Component rows + ticker
   ============================================================ */
if (typeof SECTIONS !== "undefined") {
  $$("[data-sec]").forEach((box) => {
    const s = SECTIONS.find((x) => x.id === box.dataset.sec);
    if (!s) return;
    s.items.forEach((c, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "row rv";
      b.style.setProperty("--d", `${i * 60}ms`);
      b.setAttribute("aria-label", `${c.name} — open details`);
      b.innerHTML = `<span class="r-n">${String(i + 1).padStart(2, "0")}</span>
        <span class="r-name">${c.name}</span>
        <span class="r-tease">${c.teaser}</span>
        <span class="r-arr" aria-hidden="true">↗</span>`;
      b.addEventListener("click", () => openModal(c, s, b));
      box.appendChild(b);
    });
  });

  const ticker = $("#ticker");
  if (ticker) {
    const names = SECTIONS.flatMap((s) => s.items.map((c) => c.name));
    const html = names.map((n) => `<span>${n}</span>`).join("");
    ticker.innerHTML = html + html;
  }
}
observeReveals();

/* ============================================================
   Manifesto — words light up with scroll
   ============================================================ */
(function manifesto() {
  const el = $("#manifesto-text");
  if (!el) return;
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(" ");
  const spans = $$(".w", el);
  scrollHooks.push(({ vh }) => {
    const r = el.getBoundingClientRect();
    const p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.25), 0, 1);
    const on = Math.round(p * spans.length);
    spans.forEach((s, i) => s.classList.toggle("on", i < on));
  });
})();

/* ============================================================
   How it works — line fills as you scroll
   ============================================================ */
(function flow() {
  const el = $("#flow");
  if (!el) return;
  const nodes = $$(".node", el);
  scrollHooks.push(({ vh }) => {
    const r = el.getBoundingClientRect();
    const p = clamp((vh * 0.85 - r.top) / (vh * 0.55), 0, 1);
    el.style.setProperty("--p", p.toFixed(3));
    nodes.forEach((n, i) => n.classList.toggle("on", p > i / nodes.length + 0.04));
  });
})();

/* ============================================================
   Hero — interactive particle sphere
   ============================================================ */
(function orb() {
  const cv = $("#orb");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  const small = coarse || innerWidth < 700;
  const N = small ? 900 : 1900;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const pts = [];
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = golden * i;
    pts.push({ x: Math.cos(t) * r, y, z: Math.sin(t) * r, ox: 0, oy: 0, vx: 0, vy: 0 });
  }

  let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, R = 0, visible = true;
  const m = { x: -9999, y: -9999, on: false };
  let spin = 0, lx = 0, ly = 0, scrollP = 0;

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth;
    H = cv.clientHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (W < 700) {
      cx = W * 0.5;
      cy = H * 0.4;
      R = Math.min(W * 0.46, H * 0.3);
    } else {
      cx = W * 0.66;
      cy = H * 0.5;
      R = Math.min(W * 0.34, H * 0.6);
    }
  }
  resize();
  addEventListener("resize", resize);

  addEventListener(
    "pointermove",
    (e) => {
      const r = cv.getBoundingClientRect();
      m.x = e.clientX - r.left;
      m.y = e.clientY - r.top;
      m.on = m.y > -100 && m.y < H + 100;
    },
    { passive: true }
  );
  addEventListener("pointerleave", () => (m.on = false));

  new IntersectionObserver((e) => (visible = e[0].isIntersecting)).observe(cv);

  scrollHooks.push(({ y, vh }) => {
    scrollP = clamp(y / (vh * 0.9), 0, 1);
  });

  const REP = 150;
  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    ctx.clearRect(0, 0, W, H);

    const tY = m.on ? ((m.x - cx) / W) * 1.1 : 0;
    const tX = m.on ? ((m.y - cy) / H) * 0.7 : 0;
    lx += (tY - lx) * 0.05;
    ly += (tX - ly) * 0.05;
    if (!reduce) spin += 0.0024;
    const yaw = spin + lx;
    const pitch = 0.28 + ly;
    const cyw = Math.cos(yaw), syw = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const sc = 1 + scrollP * 0.55;
    const fade = 1 - scrollP * 0.85;

    ctx.fillStyle = "#fff";
    for (let i = 0; i < N; i++) {
      const p = pts[i];
      const x1 = p.x * cyw + p.z * syw;
      const z1 = -p.x * syw + p.z * cyw;
      const y2 = p.y * cp - z1 * sp;
      const z2 = p.y * sp + z1 * cp;
      const px = cx + x1 * R * sc + p.ox;
      const py = cy + y2 * R * sc + p.oy;
      const depth = (z2 + 1) / 2;

      let near = 0;
      if (m.on) {
        const dx = px - m.x, dy = py - m.y;
        const d = Math.hypot(dx, dy);
        if (d < REP) {
          near = 1 - d / REP;
          const f = near * near * 5;
          p.vx += (dx / (d + 0.01)) * f;
          p.vy += (dy / (d + 0.01)) * f;
        }
      }
      p.vx += -p.ox * 0.06;
      p.vy += -p.oy * 0.06;
      p.vx *= 0.86;
      p.vy *= 0.86;
      p.ox += p.vx;
      p.oy += p.vy;

      const s = 0.9 + depth * 1.9 + near * 1.6;
      ctx.globalAlpha = clamp((0.1 + depth * 0.75 + near * 0.5) * fade, 0, 1);
      ctx.fillRect(px - s / 2, py - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
  }
  frame();
})();

/* ============================================================
   Component universe — interactive constellation
   ============================================================ */
(function universe() {
  const cv = $("#uni");
  if (!cv || typeof SECTIONS === "undefined") return;
  const ctx = cv.getContext("2d");
  const legend = $("#uni-legend");

  let W = 0, H = 0, dpr = 1, visible = true;
  const m = { x: -9999, y: -9999 };
  let legendActive = -1;
  let hoverNode = null;
  let hoverHub = -1;

  const hubs = SECTIONS.map((s, i) => ({ s, i, x: 0, y: 0, r: 0 }));
  const nodes = [];
  SECTIONS.forEach((s, si) => {
    s.items.forEach((c, ii) => {
      nodes.push({
        c, s, si, ii,
        n: s.items.length,
        x: 0, y: 0,
        seed: Math.random() * 6.28,
        h: 0,
      });
    });
  });

  const layoutWide = [
    [0.17, 0.34], // credit
    [0.34, 0.78], // cancel
    [0.5, 0.26], // recurring
    [0.82, 0.5], // contracts
    [0.6, 0.8], // catalog
  ];
  const layoutTall = [
    [0.3, 0.25],
    [0.72, 0.37],
    [0.3, 0.5],
    [0.62, 0.68],
    [0.3, 0.88],
  ];

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth;
    H = cv.clientHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const lay = W < 700 ? layoutTall : layoutWide;
    const k = clamp(W / 1100, 0.55, 1.1);
    hubs.forEach((h, i) => {
      h.x = lay[i][0] * W;
      h.y = lay[i][1] * H;
      h.r = (h.s.items.length <= 2 ? 72 : h.s.items.length <= 6 ? 118 : 160) * k;
    });
  }
  resize();
  addEventListener("resize", resize);

  if (legend) {
    legend.innerHTML = SECTIONS.map(
      (s, i) => `<button type="button" data-i="${i}">0${i + 1} ${s.tag}</button>`
    ).join("");
    $$("button", legend).forEach((b) => {
      const i = +b.dataset.i;
      b.addEventListener("mouseenter", () => (legendActive = i));
      b.addEventListener("focus", () => (legendActive = i));
      b.addEventListener("mouseleave", () => (legendActive = -1));
      b.addEventListener("blur", () => (legendActive = -1));
      b.addEventListener("click", () => {
        const t = document.getElementById(SECTIONS[i].id);
        if (t) t.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      });
    });
  }

  cv.addEventListener("pointermove", (e) => {
    const r = cv.getBoundingClientRect();
    m.x = e.clientX - r.left;
    m.y = e.clientY - r.top;
  });
  cv.addEventListener("pointerleave", () => {
    m.x = m.y = -9999;
  });
  cv.addEventListener("click", (e) => {
    const r = cv.getBoundingClientRect();
    m.x = e.clientX - r.left;
    m.y = e.clientY - r.top;
    pick();
    if (hoverNode) openModal(hoverNode.c, hoverNode.s, null);
  });

  new IntersectionObserver((e) => (visible = e[0].isIntersecting)).observe(cv);

  function pick() {
    hoverNode = null;
    hoverHub = -1;
    let best = 26;
    for (const n of nodes) {
      const d = Math.hypot(n.x - m.x, n.y - m.y);
      if (d < best) {
        best = d;
        hoverNode = n;
      }
    }
    if (!hoverNode) {
      for (const h of hubs) {
        if (Math.hypot(h.x - m.x, h.y - m.y) < h.r + 10) hoverHub = h.i;
      }
    }
  }

  const LH = 26;
  const PAD = 10;
  function pill(x, y, w, h, fill, stroke) {
    const r = h / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Labels are drawn last, on solid pills, pushed apart so they never overlap.
  function drawLabels(active) {
    const items = [];
    hubs.forEach((h) => {
      const text = `0${h.i + 1} ${h.s.tag.toUpperCase()}`;
      ctx.font = "700 11px 'Space Mono', monospace";
      const w = ctx.measureText(text).width + PAD * 2;
      items.push({
        kind: "hub", text, w, h: LH, fixed: true,
        x: clamp(h.x - w / 2, 6, W - w - 6),
        y: clamp(h.y - 24 - LH, 6, H - LH - 6),
        ax: h.x, ay: h.y,
        alpha: active < 0 || h.i === active ? 1 : 0.25,
      });
    });

    const list = hoverNode ? [hoverNode] : active >= 0 ? nodes.filter((n) => n.si === active) : [];
    list.forEach((n) => {
      const hov = n === hoverNode;
      ctx.font = `${hov ? 700 : 500} ${hov ? 14 : 13}px 'Space Grotesk', sans-serif`;
      const w = ctx.measureText(n.c.name).width + PAD * 2;
      const side = n.x >= hubs[n.si].x ? 1 : -1;
      const off = (n.c.big ? 7 : 5) + 16;
      items.push({
        kind: "node", hov, text: n.c.name, w, h: LH, fixed: hov,
        x: clamp(side > 0 ? n.x + off : n.x - off - w, 6, W - w - 6),
        y: clamp(n.y - LH / 2, 6, H - LH - 6),
        ax: n.x, ay: n.y, alpha: 1,
      });
    });

    for (let pass = 0; pass < 10; pass++) {
      for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
          const a = items[i], b = items[j];
          const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
          const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + 4;
          if (ox <= 0 || oy <= 0) continue;
          const dir = b.y + b.h / 2 >= a.y + a.h / 2 ? 1 : -1;
          if (!b.fixed && !a.fixed) {
            b.y += (oy / 2) * dir;
            a.y -= (oy / 2) * dir;
          } else if (!b.fixed) {
            b.y += oy * dir;
          } else if (!a.fixed) {
            a.y -= oy * dir;
          }
          a.y = clamp(a.y, 6, H - LH - 6);
          b.y = clamp(b.y, 6, H - LH - 6);
        }
      }
    }

    items.forEach((it) => {
      ctx.globalAlpha = it.alpha;
      if (it.kind === "node") {
        const cy = it.y + it.h / 2;
        const ex = it.ax < it.x ? it.x : it.x + it.w;
        ctx.strokeStyle = "rgba(255,255,255,0.4)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(it.ax, it.ay);
        ctx.lineTo(ex, cy);
        ctx.stroke();
      }
      const solid = it.kind === "node" && it.hov;
      pill(it.x, it.y, it.w, it.h, solid ? "#f1f1ec" : "rgba(0,0,0,0.92)", solid ? "#f1f1ec" : "rgba(255,255,255,0.55)");
      ctx.fillStyle = solid ? "#000" : "#fff";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.font =
        it.kind === "hub"
          ? "700 11px 'Space Mono', monospace"
          : `${it.hov ? 700 : 500} ${it.hov ? 14 : 13}px 'Space Grotesk', sans-serif`;
      ctx.fillText(it.text, it.x + PAD, it.y + it.h / 2 + 0.5);
    });
    ctx.globalAlpha = 1;
    ctx.textBaseline = "alphabetic";
  }
  function frame(t) {
    requestAnimationFrame(frame);
    if (!visible) return;
    ctx.clearRect(0, 0, W, H);

    // targets
    for (const n of nodes) {
      const h = hubs[n.si];
      const spread = n.n <= 2 ? 0.85 : 0.6 + (n.ii % 3) * 0.22;
      const ang = (n.ii / n.n) * Math.PI * 2 + n.si * 0.9;
      let bx = h.x + Math.cos(ang) * h.r * spread;
      let by = h.y + Math.sin(ang) * h.r * spread;
      if (!reduce) {
        bx += Math.sin(t * 0.0007 + n.seed) * 8;
        by += Math.cos(t * 0.0006 + n.seed * 1.3) * 8;
      }
      const dx = m.x - bx, dy = m.y - by;
      const d = Math.hypot(dx, dy);
      if (d < 190) {
        const k = (1 - d / 190) * 0.16;
        bx += dx * k;
        by += dy * k;
      }
      n.x += (bx - n.x || 0) * 0.14;
      n.y += (by - n.y || 0) * 0.14;
      if (!n.init) {
        n.x = bx;
        n.y = by;
        n.init = true;
      }
    }
    pick();
    cv.style.cursor = hoverNode ? "pointer" : "crosshair";

    const active = hoverNode ? hoverNode.si : legendActive >= 0 ? legendActive : hoverHub;
    const dim = (si) => (active < 0 ? 1 : si === active ? 1 : 0.14);

    // hub chain
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 6]);
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.beginPath();
    hubs.forEach((h, i) => (i ? ctx.lineTo(h.x, h.y) : ctx.moveTo(h.x, h.y)));
    ctx.stroke();
    ctx.setLineDash([]);

    // spokes
    for (const n of nodes) {
      const h = hubs[n.si];
      ctx.strokeStyle = `rgba(255,255,255,${0.32 * dim(n.si)})`;
      ctx.beginPath();
      ctx.moveTo(h.x, h.y);
      ctx.lineTo(n.x, n.y);
      ctx.stroke();
    }

    // hubs
    ctx.textBaseline = "alphabetic";
    for (const h of hubs) {
      const a = dim(h.i);
      ctx.globalAlpha = a;
      ctx.strokeStyle = "#fff";
      ctx.beginPath();
      ctx.arc(h.x, h.y, 16 + (active === h.i ? 6 : 0), 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(h.x, h.y, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // nodes
    for (const n of nodes) {
      n.h += ((n === hoverNode ? 1 : 0) - n.h) * 0.2;
      const a = dim(n.si);
      ctx.globalAlpha = a;
      const r = (n.c.big ? 7 : 5) + n.h * 5;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fill();
      if (n.h > 0.05) {
        ctx.strokeStyle = "#fff";
        ctx.beginPath();
        ctx.arc(n.x, n.y, r + 7 + n.h * 4, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    drawLabels(active);
  }
  requestAnimationFrame(frame);
})();

/* ============================================================
   Demos
   ============================================================ */
function setVerdict(el, text, bad) {
  el.textContent = text;
  el.classList.toggle("bad", !!bad);
  el.classList.remove("pop");
  void el.offsetWidth;
  el.classList.add("pop");
}

/* credit */
(function creditDemo() {
  const input = $("#credit-amt");
  if (!input) return;
  const LIMIT = 50000, USED = 22000, AVAIL = LIMIT - USED;
  const out = $("#credit-amt-out");
  const kv = $("#credit-kv");
  const used = $("#credit-used");
  const order = $("#credit-order");
  const verdict = $("#credit-verdict");

  function render() {
    const amt = +input.value;
    out.textContent = money(amt);
    const ok = amt <= AVAIL;
    used.style.setProperty("--w", `${(USED / LIMIT) * 100}%`);
    order.style.setProperty("--w", `${(Math.min(amt, AVAIL + 2000) / LIMIT) * 100}%`);
    kv.innerHTML = `
      <div><dt>Credit limit</dt><dd>${money(LIMIT)}</dd></div>
      <div><dt>Used</dt><dd>${money(USED)}</dd></div>
      <div><dt>Available</dt><dd>${money(AVAIL)}</dd></div>
      <div><dt>After this order</dt><dd>${money(Math.max(AVAIL - amt, 0))}</dd></div>`;
    setVerdict(
      verdict,
      ok
        ? `✓ Within credit limit — ${money(AVAIL - amt)} would remain.`
        : `✕ Exceeds available credit by ${money(amt - AVAIL)} — checkout is blocked.`,
      !ok
    );
  }
  input.addEventListener("input", render);
  render();
})();

/* cancellation */
(function cancelDemo() {
  const status = $("#cancel-status");
  if (!status) return;
  const reason = $("#cancel-reason");
  const go = $("#cancel-go");
  const actions = $("#cancel-actions");
  const verdict = $("#cancel-verdict");
  const steps = $$("#cancel-steps li");
  const AMOUNT = 18500;

  function reset() {
    steps.forEach((s) => s.classList.remove("on", "fail"));
    actions.innerHTML = "";
    actions.appendChild(go);
    verdict.className = "verdict";
    const ok = status.value !== "Shipped";
    verdict.textContent = ok
      ? "Eligible — the buyer can request a cancellation."
      : "Not eligible — this order has already shipped.";
    verdict.classList.toggle("bad", !ok);
  }

  function mark(n, cls = "on") {
    steps.forEach((s, i) => {
      s.classList.remove("on", "fail");
      if (i + 1 < n) s.classList.add("on");
    });
    steps[n - 1].classList.add(cls);
  }

  status.addEventListener("change", reset);
  reason.addEventListener("change", reset);

  go.addEventListener("click", () => {
    if (status.value === "Shipped") {
      mark(1, "fail");
      setVerdict(verdict, "✕ Request blocked — shipped orders can’t be cancelled.", true);
      return;
    }
    mark(1);
    setVerdict(verdict, `Case 00012345 created — “${reason.value}”. Awaiting admin decision.`, false);
    actions.innerHTML = "";
    const ap = document.createElement("button");
    ap.className = "btn";
    ap.type = "button";
    ap.textContent = "Approve";
    const rj = document.createElement("button");
    rj.className = "btn ghost";
    rj.type = "button";
    rj.textContent = "Reject";
    actions.append(ap, rj);
    mark(2);
    ap.addEventListener("click", () => {
      mark(3);
      actions.innerHTML = "";
      actions.appendChild(go);
      setVerdict(verdict, `✓ Approved — ${money(AMOUNT)} of PO credit restored by the flow.`, false);
    });
    rj.addEventListener("click", () => {
      steps.forEach((s) => s.classList.remove("on", "fail"));
      steps[0].classList.add("on");
      steps[1].classList.add("fail");
      actions.innerHTML = "";
      actions.appendChild(go);
      setVerdict(verdict, "✕ Rejected — the buyer is notified with the rejection reason.", true);
    });
  });
  reset();
})();

/* recurring */
(function recurDemo() {
  const seg = $("#recur-seg");
  if (!seg) return;
  const wrap = $("#recur-dates");
  const verdict = $("#recur-verdict");
  const fmt = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const day = (d) => d.toLocaleDateString("en-US", { weekday: "short" });

  function render(days) {
    const base = new Date();
    wrap.innerHTML = "";
    for (let i = 1; i <= 4; i++) {
      const d = new Date(base);
      d.setDate(d.getDate() + days * i);
      const el = document.createElement("div");
      el.style.setProperty("--k", i);
      el.innerHTML = `<small>${i === 1 ? "Next" : "Then"} · ${day(d)}</small><b>${fmt(d)}</b>`;
      wrap.appendChild(el);
    }
    setVerdict(verdict, `↻ Repeats every ${days} days — the next four deliveries are scheduled.`, false);
  }

  $$("button", seg).forEach((b) =>
    b.addEventListener("click", () => {
      $$("button", seg).forEach((x) => x.setAttribute("aria-checked", x === b));
      render(+b.dataset.d);
    })
  );
  render(30);
})();

/* contracts */
(function contractDemo() {
  const input = $("#contract-qty");
  if (!input) return;
  const out = $("#contract-qty-out");
  const kv = $("#contract-kv");
  const verdict = $("#contract-verdict");
  const LIST = 120;
  const tiers = [
    [500, 0.15],
    [200, 0.12],
    [50, 0.08],
    [1, 0],
  ];

  function render() {
    const q = +input.value;
    out.textContent = `${q} unit${q === 1 ? "" : "s"}`;
    const pct = tiers.find(([min]) => q >= min)[1];
    const unit = LIST * (1 - pct);
    kv.innerHTML = `
      <div><dt>List price</dt><dd>${money(LIST)}</dd></div>
      <div><dt>Contract price</dt><dd>${money(unit)}</dd></div>
      <div><dt>Discount</dt><dd>${Math.round(pct * 100)}%</dd></div>
      <div><dt>Order total</dt><dd>${money(unit * q)}</dd></div>`;
    setVerdict(
      verdict,
      pct
        ? `✓ Negotiated price applied — you save ${money(LIST * pct * q)} on this order.`
        : "List price applies — order 50+ units to unlock the contract discount.",
      !pct
    );
  }
  input.addEventListener("input", render);
  render();
})();

/* tiers */
(function tierDemo() {
  const input = $("#tier-spend");
  if (!input) return;
  const out = $("#tier-out");
  const cells = $$("#tier-cells div");
  const bar = $("#tier-bar");
  const verdict = $("#tier-verdict");
  const T = [
    { name: "Basic", at: 0, pct: 0.05 },
    { name: "Premium", at: 100000, pct: 0.1 },
    { name: "Elite", at: 250000, pct: 0.15 },
  ];

  function render() {
    const s = +input.value;
    out.textContent = money(s);
    let ti = 0;
    T.forEach((t, i) => {
      if (s >= t.at) ti = i;
    });
    cells.forEach((c, i) => c.classList.toggle("on", i === ti));
    const next = T[ti + 1];
    const from = T[ti].at;
    const p = next ? (s - from) / (next.at - from) : 1;
    bar.style.setProperty("--w", `${clamp(p, 0.02, 1) * 100}%`);
    const saved = s * T[ti].pct;
    setVerdict(
      verdict,
      next
        ? `${T[ti].name} · ${money(saved)} saved so far — ${money(next.at - s)} more to reach ${next.name}.`
        : `${T[ti].name} · ${money(saved)} saved — top tier unlocked.`,
      false
    );
  }
  input.addEventListener("input", render);
  render();
})();

/* ============================================================
   Copy command
   ============================================================ */
(function copy() {
  const btn = $("#copy");
  if (!btn) return;
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText($("#cmd").textContent);
      btn.textContent = "Copied ✓";
    } catch {
      btn.textContent = "Press Ctrl+C";
    }
    setTimeout(() => (btn.textContent = "Copy"), 1800);
  });
})();

const yr = $("#yr");
if (yr) yr.textContent = new Date().getFullYear();

/* ============================================================
   Cursor ripple — smooth follower + water rings as you move
   ============================================================ */
(function ripple() {
  const canvas = $("#ripple");
  if (!canvas || coarse || reduce) return;
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, dpr = 1;

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth;
    H = innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  addEventListener("resize", resize);

  const rings = [];
  const mouse = { x: W / 2, y: H / 2, seen: false };
  const follow = { x: W / 2, y: H / 2, r: 12, targetR: 12 };
  let last = { x: -999, y: -999 };
  let lastT = performance.now();

  function spawn(x, y, max, a) {
    rings.push({ x, y, r: 2, max, a });
    if (rings.length > 40) rings.shift();
  }

  addEventListener(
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
        spawn(e.clientX, e.clientY, 70 + Math.min(speed * 38, 90), 0.55);
        last = { x: e.clientX, y: e.clientY };
        lastT = now;
      }
    },
    { passive: true }
  );

  addEventListener("pointerdown", (e) => {
    spawn(e.clientX, e.clientY, 190, 0.9);
    setTimeout(() => spawn(e.clientX, e.clientY, 130, 0.7), 90);
    setTimeout(() => spawn(e.clientX, e.clientY, 80, 0.5), 180);
  });

  document.addEventListener("pointerover", (e) => {
    const hot = e.target.closest && e.target.closest("button, a, .row, select, input");
    follow.targetR = hot ? 30 : 12;
  });

  document.addEventListener("pointerleave", () => (mouse.seen = false));

  function frame() {
    ctx.clearRect(0, 0, W, H);
    if (mouse.seen) {
      follow.x += (mouse.x - follow.x) * 0.2;
      follow.y += (mouse.y - follow.y) * 0.2;
      follow.r += (follow.targetR - follow.r) * 0.16;
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = "rgba(255,255,255,0.95)";
      ctx.beginPath();
      ctx.arc(follow.x, follow.y, follow.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, 2.6, 0, Math.PI * 2);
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
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = `rgba(255,255,255,${g.a})`;
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(255,255,255,${g.a * 0.5})`;
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r * 0.62, 0, Math.PI * 2);
      ctx.stroke();
    }
    requestAnimationFrame(frame);
  }
  frame();
})();

onScroll();
