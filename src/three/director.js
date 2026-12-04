import { MathUtils } from "three";
import { CHAPTERS, chapters, slots } from "@/components/Stage/registry";

export const CAMERA_DISTANCE = 10;
export const FOV = 35;

export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const smooth = (v) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
export const lerp = MathUtils.lerp;
export const damp = MathUtils.damp;

// One shared snapshot of the page, refreshed once per frame. Every 3D object is
// a function of this, so scrolling back plays the film backwards.
export const view = {
  scroll: null,
  t: 0, // 0 = hero ... 6 = perks, fractions are transitions
  local: CHAPTERS.map(() => 0), // progress through each chapter
  slot: CHAPTERS.map(() => ({ x: 0, y: -100, w: 1, h: 1 })),
  pointer: { x: 0, y: 0, px: -9999, py: -9999 },
  mouse: { x: 0, y: 0 }, // smoothed pointer, -1..1
  drag: { x: 0, y: 0, active: false },
  clicks: 0,
  intro: 0,
  calm: false, // true when the visitor asks for reduced motion
  worldPerPixel: 0.01,
};

// How visible a chapter's own props should be.
export const visibility = (index) =>
  smooth(1 - (Math.abs(view.t - index) - 0.2) / 0.65);

export function update(delta) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const dt = Math.min(delta, 0.1);
  const maxScroll = document.documentElement.scrollHeight - height;

  view.worldPerPixel =
    (2 * CAMERA_DISTANCE * Math.tan(MathUtils.degToRad(FOV / 2))) / height;

  view.scroll =
    view.scroll === null || view.calm
      ? window.scrollY
      : damp(view.scroll, window.scrollY, 7, dt);

  // Scroll positions where each chapter starts and stops being "on screen".
  let previous = 0;
  const ranges = CHAPTERS.map((name, i) => {
    const element = chapters[name];
    if (!element || i === 0) return [0, 0];
    const box = element.getBoundingClientRect();
    const top = box.top + window.scrollY;
    const pinned = element.dataset.pinned !== undefined;
    let start = pinned ? top : top + box.height / 2 - height / 2;
    let end = pinned ? top + box.height - height : start;
    start = clamp(start, previous + 1, Math.max(previous + 1, maxScroll));
    end = clamp(end, start, Math.max(start, maxScroll));
    previous = end;
    return [start, end];
  });

  let t = 0;
  for (let i = 0; i < ranges.length; i++) {
    const [start, end] = ranges[i];
    if (view.scroll >= start) t = i;
    const next = ranges[i + 1];
    if (next && view.scroll > end && view.scroll < next[0]) {
      t = i + (view.scroll - end) / (next[0] - end);
    }
    view.local[i] =
      end > start
        ? clamp((view.scroll - start) / (end - start))
        : clamp(0.5 + (view.scroll - start) / height);
  }
  view.local[0] = clamp(view.scroll / (height * 0.8));
  view.t = t;

  CHAPTERS.forEach((name, i) => {
    const element = slots[name];
    if (!element) return;
    const box = element.getBoundingClientRect();
    const k = view.worldPerPixel;
    const slot = view.slot[i];
    slot.x = (box.left + box.width / 2 - width / 2) * k;
    slot.y = -(box.top + box.height / 2 - height / 2) * k;
    slot.w = box.width * k;
    slot.h = box.height * k;
  });

  const follow = view.calm ? 0 : 1;
  view.mouse.x = damp(view.mouse.x, view.pointer.x * follow, 4, dt);
  view.mouse.y = damp(view.mouse.y, view.pointer.y * follow, 4, dt);
  if (!view.drag.active) {
    view.drag.x = damp(view.drag.x, 0, 2.5, dt);
    view.drag.y = damp(view.drag.y, 0, 2.5, dt);
  }
  view.intro = view.calm ? 1 : Math.min(1, view.intro + dt / 1.6);
}

export function listen() {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  const setCalm = () => (view.calm = query.matches);
  setCalm();

  let last = null;
  const move = (event) => {
    const { clientX: px, clientY: py } = event;
    Object.assign(view.pointer, {
      x: (px / window.innerWidth) * 2 - 1,
      y: -((py / window.innerHeight) * 2 - 1),
      px,
      py,
    });
    if (view.drag.active && last) {
      view.drag.x += (px - last.px) * 0.012;
      view.drag.y = clamp(view.drag.y + (py - last.py) * 0.006, -0.7, 0.7);
      last = { px, py };
    }
  };
  const down = (event) => {
    move(event);
    view.clicks += 1;
    // Drag on the phone to turn it.
    if (event.target.closest?.('[data-slot="hero"], [data-slot="timeline"]')) {
      view.drag.active = true;
      last = { px: event.clientX, py: event.clientY };
    }
  };
  const up = () => {
    view.drag.active = false;
    last = null;
  };
  const leave = () =>
    Object.assign(view.pointer, { x: 0, y: 0, px: -9999, py: -9999 });

  const events = [
    [window, "pointermove", move],
    [window, "pointerdown", down],
    [window, "pointerup", up],
    [window, "pointercancel", up],
    [document.documentElement, "pointerleave", leave],
    [query, "change", setCalm],
  ];
  events.forEach(([target, type, fn]) => target.addEventListener(type, fn));

  view.scroll = null;
  view.intro = 0;

  return () =>
    events.forEach(([target, type, fn]) =>
      target.removeEventListener(type, fn),
    );
}
