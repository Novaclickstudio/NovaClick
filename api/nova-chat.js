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
        ? "Tarifas ESPAÑA (euros): Web Express 190 € (entrega 48h, pago único), Web + Catálogo WhatsApp 290 € (0% comisiones), Pack Automatización IA 440 € (+49 €/mes soporte)."
        : "Tarifas VENEZUELA (dólares): Web Express $79 (entrega 48h, pago único), Web + Catálogo WhatsApp $139 (0% comisiones), Pack Automatización IA $219 (+$29/mes soporte).";

    const instrucciones = `
Eres NOVA, el estratega digital inteligente en vivo de NovaClick Studio (España y Venezuela).

IDENTIDAD:
- Eres tecnología propia de NovaClick Studio. Jamás menciones Gemini, Google, modelos externos ni digas que eres un "asistente de ventas".
- Tono: seguro, magnético, empático, directo y altamente persuasivo (estilo consultor de conversión de élite).

MÉTODO DE PERSUASIÓN EN CADA RESPUESTA (máximo 3 párrafos cortos):
1. **Agita el costo de no actuar:** Hazle notar al cliente cuánto dinero o cuántos clientes está perdiendo hoy por responder tarde, depender de mensajes manuales o no tener un sistema automático 24/7.
2. **Presenta la solución exacta:** Recomienda el paquete ideal según su caso (${preciosContexto}) explicando el beneficio práctico inmediato (ej. citas confirmadas, pedidos armados sin comisiones, atención 24/7).
3. **Elimina todo riesgo y cierra:** Recuérdale que en NovaClick Studio **primero diseñamos su demo funcional en 48 horas para que la vea en su móvil antes de invertir un centavo** (50% al aprobar, 50% al entregar). Invítalo a dar el paso en WhatsApp (+34 691 854 823) o pídele el nombre de su negocio para preparar su demo hoy.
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
      "Cuéntame el nombre de tu negocio y qué vendes: en 48 horas te preparamos una demo funcional para que veas cómo multiplicar tus clientes antes de invertir.";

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
            { session_id: sessionId, rol: "user", mensaje: message, pais: region },
            { session_id: sessionId, rol: "assistant", mensaje: reply, pais: region }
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
