/* ============================================================
   Theme toggle and the click-to-copy terminal line.
   ============================================================ */

(function () {
    "use strict";

    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    // Things that need to re-read theme-dependent values after a switch.
    const themeListeners = [];

    /* ------------------------------------------------------ theme toggle */

    const themeBtn = document.getElementById("theme-btn");
    if (themeBtn) {
        const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

        const currentlyDark = () => {
            const set = document.documentElement.getAttribute("data-theme");
            if (set === "dark") return true;
            if (set === "light") return false;
            return systemDark.matches;
        };

        const flip = () => {
            const next = currentlyDark() ? "light" : "dark";
            document.documentElement.setAttribute("data-theme", next);
            themeListeners.forEach((fn) => fn());
            try {
                localStorage.setItem("theme", next);
            } catch (e) {
                /* private mode; the choice just will not persist */
            }
        };

        themeBtn.addEventListener("click", () => {
            if (!document.startViewTransition || reduceMotion) {
                flip();
                return;
            }

            // Sweep a circle out from the button, large enough to reach the
            // furthest corner of the viewport.
            const box = themeBtn.getBoundingClientRect();
            const ox = box.left + box.width / 2;
            const oy = box.top + box.height / 2;
            const radius = Math.hypot(
                Math.max(ox, window.innerWidth - ox),
                Math.max(oy, window.innerHeight - oy)
            );

            document
                .startViewTransition(flip)
                .ready.then(() => {
                    document.documentElement.animate(
                        {
                            clipPath: [
                                "circle(0px at " + ox + "px " + oy + "px)",
                                "circle(" + radius + "px at " + ox + "px " + oy + "px)",
                            ],
                        },
                        {
                            duration: 520,
                            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                            pseudoElement: "::view-transition-new(root)",
                        }
                    );
                })
                .catch(() => {});
        });
    }

    /* ------------------------------------------------ copy the npx line */

    const copyBtn = document.getElementById("copy-npx");
    if (copyBtn) {
        let resetTimer;
        copyBtn.addEventListener("click", () => {
            const text = copyBtn.getAttribute("data-copy") || "";
            const done = () => {
                copyBtn.classList.add("is-copied");
                clearTimeout(resetTimer);
                resetTimer = setTimeout(
                    () => copyBtn.classList.remove("is-copied"),
                    1600
                );
            };

            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(done, fallback);
            } else {
                fallback();
            }

            // execCommand is deprecated but it is the only thing that works
            // when the page is not on a secure origin, which includes
            // plain-http local previews.
            function fallback() {
                const field = document.createElement("textarea");
                field.value = text;
                field.setAttribute("readonly", "");
                field.style.position = "fixed";
                field.style.opacity = "0";
                document.body.appendChild(field);
                field.select();
                try {
                    document.execCommand("copy");
                    done();
                } catch (_) {
                    /* nothing useful to do; the text is on screen anyway */
                }
                document.body.removeChild(field);
            }
        });
    }
    /* ------------------------------------------------------- cursor trail */
    /* A short ink stroke that follows the pointer and drains away when it
       stops. Mouse only, motion permitting. */

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

    if (finePointer.matches && !reduceMotion) {
        const canvas = document.createElement("canvas");
        canvas.className = "cursor-trail";
        canvas.setAttribute("aria-hidden", "true");
        document.body.appendChild(canvas);

        const ctx = canvas.getContext("2d");
        let w = 0;
        let h = 0;

        const resize = () => {
            // Capped: a 3x backing store costs more than it shows.
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            canvas.style.width = w + "px";
            canvas.style.height = h + "px";
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        resize();
        window.addEventListener("resize", resize);

        // The accent differs per theme, so re-read it whenever the theme
        // changes rather than once at startup.
        let stroke = "#a63d1c";
        const readAccent = () => {
            const v = getComputedStyle(document.documentElement)
                .getPropertyValue("--accent")
                .trim();
            if (v) stroke = v;
        };
        readAccent();
        themeListeners.push(readAccent);

        const MAX = 20;
        const points = [];
        let frame = 0;

        const draw = () => {
            ctx.clearRect(0, 0, w, h);

            if (points.length > 1) {
                ctx.lineCap = "round";
                ctx.lineJoin = "round";
                ctx.strokeStyle = stroke;

                for (let i = 1; i < points.length; i++) {
                    // 0 at the tail, 1 at the pointer: the stroke thins and
                    // fades toward the old end.
                    const t = i / (points.length - 1);
                    ctx.globalAlpha = t * 0.8;
                    ctx.lineWidth = 0.6 + t * 3.0;
                    ctx.beginPath();
                    ctx.moveTo(points[i - 1].x, points[i - 1].y);
                    ctx.lineTo(points[i].x, points[i].y);
                    ctx.stroke();
                }

                ctx.globalAlpha = 1;
            }

            // Retire one point per frame, so a stationary pointer drains the
            // stroke in about a quarter of a second and the loop then stops.
            points.shift();
            frame = points.length ? requestAnimationFrame(draw) : 0;
        };

        window.addEventListener(
            "pointermove",
            (event) => {
                if (event.pointerType !== "mouse") return;
                points.push({ x: event.clientX, y: event.clientY });
                if (points.length > MAX) points.shift();
                if (!frame) frame = requestAnimationFrame(draw);
            },
            { passive: true }
        );

        // Leaving the window should not leave a stroke stuck on screen.
        document.addEventListener("pointerleave", () => {
            points.length = 0;
        });

        // A hidden tab stops firing frames, so a stroke caught mid-drain
        // would still be sitting there on the way back. Wipe it instead.
        document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "visible") return;
            points.length = 0;
            if (frame) {
                cancelAnimationFrame(frame);
                frame = 0;
            }
            ctx.clearRect(0, 0, w, h);
        });
    }
})();
