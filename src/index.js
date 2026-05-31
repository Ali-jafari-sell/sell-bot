/**
 * بات فروش سرویس VIP برای تلگرام
 * روی Cloudflare Workers
 * 
 * نسخه: 1.0.0
 * تاریخ: 1403
 */

import { CONFIG, USER_STATES } from "./config.js";
import { sendMessage } from "./telegram.js";
import { getOrCreateUser, updateUserStatus } from "./db.js";
import {
  handleAdminReply,
  isAdminCommand,
  handleStart,
  handleNewPurchase,
  handleMyServices,
  handleTutorialMenu,
  handleTutorialSelection,
  handleSupportMenu,
  handleSupportMessage,
  handleWaitingForSupportMsg,
} from "./handlers.js";

/**
 * مدیریت پیام‌های ورودی
 * @param {object} message - پیام تلگرام
 * @param {object} env - Environment variables
 */
async function handleMessage(message, env) {
  const chatId = message.chat?.id;
  const text = message.text;

  if (!chatId || !text) {
    return;
  }

  // دریافت اطلاعات کاربر
  const firstName = message.from?.first_name || "کاربر";
  const username = message.from?.username ? `@${message.from.username}` : "بدون آیدی";

  // بررسی پاسخ ادمین
  if (await handleAdminReply(message, env)) {
    return;
  }

  // کنترل دسترسی ادمین
  if (!isAdminCommand(chatId, text)) {
    return;
  }

  // دریافت یا ایجاد کاربر
  const user = await getOrCreateUser(chatId, username, firstName, env.shop_db);

  // مدیریت پیام‌های منتظر پشتیبانی
  if (user.status === USER_STATES.WAITING_FOR_SUPPORT_MSG) {
    await handleWaitingForSupportMsg(
      chatId,
      text,
      firstName,
      username,
      env,
      env.shop_db
    );
    return;
  }

  // مدیریت دکمه‌های مختلف
  switch (text) {
    case "/start":
    case "🔙 بازگشت به منوی اصلی":
      await handleStart(chatId, firstName, env, env.shop_db);
      break;

    case "🛍️ خرید سرویس جدید":
      await handleNewPurchase(chatId, env);
      break;

    case "📦 سرویس‌های من":
      await handleMyServices(chatId, env);
      break;

    case "📚 آموزش اتصال و دانلود برنامه‌ها":
      await handleTutorialMenu(chatId, env, env.shop_db);
      break;

    case "📞 ارتباط با پشتیبانی":
      await handleSupportMenu(chatId, env, env.shop_db);
      break;

    case "📝 ارسال پیام به پشتیبان":
      await handleSupportMessage(chatId, env, env.shop_db);
      break;

    default:
      // بررسی آیا یک انتخاب آموزش است
      if (
        await handleTutorialSelection(
          chatId,
          text,
          env,
          env.shop_db
        )
      ) {
        break;
      }

      // پیام پیش‌فرض
      await sendMessage(
        chatId,
        CONFIG.MESSAGES.INVALID_INPUT,
        env,
        CONFIG.MENUS.MAIN
      );
      break;
  }
}

/**
 * Cloudflare Worker Handler
 */
export default {
  async fetch(request, env, ctx) {
    if (request.method === "POST") {
      try {
        const update = await request.json();

        if (update.message) {
          await handleMessage(update.message, env);
        }
      } catch (e) {
        console.error("Error:", e.message);
        return new Response(JSON.stringify({ error: e.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
    }

    return new Response(JSON.stringify({ status: "Worker is running!" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  },
};
