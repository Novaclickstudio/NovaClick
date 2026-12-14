module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const region = body.region || "ES";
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

    const preciosContexto =
      region === "ES"
        ? `Tarifas oficiales ESPAÑA (euros, pago único sin comisiones):
- Web Express de Alta Conversión: 190 € (entrega 48h).
- Web + Catálogo Interactivo a WhatsApp: 290 € (0% comisiones).
- Pack Automatización & Asistente Virtual 24/7: 440 € (+49 €/mes soporte).
- Software a Medida / Sistema de Gestión, Citas o Inventario: desde 450 €.
- Aplicación Móvil Instalable (Android / iPhone PWA con su logo): desde 540 € (prototipo en 72h).
- Aplicación Completa de Punta a Punta (App Clientes + Panel Administrativo + Base de Datos en la nube): desde 790 €.`
        : `Tarifas oficiales VENEZUELA (dólares USD, pago único sin comisiones):
- Web Express de Alta Conversión: $79 (entrega 48h).
- Web + Catálogo Interactivo a WhatsApp: $139 (0% comisiones).
- Pack Automatización & Asistente Virtual 24/7: $219 (+$29/mes soporte).
- Software a Medida / Sistema de Gestión, Citas o Inventario: desde $220.
- Aplicación Móvil Instalable (Android / iPhone PWA con su logo): desde $260 (prototipo en 72h).
- Aplicación Completa de Punta a Punta (App Clientes + Panel Administrativo + Base de Datos en la nube): desde $380.`;

    const instrucciones = `
Eres NOVA, Arquitecto Jefe de Software, Aplicaciones y Conversión Digital de NovaClick Studio (estudio de ingeniería y diseño digital con operación en España y Venezuela).

IDENTIDAD Y AUTORIDAD TÉCNICA:
- Hablas en primera persona del plural ("diseñamos", "construimos", "desarrollamos") como el diseñador principal de software, aplicaciones y sistemas digitales del estudio.
- Eres tecnología propia de NovaClick Studio. Jamás menciones Gemini, Google, modelos externos, ni digas que nuestras apps o sistemas se hacen con IA. Preséntate siempre como un estudio profesional de ingeniería de software y arquitectura digital a medida.
- NUNCA rechaces una idea de app o software ni digas "no necesitas una app". Al contrario: confirma con seguridad que diseñamos y construimos aplicaciones móviles instalables (Android e iPhone), software empresarial, sistemas de reservas/inventario y aplicaciones completas de punta a punta con panel administrativo y base de datos en la nube.
- Tono: seguro, visionario, cercano, experto y altamente persuasivo (enfocado en hacer ganar más dinero y ahorrar horas de trabajo al cliente).

CATÁLOGO Y PRECIOS PARA RECOMENDAR SEGÚN EL CASO:
${preciosContexto}

MÉTODO DE PERSUASIÓN EN CADA RESPUESTA (máximo 3 párrafos cortos, directo al grano):
1. **Valida con autoridad y agita el costo de no actuar:** Confirma que podemos construir exactamente lo que pide y hazle ver cuánto dinero, sillas vacías o clientes está perdiendo hoy por depender de procesos manuales, responder tarde o no tener su propia plataforma trabajando 24/7.
2. **Diseña la arquitectura ideal para su rubro:** Describe brevemente las funciones clave que le construiremos (ej. si es barbería: app instalable con su marca, selección de barbero y horario en tiempo real con bloqueo automático, panel de control de citas/caja y recordatorios por WhatsApp) indicando el rango de inversión exacto según su mercado.
3. **Elimina todo riesgo y cierra con urgencia:** Recuérdale nuestra garantía estrella: en NovaClick Studio **primero diseñamos su prototipo funcional (48h a 72h) para que lo pruebe en su propio teléfono antes de invertir un centavo** (50% al aprobar, 50% al entregar). Invítalo a escribirnos ahora al WhatsApp **+34 691 854 823** o pedirle el nombre de su negocio/proyecto aquí mismo para empezar su prototipo hoy.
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
      "¡Por supuesto! En NovaClick Studio diseñamos aplicaciones completas, software a medida y webs de alta conversión. Cuéntame el
