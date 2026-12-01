# Пакет публікації Sudoku у Google Play

Матеріали для Android, `com.luzhnyak.sudoku`, версія 1.0.0. Усі описи — UTF-8. Папки `uk-UA` та `en-US` містять локалізовані ресурси для ручного завантаження в Play Console.

`preview.jpg` — загальний огляд обох банерів та всіх скриншотів; цей огляд не потрібно завантажувати як скриншот гри.

## Що завантажувати

| Поле Play Console | Файл у папці відповідної мови |
| --- | --- |
| Назва | `title.txt` |
| Короткий опис | `short_description.txt` |
| Повний опис | `full_description.txt` |
| Що нового | `release_notes.txt` |
| Іконка | `images/icon.png` — 512 × 512 |
| Банер / Feature graphic | `images/featureGraphic.png` — 1024 × 500, RGB без прозорості |
| Знімки телефона | `images/phoneScreenshots/*.png` — 1080 × 1920, у порядку імен файлів |
| Альтернативні описи зображень | `image-descriptions.txt` |

Основна мова — українська (у Play Console може називатися `uk`), додаткова — English (United States). Іконка зберігає чинний знак гри; її не потрібно замінювати в коді застосунку. Банери побудовано у кольорах `src/theme/theme.ts`. Скриншоти знято з актуальної Android release-збірки на емуляторі, без домальованого інтерфейсу, рекламних обіцянок чи вигаданих результатів. Системний час для зйомки встановлено в режимі демонстрації Android.

У наборі по шість знімків: поле, головна сторінка, вибір складності, пояснення логічного кроку, щоденне завдання та темна тема. Планшетні, TV та Wear OS зображення не входять: вони мають показувати перевірений досвід на відповідному пристрої. Відеотрейлер для звичайної сторінки телефона необов’язковий.

## Що ще потрібно перед поданням

Відкрийте `play-console-notes.uk.md`: там наведено дані для анкет та кроки публікації. У `privacy/privacy-policy.html` потрібно заповнити справжні контакти, опублікувати сторінку й додати політику або посилання у застосунок. Без цього набір файлів не означає повну готовність до перевірки Google Play. Контактні дані, URL, анкети власника, підписаний production AAB та вимоги тестування не можна замінити графічними ресурсами.

## Відтворення та перевірка

`source/build-assets.ps1` відтворює іконки й банери з `source/icon-master.png` — копії чинної іконки проєкту. Потрібні Windows PowerShell, System.Drawing і Segoe UI. Запустіть із кореня проєкту:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File google-play/source/build-assets.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File google-play/source/verify-assets.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File google-play/source/build-preview.ps1
```

`verification.json` містить розміри, розмір файлів, SHA-256 і довжини текстів для перевіреного набору. Джерела вимог: [графічні ресурси Google Play](https://support.google.com/googleplay/android-developer/answer/9866151?hl=en), [поля опису](https://support.google.com/googleplay/android-developer/answer/9859152?hl=en). Межі описів — 30 / 80 / 4000 символів; для іконки — 512 × 512, для банера — 1024 × 500. Звірено 30 листопада 2026 року.

`capture-session.json` фіксує Android-сеанс, вихідний commit і SHA-256 APK, з якого знято екрани. Для локальної Windows-збірки використано тимчасове скорочення шляхів CMake; це не зміна коду чи залежностей гри. Перевірка TypeScript пройшла, як і 62 тести Jest та 15 інтеграційних тестів SQLite. Банери й усі кадри переглянуто візуально.
