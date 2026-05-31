# 🚀 راهنمای استقرار (Deployment)

این راهنما کامل نحوه استقرار بات روی Cloudflare Workers را توضیح می‌دهد.

## 📋 پیش‌نیازها

### 1. حساب Cloudflare
- یک حساب Cloudflare فعال
- یک دامنه (حتی رایگان هم می‌شود)
- دسترسی به Pages، Workers، و D1

### 2. ابزارهای محلی
```bash
# نصب Wrangler
npm install -g wrangler

# یا با npm
npm install -D wrangler
```

### 3. حساب‌های خارجی
- **بات تلگرام**: کدی از @BotFather
- **سرور XUI**: آدرس، نام‌کاربری و رمز عبور

## 🔐 مرحله 1: راه‌اندازی Cloudflare

### 1.1 ورود
```bash
wrangler login
```
این دستور شما را به Cloudflare متصل می‌کند.

### 1.2 ایجاد D1 Database
```bash
# ایجاد پایگاه داده
wrangler d1 create shop_db

# یادداشت کنید: database_id از پاسخ
```

### 1.3 اعمال Schema
```bash
# اعمال ساختار جدول‌ها
wrangler d1 execute shop_db --file schema.sql
```

## ⚙️ مرحله 2: تنظیم Wrangler

فایل `wrangler.jsonc` را باز کرده و موارد زیر را بروزرسانی کنید:

```jsonc
{
  "name": "telegram-shop-worker",
  "main": "src/index.js",
  "compatibility_date": "2026-05-27",
  
  // 🔴 مهم: جایگزین کنید
  "d1_databases": [
    {
      "binding": "shop_db",
      "database_name": "shop_db",
      "database_id": "YOUR_DATABASE_ID_HERE"  // ⬅️ از مرحله 1.2
    }
  ],
  
  "vars": {
    "XUI_BASE_URL": "https://your-xui.com:2053/admin",
    "XUI_USERNAME": "your_username",
    "XUI_PASSWORD": "your_password"
  },
  
  // محیط‌های مختلف
  "env": {
    "production": {
      "vars": {
        "TELEGRAM_TOKEN": "YOUR_PRODUCTION_TOKEN"
      }
    },
    "development": {
      "vars": {
        "TELEGRAM_TOKEN": "YOUR_DEV_TOKEN"
      }
    }
  }
}
```

## 🔧 مرحله 3: تنظیم متغیرهای حساس

### روش 1: Secret Variables (توصیه شده)

```bash
# ورود
wrangler login

# تنظیم Telegram Token برای Production
wrangler secret put TELEGRAM_TOKEN --env production

# تنظیم برای Development
wrangler secret put TELEGRAM_TOKEN --env development

# مشاهده Secrets
wrangler secret list
```

### روش 2: .env.local (فقط برای محلی)

```bash
# فایل .env.local بسازید (نگاهی به .env.example بیندازید)
cp .env.example .env.local
```

**نکته**: `wrangler` فایل `.env.local` را خودکار مشاهده می‌کند.

## 🧪 مرحله 4: تست محلی

```bash
# شروع سرور توسعه
npm run dev

# یا
wrangler dev

# حالا روی http://localhost:8787 اجرا می‌شود
```

**تست Webhook**:
```bash
# در Terminal دیگر:
curl -X POST http://localhost:8787 \
  -H "Content-Type: application/json" \
  -d '{
    "message": {
      "message_id": 1,
      "date": 1234567890,
      "chat": {"id": YOUR_CHAT_ID},
      "from": {"id": YOUR_USER_ID, "username": "testuser"},
      "text": "/start"
    }
  }'
```

## 📤 مرحله 5: استقرار

### استقرار نسخه Production
```bash
# استقرار به محیط Production
wrangler deploy --env production

# پاسخ شامل URL خواهد بود
# مثال: https://telegram-shop-worker.youraccount.workers.dev
```

### استقرار نسخه Development
```bash
wrangler deploy --env development
```

## 🔗 مرحله 6: تنظیم Webhook تلگرام

بعد از استقرار، باید تلگرام را از URL worker خود آگاه کنید:

```bash
# جایگزینی با توکن و URL واقعی
TOKEN="YOUR_BOT_TOKEN"
URL="https://telegram-shop-worker.youraccount.workers.dev"

# تنظیم Webhook
curl -X POST "https://api.telegram.org/bot${TOKEN}/setWebhook" \
  -H "Content-Type: application/json" \
  -d "{\"url\": \"${URL}\"}"
```

**بررسی Webhook**:
```bash
curl -X GET "https://api.telegram.org/bot${TOKEN}/getWebhookInfo"
```

## ✅ بررسی اینکه همه چیز کار می‌کند

### 1. تست با تلگرام
- بات خود را در تلگرام باز کنید
- `/start` را ارسال کنید
- باید منوی اصلی ظاهر شود

### 2. مشاهده Logs
```bash
# مشاهده Logs ترافیکی
wrangler tail --env production

# یا برای Development
wrangler tail --env development
```

### 3. بررسی D1 Database
```bash
# کوئری اجرا کنید
wrangler d1 execute shop_db --command "SELECT * FROM users LIMIT 10;"
```

## 🔄 بروزرسانی

### بروزرسانی کد
```bash
# تغییرات کنید
# ...

# Redeploy
wrangler deploy --env production
```

### بروزرسانی Schema
```bash
# یک migration بسازید (SQL جدید)
# سپس اجرا کنید:
wrangler d1 execute shop_db --file migrations/add-column.sql
```

## 🆘 رفع‌مسائل

### مسئله: Webhook 404 می‌دهد
```bash
# بررسی کنید که URL درست است
curl -X POST "https://your-worker-url/test"
```

### مسئله: Database Connection Failed
```bash
# بررسی کنید database_id درست است
wrangler d1 list

# بررسی اتصال
wrangler d1 execute shop_db --command "SELECT 1;"
```

### مسئله: Token وارد نشده است
```bash
# چک کنید Secret تنظیم شده است
wrangler secret list

# مجدد تنظیم کنید
wrangler secret put TELEGRAM_TOKEN --env production
```

### مسئله: خطای CORS
اگر درخواست‌های HTTP ناکام می‌شوند:
```javascript
// اضافه کنید به index.js
const response = new Response(...);
response.headers.set('Access-Control-Allow-Origin', '*');
```

## 📊 نگاهی بر Performance

### مشاهده Metrics
```bash
# در Cloudflare Dashboard
# Workers -> [نام Worker] -> Analytics
```

### بهینه‌سازی

1. **Caching**: استفاده از Cloudflare Cache
2. **Compression**: تمام پاسخ‌ها فشرده‌سازی می‌شوند
3. **Database**: index‌ها بر روی تا‌ک پرابهام

## 🔐 نکات امنیتی

✅ **انجام دهید**:
- از Secrets برای Token استفاده کنید
- URL Webhook را Secret نگاه دارید
- مرتباً Password Webhook را تغییر دهید
- آپدیت Wrangler و وابستگی‌ها

❌ **انجام ندهید**:
- هرگز Token را در کد نگذارید
- Secret را در GitHub نفرستید
- Password XUI را در wrangler.jsonc نگذارید

## 🚢 چکلیست استقرار نهایی

- [ ] Wrangler نصب شد
- [ ] Cloudflare login انجام شد
- [ ] D1 Database ایجاد شد
- [ ] Schema اعمال شد
- [ ] wrangler.jsonc تنظیم شد
- [ ] TELEGRAM_TOKEN Secret شد
- [ ] محلی تست شد
- [ ] Deploy انجام شد
- [ ] Webhook تلگرام تنظیم شد
- [ ] تلگرام تست شد
- [ ] Logs بررسی شدند

## 📞 کمک

اگر مسائل داریم:
1. Logs را بررسی کنید (`wrangler tail`)
2. Issues را بررسی کنید
3. Discussions را باز کنید

---

**موفق باشید! 🎉**

