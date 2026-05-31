/**
 * مدیریت رفتار‌های مختلف کاربر
 */

import { sendMessage, sendVideo, sendDebugMessage } from "./telegram.js";
import { CONFIG, USER_STATES } from "./config.js";
import { getXuiSession, getClientByTelegramId, formatClientInfo } from "./xui.js";
import { getOrCreateUser, updateUserStatus, getTutorialVideo } from "./db.js";

/**
 * مدیریت پاسخ ادمین به تیکت‌های پشتیبانی
 */
export async function handleAdminReply(message, env) {
  const chatId = message.chat?.id;
  const text = message.text;

  if (chatId !== CONFIG.ADMIN_ID || !message.reply_to_message) {
    return false;
  }

  const match = (message.reply_to_message.text || "").match(/\[UID:\s*(\d+)\]/);

  if (!match) {
    return false;
  }

  const uid = parseInt(match[1]);

  try {
    await sendMessage(uid, `✉️ <b>پاسخ پشتیبانی:</b>\n\n${text}`, env);
    await sendMessage(CONFIG.ADMIN_ID, "✅ ارسال شد.", env);
  } catch (e) {
    await sendMessage(CONFIG.ADMIN_ID, `❌ خطا: ${e.message}`, env);
  }

  return true;
}

/**
 * کنترل دسترسی ادمین
 */
export function isAdminCommand(chatId, text) {
  if (chatId !== CONFIG.ADMIN_ID) {
    return true; // برای غیرادمین‌ها، فقط دکمه‌های تعریف شده معتبر است
  }

  return CONFIG.ALL_COMMANDS.includes(text);
}

/**
 * مدیریت دکمه شروع
 */
export async function handleStart(chatId, firstName, env, db) {
  await updateUserStatus(chatId, USER_STATES.MAIN_MENU, db);
  await sendMessage(
    chatId,
    CONFIG.MESSAGES.START(firstName),
    env,
    CONFIG.MENUS.MAIN
  );
}

/**
 * مدیریت خرید سرویس جدید
 */
export async function handleNewPurchase(chatId, env) {
  await sendMessage(chatId, "🛍️ بخش خرید سرویس جدید.", env);
  // این قسمت توسط کاربر کامل می‌شود
}

/**
 * مدیریت نمایش سرویس‌های کاربر
 */
export async function handleMyServices(chatId, env) {
  await sendMessage(chatId, CONFIG.MESSAGES.LOADING, env, CONFIG.MENUS.MAIN);

  try {
    const cookie = await getXuiSession(env);
    const clients = await getClientByTelegramId(chatId, cookie, env);

    if (!clients || clients.length === 0) {
      await sendMessage(
        chatId,
        CONFIG.MESSAGES.NO_SERVICE,
        env,
        CONFIG.MENUS.MAIN
      );
      return;
    }

    const msg = formatClientInfo(clients);
    await sendMessage(chatId, msg, env, CONFIG.MENUS.MAIN);
  } catch (e) {
    await sendMessage(
      chatId,
      CONFIG.MESSAGES.ERROR,
      env,
      CONFIG.MENUS.MAIN
    );
    await sendDebugMessage(env, `⚠️ خطا:\n<code>${e.message}</code>`, CONFIG.ADMIN_ID);
  }
}

/**
 * مدیریت منوی آموزش
 */
export async function handleTutorialMenu(chatId, env, db) {
  await updateUserStatus(chatId, USER_STATES.TUTORIAL_MENU, db);
  await sendMessage(
    chatId,
    CONFIG.MESSAGES.TUTORIAL_SELECT,
    env,
    CONFIG.MENUS.OS
  );
}

/**
 * مدیریت انتخاب آموزش براساس سیستم‌عامل
 */
export async function handleTutorialSelection(chatId, text, env, db) {
  const osKey = CONFIG.OS_MAP[text];

  if (!osKey) {
    return false;
  }

  try {
    const tutorial = await getTutorialVideo(osKey, db);

    if (tutorial) {
      if (tutorial.video_file_id?.trim()) {
        await sendVideo(
          chatId,
          tutorial.video_file_id,
          tutorial.text_content,
          env,
          CONFIG.MENUS.OS
        );
      } else {
        await sendMessage(
          chatId,
          tutorial.text_content + "\n\n⚠️ ویدیو هنوز آپلود نشده",
          env,
          CONFIG.MENUS.OS
        );
      }
    }
  } catch (e) {
    await sendMessage(
      chatId,
      `❌ خطا: ${e.message}`,
      env,
      CONFIG.MENUS.OS
    );
  }

  return true;
}

/**
 * مدیریت منوی پشتیبانی
 */
export async function handleSupportMenu(chatId, env, db) {
  await updateUserStatus(chatId, USER_STATES.SUPPORT_MENU, db);
  await sendMessage(
    chatId,
    CONFIG.MESSAGES.SUPPORT_MENU,
    env,
    CONFIG.MENUS.SUPPORT
  );
}

/**
 * مدیریت ارسال پیام پشتیبانی
 */
export async function handleSupportMessage(chatId, env, db) {
  await updateUserStatus(chatId, USER_STATES.WAITING_FOR_SUPPORT_MSG, db);
  await sendMessage(
    chatId,
    CONFIG.MESSAGES.SUPPORT_MSG_PROMPT,
    env,
    CONFIG.MENUS.CANCEL
  );
}

/**
 * مدیریت پیام منتظر پشتیبانی
 */
export async function handleWaitingForSupportMsg(
  chatId,
  text,
  firstName,
  username,
  env,
  db
) {
  if (text === "🔙 انصراف و بازگشت") {
    await updateUserStatus(chatId, USER_STATES.SUPPORT_MENU, db);
    await sendMessage(
      chatId,
      "به منوی پشتیبانی برگشتید:",
      env,
      CONFIG.MENUS.SUPPORT
    );
    return;
  }

  await sendMessage(
    CONFIG.ADMIN_ID,
    `📩 <b>تیکت جدید!</b>\n👤 ${firstName} (${username})\n📝 ${text}\n[UID: ${chatId}]`,
    env
  );

  await updateUserStatus(chatId, USER_STATES.MAIN_MENU, db);
  await sendMessage(
    chatId,
    CONFIG.MESSAGES.SUPPORT_MSG_SENT,
    env,
    CONFIG.MENUS.MAIN
  );
}
