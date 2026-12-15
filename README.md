# Dehqon Narxi AI

O‘zbekiston dehqonlari uchun narx shaffofligi, AI tavsiyalar va vositachisiz savdo platformasi.
Jonli: **https://dexqon.nsuni.uz**

## Imkoniyatlar

| Bo‘lim | Holat |
|---|---|
| Bosh sahifa, Korzinka narxlari, Bozor analitikasi | **Haqiqiy** — korzinka.uz ochiq katalogi, har soatda yangilanadi, narx tarixi yig‘iladi |
| Ob-havo va hosil | **Haqiqiy** — Open-Meteo API |
| Rasta QR-kodlari (`/rastalar`, `/r/[id]`) | Ishlaydi — QR skanerlanganda rasta narxlari Korzinka narxi bilan solishtiriladi; chop etish uchun A4 kartalar |
| Sifat skaneri | Ishlaydi — brauzerda rasm/kamera tahlili |
| Narxlar, AI yordamchi, prognoz, marketplace, auksion, logistika, QR kuzatuv, isrof, ferma | Ishlaydi, lekin namoyish ma’lumotida — interfeysda **«Tez kunda»** deb belgilangan |

## Texnologiyalar

- **Next.js 15** (App Router) — frontend va backend (`src/app/api/*`) bitta loyihada, **React 19**, **TypeScript**
- **Tailwind CSS v4** + asl dizayn CSS, o‘z SVG ikonkalari va grafiklari
- **Zod** validatsiya, **scrypt** parollar, HMAC-imzolangan HttpOnly sessiya, rate limit
- **SHA-256** hash zanjiri (QR kuzatuv), `qrcode`
- **Three.js / @react-three/fiber** — 3D hero sahna
- Ma’lumotlar: fayl asosidagi saqlash (`.data/db.json`, `.data/korzinka-history.json`) — keyingi bosqich PostgreSQL

## Tuzilma

```
src/
  app/            sahifalar va API route’lar (app/api/*/route.ts)
  components/     UI, grafiklar, ikonkalar, 3D sahna
  data/           tiplangan demo ma’lumotlar, hududlar, mahsulotlar, rastalar
  lib/            hisob-kitob dvigateli (prognoz, xaridor tanlash, transport...), zod sxemalar
  server/         db, auth, http yordamchilari, korzinka integratsiyasi
```

## Ishga tushirish (lokal)

```bash
npm install
cp .env.example .env.local   # AUTH_SECRET ni o‘zgartiring
npm run dev                  # http://localhost:3000
npm run typecheck && npm run build
```

## Serverga joylash (Docker)

```bash
printf "AUTH_SECRET=%s\nNEXT_PUBLIC_SITE_URL=https://dexqon.nsuni.uz\n" "$(openssl rand -hex 32)" > .env.production
docker compose up -d --build     # 127.0.0.1:3120 -> nginx reverse proxy + SSL
```

Ma’lumotlar `./data` papkasida saqlanadi (konteyner qayta ishga tushganda yo‘qolmaydi).

## Muhit o‘zgaruvchilari

| Nom | Tavsif |
|---|---|
| `AUTH_SECRET` | Sessiya imzosi uchun maxfiy kalit (majburiy) |
| `NEXT_PUBLIC_SITE_URL` | Sayt manzili (QR-kodlar uchun) |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Ixtiyoriy — Telegram bildirishnomalar |
| `DATA_FILE` | Ixtiyoriy — ma’lumotlar fayli yo‘li |

## Demo hisoblar

| Rol | Email | Parol |
|---|---|---|
| Dehqon | dehqon@demo.uz | Dehqon2026! |
| Xaridor | xaridor@demo.uz | Xaridor2026! |
| B2B | b2b@demo.uz | Biznes2026! |
| Logistika | logistika@demo.uz | Yuk2026! |
| Admin | admin@demo.uz | Admin2026! |
