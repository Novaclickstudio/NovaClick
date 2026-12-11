let novaBusy = false;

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
