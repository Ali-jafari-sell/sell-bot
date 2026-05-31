# 🛍️ بات فروش سرویس VIP تلگرام

یک بات تلگرام کامل برای فروش سرویس‌های VPN/Proxy که بر روی **Cloudflare Workers** اجرا می‌شود.

## ✨ ویژگی‌ها

- ✅ **واسط کاربری دوستانه** - منوی دکمه‌ای فارسی
- ✅ **مدیریت سرویس‌ها** - مشاهده سرویس‌های فعال و مصرف داده
- ✅ **نمایش آموزش‌ها** - آموزش‌های ویدیویی برای اندروید، iOS، ویندوز و مک
- ✅ **سیستم پشتیبانی** - ارسال تیکت‌های پشتیبانی و پاسخ ادمین
- ✅ **اتصال XUI** - ارتباط مستقیم با سرور XUI برای دریافت اطلاعات کاربران
- ✅ **پایگاه داده Cloudflare D1** - ذخیره اطلاعات کاربران
- ✅ **کد تمیز و مدول‌بندی شده** - آسان برای نگهداری و توسعه

## 📋 پیش‌نیازها

- **Node.js** (نسخه 18+)
- **Wrangler CLI** - برای استقرار روی Cloudflare Workers
- **حساب Cloudflare** - با فعال‌سازی Workers و D1
- **ربات تلگرام** - از @BotFather تلگرام
- **سرور XUI** - برای اتصال به سرویس‌های VPN

## 🚀 نحوه نصب و راه‌اندازی

### 1️⃣ کلون کردن پروژه

```bash
git clone https://github.com/yourusername/telegram-shop-worker.git
cd telegram-shop-worker
```

### 2️⃣ نصب وابستگی‌ها

```bash
npm install
```

### 3️⃣ تنظیم متغیرهای محیطی

ابتدا فایل `wrangler.jsonc` را باز کنید و موارد زیر را پر کنید:

```jsonc
{
  "name": "telegram-shop-worker",
  "main": "src/index.js",
  "compatibility_date": "2026-05-27",
  
  "d1_databases": [
    {
      "binding": "shop_db",
      "database_name": "shop_db",
      "database_id": "YOUR_DATABASE_ID"
    }
  ],
  
  "vars": {
    "XUI_BASE_URL": "https://your-xui-server.com:port/path",
    "XUI_USERNAME": "your_username",
    "XUI_PASSWORD": "your_password"
  },
  
  "env": {
    "production": {
      "vars": {
        "TELEGRAM_TOKEN": "YOUR_BOT_TOKEN"
      }
    }
  }
}
```

### 4️⃣ تنظیم پایگاه داده

```bash
# ایجاد D1 Database
wrangler d1 create shop_db

# اعمال Schema
wrangler d1 execute shop_db --file schema.sql
```

### 5️⃣ تنظیم شناسه ادمین

فایل `src/config.js` را باز کرده و `ADMIN_ID` خود را به جای `8928990198` قرار دهید:

```javascript
export const CONFIG = {
  ADMIN_ID: YOUR_TELEGRAM_ID,
  // ...
};
```

### 6️⃣ استقرار (Deploy)

```bash
# استقرار به محیط Production
wrangler deploy --env production

# یا استقرار به محیط Development
wrangler deploy
```

### 7️⃣ تنظیم Webhook تلگرام

بعد از استقرار، باید Webhook تلگرام را تنظیم کنید:

```bash
curl -X POST https://api.telegram.org/botYOUR_BOT_TOKEN/setWebhook \
  -H "Content-Type: application/json" \
  -d '{"url": "https://your-worker-url.workers.dev"}'
```

برای کسب اطلاعات بیشتر:
```bash
curl https://api.telegram.org/botYOUR_BOT_TOKEN/getWebhookInfo
```

## 📁 ساختار فایل‌ها

```
telegram-shop-worker/
├── src/
│   ├── index.js              # فایل اصلی Worker
│   ├── config.js             # تنظیمات و متغیرهای ثابت
│   ├── telegram.js           # توابع ارتباط با Telegram API
│   ├── xui.js                # توابع ارتباط با XUI Server
│   ├── db.js                 # توابع پایگاه داده
│   └── handlers.js           # مدیریت رفتار‌های کاربری
├── schema.sql                # Schema پایگاه داده
├── wrangler.jsonc            # تنظیمات Cloudflare Workers
├── package.json              # وابستگی‌های پروژه
├── vitest.config.js          # تنظیمات تست
├── .gitignore                # فایل‌های نادیده گرفته شده
├── .editorconfig             # تنظیمات ویرایشگر
└── README.md                 # این فایل
```

## 🔧 نحوه استفاده

### دستورات بات

| دستور | توضیح |
|-------|--------|
| `/start` | شروع بات و بازگشت به منوی اصلی |
| `🛍️ خرید سرویس جدید` | بخش خرید سرویس‌های جدید |
| `📦 سرویس‌های من` | مشاهده سرویس‌های فعال و میزان مصرف |
| `📚 آموزش اتصال` | آموزش‌های ویدیویی برای اتصال |
| `📞 ارتباط با پشتیبانی` | تماس با تیم پشتیبانی |

### مدیریت ادمین

ادمین می‌تواند:
- ✅ پاسخ به تیکت‌های پشتیبانی
- ✅ دریافت اطلاعات اشکال‌زدایی
- ✅ مشاهده پیام‌های جدید کاربران

## 🗄️ ساختار پایگاه داده

### جدول `users`
```sql
CREATE TABLE users (
    telegram_id INTEGER PRIMARY KEY,    -- شناسه تلگرام
    username TEXT,                      -- نام کاربری
    first_name TEXT,                    -- نام اول
    status TEXT,                        -- وضعیت فعلی
    created_at TIMESTAMP,               -- تاریخ ایجاد
    updated_at TIMESTAMP                -- تاریخ آخرین بروزرسانی
);
```

### جدول `tutorials`
```sql
CREATE TABLE tutorials (
    id INTEGER PRIMARY KEY,             -- شناسه
    os_key TEXT UNIQUE,                 -- کلید OS (android/ios/windows/mac)
    text_content TEXT,                  -- محتوای متنی
    video_file_id TEXT,                 -- شناسه ویدیو تلگرام
    created_at TIMESTAMP,               -- تاریخ ایجاد
    updated_at TIMESTAMP                -- تاریخ آخرین بروزرسانی
);
```

## 📝 مثال‌هایی از توابع

### ارسال پیام

```javascript
import { sendMessage } from './src/telegram.js';

await sendMessage(chatId, "سلام!", env, [
  [{ text: "دکمه ۱" }],
  [{ text: "دکمه ۲" }]
]);
```

### دریافت سرویس‌های کاربر

```javascript
import { getXuiSession, getClientByTelegramId } from './src/xui.js';

const cookie = await getXuiSession(env);
const clients = await getClientByTelegramId(chatId, cookie, env);
```

## 🧪 تست کردن

```bash
# اجرای تست‌ها
npm test

# در محیط توسعه
npm run dev

# یا
npm start
```

## 🐛 اشکال‌زدایی

پیام‌های Debug برای ادمین ارسال می‌شوند. برای مشاهده اطلاعات بیشتر:

1. ادمین را به `CONFIG.ADMIN_ID` تغییر دهید
2. بات را اجرا کنید و پیام‌های Debug را بررسی کنید

## 📈 بهبودی‌های آتی

- [ ] افزودن سیستم تسویه‌حساب (Payment Gateway)
- [ ] افزودن ربات تحریر برنامه‌ای (Inline Bot)
- [ ] پشتیبانی از چند زبان
- [ ] پنل مدیریت وب
- [ ] تحلیل و آمار کاربری

## 🤝 مشارکت

اگر می‌خواهید در این پروژه مشارکت کنید:

1. Fork کنید
2. یک Branch جدید بسازید (`git checkout -b feature/AmazingFeature`)
3. تغییرات خود را Commit کنید (`git commit -m 'Add some AmazingFeature'`)
4. به Branch خود Push کنید (`git push origin feature/AmazingFeature`)
5. یک Pull Request باز کنید

## 📄 لایسنس

این پروژه تحت لایسنس MIT منتشر شده است.

## 📞 تماس و پشتیبانی

برای سؤالات و مشکلات:
- 🔗 Issues: [GitHub Issues](https://github.com/yourusername/telegram-shop-worker/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/yourusername/telegram-shop-worker/discussions)

## ⚠️ نکات امنیتی مهم

- 🔐 هرگز توکن‌های خود را در کد منتشر نکنید
- 🔐 متغیرهای محیطی را از طریق Wrangler مدیریت کنید
- 🔐 شناسه ادمین را سری نگاه دارید
- 🔐 مرتباً Wrangler و وابستگی‌ها را به‌روزرسانی کنید

## 🙏 تشکر

تشکر از تمام کسانی که در بهبود این پروژه کمک کردند!

---

**نسخه**: 1.0.0  
**آخرین بروزرسانی**: 1403/03/11
