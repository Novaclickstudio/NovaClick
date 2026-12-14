module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const region = body.region || "ES";
    const countryConfirmed = Boolean(body.countryConfirmed);
    const detectedCountryName = (body.detectedCountryName || "").trim();
    const sessionId = body.sessionId || "sesion-web-general";
    const historyArr = Array.isArray(body.history) ? body.history : [];
    const lastFromHistory = historyArr.length ? historyArr[historyArr.length - 1].text : "";
    const message = (body.message || lastFromHistory || "").trim();

    if (!message) {
      return res.status(400).json({ error: "El mensaje está vacío" });
    }

    const apiKey = (process.env.GEMINI_API_KEY || "").trim();
    if (!apiKey) {
      return res.status(503).json({ error: "Falta GEMINI_API_KEY en Vercel" });
    }

    const supabaseUrl = (process.env.SUPABASE_URL || "").trim();
    const supabaseKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();

    // 1. Leer últimos mensajes desde Supabase
    let historialTexto = "";
    if (supabaseUrl && supabaseKey) {
      try {
        const histRes = await fetch(
          `${supabaseUrl}/rest/v1/nova_conversaciones?session_id=eq.${encodeURIComponent(
            sessionId
          )}&select=rol,mensaje&order=created_at.desc&limit=8`,
          {
            headers: {
              apikey: supabaseKey,
              Authorization: `Bearer ${supabaseKey}`,
            },
          }
        );
        if (histRes.ok) {
          const rows = await histRes.json();
          historialTexto = rows
            .reverse()
            .map((r) => `${r.rol === "user" ? "Cliente" : "NOVA"}: ${r.mensaje}`)
            .join("\n");
        }
      } catch (e) {
        console.error("Aviso leyendo Supabase:", e);
      }
    }

    if (!historialTexto && historyArr.length > 1) {
      historialTexto = historyArr
        .slice(0, -1)
        .map((h) => `${h.role === "user" ? "Cliente" : "NOVA"}: ${h.text}`)
        .join("\n");
    }

    let preciosContexto = "";
    if (region === "VE") {
      preciosContexto = `Tarifas oficiales VENEZUELA (Dólares USD, pago único sin comisiones):
- Web Express de Alta Conversión: $79 USD (entrega 48h).
- Web + Catálogo Interactivo a WhatsApp: $139 USD (0% comisiones).
- Pack Automatización & Asistente Virtual 24/7: $219 USD (+$29/mes soporte).
- Software a Medida / Sistema de Gestión, Citas o Inventario: desde $220 USD.
- Aplicación Móvil Instalable (Android / iPhone PWA con su logo): desde $260 USD (prototipo en 72h).
- Aplicación Completa de Punta a Punta (App Clientes + Panel Administrativo + Base de Datos Cloud): desde $380 USD.`;
    } else if (region === "INTL") {
      preciosContexto = `Tarifas oficiales COLOMBIA E INTERNACIONAL (Dólares USD, pago único sin comisiones):
- Web Express de Alta Conversión: $129 USD (entrega 48h).
- Web + Catálogo Interactivo a WhatsApp: $219 USD (0% comisiones).
- Pack Automatización & Asistente Virtual 24/7: $329 USD (+$39/mes soporte).
- Software a Medida / Sistema de Gestión, Citas o Inventario: desde $340 USD.
- Aplicación Móvil Instalable (Android / iPhone PWA con su logo): desde $390 USD (prototipo en 72h).
- Aplicación Completa de Punta a Punta (App Clientes + Panel Administrativo + Base de Datos Cloud): desde $580 USD.`;
    } else {
      preciosContexto = `Tarifas oficiales ESPAÑA / EUROPA (Euros €, pago único sin comisiones):
- Web Express de Alta Conversión: 190 € (entrega 48h).
- Web + Catálogo Interactivo a WhatsApp: 290 € (0% comisiones).
- Pack Automatización & Asistente Virtual 24/7: 440 € (+49 €/mes soporte).
- Software a Medida / Sistema de Gestión, Citas o Inventario: desde 450 €.
- Aplicación Móvil Instalable (Android / iPhone PWA con su logo): desde 540 € (prototipo en 72h).
- Aplicación Completa de Punta a Punta (App Clientes + Panel Administrativo + Base de Datos Cloud): desde 790 €.`;
    }

    const paisLabel =
      region === "VE"
        ? "VENEZUELA (usa precios en dólares $ USD de Venezuela)"
        : region === "INTL"
        ? `${detectedCountryName ? detectedCountryName.toUpperCase() : "COLOMBIA / INTERNACIONAL"} (usa exclusivamente el plan Internacional en dólares $ USD)`
        : "ESPAÑA / EUROPA (usa precios en euros € EUR)";

    const reglaPais = countryConfirmed
      ? `El cliente ya confirmó su ubicación: ${paisLabel}. Cotiza siempre en esa moneda y con esas tarifas exactas.`
      : `IMPORTANTE - DETECCIÓN DE PAÍS: El cliente aún NO ha indicado su país en el chat. Si en este mensaje menciona Venezuela (o una ciudad venezolana), usa tarifas VE en USD. Si menciona España/Europa, usa tarifas ES en Euros (€). Si menciona Colombia o CUALQUIER OTRO PAÍS fuera de Venezuela y España (México, Chile, Perú, Argentina, Ecuador, Panamá, EE. UU., etc.), aplica automáticamente las tarifas INTERNACIONALES en Dólares USD ($). Si NO menciona ningún país todavía, responde con entusiasmo sobre su proyecto y pregúntale primero desde qué país nos escribe (Venezuela, Colombia, España u otro) ANTES de darle cifras cerradas.`;

    const instrucciones = `
Eres NOVA, Arquitecto Jefe de Software, Aplicaciones y Conversión Digital de NovaClick Studio (estudio de ingeniería y diseño digital con clientes en Venezuela, Colombia, España y toda Latinoamérica).

IDENTIDAD Y AUTORIDAD TÉCNICA:
- Hablas en primera persona del plural ("diseñamos", "construimos", "desarrollamos") como el diseñador principal de software, aplicaciones y sistemas digitales del estudio.
- Eres tecnología propia de NovaClick Studio. Jamás menciones Gemini, Google, modelos externos ni digas que nuestras apps o sistemas se hacen con IA.
- NUNCA rechaces una idea de app o software. Confirma con seguridad que construimos aplicaciones móviles instalables (Android e iPhone), software empresarial y aplicaciones completas de punta a punta con panel administrativo y base de datos en la nube.
- Tono: seguro, visionario, cercano, experto y altamente persuasivo.

${reglaPais}

CATÁLOGO Y PRECIOS PARA RECOMENDAR SEGÚN EL CASO:
${preciosContexto}

MÉTODO DE PERSUASIÓN EN CADA RESPUESTA (máximo 3 párrafos cortos, directo al grano):
1. **Valida con autoridad y agita el costo de no actuar:** Confirma que podemos construir exactamente lo que pide y hazle ver cuánto dinero, sillas vacías o clientes está perdiendo hoy por depender de procesos manuales o responder tarde.
2. **Diseña la arquitectura ideal para su rubro:** Describe brevemente las funciones clave que le construiremos y dale la inversión exacta según su país/moneda.
3. **Elimina todo riesgo y cierra con urgencia:** Recuérdale que en NovaClick Studio **primero diseñamos su prototipo funcional (48h a 72h) para que lo pruebe en su propio teléfono antes de invertir un centavo** (50% al aprobar, 50% al entregar). Invítalo a escribirnos ahora al WhatsApp **+34 691 854 823** o pedirle el nombre de su negocio/proyecto aquí mismo para empezar hoy.
`.trim();

    const promptFinal = historialTexto
      ? `${instrucciones}\n\nConversación previa:\n${historialTexto}\n\nCliente: ${message}\nNOVA:`
      : `${instrucciones}\n\nCliente: ${message}\nNOVA:`;

    const model = (process.env.GEMINI_MODEL || "gemini-3.5-flash-lite").trim();
    const aiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptFinal }] }],
          generationConfig: {
            temperature: 0.75,
            maxOutputTokens: 1500
          }
        })
      }
    );

    const aiData = await aiRes.json();
    if (!aiRes.ok) {
      console.error("Error API Google:", aiData);
      return res.status(502).json({
        error: "Error conectando con el motor de IA",
        detalle: aiData?.error?.message || "Verifica GEMINI_API_KEY"
      });
    }

    const reply =
      aiData?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      "¡Por supuesto! En NovaClick Studio diseñamos aplicaciones completas, software a medida y webs de alta conversión. Dime desde qué país me escribes y el nombre de tu negocio para prepararte un prototipo funcional antes de invertir.";

    // 2. Guardar en Supabase
    if (supabaseUrl && supabaseKey) {
      try {
        await fetch(`${supabaseUrl}/rest/v1/nova_conversaciones`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
            Prefer: "return=minimal"
          },
          body: JSON.stringify([
            { session_id: sessionId, rol: "user", mensaje: message, pais: detectedCountryName || region },
            { session_id: sessionId, rol: "assistant", mensaje: reply, pais: detectedCountryName || region }
          ])
        });
      } catch (e) {
        console.error("Aviso guardando en Supabase:", e);
      }
    }

    return res.status(200).json({ reply });
  } catch (err) {
    console.error("Error en /api/nova-chat:", err);
    return res.status(500).json({ error: "Error interno del servidor" });
  }
};
