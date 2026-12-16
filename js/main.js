/* ==========================================================================
   WOTBO — wotbo.pro
   Тема, мобильное меню, версия, changelog, beta-сборка из CI и лайтбокс.
   ========================================================================== */

(function () {
    "use strict";

    const RAW_BASE = "https://raw.githubusercontent.com/oixro/WOTBO/refs/heads/main";
    const FETCH_TIMEOUT = 8000;

    /* ---------------------------------------------------------------------
       Утилиты
       --------------------------------------------------------------------- */

    async function loadText(url) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT);

        try {
            const response = await fetch(`${url}?t=${Date.now()}`, {
                signal: controller.signal,
                cache: "no-store",
                headers: { Accept: "text/plain, */*" }
            });

            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return (await response.text()).trim();
        } finally {
            clearTimeout(timer);
        }
    }

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function plural(count, one, few, many) {
        const mod10 = count % 10;
        const mod100 = count % 100;
        if (mod10 === 1 && mod100 !== 11) return one;
        if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
        return many;
    }

    /* ---------------------------------------------------------------------
       Тема
       --------------------------------------------------------------------- */

    function initTheme() {
        const button = document.getElementById("theme");
        const icon = document.getElementById("theme-icon");
        const root = document.documentElement;
        if (!button) return;

        const apply = (value) => {
            root.setAttribute("data-theme", value);
            const dark = value === "dark";
            button.setAttribute("aria-label", dark ? "Включить светлую тему" : "Включить тёмную тему");
            button.title = button.getAttribute("aria-label");
            if (icon) icon.setAttribute("href", dark ? "#i-sun" : "#i-moon");

            try {
                localStorage.setItem("wotbo-theme", value);
            } catch (error) {
                /* приватный режим */
            }
        };

        apply(root.getAttribute("data-theme") === "light" ? "light" : "dark");

        button.addEventListener("click", () => {
            apply(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
        });
    }

    /* ---------------------------------------------------------------------
       Мобильное меню
       --------------------------------------------------------------------- */

    function initMenu() {
        const burger = document.getElementById("burger");
        const links = document.getElementById("links");
        if (!burger || !links) return;

        const close = (returnFocus) => {
            const wasOpen = links.classList.contains("is-open");
            burger.setAttribute("aria-expanded", "false");
            burger.setAttribute("aria-label", "Открыть меню");
            links.classList.remove("is-open");
            if (wasOpen && returnFocus) burger.focus();
        };

        burger.addEventListener("click", () => {
            const open = burger.getAttribute("aria-expanded") === "true";
            if (open) {
                close(true);
                return;
            }

            burger.setAttribute("aria-expanded", "true");
            burger.setAttribute("aria-label", "Закрыть меню");
            links.classList.add("is-open");

            /* фокус уходит в меню, чтобы Tab сразу вёл по пунктам */
            const first = links.querySelector("a");
            if (first) first.focus();
        });

        links.addEventListener("click", (event) => {
            if (event.target.closest("a")) close(false);
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") close(true);
        });

        const desktop = window.matchMedia("(min-width: 981px)");
        const onChange = (event) => {
            if (event.matches) close(false);
        };
        if (typeof desktop.addEventListener === "function") desktop.addEventListener("change", onChange);
        else if (typeof desktop.addListener === "function") desktop.addListener(onChange);
    }

    /* ---------------------------------------------------------------------
       Версия
       --------------------------------------------------------------------- */

    /* ver.json должен быть версией вида 2.34.1 — HTML от captive-портала не принимаем */
    function normalizeVersion(raw) {
        const text = String(raw == null ? "" : raw).trim();
        return /^\d+(?:\.\d+)+$/.test(text) ? text : null;
    }

    let versionPromise = null;

    function loadVersion() {
        if (!versionPromise) {
            versionPromise = loadText(`${RAW_BASE}/ver.json`)
                .then((raw) => normalizeVersion(raw))
                .catch((error) => {
                    console.warn("WOTBO: не удалось загрузить версию —", error);
                    return null;
                });
        }
        return versionPromise;
    }

    /* Сравнение версий по числовым компонентам: 2.34.10 > 2.34.2 */
    function compareVersions(a, b) {
        const left = String(a || "").split(".").map(Number);
        const right = String(b || "").split(".").map(Number);
        const length = Math.max(left.length, right.length);

        for (let i = 0; i < length; i += 1) {
            const x = left[i] || 0;
            const y = right[i] || 0;
            if (Number.isNaN(x) || Number.isNaN(y)) return 0;
            if (x !== y) return x > y ? 1 : -1;
        }

        return 0;
    }

    async function initVersion() {
        const statVersion = document.getElementById("version-stat");
        const versionNodes = document.querySelectorAll("[data-version]");
        const version = await loadVersion();

        if (!version) {
            if (statVersion && !statVersion.textContent) statVersion.textContent = "—";
            return;
        }

        versionNodes.forEach((node) => {
            node.textContent = `v${version}`;
        });
        if (statVersion) statVersion.textContent = version;

        /* structured data тоже держим актуальными */
        const ld = document.querySelector('script[type="application/ld+json"]');
        if (ld) {
            try {
                const data = JSON.parse(ld.textContent);
                data.softwareVersion = version;
                ld.textContent = JSON.stringify(data, null, 4);
            } catch (error) {
                /* оставляем как есть */
            }
        }
    }

    /* ---------------------------------------------------------------------
       Размер стабильного WOTBO.exe: берём реальный size из GitHub Contents API
       --------------------------------------------------------------------- */

    const EXE_SIZE_URL = "https://api.github.com/repos/oixro/WOTBO/contents/WOTBO.exe?ref=main";
    const EXE_SIZE_CACHE_KEY = "wotbo:exe-size:v1";
    const EXE_SIZE_CACHE_TTL = 10 * 60 * 1000;

    function readExeSizeCache() {
        try {
            const raw = window.sessionStorage.getItem(EXE_SIZE_CACHE_KEY);
            if (!raw) return null;

            const data = JSON.parse(raw);
            if (!data || !data.size || Date.now() - data.savedAt > EXE_SIZE_CACHE_TTL) return null;
            return data.size;
        } catch (error) {
            return null;
        }
    }

    function writeExeSizeCache(size) {
        try {
            window.sessionStorage.setItem(EXE_SIZE_CACHE_KEY, JSON.stringify({ size, savedAt: Date.now() }));
        } catch (error) {
            /* без кеша */
        }
    }

    async function fetchStableExeSize() {
        const cached = readExeSizeCache();
        if (cached) return cached;

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT);

        try {
            const response = await fetch(`${EXE_SIZE_URL}&t=${Date.now()}`, {
                signal: controller.signal,
                cache: "no-store",
                headers: { Accept: "application/vnd.github+json" }
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            const payload = await response.json();
            const size = Number(payload && payload.size);
            if (!Number.isFinite(size) || size <= 0) throw new Error("Некорректный размер exe");

            writeExeSizeCache(size);
            return size;
        } finally {
            clearTimeout(timer);
        }
    }

    function applyExeSize(size) {
        const text = formatSize(size);
        if (!text) return;

        document.querySelectorAll("[data-exe-size]").forEach((node) => {
            node.textContent = text;
        });

        const ld = document.querySelector('script[type="application/ld+json"]');
        if (ld) {
            try {
                const data = JSON.parse(ld.textContent);
                data.fileSize = String(size);
                ld.textContent = JSON.stringify(data, null, 4);
            } catch (error) {
                /* оставляем как есть */
            }
        }
    }

    async function initExeSize() {
        try {
            applyExeSize(await fetchStableExeSize());
        } catch (error) {
            console.warn("WOTBO: не удалось узнать размер WOTBO.exe —", error);
        }
    }

    /* ---------------------------------------------------------------------
       Changelog: три последние версии из README репозитория
       --------------------------------------------------------------------- */

    const CI_LABELS = {
        "+": { cls: "plus", label: "Добавлено" },
        "-": { cls: "minus", label: "Удалено" },
        "!": { cls: "warn", label: "Исправлено" },
        "=": { cls: "eq", label: "Изменено" }
    };

    function parseChangelog(markdown) {
        const versions = [];
        let current = null;

        for (const rawLine of markdown.split(/\r?\n/)) {
            const line = rawLine.trim();
            if (!line) continue;

            const header = line.match(/^Ver\s+(.+)$/i);
            if (header) {
                current = { version: header[1].trim(), items: [] };
                versions.push(current);
                continue;
            }

            if (!current) continue;
            if (/^#/.test(line)) continue;
            if (/^changelog:?$/i.test(line)) continue;
            if (/^windows optimization tool/i.test(line)) continue;

            const item = line.match(/^\[([+\-=!])\]\s*(.+)$/);
            if (item) {
                current.items.push({ type: item[1], text: cleanMarkdown(item[2]) });
                continue;
            }

            const bullet = line.match(/^(?:[-•*]|\d+[.)])\s+(.+)$/);
            if (bullet) {
                current.items.push({ type: "", text: cleanMarkdown(bullet[1]) });
                continue;
            }

            /* строка-продолжение пункта (многострочный markdown в README) */
            if (current.items.length) {
                const last = current.items[current.items.length - 1];
                const extra = cleanMarkdown(line);
                if (extra) last.text = `${last.text} ${extra}`.trim();
            }
        }

        return versions.filter((version) => version.items.length > 0);
    }

    /* Фолбэк: lastchange.json — первая строка версия, дальше пункты «- …» */
    /* Убираем markdown-разметку из пунктов lastchange.json / CHANGELOG */
    function cleanMarkdown(text) {
        return String(text || "")
            .replace(/\*\*([^*]+)\*\*/g, "$1")
            .replace(/`([^`]+)`/g, "$1")
            .replace(/\s+/g, " ")
            .trim();
    }

    /* Список пунктов в markdown: «- …» / «[+] …» + строки-продолжения */
    function parseNotes(markdown) {
        const items = [];

        for (const rawLine of String(markdown || "").split(/\r?\n/)) {
            const line = rawLine.trim();
            if (!line) continue;
            if (/^#/.test(line)) continue;
            if (/^changelog:?$/i.test(line)) continue;
            if (/^windows optimization tool/i.test(line)) continue;

            const marked = line.match(/^\[([+\-=!])\]\s*(.+)$/);
            if (marked) {
                items.push({ type: marked[1], text: cleanMarkdown(marked[2]) });
                continue;
            }

            const bullet = line.match(/^(?:[-•*]|\d+[.)])\s+(.+)$/);
            if (bullet) {
                items.push({ type: "", text: cleanMarkdown(bullet[1]) });
                continue;
            }

            /* продолжение предыдущего пункта */
            if (items.length) {
                const last = items[items.length - 1];
                const extra = cleanMarkdown(line);
                if (extra) last.text = `${last.text} ${extra}`.trim();
            }
        }

        return items;
    }

    /* lastchange.json: старый формат «2.34.1» + пункты или просто список пунктов */
    function parseLastchange(text) {
        const lines = String(text || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
        if (!lines.length) return [];

        const first = lines[0].replace(/^ver\s+/i, "").trim();
        if (/^[\w.\-]+$/i.test(first) && /\d/.test(first)) {
            const items = parseNotes(lines.slice(1).join("\n"));
            return items.length ? [{ version: first, items }] : [];
        }

        const items = parseNotes(text);
        return items.length ? [{ version: null, items }] : [];
    }

    function renderChangelog(container, versions) {
        container.replaceChildren();

        for (const version of versions) {
            const card = el("article", "log__card");
            const head = el("div", "log__head");
            const count = version.items.length;

            head.appendChild(el("b", "log__ver", `Ver ${version.version || "—"}`));
            head.appendChild(el("span", "log__count", `${count} ${plural(count, "пункт", "пункта", "пунктов")}`));
            card.appendChild(head);

            const list = el("ul", "log__list");
            for (const item of version.items) {
                const li = el("li");
                const meta = item.type ? CI_LABELS[item.type] : null;

                if (meta) {
                    li.className = "has-ci";
                    const badge = el("span", `ci ci--${meta.cls}`, item.type);
                    badge.setAttribute("aria-hidden", "true");
                    li.appendChild(badge);
                    li.appendChild(el("span", "sr-only", `${meta.label}: `));
                }

                li.appendChild(document.createTextNode(item.text));
                list.appendChild(li);
            }

            card.appendChild(list);
            container.appendChild(card);
        }

        container.setAttribute("aria-busy", "false");
    }

    async function initChangelog() {
        const container = document.getElementById("changelog");
        if (!container) return;

        try {
            const readme = await loadText(`${RAW_BASE}/README.md`);
            const versions = parseChangelog(readme);

            if (!versions.length) throw new Error("В README нет списка версий");

            /* Если публичный README ещё не догнал ver.json (свежий релиз),
               берём заметки новой версии из lastchange.json. */
            const current = await loadVersion();
            if (current && compareVersions(current, versions[0].version) > 0) {
                try {
                    const last = await loadText(`${RAW_BASE}/lastchange.json`);
                    const notes = parseNotes(last);
                    if (notes.length) versions.unshift({ version: current, items: notes });
                } catch (error) {
                    console.warn("WOTBO: lastchange.json недоступен —", error);
                }
            }

            renderChangelog(container, versions.slice(0, 3));
        } catch (error) {
            console.warn("WOTBO: README недоступен, пробую lastchange.json —", error);

            try {
                const last = await loadText(`${RAW_BASE}/lastchange.json`);
                const versions = parseLastchange(last).slice(0, 1);

                if (!versions.length) throw new Error("Пустой список изменений");
                if (!versions[0].version) versions[0].version = await loadVersion();

                renderChangelog(container, versions);
            } catch (fallbackError) {
                container.replaceChildren(
                    el("div", "log__loading", "Не удалось загрузить список изменений. Полная история — в репозитории WOTBO.")
                );
                container.setAttribute("aria-busy", "false");
                console.warn("WOTBO: changelog недоступен —", fallbackError);
            }
        }
    }

    /* ---------------------------------------------------------------------
       Beta: последний релиз WOTBO-DARK-Source с готовым WOTBO.exe
       --------------------------------------------------------------------- */

    const BETA = {
        releasesUrl: "https://api.github.com/repos/oixro/WOTBO-DARK-Source/releases?per_page=10",
        versionUrl: "https://raw.githubusercontent.com/oixro/WOTBO-DARK-Source/master/Properties/AssemblyInfo.cs",
        changelogUrl: "https://raw.githubusercontent.com/oixro/WOTBO-DARK-Source/master/CHANGELOG.md",
        releasesPage: "https://github.com/oixro/WOTBO-DARK-Source/releases",
        cacheKey: "wotbo:beta-release:v4",
        cacheTtl: 10 * 60 * 1000,
        waitSeconds: 10
    };

    function formatSize(bytes) {
        if (!bytes) return "";
        const mb = bytes / (1024 * 1024);
        return `${mb.toFixed(mb >= 10 ? 1 : 2).replace(".", ",")} МБ`;
    }

    /* «WOTBO 2.34 beta» / «v2.34-beta» → «2.34» */
    function parseReleaseVersion(release) {
        const text = `${(release && release.name) || ""} ${(release && release.tag_name) || ""}`;
        const match = text.match(/(\d+(?:\.\d+)+)/);
        return match ? match[1] : null;
    }

    /* [assembly: AssemblyVersion("2.34.2.0")] → «2.34.2» (как в окне программы) */
    function parseAssemblyVersion(source) {
        const match = String(source || "").match(/AssemblyVersion\("(\d+(?:\.\d+)+)"\)/);
        if (!match) return null;

        const parts = match[1].split(".");
        while (parts.length > 3 && parts[parts.length - 1] === "0") parts.pop();
        return parts.join(".");
    }

    /* Первый раздел CHANGELOG.md: «## 2.34.2 — 2026-12-16» */
    function parseChangelogVersion(markdown) {
        const match = String(markdown || "").match(/^##\s+(\d+(?:\.\d+)+)/m);
        return match ? match[1] : null;
    }

    /* Берём самый свежий нечерновой релиз, в котором есть готовый .exe */
    function extractBetaRelease(releases) {
        if (!Array.isArray(releases)) return null;

        const sorted = releases
            .filter((release) => release && !release.draft && Array.isArray(release.assets))
            .sort((a, b) => new Date(b.updated_at || b.created_at || 0) - new Date(a.updated_at || a.created_at || 0));

        for (const release of sorted) {
            const asset = release.assets.find((item) => /\.exe$/i.test((item && item.name) || ""));
            if (!asset || !asset.browser_download_url) continue;

            return {
                version: parseReleaseVersion(release),
                file: asset.name || "WOTBO.exe",
                size: asset.size || 0,
                url: asset.browser_download_url,
                date: String(asset.updated_at || release.updated_at || release.created_at || "").slice(0, 10),
                page: release.html_url || BETA.releasesPage
            };
        }

        return null;
    }

    function formatDate(iso) {
        const parts = String(iso || "").split("-");
        return parts.length === 3 ? `${parts[2]}.${parts[1]}.${parts[0]}` : "";
    }

    function formatBetaMeta(release) {
        if (!release || !release.file) {
            return "Не удалось получить данные о сборке — ссылка ведёт на страницу релизов";
        }

        const parts = [release.version ? `WOTBO ${release.version} beta` : "Beta-сборка WOTBO"];
        parts.push(release.file);
        const size = formatSize(release.size);
        if (size) parts.push(size);
        const date = formatDate(release.date);
        if (date) parts.push(date);
        return parts.join(" · ");
    }

    function readBetaCache() {
        try {
            const raw = window.sessionStorage.getItem(BETA.cacheKey);
            if (!raw) return null;

            const data = JSON.parse(raw);
            if (!data || !data.url || Date.now() - data.savedAt > BETA.cacheTtl) return null;
            return data;
        } catch (error) {
            return null;
        }
    }

    function writeBetaCache(data) {
        try {
            window.sessionStorage.setItem(BETA.cacheKey, JSON.stringify({ ...data, savedAt: Date.now() }));
        } catch (error) {
            /* без кеша */
        }
    }

    async function fetchLatestBeta() {
        const cached = readBetaCache();
        if (cached) return cached;

        const fallback = {
            version: null,
            file: null,
            size: 0,
            url: BETA.releasesPage,
            date: null,
            page: BETA.releasesPage
        };

        try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT);

            let payload;
            try {
                const response = await fetch(BETA.releasesUrl, {
                    signal: controller.signal,
                    cache: "no-store",
                    headers: { Accept: "application/vnd.github+json" }
                });
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                payload = await response.json();
            } finally {
                clearTimeout(timer);
            }

            const data = extractBetaRelease(payload);
            if (!data) return fallback;

            /* В релизе имя может отставать («WOTBO 2.34 beta»), поэтому версию
               берём из исходников beta-ветки: AssemblyInfo, затем CHANGELOG. */
            let version = null;
            try {
                version = parseAssemblyVersion(await loadText(BETA.versionUrl));
            } catch (error) {
                /* пробуем CHANGELOG */
            }
            if (!version) {
                try {
                    version = parseChangelogVersion(await loadText(BETA.changelogUrl));
                } catch (error) {
                    /* останется версия из названия релиза */
                }
            }
            if (version) data.version = version;

            writeBetaCache(data);
            return data;
        } catch (error) {
            console.warn("WOTBO: не удалось получить beta-релиз —", error);
        }

        return fallback;
    }

    function initBeta() {
        const trigger = document.getElementById("beta-link");
        const dialog = document.getElementById("beta-dialog");
        if (!trigger || !dialog) return;

        const download = document.getElementById("beta-download");
        const countdown = document.getElementById("beta-countdown");
        const progress = document.getElementById("beta-progress");
        const meta = document.getElementById("beta-meta");
        const versionLabel = document.getElementById("beta-version");

        let release = null;
        let timer = null;
        let timeIsUp = false;

        const releasePromise = fetchLatestBeta().then((data) => {
            release = data;

            if (versionLabel && data.version) versionLabel.textContent = ` ${data.version}`;
            if (meta) meta.textContent = formatBetaMeta(data);

            return data;
        });

        function enableDownload() {
            if (!timeIsUp || !release) return;

            download.href = release.url;
            download.removeAttribute("aria-disabled");
            download.removeAttribute("tabindex");
            download.classList.remove("is-disabled");
            progress.style.width = "100%";
            countdown.textContent = release.file ? `Готово: ${release.file}` : "Готово: ссылка на страницу релизов";
        }

        function startCountdown() {
            const startedAt = Date.now();
            timeIsUp = false;

            download.classList.add("is-disabled");
            download.setAttribute("aria-disabled", "true");
            download.setAttribute("tabindex", "-1");
            download.href = BETA.releasesPage;
            progress.style.width = "0%";
            countdown.textContent = `Ссылка станет доступна через ${BETA.waitSeconds} с — прочитай предупреждения.`;

            timer = window.setInterval(() => {
                const elapsed = (Date.now() - startedAt) / 1000;
                const left = Math.max(0, BETA.waitSeconds - elapsed);

                progress.style.width = `${Math.min(100, (elapsed / BETA.waitSeconds) * 100)}%`;

                if (left > 0) {
                    countdown.textContent = `Ссылка станет доступна через ${Math.ceil(left)} с — прочитай предупреждения.`;
                    return;
                }

                window.clearInterval(timer);
                timer = null;
                timeIsUp = true;

                if (release) enableDownload();
                else countdown.textContent = "Готово, получаю ссылку…";
            }, 100);
        }

        releasePromise.then(enableDownload);

        function openDialog() {
            if (timer) window.clearInterval(timer);
            startCountdown();

            if (typeof dialog.showModal === "function") dialog.showModal();
            else dialog.setAttribute("open", "");
        }

        function closeDialog() {
            if (typeof dialog.close === "function") dialog.close();
            else dialog.removeAttribute("open");
        }

        trigger.addEventListener("click", (event) => {
            event.preventDefault();
            openDialog();
        });

        /* пока идёт таймер, ссылка не должна срабатывать ни мышью, ни с клавиатуры */
        download.addEventListener("click", (event) => {
            if (download.getAttribute("aria-disabled") === "true") event.preventDefault();
        });

        dialog.querySelectorAll("[data-beta-close]").forEach((button) => {
            button.addEventListener("click", closeDialog);
        });

        dialog.addEventListener("close", () => {
            if (timer) window.clearInterval(timer);
            timer = null;
        });

        dialog.addEventListener("click", (event) => {
            if (event.target !== dialog) return;

            const rect = dialog.getBoundingClientRect();
            const outside = event.clientX < rect.left || event.clientX > rect.right ||
                event.clientY < rect.top || event.clientY > rect.bottom;

            if (outside) closeDialog();
        });
    }

    /* ---------------------------------------------------------------------
       Просмотр скриншотов
       --------------------------------------------------------------------- */

    function initLightbox() {
        const dialog = document.getElementById("lightbox");
        const image = document.getElementById("lightbox-img");
        const caption = document.getElementById("lightbox-caption");
        if (!dialog || !image || !caption) return;

        const ANIM_MS = 180;
        let closeTimer = null;
        let closing = false;

        const prefersReducedMotion = () =>
            !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

        const isOpen = () => dialog.open || dialog.hasAttribute("open");

        const finishClose = () => {
            window.clearTimeout(closeTimer);
            closeTimer = null;
            closing = false;
            dialog.classList.remove("is-closing");
            if (typeof dialog.close === "function") dialog.close();
            else dialog.removeAttribute("open");
        };

        const close = () => {
            if (!isOpen() || closing) return;
            closing = true;
            dialog.classList.remove("is-open");

            if (prefersReducedMotion()) {
                finishClose();
                return;
            }

            dialog.classList.add("is-closing");
            closeTimer = window.setTimeout(finishClose, ANIM_MS);
        };

        const open = (img, text) => {
            window.clearTimeout(closeTimer);
            closeTimer = null;
            closing = false;

            image.src = img.currentSrc || img.src;
            image.alt = img.alt || "";
            caption.textContent = text ? text.textContent.replace(/\s+/g, " ").trim() : "";

            dialog.classList.remove("is-closing", "is-open");

            if (typeof dialog.showModal === "function") dialog.showModal();
            else dialog.setAttribute("open", "");

            /* запускаем переход после отрисовки стартового состояния */
            void dialog.offsetWidth;
            window.requestAnimationFrame(() => dialog.classList.add("is-open"));
        };

        document.querySelectorAll(".shot__btn").forEach((button) => {
            button.addEventListener("click", () => {
                const img = button.querySelector("img");
                if (!img) return;

                const figure = button.closest(".shot");
                const text = figure ? figure.querySelector("figcaption") : null;
                open(img, text);
            });
        });

        dialog.querySelectorAll("[data-lightbox-close]").forEach((button) => {
            button.addEventListener("click", close);
        });

        dialog.addEventListener("cancel", (event) => {
            event.preventDefault();
            close();
        });

        dialog.addEventListener("click", (event) => {
            if (event.target !== dialog) return;

            const rect = dialog.getBoundingClientRect();
            const outside = event.clientX < rect.left || event.clientX > rect.right ||
                event.clientY < rect.top || event.clientY > rect.bottom;

            if (outside) close();
        });

        dialog.addEventListener("close", () => {
            window.clearTimeout(closeTimer);
            closeTimer = null;
            closing = false;
            dialog.classList.remove("is-open", "is-closing");
            image.removeAttribute("src");
        });
    }

    /* ---------------------------------------------------------------------
       Запуск
       --------------------------------------------------------------------- */

    function init() {
        const year = document.getElementById("year");
        if (year) year.textContent = String(new Date().getFullYear());

        initTheme();
        initMenu();
        initVersion();
        initExeSize();
        initChangelog();
        initBeta();
        initLightbox();
    }

    /* Чистые функции для тестов */
    window.WOTBO = {
        normalizeVersion,
        compareVersions,
        parseChangelog,
        parseLastchange,
        parseNotes,
        cleanMarkdown,
        parseReleaseVersion,
        parseAssemblyVersion,
        parseChangelogVersion,
        extractBetaRelease,
        formatBetaMeta,
        formatSize,
        plural
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init, { once: true });
    } else {
        init();
    }
})();
