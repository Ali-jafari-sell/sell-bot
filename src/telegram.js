/**
 * توابع ارتباط با API تلگرام
 */

/**
 * ارسال پیام متنی
 * @param {number} chatId - شناسه چت
 * @param {string} text - متن پیام
 * @param {object} env - Environment variables
 * @param {array} keyboard - صفحه‌کلید (اختیاری)
 * @param {number} replyToMessageId - پاسخ به پیام‌ای خاص (اختیاری)
 */
export async function sendMessage(chatId, text, env, keyboard = null, replyToMessageId = null) {
  const token = env.TELEGRAM_TOKEN;
  const url = `https://api.telegram.org/bot${token}/sendMessage`;
  
  const payload = {
    chat_id: chatId,
    text: text,
    parse_mode: "HTML",
  };
  
  if (keyboard) {
    payload.reply_markup = {
      keyboard: keyboard,
      resize_keyboard: true,
    };
  }
  
  if (replyToMessageId) {
    payload.reply_to_message_id = replyToMessageId;
  }

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!data.ok) {
    throw new Error(data.description || "خطای تلگرام");
  }
}

/**
 * ارسال ویدیو
 * @param {number} chatId - شناسه چت
 * @param {string} videoFileId - شناسه فایل ویدیو
 * @param {string} caption - توضیحات ویدیو
 * @param {object} env - Environment variables
 * @param {array} keyboard - صفحه‌کلید (اختیاری)
 */
export async function sendVideo(chatId, videoFileId, caption, env, keyboard = null) {
  const token = env.TELEGRAM_TOKEN;
  const url = `https://api.telegram.org/bot${token}/sendVideo`;
  
  const payload = {
    chat_id: chatId,
    video: videoFileId,
    caption: caption,
    parse_mode: "HTML",
  };
  
  if (keyboard) {
    payload.reply_markup = {
      keyboard: keyboard,
      resize_keyboard: true,
    };
  }

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  return await response.json();
}

/**
 * ارسال پیام برای ادمین (با صرف‌نظر از خطاها)
 * @param {object} env - Environment variables
 * @param {string} msg - متن پیام
 * @param {number} adminId - شناسه ادمین
 */
export async function sendDebugMessage(env, msg, adminId) {
  try {
    await sendMessage(adminId, `🔍 ${msg}`, env);
  } catch (e) {
    // خطا‌های ادمین نادیده می‌گیریم
  }
}
