import { animate, hover, inView, press, scroll, stagger } from "motion";
import type { AnimationOptions } from "motion";

export const EASE = [0.22, 1, 0.36, 1] as const;

const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

export const prefersReduced = (): boolean => reduceQuery.matches;

const silk = (duration: number, delay = 0): AnimationOptions => ({ duration, delay, ease: [...EASE] });

const springy: AnimationOptions = { type: "spring", stiffness: 420, damping: 34, mass: 0.9 };

const pressSpring: AnimationOptions = { type: "spring", stiffness: 520, damping: 26 };

function delayOf(element: Element): number {
  const raw = getComputedStyle(element).getPropertyValue("--d").trim();
  const value = Number.parseFloat(raw);
  return Number.isFinite(value) ? value / 1000 : 0;
}

export function initHeroIntro(): void {
  const hero = document.querySelector<HTMLElement>(".hero");
  if (!hero) return;

  const text = hero.querySelector(".hero__text");
  const cta = hero.querySelector<HTMLElement>(".hero__cta");
  const art = hero.querySelector<HTMLElement>(".hero__art");

  const sequence: Element[] = [];
  text?.querySelectorAll(":scope > [data-reveal]").forEach((node) => {
    if (node === cta) {
      cta.style.opacity = "1";
      sequence.push(...Array.from(cta.children));
    } else {
      sequence.push(node);
    }
  });

  const reduced = prefersReduced();

  animate(
    sequence,
    reduced ? { opacity: [0, 1] } : { opacity: [0, 1], y: [28, 0], filter: ["blur(6px)", "blur(0px)"] },
    { duration: reduced ? 0.6 : 1.25, ease: [...EASE], delay: stagger(reduced ? 0.05 : 0.12, { startDelay: 0.15 }) },
  );

  if (art) {
    animate(
      art,
      reduced ? { opacity: [0, 1] } : { opacity: [0, 1], y: [36, 0], scale: [0.965, 1] },
      silk(reduced ? 0.7 : 1.5, 0.3),
    );
  }

  const badge = hero.querySelector(".hero__badge");
  if (badge && !reduced) {
    animate(badge, { opacity: [0, 1], scale: [0.6, 1], rotate: [-40, 0] }, { ...silk(1.4, 0.9) });
  }
}

export function initAmbient(): void {
  if (prefersReduced()) return;

  const hero = document.querySelector<HTMLElement>(".hero");
  if (!hero) return;

  const archImg = hero.querySelector<HTMLElement>(".hero__arch img");
  const round = hero.querySelector<HTMLElement>(".hero__round");
  const roundImg = round?.querySelector<HTMLElement>("img");
  const badge = hero.querySelector<HTMLElement>(".hero__badge");

  const range = { target: hero, offset: ["start start", "end start"] as ["start start", "end start"] };

  if (archImg) {
    scroll(animate(archImg, { y: ["-2%", "6%"], scale: [1.08, 1.08] }, { ease: "linear" }), range);
  }
  if (round) {
    scroll(animate(round, { y: [0, -70] }, { ease: "linear" }), range);
  }
  if (badge) {
    scroll(animate(badge, { y: [0, 40] }, { ease: "linear" }), range);
  }

  if (roundImg) {
    animate(roundImg, { scale: [1, 1.06, 1] }, { duration: 9, ease: "easeInOut", repeat: Infinity });
  }
  const badgeMark = badge?.querySelector(".badge-mark");
  if (badgeMark) {
    animate(
      badgeMark,
      { scale: [1, 1.08, 1], opacity: [1, 0.85, 1] },
      { duration: 6.5, ease: "easeInOut", repeat: Infinity, delay: 2 },
    );
  }
}

export function initReveal(): void {
  const hero = document.querySelector(".hero");
  const items = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]")).filter(
    (el) => !hero?.contains(el),
  );

  items.forEach((el) => {
    inView(
      el,
      (element) => {
        const reduced = prefersReduced();
        animate(
          element,
          reduced ? { opacity: [0, 1] } : { opacity: [0, 1], y: [30, 0] },
          silk(reduced ? 0.6 : 1.1, delayOf(element)),
        );
      },
      { amount: 0.12, margin: "0px 0px -5% 0px" },
    );
  });
}

export function initPress(scope: ParentNode = document): void {
  const targets = scope.querySelectorAll<HTMLElement>(
    ".btn, .tab, .plan, .size > span, .dialog__close, .occ__tile, .wa-float, .burger",
  );
  targets.forEach((el) => {
    if (el.dataset.press) return;
    el.dataset.press = "1";
    press(el, (element) => {
      if (prefersReduced()) return;
      animate(element, { "--press": 0.955 }, pressSpring);
      return () => animate(element, { "--press": 1 }, pressSpring);
    });
  });
}

export function placePill(pill: HTMLElement, target: HTMLElement, instant = false): void {
  const keyframes = { x: target.offsetLeft, width: target.offsetWidth, opacity: 1 };
  if (instant || prefersReduced()) {
    animate(pill, keyframes, { duration: prefersReduced() && !instant ? 0.2 : 0 });
    return;
  }
  animate(pill, keyframes, springy);
}

const shadowRest = "0px 10px 24px -22px rgba(28, 38, 32, 0)";
const shadowLift = "0px 34px 50px -30px rgba(28, 38, 32, 0.55)";

export function bindCards(grid: HTMLElement): VoidFunction {
  const cleanups: VoidFunction[] = [];

  grid.querySelectorAll<HTMLElement>(".card").forEach((card) => {
    const media = card.querySelector<HTMLElement>(".card__media");
    const img = card.querySelector<HTMLElement>(".card__media .photo img");
    const quick = card.querySelector<HTMLElement>(".card__quick");

    cleanups.push(
      hover(card, () => {
        const reduced = prefersReduced();
        if (!reduced) animate(card, { y: -6 }, silk(0.6));
        if (media) animate(media, { boxShadow: shadowLift }, silk(0.6));
        if (img && !reduced) animate(img, { scale: 1.06 }, silk(1.2));
        return () => {
          if (!reduced) animate(card, { y: 0 }, silk(0.7));
          if (media) animate(media, { boxShadow: shadowRest }, silk(0.7));
          if (img && !reduced) animate(img, { scale: 1 }, silk(1.1));
        };
      }),
    );

    if (quick) {
      cleanups.push(
        press(quick, () => {
          const glyph = quick.querySelector(".i");
          if (!glyph || prefersReduced()) return;
          animate(glyph, { scale: 0.8 }, pressSpring);
          return () => animate(glyph, { scale: 1 }, pressSpring);
        }),
      );
    }
  });

  return () => cleanups.forEach((fn) => fn());
}

export async function cardsOut(grid: HTMLElement): Promise<void> {
  const cards = grid.querySelectorAll(".card");
  if (!cards.length) return;
  const reduced = prefersReduced();
  await animate(
    cards,
    reduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.985 },
    { duration: 0.22, ease: [0.4, 0, 1, 1] },
  ).finished;
}

export function cardsIn(grid: HTMLElement): void {
  const cards = grid.querySelectorAll(".card");
  if (!cards.length) return;
  const reduced = prefersReduced();
  animate(
    cards,
    reduced ? { opacity: [0, 1] } : { opacity: [0, 1], y: [22, 0], scale: [0.985, 1] },
    { duration: reduced ? 0.4 : 0.85, ease: [...EASE], delay: stagger(reduced ? 0.02 : 0.05) },
  );
}

export function dialogIn(dialog: HTMLDialogElement): void {
  const reduced = prefersReduced();
  animate(
    dialog,
    reduced ? { opacity: [0, 1] } : { opacity: [0, 1], scale: [0.94, 1], y: [24, 0] },
    silk(reduced ? 0.25 : 0.6),
  );

  const parts = dialog.querySelectorAll(".dialog__body > *");
  animate(
    parts,
    reduced ? { opacity: [0, 1] } : { opacity: [0, 1], y: [14, 0] },
    { duration: reduced ? 0.3 : 0.7, ease: [...EASE], delay: stagger(reduced ? 0 : 0.05, { startDelay: 0.12 }) },
  );

  const img = dialog.querySelector(".dialog__media img");
  if (img && !reduced) animate(img, { scale: [1.08, 1] }, silk(1.4));
}

export async function dialogOut(dialog: HTMLDialogElement): Promise<void> {
  const reduced = prefersReduced();
  await animate(
    dialog,
    reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 16 },
    { duration: reduced ? 0.15 : 0.28, ease: [0.4, 0, 1, 1] },
  ).finished;
}

const tickTimers = new WeakMap<Element, number>();

export function confirmTick(host: HTMLElement): void {
  const svg = host.querySelector<SVGSVGElement>("svg.i");
  const use = svg?.querySelector("use");
  if (!svg || !use) return;

  const original = svg.dataset.icon ?? use.getAttribute("href") ?? "";
  svg.dataset.icon = original;
  const hadFill = svg.dataset.fill ?? String(svg.classList.contains("i--fill"));
  svg.dataset.fill = hadFill;

  use.setAttribute("href", "#i-check");
  svg.classList.remove("i--fill");

  const reduced = prefersReduced();
  animate(
    svg,
    reduced ? { opacity: [0, 1] } : { scale: [0.3, 1], rotate: [-35, 0], opacity: [0, 1] },
    reduced ? { duration: 0.2 } : { type: "spring", stiffness: 480, damping: 18 },
  );

  window.clearTimeout(tickTimers.get(host));
  tickTimers.set(
    host,
    window.setTimeout(() => {
      use.setAttribute("href", original);
      if (hadFill === "true") svg.classList.add("i--fill");
      animate(svg, { opacity: [0, 1], scale: reduced ? 1 : [0.6, 1] }, silk(0.45));
    }, 2200),
  );
}
