/* ================================================================
   ПРОЕКТЫ / PROJECTS — редактируйте этот список.
   cat: "site" | "auto" | "mobile" | "ai"
   url: ссылка на проект ("" если ссылки нет)
   client / desc: {ru:"…", en:"…"}  (можно просто строку)
   Первые три проекта показываются на главной.
   ================================================================ */
window.PROJECTS = [
 {
  title: "SportBooking",
  cat: "site",
  year: 2025,
  url: "https://sportbooking.ru",
  client: { ru: "E-commerce · Россия", en: "E-commerce · Russia" },
  desc: {
   ru: "Магазин спортивной формы Macron по предзаказу: автоимпорт карточек через Playwright с LLM-переводом (за 15–30 сек вместо 30 мин), разбор PDF-каталогов и пересчёт цен по курсу ЦБ.",
   en: "Pre-order Macron sportswear store: automated product import via Playwright with LLM translation (15–30s instead of 30m), PDF catalog parsing and live FX price conversion."
  },
  tags: ["Django", "Playwright", "LLM", "Celery"]
 },
 {
  title: "AutoPark",
  cat: "auto",
  year: 2025,
  url: "https://ап-импорт.рф",
  client: { ru: "Импорт авто · Корея, Китай, США", en: "Auto Import · Korea, China, USA" },
  desc: {
   ru: "Корпоративный сайт и Telegram-бот для импортёра авто: параллельный сбор курсов валют из 4 источников (BestChange, Bank of China, TradingView, ВТБ) и интеграция заявок с AmoCRM.",
   en: "Corporate platform and Telegram bot for a car importer: parallel FX rate aggregation from 4 sources and seamless AmoCRM deal pipeline integration."
  },
  tags: ["Django", "AmoCRM", "aiogram", "Playwright"]
 },
 {
  title: "Vizuno",
  cat: "mobile",
  year: 2025,
  url: "https://vizuno.org/",
  client: { ru: "EdTech / HealthTech · Mobile", en: "EdTech / HealthTech · Mobile" },
  desc: {
   ru: "Мобильное приложение для детей с аутизмом: распознавание предметов по фото, озвучка (Yandex SpeechKit), доска общения с подсказками и интервальное повторение слов. Опубликовано в сторах.",
   en: "Mobile app for children with autism: photo object recognition, voiceover (Yandex SpeechKit), predictive communication board and spaced-repetition learning. Published on app stores."
  },
  tags: ["Django", "DRF", "AI Vision", "SpeechKit"]
 },
 {
  title: "ALINUR Cosmetics",
  cat: "site",
  year: 2025,
  url: "https://alnurcosmetics.kg",
  client: { ru: "Косметика (розница и опт) · Кыргызстан", en: "Cosmetics B2C & B2B · Kyrgyzstan" },
  desc: {
   ru: "Интернет-магазин с двусторонним обменом с 1С: каталог, цены и остатки обновляются автоматически, заказы уходят в 1С с повторной отправкой и разделением на розничные и оптовые цены.",
   en: "Retail & wholesale e-commerce with two-way 1C ERP sync: automated catalog, stock and pricing updates, resilient order export with Telegram alerts and tiered B2B pricing."
  },
  tags: ["Django", "1C ERP", "Celery", "B2B"]
 },
 {
  title: "ASCO",
  cat: "site",
  year: 2025,
  url: "https://asco.kg",
  client: { ru: "Бытовая техника · Кыргызстан", en: "Home Appliances · Kyrgyzstan" },
  desc: {
   ru: "Интернет-магазин бытовой техники с оборотом ~$10 000/мес: каталог, корзина, личный кабинет, SEO-блог для органического трафика и продакшен-инфраструктура в Docker.",
   en: "Home appliances e-commerce generating ~$10k/month in sales: catalog, cart, customer account, SEO blog for organic traffic and hardened Docker production setup."
  },
  tags: ["Django", "PostgreSQL", "SEO", "Docker"]
 },
 {
  title: "Береке Канц",
  cat: "site",
  year: 2025,
  url: "https://berekekans.kg",
  client: { ru: "Канцтовары · Кыргызстан", en: "Stationery Retail · Kyrgyzstan" },
  desc: {
   ru: "Интернет-магазин канцтоваров с интеграцией 1С: актуальные остатки обновляются каждые 5 минут, заказы выгружаются в фоне, встроен складской учёт и графики выручки.",
   en: "Stationery e-commerce integrated with 1C ERP: live stock sync every 5 minutes, background order export, warehouse accounting and revenue analytics dashboard."
  },
  tags: ["Django", "DRF", "1C ERP", "Celery"]
 },
 {
  title: "Открытая Сделка",
  cat: "auto",
  year: 2025,
  url: "https://otkrytayasdelka.kg",
  client: { ru: "Недвижимость · Кыргызстан", en: "Real Estate · Kyrgyzstan" },
  desc: {
   ru: "Платформа агентства недвижимости: риэлторы добавляют объекты через Telegram-бота, система сама генерирует фирменные обложки и публикует карусели в Instagram через Graph API.",
   en: "Real estate agency platform: agents submit listings via Telegram bot, the system auto-generates branded covers and publishes carousels to Instagram via Graph API."
  },
  tags: ["Django", "Telegram Bot", "Instagram API"]
 },
 {
  title: "Sakura ERP",
  cat: "ai",
  year: 2025,
  url: "https://sakura-erp.duckdns.org/auth/login/?next=/",
  client: { ru: "HoReCa · Кыргызстан", en: "HoReCa · Kyrgyzstan" },
  desc: {
   ru: "Закрытая ERP для ресторана: приём заказов с телефона на кухню по WebSocket, бронь столов, авторасчёт зарплат и мультиязычный AI-ассистент в Telegram, WhatsApp и Instagram.",
   en: "Private restaurant ERP: real-time kitchen queue over WebSocket, table booking, automated payroll and a multilingual AI assistant across Telegram, WhatsApp and Instagram."
  },
  tags: ["Django", "Channels", "OpenAI", "Celery"]
 },
 {
  title: "Tolpar",
  cat: "mobile",
  year: 2026,
  url: "https://tolpar.vercel.app",
  client: { ru: "Финтех PWA · 10 языков", en: "Fintech PWA · 10 languages" },
  desc: {
   ru: "Конвертер валют в стиле посадочного талона: живые курсы, калькулятор, деление счёта с чаевыми, комиссия обменника, 51 валюта и офлайн-режим (устанавливается как приложение).",
   en: "Boarding-pass styled currency converter PWA: live exchange rates, custom calculator, bill & tip splitter, exchange fee presets, 51 currencies and offline support."
  },
  tags: ["PWA", "Offline-first", "Fintech", "i18n"]
 },
 {
  title: "Трудный клиент",
  cat: "ai",
  year: 2026,
  url: "https://trudnyi-klient.vercel.app",
  client: { ru: "AI-тренажёр продаж", en: "AI Sales Simulator" },
  desc: {
   ru: "Интерактивный AI-тренажёр переговоров: нужно за 6 сообщений продать услугу сложному клиенту, который торгуется, сомневается, сравнивает цены и проверяет аргументацию.",
   en: "Interactive AI negotiation game: close a deal in 6 messages with a tough client who haggles, doubts, compares prices and challenges your pitch."
  },
  tags: ["AI", "LLM", "Web App", "Vercel"]
 },
 {
  title: "FATUM",
  cat: "site",
  year: 2025,
  url: "https://fatumauto.duckdns.org/",
  client: { ru: "Спецтехника FAW · Кыргызстан", en: "FAW Heavy Machinery · Kyrgyzstan" },
  desc: {
   ru: "Корпоративный сайт дилера спецтехники FAW: структурированный каталог техники, интерактивный калькулятор выгоды и мгновенная отправка заявок в Telegram.",
   en: "Corporate website for an FAW heavy machinery dealer: structured equipment catalog, interactive ROI calculator and instant Telegram lead notifications."
  },
  tags: ["Django", "PostgreSQL", "Telegram"]
 },
 {
  title: "Швей Метрикс",
  cat: "auto",
  year: 2025,
  url: "https://shveymetrics.com/",
  client: { ru: "Швейное производство · Фабрики", en: "Garment Manufacturing · Factories" },
  desc: {
   ru: "ERP для швейного цеха и фабрики: заказы, этапы производства, выработка по сотрудникам и сдельная зарплата в одной системе.",
   en: "ERP for sewing workshops and garment factories: orders, production stages, output tracking and piecework payroll in one system."
  },
  tags: ["ERP", "Production", "Payroll"]
 },
 {
  title: "FC Arena",
  cat: "site",
  year: 2025,
  url: "https://fc-arena-blond.vercel.app",
  client: { ru: "Спорт · Веб-платформа", en: "Sports · Web Platform" },
  desc: {
   ru: "Веб-сайт спортивной арены: презентация площадок, расписание, условия аренды и удобная форма онлайн-бронирования.",
   en: "Sports arena web platform showcasing pitches, schedules, rental terms and a streamlined online booking flow."
  },
  tags: ["Web", "UI/UX", "Booking"]
 },
 {
  title: "BTB Online",
  cat: "mobile",
  year: 2022,
  url: "",
  client: { ru: "Бай Тушум Банк · Финтех", en: "Bai-Tushum Bank · Fintech" },
  desc: {
   ru: "Бэкенд мобильного банка в продуктовой команде: дистанционная регистрация, удалённая идентификация клиентов, онлайн-кредитование и маркетплейс «BTB Маркет».",
   en: "Mobile banking backend built in a product team: remote onboarding, digital KYC identification, online lending and the BTB Market marketplace."
  },
  tags: ["Python", "Fintech", "Banking", "API"]
 },
 {
  title: "Sunrise ERP",
  cat: "auto",
  year: 2026,
  url: "https://sunrise-landing-mu.vercel.app",
  client: { ru: "ERP для агентства · Кыргызстан", en: "Agency ERP · Kyrgyzstan" },
  desc: {
   ru: "Система автоматизации агентства: график из 15 этапов с контролем сроков, бот учёта расходов по фото чеков (OpenRouter), перевод чата с Китаем по WebSocket, веб-кабинет и мобильное приложение.",
   en: "Agency workflow ERP: 15-stage schedule with deadline alerts, receipt-scanning expense bot (OpenRouter), real-time Chinese chat translation over WebSocket, web portal and mobile app."
  },
  tags: ["Django", "React", "Expo", "WebSocket", "LLM"]
 }
];
