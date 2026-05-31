# 🤝 راهنمای مشارکت

از اینکه برای بهبود این پروژه علاقه‌مند هستید، متشکریم! این راهنما شما را در مسیر مشارکت راهنمایی خواهد کرد.

## 📋 قبل از شروع

لطفاً قبل از هرکاری:
1. README.md را مطالعه کنید
2. مسائل و Pull Request های موجود را بررسی کنید
3. مشخص کنید قصد شما چیست (خطای‌گزارش، ویژگی جدید، یا بهبود)

## 🐛 گزارش خطا

اگر یک خطا پیدا کردید:

1. **عنوان واضح بگذارید**: مثال `بات پاسخ نمی‌دهد وقتی...`
2. **توضیح دهید چه اتفاقی افتاده**: قدم‌های تکراری را فهرست کنید
3. **نتیجه مورد انتظار چیست?**
4. **نتیجه واقعی چیست?**
5. **اطلاعات سیستم**: نسخه Node.js، Wrangler، و سیستم‌عامل

### مثال:
```
عنوان: خطا در ارسال پیام پشتیبانی

قدم‌های تکراری:
1. روی دکمه "ارتباط با پشتیبانی" کلیک کنید
2. یک پیام بنویسید
3. سعی کنید ارسال کنید

نتیجه مورد انتظار:
پیام باید به ادمین ارسال شود

نتیجه واقعی:
خطای 500 ظاهر می‌شود

نسخه‌ها:
- Node.js: 18.0.0
- Wrangler: 3.101.0
```

## ✨ پیشنهاد ویژگی

برای پیشنهاد ویژگی جدید:

1. عنوان واضح: `[ویژگی] نام ویژگی`
2. توصیف ویژگی
3. مثال استفاده
4. چرا این ویژگی مفید است

## 🔧 راه‌اندازی محیط توسعه

```bash
# کلون کنید
git clone https://github.com/yourusername/telegram-shop-worker.git
cd telegram-shop-worker

# نصب وابستگی‌ها
npm install

# ایجاد فایل .env (از .env.example کپی کنید)
cp .env.example .env

# در محیط توسعه اجرا کنید
npm run dev
```

## 💻 نحوه کار کردن

### 1. Fork کنید
```bash
# GitHub صفحه پروژه -> Fork
```

### 2. Clone کنید
```bash
git clone https://github.com/YOUR_USERNAME/telegram-shop-worker.git
cd telegram-shop-worker
```

### 3. شاخه جدید بسازید
```bash
git checkout -b feature/your-feature-name
# یا برای تصحیح خطا:
git checkout -b fix/bug-description
```

### 4. تغییرات را انجام دهید
- کد را نوشتید
- تست‌ها را اضافه کنید
- مستندات را به‌روزرسانی کنید

### 5. Commit و Push کنید
```bash
# تغییرات را Stage کنید
git add .

# Commit کنید (با پیام واضح)
git commit -m "feat: add new feature" 
# یا
git commit -m "fix: resolve issue with X"

# به فرعتان Push کنید
git push origin feature/your-feature-name
```

### 6. Pull Request بسازید
- به صفحه GitHub خود برید
- دکمه "Compare & pull request" را کلیک کنید
- توضیح واضح اضافه کنید
- منتظر بررسی باشید

## 📝 استاندارد Commit

لطفاً از این الگو برای پیام‌های commit استفاده کنید:

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Type:
- `feat`: ویژگی جدید
- `fix`: تصحیح خطا
- `docs`: تغییرات مستندات
- `style`: فرمت‌بندی کد (بدون تغییر منطق)
- `refactor`: بازنویسی کد
- `perf`: بهبود عملکرد
- `test`: اضافه‌کردن تست

### Scope:
- `telegram`: توابع تلگرام
- `xui`: توابع XUI
- `db`: پایگاه داده
- `config`: تنظیمات

### مثال‌ها:
```
feat(telegram): add support for video captions
fix(xui): resolve session timeout issue
docs: update installation instructions
refactor(handlers): improve code organization
```

## 🧪 تست

```bash
# اجرای تمام تست‌ها
npm test

# تست یک فایل خاص
npm test src/handlers.test.js

# تست با Coverage
npm test -- --coverage
```

## 📐 استاندارد کد

- **زبان**: JavaScript (ES6+)
- **استایل**: استفاده از Prettier
- **لینتر**: ESLint (اختیاری)
- **کامنت‌ها**: فارسی یا انگلیسی
- **بلاک محتوا**: JSDoc comments

### مثال:
```javascript
/**
 * دریافت یا ایجاد کاربر
 * @param {number} chatId - شناسه تلگرام
 * @param {object} db - پایگاه داده
 * @returns {Promise<object>} - اطلاعات کاربر
 */
export async function getOrCreateUser(chatId, db) {
  // کد...
}
```

## 🎨 استایل کد

```javascript
// ✅ Good
const handleMessage = async (message, env) => {
  // ...
};

// ❌ Bad
const handleMessage=async(message,env)=>{
  // ...
}
```

## 📚 مستندات

اگر ویژگی جدید اضافه می‌کنید:
1. کد خود را مستند کنید (JSDoc)
2. README.md را به‌روزرسانی کنید
3. مثال‌های استفاده اضافه کنید

## 🔍 بررسی Pull Request

Pull Request شما توسط مدیران بررسی خواهد شد. برای بهتر شدن فرآیند:

- کد شفاف و تمیز باشد
- تست‌ها شامل شود
- کامنت‌ها واضح باشند
- تغییرات منطقی و متناسب باشند

## ❓ سؤالات؟

اگر سؤالی داریم:
- **Discussions**: برای بحث عمومی
- **Issues**: برای مسائل خاص
- **Email**: (در صورت ارائه شده)

## 🎯 چکلیست قبل از ارسال PR

- [ ] کد شما تست شده است
- [ ] مستندات به‌روزرسانی شده‌اند
- [ ] هیچ خطای بدی وجود ندارد
- [ ] پیام commit واضح است
- [ ] شاخه شما به‌روز است (rebase کردید)

## 🙏 متشکریم!

هر مشارکه، چقدر هم کوچک باشد، قدرمند است! 💙

---

**نسخه**: 1.0.0  
**آخرین بروزرسانی**: 1403/03/11
