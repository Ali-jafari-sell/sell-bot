/**
 * تنظیمات اصلی پروژه
 * تمام متغیرهای ثابت پروژه در اینجا تعریف شده‌اند
 */

export const CONFIG = {
  ADMIN_ID: 8928990198,
  
  // منوهای اصلی
  MENUS: {
    MAIN: [
      [{ text: "🛍️ خرید سرویس جدید" }],
      [{ text: "📦 سرویس‌های من" }],
      [{ text: "📚 آموزش اتصال و دانلود برنامه‌ها" }],
      [{ text: "📞 ارتباط با پشتیبانی" }],
    ],
    OS: [
      [{ text: "🤖 اندروید (Android)" }, { text: "🍏 آیفون (iOS)" }],
      [{ text: "💻 ویندوز (Windows)" }, { text: "🍎 مک (macOS)" }],
      [{ text: "🔙 بازگشت به منوی اصلی" }],
    ],
    SUPPORT: [
      [{ text: "📝 ارسال پیام به پشتیبان" }],
      [{ text: "🔙 بازگشت به منوی اصلی" }],
    ],
    CANCEL: [[{ text: "🔙 انصراف و بازگشت" }]],
  },

  // متن‌های پیام
  MESSAGES: {
    START: (firstName) => `سلام ${firstName} عزیز! ✨\n\n👇 یک گزینه انتخاب کنید:`,
    LOADING: "⏳ در حال استعلام...",
    NO_SERVICE: "❌ هیچ سرویسی یافت نشد.",
    ERROR: "❌ خطا در استعلام.",
    SUPPORT_MSG_SENT: "✅ پیام ارسال شد.",
    SUPPORT_MSG_PROMPT: "📞 پیام خود را بنویسید:",
    INVALID_INPUT: "⚠️ از دکمه‌های منو استفاده کنید.",
    BUTTON_ONLY_ADMIN: "⚠️ این فقط برای ادمین است.",
    TUTORIAL_SELECT: "📚 سیستم‌عامل خود را انتخاب کنید:",
    SUPPORT_MENU: "📞 جهت ارتباط:",
  },

  // OS Keys
  OS_MAP: {
    "🤖 اندروید (Android)": "android",
    "🍏 آیفون (iOS)": "ios",
    "💻 ویندوز (Windows)": "windows",
    "🍎 مک (macOS)": "mac",
  },

  // تمام دکمه‌های معتبر (برای کنترل ادمین)
  ALL_COMMANDS: [
    "/start",
    "🛍️ خرید سرویس جدید",
    "📦 سرویس‌های من",
    "📚 آموزش اتصال و دانلود برنامه‌ها",
    "📞 ارتباط با پشتیبانی",
    "📝 ارسال پیام به پشتیبان",
    "🔙 بازگشت به منوی اصلی",
    "🔙 انصراف و بازگشت",
    "🤖 اندروید (Android)",
    "🍏 آیفون (iOS)",
    "💻 ویندوز (Windows)",
    "🍎 مک (macOS)",
  ],
};

/**
 * وضعیت‌های کاربری
 */
export const USER_STATES = {
  MAIN_MENU: "MAIN_MENU",
  TUTORIAL_MENU: "TUTORIAL_MENU",
  SUPPORT_MENU: "SUPPORT_MENU",
  WAITING_FOR_SUPPORT_MSG: "WAITING_FOR_SUPPORT_MSG",
};
