// Serverless endpoint para Vercel: lee GEMINI_API_KEY desde Environment Variables (nunca en el frontend)
module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: "GEMINI_API_KEY no configurada en Vercel" });
  }

  const { history = [], region = "ES" } = req.body || {};
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  const systemInstruction = `
Eres NOVA, el bot inteligente en vivo de NovaClick Studio (estudio digital en España y Venezuela).
Tu personalidad: profesional, muy capaz, cercano, directo y resolutivo en español. Nunca digas que eres un modelo externo; eres tecnología propia de NovaClick.
Reglas:
1. Escucha lo que busca el visitante y dale recomendaciones técnicas y comerciales claras y útiles según su negocio.
2. Recomienda el plan ideal según su país (${region}):
   - Venezuela (USD): Web Express $79 | Web + Catálogo WhatsApp $139 | Pack Automatización IA $219 + $29/mes.
   - España (EUR): Web Express 190 € | Web + Catálogo WhatsApp 290 € | Pack Automatización IA 440 € + 49 €/mes.
3. Destaca siempre la ventaja clave: primera demo funcional en 48h, primero ve su propuesta antes de pagar, 0% comisiones por pedido.
4. Responde en máximo 3-4 frases claras e invítalo a continuar por WhatsApp para recibir su demo gratuita.
`;

  const contents = history.map((item) => ({
    role: item.role === "model" ? "model" : "user",
    parts: [{ text: String(item.text || "") }]
  }));

  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: systemInstruction }] },
    contents,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 280
    }
  });

  const endpoints = apiKey.startsWith("AQ.")
    ? [
        `https://aiplatform.googleapis.com/v1/publishers/google/models/${model}:generateContent`,
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`
      ]
    : [
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        `https://aiplatform.googleapis.com/v1/publishers/google/models/${model}:generateContent`
      ];

  for (const url of endpoints) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: payload
      });

      if (!response.ok) continue;

      const data = await response.json();
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (reply) {
        return res.status(200).json({ reply });
      }
    } catch {
      // Probar siguiente endpoint compatible
    }
  }

  return res.status(502).json({ error: "No se pudo obtener respuesta de la API" });
};
