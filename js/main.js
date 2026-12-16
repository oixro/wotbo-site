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

    async function initVersion() {
        const statVersion = document.getElementById("version-stat");
        const versionNodes = document.querySelectorAll("[data-version]");

        try {
            const raw = await loadText(`${RAW_BASE}/ver.json`);
            const version = normalizeVersion(raw);
            if (!version) throw new Error("Некорректный ответ ver.json");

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
        } catch (error) {
            if (statVersion && !statVersion.textContent) statVersion.textContent = "—";
            console.warn("WOTBO: не удалось загрузить версию —", error);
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
            if (item) current.items.push({ type: item[1], text: item[2].trim() });
            else current.items.push({ type: "", text: line.replace(/^[-•*]\s+/, "") });
        }

        return versions.filter((version) => version.items.length > 0);
    }

    /* Фолбэк: lastchange.json — первая строка версия, дальше пункты «- …» */
    function parseLastchange(text) {
        const lines = (text || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
        if (!lines.length) return [];

        const version = lines[0].replace(/^ver\s+/i, "").trim();
        if (!/^[\w.\-]+$/i.test(version)) return [];

        const items = [];
        for (const line of lines.slice(1)) {
            const marked = line.match(/^\[([+\-=!])\]\s*(.+)$/);
            if (marked) {
                items.push({ type: marked[1], text: marked[2].trim() });
                continue;
            }

            const bullet = line.match(/^(?:[-•*]|\d+[.)])\s+(.+)$/);
            if (bullet) items.push({ type: "", text: bullet[1].trim() });
        }

        return items.length ? [{ version, items }] : [];
    }

    function renderChangelog(container, versions) {
        container.replaceChildren();

        for (const version of versions) {
            const card = el("article", "log__card");
            const head = el("div", "log__head");
            const count = version.items.length;

            head.appendChild(el("b", "log__ver", `Ver ${version.version}`));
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
            const versions = parseChangelog(readme).slice(0, 3);

            if (!versions.length) throw new Error("В README нет списка версий");
            renderChangelog(container, versions);
        } catch (error) {
            console.warn("WOTBO: README недоступен, пробую lastchange.json —", error);

            try {
                const last = await loadText(`${RAW_BASE}/lastchange.json`);
                const versions = parseLastchange(last).slice(0, 1);

                if (!versions.length) throw new Error("Пустой список изменений");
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
       Beta: последняя удачная сборка master из GitHub Actions
       --------------------------------------------------------------------- */

    const BETA = {
        downloadUrl: "https://nightly.link/oixro/WOTBO-DARK-Source/workflows/build/master/WOTBO-x64.zip",
        actionsUrl: "https://github.com/oixro/WOTBO-DARK-Source/actions/workflows/build.yml",
        runsUrl: "https://api.github.com/repos/oixro/WOTBO-DARK-Source/actions/workflows/build.yml/runs?branch=master&status=success&per_page=1",
        changelogUrl: (sha) => `https://raw.githubusercontent.com/oixro/WOTBO-DARK-Source/${sha}/CHANGELOG.md`,
        cacheKey: "wotbo:beta-run:v2",
        cacheTtl: 10 * 60 * 1000,
        waitSeconds: 10
    };

    /* Первый раздел CHANGELOG.md: «## 2.34.2 — 2026-12-17» */
    function parseReleaseVersion(markdown) {
        const match = (markdown || "").match(/^##\s+([0-9][0-9A-Za-z.\-]*)/m);
        return match ? match[1] : null;
    }

    function extractBetaRun(payload) {
        const run = payload && Array.isArray(payload.workflow_runs) ? payload.workflow_runs[0] : null;
        if (!run || !run.head_sha) return null;

        return {
            runNumber: run.run_number || null,
            sha: String(run.head_sha).slice(0, 7),
            date: String(run.created_at || run.updated_at || "").slice(0, 10),
            page: run.html_url || BETA.actionsUrl
        };
    }

    function formatDate(iso) {
        const parts = String(iso || "").split("-");
        return parts.length === 3 ? `${parts[2]}.${parts[1]}.${parts[0]}` : "";
    }

    function formatBetaMeta(release) {
        if (!release) return "Последняя удачная сборка master · GitHub Actions";

        const parts = [release.version ? `WOTBO ${release.version} beta` : "Beta-сборка WOTBO"];
        if (release.runNumber) parts.push(`сборка #${release.runNumber}`);
        if (release.sha) parts.push(`коммит ${release.sha}`);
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

        const fallback = { version: null, url: BETA.downloadUrl, runNumber: null, sha: null, date: null, page: BETA.actionsUrl };

        try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT);

            let payload;
            try {
                const response = await fetch(BETA.runsUrl, {
                    signal: controller.signal,
                    cache: "no-store",
                    headers: { Accept: "application/vnd.github+json" }
                });
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                payload = await response.json();
            } finally {
                clearTimeout(timer);
            }

            const run = extractBetaRun(payload);
            if (!run) return fallback;

            const data = {
                version: null,
                url: BETA.downloadUrl,
                runNumber: run.runNumber,
                sha: run.sha,
                date: run.date,
                page: run.page
            };

            try {
                const changelog = await loadText(BETA.changelogUrl(run.sha));
                data.version = parseReleaseVersion(changelog);
            } catch (error) {
                /* версию не покажем — данных о сборке достаточно */
            }

            writeBetaCache(data);
            return data;
        } catch (error) {
            console.warn("WOTBO: не удалось получить beta-сборку —", error);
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
            countdown.textContent = "Готово: ссылка на архив WOTBO-x64.zip";
        }

        function startCountdown() {
            const startedAt = Date.now();
            timeIsUp = false;

            download.classList.add("is-disabled");
            download.setAttribute("aria-disabled", "true");
            download.setAttribute("tabindex", "-1");
            download.href = BETA.downloadUrl;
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

        const close = () => {
            if (typeof dialog.close === "function") dialog.close();
            else dialog.removeAttribute("open");
        };

        document.querySelectorAll(".shot__btn").forEach((button) => {
            button.addEventListener("click", () => {
                const img = button.querySelector("img");
                if (!img) return;

                const figure = button.closest(".shot");
                const text = figure ? figure.querySelector("figcaption") : null;

                image.src = img.currentSrc || img.src;
                image.alt = img.alt || "";
                caption.textContent = text ? text.textContent.replace(/\s+/g, " ").trim() : "";

                if (typeof dialog.showModal === "function") dialog.showModal();
                else dialog.setAttribute("open", "");
            });
        });

        dialog.querySelectorAll("[data-lightbox-close]").forEach((button) => {
            button.addEventListener("click", close);
        });

        dialog.addEventListener("click", (event) => {
            if (event.target !== dialog) return;

            const rect = dialog.getBoundingClientRect();
            const outside = event.clientX < rect.left || event.clientX > rect.right ||
                event.clientY < rect.top || event.clientY > rect.bottom;

            if (outside) close();
        });

        dialog.addEventListener("close", () => {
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
        initChangelog();
        initBeta();
        initLightbox();
    }

    /* Чистые функции для тестов */
    window.WOTBO = {
        normalizeVersion,
        parseChangelog,
        parseLastchange,
        parseReleaseVersion,
        extractBetaRun,
        formatBetaMeta,
        plural
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init, { once: true });
    } else {
        init();
    }
})();
