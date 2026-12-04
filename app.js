const COMPONENTS = [
  {
    id: "dealerCreditSummary",
    name: "Dealer Credit Summary",
    category: "Purchase order credit",
    dropOn: "My Account, Home, Checkout",
    teaser: "Limit, used, and available PO credit.",
    detail:
      "Shows the logged-in dealer’s credit limit, used credit, and available PO credit so buyers always see remaining capacity.",
    backedBy: "DealerCreditController + Account PO credit fields",
    wide: true,
  },
  {
    id: "dealerCreditCheckoutValidator",
    name: "Credit Checkout Validator",
    category: "Purchase order credit",
    dropOn: "Checkout",
    teaser: "Credit picture at checkout.",
    detail:
      "Surfaces the same credit snapshot on checkout before a purchase-order order is placed.",
    backedBy: "DealerCreditController",
  },
  {
    id: "orderCancellationRequest",
    name: "Order Cancellation Request",
    category: "Order cancellation",
    dropOn: "Order Summary detail",
    teaser: "Buyer cancel request + Case.",
    detail:
      "Eligibility check, reason picklist, comments, policy link, and pending/success banners. Creates a Case with order and product context.",
    backedBy: "OrderCancellationController + cancellation flows",
    accent: true,
  },
  {
    id: "caseCancellationDecision",
    name: "Cancellation Decision",
    category: "Order cancellation",
    dropOn: "Case Lightning record page",
    teaser: "Admin approve or reject.",
    detail:
      "Approve or reject a buyer cancellation with rejection reason. Ties into Case status and PO credit restore automation.",
    backedBy: "Case fields + credit-restore flow",
  },
  {
    id: "recurOrder",
    name: "Recur Order",
    category: "Recurring orders",
    dropOn: "My Orders / Order History",
    teaser: "Launch recur flow from history.",
    detail:
      "Lists recent order summaries and launches the recur screen flow for the selected order.",
    backedBy: "Commerce OrdersAdapter + B2B_Screen_Enhanced",
  },
  {
    id: "upcomingDeliveries",
    name: "Upcoming Deliveries",
    category: "Recurring orders",
    dropOn: "My Account, Home",
    teaser: "Next deliveries by frequency.",
    detail:
      "Upcoming recurring deliveries grouped by frequency, with product name, quantity, price, and next delivery date.",
    backedBy: "RecurringOrderController + Recurring_Contract__c",
    wide: true,
  },
  {
    id: "contractStatusCard",
    name: "Contract Status Card",
    category: "Contract store",
    dropOn: "Contract / My Account",
    teaser: "Active contract at a glance.",
    detail: "Card view of the buyer’s active negotiated contract.",
    backedBy: "ContractStoreController",
  },
  {
    id: "contractAccess",
    name: "Contract Access",
    category: "Contract store",
    dropOn: "Contract experience pages",
    teaser: "Access and status checks.",
    detail: "Shows whether the buyer has contract access and related status.",
    backedBy: "ContractStoreController",
  },
  {
    id: "contractUsage",
    name: "Contract Usage",
    category: "Contract store",
    dropOn: "Contract pages",
    teaser: "Usage against the contract.",
    detail: "Tracks how the buyer is using their negotiated contract.",
    backedBy: "ContractStoreController",
  },
  {
    id: "contractProductCatalog",
    name: "Contract Product Catalog",
    category: "Contract store",
    dropOn: "Contract catalog pages",
    teaser: "Products under the contract.",
    detail: "Catalog of products available under the buyer’s contract.",
    backedBy: "ContractStoreController",
    wide: true,
  },
  {
    id: "contractProductInfo",
    name: "Contract Product Info",
    category: "Contract store",
    dropOn: "Product / contract pages",
    teaser: "Is this product covered?",
    detail: "Checks whether a product is covered by the active contract.",
    backedBy: "ContractStoreController",
  },
  {
    id: "contractProductPrice",
    name: "Contract Product Price",
    category: "Contract store",
    dropOn: "Product detail",
    teaser: "Negotiated pricing.",
    detail: "Contract-specific pricing for a product using recordId.",
    backedBy: "ContractStoreController",
  },
  {
    id: "myCompany",
    name: "My Company",
    category: "Contract store",
    dropOn: "Account / contract pages",
    teaser: "Buyer company context.",
    detail: "Company profile context for the logged-in buyer’s account.",
    backedBy: "ContractStoreController",
  },
  {
    id: "accountSummary",
    name: "Account Summary",
    category: "Contract store",
    dropOn: "My Account",
    teaser: "Compact account snapshot.",
    detail: "Compact account summary for the logged-in buyer.",
    backedBy: "ContractStoreController",
  },
  {
    id: "recentOrders",
    name: "Recent Orders",
    category: "Contract store",
    dropOn: "My Account / Home",
    teaser: "Recent order list.",
    detail: "Recent orders for the contract buyer context.",
    backedBy: "ContractStoreController",
  },
  {
    id: "procurementBenefits",
    name: "Procurement Benefits",
    category: "Catalog & checkout",
    dropOn: "Benefits / loyalty page",
    teaser: "Basic · Premium · Elite tiers.",
    detail:
      "Tiered spend benefits with current tier, spend, savings, and progress toward the next tier.",
    backedBy: "ProcurementBenefitsController",
    accent: true,
    wide: true,
  },
  {
    id: "productSpecifications",
    name: "Product Specifications",
    category: "Catalog & checkout",
    dropOn: "Product detail",
    teaser: "Structured product specs.",
    detail: "Renders structured product specifications for the current product.",
    backedBy: "ProductSpecificationController",
  },
  {
    id: "productLaunchStatus",
    name: "Product Launch Status",
    category: "Catalog & checkout",
    dropOn: "Product detail",
    teaser: "Countdown & early access.",
    detail:
      "Early-access / launch countdown and exclusive release messaging on product detail.",
    backedBy: "ProductLaunchStatusController",
  },
  {
    id: "checkoutInventoryAssistant",
    name: "Inventory Assistant",
    category: "Catalog & checkout",
    dropOn: "Cart / Checkout",
    teaser: "Resolve stock shortages.",
    detail:
      "Analyzes cart inventory, surfaces shortages, and helps resolve with alternatives or quantity fixes.",
    backedBy: "CheckoutValidationController + cart APIs",
  },
  {
    id: "dealerProductCard",
    name: "Dealer Product Card",
    category: "Catalog & checkout",
    dropOn: "Category / search results",
    teaser: "Grid product card.",
    detail:
      "Storefront product card for category and search grids. Bind item from the product data provider.",
    backedBy: "Experience Builder product data provider",
  },
  {
    id: "dealerCardEnhancer",
    name: "Dealer Card Enhancer",
    category: "Catalog & checkout",
    dropOn: "Category / search layouts",
    teaser: "Richer listing cards.",
    detail: "Enhances product card presentation on commerce listing pages.",
    backedBy: "Experience Builder listing layouts",
  },
];

const bento = document.getElementById("components");
const drawer = document.getElementById("drawer");

function renderTiles() {
  const frag = document.createDocumentFragment();

  COMPONENTS.forEach((c) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tile tile-comp";
    if (c.wide) btn.classList.add("wide");
    if (c.accent) btn.classList.add("accent");
    btn.dataset.id = c.id;
    btn.setAttribute("aria-label", `${c.name}. Click for details.`);
    btn.innerHTML = `
      <span class="plus" aria-hidden="true">+</span>
      <p class="kicker">${c.category}</p>
      <h3>${c.name}</h3>
      <p class="teaser">${c.teaser}</p>
    `;
    btn.addEventListener("click", () => openDrawer(c));
    frag.appendChild(btn);
  });

  bento.appendChild(frag);
}

function openDrawer(c) {
  document.getElementById("drawer-kicker").textContent = c.category;
  document.getElementById("drawer-title").textContent = c.name;
  document.querySelector(".drawer-label").textContent = c.id;
  document.getElementById("drawer-drop").textContent = c.dropOn;
  document.getElementById("drawer-category").textContent = c.category;
  document.getElementById("drawer-body").textContent = c.detail;
  document.getElementById("drawer-backed").textContent = `Backed by: ${c.backedBy}`;
  drawer.hidden = false;
  document.body.classList.add("drawer-open");
  drawer.querySelector(".drawer-close").focus();
}

function closeDrawer() {
  drawer.hidden = true;
  document.body.classList.remove("drawer-open");
}

drawer.querySelectorAll("[data-close]").forEach((el) => {
  el.addEventListener("click", closeDrawer);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !drawer.hidden) closeDrawer();
});

function drawGlobe() {
  const canvas = document.getElementById("globe");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const size = 220;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;
  ctx.scale(dpr, dpr);

  const cx = size / 2;
  const cy = size / 2;
  const r = 78;
  const dots = [];
  for (let i = 0; i < 420; i++) {
    const theta = Math.acos(2 * Math.random() - 1);
    const phi = Math.random() * Math.PI * 2;
    dots.push({ theta, phi });
  }

  let t = 0;
  function frame() {
    t += 0.004;
    ctx.clearRect(0, 0, size, size);
    for (const d of dots) {
      const x3 = r * Math.sin(d.theta) * Math.cos(d.phi + t);
      const y3 = r * Math.cos(d.theta);
      const z3 = r * Math.sin(d.theta) * Math.sin(d.phi + t);
      const scale = (z3 + r) / (2 * r);
      const x = cx + x3;
      const y = cy + y3;
      const alpha = 0.2 + scale * 0.8;
      const rad = 0.7 + scale * 1.4;
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  frame();
}

renderTiles();
drawGlobe();
