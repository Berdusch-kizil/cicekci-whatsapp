import { config, instagramUrl, mapsUrl, phoneHref } from "./config";
import type { OpeningHours } from "./config";
import { esc } from "./format";
import { buildContactUrl } from "./whatsapp";

function $<T extends HTMLElement>(selector: string): T | null {
  return document.querySelector<T>(selector);
}

export function initWaLinks(): void {
  document.querySelectorAll<HTMLAnchorElement>("a[data-wa]").forEach((a) => {
    a.href = buildContactUrl(a.dataset.wa ?? "Merhaba, bilgi almak istiyorum.");
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  });
}

const DAY_NAMES = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const SCHEMA_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WEEKDAY_INDEX: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

const toMinutes = (time: string): number => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};
const toLabel = (time: string): string => time.replace(":", ".");

function shopNow(): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: config.timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type: string): string => parts.find((p) => p.type === type)?.value ?? "";
  return { day: WEEKDAY_INDEX[get("weekday")] ?? 0, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

function slotFor(day: number): OpeningHours | undefined {
  return config.hours.find((h) => h.days.includes(day));
}

function openStatus(): { open: boolean; text: string } {
  const { day, minutes } = shopNow();
  const today = slotFor(day);

  if (today && minutes >= toMinutes(today.open) && minutes < toMinutes(today.close)) {
    return { open: true, text: `Şu an açık · kapanış ${toLabel(today.close)}` };
  }

  for (let offset = 0; offset <= 7; offset++) {
    const d = (day + offset) % 7;
    const slot = slotFor(d);
    if (!slot) continue;
    if (offset === 0 && minutes >= toMinutes(slot.open)) continue;
    const when = offset === 0 ? "bugün" : offset === 1 ? "yarın" : DAY_NAMES[d];
    return { open: false, text: `Şu an kapalı · ${when} ${toLabel(slot.open)}’de açılıyoruz` };
  }
  return { open: false, text: "Şu an kapalı" };
}

function injectStructuredData(): void {
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Florist",
    name: config.brand,
    url: window.location.origin,
    address: { "@type": "PostalAddress", streetAddress: config.address, addressCountry: "TR" },
    sameAs: [instagramUrl],
    openingHoursSpecification: config.hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days.map((d) => SCHEMA_DAYS[d]),
      opens: h.open,
      closes: h.close,
    })),
  };
  if (!/x/i.test(config.whatsappNumber)) data.telephone = `+${config.whatsappNumber}`;

  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.textContent = JSON.stringify(data);
  document.head.appendChild(script);
}

export function initContent(): void {
  const text: Record<string, string> = {
    address: config.address,
    phoneDisplay: config.phoneDisplay,
    instagramHandle: `@${config.instagram}`,
    cutoff: config.sameDayCutoff,
  };
  document.querySelectorAll<HTMLElement>("[data-cfg]").forEach((el) => {
    const value = text[el.dataset.cfg ?? ""];
    if (value) el.textContent = value;
  });

  const hrefs: Record<string, string> = { phone: phoneHref, instagram: instagramUrl, maps: mapsUrl };
  document.querySelectorAll<HTMLAnchorElement>("a[data-href]").forEach((a) => {
    const value = hrefs[a.dataset.href ?? ""];
    if (!value) return;
    a.href = value;
    if (value.startsWith("http")) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
  });

  const hoursList = $<HTMLElement>("#hours-list");
  if (hoursList) {
    hoursList.innerHTML = config.hours
      .map((h) => `<li><span>${esc(h.label)}</span><span>${toLabel(h.open)} – ${toLabel(h.close)}</span></li>`)
      .join("");
  }

  const status = $<HTMLElement>("#open-status");
  if (status) {
    const { open, text: label } = openStatus();
    status.hidden = false;
    status.classList.toggle("is-closed", !open);
    status.querySelector("span")!.textContent = label;
  }

  const year = $<HTMLElement>("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  if (config.mapEmbedUrl) {
    const map = $<HTMLElement>("#map");
    if (map) {
      map.innerHTML = `<iframe src="${esc(config.mapEmbedUrl)}" title="Dükkânın haritadaki konumu" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`;
    }
  }

  injectStructuredData();
}

export function initHeader(): void {
  const root = document.documentElement;
  const header = $<HTMLElement>(".site-header");
  const button = $<HTMLButtonElement>("#menu-btn");
  const panel = $<HTMLElement>("#mobile-nav");

  const onScroll = (): void => {
    header?.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const setOpen = (open: boolean): void => {
    root.classList.toggle("is-menu-open", open);
    button?.setAttribute("aria-expanded", String(open));
    button?.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
  };

  button?.addEventListener("click", () => setOpen(!root.classList.contains("is-menu-open")));
  panel?.addEventListener("click", (event) => {
    if ((event.target as HTMLElement).closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
  window.matchMedia("(min-width: 981px)").addEventListener("change", (event) => {
    if (event.matches) setOpen(false);
  });
}

export function initTicker(): void {
  const ticker = $<HTMLElement>(".ticker");
  const track = $<HTMLElement>("#ticker-track");
  const list = track?.querySelector("ul");
  if (!ticker || !track || !list) return;

  const originals = Array.from(list.children);
  for (let i = 0; i < 2; i++) originals.forEach((li) => list.appendChild(li.cloneNode(true)));
  const copy = list.cloneNode(true) as HTMLElement;
  copy.setAttribute("aria-hidden", "true");
  track.appendChild(copy);
  ticker.classList.add("is-ready");
}

export function initFloat(): void {
  const el = $<HTMLElement>("#wa-float");
  if (!el) return;
  window.setTimeout(() => el.classList.add("is-open"), 3500);
  window.setTimeout(() => el.classList.remove("is-open"), 9500);
}
