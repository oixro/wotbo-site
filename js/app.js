/* WOTBO experience — UI logic: i18n, menu, sound, story timeline,
   bento micro-interactions, FAQ, live meta and the scroll conductor. */
(function () {
    "use strict";

    const $ = (sel, root) => (root || document).querySelector(sel);
    const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
    const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
    const root = document.documentElement;

    const STRINGS = {
        ru: {
            title: "WOTBO — оптимизация Windows 10 и 11",
            metaDesc: "WOTBO — бесплатный инструмент с открытым кодом для тонкой настройки Windows 10 и 11: 85 обратимых настроек, безопасная очистка, приложения, автозагрузка, журнал действий и откат в один клик.",
            skip: "К содержанию",
            toTop: "WOTBO — наверх",
            toTopShort: "наверх",
            menuOpen: "Открыть меню",
            menuClose: "Закрыть меню",
            downloadShort: "Скачать",
            download: "Скачать WOTBO",
            langAria: "Switch language to English",
            langTitle: "Switch language",
            themeDark: "Тема: тёмная. Переключить тему",
            themeLight: "Тема: светлая. Переключить тему",
            themeAuto: "Тема: автоматически, как в системе. Переключить тему",
            soundOn: "Включить звук",
            soundOff: "Выключить звук",
            mb: "МБ",
            uRam: "ГБ",
            uSecShort: "с",
            uMs: "мс",
            uGb: "ГБ",
            menuEyebrow: "навигация",
            menuCaption: "один небольшой файл. никаких установщиков и фоновых служб.",
            menuNote: "Windows 10 / 11 · x64 · открытый исходный код",
            menuChangelog: "что нового",
            menuBeta: "beta-сборки",
            ariaDock: "Разделы страницы",
            ariaMenu: "Меню",
            ariaRail: "Экраны WOTBO",
            ariaStory: "История WOTBO",
            navStory: "история",
            navFeatures: "возможности",
            navApp: "интерфейс",
            navInside: "в системе",
            navStart: "старт",
            navFaq: "вопросы",

            heroEyebrow: "WOTBO · Windows optimization tool",
            heroTitleA: "Готовы ускорить",
            heroTitleB: "Windows",
            heroLede: "WOTBO — лёгкий инструмент тонкой настройки Windows 10 и 11: 85 настроек в девяти разделах, очистка по категориям, управление приложениями и автозагрузкой, журнал действий и откат в один клик.",
            heroRepo: "Репозиторий на GitHub",
            heroChipVer: "стабильная сборка",
            heroChipTweaks: "настроек · 9 разделов",
            oneExe: "один exe",
            openSource: "открытый исходный код",
            betaButton: "Скачать beta-версию",
            betaShort: "Скачать beta",
            betaButtonTitle: "Новые функции раньше, но возможны ошибки",
            betaEyebrow: "Beta · свежая сборка",
            betaTitle: "Beta-версия WOTBO",
            betaClose: "Закрыть",
            betaLead: "Beta — это свежая сборка с новыми функциями, которые ещё проходят проверку. В ней может быть больше возможностей, чем в стабильной версии, но возможны ошибки и сбои. Вы получите архив WOTBO-x64.zip с готовым WOTBO.exe внутри — без установщика.",
            betaRisk1t: "Возможны ошибки.",
            betaRisk1d: "Программа может зависать, закрываться или вести себя неожиданно.",
            betaRisk2t: "Риск для системы.",
            betaRisk2d: "Неудачная настройка может привести к тому, что Windows не загрузится.",
            betaRisk3t: "Настройки могут измениться.",
            betaRisk3d: "Некоторые параметры могут сброситься или измениться без предупреждения.",
            betaRisk4t: "Просадки FPS.",
            betaRisk4d: "Некоторые настройки могут, наоборот, снизить производительность в играх.",
            betaNote: "Перед запуском создайте точку восстановления Windows или резервную копию.",
            betaWait: "Ссылка станет доступна через {s} с — прочитайте предупреждения.",
            betaReadyFile: "Готово: {file}",
            betaDownload: "Скачать beta (.zip)",
            betaCancel: "Отмена",
            betaMetaLoading: "Уточняю версию…",
            betaMetaFallback: "WOTBO beta · WOTBO-x64.zip · последняя сборка",
            betaMetaPattern: "WOTBO {v} beta · WOTBO-x64.zip · последняя сборка",
            betaAll: "История beta-сборок на GitHub",

            slabLive: "WOTBO · live",
            slabTag0: "настройки",
            slabTag1: "очистка",
            slabTag2: "приложения",
            slabTag3: "откат",

            step1Num: "01 · настройки",
            step1Title: "всё скрытое —<br>на виду",
            step1Text: "85 настроек в девяти разделах: производительность, графика, питание, проводник и приватность. WOTBO сам проверяет, что уже включено, и сохраняет исходные значения — любую настройку можно вернуть.",
            turbo: "Производительность",
            peekLabel: "как чувствует себя ПК",
            peekOff: "как есть",
            peekOn: "оптимизировано",
            metricFps: "FPS в играх",
            metricRam: "ГБ свободно",
            metricBoot: "секунд загрузка",
            step1Aside: "Включите переключатель — это демо. Цифры показывают примерный эффект от настроек WOTBO.",

            step2Num: "02 · очистка",
            step2Title: "мусор уходит.<br>нужное остаётся.",
            step2Text: "Временные файлы, старый кэш обновлений, эскизы, корзина и кэши браузеров. WOTBO сначала считает объём и только потом предлагает удалить — личные папки защищены, а занятые файлы пропускаются.",
            cleanBtn: "Найти и очистить",
            cleanDone: "Очищено · 2,8 ГБ",
            cleanAgain: "Попробовать снова",
            cleanUpdate: "кэш обновлений",
            cleanTemp: "временные файлы",
            cleanThumb: "эскизы",
            cleanDump: "отчёты об ошибках",
            gb: "ГБ",
            step2Aside: "2,8 ГБ — пример. В настоящей очистке WOTBO сначала считает, сколько места можно освободить на вашем диске.",

            step3Num: "03 · приложения",
            step3Title: "меньше лишнего<br>на старте.",
            step3Text: "Удаляйте ненужные приложения из Microsoft Store — по одному или сразу несколько. А автозагрузкой можно управлять так же просто, как в Диспетчере задач: выключить программу легко, и ничего не удаляется насовсем.",
            startupLabel: "автозагрузка",
            sec: "сек",
            step3Aside: "нажмите на приложение, чтобы убрать его из автозагрузки",

            step4Num: "04 · журнал и откат",
            step4Title: "любой шаг<br>можно вернуть.",
            step4Text: "Перед изменениями WOTBO сохраняет исходные значения. Если что-то пошло не так, нажмите стрелку рядом с настройкой — она вернёт всё как было. А клавиша F12 откроет подробный журнал действий.",
            rollbackLast: "Откатить последний",
            rollbackRedo: "Вернуть обратно",
            step4Aside: "Журнал открывается клавишей F12: в нём есть фильтры, поиск и понятные записи о каждом действии.",
            logApply1: "Применено · плавность игр",
            logApply2: "Сохранено · исходное значение",
            logApply3: "Проверено · всё работает",
            logRollback1: "Откат · настройка возвращена",
            logRollback2: "Восстановлено · исходное значение",
            logRollback3: "Проверено · всё как было",

            featEyebrow: "02 · возможности",
            featTitle: "не просто галочки",
            featSub: "Девять разделов и один небольшой файл. Каждую настройку можно применить и вернуть отдельно — вы всегда видите, что именно меняется.",
            f1label: "настроек",
            f1t: "85 настроек в девяти разделах",
            f1p: "Производительность, графика, питание, проводник, Edge, обновления и приватность. WOTBO сам проверяет, что уже включено, и хранит исходные значения перед изменением.",
            f1chip: "наведите на созвездие",
            f2t: "чистка, которая считает",
            f2p: "Временные файлы, кэш обновлений Windows, эскизы, корзина, кэши браузеров и старые компоненты системы. Сначала WOTBO показывает объём — удаление только после вашего согласия.",
            f2chip: "наведите — полоса заполнится",
            f3t: "приложения",
            f3p: "Ненужные приложения из Microsoft Store с иконками: удаляйте по одному или сразу несколько. WOTBO предупредит, что удаление необратимо.",
            f4t: "графика и игры",
            f4p: "Плавность игр, задержка ввода, полноэкранный режим, запись игр и параметры видеокарты. Понятные описания — знать технические термины не обязательно.",
            f5t: "автозагрузка",
            f5p: "Программы, которые запускаются вместе с Windows. Отключайте лишние в один клик — они не удаляются, и всё можно вернуть обратно.",
            mBoot: "загрузка",
            f6t: "интерфейс",
            f6p: "Оформление Проводника, меню рабочего стола, тёмная тема, курсоры и скрытие ненужных вкладок. Всё под ваш вкус.",
            f6chip1: "тёмная тема",
            f6chip2: "курсоры",
            f6chip: "меню",
            f7t: "журнал и откат",
            f7p: "WOTBO ведёт понятный журнал действий: его можно открыть клавишей F12, отфильтровать и найти нужное. Если откат не удался, ошибка останется в журнале, а резервная копия — для повторной попытки.",
            f8t: "сведения о ПК",
            f8p: "Процессор, память, видеокарта, накопители, версия Windows и состояние защиты — одной понятной страницей. Отчёт копируется в буфер обмена одним нажатием.",
            f8copy: "копировать отчёт",
            f8copied: "скопировано ✓",
            f8copyFail: "не удалось скопировать",
            f8copyAria: "Скопировать пример отчёта о ПК",
            pcCpu: "процессор",
            pcGpu: "видеокарта",
            pcRam: "память",
            pcOs: "система",
            pcSec: "защита",
            pcOn: "включена",
            stayFoot: "Windows 10 / 11 · x64 · открытый код",
            logBox1: "Плавность игр · включено",
            logBox2: "Задержка ввода · ниже",
            logBox3: "Откат · плавность игр",
            logBox4: "Восстановлено · как было",
            logTitle: "журнал действий",

            appEyebrow: "04 · интерфейс и журнал",
            appTitle: "вот он, WOTBO",
            appSub: "Интерактивный макет окна WOTBO 2.34.4 beta — в первом экране справа: нажимайте разделы, отмечайте настройки и «Применить». Это демо, Windows не меняется.",
            realShots: "настоящие скриншоты",
            realOpen: "Открыть настоящие скриншоты WOTBO",
            simNote: "Это интерактивный макет: действия внутри окна в первом экране показывают, как устроен WOTBO, и не меняют систему. Настоящие скриншоты — по кнопке.",
            journalBeatLabel: "Журнал WOTBO",
            journalBeatTitle: "Каждое действие — в журнале",
            journalBeatText: "WOTBO записывает, что и когда изменилось: фильтры по уровням, поиск по тексту и категории, копирование строк и закрепление окна поверх остальных. В макете журнал открывается клавишей F12 или кнопкой «Открыть журнал» в настройках.",
            journalBeat1: "Фильтры по уровням и поиск по журналу",
            journalBeat2: "Копирование строк и закрепление поверх окон",
            journalBeat3: "Отдельное окно по F12 — не закрывается вместе с настройками",
            journalBeatOpen: "Открыть журнал в макете",
            journalBeatCaption: "Журнал WOTBO · настоящий экран",
            carouselAria: "Скриншоты WOTBO",
            carouselPrev: "Предыдущий скриншот",
            carouselNext: "Следующий скриншот",
            carouselDots: "Выбрать скриншот",
            carouselOpenAria: "Открыть настоящий скриншот WOTBO",
            carouselReal: "настоящий экран",
            journalShotAria: "Открыть настоящий скриншот журнала WOTBO",
            journalShotAlt: "Окно «Журнал WOTBO»: фильтры по уровням, поиск и список записей",
            accentEyebrow: "из акцента Windows",
            accentTitle: "Динамическое изменение внешнего вида",
            accentLead: "WOTBO берёт акцентный цвет Windows и сам рассчитывает из него всю палитру: окно, шапку, кнопки, чекбоксы, стрелки и журнал. Выберите оттенок — сайт и окно WOTBO перекрасятся сразу. По умолчанию оба — в чёрно-белом стиле.",
            accentPickAria: "Оттенок сайта и WOTBO",
            accentPreviewDark: "Тёмная тема",
            accentPreviewLight: "Светлая тема",
            accentSource: "Акцент Windows",
            accentDerived: "палитра WOTBO: окно, шапка, кнопка, чекбокс, журнал",
            accentMono: "Ч/Б",
            accentBlue: "Синий",
            accentViolet: "Фиолетовый",
            accentTeal: "Бирюзовый",
            accentGreen: "Зелёный",
            accentAmber: "Янтарный",
            accentRose: "Розовый",
            accentRed: "Красный",
            accentDefault: "по умолчанию",
            shotsZoom: "открыть",
            galleryPrev: "Предыдущий экран",
            galleryNext: "Следующий экран",
            galleryClose: "Закрыть",
            galleryOpen: "Открыть скриншот",
            shotWelcome_t: "Стартовый экран",
            shotWelcome_d: "Стартовый экран: слева разделы, снизу версия Windows и WOTBO. Отмечайте настройки в разделах и нажимайте «Применить» — в макете это демо.",
            shotMain_t: "Основное",
            shotMain_d: "Базовые настройки Windows: питание, USB, память, файл подкачки и задержка ввода. Под каждой настройкой — короткое описание и уровень риска.",
            shotInterface_t: "Интерфейс",
            shotInterface_d: "Оформление Проводника и меню рабочего стола, курсоры, тёмная тема и скрытие лишних вкладок.",
            shotGpu_t: "Графика и игры",
            shotGpu_d: "Настройки для игр и видео: плавность, полноэкранный режим, запись игр, параметры видеокарты и задержка ввода.",
            shotExtra_t: "Дополнительно",
            shotExtra_d: "Edge, обновления Windows, конфиденциальность, фоновые приложения, OneDrive, поиск без интернета и точки восстановления.",
            shotApps_t: "Приложения",
            shotApps_d: "Установленные приложения из Microsoft Store с иконками. Отметьте ненужные и нажмите «Удалить» — WOTBO предупредит, что действие необратимо.",
            shotCleanup_t: "Очистка",
            shotCleanup_d: "Категории с уже подсчитанным объёмом: временные файлы Windows, старые компоненты системы, корзина и кэш шейдеров. Кнопки «Обновить», «Очистить» и «Безопасные».",
            shotStartup_t: "Автозагрузка",
            shotStartup_d: "Программы, которые запускаются вместе с Windows. WOTBO показывает, сколько элементов найдено и сколько из них включено.",
            shotDownloads_t: "Скачивания",
            shotDownloads_d: "Быстрая установка полезных программ: Notepad++, 7-Zip, DirectX, ShareX, Steam, Telegram, OBS и другие.",
            shotPc_t: "Сведения о ПК",
            shotPc_d: "Процессор, память, видеокарта, накопители, версия Windows и режим загрузки — одной страницей, с копированием отчёта.",
            shotSettings_t: "Настройки",
            shotSettings_d: "Анимации интерфейса, подсказки, запоминание вкладки, журнал, его размер и выбор обновлений: только стабильные или ещё и beta.",
            shotLog_t: "Журнал WOTBO",
            shotLog_d: "Отдельное окно по F12: фильтры по важности и категориям, поиск, копирование, автопрокрутка и закрепление поверх других окон.",

            insideEyebrow: "03 · прозрачность",
            insideTitle: "что меняется в системе",
            insideSub: "Только нужные изменения и понятный журнал. Никаких «ускорителей всего», рекламы и скрытых служб.",
            stayBadge: "локально",
            stayTitle: "всё остаётся у вас",
            stay1: "настройки и резервные копии хранятся только на вашем компьютере",
            stay2: "журнал действий — в обычном текстовом файле на диске",
            stay3: "без регистрации, облака и сбора данных",
            in1t: "точная проверка",
            in1f: "для каждой настройки",
            in1p: "WOTBO проверяет реальное состояние системы, а не полагается на сохранённую галочку. Поэтому он всегда знает, что уже включено, а что ещё нет.",
            in2t: "резервная копия",
            in2f: "перед применением",
            in2p: "Перед изменениями WOTBO сохраняет исходные значения. Нажмёте «Откатить» — всё вернётся как было, без лишних правок.",
            in3t: "защищённые настройки Windows",
            in3f: "системный уровень",
            in3p: "WOTBO умеет аккуратно работать даже с защищёнными параметрами Windows и возвращать их обратно — без ручного редактирования реестра.",
            in4t: "очистка без сюрпризов",
            in4f: "безопасно",
            in4p: "WOTBO не трогает личные и системные папки, не выходит за пределы выбранных категорий и пропускает файлы, которые сейчас используются.",
            in5t: "живой журнал",
            in5f: "F12",
            in5p: "Понятные записи о каждом действии, фильтры, поиск и копирование. Журнал обновляется в реальном времени, а его размер можно ограничить.",
            in6t: "обновления с проверкой",
            in6f: "контрольная сумма",
            in6p: "WOTBO проверяет, что скачанный файл совпадает с официальным, и не устанавливает повреждённое обновление. В настройках можно выбрать стабильные обновления или beta с новыми функциями.",

            startEyebrow: "05 · старт",
            startTitle: "как начать",
            startSub: "Скачайте один файл — устанавливать ничего не нужно. WOTBO попросит права администратора, потому что меняет системные настройки.",
            p1flag: "шаг 01 · скачать",
            p1t: "скачайте WOTBO",
            p1p: "С этой страницы или с GitHub. Файл занимает около 1 МБ, установщик не нужен.",
            p2flag: "шаг 02 · запустить",
            p2t: "подтвердите запрос Windows",
            p2p: "Windows спросит, разрешить ли программе изменения. Это нормально: WOTBO работает с системными настройками. Настройки и резервные копии остаются на вашем компьютере.",
            p3flag: "шаг 03 · выбрать",
            p3t: "отметьте настройки",
            p3p: "Наведите курсор, чтобы прочитать, что делает настройка и чем она рискованна. WOTBO сам покажет, что уже включено, и сохранит исходные значения.",
            p4flag: "шаг 04 · применить",
            p4t: "нажмите «Применить»",
            p4p: "WOTBO применит выбранные настройки. Если что-то не понравится или перестанет работать — рядом с каждой настройкой есть откат, он вернёт всё как было.",
            pNote: "Откат — это запасной вариант, а не обязательный шаг. Если всё работает как надо, ничего возвращать не нужно.",
            srcTitle: "официальные источники",
            srcText: "WOTBO — бесплатный проект с открытым кодом. Официальные источники — этот сайт, страницы WOTBO на GitHub и Telegram-канал @oixro. Если у вас просят деньги за «WOTBO Pro» или просят прислать код — это не наш проект.",
            srcBtn1: "стабильная версия",
            srcBtn2: "что нового",

            faqEyebrow: "06 · вопросы",
            faqTitle: "вопросы",
            q1: "WOTBO действительно бесплатный?",
            a1: "Да. WOTBO — открытый проект без рекламы, подписок и платных «премиум-настроек». И стабильная версия, и beta-сборки бесплатны, а исходный код открыт для всех.",
            q2: "Это безопасно для системы?",
            a2: "Перед каждым изменением WOTBO сохраняет исходные значения, поэтому любую настройку можно вернуть отдельно. Если применить что-то не получилось, частичные изменения откатываются сразу. Очистка не трогает личные папки и пропускает занятые файлы.",
            q3: "Почему Windows может предупреждать при запуске?",
            a3: "WOTBO запрашивает права администратора и меняет системные настройки — для программы без цифровой подписи это обычное дело, поэтому Windows или антивирус могут показать предупреждение. Код открыт, а скачанный файл можно сверить с контрольной суммой на GitHub. Скачивайте только из официальных источников.",
            q4: "Нужно ли что-то устанавливать?",
            a4: "Нет. Это один файл WOTBO.exe размером около 1 МБ. Установщика и фоновых служб нет, а всё необходимое для работы уже есть в Windows 10 и 11 x64.",
            q5: "Как работает откат?",
            a5: "Перед применением WOTBO сохраняет исходные значения настроек. Стрелка рядом с настройкой возвращает их обратно — в любой момент, даже после перезапуска программы. Если восстановить что-то не удалось, ошибка попадёт в журнал, а резервная копия останется для повторной попытки.",
            q6: "Где журнал и что умеет F12?",
            a6: "WOTBO записывает действия в журнал на вашем компьютере. Клавиша F12 открывает его отдельным окном: там есть фильтры, поиск, копирование, закрепление поверх других окон и обновление в реальном времени. Размер журнала можно ограничить.",
            q7: "Чем стабильная версия отличается от beta?",
            a7: "В стабильной версии только проверенные функции — она обновляется реже и подходит для повседневного использования. Beta-сборка выходит чаще и получает новые функции раньше, но они ещё проходят финальное тестирование: возможны ошибки, зависания и сбои. Если важна надёжность, выбирайте стабильную версию; если хочется первым попробовать новое — beta, скачав её с этой страницы или переключив канал в настройках WOTBO.",

            outroEyebrow: "Windows optimization tool by oixro",
            outroTitle: "заберите WOTBO с собой",
            credits: "WOTBO — открытый проект oixro. Windows 10/11 x64. Бесплатно, без рекламы и подписок."
        },

        en: {
            title: "WOTBO — Windows 10 & 11 optimization",
            metaDesc: "WOTBO is a free, open-source tuning tool for Windows 10 and 11: 85 reversible settings, safe cleanup, apps, startup, an action log and one-click rollback.",
            skip: "Skip to content",
            toTop: "WOTBO — back to top",
            toTopShort: "top",
            menuOpen: "Open menu",
            menuClose: "Close menu",
            downloadShort: "Download",
            download: "Download WOTBO",
            langAria: "Переключить язык на русский",
            langTitle: "Switch language",
            themeDark: "Theme: dark. Switch theme",
            themeLight: "Theme: light. Switch theme",
            themeAuto: "Theme: follow system. Switch theme",
            soundOn: "Turn sound on",
            soundOff: "Turn sound off",
            mb: "MB",
            uRam: "GB",
            uSecShort: "s",
            uMs: "ms",
            uGb: "GB",
            menuEyebrow: "navigation",
            menuCaption: "one small file. no installers, no background services.",
            menuNote: "Windows 10 / 11 · x64 · open source",
            menuChangelog: "what's new",
            menuBeta: "beta builds",
            ariaDock: "Page sections",
            ariaMenu: "Menu",
            ariaRail: "WOTBO screens",
            ariaStory: "WOTBO story",
            navStory: "story",
            navFeatures: "features",
            navApp: "interface",
            navInside: "inside",
            navStart: "start",
            navFaq: "faq",

            heroEyebrow: "WOTBO · Windows optimization tool",
            heroTitleA: "Ready to speed up",
            heroTitleB: "Windows",
            heroLede: "WOTBO is a lightweight tuning tool for Windows 10 and 11: 85 settings across nine sections, category cleanup, app and startup management, an action log and one-click rollback.",
            heroRepo: "GitHub repository",
            heroChipVer: "stable build",
            heroChipTweaks: "settings · 9 sections",
            oneExe: "single exe",
            openSource: "open source",
            betaButton: "Download beta",
            betaShort: "Download beta",
            betaButtonTitle: "New features sooner, but errors are possible",
            betaEyebrow: "Beta · fresh build",
            betaTitle: "WOTBO beta build",
            betaClose: "Close",
            betaLead: "Beta is a fresh build with new features that are still being tested. It may have more capabilities than the stable version, but errors and crashes are possible. You get a WOTBO-x64.zip archive with a ready WOTBO.exe inside — no installer.",
            betaRisk1t: "Errors are possible.",
            betaRisk1d: "The app may hang, close or behave unexpectedly.",
            betaRisk2t: "Risk to your system.",
            betaRisk2d: "A bad setting can leave Windows unable to boot.",
            betaRisk3t: "Settings may change.",
            betaRisk3d: "Some options may reset or change without warning.",
            betaRisk4t: "FPS drops.",
            betaRisk4d: "Some settings can actually reduce gaming performance.",
            betaNote: "Create a Windows restore point or a backup before launching.",
            betaWait: "The link unlocks in {s} s — read the warnings first.",
            betaReadyFile: "Ready: {file}",
            betaDownload: "Download beta (.zip)",
            betaCancel: "Cancel",
            betaMetaLoading: "Checking the version…",
            betaMetaFallback: "WOTBO beta · WOTBO-x64.zip · latest build",
            betaMetaPattern: "WOTBO {v} beta · WOTBO-x64.zip · latest build",
            betaAll: "Beta build history on GitHub",

            slabLive: "WOTBO · live",
            slabTag0: "settings",
            slabTag1: "cleanup",
            slabTag2: "apps",
            slabTag3: "rollback",

            step1Num: "01 · settings",
            step1Title: "everything hidden,<br>in plain sight",
            step1Text: "85 settings across nine sections: performance, graphics, power, Explorer and privacy. WOTBO checks what is already on and keeps the original values, so any setting can be put back.",
            turbo: "Performance",
            peekLabel: "how your PC feels",
            peekOff: "as is",
            peekOn: "optimized",
            metricFps: "in-game FPS",
            metricRam: "GB free RAM",
            metricBoot: "sec to boot",
            step1Aside: "Flip the switch — this is a demo. The numbers show the approximate effect of WOTBO settings.",

            step2Num: "02 · cleanup",
            step2Title: "junk leaves.<br>what matters stays.",
            step2Text: "Temporary files, old update cache, thumbnails, the recycle bin and browser caches. WOTBO measures the size first and only then offers to clean — personal folders are protected and files in use are skipped.",
            cleanBtn: "Scan and clean",
            cleanDone: "Cleaned · 2.8 GB",
            cleanAgain: "Try again",
            cleanUpdate: "update cache",
            cleanTemp: "temp files",
            cleanThumb: "thumbnails",
            cleanDump: "error reports",
            gb: "GB",
            step2Aside: "2.8 GB is an example. The real cleanup measures how much space can be freed on your disk first.",

            step3Num: "03 · apps",
            step3Title: "less noise<br>at startup.",
            step3Text: "Remove unneeded Microsoft Store apps one by one or several at once. Startup is just as easy as in Task Manager: turning an app off never deletes it for good.",
            startupLabel: "startup",
            sec: "sec",
            step3Aside: "tap an app to take it out of startup",

            step4Num: "04 · log & rollback",
            step4Title: "every step<br>can be undone.",
            step4Text: "Before changing anything, WOTBO saves the original values. If something goes wrong, click the arrow next to a setting to put it back. Press F12 to open a detailed action log.",
            rollbackLast: "Roll back the last one",
            rollbackRedo: "Apply it again",
            step4Aside: "Press F12 to open the log: it has filters, search and plain-language entries for every action.",
            logApply1: "Applied · in-game smoothness",
            logApply2: "Saved · original value",
            logApply3: "Checked · all good",
            logRollback1: "Rollback · setting restored",
            logRollback2: "Restored · original value",
            logRollback3: "Checked · back as it was",

            featEyebrow: "02 · features",
            featTitle: "more than a checklist",
            featSub: "Nine sections, one small file. Every setting can be applied and reverted on its own — you always see exactly what changes.",
            f1label: "settings",
            f1t: "85 settings in nine sections",
            f1p: "Performance, graphics, power, Explorer, Edge, updates and privacy. WOTBO checks what is already on and keeps the original values before changing anything.",
            f1chip: "hover the constellation",
            f2t: "cleanup that does the math",
            f2p: "Temporary files, Windows update cache, thumbnails, the recycle bin, browser caches and old system components. WOTBO shows the size first — deletion only after you agree.",
            f2chip: "hover — the bar fills up",
            f3t: "apps",
            f3p: "Unneeded Microsoft Store apps with their icons: remove one or several at once. WOTBO warns you that removal is permanent.",
            f4t: "graphics & gaming",
            f4p: "In-game smoothness, input latency, fullscreen mode, game recording and graphics card options. Plain descriptions — no need to know the technical terms.",
            f5t: "startup",
            f5p: "Programs that start with Windows. Turn off the extra ones in one click — they are not deleted, and everything can be switched back.",
            mBoot: "boot time",
            f6t: "interface",
            f6p: "Explorer look, desktop menu, dark theme, cursors and hiding the tabs you never use. All to your taste.",
            f6chip1: "dark theme",
            f6chip2: "cursors",
            f6chip: "menu",
            f7t: "log & rollback",
            f7p: "WOTBO keeps a readable action log: open it with F12, filter it and find what you need. If a rollback fails, the error stays in the log and the backup stays for another try.",
            f8t: "PC info",
            f8p: "CPU, memory, graphics card, drives, Windows version and security status on one clear page. Copy the report to the clipboard in one click.",
            f8copy: "copy report",
            f8copied: "copied ✓",
            f8copyFail: "copy failed",
            f8copyAria: "Copy a sample PC report",
            pcCpu: "processor",
            pcGpu: "graphics",
            pcRam: "memory",
            pcOs: "system",
            pcSec: "security",
            pcOn: "on",
            stayFoot: "Windows 10 / 11 · x64 · open source",
            logBox1: "In-game smoothness · on",
            logBox2: "Input latency · lower",
            logBox3: "Rollback · in-game smoothness",
            logBox4: "Restored · back as it was",
            logTitle: "action log",

            appEyebrow: "04 · interface & journal",
            appTitle: "this is WOTBO",
            appSub: "An interactive preview of the WOTBO 2.34.4 beta window lives in the hero on the right: click sections, tick settings and press Apply. It is a demo, Windows is not changed.",
            realShots: "real screenshots",
            realOpen: "Open real WOTBO screenshots",
            simNote: "This is an interactive preview: actions in the window in the hero show how WOTBO works and do not change your system. Real screenshots are one button away.",
            journalBeatLabel: "WOTBO journal",
            journalBeatTitle: "Every action is logged",
            journalBeatText: "WOTBO records what changed and when: level filters, search by text and category, copying rows and pinning the window above others. In the preview, open the journal with F12 or the Open journal button in Settings.",
            journalBeat1: "Level filters and journal search",
            journalBeat2: "Copy rows and pin the window above others",
            journalBeat3: "A separate F12 window that stays open with Settings",
            journalBeatOpen: "Open the journal in the preview",
            journalBeatCaption: "WOTBO journal · real screenshot",
            carouselAria: "WOTBO screenshots",
            carouselPrev: "Previous screenshot",
            carouselNext: "Next screenshot",
            carouselDots: "Choose a screenshot",
            carouselOpenAria: "Open the real WOTBO screenshot",
            carouselReal: "real screenshot",
            journalShotAria: "Open the real WOTBO journal screenshot",
            journalShotAlt: "WOTBO journal window: level filters, search and a list of entries",
            accentEyebrow: "from the Windows accent",
            accentTitle: "Dynamic appearance",
            accentLead: "WOTBO takes the Windows accent colour and derives the whole palette from it: window, header, buttons, checkboxes, arrows and the log. Pick a shade and the site and WOTBO window are recoloured instantly. Both are black-and-white by default.",
            accentPickAria: "Site and WOTBO shade",
            accentPreviewDark: "Dark theme",
            accentPreviewLight: "Light theme",
            accentSource: "Windows accent",
            accentDerived: "WOTBO palette: window, header, button, checkbox, log",
            accentMono: "B&W",
            accentBlue: "Blue",
            accentViolet: "Violet",
            accentTeal: "Teal",
            accentGreen: "Green",
            accentAmber: "Amber",
            accentRose: "Rose",
            accentRed: "Red",
            accentDefault: "default",
            shotsZoom: "open",
            galleryPrev: "Previous screen",
            galleryNext: "Next screen",
            galleryClose: "Close",
            galleryOpen: "Open screenshot",
            shotWelcome_t: "Welcome screen",
            shotWelcome_d: "Welcome screen: sections on the left, Windows and WOTBO versions below. Tick tweaks inside sections and hit Apply — inside the simulator it is a demo.",
            shotMain_t: "Core settings",
            shotMain_d: "Basic Windows settings: power, USB, memory, page file and input latency. Each setting has a short description and a risk level.",
            shotInterface_t: "Interface",
            shotInterface_d: "Explorer look and desktop menu, cursors, dark theme and hiding extra tabs.",
            shotGpu_t: "Graphics & gaming",
            shotGpu_d: "Settings for games and video: smoothness, fullscreen mode, game recording, graphics card options and input latency.",
            shotExtra_t: "Extra",
            shotExtra_d: "Edge, Windows Update, privacy, background apps, OneDrive, search without the web and restore points.",
            shotApps_t: "Apps",
            shotApps_d: "Installed Microsoft Store apps with their icons. Tick what you do not need and hit Remove — WOTBO warns that this is permanent.",
            shotCleanup_t: "Cleanup",
            shotCleanup_d: "Categories with sizes already counted: Windows temporary files, old system components, the recycle bin and the shader cache. Buttons: Refresh, Clean and Safe.",
            shotStartup_t: "Startup",
            shotStartup_d: "Programs that start with Windows. WOTBO shows how many entries were found and how many are enabled.",
            shotDownloads_t: "Downloads",
            shotDownloads_d: "Quick install of handy tools: Notepad++, 7-Zip, DirectX, ShareX, Steam, Telegram, OBS and more.",
            shotPc_t: "PC info",
            shotPc_d: "CPU, memory, graphics card, drives, Windows version and boot mode on one page, with report copy.",
            shotSettings_t: "Settings",
            shotSettings_d: "UI animations, tooltips, remembering the last tab, log, its size and which updates to get: stable only or beta too.",
            shotLog_t: "WOTBO log",
            shotLog_d: "A separate F12 window: filters by importance and category, search, copy, auto-scroll and always-on-top.",

            insideEyebrow: "03 · transparency",
            insideTitle: "what changes inside",
            insideSub: "Only the changes you asked for and a readable log. No “speed up everything” magic, ads or hidden services.",
            stayBadge: "local only",
            stayTitle: "it all stays with you",
            stay1: "settings and backups stay on your computer only",
            stay2: "the action log is a plain text file on your disk",
            stay3: "no sign-up, no cloud, no data collection",
            in1t: "accurate check",
            in1f: "every setting",
            in1p: "WOTBO checks the real state of the system instead of trusting a saved tick. It always knows what is already on and what is not.",
            in2t: "backup copy",
            in2f: "before applying",
            in2p: "Before changing anything, WOTBO saves the original values. Hit Roll back and everything returns as it was, with no extra changes.",
            in3t: "protected Windows settings",
            in3f: "system level",
            in3p: "WOTBO can safely work with even protected Windows settings and put them back — no manual registry editing.",
            in4t: "cleanup without surprises",
            in4f: "safe",
            in4p: "WOTBO never touches personal or system folders, stays inside the selected categories and skips files that are currently in use.",
            in5t: "live log",
            in5f: "F12",
            in5p: "Plain-language entries for every action, filters, search and copy. The log updates in real time and its size can be limited.",
            in6t: "verified updates",
            in6f: "checksum",
            in6p: "WOTBO verifies that the downloaded file matches the official one and will not install a corrupted update. In settings you can choose stable updates or beta with new features.",

            startEyebrow: "05 · start",
            startTitle: "how to start",
            startSub: "Download one file — there is nothing to install. WOTBO asks for administrator rights because it changes system settings.",
            p1flag: "step 01 · download",
            p1t: "download WOTBO",
            p1p: "From this page or GitHub. About 1 MB, no installer.",
            p2flag: "step 02 · launch",
            p2t: "confirm the Windows prompt",
            p2p: "Windows will ask whether to allow changes. That is normal: WOTBO changes system settings. Your settings and backups stay on your PC.",
            p3flag: "step 03 · choose",
            p3t: "pick your settings",
            p3p: "Hover to read what a setting does and what the risk is. WOTBO shows what is already on and saves the original values.",
            p4flag: "step 04 · apply",
            p4t: "hit “Apply”",
            p4p: "WOTBO applies the selected settings. If you do not like a result or something stops working, every setting has a rollback arrow that restores it.",
            pNote: "Rollback is a fallback, not a required step. If everything works the way you want, there is nothing to restore.",
            srcTitle: "official sources",
            srcText: "WOTBO is a free, open-source project. Official sources are this site, the WOTBO pages on GitHub and the @oixro Telegram channel. If someone asks you to pay for “WOTBO Pro” or asks for a code — it is not our project.",
            srcBtn1: "stable version",
            srcBtn2: "what's new",

            faqEyebrow: "06 · questions",
            faqTitle: "questions",
            q1: "Is WOTBO really free?",
            a1: "Yes. WOTBO is an open project with no ads, subscriptions or paid “premium settings”. Both the stable version and beta builds are free, and the source code is open to everyone.",
            q2: "Is it safe for my system?",
            a2: "Before every change WOTBO saves the original values, so each setting can be reverted on its own. If applying something fails halfway, partial changes are reverted immediately. Cleanup never touches personal folders and skips files in use.",
            q3: "Why may Windows warn me at launch?",
            a3: "WOTBO asks for administrator rights and changes system settings — that is normal for an unsigned app, so Windows or your antivirus may show a warning. The code is open and you can verify the download against the checksum on GitHub. Download only from official sources.",
            q4: "Do I need to install anything?",
            a4: "No. It is a single WOTBO.exe of about 1 MB. There is no installer or background service, and everything it needs is already included in Windows 10 and 11 x64.",
            q5: "How does rollback work?",
            a5: "Before applying, WOTBO saves the original setting values. The arrow next to a setting restores them at any time, even after restarting the app. If something cannot be restored, the error goes to the log and the backup stays for another attempt.",
            q6: "Where is the log, what does F12 do?",
            a6: "WOTBO writes actions to a log on your computer. Press F12 to open it in a separate window with filters, search, copy, always-on-top and live updates. The log size can be limited.",
            q7: "What is the difference between stable and beta?",
            a7: "The stable version has only tested features — it updates less often and is meant for everyday use. Beta builds come out more often and get new features earlier, but they are still going through final testing: errors, hangs and crashes are possible. If reliability matters, choose stable; if you want to try new things first, choose beta from this page or switch the update channel in WOTBO settings.",

            outroEyebrow: "Windows optimization tool by oixro",
            outroTitle: "take WOTBO with you",
            credits: "WOTBO is an open project by oixro. Windows 10/11 x64. Free, no ads, no subscriptions."
        }
    };

    let lang = (function () {
        try {
            const saved = localStorage.getItem("wotbo-exp-lang");
            if (saved === "ru" || saved === "en") return saved;
        } catch (e) {}
        return "ru";
    })();
    const t = (key) => (STRINGS[lang] && STRINGS[lang][key]) || (STRINGS.ru[key] || key);
    const isRu = () => lang === "ru";

    /* ------------------------------------------------------------------ */
    /* Theme: dark / light / auto (follows prefers-color-scheme)           */
    /* ------------------------------------------------------------------ */
    const THEME_KEY = "wotbo-exp-theme";
    const themeMq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: light)") : null;
    let themeMode = (function () {
        try {
            const saved = localStorage.getItem(THEME_KEY);
            if (saved === "dark" || saved === "light" || saved === "auto") return saved;
        } catch (e) {}
        return "auto";
    })();
    function resolveTheme(mode) {
        if (mode === "light" || mode === "dark") return mode;
        return themeMq && themeMq.matches ? "light" : "dark";
    }
    let theme = resolveTheme(themeMode);
    function nextThemeMode(mode) {
        // Same cycle as the WOTBO app: dark → light → auto → dark.
        return mode === "dark" ? "light" : mode === "light" ? "auto" : "dark";
    }
    function updateThemeUI() {
        const btn = $("#theme");
        if (!btn) return;
        const key = themeMode === "light" ? "themeLight" : themeMode === "auto" ? "themeAuto" : "themeDark";
        const label = t(key);
        btn.setAttribute("aria-label", label);
        btn.title = label;
        btn.dataset.mode = themeMode;
    }
    function applyTheme() {
        theme = resolveTheme(themeMode);
        root.setAttribute("data-theme", theme);
        root.setAttribute("data-theme-mode", themeMode);
        const meta = $("#meta-theme-color");
        if (meta) meta.setAttribute("content", theme === "light" ? "#eef0f4" : "#050506");
        if (window.WotboScene && typeof window.WotboScene.setTheme === "function") window.WotboScene.setTheme(theme);
        [slabSculpt, outroSculpt].forEach((s) => {
            if (s && typeof s.setTheme === "function") s.setTheme(theme);
        });
        updateThemeUI();
        if (typeof refreshGalleryTheme === "function") refreshGalleryTheme();
        if (typeof syncAccent === "function") syncAccent();
    }
    function initTheme() {
        const btn = $("#theme");
        if (btn) {
            btn.addEventListener("click", () => {
                themeMode = nextThemeMode(themeMode);
                try { localStorage.setItem(THEME_KEY, themeMode); } catch (e) {}
                applyTheme();
                Sound.chime("tap");
            });
        }
        if (themeMq) {
            const onChange = () => { if (themeMode === "auto") applyTheme(); };
            if (typeof themeMq.addEventListener === "function") themeMq.addEventListener("change", onChange);
            else if (typeof themeMq.addListener === "function") themeMq.addListener(onChange);
        }
        window.addEventListener("storage", (e) => {
            if (e.key !== THEME_KEY) return;
            const saved = e.newValue;
            if (saved === "dark" || saved === "light" || saved === "auto") {
                themeMode = saved;
                applyTheme();
            }
        });
        applyTheme();
    }

    /* ------------------------------------------------------------------ */
    /* Dynamic appearance: site + WOTBO palette from one accent            */
    /* ------------------------------------------------------------------ */
    const ACCENT_KEY = "wotbo-exp-accent";
    const ACCENT_FALLBACK = ["mono", "blue", "violet", "teal", "green", "amber", "rose", "red"];
    const ACCENT_ROLES = ["--ws-window", "--ws-htop", "--ws-text", "--ws-action", "--ws-checkctop", "--ws-toggle", "--ws-logbg", "--ws-warn"];
    let accentUIReady = false;

    function accentKey(id) {
        return "accent" + id.charAt(0).toUpperCase() + id.slice(1);
    }
    function accentIds() {
        return window.WotboPalette && Array.isArray(window.WotboPalette.presets)
            ? window.WotboPalette.presets.map((p) => p.id) : ACCENT_FALLBACK;
    }
    function readAccentId() {
        try {
            const saved = localStorage.getItem(ACCENT_KEY);
            if (accentIds().indexOf(saved) >= 0) return saved;
        } catch (e) {}
        const attr = root.getAttribute("data-accent");
        return accentIds().indexOf(attr) >= 0 ? attr : "mono";
    }
    let accentId = readAccentId();

    function accentHex(preset) {
        if (!preset || !preset.accent) return "";
        return "#" + preset.accent.map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase();
    }
    function setVars(el, vars) {
        if (!el || !vars) return;
        Object.keys(vars).forEach((k) => el.style.setProperty(k, vars[k]));
    }
    function renderAccentPicker() {
        const wrap = $("#accent-picker");
        if (!wrap || !window.WotboPalette || wrap.childElementCount) return;
        wrap.innerHTML = window.WotboPalette.presets.map((p) =>
            '<button class="accent-opt" type="button" data-accent="' + p.id + '" aria-pressed="false" style="--chip:' + p.swatch + '">' +
            '<span class="accent-opt__chip" aria-hidden="true"></span><span class="accent-opt__name"></span></button>'
        ).join("");
    }
    function fillAccentSwatches(el, vars) {
        if (!el || !vars) return;
        el.innerHTML = ACCENT_ROLES.map((role) => '<i style="background:' + vars[role] + '"></i>').join("");
    }
    function refreshAccentUI() {
        if (!window.WotboPalette) return;
        renderAccentPicker();
        const wrap = $("#accent-picker");
        if (wrap) {
            Array.from(wrap.children).forEach((btn) => {
                const id = btn.dataset.accent;
                const name = t(accentKey(id));
                const on = id === accentId;
                btn.setAttribute("aria-pressed", on ? "true" : "false");
                btn.title = name + (id === "mono" ? " — " + t("accentDefault") : "");
                btn.setAttribute("aria-label", btn.title);
                const label = btn.querySelector(".accent-opt__name");
                if (label) label.textContent = name;
            });
        }
        const dark = window.WotboPalette.build("dark", accentId);
        const light = window.WotboPalette.build("light", accentId);
        setVars($("#accent-preview-dark"), dark);
        setVars($("#accent-preview-light"), light);
        fillAccentSwatches($("#accent-swatches-dark"), dark);
        fillAccentSwatches($("#accent-swatches-light"), light);
        const preset = window.WotboPalette.getPreset(accentId);
        const src = $("#accent-source");
        if (src) src.textContent = preset.id === "mono" ? t("accentMono") : t(accentKey(preset.id)) + " · " + accentHex(preset);
    }
    function syncAccent() {
        if (!window.WotboPalette) return;
        const mode = theme === "light" ? "light" : "dark";
        const vars = window.WotboPalette.build(mode, accentId);
        setVars($("#wotbo-sim"), vars);
        setVars($("#ws-log"), vars);
        if (window.WotboScene && typeof window.WotboScene.setAccent === "function") {
            const rgb = getComputedStyle(root).getPropertyValue("--acc-rgb").split(",").map((v) => parseFloat(v) / 255);
            if (rgb.length === 3 && rgb.every(Number.isFinite)) window.WotboScene.setAccent(rgb);
        }
        refreshAccentUI();
    }
    function setAccent(next) {
        if (!window.WotboPalette) return;
        const preset = window.WotboPalette.getPreset(next);
        if (!preset) return;
        const changed = preset.id !== accentId;
        accentId = preset.id;
        try { localStorage.setItem(ACCENT_KEY, accentId); } catch (e) {}
        root.setAttribute("data-accent", accentId);
        syncAccent();
        if (changed) Sound.chime("tap");
    }
    function initAccent() {
        renderAccentPicker();
        const wrap = $("#accent-picker");
        if (wrap && !accentUIReady) {
            wrap.addEventListener("click", (e) => {
                const btn = e.target.closest(".accent-opt");
                if (btn) setAccent(btn.dataset.accent);
            });
            accentUIReady = true;
        }
        root.setAttribute("data-accent", accentId);
        syncAccent();
        document.addEventListener("storage", (e) => {
            if (e.key !== ACCENT_KEY) return;
            const id = accentIds().indexOf(e.newValue) >= 0 ? e.newValue : "mono";
            if (id === accentId) return;
            accentId = id;
            root.setAttribute("data-accent", accentId);
            syncAccent();
        });
    }

    const reducedMq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    let reducedMotion = !!(reducedMq && reducedMq.matches);
    if (reducedMq && typeof reducedMq.addEventListener === "function") {
        reducedMq.addEventListener("change", (e) => {
            reducedMotion = e.matches;
            if (window.WOTBO_EXP && window.WOTBO_EXP.onMotionChange) window.WOTBO_EXP.onMotionChange();
        });
    }

    function fmt(num, decimals) {
        const d = decimals || 0;
        let s = Number(num).toFixed(d);
        if (isRu()) s = s.replace(".", ",");
        return s;
    }

    /* ------------------------------------------------------------------ */
    /* Interaction sounds: short chimes only, off by default (no music)   */
    /* The header #sound button turns them on/off; nothing plays until on. */
    /* ------------------------------------------------------------------ */
    const Sound = (function () {
        let ctx = null, master = null, plays = 0, on = false;

        function ensure() {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return false;
            if (!ctx) {
                try { ctx = new AC(); } catch (e) { ctx = null; return false; }
                master = ctx.createGain();
                master.gain.value = 0.7;
                master.connect(ctx.destination);
            }
            if (ctx.state === "suspended") {
                try { ctx.resume(); } catch (e) {}
            }
            return true;
        }

        function tone(freq, when, dur, vol, type) {
            if (!ctx) return;
            const osc = ctx.createOscillator();
            osc.type = type || "sine";
            osc.frequency.value = freq;
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.0001, when);
            g.gain.exponentialRampToValueAtTime(vol, when + 0.012);
            g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
            osc.connect(g).connect(master);
            osc.start(when);
            osc.stop(when + dur + 0.05);
        }

        function chime(kind) {
            if (!on || !ensure()) return;
            plays++;
            const now = ctx.currentTime + 0.01;
            if (kind === "open") {
                tone(659.25, now, 1.4, 0.22);
                tone(987.77, now + 0.09, 1.6, 0.12, "triangle");
            } else if (kind === "high") {
                tone(783.99, now, 0.9, 0.2);
                tone(1174.66, now + 0.07, 1.1, 0.11);
            } else if (kind === "low") {
                tone(523.25, now, 0.9, 0.18);
                tone(392.0, now + 0.08, 1.0, 0.12, "triangle");
            } else if (kind === "menu") {
                tone(880.0, now, 0.7, 0.12);
            } else {
                tone(987.77, now, 0.55, 0.16);
                tone(1318.51, now + 0.045, 0.6, 0.07);
            }
        }

        function toggle() {
            if (!ensure()) return false;
            on = !on;
            if (on) chime("open");
            return true;
        }

        return { toggle, chime, ensure, isOn: () => on, get plays() { return plays; } };
    })();
    window.WotboSound = Sound;

    const soundBtn = $("#sound");
    function updateSoundUI() {
        if (!soundBtn) return;
        const on = Sound.isOn();
        soundBtn.setAttribute("aria-pressed", on ? "true" : "false");
        const label = t(on ? "soundOff" : "soundOn");
        soundBtn.setAttribute("aria-label", label);
        soundBtn.title = label;
    }
    if (soundBtn) {
        soundBtn.addEventListener("click", () => {
            if (Sound.toggle()) updateSoundUI();
        });
    }

    /* ------------------------------------------------------------------ */
    /* Dynamic meta: live version + real exe size                          */
    /* ------------------------------------------------------------------ */
    const meta = { version: "2.34.3", sizeBytes: 1061376, beta: "2.34.4" };

    function renderVersion() {
        $$("[data-version]").forEach((el) => { el.textContent = meta.version; });
    }
    function renderSize() {
        const mb = meta.sizeBytes / 1048576;
        const txt = "≈\u00a0" + fmt(mb, 1) + "\u00a0" + t("mb");
        $$("[data-size]").forEach((el) => { el.textContent = txt; });
    }

    async function fetchWithTimeout(url, options, ms) {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), ms || 5000);
        try {
            return await fetch(url, Object.assign({ cache: "no-store", signal: ctrl.signal }, options || {}));
        } finally {
            clearTimeout(timer);
        }
    }

    async function refreshMeta() {
        try {
            const res = await fetchWithTimeout("https://raw.githubusercontent.com/oixro/WOTBO/main/ver.json", {}, 5000);
            if (res.ok) {
                const raw = (await res.text()).trim();
                if (/^\d+(?:\.\d+)+$/.test(raw) && raw.length < 20) {
                    meta.version = raw;
                    renderVersion();
                }
            }
        } catch (e) { /* offline: keep the bundled version */ }

        try {
            // HEAD on the raw CDN file: no API rate limit, and Content-Length is CORS-exposed.
            const res = await fetchWithTimeout("https://raw.githubusercontent.com/oixro/WOTBO/main/WOTBO.exe", { method: "HEAD" }, 5000);
            if (res.ok) {
                const len = parseInt(res.headers.get("content-length") || "", 10);
                if (Number.isFinite(len) && len > 200000 && len < 60 * 1024 * 1024) {
                    meta.sizeBytes = len;
                    renderSize();
                }
            }
        } catch (e) { /* offline: keep the bundled size */ }
    }

    /* ------------------------------------------------------------------ */
    /* Click spark: ripple, lit sparks, sculpture burst                     */
    /* ------------------------------------------------------------------ */
    const sparksLayer = $("#sparks");
    function sparkBurst(x, y, strong) {
        if (reducedMotion) return;
        if (window.WotboScene && typeof window.WotboScene.pulse === "function") window.WotboScene.pulse(x, y);
        if (!sparksLayer) return;
        if (sparksLayer.childElementCount > 120) sparksLayer.replaceChildren();
        const ring = document.createElement("span");
        ring.className = "pulse-ring";
        ring.style.left = x + "px";
        ring.style.top = y + "px";
        sparksLayer.appendChild(ring);
        setTimeout(() => ring.remove(), 1050);

        const n = strong ? 11 : 7;
        const base = Math.random() * Math.PI * 2;
        for (let i = 0; i < n; i++) {
            const s = document.createElement("span");
            s.className = "spark";
            const a = base + (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
            const dist = (strong ? 42 : 28) + Math.random() * (strong ? 56 : 30);
            s.style.left = x + "px";
            s.style.top = y + "px";
            s.style.setProperty("--tx", (Math.cos(a) * dist).toFixed(1) + "px");
            s.style.setProperty("--ty", (Math.sin(a) * dist + 18).toFixed(1) + "px");
            s.style.width = s.style.height = (3.5 + Math.random() * 4.5).toFixed(1) + "px";
            s.style.animationDelay = (Math.random() * 60).toFixed(0) + "ms";
            sparksLayer.appendChild(s);
            setTimeout(() => s.remove(), 1100);
        }
    }

    /* ------------------------------------------------------------------ */
    /* Full-screen menu                                                    */
    /* ------------------------------------------------------------------ */
    const menuBtn = $("#menu");
    const menuOverlay = $("#menu-overlay");
    let menuOpen = false;
    let lastFocus = null;

    function updateMenuLabel() {
        if (!menuBtn) return;
        const open = menuOpen;
        menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
        menuBtn.setAttribute("aria-label", t(open ? "menuClose" : "menuOpen"));
        menuBtn.title = t(open ? "menuClose" : "menuOpen");
    }

    const pageRegions = [$("#main"), $(".foot")];

    function setMenu(open, restoreFocus) {
        if (!menuOverlay || !menuBtn) return;
        menuOpen = open;
        document.body.classList.toggle("menu-open", open);
        menuOverlay.setAttribute("aria-hidden", open ? "false" : "true");
        menuOverlay.inert = !open;
        pageRegions.forEach((el) => { if (el) el.inert = open; });
        updateMenuLabel();
        if (open) {
            lastFocus = document.activeElement;
            Sound.chime("menu");
            const focusFirst = () => {
                if (!menuOpen) return;
                const current = document.activeElement;
                if (current && menuOverlay.contains(current)) return; // the visitor already tabbed into the menu
                const first = menuOverlay.querySelector(".menu__nav a");
                if (first) first.focus({ preventScroll: true });
            };
            focusFirst();
            if (!menuOverlay.contains(document.activeElement)) requestAnimationFrame(focusFirst);
        } else if (restoreFocus !== false && lastFocus && typeof lastFocus.focus === "function") {
            lastFocus.focus({ preventScroll: true });
        }
    }

    if (menuOverlay) menuOverlay.inert = true;
    if (menuBtn && menuOverlay) {
        menuBtn.addEventListener("click", () => setMenu(!menuOpen));
        menuOverlay.addEventListener("click", (e) => {
            const link = e.target.closest("a");
            if (!link) return;
            const href = link.getAttribute("href") || "";
            setMenu(false, false);
            if (href.charAt(0) === "#" && href.length > 1) {
                const target = document.getElementById(href.slice(1));
                if (target) {
                    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
                    requestAnimationFrame(() => target.focus({ preventScroll: true }));
                }
            }
        });
        document.addEventListener("keydown", (e) => {
            if (!menuOpen) return;
            if (e.key === "Escape") { e.preventDefault(); setMenu(false); return; }
            if (e.key !== "Tab") return;
            const focusables = $$("a[href], button:not([disabled])", menuOverlay).filter((el) => el.offsetParent !== null || el === document.activeElement);
            // header buttons + overlay links participate in the trap (the header dock is hidden while open)
            const headerFocusables = $$("#bar a[href], #bar button:not([disabled])").filter((el) => el.offsetParent !== null);
            const all = [...headerFocusables, ...focusables];
            if (!all.length) return;
            const idx = all.indexOf(document.activeElement);
            if (e.shiftKey) {
                if (idx <= 0) { e.preventDefault(); all[all.length - 1].focus(); }
            } else if (idx === all.length - 1) {
                e.preventDefault(); all[0].focus();
            }
        });
    }
    const logo = $(".logo");
    if (logo) logo.addEventListener("click", () => { if (menuOpen) setMenu(false, false); });

    /* ------------------------------------------------------------------ */
    /* Header, progress, scrollspy (wired to scroll conductor below)       */
    /* ------------------------------------------------------------------ */
    const bar = $("#bar");
    const progress = $(".progress");
    const dockLinks = $$(".dock a");
    let activeNavId = "";

    function setScrollUI(y, docH, vh) {
        if (bar) bar.classList.toggle("solid", y > 24 || menuOpen);
        if (progress) setStyleProp(progress, "--p", clamp(y / Math.max(1, docH - vh), 0, 1).toFixed(4));
    }

    const spyTargets = [
        ["story", $("#story")], ["features", $("#features")], ["inside", $("#inside")],
        ["app", $("#app")], ["start", $("#start")], ["faq", $("#faq")]
    ];
    let spyTops = [];

    function updateScrollSpy(y, vh) {
        let current = "";
        const line = y + vh * 0.42;
        for (let i = 0; i < spyTargets.length; i++) {
            const top = spyTops[i];
            if (top == null) continue;
            if (line >= top) current = spyTargets[i][0];
        }
        if (outroEl && line >= metrics.outroTop) current = "";
        if (current !== activeNavId) {
            activeNavId = current;
            dockLinks.forEach((a) => {
                const on = a.dataset.nav === current;
                a.classList.toggle("on", on);
                if (on) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
            });
        }
    }

    /* ------------------------------------------------------------------ */
    /* Bento micro-interactions                                            */
    /* ------------------------------------------------------------------ */
    function initBento() {
        const grid = $("#tweak-grid");
        if (grid) {
            const frag = document.createDocumentFragment();
            for (let i = 0; i < 85; i++) {
                const dot = document.createElement("i");
                dot.style.setProperty("--i", String(i));
                frag.appendChild(dot);
            }
            grid.appendChild(frag);
        }

        const copyBtn = $("#copy-report");
        if (copyBtn) {
            const report = () => isRu()
                ? "WOTBO · отчёт о ПК\nПроцессор: Ryzen 7 7800X3D\nВидеокарта: RTX 4070 · 12 ГБ\nПамять: 32 ГБ · DDR5-6000\nСистема: Windows 11 24H2 · 26100\nЗащита Windows: включена"
                : "WOTBO · PC report\nProcessor: Ryzen 7 7800X3D\nGraphics: RTX 4070 · 12 GB\nMemory: 32 GB · DDR5-6000\nSystem: Windows 11 24H2 · 26100\nWindows Security: on";
            let copyTimer = 0;
            const setCopyLabel = (labelKey, ariaKey) => {
                const label = $("span", copyBtn);
                if (!label) return;
                label.dataset.i18n = labelKey;
                label.textContent = t(labelKey);
                copyBtn.setAttribute("aria-label", t(ariaKey || labelKey));
            };
            copyBtn.addEventListener("click", async () => {
                const text = report();
                let ok = false;
                try {
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        await navigator.clipboard.writeText(text);
                        ok = true;
                    }
                } catch (e) { ok = false; }
                if (!ok) {
                    try {
                        const ta = document.createElement("textarea");
                        ta.value = text;
                        ta.setAttribute("readonly", "");
                        ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
                        document.body.appendChild(ta);
                        ta.select();
                        ok = document.execCommand("copy");
                        ta.remove();
                        copyBtn.focus({ preventScroll: true });
                    } catch (e) { ok = false; }
                }
                copyBtn.classList.toggle("is-copied", ok);
                if (ok) setCopyLabel("f8copied", "f8copied");
                else setCopyLabel("f8copyFail", "f8copyFail");
                if (ok) Sound.chime("high");
                clearTimeout(copyTimer);
                copyTimer = setTimeout(() => {
                    copyBtn.classList.remove("is-copied");
                    setCopyLabel("f8copy", "f8copyAria");
                }, 2200);
            });
        }
    }

    /* ------------------------------------------------------------------ */
    /* Real WOTBO screenshots: stage, rail, lightbox                       */
    /* ------------------------------------------------------------------ */
    const SCREENS = [
        { file: "00-welcome", w: 586, h: 586, t: "shotWelcome_t", d: "shotWelcome_d" },
        { file: "01-main", w: 586, h: 586, t: "shotMain_t", d: "shotMain_d" },
        { file: "02-interface", w: 586, h: 586, t: "shotInterface_t", d: "shotInterface_d" },
        { file: "03-gpu", w: 586, h: 586, t: "shotGpu_t", d: "shotGpu_d" },
        { file: "04-extra", w: 586, h: 586, t: "shotExtra_t", d: "shotExtra_d" },
        { file: "05-apps", w: 586, h: 586, t: "shotApps_t", d: "shotApps_d" },
        { file: "06-cleanup", w: 586, h: 586, t: "shotCleanup_t", d: "shotCleanup_d" },
        { file: "07-startup", w: 586, h: 586, t: "shotStartup_t", d: "shotStartup_d" },
        { file: "08-downloads", w: 586, h: 586, t: "shotDownloads_t", d: "shotDownloads_d" },
        { file: "09-pc-info", w: 586, h: 586, t: "shotPc_t", d: "shotPc_d" },
        { file: "10-settings", w: 586, h: 586, t: "shotSettings_t", d: "shotSettings_d" },
        { file: "11-log", w: 1374, h: 924, t: "shotLog_t", d: "shotLog_d" }
    ];
    const gallery = { index: 11, open: false, lastFocus: null, fromCarousel: false };
    const carousel = { index: 11, slides: [], imgs: [], dots: [], built: false, swallowClick: false };
    let galleryEls = null;

    function galleryIsLight() { return document.documentElement.getAttribute("data-theme") === "light"; }
    function screenSrc(i) {
        return (galleryIsLight() ? "assets/screenshots/light/" : "assets/screenshots/") + SCREENS[i].file + ".webp";
    }
    function screenName(i) { return t(SCREENS[i].t); }
    function screenDesc(i) { return t(SCREENS[i].d); }

    function updateCarouselText() {
        if (!carousel.built) return;
        const i = carousel.index;
        const isLog = i === 11;
        const badge = $("#journal-badge");
        const caption = $("#journal-caption");
        const count = $("#journal-count");
        if (badge) { badge.textContent = "F12"; badge.hidden = !isLog; }
        if (caption) caption.textContent = isLog ? t("journalBeatCaption") : screenName(i) + " · " + t("carouselReal");
        if (count) count.textContent = String(i + 1).padStart(2, "0") + " / " + String(SCREENS.length).padStart(2, "0");
        if (galleryEls && galleryEls.journalShot) {
            galleryEls.journalShot.setAttribute("aria-label", isLog ? t("journalShotAria") : t("carouselOpenAria") + ": " + screenName(i));
        }
        carousel.imgs.forEach((img, idx) => {
            img.alt = idx === 11 ? t("journalShotAlt") : screenName(idx);
        });
        carousel.dots.forEach((dot, idx) => dot.setAttribute("aria-label", screenName(idx)));
    }

    function setJournalCarousel(index, options) {
        if (!carousel.built) return;
        const opts = options || {};
        const len = SCREENS.length;
        const next = ((index % len) + len) % len;
        const changed = next !== carousel.index;
        carousel.index = next;
        carousel.slides.forEach((slide, i) => {
            const on = i === next;
            slide.classList.toggle("is-active", on);
            slide.setAttribute("aria-hidden", on ? "false" : "true");
            const img = carousel.imgs[i];
            if (on) {
                img.id = "journal-preview";
                img.loading = "eager";
            } else {
                img.removeAttribute("id");
            }
            carousel.dots[i].setAttribute("aria-current", on ? "true" : "false");
        });
        const track = $("#journal-track");
        if (track) {
            track.style.transition = opts.instant ? "none" : "";
            track.style.transform = "translate3d(" + (-next * 100) + "%, 0, 0)";
            if (opts.instant) {
                void track.offsetWidth;
                track.style.transition = "";
            }
        }
        if (galleryEls) galleryEls.preview = carousel.imgs[next];
        updateCarouselText();
        if (changed && !opts.silent) Sound.chime("tap");
    }

    function buildJournalCarousel() {
        const track = $("#journal-track");
        const dotsWrap = $("#journal-dots");
        if (!track || !dotsWrap) return;
        carousel.index = 11;
        carousel.slides = [];
        carousel.imgs = [];
        carousel.dots = [];
        const frag = document.createDocumentFragment();
        SCREENS.forEach((screen, i) => {
            const slide = document.createElement("div");
            slide.className = "shotcarousel__slide" + (i === carousel.index ? " is-active" : "");
            slide.dataset.shot = String(i);
            slide.setAttribute("role", "group");
            slide.setAttribute("aria-roledescription", "slide");
            slide.setAttribute("aria-label", String(i + 1) + " / " + SCREENS.length);
            slide.setAttribute("aria-hidden", i === carousel.index ? "false" : "true");
            const img = document.createElement("img");
            img.className = "shotcarousel__img";
            img.src = screenSrc(i);
            img.width = screen.w;
            img.height = screen.h;
            img.loading = i === carousel.index ? "eager" : "lazy";
            img.decoding = "async";
            img.draggable = false;
            img.alt = screenName(i);
            slide.appendChild(img);
            frag.appendChild(slide);
            carousel.slides.push(slide);
            carousel.imgs.push(img);
        });
        track.innerHTML = "";
        track.appendChild(frag);
        dotsWrap.innerHTML = "";
        SCREENS.forEach((screen, i) => {
            const dot = document.createElement("button");
            dot.type = "button";
            dot.className = "shotcarousel__dot";
            dot.dataset.shot = String(i);
            dot.setAttribute("aria-label", screenName(i));
            dot.setAttribute("aria-current", "false");
            dotsWrap.appendChild(dot);
            carousel.dots.push(dot);
        });
        carousel.built = true;
    }

    function syncGallery() {
        if (!galleryEls) return;
        galleryEls.view.setAttribute("aria-label", t("galleryOpen") + ": " + screenName(gallery.index));
        if (gallery.open) syncLightbox();
    }

    function syncLightbox() {
        if (!galleryEls) return;
        const i = gallery.index;
        const screen = SCREENS[i];
        const g = galleryEls;
        const src = screenSrc(i);
        if (g.lbImg.getAttribute("src") !== src) g.lbImg.setAttribute("src", src);
        g.lbImg.width = screen.w;
        g.lbImg.height = screen.h;
        g.lbImg.alt = screenName(i);
        g.lbCount.textContent = String(i + 1).padStart(2, "0") + " / " + SCREENS.length;
        g.lbCap.textContent = screenName(i);
        g.lbDesc.textContent = screenDesc(i);
    }

    function selectScreen(index, options) {
        if (!galleryEls) return;
        const opts = options || {};
        const len = SCREENS.length;
        const next = ((index % len) + len) % len;
        const changed = next !== gallery.index;
        gallery.index = next;
        syncGallery();
        if (changed && !opts.silent) Sound.chime("tap");
    }

    function stepScreen(delta) {
        selectScreen(gallery.index + delta);
    }

    function openLightbox(focusEl) {
        if (!galleryEls || gallery.open) return;
        const g = galleryEls;
        gallery.open = true;
        gallery.lastFocus = focusEl || document.activeElement;
        syncLightbox();
        g.lightbox.inert = false;
        g.lightbox.setAttribute("aria-hidden", "false");
        g.lightbox.classList.add("is-open");
        document.body.classList.add("lightbox-open");
        Sound.chime("open");
        // focus must land inside the dialog even if the first style flush happens a frame later
        let focusTries = 0;
        const focusClose = () => {
            if (!gallery.open || galleryEls.lightbox.contains(document.activeElement) || focusTries++ > 6) return;
            g.lbClose.focus({ preventScroll: true });
            if (!g.lightbox.contains(document.activeElement)) setTimeout(focusClose, 40);
        };
        focusClose();
    }

    function closeLightbox() {
        if (!galleryEls || !gallery.open) return;
        const g = galleryEls;
        gallery.open = false;
        g.lightbox.classList.remove("is-open");
        g.lightbox.setAttribute("aria-hidden", "true");
        g.lightbox.inert = true;
        document.body.classList.remove("lightbox-open");
        if (gallery.fromCarousel) {
            gallery.fromCarousel = false;
            setJournalCarousel(gallery.index, { silent: true });
        }
        if (gallery.lastFocus && typeof gallery.lastFocus.focus === "function") {
            gallery.lastFocus.focus({ preventScroll: true });
        }
    }

    function refreshGalleryTheme() {
        if (!galleryEls) return;
        const g = galleryEls;
        if (carousel.built) {
            carousel.imgs.forEach((img, i) => {
                const src = screenSrc(i);
                if (img.getAttribute("src") !== src) img.setAttribute("src", src);
            });
            g.preview = carousel.imgs[carousel.index];
        } else if (g.preview) {
            const src = screenSrc(11);
            if (g.preview.getAttribute("src") !== src) g.preview.setAttribute("src", src);
        }
        if (gallery.open) syncLightbox();
    }

    function refreshGalleryLang() {
        if (!galleryEls) return;
        const g = galleryEls;
        updateCarouselText();
        if (g.preview) {
            const i = carousel.built ? carousel.index : 11;
            g.preview.alt = i === 11 ? t("journalShotAlt") : screenName(i);
        }
        syncGallery();
    }

    function initGallery() {
        const view = $("#shots-view");
        const lightbox = $("#lightbox");
        if (!view || !lightbox) return;
        buildJournalCarousel();
        const journalShot = $("#journal-shot");
        galleryEls = {
            view, journalShot, preview: carousel.imgs[carousel.index], lightbox,
            lbImg: $("#lightbox-img"), lbCount: $("#lightbox-count"), lbCap: $("#lightbox-caption"), lbDesc: $("#lightbox-desc"),
            lbClose: $("#lightbox-close"), lbPrev: $("#lightbox-prev"), lbNext: $("#lightbox-next")
        };
        const g = galleryEls;
        setJournalCarousel(carousel.index, { instant: true, silent: true });

        function openCarouselLightbox() {
            selectScreen(carousel.index, { silent: true });
            gallery.fromCarousel = true;
            openLightbox(journalShot);
        }

        // The simulator lives in the hero; its screen changes keep the real-screenshot lightbox in sync.
        document.addEventListener("wotbo:screen", (event) => {
            const idx = event.detail && event.detail.index;
            if (typeof idx === "number" && idx >= 0 && idx < SCREENS.length) selectScreen(idx, { silent: true });
        });

        if (journalShot) {
            journalShot.addEventListener("click", () => {
                if (carousel.swallowClick) return;
                openCarouselLightbox();
            });
            journalShot.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openCarouselLightbox();
                }
            });
            let drag = null;
            journalShot.addEventListener("pointerdown", (e) => {
                if (e.pointerType === "mouse" && e.button !== 0) return;
                drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
            });
            journalShot.addEventListener("pointerup", (e) => {
                if (!drag || e.pointerId !== drag.id) return;
                const dx = e.clientX - drag.x;
                const dy = e.clientY - drag.y;
                drag = null;
                if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
                    carousel.swallowClick = true;
                    setTimeout(() => { carousel.swallowClick = false; }, 120);
                    setJournalCarousel(carousel.index + (dx < 0 ? 1 : -1));
                }
            });
            journalShot.addEventListener("pointercancel", () => { drag = null; });
        }
        const carouselEl = $("#journal-carousel");
        if (carouselEl) {
            carouselEl.addEventListener("keydown", (e) => {
                if (gallery.open) return;
                if (e.key === "ArrowLeft") { e.preventDefault(); setJournalCarousel(carousel.index - 1); }
                else if (e.key === "ArrowRight") { e.preventDefault(); setJournalCarousel(carousel.index + 1); }
            });
        }
        const prevBtn = $("#journal-prev"), nextBtn = $("#journal-next"), dotsWrap = $("#journal-dots");
        if (prevBtn) prevBtn.addEventListener("click", () => setJournalCarousel(carousel.index - 1));
        if (nextBtn) nextBtn.addEventListener("click", () => setJournalCarousel(carousel.index + 1));
        if (dotsWrap) dotsWrap.addEventListener("click", (e) => {
            const dot = e.target instanceof Element ? e.target.closest("[data-shot]") : null;
            if (!dot) return;
            setJournalCarousel(Number(dot.dataset.shot));
        });
        const journalDemo = $("#journal-demo");
        if (journalDemo) journalDemo.addEventListener("click", () => {
            if (window.WotboSim && typeof window.WotboSim.go === "function") window.WotboSim.go(11);
            Sound.chime("open");
        });
        view.addEventListener("click", () => {
            gallery.fromCarousel = false;
            openLightbox();
        });
        if (g.lbClose) g.lbClose.addEventListener("click", closeLightbox);
        if (g.lbPrev) g.lbPrev.addEventListener("click", () => stepScreen(-1));
        if (g.lbNext) g.lbNext.addEventListener("click", () => stepScreen(1));
        lightbox.inert = true;
        lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
        document.addEventListener("keydown", (e) => {
            if (!gallery.open) return;
            if (e.key === "Escape") { e.preventDefault(); closeLightbox(); return; }
            if (e.key === "ArrowLeft") { e.preventDefault(); stepScreen(-1); return; }
            if (e.key === "ArrowRight") { e.preventDefault(); stepScreen(1); return; }
            if (e.key === "Tab") {
                const focusables = [g.lbClose, g.lbPrev, g.lbNext].filter(Boolean);
                if (!focusables.length) return;
                const idx = focusables.indexOf(document.activeElement);
                if (e.shiftKey) {
                    if (idx <= 0) { e.preventDefault(); focusables[focusables.length - 1].focus(); }
                } else if (idx === focusables.length - 1 || idx === -1) {
                    e.preventDefault(); focusables[0].focus();
                }
            }
        });

        selectScreen(11, { silent: true });
    }

    /* ------------------------------------------------------------------ */
    /* Story widgets                                                       */
    /* ------------------------------------------------------------------ */
    const storyState = {
        turbo: false,
        cleanDone: false,
        cleanValue: 0,
        bootTime: 24.6,
        rolled: false,
        chipOff: new Set(),
        shapeIndex: 0
    };
    const numberTimers = new WeakMap();

    function setNumeric(el, value, decimals, animate, duration) {
        if (!el) return;
        const prevTimer = numberTimers.get(el);
        if (prevTimer) { cancelAnimationFrame(prevTimer); numberTimers.delete(el); }
        const from = (typeof el._num === "number") ? el._num : value;
        const to = value;
        if (!animate || reducedMotion || duration === 0) {
            el._num = to;
            el.textContent = fmt(to, decimals);
            return;
        }
        const t0 = performance.now();
        const dur = duration || 620;
        const step = (now) => {
            const p = clamp((now - t0) / dur, 0, 1);
            const e = 1 - Math.pow(1 - p, 3);
            const val = from + (to - from) * e;
            el._num = val;
            el.textContent = fmt(val, decimals);
            if (p < 1) numberTimers.set(el, requestAnimationFrame(step));
            else { el._num = to; el.textContent = fmt(to, decimals); numberTimers.delete(el); }
        };
        numberTimers.set(el, requestAnimationFrame(step));
    }

    function initStoryWidgets() {
        const turboBtn = $("#turbo");
        const peek = $("#peek");
        const peekState = $("#peek-state");
        const peekBar = $("#peek-bar");

        function applyTurbo(on, animate) {
            storyState.turbo = on;
            if (turboBtn) turboBtn.setAttribute("aria-checked", on ? "true" : "false");
            if (peek) peek.classList.toggle("is-on", on);
            if (peekState) {
                const key = on ? "peekOn" : "peekOff";
                peekState.dataset.i18n = key;
                peekState.textContent = t(key);
            }
            setNumeric($("#peek-fps"), on ? 96 : 60, 0, animate);
            setNumeric($("#peek-ram"), on ? 6.8 : 3.4, 1, animate);
            setNumeric($("#peek-boot"), on ? 8.9 : 24.6, 1, animate);
            if (peekBar) peekBar.style.setProperty("--p", on ? ".92" : ".32");
        }
        storyState._applyTurbo = applyTurbo;
        if (turboBtn) turboBtn.addEventListener("click", () => {
            const next = !storyState.turbo;
            applyTurbo(next, true);
            Sound.chime(next ? "high" : "low");
        });
        ["peek-fps", "peek-ram", "peek-boot"].forEach((id, i, arr) => {
            const el = document.getElementById(id);
            if (el) el._num = [60, 3.4, 24.6][arr.indexOf(id)];
        });
        applyTurbo(false, false);

        // cleanup
        const cleanBtn = $("#clean-btn");
        const cleanRing = $("#clean-ring");
        const cleanWidget = cleanRing ? cleanRing.closest(".step__widget--clean") : null;
        const cleanVal = $("#clean-val");

        function applyClean(done, animate) {
            storyState.cleanDone = done;
            storyState.cleanValue = done ? 2.8 : 0;
            if (cleanWidget) cleanWidget.classList.toggle("is-done", done);
            if (cleanRing) cleanRing.style.setProperty("--p", done ? ".78" : "0");
            setNumeric(cleanVal, done ? 2.8 : 0, 1, animate, 760);
            if (cleanBtn) {
                const key = done ? "cleanDone" : "cleanBtn";
                cleanBtn.dataset.i18n = key;
                cleanBtn.textContent = t(key);
            }
        }
        storyState._applyClean = applyClean;
        if (cleanVal) cleanVal._num = 0;
        if (cleanBtn) cleanBtn.addEventListener("click", () => {
            const next = !storyState.cleanDone;
            applyClean(next, true);
            Sound.chime(next ? "high" : "low");
        });

        // startup chips
        const chips = $$("#appchips .appchip");
        const bootTimeEl = $("#boot-time");
        function recalcBoot(animate) {
            let saved = 0;
            chips.forEach((c) => {
                c.setAttribute("aria-pressed", storyState.chipOff.has(c.dataset.app) ? "false" : "true");
                if (storyState.chipOff.has(c.dataset.app)) saved += parseFloat(c.dataset.cost) || 0;
            });
            storyState.bootTime = Math.round((24.6 - saved) * 10) / 10;
            setNumeric(bootTimeEl, storyState.bootTime, 1, animate, 520);
        }
        storyState._recalcBoot = recalcBoot;
        if (bootTimeEl) bootTimeEl._num = 24.6;
        chips.forEach((chip) => {
            chip.addEventListener("click", () => {
                const app = chip.dataset.app;
                if (storyState.chipOff.has(app)) { storyState.chipOff.delete(app); Sound.chime("tap"); }
                else { storyState.chipOff.add(app); Sound.chime("low"); }
                recalcBoot(true);
            });
        });
        recalcBoot(false);

        // rollback log
        const logList = $("#loglines");
        const rollbackBtn = $("#rollback-btn");
        const APPLY_LINES = [
            ["OK", "is-ok", "logApply1"],
            ["OK", "", "logApply2"],
            ["OK", "is-ok", "logApply3"]
        ];
        const ROLLBACK_LINES = [
            ["WARN", "is-warn", "logRollback1"],
            ["OK", "", "logRollback2"],
            ["OK", "is-ok", "logRollback3"]
        ];
        function applyRolled(rolled) {
            storyState.rolled = rolled;
            if (logList) {
                logList.replaceChildren();
                (rolled ? ROLLBACK_LINES : APPLY_LINES).forEach(([level, cls, key], i) => {
                    const li = document.createElement("li");
                    if (cls) li.className = cls;
                    li.style.animationDelay = (i * 45) + "ms";
                    const b = document.createElement("b");
                    b.textContent = level;
                    const s = document.createElement("span");
                    s.textContent = t(key);
                    li.append(b, s);
                    logList.appendChild(li);
                });
            }
            if (rollbackBtn) {
                const key = rolled ? "rollbackRedo" : "rollbackLast";
                rollbackBtn.dataset.i18n = key;
                rollbackBtn.textContent = t(key);
            }
        }
        storyState._applyRolled = applyRolled;
        if (rollbackBtn) rollbackBtn.addEventListener("click", () => {
            const next = !storyState.rolled;
            applyRolled(next);
            Sound.chime(next ? "low" : "high");
        });
        applyRolled(false);
    }

    function refreshStoryNumbers() {
        // called after a language switch: formats all numeric widgets in the active locale
        if (storyState._applyTurbo) storyState._applyTurbo(storyState.turbo, false);
        if (storyState._applyClean) storyState._applyClean(storyState.cleanDone, false);
        if (storyState._recalcBoot) storyState._recalcBoot(false);
        if (storyState._applyRolled) storyState._applyRolled(storyState.rolled);
        const cleanVal = $("#clean-val");
        if (cleanVal) cleanVal._num = storyState.cleanValue;
    }

    /* ------------------------------------------------------------------ */
    /* FAQ accordion                                                       */
    /* ------------------------------------------------------------------ */
    function initFaq() {
        const items = $$("#faq-list details");
        items.forEach((d) => {
            const summary = $("summary", d);
            const ans = $(".ans", d);
            if (!summary || !ans) return;
            summary.addEventListener("click", (e) => {
                // With reduced motion we let the browser toggle <details> natively.
                if (reducedMotion) return;
                e.preventDefault();
                if (d._timer) { clearTimeout(d._timer); d._timer = 0; }
                if (d._closing) {
                    // clicked again while closing: keep it open
                    d._closing = false;
                    d.open = true;
                    ans.style.cssText = "";
                    return;
                }
                if (d.open) {
                    const h = ans.scrollHeight;
                    ans.style.height = h + "px";
                    ans.style.overflow = "hidden";
                    ans.style.transition = "height .36s cubic-bezier(.2,.7,.2,1), opacity .28s ease";
                    void ans.offsetHeight;
                    ans.style.height = "0px";
                    ans.style.opacity = "0";
                    d._closing = true;
                    d._timer = setTimeout(() => {
                        d.open = false;
                        d._closing = false;
                        ans.style.cssText = "";
                        d._timer = 0;
                    }, 365);
                } else {
                    items.forEach((o) => {
                        if (o === d) return;
                        if (o._timer) { clearTimeout(o._timer); o._timer = 0; }
                        o._closing = false;
                        o.open = false;
                        const oa = $(".ans", o);
                        if (oa) oa.style.cssText = "";
                    });
                    d.open = true;
                    const h = ans.scrollHeight;
                    ans.style.cssText = "height:0px;opacity:0;overflow:hidden;";
                    void ans.offsetHeight;
                    ans.style.transition = "height .42s cubic-bezier(.2,.7,.2,1), opacity .32s ease";
                    ans.style.height = h + "px";
                    ans.style.opacity = "1";
                    d._timer = setTimeout(() => {
                        ans.style.cssText = "";
                        d._timer = 0;
                    }, 440);
                }
            });
        });
    }

    /* ------------------------------------------------------------------ */
    /* Beta pre-release: latest successful master build + warning modal    */
    /* ------------------------------------------------------------------ */
    /* The desktop app's beta channel downloads the latest successful build
       artifact WOTBO-x64 from GitHub Actions via nightly.link. The site
       links to the exact same URL, so the visitor gets the same fresh build. */
    const BETA = {
        downloadUrl: "https://nightly.link/oixro/WOTBO-DARK-Source/workflows/build/master/WOTBO-x64.zip",
        versionUrl: "https://raw.githubusercontent.com/oixro/WOTBO-DARK-Source/master/Properties/AssemblyInfo.cs",
        file: "WOTBO-x64.zip",
        waitSeconds: 10
    };
    const beta = { labelVersion: null, versionLoaded: false, versionPromise: null, open: false, timer: 0, timeUp: false, startedAt: 0, lastFocus: null, els: null };

    function parseAssemblyVersion(source) {
        const match = String(source || "").match(/AssemblyVersion\("(\d+(?:\.\d+)+)"\)/);
        if (!match) return null;
        const parts = match[1].split(".");
        while (parts.length > 3 && parts[parts.length - 1] === "0") parts.pop();
        return parts.join(".");
    }

    function betaMetaText() {
        if (!beta.versionLoaded) return t("betaMetaLoading");
        return beta.labelVersion ? t("betaMetaPattern").replace("{v}", beta.labelVersion) : t("betaMetaFallback");
    }

    /* The visible version comes from the beta branch sources (raw CDN, no API limit).
       The download link itself is static: it always points at the latest successful build. */
    async function loadBetaVersionLabel() {
        if (beta.versionPromise) return beta.versionPromise;
        beta.versionPromise = (async () => {
            try {
                const vr = await fetchWithTimeout(BETA.versionUrl, {}, 4500);
                if (vr.ok) {
                    const v = parseAssemblyVersion(await vr.text());
                    if (v) beta.labelVersion = v;
                }
            } catch (e) { /* offline: the download link still works */ }
            beta.versionLoaded = true;
            renderBetaData();
        })();
        return beta.versionPromise;
    }

    function renderBetaData() {
        $$("[data-beta-version]").forEach((el) => {
            el.textContent = beta.labelVersion ? " " + beta.labelVersion : "";
        });
        if (!beta.els) return;
        beta.els.meta.textContent = betaMetaText();
        if (beta.open && beta.timeUp) {
            beta.els.count.textContent = t("betaReadyFile").replace("{file}", BETA.file);
        }
    }

    function refreshBetaLang() {
        if (!beta.els) return;
        beta.els.meta.textContent = betaMetaText();
        if (beta.open) {
            if (beta.timeUp) {
                beta.els.count.textContent = t("betaReadyFile").replace("{file}", BETA.file);
            } else {
                const elapsed = (Date.now() - beta.startedAt) / 1000;
                const left = Math.max(1, Math.ceil(BETA.waitSeconds - elapsed));
                beta.els.count.textContent = t("betaWait").replace("{s}", String(left));
            }
        } else {
            beta.els.count.textContent = t("betaWait").replace("{s}", String(BETA.waitSeconds));
        }
    }

    function startBetaCountdown() {
        clearInterval(beta.timer); beta.timer = 0;
        beta.timeUp = false; beta.startedAt = Date.now();
        const d = beta.els.download;
        d.classList.add("is-disabled");
        d.setAttribute("aria-disabled", "true");
        d.setAttribute("tabindex", "-1");
        d.href = BETA.downloadUrl;
        beta.els.progress.style.width = "0%";
        beta.els.count.textContent = t("betaWait").replace("{s}", String(BETA.waitSeconds));
        beta.els.meta.textContent = betaMetaText();
        beta.timer = setInterval(betaTick, 100);
    }

    function betaTick() {
        const elapsed = (Date.now() - beta.startedAt) / 1000;
        const left = Math.max(0, BETA.waitSeconds - elapsed);
        beta.els.progress.style.width = Math.min(100, (elapsed / BETA.waitSeconds) * 100).toFixed(1) + "%";
        if (left > 0) {
            if (beta.open) beta.els.count.textContent = t("betaWait").replace("{s}", String(Math.ceil(left)));
            return;
        }
        clearInterval(beta.timer); beta.timer = 0;
        beta.timeUp = true;
        enableBetaDownload();
    }

    function enableBetaDownload() {
        if (!beta.open || !beta.els || !beta.timeUp) return;
        const d = beta.els.download;
        d.href = BETA.downloadUrl;
        d.classList.remove("is-disabled");
        d.removeAttribute("aria-disabled");
        d.removeAttribute("tabindex");
        beta.els.progress.style.width = "100%";
        beta.els.count.textContent = t("betaReadyFile").replace("{file}", BETA.file);
        beta.els.meta.textContent = betaMetaText();
        Sound.chime("high");
    }

    function trapBetaFocus(e) {
        const modal = beta.els.modal;
        const list = $$("a[href], button:not([disabled])", modal).filter((el) => el.getAttribute("tabindex") !== "-1" && !el.hasAttribute("disabled"));
        if (!list.length) return;
        const idx = list.indexOf(document.activeElement);
        if (e.shiftKey) {
            if (idx <= 0) { e.preventDefault(); list[list.length - 1].focus(); }
        } else if (idx === list.length - 1 || idx === -1) {
            e.preventDefault(); list[0].focus();
        }
    }

    function openBeta() {
        if (!beta.els || beta.open) return;
        beta.open = true;
        beta.lastFocus = document.activeElement;
        beta.els.modal.inert = false;
        beta.els.modal.setAttribute("aria-hidden", "false");
        beta.els.modal.classList.add("is-open");
        document.body.classList.add("beta-open");
        pageRegions.forEach((el) => { if (el) el.inert = true; });
        Sound.chime("open");
        startBetaCountdown();
        if (!beta.versionLoaded) loadBetaVersionLabel();
        const modal = beta.els.modal;
        const closeBtn = beta.els.close;
        let tries = 0;
        const focusClose = () => {
            if (!beta.open || modal.contains(document.activeElement) || tries++ > 6) return;
            closeBtn.focus({ preventScroll: true });
            if (!modal.contains(document.activeElement)) setTimeout(focusClose, 40);
        };
        focusClose();
    }

    function closeBeta() {
        if (!beta.els || !beta.open) return;
        beta.open = false;
        clearInterval(beta.timer); beta.timer = 0;
        beta.timeUp = false;
        beta.els.modal.classList.remove("is-open");
        beta.els.modal.setAttribute("aria-hidden", "true");
        beta.els.modal.inert = true;
        document.body.classList.remove("beta-open");
        pageRegions.forEach((el) => { if (el) el.inert = false; });
        if (beta.lastFocus && typeof beta.lastFocus.focus === "function") beta.lastFocus.focus({ preventScroll: true });
    }

    function initBeta() {
        const modal = $("#beta-modal");
        if (!modal) return;
        beta.els = {
            modal,
            close: $("#beta-close"), cancel: $("#beta-cancel"), download: $("#beta-download"),
            progress: $("#beta-progress"), count: $("#beta-count"), meta: $("#beta-meta")
        };
        beta.els.download.href = BETA.downloadUrl;
        beta.els.meta.textContent = betaMetaText();
        modal.inert = true;
        const trigger = $("#beta-open");
        if (trigger) trigger.addEventListener("click", openBeta);
        if (beta.els.close) beta.els.close.addEventListener("click", closeBeta);
        if (beta.els.cancel) beta.els.cancel.addEventListener("click", closeBeta);
        modal.addEventListener("click", (e) => { if (e.target === modal) closeBeta(); });
        document.addEventListener("keydown", (e) => {
            if (!beta.open) return;
            if (e.key === "Escape") { e.preventDefault(); closeBeta(); return; }
            if (e.key === "Tab") trapBetaFocus(e);
        });
        loadBetaVersionLabel();
    }

    /* ------------------------------------------------------------------ */
    /* Language switching                                                  */
    /* ------------------------------------------------------------------ */
    function applyStaticTranslations() {
        $$("[data-i18n]").forEach((el) => {
            const key = el.dataset.i18n;
            const val = t(key);
            if (val == null) return;
            if (val.indexOf("<br>") !== -1) el.innerHTML = val; else el.textContent = val;
        });
        $$("[data-i18n-aria]").forEach((el) => {
            el.setAttribute("aria-label", t(el.dataset.i18nAria));
        });
        $$("[data-i18n-title]").forEach((el) => {
            el.setAttribute("title", t(el.dataset.i18nTitle));
        });
        $$("[data-i18n-alt]").forEach((el) => {
            const val = t(el.dataset.i18nAlt);
            if (val != null) el.setAttribute("alt", val);
        });
    }

    function refreshLanguage() {
        root.lang = lang;
        root.dataset.lang = lang;
        document.title = t("title");
        const desc = document.querySelector('meta[name="description"]');
        if (desc) desc.setAttribute("content", t("metaDesc"));
        applyStaticTranslations();

        const langBtn = $("#lang");
        if (langBtn) {
            langBtn.textContent = isRu() ? "EN" : "RU";
            langBtn.lang = isRu() ? "en" : "ru";
            langBtn.setAttribute("aria-label", t("langAria"));
            langBtn.title = t("langTitle");
        }
        // units
        $$("[data-unit]").forEach((el) => {
            const key = { ram: "uRam", boot: "uSecShort", latency: "uMs", disk: "uGb" }[el.dataset.unit];
            if (key) el.textContent = t(key);
        });
        // re-apply stateful labels / numbers
        updateMenuLabel();
        updateSoundUI();
        updateThemeUI();
        renderVersion();
        renderSize();
        refreshGalleryLang();
        if (typeof refreshAccentUI === "function") refreshAccentUI();
        refreshBetaLang();
        refreshStoryNumbers();
        if (storyState.shapeIndex != null && typeof applySlabStep === "function") applySlabStep(storyState.shapeIndex);
        // copy report label when not in the copied state
        const copyBtn = $("#copy-report");
        if (copyBtn) {
            const label = $("span", copyBtn);
            const copied = copyBtn.classList.contains("is-copied");
            const failed = !copied && label && label.dataset.i18n === "f8copyFail";
            const labelKey = copied ? "f8copied" : failed ? "f8copyFail" : "f8copy";
            const ariaKey = failed ? "f8copyFail" : labelKey === "f8copy" ? "f8copyAria" : labelKey;
            if (label) {
                label.dataset.i18n = labelKey;
                label.textContent = t(labelKey);
            }
            copyBtn.setAttribute("aria-label", t(ariaKey));
        }
        measure();
        scheduleUpdate();
    }

    function setLang(next, options) {
        if (!STRINGS[next] || next === lang) return;
        lang = next;
        try { localStorage.setItem("wotbo-exp-lang", lang); } catch (e) {}
        refreshLanguage();
        if (!(options && options.silent)) Sound.chime("tap");
    }

    const langBtn = $("#lang");
    if (langBtn) langBtn.addEventListener("click", () => setLang(lang === "ru" ? "en" : "ru"));

    /* ------------------------------------------------------------------ */
    /* Sculptures + story / hero / outro scroll conductor                  */
    /* ------------------------------------------------------------------ */
    const storyEl = $("#story");
    const storyPin = $("#story-pin");
    const slab = $("#slab");
    const slabLabel = $("#slab-label");
    const slabCount = $("#slab-count");
    const slabDots = $$("#slab-dots i");
    const outroEl = $("#download");
    const outroPin = $("#outro-pin");
    const outroSculptEl = $("#outro-sculpt");
    const pathEl = $("#path");
    const stepEls = $$(".step");
    const STORY_SHAPES = ["sliders", "sparkle", "apps", "undo"];
    const STORY_EDGES = [0, 0.27, 0.52, 0.77, 1.0];
    const STORY_FADE = 0.042;

    let slabSculpt = null, outroSculpt = null;

    function applySlabStep(index, force) {
        const i = clamp(index, 0, 3);
        const changed = storyState.shapeIndex !== i || force;
        storyState.shapeIndex = i;
        if (slabLabel) {
            slabLabel.dataset.i18n = "slabTag" + i;
            slabLabel.textContent = t("slabTag" + i);
        }
        if (slabCount) slabCount.textContent = "0" + (i + 1) + " / 04";
        slabDots.forEach((dot, di) => dot.classList.toggle("on", di <= i));
        if (changed && slabSculpt) slabSculpt.setShape(STORY_SHAPES[i]);
    }

    function initSculptures() {
        if (!window.WotboSculpture) return;
        const Sculpt = window.WotboSculpture.TileSculpture;
        const slabCanvas = $("#slab-canvas");
        const outroCanvas = outroSculptEl ? $("canvas", outroSculptEl) : null;

        try {
            if (slabCanvas) {
                slabSculpt = new Sculpt(slabCanvas, { shape: "sliders", count: 1080, intro: false, fireflies: true, seed: 8, reduced: reducedMotion, theme: theme });
            }
            if (outroCanvas) {
                outroSculpt = new Sculpt(outroCanvas, { shape: "gear", count: 1220, intro: false, fireflies: true, seed: 11, reduced: reducedMotion, theme: theme });
            }
        } catch (error) {
            console.warn("WOTBO: sculptures unavailable —", error);
        }

        if (!("IntersectionObserver" in window)) {
            if (outroSculpt) outroSculpt.start();
            return;
        }
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!outroSculpt) return;
                if (entry.isIntersecting) outroSculpt.start(); else outroSculpt.stop();
            });
        }, { rootMargin: "120px 0px 120px 0px", threshold: 0.01 });
        if (outroEl) io.observe(outroEl);
    }

    /* pointer-driven light, tilt and parallax */
    function initPointer() {
        let lastSlabEvt = 0;
        const cursorGlow = $(".cursor-glow");
        let hasPointer = false;
        let glowX = window.innerWidth * 0.5, glowY = window.innerHeight * 0.4;
        let ptrNx = 0, ptrNy = 0, glowQueued = false;

        // One rAF write per frame: a single composited transform for the glow.
        // No custom properties on :root — changing those invalidates styles for the whole page.
        function flushPointer() {
            glowQueued = false;
            if (cursorGlow) cursorGlow.style.transform = "translate3d(" + glowX.toFixed(1) + "px," + glowY.toFixed(1) + "px,0)";
        }

        window.addEventListener("pointermove", (e) => {
            if (e.pointerType === "touch") return;
            if (!hasPointer) {
                hasPointer = true;
                root.classList.add("has-pointer");
            }
            glowX = e.clientX;
            glowY = e.clientY;
            const w = window.innerWidth || 1, h = window.innerHeight || 1;
            ptrNx = e.clientX / w - 0.5;
            ptrNy = e.clientY / h - 0.5;
            if (outroSculpt) outroSculpt.setPointer(ptrNx * 2.0, ptrNy * 2.0);
            if (!glowQueued) { glowQueued = true; requestAnimationFrame(flushPointer); }
        }, { passive: true });

        document.addEventListener("pointerleave", () => {
            hasPointer = false;
            root.classList.remove("has-pointer");
            if (slabSculpt) slabSculpt.setPointer(0, 0);
            if (outroSculpt) outroSculpt.setPointer(0, 0);
        });

        if (storyPin && slab) {
            const slabNarrow = window.matchMedia ? window.matchMedia("(max-width: 900px)") : { matches: false };
            const slabBase = () => (slabNarrow.matches ? "translateY(0)" : "translateY(-50%)");
            const resetSlabTilt = () => {
                slab.style.transform = "";
                if (slabSculpt) slabSculpt.setPointer(0, 0);
            };
            storyPin.addEventListener("pointermove", (e) => {
                if (e.pointerType === "touch" || reducedMotion) return;
                const now = performance.now();
                if (now - lastSlabEvt < 24) return;
                lastSlabEvt = now;
                const r = slab.getBoundingClientRect();
                const nx = clamp(((e.clientX - (r.left + r.width / 2)) / (r.width * 1.25)), -1, 1);
                const ny = clamp(((e.clientY - (r.top + r.height / 2)) / (r.height * 1.25)), -1, 1);
                slab.style.transform = slabBase() + " perspective(1100px) rotateX(" + (-ny * 4).toFixed(2) + "deg) rotateY(" + (nx * 5).toFixed(2) + "deg)";
                if (slabSculpt) slabSculpt.setPointer(nx, ny);
            }, { passive: true });
            storyPin.addEventListener("pointerleave", resetSlabTilt);
        }
    }

    /* clicks: sparks + burst where it feels natural */
    document.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        const target = e.target;
        if (target.closest("a, button, input, textarea, select, summary, label, [role='switch'], .top, .menu, .foot, .wotsim, .ws-log")) return;
        if (window.getSelection && String(window.getSelection()).length > 0) return;
        sparkBurst(e.clientX, e.clientY, true);
        if (target.closest(".slab") && slabSculpt) slabSculpt.burst();
        else if (target.closest(".outro__pin") && outroSculpt) outroSculpt.burst();
    }, { passive: true });

    /* ------------------------------------------------------------------ */
    /* Scroll conductor                                                    */
    /* ------------------------------------------------------------------ */
    const metrics = { storyTop: 0, storyRange: 1, storyH: 1, storyEnd: 0, svh: 1, outroTop: 0, outroRange: 1 };
    let updateQueued = false;
    let storyShapeInit = false;
    let viewportProbeEl = null;

    // Stable small viewport height (100svh), matching the CSS heights of the pinned sections.
    // window.innerHeight changes when iOS Safari collapses/expands its toolbar; using it here
    // shifted storyRange mid-scroll and left blank pinned screens / skipped steps.
    function storyVh() {
        if (!viewportProbeEl) {
            viewportProbeEl = document.createElement("div");
            viewportProbeEl.setAttribute("aria-hidden", "true");
            viewportProbeEl.style.cssText = "position:fixed;left:0;top:0;width:1px;height:100vh;height:100svh;visibility:hidden;pointer-events:none;";
            (document.body || document.documentElement).appendChild(viewportProbeEl);
        }
        const h = viewportProbeEl.getBoundingClientRect().height || viewportProbeEl.offsetHeight;
        return Math.max(1, h || window.innerHeight || 1);
    }

    function docTop(el) {
        return el ? el.getBoundingClientRect().top + window.scrollY : 0;
    }

    const pathMetrics = { top: 0, height: 1 };

    function measure() {
        const svh = storyVh();
        metrics.svh = svh;
        if (storyEl) {
            metrics.storyTop = docTop(storyEl);
            metrics.storyH = storyEl.offsetHeight;
            // Steps play from the story entry until the last screen, while the content sheet
            // (.sections with margin-top: -100svh) rises over that final pinned screen.
            metrics.storyRange = Math.max(1, metrics.storyH - svh * 2);
            metrics.storyEnd = metrics.storyTop + metrics.storyH - svh;
        }
        if (outroEl) {
            metrics.outroTop = docTop(outroEl);
            metrics.outroRange = Math.max(1, outroEl.offsetHeight - svh);
        }
        // Cache document-level geometry so scroll frames never force layout reads.
        spyTops = spyTargets.map(([, el]) => (el ? docTop(el) : null));
        if (pathEl) {
            const r = pathEl.getBoundingClientRect();
            pathMetrics.top = r.top + (window.scrollY || 0);
            pathMetrics.height = r.height;
        }
    }

    function scheduleUpdate() {
        if (updateQueued) return;
        updateQueued = true;
        requestAnimationFrame(() => {
            updateQueued = false;
            updateScroll();
        });
    }

    function resetStoryToStatic() {
        storyState.activeStep = -1;
        stepEls.forEach((step) => {
            step.style.removeProperty("opacity");
            step.style.removeProperty("--step-y");
            step.classList.remove("is-active");
            step.inert = false;
            step.removeAttribute("aria-hidden");
        });
        if (slab) slab.classList.remove("is-visible");
        if (slabSculpt) slabSculpt.stop();
    }

    // Write an inline style only when it actually changes: scroll frames then leave
    // off-screen sections untouched instead of invalidating their styles every frame.
    function setStyleProp(el, prop, value) {
        if (!el) return;
        if (el.style.getPropertyValue(prop) === value) return;
        el.style.setProperty(prop, value);
    }

    function updateScroll() {
        const y = window.scrollY || window.pageYOffset || 0;
        const vh = metrics.svh || storyVh();
        const docH = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight || 0);
        setScrollUI(y, docH, vh);
        updateScrollSpy(y, vh);

        // path timeline (safe for both horizontal and vertical layouts)
        if (pathEl) {
            const raw = (vh * 0.82 - (pathMetrics.top - y)) / Math.max(1, pathMetrics.height + vh * 0.24);
            const p = clamp(raw, 0, 1);
            setStyleProp(pathEl, "--p", reducedMotion ? "1" : p.toFixed(3));
        }

        if (reducedMotion) {
            resetStoryToStatic();
            return;
        }

        // STORY: pinned narrative
        const sp = clamp((y - metrics.storyTop) / metrics.storyRange, 0, 1);
        // Keep the pinned story (and its last step) alive until the rising .sections sheet
        // fully reaches the top of the viewport; otherwise a blank pinned screen shows through.
        const inStory = (y + vh > metrics.storyTop + 4) && (y < metrics.storyEnd + 4);

        if (slab) {
            // At the very top of the pinned section (including a direct #story jump) step 0 is already alive.
            slab.classList.toggle("is-visible", inStory);
            if (slabSculpt) {
                if (inStory) slabSculpt.start(); else slabSculpt.stop();
            }
        }

        if (stepEls.length) {
            let activeIndex = -1;
            let bestOp = 0;
            stepEls.forEach((step, i) => {
                const start = STORY_EDGES[i], end = STORY_EDGES[i + 1];
                const enter = i === 0 ? 1 : clamp((sp - start) / STORY_FADE, 0, 1);
                // The last step stays on screen underneath the rising content sheet; the sheet masks it.
                const leave = i === 3 ? 1 : clamp((end - sp) / STORY_FADE, 0, 1);
                const op = Math.min(enter, leave);
                const eased = op * op * (3 - 2 * op);
                const yOff = Math.round((1 - enter) * 28 - (1 - leave) * 22);
                const visible = inStory && op > 0.002;
                setStyleProp(step, "opacity", visible ? eased.toFixed(3) : "0");
                setStyleProp(step, "--step-y", yOff + "px");
                const interactive = visible && op > 0.22;
                step.classList.toggle("is-active", interactive);
                if (step.inert !== !interactive) step.inert = !interactive;
                if (interactive) {
                    if (step.hasAttribute("aria-hidden")) step.removeAttribute("aria-hidden");
                } else if (step.getAttribute("aria-hidden") !== "true") {
                    step.setAttribute("aria-hidden", "true");
                }
                if (visible && op > bestOp) { bestOp = op; activeIndex = i; }
            });
            // morph target follows the segment, not the opacity peak
            const segment = sp < STORY_EDGES[1] ? 0 : sp < STORY_EDGES[2] ? 1 : sp < STORY_EDGES[3] ? 2 : 3;
            if (inStory || sp > 0) applySlabStep(segment);
            else if (!storyShapeInit) { applySlabStep(0, true); storyShapeInit = true; }
            storyState.activeStep = activeIndex;
        }
    }

    /* Reveal on scroll */
    function initReveal() {
        const items = $$(".rv, .rv-item");
        $$(".bento .rv-item").forEach((el, i) => el.style.setProperty("--d", String(i)));
        if (reducedMotion || !("IntersectionObserver" in window)) {
            items.forEach((el) => el.classList.add("in"));
            return;
        }
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("in");
                    io.unobserve(entry.target);
                }
            });
        }, { rootMargin: "0px 0px -7% 0px", threshold: 0.06 });
        items.forEach((el) => io.observe(el));
    }

    /* ------------------------------------------------------------------ */
    /* Init                                                                */
    /* ------------------------------------------------------------------ */
    function init() {
        root.classList.add("js");
        const yearEl = $("#year");
        if (yearEl) yearEl.textContent = String(new Date().getFullYear());

        initBento();
        initGallery();
        initBeta();
        initStoryWidgets();
        initFaq();
        initAccent();
        initTheme();
        initSculptures();
        initPointer();
        initReveal();

        // Apply the selected language (also fills all data-i18n nodes and stateful labels).
        refreshLanguage();
        renderVersion();
        renderSize();
        applySlabStep(0, true);

        // initial geometry + listeners
        measure();
        updateScroll();
        window.addEventListener("scroll", scheduleUpdate, { passive: true });
        window.addEventListener("resize", () => { measure(); scheduleUpdate(); });
        window.addEventListener("orientationchange", () => {
            setTimeout(() => { measure(); scheduleUpdate(); }, 120);
        });
        window.addEventListener("load", () => { measure(); scheduleUpdate(); initFaqOnMotion(); });
        if (window.visualViewport) {
            window.visualViewport.addEventListener("resize", scheduleUpdate, { passive: true });
            window.visualViewport.addEventListener("scroll", scheduleUpdate, { passive: true });
        }
        window.addEventListener("touchend", () => {
            scheduleUpdate();
            setTimeout(scheduleUpdate, 140);
        }, { passive: true });
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => { measure(); scheduleUpdate(); }).catch(() => {});
        }
        if ("ResizeObserver" in window) {
            try {
                const ro = new ResizeObserver(() => { measure(); scheduleUpdate(); });
                if (storyEl) ro.observe(storyEl);
                if (outroEl) ro.observe(outroEl);
                const mainEl = $("#main");
                if (mainEl) ro.observe(mainEl);
            } catch (e) {}
        }

        // keep header state in sync when menu opens/closes
        const observer = new MutationObserver(() => {
            if (bar) bar.classList.toggle("solid", window.scrollY > 24 || menuOpen);
        });
        if (bar) observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });

        // live meta from GitHub (best-effort)
        refreshMeta();

        // after fonts settle, recalc once more
        setTimeout(() => { measure(); scheduleUpdate(); }, 900);
        setTimeout(() => { measure(); scheduleUpdate(); }, 2200);
    }

    function initFaqOnMotion() { /* FAQ is wired once; kept for load hook symmetry */ }

    window.WOTBO_EXP = {
        getLang: () => lang,
        setLang,
        getState: () => ({
            lang: lang,
            version: meta.version,
            sizeBytes: meta.sizeBytes,
            turbo: storyState.turbo,
            cleanDone: storyState.cleanDone,
            cleanValue: storyState.cleanValue,
            bootTime: storyState.bootTime,
            rolled: storyState.rolled,
            shapeIndex: storyState.shapeIndex,
            activeStep: storyState.activeStep,
            menuOpen: menuOpen,
            soundOn: Sound.isOn(),
            soundPlays: Sound.plays,
            galleryIndex: gallery.index,
            lightboxOpen: gallery.open,
            betaOpen: beta.open,
            betaVersion: beta.labelVersion,
            betaButtonVersion: beta.labelVersion,
            betaDownloadHref: beta.els && beta.els.download ? beta.els.download.getAttribute("href") : null,
            betaReady: beta.timeUp === true,
            theme: theme,
            themeMode: themeMode,
            accent: accentId,
            reducedMotion: reducedMotion,
            sceneMode: window.WotboScene ? window.WotboScene.mode : "none",
            simLogOpen: !!(window.WotboSim && window.WotboSim.getState().logOpen)
        }),
        sparkBurst,
        onMotionChange: () => {
            if (reducedMotion) {
                [slabSculpt, outroSculpt].forEach((s) => { if (s) s.setReduced(true); });
                resetStoryToStatic();
            } else {
                [slabSculpt, outroSculpt].forEach((s) => { if (s) s.setReduced(false); });
                if (outroSculpt && outroEl && outroEl.getBoundingClientRect().top < window.innerHeight) outroSculpt.start();
            }
            scheduleUpdate();
        },
        tick: () => { measure(); updateScroll(); }
    };

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
    else init();
})();
