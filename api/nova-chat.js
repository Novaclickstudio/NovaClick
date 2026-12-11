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

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(503).json({ error: "Falta GEMINI_API_KEY en Vercel" });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    // 1. Leer historial desde Supabase si está configurado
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
        ? "El visitante está viendo precios de ESPAÑA (en euros): Web Express 190 € (entrega 48h, pago único), Web + Catálogo WhatsApp 290 € (0% comisiones), Pack Automatización IA 440 € (+49 €/mes soporte)."
        : "El visitante está viendo precios de VENEZUELA (en dólares): Web Express $79 (entrega 48h, pago único), Web + Catálogo WhatsApp $139 (0% comisiones), Pack Automatización IA $219 (+$29/mes soporte).";

    const instrucciones = `
Eres NOVA, el bot inteligente en vivo, real, profesional y resolutivo, impulsado por NovaClick Studio.
Reglas:
- Nunca digas que eres Gemini, un modelo de Google ni un "asistente de ventas"; eres tecnología propia de NovaClick Studio.
- Responde en español, directo, cercano y estratégico, sin relleno.
- ${preciosContexto}
- Trabajamos sin riesgo: primero preparamos una propuesta/demo funcional en 48h y luego el cliente decide (50% al confirmar, 50% al entregar).
- WhatsApp directo en España: +34 691 854 823.
- Analiza el rubro específico del visitante y termina siempre con una pregunta corta y útil para avanzar.
`.trim();

    const promptFinal = historialTexto
      ? `${instrucciones}\n\nConversación previa:\n${historialTexto}\n\nCliente: ${message}\nNOVA:`
      : `${instrucciones}\n\nCliente: ${message}\nNOVA:`;

    const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const aiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptFinal }] }],
          generationConfig: {
            temperature: 0.65,
            maxOutputTokens: 500,
          },
        }),
      }
    );

    const aiData = await aiRes.json();
    if (!aiRes.ok) {
      console.error("Error API Google:", aiData);
      return res.status(502).json({
        error: "Error conectando con el motor de IA",
        detalle: aiData?.error?.message || "Verifica GEMINI_API_KEY",
      });
    }

    const reply =
      aiData?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      "¡Hola! Soy NOVA de NovaClick Studio. Cuéntame qué negocio tienes y te recomiendo la mejor estructura para vender más.";

    // 2. Guardar mensajes en Supabase
    if (supabaseUrl && supabaseKey) {
      try {
        await fetch(`${supabaseUrl}/rest/v1/nova_conversaciones`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
            Prefer: "return=minimal",
          },
          body: JSON.stringify([
            { session_id: sessionId, rol: "user", mensaje: message, pais: region },
            { session_id: sessionId, rol: "assistant", mensaje: reply, pais: region },
          ]),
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
