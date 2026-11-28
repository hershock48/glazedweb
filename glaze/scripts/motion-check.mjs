/**
 * Motion, checked for the two things that actually break.
 *
 * 1. DOES ANY ANIMATION PUSH THE DOCUMENT SIDEWAYS WHILE IT RUNS? The Pastrami
 *    Joe's hero photograph scaled to 1.055 on load. The audit's overflow check
 *    measures a settled page and would never see a scrollbar that exists for
 *    1.6 seconds. This samples scrollWidth every 100ms through the entrance.
 *
 * 2. DOES prefers-reduced-motion ACTUALLY STOP IT? A reduced-motion block that
 *    is overridden by a later rule is worse than none, because it looks
 *    handled. (The louies hat froze mid-fall at translateY(-55px) exactly this
 *    way.) This loads the page with the media feature forced and records every
 *    animation and transition the page starts. An animation fails if it runs
 *    for longer than 1ms or moves with the scroll. A paused one fails if the
 *    frame it holds differs from where its element rests. Then two screenshots
 *    of the first screen, 2s apart, catch the motion no animation reports: a
 *    requestAnimationFrame loop, a video, a GIF.
 *
 *    It used to assert animation-name: none on every element. A computed name
 *    only shows that an animation is declared. MI Gas's reduced-motion block
 *    keeps the names and cuts every animation to 0.001ms and one iteration, so
 *    nothing moves, and the old check failed 12 sun nodes and 9 diagram nodes
 *    whose pixels did not change at all (2026-11-28). On test pages it also
 *    passed a script-driven loop and a 0.7s load transition, which both move.
 *
 *   node glaze/scripts/motion-check.mjs --base http://127.0.0.1:4490 --routes /
 *
 * Generalised from pjs/tools/motion-check.mjs: routes come from --routes, and
 * the styled-page wait no longer keys on one site's background hex. It waits
 * for any non-transparent background on html or body, because sampling an
 * unstyled document reports its raw content width at every viewport and fails
 * all three widths identically, which is how the original check first "failed".
 */
import { loadChromium, launchOpts, arg } from "./lib/browser.mjs";

const chromium = await loadChromium();
const BASE = arg("base", "http://127.0.0.1:4490");
const ROUTES = arg("routes", "/").split(",").map((r) => r.trim()).filter(Boolean);
const browser = await chromium.launch(launchOpts());
let bad = 0;

// Runs in the page. Goes through everything the page started and returns the
// ones that move, each with what it animates and why. It cancels the paused
// animations it inspects, so it runs after the screenshots.
function listMotion(jump) {
  const m = window.__motionCheck;
  // Missing if the recorder never ran in this document. The screenshots
  // still cover the page.
  if (!m) return [];
  m.stop();
  m.look();
  const label = (a) => {
    const el = a.effect.target;
    // className is an object on SVG elements, which printed as "line.[object".
    const cls = el?.getAttribute("class")?.trim().split(/\s+/)[0];
    const what = el ? `${el.tagName.toLowerCase()}${cls ? `.${cls}` : ""}${a.effect.pseudoElement ?? ""}` : "no element";
    return `${what} -> ${a.animationName || (a.transitionProperty ? "transition" : "script animation")}`;
  };
  const skip = ["offset", "computedOffset", "easing", "composite"];
  const props = (a) => [...new Set(a.effect.getKeyframes().flatMap((k) => Object.keys(k)))].filter((k) => !skip.includes(k));
  const read = (a, name) => {
    const cs = getComputedStyle(a.effect.target, a.effect.pseudoElement);
    return name.startsWith("--") ? cs.getPropertyValue(name) : cs[name];
  };
  // Transforms compare as matrices: a marquee paused on translateX(0) reads
  // matrix(1, 0, 0, 1, 0, 0), and the same element at rest reads none.
  const same = (name, x, y) => {
    if (["transform", "translate", "rotate", "scale"].includes(name)) {
      try {
        const matrix = (v) =>
          v === "none" ? new DOMMatrixReadOnly() : new DOMMatrixReadOnly(name === "transform" ? v : `${name}(${v.trim().split(/\s+/).join(", ")})`);
        const p = matrix(x).toFloat64Array();
        const q = matrix(y).toFloat64Array();
        return p.every((v, i) => Math.abs(v - q[i]) < 1e-3);
      } catch {}
    }
    return x === y;
  };
  const runs = (ms) => (ms === Infinity ? "runs for ever" : ms >= 1000 ? `runs ${+(ms / 1000).toFixed(1)}s` : `runs ${Math.round(ms)}ms`);
  // Shorthands expand into longhands (one glow keyframe listed sixteen), so
  // the properties that move things go first and the rest are counted.
  const moves = (n) => /^(transform|translate|rotate|scale|offset)/.test(n);
  const shown = (names) => {
    const sorted = [...names].sort((x, y) => moves(y) - moves(x));
    return sorted.length > 3 ? [...sorted.slice(0, 2), `${sorted[2]} and ${sorted.length - 3} more`] : sorted;
  };
  const found = [];
  for (const a of m.seen) {
    if (!a.effect || a.playState === "idle") continue;
    const names = props(a);
    let why = "";
    if (a.playState === "paused") {
      // Paused is still, but it holds whatever frame it stopped on. Compare
      // that frame with the element's own style once the animation is gone.
      if (!a.effect.target) continue;
      const held = names.map((n) => read(a, n));
      a.cancel();
      if (names.some((n, i) => !same(n, held[i], read(a, n)))) why = "paused away from where it rests";
    } else if (a.timeline && !(a.timeline instanceof DocumentTimeline)) {
      why = "moves with the scroll";
    } else if (a.timeline && a.effect.getComputedTiming().activeDuration > jump) {
      why = runs(a.effect.getComputedTiming().activeDuration);
    }
    if (why) found.push(`${label(a)} (${[...shown(names), why].join(", ")})`);
  }
  const counts = new Map();
  for (const f of found) counts.set(f, (counts.get(f) ?? 0) + 1);
  return [...counts].map(([f, n]) => (n > 1 ? `${f} x${n}` : f));
}

// How much of the screen differs between two screenshots, and where. Decoded
// in a blank page, because the page under test may refuse data: and blob:
// images in its content security policy.
async function pixelChange(context, a, b) {
  if (a.equals(b)) return null;
  const blank = await context.newPage();
  try {
    return await blank.evaluate(
      async ([a64, b64]) => {
        const pixels = async (s) => {
          const bytes = Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));
          const bmp = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
          const ctx = new OffscreenCanvas(bmp.width, bmp.height).getContext("2d");
          ctx.drawImage(bmp, 0, 0);
          return ctx.getImageData(0, 0, bmp.width, bmp.height);
        };
        const [x, y] = await Promise.all([pixels(a64), pixels(b64)]);
        let n = 0;
        let [left, top, right, bottom] = [x.width, x.height, -1, -1];
        for (let i = 0; i < x.data.length; i += 4) {
          if (x.data[i] === y.data[i] && x.data[i + 1] === y.data[i + 1] && x.data[i + 2] === y.data[i + 2] && x.data[i + 3] === y.data[i + 3]) continue;
          n += 1;
          const px = (i / 4) % x.width;
          const py = Math.floor(i / 4 / x.width);
          [left, right, top, bottom] = [Math.min(left, px), Math.max(right, px), Math.min(top, py), Math.max(bottom, py)];
        }
        if (n === 0) return null;
        return { share: n / (x.width * x.height), x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
      },
      [a.toString("base64"), b.toString("base64")]
    );
  } finally {
    await blank.close();
  }
}

// ---- 1. transient horizontal overflow, sampled through the entrance
for (const route of ROUTES) {
  for (const width of [1440, 390, 320]) {
    const c = await browser.newContext({ viewport: { width, height: 900 } });
    const p = await c.newPage();
    await p.goto(BASE + route, { waitUntil: "commit" });
    await p
      .waitForFunction(
        () => {
          const clear = "rgba(0, 0, 0, 0)";
          return (
            getComputedStyle(document.body).backgroundColor !== clear ||
            getComputedStyle(document.documentElement).backgroundColor !== clear
          );
        },
        null,
        { timeout: 5000 }
      )
      .catch(() => console.log(`  note  ${route} never painted a background; sampling anyway`));
    let worst = 0;
    for (let i = 0; i < 26; i += 1) {
      const w = await p.evaluate(() => document.documentElement.scrollWidth).catch(() => 0);
      if (w > worst) worst = w;
      await p.waitForTimeout(100);
    }
    const over = worst - width;
    const ok = over <= 1;
    if (!ok) bad += 1;
    console.log(
      `  ${ok ? "ok  " : "FAIL"}  ${route.padEnd(16)} ${String(width).padStart(4)}px  widest document during the entrance ${worst}px (${over > 0 ? "+" : ""}${over})`
    );
    await c.close();
  }
}

// ---- 2. reduced motion really is no motion
//
// A reduced-motion block that keeps an animation and shortens it (MI Gas sets
// 0.001ms, the common reset 0.01ms) leaves it changing once, in one frame.
// That is a jump, and it passes. Anything that runs longer than this moves.
const JUMP_MS = 1;
for (const route of ROUTES) {
  const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  // An animation that ends without a fill drops out of getAnimations(), so a
  // look after load misses an entrance that ran and finished. This keeps
  // everything the page starts, from its first frame.
  await c.addInitScript(() => {
    const seen = new Set();
    const look = () => document.getAnimations().forEach((a) => seen.add(a));
    const timer = setInterval(look, 50);
    window.__motionCheck = { seen, look, stop: () => clearInterval(timer) };
  });
  const p = await c.newPage();
  await p.goto(BASE + route, { waitUntil: "networkidle" });
  await p.waitForTimeout(1000);
  // Let a shortened animation still waiting out its delay make its one jump,
  // so the screenshots below compare a page at rest. MI Gas's third feed drop
  // waits 2.9s and then changes in 0.001ms.
  await p.evaluate(
    async ([jump, limit]) => {
      const waiting = document
        .getAnimations()
        .filter((a) => a.playState === "running" && a.timeline instanceof DocumentTimeline && a.effect?.getComputedTiming().activeDuration <= jump);
      await Promise.race([Promise.all(waiting.map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, limit))]);
    },
    [JUMP_MS, 10_000]
  );
  const first = await p.screenshot();
  await p.waitForTimeout(2000);
  const second = await p.screenshot();
  const moving = await p.evaluate(listMotion, JUMP_MS);
  const changed = await pixelChange(c, first, second);
  if (changed) {
    changed.around = await p.evaluate(({ x, y, width, height }) => {
      const el = document.elementFromPoint(x + width / 2, y + height / 2);
      const cls = el?.getAttribute("class")?.trim().split(/\s+/)[0];
      return el ? `${el.tagName.toLowerCase()}${cls ? `.${cls}` : ""}` : "";
    }, changed);
  }
  const ok = moving.length === 0 && !changed;
  if (!ok) bad += 1;
  if (ok) console.log(`  ok    ${route.padEnd(16)} reduced motion: nothing moves`);
  if (moving.length) console.log(`  FAIL  ${route.padEnd(16)} reduced motion: ${moving.join(", ")}`);
  if (changed) {
    const share = changed.share < 0.0001 ? "under 0.01%" : `${(changed.share * 100).toFixed(2)}%`;
    const box = `a ${changed.width}x${changed.height} box at ${changed.x},${changed.y}${changed.around ? `, around ${changed.around}` : ""}`;
    console.log(`  FAIL  ${route.padEnd(16)} reduced motion: the first screen changed on its own in 2s (${share} of it, ${box})`);
  }
  await c.close();
}

await browser.close();
console.log(bad === 0 ? "\nmotion is contained and reduced motion is honoured" : `\n${bad} motion problem(s).`);
process.exit(bad === 0 ? 0 : 1);
