# Phone Servis

Shifrlangan shaxsiy chat: Windows ilovasi (administrator) va Android ilovasi (foydalanuvchi).
Har bir foydalanuvchi faqat administrator bilan yozishadi, boshqa foydalanuvchilarni ko'rmaydi.
Joylashuv kuzatuvi yo'q. Telefon egasi ilovada ruxsat bersa, administrator EXE dagi «Telefon» bo'limidan shu telefondagi Phone Servis ilovasini boshqara oladi. Boshqa ilovalar ochilmaydi.

## Joylash

```
powershell -ExecutionPolicy Bypass -File joylash.ps1
```

Skript kodni GitHub'ga yuklaydi, APK imzo kalitini yaratadi, Render'da server ochishga yo'naltiradi,
EXE va APK'ni GitHub Actions'da yig'adi va yuklab olish saytini Vercel'ga qo'yadi. GitHub, Render va
Vercel akkauntlariga kirishni o'zingiz tasdiqlaysiz.

- `maxfiy/` papkasining nusxasini saqlang: kalit yo'qolsa, APK yangilanishlari o'rnatilmaydi.
- EXE'ga kirish kaliti: Render'dagi `ADMIN_KEY`.
- Yangi versiya: o'zgarishlarni saqlab, skriptni yana ishga tushiring.

## Tuzilishi

| Papka | Vazifasi |
|---|---|
| `ui/` | Ikkala ilova uchun umumiy ekran, shifrlash, chat va qo'ng'iroqlar |
| `desktop/` | Windows qobig'i (Electron) |
| `android/` | Android qobig'i |
| `server/` | Shifrlangan paketlarni yetkazuvchi server |
| `site/` | Yuklab olish sahifasi |

## Bilish kerak

- **Holat:** kod hali yig'ilmagan va qurilmada sinalmagan, faqat JavaScript sintaksisi tekshirilgan.
- **Dizayn:** ish papkasidagi rasmlarni o'qishga ruxsat bo'lmagani uchun ko'rinish matnli tavsif va
  Telegram uslubi asosida qilingan. Ikonkani `joylash.ps1` papkadan o'zi oladi.
- **Shifrlash:** ECDH P-256, HKDF, AES-256-GCM. Server mazmunni ko'rmaydi, lekin ismlar, kim qachon
  yozgani va hajmni ko'radi. Kalit almashinuvi doimiy (forward secrecy yo'q). Xavfsizlik kodini
  ikkala qurilmada solishtiring.
- **Administrator ko'radigan narsalar:** foydalanuvchi yozayotgan matn, tahrirdan oldingi matnlar va o'chirilgan
  xabarlar administratorda ko'rinib turadi, ilova bu haqda yozish maydoni ostida ogohlantiradi. EXE'dagi
  "Foydalanuvchilar ham ko'rsin" tugmasi yoqilsa, foydalanuvchilar ham administratornikini shunday ko'radi.
- **Qurilmadagi yozishmalar:** kod ilova ekranini qulflaydi, bazani alohida shifrlamaydi.
- **Kod unutilsa:** yuz yoki barmoq izi bilan kiring, bo'lmasa ilova ma'lumotlarini tozalash kerak.
- **Onlayn:** faqat ilova ekranda ochiq turganda. Chiqilsa, yopilsa yoki qulflansa oflayn
  ko'rinadi, lekin xabar olish uchun ulanish saqlanadi.
- **Bildirishnoma:** ilova orqa fonda ochiq turganda keladi va «Tizimda nosozlik» deb ko'rinadi.
  Har bir xabar alohida bildirishnoma. Butunlay yopilgan bo'lsa, xabar serverda kutadi va ilova
  ochilganda keladi.
- **Bepul Render:** foydalanilmasa uxlaydi va diski vaqtinchalik. Qayta ishga tushsa, hali yetkazilmagan
  xabarlar yo'qolishi mumkin. Doimiy ishlatish uchun disk ulab, `DATA_DIR` ni o'sha yerga ko'rsating.
- **Qo'ng'iroq:** ayrim mobil tarmoqlarda ulanish uchun TURN server kerak (`ui/config.js`, `ice`).
- **Fayl chegarasi:** 20 MB.
