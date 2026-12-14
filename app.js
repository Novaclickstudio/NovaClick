// Configuración central de NovaClick Studio
const AGENCY_CONFIG = {
  brandName: "NovaClick Studio",
  whatsapp: {
    ES: "34691854823",
    VE: "34691854823"
  },
  novaApiEndpoint: "/api/nova-chat",
  pricing: {
    VE: {
      symbol: "$",
      plans: [
        { market: "Mercado VE: $150 – $250", price: "$79", note: "Pago único · Entrega en 48h" },
        { market: "Mercado VE: $300 – $450", price: "$139", note: "Pago único · 0% comisiones por venta" },
        { market: "Mercado VE: $450 – $650", price: "$219", note: "Setup + $29/mes soporte y flujos" }
      ]
    },
    ES: {
      symbol: "€",
      plans: [
        { market: "Mercado ES: 350 € – 600 €", price: "190 €", note: "Pago único · Entrega en 48h" },
        { market: "Mercado ES: 650 € – 950 €", price: "290 €", note: "Pago único · 0% comisiones por venta" },
        { market: "Mercado ES: 900 € – 2.000 €", price: "440 €", note: "Setup + 49 €/mes soporte y flujos" }
      ]
    }
  }
};

// Catálogo centralizado de los 8 demos con tus rutas exactas en /demos/ e imágenes de portada
const DEMOS_CATALOG = [
  {
    id: "clinica",
    category: "salud",
    label: "Salud & Estética",
    title: "Clínica Dental Sonrisa Vital",
    desc: "Landing de alta confianza con tratamientos 3D, casos clínicos y formulario de cita directo a WhatsApp.",
    url: "demos/clinicadental.html",
    thumbClass: "",
    image: "https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "catalogo",
    category: "catalogo",
    label: "Comida & Tiendas",
    title: "Bodegón & Grill Express",
    desc: "Catálogo interactivo 0% comisiones con carrito que envía el pedido calculado directo a WhatsApp.",
    url: "demos/Bodegon.html",
    thumbClass: "alt",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "servicios",
    category: "servicios",
    label: "Servicios & Alto Ticket",
    title: "AutoTech Pro · Taller & Repuestos",
    desc: "Cotizador rápido que filtra modelo, falla y urgencia más rastreo de vehículo en vivo antes de pasar a WhatsApp.",
    url: "demos/autotech.html",
    thumbClass: "tech",
    image: "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "reformas",
    category: "servicios",
    label: "Servicios & Alto Ticket",
    title: "TermoObra Pro · Reformas & HVAC",
    desc: "Calculadora de obra por m², comparador interactivo Antes/Después y solicitud de visita técnica.",
    url: "demos/Reformas.html",
    thumbClass: "tech",
    image: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "impresion3d",
    category: "catalogo",
    label: "Comida & Tiendas",
    title: "MakerLab 3D · Tienda & Granja 3D",
    desc: "Cotizador de piezas STL por gramos/material y tienda online de filamentos, resinas e impresoras 3D.",
    url: "demos/impresion-3d.html",
    thumbClass: "alt",
    image: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "inmobiliaria",
    category: "servicios",
    label: "Servicios & Alto Ticket",
    title: "PrimeEstate · Bienes Raíces",
    desc: "Buscador multifiltro de propiedades, simulador de inicial/cuotas y captación directa de propietarios.",
    url: "demos/inmobiliaria.html",
    thumbClass: "tech",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "veterinaria",
    category: "salud",
    label: "Salud & Estética",
    title: "VetCare 360° · Veterinaria & Pet Shop",
    desc: "Reserva de turnos médicos y peluquería, botón de urgencias 24h y Pet Shop delivery por WhatsApp.",
    url: "demos/petshop.html",
    thumbClass: "",
    image: "https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "barberia",
    category: "salud",
    label: "Salud & Estética",
    title: "Blade & Crown · Barber Club",
    desc: "Configurador de cita en sillón con elección de barbero, bebida de cortesía y membresía mensual VIP.",
    url: "demos/barberia.html",
    thumbClass: "",
    image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80"
  }
];

let currentRegion = "ES";
const novaHistory = [];
let novaBusy = false;

function buildWhatsAppUrl(region, message) {
  const phone = AGENCY_CONFIG.whatsapp[region] || AGENCY_CONFIG.whatsapp.ES;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

function setRegion(region) {
  currentRegion = region;
  document.querySelectorAll(".region-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.region === region);
  });

  const data = AGENCY_CONFIG.pricing[region];
  const marketEls = document.querySelectorAll("[data-plan-market]");
  const priceEls = document.querySelectorAll("[data-plan-price]");
  const noteEls = document.querySelectorAll("[data-plan-note]");

  data.plans.forEach((plan, i) => {
    if (marketEls[i]) marketEls[i].textContent = plan.market;
    if (priceEls[i]) priceEls[i].textContent = plan.price;
    if (noteEls[i]) noteEls[i].textContent = plan.note;
  });

  const regionSelect = document.getElementById("lead-region");
  if (regionSelect) regionSelect.value = region;

  const defaultMsg = `Hola equipo de ${AGENCY_CONFIG.brandName} (${region}), quiero solicitar mi demo gratuita.`;
  document.querySelectorAll("[data-wa-direct]").forEach((el) => {
    el.setAttribute("href", buildWhatsAppUrl(region, defaultMsg));
  });

  updateROI();
}

function renderDemos(filter = "all") {
  const grid = document.getElementById("demos-grid");
  if (!grid) return;

  const normalizedFilter = filter === "comida" ? "catalogo" : filter;

  const items = normalizedFilter === "all"
    ? DEMOS_CATALOG
    : DEMOS_CATALOG.filter((d) => d.category === normalizedFilter);

  grid.innerHTML = items.map((demo) => `
    <article class="card demo-card">
      <div>
        <div
          class="demo-thumb ${demo.thumbClass}"
          style="
            background-image: linear-gradient(180deg, rgba(4, 7, 14, 0.15) 0%, rgba(4, 7, 14, 0.92) 100%), url('${demo.image}');
            background-size: cover;
            background-position: center;
          "
        >
          <span class="demo-label">${demo.label}</span>
          <h4>${demo.title}</h4>
        </div>
        <p>${demo.desc}</p>
      </div>
      <div class="demo-actions">
        <button type="button" class="btn btn-primary btn-sm" onclick="openDemoModal('${demo.id}')">Vista Previa</button>
        <a href="${demo.url}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Abrir Aparte</a>
      </div>
    </article>
  `).join("");
}

/* --- Motor Inteligente de Prueba Social (Notificaciones en Vivo ES / VE) --- */
const SOCIAL_PROOF_DATA = {
  ES: [
    { name: "Andrea Carrasco", city: "Madrid", action: "adquirió el Plan Web + Catálogo WhatsApp", niche: "Clínica Dental", time: "Hace 1 min" },
    { name: "Javier Morales", city: "Barcelona", action: "solicitó su App Completa + Panel Admin", niche: "Restaurante", time: "Hace 3 min" },
    { name: "Lucía Fernández", city: "Valencia", action: "solicitó su Demo Gratuita en 48h", niche: "Centro Estético", time: "Hace 5 min" },
    { name: "Carlos Mendoza", city: "Sevilla", action: "adquirió un Software de Gestión a Medida", niche: "Taller Automotriz", time: "Hace 7 min" },
    { name: "Marta Navarro", city: "Málaga", action: "adquirió el Plan Web Express", niche: "Inmobiliaria", time: "Hace 9 min" },
    { name: "Diego Ortega", city: "Bilbao", action: "solicitó su App de Reservas Barber Club", niche: "Barbería & Club", time: "Hace 12 min" },
    { name: "Elena Domínguez", city: "Zaragoza", action: "adquirió el Plan Web Express", niche: "Tienda 3D", time: "Hace 15 min" },
    { name: "Pablo Serrano", city: "Alicante", action: "adquirió el Pack Automatización", niche: "Reformas & Clima", time: "Hace 18 min" },
    { name: "Sofía Ruiz", city: "Murcia", action: "solicitó su Demo Gratuita en 48h", niche: "Veterinaria", time: "Hace 21 min" },
    { name: "Alejandro Gil", city: "Granada", action: "adquirió el Plan Web + Catálogo WhatsApp", niche: "Cafetería", time: "Hace 25 min" }
  ],
  VE: [
    { name: "José Benítez", city: "Caracas", action: "adquirió el Plan Web + Catálogo WhatsApp", niche: "Bodegón & Grill", time: "Hace 1 min" },
    { name: "Andrés Kraft", city: "Valencia", action: "solicitó su Software de Inventario y Caja", niche: "AutoTech & Repuestos", time: "Hace 3 min" },
    { name: "Gabriela Rojas", city: "Maracay", action: "adquirió el Plan Web Express", niche: "Odontología", time: "Hace 5 min" },
    { name: "Luisana Pérez", city: "Maracaibo", action: "adquirió el Plan Web + Catálogo WhatsApp", niche: "Estética & Spa", time: "Hace 7 min" },
    { name: "Ricardo Zambrano", city: "Lechería", action: "solicitó su Aplicación Móvil Instalable", niche: "Bienes Raíces", time: "Hace 10 min" },
    { name: "Mariana Villalobos", city: "Barquisimeto", action: "solicitó su Demo Gratuita en 48h", niche: "Pet Shop & Vet", time: "Hace 13 min" },
    { name: "Alejandro Silva", city: "Mérida", action: "adquirió el Plan Web Express", niche: "Reformas & Clima", time: "Hace 16 min" },
    { name: "Valentina Quintero", city: "San Cristóbal", action: "adquirió el Plan Web + Catálogo WhatsApp", niche: "Boutique", time: "Hace 19 min" },
    { name: "Daniela Acosta", city: "Puerto Ordaz", action: "adquirió el Pack Automatización", niche: "Clínica Estética", time: "Hace 22 min" },
    { name: "Fernando Méndez", city: "Caracas", action: "adquirió el Plan Web + Catálogo WhatsApp", niche: "Tienda 3D", time: "Hace 26 min" }
  ]
};

let socialProofDismissed = false;
let socialProofIndex = { ES: 0, VE: 0 };

function initSocialProofEngine() {
  if (document.getElementById("nova-social-toast")) return;

  const style = document.createElement("style");
  style.textContent = `
    .nc-social-toast {
      position: fixed;
      left: 20px;
      bottom: 54px;
      z-index: 65;
      max-width: 330px;
      width: calc(100vw - 40px);
      background: rgba(10, 16, 29, 0.94);
      backdrop-filter: blur(16px);
      border: 1px solid rgba(34, 211, 238, 0.35);
      border-radius: 16px;
      padding: 12px 14px;
      box-shadow: 0 18px 40px rgba(0, 0, 0, 0.6);
      display: flex;
      align-items: center;
      gap: 12px;
      color: #f8fafc;
      font-size: 0.82rem;
      line-height: 1.38;
      opacity: 0;
      transform: translateY(18px);
      pointer-events: none;
      transition: opacity 0.4s ease, transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .nc-social-toast.visible {
      opacity: 1;
      transform: translateY(0);
      pointer-events: auto;
    }
    .nc-social-avatar {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      flex-shrink: 0;
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.22), rgba(34, 211, 238, 0.22));
      border: 1px solid rgba(34, 211, 238, 0.4);
      color: #22d3ee;
      font-weight: 800;
      font-size: 0.85rem;
      display: grid;
      place-items: center;
    }
    .nc-social-meta {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 4px;
      font-size: 0.72rem;
      color: #94a3b8;
    }
    .nc-social-verified {
      color: #10b981;
      font-weight: 700;
    }
    .nc-social-close {
      background: none;
      border: none;
      color: #64748b;
      cursor: pointer;
      font-size: 1rem;
      padding: 2px 4px;
      align-self: flex-start;
    }
    .nc-social-close:hover { color: #f8fafc; }
    @media (max-width: 640px) {
      .nc-social-toast {
        left: 14px;
        bottom: 112px;
        max-width: 295px;
      }
    }
  `;
  document.head.appendChild(style);

  const toast = document.createElement("div");
  toast.id = "nova-social-toast";
  toast.className = "nc-social-toast";
  toast.innerHTML = `
    <div class="nc-social-avatar" id="nc-sp-initials">AC</div>
    <div style="flex:1; min-width:0;">
      <div><strong id="nc-sp-name" style="color:#fff;">Andrea Carrasco</strong> <span style="color:#94a3b8;">(<span id="nc-sp-city">Madrid</span>)</span></div>
      <div id="nc-sp-action" style="color:#e2e8f0; margin-top:1px;">solicitó su Demo Gratuita en 48h</div>
      <div class="nc-social-meta">
        <span class="nc-social-verified">✓ Cliente Verificado</span>
        <span>·</span>
        <span id="nc-sp-niche">Clínica Dental</span>
        <span>·</span>
        <span id="nc-sp-time">Hace 2 min</span>
      </div>
    </div>
    <button type="button" class="nc-social-close" id="nc-sp-close" aria-label="Cerrar notificación">×</button>
  `;
  document.body.appendChild(toast);

  document.getElementById("nc-sp-close")?.addEventListener("click", () => {
    socialProofDismissed = true;
    toast.classList.remove("visible");
  });

  function showNextSocialNotification() {
    if (socialProofDismissed) return;
    const chatOpen = document.getElementById("nova-chat-box")?.classList.contains("open");
    const modalOpen = document.getElementById("demo-modal")?.classList.contains("open");
    if (chatOpen || modalOpen) {
      setTimeout(showNextSocialNotification, 10000);
      return;
    }

    const list = SOCIAL_PROOF_DATA[currentRegion] || SOCIAL_PROOF_DATA.ES;
    const idx = socialProofIndex[currentRegion] % list.length;
    const item = list[idx];
    socialProofIndex[currentRegion]++;

    const initials = item.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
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

  if (titleEl) titleEl.textContent = `Vista Previa: ${demo.title}`;
  if (iframeEl) iframeEl.src = demo.url;
  if (newTabEl) newTabEl.href = demo.url;
  if (wantBtnEl) {
    wantBtnEl.href = buildWhatsAppUrl(
      currentRegion,
      `Hola, vi la demo "${demo.title}" en NovaClick Studio y quiero una web así para mi negocio.`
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
  const sym = AGENCY_CONFIG.pricing[currentRegion].symbol;
  const gain = Math.round(leads * 0.15 * ticket);

  document.getElementById("roi-leads-val").textContent = leads;
  document.getElementById("roi-ticket-val").textContent = sym === "€" ? `${ticket} €` : `$${ticket}`;
  document.getElementById("roi-output").textContent = sym === "€" ? `+${gain} € / mes` : `+$${gain} / mes`;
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
  div.className = `msg ${role}`;

  if (role === "bot") {
    div.innerHTML = formatBotHtml(text);
  } else {
    div.textContent = text;
  }

  if (includeWhatsAppBtn) {
    const waLink = document.createElement("a");
    waLink.href = buildWhatsAppUrl(
      currentRegion,
      `Hola equipo de NovaClick Studio, hablé con NOVA en su web y quiero avanzar con mi prototipo (${currentRegion}).`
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
  const isES = currentRegion === "ES";

  if (q.includes("app") || q.includes("aplicacion") || q.includes("aplicación") || q.includes("software") || q.includes("sistema")) {
    return isES
      ? "¡Por supuesto! En NovaClick Studio diseñamos y construimos **aplicaciones completas y software a medida** para tu negocio. Podemos desarrollar tu propia **App Instalable en Android e iPhone** con tu marca (desde **540 €**) o una **Aplicación Completa con Panel Administrativo y Base de Datos en la nube** (desde **790 €**), pago único y sin comisiones. Lo mejor: **primero diseñamos tu prototipo funcional en 72 horas para que lo pruebes en tu móvil antes de invertir un centavo**. ¿Cómo se llama tu proyecto o negocio para empezar?"
      : "¡Por supuesto! En NovaClick Studio diseñamos y construimos **aplicaciones completas y software a medida** para tu negocio. Podemos desarrollar tu propia **App Instalable en Android e iPhone** con tu marca (desde **$260**) o una **Aplicación Completa con Panel Administrativo y Base de Datos en la nube** (desde **$380**), pago único y sin comisiones. Lo mejor: **primero diseñamos tu prototipo funcional en 72 horas para que lo pruebes en tu móvil antes de invertir un centavo**. ¿Cómo se llama tu proyecto o negocio para empezar?";
  }
  if (q.includes("precio") || q.includes("cuesta") || q.includes("vale") || q.includes("tiempo")) {
    return isES
      ? "En España tenemos **Web Express en 190 €** (entrega 48h), **Web + Catálogo WhatsApp en 290 €**, **Software a Medida desde 450 €** y **Aplicaciones Completas desde 540 €** (todo pago único). Primero ves tu prototipo funcionando en tu móvil antes de pagar. ¿Qué tipo de negocio o app tienes en mente?"
      : "En Venezuela arrancamos en **$79 la Web Express**, **$139 con Catálogo WhatsApp** (0% comisiones), **Software a Medida desde $220** y **Aplicaciones Completas desde $260** (pago único). Primero ves tu prototipo funcionando en tu móvil antes de invertir. ¿Qué negocio o idea quieres lanzar?";
  }
  if (q.includes("catalogo") || q.includes("tienda") || q.includes("restaurante") || q.includes("comida")) {
    return "Con nuestra **App de Pedidos / Catálogo Interactivo a WhatsApp** tus clientes arman su carrito desde el celular y te llega el pedido calculado listo para cobrar, **sin pagar comisiones del 30%**. ¿Quieres que preparemos un prototipo con tu marca en 48h?";
  }
  return "Cada cliente que escribe fuera de horario y no puede reservar o comprar al instante es un ingreso que se lleva tu competencia. En **NovaClick Studio** diseñamos webs, software y aplicaciones completas a medida, y **primero preparamos tu prototipo funcional para que lo pruebes en tu móvil antes de invertir un centavo**. ¿Cómo se llama tu negocio y qué deseas construir?";
}

async function askNovaAI(userText) {
  if (novaBusy) return;
  novaBusy = true;

  const submitBtn = document.querySelector("#nova-form button[type='submit']");
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "...";
  }

  appendNovaMsg(userText, "user");
  novaHistory.push({ role: "user", text: userText });

  const typing = document.createElement("div");
  typing.className = "msg bot";
  typing.textContent = "NOVA está diseñando la mejor solución para ti...";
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
        history: novaHistory.slice(-8)
      })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detalle || data.error || "API proxy unavailable");
    }
    replyText = data.reply || localNovaFallback(userText);
  } catch (err) {
    console.warn("NOVA usó respaldo local:", err.message);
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
    btn.addEventListener("click", () => setRegion(btn.dataset.region));
  });

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderDemos(btn.dataset.filter);
    });
  });

  document.getElementById("roi-leads")?.addEventListener("input", updateROI);
  document.getElementById("roi-ticket")?.addEventListener("input", updateROI);

  document.getElementById("quick-demo-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const business = document.getElementById("lead-business").value.trim();
    const niche = document.getElementById("lead-niche").value;
    const service = document.getElementById("lead-service").value;
    const region = document.getElementById("lead-region").value;
    const msg = `Hola NovaClick Studio, soy de "${business}" (${niche}). Quiero solicitar una demo gratuita de: ${service}.`;
    window.open(buildWhatsAppUrl(region, msg), "_blank", "noopener,noreferrer");
  });

  document.querySelectorAll("[data-plan-cta]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const plan = btn.dataset.planCta;
      const msg = `Hola NovaClick Studio, quiero activar el plan "${plan}" (${currentRegion}).`;
      window.open(buildWhatsAppUrl(currentRegion, msg), "_blank", "noopener,noreferrer");
    });
  });

  document.getElementById("close-modal")?.addEventListener("click", () => {
    document.getElementById("demo-modal")?.classList.remove("open");
    const iframeEl = document.getElementById("demo-iframe");
    if (iframeEl) iframeEl.src = "about:blank";
  });
  document.getElementById("view-desktop")?.addEventListener("click", () => {
    document.getElementById("modal-frame-wrap")?.classList.remove("mobile-view");
  });
  document.getElementById("view-mobile")?.addEventListener("click", () => {
    document.getElementById("modal-frame-wrap")?.classList.add("mobile-view");
  });

  const chatBox = document.getElementById("nova-chat-box");
  const nudge = document.getElementById("nova-nudge");

  document.getElementById("nova-toggle-btn")?.addEventListener("click", () => {
    chatBox?.classList.toggle("open");
    if (nudge) nudge.style.display = "none";
  });
  nudge?.addEventListener("click", (e) => {
    if (e.target.id === "close-nudge") {
      nudge.style.display = "none";
      return;
    }
    chatBox?.classList.add("open");
    nudge.style.display = "none";
  });
  document.getElementById("nova-close-chat")?.addEventListener("click", () => {
    chatBox?.classList.remove("open");
  });
  document.querySelectorAll("[data-chip]").forEach((chip) => {
    chip.addEventListener("click", () => askNovaAI(chip.dataset.chip));
  });
  document.getElementById("nova-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("nova-input");
    const val = input ? input.value.trim() : "";
    if (!val) return;
    input.value = "";
    askNovaAI(val);
  });

  appendNovaMsg(
    "¡Hola! Soy **NOVA**, Arquitecto de Software y Apps en **NovaClick Studio**. Cuéntame qué aplicación, sistema o web quieres crear para tu negocio y te diseño la solución ideal. ¿Qué proyecto tienes en mente?",
    "bot"
  );

  renderDemos("all");
  setRegion("ES");
  initSocialProofEngine();
});
