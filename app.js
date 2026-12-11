// Configuración central de NovaClick Studio
const AGENCY_CONFIG = {
  brandName: "NovaClick Studio",
  whatsapp: {
    ES: "34691854823",
    VE: "584120000000"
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
        { market: "Mercado ES: 900 € – 2.000 €", price: "440 €", note: "Setup + 49 €/mes soporte e IA" }
      ]
    }
  }
};

// Catálogo centralizado de los 9 demos con tus rutas exactas en /demos/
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

  // Compatibilidad tanto si el botón usa data-filter="comida" o data-filter="catalogo"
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

function appendNovaMsg(text, role, includeWhatsAppBtn = false) {
  const container = document.getElementById("nova-messages");
  if (!container) return;
  const div = document.createElement("div");
  div.className = `msg ${role}`;
  div.textContent = text;

  if (includeWhatsAppBtn) {
    const waLink = document.createElement("a");
    waLink.href = buildWhatsAppUrl(
      currentRegion,
      `Hola, hablé con NOVA IA en su web y quiero avanzar con mi propuesta (${currentRegion}).`
    );
    waLink.target = "_blank";
    waLink.rel = "noopener noreferrer";
    waLink.className = "btn btn-primary btn-sm";
    waLink.style.marginTop = "8px";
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

  if (q.includes("precio") || q.includes("cuesta") || q.includes("vale") || q.includes("tiempo")) {
    return isES
      ? "En España tenemos Web Express en 190 € (entrega 48h, pago único), Web + Catálogo WhatsApp en 290 € y Pack Automatización IA en 440 €. Primero ves tu demo funcional en 48h antes de pagar. ¿De qué sector es tu negocio?"
      : "En Venezuela arrancamos en $79 la Web Express, $139 con Catálogo WhatsApp (0% comisiones) y $219 el Pack IA. Primero ves tu demo funcional en 48h sin compromiso. ¿Qué vendes actualmente?";
  }
  if (q.includes("catalogo") || q.includes("tienda") || q.includes("restaurante") || q.includes("comida")) {
    return "Con un Catálogo Interactivo a WhatsApp el cliente arma su carrito y te llega el pedido listo para cobrar, sin comisiones ni PDFs pesados. ¿Quieres que armemos una demo con tus productos en 48h?";
  }
  return "Cada mensaje sin responder o cita sin confirmar es dinero que se queda en el camino. En NovaClick Studio preparamos tu propuesta funcional en 48h para que la pruebes antes de invertir. ¿Cómo se llama tu negocio y qué vendes?";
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
  typing.textContent = "NOVA está analizando tu negocio...";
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

  // Modal controls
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

  // NOVA Chat controls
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
    "¡Hola! Soy NOVA, el bot inteligente en vivo de NovaClick Studio. Cuéntame qué proyecto o negocio tienes en mente y te digo cómo convertir más clientes desde hoy. ¿Qué negocio tienes?",
    "bot"
  );

  renderDemos("all");
  setRegion("ES");
});
