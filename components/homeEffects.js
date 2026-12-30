"use client";

import { useEffect } from "react";

// Every scroll effect on the homepage, shared by the English page at / and the
// Dominican page at /do. The two pages carry different copy but must behave
// identically, and hand-tuned effects duplicated across two files is how
// they'd drift apart. Both pages render the same ids and classes these hooks
// look for (#process, .reveal), so the hook
// binds by document query and neither page passes anything in.
export function useHomeEffects() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // The menu prices used to count down from a struck-through market price as
  // each card reached the reader. That effect and the market figure came off
  // both menus on 2026-12-23: a crossed-out number beside ours is a discount
  // pitch. The proposal pages still describe their own version of the roll in
  // glaze/proposal.md; this was only the homepage's.

  // Process steps: each number glazes as your scroll reaches it: 1 first,
  // then 2, 3, 4 as the section moves through the viewport. Recrossing a
  // threshold re-runs that number's shine.
  useEffect(() => {
    const sec = document.getElementById("process");
    if (!sec) return;
    const steps = Array.from(sec.querySelectorAll(".step"));
    if (!steps.length) return;
    const thresholds = [0.22, 0.38, 0.54, 0.7];
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = sec.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      steps.forEach((el, i) => {
        const t = thresholds[i] ?? 0.8;
        if (p >= t) el.classList.add("glazed");
        else if (p < t - 0.06) el.classList.remove("glazed");
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
}
