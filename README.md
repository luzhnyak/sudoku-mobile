# Sudoku для Android

Офлайн-гра українською мовою. Класичні та щоденні головоломки генеруються на пристрої. SQLite зберігає партії, нотатки, історію ходів, результати й налаштування.

Стек — React Native, Expo SDK 58, Expo Router і TypeScript у строгому режимі. Zustand керує поточною сесією. Expo SQLite відповідає за збереження, Expo Haptics — за тактильний відгук, Reanimated і Gesture Handler — за анімації й підтримку жестів навігації.

## Запуск на Android

Встановіть Node.js 24 LTS, Android Studio, JDK 17 або новішу сумісну версію та Android SDK Platform 37. Увімкніть налагодження USB на пристрої або запустіть емулятор. Налаштуйте `ANDROID_HOME` і додайте `platform-tools` до `PATH`.

```sh
npm ci
npm run android
```

Для наступних змін JavaScript можна запустити Metro командою `npm start`. Під час розробки Metro обслуговує локальний пакет. Збірка для встановлення містить JavaScript і ресурси для гри офлайн.

На Windows локальний Expo-плагін задає `CMAKE_OBJECT_PATH_MAX=245` для застосунку та Android-бібліотек, зокрема Reanimated і Worklets, щоб CMake скорочував довгі шляхи до об’єктних файлів для Ninja. Налаштування лише модуля `app` не впливає на CMake-збірки бібліотек. Якщо папку `android` створено раніше, застосуйте налаштування командою `npx expo prebuild --platform android --no-install` із кореня проєкту, а потім повторіть команду Gradle.

Для модуля `app` на Windows плагін також вибирає CMake **3.31.6** із Ninja **1.12.1**. Встановіть цю версію через Android Studio → **SDK Manager → SDK Tools → Show Package Details → CMake → 3.31.6**. Старий Ninja 1.10.2 із CMake 3.22.1 може падати з `Filename longer than 260 characters` на згенерованих файлах Gesture Handler навіть після скорочення шляхів CMake. Для довгих шляхів має бути ввімкнена системна політика Windows **Enable Win32 long paths**; за потреби її налаштовує адміністратор. Для особливо довгих шляхів до проєкту також може знадобитися коротший шлях до проєкту й `GRADLE_USER_HOME`. Опис помилок і вимог до інструментів є в [документації Reanimated для Windows](https://docs.swmansion.com/react-native-reanimated/docs/guides/building-on-windows/).

## Збірка APK та AAB

Команди нижче запускайте з кореня репозиторію, якщо не вказано інше. У Windows PowerShell із забороненим запуском `.ps1` використовуйте `npm.cmd` і `npx.cmd` замість `npm` і `npx`.

| Результат | Профіль EAS | Призначення |
| --- | --- | --- |
| `.apk` | `preview` | Пряме встановлення на телефон або емулятор, перевірка без Metro |
| `.aab` | `production` | Завантаження в Google Play; напряму на телефон не встановлюється |

Профілі вже задано в `eas.json`. Обліковий запис Expo потрібен розробнику для EAS Build, а гравці можуть користуватися застосунком без облікового запису.

### Підготовка EAS

```sh
npm ci
npx eas-cli@latest login
npx eas-cli@latest project:info
```

У `app.json` уже вказані власник `luzhnyak`, проєкт `sudoku-mobile` та `extra.eas.projectId`. Для збірки цього проєкту потрібен доступ до нього в Expo. `eas init` потрібен лише під час створення або підключення іншого EAS-проєкту; не запускайте його для кожної збірки. Для власного форка налаштуйте свого власника та EAS-проєкт.

Під час першої збірки EAS запропонує створити Android keystore або використати наявний. Для вже опублікованого застосунку використовуйте його чинний upload key. Переглянути й завантажити ключі можна командою:

```sh
npx eas-cli@latest credentials --platform android
```

Зберігайте резервну копію keystore та паролів поза репозиторієм. `credentials.json` і JSON-ключ Google Service Account також не додавайте в Git.

### APK через expo.dev

Цей варіант працює з Windows, Linux і macOS та не потребує локального Android SDK: компіляція виконується на серверах Expo.

```sh
npx eas-cli@latest build --platform android --profile preview
```

CLI покаже посилання на сторінку збірки. Її також можна знайти в [Expo Dashboard → sudoku-mobile → Builds](https://expo.dev/accounts/luzhnyak/projects/sudoku-mobile/builds). Дочекайтеся завершення, відкрийте сторінку збірки та завантажте APK через **Download**. На телефоні відкрийте файл і дозвольте встановлення з цього джерела або встановіть через USB:

```sh
adb install -r ./sudoku-preview.apk
```

У прикладі APK перейменовано на `sudoku-preview.apk`. Якщо встановлена копія має інший підпис, Android не дозволить оновити її поверх: використовуйте той самий ключ або видаліть попередню копію, враховуючи втрату її локального прогресу.

### APK локально на Windows через Gradle

Потрібні інструменти з розділу «Запуск на Android»: Node.js, JDK, Android SDK і налаштований `ANDROID_HOME`. Expo prebuild створює або оновлює локальний Android-проєкт, включно з плагіном виправлення довгих шляхів Windows.

```powershell
npm ci
npx expo prebuild --platform android --no-install
cd android
.\gradlew.bat :app:assembleRelease
cd ..
```

APK з’явиться в `android/app/build/outputs/apk/release/app-release.apk`. Він містить JavaScript і ресурси та працює без Metro. Встановлення:

```powershell
adb install -r .\android\app\build\outputs\apk\release\app-release.apk
```

У поточному згенерованому шаблоні `release` використовує `signingConfigs.debug`. Такий APK підходить для локальної перевірки; для розповсюдження з власним підписом налаштуйте release keystore за [інструкцією Expo](https://docs.expo.dev/guides/local-app-production/). Папка `android/` ігнорується Git. Власні зміни Gradle зберігайте окремо або відтворюйте config-плагіном: повторне створення native-проєкту може їх прибрати.

### APK локально через EAS

На Linux/macOS можна виконати той самий профіль EAS на власному комп’ютері. Потрібні авторизація Expo, Node.js 24, JDK, Android SDK та NDK. Для Android не потрібен Xcode. Версія `node` з `eas.json` у локальній збірці не застосовується, тому потрібну версію встановіть самостійно.

```sh
npm ci
npx eas-cli@latest build --platform android --profile preview --local --output ./sudoku-preview.apk
```

EAS усе ще звертається до Expo для перевірки проєкту й отримання керованих ключів. Нативний Windows не підтримується для `eas build --local`; WSL можна використати, але Expo офіційно його не підтримує. У WSL потрібні Linux-версії Node.js, JDK, SDK і NDK. Докладніше — [локальні EAS-збірки](https://docs.expo.dev/build-reference/local-builds/).

### AAB для Google Play

Для цього застосунку Android package — `com.luzhnyak.sudoku`. Він має збігатися з ідентифікатором застосунку в Play Console та залишатися незмінним для його оновлень.

Хмарна збірка:

```sh
npx eas-cli@latest build --platform android --profile production
```

Завантажте `.aab` зі сторінки завершеної збірки на expo.dev. Або створіть підписаний AAB локально на Linux/macOS із тими самими вимогами, що й для локального EAS APK:

```sh
npx eas-cli@latest build --platform android --profile production --local --output ./sudoku-production.aab
```

Для нативної збірки AAB на Windows спочатку налаштуйте **release signing**. Якщо вже збирали через EAS, завантажте той самий ключ через `npx eas-cli@latest credentials --platform android` → профіль `production` → **credentials.json** → **Download credentials from EAS to credentials.json**. Збережіть keystore поза репозиторієм, наприклад у `C:/Users/<user>/keys/sudoku-upload.jks`.

У `%USERPROFILE%/.gradle/gradle.properties` додайте значення зі своїх credentials, замінивши приклади:

```properties
SUDOKU_UPLOAD_STORE_FILE=C:/Users/<user>/keys/sudoku-upload.jks
SUDOKU_UPLOAD_STORE_PASSWORD=<keystore password>
SUDOKU_UPLOAD_KEY_ALIAS=<key alias>
SUDOKU_UPLOAD_KEY_PASSWORD=<key password>
```

У `android/app/build.gradle` всередині наявного `android.signingConfigs` додайте блок:

```groovy
release {
    storeFile file(SUDOKU_UPLOAD_STORE_FILE)
    storePassword SUDOKU_UPLOAD_STORE_PASSWORD
    keyAlias SUDOKU_UPLOAD_KEY_ALIAS
    keyPassword SUDOKU_UPLOAD_KEY_PASSWORD
}
```

У наявному `android.buildTypes.release` замініть `signingConfig signingConfigs.debug` на `signingConfig signingConfigs.release`. Ці налаштування також дадуть власний підпис APK із `assembleRelease`. Для нового ключа та докладного опису дивіться [інструкцію Expo з upload key](https://docs.expo.dev/guides/local-app-production/).

Після налаштування підпису виконайте:

```powershell
cd android
.\gradlew.bat :app:bundleRelease
cd ..
```

Результат — `android/app/build/outputs/bundle/release/app-release.aab`. Не завантажуйте в Google Play AAB із debug-підписом.

**Версії.** У `eas.json` увімкнено `cli.appVersionSource: remote` та `production.autoIncrement: true`: EAS керує `versionCode` й збільшує його для production-збірок. Видиму версію `expo.version` у `app.json` оновлюйте вручну. Прямий запуск Gradle не збільшує номер через EAS: перед такою збіркою задайте в `android/app/build.gradle` новий `versionCode`, більший за вже завантажені в Play Console, і відповідний `versionName`. Узгоджуйте лічильник EAS через `npx eas-cli@latest build:version:set --platform android`, якщо чергуєте прямі Gradle-збірки та EAS. Деталі — [керування версіями](https://docs.expo.dev/build-reference/app-versions/).

**Номер збірки в довідці.** `app.config.js` автоматично додає ідентифікатор у форматі `YYYYMMDD-HHmmssSSS` за UTC, наприклад `20261201-143015123`. Він вбудовується в кожен APK/AAB, зокрема при прямому запуску Gradle, та відображається в «Довідка → Про гру» поруч із версією. Після встановлення можна візуально перевірити, яка збірка запустилася. Номер береться з установленого пакета й не зберігається в SQLite. Цей ідентифікатор призначений для перевірки збірки; правила збільшення Android `versionCode` для Google Play залишаються описаними вище.

### Завантаження та випуск у Google Play

1. Створіть обліковий запис розробника й застосунок у [Google Play Console](https://play.google.com/console/). Заповніть картку, декларації та інші завдання, які показує консоль.
2. Для першої перевірки відкрийте **Internal testing**, створіть реліз і завантажте підписаний production AAB. Налаштуйте Play App Signing за підказками консолі, додайте тестувальників і перевірте встановлення з Google Play.
3. Після перевірки підготуйте production-реліз у Play Console та виконайте вимоги, які вона показує для вашого облікового запису. Саме створення AAB або його завантаження ще не означає публікацію в магазині.

За бажанням завантаження можна виконувати через EAS Submit. Для цього створіть Google Service Account із правами на цей застосунок у Play Console та додайте його JSON-ключ через `npx eas-cli@latest credentials --platform android` → **Google Service Account**. Потім виберіть потрібну збірку в інтерактивному списку:

```sh
npx eas-cli@latest submit --platform android
```

Для конкретного локального AAB:

```sh
npx eas-cli@latest submit --platform android --path ./sudoku-production.aab
```

Перевірте трек і стан релізу в Play Console після завантаження. Деталі налаштування сервісного облікового запису та подання — в [документації Expo Submit](https://docs.expo.dev/submit/android/).

## Структура

| Шлях | Призначення |
| --- | --- |
| `app/` | Екрани Expo Router |
| `src/engine/` | Правила поля, пошук, логічне розв’язання, генерація й підказки |
| `src/game/` | Чисті правила партії та історія змін клітинок |
| `src/store/`, `src/gameClock/` | Сесія Zustand, активний час, черга автозбереження |
| `src/database/` | Репозиторій SQLite, міграції та обчислення статистики |
| `src/components/`, `src/theme/`, `src/localization/` | Компоненти, палітри й український словник |
| `tests/` | Перевірки рушія, правил гри, таймера й SQLite |

## Sudoku Engine

Поле складається з 81 значення. Нуль означає порожню клітинку. Розв’язувач підтримує бітові маски рядків, стовпців і секторів та обирає порожню клітинку з найменшою кількістю кандидатів (MRV). Пошук повертає перший розв’язок або рахує розв’язки до заданого ліміту.

Генератор спочатку заповнює поле з перемішаним порядком кандидатів, потім видаляє числа в перемішаному порядку. Він залишає видалення, лише якщо пошук підтвердив єдиний розв’язок. Складність перевіряється повним проходженням логічного розв’язувача. Пошук і кількість спроб обмежені. Генерація періодично повертає керування інтерфейсу й підтримує переривання через `AbortSignal`. Коли бюджет спроб вичерпано, генератор перемішує перевірені базові головоломки того самого рівня допустимими перестановками та звіряє рівень отриманого поля.

| Рівень | Критерій логічного проходження |
| --- | --- |
| Легкий | До 42 кроків із Naked Single |
| Середній | Понад 42 кроки з Naked Single або потрібен Hidden Single |
| Складний | Потрібні Locked Candidates або Naked Pair |
| Експерт | Потрібні Hidden Pair або X-Wing |

Рівень визначає найскладніша застосована техніка з урахуванням порога кроків для легкого рівня. Пояснення використовує наступний доступний логічний крок. Відкриття числа записує його як звичайний хід, тому його можна скасувати.

Щоденне Sudoku використовує локальну календарну дату у форматі `YYYY-MM-DD`, версію генератора й фіксоване початкове значення PRNG. SQLite зберігає першу головоломку дня та її результат. Щоденна серія зберігається до кінця дня, якщо остання перемога була вчора.

## Збереження й таймер

Стан поля та історія ходів записуються однією транзакцією. Схема оновлюється послідовними міграціями SQLite. Статистика обчислюється з партій. Частка завершених враховує перемоги й партії, завершені за лімітом помилок. Ліміт діє з увімкненою перевіркою помилок. Завершене щоденне завдання зберігає один результат для дати.

Таймер використовує монотонний годинник і рахує час, поки екран гри відкритий, застосунок активний і партія триває. Під час гри час записується приблизно кожні дві секунди, а під час паузи, виходу з екрана й переходу у фон — одразу. Після примусового завершення процесу таймер відновлюється з останнього запису.

## Перевірки

```sh
npm run typecheck
npm test
npx expo install --check
npx expo export --platform android
```

`npm test` запускає Jest із пресетом jest-expo, зокрема стрес-тест 240 головоломок, а потім інтеграційні тести на реальному SQLite через `node:sqlite`. Для окремого запуску тестів збереження використайте `npm run test:database`.

Рушій також перевірено на Android 10, API 29, x86, у Expo Go 58 з Hermes і двома віртуальними ядрами. Вимірювання охоплює по шість головоломок кожного рівня з фіксованими seed. Під час вимірювання на ПК тривала збірка Gradle.

| Рівень | Медіана генерації | Найбільший час |
| --- | --- | --- |
| Легкий | 124 мс | 2263 мс |
| Середній | 109 мс | 146 мс |
| Складний | 1247 мс | 2459 мс |
| Експерт | 2146 мс | 2633 мс |
