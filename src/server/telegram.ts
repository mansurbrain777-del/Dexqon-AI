import "server-only";

/** Ixtiyoriy: TELEGRAM_BOT_TOKEN va TELEGRAM_CHAT_ID berilsa, bildirishnoma botga ketadi */
export async function notifyTelegram(text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return false;
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text }),
    });
    return r.ok;
  } catch {
    return false;
  }
}
