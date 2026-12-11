export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  try {
    const { message, sessionId = "default-session" } = req.body || {};
    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Falta el mensaje" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "Falta GEMINI_API_KEY en Vercel" });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    // 1. Recuperar historial reciente desde Supabase (si está configurado)
    let historialTexto = "";
    if (supabaseUrl && supabaseKey) {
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
    }

    // 2. Instrucciones de NOVA (Bot inteligente en vivo de NovaClick Studio)
    const systemPrompt = `
Eres NOVA, un bot inteligente en vivo, real, profesional y resolutivo, impulsado por NovaClick Studio.
Nunca digas que eres un asistente de ventas ni menciones modelos externos; eres tecnología de NovaClick Studio.
Ayudas a negocios en España y Venezuela a elegir entre:
- Web Express (entrega 48h, pago único, optimizada para móvil y WhatsApp).
- Web + Catálogo WhatsApp (0% comisiones por venta, pedidos directos a WhatsApp).
- Pack Automatización IA (web a medida + bot 24/7 + agenda/captación de clientes).
Responde claro, directo, sin relleno, haciendo una pregunta útil al final para avanzar y ofreciendo pasar a WhatsApp (+34 691 854 823) cuando convenga.
`.trim();

    const promptFinal = historialTexto
      ? `${systemPrompt}\n\nConversación previa:\n${historialTexto}\n\nCliente: ${message}\nNOVA:`
      : `${systemPrompt}\n\nCliente: ${message}\nNOVA:`;

    // 3. Llamada a la API de Gemini
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptFinal }] }],
          generationConfig: {
            temperature: 0.6,
            maxOutputTokens: 450,
          },
        }),
      }
    );

    const data = await geminiRes.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      "Estoy aquí en vivo. Cuéntame qué tipo de negocio tienes y qué objetivo buscas esta semana.";

    // 4. Guardar turno del usuario y de NOVA en Supabase
    if (supabaseUrl && supabaseKey) {
      await fetch(`${supabaseUrl}/rest/v1/nova_conversaciones`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          Prefer: "return=minimal",
        },
        body: JSON.stringify([
          { session_id: sessionId, rol: "user", mensaje: message },
          { session_id: sessionId, rol: "assistant", mensaje: reply },
        ]),
      });
    }

    return res.status(200).json({ reply });
  } catch (err) {
    console.error("Error en /api/nova-chat:", err);
    return res.status(500).json({ error: "Error interno al consultar NOVA" });
  }
}
