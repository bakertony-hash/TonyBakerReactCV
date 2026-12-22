// Scroll motion: headline figures count up, timeline and diagram lines join in order and small
// cards settle, once each. The HTML always holds the finished page. An element is only set back to
// its starting state while it is still below the screen, so nothing the visitor can see is ever
// hidden or reset.
//
// app/root.tsx loads this as a plain script that runs before the first paint, and so before React
// hydrates. It must only set data attributes: React owns the text and the elements.
// The Motion block in app/styles.css draws each state.
(() => {
  if (!("IntersectionObserver" in window)) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const COUNT_MS = 1400;

  const start = (el, delay) => {
    // "queued" looks the same as "waiting". Removing the attribute lets the CSS transition run.
    el.dataset.motion = "queued";
    setTimeout(() => delete el.dataset.motion, delay);
  };

  const card = {
    arm: (el) => { el.dataset.motion = "waiting"; },
    play: (el, order) => start(el, order * 80),
  };

  // The number beside a milestone. Its text is already in place, so it must not lag behind.
  const marker = { ...card, whole: true };

  // When the next line in each list may start.
  const nextLine = new WeakMap();

  const line = {
    ...card,
    // Boxes in one row can differ in height, so a later one may scroll in first. Any earlier
    // lines still waiting go before it.
    play: (el) => {
      const list = el.parentElement;
      for (const item of list.children) {
        if (item.dataset.motion === "waiting") {
          const now = performance.now();
          const at = Math.max(now, nextLine.get(list) ?? 0);
          nextLine.set(list, at + 200);
          start(item, at - now);
        }
        if (item === el) return;
      }
    },
  };

  // The real figure stays in the page for screen readers and print. CSS hides it while data-shown
  // is set, and shows the value of data-shown in its place.
  const figure = {
    whole: true,
    arm: (el) => { el.dataset.shown = figureAt(el.textContent, 0); },
    play: (el, order) => {
      const text = el.textContent;
      const begin = performance.now() + order * 80;
      const tick = (now) => {
        const t = Math.min(Math.max((now - begin) / COUNT_MS, 0), 1);
        if (t === 1) {
          delete el.dataset.shown;
          return;
        }
        el.dataset.shown = figureAt(text, 1 - (1 - t) ** 4);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    },
  };

  /** "NZ$1.6M" at 0.5 is "NZ$0.8M". */
  function figureAt(text, progress) {
    return text.replace(/[\d,]*\.?\d+/, (digits) => {
      const decimals = (digits.split(".")[1] ?? "").length;
      return (Number(digits.replaceAll(",", "")) * progress).toLocaleString("en-NZ", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
    });
  }

  const KINDS = [
    [".stat-num[data-count]", figure],
    [".glance > li, .flow-steps > li:not(:last-child)", line],
    [".steps .s-dot", marker],
    [".panel, .built > div", card],
  ];

  // Every element handled so far that is still in the page, with its kind.
  const known = new Map();

  // Items that arrive together, such as one row of cards, start a beat apart.
  const playOnEntry = (options) =>
    new IntersectionObserver((entries, observer) => {
      entries.filter((entry) => entry.isIntersecting).forEach(({ target }, i) => {
        observer.unobserve(target);
        known.get(target)?.play(target, Math.min(i, 3));
      });
    }, options);
  const entry = playOnEntry({ rootMargin: "0px 0px -6% 0px" });
  // Small items start as soon as all of them shows, so a visitor who stops there never reads a zero.
  const wholeEntry = playOnEntry({ threshold: 1 });

  const arm = (el) => {
    const kind = known.get(el);
    kind.arm(el);
    (kind.whole ? wholeEntry : entry).observe(el);
  };

  // Arms an element just before it scrolls in. If it is already on screen it stays as it is.
  const approach = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach(({ target }) => {
      approach.unobserve(target);
      if (known.has(target) && target.getBoundingClientRect().top >= innerHeight) arm(target);
    });
  }, { rootMargin: "0px 0px 30% 0px" });

  const scan = (beforePaint) => {
    for (const el of known.keys()) {
      if (el.isConnected) continue;
      known.delete(el);
      [approach, entry, wholeEntry].forEach((observer) => observer.unobserve(el));
    }
    for (const [selector, kind] of KINDS) {
      for (const el of document.querySelectorAll(selector)) {
        if (known.has(el)) continue;
        known.set(el, kind);
        const { top, bottom } = el.getBoundingClientRect();
        // Everything but cards also plays if it is on screen from the start, but only if it has not been
        // painted yet. Otherwise setting it back would flash.
        if (kind !== card && beforePaint && bottom > 0 && top < innerHeight) arm(el);
        else approach.observe(el);
      }
    }
  };

  // True only where the browser supports blocking="render", which holds the first paint for this script.
  scan(document.currentScript?.blocking?.contains("render") ?? false);

  // Moving to another page replaces its elements. This runs after React has finished the change and
  // restored the scroll position, and before the browser paints it.
  new MutationObserver(() => scan(true)).observe(document.body, { childList: true, subtree: true });
})();
