/* ============================================================
   Data — every component in the pack, laid out as bento tiles
   c = grid columns (of 12), r = grid rows
   ============================================================ */
const V = {
  meter: `<div class="v-meter"><div class="bar"><i style="--w:38%"></i></div><div class="row"><span>Used</span><span>Available</span></div></div>`,
  within: `<div class="v-pill fill"><b>✓ Within credit limit</b></div>`,
  request: `<div class="v-stack"><div class="v-rows"><i></i><i></i><i></i></div><div class="v-pill">Request cancellation</div></div>`,
  decision: `<div class="v-stack"><div class="v-pill fill"><b>Approve</b></div><div class="v-pill">Reject</div></div>`,
  recur: `<div class="v-pill">↻ Every 30 days</div>`,
  calendar: `<div class="v-dots">${Array.from({ length: 21 }, (_, i) =>
    `<i class="${[2, 9, 16].includes(i) ? "on" : ""}"></i>`
  ).join("")}</div>`,
  status: `<div class="v-pill fill"><b>● Active</b></div>`,
  usage: `<div class="v-bars">${[24, 38, 30, 48, 40, 56]
    .map((h) => `<i style="--h:${h}px"></i>`)
    .join("")}</div>`,
  catalog: `<div class="v-rows"><i></i><i></i><i></i><i></i></div>`,
  tag: `<div class="v-tag">Contract price</div>`,
  tiers: `<div class="v-tiers"><div>Basic<b>5%</b></div><div>Premium<b>10%</b></div><div>Elite<b>15%</b></div></div>`,
  specs: `<div class="v-rows"><i></i><i></i><i></i></div>`,
  clock: `<div class="v-clock"><span>02</span><span>14</span><span>09</span></div>`,
  stock: `<div class="v-bars">${[56, 44, 20, 50, 34]
    .map((h) => `<i style="--h:${h}px"></i>`)
    .join("")}</div>`,
  card: `<div class="v-cardmini"><i></i><b></b></div>`,
  spark: `<div class="v-spark">✦</div>`,
};

const SECTIONS = [
  {
    id: "credit",
    title: "Credit, in view.",
    blurb: "Dealer PO limits — used and available — on account pages and at checkout.",
    items: [
      {
        id: "dealerCreditSummary",
        name: "Dealer Credit Summary",
        teaser: "Limit, used and available PO credit.",
        detail:
          "Shows the logged-in dealer’s credit limit, used credit and available PO credit, so buyers always see their remaining capacity.",
        drop: "My Account, Home, Checkout",
        backed: "DealerCreditController + Account credit fields",
        c: 7, r: 2, theme: "dark", big: true, visual: V.meter,
      },
      {
        id: "dealerCreditCheckoutValidator",
        name: "Credit Checkout Validator",
        teaser: "The credit picture, right at checkout.",
        detail:
          "Surfaces the same credit snapshot on checkout, before a purchase-order order is placed.",
        drop: "Checkout",
        backed: "DealerCreditController",
        c: 5, r: 2, theme: "light", big: true, visual: V.within,
      },
    ],
  },
  {
    id: "cancel",
    title: "Cancel, with control.",
    blurb: "Buyers request. Admins approve or reject. Credit restores through automation.",
    items: [
      {
        id: "orderCancellationRequest",
        name: "Order Cancellation Request",
        teaser: "Buyer request with reason, comments and policy link.",
        detail:
          "Eligibility check, reason picklist, comments, policy link and pending/success banners. Creates a Case with order and product context.",
        drop: "Order Summary detail",
        backed: "OrderCancellationController + flows",
        c: 5, r: 2, theme: "light", big: true, visual: V.request,
      },
      {
        id: "caseCancellationDecision",
        name: "Cancellation Decision",
        teaser: "Approve or reject, right on the Case.",
        detail:
          "Admins approve or reject a buyer’s cancellation with a rejection reason. Ties into Case status and PO credit restore automation. Placed in App Builder.",
        drop: "Case Lightning record page",
        backed: "Case fields + credit-restore flow",
        c: 7, r: 2, theme: "dark", big: true, visual: V.decision,
      },
    ],
  },
  {
    id: "recurring",
    title: "Orders that repeat.",
    blurb: "Turn any past order into a schedule and see what ships next.",
    items: [
      {
        id: "recurOrder",
        name: "Recur Order",
        teaser: "Start a recurring order from history.",
        detail:
          "Lists recent order summaries and launches the recur screen flow for the selected order.",
        drop: "My Orders / Order History",
        backed: "Commerce OrdersAdapter + B2B_Screen_Enhanced",
        c: 5, r: 2, theme: "dark", big: true, visual: V.recur,
      },
      {
        id: "upcomingDeliveries",
        name: "Upcoming Deliveries",
        teaser: "Next deliveries, grouped by frequency.",
        detail:
          "Upcoming recurring deliveries grouped by frequency, with product name, quantity, price and next delivery date.",
        drop: "My Account, Home",
        backed: "RecurringOrderController + Recurring_Contract__c",
        c: 7, r: 2, theme: "light", big: true, visual: V.calendar,
      },
    ],
  },
  {
    id: "contracts",
    title: "Negotiated buying.",
    blurb: "Everything a contract buyer needs — status, access, usage, catalog and price.",
    items: [
      {
        id: "contractStatusCard",
        name: "Contract Status Card",
        teaser: "The active contract at a glance.",
        detail: "A card view of the buyer’s active negotiated contract.",
        drop: "Contract / My Account",
        backed: "ContractStoreController",
        c: 6, r: 2, theme: "light", big: true, visual: V.status,
      },
      {
        id: "contractAccess",
        name: "Contract Access",
        teaser: "Access and status checks.",
        detail: "Shows whether the buyer has contract access and the related status.",
        drop: "Contract experience pages",
        backed: "ContractStoreController",
        c: 6, r: 1, theme: "dark",
      },
      {
        id: "contractUsage",
        name: "Contract Usage",
        teaser: "Usage against the contract.",
        detail: "Tracks how the buyer is using their negotiated contract.",
        drop: "Contract pages",
        backed: "ContractStoreController",
        c: 6, r: 1, theme: "light",
      },
      {
        id: "contractProductCatalog",
        name: "Contract Product Catalog",
        teaser: "Only the products under the contract.",
        detail: "A catalog of the products available under the buyer’s contract.",
        drop: "Contract catalog pages",
        backed: "ContractStoreController",
        c: 8, r: 2, theme: "dark", big: true, visual: V.catalog,
      },
      {
        id: "contractProductInfo",
        name: "Contract Product Info",
        teaser: "Is this product covered?",
        detail: "Checks whether a product is covered by the active contract.",
        drop: "Product / contract pages",
        backed: "ContractStoreController",
        c: 4, r: 1, theme: "light",
      },
      {
        id: "contractProductPrice",
        name: "Contract Product Price",
        teaser: "Negotiated pricing per product.",
        detail: "Shows contract-specific pricing for a product, using the page’s record Id.",
        drop: "Product detail",
        backed: "ContractStoreController",
        c: 4, r: 1, theme: "dark",
      },
      {
        id: "myCompany",
        name: "My Company",
        teaser: "The buyer’s company context.",
        detail: "Company profile context for the logged-in buyer’s account.",
        drop: "Account / contract pages",
        backed: "ContractStoreController",
        c: 4, r: 1, theme: "light",
      },
      {
        id: "accountSummary",
        name: "Account Summary",
        teaser: "A compact account snapshot.",
        detail: "A compact account summary for the logged-in buyer.",
        drop: "My Account",
        backed: "ContractStoreController",
        c: 4, r: 1, theme: "dark",
      },
      {
        id: "recentOrders",
        name: "Recent Orders",
        teaser: "Latest orders, in context.",
        detail: "Recent orders for the contract buyer’s context.",
        drop: "My Account / Home",
        backed: "ContractStoreController",
        c: 4, r: 1, theme: "light",
      },
    ],
  },
  {
    id: "catalog",
    title: "Catalog & checkout assist.",
    blurb: "Rewards, specs, launches and stock help where buyers decide.",
    items: [
      {
        id: "procurementBenefits",
        name: "Procurement Benefits",
        teaser: "Basic, Premium and Elite spend tiers.",
        detail:
          "Tiered spend benefits with current tier, total spend, savings and progress toward the next tier (Basic 5%, Premium 10%, Elite 15%).",
        drop: "Benefits / loyalty page",
        backed: "ProcurementBenefitsController",
        c: 8, r: 2, theme: "dark", big: true, visual: V.tiers,
      },
      {
        id: "productSpecifications",
        name: "Product Specifications",
        teaser: "Structured specs, per product.",
        detail: "Renders structured product specifications for the current product.",
        drop: "Product detail",
        backed: "ProductSpecificationController",
        c: 4, r: 1, theme: "light",
      },
      {
        id: "productLaunchStatus",
        name: "Product Launch Status",
        teaser: "Countdown and early access.",
        detail:
          "Early-access and launch countdown with exclusive release messaging on product detail.",
        drop: "Product detail",
        backed: "ProductLaunchStatusController",
        c: 4, r: 1, theme: "dark",
      },
      {
        id: "checkoutInventoryAssistant",
        name: "Inventory Assistant",
        teaser: "Resolve stock shortages in the cart.",
        detail:
          "Analyzes cart inventory, surfaces shortages and helps resolve them with alternatives or quantity fixes.",
        drop: "Cart / Checkout",
        backed: "CheckoutValidationController + cart APIs",
        c: 6, r: 2, theme: "light", big: true, visual: V.stock,
      },
      {
        id: "dealerProductCard",
        name: "Dealer Product Card",
        teaser: "A sharper card for grids.",
        detail:
          "Storefront product card for category and search grids. Bind the item from the product data provider.",
        drop: "Category / search results",
        backed: "Experience Builder product data provider",
        c: 6, r: 1, theme: "dark",
      },
      {
        id: "dealerCardEnhancer",
        name: "Dealer Card Enhancer",
        teaser: "Richer listing cards.",
        detail: "Enhances product card presentation on commerce listing pages.",
        drop: "Category / search layouts",
        backed: "Experience Builder listing layouts",
        c: 6, r: 1, theme: "light",
      },
    ],
  },
];

/* ============================================================
   Render sections
   ============================================================ */
const mount = document.getElementById("sections");

if (mount) SECTIONS.forEach((s, si) => {
  const sec = document.createElement("section");
  sec.className = "sec";
  sec.id = s.id;
  sec.innerHTML = `
    <div class="sec-head">
      <div><span class="num">0${si + 1}</span><h2>${s.title}</h2></div>
      <p>${s.blurb}</p>
    </div>
    <div class="grid"></div>`;
  const grid = sec.querySelector(".grid");

  s.items.forEach((c) => {
    const el = document.createElement("article");
    el.className = `card ${c.theme} comp${c.big ? " big" : ""}`;
    el.style.setProperty("--c", c.c);
    el.style.setProperty("--r", c.r);
    el.setAttribute("role", "button");
    el.tabIndex = 0;
    el.setAttribute("aria-label", `${c.name} — open details`);
    el.innerHTML = `
      <div class="comp-top">
        <span class="plus">+</span>
        <span class="comp-arrow" aria-hidden="true">↗</span>
      </div>
      ${c.visual ? `<div class="visual" aria-hidden="true">${c.visual}</div>` : ""}
      <div class="comp-text">
        <h3>${c.name}</h3>
        <p>${c.teaser}</p>
        <span class="drop">Drop on · ${c.drop}</span>
      </div>`;
    el.addEventListener("click", () => openModal(c, s, el));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openModal(c, s, el);
      }
    });
    grid.appendChild(el);
  });

  mount.appendChild(sec);
});

/* ============================================================
   Scroll reveal
   ============================================================ */
const cards = Array.from(document.querySelectorAll(".card"));

document.querySelectorAll(".hero > .card").forEach((el, i) => {
  el.style.setProperty("--d", `${i * 90}ms`);
  requestAnimationFrame(() => el.classList.add("in"));
});

const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const idx = Array.from(el.parentElement.children).indexOf(el);
      el.style.setProperty("--d", `${(idx % 4) * 80}ms`);
      el.classList.add("in");
      io.unobserve(el);
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".sec .card").forEach((el) => io.observe(el));

/* ============================================================
   Pointer spotlight on cards
   ============================================================ */
let px = -999;
let py = -999;
let queued = false;

function paintSpotlight() {
  queued = false;
  const vh = window.innerHeight;
  for (const card of cards) {
    const r = card.getBoundingClientRect();
    if (r.bottom < -200 || r.top > vh + 200) continue;
    card.style.setProperty("--mx", `${px - r.left}px`);
    card.style.setProperty("--my", `${py - r.top}px`);
  }
}

window.addEventListener(
  "pointermove",
  (e) => {
    px = e.clientX;
    py = e.clientY;
    if (!queued) {
      queued = true;
      requestAnimationFrame(paintSpotlight);
    }
  },
  { passive: true }
);

window.addEventListener(
  "scroll",
  () => {
    if (px > -900 && !queued) {
      queued = true;
      requestAnimationFrame(paintSpotlight);
    }
  },
  { passive: true }
);

/* ============================================================
   Modal
   ============================================================ */
const modal = document.getElementById("modal");
let lastFocus = null;

function openModal(c, section, trigger) {
  lastFocus = trigger;
  document.getElementById("m-kicker").textContent = section.title.replace(/\.$/, "");
  document.getElementById("m-title").textContent = c.name;
  document.getElementById("m-id").textContent = c.id;
  document.getElementById("m-body").textContent = c.detail;
  document.getElementById("m-drop").textContent = c.drop;
  document.getElementById("m-backed").textContent = c.backed;
  document.getElementById("m-search").textContent = `“${c.name}”`;
  modal.hidden = false;
  document.body.classList.add("modal-open");
  modal.querySelector(".sheet-close").focus();
}

function closeModal() {
  modal.hidden = true;
  document.body.classList.remove("modal-open");
  if (lastFocus) lastFocus.focus();
}

if (modal) modal.querySelectorAll("[data-close]").forEach((el) =>
  el.addEventListener("click", closeModal)
);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal && !modal.hidden) closeModal();
});

/* ============================================================
   Cursor ripple — smooth follower + water rings as you move
   ============================================================ */
(function ripple() {
  const canvas = document.getElementById("ripple");
  if (!canvas || window.matchMedia("(pointer: coarse)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = canvas.getContext("2d");
  let W = 0;
  let H = 0;
  let dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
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
  const follow = { x: W / 2, y: H / 2, r: 12, targetR: 12 };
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
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 26) {
        const speed = dist / Math.max(now - lastT, 1);
        spawn(e.clientX, e.clientY, 70 + Math.min(speed * 38, 90), 0.55);
        last = { x: e.clientX, y: e.clientY };
        lastT = now;
      }
    },
    { passive: true }
  );

  window.addEventListener("pointerdown", (e) => {
    spawn(e.clientX, e.clientY, 190, 0.9);
    setTimeout(() => spawn(e.clientX, e.clientY, 130, 0.7), 90);
    setTimeout(() => spawn(e.clientX, e.clientY, 80, 0.5), 180);
  });

  document.addEventListener("pointerover", (e) => {
    const hot = e.target.closest && e.target.closest("[role='button'], a, button");
    follow.targetR = hot ? 30 : 12;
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

/* ============================================================
   Particle globe — leans toward the cursor
   ============================================================ */
(function globe() {
  const canvas = document.getElementById("globe");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const N = 760;
  const pts = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = golden * i;
    pts.push({ x: Math.cos(th) * rad, y, z: Math.sin(th) * rad });
  }

  let w = 0;
  let h = 0;
  let dpr = 1;
  function size() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width;
    h = r.height;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  new ResizeObserver(size).observe(canvas);

  let rot = 0;
  let tiltX = 0;
  let tiltY = 0;
  let tx = 0;
  let ty = 0;
  window.addEventListener(
    "pointermove",
    (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 0.9;
      ty = (e.clientY / window.innerHeight - 0.5) * 0.9;
    },
    { passive: true }
  );

  function frame() {
    rot += 0.0042;
    tiltX += (tx - tiltX) * 0.05;
    tiltY += (ty - tiltY) * 0.05;
    ctx.clearRect(0, 0, w, h);
    const R = Math.min(w, h) * 0.34;
    const cx = w / 2;
    const cy = h / 2;
    const a = rot + tiltX;
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    const cosB = Math.cos(tiltY * 0.8);
    const sinB = Math.sin(tiltY * 0.8);

    for (const p of pts) {
      const x1 = p.x * cosA - p.z * sinA;
      const z1 = p.x * sinA + p.z * cosA;
      const y2 = p.y * cosB - z1 * sinB;
      const z2 = p.y * sinB + z1 * cosB;
      const depth = (z2 + 1) / 2;
      ctx.fillStyle = `rgba(255,255,255,${0.12 + depth * 0.88})`;
      ctx.beginPath();
      ctx.arc(cx + x1 * R, cy + y2 * R, 0.6 + depth * 1.35, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  frame();
})();
