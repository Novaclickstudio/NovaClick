function getNovaSessionId() {
  let sid = localStorage.getItem("nova_session_id");
  if (!sid) {
    sid = "ses_" + Date.now().toString(36) + "_" + Math.random().toString(36).substring(2, 8);
    localStorage.setItem("nova_session_id", sid);
  }
  return sid;
}

async function askNovaAI(userText) {
  appendNovaMsg(userText, "user");
  novaHistory.push({ role: "user", text: userText });

  const typing = document.createElement("div");
  typing.className = "msg bot";
  typing.textContent = "NOVA está analizando tu negocio...";
  const container = document.getElementById("nova-messages");
  container.appendChild(typing);
  container.scrollTop = container.scrollHeight;

  let replyText = "";
  try {
    if (window.location.protocol === "file:") {
      throw new Error("Local file mode");
    }
    const res = await fetch(AGENCY_CONFIG.novaApiEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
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
  }

  typing.remove();
  novaHistory.push({ role: "model", text: replyText });
  appendNovaMsg(replyText, "bot", true);
}
