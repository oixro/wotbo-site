/* WOTBO — 3D geometric grid.
   A single WebGL canvas behind the page: an endless square grid receding in perspective, with thin
   lines, dots at the crossings and a few sparse circles and rectangles — the same calm square grid
   as the main WOTBO site, but built in 3D. Pointer moves the camera, a click sends a ring across
   the plane. Falls back to Canvas 2D when WebGL is absent or the context is lost. */
(function () {
    "use strict";

    let canvas = document.getElementById("field");
    if (!canvas) return;

    const reduceQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    let reduced = !!(reduceQuery && reduceQuery.matches);
    if (reduceQuery && typeof reduceQuery.addEventListener === "function") {
        reduceQuery.addEventListener("change", (e) => {
            reduced = e.matches;
            if (api.onReducedChange) api.onReducedChange(reduced);
        });
    }

    let theme = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    let accent = [1, 1, 1];

    const api = {
        ready: false,
        mode: "webgl",
        pulse: () => {},
        setBright: () => {},
        setTheme: () => {},
        getTheme: () => theme,
        setAccent: (value) => {
            if (!Array.isArray(value) || value.length < 3) return;
            const next = [0, 1, 2].map((i) => {
                const n = Number(value[i]);
                return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 1;
            });
            if (next[0] === accent[0] && next[1] === accent[1] && next[2] === accent[2]) return;
            accent = next;
            if (api.onAccentChange) api.onAccentChange();
        },
        getAccent: () => accent.slice(),
        onAccentChange: null,
        onReducedChange: null
    };

    const FOV_TAN = Math.tan(19 * Math.PI / 180);
    const CAM_HEIGHT = 7.0;

    function mulberry32(seed) {
        let a = seed >>> 0;
        return function () {
            a = (a + 0x6D2B79F5) >>> 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function hash2(x, y) {
        let px = (x * 123.34) % 1;
        let py = (y * 456.21) % 1;
        if (px < 0) px += 1;
        if (py < 0) py += 1;
        const d = px * (px + 45.32) + py * (py + 45.32);
        px += d; py += d;
        const v = (px * py) % 1;
        return v < 0 ? v + 1 : v;
    }

    function norm3(v) {
        const l = Math.hypot(v[0], v[1], v[2]) || 1;
        return [v[0] / l, v[1] / l, v[2] / l];
    }

    function cross3(a, b) {
        return [
            a[1] * b[2] - a[2] * b[1],
            a[2] * b[0] - a[0] * b[2],
            a[0] * b[1] - a[1] * b[0]
        ];
    }

    function cameraAt(t, mx, my, aspect) {
        const idleX = Math.sin(t * 0.055) * 0.44;
        const idleY = Math.cos(t * 0.043) * 0.2;
        const pos = [mx * 0.75 + idleX * 0.5, CAM_HEIGHT + my * 0.55 + idleY, -4.2];
        const target = [mx * 0.45 + idleX, 0, 0.9 + my * 0.4];
        const fwd = norm3([target[0] - pos[0], target[1] - pos[1], target[2] - pos[2]]);
        const right = norm3(cross3(fwd, [0, 1, 0]));
        const up = cross3(right, fwd);
        return { pos, fwd, right, up, tanHalf: FOV_TAN, aspect };
    }

    function pixelToPlane(cam, clientX, clientY, w, h) {
        const nx = (clientX / Math.max(1, w)) * 2 - 1;
        const ny = 1 - (clientY / Math.max(1, h)) * 2;
        const rd = norm3([
            cam.fwd[0] + cam.right[0] * nx * cam.aspect * cam.tanHalf + cam.up[0] * ny * cam.tanHalf,
            cam.fwd[1] + cam.right[1] * nx * cam.aspect * cam.tanHalf + cam.up[1] * ny * cam.tanHalf,
            cam.fwd[2] + cam.right[2] * nx * cam.aspect * cam.tanHalf + cam.up[2] * ny * cam.tanHalf
        ]);
        if (rd[1] >= -0.0001) return null;
        const t = -cam.pos[1] / rd[1];
        return [cam.pos[0] + rd[0] * t, cam.pos[2] + rd[2] * t];
    }

    /* ------------------------------------------------------------------ */
    /* Canvas 2D fallback: the same 3D grid drawn with projected primitives */
    /* ------------------------------------------------------------------ */
    function initFallback() {
        api.mode = "2d";
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const rng = mulberry32(1234);
        const floats = [];
        for (let i = 0; i < 34; i++) {
            floats.push({
                x: (rng() - 0.5) * 22, z: -3 + rng() * 28, h: 0.8 + rng() * 1.4,
                r: 0.14 + rng() * 0.18, kind: rng() < 0.45 ? "ring" : rng() < 0.75 ? "dot" : "rect",
                ph: rng() * 6.28, drift: 0.3 + rng() * 0.5
            });
        }
        let w = 0, h = 0, dpr = 1, t = 0, raf = 0, last = 0, lastDraw = 0;
        let cam = cameraAt(0, 0, 0, 1);
        let ripple = { x: 0, z: 0, age: -1, active: false };

        function resize() {
            w = window.innerWidth; h = window.innerHeight; dpr = Math.min(window.devicePixelRatio || 1, 1.25);
            canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            cam = cameraAt(t, 0, 0, w / Math.max(1, h));
            if (reduced) draw(20);
        }

        function camPoint(p) {
            const dx = p[0] - cam.pos[0], dy = p[1] - cam.pos[1], dz = p[2] - cam.pos[2];
            return [
                dx * cam.right[0] + dy * cam.right[1] + dz * cam.right[2],
                dx * cam.up[0] + dy * cam.up[1] + dz * cam.up[2],
                dx * cam.fwd[0] + dy * cam.fwd[1] + dz * cam.fwd[2]
            ];
        }

        function project(cs) {
            const zc = Math.max(0.12, cs[2]);
            return [
                (cs[0] / (zc * cam.tanHalf * cam.aspect) * 0.5 + 0.5) * w,
                (0.5 - cs[1] / (zc * cam.tanHalf) * 0.5) * h,
                zc
            ];
        }

        function worldToScreen(p) {
            return project(camPoint(p));
        }

        function segment(a, b, color, width) {
            let ca = camPoint(a), cb = camPoint(b);
            const near = 0.16;
            if (ca[2] < near && cb[2] < near) return;
            if (ca[2] < near) {
                const k = (near - ca[2]) / (cb[2] - ca[2]);
                ca = [ca[0] + (cb[0] - ca[0]) * k, ca[1] + (cb[1] - ca[1]) * k, near];
            } else if (cb[2] < near) {
                const k = (near - cb[2]) / (ca[2] - cb[2]);
                cb = [cb[0] + (ca[0] - cb[0]) * k, cb[1] + (ca[1] - cb[1]) * k, near];
            }
            const pa = project(ca), pb = project(cb);
            if ((pa[0] < -120 && pb[0] < -120) || (pa[0] > w + 120 && pb[0] > w + 120)) return;
            if ((pa[1] < -120 && pb[1] < -120) || (pa[1] > h + 120 && pb[1] > h + 120)) return;
            ctx.strokeStyle = color;
            ctx.lineWidth = width;
            ctx.beginPath();
            ctx.moveTo(pa[0], pa[1]);
            ctx.lineTo(pb[0], pb[1]);
            ctx.stroke();
        }

        function ringWorld(cx, y, cz, radius, color, width, segments) {
            ctx.strokeStyle = color;
            ctx.lineWidth = width;
            ctx.beginPath();
            let started = false;
            for (let i = 0; i <= segments; i++) {
                const a = (i / segments) * Math.PI * 2;
                const p = worldToScreen([cx + Math.cos(a) * radius, y, cz + Math.sin(a) * radius]);
                if (!started) { ctx.moveTo(p[0], p[1]); started = true; }
                else ctx.lineTo(p[0], p[1]);
            }
            ctx.stroke();
        }

        function draw(time) {
            const aspect = w / Math.max(1, h);
            cam = cameraAt(time, 0, 0, aspect);
            const scroll = time * 0.22;
            const light = theme === "light";
            const C = light ? {
                bg0: "#fafbfd", bg1: "#f3f4f7", bg2: "#e9ebf0",
                line: "rgba(23,26,34,.15)", lineMajor: "rgba(23,26,34,.25)",
                dot: "rgba(23,26,34,.62)",
                ring: "rgba(23,26,34,.42)", accentDot: "rgba(23,26,34,.55)",
                boxFill: "rgba(23,26,34,.055)", boxEdge: "rgba(23,26,34,.4)", bigDot: "rgba(23,26,34,.48)",
                floatRing: "rgba(23,26,34,.45)", floatRect: "rgba(23,26,34,.4)", floatDot: "rgba(23,26,34,.52)",
                ripple: "rgba(20,28,44,.75)", vig0: "rgba(238,240,244,0)", vig1: "rgba(238,240,244,.8)"
            } : {
                bg0: "#15161b", bg1: "#0a0b0e", bg2: "#050506",
                line: "rgba(205,214,232,.125)", lineMajor: "rgba(205,214,232,.22)",
                dot: "rgba(222,230,246,.62)",
                ring: "rgba(214,224,244,.45)", accentDot: "rgba(222,230,246,.55)",
                boxFill: "rgba(210,220,242,.06)", boxEdge: "rgba(214,224,244,.42)", bigDot: "rgba(220,228,246,.5)",
                floatRing: "rgba(216,226,246,.55)", floatRect: "rgba(216,226,246,.5)", floatDot: "rgba(226,234,250,.6)",
                ripple: "rgba(232,240,255,.9)", vig0: "rgba(5,5,6,0)", vig1: "rgba(5,5,6,.82)"
            };
            const ar = Math.round(accent[0] * 255), ag = Math.round(accent[1] * 255), ab = Math.round(accent[2] * 255);
            const acc = (alpha) => "rgba(" + ar + "," + ag + "," + ab + "," + alpha + ")";
            C.ring = acc(light ? .42 : .45);
            C.accentDot = acc(light ? .55 : .58);
            C.boxEdge = acc(light ? .40 : .42);
            C.bigDot = acc(light ? .48 : .50);
            C.floatRing = acc(light ? .45 : .55);
            C.floatRect = acc(light ? .40 : .50);
            C.floatDot = acc(light ? .52 : .60);
            C.ripple = acc(light ? .75 : .9);

            const bg = ctx.createRadialGradient(w * 0.5, h * 0.42, 0, w * 0.5, h * 0.42, Math.max(w, h) * 0.72);
            bg.addColorStop(0, C.bg0);
            bg.addColorStop(0.55, C.bg1);
            bg.addColorStop(1, C.bg2);
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            ctx.save();
            ctx.globalAlpha = 0.62;

            // grid lines (perspective-projected, same 1.32× square lattice as WebGL)
            const GS = 1.32;
            const edgeX = Math.round(26 * GS), zFar = 52, zNear = -4;
            for (let x = -edgeX; x <= edgeX; x++) {
                const major = ((x % 5) + 5) % 5 === 0;
                const wx = x / GS;
                segment([wx, 0, zNear], [wx, 0, zFar], major ? C.lineMajor : C.line, major ? 1.3 : 1);
            }
            const kStart = Math.ceil(zNear * GS + scroll), kEnd = Math.floor(zFar * GS + scroll);
            for (let k = kStart; k <= kEnd; k++) {
                const wz = (k - scroll) / GS;
                const major = ((k % 5) + 5) % 5 === 0;
                segment([-edgeX / GS, 0, wz], [edgeX / GS, 0, wz], major ? C.lineMajor : C.line, major ? 1.3 : 1);
            }

            // dots at the grid crossings
            ctx.fillStyle = C.dot;
            const x0 = Math.round(-edgeX), x1 = Math.round(edgeX);
            const zStep = 1;
            for (let ix = x0; ix <= x1; ix++) {
                const wx = ix / GS;
                for (let iz = kStart; iz <= kEnd; iz += zStep) {
                    const wz = (iz - scroll) / GS;
                    const p = worldToScreen([wx, 0, wz]);
                    if (p[2] < 1.4 || p[0] < -10 || p[0] > w + 10 || p[1] < -10 || p[1] > h + 10) continue;
                    const zoom = (h * 0.5 / cam.tanHalf) / p[2];
                    const r = Math.max(0.75, Math.min(2.1, 0.02 / GS * zoom));
                    ctx.beginPath();
                    ctx.arc(p[0], p[1], r, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            // sparse circles and rectangles, one per some cells
            const cMin = Math.floor(zNear * GS + scroll) - 1, cMax = Math.floor(zFar * GS + scroll) + 1;
            const half = 0.205 / GS;
            for (let cx = -Math.round(18 * GS); cx <= Math.round(18 * GS); cx++) {
                for (let cz = cMin; cz <= cMax; cz++) {
                    const hsh = hash2(cx + 17.0, cz + 31.0);
                    if (hsh >= 0.069) continue;
                    const centerX = (cx + 0.5) / GS, centerZ = (cz + 0.5 - scroll) / GS;
                    const p = worldToScreen([centerX, 0, centerZ]);
                    if (p[2] < 1.5 || p[0] < -80 || p[0] > w + 80 || p[1] < -80 || p[1] > h + 80) continue;
                    const fade = Math.max(0, Math.min(1, 1.35 - p[2] / 34));
                    const zoom = (h * 0.5 / cam.tanHalf) / p[2];
                    ctx.save();
                    ctx.globalAlpha = 0.62 * fade;
                    if (hsh < 0.032) {
                        ringWorld(centerX, 0, centerZ, 0.26 / GS, C.ring, 1.2, 40);
                        if (hsh < 0.014) {
                            const r = Math.max(1.1, 0.042 / GS * zoom);
                            ctx.fillStyle = C.accentDot;
                            ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.fill();
                        }
                    } else if (hsh < 0.055) {
                        const q = [
                            worldToScreen([centerX - half, 0, centerZ - half]),
                            worldToScreen([centerX + half, 0, centerZ - half]),
                            worldToScreen([centerX + half, 0, centerZ + half]),
                            worldToScreen([centerX - half, 0, centerZ + half])
                        ];
                        ctx.beginPath();
                        ctx.moveTo(q[0][0], q[0][1]); ctx.lineTo(q[1][0], q[1][1]);
                        ctx.lineTo(q[2][0], q[2][1]); ctx.lineTo(q[3][0], q[3][1]); ctx.closePath();
                        ctx.fillStyle = C.boxFill;
                        ctx.fill();
                        ctx.strokeStyle = C.boxEdge;
                        ctx.lineWidth = 1.15;
                        ctx.stroke();
                    } else {
                        const r = Math.max(1.5, 0.068 / GS * zoom);
                        ctx.fillStyle = C.bigDot;
                        ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.fill();
                    }
                    ctx.restore();
                }
            }

            // floating primitives above the plane
            for (const f of floats) {
                const bob = Math.sin(time * f.drift + f.ph) * 0.12;
                const y = f.h + bob;
                const cs = camPoint([f.x, y, f.z]);
                if (cs[2] < 1.2) continue;
                const p = project(cs);
                if (p[0] < -80 || p[0] > w + 80 || p[1] < -80 || p[1] > h + 80) continue;
                const unit = (h * 0.5 / cam.tanHalf) / p[2];
                const rad = Math.max(2, f.r * unit);
                ctx.save();
                ctx.globalAlpha = 0.34 * Math.max(0, Math.min(1, 1.5 - p[2] / 32));
                if (f.kind === "ring") {
                    ctx.strokeStyle = C.floatRing;
                    ctx.lineWidth = 1.15;
                    ctx.beginPath(); ctx.arc(p[0], p[1], rad, 0, Math.PI * 2); ctx.stroke();
                } else if (f.kind === "rect") {
                    ctx.strokeStyle = C.floatRect;
                    ctx.lineWidth = 1.1;
                    const s = rad * 0.86;
                    ctx.strokeRect(p[0] - s, p[1] - s, s * 2, s * 2);
                } else {
                    ctx.fillStyle = C.floatDot;
                    ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(1.2, rad * 0.36), 0, Math.PI * 2); ctx.fill();
                }
                ctx.restore();
            }

            // click ring on the plane
            if (ripple.active) {
                const age = ripple.age;
                const radius = age * 3.2;
                if (radius > 0.02) {
                    ctx.save();
                    ctx.globalAlpha = 0.55 * Math.exp(-age * 1.5);
                    ringWorld(ripple.x, 0, ripple.z, radius, C.ripple, 2.2, 56);
                    ctx.restore();
                }
            }
            ctx.restore();

            // soft edge vignette
            const vig = ctx.createRadialGradient(w * 0.5, h * 0.46, Math.min(w, h) * 0.18, w * 0.5, h * 0.46, Math.max(w, h) * 0.72);
            vig.addColorStop(0, C.vig0);
            vig.addColorStop(1, C.vig1);
            ctx.fillStyle = vig;
            ctx.fillRect(0, 0, w, h);
        }

        function loop(now) {
            if (reduced || document.hidden) { raf = 0; return; }
            raf = requestAnimationFrame(loop);
            const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
            last = now; t += dt;
            if (ripple.active) {
                ripple.age += dt * 1.1;
                if (ripple.age > 2.4) ripple.active = false;
            }
            if (ripple.active || now - lastDraw >= 31) {
                lastDraw = now;
                draw(t);
            }
        }

        function start() {
            if (reduced) { draw(24); return; }
            if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
        }

        resize();
        window.addEventListener("resize", () => { resize(); draw(t); });
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = 0; } else start();
        });
        api.onReducedChange = (r) => { if (r) { if (raf) cancelAnimationFrame(raf); raf = 0; draw(24); } else start(); };
        api.pulse = (clientX, clientY) => {
            const hit = pixelToPlane(cam, clientX, clientY, w, h);
            if (!hit) return;
            ripple.x = hit[0]; ripple.z = hit[1]; ripple.age = 0.0001; ripple.active = true;
            if (reduced) draw(24);
        };
        api.setBright = () => {};
        api.setTheme = (value) => {
            const next = value === "light" ? "light" : "dark";
            if (theme === next) return;
            theme = next;
            if (reduced) draw(24);
            else if (!raf) draw(t);
        };
        api.onAccentChange = () => {
            if (reduced) draw(24);
            else if (!raf) draw(t);
        };
        start();
        api.ready = true;
        window.WotboScene = api;
    }

    /* ------------------------------------------------------------------ */
    /* WebGL                                                               */
    /* ------------------------------------------------------------------ */
    let gl = null;
    try {
        const opts = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: false };
        gl = canvas.getContext("webgl", opts) || canvas.getContext("experimental-webgl", opts);
    } catch (error) {
        gl = null;
    }
    if (!gl) { initFallback(); return; }
    const derivExt = gl.getExtension("OES_standard_derivatives");
    if (!derivExt) { initFallback(); return; }

    function compile(type, src) {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
            const log = gl.getShaderInfoLog(sh);
            gl.deleteShader(sh);
            throw new Error("shader: " + log);
        }
        return sh;
    }

    function program(vsSrc, fsSrc, attribs, uniforms) {
        const vs = compile(gl.VERTEX_SHADER, vsSrc);
        const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
        const p = gl.createProgram();
        gl.attachShader(p, vs);
        gl.attachShader(p, fs);
        gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
            throw new Error("program: " + gl.getProgramInfoLog(p));
        }
        gl.deleteShader(vs); gl.deleteShader(fs);
        const a = {}, u = {};
        (attribs || []).forEach((n) => { a[n] = gl.getAttribLocation(p, n); });
        (uniforms || []).forEach((n) => { u[n] = gl.getUniformLocation(p, n); });
        return { p, a, u };
    }

    const VS = `
        attribute vec2 aPos;
        varying vec2 vUv;
        void main() {
            vUv = aPos * 0.5 + 0.5;
            gl_Position = vec4(aPos, 0.0, 1.0);
        }
    `;

    const FS = `#extension GL_OES_standard_derivatives : enable
        precision highp float;
        varying vec2 vUv;

        uniform vec2 uRes;
        uniform float uTime;
        uniform vec3 uCamPos;
        uniform vec3 uCamRight;
        uniform vec3 uCamUp;
        uniform vec3 uCamFwd;
        uniform float uTanHalf;
        uniform float uAspect;
        uniform float uScroll;
        uniform float uBright;
        uniform float uLight;
        uniform vec3 uRipple; // world x, world z, age (negative = inactive)
        uniform vec3 uAccent; // site/WOTBO accent colour (mono by default)

        float hash21(vec2 p) {
            p = fract(p * vec2(123.34, 456.21));
            p += dot(p, p + 45.32);
            return fract(p.x * p.y);
        }

        float sdRoundBox(vec2 p, vec2 b, float r) {
            vec2 q = abs(p) - b + r;
            return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
        }

        vec3 accentTint(vec3 base) {
            float lb = max(0.02, dot(base, vec3(0.299, 0.587, 0.114)));
            float la = max(0.05, dot(uAccent, vec3(0.299, 0.587, 0.114)));
            vec3 tinted = clamp(uAccent * (lb / la), 0.0, 1.0);
            return mix(base, tinted, 0.85);
        }

        vec3 floatingLayer(vec3 ro, vec3 rd, float height, float scale, vec2 seedOff, float t) {
            float tt = (height - ro.y) / rd.y;
            if (tt <= 0.0) return vec3(0.0);
            vec3 hp = ro + rd * tt;
            vec2 q = hp.xz * scale + seedOff + vec2(0.0, t * 0.045);
            vec2 fw = max(fwidth(q), vec2(1e-4));
            float fa = 0.5 * (fw.x + fw.y);
            vec2 c = floor(q);
            vec2 lp = fract(q) - 0.5;
            float h = hash21(c + seedOff * 3.1);
            float ringD = abs(length(lp) - 0.20);
            float ring = 1.0 - smoothstep(0.0, fa * 1.25, ringD);
            float dotM = 1.0 - smoothstep(0.045, 0.045 + fa * 1.2, length(lp));
            float boxD = sdRoundBox(lp, vec2(0.145), 0.035);
            float boxEdge = 1.0 - smoothstep(0.0, fa * 1.25, abs(boxD));
            float boxFill = 1.0 - smoothstep(0.0, fa * 1.2, boxD);
            float m = 0.0;
            if (h < 0.030) m = ring;
            else if (h < 0.047) m = boxEdge * 0.9 + boxFill * 0.26;
            else if (h < 0.058) m = dotM;
            float pulse = 0.72 + 0.28 * sin(t * 0.55 + h * 44.0);
            float fog = exp(-tt * 0.05);
            return vec3(m * pulse * fog);
        }

        void main() {
            vec2 ndc = vUv * 2.0 - 1.0;
            vec3 rd = normalize(uCamFwd
                + uCamRight * (ndc.x * uAspect * uTanHalf)
                + uCamUp * (ndc.y * uTanHalf));

            // calm backdrop: near-black in Dark, soft paper white in Light
            vec2 bq = (vUv - vec2(0.5, 0.46)) * vec2(uAspect * 0.62, 1.0);
            float glow = exp(-dot(bq, bq) * 2.7);
            vec3 bgDark = mix(vec3(0.018, 0.019, 0.024), vec3(0.074, 0.078, 0.096), glow);
            vec3 bgLight = mix(vec3(0.914, 0.921, 0.937), vec3(0.976, 0.980, 0.988), glow);
            vec3 col = mix(bgDark, bgLight, uLight);

            vec3 lineCol = accentTint(mix(vec3(0.78, 0.82, 0.90), vec3(0.09, 0.11, 0.16), uLight));
            vec3 accentCol = accentTint(mix(vec3(0.82, 0.87, 0.98), vec3(0.08, 0.10, 0.16), uLight));
            vec3 dotCol = accentTint(mix(vec3(0.88, 0.92, 1.0), vec3(0.07, 0.09, 0.14), uLight));
            vec3 rippleCol = accentTint(mix(vec3(0.86, 0.91, 1.0), vec3(0.08, 0.11, 0.17), uLight));

            float edge = smoothstep(0.96, 0.26, length((vUv - vec2(0.5, 0.47)) * vec2(uAspect * 0.72, 1.0)));

            if (rd.y < -0.0005) {
                float t = -uCamPos.y / rd.y;
                vec3 hit = uCamPos + rd * t;
                vec2 g = hit.xz * 1.32 + vec2(0.0, uScroll);
                vec2 fw = max(fwidth(g), vec2(1e-4));
                float fwAvg = 0.5 * (fw.x + fw.y);
                float dist = length(hit - uCamPos);
                float fog = exp(-max(dist - 5.5, 0.0) * 0.085);

                // thin square grid + a slightly brighter line every five cells
                vec2 gd = abs(fract(g + 0.5) - 0.5);
                vec2 gl = 1.0 - smoothstep(vec2(0.0), fw * 1.10, gd);
                float grid = max(gl.x, gl.y);
                vec2 gm = abs(fract(g / 5.0 + 0.5) - 0.5) * 5.0;
                vec2 ml = 1.0 - smoothstep(vec2(0.0), fw * 1.25, gm);
                float major = max(ml.x, ml.y);
                float lineA = (grid * 0.135 + major * 0.095) * fog * edge;

                // dots at the crossings
                vec2 vf = fract(g + 0.5) - 0.5;
                float vr = length(vf);
                float dotMask = 1.0 - smoothstep(0.018, 0.018 + fwAvg * 1.25, vr);
                float dotA = dotMask * 0.5 * fog * edge;

                // sparse circles, rings and rectangles in the cells
                vec2 cell = floor(g);
                vec2 lp = fract(g) - 0.5;
                float h = hash21(cell + vec2(17.0, 31.0));
                float ring = 1.0 - smoothstep(0.0, fwAvg * 1.3, abs(length(lp) - 0.255));
                float centerDot = 1.0 - smoothstep(0.042, 0.042 + fwAvg * 1.2, length(lp));
                float boxD = sdRoundBox(lp, vec2(0.205), 0.055);
                float boxFill = 1.0 - smoothstep(0.0, fwAvg * 1.15, boxD);
                float boxEdge = 1.0 - smoothstep(0.0, fwAvg * 1.25, abs(boxD));
                float bigDot = 1.0 - smoothstep(0.068, 0.068 + fwAvg * 1.2, length(lp));
                float accent = 0.0;
                if (h < 0.032) accent = ring + (h < 0.014 ? centerDot * 0.55 : 0.0);
                else if (h < 0.055) accent = boxEdge * 0.9 + boxFill * 0.22;
                else if (h < 0.069) accent = bigDot * 0.85;
                float pulse = 0.72 + 0.28 * sin(uTime * 0.6 + h * 55.0);
                float accentA = accent * 0.33 * pulse * fog * edge;

                // floating primitives on two higher planes: real depth and parallax
                vec3 fl1 = floatingLayer(uCamPos, rd, 0.9, 0.95, vec2(3.7, 1.3), uTime);
                vec3 fl2 = floatingLayer(uCamPos, rd, 1.85, 0.72, vec2(8.1, 5.9), uTime);
                float floatA = (fl1.x + fl2.x) * 0.21 * edge;

                col = mix(col, lineCol, clamp(lineA, 0.0, 1.0));
                col = mix(col, accentCol, clamp(accentA + floatA, 0.0, 1.0));
                col = mix(col, dotCol, clamp(dotA, 0.0, 1.0));

                // click ring across the plane
                if (uRipple.z >= 0.0) {
                    float rdist = length(hit.xz - uRipple.xy);
                    float rad = uRipple.z * 3.2;
                    float rw = 0.035 + uRipple.z * 0.03;
                    float rr = 1.0 - smoothstep(0.0, rw, abs(rdist - rad));
                    float rfade = exp(-uRipple.z * 1.5) * smoothstep(0.0, 0.06, uRipple.z);
                    col = mix(col, rippleCol, clamp(rr * rfade * 0.62, 0.0, 1.0));
                }
            }

            col += (hash21(gl_FragCoord.xy + fract(uTime) * 17.0) - 0.5) * 0.006;
            col *= uBright;
            gl_FragColor = vec4(col, 1.0);
        }
    `;

    let prog;
    try {
        prog = program(VS, FS, ["aPos"], [
            "uRes", "uTime", "uCamPos", "uCamRight", "uCamUp", "uCamFwd", "uTanHalf",
            "uAspect", "uScroll", "uBright", "uLight", "uRipple", "uAccent"
        ]);
    } catch (error) {
        console.warn("WOTBO scene: shaders failed, using fallback —", error);
        gl = null;
        const fresh = canvas.cloneNode(false);
        canvas.replaceWith(fresh);
        canvas = fresh;
        initFallback();
        return;
    }

    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    let w = 1, h = 1, dpr = 1;
    let time = 0, last = 0, raf = 0, lastDraw = 0;
    let bright = 1, brightTarget = 1;
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, on: 0, target: 0 };
    const mSmooth = { x: 0, y: 0 };
    const ripple = { x: 0, z: 0, age: -1, active: false };
    let hidden = false;
    let contextLost = false;
    let slowSum = 0, slowFrames = 0, qualityDropped = false;

    function resize() {
        if (contextLost || !gl) return;
        dpr = Math.min(window.devicePixelRatio || 1, 1.25);
        if (qualityDropped) dpr = 1.0;
        w = Math.max(1, window.innerWidth);
        h = Math.max(1, window.innerHeight);
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
    }

    window.addEventListener("pointermove", (e) => {
        mouse.tx = e.clientX / Math.max(1, w);
        mouse.ty = e.clientY / Math.max(1, h);
        mouse.target = e.pointerType === "touch" ? 0 : 1;
    }, { passive: true });
    window.addEventListener("pointerdown", (e) => {
        mouse.tx = e.clientX / Math.max(1, w);
        mouse.ty = e.clientY / Math.max(1, h);
    }, { passive: true });
    document.addEventListener("pointerleave", () => { mouse.target = 0; });
    window.addEventListener("mouseout", (e) => { if (!e.relatedTarget) mouse.target = 0; });
    window.addEventListener("resize", resize);

    function buildCamera(t) {
        const aspect = w / Math.max(1, h);
        return cameraAt(t, mSmooth.x, mSmooth.y, aspect);
    }

    api.pulse = function (clientX, clientY) {
        if (contextLost || !gl) return;
        const cam = buildCamera(time);
        const hit = pixelToPlane(cam, clientX, clientY, w, h);
        if (!hit) return;
        ripple.x = hit[0];
        ripple.z = hit[1];
        ripple.age = 0.0001;
        ripple.active = true;
        if (reduced) drawFrame(24.0, 0.0001);
    };
    api.setBright = function (value) { brightTarget = value; };
    api.setTheme = function (value) {
        const next = value === "light" ? "light" : "dark";
        if (theme === next) return;
        theme = next;
        if (reduced) {
            resize();
            bright = brightTarget;
            mSmooth.x = 0;
            mSmooth.y = 0;
            drawFrame(24.0, -1);
        }
    };
    api.onAccentChange = () => {
        if (reduced) {
            bright = brightTarget;
            drawFrame(24.0, -1);
        }
    };
    api.ready = true;
    api.mode = "webgl";
    window.WotboScene = api;

    function drawFrame(t, rippleAge) {
        const cam = buildCamera(t);
        const W = canvas.width;
        const H = canvas.height;
        gl.useProgram(prog.p);
        gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
        gl.enableVertexAttribArray(prog.a.aPos);
        gl.vertexAttribPointer(prog.a.aPos, 2, gl.FLOAT, false, 0, 0);
        gl.uniform2f(prog.u.uRes, W, H);
        gl.uniform1f(prog.u.uTime, t);
        gl.uniform3f(prog.u.uCamPos, cam.pos[0], cam.pos[1], cam.pos[2]);
        gl.uniform3f(prog.u.uCamRight, cam.right[0], cam.right[1], cam.right[2]);
        gl.uniform3f(prog.u.uCamUp, cam.up[0], cam.up[1], cam.up[2]);
        gl.uniform3f(prog.u.uCamFwd, cam.fwd[0], cam.fwd[1], cam.fwd[2]);
        gl.uniform1f(prog.u.uTanHalf, cam.tanHalf);
        gl.uniform1f(prog.u.uAspect, cam.aspect);
        gl.uniform1f(prog.u.uScroll, t * 0.22);
        gl.uniform1f(prog.u.uBright, bright);
        gl.uniform1f(prog.u.uLight, theme === "light" ? 1.0 : 0.0);
        gl.uniform3f(prog.u.uRipple, ripple.x, ripple.z, rippleAge);
        gl.uniform3f(prog.u.uAccent, accent[0], accent[1], accent[2]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    function loop(now) {
        if (!api.ready || contextLost) return;
        raf = requestAnimationFrame(loop);
        if (hidden) { last = now; return; }
        const dt = Math.min(0.06, Math.max(0.001, (now - last) / 1000));
        last = now;
        time += dt;

        mouse.x += (mouse.tx - mouse.x) * (1 - Math.exp(-dt * 6));
        mouse.y += (mouse.ty - mouse.y) * (1 - Math.exp(-dt * 6));
        mouse.on += (mouse.target - mouse.on) * (1 - Math.exp(-dt * 4));
        const targetX = (mouse.x - 0.5) * 2 * (0.35 + 0.65 * mouse.on);
        const targetY = (0.5 - mouse.y) * 2 * (0.35 + 0.65 * mouse.on);
        mSmooth.x += (targetX - mSmooth.x) * (1 - Math.exp(-dt * 4.5));
        mSmooth.y += (targetY - mSmooth.y) * (1 - Math.exp(-dt * 4.5));
        bright += (brightTarget - bright) * (1 - Math.exp(-dt * 2.5));

        if (ripple.active) {
            ripple.age += dt * 1.12;
            if (ripple.age > 2.3) ripple.active = false;
        }

        // The grid drifts slowly: 30 fps is indistinguishable from 60 here and halves GPU work.
        if (ripple.active || now - lastDraw >= 31) {
            lastDraw = now;
            drawFrame(time, ripple.active ? ripple.age : -1);
        }

        if (!qualityDropped && !reduced) {
            slowSum += dt; slowFrames++;
            if (slowFrames >= 100) {
                if (slowSum / slowFrames > 0.032) {
                    qualityDropped = true;
                    resize();
                }
                slowSum = 0; slowFrames = 0;
            }
        }
    }

    function start() {
        if (contextLost || !gl) return;
        if (reduced) {
            if (raf) cancelAnimationFrame(raf);
            raf = 0;
            resize();
            bright = brightTarget;
            mSmooth.x = 0; mSmooth.y = 0;
            drawFrame(24.0, -1);
            return;
        }
        if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
    }

    document.addEventListener("visibilitychange", () => {
        hidden = document.hidden;
        if (hidden) { if (raf) cancelAnimationFrame(raf); raf = 0; }
        else start();
    });

    api.onReducedChange = (value) => {
        reduced = value;
        start();
    };

    // A lost WebGL context would freeze the grid forever: swap in a fresh canvas and continue in Canvas 2D.
    canvas.addEventListener("webglcontextlost", (event) => {
        if (event && typeof event.preventDefault === "function") event.preventDefault();
        if (contextLost) return;
        contextLost = true;
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        const fresh = canvas.cloneNode(false);
        canvas.replaceWith(fresh);
        canvas = fresh;
        gl = null;
        initFallback();
    }, false);

    resize();
    start();
})();
