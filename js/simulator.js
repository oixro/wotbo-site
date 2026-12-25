/* WOTBO HTML simulator.
   Built from the real WOTBO interface: MainForm layout (390 × 390 logical units),
   ThemePalette dark/light colours, WotboCheckBox / WotboRoundedButton drawing,
   the real sections and tweak names. It is a demo: nothing changes the system. */
(function () {
    "use strict";

    const root = document.getElementById("wotbo-sim");
    const logEl = document.getElementById("ws-log");
    if (!root || !logEl) return;

    const esc = (value) => String(value)
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const CHECK_SVG = '<svg class="ws-tick" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 8.4l2.9 2.9 6.7-6.4"/></svg>';
    const UNDO_SVG = '<svg class="ws-undo" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-undo"/></svg>';
    const CLOSE_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg>';
    const THEME_ICON_MOON = '<svg class="ws-theme-ico ws-theme-ico--moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 14.4A8.2 8.2 0 0 1 9.6 3.8a8.5 8.5 0 1 0 10.6 10.6Z" fill="currentColor"/></svg>';
    const THEME_ICON_SUN = '<svg class="ws-theme-ico ws-theme-ico--sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.2M12 19.8V22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2 12h2.2M19.8 12H22M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>';
    const THEME_ICON_AUTO = '<svg class="ws-theme-ico ws-theme-ico--auto" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.2"/><path fill="currentColor" stroke="none" d="M12 3.8a8.2 8.2 0 0 0 0 16.4Z"/></svg>';

    /* ------------------------------------------------------------------ */
    /* Data: sections, rows and texts taken from MainForm.Designer.cs,     */
    /* SimpleTweak.cs, MainForm.Tabs.cs, MainForm.Settings.cs, PcInfoView  */
    /* ------------------------------------------------------------------ */
    const NAV = [
        { num: "1. Основное", go: 1 },
        { num: "2. Интерфейс", go: 2 },
        { num: "3. GPU", go: 3 },
        { num: "4. Дополнительно", go: 4 },
        { num: "5. Приложения", go: 5 },
        { num: "6. Очистка", go: 6 },
        { num: "7. Автозагрузка", go: 7 },
        { num: "8. Скачивания", go: 8 },
        { num: "9. Инфо о ПК", go: 9 },
        { num: "10. Сайт", href: "https://wotbo.pro" },
        { num: "Настройки", go: 10 }
    ];

    const MAIN_ROWS = [
        ["main.reg", "Базовые настройки Windows", "Применяются самые важные настройки реестра"],
        ["main.defender", "Отключить Microsoft Defender", "Отключает защитник Windows: меньше нагрузка на диск и процессор"],
        ["main.gib", "Отключить гибернацию", "Освобождает место на диске и убирает файл hiberfil.sys"],
        ["main.scheme", "Схема питания: максимум", "Применение оптимальной схемы питания — стабильнее FPS"],
        ["main.mousefix", "Исправить ускорение мыши", "Отключает ускорение мыши и ставит кривые 1:1"],
        ["main.mpo", "Отключить MPO (многослойные окна)", "Отключает Multi-Plane Overlay — помогает при мерцании и фризах"],
        ["main.usb", "Отключить энергосбережение USB", "USB-порты и устройства перестают засыпать"],
        ["main.spectre", "Отключить защиту CPU от Spectre/Meltdown", "Снимает программные митигации — повышает производительность"],
        ["main.mmagent", "Настроить управление памятью", "Настраивает агент управления памятью (MMAgent) под объём ОЗУ"],
        ["main.pagefile", "Настроить файл подкачки", "Оптимальный файл подкачки в пределах от 16 МБ до 32 ГБ"],
        ["main.reserved", "Отключить резерв Windows (Reserved Storage)", "Освобождает зарезервированное место под обновления Windows"],
        ["main.pro", "Приоритет активной программы (CPU)", "Приоритет активного окна через Win32PrioritySeparation"],
        ["main.audio", "Снизить задержку звука", "Уменьшает задержку аудиомикшера"],
        ["main.dwninput", "Ввод мыши и клавиатуры напрямую", "Отключает буферизацию ввода — отклик становится короче"],
        ["main.dpc", "Ускорить обработку прерываний (DPC/ISR)", "Меняет планирование DPC и прерываний в ядре"],
        ["main.startupdelay", "Убрать задержку автозапуска", "Убирает искусственную задержку запуска программ"],
        ["main.mmcss", "Приоритет звука и видео (MMCSS)", "Даёт мультимедиа-задачам приоритет планировщика"],
        ["main.kbqueue", "Уменьшить буфер клавиатуры и мыши", "Буфер ввода меньше — ниже задержка отклика"],
        ["main.ipi", "Ускорить обмен между ядрами CPU (IPI)", "Ускоряет межъядерные прерывания"],
        ["main.vbs", "Отключить виртуализацию безопасности (VBS)", "Отключает VBS и HVCI — выше скорость игр"],
        ["main.searchindex", "Отключить индексацию поиска", "Индексатор Windows перестаёт нагружать диск"],
        ["main.msi", "Режим MSI", "Открыть MSI_util_v3 и подсказку по настройке режима MSI"]
    ];

    const UI_ROWS = [
        ["ui.winbtn", "Уменьшить кнопки окна", "Компактные кнопки свернуть/развернуть/закрыть"],
        ["ui.thin", "Тонкие настройки проводника", "Убирает лишние папки и пункты из проводника"],
        ["ui.walljpeg", "Отключить сжатие обоев", "Обои не пережимаются в JPEG"],
        ["ui.bluefolders", "Синие папки в проводнике", "Синие папки вместо жёлтых"],
        ["ui.classicmenu", "Классическое контекстное меню", "Возвращает классическое меню по правому клику"],
        ["ui.cleanmenu", "Чистое контекстное меню", "Убирает лишние пункты контекстного меню"],
        ["ui.classicbar", "Классическая шапка проводника", "Возвращает классическую шапку меню"],
        ["ui.shortcut", "Убрать « - Ярлык» у ярлыков", "Убирает приписку у ярлыков"],
        ["ui.wotbocontext", "Пункт WOTBO в меню рабочего стола", "Добавляет пункт WOTBO в контекстное меню рабочего стола"],
        ["ui.restartexplorer", "Пункт «Перезапустить проводник» в меню", "Быстрый перезапуск проводника из меню"],
        ["ui.ffmpeg", "FFmpeg в контекстном меню", "Полезные пункты для видеофайлов"],
        ["ui.mica", "Прозрачный проводник (Mica)", "Эффект Mica для окна проводника"],
        ["ui.cursors", "Установить новые курсоры", "Обновляет набор системных курсоров"],
        ["ui.homegallery", "Убрать «Главная» и «Галерея»", "Скрывает лишние разделы проводника"],
        ["ui.forceDelete", "Принудительное удаление файлов", "Удаление файлов без корзины"],
        ["ui.extensions", "Показывать расширения файлов", "Полезно, чтобы не открыть .exe, замаскированный под картинку"],
        ["ui.hiddenfiles", "Показывать скрытые файлы", "Скрытые файлы и папки становятся видимыми"],
        ["ui.syncnotifications", "Убрать уведомления синхронизации", "Без баннеров OneDrive в проводнике"],
        ["ui.taskview", "Убрать кнопку «Представление задач»", "Освобождает место на панели задач"],
        ["ui.taskbarend", "«Завершить задачу» в меню панели задач", "Пункт завершения процесса по правому клику"],
        ["ui.seconds", "Секунды в часах панели задач", "Часы показывают часы, минуты и секунды"],
        ["ui.clipboard", "История буфера обмена", "Win+V хранит последние скопированные элементы"]
    ];

    const GPU_LINKS = [
        ["Скачать NVCleanInstall", "gpu.nvclean"],
        ["Скачать DDU", "gpu.ddu"],
        ["Настроить Nvidia Inspector", "gpu.inspector"]
    ];
    const GPU_ROWS = [
        ["gpu.hags", "Аппаратное планирование GPU (HAGS)", "Планирование очередей GPU силами драйвера. Нужна перезагрузка"],
        ["gpu.gamedvr", "Отключить запись Game DVR", "Убирает фоновую запись и историю игр"],
        ["gpu.fso", "Отключить полноэкранные оптимизации", "Классический эксклюзивный полный экран вместо FSO"],
        ["gpu.directplay", "Включить DirectPlay", "Компонент для старых игр"],
        ["gpu.gamebar", "Убрать окно Xbox Game Bar", "Отключает оверлей Xbox Game Bar"],
        ["gpu.hdcp", "Отключить защиту видео (HDCP)", "Отключает HDCP-проверку для видео"],
        ["gpu.nvtweaks", "Доп. настройки NVIDIA", "Дополнительные параметры драйвера NVIDIA"],
        ["gpu.ansel", "Отключить NVIDIA Ansel", "Отключает инструмент создания снимков в играх"],
        ["gpu.ecc", "Отключить ECC памяти NVIDIA", "Отключает коррекцию ошибок памяти видеокарты"],
        ["gpu.nvhard", "Непроверенные параметры NVIDIA", "Экспериментальные параметры драйвера"],
        ["gpu.nvtelemetry", "Телеметрия драйвера NVIDIA", "Отключает телеметрию GeForce Experience"],
        ["gpu.flipmodel", "Оптимизация оконного режима DirectX\n(Windowed Flip-Model)", "Переводит DX10/DX11-игры в окне на flip-модель: ниже задержка кадра, работают Auto HDR и VRR"]
    ];

    const EXTRA_ROWS = [
        ["extra.onedrive", "Удалить OneDrive", "Удаляет OneDrive из системы"],
        ["extra.compactos", "Сжать системные файлы (CompactOS)", "Экономит место на диске"],
        ["extra.imgcache", "Увеличить кэш изображений", "Увеличивает кэш эскизов проводника"],
        ["extra.ttl", "Скрыть раздачу интернета (TTL)", "Скрывает расход трафика от мобильного оператора"],
        ["extra.oobe", "Убрать экран «Настройка Windows»", "Отключает предложение завершить настройку при загрузке"],
        ["extra.stickykeys", "Отключить залипание клавиш", "Отключает уведомление и залипание Shift"],
        ["extra.temp", "Перенести TEMP в корень диска", "Переносит временные файлы в C:\\TEMP"],
        ["extra.csrss", "Повысить приоритет подсистемы окон", "Приоритет CSRSS для отзывчивости интерфейса"],
        ["extra.edge", "Ограничить активность Edge", "Меньше фоновых процессов Edge"],
        ["extra.wu", "Отключить автообновление Windows", "Останавливает автоматическую установку обновлений"],
        ["extra.bufferbloat", "Снизить буферизацию сети", "Меньше задержка при загруженном канале"],
        ["extra.dwm", "Понизить приоритет анимации окон (DWM)", "Освобождает ресурсы для активной задачи"],
        ["extra.drivers", "Не искать драйверы в Windows Update", "Драйверы ставятся только вручную"],
        ["extra.bgapps", "Отключить фоновые приложения", "Фоновые приложения не запускаются в фоне"],
        ["extra.searchweb", "Поиск без интернета и Copilot", "Локальный поиск без веб-результатов"],
        ["extra.maintenance", "Отключить обслуживание Windows", "Останавливает фоновое обслуживание"],
        ["extra.restore", "Отключить точки восстановления", "Отключает создание точек восстановления"],
        ["extra.nagle", "Отключить задержку отправки пакетов (Nagle)", "Снижает задержку в сетевых играх"],
        ["extra.appcompat", "Отключить помощник совместимости", "Убирает проверки совместимости программ"],
        ["extra.kernellatency", "Низкая задержка ядра (не проверено)", "Экспериментально: меняет обработку DPC и прерываний"],
        ["extra.sleepstudy", "Отключить статистику сна (SleepStudy)", "Не собирает диагностику сна"],
        ["extra.telemetry", "Отключить службы телеметрии", "Меньше фоновых служб и сетевой активности"],
        ["extra.widgets", "Отключить виджеты", "Убирает панель виджетов Windows 11"],
        ["priv.wer", "Отключить отчёты об ошибках", "Windows Error Reporting не собирает дампы"],
        ["priv.findmy", "Отключить «Найти моё устройство»", "Устройство нельзя найти через учётную запись Microsoft"],
        ["priv.activity", "Отключить историю действий", "Не публикует и не синхронизирует историю действий"],
        ["priv.deliveryopt", "Отключить P2P в обновлениях", "Delivery Optimization не раздаёт обновления другим ПК"],
        ["sys.webdav", "Лимит WebDAV 4 ГБ", "Снимает ограничение 50 МБ для WebDAV-дисков"],
        ["sys.longpaths", "Длинные пути (>260 символов)", "Включает LongPathsEnabled"],
        ["sys.verbose", "Подробные сообщения при загрузке", "Видно, что именно делает Windows при загрузке"]
    ];

    const DOWNLOADS = [
        "1. Notepad++", "2. Msi Afterburner", "3. 7-Zip", "4. DirectX", "5. C++ Redists pack",
        "6. Steam", "7. ShareX", "8. Telegram", "9. Discord", "10. OBS", "11. K-Lite Codec Pack",
        "12. qBitTorrent", "13. HWINFO64", "14. Google Chrome", "15. Cent Browser", "16. WizTree",
        "17. RustDesk", "18. FastStone Image Viewer", "19. AMD Auto-Detect Drivers"
    ];

    const APPS = [
        "Calculator", "Microsoft.ApplicationCompatibilityEnhancements", "Microsoft.AV1VideoExtension",
        "Microsoft.AVCEncoderVideoExtension", "Microsoft.BingSearch", "Microsoft.HEIFImageExtension",
        "Microsoft.HEVCVideoExtension", "Microsoft.MicrosoftEdge.Stable", "Microsoft.MPEG2VideoExtension",
        "Microsoft.RawImageExtension", "Microsoft.ScreenSketch", "Microsoft.StorePurchaseApp",
        "Microsoft.UI.Xaml.2.8", "Microsoft.VCLibs.140.00", "Microsoft.VP9VideoExtensions",
        "Microsoft.WebMediaExtensions", "Microsoft.WebpImageExtension", "Microsoft.WindowsCalculator",
        "Microsoft.WindowsNotepad", "Microsoft.WindowsStore", "Microsoft.Winget.Source",
        "Microsoft.XboxGameOverlay", "Microsoft.YourPhone"
    ];

    const CLEANUP_GROUPS = [
        { name: "Windows", items: [
            { id: "wintemp", name: "Временные файлы Windows", size: 2 * 1024 * 1024, safe: true },
            { id: "winsxs", name: "Компоненты WinSxS (DISM ResetBase)", size: null, safe: false }
        ] },
        { name: "Временные файлы", items: [
            { id: "temp", name: "Временные файлы пользователя", size: 4 * 1024, safe: true },
            { id: "recycle", name: "Корзина", size: 0, safe: true }
        ] },
        { name: "Кэш шейдеров", items: [
            { id: "directx", name: "DirectX", size: 120 * 1024, safe: true }
        ] }
    ];
    const CLEANUP_DEFAULT = CLEANUP_GROUPS.map((g) => ({ name: g.name, items: g.items.map((it) => Object.assign({}, it)) }));

    const STARTUP_TASKS = [
        { id: "oneDrive", name: "OneDrive Standalone Update Task", enabled: true },
        { id: "edgeUpdate", name: "MicrosoftEdgeUpdateTaskMachineCore", enabled: true },
        { id: "googleUpdate", name: "GoogleUpdateTaskMachineUA", enabled: false },
        { id: "adobeUpdate", name: "Adobe Acrobat Update Task", enabled: false }
    ];

    const PC_SECTIONS = [
        { title: "ПРОЦЕССОР", lines: ["AMD Ryzen 7 7800X3D", "8 ядер / 16 потоков · 4.2 GHz · L3 96 МБ", "Виртуализация: включена"] },
        { title: "ПАМЯТЬ", lines: ["32 ГБ · 2 планки DDR5-6000", "Занято: 11,4 ГБ из 32 ГБ (36 %)"] },
        { title: "МАТЕРИНСКАЯ ПЛАТА / BIOS", lines: ["B650M AORUS ELITE AX · BIOS F22", "UEFI · Secure Boot: включён · TPM 2.0"] },
        { title: "ВИДЕО", lines: ["NVIDIA GeForce RTX 4070 · драйвер 566.36", "Экран: 2560×1440 @ 165 Hz"] },
        { title: "НАКОПИТЕЛИ", lines: ["Samsung 990 EVO 1 TB (SSD) · 932 ГБ", "C: свободно 612 ГБ из 932 ГБ"] },
        { title: "СИСТЕМА", lines: ["Windows 11 Pro 24H2 (Build 26100.2605)", "Время работы: 3 ч 12 мин"] }
    ];

    const LOG_TEST_LINES = [
        { t: "15:17:18.902", lvl: "WARN", cat: "Tweak:main.pagefile", msg: "файл подкачки не изменён: недостаточно прав" },
        { t: "15:17:18.955", lvl: "WARN", cat: "Tweak:gpu.gamebar", msg: "ключ GameBar не найден, пропущено" },
        { t: "15:17:19.012", lvl: "WARN", cat: "Tweak:main.mpo", msg: "перезагрузка нужна для применения" },
        { t: "15:17:19.120", lvl: "ERROR", cat: "Tweak:gpu.hags", msg: "ошибка проверки: нет доступа к разделу" },
        { t: "15:17:19.206", lvl: "DEBUG", cat: "UI", msg: "detect=NotApplied за 12 мс" },
        { t: "15:17:19.250", lvl: "DEBUG", cat: "Startup", msg: "InitializeComponent: 46 мс" },
        { t: "15:17:19.388", lvl: "INFO", cat: "Tweak:main.dwminput", msg: "DwmInputUsesIoCompletionPort был применён" },
        { t: "15:17:19.388", lvl: "INFO", cat: "Tweak:main.powerlatency", msg: "Power\\ExitLatency был применён" },
        { t: "15:17:19.391", lvl: "INFO", cat: "Tweak:extra.edge", msg: "Edge был применён" },
        { t: "15:17:19.391", lvl: "INFO", cat: "Tweak:pro.windowsupdate", msg: "WindowsUpdate\\AU был применён" },
        { t: "15:17:19.401", lvl: "INFO", cat: "Tweak:main.startupdelay", msg: "задержка автозапуска убрана" },
        { t: "15:17:19.404", lvl: "INFO", cat: "Tweak:main.mmcss", msg: "приоритет мультимедиа включён" },
        { t: "15:17:19.415", lvl: "INFO", cat: "Tweak:main.kbqueue", msg: "буфер ввода уменьшен" },
        { t: "15:17:19.423", lvl: "INFO", cat: "Tweak:ui.cleancontext", msg: "контекстное меню очищено" },
        { t: "15:17:19.423", lvl: "INFO", cat: "Tweak:ui.shortcutsuffix", msg: "приписка у ярлыков убрана" },
        { t: "15:17:19.430", lvl: "INFO", cat: "Tweak:gpu.gamebar", msg: "окно Game Bar отключено" },
        { t: "15:17:19.430", lvl: "INFO", cat: "Tweak:gpu.flipmodel", msg: "flip-model для оконных игр включён" },
        { t: "15:17:19.441", lvl: "INFO", cat: "Tweak:extra.driversearch", msg: "драйверы из Центра обновления отключены" },
        { t: "15:17:19.441", lvl: "INFO", cat: "Tweak:extra.backgroundapps", msg: "фоновые приложения отключены" },
        { t: "15:17:19.446", lvl: "INFO", cat: "Tweak:extra.searchweb", msg: "поиск без интернета и Copilot" },
        { t: "15:17:19.446", lvl: "INFO", cat: "Tweak:extra.maintenance", msg: "обслуживание отключено" },
        { t: "15:17:19.446", lvl: "INFO", cat: "Tweak:extra.sysrestore", msg: "точки восстановления отключены" },
        { t: "15:17:19.447", lvl: "INFO", cat: "Tweak:extra.nagle", msg: "Nagle отключён" },
        { t: "15:17:19.447", lvl: "INFO", cat: "Tweak:main.dpc", msg: "обработка прерываний ускорена" },
        { t: "15:17:19.447", lvl: "INFO", cat: "Tweak:ui.mica", msg: "прозрачный проводник включён" }
    ];

    const state = {
        screen: 0,
        logOpen: false,
        logFrom: 1,
        logFocus: null,
        cleanup: CLEANUP_DEFAULT.map((g) => ({ name: g.name, items: g.items.map((it) => Object.assign({}, it)) })),
        cleanupChecked: new Set(),
        startupVisible: false,
        appsRemoved: new Set(),
        betaChannel: true,
        logFilter: "INFO",
        logSearch: "",
        logFollow: false,
        logLines: LOG_TEST_LINES.map((l) => Object.assign({}, l)),
        logToastTimer: 0,
        animations: true
    };

    function ping(kind) {
        if (autoMuted) return;
        if (window.WotboSound && typeof window.WotboSound.chime === "function") {
            try { window.WotboSound.chime(kind || "tap"); } catch (e) {}
        }
    }

    /* Auto demo: the hero mockup shows tabs, checkboxes, apply and rollback by itself,
       hands control over on any interaction and takes over again after a pause. */
    const AUTO_START_MS = 2400;
    const AUTO_IDLE_MS = 4500;
    const AUTO_MOVE_MS = 220;
    const AUTO_SCREENS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const AUTO_TEXT = {
        ru: {
            auto: "Демо · нажмите",
            user: "Управление у вас",
            idle: "Живой макет"
        },
        en: {
            auto: "Demo · click to try",
            user: "You're in control",
            idle: "Live preview"
        }
    };
    const reducedMq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    const auto = {
        enabled: true,
        reduced: !!(reducedMq && reducedMq.matches),
        owner: reducedMq && reducedMq.matches ? "user" : "auto",
        job: 0,
        steps: 0,
        lastAction: "",
        tabCount: 0,
        visits: {},
        timer: 0,
        moveTimer: 0,
        resumeTimer: 0,
        cursorTimer: 0,
        lastUser: 0,
        inView: true
    };
    let autoActing = false;
    let autoMuted = false;

    /* ------------------------------------------------------------------ */
    /* Markup builders                                                     */
    /* ------------------------------------------------------------------ */
    function checkbox(id, text, opts) {
        opts = opts || {};
        const extra = opts.cls || "";
        const data = opts.data || "";
        const checked = opts.checked ? " checked" : "";
        const title = opts.tip ? ' title="' + esc(opts.tip) + '"' : "";
        return '<label class="ws-choice ' + extra + '"' + title + '>' +
            '<span class="ws-box"><input class="ws-cb ' + (opts.cbClass || "") + '" type="checkbox"' +
            (id ? ' id="' + esc(id) + '"' : "") + (data ? " " + data : "") + checked +
            ' aria-label="' + esc(text) + '">' + CHECK_SVG + '</span>' +
            '<span class="ws-rowtext">' + textHTML(text) + '</span></label>';
    }

    function textHTML(text) {
        return esc(text).replace(/\n/g, "<br>");
    }

    function tweakRow(id, text, opts) {
        opts = opts || {};
        const tip = opts.tip || (text.replace(/\n/g, " ") + " — настройка WOTBO. В демо-макете система не меняется.");
        return '<div class="ws-row' + (opts.two ? " ws-row--two" : "") + '" data-tweak-row="' + esc(id) + '">' +
            '<span class="ws-arrowslot"><button class="ws-arrow" type="button" data-rollback="' + esc(id) +
            '" aria-label="Откатить: ' + esc(text.replace(/\n/g, " ")) + '" title="Откатить изменение" hidden>' +
            UNDO_SVG + '</button></span>' +
            checkbox("", text, { cbClass: "ws-tweak", data: 'data-tweak="' + esc(id) + '"', tip: tip }) +
            '</div>';
    }

    function twRow(row) {
        return tweakRow(row[0], row[1], { tip: row[2], two: row[1].indexOf("\n") >= 0 });
    }

    function linkRow(text, action) {
        return '<button class="ws-linkrow" type="button" data-action="' + esc(action) + '">' + esc(text) + '</button>';
    }

    function formattedSize(bytes) {
        if (bytes == null) return "";
        if (bytes <= 0) return "0 Б";
        if (bytes >= 1024 * 1024) return Math.round(bytes / (1024 * 1024)) + " МБ";
        if (bytes >= 1024) return Math.round(bytes / 1024) + " КБ";
        return bytes + " Б";
    }

    function cleanupTotal() {
        let total = 0;
        state.cleanup.forEach((g) => g.items.forEach((it) => { if (it.size) total += it.size; }));
        return total;
    }

    function cleanupHTML() {
        let html = "";
        state.cleanup.forEach((group) => {
            html += '<div class="ws-grouphead">' + esc(group.name) + '</div>';
            group.items.forEach((it) => {
                const label = it.size == null ? it.name : it.name + " — " + formattedSize(it.size);
                const checked = state.cleanupChecked.has(it.id) ? " checked" : "";
                const sizeAttr = it.size == null ? "" : ' data-bytes="' + it.size + '"';
                html += '<div class="ws-row ws-cleanrow" data-clean="' + esc(it.id) + '"' + sizeAttr + ' data-safe="' + (it.safe ? "1" : "0") + '">' +
                    '<label class="ws-choice"><span class="ws-box"><input class="ws-cb ws-clean-cb" type="checkbox" data-clean-cb="' +
                    esc(it.id) + '"' + checked + ' aria-label="' + esc(label) + '">' + CHECK_SVG + '</span>' +
                    '<span class="ws-rowtext">' + esc(label) + '</span></label></div>';
            });
        });
        return html;
    }

    function appsHTML() {
        return APPS.filter((name) => !state.appsRemoved.has(name)).map((name, i) => {
            const hue = (i * 47 + 195) % 360;
            return '<label class="ws-approw" title="' + esc(name) + '">' +
                '<span class="ws-choice"><span class="ws-box"><input class="ws-cb ws-appcb" type="checkbox" data-app="' +
                esc(name) + '" aria-label="' + esc(name) + '">' + CHECK_SVG + '</span></span>' +
                '<span class="ws-appico" style="--h:' + hue + '" aria-hidden="true"></span>' +
                '<span class="ws-approw__name">' + esc(name) + '</span></label>';
        }).join("");
    }

    function settingsRow(id, text, top, checked) {
        return '<div class="ws-settings__row" style="top:calc(' + top + ' * var(--u))">' +
            checkbox(id, text, { cbClass: "ws-opt", checked: checked }) + '</div>';
    }

    const screensHTML =
        /* 0: welcome */
        '<div class="ws-welcome is-active" data-panel="0">' +
            '<p class="ws-welcome__text">WOTBO - утилита для настройки Windows. Выберите необходимую вкладку, отметьте твики на ней и нажмите применить</p>' +
        '</div>' +
        /* 1: main */
        '<div class="ws-screen" data-panel="1">' + MAIN_ROWS.slice(0, -1).map(twRow).join("") +
            linkRow("Режим MSI", "main.msi") + '</div>' +
        /* 2: interface */
        '<div class="ws-screen" data-panel="2">' + UI_ROWS.map(twRow).join("") + '</div>' +
        /* 3: GPU */
        '<div class="ws-screen" data-panel="3">' +
            GPU_LINKS.map((l) => linkRow(l[0], l[1])).join("") +
            GPU_ROWS.map(twRow).join("") +
        '</div>' +
        /* 4: extra */
        '<div class="ws-screen" data-panel="4">' +
            EXTRA_ROWS.map(twRow).join("") +
            linkRow("Активировать Windows", "extra.activate") +
        '</div>' +
        /* 5: apps */
        '<div class="ws-screen ws-screen--list" data-panel="5">' +
            '<div class="ws-listtitle">Установленные приложения</div>' +
            '<div class="ws-listbody" id="ws-apps-list">' + appsHTML() + '</div>' +
            '<div class="ws-liststatus" id="ws-apps-status">Приложений: ' + APPS.length + '</div>' +
            '<div class="ws-listbtns">' +
                '<button class="ws-btn" type="button" data-action="apps-refresh">Обновить</button>' +
                '<button class="ws-btn ws-btn--primary" type="button" id="ws-apps-remove" data-action="apps-remove" disabled>Удалить</button>' +
            '</div>' +
        '</div>' +
        /* 6: cleanup */
        '<div class="ws-screen ws-screen--list" data-panel="6">' +
            '<div class="ws-listtitle">Глубокая очистка</div>' +
            '<div class="ws-listbody" id="ws-cleanup-list">' + cleanupHTML() + '</div>' +
            '<div class="ws-liststatus" id="ws-cleanup-status">Всего можно освободить: 2 МБ</div>' +
            '<div class="ws-listbtns">' +
                '<button class="ws-btn" type="button" data-action="cleanup-refresh">Обновить</button>' +
                '<button class="ws-btn ws-btn--primary" type="button" id="ws-clean-btn" data-action="cleanup-clean" disabled>Очистить</button>' +
                '<button class="ws-btn ws-btn--select" type="button" id="ws-clean-safe" data-action="cleanup-safe">Безопасные</button>' +
            '</div>' +
        '</div>' +
        /* 7: startup */
        '<div class="ws-screen ws-screen--list" data-panel="7">' +
            '<div class="ws-listtitle">Автозагрузка</div>' +
            '<div class="ws-listbody ws-listbody--tall" id="ws-startup-list">' +
                '<button class="ws-dlrow ws-startup-link" type="button" id="ws-startup-toggle" data-action="startup-tasks">Показать задачи из планировщика задач</button>' +
            '</div>' +
            '<div class="ws-liststatus ws-liststatus--tall" id="ws-startup-status">Записей: 0, включено: 0</div>' +
        '</div>' +
        /* 8: downloads */
        '<div class="ws-screen ws-screen--downloads" data-panel="8">' +
            DOWNLOADS.map((name) => '<button class="ws-dlrow" type="button" data-download="' + esc(name) + '">' + esc(name) + '</button>').join("") +
        '</div>' +
        /* 9: PC info */
        '<div class="ws-screen" data-panel="9">' +
            '<div class="ws-pcinfo-wrap">' +
                PC_SECTIONS.map((sec) => '<div class="ws-pcsec"><h4>' + esc(sec.title) + '</h4>' +
                    sec.lines.map((line) => '<p>' + esc(line) + '</p>').join("") + '</div>').join("") +
                '<button class="ws-pclink" type="button" data-action="pc-copy">Скопировать в буфер</button>' +
            '</div>' +
        '</div>' +
        /* 10: settings */
        '<div class="ws-screen ws-screen--settings" data-panel="10">' +
            '<div class="ws-settings">' +
                '<div class="ws-settings__title">Настройки WOTBO</div>' +
                settingsRow("opt.anim", "Анимации интерфейса", 30, true) +
                settingsRow("opt.tips", "Показывать описание твика при наведении", 50, true) +
                settingsRow("opt.tweaktips", "Показывать подсказки о применённых твиках", 70, false) +
                settingsRow("opt.remember", "Запоминать последнюю вкладку", 90, false) +
                '<div class="ws-settings__head" style="top:calc(120 * var(--u))">Журнал</div>' +
                '<button class="ws-btn ws-btn--primary ws-settings__btn ws-settings__btn--wide" type="button" data-action="open-log" style="top:calc(140 * var(--u))">Открыть журнал</button>' +
                '<div class="ws-settings__label" id="ws-logsize" style="top:calc(170 * var(--u))">Максимальный размер журнала: 5 МБ</div>' +
                '<input class="ws-range" id="ws-logrange" type="range" min="1" max="50" step="1" value="5" aria-label="Максимальный размер журнала" style="--fill:8.2%">' +
                '<div class="ws-settings__head" style="top:calc(216 * var(--u))">Обновления</div>' +
                '<button class="ws-btn ws-settings__btn ws-settings__toggle" type="button" id="ws-chan-stable" data-action="channel-stable" aria-pressed="false" style="top:calc(236 * var(--u))">Стабильный</button>' +
                '<button class="ws-btn ws-settings__btn ws-settings__toggle ws-settings__toggle--beta" type="button" id="ws-chan-beta" data-action="channel-beta" aria-pressed="true" style="top:calc(236 * var(--u))">Beta</button>' +
                '<button class="ws-btn ws-btn--primary ws-settings__btn" type="button" id="ws-beta-update" data-action="beta-update" style="top:calc(266 * var(--u))">Обновить beta версию</button>' +
                '<div class="ws-settings__head" style="top:calc(302 * var(--u))">Интерфейс</div>' +
                '<div class="ws-settings__label" style="top:calc(320 * var(--u))">Масштаб интерфейса:</div>' +
                '<div class="ws-settings__muted" id="ws-scaleinfo" style="top:calc(336 * var(--u))">Windows 150% × 100% = 150%</div>' +
                '<button class="ws-btn ws-settings__btn ws-settings__scale" type="button" data-action="scale" data-scale="100" aria-pressed="true" style="top:calc(356 * var(--u))">150%</button>' +
                '<button class="ws-btn ws-settings__btn ws-settings__scale" type="button" data-action="scale" data-scale="110" aria-pressed="false" style="left:calc(82 * var(--u));top:calc(356 * var(--u))">165%</button>' +
                '<button class="ws-btn ws-settings__btn ws-settings__scale" type="button" data-action="scale" data-scale="125" aria-pressed="false" style="left:calc(144 * var(--u));top:calc(356 * var(--u))">188%</button>' +
                '<button class="ws-btn ws-settings__btn ws-settings__scale" type="button" data-action="scale" data-scale="150" aria-pressed="false" style="left:calc(206 * var(--u));top:calc(356 * var(--u))">225%</button>' +
            '</div>' +
        '</div>';

    root.innerHTML =
        '<div class="ws" data-screen="0">' +
            '<div class="ws__head">' +
                '<div class="ws__brand">' +
                    '<img class="ws__logo" src="assets/wotbo-icon.png" width="20" height="20" alt="">' +
                    '<span class="ws__title">Windows optimization tool by oixro</span>' +
                '</div>' +
                '<button class="ws__themebtn" type="button" data-action="theme" aria-label="Переключить тему сайта и окна" title="Тема: как на сайте">' + THEME_ICON_MOON + THEME_ICON_SUN + THEME_ICON_AUTO + '</button>' +
                '<button class="ws__close" type="button" data-action="close" aria-label="Закрыть окно (демо)" title="Закрыть (демо)">' + CLOSE_SVG + '</button>' +
            '</div>' +
            '<nav class="ws__nav" aria-label="Разделы WOTBO">' +
                NAV.map((item) => item.href
                    ? '<a class="ws__navlink" href="' + item.href + '" target="_blank" rel="noopener noreferrer"><span>' + esc(item.num) + '</span></a>'
                    : '<button class="ws__navbtn" type="button" data-go="' + item.go + '"><span>' + esc(item.num) + '</span></button>').join("") +
            '</nav>' +
            '<div class="ws__panels" id="ws-panels">' + screensHTML + '</div>' +
            '<button class="ws-btn ws-btn--primary ws__apply" id="ws-apply" type="button">Применить</button>' +
            '<div class="ws__winver">Windows 11 24H2 Build:26100</div>' +
            '<div class="ws__ver">2.34.4</div>' +
            '<div class="ws__toast" id="ws-toast" role="status" aria-live="polite"></div>' +
            '<span class="ws__autocursor" id="ws-autocursor" aria-hidden="true"></span>' +
        '</div>';

    const win = root.querySelector(".ws");
    const panels = root.querySelector("#ws-panels");
    const toastEl = root.querySelector("#ws-toast");
    const applyBtn = root.querySelector("#ws-apply");
    const demoEl = document.getElementById("ws-demo");
    const demoText = document.getElementById("ws-demo-text");
    const cursorEl = root.querySelector("#ws-autocursor");
    let toastTimer = 0;

    function toast(text, ms) {
        if (!text) return;
        toastEl.textContent = text;
        toastEl.classList.add("is-on");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), ms || 2600);
    }

    function logToast(text) {
        const el = logEl.querySelector("#ws-log-toast");
        if (!el) return;
        el.textContent = text;
        el.classList.add("is-on");
        clearTimeout(state.logToastTimer);
        state.logToastTimer = setTimeout(() => el.classList.remove("is-on"), 2400);
    }

    function copyText(text, okMsg, failMsg) {
        const done = (ok) => logToast(ok ? okMsg : failMsg);
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => done(true)).catch(() => fallbackCopy(text, done));
            return;
        }
        fallbackCopy(text, done);
    }

    function fallbackCopy(text, done) {
        try {
            const area = document.createElement("textarea");
            area.value = text;
            area.setAttribute("readonly", "");
            area.style.position = "fixed";
            area.style.opacity = "0";
            document.body.appendChild(area);
            area.select();
            const ok = document.execCommand("copy");
            area.remove();
            done(ok);
        } catch (e) {
            done(false);
        }
    }

    /* ------------------------------------------------------------------ */
    /* Screen switching                                                    */
    /* ------------------------------------------------------------------ */
    function syncNav(index) {
        const navIndex = index === 11 ? state.logFrom : index;
        root.querySelectorAll(".ws__navbtn").forEach((btn) => {
            btn.classList.toggle("is-active", Number(btn.dataset.go) === navIndex);
        });
    }

    function revealItems(screen) {
        const list = screen.querySelector(".ws-listbody");
        if (list) {
            return Array.from(screen.children).filter((el) => el !== list).concat(Array.from(list.children));
        }
        const settings = screen.querySelector(".ws-settings");
        if (settings) return Array.from(settings.children);
        const pcinfo = screen.querySelector(".ws-pcinfo-wrap");
        if (pcinfo) return Array.from(pcinfo.children);
        return Array.from(screen.children);
    }

    // Same idea as UI/PanelReveal.cs: rows appear one after another, sliding 10 px from the left
    // with a 180 ms fade and a quadratic ease-out; only rows visible in the panel take part.
    function playReveal(screen) {
        if (!state.animations || !screen) return;
        if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        if (typeof Element === "undefined" || typeof Element.prototype.animate !== "function") return;
        const panelRect = panels.getBoundingClientRect();
        const rows = revealItems(screen)
            .filter((el) => el.nodeType === 1 && !el.hidden && el.getClientRects().length)
            .filter((el) => {
                const r = el.getBoundingClientRect();
                return r.bottom > panelRect.top + 1 && r.top < panelRect.bottom - 1;
            })
            .sort((a, b) => {
                const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
                return ra.top - rb.top || ra.left - rb.left;
            });
        if (!rows.length) return;
        const n = rows.length;
        const stagger = n > 1 ? Math.min(18, Math.max(6, 280 / (n - 1))) : 0;
        const slide = 10 * (win.getBoundingClientRect().width / 390);
        rows.forEach((el, idx) => {
            el.getAnimations().forEach((a) => a.cancel());
            el.animate([
                { opacity: 0, transform: "translateX(" + slide.toFixed(2) + "px)" },
                { opacity: 1, transform: "translateX(0)" }
            ], {
                duration: 180,
                delay: idx * stagger,
                easing: "cubic-bezier(0.333, 0.667, 0.667, 1)",
                fill: "backwards"
            });
        });
    }

    function showScreen(index, opts) {
        opts = opts || {};
        const prev = state.screen;
        state.screen = index;
        win.dataset.screen = String(index);
        root.querySelectorAll(".ws__panels [data-panel]").forEach((panel) => {
            panel.classList.toggle("is-active", Number(panel.dataset.panel) === index);
        });
        syncNav(index);
        panels.scrollTop = 0;
        if (!opts.noAnim && index !== prev && index !== 0) {
            const active = panels.querySelector(".ws-screen.is-active");
            if (active) playReveal(active);
        }
    }

    function requestScreen(index, opts) {
        opts = opts || {};
        index = Math.max(0, Math.min(11, Number(index) || 0));
        if (index === 11) {
            openLog();
        } else {
            closeLog({ silent: true });
            showScreen(index);
        }
        if (!opts.fromApp) {
            root.dispatchEvent(new CustomEvent("wotbo:screen", { detail: { index: index }, bubbles: true }));
        }
    }

    function go(index, opts) {
        opts = opts || {};
        index = Math.max(0, Math.min(11, Number(index) || 0));
        if (index === 11) {
            openLog();
        } else {
            closeLog({ silent: true, keepScreen: true });
            showScreen(index);
        }
    }

    /* ------------------------------------------------------------------ */
    /* Log window                                                          */
    /* ------------------------------------------------------------------ */
    const LEVELS = ["ERROR", "WARN", "INFO", "DEBUG", "TRACE"];

    function logCounts() {
        const counts = { ALL: state.logLines.length, ERROR: 0, WARN: 0, INFO: 0, DEBUG: 0, TRACE: 0 };
        state.logLines.forEach((line) => { counts[line.lvl] = (counts[line.lvl] || 0) + 1; });
        return counts;
    }

    function buildLogChips() {
        const wrap = logEl.querySelector("#ws-log-chips");
        const counts = logCounts();
        const chips = [{ id: "ALL", label: "Все" }].concat(LEVELS.map((lvl) => ({ id: lvl, label: lvl })));
        wrap.innerHTML = chips.map((chip) => {
            const count = counts[chip.id] || 0;
            const cls = "ws-log__chip" + (chip.id === "ALL" ? " ws-log__chip--all" : "");
            return '<button class="' + cls + '" type="button" data-level="' + chip.id + '" aria-pressed="' +
                (state.logFilter === chip.id ? "true" : "false") + '">' +
                esc(chip.label.toUpperCase()) + " " + count + '</button>';
        }).join("");
    }

    function logFiltered() {
        const query = state.logSearch.trim().toLowerCase();
        return state.logLines.filter((line) => {
            if (state.logFilter !== "ALL" && line.lvl !== state.logFilter) return false;
            if (!query) return true;
            return (line.t + " " + line.lvl + " " + line.cat + " " + line.msg).toLowerCase().indexOf(query) >= 0;
        });
    }

    function renderLogRows() {
        const list = logEl.querySelector("#ws-log-list");
        const rows = logFiltered();
        logEl.querySelector("#ws-log-shown").textContent = "Показано " + rows.length + " из " + state.logLines.length;
        logEl.querySelector("#ws-log-follow").textContent = state.logFollow ? "Автопрокрутка включена" : "Автопрокрутка остановлена";
        if (!rows.length) {
            list.innerHTML = '<div class="ws-log__empty">Ничего не найдено</div>';
        } else {
            list.innerHTML = rows.map((line, idx) => {
                return '<div class="ws-log__row' + (idx === 0 ? " is-sel" : "") + '" data-log-row="' + idx + '">' +
                    '<span class="ws-log__t">' + esc(line.t) + '</span>' +
                    '<span class="ws-log__lvl ws-log__lvl--' + esc(line.lvl) + '">' + esc(line.lvl) + '</span>' +
                    '<span class="ws-log__cat">' + esc(line.cat) + '</span>' +
                    '<span class="ws-log__msg ws-log__msg--' + esc(line.lvl) + '">' + esc(line.msg) + '</span>' +
                    '</div>';
            }).join("");
        }
        if (state.logFollow) list.scrollTop = list.scrollHeight;
    }

    function openLog() {
        if (state.logOpen) return;
        if (state.screen !== 11) state.logFrom = state.screen;
        state.screen = 11;
        state.logOpen = true;
        state.logFocus = document.activeElement;
        win.dataset.screen = "11";
        syncNav(11);
        logEl.hidden = false;
        const search = logEl.querySelector("#ws-log-search");
        if (search) search.value = state.logSearch;
        buildLogChips();
        renderLogRows();
        const closeBtn = logEl.querySelector("#ws-log-close");
        if (closeBtn) closeBtn.focus({ preventScroll: true });
    }

    function closeLog(opts) {
        opts = opts || {};
        if (!state.logOpen) return;
        state.logOpen = false;
        logEl.hidden = true;
        if (opts.keepScreen) {
            state.screen = state.logFrom;
            return;
        }
        if (opts.silent) return;
        showScreen(state.logFrom, { noAnim: true });
        root.dispatchEvent(new CustomEvent("wotbo:screen", { detail: { index: state.logFrom }, bubbles: true }));
        if (state.logFocus && document.contains(state.logFocus) && typeof state.logFocus.focus === "function") {
            state.logFocus.focus({ preventScroll: true });
        }
    }

    function toggleLog() {
        if (state.logOpen) closeLog();
        else requestScreen(11);
    }

    function formatNow() {
        const d = new Date();
        const p = (n) => String(n).padStart(2, "0");
        return p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds()) + "." + String(d.getMilliseconds()).padStart(3, "0");
    }

    /* ------------------------------------------------------------------ */
    /* Apps / cleanup / startup / settings helpers                         */
    /* ------------------------------------------------------------------ */
    function updateAppsUI() {
        const count = root.querySelectorAll("#ws-apps-list .ws-approw").length;
        const status = root.querySelector("#ws-apps-status");
        if (status) status.textContent = "Приложений: " + count;
        const remove = root.querySelector("#ws-apps-remove");
        const any = root.querySelectorAll("#ws-apps-list .ws-appcb:checked").length > 0;
        if (remove) remove.disabled = !any;
    }

    function renderCleanup() {
        const list = root.querySelector("#ws-cleanup-list");
        if (!list) return;
        list.innerHTML = cleanupHTML();
        updateCleanupUI();
    }

    function updateCleanupUI() {
        const status = root.querySelector("#ws-cleanup-status");
        if (status) status.textContent = "Всего можно освободить: " + formattedSize(cleanupTotal());
        const any = root.querySelectorAll("#ws-cleanup-list .ws-clean-cb:checked").length > 0;
        const clean = root.querySelector("#ws-clean-btn");
        if (clean) clean.disabled = !any;
        const safe = root.querySelector("#ws-clean-safe");
        if (safe) safe.disabled = root.querySelectorAll("#ws-cleanup-list .ws-clean-cb").length === 0;
    }

    function startupStatus() {
        const rows = root.querySelectorAll("#ws-startup-list .ws-startup-cb");
        const enabled = root.querySelectorAll("#ws-startup-list .ws-startup-cb:checked").length;
        const status = root.querySelector("#ws-startup-status");
        if (status) status.textContent = "Записей: " + rows.length + ", включено: " + enabled;
    }

    function renderStartup() {
        const list = root.querySelector("#ws-startup-list");
        const toggle = root.querySelector("#ws-startup-toggle");
        if (!list || !toggle) return;
        list.querySelectorAll(".ws-startup-row").forEach((row) => row.remove());
        if (state.startupVisible) {
            toggle.textContent = "Скрыть задачи из планировщика задач";
            const frag = document.createElement("div");
            frag.innerHTML = STARTUP_TASKS.map((task) => {
                return '<div class="ws-row ws-startup-row">' +
                    checkbox("", task.name, { cbClass: "ws-startup-cb", data: 'data-startup="' + esc(task.id) + '"', checked: task.enabled }) +
                    '</div>';
            }).join("");
            while (frag.firstChild) list.appendChild(frag.firstChild);
        } else {
            toggle.textContent = "Показать задачи из планировщика задач";
        }
        startupStatus();
    }

    function updateRangeFill() {
        const range = root.querySelector("#ws-logrange");
        if (!range) return;
        const min = Number(range.min), max = Number(range.max), value = Number(range.value);
        const pct = ((value - min) / (max - min)) * 100;
        range.style.setProperty("--fill", pct.toFixed(1) + "%");
    }

    /* ------------------------------------------------------------------ */
    /* Events                                                              */
    /* ------------------------------------------------------------------ */
    root.addEventListener("click", (e) => {
        const target = e.target instanceof Element ? e.target : null;
        if (!target) return;

        const navBtn = target.closest(".ws__navbtn");
        if (navBtn) {
            requestScreen(Number(navBtn.dataset.go));
            ping("tap");
            return;
        }

        const roll = target.closest("[data-rollback]");
        if (roll) {
            const id = roll.dataset.rollback;
            const row = root.querySelector('[data-tweak-row="' + id + '"]');
            if (!row || !row.classList.contains("is-applied")) return;
            const input = row.querySelector(".ws-tweak");
            const text = row.querySelector(".ws-rowtext").textContent.trim();
            if (input) { input.disabled = false; input.checked = false; }
            row.classList.remove("is-applied");
            roll.hidden = true;
            state.logLines.push({ t: formatNow(), lvl: "INFO", cat: "Tweak:" + id, msg: "откат выполнен (демо)" });
            if (state.logOpen) buildLogChips();
            ping("low");
            toast("Демо: откат настройки «" + text + "» — снова доступна");
            return;
        }

        const actionEl = target.closest("[data-action]");
        if (actionEl) {
            const action = actionEl.dataset.action;
            if (action === "theme") {
                const themeBtn = document.getElementById("theme");
                if (themeBtn) themeBtn.click();
                return;
            }
            if (action === "close") {
                ping("low");
                toast("Это демо-макет: окно остаётся на сайте");
                return;
            }
            if (action === "open-log") {
                ping("open");
                requestScreen(11);
                return;
            }
            if (action === "main.msi") { toast("Демо: WOTBO открыл бы MSI_util_v3 и подсказку по режиму MSI"); return; }
            if (action === "gpu.nvclean") { toast("Демо: WOTBO открыл бы сайт NVCleanInstall"); return; }
            if (action === "gpu.ddu") { toast("Демо: WOTBO открыл бы страницу Display Driver Uninstaller"); return; }
            if (action === "gpu.inspector") { toast("Демо: WOTBO открыл бы настройку Nvidia Inspector"); return; }
            if (action === "extra.activate") { toast("Демо: активация Windows в макете не выполняется"); return; }
            if (action === "apps-refresh") {
                ping("tap");
                state.appsRemoved.clear();
                root.querySelector("#ws-apps-list").innerHTML = appsHTML();
                updateAppsUI();
                toast("Демо: список приложений обновлён");
                return;
            }
            if (action === "apps-remove") {
                const checked = Array.from(root.querySelectorAll("#ws-apps-list .ws-appcb:checked"));
                if (!checked.length) return;
                ping("tap");
                checked.forEach((cb) => state.appsRemoved.add(cb.dataset.app));
                root.querySelector("#ws-apps-list").innerHTML = appsHTML();
                updateAppsUI();
                toast("Демо: удалено приложений — " + checked.length + " (система не меняется)");
                return;
            }
            if (action === "cleanup-refresh") {
                ping("tap");
                state.cleanup = CLEANUP_DEFAULT.map((g) => ({ name: g.name, items: g.items.map((it) => Object.assign({}, it)) }));
                state.cleanupChecked.clear();
                renderCleanup();
                toast("Демо: размеры пересчитаны заново");
                return;
            }
            if (action === "cleanup-safe") {
                ping("tap");
                state.cleanupChecked.clear();
                state.cleanup.forEach((g) => g.items.forEach((it) => { if (it.safe) state.cleanupChecked.add(it.id); }));
                renderCleanup();
                return;
            }
            if (action === "cleanup-clean") {
                ping("high");
                let freed = 0;
                state.cleanup.forEach((g) => g.items.forEach((it) => {
                    if (it.size && state.cleanupChecked.has(it.id)) {
                        freed += it.size;
                        it.size = 0;
                    }
                }));
                state.cleanupChecked.clear();
                renderCleanup();
                toast("Демо: очищено — " + formattedSize(freed) + " (файлы не удалялись)");
                return;
            }
            if (action === "startup-tasks") {
                ping("tap");
                state.startupVisible = !state.startupVisible;
                renderStartup();
                return;
            }
            if (action === "channel-stable" || action === "channel-beta") {
                ping("tap");
                state.betaChannel = action === "channel-beta";
                root.querySelector("#ws-chan-stable").setAttribute("aria-pressed", String(!state.betaChannel));
                root.querySelector("#ws-chan-beta").setAttribute("aria-pressed", String(state.betaChannel));
                root.querySelector("#ws-beta-update").textContent = state.betaChannel ? "Обновить beta версию" : "Обновиться до beta версии";
                return;
            }
            if (action === "beta-update") {
                ping("tap");
                toast("Демо: загрузка beta-сборки не выполняется");
                return;
            }
            if (action === "scale") {
                ping("tap");
                root.querySelectorAll('[data-action="scale"]').forEach((btn) => {
                    btn.setAttribute("aria-pressed", String(btn === actionEl));
                });
                const percent = Number(actionEl.dataset.scale);
                const effective = Math.round(150 * percent / 100);
                root.querySelector("#ws-scaleinfo").textContent = "Windows 150% × " + percent + "% = " + effective + "%";
                return;
            }
            if (action === "pc-copy") {
                const text = "WOTBO · отчёт о ПК\n" + PC_SECTIONS.map((sec) => sec.title + "\n" + sec.lines.join("\n")).join("\n\n") + "\n\nWindows 11 24H2 · WOTBO 2.34.4";
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(text).then(() => toast("Отчёт о ПК скопирован (демо)")).catch(() => toast("Отчёт о ПК готов (демо)"));
                } else {
                    toast("Отчёт о ПК готов (демо)");
                }
                return;
            }
        }

        const dl = target.closest("[data-download]");
        if (dl) {
            ping("tap");
            const name = dl.dataset.download.replace(/^\d+\.\s*/, "");
            toast("Демо: WOTBO открыл бы загрузку «" + name + "»");
            return;
        }
    });

    root.addEventListener("change", (e) => {
        const t = e.target;
        if (!(t instanceof HTMLInputElement)) return;
        if (t.id === "opt.anim") {
            state.animations = t.checked;
            win.classList.toggle("ws--noanim", !t.checked);
            ping("tap");
            return;
        }
        if (t.classList.contains("ws-tweak") && t.disabled) return;
        if (t.classList.contains("ws-cb")) ping("tap");
        if (t.classList.contains("ws-clean-cb")) {
            if (t.checked) state.cleanupChecked.add(t.dataset.cleanCb);
            else state.cleanupChecked.delete(t.dataset.cleanCb);
            updateCleanupUI();
        } else if (t.classList.contains("ws-appcb")) {
            updateAppsUI();
        } else if (t.classList.contains("ws-startup-cb")) {
            startupStatus();
        }
    });

    root.addEventListener("input", (e) => {
        const t = e.target;
        if (!(t instanceof HTMLInputElement)) return;
        if (t.id === "ws-logrange") {
            const value = Number(t.value);
            const label = root.querySelector("#ws-logsize");
            if (label) label.textContent = "Максимальный размер журнала: " + value + " МБ";
            updateRangeFill();
        }
    });

    applyBtn.addEventListener("click", () => {
        if (applyBtn.disabled) return;
        const checked = Array.from(root.querySelectorAll(".ws-tweak:checked"))
            .filter((cb) => !cb.disabled && !cb.closest(".ws-row.is-applied"));
        if (!checked.length) {
            ping("low");
            toast("Отметьте настройки, затем нажмите «Применить»");
            return;
        }
        applyBtn.disabled = true;
        applyBtn.textContent = "Применяю…";
        ping("tap");
        setTimeout(() => {
            checked.forEach((cb) => {
                const row = cb.closest("[data-tweak-row]");
                // As in TweakUiBinder.Apply: the box clears, becomes disabled (grey row) and the rollback arrow appears.
                cb.checked = false;
                cb.disabled = true;
                if (row) {
                    row.classList.add("is-applied");
                    row.setAttribute("data-applied", "true");
                    const arrow = row.querySelector(".ws-arrow");
                    if (arrow) arrow.hidden = false;
                }
                state.logLines.push({
                    t: formatNow(), lvl: "INFO", cat: "Tweak:" + cb.dataset.tweak,
                    msg: cb.dataset.tweak + " применён (демо)"
                });
            });
            if (state.logOpen) buildLogChips();
            applyBtn.disabled = false;
            applyBtn.textContent = "Применить";
            ping("high");
            toast("Демо: применено настроек — " + checked.length + ". Система не меняется.");
        }, 520);
    });

    /* Log window events */
    logEl.addEventListener("click", (e) => {
        const target = e.target instanceof Element ? e.target : null;
        if (!target) return;
        if (target === logEl) { closeLog(); return; }
        if (target.closest("#ws-log-close")) { ping("tap"); closeLog(); return; }
        if (target.closest("#ws-log-pin")) {
            ping("tap");
            const pin = logEl.querySelector("#ws-log-pin");
            const next = pin.getAttribute("aria-pressed") !== "true";
            pin.setAttribute("aria-pressed", String(next));
            pin.setAttribute("aria-label", next ? "Открепить от других окон" : "Закрепить поверх других окон");
            logToast(next ? "Демо: журнал закреплён поверх других окон" : "Демо: закрепление снято");
            return;
        }
        const chip = target.closest("[data-level]");
        if (chip) {
            state.logFilter = chip.dataset.level;
            buildLogChips();
            renderLogRows();
            return;
        }
        if (target.closest("#ws-log-open")) { logToast("Демо: в приложении откроется файл wotbo.log"); return; }
        if (target.closest("#ws-log-copy")) {
            const lines = logFiltered();
            if (!lines.length) { logToast("Нечего копировать"); return; }
            const text = lines.map((l) => l.t + " " + l.lvl + " " + l.cat + " " + l.msg).join("\n");
            copyText(text, "Скопировано строк: " + lines.length, "Не удалось скопировать");
            return;
        }
        if (target.closest("#ws-log-latest")) {
            ping("tap");
            state.logFollow = true;
            renderLogRows();
            const list = logEl.querySelector("#ws-log-list");
            list.scrollTop = list.scrollHeight;
            logToast("Демо: показаны последние записи");
            return;
        }
        const row = target.closest(".ws-log__row");
        if (row) {
            logEl.querySelectorAll(".ws-log__row.is-sel").forEach((r) => r.classList.remove("is-sel"));
            row.classList.add("is-sel");
        }
    });

    logEl.addEventListener("input", (e) => {
        if (e.target && e.target.id === "ws-log-search") {
            state.logSearch = e.target.value || "";
            renderLogRows();
        }
    });

    /* F12 inside the simulator opens / closes the log window, as in WOTBO */
    document.addEventListener("keydown", (e) => {
        if (e.key === "F12") {
            const active = document.activeElement;
            const inside = root.contains(active) || logEl.contains(active) || root.matches(":hover") || logEl.matches(":hover");
            if (!inside) return;
            e.preventDefault();
            ping(state.logOpen ? "tap" : "open");
            toggleLog();
            return;
        }
        if (e.key === "Escape" && state.logOpen) {
            const body = document.body;
            const blocked = body.classList.contains("lightbox-open") || body.classList.contains("beta-open") || body.classList.contains("menu-open");
            if (blocked) return;
            e.preventDefault();
            closeLog();
        }
    });


    /* ------------------------------------------------------------------ */
    /* Auto demo: self-running tour that yields control on interaction     */
    /* ------------------------------------------------------------------ */
    function autoLang() {
        const r = document.documentElement;
        return r.lang === "en" || r.dataset.lang === "en" ? "en" : "ru";
    }

    function updateAutoHint() {
        if (!demoEl || !demoText) return;
        let mode = auto.owner === "auto" ? "auto" : "user";
        if (!auto.enabled || auto.reduced) mode = "idle";
        demoEl.dataset.state = mode;
        demoText.textContent = AUTO_TEXT[autoLang()][mode];
    }

    function hideAutoCursor() {
        if (cursorEl) cursorEl.classList.remove("is-on");
    }

    function clearAutoRunTimers() {
        if (auto.timer) { clearTimeout(auto.timer); auto.timer = 0; }
        if (auto.moveTimer) { clearTimeout(auto.moveTimer); auto.moveTimer = 0; }
    }

    function clearAutoTimers() {
        clearAutoRunTimers();
        if (auto.resumeTimer) { clearTimeout(auto.resumeTimer); auto.resumeTimer = 0; }
        if (auto.cursorTimer) { clearTimeout(auto.cursorTimer); auto.cursorTimer = 0; }
    }

    function autoAllowed() {
        if (!auto.enabled || auto.reduced || state.logOpen) return false;
        if (document.hidden || !auto.inView) return false;
        const b = document.body;
        if (b && (b.classList.contains("lightbox-open") || b.classList.contains("beta-open") || b.classList.contains("menu-open"))) return false;
        return true;
    }

    function revealAutoTarget(el) {
        if (!el) return;
        const sc = el.closest(".ws-listbody") || panels;
        if (!sc || !sc.getBoundingClientRect) return;
        const sr = sc.getBoundingClientRect();
        const er = el.getBoundingClientRect();
        if (!sr.height) return;
        if (er.top < sr.top + 2 || er.bottom > sr.bottom - 2) {
            sc.scrollTop += (er.top + er.height / 2) - (sr.top + sr.height / 2);
        }
    }

    function moveAutoCursor(target) {
        if (!cursorEl || !target) return;
        const wr = win.getBoundingClientRect();
        const tr = target.getBoundingClientRect();
        if (!wr.width || !tr.width) return;
        if (!cursorEl.dataset.placed) {
            cursorEl.style.setProperty("--ax", (wr.width * 0.5).toFixed(1) + "px");
            cursorEl.style.setProperty("--ay", (wr.height * 0.55).toFixed(1) + "px");
            void cursorEl.offsetWidth;
            cursorEl.dataset.placed = "1";
        }
        const x = tr.left + tr.width / 2 - wr.left;
        const y = tr.top + tr.height / 2 - wr.top;
        cursorEl.style.setProperty("--ax", Math.max(7, Math.min(wr.width - 7, x)).toFixed(1) + "px");
        cursorEl.style.setProperty("--ay", Math.max(7, Math.min(wr.height - 7, y)).toFixed(1) + "px");
        cursorEl.style.setProperty("--sc", "1");
        cursorEl.classList.add("is-on");
    }

    function pressAutoCursor() {
        if (!cursorEl) return;
        cursorEl.style.setProperty("--sc", ".72");
        if (auto.cursorTimer) clearTimeout(auto.cursorTimer);
        auto.cursorTimer = setTimeout(() => {
            auto.cursorTimer = 0;
            if (cursorEl) cursorEl.style.setProperty("--sc", "1");
        }, 140);
    }

    function autoHuman(base, spread) {
        return base + ((auto.steps * 73 + auto.tabCount * 41) % (spread + 1));
    }

    function autoClick(el, name, delay, nextJob) {
        return { el: el, name: name, delay: delay, nextJob: nextJob, run: () => el.click() };
    }

    function autoWait(name, delay, nextJob) {
        return { el: null, name: name, delay: delay, nextJob: nextJob, run: () => {} };
    }

    function activeScreenEl() {
        return panels.querySelector(".ws-screen.is-active");
    }

    function nextAutoScreen(cur) {
        const idx = AUTO_SCREENS.indexOf(cur);
        return AUTO_SCREENS[(idx + 1) % AUTO_SCREENS.length] || 1;
    }

    function isTweakScreen(scr) {
        return scr >= 1 && scr <= 4;
    }

    // A varied, deterministic handful of tweaks on each section (not always the first row).
    function autoTweakPlan(scr, active) {
        const all = Array.from(active.querySelectorAll(".ws-tweak"))
            .filter((cb) => !cb.disabled && !cb.closest(".is-applied"));
        if (!all.length) return [];
        const visit = auto.visits[scr] || 1;
        const count = 2 + ((scr + visit) % 2);
        const base = (visit * 5 + scr * 7) % all.length;
        const offsets = [0, 4, 9, 14, 19];
        const plan = [];
        for (let i = 0; i < offsets.length && plan.length < count; i++) {
            const cb = all[(base + offsets[i]) % all.length];
            if (cb && !plan.includes(cb)) plan.push(cb);
        }
        for (let j = 0; j < all.length && plan.length < count; j++) {
            const cb = all[(base + j) % all.length];
            if (cb && !plan.includes(cb)) plan.push(cb);
        }
        return plan;
    }

    function pickAutoAction() {
        const active = activeScreenEl();
        const scr = state.screen;
        const job = auto.job;

        if (job === 0) {
            const next = nextAutoScreen(scr);
            const btn = root.querySelector('.ws__navbtn[data-go="' + next + '"]');
            if (!btn) return null;
            return {
                el: btn, name: "tab-" + next, delay: autoHuman(860, 180), nextJob: 1,
                run: () => {
                    auto.tabCount += 1;
                    auto.visits[next] = (auto.visits[next] || 0) + 1;
                    btn.click();
                }
            };
        }
        if (!active) return null;

        if (job === 1) {
            if (isTweakScreen(scr)) {
                const oldArrow = active.querySelector(".ws-row.is-applied .ws-arrow:not([hidden])");
                if (oldArrow) return autoClick(oldArrow, "rollback-old", autoHuman(720, 180), 1);
                const plan = autoTweakPlan(scr, active);
                const checkedNow = Array.from(active.querySelectorAll(".ws-tweak:checked"))
                    .filter((cb) => !cb.disabled && !cb.closest(".is-applied"));
                if (plan.length && checkedNow.length < plan.length) {
                    const nextCb = plan.find((cb) => !cb.checked && !cb.disabled);
                    if (nextCb) {
                        return autoClick(nextCb, "check-tweak-" + (nextCb.dataset.tweak || ""), autoHuman(620, 200), 1);
                    }
                }
                return autoWait("tweaks-done", autoHuman(280, 140), 2);
            }
            if (scr === 5) {
                const app = active.querySelector(".ws-appcb:not(:checked):not(:disabled)");
                if (app) return autoClick(app, "check-app", 780);
            }
            if (scr === 6) {
                const clean = active.querySelector(".ws-clean-cb:not(:checked):not(:disabled)");
                if (clean) return autoClick(clean, "check-clean", 780);
            }
            if (scr === 7) {
                const task = active.querySelector(".ws-startup-cb:not(:checked):not(:disabled)");
                if (task) return autoClick(task, "check-startup", 780);
                const toggle = active.querySelector("#ws-startup-toggle");
                if (toggle) return autoClick(toggle, "startup-toggle", 900);
            }
            if (scr === 10) {
                const opt = Array.from(active.querySelectorAll(".ws-opt"))
                    .find((cb) => !cb.disabled && !cb.checked && cb.id !== "opt.anim");
                if (opt) return autoClick(opt, "check-opt", 780);
            }
            const pc = active.querySelector(".ws-pclink");
            if (pc) return autoClick(pc, "pc-copy", 950);
            const dl = active.querySelector(".ws-dlrow");
            if (dl) return autoClick(dl, "download", 950);
            const link = active.querySelector(".ws-linkrow");
            if (link) return autoClick(link, "link", 950);
            return null;
        }

        if (job === 2) {
            if (isTweakScreen(scr)) {
                const checked = Array.from(active.querySelectorAll(".ws-tweak:checked"))
                    .filter((cb) => !cb.disabled && !cb.closest(".is-applied"));
                if (checked.length && applyBtn && !applyBtn.disabled) {
                    return autoClick(applyBtn, "apply", autoHuman(1040, 180), 3);
                }
                return autoWait("apply-skip", autoHuman(240, 120), 3);
            }
            if (scr === 5) {
                const remove = root.querySelector("#ws-apps-remove");
                if (remove && !remove.disabled) return autoClick(remove, "apps-remove", 960);
            }
            if (scr === 6) {
                const clean = root.querySelector("#ws-clean-btn");
                if (clean && !clean.disabled) return autoClick(clean, "cleanup-clean", 960);
            }
            if (scr === 7) {
                const tasks = active.querySelectorAll(".ws-startup-cb");
                if (!tasks.length) {
                    const toggle = active.querySelector("#ws-startup-toggle");
                    if (toggle) return autoClick(toggle, "startup-show", 880);
                } else {
                    const task = active.querySelector(".ws-startup-cb:not(:checked):not(:disabled)") ||
                        active.querySelector(".ws-startup-cb:not(:disabled)");
                    if (task) return autoClick(task, "startup-check2", 780);
                }
            }
            if (scr === 10) {
                const scale = active.querySelector('.ws-settings__scale[data-scale="110"]');
                if (scale && scale.getAttribute("aria-pressed") !== "true") return autoClick(scale, "scale", 900);
            }
            if (applyBtn && !applyBtn.disabled) return autoClick(applyBtn, "apply-empty", 900);
            return null;
        }

        if (job === 3) {
            if (isTweakScreen(scr)) {
                const rows = Array.from(active.querySelectorAll(".ws-row.is-applied"));
                if (rows.length > 1) {
                    const arrow = rows[0].querySelector(".ws-arrow:not([hidden])");
                    if (arrow) return autoClick(arrow, "rollback-arrow", autoHuman(760, 200), 3);
                }
                if (rows.length === 0) return autoWait("rollback-idle", autoHuman(200, 100), 1);
                return autoWait("tweaks-left", autoHuman(360, 140), 0);
            }
            const appliedArrow = active.querySelector(".ws-row.is-applied .ws-arrow:not([hidden])");
            if (appliedArrow) return autoClick(appliedArrow, "rollback-arrow", 920);
            if (scr === 5) {
                const refresh = active.querySelector('[data-action="apps-refresh"]');
                if (refresh) return autoClick(refresh, "apps-refresh", 920);
            }
            if (scr === 6) {
                const refresh = active.querySelector('[data-action="cleanup-refresh"]');
                if (refresh) return autoClick(refresh, "cleanup-refresh", 920);
            }
            if (scr === 7) {
                const toggle = active.querySelector("#ws-startup-toggle");
                if (toggle && active.querySelectorAll(".ws-startup-cb").length) return autoClick(toggle, "startup-hide", 920);
            }
            if (scr === 10) {
                const scale100 = active.querySelector('.ws-settings__scale[data-scale="100"]');
                if (scale100 && scale100.getAttribute("aria-pressed") !== "true") return autoClick(scale100, "scale-reset", 920);
                const opt = Array.from(active.querySelectorAll(".ws-opt:checked"))
                    .find((cb) => !cb.disabled && cb.id !== "opt.anim" && cb.id !== "opt.tips");
                if (opt) return autoClick(opt, "opt-reset", 840);
            }
            return null;
        }
        return null;
    }

    function scheduleNextAuto(delay) {
        if (auto.timer) { clearTimeout(auto.timer); auto.timer = 0; }
        if (!auto.enabled || auto.reduced || auto.owner !== "auto" || !autoAllowed()) return;
        auto.timer = setTimeout(() => {
            auto.timer = 0;
            runAutoStep();
        }, Math.max(0, delay));
    }

    function runAutoStep() {
        if (!autoAllowed() || auto.owner !== "auto") return;
        const act = pickAutoAction();
        if (!act) {
            auto.job = 0;
            scheduleNextAuto(480);
            return;
        }
        const execute = () => {
            if (!autoAllowed() || auto.owner !== "auto") return;
            if (act.run) {
                autoActing = true;
                autoMuted = true;
                try { act.run(); } finally {
                    autoMuted = false;
                    autoActing = false;
                }
            }
            if (act.el) {
                auto.steps += 1;
                auto.lastAction = act.name;
                pressAutoCursor();
            }
            auto.job = act.nextJob != null ? act.nextJob : (auto.job + 1) % 4;
            updateAutoHint();
            scheduleNextAuto(act.delay);
        };
        if (act.el) {
            revealAutoTarget(act.el);
            moveAutoCursor(act.el);
            if (auto.moveTimer) clearTimeout(auto.moveTimer);
            auto.moveTimer = setTimeout(() => {
                auto.moveTimer = 0;
                execute();
            }, AUTO_MOVE_MS);
        } else {
            execute();
        }
    }

    function scheduleAutoResume(ms) {
        if (auto.resumeTimer) { clearTimeout(auto.resumeTimer); auto.resumeTimer = 0; }
        if (!auto.enabled || auto.reduced) return;
        auto.resumeTimer = setTimeout(() => {
            auto.resumeTimer = 0;
            autoResumeReady();
        }, Math.max(0, ms));
    }

    function autoResumeReady() {
        if (!auto.enabled || auto.reduced || auto.owner !== "user") return;
        const elapsed = auto.lastUser ? Date.now() - auto.lastUser : AUTO_IDLE_MS;
        if (elapsed < AUTO_IDLE_MS) {
            scheduleAutoResume(AUTO_IDLE_MS - elapsed);
            return;
        }
        if (!autoAllowed()) {
            if (!document.hidden && auto.inView) scheduleAutoResume(700);
            return;
        }
        auto.owner = "auto";
        updateAutoHint();
        scheduleNextAuto(420);
    }

    function noteUserActivity() {
        if (autoActing) return;
        auto.lastUser = Date.now();
        auto.owner = "user";
        clearAutoRunTimers();
        if (auto.resumeTimer) { clearTimeout(auto.resumeTimer); auto.resumeTimer = 0; }
        if (auto.cursorTimer) { clearTimeout(auto.cursorTimer); auto.cursorTimer = 0; }
        if (cursorEl) cursorEl.style.setProperty("--sc", "1");
        hideAutoCursor();
        updateAutoHint();
        if (auto.enabled && !auto.reduced) scheduleAutoResume(AUTO_IDLE_MS);
    }

    function bindAutoActivity(el) {
        if (!el) return;
        ["pointerdown", "click", "keydown", "input", "change", "wheel", "touchstart"].forEach((type) => {
            el.addEventListener(type, noteUserActivity, true);
        });
    }

    function pauseAuto() {
        auto.enabled = false;
        auto.owner = "user";
        auto.lastUser = Date.now();
        clearAutoTimers();
        hideAutoCursor();
        updateAutoHint();
    }

    function resumeAuto() {
        auto.enabled = true;
        clearAutoTimers();
        if (auto.reduced) {
            auto.owner = "user";
            hideAutoCursor();
            updateAutoHint();
            return;
        }
        auto.owner = "auto";
        auto.lastUser = 0;
        updateAutoHint();
        if (autoAllowed()) scheduleNextAuto(420);
    }

    function onAutoEnvironment() {
        if (auto.owner === "auto") {
            if (!autoAllowed()) {
                clearAutoRunTimers();
                hideAutoCursor();
            } else if (!auto.timer && !auto.moveTimer) {
                scheduleNextAuto(560);
            }
        } else {
            autoResumeReady();
        }
        updateAutoHint();
    }

    /* ------------------------------------------------------------------ */
    /* Public API + initial state                                          */
    /* ------------------------------------------------------------------ */
    updateRangeFill();
    updateAppsUI();
    updateCleanupUI();
    showScreen(0);
    updateAutoHint();
    bindAutoActivity(root);
    bindAutoActivity(logEl);
    try {
        const r0 = root.getBoundingClientRect();
        auto.inView = r0.bottom > 0 && r0.top < (window.innerHeight || document.documentElement.clientHeight);
    } catch (e) { auto.inView = true; }
    if (reducedMq && typeof reducedMq.addEventListener === "function") {
        reducedMq.addEventListener("change", (e) => {
            auto.reduced = !!e.matches;
            if (auto.reduced) {
                if (auto.owner === "auto") {
                    auto.owner = "user";
                    auto.lastUser = Date.now();
                }
                clearAutoRunTimers();
                hideAutoCursor();
            } else if (auto.owner === "auto") {
                if (autoAllowed()) scheduleNextAuto(560);
            } else {
                autoResumeReady();
            }
            updateAutoHint();
        });
    }
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            clearAutoRunTimers();
            hideAutoCursor();
            return;
        }
        onAutoEnvironment();
    });
    if ("IntersectionObserver" in window) {
        try {
            const io = new IntersectionObserver((entries) => {
                const entry = entries[entries.length - 1];
                auto.inView = !!(entry && entry.isIntersecting);
                onAutoEnvironment();
            }, { threshold: 0.05 });
            io.observe(root);
        } catch (e) {}
    }
    if (window.MutationObserver) {
        try {
            new MutationObserver(updateAutoHint).observe(document.documentElement, {
                attributes: true, attributeFilter: ["lang", "data-lang"]
            });
            new MutationObserver(() => {
                if (auto.owner === "auto" || auto.owner === "user") onAutoEnvironment();
            }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
        } catch (e) {}
    }
    if (auto.owner === "auto" && autoAllowed()) scheduleNextAuto(AUTO_START_MS);

    window.WotboSim = {
        root: root,
        win: win,
        log: logEl,
        go: go,
        getScreen: () => state.screen,
        getState: () => ({
            screen: state.screen,
            logOpen: state.logOpen,
            cleanupTotal: cleanupTotal(),
            betaChannel: state.betaChannel,
            auto: {
                enabled: auto.enabled,
                owner: auto.owner,
                job: auto.job,
                steps: auto.steps,
                lastAction: auto.lastAction,
                reduced: auto.reduced,
                inView: auto.inView
            }
        }),
        pauseAuto: pauseAuto,
        resumeAuto: resumeAuto,
        openLog: openLog,
        closeLog: closeLog
    };
})();
