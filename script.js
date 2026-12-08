/* ==========================================================================
   Laird Scabar — portfolio
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ------------------------------------------------------------------ *
   * Theme
   * ------------------------------------------------------------------ */

  function initTheme() {
    // The inline head script sets .pre-dark to avoid a flash; mirror it onto
    // <body> so the toggle has a single class to work with.
    if (document.documentElement.classList.contains("pre-dark")) {
      document.body.classList.add("dark-mode");
      document.documentElement.classList.remove("pre-dark");
    }

    const toggle = document.getElementById("theme-toggle");
    if (!toggle) return;

    const applyTheme = () => {
      const isDark = document.body.classList.toggle("dark-mode");
      localStorage.setItem("theme", isDark ? "dark" : "light");
    };

    toggle.addEventListener("click", () => {
      // No View Transitions support, or the visitor asked for less motion:
      // just flip it.
      if (!document.startViewTransition || prefersReducedMotion) {
        applyTheme();
        return;
      }

      // The new theme wipes in as a circle growing out of the button itself.
      const rect = toggle.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;

      // Reach the furthest corner of the viewport so nothing is left behind.
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transition = document.startViewTransition(applyTheme);

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${radius}px at ${x}px ${y}px)`,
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

  /* ------------------------------------------------------------------ *
   * Navigation
   * ------------------------------------------------------------------ */

  function initNav() {
    const topbar = document.getElementById("topbar");
    const navToggle = document.getElementById("nav-toggle");
    const topnav = document.getElementById("topnav");

    if (navToggle && topnav) {
      navToggle.addEventListener("click", () => {
        const open = topnav.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", String(open));
      });

      topnav.addEventListener("click", (e) => {
        if (!e.target.closest("a")) return;
        topnav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    }

    if (topbar) {
      const onScroll = () => topbar.classList.toggle("is-stuck", window.scrollY > 8);
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }
  }

  function initScrollSpy() {
    const links = Array.from(document.querySelectorAll("#topnav a")).filter((a) =>
      (a.getAttribute("href") || "").startsWith("#")
    );
    if (!links.length || !("IntersectionObserver" in window)) return;

    const sections = links
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((link) =>
            link.classList.toggle(
              "is-active",
              link.getAttribute("href") === "#" + entry.target.id
            )
          );
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );

    sections.forEach((section) => observer.observe(section));
  }

  /* ------------------------------------------------------------------ *
   * Hero typing effect
   * ------------------------------------------------------------------ */

  function initTyping() {
    const el = document.getElementById("typing-text");
    if (!el) return;

    const hello = "Hey!";
    const headline = "I'm Laird :)";

    if (prefersReducedMotion) {
      el.textContent = headline;
      return;
    }

    let index = 0;
    let phase = "typing-hello";

    function step() {
      if (phase === "typing-hello") {
        if (index < hello.length) {
          el.textContent += hello.charAt(index);
          index++;
          setTimeout(step, 80);
        } else {
          phase = "pause";
          setTimeout(step, 650);
        }
      } else if (phase === "pause") {
        phase = "deleting";
        index = hello.length;
        setTimeout(step, 100);
      } else if (phase === "deleting") {
        if (index > 0) {
          el.textContent = el.textContent.slice(0, -1);
          index--;
          setTimeout(step, 50);
        } else {
          phase = "typing-headline";
          index = 0;
          setTimeout(step, 320);
        }
      } else if (phase === "typing-headline" && index < headline.length) {
        el.textContent += headline.charAt(index);
        index++;
        setTimeout(step, 75);
      }
    }

    setTimeout(step, 450);
  }

  /* ------------------------------------------------------------------ *
   * Skills carousel — continuous drift + arrows + drag
   * ------------------------------------------------------------------ */

  function initLogosCarousel() {
    const carousel = document.getElementById("logos-carousel");
    if (!carousel) return;

    const track = carousel.querySelector(".logos-track");
    if (!track || track.querySelector(".logos-group")) return;

    // Wrap the cards in a group and clone it, so scrolling past the halfway
    // point can be reset invisibly for an endless loop.
    const group = document.createElement("div");
    group.className = "logos-group";
    while (track.firstChild) group.appendChild(track.firstChild);
    track.appendChild(group);

    const clone = group.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    clone.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    track.appendChild(clone);

    function normalize() {
      const half = track.scrollWidth / 2;
      if (half > 0 && carousel.scrollLeft >= half) carousel.scrollLeft -= half;
    }

    let paused = false;
    let resumeTimer = null;

    function holdFor(ms) {
      paused = true;
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        paused = false;
      }, ms);
    }

    carousel.addEventListener("mouseenter", () => {
      paused = true;
    });
    carousel.addEventListener("mouseleave", () => {
      paused = false;
    });
    carousel.addEventListener("focusin", () => holdFor(2500));
    carousel.addEventListener("pointerdown", () => holdFor(2500));
    carousel.addEventListener("touchstart", () => holdFor(2500), { passive: true });
    carousel.addEventListener("scroll", normalize, { passive: true });

    // Measure rather than hardcode — the card width changes with the viewport.
    function itemStep() {
      const card = track.querySelector(".logo-card");
      if (!card) return 164;
      const gap = parseFloat(getComputedStyle(card.parentElement).columnGap) || 14;
      return card.getBoundingClientRect().width + gap;
    }

    document.querySelectorAll("[data-logos-dir]").forEach((btn) => {
      btn.addEventListener("click", () => {
        holdFor(2500);
        carousel.scrollBy({
          left: Number(btn.dataset.logosDir) * itemStep() * 2,
          behavior: "smooth",
        });
      });
    });

    if (prefersReducedMotion) return;

    let last = performance.now();
    const SPEED = 24; // px per second

    function tick(now) {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (!paused) {
        carousel.scrollLeft += SPEED * dt;
        normalize();
      }
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------ *
   * Project media carousels
   * ------------------------------------------------------------------ */

  function initCarousels() {
    document.querySelectorAll("[data-carousel]").forEach((carousel) => {
      const slides = Array.from(carousel.querySelectorAll(".carousel-slide"));
      if (!slides.length) return;

      const current = carousel.querySelector(".current-slide");
      const total = carousel.querySelector(".total-slides");
      if (total) total.textContent = String(slides.length);

      function show(index) {
        slides.forEach((slide) => slide.classList.remove("active"));
        const shown = slides[index];
        shown.classList.add("active");
        if (current) current.textContent = String(index + 1);
        carousel.querySelectorAll("video").forEach((v) => v.pause());
        // A slide marked autoplay should resume when you navigate back to it,
        // not sit frozen because the pause above just stopped it.
        if (
          shown.tagName === "VIDEO" &&
          (shown.hasAttribute("autoplay") ||
            shown.hasAttribute("data-play-on-show"))
        ) {
          const p = shown.play();
          if (p && p.catch) p.catch(() => {});
        }
        // Let the 3D viewer know it may have become visible or hidden.
        document.dispatchEvent(new Event("cad:refresh"));
      }

      function move(direction) {
        let index = slides.findIndex((s) => s.classList.contains("active"));
        if (index < 0) index = 0;
        show((index + direction + slides.length) % slides.length);
      }

      carousel.querySelectorAll("[data-carousel-dir]").forEach((btn) => {
        btn.addEventListener("click", () => move(Number(btn.dataset.carouselDir)));
      });

      // Scoped to the carousel rather than the document: arrow keys are how
      // people scroll a long page, so hijacking them globally is hostile.
      carousel.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          move(-1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          move(1);
        }
      });

      // Kick the CAD viewer once on load in case it starts on the first slide.
      document.dispatchEvent(new Event("cad:refresh"));
    });
  }

  /* ------------------------------------------------------------------ *
   * Clip windows
   * The footage is full-length phone recordings. Cutting the files
   * themselves needs ffmpeg, which isn't on this machine, so the in and
   * out points ride on the element and playback loops between them.
   * ------------------------------------------------------------------ */

  function initClipWindows() {
    const clips = document.querySelectorAll("video[data-in], video[data-out]");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    clips.forEach((video) => {
      const start = parseFloat(video.dataset.in) || 0;
      const end = parseFloat(video.dataset.out) || 0;

      // A silent loop with no scrub bar is unreachable if autoplay is off.
      if (still && !video.hasAttribute("controls")) {
        video.setAttribute("controls", "");
      }

      // Range requests are what make the seek work. A host that ignores
      // them leaves currentTime where it was and the clip plays whole,
      // which is a worse cut but not a broken one.
      function rewind() {
        if (Math.abs(video.currentTime - start) < 0.05) return;
        try {
          video.currentTime = start;
        } catch (e) {
          /* metadata isn't in yet */
        }
      }

      if (video.readyState >= 1) rewind();
      video.addEventListener("loadedmetadata", rewind);

      video.addEventListener("timeupdate", () => {
        if (!end || video.currentTime < end) return;
        rewind();
        if (!video.loop) video.pause();
      });
    });
  }

  /* ------------------------------------------------------------------ *
   * Deep dive clips load and play only once you scroll to them
   * ------------------------------------------------------------------ */

  function initClipsInView() {
    const clips = document.querySelectorAll("video[data-play-in-view]");
    if (!clips.length) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (still || !("IntersectionObserver" in window)) {
      // Nothing starts on its own, so hand back a way to start it.
      clips.forEach((video) => {
        video.setAttribute("preload", "metadata");
        video.setAttribute("controls", "");
      });
      return;
    }

    const watcher = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target;
          if (!entry.isIntersecting) {
            if (!video.paused) video.pause();
            return;
          }
          const playing = video.play();
          if (playing && playing.catch) playing.catch(() => {});
        });
      },
      { threshold: 0.3 }
    );

    clips.forEach((video) => watcher.observe(video));
  }

  /* ------------------------------------------------------------------ *
   * Deep dive toggle
   * ------------------------------------------------------------------ */

  function initDeepDive() {
    const toggle = document.getElementById("deep-toggle");
    const deepDive = document.getElementById("deep-dive");
    const simple = document.getElementById("simple-section");
    const label = document.getElementById("deep-toggle-label");
    if (!toggle || !deepDive) return;

    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-pressed") !== "true";

      toggle.setAttribute("aria-pressed", String(open));
      deepDive.classList.toggle("is-open", open);
      if (simple) simple.classList.toggle("is-collapsed", open);
      if (label) label.textContent = open ? "Deep dive on" : "Deep dive off";

      // Keep the switch itself in view — collapsing the quick explanation
      // removes a chunk of page above the fold and would otherwise jump.
      const panel = document.getElementById("project-mode");
      if (panel) {
        panel.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * Reveal on scroll
   * ------------------------------------------------------------------ */

  function initReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    const root = document.documentElement;

    // Content is visible by default. Nothing below may leave it hidden unless
    // this function can also guarantee it gets shown again.
    if (prefersReducedMotion || !("IntersectionObserver" in window)) return;

    // Anything that fails from here on disarms the gate instead of stranding
    // the page blank, so a recruiter never lands on empty sections.
    const disarm = () => {
      root.classList.remove("reveal-armed");
      items.forEach((item) => item.classList.add("is-visible"));
    };

    let observer;
    try {
      observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
      );
    } catch (_) {
      return;
    }

    root.classList.add("reveal-armed");
    items.forEach((item) => observer.observe(item));

    // A hidden or backgrounded tab does not composite, so the observer can
    // stall after revealing the first section and leave the rest hidden.
    // Sweep anything still waiting once the page is actually looked at.
    const sweep = () => {
      if (document.visibilityState !== "visible") return;
      let pending = 0;
      items.forEach((item) => {
        if (!item.classList.contains("is-visible")) pending++;
      });
      if (!pending) return;
      // Give the observer one frame to catch up before forcing it.
      requestAnimationFrame(() => {
        setTimeout(() => {
          items.forEach((item) => {
            if (item.classList.contains("is-visible")) return;
            const box = item.getBoundingClientRect();
            if (box.top < window.innerHeight && box.bottom > 0) {
              item.classList.add("is-visible");
              observer.unobserve(item);
            }
          });
        }, 120);
      });
    };

    document.addEventListener("visibilitychange", sweep);
    window.addEventListener("pageshow", sweep);

    // Last resort: if the observer never reported a single item, something is
    // wrong with it rather than with the scroll position. Give up and show
    // everything.
    setTimeout(() => {
      const anyRevealed = Array.prototype.some.call(items, (item) =>
        item.classList.contains("is-visible")
      );
      if (!anyRevealed) {
        observer.disconnect();
        disarm();
      }
    }, 2000);
  }

  /* ------------------------------------------------------------------ *
   * Photo lightbox
   * ------------------------------------------------------------------ */

  function initLightbox() {
    const lightbox = document.getElementById("lightbox");
    const image = document.getElementById("lightbox-img");
    const caption = document.getElementById("lightbox-caption");
    if (!lightbox || !image) return;

    let group = [];
    let position = 0;

    function render() {
      const item = group[position];
      if (!item) return;
      const img = item.querySelector("img");
      image.src = img.src;
      image.alt = img.alt || "";
      // Photos are shown without captions; alt text stays for screen readers
      // but is deliberately never rendered.
      if (caption) caption.textContent = "";
    }

    function open(item) {
      const gallery = item.closest("[data-gallery]");
      group = gallery
        ? Array.from(gallery.querySelectorAll(".photo")).filter(
            (el) => !el.classList.contains("img-missing")
          )
        : [item];
      position = Math.max(group.indexOf(item), 0);
      render();
      lightbox.classList.add("is-open");
      document.body.style.overflow = "hidden";
    }

    function close() {
      lightbox.classList.remove("is-open");
      document.body.style.overflow = "";
      image.src = "";
    }

    function move(direction) {
      if (group.length < 2) return;
      position = (position + direction + group.length) % group.length;
      render();
    }

    document.addEventListener("click", (e) => {
      const item = e.target.closest("[data-gallery] .photo");
      if (item && !item.classList.contains("img-missing")) return open(item);

      if (e.target.closest("[data-lightbox-close]") || e.target === lightbox) return close();

      const nav = e.target.closest("[data-lightbox-dir]");
      if (nav) move(Number(nav.dataset.lightboxDir));
    });

    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") move(-1);
      else if (e.key === "ArrowRight") move(1);
    });
  }

  /* ------------------------------------------------------------------ *
   * Copy email
   * ------------------------------------------------------------------ */

  /* ----------------------------------------------------------------------
   * Visit counter — real count from the worker, plus a fixed baseline for
   * the views that happened before the counter existed. Stays hidden if the
   * endpoint is missing or unreachable: better no number than a fake one.
   * -------------------------------------------------------------------- */
  function initVisitCounter() {
    const el = document.getElementById("visit-counter");
    if (!el) return;

    const endpoint = (el.dataset.endpoint || "").trim();
    if (!endpoint) return;

    const baseline = parseInt(el.dataset.baseline || "0", 10) || 0;
    // Count a person once per browsing session, not once per page view.
    const counted = sessionStorage.getItem("ls-counted") === "1";
    const url = counted ? endpoint : endpoint + (endpoint.includes("?") ? "&" : "?") + "hit=1";

    fetch(url, { method: "GET", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => {
        const total = Number(data && data.count);
        if (!Number.isFinite(total)) return;
        try { sessionStorage.setItem("ls-counted", "1"); } catch (e) {}
        el.hidden = false;
        countUp(el.querySelector(".visit-number"), total + baseline);
      })
      .catch(() => {});
  }

  function countUp(node, target) {
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || target < 2) { node.textContent = target.toLocaleString(); return; }
    const start = performance.now();
    const dur = 900;
    function tick(now) {
      const t = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      node.textContent = Math.round(target * eased).toLocaleString();
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function initCopyEmail() {
    const button = document.getElementById("copy-email");
    const state = document.getElementById("copy-state");
    if (!button) return;

    const email = button.dataset.email;

    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(email);
        if (state) {
          state.textContent = "Copied ✓";
          setTimeout(() => {
            state.textContent = "Click to copy";
          }, 1800);
        }
      } catch (err) {
        window.location.href = "mailto:" + email;
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * Missing photos — show the wanted filename, not a broken-image icon
   * ------------------------------------------------------------------ */

  function initImageFallbacks() {
    function handle(img) {
      const holder = img.closest(".photo, .logo-badge, .cert-card-mark") || img.parentElement;
      if (!holder) return;
      holder.classList.add("img-missing");
      holder.setAttribute("data-missing", (img.getAttribute("src") || "").split("/").pop());
      img.style.display = "none";
    }

    // The lightbox <img> is intentionally empty until a photo is opened, so it
    // must never be treated as a missing asset.
    Array.from(document.querySelectorAll("img:not(#lightbox-img)"))
      .filter((img) => img.getAttribute("src"))
      .forEach((img) => {
        if (img.complete && img.naturalWidth === 0) handle(img);
        img.addEventListener("error", () => handle(img));
      });
  }

  /* ------------------------------------------------------------------ *
   * Dot field
   * The CSS field above is one tiled gradient, so every dot in it is
   * identical and none of them can react to anything. This redraws the same
   * field on a canvas, which costs a dot-by-dot loop but buys the cursor a
   * say in where each one sits and how dark it is.
   * ------------------------------------------------------------------ */

  function initDotField() {
    if (prefersReducedMotion) return;
    // Nothing to follow on a touch screen, and it would cost battery to
    // find that out sixty times a second.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const canvas = document.createElement("canvas");
    canvas.className = "dot-field";
    canvas.setAttribute("aria-hidden", "true");

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const GAP = 26; // spacing, matched to the CSS field it replaces
    const REACH = 105; // how far from the cursor a dot still feels it
    const SHOVE = 5; // furthest a dot is pushed, in px
    const R_REST = 1.2;
    const R_LIT = 1.7;
    const TAU = Math.PI * 2;

    let rgb = "11, 11, 12";
    let aRest = 0.13;
    let aLit = 0.5;

    function readColours() {
      const cs = getComputedStyle(document.body);
      const triplet = cs.getPropertyValue("--dot-rgb").trim();
      if (triplet) rgb = triplet.replace(/\s+/g, ", ");
      const rest = parseFloat(cs.getPropertyValue("--dot-a"));
      if (!isNaN(rest)) aRest = rest;
      const lit = parseFloat(cs.getPropertyValue("--dot-a-lit"));
      if (!isNaN(lit)) aLit = lit;
    }

    let w = 0;
    let h = 0;

    // Where the cursor is, where the drawing thinks it is, and how much of
    // the effect is dialled in. Power eases separately so the field relaxes
    // when the pointer leaves instead of snapping flat.
    let wantX = 0;
    let wantY = 0;
    let atX = 0;
    let atY = 0;
    let wantPower = 0;
    let power = 0;
    let frame = 0;

    function draw() {
      ctx.clearRect(0, 0, w, h);

      const lit = power > 0.002;
      const near = [];

      // Everything out of reach is the same colour and size, so it goes down
      // as one path and one fill rather than a thousand state changes.
      ctx.fillStyle = "rgba(" + rgb + ", " + aRest + ")";
      ctx.beginPath();

      for (let y = GAP / 2; y < h + GAP; y += GAP) {
        for (let x = GAP / 2; x < w + GAP; x += GAP) {
          if (lit) {
            const dx = x - atX;
            const dy = y - atY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < REACH) {
              near.push(x, y, dx, dy, dist);
              continue;
            }
          }
          ctx.moveTo(x + R_REST, y);
          ctx.arc(x, y, R_REST, 0, TAU);
        }
      }

      ctx.fill();

      for (let i = 0; i < near.length; i += 5) {
        const x = near[i];
        const y = near[i + 1];
        const dx = near[i + 2];
        const dy = near[i + 3];
        const dist = near[i + 4];

        // Squared falloff: firm right under the cursor, nothing at the rim.
        const fade = 1 - dist / REACH;
        const pull = fade * fade * power;
        // A dot sitting exactly on the cursor has no direction to flee in.
        const away = dist || 1;

        ctx.fillStyle =
          "rgba(" + rgb + ", " + (aRest + (aLit - aRest) * pull).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(
          x + (dx / away) * SHOVE * pull,
          y + (dy / away) * SHOVE * pull,
          R_REST + (R_LIT - R_REST) * pull,
          0,
          TAU
        );
        ctx.fill();
      }
    }

    function resize() {
      // Past 2x the extra pixels cost real time and buy nothing visible.
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function step() {
      atX += (wantX - atX) * 0.18;
      atY += (wantY - atY) * 0.18;
      power += (wantPower - power) * 0.12;

      const moving =
        Math.abs(wantX - atX) > 0.4 ||
        Math.abs(wantY - atY) > 0.4 ||
        Math.abs(wantPower - power) > 0.004;

      // Land exactly on the target rather than creeping at it forever.
      if (!moving) {
        atX = wantX;
        atY = wantY;
        power = wantPower;
      }

      draw();
      frame = moving ? requestAnimationFrame(step) : 0;
    }

    function kick() {
      if (!frame) frame = requestAnimationFrame(step);
    }

    readColours();
    document.body.prepend(canvas);
    resize();
    // Only now is the canvas known to be drawing, so the CSS field can go.
    document.documentElement.classList.add("dots-live");

    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType === "touch") return;
        wantX = e.clientX;
        wantY = e.clientY;
        // Start under the cursor instead of sweeping in from the corner.
        if (wantPower === 0) {
          atX = wantX;
          atY = wantY;
        }
        wantPower = 1;
        kick();
      },
      { passive: true }
    );

    document.documentElement.addEventListener("pointerleave", () => {
      wantPower = 0;
      kick();
    });

    window.addEventListener("resize", resize);

    // The theme toggle swaps the colour variables out from under us.
    new MutationObserver(() => {
      readColours();
      draw();
    }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }

  /* ------------------------------------------------------------------ *
   * Boot
   * ------------------------------------------------------------------ */

  function boot() {
    initTheme();
    initNav();
    initScrollSpy();
    initTyping();
    initLogosCarousel();
    initCarousels();
    initClipWindows();
    initClipsInView();
    initDeepDive();
    initReveal();
    initDotField();
    initLightbox();
    initCopyEmail();
    initImageFallbacks();
    initVisitCounter();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
