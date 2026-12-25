/* WOTBO — geometric sculptures.
   Renders vector silhouettes as grids of tiny geometric primitives (rounded squares, circles
   and rings) on a 2D canvas. The hero and outro use the WOTBO gear mark (never the Windows
   logo); story steps morph the same tiles into feature icons. No dependencies. */
(function () {
    "use strict";

    const TAU = Math.PI * 2;
    const SHAPE_SIZE = 480;
    const SHAPE_CACHE = new Map();
    let SPRITES = {};
    let SPARK = {};

    function mulberry32(seed) {
        let a = seed >>> 0;
        return function () {
            a = (a + 0x6D2B79F5) >>> 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function clamp(v, lo, hi) {
        return v < lo ? lo : v > hi ? hi : v;
    }

    function easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function roundRect(ctx, x, y, w, h, r) {
        const rr = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + rr, y);
        ctx.arcTo(x + w, y, x + w, y + h, rr);
        ctx.arcTo(x + w, y + h, x, y + h, rr);
        ctx.arcTo(x, y + h, x, y, rr);
        ctx.arcTo(x, y, x + w, y, rr);
        ctx.closePath();
    }

    function sparkPath(ctx, cx, cy, R) {
        const waist = R * 0.13;
        ctx.beginPath();
        ctx.moveTo(cx, cy - R);
        ctx.quadraticCurveTo(cx + waist, cy - waist, cx + R, cy);
        ctx.quadraticCurveTo(cx + waist, cy + waist, cx, cy + R);
        ctx.quadraticCurveTo(cx - waist, cy + waist, cx - R, cy);
        ctx.quadraticCurveTo(cx - waist, cy - waist, cx, cy - R);
        ctx.closePath();
        ctx.fill();
    }

    /* The WOTBO mark: an eight-tooth cog with a round hub hole. Filled white on the mask. */
    function drawGear(ctx) {
        const S = SHAPE_SIZE;
        ctx.save();
        ctx.translate(S / 2, S / 2);
        ctx.fillStyle = "#ffffff";

        // eight chunky teeth
        for (let i = 0; i < 8; i++) {
            ctx.save();
            ctx.rotate((-22.5 + i * 45) * Math.PI / 180);
            roundRect(ctx, -48, -224, 96, 122, 24);
            ctx.fill();
            ctx.restore();
        }
        // body disc
        ctx.beginPath();
        ctx.arc(0, 0, 148, 0, TAU);
        ctx.fill();

        // centre hole (punched out of the mask)
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath();
        ctx.arc(0, 0, 64, 0, TAU);
        ctx.fill();
        ctx.globalCompositeOperation = "source-over";
        ctx.restore();
    }

    /* Vector silhouettes. Each fills a 480x480 mask in white. */
    function drawShape(name, ctx) {
        const S = SHAPE_SIZE;
        ctx.clearRect(0, 0, S, S);
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#ffffff";
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        switch (name) {
            case "sliders": {
                const ys = [128, 240, 352];
                const knobs = [0.68, 0.32, 0.76];
                ys.forEach((y, i) => {
                    roundRect(ctx, 56, y - 11, 368, 22, 11);
                    ctx.fill();
                    ctx.beginPath();
                    ctx.arc(56 + 368 * knobs[i], y, 37, 0, TAU);
                    ctx.fill();
                });
                // little value nodes at the track ends
                ctx.globalAlpha = 0.85;
                ys.forEach((y) => {
                    ctx.beginPath(); ctx.arc(74, y, 6, 0, TAU); ctx.fill();
                    ctx.beginPath(); ctx.arc(406, y, 6, 0, TAU); ctx.fill();
                });
                ctx.globalAlpha = 1;
                break;
            }
            case "sparkle": {
                sparkPath(ctx, 236, 244, 172);
                sparkPath(ctx, 368, 108, 50);
                sparkPath(ctx, 104, 364, 38);
                const glints = [[395, 384, 15], [86, 92, 13], [398, 232, 9], [58, 232, 8], [204, 78, 9], [260, 412, 8]];
                glints.forEach(([x, y, r]) => {
                    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
                });
                break;
            }
            case "apps": {
                const m = 54;
                const gap = 21;
                const size = (S - 2 * m - 2 * gap) / 3;
                for (let r = 0; r < 3; r++) {
                    for (let c = 0; c < 3; c++) {
                        roundRect(ctx, m + c * (size + gap), m + r * (size + gap), size, size, 30);
                        ctx.fill();
                    }
                }
                break;
            }
            case "undo": {
                const cx = 240, cy = 248, rad = 144;
                ctx.lineWidth = 35;
                const start = -Math.PI * 0.34;
                const end = Math.PI * 1.24;
                ctx.beginPath();
                ctx.arc(cx, cy, rad, start, end);
                ctx.stroke();
                const ax = cx + rad * Math.cos(start);
                const ay = cy + rad * Math.sin(start);
                ctx.save();
                ctx.translate(ax, ay);
                ctx.rotate(start + Math.PI / 2);
                ctx.beginPath();
                ctx.moveTo(-50, 12);
                ctx.lineTo(32, 12);
                ctx.lineTo(-12, -58);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
                ctx.lineWidth = 30;
                ctx.beginPath();
                ctx.moveTo(196, 250);
                ctx.lineTo(230, 286);
                ctx.lineTo(294, 210);
                ctx.stroke();
                break;
            }
            case "gear":
            default: {
                drawGear(ctx);
                break;
            }
        }
    }

    function getShapePoints(name, count) {
        const key = name + ":" + count;
        if (SHAPE_CACHE.has(key)) return SHAPE_CACHE.get(key);

        const c = document.createElement("canvas");
        c.width = c.height = SHAPE_SIZE;
        const ctx = c.getContext("2d", { willReadFrequently: true });
        drawShape(name, ctx);
        const data = ctx.getImageData(0, 0, SHAPE_SIZE, SHAPE_SIZE).data;
        const candidates = [];
        const stride = 2;

        for (let y = stride; y < SHAPE_SIZE - stride; y += stride) {
            for (let x = stride; x < SHAPE_SIZE - stride; x += stride) {
                if (data[(y * SHAPE_SIZE + x) * 4 + 3] > 128) {
                    candidates.push([x, y]);
                }
            }
        }

        const rng = mulberry32(9441 + name.length * 131 + name.charCodeAt(0) * 7);
        const pts = new Array(count);
        const total = candidates.length;

        // Stratified pick along the rasterised mask + small jitter: even fill, no holes.
        for (let i = 0; i < count; i++) {
            const raw = (i + 0.2 + rng() * 0.6) * total / count;
            const base = candidates[Math.min(total - 1, Math.floor(raw) % total)];
            const nx = clamp((base[0] + (rng() - 0.5) * 3.2) / SHAPE_SIZE * 2 - 1, -0.94, 0.94);
            const ny = clamp((base[1] + (rng() - 0.5) * 3.2) / SHAPE_SIZE * 2 - 1, -0.94, 0.94);
            pts[i] = [nx, ny];
        }
        SHAPE_CACHE.set(key, pts);
        return pts;
    }

    /* Tile sprites: variant 0 = rounded square, 1 = filled circle, 2 = ring with a dot. */
    function tileSprite(variant, tone, theme) {
        const S = 96;
        const c = document.createElement("canvas");
        c.width = c.height = S;
        const g = c.getContext("2d");
        g.translate(S / 2, S / 2);
        const light = theme === "light";
        const palettes = light ? [
            ["rgba(34, 42, 58, .98)", "rgba(72, 84, 106, .96)", "rgba(132, 144, 166, .9)"],  // ink slate
            ["rgba(24, 53, 86, .97)", "rgba(52, 92, 132, .94)", "rgba(118, 150, 188, .88)"], // cool blue
            ["rgba(94, 105, 124, .9)", "rgba(136, 146, 164, .84)", "rgba(172, 181, 196, .78)"] // dim
        ] : [
            ["rgba(255,255,255,1)", "rgba(222,228,240,.98)", "rgba(146,156,180,.94)"],   // silver
            ["rgba(240,248,255,1)", "rgba(178,203,242,.97)", "rgba(96,122,164,.92)"],     // cool
            ["rgba(206,213,228,.92)", "rgba(130,140,162,.86)", "rgba(72,80,98,.78)"]      // dim
        ];
        const pal = palettes[tone] || palettes[0];

        // soft halo so primitives read as a cluster on both themes
        const halo = g.createRadialGradient(0, 0, 4, 0, 0, 43);
        if (light) {
            halo.addColorStop(0, tone === 2 ? "rgba(55, 70, 98, .1)" : "rgba(55, 72, 102, .15)");
            halo.addColorStop(1, "rgba(55, 72, 102, 0)");
        } else {
            halo.addColorStop(0, tone === 2 ? "rgba(200,212,236,.16)" : "rgba(210,226,255,.22)");
            halo.addColorStop(1, "rgba(210,226,255,0)");
        }
        g.fillStyle = halo;
        g.beginPath(); g.arc(0, 0, 43, 0, TAU); g.fill();

        if (variant === 2) {
            // clean ring with a small central dot
            g.lineWidth = 5.2;
            g.strokeStyle = light ? pal[0] : pal[1];
            g.beginPath();
            g.arc(0, 0, 23, 0, TAU);
            g.stroke();
            g.fillStyle = light ? pal[1] : pal[0];
            g.beginPath();
            g.arc(0, 0, 5.2, 0, TAU);
            g.fill();
        } else if (variant === 1) {
            // solid circle with a soft light from the top-left
            const r = 25;
            const grad = g.createRadialGradient(-r * 0.38, -r * 0.42, r * 0.08, 0, 0, r * 1.08);
            grad.addColorStop(0, pal[light ? 1 : 0]);
            grad.addColorStop(0.55, pal[light ? 2 : 1]);
            grad.addColorStop(1, pal[light ? 2 : 2]);
            g.fillStyle = grad;
            g.beginPath();
            g.arc(0, 0, r, 0, TAU);
            g.fill();
            g.strokeStyle = light ? "rgba(255,255,255,.26)" : "rgba(255,255,255,.34)";
            g.lineWidth = 1.2;
            g.beginPath();
            g.arc(0, 0, r - 1.6, 0, TAU);
            g.stroke();
        } else {
            // rounded square with a tiny square core
            const r = 26;
            const grad = g.createLinearGradient(-r, -r, r, r);
            grad.addColorStop(0, pal[light ? 1 : 0]);
            grad.addColorStop(0.55, pal[light ? 2 : 1]);
            grad.addColorStop(1, pal[light ? 2 : 2]);
            g.fillStyle = grad;
            roundRect(g, -r, -r, r * 2, r * 2, 6.5);
            g.fill();

            g.strokeStyle = light ? "rgba(255,255,255,.24)" : "rgba(255,255,255,.36)";
            g.lineWidth = 1.2;
            roundRect(g, -r + 1.6, -r + 1.6, r * 2 - 3.2, r * 2 - 3.2, 5.5);
            g.stroke();
            g.fillStyle = light ? "rgba(8, 12, 20, .34)" : "rgba(10,12,18,.34)";
            roundRect(g, -5.5, -5.5, 11, 11, 2.2);
            g.fill();
        }
        return c;
    }

    /* Tiny round dot that orbits the sculpture. */
    function moteSprite(theme) {
        const S = 64;
        const c = document.createElement("canvas");
        c.width = c.height = S;
        const g = c.getContext("2d");
        const light = theme === "light";
        const grad = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
        if (light) {
            grad.addColorStop(0, "rgba(28, 42, 66, .9)");
            grad.addColorStop(0.24, "rgba(56, 78, 112, .38)");
            grad.addColorStop(0.58, "rgba(80, 102, 140, .1)");
            grad.addColorStop(1, "rgba(80, 102, 140, 0)");
        } else {
            grad.addColorStop(0, "rgba(232,240,255,.95)");
            grad.addColorStop(0.24, "rgba(196,214,250,.5)");
            grad.addColorStop(0.58, "rgba(170,190,235,.13)");
            grad.addColorStop(1, "rgba(170,190,235,0)");
        }
        g.fillStyle = grad;
        g.fillRect(0, 0, S, S);
        g.fillStyle = light ? "rgba(26, 38, 60, .94)" : "rgba(244,248,255,.95)";
        g.beginPath();
        g.arc(S / 2, S / 2, 4.2, 0, TAU);
        g.fill();
        return c;
    }

    function getSprites(theme) {
        const key = theme === "light" ? "light" : "dark";
        if (!SPRITES[key]) {
            const tiles = [];
            for (let v = 0; v < 3; v++) {
                tiles[v] = [];
                for (let t = 0; t < 3; t++) tiles[v][t] = tileSprite(v, t, key);
            }
            SPRITES[key] = tiles;
            SPARK[key] = moteSprite(key);
        }
        return { tiles: SPRITES[key], spark: SPARK[key] };
    }

    class TileSculpture {
        constructor(canvas, options = {}) {
            if (!canvas) throw new Error("TileSculpture: canvas is required");
            this.canvas = canvas;
            this.ctx = canvas.getContext("2d");
            this.count = options.count || 1150;
            this.shape = options.shape || "gear";
            this.fireflies = options.fireflies !== false;
            this.intro = options.intro !== false;
            this.reduced = options.reduced != null
                ? options.reduced
                : (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
            this.seed = options.seed || 7;
            this.rng = mulberry32(20261225 + this.seed * 977 + this.count);
            this.theme = options.theme === "light" ? "light" : "dark";
            const assets = getSprites(this.theme);
            this.sprites = assets.tiles;
            this.spark = assets.spark;

            this.w = 0;
            this.h = 0;
            this.R = 100;
            this.dpr = 1;
            this.time = 0;
            this.t0 = 0;
            this.raf = 0;
            this.running = false;
            this.started = false;
            this.onFrame = options.onFrame || null;

            this.morphAt = null;
            this.morphDur = 1.25;
            this.burstAt = null;
            this.mx = 0;
            this.my = 0;
            this.tmx = 0;
            this.tmy = 0;
            this.phase0 = this.rng() * TAU;

            this._buildParticles();
            this._resize();
            this._observe();

            if (this.reduced) this.renderAt(0, true);
        }

        _buildParticles() {
            const pts = getShapePoints(this.shape, this.count);
            const rng = this.rng;
            this.particles = new Array(this.count);

            for (let i = 0; i < this.count; i++) {
                const scatterAngle = rng() * TAU;
                const scatterRad = 1.02 + rng() * 0.24;
                const tonePick = rng();
                const tone = tonePick < 0.48 ? 0 : tonePick < 0.86 ? 1 : 2;
                const variantPick = rng();
                const variant = variantPick < 0.56 ? 0 : variantPick < 0.80 ? 1 : 2;
                const z = rng();
                const baseSize = variant === 2 ? 0.96 + rng() * 0.38 : variant === 1 ? 0.88 + rng() * 0.36 : 0.82 + rng() * 0.40;
                const p = {
                    tx: pts[i][0],
                    ty: pts[i][1],
                    sx: Math.cos(scatterAngle) * scatterRad,
                    sy: Math.sin(scatterAngle) * scatterRad * 0.82,
                    delay: rng() * 0.34,
                    size: baseSize,
                    rot: (rng() - 0.5) * 0.22,
                    spin: (rng() - 0.5) * 0.7,
                    phase: rng() * TAU,
                    freq: 0.45 + rng() * 0.75,
                    variant,
                    tone,
                    alpha: tone === 2 ? 0.55 + rng() * 0.25 : 0.8 + rng() * 0.2,
                    z,
                    swirl: (rng() - 0.5) * 1.25,
                    burstX: 0,
                    burstY: 0,
                    tw: 0.6 + rng() * 1.2,
                    layer: rng()
                };
                const ba = rng() * TAU;
                const bm = 0.45 + rng() * 0.65;
                p.burstX = Math.cos(ba) * bm;
                p.burstY = Math.sin(ba) * bm * 0.9;
                this.particles[i] = p;
            }

            // lit pixels orbiting close to the silhouette (kept inside the canvas so nothing is clipped)
            this.flies = [];
            if (this.fireflies) {
                const n = 18;
                for (let i = 0; i < n; i++) {
                    this.flies.push({
                        angle: rng() * TAU,
                        speed: (0.12 + rng() * 0.22) * (rng() < 0.5 ? -1 : 1),
                        radius: 1.04 + rng() * 0.12,
                        flat: 0.78 + rng() * 0.16,
                        size: 0.020 + rng() * 0.026,
                        phase: rng() * TAU,
                        drift: 0.25 + rng() * 0.5
                    });
                }
            }
        }

        _observe() {
            if (typeof ResizeObserver !== "undefined") {
                this._ro = new ResizeObserver(() => this._resize());
                this._ro.observe(this.canvas);
            } else {
                this._onWinResize = () => this._resize();
                window.addEventListener("resize", this._onWinResize);
            }
        }

        _resize() {
            const rect = this.canvas.getBoundingClientRect();
            const w = Math.max(1, Math.round(rect.width));
            const h = Math.max(1, Math.round(rect.height));
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            if (w === this.w && h === this.h && dpr === this.dpr) return;
            this.w = w;
            this.h = h;
            this.dpr = dpr;
            this.canvas.width = Math.round(w * dpr);
            this.canvas.height = Math.round(h * dpr);
            this.R = Math.min(w, h) * 0.37;
            this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            this.sizePx = clamp(this.R * 0.09, 6.0, 17.0);
            if (!this.running) this.renderAt(this.time, true);
        }

        /* Current position of a particle, including any in-flight morph. */
        _pos(p, t) {
            let nx = p.tx;
            let ny = p.ty;
            if (this.morphAt != null) {
                const u = clamp((t - this.morphAt - p.delay * 0.42) / (this.morphDur * (1 - 0.28 * p.delay)), 0, 1);
                if (u > 0) {
                    const e = easeInOutCubic(u);
                    nx = p.sx + (p.tx - p.sx) * e;
                    ny = p.sy + (p.ty - p.sy) * e;
                    if (u < 1) {
                        const dx = p.tx - p.sx;
                        const dy = p.ty - p.sy;
                        const arc = Math.sin(Math.PI * e) * p.swirl * 0.55;
                        nx += -dy * arc;
                        ny += dx * arc;
                    }
                } else {
                    nx = p.sx;
                    ny = p.sy;
                }
            }
            return [nx, ny];
        }

        setTheme(theme) {
            const next = theme === "light" ? "light" : "dark";
            if (this.theme === next) return;
            this.theme = next;
            const assets = getSprites(next);
            this.sprites = assets.tiles;
            this.spark = assets.spark;
            if (this.reduced || !this.running) this.renderAt(this.time, true);
        }

        setReduced(value) {
            const next = !!value;
            if (this.reduced === next) return;
            this.reduced = next;
            if (next) {
                this.stop();
                this.setShape(this.shape, { instant: true });
            } else {
                this.morphAt = null;
                this.burstAt = null;
                this.t0 = performance.now() / 1000 - this.time;
            }
        }

        setShape(name, options = {}) {
            if (!name) return;
            const t = this.time;
            const pts = getShapePoints(name, this.count);
            this.shape = name;

            if (options.instant || this.reduced) {
                for (let i = 0; i < this.count; i++) {
                    const p = this.particles[i];
                    p.tx = p.sx = pts[i][0];
                    p.ty = p.sy = pts[i][1];
                }
                this.morphAt = null;
                this.burstAt = null;
                if (this.reduced || !this.running) this.renderAt(t, true);
                return;
            }

            for (let i = 0; i < this.count; i++) {
                const p = this.particles[i];
                const cur = this._pos(p, t);
                p.sx = cur[0];
                p.sy = cur[1];
                p.tx = pts[i][0];
                p.ty = pts[i][1];
                p.swirl = (this.rng() - 0.5) * 1.2;
                p.delay = this.rng() * 0.34;
            }
            this.morphAt = t;
            this.morphDur = options.duration || 1.25;
            this.burstAt = null;
        }

        burst() {
            if (this.reduced) return;
            this.burstAt = this.time;
            for (const p of this.particles) {
                const a = Math.atan2(p.ty, p.tx) + (this.rng() - 0.5) * 2.6;
                const m = 0.35 + this.rng() * 0.62;
                p.burstX = Math.cos(a) * m;
                p.burstY = Math.sin(a) * m * 0.9;
            }
        }

        setPointer(nx, ny) {
            this.tmx = clamp(nx, -1, 1);
            this.tmy = clamp(ny, -1, 1);
        }

        start() {
            if (this.running) return;
            if (this.reduced) {
                this.renderAt(0, true);
                return;
            }
            this.running = true;
            this.t0 = performance.now() / 1000 - this.time;
            if (!this.started) {
                this.started = true;
                if (this.intro && this.morphAt == null) {
                    this.time = 0;
                    this.morphAt = 0.22;
                    this.morphDur = 1.5;
                }
            }
            const loop = (now) => {
                if (!this.running) return;
                this.raf = requestAnimationFrame(loop);
                this.time = now / 1000 - this.t0;
                if (this.morphAt != null && this.time > this.morphAt + this.morphDur + 0.2) {
                    this.morphAt = null;
                }
                if (this.burstAt != null && this.time > this.burstAt + 1.05) this.burstAt = null;
                const k = 1 - Math.exp(-0.075);
                this.mx += (this.tmx - this.mx) * k;
                this.my += (this.tmy - this.my) * k;
                // Subtle idle breathing only needs 30 fps; morphs, bursts and pointer tilt run at full rate.
                const busy = this.morphAt != null || this.burstAt != null
                    || Math.abs(this.tmx - this.mx) > 0.004 || Math.abs(this.tmy - this.my) > 0.004;
                if (busy || now - (this._lastDraw || 0) >= 31) {
                    this._lastDraw = now;
                    this.renderAt(this.time, false);
                }
            };
            this.raf = requestAnimationFrame(loop);
        }

        stop() {
            this.running = false;
            if (this.raf) cancelAnimationFrame(this.raf);
            this.raf = 0;
        }

        renderAt(t, force) {
            if (this.reduced && !force) return;
            const ctx = this.ctx;
            const w = this.w;
            const h = this.h;
            const dpr = this.dpr;
            if (!w || !h) return;

            ctx.clearRect(0, 0, w, h);

            const R = this.R;
            const bob = this.reduced ? 0 : Math.sin(t * 0.72 + this.phase0) * R * 0.022;
            const cx = w / 2;
            const cy = h / 2 + bob;
            const mx = this.mx;
            const my = this.my;

            // Soft aura, fully transparent before the canvas edge — no visible square around the mark.
            const auraR = Math.min(w, h) * 0.5;
            const aura = ctx.createRadialGradient(cx, cy, R * 0.15, cx, cy, auraR);
            if (this.theme === "light") {
                aura.addColorStop(0, "rgba(48, 68, 104, 0.07)");
                aura.addColorStop(0.58, "rgba(62, 84, 122, 0.032)");
                aura.addColorStop(1, "rgba(62, 84, 122, 0)");
            } else {
                aura.addColorStop(0, "rgba(188,206,244,0.085)");
                aura.addColorStop(0.58, "rgba(170,190,235,0.035)");
                aura.addColorStop(1, "rgba(170,190,235,0)");
            }
            ctx.fillStyle = aura;
            ctx.fillRect(0, 0, w, h);

            // lit pixels orbiting just outside the silhouette
            if (this.flies && !this.reduced) {
                ctx.globalCompositeOperation = "lighter";
                for (const f of this.flies) {
                    const a = f.angle + t * f.speed;
                    const rr = R * (f.radius + Math.sin(t * f.drift + f.phase) * 0.035);
                    const fx = cx + Math.cos(a) * rr + mx * R * 0.05;
                    const fy = cy + Math.sin(a) * rr * f.flat + my * R * 0.04 + Math.sin(t * 0.5 + f.phase) * R * 0.035;
                    const size = R * f.size * (1.5 + 0.5 * Math.sin(t * 1.3 + f.phase));
                    ctx.globalAlpha = 0.4 + 0.26 * Math.sin(t * 1.7 + f.phase * 2);
                    ctx.drawImage(this.spark, fx - size, fy - size, size * 2, size * 2);
                }
                ctx.globalCompositeOperation = "source-over";
                ctx.globalAlpha = 1;
            }

            const burstT = this.burstAt != null ? (t - this.burstAt) / 1.0 : -1;
            const burstEase = burstT >= 0 && burstT <= 1 ? Math.sin(Math.PI * burstT) : 0;
            const baseSize = this.sizePx;

            for (let i = 0; i < this.count; i++) {
                const p = this.particles[i];
                let nx = p.tx;
                let ny = p.ty;

                if (this.morphAt != null) {
                    const u = clamp((t - this.morphAt - p.delay * 0.42) / (this.morphDur * (1 - 0.28 * p.delay)), 0, 1);
                    const e = easeInOutCubic(u);
                    nx = p.sx + (p.tx - p.sx) * e;
                    ny = p.sy + (p.ty - p.sy) * e;
                    if (u > 0 && u < 1) {
                        const arc = Math.sin(Math.PI * e) * p.swirl * 0.55;
                        nx += -(p.ty - p.sy) * arc;
                        ny += (p.tx - p.sx) * arc;
                    }
                }

                if (burstEase > 0) {
                    nx += p.burstX * burstEase * 0.46;
                    ny += p.burstY * burstEase * 0.46;
                }

                const breathX = this.reduced ? 0 : Math.sin(t * p.freq + p.phase) * 0.0055;
                const breathY = this.reduced ? 0 : Math.cos(t * p.freq * 0.83 + p.phase * 1.7) * 0.0055;
                const par = (0.022 + p.z * 0.03);
                const px = cx + (nx + breathX) * R + mx * par * R;
                const py = cy + (ny + breathY) * R + my * par * R;

                const twinkle = this.reduced ? 0.94 : 0.8 + 0.2 * Math.sin(t * p.tw + p.phase * 2.1);
                const pulse = this.reduced ? 1 : 0.94 + 0.07 * Math.sin(t * p.tw * 0.7 + p.phase);
                const size = baseSize * p.size * pulse * (1 + burstEase * 0.08);
                const rot = p.rot + (this.reduced ? 0 : Math.sin(t * 0.34 + p.phase) * 0.2 + t * p.spin * 0.06);
                const alpha = clamp(p.alpha * twinkle, 0, 1);

                ctx.globalAlpha = alpha;
                const k = size / 96;
                const cs = Math.cos(rot) * k * dpr;
                const sn = Math.sin(rot) * k * dpr;
                ctx.setTransform(cs, sn, -sn, cs, px * dpr, py * dpr);
                ctx.drawImage(this.sprites[p.variant][p.tone], -48, -48);
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.globalAlpha = 1;

            if (typeof this.onFrame === "function") this.onFrame(t);
        }

        destroy() {
            this.stop();
            if (this._ro) this._ro.disconnect();
            if (this._onWinResize) window.removeEventListener("resize", this._onWinResize);
        }
    }

    window.WotboSculpture = { TileSculpture, shapes: ["gear", "sliders", "sparkle", "apps", "undo"] };
})();
