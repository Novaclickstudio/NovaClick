// Configuracion central de NovaClick Studio
const AGENCY_CONFIG = {
  brandName: "NovaClick Studio",
  whatsapp: {
    ES: "34691854823",
    VE: "34691854823",
    INTL: "34691854823"
  },
  novaApiEndpoint: "/api/nova-chat",
  pricing: {
    VE: {
      symbol: "$",
      plans: [
        { market: "Mercado VE: $150 - $250", price: "$79", note: "Pago unico - Entrega en 48h" },
        { market: "Mercado VE: $300 - $450", price: "$139", note: "Pago unico - 0% comisiones por venta" },
        { market: "Mercado VE: $450 - $650", price: "$219", note: "Setup + $29/mes soporte y flujos" }
      ]
    },
    INTL: {
      symbol: "$",
      plans: [
        { market: "Mercado Internacional: $250 - $400", price: "$129", note: "Pago unico - Entrega en 48h" },
        { market: "Mercado Internacional: $450 - $700", price: "$219", note: "Pago unico - 0% comisiones por venta" },
        { market: "Mercado Internacional: $700 - $1.200", price: "$329", note: "Setup + $39/mes soporte y flujos" }
      ]
    },
    ES: {
      symbol: "€",
      plans: [
        { market: "Mercado ES: 350 € - 600 €", price: "190 €", note: "Pago unico - Entrega en 48h" },
        { market: "Mercado ES: 650 € - 950 €", price: "290 €", note: "Pago unico - 0% comisiones por venta" },
        { market: "Mercado ES: 900 € - 2.000 €", price: "440 €", note: "Setup + 49 €/mes soporte y flujos" }
      ]
    }
  }
};

const DEMOS_CATALOG = [
  {
    id: "clinica",
    category: "salud",
    label: "Salud & Estetica",
    title: "Clinica Dental Sonrisa Vital",
    desc: "Landing de alta confianza con tratamientos 3D, casos clinicos y formulario de cita directo a WhatsApp.",
    url: "demos/clinicadental.html",
    thumbClass: "",
    image: "https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "catalogo",
    category: "catalogo",
    label: "Comida & Tiendas",
    title: "Bodegon & Grill Express",
    desc: "Catalogo interactivo 0% comisiones con carrito que envia el pedido calculado directo a WhatsApp.",
    url: "demos/Bodegon.html",
    thumbClass: "alt",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "servicios",
    category: "servicios",
    label: "Servicios & Alto Ticket",
    title: "AutoTech Pro - Taller & Repuestos",
    desc: "Cotizador rapido que filtra modelo, falla y urgencia mas rastreo de vehiculo en vivo antes de pasar a WhatsApp.",
    url: "demos/autotech.html",
    thumbClass: "tech",
    image: "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "reformas",
    category: "servicios",
    label: "Servicios & Alto Ticket",
    title: "TermoObra Pro - Reformas & HVAC",
    desc: "Calculadora de obra por m2, comparador interactivo Antes/Despues y solicitud de visita tecnica.",
    url: "demos/Reformas.html",
    thumbClass: "tech",
    image: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "impresion3d",
    category: "catalogo",
    label: "Comida & Tiendas",
    title: "MakerLab 3D - Tienda & Granja 3D",
    desc: "Cotizador de piezas STL por gramos/material y tienda online de filamentos, resinas e impresoras 3D.",
    url: "demos/impresion-3d.html",
    thumbClass: "alt",
    image: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "inmobiliaria",
    category: "servicios",
    label: "Servicios & Alto Ticket",
    title: "PrimeEstate - Bienes Raices",
    desc: "Buscador multifiltro de propiedades, simulador de inicial/cuotas y captacion directa de propietarios.",
    url: "demos/inmobiliaria.html",
    thumbClass: "tech",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "veterinaria",
    category: "salud",
    label: "Salud & Estetica",
    title: "VetCare 360 - Veterinaria & Pet Shop",
    desc: "Reserva de turnos medicos y peluqueria, boton de urgencias 24h y Pet Shop delivery por WhatsApp.",
    url: "demos/petshop.html",
    thumbClass: "",
    image: "https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "barberia",
    category: "salud",
    label: "Salud & Estetica",
    title: "Blade & Crown - Barber Club",
    desc: "Configurador de cita en sillon con eleccion de barbero, bebida de cortesia y membresia mensual VIP.",
    url: "demos/barberia.html",
    thumbClass: "",
    image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80"
  }
];

let currentRegion = "ES";
let countryConfirmedByUser = false;
let detectedCountryName = "";
const novaHistory = [];
let novaBusy = false;

function buildWhatsAppUrl(region, message) {
  const phone = AGENCY_CONFIG.whatsapp[region] || AGENCY_CONFIG.whatsapp.ES;
  return "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
}

function setRegion(region) {
  currentRegion = region;
  document.querySelectorAll(".region-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.region === region);
  });

  const data = AGENCY_CONFIG.pricing[region] || AGENCY_CONFIG.pricing.INTL;
  const marketEls = document.querySelectorAll("[data-plan-market]");
  const priceEls = document.querySelectorAll("[data-plan-price]");
  const noteEls = document.querySelectorAll("[data-plan-note]");

  data.plans.forEach((plan, i) => {
    if (marketEls[i]) marketEls[i].textContent = plan.market;
    if (priceEls[i]) priceEls[i].textContent = plan.price;
    if (noteEls[i]) noteEls[i].textContent = plan.note;
  });

  const regionSelect = document.getElementById("lead-region");
  if (regionSelect && (region === "ES" || region === "VE")) {
    regionSelect.value = region;
  }

  const swCurrency = document.getElementById("sw-currency");
  if (swCurrency) {
    swCurrency.value = region === "ES" ? "ES" : "VE";
    swCurrency.dispatchEvent(new Event("change"));
  }

  const tag = detectedCountryName || region;
  const defaultMsg = "Hola equipo de " + AGENCY_CONFIG.brandName + " (" + tag + "), quiero solicitar mi demo gratuita.";
  document.querySelectorAll("[data-wa-direct]").forEach((el) => {
    el.setAttribute("href", buildWhatsAppUrl(region, defaultMsg));
  });

  updateROI();
}

function detectCountryInMessage(text) {
  const q = (text || "").toLowerCase();
  const veKeywords = ["venezuela", "caracas", "maracay", "valencia", "maracaibo", "barquisimeto", "merida", "lecheria", "puerto ordaz", "san cristobal", "bolivares", "pago movil", "vzla"];
  const esKeywords = ["espana", "españa", "europa", "madrid", "barcelona", "sevilla", "malaga", "bilbao", "zaragoza", "alicante", "murcia", "granada", "euros", "bizum"];
  const intlCountries = [
    { key: "colombia", label: "Colombia" },
    { key: "bogota", label: "Colombia" },
    { key: "medellin", label: "Colombia" },
    { key: "cali", label: "Colombia" },
    { key: "barranquilla", label: "Colombia" },
    { key: "cartagena", label: "Colombia" },
    { key: "bucaramanga", label: "Colombia" },
    { key: "mexico", label: "Mexico" },
    { key: "méxico", label: "Mexico" },
    { key: "cdmx", label: "Mexico" },
    { key: "guadalajara", label: "Mexico" },
    { key: "monterrey", label: "Mexico" },
    { key: "chile", label: "Chile" },
    { key: "santiago", label: "Chile" },
    { key: "peru", label: "Peru" },
    { key: "perú", label: "Peru" },
    { key: "lima", label: "Peru" },
    { key: "argentina", label: "Argentina" },
    { key: "buenos aires", label: "Argentina" },
    { key: "ecuador", label: "Ecuador" },
    { key: "quito", label: "Ecuador" },
    { key: "guayaquil", label: "Ecuador" },
    { key: "panama", label: "Panama" },
    { key: "panamá", label: "Panama" },
    { key: "costa rica", label: "Costa Rica" },
    { key: "republica dominicana", label: "Republica Dominicana" },
    { key: "dominicana", label: "Republica Dominicana" },
    { key: "estados unidos", label: "EE. UU." },
    { key: "usa", label: "EE. UU." },
    { key: "miami", label: "EE. UU." },
    { key: "uruguay", label: "Uruguay" },
    { key: "paraguay", label: "Paraguay" },
    { key: "bolivia", label: "Bolivia" },
    { key: "guatemala", label: "Guatemala" },
    { key: "honduras", label: "Honduras" },
    { key: "el salvador", label: "El Salvador" },
    { key: "nicaragua", label: "Nicaragua" },
    { key: "dolares", label: "Internacional" },
    { key: "usd", label: "Internacional" }
  ];

  for (let i = 0; i < veKeywords.length; i++) {
    if (new RegExp("\\b" + veKeywords[i] + "\\b", "i").test(q)) {
      countryConfirmedByUser = true;
      detectedCountryName = "Venezuela";
      setRegion("VE");
      return "VE";
    }
  }
  for (let i = 0; i < esKeywords.length; i++) {
    if (new RegExp("\\b" + esKeywords[i] + "\\b", "i").test(q)) {
      countryConfirmedByUser = true;
      detectedCountryName = "España";
      setRegion("ES");
      return "ES";
    }
  }
  for (let i = 0; i < intlCountries.length; i++) {
    if (new RegExp("\\b" + intlCountries[i].key + "\\b", "i").test(q)) {
      countryConfirmedByUser = true;
      detectedCountryName = intlCountries[i].label;
      setRegion("INTL");
      return "INTL";
    }
  }
  return null;
}

function renderDemos(filter = "all") {
  const grid = document.getElementById("demos-grid");
  if (!grid) return;

  const normalizedFilter = filter === "comida" ? "catalogo" : filter;
  const items = normalizedFilter === "all"
    ? DEMOS_CATALOG
    : DEMOS_CATALOG.filter((d) => d.category === normalizedFilter);

  grid.innerHTML = items.map((demo) => {
    return '<article class="card demo-card">' +
      '<div>' +
        '<div class="demo-thumb ' + demo.thumbClass + '" style="background-image: linear-gradient(180deg, rgba(4, 7, 14, 0.15) 0%, rgba(4, 7, 14, 0.92) 100%), url(\'' + demo.image + '\'); background-size: cover; background-position: center;">' +
          '<span class="demo-label">' + demo.label + '</span>' +
          '<h4>' + demo.title + '</h4>' +
        '</div>' +
        '<p>' + demo.desc + '</p>' +
      '</div>' +
      '<div class="demo-actions">' +
        '<button type="button" class="btn btn-primary btn-sm" onclick="openDemoModal(\'' + demo.id + '\')">Vista Previa</button>' +
        '<a href="' + demo.url + '" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Abrir Aparte</a>' +
      '</div>' +
    '</article>';
  }).join("");
}

/* --- Motor Inteligente de Prueba Social (Notificaciones en Vivo ES / VE / INTL) --- */
const SOCIAL_PROOF_DATA = {
  ES: [
    { name: "Andrea Carrasco", city: "Madrid", action: "adquirio el Plan Web + Catalogo WhatsApp", niche: "Clinica Dental", time: "Hace 1 min" },
    { name: "Javier Morales", city: "Barcelona", action: "solicito su App Completa + Panel Admin", niche: "Restaurante", time: "Hace 3 min" },
    { name: "Lucia Fernandez", city: "Valencia", action: "solicito su Demo Gratuita en 48h", niche: "Centro Estetico", time: "Hace 5 min" },
    { name: "Carlos Mendoza", city: "Sevilla", action: "adquirio un Software de Gestion a Medida", niche: "Taller Automotriz", time: "Hace 7 min" },
    { name: "Marta Navarro", city: "Malaga", action: "adquirio el Plan Web Express", niche: "Inmobiliaria", time: "Hace 9 min" },
    { name: "Diego Ortega", city: "Bilbao", action: "solicito su App de Reservas Barber Club", niche: "Barberia & Club", time: "Hace 12 min" }
  ],
  VE: [
    { name: "Jose Benitez", city: "Caracas", action: "adquirio el Plan Web + Catalogo WhatsApp", niche: "Bodegon & Grill", time: "Hace 1 min" },
    { name: "Andres Kraft", city: "Valencia", action: "solicito su Software de Inventario y Caja", niche: "AutoTech & Repuestos", time: "Hace 3 min" },
    { name: "Gabriela Rojas", city: "Maracay", action: "adquirio el Plan Web Express", niche: "Odontologia", time: "Hace 5 min" },
    { name: "Luisana Perez", city: "Maracaibo", action: "adquirio el Plan Web + Catalogo WhatsApp", niche: "Estetica & Spa", time: "Hace 7 min" },
    { name: "Ricardo Zambrano", city: "Lecheria", action: "solicito su Aplicacion Movil Instalable", niche: "Bienes Raices", time: "Hace 10 min" }
  ],
  INTL: [
    { name: "Camila Restrepo", city: "Bogota, CO", action: "solicito su App de Reservas en USD", niche: "Barber Club", time: "Hace 1 min" },
    { name: "Mateo Salazar", city: "Medellin, CO", action: "adquirio el Plan Web + Catalogo WhatsApp", niche: "Restaurante", time: "Hace 4 min" },
    { name: "Valeria Gomez", city: "Cali, CO", action: "solicito su Software de Citas a Medida", niche: "Clinica Estetica", time: "Hace 7 min" },
    { name: "Sebastian Torres", city: "CDMX, MX", action: "solicito su Aplicacion Completa + Cloud", niche: "E-Commerce", time: "Hace 11 min" }
  ]
};

let socialProofDismissed = false;
let socialProofIndex = { ES: 0, VE: 0, INTL: 0 };

function initSocialProofEngine() {
  if (document.getElementById("nova-social-toast")) return;

  const style = document.createElement("style");
  style.textContent = ".nc-social-toast{position:fixed;left:20px;bottom:54px;z-index:65;max-width:330px;width:calc(100vw - 40px);background:rgba(10,16,29,0.94);backdrop-filter:blur(16px);border:1px solid rgba(34,211,238,0.35);border-radius:16px;padding:12px 14px;box-shadow:0 18px 40px rgba(0,0,0,0.6);display:flex;align-items:center;gap:12px;color:#f8fafc;font-size:0.82rem;line-height:1.38;opacity:0;transform:translateY(18px);pointer-events:none;transition:opacity 0.4s ease,transform 0.4s cubic-bezier(0.16,1,0.3,1);}.nc-social-toast.visible{opacity:1;transform:translateY(0);pointer-events:auto;}.nc-social-avatar{width:40px;height:40px;border-radius:12px;flex-shrink:0;background:linear-gradient(135deg,rgba(16,185,129,0.22),rgba(34,211,238,0.22));border:1px solid rgba(34,211,238,0.4);color:#22d3ee;font-weight:800;font-size:0.85rem;display:grid;place-items:center;}.nc-social-meta{display:flex;align-items:center;gap:6px;margin-top:4px;font-size:0.72rem;color:#94a3b8;}.nc-social-verified{color:#10b981;font-weight:700;}.nc-social-close{background:none;border:none;color:#64748b;cursor:pointer;font-size:1rem;padding:2px 4px;align-self:flex-start;}.nc-social-close:hover{color:#f8fafc;}@media(max-width:640px){.nc-social-toast{left:14px;bottom:112px;max-width:295px;}}";
  document.head.appendChild(style);

  const toast = document.createElement("div");
  toast.id = "nova-social-toast";
  toast.className = "nc-social-toast";
  toast.innerHTML = '<div class="nc-social-avatar" id="nc-sp-initials">AC</div><div style="flex:1;min-width:0;"><div><strong id="nc-sp-name" style="color:#fff;">Andrea Carrasco</strong> <span style="color:#94a3b8;">(<span id="nc-sp-city">Madrid</span>)</span></div><div id="nc-sp-action" style="color:#e2e8f0;margin-top:1px;">solicito su Demo Gratuita en 48h</div><div class="nc-social-meta"><span class="nc-social-verified">✓ Cliente Verificado</span><span>·</span><span id="nc-sp-niche">Clinica Dental</span><span>·</span><span id="nc-sp-time">Hace 2 min</span></div></div><button type="button" class="nc-social-close" id="nc-sp-close" aria-label="Cerrar">×</button>';
  document.body.appendChild(toast);

  const closeBtn = document.getElementById("nc-sp-close");
  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      socialProofDismissed = true;
      toast.classList.remove("visible");
    });
  }

  function showNextSocialNotification() {
    if (socialProofDismissed) return;
    const chatBox = document.getElementById("nova-chat-box");
    const demoModal = document.getElementById("demo-modal");
    const chatOpen = chatBox && chatBox.classList.contains("open");
    const modalOpen = demoModal && demoModal.classList.contains("open");
    if (chatOpen || modalOpen) {
      setTimeout(showNextSocialNotification, 10000);
      return;
    }

    const list = SOCIAL_PROOF_DATA[currentRegion] || SOCIAL_PROOF_DATA.INTL;
    const idx = socialProofIndex[currentRegion] % list.length;
    const item = list[idx];
    socialProofIndex[currentRegion]++;

    const parts = item.name.split(" ");
    const initials = ((parts[0] ? parts[0][0] : "") + (parts[1] ? parts[1][0] : "")).toUpperCase();
    document.getElementById("nc-sp-initials").textContent = initials;
    document.getElementById("nc-sp-name").textContent = item.name;
    document.getElementById("nc-sp-city").textContent = item.city;
    document.getElementById("nc-sp-action").textContent = item.action;
    document.getElementById("nc-sp-niche").textContent = item.niche;
    document.getElementById("nc-sp-time").textContent = item.time;

    toast.classList.add("visible");

    setTimeout(() => {
      toast.classList.remove("visible");
    }, 4800);

    const nextDelay = Math.floor(Math.random() * 5000) + 9000;
    setTimeout(showNextSocialNotification, nextDelay);
  }

  setTimeout(showNextSocialNotification, 3500);
}

function openDemoModal(demoId) {
  const demo = DEMOS_CATALOG.find((d) => d.id === demoId);
  if (!demo) return;

  const titleEl = document.getElementById("modal-demo-title");
  const iframeEl = document.getElementById("demo-iframe");
  const newTabEl = document.getElementById("modal-newtab");
  const wantBtnEl = document.getElementById("modal-want-btn");
  const frameWrapEl = document.getElementById("modal-frame-wrap");
  const modalEl = document.getElementById("demo-modal");

  if (titleEl) titleEl.textContent = "Vista Previa: " + demo.title;
  if (iframeEl) iframeEl.src = demo.url;
  if (newTabEl) newTabEl.href = demo.url;
  if (wantBtnEl) {
    wantBtnEl.href = buildWhatsAppUrl(
      currentRegion,
      'Hola, vi la demo "' + demo.title + '" en NovaClick Studio y quiero una web asi para mi negocio.'
    );
  }
  if (frameWrapEl) frameWrapEl.classList.remove("mobile-view");
  if (modalEl) modalEl.classList.add("open");
}

function updateROI() {
  const leadsEl = document.getElementById("roi-leads");
  const ticketEl = document.getElementById("roi-ticket");
  if (!leadsEl || !ticketEl) return;

  const leads = Number(leadsEl.value);
  const ticket = Number(ticketEl.value);
  const sym = (AGENCY_CONFIG.pricing[currentRegion] || AGENCY_CONFIG.pricing.INTL).symbol;
  const gain = Math.round(leads * 0.15 * ticket);

  document.getElementById("roi-leads-val").textContent = leads;
  document.getElementById("roi-ticket-val").textContent = sym === "€" ? ticket + " €" : "$" + ticket;
  document.getElementById("roi-output").textContent = sym === "€" ? "+" + gain + " € / mes" : "+$" + gain + " / mes";
}

/* --- NOVA AI Chat Engine --- */
function getNovaSessionId() {
  let sid = localStorage.getItem("nova_session_id");
  if (!sid) {
    sid = "ses_" + Date.now().toString(36) + "_" + Math.random().toString(36).substring(2, 8);
    localStorage.setItem("nova_session_id", sid);
  }
  return sid;
}

function formatBotHtml(rawText) {
  return String(rawText || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\n/g, "<br>");
}

function appendNovaMsg(text, role, includeWhatsAppBtn = false) {
  const container = document.getElementById("nova-messages");
  if (!container) return;
  const div = document.createElement("div");
  div.className = "msg " + role;

  if (role === "bot") {
    div.innerHTML = formatBotHtml(text);
  } else {
    div.textContent = text;
  }

  if (includeWhatsAppBtn) {
    const tag = detectedCountryName || currentRegion;
    const waLink = document.createElement("a");
    waLink.href = buildWhatsAppUrl(
      currentRegion,
      "Hola equipo de NovaClick Studio, hable con NOVA en su web (" + tag + ") y quiero avanzar con mi prototipo."
    );
    waLink.target = "_blank";
    waLink.rel = "noopener noreferrer";
    waLink.className = "btn btn-primary btn-sm";
    waLink.style.marginTop = "10px";
    waLink.style.width = "100%";
    waLink.textContent = "Continuar en WhatsApp →";
    div.appendChild(document.createElement("br"));
    div.appendChild(waLink);
  }

  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function localNovaFallback(userText) {
  const q = (userText || "").toLowerCase();

  if (!countryConfirmedByUser) {
    return "¡Excelente! En **NovaClick Studio** diseñamos y desarrollamos desde webs de alta conversion hasta software empresarial y aplicaciones completas a medida.\n\nAntes de darte las cifras exactas, **¿desde que pais me escribes (Venezuela, Colombia, España u otro)?** Asi te preparo el presupuesto exacto en tu moneda.";
  }

  if (currentRegion === "INTL") {
    const label = detectedCountryName || "tu pais";
    if (q.includes("app") || q.includes("aplicacion") || q.includes("aplicación") || q.includes("software") || q.includes("sistema")) {
      return "¡Por supuesto! Para **" + label + "** diseñamos y construimos **aplicaciones completas y software a medida en dolares USD**: tu propia **App Instalable en Android e iPhone** con tu marca desde **$390 USD** o una **Aplicacion Completa con Panel Administrativo y Base de Datos Cloud** desde **$580 USD** (pago unico y sin comisiones). Lo mejor: **primero diseñamos tu prototipo funcional en 72 horas para que lo pruebes en tu movil antes de invertir un centavo**. ¿Como se llama tu proyecto para empezar?";
    }
    return "Para **" + label + "** manejamos presupuestos internacionales en **Dolares USD**: **Web Express en $129 USD** (48h), **Web + Catalogo WhatsApp en $219 USD**, **Software a Medida desde $340 USD** y **Aplicaciones Completas desde $390 USD** (pago unico). **Primero ves tu prototipo funcional en tu movil antes de invertir un centavo**. ¿Como se llama tu negocio y que deseas construir?";
  }

  if (currentRegion === "VE") {
    return "Para **Venezuela** arrancamos en **$79 USD la Web Express**, **$139 USD con Catalogo WhatsApp** (0% comisiones), **Software a Medida desde $220 USD** y **Aplicaciones Completas desde $260 USD** (pago unico). **Primero ves tu prototipo funcionando en tu movil antes de invertir**. ¿Como se llama tu negocio y que quieres construir?";
  }

  return "Para **España / Europa** tenemos **Web Express en 190 €** (entrega 48h), **Web + Catalogo WhatsApp en 290 €**, **Software a Medida desde 450 €** y **Aplicaciones Completas desde 540 €** (todo pago unico). **Primero ves tu prototipo funcionando en tu movil antes de pagar**. ¿Como se llama tu negocio y que deseas construir?";
}

async function askNovaAI(userText) {
  if (novaBusy) return;
  novaBusy = true;

  detectCountryInMessage(userText);

  const submitBtn = document.querySelector("#nova-form button[type='submit']");
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "...";
  }

  appendNovaMsg(userText, "user");
  novaHistory.push({ role: "user", text: userText });

  const typing = document.createElement("div");
  typing.className = "msg bot";
  typing.textContent = "NOVA esta preparando tu presupuesto...";
  const container = document.getElementById("nova-messages");
  if (container) {
    container.appendChild(typing);
    container.scrollTop = container.scrollHeight;
  }

  let replyText = "";
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    if (window.location.protocol === "file:") {
      throw new Error("Local file mode");
    }
    const res = await fetch(AGENCY_CONFIG.novaApiEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        message: userText,
        sessionId: getNovaSessionId(),
        region: currentRegion,
        countryConfirmed: countryConfirmedByUser,
        detectedCountryName: detectedCountryName,
        history: novaHistory.slice(-8)
      })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detalle || data.error || "API proxy unavailable");
    }
    replyText = data.reply || localNovaFallback(userText);
  } catch (err) {
    console.warn("NOVA uso respaldo local:", err.message);
    replyText = localNovaFallback(userText);
  } finally {
    clearTimeout(timeoutId);
    typing.remove();
    novaBusy = false;
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = "Enviar";
    }
  }

  novaHistory.push({ role: "model", text: replyText });
  appendNovaMsg(replyText, "bot", true);
}

function openNovaWithContext(prefill) {
  const chatBox = document.getElementById("nova-chat-box");
  const nudge = document.getElementById("nova-nudge");
  if (chatBox) chatBox.classList.add("open");
  if (nudge) nudge.style.display = "none";
  if (prefill) askNovaAI(prefill);
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".region-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      countryConfirmedByUser = true;
      detectedCountryName = btn.dataset.region === "VE" ? "Venezuela" : "España";
      setRegion(btn.dataset.region);
    });
  });

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderDemos(btn.dataset.filter);
    });
  });

  const leadsInput = document.getElementById("roi-leads");
  const ticketInput = document.getElementById("roi-ticket");
  if (leadsInput) leadsInput.addEventListener("input", updateROI);
  if (ticketInput) ticketInput.addEventListener("input", updateROI);

  const quickForm = document.getElementById("quick-demo-form");
  if (quickForm) {
    quickForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const business = document.getElementById("lead-business").value.trim();
      const niche = document.getElementById("lead-niche").value;
      const service = document.getElementById("lead-service").value;
      const region = document.getElementById("lead-region").value;
      const msg = 'Hola NovaClick Studio, soy de "' + business + '" (' + niche + '). Quiero solicitar una demo gratuita de: ' + service + '.';
      window.open(buildWhatsAppUrl(region, msg), "_blank", "noopener,noreferrer");
    });
  }

  document.querySelectorAll("[data-plan-cta]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const plan = btn.dataset.planCta;
      const tag = detectedCountryName || currentRegion;
      const msg = 'Hola NovaClick Studio, quiero activar el plan "' + plan + '" (' + tag + ').';
      window.open(buildWhatsAppUrl(currentRegion, msg), "_blank", "noopener,noreferrer");
    });
  });

  const closeModalBtn = document.getElementById("close-modal");
  if (closeModalBtn) {
    closeModalBtn.addEventListener("click", () => {
      const demoModal = document.getElementById("demo-modal");
      if (demoModal) demoModal.classList.remove("open");
      const iframeEl = document.getElementById("demo-iframe");
      if (iframeEl) iframeEl.src = "about:blank";
    });
  }

  const viewDesktopBtn = document.getElementById("view-desktop");
  if (viewDesktopBtn) {
    viewDesktopBtn.addEventListener("click", () => {
      const wrap = document.getElementById("modal-frame-wrap");
      if (wrap) wrap.classList.remove("mobile-view");
    });
  }

  const viewMobileBtn = document.getElementById("view-mobile");
  if (viewMobileBtn) {
    viewMobileBtn.addEventListener("click", () => {
      const wrap = document.getElementById("modal-frame-wrap");
      if (wrap) wrap.classList.add("mobile-view");
    });
  }

  const chatBox = document.getElementById("nova-chat-box");
  const nudge = document.getElementById("nova-nudge");
  const novaToggleBtn = document.getElementById("nova-toggle-btn");
  const novaCloseChat = document.getElementById("nova-close-chat");
  const novaForm = document.getElementById("nova-form");

  if (novaToggleBtn) {
    novaToggleBtn.addEventListener("click", () => {
      if (chatBox) chatBox.classList.toggle("open");
      if (nudge) nudge.style.display = "none";
    });
  }

  if (nudge) {
    nudge.addEventListener("click", (e) => {
      if (e.target && e.target.id === "close-nudge") {
        nudge.style.display = "none";
        return;
      }
      if (chatBox) chatBox.classList.add("open");
      nudge.style.display = "none";
    });
  }

  if (novaCloseChat) {
    novaCloseChat.addEventListener("click", () => {
      if (chatBox) chatBox.classList.remove("open");
    });
  }

  document.querySelectorAll("[data-chip]").forEach((chip) => {
    chip.addEventListener("click", () => askNovaAI(chip.dataset.chip));
  });

  if (novaForm) {
    novaForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("nova-input");
      const val = input ? input.value.trim() : "";
      if (!val) return;
      input.value = "";
      askNovaAI(val);
    });
  }

  appendNovaMsg(
    "¡Hola! Soy **NOVA**, Arquitecto de Software y Apps en **NovaClick Studio**. Puedo ayudarte a cotizar y desarrollar tu web, sistema o aplicacion completa.\n\nPara darte el presupuesto exacto en tu moneda, dime primero: **¿desde que pais me escribes (Venezuela, Colombia, España u otro)?**",
    "bot"
  );

  renderDemos("all");
  setRegion("ES");
  initSocialProofEngine();
});
