# Matematik yechuvchi — Android loyihasi

Offlayn ishlaydi (INTERNET ruxsati yo‘q). Misolni yozish yoki rasmga olish → to‘liq yechim + grafik.

## APK yig‘ish (kompyuterda, 5–10 daqiqa)
1. Android Studio (bepul) o‘rnating: https://developer.android.com/studio
2. ZIP ni oching → Android Studio → **Open** → `MatematikYechuvchi` papkasini tanlang.
3. Gradle sinxronlanishini kuting (birinchi marta internet kerak: Gradle va kutubxonalar yuklanadi).
4. Menyu: **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
5. Tayyor fayl: `app/build/outputs/apk/debug/app-debug.apk`
6. APK ni telefonga ko‘chiring va oching ("Noma’lum manbalardan o‘rnatish" ruxsatini yoqing).

Telefonni USB bilan ulab, Android Studio'dagi ▶ (Run) tugmasi bilan to‘g‘ridan-to‘g‘ri o‘rnatish ham mumkin.

## Imkoniyatlar
- Tenglama: chiziqli, kvadrat (diskriminant, Viyet), yuqori daraja va sin/cos/ln… (sonli usul)
- Tengsizlik (oraliqlar usuli), 2 noma’lumli chiziqli sistema (Kramer)
- Hosila + kritik nuqtalar, funksiya grafigi, oddiy hisoblash
- Grafik: surish, kattalashtirish, ildiz va ekstremum nuqtalari
- Rasmdan o‘qish: Google ML Kit (model APK ichida, internetsiz)

## Cheklovlar
- Integral, trigonometrik tenglamalarning aniq (π bilan) yechimi, aylana kabi oshkormas egri chiziqlar yo‘q.
- Rasm o‘qish bosma matnda yaxshi; qo‘lyozma, daraja (²), kasr chizig‘i xato o‘qilishi mumkin — matnni tuzating.

## Fayllar
- `app/src/main/assets/solver.js` — yechuvchi dvigatel
- `app/src/main/assets/index.html` — interfeys va grafik
- `app/src/main/java/uz/matematik/MainActivity.java` — WebView + kamera + ML Kit

## GitHub orqali APK yig‘ish (kompyuter kerak emas)
1. github.com da bepul hisob oching → **New repository** (nomi ixtiyoriy).
2. **uploading an existing file** havolasi orqali ZIP ichidagi BARCHA fayl va papkalarni yuklang (`.github` papkasi ham!).
3. **Actions** bo‘limiga o‘ting → «APK yig‘ish» ishga tushadi (3–6 daqiqa).
4. Tugagach yashil belgili yozuvni oching → pastdagi **Artifacts** → `Matematik-yechuvchi-APK` ni yuklab oling (ZIP ichida app-debug.apk).
