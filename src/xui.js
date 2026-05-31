/**
 * توابع ارتباط با XUI Server
 * برای دریافت اطلاعات کاربران و سرویس‌ها
 */

import { sendDebugMessage } from "./telegram.js";

/**
 * دریافت session از XUI Server
 * @param {object} env - Environment variables
 * @returns {string} - Cookie session
 */
export async function getXuiSession(env) {
  const baseUrl = env.XUI_BASE_URL;
  const cookieJar = {};

  // تابع کمکی برای پارس کردن Cookies
  const parseCookies = (raw) => {
    if (!raw) return;
    raw.split(/,(?=[^ ].*?=)/).forEach((part) => {
      const seg = part.trim().split(";")[0].trim();
      const eq = seg.indexOf("=");
      if (eq > 0) {
        cookieJar[seg.slice(0, eq).trim()] = seg.slice(eq + 1).trim();
      }
    });
  };

  // مرحله ۱: GET صفحه اصلی
  const r1 = await fetch(`${baseUrl}/`, {
    method: "GET",
    headers: { Accept: "text/html,*/*" },
    redirect: "manual",
  });

  await sendDebugMessage(
    env,
    `Step1 GET /: status=${r1.status} | location=${r1.headers.get("location")} | set-cookie=${r1
      .headers.get("set-cookie")
      ?.slice(0, 80)}`,
    env.ADMIN_ID
  );

  parseCookies(r1.headers.get("set-cookie"));

  // مرحله ۲: GET صفحه لاگین
  let csrfToken = "";
  const loc1 = r1.headers.get("location");
  const loginPageUrl = loc1
    ? loc1.startsWith("http")
      ? loc1
      : `${baseUrl}${loc1}`
    : `${baseUrl}/`;

  const r2 = await fetch(loginPageUrl, {
    method: "GET",
    headers: {
      Accept: "text/html,*/*",
      Cookie: Object.entries(cookieJar)
        .map(([k, v]) => `${k}=${v}`)
        .join("; "),
    },
    redirect: "manual",
  });

  await sendDebugMessage(
    env,
    `Step2 GET login page: status=${r2.status} | set-cookie=${r2
      .headers.get("set-cookie")
      ?.slice(0, 80)} | x-csrf=${r2.headers.get("x-csrf-token")?.slice(0, 40)}`,
    env.ADMIN_ID
  );

  parseCookies(r2.headers.get("set-cookie"));

  // استخراج CSRF Token
  csrfToken = r2.headers.get("x-csrf-token") || "";
  if (!csrfToken) {
    const html = await r2.text();
    const m =
      html.match(/"_csrf"\s*:\s*"([^"]+)"/) ||
      html.match(/name=["']_csrf["'][^>]*value=["']([^"']+)["']/i) ||
      html.match(/value=["']([^"']+)["'][^>]*name=["']_csrf["']/i) ||
      html.match(/_csrf['"]\s*[=:]\s*['"]([^'"]+)['"]/);

    if (m) csrfToken = m[1];

    await sendDebugMessage(
      env,
      `CSRF from HTML: ${csrfToken ? csrfToken.slice(0, 30) : "NOT FOUND"} | html snippet: ${html.slice(0, 200)}`,
      env.ADMIN_ID
    );
  }

  // مرحله ۳: POST لاگین
  const cookieStr = Object.entries(cookieJar)
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");

  const loginHeaders = {
    "Content-Type": "application/json",
    Accept: "application/json",
    Referer: `${baseUrl}/`,
    Origin: baseUrl,
    Cookie: cookieStr,
  };

  if (csrfToken) {
    loginHeaders["X-Csrf-Token"] = csrfToken;
  }

  await sendDebugMessage(
    env,
    `Step3 POST /login | cookies: ${cookieStr.slice(0, 60)} | csrf: ${csrfToken.slice(0, 30)}`,
    env.ADMIN_ID
  );

  const r3 = await fetch(`${baseUrl}/login`, {
    method: "POST",
    headers: loginHeaders,
    body: JSON.stringify({
      username: env.XUI_USERNAME,
      password: env.XUI_PASSWORD,
    }),
    redirect: "manual",
  });

  const body3 = await r3.text();

  await sendDebugMessage(
    env,
    `Step3 response: status=${r3.status} | body=${body3.slice(0, 200)} | set-cookie=${r3
      .headers.get("set-cookie")
      ?.slice(0, 80)}`,
    env.ADMIN_ID
  );

  if (r3.status === 403) {
    throw new Error("Login 403");
  }
  if (!r3.ok && r3.status !== 302) {
    throw new Error(`Login HTTP ${r3.status}`);
  }

  let d;
  try {
    d = JSON.parse(body3);
  } catch (e) {}

  if (d && !d.success) {
    throw new Error("نام کاربری یا رمز عبور اشتباه است");
  }

  parseCookies(r3.headers.get("set-cookie"));

  const finalCookie = Object.entries(cookieJar)
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");

  if (!finalCookie) {
    throw new Error("کوکی session دریافت نشد");
  }

  return finalCookie;
}

/**
 * دریافت اطلاعات کاربر از طریق Telegram ID
 * @param {number} telegramId - شناسه تلگرام
 * @param {string} cookie - Cookie session
 * @param {object} env - Environment variables
 * @returns {array} - لیست سرویس‌های کاربر
 */
export async function getClientByTelegramId(telegramId, cookie, env) {
  const url = `${env.XUI_BASE_URL}/panel/api/inbounds/getClientTrafficsByTelegramId/${telegramId}`;

  const r = await fetch(url, {
    method: "GET",
    headers: {
      Cookie: cookie,
      Accept: "application/json",
    },
  });

  const raw = await r.text();

  if (!r.ok) {
    throw new Error(`API HTTP ${r.status}: ${raw.slice(0, 150)}`);
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    throw new Error("پاسخ JSON نامعتبر");
  }

  if (!data.success) {
    if (data.msg?.toLowerCase().includes("not found")) {
      return [];
    }
    throw new Error(data.msg || "خطای ناشناخته");
  }

  return data.obj || [];
}

/**
 * فرمت کردن اطلاعات سرویس برای نمایش
 * @param {array} clients - لیست کلاینت‌ها
 * @returns {string} - متن فرمت شده
 */
export function formatClientInfo(clients) {
  let msg = "📦 <b>سرویس‌های شما:</b>\n\n";

  clients.forEach((c, i) => {
    const total = c.total / 1024 ** 3;
    const used = (c.up + c.down) / 1024 ** 3;
    const rem = total > 0 ? (total - used).toFixed(2) : "نامحدود";
    const exp = c.expiryTime > 0 ? new Date(c.expiryTime).toLocaleDateString("fa-IR") : "نامحدود";

    msg += `<b>${i + 1}.</b> <code>${c.email}</code>\n`;
    msg += `${c.enable ? "🟢" : "🔴"} | مصرف: ${used.toFixed(2)}/${total > 0 ? total.toFixed(2) + "GB" : "نامحدود"} | باقی: ${rem} | انقضا: ${exp}\n───\n`;
  });

  return msg;
}
