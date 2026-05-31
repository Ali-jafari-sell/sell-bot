/**
 * توابع پایگاه داده
 */

/**
 * دریافت یا ایجاد کاربر
 * @param {number} chatId - شناسه تلگرام
 * @param {string} username - نام کاربری
 * @param {string} firstName - نام اول
 * @param {object} db - Cloudflare D1 Database
 * @returns {object} - اطلاعات کاربر
 */
export async function getOrCreateUser(chatId, username, firstName, db) {
  try {
    // بررسی وجود کاربر
    let user = await db.prepare("SELECT * FROM users WHERE telegram_id = ?").bind(chatId).first();

    if (!user) {
      // ایجاد کاربر جدید
      await db
        .prepare(
          "INSERT INTO users (telegram_id, username, first_name, status) VALUES (?, ?, ?, 'MAIN_MENU')"
        )
        .bind(chatId, username, firstName)
        .run();

      user = {
        telegram_id: chatId,
        username: username,
        first_name: firstName,
        status: "MAIN_MENU",
      };
    }

    return user;
  } catch (e) {
    // اگر پایگاه داده موجود نبود، یک کاربر موقتی برگردانیم
    return {
      telegram_id: chatId,
      username: username,
      first_name: firstName,
      status: "MAIN_MENU",
    };
  }
}

/**
 * به‌روزرسانی وضعیت کاربر
 * @param {number} chatId - شناسه تلگرام
 * @param {string} status - وضعیت جدید
 * @param {object} db - Cloudflare D1 Database
 */
export async function updateUserStatus(chatId, status, db) {
  try {
    await db.prepare("UPDATE users SET status = ? WHERE telegram_id = ?").bind(status, chatId).run();
  } catch (e) {
    // اگر خطایی رخ داد، نادیده می‌گیریم
  }
}

/**
 * دریافت ویدیوی آموزش
 * @param {string} osKey - کلید OS (android, ios, windows, mac)
 * @param {object} db - Cloudflare D1 Database
 * @returns {object|null} - اطلاعات ویدیو یا null
 */
export async function getTutorialVideo(osKey, db) {
  try {
    const tutorial = await db.prepare("SELECT * FROM tutorials WHERE os_key = ?").bind(osKey).first();
    return tutorial || null;
  } catch (e) {
    return null;
  }
}
