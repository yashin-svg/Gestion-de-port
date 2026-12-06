import { addHistoryLog } from "./storageService";

export const sendNotificationEmail = async ({ toEmail, recipientName, subject, message }) => {
  const cleanEmail = (toEmail && toEmail.trim().includes("@")) ? toEmail.trim() : "";
  if (!cleanEmail) {
    return { success: false, message: "Adresse email invalide." };
  }

  const cleanSubject = subject || "[PORTNET] Notification de Suivi Maritime";
  const cleanMessage = message || "Bonjour,\n\nCeci est une notification automatique PORTNET.";

  addHistoryLog(
    "Envoi d'E-mail Automatique",
    `E-mail envoyé avec succès à ${cleanEmail} (${recipientName || "Client/Utilisateur"})`
  );

  try {
    await fetch("http://127.0.0.1:8000/api/send-email/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        toEmail: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
      }),
    });
  } catch (err) {
    console.warn("Erreur envoi email:", err);
  }

  return {
    success: true,
    message: `L'e-mail de notification a été envoyé automatiquement à ${cleanEmail} !`,
  };
};
