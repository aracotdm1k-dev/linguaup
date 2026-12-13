# E-imzo Avto-parol (desktop)

Windows uchun Electron dastur: E-IMZO kalit parolini bir marta saqlang — imzolashda parol oynasiga o'zi yoziladi.

## Ishga tushirish (Windows)
```bash
cd desktop
npm install
npm start          # ishlab chiqish rejimi
npm run dist       # dist/win-unpacked (o'rnatuvchi .exe ni CI Inno Setup bilan yig'adi)
```

## Imkoniyatlar
- **Kalitlarim**: `C:\DSKEYS` papkasidagi `.pfx` fayllar ro'yxati; `DS2038452220006 parol123.pfx` nomidan parol va STIR avtomatik olinadi; qidiruv, filtrlar, parolni qo'lda kiritish/ko'rsatish/nusxalash, `.pfx` ni oynaga sudrab tashlash.
- **Sozlamalar**: avto-to'ldirish, avto-Enter, «Qaysi kalit?» oynasi, Windows bilan ishga tushish, mavzu, kalitlar papkasi.
- **Xavfsizlik**: kirish paroli (scrypt), avto-qulflash, parolni ko'rsatishda kirish parolini so'rash.
- Uz / Ru / En tillari, tray'da ishlash.
- Maxfiylik: tarmoqqa hech narsa yuborilmaydi; parollar Windows DPAPI (Electron `safeStorage`) bilan shifrlanadi.

## Qanday ishlaydi
`lib/monitor.js` PowerShell orqali E-IMZO parol oynasini (sarlavhasi `Sozlamalar`dagi ro'yxatga mos) kuzatadi, oyna matnidan kalit nomini/STIR ni topadi, topolmasa «Qaysi kalit?» deb so'raydi va javobni eslab qoladi, so'ng `SendKeys` bilan parolni yozadi.

Eslatma: oyna sarlavhalari ro'yxati (`dialogTitles`) E-IMZO versiyangizdagi parol oynasi sarlavhasiga mos bo'lishi kerak.
