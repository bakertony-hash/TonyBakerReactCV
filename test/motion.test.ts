import { readFileSync } from "node:fs";

// app/motion.js runs as a plain script before React, so these tests run the file itself.
const script = readFileSync("app/motion.js", "utf8");
const belowTheScreen = window.innerHeight + 100;

type Entry = { target: Element; isIntersecting: boolean };

/** Stands in for the browser: `reach` says these elements have come into range. */
class FakeObserver {
  static all: FakeObserver[] = [];
  watched = new Set<Element>();
  constructor(private callback: (entries: Entry[], observer: FakeObserver) => void) {
    FakeObserver.all.push(this);
  }
  observe(el: Element) {
    this.watched.add(el);
  }
  unobserve(el: Element) {
    this.watched.delete(el);
  }
  static reach(...targets: Element[]) {
    for (const observer of [...FakeObserver.all]) {
      const entries = targets
        .filter((target) => observer.watched.has(target))
        .map((target) => ({ target, isIntersecting: true }));
      if (entries.length > 0) observer.callback(entries, observer);
    }
  }
}

function add(html: string, top: number): HTMLElement {
  const el = document.createElement("div");
  el.innerHTML = html;
  for (const child of el.querySelectorAll("*")) {
    child.getBoundingClientRect = () => new DOMRect(0, top, 100, 40);
  }
  document.body.append(el);
  return el;
}

const figure = (value: string) => `<p class="stat-num" data-count="true">${value}</p>`;

function runScript({ reducedMotion = false } = {}) {
  vi.stubGlobal("matchMedia", () => ({ matches: reducedMotion }));
  new Function(script)();
}

beforeEach(() => {
  FakeObserver.all = [];
  vi.useFakeTimers();
  vi.stubGlobal("IntersectionObserver", FakeObserver);
});

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("scroll motion", () => {
  it.each([
    ["99.5%", "0.0%"],
    ["NZ$1.6M", "NZ$0.0M"],
    ["60+", "0+"],
    ["1,234", "0"],
  ])("counts %s up from %s, once, without changing the real text", (value, zero) => {
    const el = add(figure(value), belowTheScreen).querySelector<HTMLElement>(".stat-num")!;
    runScript();
    expect(el.dataset.shown).toBeUndefined();

    // The first reach is the approach to the screen. The second is the entry.
    FakeObserver.reach(el);
    expect(el.dataset.shown).toBe(zero);
    expect(el).toHaveTextContent(value);

    FakeObserver.reach(el);
    vi.advanceTimersByTime(3000);
    expect(el.dataset.shown).toBeUndefined();
    expect(el).toHaveTextContent(value);

    FakeObserver.reach(el);
    expect(el.dataset.shown).toBeUndefined();
  });

  it("leaves alone a figure that may already have been painted", () => {
    const el = add(figure("41"), 100).querySelector<HTMLElement>(".stat-num")!;
    runScript();
    FakeObserver.reach(el);

    expect(el.dataset.shown).toBeUndefined();
  });

  it("joins the lines of a list in order, even when a later one scrolls in first", () => {
    const list = add('<ol class="glance"><li></li><li></li><li></li></ol>', belowTheScreen);
    const items = [...list.querySelectorAll("li")];
    runScript();
    FakeObserver.reach(...items);
    const waiting = () => items.map((item) => item.dataset.motion !== undefined);
    expect(waiting()).toEqual([true, true, true]);

    FakeObserver.reach(items[2]);
    vi.advanceTimersByTime(50);
    expect(waiting()).toEqual([false, true, true]);
    vi.advanceTimersByTime(200);
    expect(waiting()).toEqual([false, false, true]);
    vi.advanceTimersByTime(200);
    expect(waiting()).toEqual([false, false, false]);
  });

  it("picks up the figures of a page opened later", async () => {
    runScript();
    const page = add(figure("41"), 100);
    // The browser has not painted the new page yet, so a figure on screen can start from zero.
    await Promise.resolve();

    expect(page.querySelector<HTMLElement>(".stat-num")!.dataset.shown).toBe("0");
  });

  it("does nothing when the visitor asks for reduced motion", () => {
    const el = add(figure("41"), belowTheScreen).querySelector<HTMLElement>(".stat-num")!;
    runScript({ reducedMotion: true });
    FakeObserver.reach(el);

    expect(FakeObserver.all).toHaveLength(0);
    expect(el.dataset.shown).toBeUndefined();
  });
});
