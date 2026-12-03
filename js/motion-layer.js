/* ==========================================================
   Launch Studio — motion layer
   GSAP      → intro timeline, box fold, scroll reveals, counters, ticker
   Anime.js  → logo animation, sparkle burst on main buttons
   Motion    → spring hovers on cards/buttons, in-view list reveals
   Everything is skipped when the visitor prefers reduced motion,
   and the page is fully readable if any library fails to load.
========================================================== */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = typeof window.gsap !== "undefined";
  const hasAnime = typeof window.anime !== "undefined";
  const M = window.Motion;
  const root = document.documentElement;

  const stage = document.getElementById("stage");
  const foldBtn = document.getElementById("foldbtn");

  if (!hasGSAP || reduce) {
    root.classList.add("no-gsap");
    if (foldBtn) foldBtn.remove();
    return; // static, folded box; nothing else moves
  }

  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: "power3.out" });

  /* ---------- split hero headline into masked words ---------- */
  function splitWords(el) {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement("span"); w.className = "w";
            const i = document.createElement("span"); i.textContent = part;
            w.appendChild(i); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    return el.querySelectorAll(".w > span");
  }
  const h1 = document.querySelector(".hero h1");
  const words = h1 ? splitWords(h1) : [];

  /* ---------- logo (Anime.js) ---------- */
  function playLogo(delay = 0) {
    if (!hasAnime) return;
    anime.remove(["#mk-star", "#mk-flapL", "#mk-flapR"]);
    const tl = anime.timeline({ easing: "easeOutElastic(1, .55)", delay });
    tl.add({ targets: "#mk-flapL", rotate: [-38, 0], duration: 900 })
      .add({ targets: "#mk-flapR", rotate: [38, 0], duration: 900 }, "-=820")
      .add({ targets: "#mk-star", translateY: [22, 0], scale: [0, 1], rotate: [-120, 0], duration: 1100 }, "-=700");
  }
  const brand = document.getElementById("brand");
  if (brand && hasAnime) {
    brand.addEventListener("mouseenter", () => {
      anime.remove("#mk-star");
      anime({ targets: "#mk-star", rotate: [0, 180], scale: [1, 1.25, 1], duration: 900, easing: "easeOutBack" });
    });
  }

  /* ---------- box fold (GSAP) — smooth sway, no full spin ---------- */
  const q = (s) => stage.querySelector(s);
  const parts = { spin: q(".spin"), flat: q(".flatscale"), L: q(".left"), R: q(".right"), B: q(".back"), T: q(".top"), Bo: q(".bottom") };
  gsap.set([parts.spin, parts.flat, parts.L, parts.R, parts.B, parts.T, parts.Bo], { force3D: true });
  gsap.set(parts.spin, { rotationX: 0, rotationY: 0 });

  // sway lives on its own wrapper so it never fights the fold timeline (that fight caused the jitter)
  const swayEl = document.createElement("div");
  swayEl.style.transformStyle = "preserve-3d";
  parts.spin.parentNode.insertBefore(swayEl, parts.spin); swayEl.appendChild(parts.spin);
  let sway;
  const foldTl = gsap.timeline({ paused: true, defaults: { duration: 0.9, ease: "power3.inOut" } })
    .to(parts.flat, { scale: 1, x: 0 }, 0)
    .to(parts.L, { rotationY: -90 }, 0.05)
    .to(parts.R, { rotationY: 90 }, 0.12)
    .to(parts.B, { rotationY: 90 }, 0.3)
    .to(parts.Bo, { rotationX: -90 }, 0.38)
    .to(parts.T, { rotationX: 90 }, 0.46)
    .to(parts.spin, { rotationX: -22, rotationY: -34, duration: 1.1 }, 0.1);
  foldTl.eventCallback("onComplete", () => {
    if (sway) sway.kill();
    sway = gsap.to(swayEl, { rotationY: 18, duration: 3.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
  });
  function setFold(on) {
    if (sway) { sway.kill(); sway = null; }
    gsap.to(swayEl, { rotationY: 0, duration: 0.5, ease: "power2.out" });
    if (on) foldTl.play(); else foldTl.reverse();
    foldBtn.textContent = on ? "unfold it" : "fold it ✨";
    foldBtn.setAttribute("aria-pressed", on);
    stage.classList.toggle("folded", on);
  }
  foldBtn.addEventListener("click", () => setFold(!stage.classList.contains("folded")));
  // pause the sway when the hero is off screen
  ScrollTrigger.create({ trigger: stage, start: "top bottom", end: "bottom top",
    onLeave: () => sway && sway.pause(), onEnterBack: () => sway && sway.resume(),
    onLeaveBack: () => sway && sway.pause(), onEnter: () => sway && sway.resume() });

  /* ---------- intro timeline (GSAP) ---------- */
  const intro = gsap.timeline({ delay: 0.1 });
  intro.from(".nav", { y: -70, duration: 0.6 })
    .add(() => playLogo(), 0.2)
    .from(words, { yPercent: 110, duration: 0.8, stagger: 0.045 }, 0.3)
    .from(".hero .lede", { y: 18, opacity: 0, duration: 0.6 }, "-=0.45")
    .from(".hero .actions .btn", { y: 18, opacity: 0, duration: 0.5, stagger: 0.08 }, "-=0.4")
    .from(stage, { y: 30, rotation: 2, opacity: 0, duration: 0.8 }, 0.5)
    .from(".stage .sticker", { scale: 0, duration: 0.5, ease: "back.out(2.2)", stagger: 0.12 }, "-=0.3")
    .add(() => setFold(true), "+=0.15");

  /* ---------- floating y2k sparkles (GSAP) ---------- */
  gsap.utils.toArray(".y2k").forEach((el, i) => {
    gsap.from(el, { scale: 0, rotation: -180, duration: 0.8, ease: "back.out(2)", delay: 0.9 + i * 0.12 });
    gsap.to(el, { y: i % 2 ? 12 : -12, rotation: i % 2 ? 20 : -20, duration: 2.6 + i * 0.4, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 1.8 });
  });
  gsap.utils.toArray(".head-sticker").forEach((el) => {
    gsap.from(el, { scale: 0, rotation: 25, duration: 0.6, ease: "back.out(2.4)",
      scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });

  /* ---------- ticker (GSAP) — slows on hover ---------- */
  const track = document.querySelector(".ticker .track");
  if (track) {
    const tick = gsap.to(track, { xPercent: -50, duration: 30, ease: "none", repeat: -1 });
    const t = document.querySelector(".ticker");
    t.addEventListener("mouseenter", () => gsap.to(tick, { timeScale: 0.25, duration: 0.6 }));
    t.addEventListener("mouseleave", () => gsap.to(tick, { timeScale: 1, duration: 0.6 }));
  }

  /* ---------- scroll reveals (GSAP ScrollTrigger) — headings, steps, tiers ---------- */
  gsap.utils.toArray("section h2").forEach((h) => {
    gsap.from(h, { y: 40, opacity: 0, duration: 0.8, scrollTrigger: { trigger: h, start: "top 85%", once: true } });
  });
  gsap.from(".steps li", { y: 40, opacity: 0, duration: 0.7, stagger: 0.1,
    scrollTrigger: { trigger: ".steps", start: "top 80%", once: true } });
  gsap.from(".steps .n", { scale: 0, rotation: -90, duration: 0.6, ease: "back.out(2)", stagger: 0.1,
    scrollTrigger: { trigger: ".steps", start: "top 80%", once: true } });
  gsap.from(".tier", { y: 60, opacity: 0, rotation: (i) => [-2, 1.5, -1, 2][i % 4], duration: 0.8, stagger: 0.1,
    scrollTrigger: { trigger: ".tiers", start: "top 80%", once: true } });

  /* ---------- stat counters (GSAP) ---------- */
  document.querySelectorAll(".stat b").forEach((b) => {
    const m = b.textContent.match(/^(\d+)(.*)$/);
    if (!m) return; // e.g. "ISO 9001", "2, 4 & 6" stay as text
    const end = +m[1], tail = m[2], obj = { v: 0 };
    ScrollTrigger.create({ trigger: b, start: "top 90%", once: true, onEnter: () =>
      gsap.to(obj, { v: end, duration: 1.4, ease: "power2.out", onUpdate: () => (b.textContent = Math.round(obj.v) + tail) }) });
  });
  gsap.from(".photos3 .photo, .photo.big", { clipPath: "inset(100% 0 0 0 round 24px)", duration: 1, ease: "power4.out", stagger: 0.12,
    scrollTrigger: { trigger: ".facgrid", start: "top 75%", once: true } });

  /* ---------- Motion: in-view list reveals + spring hovers ---------- */
  if (M && M.animate && M.inView) {
    const { animate, inView, stagger, spring } = M;
    inView(".flags", () => {
      animate(".flagcol li", { opacity: [0, 1], x: [-16, 0] }, { delay: stagger(0.06), duration: 0.45 });
    }, { amount: 0.3 });
    inView(".logos", () => {
      animate(".logos div", { opacity: [0, 1], y: [20, 0], rotate: [-4, 0] }, { delay: stagger(0.07), type: spring, stiffness: 260, damping: 18 });
    }, { amount: 0.4 });
    inView(".faq", () => {
      animate(".faq details", { opacity: [0, 1], y: [16, 0] }, { delay: stagger(0.06), duration: 0.4 });
    }, { amount: 0.2 });

    const lift = (sel, on, off) => document.querySelectorAll(sel).forEach((el) => {
      el.addEventListener("pointerenter", () => animate(el, on, { type: spring, stiffness: 320, damping: 18 }));
      el.addEventListener("pointerleave", () => animate(el, off, { type: spring, stiffness: 320, damping: 22 }));
    });
    if (matchMedia("(hover: hover)").matches) {
      lift(".tier", { y: -8, rotate: -1 }, { y: 0, rotate: 0 });
      lift(".stat, .steps li, .casecard", { y: -5 }, { y: 0 });
      lift(".photo", { scale: 1.02 }, { scale: 1 });
    }
    document.querySelectorAll(".btn").forEach((b) => {
      b.addEventListener("pointerdown", () => animate(b, { scale: 0.94 }, { type: spring, stiffness: 600, damping: 20 }));
      const up = () => animate(b, { scale: 1 }, { type: spring, stiffness: 500, damping: 14 });
      b.addEventListener("pointerup", up); b.addEventListener("pointerleave", up);
    });
  }

  /* ---------- sparkle burst on main CTAs (Anime.js) ---------- */
  if (hasAnime) {
    const colors = ["#FF3EA5", "#FFE94A", "#5CD3FF", "#CBB8FF"];
    const star = (c) => `<svg viewBox="0 0 20 20"><path d="M10 0C11 6 14 9 20 10C14 11 11 14 10 20C9 14 6 11 0 10C6 9 9 6 10 0Z" fill="${c}" stroke="#000" stroke-width="1.5"/></svg>`;
    document.addEventListener("click", (e) => {
      const b = e.target.closest('.btn[href="#talk"], .btn.wa, .tier .btn');
      if (!b) return;
      const r = b.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const nodes = Array.from({ length: 10 }, (_, i) => {
        const s = document.createElement("span"); s.className = "spark";
        s.style.left = x + "px"; s.style.top = y + "px"; s.innerHTML = star(colors[i % 4]);
        document.body.appendChild(s); return s;
      });
      anime({
        targets: nodes,
        translateX: () => anime.random(-90, 90),
        translateY: () => anime.random(-80, 30),
        rotate: () => anime.random(-180, 180),
        scale: [{ value: [0, 1.3], duration: 250 }, { value: 0, duration: 450, delay: 150 }],
        easing: "easeOutExpo",
        duration: 850,
        complete: () => nodes.forEach((n) => n.remove()),
      });
    });
  }

  // fonts change line breaks; recalc trigger positions once loaded
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
