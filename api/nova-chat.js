// Genera o recupera un ID de sesión para que Supabase recuerde el chat del visitante
let sessionId = localStorage.getItem("nova_session_id");
if (!sessionId) {
  sessionId = "ses_" + Math.random().toString(36).substring(2, 12);
  localStorage.setItem("nova_session_id", sessionId);
}

const response = await fetch("/api/nova-chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    message: textoUsuario, // <-- Asegúrate de usar aquí la variable del texto que escribió el usuario
    sessionId: sessionId,
  }),
});

const data = await response.json();
if (data.reply) {
  // Aquí muestras data.reply en la burbuja de NOVA
}
